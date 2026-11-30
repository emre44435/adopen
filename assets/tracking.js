/* İletişim niyeti ölçülür; tamamlanmış arama veya gönderilmiş mesaj varsayılmaz. */
(() => {
  'use strict';
  const cfg = window.ADOPEN_CONFIG || {};
  const production = (cfg.productionHosts || []).includes(location.hostname);
  const params = new URLSearchParams(location.search);
  const debug = params.get('tracking_debug') === '1';
  const validAds = /^AW-\d+$/.test(cfg.googleAdsId || '');
  const validGA4 = /^G-[A-Z0-9]+$/.test(cfg.ga4Id || '');
  const validGTM = /^GTM-[A-Z0-9]+$/.test(cfg.gtmId || '');
  const mode = cfg.trackingMode === 'gtm' ? 'gtm' : 'direct';
  let choice = null;
  let loaded = false;
  const recent = new Map();
  const consentKey = 'adopen_consent_v' + (cfg.consentVersion || 1);
  try { const stored = JSON.parse(localStorage.getItem(consentKey)); if (stored && Date.now() - stored.time < 15552000000 && ['accepted','declined'].includes(stored.choice)) choice = stored.choice; } catch (_) {}
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const denied = {ad_storage:'denied', analytics_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  window.gtag('consent', 'default', denied);
  window.gtag('set', 'ads_data_redaction', true);
  const safeLocation = location.origin + location.pathname;
  function loadTags() {
    if (loaded || !production || choice !== 'accepted') return;
    let src = '';
    if (mode === 'gtm' && validGTM) {
      window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
      src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(cfg.gtmId);
    } else if (mode === 'direct' && (validAds || validGA4)) {
      window.gtag('js',new Date());
      const common = {page_location:safeLocation,page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false};
      if(validGA4) window.gtag('config',cfg.ga4Id,{...common,send_page_view:true});
      if(validAds) window.gtag('config',cfg.googleAdsId,common);
      src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(validGA4 ? cfg.ga4Id : cfg.googleAdsId);
    }
    if(src) { const script = document.createElement('script');script.async=true;script.src=src;document.head.append(script);loaded=true; }
  }
  function updateConsent(next) {
    choice = next;
    const accepted = choice === 'accepted';
    window.gtag('consent','update',accepted ? {ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'denied'} : denied);
    try {localStorage.setItem(consentKey,JSON.stringify({choice,time:Date.now()}));}catch(_){}
    loadTags();
  }
  if(choice) updateConsent(choice);
  function event(name, context = {}, callback) {
    const enabled = production && choice === 'accepted';
    // GTM yüklenirken dataLayer içindeki önceki olayları da işler.
    if (mode === 'gtm' && !enabled) {
      callback?.();
      return;
    }
    const now=Date.now();
    if(now-(recent.get(name)||0)<1800){callback?.();return;}
    recent.set(name,now);
    // Explicit allowlist: form values, URL parameters, phone numbers and message text never enter event data.
    const payload={event:name,event_category:'contact',page_path:location.pathname,placement:String(context.placement||'content').slice(0,50),service:String(context.service||document.body.dataset.service||'general').slice(0,50)};
    window.dataLayer.push(payload);
    if(debug) console.info('[Adopen ölçüm]',payload);
    if(enabled && mode==='direct') {
      if(validGA4) window.gtag('event',name,{send_to:cfg.ga4Id,event_category:'contact',page_location:safeLocation,page_referrer:'',placement:payload.placement,service:payload.service,transport_type:'beacon',debug_mode:debug});
      const label=(cfg.conversions||{})[name];
      if(validAds && /^[A-Za-z0-9_-]+$/.test(label||'')) {
        let finished=false;
        const done=()=>{if(!finished){finished=true;callback?.();}};
        window.gtag('event','conversion',{send_to:cfg.googleAdsId+'/'+label,page_location:safeLocation,page_referrer:'',event_callback:done,event_timeout:750,transport_type:'beacon'});
        setTimeout(done,800);
        return;
      }
    }
    callback?.();
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href]');
    if(!link || link.dataset.skipTracking==='true')return;
    const href=link.getAttribute('href')||'';
    const name=href.startsWith('tel:')?'phone_click':/^https:\/\/wa\.me\//.test(href)?'whatsapp_click':link.dataset.event;
    if(!name || !['phone_click','whatsapp_click','directions_click'].includes(name))return;
    const context={placement:link.dataset.placement||link.closest('[data-placement]')?.dataset.placement||'content',service:link.dataset.service};
    if(name==='phone_click' && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button===0){e.preventDefault();event(name,context,()=>{location.href=href;});}
    else event(name,context);
  });
  window.AdopenTracking=Object.freeze({event,setConsent:updateConsent,getConsent:()=>choice,status:()=>({production,mode,adsConfigured:validAds,analyticsConfigured:validGA4,gtmConfigured:validGTM,loaded,consent:choice,missingLabels:Object.keys(cfg.conversions||{}).filter(k=>!cfg.conversions[k])})});
  document.addEventListener('DOMContentLoaded',()=>{
    const box=document.querySelector('[data-consent]');
    const configured=mode==='gtm'?validGTM:(validAds||validGA4);
    if(box)box.hidden=Boolean(choice)||!configured||!production;
    document.querySelectorAll('[data-consent-choice]').forEach(btn=>btn.addEventListener('click',()=>{updateConsent(btn.dataset.consentChoice);if(box)box.hidden=true;}));
    document.querySelectorAll('[data-consent-settings]').forEach(btn=>btn.addEventListener('click',()=>{if(box){box.hidden=false;box.querySelector('button')?.focus();}}));
  });
})();
