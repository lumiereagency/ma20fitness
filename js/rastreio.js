/* =====================================================================
   RASTREIO · MA20 Fitness (vale para as 3 páginas do domínio)
   Preencha só aqui. As páginas /, /aula e /vip leem este arquivo.
   ===================================================================== */
window.RASTREIO = {
  META_PIXEL_ID: "",   // Pixel da Meta (só números). Ex.: "123456789012345"
  GA4_ID: "",          // Google Analytics 4, opcional. Ex.: "G-XXXXXXXXXX"
  GTM_ID: ""           // Google Tag Manager, opcional. Ex.: "GTM-XXXXXXX"
};

(function(){
  var R = window.RASTREIO, w = window, d = document;
  var CHAVES = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'];

  /* 1 · guarda a origem (UTMs) na primeira página que a pessoa abre */
  var qs = new URLSearchParams(location.search), origem = {};
  CHAVES.forEach(function(k){ var v = qs.get(k); if (v) origem[k] = v; });
  try {
    if (origem.utm_source || origem.fbclid || origem.gclid) sessionStorage.setItem('ma20_utm', JSON.stringify(origem));
    else origem = JSON.parse(sessionStorage.getItem('ma20_utm') || '{}');
  } catch(e){}

  var pagina = location.pathname.indexOf('/aula') === 0 ? 'quiz' : location.pathname.indexOf('/vip') === 0 ? 'grupo_vip' : 'link_bio';

  /* 2 · Pixel da Meta */
  if (R.META_PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(w,d,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', R.META_PIXEL_ID);
    fbq('track', 'PageView', {pagina: pagina});
  }

  /* 3 · Google Analytics 4 */
  if (R.GA4_ID) {
    var g = d.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + R.GA4_ID; d.head.appendChild(g);
    w.dataLayer = w.dataLayer || []; w.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', R.GA4_ID, {pagina: pagina});
  }

  /* 4 · Google Tag Manager */
  if (R.GTM_ID) {
    w.dataLayer = w.dataLayer || []; w.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js', pagina: pagina});
    var t = d.createElement('script'); t.async = true; t.src = 'https://www.googletagmanager.com/gtm.js?id=' + R.GTM_ID; d.head.appendChild(t);
  }

  var GA = {Lead: 'generate_lead', Schedule: 'agendou_aula', Contact: 'contato', ViewContent: 'view_item', FindLocation: 'como_chegar'};

  /* 5 · função única de evento, usada pelas páginas */
  w.MA20T = {
    pagina: pagina,
    origem: function(){ return origem; },
    track: function(ev, dados){
      dados = Object.assign({pagina: pagina}, origem.utm_campaign ? {campanha: origem.utm_campaign} : {}, dados || {});
      try { if (w.fbq) fbq('track', ev, dados); } catch(e){}
      try { if (w.gtag) gtag('event', GA[ev] || ev, dados); } catch(e){}
      try { if (w.dataLayer) dataLayer.push(Object.assign({event: 'ma20_' + ev}, dados)); } catch(e){}
    },
    custom: function(nome, dados){
      dados = Object.assign({pagina: pagina}, dados || {});
      try { if (w.fbq) fbq('trackCustom', nome, dados); } catch(e){}
      try { if (w.gtag) gtag('event', nome, dados); } catch(e){}
      try { if (w.dataLayer) dataLayer.push(Object.assign({event: nome}, dados)); } catch(e){}
    },
    /* leva a origem de uma página do domínio para a outra */
    comOrigem: function(url){
      if (!url || /^https?:\/\//.test(url) || !origem.utm_source) return url;
      var p = CHAVES.filter(function(k){ return origem[k] && url.indexOf(k + '=') < 0; })
                    .map(function(k){ return k + '=' + encodeURIComponent(origem[k]); }).join('&');
      return p ? url + (url.indexOf('?') < 0 ? '?' : '&') + p : url;
    }
  };
})();
