(() => {
  'use strict';
  const menu=document.querySelector('#main-menu');
  const toggle=document.querySelector('[data-menu-toggle]');
  function closeMenu(){menu?.classList.remove('open');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label','Menüyü aç');document.body.classList.remove('menu-open');}
  toggle?.addEventListener('click',()=>{const open=!menu.classList.contains('open');menu.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');document.body.classList.toggle('menu-open',open);});
  menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu?.classList.contains('open')){closeMenu();toggle?.focus();}if(e.key==='Tab' && menu?.classList.contains('open') && innerWidth<=720){const focusable=[toggle,...menu.querySelectorAll('a')];const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  window.matchMedia('(min-width:721px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
  document.querySelectorAll('[data-year]').forEach(el=>{el.textContent=String(new Date().getFullYear());});
  const form=document.querySelector('#quote-form');
  form?.addEventListener('submit',e=>{
    e.preventDefault();
    const data=new FormData(form);
    const clean=key=>String(data.get(key)||'').trim().slice(0,key==='message'?1500:150);
    const phone=form.querySelector('[name=phone]');
    const digits=clean('phone').replace(/\D/g,'');
    phone.setCustomValidity(digits && (digits.length<10||digits.length>15)?'Lütfen geçerli bir telefon numarası yazın.':'');
    if(!form.reportValidity())return;
    const text=['Merhaba Adopen Lider Yapı,','',`Adım: ${clean('name')}`,`Telefon: ${clean('phone')||'Belirtilmedi'}`,`Hizmet: ${clean('service')}`,`İlçe / mahalle: ${clean('location')}`,`Detay: ${clean('message')||'Keşif ve fiyat bilgisi almak istiyorum.'}`].join('\n');
    const url='https://wa.me/905423216273?text='+encodeURIComponent(text);
    // Open in the same user gesture to preserve browser popup compatibility; no automatic message is sent.
    const newWindow=window.open(url,'_blank','noopener,noreferrer');
    window.AdopenTracking?.event('quote_whatsapp_open',{placement:'quote_form',service:clean('service')});
    const feedback=document.querySelector('[data-form-feedback]');
    feedback.replaceChildren(document.createTextNode('Mesajınız hazır. WhatsApp’ta kontrol edip gönderebilirsiniz. '));
    const fallback=document.createElement('a');fallback.href=url;fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.dataset.skipTracking='true';fallback.textContent='WhatsApp’ı aç';fallback.style.textDecoration='underline';feedback.append(fallback);
  });
  form?.querySelector('[name=phone]')?.addEventListener('input',e=>e.target.setCustomValidity(''));
})();
