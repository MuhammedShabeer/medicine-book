/* Hulool 360° Assist — question understanding (misspellings and everyday phrasing) across all seven modules, on all three builds.
   1. every name in the verified data is left exactly as typed (no false corrections);
   2. 3,000 generated one-letter typos of data names: corrected to the right name, or the user is asked; never a different medicine;
   3. misspelt and everyday questions reach the right module;
   4. everyday words and personal names are never turned into medicines;
   5. the "Showing results for" note, "Search exactly as typed" and "Did you mean" work. */
const {chromium}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const ROUTE=[
 ['vancomicin','overview'],['meropenam stability','admixa'],['wat is the stabilty of meropenim after reconstitusion','admixa'],['pls tell me how to dilute vancomicin for a kid','admixa'],
 ['tazosin dilution','admixa'],['oxaliplatn dilution','admixa'],['heprin lock','admixa'],['heparin lok','admixa'],['amphoterisin eye drops','admixa'],['cefotaxim dilution','admixa'],
 ['how long does tazocin last after mixing','admixa'],
 ['does meropenam cover pseudomonas','spectra'],['dose meropenam cover acinetobacter','spectra'],['ecoli coverage','spectra'],['does vancomycin work against mrsa','spectra'],['ceftriaxon for meningitis','spectra'],
 ['penicilin alergy','allergy'],['peniciline allergy can i give ceftriaxon','allergy'],['alergic to penicilin can i give cefuroxim','allergy'],['allergic to penicilin what can i give','allergy'],
 ['is linezolide restriced','restrictions'],['is lineozlid restricted at hmc','restrictions'],['who can prescribe tigecyclin','restrictions'],
 ['amlodepine crush','enteral'],['can amlodipin be crushd','enteral'],['cn u crsh amlodipine tab','enteral'],['kreon via tube','enteral'],['can i smash amlodipine and give through ng tube','enteral'],
 ['creatinin clearence','calculators'],['crcl calculater','calculators'],['calcuate crcl','calculators'],['aligation calculator','calculators'],['kidney function calculator','calculators'],
 ['omeprazol suspenshion recipe','magistral']];
const SAME=['how to prepare vancomycin infusion','what does tigecycline miss','compare meropenem and ertapenem','which medicines need id approval','items restricted to qatari patients',
 'hmc crush list','cockcroft gault','sulfa allergy alternatives','vancomycin oral solution recipe','expiry of spironolactone suspension','Is tigecycline restricted?','Tazocin for E. coli','Candida auris'];
const PEOPLE='Ahmed Fatima Mohammed Mohamed Sara Sarah Ali Khalid Noor Aisha Omar Hassan Maryam John Mary Abdullah Yousef Layla Hamad Jassim Nasser Rashid mother father brother sister wife husband bed ward mrn hello patient urgent today morning clinic emergency surgery'.split(' ');
(async()=>{const b=await chromium.launch();
for(const url of ['site/index.html','site/index-csp.html','site/standalone/hulool-assist.html']){const k=url;const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Understand&&window.Assist,null,{timeout:20000});await p.waitForTimeout(800);
 const r=await p.evaluate(({ROUTE,SAME,PEOPLE})=>{const out={bad:[],stats:null};
  const N=[];AdmixaEngine.DATA.forEach(d=>{N.push(d.name);[].concat(d.aliases||[]).join(',').split(/[,;]/).forEach(a=>N.push(a));});Magistral.data.forEach(o=>N.push(o.t));RESTRICT_DATA.restrictions.forEach(x=>N.push(x.generic));
  Enteral.data.drugs.forEach(d=>N.push(d.n));ENTERAL_HMC.items.forEach(x=>N.push(x.n));DRUG26.forEach(d=>N.push(d.n));
  Object.keys(GROUPS).forEach(g=>{(GROUPS[g].drugs||[]).forEach(d=>N.push(d.n));(GROUPS[g].orgs||[]).forEach(o=>{N.push(o.n);N.push(o.s||'');});});ORG.concat(ORG26).forEach(o=>{N.push(o.n);N.push(o.s);});
  AllergyCheck.drugs.forEach(d=>{N.push(d[1]);String(d[3]).split(',').forEach(a=>N.push(a));});
  N.concat(SAME).forEach(n=>{const u=Understand.fix(n);if(u.changes.length||u.ask.length)out.bad.push('changed a correct name: '+n+' -> '+u.q);});
  PEOPLE.forEach(w=>{const u=Understand.fix(w+' needs meropenem');if(u.changes.length||u.ask.length)out.bad.push('changed an everyday word: '+w+' -> '+u.q);});
  ROUTE.forEach(([q,m])=>{const d=Assist.decide(q);if(d.m!==m)out.bad.push('route '+q+' -> '+d.m+' (expected '+m+') understood as: '+d.q);});
  const V=Understand.vocab();let tot=0,ok=0,asked=0,wrong=[],seed=7;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n;};const ws=V.T.filter(w=>w.length>=6),L='abcdefghijklmnopqrstuvwxyz';
  for(let i=0;i<3000;i++){const w=ws[rnd(ws.length)],j=1+rnd(w.length-2),t=rnd(4);let m;
   if(t===0)m=w.slice(0,j)+w.slice(j+1);else if(t===1)m=w.slice(0,j)+L[rnd(26)]+w.slice(j);else if(t===2)m=w.slice(0,j)+L[rnd(26)]+w.slice(j+1);else m=w.slice(0,j)+w[j+1]+w[j]+w.slice(j+2);
   if(m===w||V.known[m])continue;tot++;const u=Understand.fix(m);
   if(u.changes.length&&Understand.skel(u.changes[0].to)===Understand.skel(w))ok++;else if(u.ask.length&&u.ask[0].options.includes(w))asked++;else if(u.changes.length)wrong.push(m+' -> '+u.changes[0].to+' (was '+w+')');}
  out.stats={typos:tot,corrected:ok,asked,wrong:wrong.length};wrong.forEach(x=>out.bad.push('typo corrected to a different name: '+x));
  if(ok/tot<0.88)out.bad.push('typo recovery below 88%: '+ok+'/'+tot);return out;},{ROUTE,SAME,PEOPLE});
 r.bad.forEach(x=>F(k,x));(R.checked=R.checked||[]).push(k+' '+JSON.stringify(r.stats));
 /* the note, "Search exactly as typed" and the module answer */
 await p.evaluate(()=>Assist.ask('pls tell me how to dilute vancomicin for a kid'));
 const note=await p.$eval('#askOut .qa:last-child',a=>({cls:a.className,fix:(a.querySelector('.as-fix')||{}).textContent||''}));
 if(!/as-admixa|qa/.test(note.cls)||!/Showing results for vancomycin \(you typed “vancomicin”\)/.test(note.fix))F(k,'note missing: '+JSON.stringify(note));
 const n0=await p.$$eval('#askOut .qa',a=>a.length);await p.click('#askOut .qa:last-child .as-fix-raw');await p.waitForTimeout(400);
 const raw=await p.$eval('#askOut .qa:last-child',a=>({q:a.querySelector('.qa-q').textContent,fix:!!a.querySelector('.as-fix')}));
 if((await p.$$eval('#askOut .qa',a=>a.length))!==n0+1||raw.fix||!/vancomicin/.test(raw.q))F(k,'search exactly as typed failed '+JSON.stringify(raw));
 /* did you mean (two different names equally close) */
 const amb=await p.evaluate(()=>{const V=Understand.vocab();for(const w of V.T.filter(w=>w.length>=7)){const m=w.slice(0,3)+w.slice(4);if(V.known[m])continue;const u=Understand.fix(m);if(u.ask.length)return {m,opts:u.ask[0].options};}return null;});
 if(amb){await p.evaluate(m=>Assist.ask(m),amb.m);const btn=await p.$$eval('#askOut .qa:last-child .as-fix-opt',a=>a.map(x=>x.textContent));
  if(btn.join()!==amb.opts.join())F(k,'did-you-mean buttons '+btn.join()+' vs '+amb.opts.join());else{await p.click('#askOut .qa:last-child .as-fix-opt >> nth=0');await p.waitForTimeout(300);
   const q2=await p.$eval('#askOut .qa:last-child .qa-q',e=>e.textContent);if(q2.toLowerCase().indexOf(amb.opts[0])<0)F(k,'did-you-mean click asked '+q2);}}
 /* analytics: a corrected search is logged with the corrected wording only */
 const ev=await p.evaluate(()=>Spectra.analytics.events().filter(e=>e.name==='assist_search').map(e=>e.props).slice(-6));
 if(ev.some(e=>e.q&&/vancomicin/.test(e.q)&&e.corrected))F(k,'misspelt text logged: '+JSON.stringify(ev));
 /* live strip: the word still being typed is not corrected */
 const live=await p.evaluate(()=>[Assist.decide('vancomy',{partialLast:true}).U.changes.length,Assist.decide('vancomicin ',{partialLast:true}).U.changes.length]);
 if(live[0]!==0||live[1]!==1)F(k,'live strip correction '+live);
 if(errs.length)F(k,'page errors: '+errs.join(' | '));await p.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL QUESTION-UNDERSTANDING CHECKS PASSED (misspellings and everyday phrasing understood across all modules; no false corrections; no medicine swapped)');})();
