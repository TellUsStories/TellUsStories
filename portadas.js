// Las portadas de Tale Us Stories (832 × 1176, el tamaño de las de Make).
// Hay tres tipos (11/12/2026):
// - Estampados (n 1–12): una acuarela con su color fijo y una etiqueta de papel; la web solo escribe encima
//   «El universo de» y el nombre. La contraportada (imprenta.js) usa la misma acuarela con la dedicatoria.
//   Los n 2, 5, 7 y 12 ya no se ofrecen (ocultos en la web), pero siguen funcionando para los pedidos antiguos.
// - Sobria (n 13–20): un color liso, el título en mayúsculas abajo a la derecha, letra Inter 800.
// - Foto (n 21–28): los mismos colores, la foto del cliente en blanco y negro a la derecha, el título pegado a
//   ella y una franja del color de la letra en el borde izquierdo (en la imprenta sigue por el lomo).
// Los números n no cambian nunca: los usan los pedidos antiguos, Make y imprenta.js.
// Lo usan la web (index.html), el formulario, la plantilla de Make, el editor y la imprenta.
(function () {
  // delante / detras = etiqueta de papel [x, y, ancho, alto] en el dibujo de 832 × 1176
  // titulo = tinta de «El universo de»; nombreCol = tinta del nombre; lomo = color liso del lomo
  // paleta y estampado: se usan en el prompt de las ilustraciones interiores (en inglés, como el resto del prompt)
  var DISENOS = [
    { n: 1, nombre: 'Vichy rosa', paleta: 'dusty rose, soft raspberry pink and blush pink with touches of sage green', estampado: 'a dusty rose and cream watercolour gingham (vichy) check', titulo: '#935756', nombreCol: '#915453', lomo: '#935756', papel: '#EEE4D8', delante: [89, 302, 654, 539], detras: [96, 306, 641, 522] },
    { n: 2, nombre: 'Floral', oculto: true, paleta: 'coral red, terracotta and soft olive green', estampado: 'a coral red and olive green watercolour floral damask pattern on cream', titulo: '#5F5E46', nombreCol: '#B65749', lomo: '#B65749', papel: '#EEE3D2', delante: [64, 339, 705, 468], detras: [60, 340, 713, 468] },
    { n: 3, nombre: 'Escocés', paleta: 'turquoise aqua, raspberry pink and tangerine orange', estampado: 'a turquoise, raspberry pink and tangerine orange watercolour tartan plaid', titulo: '#BD4756', nombreCol: '#C34958', lomo: '#8E2F42', papel: '#F4E4D2', delante: [83, 314, 666, 486], detras: [89, 316, 653, 476] },
    { n: 4, nombre: 'Ajedrez', paleta: 'brick red and soft blue-grey with touches of sage green', estampado: 'a brick red and soft blue-grey watercolour checkerboard', titulo: '#5D5E52', nombreCol: '#8E3827', lomo: '#8E3827', papel: '#EFE6D5', delante: [59, 318, 714, 478], detras: [66, 324, 700, 469] },
    { n: 5, nombre: 'Rayas mandarina', oculto: true, paleta: 'mandarin orange and plum purple with touches of warm pink', estampado: 'wide mandarin orange and plum purple watercolour stripes', titulo: '#703164', nombreCol: '#D65A25', lomo: '#703164', papel: '#F5E3C9', delante: [54, 311, 725, 486], detras: [54, 314, 723, 483] },
    { n: 6, nombre: 'Vichy verde', paleta: 'cornflower sky blue and grass green with touches of sunny yellow', estampado: 'a cornflower blue and grass green watercolour gingham (vichy) check', titulo: '#3B5738', nombreCol: '#3B5736', lomo: '#3B5738', papel: '#F0E8D6', delante: [62, 306, 708, 504], detras: [68, 310, 697, 496] },
    { n: 7, nombre: 'Rayas verdes', oculto: true, paleta: 'emerald green, deep forest green and pale butter yellow', estampado: 'emerald green, deep forest green and pale butter yellow watercolour stripes', titulo: '#414D28', nombreCol: '#414C28', lomo: '#213325', papel: '#EFEAD7', delante: [57, 326, 719, 461], detras: [60, 328, 712, 457] },
    { n: 8, nombre: 'Cuadros', paleta: 'coral salmon, cobalt blue, emerald green and burgundy', estampado: 'a coral salmon, cobalt blue, emerald green and burgundy watercolour checked pattern', titulo: '#72181D', nombreCol: '#781B20', lomo: '#72181D', papel: '#F6E5D0', delante: [60, 319, 712, 473], detras: [63, 322, 705, 471] },
    { n: 9, nombre: 'Rayas salvia', paleta: 'soft sage green, warm linen beige and natural cream', estampado: 'French ticking stripes in sage green and linen beige on natural cream linen', titulo: '#5B7452', nombreCol: '#4F6A47', lomo: '#8A9C76', papel: '#F3EBDA', delante: [60, 330, 712, 440], detras: [60, 330, 712, 440] },
    { n: 10, nombre: 'Ikat azul', paleta: 'periwinkle blue and olive green on warm cream', estampado: 'a periwinkle blue ikat diamond pattern with small olive green diamonds on cream', titulo: '#5A6B3D', nombreCol: '#55663A', lomo: '#5D74C4', papel: '#F3EBDA', delante: [60, 330, 712, 440], detras: [60, 330, 712, 440] },
    { n: 11, nombre: 'Rayas coral', paleta: 'soft coral, peach and warm cream with touches of grey-green', estampado: 'thin hand-painted coral watercolour stripes on cream', titulo: '#7A8674', nombreCol: '#6E7A68', lomo: '#E07A5C', papel: '#F5ECE1', delante: [100, 395, 632, 330], detras: [100, 395, 632, 330] },
    { n: 12, nombre: 'Escocés lavanda', oculto: true, paleta: 'buttery lemon yellow, soft lavender and lilac with touches of fresh lime green', estampado: 'a pastel lemon yellow, lavender and lime green watercolour plaid', titulo: '#7B4B87', nombreCol: '#734581', lomo: '#D9B443', papel: '#F6EEE2', delante: [60, 330, 712, 440], detras: [60, 330, 712, 440] }
  ];
  // Nombres de los estampados en catalán e inglés (la web /ca/ y /en/)
  var NOMBRES_EST = {
    ca: { 1: 'Vichy rosa', 2: 'Floral', 3: 'Escocès', 4: 'Escacs', 5: 'Ratlles mandarina', 6: 'Vichy verd', 7: 'Ratlles verdes', 8: 'Quadres', 9: 'Ratlles sàlvia', 10: 'Ikat blau', 11: 'Ratlles corall', 12: 'Escocès lavanda' },
    en: { 1: 'Pink gingham', 2: 'Floral', 3: 'Tartan', 4: 'Chessboard', 5: 'Mandarin stripes', 6: 'Green gingham', 7: 'Green stripes', 8: 'Checks', 9: 'Sage stripes', 10: 'Blue ikat', 11: 'Coral stripes', 12: 'Lavender tartan' }
  };

  // =====================================================================================================
  // SOBRIA y FOTO: TODOS sus colores y medidas están en esta tabla (para retocar un diseño, solo aquí).
  // colores: [clave, nombre es, ca, en, fondo de la tapa, color de la letra (y de la franja de Foto), paleta en inglés]
  //   El orden da los números: Sobria = 13 + posición, Foto = 21 + posición. NO cambiar el orden ni quitar filas
  //   (los pedidos guardan el número); para retocar un color, cambiar solo sus valores.
  //   tinta (opcional, 8.º valor): color del texto y las líneas sobre el papel crema de las páginas interiores;
  //   si no se pone, se usa el más oscuro de los dos.
  // Medidas en px del dibujo de 832 × 1176.
  // =====================================================================================================
  var LISOS = {
    colores: [
      ['marron', 'Marrón', 'Marró', 'Brown', '#4A3226', '#C9A57E', 'deep chocolate brown and warm camel'],
      ['terracota', 'Terracota', 'Terracota', 'Terracotta', '#B4573A', '#3A2318', 'terracotta and dark chocolate brown'],
      ['marino', 'Azul marino', 'Blau marí', 'Navy blue', '#1F2D4A', '#E8BE55', 'navy blue and mustard yellow'],
      ['klein', 'Azul Klein', 'Blau Klein', 'Klein blue', '#002FA7', '#F7C4D0', 'Klein blue and soft pink'],
      ['verde', 'Verde botella', 'Verd ampolla', 'Bottle green', '#1E4634', '#EED3A6', 'bottle green and warm sand'],
      ['lila', 'Lila', 'Lila', 'Lilac', '#A693C3', '#1E4634', 'soft lilac and bottle green'],
      ['amarillo', 'Amarillo', 'Groc', 'Yellow', '#E0B53E', '#002FA7', 'golden yellow and Klein blue'],
      ['rosa', 'Rosa', 'Rosa', 'Pink', '#EBAFBC', '#6B1E2E', 'soft pink and burgundy']
    ],
    // Sobria: «EL UNIVERSO DE» (pequeño) y el nombre (grande) alineados a la derecha, abajo
    sobria: { derecha: 70, abajo: 80, izquierda: 70, tamTitulo: 30, tamNombre: 104, minNombre: 48, espTitulo: 1, espNombre: -3, aire: 2 },
    // Foto: el hueco de la foto (a la derecha y centrado en altura) y el texto pegado a su izquierda
    foto: { ancho: 220, alto: 272, derecha: 90, pegado: 34, izquierda: 90, tamTitulo: 30, tamNombre: 72, minNombre: 40, espTitulo: -1, espNombre: -3, subeTitulo: 20, bajaNombre: 50, franja: 56 },
    // Contraportada (la misma en Sobria y Foto; trasera5 y trasera-sobria de Cris, 11/12), en px del dibujo de 832 × 1176.
    // Medidas desde arriba (ded.y, para.limite) o desde abajo (para.abajo, logo.abajo) de la cara que se ve.
    // ded: dedicatoria + firma en mayúsculas (Inter 500). para: «para» + nombres de los niños (Mansalva), alineado a la
    // derecha en W − franja − margenFranja (Foto) o en W − derechaSobria (Sobria); la letra baja de 130 de 6 en 6 hasta
    // que su parte de arriba no pase de «limite». logo: «TALE US / STORIES» (Inter 800) centrado en la parte libre.
    trasera: {
      ded: { x: 90, y: 290, ancho: 360, tam: 19, esp: 3, linea: 34, minTam: 14 },
      para: { margenFranja: 60, derechaSobria: 90, izquierda: 110, abajo: 255, tam: 130, minTam: 60, paso: 6, linea: .95, limite: 520, aire: 50, letra: 'Mansalva' },
      logo: { abajo: 104, tam: 22, esp: 2, linea: 24 },
      palabra: { es: 'para', ca: 'per a', en: 'for' },
      y: { es: ' y ', ca: ' i ', en: ' and ' }
    },
    // Calidad de la foto (se imprime a ~5,5 × 7 cm): ppp = píxeles reales del ancho del hueco / pulgadas del hueco
    anchoImpresoMm: 55.5, pppAviso: 150, pppMinimo: 90,
    // Textura muy suave del color liso (como en la muestra aprobada); false = color totalmente plano
    textura: true,
    // Letra de las portadas Sobria y Foto
    letra: 'Inter'
  };
  var NOM_TIPO = { es: { sobria: 'Sobria', foto: 'Foto' }, ca: { sobria: 'Sòbria', foto: 'Foto' }, en: { sobria: 'Plain', foto: 'Photo' } };
  function luz(hex) { var h = hex.replace('#', ''), c = [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  LISOS.colores.forEach(function (c, i) {
    var tinta = c[7] || (luz(c[4]) <= luz(c[5]) ? c[4] : c[5]);
    ['sobria', 'foto'].forEach(function (tipo) {
      var n = (tipo === 'sobria' ? 13 : 21) + i;
      DISENOS[n - 1] = {
        n: n, tipo: tipo, liso: true, color: c[0], indice: i,
        nombre: (tipo === 'sobria' ? 'Sobria' : 'Foto') + ' · ' + c[1], colorNombre: { es: c[1], ca: c[2], en: c[3] },
        fondo: c[4], letra: c[5], tinta: tinta,
        // Para lo que ya usaba estos campos (páginas interiores, página Fin, Make): tinta sobre el papel, lomo y papel
        titulo: tinta, nombreCol: tinta, lomo: tipo === 'foto' ? c[5] : c[4], papel: '#F9F3E8',
        paleta: c[6], estampado: 'a plain solid ' + c[6] + ' colour, with no pattern',
        delante: [90, 300, 652, 576], detras: [90, 300, 652, 576]
      };
    });
  });
  DISENOS.forEach(function (d) { if (!d.tipo) d.tipo = 'estampado'; });

  var W = 832, H = 1176;
  // Las imágenes se piden con la ruta completa de la web (así funcionan también desde Make/hcti)
  var RAIZ = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/]*$/, '');
  // Las letras del título. Se cargan aquí por si la página (o la plantilla de Make) no las trae.
  if (!document.querySelector('link[href*="Dancing+Script"]') || !document.querySelector('link[href*="Amatic+SC"]') || !document.querySelector('link[href*="family=Inter"]')) {
    var f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script&family=Amatic+SC:wght@700&family=Inter:wght@500;800&display=block';
    (document.head || document.documentElement).appendChild(f);
  }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Tamaño de letra para que nombres largos quepan en el ancho de la etiqueta
  function cabe(texto, max, ancho, factor) { return Math.min(max, Math.floor(ancho / (Math.max(texto.length, 1) * factor))); }

  // Acepta 1–28, «3», «Estilo 3» o «d3». La plantilla de Make pasa el diseño en el tercer argumento
  // (portadaColorId), porque todas las portadas salen por la misma ruta del escenario.
  function diseno(x) {
    var n = parseInt(String(x == null ? '' : x).replace(/\D/g, ''), 10);
    return DISENOS[(n >= 1 && n <= DISENOS.length ? n : 1) - 1];
  }
  // Los diseños que se ofrecen en la web, por tipo ('estampado', 'sobria', 'foto'); sin tipo, todos
  function lista(tipo) { return DISENOS.filter(function (d) { return !d.oculto && (!tipo || d.tipo === tipo); }); }
  // Mismo color en el otro tipo (al pasar de Sobria a Foto se queda el color elegido)
  function otroTipo(n, tipo) {
    var d = diseno(n);
    if (tipo === 'estampado') return d.tipo === 'estampado' ? d.n : 1;
    var i = d.liso ? d.indice : 0;
    return (tipo === 'sobria' ? 13 : 21) + i;
  }
  // Nombre para enseñar en la web, en su idioma: «Cuadros», «Azul Klein», «Klein blue»…
  function nombreDe(d, l) {
    d = typeof d === 'object' ? d : diseno(d); l = idioma(l);
    if (d.liso) return d.colorNombre[l] || d.colorNombre.es;
    return (NOMBRES_EST[l] && NOMBRES_EST[l][d.n]) || d.nombre;
  }
  function nombreTipo(t, l) { l = idioma(l); return t === 'estampado' ? ({ es: 'Estampados', ca: 'Estampats', en: 'Patterns' })[l] : NOM_TIPO[l][t]; }
  // Al cambiar el dibujo de una portada, subir su número aquí: hcti y los navegadores guardan copia de las imágenes
  var VERSION_IMG = { 10: 2 };
  function imagen(d, cara, calidad) {
    if (d.liso) return '';
    return RAIZ + 'img/portadas/' + d.n + (cara === 'detras' ? '-tras' : '') + (calidad ? '-' + calidad : '') + '.jpg' + (VERSION_IMG[d.n] ? '?v=' + VERSION_IMG[d.n] : '');
  }
  // Solo el estampado, sin la etiqueta (la etiqueta la dibuja svg() con código, nítida a cualquier tamaño).
  // 'hd' = 2160 px para la imprenta (~250 ppp en la cubierta); sin calidad, 832 px para la web; 'mini', 416 px.
  function fondo(d, calidad) {
    if (d.liso) return '';
    return RAIZ + 'img/portadas/' + d.n + '-fondo' + (calidad ? '-' + calidad : '') + '.jpg';
  }

  // La etiqueta de papel: un 20 % más pequeña que la que llevaban pintada las acuarelas, con el mismo centro
  // (27/10: en el primer libro impreso se veía demasiado grande). [x, y, ancho, alto] en el dibujo de 832 × 1176
  // 18/12: la etiqueta mide y está igual en TODOS los estampados (antes salía del «delante» de cada uno y
  // en Rayas coral quedaba más pequeña que en Rayas salvia). Medida = la de Rayas coral (632 × 330 × 0,7), la que gusta.
  // Detrás (contraportada, con la dedicatoria) un poco más grande para que se lea bien: ni tan pequeño como
  // delante ni tan grande como antes del 18/12 (pedido de Cris). La misma en los 12 estampados.
  // 18/12 (pedido de Cris): centrada tambi\u00e9n de arriba abajo, delante y detr\u00e1s (antes quedaba ~8 mm por encima)
  var ESCALA_ETIQUETA = .7, ETIQUETA = [100, 423, 632, 330], ETIQUETA_TRAS = [80, 395, 672, 386];
  // escala (imprenta): cuando la acuarela se ampl\u00eda para encajar sus rayas en el lomo, la etiqueta se encoge lo mismo
  // (con el mismo centro), as\u00ed impresa mide siempre igual en todos los estampados
  // centroX (imprenta): d\u00f3nde va el centro de la etiqueta, en px del dibujo tal como se ve, para que caiga en el
  // centro de la cara aunque la acuarela se haya movido para encajar sus rayas en el lomo (Cuadros quedaba 2 mm fuera)
  function etiqueta(d, espejo, trasera, escala, centroX) {
    var e = trasera ? ETIQUETA_TRAS : ETIQUETA, w = e[2] * ESCALA_ETIQUETA * (escala || 1), h = e[3] * ESCALA_ETIQUETA * (escala || 1);
    var x = e[0] + (e[2] - w) / 2, y = e[1] + (e[3] - h) / 2;
    if (centroX != null) return [centroX - w / 2, y, w, h];
    return [espejo ? W - x - w : x, y, w, h];
  }
  // El papel con su sombra suave, una textura muy ligera y la doble línea en la tinta del diseño
  function papel(d, r) {
    var id = 'tus-p' + d.n;
    return '<defs><filter id="' + id + 's" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="' + id + 't"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + d.n + '"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .38  0 0 0 0 .3  0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>' +
      '<rect x="' + (r[0] + 2) + '" y="' + (r[1] + 4) + '" width="' + r[2] + '" height="' + r[3] + '" fill="#3a2a1a" opacity=".22" filter="url(#' + id + 's)"/>' +
      '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="' + d.papel + '"/>' +
      '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="#fff" filter="url(#' + id + 't)"/>' +
      '<rect x="' + (r[0] + 9) + '" y="' + (r[1] + 9) + '" width="' + (r[2] - 18) + '" height="' + (r[3] - 18) + '" fill="none" stroke="' + d.titulo + '" stroke-width="1.6"/>' +
      '<rect x="' + (r[0] + 15) + '" y="' + (r[1] + 15) + '" width="' + (r[2] - 30) + '" height="' + (r[3] - 30) + '" fill="none" stroke="' + d.titulo + '" stroke-width="1"/>';
  }

  // svg(diseño, nombre, [diseñoDeMake], [opciones]): la portada delantera con el título.
  // opciones.calidad: 'mini' (miniaturas), 'hd' (imprenta); por defecto la de la web.
  // opciones.sinTexto: solo la etiqueta vacía (la contraportada, donde la imprenta pone la dedicatoria)
  // Idioma del título de la portada: op.idioma (la imprenta, desde el pedido) o el idioma de la página (/ca/ = catalán)
  var TITULO = { es: 'El universo de', ca: 'L’univers de', en: 'The universe of' };
  function idioma(l) {
    l = String(l || (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'es').slice(0, 2).toLowerCase();
    return TITULO[l] ? l : 'es';
  }
  // En catalán el nombre lleva artículo: «de la Maria», «del Joan», «de l’Anna» / «de l’Oriol».
  // genero: 'f' (mujer) o 'm' (hombre), también 'mujer'/'hombre'. Sin género conocido, sin artículo.
  function generoCa(g) { g = String(g || '').toLowerCase(); return /^(f|mujer|dona|female|woman)/.test(g) ? 'f' : /^(m|hombre|home|male|man)/.test(g) ? 'm' : ''; }
  function articuloCa(nombre, genero) {
    var n = String(nombre || '').trim(), g = generoCa(genero);
    if (!n || !g) return '';
    // Ante vocal (o h + vocal) va l’; salvo los nombres de mujer que empiezan por i/u sin acento (la Isabel, la Irene, la Úrsula no)
    if (/^h?[aeiouàèéíïòóúü]/i.test(n)) return g === 'f' && /^h?[iuïü]/i.test(n) ? 'la ' : 'l’';
    return g === 'f' ? 'la ' : 'el ';
  }
  // Las dos líneas de la portada: [título, nombre]
  function lineas(nombre, op) {
    var l = idioma(op && op.idioma), n = String(nombre || '').trim();
    if (l !== 'ca') return [TITULO[l], n];
    var a = articuloCa(n, op && op.genero);
    if (a === 'la ') return ['L’univers de la', n];
    if (a === 'el ') return ['L’univers del', n];
    if (a === 'l’') return ['L’univers de', 'l’' + n];
    return ['L’univers de', n];
  }
  function titulo(l) { return TITULO[idioma(l)]; }

  // ---------- Sobria y Foto ----------
  // Ancho de cada letra de Inter 800 (por cada 1000 de tamaño), medido en el navegador: así el título se coloca
  // igual en la web, en Make y en la imprenta sin tener que medir nada al dibujar.
  var ANCHO = { ' ': 219, A: 770, B: 665, C: 744, D: 723, E: 610, F: 585, G: 752, H: 749, I: 286, J: 590, K: 738, L: 565, M: 943, N: 766, O: 773, P: 652, Q: 782, R: 662, S: 660, T: 677, U: 727, V: 770, W: 1059, X: 761, Y: 752, Z: 679, 'Ç': 744, 'Ñ': 766, '’': 331, "'": 354, '·': 353, '-': 471, '.': 353, ',': 353, '&': 683, 'Æ': 1035, 'Œ': 1023 };
  function anchoLetra(c) {
    if (ANCHO[c] != null) return ANCHO[c];
    var b = c.normalize ? c.normalize('NFD').charAt(0) : c;   // Á → A, È → E…
    return ANCHO[b] != null ? ANCHO[b] : 700;
  }
  // Ancho en px de un texto en mayúsculas con su tamaño y su espaciado
  function mide(t, tam, esp) { var s = 0; for (var i = 0; i < t.length; i++) s += anchoLetra(t.charAt(i)); return s * tam / 1000 + esp * t.length; }
  // El tamaño más grande (hasta max) con el que el texto cabe en el ancho; el espaciado va en proporción
  function tamQueCabe(t, max, min, ancho, esp) {
    var a = mide(t, max, esp);
    if (a <= ancho) return { tam: max, esp: esp };
    var s = 0; for (var i = 0; i < t.length; i++) s += anchoLetra(t.charAt(i));
    var tam = Math.max(min, Math.floor(ancho / (s / 1000 + esp * t.length / max)));
    return { tam: tam, esp: +(esp * tam / max).toFixed(2), justo: mide(t, tam, esp * tam / max) > ancho };
  }
  function txt(x, y, t, tam, esp, col, anc, ancho) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anc || 'start') + '" font-family="' + LISOS.letra + ', \'Arial Black\', sans-serif" font-weight="800" font-size="' + tam + '" letter-spacing="' + esp + '" fill="' + col + '"' +
      (ancho ? ' textLength="' + Math.round(ancho) + '" lengthAdjust="spacingAndGlyphs"' : '') + '>' + esc(t) + '</text>';
  }
  // Textura casi invisible del color liso (la de la muestra aprobada). w y h en px del dibujo (832 de ancho)
  function textura(id, w, h, semilla) {
    if (!LISOS.textura) return '';
    semilla = semilla || 3;
    return '<defs><filter id="' + id + 'w" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0035 .006" numOctaves="4" seed="' + semilla + '"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .9 -.32"/></filter>' +
      '<filter id="' + id + 'd" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006" numOctaves="3" seed="' + (semilla + 8) + '"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .8 -.3"/></filter>' +
      '<filter id="' + id + 'g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="' + (semilla + 1) + '"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .10 0"/></filter></defs>' +
      '<rect width="' + w + '" height="' + h + '" filter="url(#' + id + 'w)" opacity=".06"/><rect width="' + w + '" height="' + h + '" filter="url(#' + id + 'd)" opacity=".10"/><rect width="' + w + '" height="' + h + '" filter="url(#' + id + 'g)"/>';
  }
  // El hueco de la foto [x, y, ancho, alto] en el dibujo de 832 × 1176
  function hueco() { var F = LISOS.foto; return [W - F.derecha - F.ancho, (H - F.alto) / 2, F.ancho, F.alto]; }
  // Qué parte de la foto cae en el hueco. foto = { w, h, x, y, z }: tamaño real en px, centro elegido (0–1) y zoom (≥ 1,
  // 1 = la foto justo llena el hueco). Devuelve el recorte en px de la foto: { x, y, w, h, s } (s = escala foto → dibujo)
  function encuadre(foto) {
    var hu = hueco(), iw = +foto.w || 1, ih = +foto.h || 1, z = Math.max(1, +foto.z || 1);
    var s = Math.max(hu[2] / iw, hu[3] / ih) * z, cw = hu[2] / s, ch = hu[3] / s;
    var cx = (foto.x == null ? .5 : +foto.x) * iw, cy = (foto.y == null ? .5 : +foto.y) * ih;
    var x0 = Math.min(Math.max(0, cx - cw / 2), iw - cw), y0 = Math.min(Math.max(0, cy - ch / 2), ih - ch);
    return { x: x0, y: y0, w: cw, h: ch, s: s };
  }
  // Calidad de impresión de la foto: { ppp, nivel: 'ok' | 'aviso' | 'bloqueo' }
  function calidadFoto(foto) {
    if (!foto || !foto.w) return null;
    var e = encuadre(foto), ppp = Math.round(e.w / (LISOS.anchoImpresoMm / 25.4));
    return { ppp: ppp, nivel: ppp < LISOS.pppMinimo ? 'bloqueo' : ppp < LISOS.pppAviso ? 'aviso' : 'ok' };
  }
  var TU_FOTO = { es: 'TU FOTO', ca: 'LA TEVA FOTO', en: 'YOUR PHOTO' };
  // op.foto: dirección de la foto ya recortada (imprenta, Make) o { src, w, h, x, y, z } (el formulario y la web)
  // op.marcador: sin foto, el hueco punteado con «TU FOTO» (web). op.sinFondo / op.sinFranja: la imprenta pone el
  // color y la franja en toda la cubierta (pasan por el lomo). op.calidad 'mini': sin textura (miniaturas ligeras).
  function svgLiso(d, nombre, op) {
    var LN = lineas(nombre, op), tt = LN[0].toUpperCase(), nom = LN[1].toUpperCase(), id = 'tl' + d.n + (op.calidad || '') + (op.id || '');
    var s = '<svg class="tus-portada tus-lisa" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Portada ' + esc(d.nombre) + ': ' + esc(LN[0]) + ' ' + esc(LN[1]) + '">';
    if (!op.sinFondo) s += '<rect width="' + W + '" height="' + H + '" fill="' + d.fondo + '"/>';
    if (d.tipo === 'foto' && !op.sinFranja) s += '<rect width="' + LISOS.foto.franja + '" height="' + H + '" fill="' + d.letra + '"/>';
    if (!op.sinFondo && op.calidad !== 'mini') s += textura(id, W, H, 3 + d.indice);
    if (d.tipo === 'sobria') {
      var S = LISOS.sobria, x = W - S.derecha, y2 = H - S.abajo, an = W - S.derecha - S.izquierda;
      var tn = tamQueCabe(nom, S.tamNombre, S.minNombre, an, S.espNombre), tt2 = tamQueCabe(tt, S.tamTitulo, 18, an, S.espTitulo);
      if (op.sinTexto) return s + '</svg>';
      return s + txt(x, y2 - tn.tam + S.aire, tt, tt2.tam, tt2.esp, d.letra, 'end', tt2.justo ? an : 0) +
        txt(x, y2, nom, tn.tam, tn.esp, d.letra, 'end', tn.justo ? an : 0) + '</svg>';
    }
    // Foto: el hueco a la derecha, centrado en altura; el texto, pegado a su izquierda
    var F = LISOS.foto, hu = hueco(), cy = hu[1] + hu[3] / 2, fin = hu[0] - F.pegado, ini = Math.max(F.franja + 24, F.izquierda), an2 = fin - ini;
    var fo = op.foto;
    if (fo && (typeof fo === 'string' || fo.src)) {
      var gris = '<filter id="' + id + 'bn" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/></filter>';
      var clip = '<clipPath id="' + id + 'c"><rect x="' + hu[0] + '" y="' + hu[1] + '" width="' + hu[2] + '" height="' + hu[3] + '"/></clipPath>';
      s += '<defs>' + gris + clip + '</defs><rect x="' + hu[0] + '" y="' + hu[1] + '" width="' + hu[2] + '" height="' + hu[3] + '" fill="#7a7a7a"/>';
      if (typeof fo === 'string') {
        s += '<image href="' + esc(fo) + '" x="' + hu[0] + '" y="' + hu[1] + '" width="' + hu[2] + '" height="' + hu[3] + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + id + 'c)" filter="url(#' + id + 'bn)"/>';
      } else {
        var e = encuadre(fo);
        s += '<g clip-path="url(#' + id + 'c)"><image href="' + esc(fo.src) + '" x="' + (hu[0] - e.x * e.s).toFixed(2) + '" y="' + (hu[1] - e.y * e.s).toFixed(2) + '" width="' + (fo.w * e.s).toFixed(2) + '" height="' + (fo.h * e.s).toFixed(2) + '" preserveAspectRatio="none" filter="url(#' + id + 'bn)"/></g>';
      }
    } else if (op.marcador) {
      var L = idioma(op.idioma);
      s += '<rect x="' + hu[0] + '" y="' + hu[1] + '" width="' + hu[2] + '" height="' + hu[3] + '" fill="#fff" fill-opacity=".45" stroke="' + d.letra + '" stroke-width="3" stroke-dasharray="10 8"/>' +
        '<text x="' + (hu[0] + hu[2] / 2) + '" y="' + (cy + 10) + '" text-anchor="middle" font-family="' + LISOS.letra + ', sans-serif" font-weight="800" font-size="' + (L === 'es' ? 30 : 24) + '" fill="' + d.letra + '">' + TU_FOTO[L] + '</text>';
    }
    if (op.sinTexto) return s + '</svg>';
    var tn2 = tamQueCabe(nom, F.tamNombre, F.minNombre, an2, F.espNombre), tt3 = tamQueCabe(tt, F.tamTitulo, 18, an2, F.espTitulo);
    var bloque = Math.min(an2, Math.max(mide(nom, tn2.tam, tn2.esp), mide(tt, tt3.tam, tt3.esp))), x0 = fin - bloque;
    return s + txt(x0, cy - F.subeTitulo, tt, tt3.tam, tt3.esp, d.letra, 'start', tt3.justo ? an2 : 0) +
      txt(x0, cy + F.bajaNombre, nom, tn2.tam, tn2.esp, d.letra, 'start', tn2.justo ? an2 : 0) + '</svg>';
  }

  function svg(estilo, nombre, alt, op) {
    op = op || {};
    var d = diseno(/\d/.test(String(alt || '')) ? alt : estilo), n = String(nombre || 'Carmen').trim() || 'Carmen';
    if (d.liso) return svgLiso(d, n, op);
    var LN = lineas(n, op), tt = LN[0];
    // op.espejo: la acuarela va dada la vuelta (imprenta), así que el centro de la etiqueta también se refleja
    var e = etiqueta(d, false, false, op.escalaEtiqueta), x = op.centroX != null ? op.centroX : op.espejo ? W - e[0] - e[2] / 2 : e[0] + e[2] / 2, nom = LN[1].toUpperCase();
    var fondoYPapel = (op.sinImagen ? '' : '<image href="' + fondo(d, op.calidad) + '" width="' + W + '" height="' + H + '" preserveAspectRatio="none"/>') + papel(d, etiqueta(d, op.espejo, op.sinTexto, op.escalaEtiqueta, op.centroX));
    if (op.sinTexto) return '<svg class="tus-portada" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + fondoYPapel + '</svg>';
    // El texto nunca puede salirse del marco: «El universo de» ocupa siempre el 70 % del ancho de la etiqueta
    // y el nombre, como mucho el 78 % (textLength lo encaja aunque el navegador use una letra más ancha)
    var tamT = Math.round(e[3] * .2), tamN = cabe(nom, Math.round(e[3] * .38), e[2] * .74, .36);
    var anchoT = Math.round(e[2] * .7), maxN = Math.round(e[2] * .78), estN = nom.length * tamN * .42;
    var ajusteN = estN > maxN ? ' textLength="' + maxN + '" lengthAdjust="spacingAndGlyphs"' : '';
    // Aire entre «El universo de» y el nombre, para que las tildes (Á, É, Í…) no toquen la línea de arriba
    var yT = Math.round(e[1] + e[3] * .37);
    return '<svg class="tus-portada" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Portada ' + esc(d.nombre) + ': ' + esc(tt) + ' ' + esc(LN[1]) + '">' +
      // op.sinImagen: sin el estampado (la imprenta lo pone debajo por su cuenta), pero sí la etiqueta
      fondoYPapel +
      '<text x="' + x + '" y="' + yT + '" text-anchor="middle" textLength="' + anchoT + '" lengthAdjust="spacingAndGlyphs" font-family="\'Dancing Script\', cursive" font-weight="400" font-size="' + tamT + '" fill="' + d.titulo + '">' + esc(tt) + '</text>' +
      '<text x="' + x + '" y="' + Math.round(yT + tamN * 1.12) + '" text-anchor="middle" font-family="\'Amatic SC\', cursive" font-weight="700" font-size="' + tamN + '" letter-spacing="2"' + ajusteN + ' fill="' + d.nombreCol + '">' + esc(nom) + '</text>' +
      '</svg>';
  }

  window.TUSPortadas = {
    svg: svg, titulo: titulo, idioma: idioma, lineas: lineas, articuloCa: articuloCa, disenos: DISENOS, diseno: diseno, imagen: imagen, fondo: fondo, etiqueta: etiqueta, W: W, H: H,
    lista: lista, otroTipo: otroTipo, nombreDe: nombreDe, nombreTipo: nombreTipo, LISOS: LISOS, hueco: hueco, encuadre: encuadre, calidadFoto: calidadFoto, textura: textura, mide: mide
  };
})();
