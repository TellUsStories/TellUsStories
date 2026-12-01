// functions/api/recuerdo.js (Cloudflare Pages)
// «Mensajes de recuerdo»: un QR en la página de Fin del libro lleva a /recuerdo/?c=<id>, donde se escuchan
// (o se ven) los mensajes que deja la familia (mamá, la abuela, los tíos…) para el niño o la niña.
// El enlace para añadir mensajes (/recuerdo/subir/?c=<id>&k=<clave>) se puede pasar por WhatsApp: cada
// persona añade el suyo, sin borrar los de los demás (Cris, 1/12/2026). Gratis para todos los libros.
// Se guarda en Workers KV (enlace APORTACIONES), SIN caducidad: «r:<id>» = datos y lista de mensajes,
// «ra:<id>:<n>» = cada nota de voz o vídeo (máx. 24 MB por valor de KV). «ra:<id>» = mensaje antiguo (n = 0).
//
//   POST {accion:'crear', quien, nino, g, portada, idioma}   → {id, k}   (lo llama el formulario al pagar)
//   GET  ?c=<id>[&k=<clave>]                                 → {quien, nino, g, portada, idioma, tiene, mensajes:[{n, quien, tipo, fecha}], puedeSubir}
//   GET  ?c=<id>&n=<n>                                       → el audio/vídeo n (con soporte de Range para Safari); &m=1 = el último
//   POST ?c=<id>&k=<clave>&q=<quién>   (cuerpo = archivo, Content-Type audio/* o video/*)  → {ok:true, n}   AÑADE un mensaje
//   POST {accion:'borrar', c, k, n}                          → {ok:true}

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};
const MAX_BYTES = 24 * 1024 * 1024; // KV admite hasta 25 MB por valor
const MAX_MENSAJES = 30;            // por libro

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
  if (!t) return null;
  const d = JSON.parse(t);
  // Formato antiguo (un solo mensaje en «ra:<id>»): pasa a ser el mensaje 0
  if (!Array.isArray(d.msgs)) {
    d.msgs = d.tipo ? [{ n: 0, quien: d.quien, tipo: d.tipo, bytes: d.bytes || 0, fecha: d.fecha || "" }] : [];
    d.sig = 1;
    delete d.tipo; delete d.bytes; delete d.fecha;
  }
  return d;
}
function claveAudio(id, n) { return n === 0 ? "ra:" + id : "ra:" + id + ":" + n; }
async function guarda(env, id, d) { await env.APORTACIONES.put("r:" + id, JSON.stringify(d)); }
function publico(d) {
  const mensajes = d.msgs.map(function (m) { return { n: m.n, quien: m.quien || d.quien, tipo: m.tipo, fecha: m.fecha }; });
  return { quien: d.quien, nino: d.nino, g: d.g, portada: d.portada, idioma: d.idioma, tiene: mensajes.length > 0, mensajes };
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
  let n = q.get("n");
  if (n == null && q.get("m") === "1") n = d.msgs.length ? String(d.msgs[d.msgs.length - 1].n) : null;
  if (n == null) {
    const out = publico(d);
    if (claveValida(q.get("k") || "") && q.get("k") === d.k) out.puedeSubir = true;
    return responde(200, out);
  }
  const msg = d.msgs.find(function (m) { return String(m.n) === String(n); });
  if (!msg) return responde(404, { error: "Este mensaje no existe" });
  const buf = await env.APORTACIONES.get(claveAudio(id, msg.n), { type: "arrayBuffer" });
  if (!buf) return responde(404, { error: "Este mensaje no existe" });
  const total = buf.byteLength;
  const base = { "Content-Type": msg.tipo, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "X-Robots-Tag": "noindex, nofollow", "Access-Control-Allow-Origin": "*" };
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

  // Añadir un mensaje (cuerpo binario)
  if (/^(audio|video)\//.test(tipo)) {
    const id = url.searchParams.get("c") || "", k = url.searchParams.get("k") || "";
    if (!idValido(id) || !claveValida(k)) return responde(400, { error: "Enlace no válido" });
    const d = await lee(env, id);
    if (!d || d.k !== k) return responde(403, { error: "Este enlace no permite subir mensajes" });
    if (d.msgs.length >= MAX_MENSAJES) return responde(409, { error: "Este cuento ya tiene " + MAX_MENSAJES + " mensajes. Borra alguno para añadir otro." });
    const buf = await request.arrayBuffer();
    if (buf.byteLength < 2000) return responde(400, { error: "El archivo está vacío o es demasiado corto" });
    if (buf.byteLength > MAX_BYTES) return responde(413, { error: "El archivo es demasiado grande (máximo 24 MB). Prueba con una nota de voz o un vídeo más corto." });
    const n = d.sig || 1;
    await env.APORTACIONES.put(claveAudio(id, n), buf);
    d.msgs.push({ n, quien: corta(url.searchParams.get("q"), 60) || d.quien, tipo, bytes: buf.byteLength, fecha: new Date().toISOString() });
    d.sig = n + 1;
    await guarda(env, id, d);
    return responde(200, { ok: true, n });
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
      k, creado: new Date().toISOString(), msgs: [], sig: 1
    };
    await guarda(env, id, d);
    return responde(200, { id, k });
  }

  if (b.accion === "borrar") {
    if (!idValido(b.c) || !claveValida(b.k)) return responde(400, { error: "Enlace no válido" });
    const d = await lee(env, b.c);
    if (!d || d.k !== b.k) return responde(403, { error: "Este enlace no permite borrar" });
    // Sin n (página antigua) se borra el último
    const n = b.n == null ? (d.msgs.length ? d.msgs[d.msgs.length - 1].n : null) : parseInt(b.n, 10);
    const i = d.msgs.findIndex(function (m) { return m.n === n; });
    if (i < 0) return responde(404, { error: "Este mensaje no existe" });
    await env.APORTACIONES.delete(claveAudio(b.c, n));
    d.msgs.splice(i, 1);
    await guarda(env, b.c, d);
    return responde(200, { ok: true });
  }

  return responde(400, { error: "Acción desconocida" });
}
