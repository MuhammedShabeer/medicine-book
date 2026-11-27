// Hulool 360° Assist: every module answers its own questions from its own data; routing never steals another module's question;
// overview tabs, context follow-ups, Admixa forms, live strip, privacy, layout, no errors.
const {chromium,devices}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const U='http://127.0.0.1:8774/site/';
(async()=>{const b=await chromium.launch();
// ---------- A. routing and content, recomputed from each module's own data ----------
{const c=await b.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'});await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+'index-csp.html');await p.waitForSelector('#bkTiles .bk-tile');
 const res=await p.evaluate(()=>{const out=[],n={};const inc=k=>n[k]=(n[k]||0)+1;const last=()=>[...document.querySelectorAll('#askOut .qa')].pop();
  const dm=q=>Assist.decide(q);
  // Spectra: every coverage pair, organism and drug stays with Spectra
  for(const g of GORDER){setGroup(g);const NM=o=>g==='bac'?orgName(o):o.n;
   for(const d of DATA())for(const o of ORGS()){const q='does '+d.n+' cover '+NM(o);inc('spectra pairs');const r=dm(q);if(r.m!=='spectra')out.push('pair routed to '+r.m+': '+q);}
   for(const o of ORGS()){inc('spectra organisms');const r=dm(NM(o));if(r.m!=='spectra')out.push('organism routed to '+r.m+': '+NM(o));}
   for(const d of DATA()){inc('spectra drugs');const r=dm(d.n);if(!(r.m==='spectra'||(r.m==='overview'&&r.have.includes('spectra'))))out.push('drug routed to '+r.m+': '+d.n);}}
  setGroup('bac');
  // Admixa: every monograph by name, every field question, every dose calculation (numbers equal Admixa's own planner)
  const AX=Admixa.ui,PM=AdmixaEngine.NLU.PREPMAP,PR=AdmixaEngine.PREP;
  for(const d of AX.drugs){const nm=AX.shortName(d);inc('admixa names');let r=dm(nm);if(!(r.m==='admixa'||(r.m==='overview'&&r.have.includes('admixa'))))out.push('admixa name routed to '+r.m+': '+nm);
   const q2='How long is '+nm+' stable?';inc('admixa field questions');r=dm(q2);if(r.m!=='admixa')out.push('admixa field routed to '+r.m+': '+q2);
   const pid=PM[d.id];if(pid){const drug=PR.D.find(x=>x.id===pid),dose=drug.range[0]+Math.round((drug.range[1]-drug.range[0])/2/50)*50;const q3=nm+' '+dose+' mg';inc('admixa dose plans');r=dm(q3);
    if(r.m!=='admixa'){out.push('dose routed to '+r.m+': '+q3);continue;}
    Assist.ask(q3);const art=last(),host=art.querySelector('.ax-host');if(!host){out.push('no Admixa card: '+q3);continue;}
    const t=host.shadowRoot.textContent,pl=PR.plan(drug,dose,{});const conc=PR.fmt(pl.conc,2)+' mg/mL',vol=PR.fmt(pl.vials.drawMl,2)+' mL';
    if(t.indexOf(conc)<0||t.indexOf(vol)<0)out.push('plan mismatch '+q3+' expected '+conc+' / '+vol);
    if(n['admixa dose plans']%25===0)Spectra.askClear();}}
  Spectra.askClear();
  // Magistral: every monograph by title opens the right formula
  for(const o of Magistral.data){const q=Magistral.title(o);inc('magistral monographs');const r=dm(q);
   if(!(r.m==='magistral'||(r.m==='overview'&&r.have.includes('magistral')))){out.push('magistral routed to '+r.m+': '+q);continue;}
   if(r.m==='magistral'){Assist.ask(q);const art=last(),h=art.querySelector('.mg-card h3');const sp=Magistral.split(o.t).n;
    if(!h||h.textContent!==sp){const any=[...art.querySelectorAll('.mg-cmp td b, .mg-row')].length;if(!any)out.push('magistral card '+q+' -> '+(h&&h.textContent));}
    else{const nr=art.querySelectorAll('.mg-f tr').length;if(!Magistral.data.some(x=>Magistral.title(x)===q&&x.f.length===nr))out.push('magistral rows '+q);}}
   if(n['magistral monographs']%40===0)Spectra.askClear();}
  Spectra.askClear();
  // Restrictions: every register entry, by "Is X restricted?"
  const base=s=>s.replace(/\s*\[.*?\]|\s*\(.*?\)/g,'').trim();
  for(const x of RESTRICT_DATA.restrictions){const q='Is '+base(x.generic)+' restricted?';inc('restriction entries');const r=dm(q);if(r.m!=='restrictions'){out.push('restriction routed to '+r.m+': '+q);continue;}
   const C=Restrictions.cardsFor(q);if(C.html.indexOf('>'+x.generic.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'<')<0)out.push('restriction card missing '+x.generic);}
  // every formulary item by Cerner item number
  for(const it of RESTRICT_DATA.items){inc('formulary items by item number');const C=Restrictions.cardsFor(it.itemNo+' restriction');if(C.html.indexOf(it.itemNo)<0)out.push('item '+it.itemNo);}
  return {out,n};});
 R['checked']=[JSON.stringify(res.n)];if(res.out.length)F('routing/content',res.out.length+' e.g. '+res.out.slice(0,8).join(' | '));
 if(errs.length)F('routing/content','errors '+errs.slice(0,3).join(' | '));await c.close();}
// ---------- B. flows on phone and desktop ----------
for(const [name,opt] of [['iPhone 13',devices['iPhone 13']],['Pixel 7',devices['Pixel 7']],['Desktop 1366',{viewport:{width:1366,height:900}}]]){
 const c=await b.newContext(Object.assign({reducedMotion:'reduce'},opt));await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+'index.html');await p.waitForSelector('#bkTiles .bk-tile');const G=m=>F(name,m);const touch=!!opt.hasTouch;const tap=s=>touch?p.tap(s):p.click(s);
 // greeting addresses the user by name (from the Hulool app), never logged
 if(!/^Good (morning|afternoon|evening)\. How can I help you today\?$/.test(await p.$eval('#asGreet',e=>e.textContent)))G('greeting without name');
 await p.evaluate(()=>Hulool360.setUserName('Dr <i>Sara</i>'));if(!/^Good (morning|afternoon|evening), Dr Sara\. How can I help you today\?$/.test(await p.$eval('#asGreet',e=>e.textContent)))G('greeting with name '+await p.$eval('#asGreet',e=>e.textContent));
 // umbrella and four modules
 if(await p.$$eval('.as-mod',a=>a.map(x=>x.querySelector('h2').textContent).join('|'))!=='Admixa|Spectra|Allergy Check|HMC Restrictions|Enteral Tube|Calculators|Magistral')G('umbrella modules');
 if(!(await p.$('.as-umb svg')))G('umbrella picture');
 // overview with tabs
 await p.evaluate(()=>Assist.ask('Meropenem'));await p.waitForTimeout(150);
 const tabs=await p.$$eval('#askOut .qa:last-child .as-tab',a=>a.map(x=>x.textContent));if(tabs.length<3)G('overview tabs '+tabs.join(','));
 for(let i=0;i<tabs.length;i++){await tap('#askOut .qa:last-child .as-tab >> nth='+i);await p.waitForTimeout(100);
  const ok=await p.evaluate(()=>{const pn=[...document.querySelectorAll('#askOut .qa:last-child .as-panel')].find(x=>!x.hidden);return !!pn&&(pn.querySelector('.ax-host,.qa-card,.rx-card,.as-list button'))!==null;});if(!ok)G('overview tab empty: '+tabs[i]);}
 // context follow-up goes to Admixa for the medicine just discussed
 await p.evaluate(()=>Assist.ask('How long is it stable?'));await p.waitForTimeout(100);
 if(!(await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();return a.classList.contains('as-admixa')&&/Stability/.test(a.textContent)&&/Meropenem/.test(a.textContent);})))G('Admixa follow-up');
 // Magistral context
 await p.evaluate(()=>Assist.ask('Omeprazole 300 mL'));await p.evaluate(()=>Assist.ask('Make the label'));await p.waitForTimeout(100);
 if(!(await p.$('#askOut .qa:last-child .mg-lbl')))G('Magistral label follow-up');
 // Admixa dose check form updates in place (inside its own card)
 await p.evaluate(()=>Assist.ask('Vancomycin 1.5 g q12h 80 kg'));await p.waitForTimeout(150);
 const upd=await p.evaluate(()=>{const h=[...document.querySelectorAll('#askOut .qa:last-child .ax-host')].pop(),sr=h.shadowRoot,f=sr.querySelector('[data-refine]');f.elements.crcl.value='30';f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{cancelable:true}));const f2=sr.querySelector('[data-refine]');return f2&&f2.elements.crcl.value==='30'&&!!sr.querySelector('.verdict');});
 if(!upd)G('Admixa refine form');
 // open the full monograph from the card
 await p.evaluate(()=>{const h=[...document.querySelectorAll('#askOut .qa:last-child .ax-host')].pop();h.shadowRoot.querySelector('[data-open]').click();});await p.waitForTimeout(150);
 if(!(await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=a.querySelector('.ax-host');return !!(h&&h.shadowRoot.querySelector('.dhero'))&&/full monograph/.test(a.querySelector('.qa-q').textContent);})))G('full monograph');
 // restrictions list and Qatari-only
 await p.evaluate(()=>Assist.ask('Which medicines need ID approval?'));if(await p.$$eval('#askOut .qa:last-child .rx-list button',a=>a.length)!==(await p.evaluate(()=>RESTRICT_DATA.restrictions.filter(r=>r.type==='ams').length)))G('ID approval list');
 // live strip: suggestions from several modules, tappable
 await p.click('#askQ');await p.keyboard.type('mero',{delay:5});await p.waitForTimeout(250);
 const st=await p.$$eval('#nxParse .nx-pick',a=>a.map(x=>x.textContent));if(!st.some(t=>/^IV/.test(t)))G('live strip IV suggestion '+st.join(','));
 await tap('#nxParse .nx-pick >> nth=0');await p.waitForTimeout(150);if(!(await p.evaluate(()=>/Meropenem/.test([...document.querySelectorAll('#askOut .qa')].pop().textContent))))G('tap IV suggestion');
 // recent shows module entries; theme follows into Admixa cards
 const rec=await p.$eval('#bkRecent',e=>e.textContent);if(!/Meropenem/.test(rec)||!/Omeprazole/.test(rec))G('recent '+rec.slice(0,80));
 await p.evaluate(()=>document.getElementById('nvThm').click());await p.waitForTimeout(80);
 if(await p.evaluate(()=>[...document.querySelectorAll('.ax-host')].some(h=>h.shadowRoot.querySelector('.ax-shell').getAttribute('data-theme')!==document.documentElement.getAttribute('data-theme'))))G('Admixa theme sync');
 // privacy: unmatched text never stored by any module
 await p.evaluate(()=>{Assist.ask('Ahmed Ali bed 12 MRN 445566');Assist.ask('is xyzzol restricted');});
 {const leak=await p.evaluate(()=>{const t=JSON.stringify(Spectra.analytics.events().map(e=>e.props));/* the signed-in staff member's name is recorded on purpose for the administrators' activity log (uname); patient identifiers never are */const m=(t+JSON.stringify(localStorage).replace(/\\\"uname\\\":\\\"[^\\]*\\\"/g,'')).match(/.{30}(445566|ahmed|xyzzol|sara).{30}/i);return m&&m[0];});if(leak)G('identifier stored: '+leak);}
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>1)G('overflow '+ov);
 if(errs.length)G('errors '+errs.slice(0,3).join(' | '));await c.close();}
for(const w of [320,360,390,768,1024,1440]){const c=await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'});await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();
 await p.goto(U+'index.html');await p.waitForSelector('#bkTiles .bk-tile');for(const q of ['Meropenem','Vancomycin 1.5 g q12h 80 kg','Is linezolid restricted?','Omeprazole 300 mL','Candida auris'])await p.evaluate(q=>Assist.ask(q),q);
 const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(o>1)F('width '+w,'overflow '+o);await c.close();}
{const c=await b.newContext();await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(U+'standalone/hulool-assist.html');await p.waitForSelector('#bkTiles .bk-tile');
 for(const q of ['Meropenem','Vancomycin 1 g','Is linezolid restricted?','Omeprazole 300 mL'])await p.evaluate(q=>Assist.ask(q),q);if(await p.$$eval('#askOut .qa',a=>a.length)!==4||errs.length)F('standalone','answers or errors '+errs.join('|'));await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL HULOOL ASSIST CHECKS PASSED (every module answers from its own data; routing, overview, context, forms, privacy, layout)');})();
