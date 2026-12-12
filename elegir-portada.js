// «Elige la portada» con tres pestañas (Estampados · Sobria · Foto), para la home y el formulario (es, ca y en).
// Necesita portadas.js. En Foto: 8 colores, subir la foto, verla en blanco y negro, encuadrarla (arrastrar y acercar)
// y aviso si es pequeña (cuenta los píxeles reales que caen en el hueco; ver TUSPortadas.LISOS).
// La foto de trabajo se guarda reducida (lado largo 2400 px, JPEG) y con el encuadre { x, y, z }.
// De la home al formulario pasa sola por IndexedDB (base 'tus_portada_web').
(function () {
  var P = window.TUSPortadas;
  var TXT = {
    es: { colorTapa: 'Color de la tapa', subir: 'Sube la foto para la portada', subirSub: 'Saldrá en blanco y negro, como en el ejemplo', homeSubir: 'Sube una foto y mírala en la portada', homeSubirSub: 'Si prefieres, puedes subirla luego en el formulario',
      arrastra: 'Arrastra la foto para moverla y usa − / + (o pellizca) para ampliarla', acercar: 'Ampliar', encuadra: 'Encuadra la foto', tactil: 'Arrastra la foto con el dedo para moverla y pellízcala (o usa − / +) para ampliarla.', raton: 'Para moverla, pincha en la foto y arrástrala. Para ampliarla, usa los botones − / + (o la rueda del ratón sobre la foto).', cambiar: 'Cambiar foto', quitar: 'Quitar', lista: '✓ Foto lista: pasará sola al formulario',
      aviso: 'Esta foto es pequeña y puede verse borrosa al imprimirse. Si tienes otra de más calidad, súbela; si no, puedes seguir con esta.',
      bloqueo: 'Esta foto es demasiado pequeña para imprimirla bien en la portada. Aléjala un poco o sube otra de más calidad.',
      bloqueoSinZoom: 'Esta foto es demasiado pequeña para imprimirla bien en la portada. Sube otra de más calidad.',
      falta: 'Sube la foto para la portada (o elige una portada de Estampados o Sobria).', leyendo: 'Preparando la foto…', error: 'No hemos podido leer esta foto. Prueba con otra.',
      sinFotoSeguir: 'Sube la foto para poder seguir', elegida: 'Elegida:', portada: 'Portada',
      notaDed: 'En esta portada, los nombres de los niños ya salen en grande detrás. No hace falta empezar la dedicatoria con «Para…» ni con sus nombres.',
      propone: 'Tu dedicatoria empieza por «{x}», y eso ya sale detrás. ¿Lo quitamos? Así quedaría: «{y}»', si: 'Sí, quitarlo', no: 'Dejarla así' },
    ca: { colorTapa: 'Color de la tapa', subir: 'Puja la foto per a la portada', subirSub: 'Sortirà en blanc i negre, com a l’exemple', homeSubir: 'Puja una foto i mira-la a la portada', homeSubirSub: 'Si ho prefereixes, la pots pujar després al formulari',
      arrastra: 'Arrossega la foto per moure-la i fes servir − / + (o pessiga) per ampliar-la', acercar: 'Amplia', encuadra: 'Enquadra la foto', tactil: 'Arrossega la foto amb el dit per moure-la i pessiga-la (o fes servir − / +) per ampliar-la.', raton: 'Per moure-la, fes clic a la foto i arrossega-la. Per ampliar-la, fes servir els botons − / + (o la roda del ratolí sobre la foto).', cambiar: 'Canvia la foto', quitar: 'Treu-la', lista: '✓ Foto a punt: passarà sola al formulari',
      aviso: 'Aquesta foto és petita i pot quedar borrosa en imprimir-la. Si en tens una de més qualitat, puja-la; si no, pots continuar amb aquesta.',
      bloqueo: 'Aquesta foto és massa petita per imprimir-la bé a la portada. Allunya-la una mica o puja’n una de més qualitat.',
      bloqueoSinZoom: 'Aquesta foto és massa petita per imprimir-la bé a la portada. Puja’n una de més qualitat.',
      falta: 'Puja la foto per a la portada (o tria una portada d’Estampats o Sòbria).', leyendo: 'Preparant la foto…', error: 'No hem pogut llegir aquesta foto. Prova-ho amb una altra.',
      sinFotoSeguir: 'Puja la foto per poder continuar', elegida: 'Triada:', portada: 'Portada',
      notaDed: 'En aquesta portada, els noms dels nens ja surten en gran al darrere. No cal començar la dedicatòria amb «Per a…» ni amb els seus noms.',
      propone: 'La teva dedicatòria comença per «{x}», i això ja surt al darrere. Ho traiem? Quedaria així: «{y}»', si: 'Sí, treu-ho', no: 'Deixa-la així' },
    en: { colorTapa: 'Cover colour', subir: 'Upload the photo for the cover', subirSub: 'It will be printed in black and white, like the example', homeSubir: 'Upload a photo and see it on the cover', homeSubirSub: 'If you prefer, you can upload it later in the form',
      arrastra: 'Drag the photo to move it and use − / + (or pinch) to zoom in', acercar: 'Zoom', encuadra: 'Frame your photo', tactil: 'Drag the photo with your finger to move it, and pinch it (or use − / +) to zoom in.', raton: 'To move it, click on the photo and drag it. To zoom in, use the − / + buttons (or your mouse wheel over the photo).', cambiar: 'Change photo', quitar: 'Remove', lista: '✓ Photo ready: it will go straight to the form',
      aviso: 'This photo is small and may look blurry when printed. If you have a better-quality one, upload it; if not, you can carry on with this one.',
      bloqueo: 'This photo is too small to print well on the cover. Zoom out a little or upload a better-quality one.',
      bloqueoSinZoom: 'This photo is too small to print well on the cover. Please upload a better-quality one.',
      falta: 'Upload the photo for the cover (or choose a Patterns or Plain cover).', leyendo: 'Getting the photo ready…', error: 'We couldn’t read this photo. Please try another one.',
      sinFotoSeguir: 'Upload the photo to carry on', elegida: 'Chosen:', portada: 'Cover',
      notaDed: 'With this cover, the children’s names already appear in large letters on the back. There’s no need to start your dedication with “For…” or with their names.',
      propone: 'Your dedication starts with “{x}”, which is already on the back. Shall we remove it? It would read: “{y}”', si: 'Yes, remove it', no: 'Keep it as it is' }
  };
  var L = P.idioma(), T = TXT[L] || TXT.es;
  var TIPOS = ['estampado', 'sobria', 'foto'];
  var MAX_TRABAJO = 2400, MAX_VISTA = 1400, ENVIO_ANCHO = 1000;

  var CSS = '.tep-tabs{display:flex;background:#EFE8DE;border-radius:999px;padding:4px;margin:4px 0 14px;max-width:520px}' +
    '.tep-tabs button{all:unset;box-sizing:border-box;flex:1;text-align:center;font:700 14px/1.2 var(--display,"Bricolage Grotesque",system-ui,sans-serif);padding:10px 4px;border-radius:999px;color:#6F5A4C;cursor:pointer}' +
    '.tep-tabs button[aria-selected="true"]{background:#4A2C1F;color:#FBFAF7}.tep-tabs button:focus-visible{outline:3px solid #8C6A55;outline-offset:2px}' +
    '.tep-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:520px}' +
    '.tep-card{all:unset;box-sizing:border-box;border:2px solid #E3D6C8;border-radius:12px;overflow:hidden;background:#fff;cursor:pointer;text-align:center;display:block}' +
    '.tep-card:hover{border-color:#8C6A55}.tep-card[aria-pressed="true"]{border-color:#4A2C1F;box-shadow:0 0 0 2px #4A2C1F}.tep-card:focus-visible{outline:3px solid #8C6A55;outline-offset:2px}' +
    '.tep-card svg{width:100%;aspect-ratio:832/1176;height:auto;display:block}' +
    '.tep-card span{display:block;font:700 10px/1.25 var(--display,"Bricolage Grotesque",system-ui,sans-serif);letter-spacing:.3px;text-transform:uppercase;color:#6F5A4C;padding:6px 2px}' +
    '.tep-card[aria-pressed="true"] span{color:#4A2C1F}' +
    '.tep-lbl{font:700 13px var(--display,"Bricolage Grotesque",system-ui,sans-serif);color:#4A2C1F;margin:0 0 8px}' +
    '.tep-dots{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}' +
    '.tep-dot{all:unset;box-sizing:border-box;width:30px;height:30px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #d6ccbf;position:relative;cursor:pointer;flex:none}' +
    '.tep-dot i{position:absolute;right:-4px;bottom:-4px;width:12px;height:12px;border-radius:50%;border:2px solid #fff}' +
    '.tep-dot[aria-pressed="true"]{box-shadow:0 0 0 2px #4A2C1F}.tep-dot:focus-visible{outline:3px solid #8C6A55;outline-offset:3px}' +
    '.tep-vista{position:relative;width:200px;max-width:62%;margin:0 auto 10px;border-radius:4px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.2)}' +
    '.tep-vista svg{display:block;width:100%;height:auto}' +
    '.tep-arrastre{position:absolute;cursor:grab;touch-action:none;outline:2px dashed rgba(255,255,255,.0)}.tep-arrastre:hover{outline-color:rgba(255,255,255,.7)}.tep-arrastre.moviendo{cursor:grabbing}' +
    '.tep-visor{display:none}@media (max-width:1000px){.tep-arrastre.tep-visor{display:block;position:relative;width:64%;max-width:250px;margin:10px auto 0;overflow:hidden;border-radius:6px;box-shadow:0 3px 12px rgba(0,0,0,.22);background:#d9d4cd;outline:none}.tep-visor img{position:absolute;max-width:none;height:auto;pointer-events:none;-webkit-user-select:none;user-select:none}}' +
    '.tep-up{all:unset;box-sizing:border-box;display:block;width:100%;max-width:520px;border:2px dashed #C9BDAE;border-radius:12px;padding:12px;text-align:center;font:400 13px/1.45 var(--texto,Georgia,serif);color:#6F5A4C;background:#fff;cursor:pointer;margin:0 0 12px}' +
    '.tep-up b{display:block;font:700 14px var(--display,"Bricolage Grotesque",system-ui,sans-serif);color:#4A2C1F}' +
    '.tep-hint{font-size:12.5px;line-height:1.45;color:#6F5A4C;text-align:center;margin:0 0 10px}' +
    '.tep-hint button{all:unset;cursor:pointer;color:#4A2C1F;text-decoration:underline;font-weight:600;margin:0 4px}' +
    '.tep-encuadre{background:#F4EFE7;border:1.5px solid #E3D6C8;border-radius:12px;padding:10px 12px;max-width:520px;margin:0 0 10px;font-size:13px;line-height:1.45;color:#4A2C1F}.tep-encuadre>b{display:block;font:700 14px var(--display,"Bricolage Grotesque",system-ui,sans-serif);margin:0}' +
    '.tep-zoom{display:flex;align-items:center;gap:8px;justify-content:center;font:700 13px var(--display,system-ui,sans-serif);color:#4A2C1F;margin:10px auto 0;max-width:320px}.tep-zoom input{flex:1;accent-color:#4A2C1F;height:28px}' +
    '.tep-zoom button{all:unset;box-sizing:border-box;width:34px;height:34px;flex:none;border-radius:50%;border:1.5px solid #4A2C1F;color:#4A2C1F;font:700 20px/31px var(--display,system-ui,sans-serif);text-align:center;cursor:pointer;background:#fff}.tep-zoom button:hover{background:#4A2C1F;color:#FBFAF7}.tep-zoom button:focus-visible{outline:3px solid #8C6A55;outline-offset:2px}' +
    '.tep-aviso{background:#FFF4DB;border:1px solid #F0D58C;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.45;color:#5a4410;margin:0 0 12px;max-width:520px}' +
    '.tep-aviso.mal{background:#FCECEA;border-color:#E8A29A;color:#7a2318}' +
    '.tep-nota{background:#F4EFE7;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5;color:#4A2C1F;margin:10px 0 0;max-width:520px}' +
    '.tep-nota .tep-bts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tep-nota .tep-bts button{all:unset;cursor:pointer;font:700 13px var(--display,system-ui,sans-serif);padding:7px 14px;border-radius:999px;border:1.5px solid #4A2C1F;color:#4A2C1F}.tep-nota .tep-bts button.si{background:#4A2C1F;color:#FBFAF7}' +
    '.tep-cargando{font-size:13px;color:#6F5A4C;text-align:center;margin:0 0 10px}' +
    '@media (max-width:420px){.tep-card span{font-size:9px;letter-spacing:0;padding:6px 1px}.tep-dots{gap:6px}.tep-dot{width:28px;height:28px}}@media (max-width:360px){.tep-tabs button{font-size:13px}.tep-grid{gap:7px}.tep-dots{gap:4px}.tep-dot{width:24px;height:24px}.tep-dot i{width:10px;height:10px}}';
  function ponCss() { if (document.getElementById('tep-css')) return; var s = document.createElement('style'); s.id = 'tep-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- La foto ----------
  function cargaImagen(blob) {
    return new Promise(function (ok, ko) {
      var u = URL.createObjectURL(blob), i = new Image();
      i.onload = function () { ok({ img: i, url: u }); };
      i.onerror = function () { URL.revokeObjectURL(u); ko(new Error('foto')); };
      i.src = u;
    });
  }
  function aGris(cv) {
    var x = cv.getContext('2d'), d = x.getImageData(0, 0, cv.width, cv.height), p = d.data;
    for (var i = 0; i < p.length; i += 4) { var v = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2]; p[i] = p[i + 1] = p[i + 2] = v; }
    x.putImageData(d, 0, 0);
  }
  function vacio(cv) {
    try {
      var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, paso = Math.max(1, Math.floor(d.length / 4 / 400)) * 4;
      for (var i = paso; i < d.length; i += paso) if (Math.abs(d[i] - d[0]) > 8 || Math.abs(d[i + 1] - d[1]) > 8 || Math.abs(d[i + 2] - d[2]) > 8) return false;
      return true;
    } catch (e) { return false; }
  }
  function aBlob(cv, q) { return new Promise(function (ok) { cv.toBlob(function (b) { ok(b && b.size ? b : null); }, 'image/jpeg', q); }); }
  // Del archivo que sube el cliente a la foto de trabajo (≤ 2400 px, ya derecha) y su vista en blanco y negro
  function preparar(file) {
    return cargaImagen(file).then(function (r) {
      var w = r.img.naturalWidth, h = r.img.naturalHeight, k = Math.min(1, MAX_TRABAJO / Math.max(w, h));
      var cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      cv.getContext('2d').drawImage(r.img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(r.url);
      if (vacio(cv)) throw new Error('vacia');
      return aBlob(cv, .92).then(function (b) { if (!b) throw new Error('blob'); return conVista(b, cv); });
    });
  }
  // La vista en blanco y negro (≤ 1400 px) de una foto de trabajo
  function conVista(blob, cvYa) {
    var p = cvYa ? Promise.resolve(cvYa) : cargaImagen(blob).then(function (r) {
      var c = document.createElement('canvas'); c.width = r.img.naturalWidth; c.height = r.img.naturalHeight; c.getContext('2d').drawImage(r.img, 0, 0); URL.revokeObjectURL(r.url); return c;
    });
    return p.then(function (cv) {
      var k = Math.min(1, MAX_VISTA / Math.max(cv.width, cv.height)), v = document.createElement('canvas');
      v.width = Math.round(cv.width * k); v.height = Math.round(cv.height * k);
      v.getContext('2d').drawImage(cv, 0, 0, v.width, v.height); aGris(v);
      return aBlob(v, .88).then(function (bv) { return { blob: blob, w: cv.width, h: cv.height, src: URL.createObjectURL(bv || blob) }; });
    });
  }
  // Lo que se envía con el pedido: solo el trozo del hueco, en blanco y negro, sin ampliar (como mucho 1000 px de ancho)
  function recorteEnvio(f) {
    return cargaImagen(f.blob).then(function (r) {
      var e = P.encuadre(f), hu = P.hueco(), ow = Math.max(1, Math.min(ENVIO_ANCHO, Math.round(e.w))), oh = Math.round(ow * hu[3] / hu[2]);
      var cv = document.createElement('canvas'); cv.width = ow; cv.height = oh;
      var x = cv.getContext('2d'); x.imageSmoothingQuality = 'high';
      x.drawImage(r.img, e.x * r.img.naturalWidth / f.w, e.y * r.img.naturalHeight / f.h, e.w * r.img.naturalWidth / f.w, e.h * r.img.naturalHeight / f.h, 0, 0, ow, oh);
      URL.revokeObjectURL(r.url); aGris(cv);
      // (si la foto entera salía en blanco ya se avisó al subirla; aquí el trozo puede ser liso de verdad: un cielo, una pared)
      var c = P.calidadFoto(f);
      return { b64: cv.toDataURL('image/jpeg', .9).split(',')[1], w: ow, h: oh, ppp: c ? c.ppp : 0 };
    });
  }

  // ---------- De la home al formulario (IndexedDB) ----------
  var DB = 'tus_portada_web';
  function db() {
    return new Promise(function (ok, ko) {
      try { var r = indexedDB.open(DB, 1); r.onupgradeneeded = function () { r.result.createObjectStore('foto'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = r.onblocked = function () { ko(r.error); }; } catch (e) { ko(e); }
    });
  }
  function dbHaz(modo, fn) { return db().then(function (d) { return new Promise(function (ok, ko) { var tx = d.transaction('foto', modo), out = fn(tx.objectStore('foto')); tx.oncomplete = function () { ok(out && out.result !== undefined ? out.result : out); }; tx.onerror = tx.onabort = function () { ko(tx.error); }; }); }); }
  function guardaWeb(f) {
    return dbHaz('readwrite', function (st) { if (f) st.put({ blob: f.blob, x: f.x, y: f.y, z: f.z, t: Date.now() }, 'actual'); else st.delete('actual'); }).catch(function () {});
  }
  // La foto que se subió en la home (si hay y es de hace menos de 2 días); se borra de allí al recogerla
  function traerDeLaWeb() {
    return dbHaz('readonly', function (st) { return st.get('actual'); }).then(function (v) {
      if (!v || !v.blob || Date.now() - (v.t || 0) > 2 * 86400000) return null;
      return conVista(v.blob).then(function (f) { f.x = v.x; f.y = v.y; f.z = v.z; guardaWeb(null); return f; });
    }).catch(function () { return null; });
  }

  // ---------- La dedicatoria en Sobria y Foto: nota y propuesta de quitar el principio que repite lo de detrás ----------
  // Detrás ya pone en grande «para» y los nombres de los niños, así que se PROPONE (el cliente decide; si no acepta, se
  // imprime tal cual) quitar un «Para X,» inicial o un saludo con los nombres de los niños del formulario:
  // «Lucas, Martina: …», «Lucas y Martina, …», «Lucas: …», «Querida Martina, …», «Lucas i Martina, …», «Dear Lucas, …».
  var PREFIJO = /^\s*((?:para|per\s+a(?:l)?|pel|per\s+la|per\s+l’|per\s+l'|for|to)\s+[^,.:;!\n]{1,60}?(?:[,.:;!]|\n))\s*/i;
  var SALUDO = /^(?:(?:mis|mi|my|els\s+meus|les\s+meves|el\s+meu|la\s+meva)\s+)?(?:querid[oa]s?|estimad[oa]s?|benvolgut(?:s|da|des)?|estimat(?:s|da|des)?|dear(?:est)?|hola|hi|hello)\s+/i;
  var SEPARA = /\s*,\s*|\s+(?:y|e|i|and)\s+|\s*&\s*/i;
  function normal(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ' -]/g, '').trim(); }
  function listaNinos(ninos) { return String(ninos || '').split(SEPARA).map(normal).filter(Boolean); }
  // ¿«Lucas, Martina», «Querida Martina» o «Lucas y Martina» son solo nombres de los niños?
  function soloNombres(cab, ninos) {
    var c = String(cab).trim().replace(SALUDO, ''); if (!c) return false;
    return c.split(SEPARA).map(normal).every(function (p) { return p && ninos.indexOf(p) >= 0; });
  }
  function sinPrefijo(t, ninosTxt) {
    t = String(t || ''); var quita = '', resto = '', ninos = listaNinos(ninosTxt);
    // 1. Un saludo con los nombres de los niños: el más largo que sean solo nombres («Lucas, Martina:» mejor que «Lucas,»)
    if (ninos.length) {
      var re = /[,:;!\n]/g, m;
      while ((m = re.exec(t)) && m.index <= 90) {
        var cab = t.slice(0, m.index);
        if (soloNombres(cab, ninos)) { quita = (cab + (m[0] === '\n' ? '' : m[0])).trim(); resto = t.slice(m.index + 1).trim(); }
      }
    }
    // 2. «Para X,» / «Per a X,» / «For X,» al principio
    if (!quita) { var p = t.match(PREFIJO); if (p) { quita = p[1].replace(/\n$/, '').trim(); resto = t.slice(p[0].length).trim(); } }
    if (!quita || resto.split(/\s+/).length < 3) return null;   // «Para ti, mamá»: no se propone nada
    return { quita: quita, queda: resto.charAt(0).toUpperCase() + resto.slice(1) };
  }

  // ---------- El selector ----------
  // op = { caja, modo: 'form' | 'home', nombre(), genero(), inicial, vista (home: el elemento de la portada grande),
  //        alCambiar(n), alFoto(foto|null) }
  function montar(op) {
    ponCss();
    var caja = op.caja, modo = op.modo || 'form', n = P.diseno(op.inicial || 1).n, foto = null, cargando = false, error = '';
    var tipo = P.diseno(n).oculto ? 'estampado' : P.diseno(n).tipo;
    if (P.diseno(n).oculto && modo === 'home') n = 8;
    var input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'; input.style.display = 'none';
    input.onchange = function () { var f = input.files && input.files[0]; input.value = ''; if (f) subir(f); };
    document.body.appendChild(input);
    function nombre() { return (op.nombre && op.nombre()) || (L === 'en' ? 'Carmen' : 'Carmen'); }
    function opsSvg(extra) { var o = { genero: op.genero ? op.genero() : '' }; for (var k in extra) o[k] = extra[k]; return o; }
    function fotoSvg() { return foto ? { src: foto.src, w: foto.w, h: foto.h, x: foto.x, y: foto.y, z: foto.z } : null; }
    // La portada grande con la foto encuadrada y la zona para arrastrar encima del hueco
    function htmlVista(clase) {
      var d = P.diseno(n), hu = P.hueco();
      var s = P.svg(d.n, nombre(), null, opsSvg({ foto: fotoSvg(), marcador: true, id: 'v' }));
      var a = d.tipo === 'foto' && foto ? '<div class="tep-arrastre" style="left:' + (hu[0] / P.W * 100) + '%;top:' + (hu[1] / P.H * 100) + '%;width:' + (hu[2] / P.W * 100) + '%;height:' + (hu[3] / P.H * 100) + '%" title="' + esc(T.arrastra) + '"></div>' : '';
      return '<div class="' + (clase || 'tep-vista') + '" style="position:relative">' + s + a + '</div>';
    }
    function etiqueta(x) { var d = P.diseno(x == null ? n : x); return d.liso ? P.nombreTipo(d.tipo, L) + ' · ' + P.nombreDe(d, L) : P.nombreDe(d, L); }
    function pinta() {
      var h = '<div class="tep-tabs" role="tablist">' + TIPOS.map(function (t) { return '<button type="button" role="tab" data-t="' + t + '" aria-selected="' + (t === tipo) + '">' + esc(P.nombreTipo(t, L)) + '</button>'; }).join('') + '</div><div class="tep-panel">';
      if (tipo !== 'foto') {
        // Las portadas retiradas (2, 5, 7 y 12) no se ofrecen, pero si un borrador antiguo trae una, se sigue viendo
        var ls = P.lista(tipo); if (tipo === 'estampado' && P.diseno(n).oculto) ls = ls.concat([P.diseno(n)]);
        h += '<div class="tep-grid">' + ls.map(function (d) {
          return '<button type="button" class="tep-card" data-n="' + d.n + '" aria-pressed="' + (d.n === n) + '" aria-label="' + esc(T.portada + ' ' + etiqueta(d.n)) + '">' + P.svg(d.n, nombre(), null, opsSvg({ calidad: 'mini', marcador: true, id: 'm' })) + '<span>' + esc(P.nombreDe(d, L)) + '</span></button>';
        }).join('') + '</div>';
      } else {
        h += '<p class="tep-lbl">' + esc(T.colorTapa) + '</p><div class="tep-dots">' + P.lista('foto').map(function (d) {
          return '<button type="button" class="tep-dot" data-n="' + d.n + '" aria-pressed="' + (d.n === n) + '" aria-label="' + esc(P.nombreDe(d, L)) + '" title="' + esc(P.nombreDe(d, L)) + '" style="background:' + d.fondo + '"><i style="background:' + d.letra + '"></i></button>';
        }).join('') + '</div>';
        if (modo === 'form') h += htmlVista();
        if (cargando) h += '<p class="tep-cargando">' + esc(T.leyendo) + '</p>';
        if (error) h += '<div class="tep-aviso mal">' + esc(error) + '</div>';
        if (!foto) {
          h += '<button type="button" class="tep-up" data-a="subir"><b>📷 ' + esc(modo === 'home' ? T.homeSubir : T.subir) + '</b>' + esc(modo === 'home' ? T.homeSubirSub : T.subirSub) + '</button>';
        } else {
          var huV = P.hueco();
          h += '<div class="tep-encuadre"><b>✥ ' + esc(T.encuadra) + '</b>' +
            // En el móvil: la foto en grande para moverla con el dedo (en el ordenador no se ve)
            '<div class="tep-arrastre tep-visor" style="aspect-ratio:' + huV[2] + '/' + huV[3] + '"><img src="' + foto.src + '" alt="" draggable="false" style="' + visorEstilo() + '"></div>' +
            '<div class="tep-zoom"><span>' + esc(T.acercar) + '</span><button type="button" data-a="menos" aria-label="' + esc(T.acercar) + ' −">−</button><input type="range" min="1" max="4" step="0.01" value="' + (foto.z || 1) + '" aria-label="' + esc(T.acercar) + '"><button type="button" data-a="mas" aria-label="' + esc(T.acercar) + ' +">+</button></div></div>';
          h += '<p class="tep-hint">' + (modo === 'home' ? esc(T.lista) + ' · ' : '') + '<button type="button" data-a="subir">' + esc(T.cambiar) + '</button><button type="button" data-a="quitar">' + esc(T.quitar) + '</button></p>';
          h += '<div class="tep-calidad"></div>';
        }
        h += '<div class="tep-nota-foto"></div>';
      }
      h += '</div>';
      caja.innerHTML = h;
      pintaCalidad();
      if (op.vista) op.vista.innerHTML = htmlVista(op.claseVista || 'tep-vista-grande');
      if (op.alPintar) op.alPintar();
    }
    function pintaCalidad() {
      var c = caja.querySelector('.tep-calidad'); if (!c) return;
      var q = P.calidadFoto(foto);
      c.innerHTML = !q || q.nivel === 'ok' ? '' : '<div class="tep-aviso' + (q.nivel === 'bloqueo' ? ' mal' : '') + '">⚠️ ' + esc(q.nivel === 'bloqueo' ? ((foto.z || 1) > 1.05 ? T.bloqueo : T.bloqueoSinZoom) : T.aviso) + '</div>';
    }
    // Solo mueve la foto (sin volver a dibujar la portada): arrastrar va fluido en el móvil
    function mueveFoto() {
      var e = P.encuadre(foto), hu = P.hueco();
      [].slice.call(caja.querySelectorAll('.tep-vista image')).concat(op.vista ? [].slice.call(op.vista.querySelectorAll('image')) : []).forEach(function (im) {
        im.setAttribute('x', (hu[0] - e.x * e.s).toFixed(2)); im.setAttribute('y', (hu[1] - e.y * e.s).toFixed(2));
        im.setAttribute('width', (foto.w * e.s).toFixed(2)); im.setAttribute('height', (foto.h * e.s).toFixed(2));
      });
      [].slice.call(caja.querySelectorAll('.tep-visor img')).forEach(function (im) { im.setAttribute('style', visorEstilo()); });
      pintaCalidad();
    }
    // Dónde va la foto dentro del visor del móvil (en % del hueco)
    function visorEstilo() {
      var e = P.encuadre(foto), hu = P.hueco();
      return 'left:' + (-e.x * e.s / hu[2] * 100).toFixed(3) + '%;top:' + (-e.y * e.s / hu[3] * 100).toFixed(3) + '%;width:' + (foto.w * e.s / hu[2] * 100).toFixed(3) + '%';
    }
    function cambia() { if (op.alCambiar) op.alCambiar(n); }
    function fotoCambia() { if (op.alFoto) op.alFoto(foto); if (modo === 'home') guardaWeb(foto); cambia(); }
    var guardaT = null;
    function fotoMovida() { clearTimeout(guardaT); guardaT = setTimeout(fotoCambia, 400); }
    function subir(file) {
      cargando = true; error = ''; pinta();
      preparar(file).then(function (f) {
        if (foto && foto.src) URL.revokeObjectURL(foto.src);
        f.x = .5; f.y = .5; f.z = 1; foto = f; cargando = false; pinta(); fotoCambia();
      }).catch(function () { cargando = false; error = T.error; pinta(); });
    }
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !caja.contains(b)) return;
      if (b.dataset.t) { tipo = b.dataset.t; if (P.diseno(n).tipo !== tipo) n = P.otroTipo(n, tipo); pinta(); cambia(); return; }
      if (b.dataset.n) { n = +b.dataset.n; pinta(); cambia(); return; }
      if (b.dataset.a === 'subir') { input.click(); return; }
      if ((b.dataset.a === 'mas' || b.dataset.a === 'menos') && foto) { ponZoom((foto.z || 1) + (b.dataset.a === 'mas' ? .25 : -.25)); return; }
      if (b.dataset.a === 'quitar') { if (foto && foto.src) URL.revokeObjectURL(foto.src); foto = null; error = ''; pinta(); fotoCambia(); }
    });
    caja.addEventListener('input', function (ev) {
      if (ev.target.type !== 'range' || !foto) return;
      foto.z = +ev.target.value; ajusta(); mueveFoto(); fotoMovida();
    });
    // Que el centro elegido no deje nunca un hueco vacío
    function ajusta() {
      var e = P.encuadre(foto); foto.x = (e.x + e.w / 2) / foto.w; foto.y = (e.y + e.h / 2) / foto.h;
    }
    // Ampliar: con los botones − / +, la barra, la rueda del ratón o pellizcando con dos dedos
    function ponZoom(z) {
      if (!foto) return; foto.z = Math.max(1, Math.min(4, z)); ajusta(); mueveFoto(); fotoMovida();
      [].slice.call(caja.querySelectorAll('.tep-zoom input')).forEach(function (r) { r.value = foto.z; });
    }
    function enArrastre(t) { var a = t && t.closest && t.closest('.tep-arrastre'); if (!a) return null; var cont = a.parentNode; return (caja.contains(cont) || (op.vista && op.vista.contains(cont))) ? a : null; }
    document.addEventListener('wheel', function (ev) {
      if (!foto || !enArrastre(ev.target)) return;
      ev.preventDefault(); ponZoom((foto.z || 1) * (ev.deltaY < 0 ? 1.08 : 1 / 1.08));
    }, { passive: false });
    var dedos = {}, pelliz = null;
    function distDedos() { var k = Object.keys(dedos); if (k.length < 2) return 0; var a = dedos[k[0]], b = dedos[k[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    // Arrastrar la foto dentro del hueco (ratón o dedo)
    var arr = null;
    document.addEventListener('pointerdown', function (ev) {
      var a = ev.target.closest && ev.target.closest('.tep-arrastre'); if (!a || !foto) return;
      var cont = a.parentNode; if (!(caja.contains(cont) || (op.vista && op.vista.contains(cont)))) return;
      ev.preventDefault(); a.classList.add('moviendo');
      dedos[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      if (Object.keys(dedos).length >= 2) { pelliz = { d: distDedos(), z: foto.z || 1 }; arr = null; return; }
      try { a.setPointerCapture(ev.pointerId); } catch (e) {}
      arr = { a: a, x: ev.clientX, y: ev.clientY, fx: foto.x, fy: foto.y, px: a.classList.contains('tep-visor') ? a.getBoundingClientRect().width / P.hueco()[2] : cont.getBoundingClientRect().width / P.W };
    });
    document.addEventListener('pointermove', function (ev) {
      if (dedos[ev.pointerId]) { dedos[ev.pointerId] = { x: ev.clientX, y: ev.clientY }; if (pelliz && foto) { var d = distDedos(); if (d && pelliz.d) ponZoom(pelliz.z * d / pelliz.d); return; } }
      if (!arr || !foto) return;
      var e = P.encuadre(foto), dx = (ev.clientX - arr.x) / arr.px / e.s, dy = (ev.clientY - arr.y) / arr.px / e.s;
      foto.x = arr.fx - dx / foto.w; foto.y = arr.fy - dy / foto.h; ajusta(); mueveFoto();
    });
    function suelta(ev) { if (ev && dedos[ev.pointerId]) { delete dedos[ev.pointerId]; if (Object.keys(dedos).length < 2 && pelliz) { pelliz = null; [].slice.call(document.querySelectorAll('.tep-arrastre.moviendo')).forEach(function (x) { x.classList.remove('moviendo'); }); fotoMovida(); } } if (!arr) return; arr.a.classList.remove('moviendo'); arr = null; fotoMovida(); }
    document.addEventListener('pointerup', suelta); document.addEventListener('pointercancel', suelta);
    pinta();
    return {
      n: function () { return n; },
      tipo: function () { return P.diseno(n).tipo; },
      pon: function (x) { var d = P.diseno(x); n = d.n; tipo = d.oculto ? 'estampado' : d.tipo; pinta(); },
      repinta: pinta,
      etiqueta: etiqueta,
      htmlVista: htmlVista,
      foto: function () { return foto; },
      ponFoto: function (f) { if (foto && foto.src && (!f || f.src !== foto.src)) URL.revokeObjectURL(foto.src); foto = f; if (foto) { foto.z = foto.z || 1; if (foto.x == null) foto.x = .5; if (foto.y == null) foto.y = .5; ajusta(); } pinta(); },
      ponFotoBlob: function (blob, rec) { return conVista(blob).then(function (f) { rec = rec || {}; f.x = rec.x; f.y = rec.y; f.z = rec.z; foto = f; foto.z = foto.z || 1; if (foto.x == null) foto.x = .5; if (foto.y == null) foto.y = .5; ajusta(); pinta(); return f; }); },
      recorte: function () { return foto ? { x: +foto.x.toFixed(4), y: +foto.y.toFixed(4), z: +(+foto.z).toFixed(3), w: foto.w, h: foto.h } : null; },
      calidad: function () { return P.calidadFoto(foto); },
      // Qué impide seguir: '' si todo bien
      problema: function () { if (P.diseno(n).tipo !== 'foto') return ''; if (!foto) return T.falta; var q = P.calidadFoto(foto); return q && q.nivel === 'bloqueo' ? ((foto.z || 1) > 1.05 ? T.bloqueo : T.bloqueoSinZoom) : ''; },
      envio: function () { return foto && P.diseno(n).tipo === 'foto' ? recorteEnvio(foto) : Promise.resolve(null); },
      // La nota de la dedicatoria (y la propuesta de quitar «Para X,» o el saludo con los nombres) en un elemento;
      // ded = el cuadro de la dedicatoria; ninos = los nombres de los niños del formulario («Lucas y Martina»)
      notaDedicatoria: function (el, ded, ninos) {
        if (!el) return;
        if (!P.diseno(n).liso) { el.innerHTML = ''; el.hidden = true; return; }   // Sobria y Foto llevan «para…» detrás
        var s = ded ? sinPrefijo(ded.value, ninos) : null;
        el.hidden = false;
        el.innerHTML = '<div class="tep-nota">' + esc(T.notaDed) + (s ? '<div style="margin-top:8px">' + esc(T.propone.replace('{x}', s.quita).replace('{y}', s.queda)) + '</div><div class="tep-bts"><button type="button" class="si">' + esc(T.si) + '</button><button type="button" class="no">' + esc(T.no) + '</button></div>' : '') + '</div>';
        if (s) {
          el.querySelector('.si').onclick = function () { ded.value = s.queda; ded.dispatchEvent(new Event('input', { bubbles: true })); };
          el.querySelector('.no').onclick = function () { var b = el.querySelector('.tep-nota'); b.removeChild(b.lastChild); b.removeChild(b.lastChild); ded.dataset.tepNo = ded.value; };
          if (ded.dataset.tepNo === ded.value) { var b = el.querySelector('.tep-nota'); b.removeChild(b.lastChild); b.removeChild(b.lastChild); }
        }
      },
      textos: T
    };
  }
  window.TUSElegir = { montar: montar, traerDeLaWeb: traerDeLaWeb, guardaWeb: guardaWeb, conVista: conVista, sinPrefijo: sinPrefijo, TXT: TXT };
})();
