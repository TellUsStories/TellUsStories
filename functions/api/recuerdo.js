// functions/api/recuerdo.js (Cloudflare Pages)
// «Mensaje de recuerdo»: un QR en la página de Fin del libro lleva a /recuerdo/?c=<id>, donde se escucha
// (o se ve) un mensaje que deja alguien de la familia (mamá, la abuela…) para el niño o la niña.
// Gratis para todos los libros (decisión de Cris, 1/12/2026). Se guarda en Workers KV (enlace APORTACIONES),
// SIN caducidad, con el prefijo «r:». La nota de voz/vídeo va en su propia clave (máx. 24 MB por valor de KV).
//
//   POST {accion:'crear', quien, nino, g, portada, idioma}   → {id, k}   (lo llama el formulario al pagar)
//   GET  ?c=<id>                                             → {quien, nino, g, portada, idioma, tiene, tipo, fecha}
//   GET  ?c=<id>&m=1                                         → el audio/vídeo (con soporte de Range para Safari)
//   POST ?c=<id>&k=<clave>   (cuerpo = archivo, Content-Type audio/* o video/*)  → {ok:true}
//   POST {accion:'borrar', c, k}                             → {ok:true}   (la familia puede borrarlo)

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};
const MAX_BYTES = 24 * 1024 * 1024; // KV admite hasta 25 MB por valor

function responde(status, obj) {
  return new Response(JSON.stringify(obj), { status, headers: HEADERS });
}
function corta(v, n) {
  return String(v == null ? "" : v).replace(/\u0000/g, "").replace(/[<>]/g, "").trim().slice(0, n);
}
function azar(n) {
  const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  let s = "";
  for (let i = 0; i < b.length; i++) s += abc[b[i] % abc.length];
  return s;
}
function idValido(id) { return typeof id === "string" && /^[a-z0-9]{16}$/.test(id); }
function claveValida(k) { return typeof k === "string" && /^[a-z0-9]{24}$/.test(k); }
async function lee(env, id) {
  const t = await env.APORTACIONES.get("r:" + id);
  return t ? JSON.parse(t) : null;
}
async function guarda(env, id, d) { await env.APORTACIONES.put("r:" + id, JSON.stringify(d)); }
function publico(d) {
  return { quien: d.quien, nino: d.nino, g: d.g, portada: d.portada, idioma: d.idioma, tiene: !!d.tipo, tipo: d.tipo || "", fecha: d.fecha || "" };
}

export async function onRequestOptions() {
  return new Response("", { status: 200, headers: HEADERS });
}

export async function onRequestGet({ request, env }) {
  if (!env.APORTACIONES) return responde(500, { error: "Falta el almacén" });
  const q = new URL(request.url).searchParams;
  const id = q.get("c") || "";
  if (!idValido(id)) return responde(400, { error: "Enlace no válido" });
  const d = await lee(env, id);
  if (!d) return responde(404, { error: "Este enlace no existe" });
  if (q.get("m") !== "1") {
    const out = publico(d);
    if (claveValida(q.get("k") || "") && q.get("k") === d.k) out.puedeSubir = true;
    return responde(200, out);
  }
  if (!d.tipo) return responde(404, { error: "Todavía no hay ningún mensaje" });
  const buf = await env.APORTACIONES.get("ra:" + id, { type: "arrayBuffer" });
  if (!buf) return responde(404, { error: "Todavía no hay ningún mensaje" });
  const total = buf.byteLength;
  const base = { "Content-Type": d.tipo, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "X-Robots-Tag": "noindex, nofollow", "Access-Control-Allow-Origin": "*" };
  const rango = request.headers.get("Range");
  const m = rango && /bytes=(\d*)-(\d*)/.exec(rango);
  if (m) {
    let ini = m[1] === "" ? total - parseInt(m[2], 10) : parseInt(m[1], 10);
    let fin = m[1] !== "" && m[2] !== "" ? parseInt(m[2], 10) : total - 1;
    if (isNaN(ini) || ini < 0) ini = 0;
    if (fin >= total) fin = total - 1;
    if (ini > fin) return new Response("", { status: 416, headers: { ...base, "Content-Range": "bytes */" + total } });
    return new Response(buf.slice(ini, fin + 1), { status: 206, headers: { ...base, "Content-Range": "bytes " + ini + "-" + fin + "/" + total, "Content-Length": String(fin - ini + 1) } });
  }
  return new Response(buf, { status: 200, headers: { ...base, "Content-Length": String(total) } });
}

export async function onRequestPost({ request, env }) {
  if (!env.APORTACIONES) return responde(500, { error: "Falta el almacén" });
  const url = new URL(request.url);
  const tipo = (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();

  // Subir el archivo (cuerpo binario)
  if (/^(audio|video)\//.test(tipo)) {
    const id = url.searchParams.get("c") || "", k = url.searchParams.get("k") || "";
    if (!idValido(id) || !claveValida(k)) return responde(400, { error: "Enlace no válido" });
    const d = await lee(env, id);
    if (!d || d.k !== k) return responde(403, { error: "Este enlace no permite subir mensajes" });
    const buf = await request.arrayBuffer();
    if (buf.byteLength < 2000) return responde(400, { error: "El archivo está vacío o es demasiado corto" });
    if (buf.byteLength > MAX_BYTES) return responde(413, { error: "El archivo es demasiado grande (máximo 24 MB). Prueba con una nota de voz o un vídeo más corto." });
    await env.APORTACIONES.put("ra:" + id, buf);
    d.tipo = tipo; d.bytes = buf.byteLength; d.fecha = new Date().toISOString();
    await guarda(env, id, d);
    return responde(200, { ok: true });
  }

  let b;
  try { b = await request.json(); } catch (e) { return responde(400, { error: "Petición no válida" }); }

  if (b.accion === "crear") {
    const quien = corta(b.quien, 60);
    if (!quien) return responde(400, { error: "Falta quién deja el mensaje" });
    const id = azar(16), k = azar(24);
    const d = {
      quien, nino: corta(b.nino, 60), g: b.g === "f" ? "f" : b.g === "m" ? "m" : "",
      portada: /^\d{1,2}$/.test(String(b.portada || "")) ? String(b.portada) : "1",
      idioma: ["es", "ca", "en"].includes(b.idioma) ? b.idioma : "es",
      k, creado: new Date().toISOString()
    };
    await guarda(env, id, d);
    return responde(200, { id, k });
  }

  if (b.accion === "borrar") {
    if (!idValido(b.c) || !claveValida(b.k)) return responde(400, { error: "Enlace no válido" });
    const d = await lee(env, b.c);
    if (!d || d.k !== b.k) return responde(403, { error: "Este enlace no permite borrar" });
    await env.APORTACIONES.delete("ra:" + b.c);
    delete d.tipo; delete d.bytes; delete d.fecha;
    await guarda(env, b.c, d);
    return responde(200, { ok: true });
  }

  return responde(400, { error: "Acción desconocida" });
}
