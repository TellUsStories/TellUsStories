// functions/api/recordatorio.js (Cloudflare Pages)
// Recordatorio a quien empieza el formulario y lo deja a medias. Cris, 24/11/2026: «simplemente un email para que
// recuerden rellenar el formulario». UN SOLO email por persona, nunca más (no insistimos: «no somos ese perfil»).
//
// El formulario avisa en cada paso (desde el paso 2) y al enviar. Se guarda en Workers KV (enlace APORTACIONES,
// claves r:<sha256 del email>) durante 30 días. Make (escenario diario) pide la lista y manda el email desde hello@.
//
//   POST {accion:'paso',  email, prot, tipo, paso, idioma}   → {ok:true}   (formulario, en cada paso)
//   POST {accion:'hecho', email}                             → {ok:true}   (formulario, al enviar la historia)
//   GET  ?accion=pendientes&clave=K                          → {items:[{email, prot, tipo, paso, idioma, ultimo}]}
//        (sin terminar, sin avisar, último paso hace más de 24 h y menos de 7 días)
//   POST {accion:'avisado', email, clave}                    → {ok:true}   (Make, después de mandar el email)
// La clave solo la tiene el escenario de Make (aquí se guarda su huella).
//
// 1/12/2026 (Cris: «que si entras por WhatsApp o Instagram siga funcionando igual»): COPIA DEL BORRADOR EN EL SERVIDOR.
// Los navegadores de Instagram/WhatsApp pueden perder lo guardado al cerrarse. Ahora el formulario manda también su
// borrador (textos y elecciones; las fotos no) a la clave b:<sha256 del email>, con un enlace secreto t (bt:<t>).
//   POST {accion:'borrador', email, t, d, paso, idioma, prot, propia, forzar} → {ok:true, t} o {ok:false, existe:true, paso}
//        (si ya hay uno más avanzado de OTRO navegador no se pisa: el formulario ofrece mandar el enlace por email)
//   POST {accion:'recuperar', email}            → {ok:true}  (siempre igual, haya o no borrador: no se revela nada)
//        → avisa a Make (escenario 8922244), que pide la lista y manda el enlace desde hello@
//   GET  ?accion=recuperar&clave=K              → {items:[{email, asunto, html}]}
//   POST {accion:'recuperado', email, clave}    → {ok:true}
//   GET  ?accion=borrador&t=T                   → {d, paso}   (el enlace del email: …/formulario-nuevo?b=T)
// El recordatorio de las 24 h lleva también ese enlace, así se sigue desde cualquier móvil u ordenador.

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};
const DIAS = 30;
const ESPERA_H = 24;      // horas sin tocar el formulario antes de recordar
const MAX_DIAS = 7;       // si hace más de una semana, ya no se recuerda
const IDIOMAS = ["es", "ca", "en"];
const MAX_BORRADOR = 400000;                 // caracteres del borrador (textos); de sobra
const HOOK_RECUPERAR = "https://hook.eu1.make.com/ubv2sf43pkpwli2t78mnj13wws8qtbju";

function responde(status, obj) {
  return new Response(JSON.stringify(obj), { status, headers: HEADERS });
}
function corta(v, n) {
  return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
}
function emailValido(e) {
  return typeof e === "string" && e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}
async function claveDe(email) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email));
  return "r:" + Array.from(new Uint8Array(h)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
}
function claveBorrador(k) { return "b:" + k.slice(2); }
// Fotos del borrador: bf:<hash>:<id> (la cara, cada niño, familiares, «otras fotos»), ya reducidas en el móvil
const MAX_FOTO = 3 * 1024 * 1024;
function idFoto(id) { id = String(id || ""); return /^[\p{L}\p{N}_ .'-]{1,80}$/u.test(id) ? id : ""; }
async function borradorDeToken(env, t) {
  t = corta(t, 40);
  if (!/^[a-z0-9]{20,40}$/.test(t)) return null;
  const kb = await env.APORTACIONES.get("bt:" + t);
  if (!kb) return null;
  const b = await lee(env, kb);
  return b && b.t === t ? kb : null;
}
async function borraFotos(env, kb) {
  let c;
  do {
    const l = await env.APORTACIONES.list({ prefix: "bf:" + kb.slice(2) + ":", cursor: c });
    for (const k of l.keys) await env.APORTACIONES.delete(k.name);
    c = l.list_complete ? null : l.cursor;
  } while (c);
}
function tokenNuevo() {
  const a = new Uint8Array(18); crypto.getRandomValues(a);
  return Array.from(a).map(function (b) { return b.toString(36).padStart(2, "0"); }).join("").slice(0, 30);
}
async function lee(env, k) {
  const t = await env.APORTACIONES.get(k);
  return t ? JSON.parse(t) : null;
}
async function guarda(env, k, d) {
  await env.APORTACIONES.put(k, JSON.stringify(d), { expirationTtl: DIAS * 86400 });
}
// La clave la tiene solo el escenario de Make; aquí está su huella SHA-256 (el repositorio es público)
const CLAVE_HUELLA = "7a12ca5a9247356b3a1ba67ea17ad343a87d9932ffda838b76bc2b14578df67d";
async function claveOk(env, c) {
  if (typeof c !== "string" || c.length < 20) return false;
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(c));
  return Array.from(new Uint8Array(h)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("") === CLAVE_HUELLA;
}

// ---------- El email (Cris lo aprobó el 24/11 con la prueba «La historia de Carmen te está esperando») ----------
function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
const TEXTOS = {
  es: {
    url: "https://taleusstories.com/formulario-nuevo",
    asunto: function (p) { return p === null ? "Tu cuento te está esperando" : p ? "La historia de " + p + " te está esperando" : "Tu historia te está esperando"; },
    hola: "Hola:",
    p1: function (p) { return "Hace unos días empezaste a contarnos " + (p === null ? "<b>una historia</b>" : p ? "la historia de <b>" + esc(p) + "</b>" : "<b>tu historia</b>") + " y se quedó a medias. No te preocupes: lo que ya habías contado sigue guardado. Abre el formulario desde el mismo móvil u ordenador y seguirás justo donde lo dejaste."; },
    p1b: function (p) { return "Hace unos días empezaste a contarnos " + (p === null ? "<b>una historia</b>" : p ? "la historia de <b>" + esc(p) + "</b>" : "<b>tu historia</b>") + " y se quedó a medias. No te preocupes: lo que ya habías contado sigue guardado. Pulsa el botón y seguirás justo donde lo dejaste, desde cualquier móvil u ordenador."; },
    boton: function (p) { return p === null ? "Seguir con el cuento" : p ? "Seguir con la historia de " + esc(p) : "Seguir con tu historia"; },
    p2: "Si tienes alguna duda o algo no ha funcionado, responde a este email y te ayudamos.",
    firma: "Un abrazo,<br>Cris · Tale Us Stories",
    eslogan: "Vuestra historia, su cuento favorito.",
    rAsunto: function (p) { return p === null ? "Tu enlace para seguir con el cuento" : p ? "Tu enlace para seguir con la historia de " + p : "Tu enlace para seguir con tu historia"; },
    rP1: function (p) { return "Aquí tienes el enlace para seguir contándonos " + (p === null ? "<b>la historia</b>" : p ? "la historia de <b>" + esc(p) + "</b>" : "<b>tu historia</b>") + " justo donde lo dejaste. Ábrelo en el móvil u ordenador donde quieras continuar: todo lo que ya habías contado (y tus fotos) estará ahí."; },
    rP2: "Si no lo has pedido tú, no hace falta que hagas nada.",
  },
  ca: {
    url: "https://taleusstories.com/ca/formulario-nuevo",
    asunto: function (p) { return p === null ? "El teu conte t'està esperant" : p ? "La història de " + p + " t'està esperant" : "La teva història t'està esperant"; },
    hola: "Hola:",
    p1: function (p) { return "Fa uns dies vas començar a explicar-nos " + (p === null ? "<b>una història</b>" : p ? "la història de <b>" + esc(p) + "</b>" : "<b>la teva història</b>") + " i es va quedar a mitges. No pateixis: el que ja ens havies explicat continua guardat. Obre el formulari des del mateix mòbil o ordinador i continuaràs just on ho vas deixar."; },
    p1b: function (p) { return "Fa uns dies vas començar a explicar-nos " + (p === null ? "<b>una història</b>" : p ? "la història de <b>" + esc(p) + "</b>" : "<b>la teva història</b>") + " i es va quedar a mitges. No pateixis: el que ja ens havies explicat continua guardat. Prem el botó i continuaràs just on ho vas deixar, des de qualsevol mòbil o ordinador."; },
    boton: function (p) { return p === null ? "Continuar amb el conte" : p ? "Continuar amb la història de " + esc(p) : "Continuar amb la teva història"; },
    p2: "Si tens qualsevol dubte o alguna cosa no ha funcionat, respon aquest correu i t'ajudarem.",
    firma: "Una abraçada,<br>Cris · Tale Us Stories",
    eslogan: "La vostra història, el seu conte preferit.",
    rAsunto: function (p) { return p === null ? "El teu enllaç per continuar el conte" : p ? "El teu enllaç per continuar la història de " + p : "El teu enllaç per continuar la teva història"; },
    rP1: function (p) { return "Aquí tens l'enllaç per continuar explicant-nos " + (p === null ? "<b>la història</b>" : p ? "la història de <b>" + esc(p) + "</b>" : "<b>la teva història</b>") + " just on ho vas deixar. Obre'l al mòbil o ordinador on vulguis continuar: tot el que ja ens havies explicat (i les teves fotos) hi serà."; },
    rP2: "Si no l'has demanat tu, no cal que facis res.",
  },
  en: {
    url: "https://taleusstories.com/en/formulario-nuevo",
    asunto: function (p) { return p === null ? "Your book is waiting for you" : p ? p + "'s story is waiting for you" : "Your story is waiting for you"; },
    hola: "Hello,",
    p1: function (p) { return "A few days ago you started telling us " + (p === null ? "<b>a story</b>" : p ? "<b>" + esc(p) + "</b>'s story" : "<b>your story</b>") + " and it was left halfway. Don't worry: everything you had already told us is still saved. Open the form on the same phone or computer and you'll pick up right where you left off."; },
    p1b: function (p) { return "A few days ago you started telling us " + (p === null ? "<b>a story</b>" : p ? "<b>" + esc(p) + "</b>'s story" : "<b>your story</b>") + " and it was left halfway. Don't worry: everything you had already told us is still saved. Press the button and you'll pick up right where you left off, on any phone or computer."; },
    boton: function (p) { return p === null ? "Continue your book" : p ? "Continue " + esc(p) + "'s story" : "Continue your story"; },
    p2: "If you have any questions or something didn't work, just reply to this email and we'll help you.",
    firma: "Warm wishes,<br>Cris · Tale Us Stories",
    eslogan: "Your story, their favourite book.",
    rAsunto: function (p) { return p === null ? "Your link to continue your book" : p ? "Your link to continue " + p + "'s story" : "Your link to continue your story"; },
    rP1: function (p) { return "Here is the link to keep telling us " + (p === null ? "<b>the story</b>" : p ? "<b>" + esc(p) + "</b>'s story" : "<b>your story</b>") + " right where you left off. Open it on the phone or computer where you want to continue: everything you had already told us (and your photos) will be there."; },
    rP2: "If you didn't ask for this, you don't need to do anything.",
  },
};
// 25/11 (tras el «Hola, Yo» de Ana): el nombre del protagonista se limpia antes de usarlo.
//   ""   → es su propia historia («tu historia»), también si escriben «Yo», «Jo», «Me»…
//   null → no sabemos de quién es (campo vacío o raro): texto neutro, sin nombre
//   texto → el nombre, con la primera letra en mayúscula («carmen» → «Carmen»; «mi madre» se deja tal cual)
const YO = /^(yo|jo|i|me|mí|myself|nosotros|nosotras|nosaltres|we)([\s,.(!]|$)/i;
const MINUS = /^(mi|mis|tu|tus|su|sus|la|el|los|las|my|our|the|his|her|their)\s/i;
function nombrePara(d) {
  if (d.propia) return "";
  const n = String(d.prot || "").replace(/\s+/g, " ").trim();
  if (YO.test(n)) return "";
  if (n.length < 2 || !/\p{L}/u.test(n)) return null;
  return MINUS.test(n) ? n : n.charAt(0).toLocaleUpperCase("es") + n.slice(1);
}
// Caja del email (la misma para el recordatorio y para el enlace de recuperar)
function caja(idioma, parrafo1, enlace, boton, parrafo2, T) {
  const f = "font-family:Georgia,'Times New Roman',serif;";
  return '<!doctype html><html lang="' + (TEXTOS[idioma] ? idioma : "es") + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#F3EDE6;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F3EDE6;"><tr><td align="center" style="padding:28px 14px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background:#FBFAF7;border:1px solid #E3D6C8;border-radius:14px;">' +
    '<tr><td style="padding:30px 30px 6px 30px;' + f + 'text-align:center;"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#8C6A55;">Tale Us Stories</div></td></tr>' +
    '<tr><td style="padding:10px 30px 0 30px;' + f + 'color:#4A2C1F;font-size:16px;line-height:1.65;"><p style="margin:0 0 16px 0;">' + T.hola + '</p><p style="margin:0 0 16px 0;">' + parrafo1 + '</p></td></tr>' +
    '<tr><td align="center" style="padding:10px 30px 22px 30px;"><a href="' + esc(enlace) + '" style="display:inline-block;background:#4A2C1F;color:#FBFAF7;' + f + 'font-size:16px;text-decoration:none;padding:13px 26px;border-radius:30px;">' + boton + '</a></td></tr>' +
    '<tr><td style="padding:0 30px 26px 30px;' + f + 'color:#4A2C1F;font-size:16px;line-height:1.65;"><p style="margin:0 0 16px 0;">' + parrafo2 + '</p><p style="margin:0;">' + T.firma + '</p></td></tr>' +
    '<tr><td style="padding:16px 30px 24px 30px;border-top:1px solid #E3D6C8;' + f + 'text-align:center;color:#6F5A4C;font-size:14px;font-style:italic;">' + T.eslogan + '<br><a href="https://taleusstories.com" style="color:#8C6A55;font-style:normal;font-size:13px;">taleusstories.com</a></td></tr>' +
    '</table></td></tr></table></body></html>';
}
// Recordatorio de las 24 h. Si hay copia del borrador en el servidor, el botón lleva el enlace para seguir en cualquier sitio.
function correo(d, t) {
  const T = TEXTOS[d.idioma] || TEXTOS.es;
  const p = nombrePara(d);
  const html = t
    ? caja(d.idioma, T.p1b(p), T.url + "?b=" + t, T.boton(p), T.p2, T)
    : caja(d.idioma, T.p1(p), T.url, T.boton(p), T.p2, T);
  return { asunto: T.asunto(p), html };
}
// Email con el enlace para seguir en otro navegador (lo pide la persona desde el formulario)
function correoRecuperar(b) {
  const T = TEXTOS[b.idioma] || TEXTOS.es;
  const p = nombrePara(b);
  return { asunto: T.rAsunto(p), html: caja(b.idioma, T.rP1(p), T.url + "?b=" + b.t, T.boton(p), T.rP2, T) };
}

export async function onRequestOptions() {
  return new Response("", { status: 200, headers: HEADERS });
}

export async function onRequestGet({ request, env }) {
  if (!env.APORTACIONES) return responde(500, { error: "Falta el almacén" });
  const q = new URL(request.url).searchParams;
  const accion = q.get("accion");
  // Una foto del borrador (también con el enlace secreto)
  if (accion === "foto") {
    const kb = await borradorDeToken(env, q.get("t"));
    const id = idFoto(q.get("id"));
    if (!kb || !id) return responde(404, { error: "No encontrado" });
    const buf = await env.APORTACIONES.get("bf:" + kb.slice(2) + ":" + id, "arrayBuffer");
    if (!buf) return responde(404, { error: "No encontrado" });
    return new Response(buf, { status: 200, headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
  }
  // El enlace del email: devuelve el borrador (el enlace secreto es la llave)
  if (accion === "borrador") {
    const t = corta(q.get("t"), 40);
    if (!/^[a-z0-9]{20,40}$/.test(t)) return responde(400, { error: "Enlace no válido" });
    const kb = await env.APORTACIONES.get("bt:" + t);
    const b = kb ? await lee(env, kb) : null;
    if (!b || b.t !== t) return responde(404, { error: "No encontrado" });
    return responde(200, { d: b.d, paso: b.paso });
  }
  if (accion !== "pendientes" && accion !== "lista" && accion !== "recuperar") return responde(400, { error: "Acción desconocida" });
  if (!(await claveOk(env, q.get("clave") || ""))) return responde(403, { error: "No autorizado" });
  // Enlaces pedidos desde el formulario en la última hora y aún sin mandar
  if (accion === "recuperar") {
    const ahora = Date.now(), items = [];
    let c3;
    do {
      const l = await env.APORTACIONES.list({ prefix: "b:", cursor: c3 });
      for (const k of l.keys) {
        const b = await lee(env, k.name);
        if (!b || !b.pedido || b.enviado || Date.parse(b.pedido) < ahora - 3600000) continue;
        const c = correoRecuperar(b);
        items.push({ email: b.email, asunto: c.asunto, html: c.html });
      }
      c3 = l.list_complete ? null : l.cursor;
    } while (c3);
    return responde(200, { items, n: items.length });
  }
  // 26/11: ?accion=lista&clave=K → todos los guardados (para contarle a Cris quién se quedó a medias y de dónde venía)
  if (accion === "lista") {
    const todos = [];
    let c2;
    do {
      const l = await env.APORTACIONES.list({ prefix: "r:", cursor: c2 });
      for (const k of l.keys) {
        const d = await lee(env, k.name);
        if (d) todos.push({ email: d.email, prot: d.prot, tipo: d.tipo, paso: d.paso, idioma: d.idioma, inicio: d.inicio, ultimo: d.ultimo, origen: d.origen || "", hecho: !!d.hecho, avisado: !!d.avisado });
      }
      c2 = l.list_complete ? null : l.cursor;
    } while (c2);
    return responde(200, { items: todos, n: todos.length });
  }
  const ahora = Date.now(), items = [];
  const prueba = (q.get("prueba") || "").trim().toLowerCase();
  let cursor;
  do {
    const lista = await env.APORTACIONES.list({ prefix: "r:", cursor });
    for (const k of lista.keys) {
      const d = await lee(env, k.name);
      if (!d || d.hecho || d.avisado) continue;
      const t = Date.parse(d.ultimo);
      // &prueba=<email>: ese email sale aunque no hayan pasado 24 h (para probar el escenario de Make)
      const esPrueba = prueba && d.email === prueba;
      if (!esPrueba && !(t < ahora - ESPERA_H * 3600000 && t > ahora - MAX_DIAS * 86400000)) continue;
      if (prueba && !esPrueba) continue;
      const b = await lee(env, claveBorrador(k.name));
      const c = correo(d, b && b.t);
      items.push({ email: d.email, prot: d.prot, tipo: d.tipo, propia: d.propia ? 1 : 0, paso: d.paso, idioma: d.idioma, ultimo: d.ultimo, origen: d.origen || "", asunto: c.asunto, html: c.html });
    }
    cursor = lista.list_complete ? null : lista.cursor;
  } while (cursor);
  return responde(200, { items, n: items.length });
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.APORTACIONES) return responde(500, { error: "Falta el almacén" });
  // Subir una foto del borrador: cuerpo binario, ?accion=foto&t=<enlace secreto>&id=<qué foto>
  const qp = new URL(request.url).searchParams;
  if (qp.get("accion") === "foto") {
    const kb = await borradorDeToken(env, qp.get("t"));
    const id = idFoto(qp.get("id"));
    if (!kb || !id) return responde(403, { error: "No autorizado" });
    const buf = await request.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > MAX_FOTO) return responde(400, { error: "Foto no válida" });
    await env.APORTACIONES.put("bf:" + kb.slice(2) + ":" + id, buf, { expirationTtl: DIAS * 86400 });
    return responde(200, { ok: true });
  }
  let b;
  try { b = await request.json(); } catch (e) { return responde(400, { error: "Petición no válida" }); }
  const email = corta(b.email, 120).toLowerCase();
  if (!emailValido(email)) return responde(400, { error: "Email no válido" });
  const k = await claveDe(email);
  const ahora = new Date().toISOString();

  if (b.accion === "paso") {
    const d = (await lee(env, k)) || { email, inicio: ahora, avisado: false };
    d.email = email;
    d.prot = corta(b.prot, 60) || d.prot || "";
    d.tipo = corta(b.tipo, 40) || d.tipo || "";
    d.propia = b.propia ? 1 : 0;      // su propia historia → el email dice «tu historia»
    d.paso = Math.max(1, Math.min(20, parseInt(b.paso, 10) || 1));
    d.idioma = IDIOMAS.includes(b.idioma) ? b.idioma : (d.idioma || "es");
    d.origen = corta(b.origen, 200) || d.origen || "";   // 26/11: origen de la visita (como la columna V de pedidos)
    d.ultimo = ahora;
    d.hecho = false;          // si empieza otra historia después de enviar una, vuelve a contar (pero «avisado» se queda)
    await guarda(env, k, d);
    return responde(200, { ok: true });
  }

  if (b.accion === "hecho") {
    const d = (await lee(env, k)) || { email, inicio: ahora, avisado: false };
    d.hecho = true;
    d.hecho_en = ahora;
    await guarda(env, k, d);
    // La historia ya está enviada: la copia del borrador sobra
    const kb = claveBorrador(k), viejo = await lee(env, kb);
    if (viejo) { await env.APORTACIONES.delete(kb); if (viejo.t) await env.APORTACIONES.delete("bt:" + viejo.t); }
    await borraFotos(env, kb);
    return responde(200, { ok: true });
  }

  // Copia del borrador (formulario, al cambiar de paso y al salir de la página)
  if (b.accion === "borrador") {
    const texto = JSON.stringify(b.d || null);
    if (!b.d || typeof b.d !== "object" || texto.length > MAX_BORRADOR) return responde(400, { error: "Borrador no válido" });
    const kb = claveBorrador(k), viejo = await lee(env, kb);
    const t = corta(b.t, 40), paso = Math.max(1, Math.min(20, parseInt(b.paso, 10) || 1));
    // Otro navegador con una historia más avanzada: no se pisa (el formulario ofrece el enlace por email)
    if (viejo && viejo.t !== t && !b.forzar && viejo.paso > paso) return responde(200, { ok: false, existe: true, paso: viejo.paso });
    const mismo = viejo && viejo.t === t;
    const nuevo = {
      email, t: mismo ? viejo.t : tokenNuevo(), d: b.d, paso,
      idioma: IDIOMAS.includes(b.idioma) ? b.idioma : "es",
      prot: corta(b.prot, 60), propia: b.propia ? 1 : 0,
      inicio: (viejo && viejo.inicio) || ahora, ultimo: ahora,
    };
    if (!mismo && viejo && viejo.t) await env.APORTACIONES.delete("bt:" + viejo.t);
    if (!mismo && viejo && b.forzar) await borraFotos(env, kb);   // «empiezo de nuevo»: fuera las fotos de antes
    await guarda(env, kb, nuevo);
    if (!mismo) await env.APORTACIONES.put("bt:" + nuevo.t, kb, { expirationTtl: DIAS * 86400 });
    return responde(200, { ok: true, t: nuevo.t });
  }

  // La persona pide el enlace para seguir en este navegador. Siempre la misma respuesta (no se revela si hay borrador).
  if (b.accion === "recuperar") {
    const kb = claveBorrador(k), bb = await lee(env, kb);
    if (bb && !(bb.pedido && Date.parse(bb.pedido) > Date.now() - 10 * 60000)) {   // como mucho uno cada 10 min
      bb.pedido = ahora; bb.enviado = false;
      await guarda(env, kb, bb);
      const aviso = fetch(HOOK_RECUPERAR, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(function () {});
      if (waitUntil) waitUntil(aviso); else await aviso;
    }
    return responde(200, { ok: true });
  }

  if (b.accion === "recuperado") {
    if (!(await claveOk(env, b.clave))) return responde(403, { error: "No autorizado" });
    const kb = claveBorrador(k), bb = await lee(env, kb);
    if (!bb) return responde(404, { error: "No encontrado" });
    bb.enviado = true; bb.enviado_en = ahora;
    await guarda(env, kb, bb);
    return responde(200, { ok: true });
  }

  if (b.accion === "avisado") {
    if (!(await claveOk(env, b.clave))) return responde(403, { error: "No autorizado" });
    const d = await lee(env, k);
    if (!d) return responde(404, { error: "No encontrado" });
    d.avisado = true;
    d.avisado_en = ahora;
    await guarda(env, k, d);
    return responde(200, { ok: true });
  }

  return responde(400, { error: "Acción desconocida" });
}
