/* Google Ads / GA4 kimlikleri bu tek dosyadan yönetilir.
   Şablon değer yoktur: gerçek kimlik girilmeden Google'a istek gönderilmez.
   direct: dönüşümleri bu script gönderir. gtm: yalnız dataLayer, etiketler GTM'de.
   Kimlikleri yalnız işletmenin kendi Google Ads / Analytics hesabından alın. */
window.ADOPEN_CONFIG = Object.freeze({
  productionHosts: ['darendeadopen.com', 'www.darendeadopen.com'],
  trackingMode: 'gtm',
  googleAdsId: '',
  ga4Id: '',
  gtmId: 'GTM-58MBXNFG',
  conversions: {
    phone_click: '',
    whatsapp_click: '',
    quote_whatsapp_open: '',
    directions_click: ''
  },
  consentVersion: 1
});
