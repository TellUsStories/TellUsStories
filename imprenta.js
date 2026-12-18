// Plantillas de impresi\u00f3n de Tale Us Stories (Gelato, fotolibro 21 \u00d7 28 cm).
// Todo se mide en mil\u00edmetros: hcti las renderiza a ~300 ppp y Make las junta en el PDF de imprenta.
// Necesita portadas.js (la portada delantera es la misma que se ve en la web y en el formulario).
(function () {
  var SANGRADO = 4;                       // Gelato pide 4 mm de sangrado por cada lado
  var PAG = { w: 210 + 2 * SANGRADO, h: 280 + 2 * SANGRADO };
  var PAPEL = '#F9F3E8', TINTA = '#3D2B1F';
  // Letras de Sobria y Foto (Inter) y de su contraportada (Mansalva): solo se cargan al dibujar una de ellas
  // (con los estampados no cambia nada)
  function letrasLisas() {
    if (typeof document === 'undefined' || document.querySelector('link[href*="Mansalva"]')) return;
    var lf = document.createElement('link'); lf.rel = 'stylesheet';
    lf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@500;800&family=Mansalva&display=block';
    (document.head || document.documentElement).appendChild(lf);
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- P\u00e1gina interior (218 \u00d7 288 mm con sangrado) ----------
  // o = { diseno (1\u20138), img, titulo, texto, numero, sobresale }. texto puede llevar <span class="hl">\u2026</span> (lo escribe Claude).
  // Sin t\u00edtulo ni texto = p\u00e1gina de solo ilustraci\u00f3n.
  // Con dise\u00f1o: la acuarela de la portada hace de marco y encima va una hoja de papel con la doble l\u00ednea
  // en la tinta del dise\u00f1o; arriba el t\u00edtulo, una estrella dorada y el texto; la ilustraci\u00f3n llena la hoja.
  // ---------- Marco de las páginas interiores de Sobria y Foto (diseños lisos, n 13–28) ----------
  // Cris eligió el 11/12 la opción 'a'. Para cambiar de opción, cambiar SOLO esta línea:
  //   'a' = marco liso del color de la tapa
  //   'b' = marco del color de la tapa con un filete fino del color de la letra alrededor de la hoja
  //   'c' = como 'a' y, en Foto, una franja del color de la letra en el lado del lomo
  var MARCO_LISO = 'a';
  // Lo que va encima del marco liso (filete o franja), según MARCO_LISO. lomoDcha = el lomo queda a la derecha de la página
  function extraLiso(d, M, lomoDcha) {
    if (!d.liso) return '';
    if (MARCO_LISO === 'b') return '<div style="position:absolute;inset:' + (M - 2.6) + 'mm;border:.5mm solid ' + d.letra + ';pointer-events:none"></div>';
    if (MARCO_LISO === 'c' && d.tipo === 'foto') return '<div style="position:absolute;top:0;bottom:0;' + (lomoDcha ? 'right' : 'left') + ':0;width:' + (SANGRADO + 5) + 'mm;background:' + d.letra + '"></div>';
    return '';
  }
  // Los pedidos de Sobria y Foto que lleguen de Make solo con color (n 13–28) también llevan su marco
  function disenoDe(o) {
    if (o.diseno) return o.diseno;
    var c = String(o.color || '').trim();
    return /^(1[3-9]|2[0-8])$/.test(c) ? c : '';
  }
  function pagina(o) {
    var conTexto = !!(o.titulo || o.texto);
    if (!disenoDe(o)) return paginaSinMarco(o, conTexto);
    var d = TUSPortadas.diseno(disenoDe(o)), M = { x: SANGRADO + 11, y: SANGRADO + 11 }, marco = TUSPortadas.fondo(d, 'hd');   // 11 mm de marco visible
    // o.sobresale: la ilustraci\u00f3n baja por encima del marco hasta el borde de la p\u00e1gina (en ~1 de cada 4 p\u00e1ginas).
    // La hoja llega entonces hasta abajo y la doble l\u00ednea se desvanece antes de llegar a la ilustraci\u00f3n.
    var sale = !!o.sobresale;
    var lineas = sale ? '-webkit-mask-image:linear-gradient(#000 50%,transparent 72%);mask-image:linear-gradient(#000 50%,transparent 72%);' : '';
    // En el libro las p\u00e1ginas pares de la historia quedan a la izquierda (la 1 va a la derecha): su marco va en
    // espejo para que, en el centro del libro abierto, el estampado de una p\u00e1gina contin\u00fae reflejado en la otra
    var espejo = numero(o) && numero(o) % 2 === 0 ? 'transform:scaleX(-1);' : '';
    var h = '<style>.tus-pag .hl{color:inherit;font-weight:500}</style>' +
      '<div class="tus-pag" style="position:relative;overflow:hidden;width:' + PAG.w + 'mm;height:' + PAG.h + 'mm;background:' + (d.liso ? d.fondo : d.papel) + '">' +
      // Sobria y Foto: el marco es el color liso de la tapa (sin acuarela)
      (d.liso ? extraLiso(d, M.x, !!espejo) : '<img src="' + marco + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;' + espejo + '">') +
      '<div style="position:absolute;left:' + M.x + 'mm;right:' + M.x + 'mm;top:' + M.y + 'mm;bottom:' + (sale ? 0 : M.y) + 'mm;overflow:hidden;background:' + PAPEL + ';box-shadow:0 .6mm 1.6mm rgba(40,25,10,.25)">' +
        '<div style="position:absolute;inset:0;pointer-events:none;z-index:2;' + lineas + '">' +
          '<div style="position:absolute;inset:2.6mm;border:.6mm solid ' + d.titulo + '"></div>' +
          '<div style="position:absolute;inset:3.9mm;border:.25mm solid ' + d.titulo + '"></div>' +
        '</div>' +
        // La ilustraci\u00f3n ocupa todo el ancho de la hoja, apoyada abajo, y NUNCA se recorta: al cargar, encajar()
        // mira d\u00f3nde empieza el dibujo de verdad y, si se meter\u00eda bajo el texto, la reduce lo justo (ver encajar).
        '<img src="' + esc(o.img) + '" crossorigin="anonymous" onload="TUSImprenta.encajar(this)" onerror="TUSImprenta.encajar(this)" style="position:absolute;left:0;bottom:0;width:100%;display:block">' +
        // o.textura: si o.img es la ilustraci\u00f3n ampliada con IA (m\u00e1s n\u00edtida pero algo lisa), encima va la original a
        // media transparencia para que no se pierda la textura de la acuarela. encajar() la coloca igual que la otra.
        (o.textura ? '<img class="tus-tex" src="' + esc(o.textura) + '" style="position:absolute;left:0;bottom:0;width:100%;display:block;opacity:.45;pointer-events:none">' : '') +
        '<div style="position:absolute;inset:0;display:flex;flex-direction:column">';
    if (conTexto) {
      h += '<div class="tus-txt" style="flex:none;position:relative;z-index:1;box-sizing:border-box;padding:13mm 13mm 3mm;text-align:center">' +
          '<div style="font-family:\'Dancing Script\',cursive;font-weight:500;font-size:14mm;line-height:1.1;color:' + d.titulo + '">' + esc(o.titulo) + '</div>' +
          '<div style="color:#E3A93C;font-size:6mm;line-height:1;margin:2.5mm 0 3mm">\u2605</div>' +
          '<p style="font-family:\'Cormorant Garamond\',serif;font-weight:500;font-size:7mm;line-height:1.42;color:' + d.titulo + ';margin:0">' + (o.texto || '') + '</p>' +
        '</div>';
    }
    h += '</div></div>';
    // N\u00famero de p\u00e1gina: una etiqueta redonda de papel centrada abajo, encima del marco de acuarela
    // (queda a ~8 mm del corte, dentro de la zona segura) y con la tinta del dise\u00f1o
    if (numero(o)) h += '<div style="position:absolute;left:50%;bottom:' + (M.y - 5) + 'mm;transform:translateX(-50%);width:10mm;height:10mm;border-radius:50%;background:' + PAPEL + ';border:.35mm solid ' + d.titulo + ';box-shadow:0 .4mm 1mm rgba(40,25,10,.2);display:flex;align-items:center;justify-content:center;font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:5mm;line-height:1;color:' + d.titulo + ';z-index:3">' + numero(o) + '</div>';
    return h + '</div>';
  }
  // Coloca la ilustraci\u00f3n de una p\u00e1gina con marco sin cortar nunca nada:
  // 1. Lee la imagen (PiAPI permite leerla) y busca d\u00f3nde empieza y d\u00f3nde acaba el dibujo de verdad, sin
  //    contar el crema vac\u00edo de arriba y de abajo; ese crema pasa a ser el color de la hoja (y del fondo del
  //    texto), as\u00ed no se nota d\u00f3nde empieza la imagen ni asoma nada por detr\u00e1s de las letras.
  // 2. Encaja el dibujo en el hueco que queda bajo el texto: lo m\u00e1s grande posible (como mucho a todo el
  //    ancho), centrado, y si sobra hueco lo reparte arriba y abajo. Si hay que reducirlo, funde sus lados
  //    con la hoja. Si no se puede leer la imagen, la trata como si el dibujo ocupara toda la imagen.
  // Papel igual en todas las paginas (19/11): antes de encajar, el crema del dibujo se lleva al crema de
  // referencia (PAPEL_OBJ, el de la pag. 3 del libro de Ana). Solo se tocan los puntos claros y poco
  // saturados (el papel); el dibujo no cambia. Se hace en cada montaje, asi cualquier cambio sale igual.
  // Si la pagina ya lleva filtro de color (igualar colores a mano) o no se puede leer, no se toca.
  var PAPEL_OBJ = [250, 242, 228];
  // Cada punto se mueve segun lo que se parece al papel medido (m): el papel entero, del todo; lo que se
  // aleja, cada vez menos; el dibujo, nada
  function ajustePapel(px, delta, m) {
    for (var k = 0; k < px.length; k += 4) {
      var r = px[k], g = px[k + 1], b = px[k + 2];
      var dist = Math.abs(r - m[0]) + Math.abs(g - m[1]) + Math.abs(b - m[2]);
      var w = dist <= 14 ? 1 : 1 - (dist - 14) / 46;
      if (w <= 0) continue;
      px[k] = r + delta[0] * w; px[k + 1] = g + delta[1] * w; px[k + 2] = b + delta[2] * w;
    }
  }
  function igualarPapel(img) {
    img.dataset.pap = '1';
    try {
      var fl = getComputedStyle(img).filter;
      if (fl && fl !== 'none') return false;
      var W = img.naturalWidth, H = img.naturalHeight;
      if (!W || !H) return false;
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.drawImage(img, 0, 0);
      var dat = x.getImageData(0, 0, W, H), px = dat.data, s, n;
      // 11/12: si el papel salio amarillento tras un retoque (p. ej. 246,236,212), con el criterio estricto no se
      // encontraba papel y no se corregia; entonces se mira otra vez con un criterio algo mas amplio.
      var medir = function (minV, sat) {
        s = [0, 0, 0]; n = 0;
        for (var k = 0; k < px.length; k += 16) {
          var r = px[k], g = px[k + 1], b = px[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          if (mn >= minV && (mx - mn) / mx < sat) { s[0] += r; s[1] += g; s[2] += b; n++; }
        }
      };
      medir(215, 0.13);
      if (n < px.length / 16 * 0.01) medir(200, 0.17);
      if (n < px.length / 16 * 0.01) return false;
      var m = [s[0] / n, s[1] / n, s[2] / n];
      var delta = [PAPEL_OBJ[0] - m[0], PAPEL_OBJ[1] - m[1], PAPEL_OBJ[2] - m[2]];
      img.dataset.pap = '2';   // el papel del dibujo es ya el de referencia: la hoja lleva ese mismo crema
      if (Math.max(Math.abs(delta[0]), Math.abs(delta[1]), Math.abs(delta[2])) < 2) return false;
      ajustePapel(px, delta, m);
      x.putImageData(dat, 0, 0);
      var tex = img.parentNode.querySelector('.tus-tex');
      if (tex && tex.src) {
        var t2 = new Image(); t2.crossOrigin = 'anonymous';
        t2.onload = function () {
          try {
            var c2 = document.createElement('canvas'); c2.width = t2.naturalWidth; c2.height = t2.naturalHeight;
            var x2 = c2.getContext('2d'); x2.drawImage(t2, 0, 0);
            var d2 = x2.getImageData(0, 0, c2.width, c2.height); ajustePapel(d2.data, delta, m);x2.putImageData(d2, 0, 0);
            tex.src = c2.toDataURL('image/jpeg', 0.95);
          } catch (e) {}
        };
        t2.src = tex.src;
      }
      img.src = c.toDataURL('image/png');
      return true;
    } catch (e) { return false; }
  }
  // Borde entre el texto y el dibujo (7/12, libro de Carlota): si el cielo del dibujo es de otro crema que el
  // papel, se notaba una linea. Desde un poco antes de donde empieza el dibujo y a lo largo del 16 % de su alto, los
  // cremas muy claros y poco saturados (cielo, papel) se llevan poco a poco al color de la hoja. El dibujo
  // (personas, cometas, colores) no se toca. Se hace en cada montaje.
  function suavizarCielo(img, t, P) {
    try {
      var W = img.naturalWidth, H = img.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.drawImage(img, 0, 0);
      var y0 = Math.max(0, Math.round((t - 0.04) * H)), ym = Math.round(t * H), y1 = Math.min(H, Math.round((t + 0.16) * H));
      var dat = x.getImageData(0, y0, W, y1 - y0), px = dat.data;
      for (var y = y0; y < y1; y++) {
        var f = y <= ym ? 1 : 1 - (y - ym) / (y1 - ym); f = f * f * (3 - 2 * f);
        for (var i = 0; i < W; i++) {
          var k = ((y - y0) * W + i) * 4, r = px[k], g = px[k + 1], b = px[k + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
          var wc = Math.max(0, Math.min(1, (mn - 190) / 25)) * Math.max(0, Math.min(1, (0.2 - sat) / 0.1)), w = f * wc;
          if (w <= 0) continue;
          px[k] = r + (P[0] - r) * w; px[k + 1] = g + (P[1] - g) * w; px[k + 2] = b + (P[2] - b) * w;
        }
      }
      x.putImageData(dat, 0, y0); img.src = c.toDataURL('image/png'); return true;
    } catch (e) { return false; }
  }
  function encajar(img) {
    if (img.dataset.pap == null && igualarPapel(img)) return;
    var hoja = img.parentNode, txt = hoja.querySelector('.tus-txt');
    if (img.dataset.ini == null) {
      img.dataset.ini = '0';
      var t = 0, b = 1;
      try {
        var w = 120, hh = Math.round(w * img.naturalHeight / img.naturalWidth), c = document.createElement('canvas');
        c.width = w; c.height = hh;
        // Si la p\u00e1gina lleva filtro de color (igualar colores), se mide el dibujo ya filtrado: as\u00ed el papel coge
        // el mismo crema y no se ve un rect\u00e1ngulo alrededor del dibujo
        var x = c.getContext('2d'), fl = getComputedStyle(img).filter;
        if (fl && fl !== 'none') x.filter = fl;
        x.drawImage(img, 0, 0, w, hh);
        var px = x.getImageData(0, 0, w, hh).data, fondo = [0, 0, 0], n = 0, y, i;
        for (y = 0; y < 3; y++) for (i = 0; i < w; i++) { var k = (y * w + i) * 4; fondo[0] += px[k]; fondo[1] += px[k + 1]; fondo[2] += px[k + 2]; n++; }
        fondo = fondo.map(function (v) { return Math.round(v / n); });
        // Una fila es dibujo si m\u00e1s del 4 % de sus puntos se distinguen del crema (as\u00ed las estrellitas
        // sueltas no cuentan)
        function esDibujo(y) {
          var distintos = 0;
          for (var i = 0; i < w; i++) { var j = (y * w + i) * 4; if (Math.abs(px[j] - fondo[0]) + Math.abs(px[j + 1] - fondo[1]) + Math.abs(px[j + 2] - fondo[2]) > 45) distintos++; }
          return distintos > w * 0.04;
        }
        // El dibujo empieza donde hay "cuerpo": al menos 8 de las 12 filas siguientes son dibujo (una raya
        // suelta o unas estrellitas no cuentan, y luego se funden con el papel)
        var fila = [];
        for (y = 0; y < hh; y++) fila.push(esDibujo(y) ? 1 : 0);
        function cuerpo(y0) { var n = 0; for (var k = y0; k < Math.min(hh, y0 + 12); k++) n += fila[k]; return n >= 8; }
        for (y = 0; y < hh && !cuerpo(y); y++);
        while (y < hh && !fila[y]) y++;
        t = y / hh;
        for (y = hh - 1; y > t * hh && !cuerpo(Math.max(0, y - 11)); y--);
        b = Math.min(1, (y + 1) / hh);
        if (img.dataset.pap === '2') fondo = PAPEL_OBJ.slice();
        var c = 'rgb(' + fondo.join(',') + ')';
        hoja.style.background = c;
        // El texto lleva detr\u00e1s el mismo crema, fundido abajo: nada del dibujo asoma entre las letras
        if (txt) txt.style.background = 'linear-gradient(' + c + ' calc(100% - 3mm),rgba(' + fondo.join(',') + ',0))';
      } catch (e) { t = 0; b = 1; }
      if (b - t < 0.05) { t = 0; b = 1; }
      img.dataset.t = t; img.dataset.b = b;
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { encajar(img); });
      // 7/12: el cielo del dibujo se iguala poco a poco con el papel (ver suavizarCielo)
      if (img.dataset.cie == null && t > 0.02) { img.dataset.cie = '1'; if (suavizarCielo(img, t, img.dataset.pap === '2' ? PAPEL_OBJ : fondo)) return; }
    }
    var t2 = parseFloat(img.dataset.t) || 0, b2 = parseFloat(img.dataset.b) || 1, W = hoja.clientWidth, H = hoja.clientHeight;
    var ih = W * (img.naturalHeight || 4) / (img.naturalWidth || 3);
    var limite = txt ? txt.offsetTop + txt.offsetHeight + W * 0.015 : W * 0.04;   // ~3 mm bajo el texto
    var abajo = H - W * 0.035;                                                      // ~6,5 mm sobre el borde de abajo
    var alto = (b2 - t2) * ih;                                                       // alto del dibujo a todo el ancho
    // Nunca m\u00e1s ancho que el hueco entre las dobles l\u00edneas del marco (5 % menos que la hoja)
    var s = Math.max(0.3, Math.min(0.95, (abajo - limite) / alto));
    // El dibujo, centrado en el hueco; si es de los que llegan hasta abajo (escena completa), apoyado sobre
    // la l\u00ednea de abajo, nunca encima de ella
    var arribaDibujo = b2 > 0.97 ? Math.max(limite, abajo - alto * s) : limite + ((abajo - limite) - alto * s) / 2;
    img.style.width = (W * s) + 'px';
    img.style.left = ((W - W * s) / 2) + 'px';
    img.style.bottom = 'auto';
    img.style.top = (arribaDibujo - t2 * ih * s) + 'px';
    // Lo que queda por encima del dibujo (estrellitas, rayas sueltas) se funde con el papel, y los lados y el
    // borde de abajo tambi\u00e9n, para que el dibujo nunca acabe en un corte recto junto al marco
    var arriba = 'linear-gradient(transparent ' + Math.max(0, t2 * 100 - 3).toFixed(1) + '%,#000 ' + Math.max(4, t2 * 100).toFixed(1) + '%)',
      lados = 'linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)',
      bajo = 'linear-gradient(#000 ' + Math.max(50, b2 * 100 - 4).toFixed(1) + '%,transparent ' + Math.min(100, b2 * 100).toFixed(1) + '%)';
    img.style.webkitMaskImage = img.style.maskImage = arriba + ',' + lados + ',' + bajo;
    img.style.webkitMaskComposite = 'source-in, source-in'; img.style.maskComposite = 'intersect, intersect';
    var tex = hoja.querySelector('.tus-tex');
    if (tex) ['width', 'left', 'bottom', 'top', 'webkitMaskImage', 'maskImage', 'webkitMaskComposite', 'maskComposite'].forEach(function (p) { tex.style[p] = img.style[p]; });
  }
  // ---------- P\u00e1gina de cierre (la \u00faltima hoja del libro, cuando sobra una) ----------
  // o = { diseno, prota, ninos, izquierda }. El mismo marco y la misma hoja de papel que las p\u00e1ginas de la historia;
  // dentro, \u00abFin\u00bb, la estrella, para qui\u00e9n es el libro y el logo. izquierda = la p\u00e1gina cae a la izquierda
  // del libro abierto (marco en espejo, como las p\u00e1ginas pares).
  // Textos de la página de cierre en el idioma del libro (o.idioma: es, ca o en; por defecto castellano)
  var CIERRE = {
    es: { fin: 'Fin', memoria: 'En memoria de', frase: '«El amor no se acaba, solo cambia de lugar.»', carinoPara: 'Con todo el cariño, para', hechoPara: 'Un libro hecho con cariño para', yPara: 'y para' },
    ca: { fin: 'Fi', memoria: 'En record de', frase: '«L’amor no s’acaba, només canvia de lloc.»', carinoPara: 'Amb tot l’amor, per a', hechoPara: 'Un llibre fet amb amor per a', yPara: 'i per a' },
    en: { fin: 'The End', memoria: 'In loving memory of', frase: '“Love never ends, it just changes place.”', carinoPara: 'With all our love, for', hechoPara: 'A book made with love for', yPara: 'and for' }
  };
  // Catalán: el nombre lleva artículo (de la Maria, del Joan, de l’Anna; per a la, per al, per a l’). Devuelve [frase, nombre]
  function artCa(o, frase, nombre) {
    if (String(o.idioma || '').slice(0, 2).toLowerCase() !== 'ca' || !TUSPortadas.articuloCa) return [frase, nombre];
    var a = TUSPortadas.articuloCa(nombre, o.genero);
    if (a === 'el ') return [frase.replace(/ de$/, ' del').replace(/ a$/, ' al'), nombre];
    if (a === 'la ') return [frase + ' la', nombre];
    if (a) return [frase, a + nombre];
    return [frase, nombre];
  }
  // Mensaje de recuerdo (o.recuerdo = código): QR a taleusstories.com/recuerdo/?c=…
  // Necesita la librería qrcode-generator (window.qrcode); si no está o el código no es válido, la página sale sin QR.
  // Sin nombre: el mensaje puede cambiar (y la persona que lo deja también) cuando quieran
  var QRTXT = {
    es: 'Escanéame: aquí te espera un mensaje para siempre',
    ca: 'Escaneja’m: aquí t’espera un missatge per sempre',
    en: 'Scan me: a message is waiting here for you, forever'
  };
  function qrSvg(url, mm, color) {
    if (typeof window === 'undefined' || typeof window.qrcode !== 'function') return '';
    var q = window.qrcode(0, 'M'); q.addData(url); q.make();
    var n = q.getModuleCount(), m = 2, d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m) + '" shape-rendering="crispEdges" style="display:block;width:' + mm + 'mm;height:' + mm + 'mm;margin:0 auto"><path d="' + d + '" fill="' + color + '"/></svg>';
  }
  function bloqueQR(o, d, abajo) {
    var id = String(o.recuerdo || '').trim();
    if (!/^[a-z0-9]{16}$/.test(id)) return '';
    var L = String(o.idioma || 'es').slice(0, 2).toLowerCase(); if (!QRTXT[L]) L = 'es';
    var svg = qrSvg('https://taleusstories.com/recuerdo/?c=' + id, 24, '#3A2A1E');
    if (!svg) return '';
    return '<div style="position:absolute;left:16mm;right:16mm;bottom:' + abajo + 'mm;text-align:center">' +
      '<div style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-weight:500;font-size:5.4mm;line-height:1.3;margin:0 auto 3mm;max-width:110mm;color:' + d.titulo + '">' + esc(QRTXT[L]) + '</div>' + svg + '</div>';
  }
  function cierre(o) {
    var T = CIERRE[String(o.idioma || 'es').slice(0, 2).toLowerCase()] || CIERRE.es;
    var d = TUSPortadas.diseno(o.diseno), M = SANGRADO + 11, espejo = o.izquierda ? 'transform:scaleX(-1);' : '';
    var prota = String(o.prota || '').trim(), ninos = String(o.ninos || '').trim();
    // 3/12 (libro de Carla): «Teo, Claudia, Lucas, Jorge» -> «Teo, Claudia, Lucas y Jorge» (i en catalan, and en ingles)
    var idi = String(o.idioma || 'es').slice(0, 2).toLowerCase(), yy = idi === 'ca' ? ' i ' : idi === 'en' ? ' and ' : ' y ';
    if (ninos.indexOf(',') >= 0 && !/ (y|i|and|e) /.test(ninos)) { var kk = ninos.lastIndexOf(','); ninos = ninos.slice(0, kk).trim() + yy + ninos.slice(kk + 1).trim(); }
    // El libro es para la protagonista y para los ni\u00f1os: los dos nombres con la misma letra, tama\u00f1o y color
    var para = prota ? [prota, ninos] : [ninos, ''];
    // Con QR, el texto sube un poco para dejarle sitio encima del logo
    var qr = bloqueQR(o, d, 46), conQR = !!qr;
    // Libro en memoria de alguien que ya no está (o.memoria): «En memoria de» + su nombre, una frase y para quién es
    if (o.memoria && prota) {
      var cor = "font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;color:" + d.titulo + ';';
      var ama = "font-family:'Amatic SC',cursive;font-weight:700;letter-spacing:.6mm;color:" + d.nombreCol + ';';
      var orn = '<div style="display:flex;align-items:center;justify-content:center;margin:7mm auto;width:70mm"><i style="flex:1;height:.3mm;background:' + d.titulo + ';opacity:.5"></i><span style="color:#E3A93C;font-size:4.5mm;line-height:1;margin:0 3mm">★</span><i style="flex:1;height:.3mm;background:' + d.titulo + ';opacity:.5"></i></div>';
      var frase = String(o.frase || T.frase);
      return '<div class="tus-pag" style="position:relative;overflow:hidden;width:' + PAG.w + 'mm;height:' + PAG.h + 'mm;background:' + (d.liso ? d.fondo : d.papel) + '">' +
        (d.liso ? extraLiso(d, M, !!o.izquierda) : '<img src="' + TUSPortadas.fondo(d, 'hd') + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;' + espejo + '">') +
        '<div style="position:absolute;inset:' + M + 'mm;overflow:hidden;background:' + PAPEL + ';box-shadow:0 .6mm 1.6mm rgba(40,25,10,.25)">' +
          '<div style="position:absolute;inset:2.6mm;border:.6mm solid ' + d.titulo + '"></div>' +
          '<div style="position:absolute;inset:3.9mm;border:.25mm solid ' + d.titulo + '"></div>' +
          '<div style="position:absolute;left:14mm;right:14mm;top:' + (conQR ? '36%' : '44%') + ';transform:translateY(-50%) scale(' + (conQR ? '.86' : '1') + ');text-align:center">' +
            '<div style="font-family:\'Dancing Script\',cursive;font-weight:500;font-size:26mm;line-height:1;color:' + d.titulo + '">' + T.fin + '</div>' + orn +
            '<div style="' + cor + 'font-size:8mm;line-height:1.3">' + esc(artCa(o, T.memoria, prota)[0]) + '</div>' +
            '<div style="' + ama + 'font-size:22mm;line-height:1.05;margin-top:1mm">' + esc(artCa(o, T.memoria, prota)[1]) + '</div>' +
            (frase ? '<div style="' + cor + 'font-size:6.2mm;line-height:1.45;margin:6mm auto 0;max-width:120mm;opacity:.9">' + esc(frase) + '</div>' : '') +
            (ninos ? orn + '<div style="' + cor + 'font-size:7mm;line-height:1.3">' + T.carinoPara + '</div>' +
              '<div style="' + ama + 'font-size:' + (ninos.length > 22 ? 13 : 17) + 'mm;line-height:1.1;margin-top:2mm">' + esc(ninos) + '</div>' : '') +
          '</div>' + qr +
          '<div style="position:absolute;left:0;right:0;bottom:20mm;text-align:center;font-family:\'Bricolage Grotesque\',\'Arial Black\',sans-serif;font-weight:800;font-size:5.2mm;letter-spacing:1.2mm;line-height:1.15;color:' + d.titulo + '">TALE US<br>STORIES' +
            '<i style="display:block;width:11mm;height:.9mm;margin:2mm auto 0;border-radius:1mm;background:' + d.titulo + '"></i></div>' +
        '</div>' +
      '</div>';
    }
    return '<div class="tus-pag" style="position:relative;overflow:hidden;width:' + PAG.w + 'mm;height:' + PAG.h + 'mm;background:' + (d.liso ? d.fondo : d.papel) + '">' +
      (d.liso ? extraLiso(d, M, !!o.izquierda) : '<img src="' + TUSPortadas.fondo(d, 'hd') + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;' + espejo + '">') +
      '<div style="position:absolute;inset:' + M + 'mm;overflow:hidden;background:' + PAPEL + ';box-shadow:0 .6mm 1.6mm rgba(40,25,10,.25)">' +
        '<div style="position:absolute;inset:2.6mm;border:.6mm solid ' + d.titulo + '"></div>' +
        '<div style="position:absolute;inset:3.9mm;border:.25mm solid ' + d.titulo + '"></div>' +
        '<div style="position:absolute;left:12mm;right:12mm;top:' + (conQR ? '36%' : '42%') + ';transform:translateY(-50%);text-align:center">' +
          '<div style="font-family:\'Dancing Script\',cursive;font-weight:500;font-size:30mm;line-height:1;color:' + d.titulo + '">' + T.fin + '</div>' +
          '<div style="color:#E3A93C;font-size:7mm;line-height:1;margin:6mm 0 9mm">\u2605</div>' +
          (para[0] ? '<div style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-weight:500;font-size:8mm;line-height:1.4;color:' + d.titulo + '">' + esc(prota ? artCa(o, T.hechoPara, para[0])[0] : T.hechoPara) + '</div>' +
            '<div style="font-family:\'Amatic SC\',cursive;font-weight:700;font-size:18mm;line-height:1.1;letter-spacing:.6mm;margin-top:2mm;color:' + d.nombreCol + '">' + esc(prota ? artCa(o, T.hechoPara, para[0])[1] : para[0]) + '</div>' +
            (para[1] ? '<div style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-weight:500;font-size:8mm;line-height:1.4;margin-top:2mm;color:' + d.titulo + '">' + T.yPara + '</div>' +
              '<div style="font-family:\'Amatic SC\',cursive;font-weight:700;font-size:18mm;line-height:1.1;letter-spacing:.6mm;margin-top:2mm;color:' + d.nombreCol + '">' + esc(para[1]) + '</div>' : '') : '') +
        '</div>' + qr +
        '<div style="position:absolute;left:0;right:0;bottom:22mm;text-align:center;font-family:\'Bricolage Grotesque\',\'Arial Black\',sans-serif;font-weight:800;font-size:5.2mm;letter-spacing:1.2mm;line-height:1.15;color:' + d.titulo + '">TALE US<br>STORIES' +
          '<i style="display:block;width:11mm;height:.9mm;margin:2mm auto 0;border-radius:1mm;background:' + d.titulo + '"></i></div>' +
      '</div>' +
    '</div>';
  }

  // El n\u00famero de p\u00e1gina (o.numero), solo si es un n\u00famero de verdad
  function numero(o) { var n = parseInt(o.numero, 10); return n > 0 ? n : ''; }
  // P\u00e1gina sin marco (pedidos anteriores a las portadas nuevas)
  function paginaSinMarco(o, conTexto) {
    var color = o.color || '#C4622D';
    var h = '<style>.tus-pag .hl{color:' + color + ';font-weight:600}</style>' +
      '<div class="tus-pag" style="position:relative;overflow:hidden;width:' + PAG.w + 'mm;height:' + PAG.h + 'mm;background:' + PAPEL + '">' +
      '<img src="' + esc(o.img) + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center bottom">';
    if (conTexto) {
      h += '<div style="position:absolute;left:0;top:0;width:100%;height:36%;box-sizing:border-box;padding:24mm 20mm 4mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">' +
          '<div style="font-family:\'Dancing Script\',cursive;font-size:15.2mm;line-height:1.1;color:' + color + ';margin-bottom:4mm">' + esc(o.titulo) + '</div>' +
          '<p style="font-family:\'Cormorant Garamond\',serif;font-size:7.9mm;line-height:1.55;color:' + TINTA + ';margin:0">' + (o.texto || '') + '</p>' +
        '</div>';
    }
    if (numero(o)) h += '<div style="position:absolute;left:0;right:0;bottom:' + (SANGRADO + 7) + 'mm;text-align:center;font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:5mm;line-height:1;color:' + TINTA + '">' + numero(o) + '</div>';
    return h + '</div>';
  }

  // ---------- Portada abierta: contraportada + lomo + portada ----------
  // m = respuesta de Gelato /cover-dimensions (mm). Tapa dura: wraparoundInsideSize = hoja entera;
  // tapa blanda: bleedSize = hoja entera. Las zonas visibles son contentBackSize, spineSize y contentFrontSize.
  function hoja(m) {
    var a = m.wraparoundInsideSize || m.bleedSize;
    if (a) return { width: a.width, height: a.height };
    var f = m.contentFrontSize;
    return { width: f.left + f.width + m.contentBackSize.left, height: f.top + f.height + m.contentBackSize.top };
  }

  // o = { diseno (1\u20138; tambi\u00e9n vale o.estilo), nombre, dedicatoria, firma }
  function portada(m, o) {
    if (TUSPortadas.diseno(o.diseno || o.estilo).liso) return portadaLisa(m, o, TUSPortadas.diseno(o.diseno || o.estilo));
    var H = hoja(m), F = m.contentFrontSize, B = m.contentBackSize, S = m.spineSize;
    var d = TUSPortadas.diseno(o.diseno || o.estilo), nombre = String(o.nombre || '').trim() || 'Carmen';
    var ratio = TUSPortadas.H / TUSPortadas.W, blanda = !m.wraparoundInsideSize;   // tapa blanda: sin cart\u00f3n ni bisagras
    // En tapa dura la franja del lomo entra 2,5 mm en cada bisagra (la hendidura mide 8 mm): con el libro cerrado se ve igual,
    // pero si la imprenta desv\u00eda la tapa hasta 2,5 mm no asoma el estampado de la portada en el lomo ni al rev\u00e9s
    var ext = blanda ? 0 : 2.5;
    // En tapa dura cada cara que se ve incluye su bisagra (la hendidura de 8 mm junto al lomo): el dibujo y el
    // recuadro se centran en bisagra + cara, no solo en la cara (si no, el recuadro queda 4 mm hacia fuera,
    // como pasó en el libro de María)
    if (!blanda && m.jointFrontSize && m.jointBackSize) {
      F = { left: m.jointFrontSize.left, top: F.top, width: F.width + m.jointFrontSize.width, height: F.height };
      B = { left: B.left, top: B.top, width: B.width + m.jointBackSize.width, height: B.height };
    }
    // C\u00f3mo se encaja el estampado junto al lomo, por dise\u00f1o (medido en las acuarelas de 832 px de ancho):
    // lado 'izq' = junto al lomo va el borde izquierdo de la acuarela de la portada; 'der' = el derecho
    // (entonces la portada va en espejo). u = a cu\u00e1ntos px de ese borde cae el lomo: en una l\u00ednea del
    // estampado, as\u00ed junto al lomo empieza una columna o raya entera. centro = el lomo se centra en u
    // La contraportada es entonces el reflejo de la portada, as\u00ed a los dos lados del lomo se ve lo mismo y
    // las l\u00edneas siguen a la misma altura. Solo en los dise\u00f1os de rayas y cuadros que lo necesitan (5\u20138);
    // en el resto (1\u20134) la acuarela va centrada, con su borde escondido bajo el lomo, y la contraportada en espejo.
    // 9 (Rayas salvia): el lomo se centra en una raya verde, as\u00ed el lomo verde es una raya m\u00e1s del estampado
    var ENCAJE = { 5: ['izq', 22], 6: ['izq', 31], 7: ['izq', 35], 8: ['izq', 4], 9: ['izq', 30, true] };
    var enc = ENCAJE[d.n], espejoDel = !!enc && enc[0] === 'der', u = enc ? enc[1] : 0;
    var W = TUSPortadas.W;
    // Colocaci\u00f3n del dibujo en una cara: el px u de la acuarela cae justo en el lomo (en su borde o en su
    // centro). Se ampl\u00eda lo justo para que la etiqueta quede centrada en la cara y para cubrir la cara entera
    // (en tapa dura, 5 mm m\u00e1s por si el corte o el doblado se mueven; en tapa blanda, el sangrado de fuera).
    function colocacion(A) {
      if (!enc) return colocacionCentrada(A);
      var delante = A.left > S.left, cx = A.left + A.width / 2, cy = A.top + A.height / 2;
      var E = enc[2] ? S.left + S.width / 2 : (delante ? S.left + S.width : S.left);
      var fuera = delante ? A.left + A.width + (blanda ? SANGRADO + 1 : 5) - E : E - (A.left - (blanda ? SANGRADO + 1 : 5));
      var k = Math.max(Math.abs(cx - E) / (W / 2 - u), fuera / (W - u), (A.height + (blanda ? 2 * SANGRADO + 2 : 10)) / TUSPortadas.H);
      var w = W * k, h = TUSPortadas.H * k;
      return { w: w, h: h, x: delante ? E - u * k : E + u * k - w, y: cy - h / 2, k: k };
    }
    // Dise\u00f1os 1\u20134: la acuarela centrada en la cara y 6 mm metida bajo el lomo (su borde irregular no se ve);
    // en tapa dura cubre tambi\u00e9n la bisagra y 5 mm de margen; en tapa blanda, el sangrado de fuera
    function colocacionCentrada(A) {
      var w = A.width + 10, h = w * ratio;
      if (h < A.height + 10) { h = A.height + 10; w = h / ratio; }
      var cx = A.left + A.width / 2, borde = cx < S.left ? S.left : S.left + S.width;
      var wl = 2 * Math.abs(cx - borde) + 12;
      w = blanda ? Math.max(wl, A.width + 2 * SANGRADO + 2) : Math.max(w, wl);
      h = w * ratio;
      return { w: w, h: h, x: cx - w / 2, y: A.top + A.height / 2 - h / 2, k: w / W };
    }
    // Dise\u00f1os de cuadros que se repiten: un solo tablero que da la vuelta al libro (portada, lomo y contraportada
    // siguen el mismo orden de cuadros, sin espejo), con el centro del lomo justo en la l\u00ednea entre dos columnas.
    // En px de la acuarela de 832 de ancho: cada cu\u00e1nto se repite el estampado en horizontal y en vertical, y d\u00f3nde
    // cae la primera l\u00ednea entre columnas.
    var PERIODO = { 4: [463, 710.4, 191.8] };
    // Una cara (delantera o trasera) de x0 a x1 de la hoja. En los dise\u00f1os de cuadros, el tablero son copias de la
    // acuarela desplazadas un periodo y con los bordes fundidos 4 mm (su textura no es id\u00e9ntica), as\u00ed no se ve
    // ninguna raya ni en lo que se dobla hacia dentro. En el resto, debajo, la misma acuarela ampliada y difuminada
    // rellena lo que se dobla hacia dentro, para que no quede ning\u00fan borde blanco.
    function cara(A, x0, x1, contenido, espejo) {
      var L = colocacion(A), cx = L.x + L.w / 2, cy = L.y + L.h / 2;
      var giro = espejo ? 'transform:scaleX(-1);' : '', per = PERIODO[d.n], fondoCara;
      if (per) {
        // Los cuadros se ajustan un poquito de tama\u00f1o para que una l\u00ednea entre columnas caiga justo bajo el borde
        // de fuera del recuadro (a ras, sin una tira fina de otro color junto a \u00e9l)
        var LF = colocacion(F), e = TUSPortadas.etiqueta(d, false, false, colocacionCentrada(F).k / LF.k), sc = S.left + S.width / 2, med = per[0] * LF.k / 2;
        var dist = LF.x + (espejoDel ? W - e[0] : e[0] + e[2]) * LF.k - sc, n = Math.max(1, Math.round(dist / med));
        var k = LF.k * (dist - 1.5) / (n * med), tw = W * k, th = TUSPortadas.H * k;
        var gx = sc - per[2] * k, gy = LF.y, m = 'linear-gradient(to right,transparent,#000 4mm,#000 calc(100% - 4mm),transparent),linear-gradient(transparent,#000 4mm,#000 calc(100% - 4mm),transparent)';
        fondoCara = '';
        for (var i = -4; i <= 4; i++) for (var j = -2; j <= 2; j++) {
          var tx = gx + i * per[0] * k, ty = gy + j * per[1] * k;
          if (tx > x1 || tx + tw < x0 || ty > H.height || ty + th < 0) continue;
          fondoCara += '<img src="' + imgDel + '" style="position:absolute;left:' + (tx - x0) + 'mm;top:' + ty + 'mm;width:' + tw + 'mm;height:' + th + 'mm;-webkit-mask-image:' + m + ';mask-image:' + m + ';-webkit-mask-composite:source-in;mask-composite:intersect">';
        }
      } else {
        var wF = Math.max(2 * (x1 - cx), 2 * (cx - x0)) + 4, hF = Math.max(wF * ratio, 2 * Math.max(cy, H.height - cy) + 4);
        wF = Math.max(wF, hF / ratio);
        fondoCara = '<img src="' + imgDel + '" style="position:absolute;left:' + (cx - x0 - wF / 2) + 'mm;top:' + (cy - hF / 2) + 'mm;width:' + wF + 'mm;height:' + hF + 'mm;filter:blur(1.5mm);' + giro + '">';
      }
      return '<div style="position:absolute;left:' + x0 + 'mm;top:0;width:' + (x1 - x0) + 'mm;height:' + H.height + 'mm;overflow:hidden;background:' + d.papel + '">' + fondoCara +
        '<div style="position:absolute;left:' + (L.x - x0) + 'mm;top:' + L.y + 'mm;width:' + L.w + 'mm;height:' + L.h + 'mm">' +
          (per ? '' : '<img src="' + imgDel + '" style="position:absolute;inset:0;width:100%;height:100%;' + giro + '">') +
          '<div style="position:absolute;inset:0">' + contenido + '</div>' +
        '</div>' +
      '</div>';
    }
    var imgDel = TUSPortadas.fondo(d, 'hd');

    // Delantera: la acuarela de la portada (en espejo si toca) con \u00abEl universo de\u00bb y el nombre en la etiqueta
    // 18/12: la etiqueta impresa mide lo mismo en todos los estampados: si la acuarela se ampl\u00eda para encajar sus
    // rayas en el lomo (ENCAJE), la etiqueta se encoge en la misma proporci\u00f3n (antes crec\u00eda con ella, hasta un 8 %)
    var escF = colocacionCentrada(F).k / colocacion(F).k, escB = colocacionCentrada(B).k / colocacion(B).k;
    // Y su centro, siempre en el centro de la cara (en px del dibujo de esa cara)
    var LFc = colocacion(F), LBc = colocacion(B);
    var cxF = (F.left + F.width / 2 - LFc.x) / LFc.k, cxB = (B.left + B.width / 2 - LBc.x) / LBc.k;
    var del = cara(F, S.left + S.width, H.width, TUSPortadas.svg(d.n, nombre, null, { calidad: 'hd', sinImagen: true, escalaEtiqueta: escF, centroX: cxF, espejo: espejoDel, idioma: o.idioma, genero: o.genero }), espejoDel);

    // Lomo: franja lisa del color del dise\u00f1o con el t\u00edtulo en vertical, en blanco (se lee de arriba abajo)
    var lomoTxt = S.width >= 5 ? '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg);white-space:nowrap;font-family:\'PT Serif\',serif;font-size:' + (S.width * .42).toFixed(2) + 'mm;letter-spacing:.3mm;color:#fff">' + (TUSPortadas.lineas ? (function (L) { return esc(L[0]) + ' <b>' + esc(L[1]) + '</b>'; })(TUSPortadas.lineas(nombre, { idioma: o.idioma, genero: o.genero })) : 'El universo de <b>' + esc(nombre) + '</b>') + '</div>' : '';
    var lomo = '<div style="position:absolute;left:' + (S.left - ext) + 'mm;top:0;width:' + (S.width + 2 * ext) + 'mm;height:' + H.height + 'mm;background:' + d.lomo + '">' + lomoTxt + '</div>';

    // Contraportada: el reflejo de la portada (su etiqueta est\u00e1 vac\u00eda); dentro, la dedicatoria tal cual la
    // escribi\u00f3 quien regala el libro, su firma y el logo de Tale Us Stories en las tintas del dise\u00f1o.
    // En todos los dise\u00f1os la contraportada va en espejo: a los dos lados del lomo se ve el mismo trozo
    // del estampado y el dibujo sigue de una cara a la otra sin cortes
    var espejoTras = !espejoDel, LB = colocacion(B), e = TUSPortadas.etiqueta(d, false, true, escB, cxB), k = LB.k;
    var e0 = e[0];   // con centroX la etiqueta ya viene en las coordenadas de la cara tal como se ve
    var ex = LB.x + (e0 + 26) * k, ey = LB.y + (e[1] + 26) * k, ew = (e[2] - 52) * k, eh = (e[3] - 52) * k;
    var ded = String(o.dedicatoria || '').trim();
    var logo = '<div style="display:inline-block;text-align:left;font-family:\'Bricolage Grotesque\',\'Arial Black\',sans-serif;font-weight:800;font-size:3.6mm;letter-spacing:.5mm;line-height:1.05;text-transform:uppercase;color:' + d.nombreCol + '">Tale Us<br>Stories' +
      '<span style="display:block;width:7mm;height:.8mm;border-radius:.5mm;background:' + d.nombreCol + ';margin-top:1.2mm"></span></div>';
    // La dedicatoria y la firma, centradas en el recuadro; el logo, siempre abajo en el centro
    var texto = '<div class="tus-ded" style="position:absolute;left:' + ex + 'mm;top:' + ey + 'mm;width:' + ew + 'mm;height:' + eh + 'mm;box-sizing:border-box;padding:4mm 7mm 3.5mm;display:flex;flex-direction:column;align-items:center;text-align:center;overflow:hidden">' +
        '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">' +
          '<p style="font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:7.2mm;line-height:1.4;color:' + d.titulo + ';margin:0;white-space:pre-line">' + esc(ded) + '</p>' +
          '<div style="width:14mm;height:.3mm;background:' + d.titulo + ';opacity:.5;margin:3.5mm 0 2.5mm"></div>' +
          (o.firma ? '<div class="tus-firma" style="font-family:\'Dancing Script\',cursive;font-size:6.5mm;line-height:1.2;white-space:nowrap;color:' + d.titulo + '">' + esc(o.firma) + '</div>' : '') +
        '</div>' +
        '<div style="flex:none;margin-top:3mm">' + logo + '</div>' +
      '</div>';
    var tras = cara(B, 0, S.left - ext, TUSPortadas.svg(d.n, '', null, { sinImagen: true, sinTexto: true, escalaEtiqueta: escB, centroX: cxB, espejo: espejoTras }), espejoTras) + texto;

    // Si la dedicatoria es larga, la letra se reduce hasta que todo quepa en la etiqueta (hcti ejecuta el script)
    var ajuste = '<script>(function(){var c=document.querySelectorAll(".tus-ded");c.forEach(function(b){var f=b.querySelector(".tus-firma");if(f){var s=6.5,w=f.parentElement.clientWidth;while(f.scrollWidth>w+1&&s>4){s-=.1;f.style.fontSize=s.toFixed(1)+"mm";}}var p=b.querySelector("p"),t=7.2;while(b.scrollHeight>b.clientHeight+1&&t>4){t-=.2;p.style.fontSize=t.toFixed(1)+"mm";}});})();<\/script>';

    return '<style>.tus-portada-abierta svg{display:block;width:100%;height:100%}</style>' +
      '<div class="tus-portada-abierta" style="position:relative;overflow:hidden;width:' + H.width + 'mm;height:' + H.height + 'mm;background:' + d.papel + '">' + tras + del + lomo + '</div>' + ajuste;
  }

  // ---------- Portada abierta de Sobria y Foto (diseños lisos, n 13–28) ----------
  // o = { diseno, nombre, dedicatoria, firma, idioma, genero, foto }. o.foto = dirección de la foto de portada ya
  // recortada y en blanco y negro (la manda el formulario en foto_portada; Make la sube a Drive y pasa su enlace).
  // Toda la hoja (contraportada, lomo, portada y lo que se dobla hacia dentro o se corta) va del color de la tapa.
  // Foto: la franja del color de la letra cubre el borde izquierdo de la portada, TODO el lomo (su ancho real, que
  // Gelato calcula con las páginas) y el borde derecho de la contraportada, centrada en el lomo, en tapa dura y blanda.
  // Contraportada: ver más abajo (la misma en Sobria y Foto, con las medidas de TUSPortadas.LISOS.trasera).
  function portadaLisa(m, o, d) {
    letrasLisas();
    var H = hoja(m), F = m.contentFrontSize, B = m.contentBackSize, S = m.spineSize, blanda = !m.wraparoundInsideSize;
    // En tapa dura cada cara que se ve incluye su bisagra (igual que en los estampados)
    if (!blanda && m.jointFrontSize && m.jointBackSize) {
      F = { left: m.jointFrontSize.left, top: F.top, width: F.width + m.jointFrontSize.width, height: F.height };
      B = { left: B.left, top: B.top, width: B.width + m.jointBackSize.width, height: B.height };
    }
    var L = TUSPortadas.LISOS, W = TUSPortadas.W, HH = TUSPortadas.H, k = F.width / W;   // mm por px del dibujo de la portada
    var nombre = String(o.nombre || '').trim() || 'Carmen', foto = d.tipo === 'foto';
    var fr = foto ? L.foto.franja * k : 0, x1 = S.left - fr, x2 = S.left + S.width + fr;   // la franja, centrada en el lomo
    var letra = "font-family:'" + L.letra + "','Arial Black',sans-serif;";
    var h = '<div class="tus-portada-abierta" style="position:relative;overflow:hidden;width:' + H.width + 'mm;height:' + H.height + 'mm;background:' + d.fondo + '">';
    if (foto) h += '<div style="position:absolute;left:' + x1.toFixed(2) + 'mm;top:0;width:' + (x2 - x1).toFixed(2) + 'mm;height:' + H.height + 'mm;background:' + d.letra + '"></div>';
    // La misma textura suave de la portada de la web, en toda la hoja (la misma escala que en el dibujo de 832 px)
    if (L.textura) {
      var vw = H.width / k, vh = H.height / k;
      h += '<svg viewBox="0 0 ' + vw.toFixed(1) + ' ' + vh.toFixed(1) + '" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:' + H.width + 'mm;height:' + H.height + 'mm">' + TUSPortadas.textura('tus-tx' + d.n, vw.toFixed(1), vh.toFixed(1), 3 + d.indice) + '</svg>';
    }
    // Portada: el mismo dibujo que en la web, sin fondo ni franja (ya están en la hoja). La cara impresa es algo más
    // ancha que el dibujo (3:4 frente a 832:1176), así que sobra alto: en Foto se centra (la foto queda en medio) y en
    // Sobria se apoya abajo, para que el nombre quede a la misma distancia del borde que en la web.
    var alto = HH * k, arriba = foto ? F.top + F.height / 2 - alto / 2 : F.top + F.height - alto;
    h += '<div style="position:absolute;left:' + F.left + 'mm;top:' + arriba.toFixed(2) + 'mm;width:' + F.width + 'mm;height:' + alto.toFixed(2) + 'mm">' +
      TUSPortadas.svg(d.n, nombre, null, { calidad: 'hd', sinFondo: true, sinFranja: true, foto: o.foto || null, idioma: o.idioma, genero: o.genero, id: 'imp' }) + '</div>';
    // Lomo: el título en vertical (se lee de arriba abajo), en Foto del color de la tapa sobre la franja
    if (S.width >= 5) {
      var LN = TUSPortadas.lineas(nombre, { idioma: o.idioma, genero: o.genero });
      h += '<div style="position:absolute;left:' + S.left + 'mm;top:0;width:' + S.width + 'mm;height:' + H.height + 'mm">' +
        '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(90deg);white-space:nowrap;' + letra + 'font-weight:500;font-size:' + (S.width * .4).toFixed(2) + 'mm;letter-spacing:.25mm;text-transform:uppercase;color:' + (foto ? d.fondo : d.letra) + '">' +
        esc(LN[0]) + ' <b style="font-weight:800">' + esc(LN[1]) + '</b></div></div>';
    }
    // Contraportada (la misma en Sobria y Foto; trasera5 y trasera-sobria de Cris, 11/12): arriba a la izquierda la
    // dedicatoria y la firma en mayúsculas pequeñas; abajo a la derecha «para» y los nombres de los niños en letra de
    // pincel (Mansalva); el logo «TALE US / STORIES» abajo en el centro. Las medidas están en TUSPortadas.LISOS.trasera
    // (px del dibujo de 832 de ancho) y se escalan con la misma k en tapa dura y blanda. El dibujo cubre justo la cara
    // que se ve: lo que va «desde arriba» se escala con su alto y lo que va «desde abajo» se mide desde su borde.
    // maquetarTraseras() coloca los textos cuando ya están las letras (mide los textos de verdad).
    var Hv = B.height / k, LT = String(o.idioma || 'es').slice(0, 2).toLowerCase(), ninos = String(o.ninos || '').trim() || nombre;
    h += '<svg class="tus-trasera-lisa" viewBox="0 0 ' + W + ' ' + Hv.toFixed(1) + '" data-col="' + d.letra + '" data-franja="' + (foto ? L.foto.franja : 0) + '" data-ded="' + esc(String(o.dedicatoria || '').trim()) + '" data-firma="' + esc(String(o.firma || '').trim()) + '" data-ninos="' + esc(ninos) + '" data-idioma="' + esc(LT) + '"' +
      ' style="position:absolute;left:' + B.left + 'mm;top:' + B.top + 'mm;width:' + B.width + 'mm;height:' + B.height + 'mm;overflow:visible"></svg>';
    h += '</div>';
    if (typeof document !== 'undefined') {
      setTimeout(maquetarTraseras, 0);
      // Se vuelve a maquetar cuando llegan las letras de verdad (las medidas cambian con la letra)
      if (document.fonts && document.fonts.load) {
        Promise.all([document.fonts.load('400 100px Mansalva'), document.fonts.load('500 20px Inter'), document.fonts.load('800 20px Inter')]).then(maquetarTraseras, maquetarTraseras);
        if (!window.__tusTraseraFuentes && document.fonts.addEventListener) { window.__tusTraseraFuentes = true; document.fonts.addEventListener('loadingdone', function () { maquetarTraseras(); }); }
      }
    }
    return '<style>.tus-portada-abierta svg.tus-portada{display:block;width:100%;height:100%}</style>' + h +
      '<script>window.TUSImprenta&&TUSImprenta.maquetarTraseras();<\/script>';
  }
  // «Carmen, Leo y Martina» en el idioma del libro y en minúsculas; la «y» se queda pegada al nombre siguiente
  function ninosPara(n, L) {
    var TY = TUSPortadas.LISOS.trasera.y, Y = TY[L] || TY.es;
    n = String(n || '').trim().replace(/\s+/g, ' ');
    if (n.indexOf(',') >= 0 && !/ (y|e|i|and|&) /i.test(n)) { var k = n.lastIndexOf(','); n = n.slice(0, k).trim() + Y + n.slice(k + 1).trim(); }
    n = n.replace(/ (y|e|i|and|&) /gi, Y);
    return n.toLowerCase().split(Y).join(Y.replace(/ $/, ' '));
  }
  // Coloca los textos de las contraportadas de Sobria y Foto (la lógica de las muestras de Cris)
  function maquetarTraseras() {
    if (typeof document === 'undefined') return;
    var NS = 'http://www.w3.org/2000/svg', T = TUSPortadas.LISOS.trasera, W = TUSPortadas.W, HH = TUSPortadas.H;
    document.querySelectorAll('svg.tus-trasera-lisa').forEach(function (s) {
      while (s.firstChild) s.removeChild(s.firstChild);
      var col = s.getAttribute('data-col'), L = s.getAttribute('data-idioma') || 'es', FR = +s.getAttribute('data-franja') || 0;
      var Hv = s.viewBox.baseVal.height, ky = Hv / HH;   // alto de la cara que se ve, en px del dibujo
      function texto(x, y, tam, fam, peso, esp, t, anc) {
        var e = document.createElementNS(NS, 'text');
        e.setAttribute('x', x); e.setAttribute('y', y); e.setAttribute('font-family', fam); e.setAttribute('font-weight', peso); e.setAttribute('font-size', tam);
        e.setAttribute('letter-spacing', esp || 0); e.setAttribute('fill', col); if (anc) e.setAttribute('text-anchor', anc);
        e.textContent = t; s.appendChild(e); return e;
      }
      // Parte un texto en líneas que no pasen de «ancho» (palabras enteras; respeta los saltos de línea del cliente)
      function partir(t, tam, fam, peso, esp, ancho) {
        var sonda = texto(0, -999, tam, fam, peso, esp, ''), out = [];
        String(t).split('\n').forEach(function (par) {
          var linea = '';
          par.split(' ').filter(Boolean).forEach(function (p) {
            var prueba = linea ? linea + ' ' + p : p; sonda.textContent = prueba;
            if (sonda.getComputedTextLength() > ancho && linea) { out.push(linea); linea = p; } else linea = prueba;
          });
          if (linea) out.push(linea);
        });
        s.removeChild(sonda); return out;
      }
      var inter = "'" + TUSPortadas.LISOS.letra + "', sans-serif", P = T.para, abajo = Hv - P.abajo;
      // 1. La dedicatoria (tal cual la escribió el cliente, en mayúsculas) y la firma justo después, con el mismo estilo.
      //    Si es muy larga, su letra baja un poco para no meterse en el «para» (en las normales no cambia nada)
      var D = T.ded, y0 = D.y * ky, ded = s.getAttribute('data-ded') || '', firma = s.getAttribute('data-firma') || '';
      var tam = D.tam, lineas, finDed, maxAbajo = abajo - P.linea * P.minTam - P.minTam * .7 - P.aire;
      while (true) {
        var esp = D.esp * tam / D.tam;
        lineas = (ded ? partir(ded.toUpperCase(), tam, inter, 500, esp, D.ancho) : []).concat(firma ? partir(firma.toUpperCase(), tam, inter, 500, esp, D.ancho) : []);
        finDed = y0 + (lineas.length - 1) * D.linea * tam / D.tam;
        if (finDed <= maxAbajo || tam <= D.minTam) break;
        tam = Math.max(D.minTam, tam - .5);
      }
      lineas.forEach(function (l, i) { texto(D.x, y0 + i * D.linea * tam / D.tam, tam, inter, 500, D.esp * tam / D.tam, l); });
      // 2. «para» y los nombres, abajo a la derecha; la letra baja hasta que su parte de arriba no pase del límite
      //    (ni se acerque a la dedicatoria si esta es larga)
      var r = FR ? W - FR - P.margenFranja : W - P.derechaSobria, ancho = r - P.izquierda;
      var limite = Math.max(P.limite * ky, lineas.length ? finDed + P.aire : 0), fam = "'" + P.letra + "', cursive", nom = ninosPara(s.getAttribute('data-ninos'), L);
      var t2 = P.tam, ls, lh;
      while (true) {
        ls = [T.palabra[L] || T.palabra.es].concat(partir(nom, t2, fam, 400, 0, ancho));
        lh = t2 * P.linea;
        if (abajo - (ls.length - 1) * lh - t2 * .7 >= limite || t2 < P.minTam) break;
        t2 -= P.paso;
      }
      var arriba = abajo - (ls.length - 1) * lh;
      ls.forEach(function (l, i) { if (i === 0) texto(r - t2, arriba, t2, fam, 400, 0, l, 'end'); else texto(r, arriba + i * lh, t2, fam, 400, 0, l, 'end'); });
      // 3. El logo, centrado en la parte libre de la contraportada (sin la franja)
      var G = T.logo, lx = (W - FR) / 2, ly = Hv - G.abajo;
      texto(lx, ly, G.tam, inter, 800, G.esp, 'TALE US', 'middle');
      texto(lx, ly + G.linea, G.tam, inter, 800, G.esp, 'STORIES', 'middle');
    });
  }
  // Reduce la letra de las dedicatorias de los estampados hasta que quepan en su sitio
  // Encaja la dedicatoria y la firma en el recuadro de la contraportada (18/12: el recuadro es m\u00e1s peque\u00f1o).
  // La firma se mide contra el ancho \u00fatil del recuadro (antes contra su propio hueco, que crec\u00eda con ella y nunca
  // se reduc\u00eda) y la dedicatoria baja hasta 3 mm (~8,5 pt) para que quepan las 350 letras del formulario.
  function ajustarDedicatorias() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.tus-ded').forEach(function (b) {
      var cs = getComputedStyle(b), w = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var f = b.querySelector('.tus-firma');
      if (f) { var s = 6.5; f.style.fontSize = s + 'mm'; while (f.scrollWidth > w + 1 && s > 3.5) { s -= .1; f.style.fontSize = s.toFixed(1) + 'mm'; } }
      var p = b.querySelector('p'), t = 7.2; p.style.fontSize = t + 'mm';
      var raya = p.nextElementSibling, pie = b.lastElementChild;
      if (raya) raya.style.margin = '3.5mm 0 2.5mm';
      if (pie) pie.style.marginTop = '3mm';
      while (b.scrollHeight > b.clientHeight + 1 && t > 3) { t -= .1; p.style.fontSize = t.toFixed(1) + 'mm'; }
      // Si aún no cabe (dedicatoria muy larga): menos aire alrededor de la raya y del logo, y la firma m\u00e1s peque\u00f1a
      if (b.scrollHeight > b.clientHeight + 1) {
        if (raya) raya.style.margin = '1.8mm 0 1.2mm';
        if (pie) pie.style.marginTop = '1.5mm';
        var s2 = f ? parseFloat(f.style.fontSize) : 0;
        while (f && b.scrollHeight > b.clientHeight + 1 && s2 > 4.2) { s2 -= .1; f.style.fontSize = s2.toFixed(1) + 'mm'; }
        while (b.scrollHeight > b.clientHeight + 1 && t > 2.6) { t -= .1; p.style.fontSize = t.toFixed(1) + 'mm'; }
      }
    });
  }
  // La portada se mete con innerHTML (Make, la muestra), y as\u00ed su <script> no se ejecuta: el ajuste se hace solo
  // aqu\u00ed, cuando aparece una contraportada y otra vez al cargar las letras (hcti espera 4 s antes de la foto).
  if (typeof document !== 'undefined') {
    var tAjuste;
    var programar = function () { clearTimeout(tAjuste); tAjuste = setTimeout(ajustarDedicatorias, 120); };
    [400, 1200, 2200, 3000].forEach(function (ms) { setTimeout(ajustarDedicatorias, ms); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(programar);
    if (window.MutationObserver) new MutationObserver(function (l) {
      for (var i = 0; i < l.length; i++) for (var j = 0; j < l[i].addedNodes.length; j++) {
        var n = l[i].addedNodes[j];
        if (n.nodeType === 1 && (n.classList.contains('tus-ded') || n.querySelector('.tus-ded'))) return programar();
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  // Medidas de ejemplo (respuesta de Gelato para la tapa dura de 21\u00d7 28). Las reales se piden a la API con el n\u00ba de p\u00e1ginas.
  var EJEMPLO_TAPA_DURA = {
    wraparoundInsideSize: { width: 468, height: 325, left: 0, top: 0, thickness: 17 },
    wraparoundEdgeSize: { width: 434, height: 291, left: 17, top: 17, thickness: 3 },
    contentBackSize: { width: 203, height: 285, left: 20, top: 20 },
    jointBackSize: { width: 8, height: 285, left: 223, top: 20 },
    spineSize: { width: 6, height: 285, left: 231, top: 20 },
    jointFrontSize: { width: 8, height: 285, left: 237, top: 20 },
    contentFrontSize: { width: 203, height: 285, left: 245, top: 20 }
  };

  // Tapa blanda 21 \u00d7 28, 40 p\u00e1ginas: medidas APROXIMADAS (4 mm de sangrado, lomo ~3,5 mm) solo para la muestra;
  // las reales tambi\u00e9n se piden a Gelato. Con un lomo de menos de 5 mm no se pone texto en \u00e9l.
  var EJEMPLO_TAPA_BLANDA = {
    bleedSize: { width: 431.5, height: 288, left: 0, top: 0 },
    contentBackSize: { width: 210, height: 280, left: 4, top: 4 },
    spineSize: { width: 3.5, height: 280, left: 214, top: 4 },
    contentFrontSize: { width: 210, height: 280, left: 217.5, top: 4 }
  };

  window.TUSImprenta = { pagina: pagina, cierre: cierre, encajar: encajar, portada: portada, ajustarDedicatorias: ajustarDedicatorias, maquetarTraseras: maquetarTraseras, hoja: hoja, PAG: PAG, SANGRADO: SANGRADO, EJEMPLO_TAPA_DURA: EJEMPLO_TAPA_DURA, EJEMPLO_TAPA_BLANDA: EJEMPLO_TAPA_BLANDA };
})();

