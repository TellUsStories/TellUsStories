// Apunta de dónde llega cada visita (Google, Bing, Instagram, TikTok…) la primera vez que entra en la web.
// Se guarda solo en el navegador del visitante (localStorage) y el formulario lo manda con el pedido.
const ORIGEN = `<script>try{if(!localStorage.getItem('tus_origen')){var q=new URLSearchParams(location.search),h='';try{h=document.referrer?new URL(document.referrer).hostname:''}catch(e){}if(h!==location.hostname){localStorage.setItem('tus_origen',JSON.stringify({utm:q.get('utm_source')||'',ref:h,ua:/Instagram/i.test(navigator.userAgent)?'instagram':/musical_ly|TikTok|Bytedance/i.test(navigator.userAgent)?'tiktok':/FBAN|FBAV/i.test(navigator.userAgent)?'facebook':/Pinterest/i.test(navigator.userAgent)?'pinterest':'',pag:location.pathname,fecha:new Date().toISOString().slice(0,10)}))}}}catch(e){}</script>`;

// 17/11: en móviles muy estrechos (320 px) el botón «Crea tu libro» de arriba se cortaba y alguna tarjeta se salía.
// El selector ES|CA|EN pasa a la esquina de arriba (como en la portada). Va aquí para no tocar las 85 páginas una a una.
const MOVIL320 = `<style>@media (max-width:400px){nav .wrap:has(.nav-der .idioma){position:relative;padding-top:26px}.nav-der .idioma{position:absolute;top:6px;right:max(20px,env(safe-area-inset-right,0px));font-size:11px}.nav-der .idioma a{padding:4px 2px}.capitulos>li{min-width:0}.capitulos li{padding:14px}.capitulos span{font-size:14px;overflow-wrap:break-word}.precio>div{min-width:0}.precio .cifras{flex-wrap:wrap}}</style>`;

// Medición (banner de cookies + píxel de Meta solo si aceptan + eventos del formulario y del pago). Ver /medicion.js
// No se carga en las páginas privadas (editor, personajes, pedidos…).
const MEDICION = `<script src="/medicion.js?v=20261204a" defer></script>`;
// Las páginas en catalán viven en /ca/ y también llevan medición; si alguna vez hubiera una privada en /ca/, tampoco
const PRIVADAS = /^\/((ca|en)\/)?(editor|personajes|pedidos|muestra-imprenta|prueba-paginas|mis-personajes|aportar)/;

// 16/12: al buscar «tale us stories», Google enseña la versión inglesa también en España. Quien llega a /en/ desde un
// buscador con el navegador en español o catalán pasa a la misma página en su idioma (la de su etiqueta hreflang).
// No afecta a los robots, ni a quien ya eligió idioma en el menú, ni a quien tiene un formulario a medias.
// Va DESPUÉS de ORIGEN para no perder de dónde llega la visita.
const IDIOMA = `<script>try{(function(){var n=navigator,l=((n.languages&&n.languages[0])||n.language||'').slice(0,2).toLowerCase(),h='';if(l!=='es'&&l!=='ca')return;try{h=document.referrer?new URL(document.referrer).hostname:''}catch(e){}if(!/(^|\\.)(google|bing|duckduckgo|yahoo|ecosia|qwant|brave)\\./.test(h+'.'))return;if(/bot|crawl|spider|inspection|lighthouse/i.test(n.userAgent))return;if(localStorage.getItem('tus_idioma')||localStorage.getItem('tus_borrador_v2')||/[?&]b=/.test(location.search))return;var a=document.querySelector('link[rel="alternate"][hreflang="'+l+'"]');if(!a)return;var u=new URL(a.href);if(u.hostname!==location.hostname||u.pathname===location.pathname)return;location.replace(u.pathname+location.search+location.hash)})()}catch(e){}</script>`;

// 16/12: pie de la web con todas las páginas ordenadas en tres grupos. Antes muchas no se encontraban desde ninguna parte
// (ni las familias ni Google). Va aquí para no tocar 90 páginas una a una; si se crea o se quita una página, se cambia aquí.
const PIE = {"es":{"nombre":"Todas las páginas","g":[["Un cuento para…",[["/libro-personalizado-abuelos","Los abuelos"],["/regalo-tios-padrinos","Tíos y padrinos"],["/cuento-con-tu-historia","Tus hijos, con tu historia"],["/libro-en-memoria","Recordar a un ser querido"]]],["Regalos por ocasión",[["/regalo-navidad-original","Navidad y Reyes"],["/regalo-dia-del-padre","Día del Padre"],["/regalo-dia-de-la-madre","Día de la Madre"],["/regalo-cumpleanos","Cumpleaños de 70, 80 o 90"],["/regalo-jubilacion","Jubilación"],["/regalo-nacimiento","Nacimiento"],["/vale-regalo","Vale regalo"]]],["Ideas y guías",[["/ideas-regalos-originales-abuelos","Regalos originales para abuelos"],["/que-regalar-a-un-hombre-que-lo-tiene-todo","Regalos para quien lo tiene todo"],["/preguntas-para-conocer-a-los-abuelos","60 preguntas para los abuelos"],["/guia-cuentos-personalizados","Tipos de cuentos personalizados"],["/cuento-personalizado-a-medida","Cuento a medida o al momento"],["/blog","Ver todo el blog"]]]]},"ca":{"nombre":"Totes les pàgines","g":[["Un conte per a…",[["/ca/libro-personalizado-abuelos","Els avis"],["/ca/regalo-tios-padrinos","Tiets i padrins"],["/ca/cuento-con-tu-historia","Els teus fills, amb la teva història"],["/ca/libro-en-memoria","Recordar un ésser estimat"]]],["Regals per ocasió",[["/ca/regalo-navidad-original","Nadal i Reis"],["/ca/regalo-dia-del-padre","Dia del Pare"],["/ca/regalo-dia-de-la-madre","Dia de la Mare"],["/ca/regalo-cumpleanos","Aniversari de 70, 80 o 90 anys"],["/ca/regalo-jubilacion","Jubilació"],["/ca/regalo-nacimiento","Naixement"],["/ca/vale-regalo","Val regal"]]],["Idees i guies",[["/ca/ideas-regalos-originales-abuelos","Regals originals per als avis"],["/ca/que-regalar-a-un-hombre-que-lo-tiene-todo","Regals per a qui ho té tot"],["/ca/preguntas-para-conocer-a-los-abuelos","60 preguntes per als avis"],["/ca/guia-cuentos-personalizados","Tipus de contes personalitzats"],["/ca/cuento-personalizado-a-medida","Conte a mida o al moment"],["/ca/blog","Veure tot el blog"]]]]},"en":{"nombre":"All pages","g":[["A storybook for…",[["/en/libro-personalizado-abuelos","Grandparents"],["/en/regalo-tios-padrinos","Aunts, uncles and godparents"],["/en/cuento-con-tu-historia","Your children, with your story"],["/en/libro-en-memoria","In memory of a loved one"]]],["Gifts by occasion",[["/en/regalo-navidad-original","Christmas and Three Kings' Day"],["/en/regalo-dia-del-padre","Father’s Day"],["/en/regalo-dia-de-la-madre","Mother’s Day"],["/en/regalo-cumpleanos","70th, 80th or 90th birthday"],["/en/regalo-jubilacion","Retirement"],["/en/regalo-nacimiento","New baby"],["/en/vale-regalo","Gift voucher"]]],["Ideas and guides",[["/en/ideas-regalos-originales-abuelos","Original gifts for grandparents"],["/en/que-regalar-a-un-hombre-que-lo-tiene-todo","Gifts for someone who has everything"],["/en/preguntas-para-conocer-a-los-abuelos","60 questions for grandparents"],["/en/guia-cuentos-personalizados","Types of personalised storybooks"],["/en/cuento-personalizado-a-medida","Made to order or on the spot"],["/en/blog","See the whole blog"]]]]}};
const SIN_PIE = /^\/((ca|en)\/)?(formulario-nuevo|gracias|opinion|legal)(\/|$)/;
const pie = l => `<style>.pie-mapa{width:min(1100px,calc(100% - 40px));margin:0 auto 30px;padding:0 0 26px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px 32px;border-bottom:1px solid rgba(251,250,247,.2);font-family:var(--display);font-size:14px;font-weight:500}.pie-mapa p{margin:0 0 8px;font-weight:700;color:var(--claro)}.pie-mapa ul{list-style:none;margin:0;padding:0}.pie-mapa li{margin:0;padding:0}.pie-mapa a{display:inline-block;padding:5px 0;color:var(--boton);text-decoration:none}.pie-mapa a:hover{text-decoration:underline}@media (max-width:640px){.pie-mapa{grid-template-columns:1fr 1fr}.pie-mapa div:last-child{grid-column:1/-1}}</style><div class="pie-mapa" role="navigation" aria-label="${PIE[l].nombre}">${PIE[l].g.map(([t, e]) => `<div><p>${t}</p><ul>${e.map(([h, x]) => `<li><a href="${h}">${x}</a></li>`).join('')}</ul></div>`).join('')}</div>`;

export async function onRequest(context) {
  const res = await context.next();
  try {
    if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
    const ruta = new URL(context.request.url).pathname;
    const extra = PRIVADAS.test(ruta) ? '' : MEDICION;
    const idioma = /^\/en(\/|$)/.test(ruta) && !PRIVADAS.test(ruta) ? IDIOMA : '';
    const hr = new HTMLRewriter().on('head', { element(e) { e.append(ORIGEN + idioma + MOVIL320 + extra, { html: true }); } });
    if (!PRIVADAS.test(ruta) && !SIN_PIE.test(ruta)) {
      const l = (ruta.match(/^\/(ca|en)(\/|$)/) || [])[1] || 'es';
      hr.on('body > footer', { element(e) { e.prepend(pie(l), { html: true }); } });
    }
    return hr.transform(res);
  } catch (e) {
    return res;
  }
}
