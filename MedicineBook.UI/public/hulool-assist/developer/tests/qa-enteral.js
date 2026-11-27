// Hulool 360° Assist — Enteral module: every medicine, every intent, routing, analytics, layout.
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const fails=[];const F=(m)=>{fails.push(m);};
const p=await b.newPage({viewport:{width:1366,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8774/site/index.html');await p.waitForSelector('#bkTiles .bk-tile');
const R=await p.evaluate(()=>{const out={routed:0,answers:0,bad:[],valid:0};const V=Enteral.verdicts;
 ENTERAL_DATA.drugs.forEach(d=>{const n=Enteral.name(d.id);
  (d.pr||[]).forEach(pr=>{if(!V[pr.v])out.bad.push('verdict '+d.n+' '+pr.v);else out.valid++;});
  ['Can '+n+' be crushed?','Can '+n+' tablets be split?','Can '+n+' be given via PEG tube?'].forEach(q=>{const r=Assist.decide(q);
   if(r.m!=='enteral'){out.bad.push('route '+q+' -> '+r.m);return;}out.routed++;
   if(r.E.ids[0]!==d.id&&!r.E.ids.includes(d.id))out.bad.push('match '+q+' -> '+r.E.ids.map(i=>Enteral.name(i)));
   const c=Enteral.cardsFor(q),div=document.createElement('div');div.innerHTML=c.html;const big=div.querySelector('.en-big');
   if(!big||!big.textContent.trim())out.bad.push('no verdict '+q);else out.answers++;
   if(/undefined|null|NaN/.test(div.textContent))out.bad.push('bad text '+q);
   /* headline must agree with the data: "Yes" only if every tablet is positive; "No" only if every tablet is negative */
   if(q.includes('crushed')&&Enteral.hgroup(d.id)){const G=Enteral.hgroup(d.id),its=G.items.map(i=>Enteral.hmc.items[i]),t=big.textContent,
     pool=(()=>{const n=its.filter(it=>!/\bCAPS?\b|CAPSULE/i.test(it.n)&&it.f!=='cap');return n.length?n:its;})(),
     P=['yes','disperse','open'],N=['no','nottube','avoid'];
    if(/^Yes/.test(t)&&!pool.every(it=>P.includes(it.v)))out.bad.push('HMC headline yes but not all positive: '+d.n);
    if(/^No(:|$)/.test(t)&&!pool.every(it=>N.includes(it.v)))out.bad.push('HMC headline no but not all negative: '+d.n);}
   else if(q.includes('crushed')){const tabs=(d.pr||[]).filter(x=>['tablet','dispersible','orodisp'].includes(x.kind));if(tabs.length){const t=big.textContent;
    const pos=tabs.every(x=>['yes','disperse'].includes(x.v)),neg=tabs.every(x=>['no','unsuitable','avoid'].includes(x.v)||(x.v==='disperse'&&x.n.includes('no-crush')));
    if(/^Yes|^Crushing not needed/.test(t)&&!pos)out.bad.push('headline yes but not all positive: '+d.n);
    if(/^No(:|$)/.test(t)&&!neg)out.bad.push('headline no but not all negative: '+d.n);}}});});
 return out;});
const RH=await p.evaluate(()=>{const bad=[];let n=0;const H=Enteral.hmc;const seen={};
 H.items.forEach(it=>{if(it.v==='na')return;const g=Enteral.hgroup(it.d!=null?it.d:'h:'+'');});
 // ask about every HMC item by its own label
 const labs=[...new Set(H.items.filter(it=>it.v!=='na').map(it=>it.n.replace(/\s*\(.*$/,'').replace(/\s*\d.*$/,'').trim()))];
 labs.forEach(l=>{const q='Can '+l.toLowerCase()+' be crushed?';const r=Assist.decide(q);n++;if(r.m!=='enteral'){bad.push('HMC route '+q+' -> '+r.m);return;}
  const c=Enteral.cardsFor(q),dv=document.createElement('div');dv.innerHTML=c.html;if(!dv.querySelector('.en-big'))bad.push('HMC no verdict '+q);});
 const V=['yes','disperse','open','granules','hazard','caution','no','nottube','avoid','nodata','rule-crush','rule-open','na'];
 H.items.forEach(it=>{if(!V.includes(it.v))bad.push('HMC bad verdict '+it.n);if(!it.r.length)bad.push('HMC no source '+it.n);it.r.forEach(k=>{if(!H.src[k])bad.push('HMC unknown source '+k);});});
 return {n,bad};});
RH.bad.slice(0,30).forEach(x=>F(x));
const RB=await p.evaluate(()=>{const bad=[];Enteral.brands.forEach(b=>{const q='Can '+b[0]+' be crushed?';const r=Assist.decide(q);if(r.m!=='enteral'){bad.push('brand route '+b[0]+' -> '+r.m);return;}const P=Enteral.parse(q);const f=Object.values(P.hf||{}).flat();if(!f.length)bad.push('brand matches no HMC item: '+b[0]);});return {n:Enteral.brands.length,bad};});
RB.bad.forEach(x=>F(x));
if(R.bad.length)R.bad.slice(0,30).forEach(x=>F(x));
// conversation, follow-up, analytics
await p.evaluate(()=>{Spectra.analytics.clear();Assist.ask('Can amlodipine be crushed?');Assist.ask('can it be split?');Assist.ask('Can Losec MUPS be crushed?');Assist.ask('Omeprazole');});
await p.waitForTimeout(300);
const ev=await p.evaluate(()=>Spectra.analytics.events().filter(e=>e.name==='assist_search').map(e=>e.props));
if(ev.length!==4)F('analytics count '+ev.length);
if(!(ev[0].module==='enteral'&&ev[0].topic==='Amlodipine'))F('analytics first '+JSON.stringify(ev[0]));
if(!(ev[1].module==='enteral'&&ev[1].follow_up))F('analytics follow-up '+JSON.stringify(ev[1]));
if(!(ev[3].module==='overview'&&/enteral/.test(ev[3].modules)))F('overview includes enteral '+JSON.stringify(ev[3]));
const hi=await p.evaluate(()=>{const a=[...document.querySelectorAll('.qa')][2];return a.querySelectorAll('tr.en-hi').length;});if(hi<1)F('brand row highlighted');
// other modules unaffected
const rt=await p.evaluate(()=>[['Does doxycycline cover Lyme disease?','spectra'],['Is linezolid restricted?','restrictions'],['Omeprazole 300 mL','magistral'],['Vancomycin 1.5 g q12h 80 kg','admixa'],['How long is meropenem stable?','admixa'],['Does ciprofloxacin cover Pseudomonas?','spectra']].filter(([q,m])=>Assist.decide(q).m!==m).map(x=>x[0]));
rt.forEach(q=>F('other module route '+q));
// layout on phones
for(const dv of ['iPhone SE','Pixel 7']){const c=await b.newContext({...devices[dv]});const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto('http://127.0.0.1:8774/site/index.html');await q.waitForSelector('#bkTiles .bk-tile');
 await q.fill('#askQ','Can nifedipine be crushed?');await q.keyboard.press('Enter');await q.waitForSelector('.en-card');
 if(await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))F(dv+' horizontal overflow');await c.close();}
if(errs.length)F('page errors '+errs.join('; '));
console.log(JSON.stringify({brandsAsked:RB.n,hmcLabelsAsked:RH.n,medicines:344,questions:R.routed,answers:R.answers,productVerdictsValid:R.valid,fails},null,1));
console.log(fails.length?'FAIL '+fails.length:'ALL ENTERAL CHECKS PASSED (every medicine: crush, split and tube questions route to Enteral, verdicts agree with the data, follow-ups, analytics, other modules unaffected, phones)');await b.close();})();
