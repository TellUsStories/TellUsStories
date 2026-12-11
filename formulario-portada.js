// La portada en el formulario (es, ca y en): une el selector de elegir-portada.js con el borrador, las fotos y el envío.
// La foto de la portada Foto se guarda como las demás fotos del borrador: en IndexedDB ('tus_borrador_fotos', clave
// 'portada') y con copia en el servidor (/api/recordatorio, id 'portada'); su encuadre va en el borrador (portadaFoto).
// Usa funciones del formulario (fotosTx, fotosRed, fotosServidor, saveDraft, fotosRecuperadas): se llaman ya cargado.
(function () {
  function $(id) { return document.getElementById(id); }
  function monta(cfg) {
    var E = TUSElegir, T = null, guardaT = null;
    var sel = E.montar({
      caja: $('portada-elegir'), modo: 'form', inicial: cfg.inicial || 1,
      nombre: cfg.nombre, genero: cfg.genero,
      alCambiar: function (n) { pintaTextos(); if (cfg.alCambiar) cfg.alCambiar(n); },
      alFoto: function (f) { guardaFoto(f); }
    });
    T = sel.textos;
    function pintaTextos() {
      var pn = $('portada-nombre'); if (pn) pn.textContent = sel.etiqueta();
      var fa = $('portadaFalta'); if (fa && !sel.problema()) fa.hidden = true;
      var ninos = ($('childNames') || {}).value || '';   // para reconocer un saludo con sus nombres
      sel.notaDedicatoria($('portadaNota'), $('dedicatoria'), ninos);
      sel.notaDedicatoria($('dedNotaPortada'), $('dedicatoria'), ninos);
    }
    // Al escribir la dedicatoria (o los nombres de los niños), la nota y la propuesta se ponen al día
    document.addEventListener('input', function (e) { if (e.target && (e.target.id === 'dedicatoria' || e.target.id === 'childNames')) { clearTimeout(guardaT); guardaT = setTimeout(pintaTextos, 250); } });
    // La foto en el borrador (IndexedDB) y su copia en el servidor
    function guardaFoto(f) {
      var listo = typeof fotosRecuperadas !== 'undefined' ? fotosRecuperadas : Promise.resolve();
      listo.then(function () {
        if (typeof enviado !== 'undefined' && enviado) return;
        try {
          fotosTx('readwrite', function (st) { if (f) st.put({ blob: f.blob, nombre: 'portada.jpg' }, 'portada'); else st.delete('portada'); }).catch(function () {});
          if (f) { fotosRed.portada = f.blob; setTimeout(fotosServidor, 50); } else delete fotosRed.portada;
        } catch (e) {}
      });
      setTimeout(function () { try { saveDraft(); } catch (e) {} }, 0);
      pintaTextos();
    }
    function avisa(msg) {
      var fa = $('portadaFalta');
      if (!fa) { fa = document.createElement('div'); fa.id = 'portadaFalta'; fa.className = 'tep-aviso mal'; $('portada-elegir').parentNode.insertBefore(fa, $('portada-elegir')); }
      fa.textContent = msg; fa.hidden = false;
      $('portada-elegir').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    pintaTextos();
    return {
      n: sel.n, tipo: sel.tipo, etiqueta: sel.etiqueta,
      repinta: function () { sel.repinta(); pintaTextos(); },
      pon: function (n) { if (+n !== sel.n()) sel.pon(n); pintaTextos(); },
      recorte: sel.recorte,
      // Desde fotosRecupera(): la foto del borrador vuelve con su encuadre
      recupera: function (blob) {
        var rec = null; try { rec = (JSON.parse(localStorage.getItem('tus_borrador_v2') || 'null') || {}).portadaFoto; } catch (e) {}
        E.conVista(blob).then(function (f) {
          if (sel.foto()) return;   // ya ha subido otra mientras tanto
          if (rec) { f.x = rec.x; f.y = rec.y; f.z = rec.z; }
          sel.ponFoto(f); try { fotosRed.portada = blob; } catch (e) {} pintaTextos();
        }).catch(function () {});
      },
      // La foto que se subió en «Haz la portada» de la web (si la hay)
      traerDeLaWeb: function () {
        return E.traerDeLaWeb().then(function (f) { if (f && !sel.foto()) { sel.ponFoto(f); guardaFoto(f); } });
      },
      problema: sel.problema,
      avisa: avisa,
      // Comprueba antes de enviar: '' si se puede seguir
      compruebaEnvio: function () { var p = sel.problema(); if (p) avisa(p); return !p; },
      // Lo que se añade al pedido: portadaTipo siempre; foto_portada (base64 JPEG sin prefijo, en blanco y negro, ya
      // recortada al hueco 220:272, como mucho 1000 px de ancho) y foto_portada_ppp solo en Foto. null = la foto falló
      anadeAlPedido: function (payload) {
        payload.portadaTipo = sel.tipo();
        if (sel.tipo() !== 'foto') return Promise.resolve(true);
        return sel.envio().then(function (r) {
          if (!r || !r.b64) { avisa(T.error); return false; }
          payload.foto_portada = r.b64; payload.foto_portada_ppp = r.ppp;
          var c = sel.recorte(); payload.foto_portada_encuadre = c ? JSON.stringify(c) : '';
          return true;
        }).catch(function () { avisa(T.error); return false; });
      },
      textos: T
    };
  }
  window.TUSFormPortada = { monta: monta };
})();
