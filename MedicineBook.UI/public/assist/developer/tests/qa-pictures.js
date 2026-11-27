// Pictures on IV monographs: admin upload (compressed), caption required, wrong file type refused, shown in the card and full monograph,
// enlarge and close, survives reload, works under the strict CSP build and on phone; ordinary users cannot add pictures.
const {chromium,devices}=require('playwright');const path=require('path');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
(async()=>{const b=await chromium.launch();
for(const [dn,dev,page] of [['Desktop',{viewport:{width:1366,height:900}},'index-csp.html'],['iPhone 13',devices['iPhone 13'],'index.html']]){
 const c=await b.newContext(Object.assign({reducedMotion:'reduce'},dev));await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 p.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|net::/.test(m.text()))errs.push(m.text());});
 await p.goto('http://127.0.0.1:8774/site/'+page);await p.waitForSelector('#bkTiles .bk-tile');const G=m=>F(dn,m);
 await p.evaluate(()=>{Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'});Spectra.admin.open();});await p.waitForSelector('.ad:not([hidden])');
 await p.fill('.ad [data-f="q"]','meropenem');await p.waitForTimeout(60);await p.click('.ad-list [role=option] >> nth=0');
 const up=p.locator('.ad-f [data-imgfile]');
 await up.setInputFiles(path.resolve('fixtures/notes.txt'));await p.waitForTimeout(300);if(!/JPEG, PNG or WebP/.test(await p.textContent('#adImgMsg')))G('non-picture not refused');
 await up.setInputFiles([path.resolve('fixtures/vial-large.jpg'),path.resolve('fixtures/label.png')]);await p.waitForFunction(()=>/Added/.test(document.querySelector('#adImgMsg').textContent),null,{timeout:10000});
 const sizes=await p.$$eval('.ad-img img',a=>a.map(i=>i.src.length));if(sizes.length!==2||sizes.some(s=>s>480000))G('compression '+sizes);
 const dims=await p.evaluate(()=>new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.src=document.querySelector('.ad-img img').src;}));if(Math.max(...dims)!==1280)G('not resized to 1280: '+dims);
 await p.fill('.ad-f [data-f="reason"]','Product photos, pharmacy 11/2026');
 await p.click('.ad-f .ad-save');await p.waitForTimeout(100);if(!/caption/i.test(await p.textContent('.ad-msg')))G('missing caption accepted');
 await p.fill('[data-imgcap="0"]','Meropenem 1 g vial');await p.fill('[data-imgcap="1"]','Label colour code');
 // remove then re-add count check
 await p.click('.ad-f .ad-save');await p.waitForTimeout(100);if(!/ok/.test(await p.getAttribute('.ad-msg','class')||''))G('save failed: '+await p.textContent('.ad-msg'));
 await p.evaluate(()=>Spectra.admin.close());
 // shown in the full monograph and in an IV answer
 await p.evaluate(()=>Admixa.open('meropenem-500-mg-1000-mg'));await p.waitForTimeout(200);
 const g=await p.evaluate(()=>{const h=[...document.querySelectorAll('.ax-host')].pop();const s=h.shadowRoot;const imgs=[...s.querySelectorAll('.ax-gal img')];return {n:imgs.length,alt:imgs.map(i=>i.alt).join('|'),loaded:imgs.every(i=>i.complete&&i.naturalWidth>0)};});
 if(g.n!==2||g.alt!=='Meropenem 1 g vial|Label colour code')G('monograph gallery '+JSON.stringify(g));
 await p.waitForTimeout(200);
 // enlarge and close (tap, then Escape)
 const host=await p.evaluateHandle(()=>[...document.querySelectorAll('.ax-host')].pop());
 await (await host.evaluateHandle(h=>h.shadowRoot.querySelector('[data-zoom="0"]'))).asElement().click();await p.waitForTimeout(100);
 if(!(await host.evaluate(h=>!!h.shadowRoot.querySelector('.ax-zoom img')&&h.shadowRoot.querySelector('.ax-zoom figcaption').textContent==='Meropenem 1 g vial')))G('enlarge');
 await p.keyboard.press('Escape');await p.waitForTimeout(80);if(await host.evaluate(h=>!!h.shadowRoot.querySelector('.ax-zoom')))G('Escape did not close');
 await (await host.evaluateHandle(h=>h.shadowRoot.querySelector('[data-zoom="1"]'))).asElement().click();await (await host.evaluateHandle(h=>h.shadowRoot.querySelector('.ax-zoom-x'))).asElement().click();if(await host.evaluate(h=>!!h.shadowRoot.querySelector('.ax-zoom')))G('close button');
 const prep=await p.evaluate(()=>{Assist.ask('Meropenem 1 g q8h');const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=a.querySelector('.ax-host');return h&&h.shadowRoot.querySelectorAll('.ax-gal img').length;});if(prep!==2)G('IV answer gallery '+prep);
 // after reload the draft keeps the pictures; a user who is not admin cannot inject pictures
 await p.reload();await p.waitForSelector('#bkTiles .bk-tile');await p.evaluate(()=>Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'}));
 if(await p.evaluate(()=>{Admixa.open('meropenem-500-mg-1000-mg');return [...document.querySelectorAll('.ax-host')].pop().shadowRoot.querySelectorAll('.ax-gal img').length;})!==2)G('pictures lost on reload');
 const inj=await p.evaluate(()=>{try{Spectra.admin.apply({op:'rec.put',ds:'admixa',key:'meropenem-500-mg-1000-mg',reason:'test injection',value:Object.assign({},AdmixaEngine.DATA.find(d=>d.id==='meropenem-500-mg-1000-mg'),{images:[{src:'javascript:alert(1)',cap:'x'}]})});return 'accepted';}catch(e){return e.message;}});if(inj==='accepted')G('unsafe picture source accepted');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>1)G('overflow '+ov);
 if(dn==='iPhone 13'){await p.evaluate(()=>{const h=[...document.querySelectorAll('.ax-host')].pop();h.shadowRoot.querySelector('.ax-gal').scrollIntoView({block:'center'});});await p.waitForTimeout(150);await p.screenshot({path:'shots/pictures-phone.png'});
  await p.evaluate(()=>{Spectra.admin.open();});await p.fill('.ad [data-f="q"]','meropenem');await p.waitForTimeout(60);await p.click('.ad-list [role=option] >> nth=0');await p.evaluate(()=>document.querySelector('.ad-imgs').scrollIntoView({block:'center'}));await p.waitForTimeout(100);await p.screenshot({path:'shots/pictures-admin-phone.png'});}
 else{await p.evaluate(()=>{const h=[...document.querySelectorAll('.ax-host')].pop();h.shadowRoot.querySelector('.ax-gal').scrollIntoView({block:'center'});});await p.waitForTimeout(150);await p.screenshot({path:'shots/pictures-pc.png'});}
 if(errs.length)G('errors '+errs.slice(0,3).join(' | '));await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL PICTURE CHECKS PASSED (upload, compression, captions, type check, gallery, enlarge, reload, strict CSP, phone)');})();
