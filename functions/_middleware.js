// Apunta de dónde llega cada visita (Google, Bing, Instagram, TikTok…) la primera vez que entra en la web.
// Se guarda solo en el navegador del visitante (localStorage) y el formulario lo manda con el pedido.
const ORIGEN = `<script>try{if(!localStorage.getItem('tus_origen')){var q=new URLSearchParams(location.search),h='';try{h=document.referrer?new URL(document.referrer).hostname:''}catch(e){}if(h!==location.hostname){localStorage.setItem('tus_origen',JSON.stringify({utm:q.get('utm_source')||'',ref:h,ua:/Instagram/i.test(navigator.userAgent)?'instagram':/musical_ly|TikTok|Bytedance/i.test(navigator.userAgent)?'tiktok':/FBAN|FBAV/i.test(navigator.userAgent)?'facebook':/Pinterest/i.test(navigator.userAgent)?'pinterest':'',pag:location.pathname,fecha:new Date().toISOString().slice(0,10)}))}}}catch(e){}</script>`;

// 17/11: en móviles muy estrechos (320 px) el botón «Crea tu libro» de arriba se cortaba y alguna tarjeta se salía.
// El selector ES|CA|EN pasa a la esquina de arriba (como en la portada). Va aquí para no tocar las 85 páginas una a una.
const MOVIL320 = `<style>@media (max-width:400px){nav .wrap:has(.nav-der .idioma){position:relative;padding-top:26px}.nav-der .idioma{position:absolute;top:6px;right:max(20px,env(safe-area-inset-right,0px));font-size:11px}.nav-der .idioma a{padding:4px 2px}.capitulos>li{min-width:0}.capitulos li{padding:14px}.capitulos span{font-size:14px;overflow-wrap:break-word}}</style>`;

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

export async function onRequest(context) {
  const res = await context.next();
  try {
    if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
    const ruta = new URL(context.request.url).pathname;
    const extra = PRIVADAS.test(ruta) ? '' : MEDICION;
    const idioma = /^\/en(\/|$)/.test(ruta) && !PRIVADAS.test(ruta) ? IDIOMA : '';
    return new HTMLRewriter().on('head', { element(e) { e.append(ORIGEN + idioma + MOVIL320 + extra, { html: true }); } }).transform(res);
  } catch (e) {
    return res;
  }
}
