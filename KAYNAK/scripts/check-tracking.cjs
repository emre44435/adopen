const fs=require('fs');const vm=require('vm');const assert=require('assert/strict');
const source=fs.readFileSync('dist/assets/tracking.js','utf8');
function setup(options={}){
 const handlers={},scripts=[],saved={};let now=10000;
 const window={ADOPEN_CONFIG:{productionHosts:['darendeadopen.com'],trackingMode:'direct',googleAdsId:'AW-123456789',ga4Id:'G-TEST123',gtmId:'',conversions:{phone_click:'PhoneLabel',whatsapp_click:'WhatsAppLabel',quote_whatsapp_open:'QuoteLabel',directions_click:'MapLabel'},...options.config}};
 const document={body:{dataset:{service:'PVC'}},head:{append:s=>scripts.push(s)},createElement:()=>({}),addEventListener:(k,v)=>handlers[k]=v,querySelector:()=>null,querySelectorAll:()=>[]};
 const location={hostname:options.preview?'preview.test':'darendeadopen.com',origin:options.preview?'https://preview.test':'https://darendeadopen.com',pathname:'/elbistan-pimapen.html',search:'?gclid=secret&name=PRIVATE'};
 class Clock extends Date{static now(){return now;}}
 vm.runInNewContext(source,{window,document,location,localStorage:{getItem:k=>saved[k]||null,setItem:(k,v)=>saved[k]=v},URLSearchParams,Date:Clock,console,setTimeout:fn=>fn()});
 const events=()=>window.dataLayer.filter(e=>e&&e[0]==='event');
 return {window,scripts,handlers,location,events,tick:n=>now+=n};
}
let n=0;
{
 const t=setup();assert.equal(t.scripts.length,0);t.window.AdopenTracking.event('phone_click',{name:'PRIVATE',message:'PRIVATE',placement:'hero'});assert.equal(t.events().length,0);assert(!JSON.stringify(t.window.dataLayer).includes('PRIVATE'));n++;
 t.window.AdopenTracking.setConsent('accepted');assert.equal(t.scripts.length,1);t.window.AdopenTracking.setConsent('accepted');assert.equal(t.scripts.length,1);n++;
 t.tick(2000);t.window.AdopenTracking.event('quote_whatsapp_open',{placement:'quote_form'});let e=t.events().filter(x=>x[1]==='conversion');assert.equal(e.length,1);assert.equal(e[0][2].send_to,'AW-123456789/QuoteLabel');assert(!JSON.stringify(t.window.dataLayer).includes('gclid'));n++;
 t.window.AdopenTracking.event('quote_whatsapp_open');assert.equal(t.events().filter(x=>x[1]==='conversion').length,1);t.tick(2000);t.window.AdopenTracking.event('quote_whatsapp_open');assert.equal(t.events().filter(x=>x[1]==='conversion').length,2);n++;
 t.window.AdopenTracking.setConsent('declined');const before=t.events().length;t.window.AdopenTracking.event('directions_click');assert.equal(t.events().length,before);n++;
}
{
 const t=setup({preview:true});t.window.AdopenTracking.setConsent('accepted');t.window.AdopenTracking.event('whatsapp_click');assert.equal(t.scripts.length,0);assert.equal(t.events().length,0);n++;
}
{
 const t=setup({config:{googleAdsId:'',ga4Id:''}});t.window.AdopenTracking.setConsent('accepted');t.window.AdopenTracking.event('phone_click');assert.equal(t.scripts.length,0);assert.equal(t.events().length,0);n++;
}
{
 const t=setup({config:{trackingMode:'gtm',gtmId:'GTM-TEST123'}});t.window.AdopenTracking.setConsent('accepted');t.window.AdopenTracking.event('phone_click');assert.equal(t.scripts.length,1);assert(t.scripts[0].src.includes('/gtm.js'));assert.equal(t.events().length,0);assert(t.window.dataLayer.some(x=>x.event==='phone_click'));n++;
}
{
 const t=setup();t.window.AdopenTracking.setConsent('accepted');let prevented=false;const link={dataset:{placement:'hero'},getAttribute:()=> 'tel:+905423216273',closest:()=>null};t.handlers.click({target:{closest:()=>link},button:0,preventDefault:()=>{prevented=true;}});assert(prevented);assert.equal(t.location.href,'tel:+905423216273');assert.equal(t.events().filter(x=>x[1]==='conversion').length,1);n++;
}
console.log(`PASS: ${n} tracking scenarios covering consent, missing IDs, preview isolation, deduplication, PII exclusion, GTM/direct exclusivity and telephone navigation.`);
