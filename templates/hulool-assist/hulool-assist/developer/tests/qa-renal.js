/* Hulool 360° Assist — renal dose adjustment (Calculators) on all three builds.
   1. reference values re-verified against the sources (UCSF IDMP non-dialysis and dialysis pages, FDA, AHFS, consensus guidelines);
   2. every band of every regimen is shown for a CrCl inside it, and only that band (boundaries the source leaves open show both neighbours);
   3. renal questions route to Calculators; other questions are unchanged;
   4. the CrCl calculator feeds the renal card; HD / CRRT / SLED tabs; analytics hold no patient values. */
const {chromium}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const REF=[ // [drug, regimen label contains, CrCl, expected dose contains]
 ['cefepime','Severe',20,'2 g IV q24h'],['cefepime','Non-severe',45,'2 g IV q24h'],['meropenem','Standard',20,'500 mg IV q12h'],['meropenem','Standard',40,'1 g IV q12h'],
 ['ceftazidime','Short infusion',20,'2 g IV q24h'],['levofloxacin','Other',35,'750 mg q48h'],['ganciclovir','CMV treatment',30,'2.5 mg/kg IV q24h'],
 ['cazavi','All',20,'0.94 g IV q12h'],['piptazo','non-Pseudomonas',8,'2.25 g IV q8h'],['acyclovir','Non-CNS',8,'2.5 mg/kg IV q24h'],['aztreonam','All',8,'1 g IV q12h'],
 ['daptomycin','All',20,'q48h'],['oseltamivir','Treatment',20,'30 mg PO daily'],['cefazolin','Gram-negative',8,'1 g IV q24h'],['valganciclovir','CMV treatment',30,'450 mg PO q24h'],
 ['imipenem','Gram-negative',45,'250 mg IV q6h'],['ertapenem','All',20,'500 mg IV q24h'],['ampicillin','Other',20,'2 g IV q8h'],['ceftaroline','Severe',20,'300 mg IV q8h'],
 ['cefiderocol','All',45,'1.5 g IV q8h'],['valacyclovir','zoster',40,'1000 mg PO q12h'],['metronidazole','Standard',8,'500 mg IV/PO q12h'],['ciprofloxacin','IV · Standard',20,'400 mg IV q24h'],
 ['ceftolozane','Pneumonia',40,'1.5 g IV q8h'],['amikacin','Extended',50,'15 mg/kg IV q36h'],['gentamicin','Extended',30,'7 mg/kg IV q48h'],['cotrimoxazole','SSTI',10,'1 SS tab PO daily'],
 ['colistin','Maintenance',45,'220 mg CBA/day'],['teicoplanin','day 5',50,'Half the maintenance dose'],['clarithromycin','Oral',20,'250 mg BID'],['cefotaxime','All',15,'50% of the usual dose']];
const DIAL=[['cefepime','crrt','1 g IV q8h'],['meropenem','hd','500 mg IV x1 now, then qPM'],['piptazo','hd','2.25 g IV q8h'],['ceftazidime','crrt','2 g IV q12h'],['daptomycin','crrt','6-8 mg/kg IV q24h'],
 ['ertapenem','crrt','1 g IV q24h'],['levofloxacin','crrt','750 mg x1, then 250 mg q24h'],['cefazolin','hd','2 g IV x1 now and post-HD'],['meropenem','sled','1 g q8h'],['vancomycin','sled','loading 20 mg/kg']];
const ROUTE=[['meropenem renal dose crcl 25','calculators'],['cefepime dose CrCl 40','calculators'],['tazocin dose in renal impairment','calculators'],['meropenem in haemodialysis','calculators'],
 ['vancomycin dosing in CRRT','calculators'],['ceftazidime SLED dose','calculators'],['renal dosing','calculators'],['levofloxacin hd','calculators'],['colistin crcl 45','calculators'],
 ['does meropenem cover pseudomonas','spectra'],['meropenem stability','admixa'],['can i crush ciprofloxacin','enteral'],['is meropenem restricted','restrictions'],['penicillin allergy can i give cefazolin','allergy'],['Vancomycin 1.5 g q12h','admixa']];
(async()=>{const b=await chromium.launch();
for(const url of ['site/index.html','site/index-csp.html','site/standalone/hulool-assist.html']){const k=url;const p=await b.newPage({viewport:{width:1280,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Assist&&window.Calc&&window.RENAL_DATA,null,{timeout:20000});await p.waitForTimeout(500);
 const r=await p.evaluate(({REF,DIAL,ROUTE})=>{const bad=[],D=RENAL_DATA;const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent.replace(/\s+/g,' ');};
  for(const [id,lab,c,exp] of REF){const d=D.drugs.find(x=>x.id===id);const rg=d&&d.regimens.find(x=>x.label.indexOf(lab)>-1);if(!rg){bad.push('no regimen '+id+' '+lab);continue;}
   const B=Calc.renal.bands(rg,c);if(B.hit.length!==1||B.hit[0].dose.indexOf(exp)<0)bad.push('reference '+id+' '+lab+' CrCl '+c+': '+B.hit.map(x=>x.dose).join(' / ')+' (expected '+exp+')');}
  for(const [id,m,exp] of DIAL){const t=txt(Calc.renal.result({drug:id,mode:m}));if(t.indexOf(exp)<0)bad.push(m+' '+id+' missing "'+exp+'"');}
  /* every band shown for a CrCl inside it, and nothing else */
  let n=0;for(const d of D.drugs)for(const rg of d.regimens)for(const bd of rg.bands){const lo=bd.r[0],hi=Math.min(bd.r[1],200);if(lo>200)continue;const c=Math.floor((lo+hi)/2);
   const B=Calc.renal.bands(rg,c);n++;if(B.hit.indexOf(bd)<0)bad.push('band not shown '+d.id+' '+rg.label+' '+bd.t+' at '+c);
   const t=txt(Calc.renal.result({drug:d.id,crcl:c,mode:'crcl'}));if(t.indexOf(bd.dose.replace(/\s+/g,' '))<0)bad.push('dose not rendered '+d.id+' '+bd.t);}
  /* open boundaries */
  const cz=D.drugs.find(x=>x.id==='cefazolin').regimens[0];const B30=Calc.renal.bands(cz,30);if(B30.hit.length!==2||!B30.edge)bad.push('cefazolin CrCl 30 boundary '+B30.hit.length);
  if(txt(Calc.renal.result({drug:'cefazolin',crcl:30,mode:'crcl'})).indexOf('band boundary')<0)bad.push('boundary note missing');
  if(txt(Calc.renal.result({drug:'meropenem',crcl:400,mode:'crcl'})).indexOf('outside the plausible range')<0)bad.push('implausible CrCl accepted');
  if(txt(Calc.renal.result({drug:'vancomycin',crcl:40,mode:'crcl'})).indexOf('AUC-guided')<0)bad.push('vancomycin note missing');
  if(/Lexicomp|UpToDate|not yet checked/.test(txt(Calc.renal.result({drug:'meropenem',crcl:40,mode:'crcl'}))))bad.push('unchecked Lexicomp/UpToDate shown');
  {const m=D.drugs.find(x=>x.id==='meropenem');m.lexicomp='Agrees · checked 2026-12-01';const t=txt(Calc.renal.result({drug:'meropenem',crcl:40,mode:'crcl'}));m.lexicomp='';if(t.indexOf('Lexicomp: Agrees · checked 2026-12-01')<0||/UpToDate/.test(t))bad.push('recorded check not shown');}
  for(const [q,m] of ROUTE){const d=Assist.decide(q);if(d.m!==m)bad.push('route '+q+' -> '+d.m+' (expected '+m+')');}
  const pr=Calc.renal.parse('cefepime dose CrCl 40');if(pr.drug!=='cefepime'||pr.crcl!==40||pr.mode!=='crcl')bad.push('parse '+JSON.stringify(pr));
  if(Calc.renal.parse('meropenem in haemodialysis').mode!=='hd'||Calc.renal.parse('vanco CRRT').mode!=='crrt'||Calc.renal.parse('ceftazidime SLED').mode!=='sled')bad.push('mode parse');
  return {bad,n};},{REF,DIAL,ROUTE});
 r.bad.forEach(x=>F(k,x));(R.checked=R.checked||[]).push(k+' bands checked '+r.n);
 /* UI: question answer, CrCl feeding, tabs */
 await p.evaluate(()=>Assist.ask('meropenem renal dose crcl 25'));await p.waitForTimeout(500);
 const ui=await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);return {cls:a.className,t:h.shadowRoot.querySelector('#rnOut').textContent};});
 if(!/as-calc/.test(ui.cls)||ui.t.indexOf('500 mg IV q12h')<0||ui.t.indexOf('1 g IV q12h')<0)F(k,'renal answer '+ui.t.slice(0,200));
 await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);h.shadowRoot.querySelector('[data-rmode="hd"]').click();});await p.waitForTimeout(200);
 const hd=await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);return h.shadowRoot.querySelector('#rnOut').textContent;});
 if(hd.indexOf('Intermittent haemodialysis')<0||hd.indexOf('500 mg IV x1 now, then qPM')<0)F(k,'HD tab '+hd.slice(0,200));
 await p.evaluate(()=>Assist.ask('CrCl male 65 years 80 kg 170 cm creatinine 110 meropenem'));await p.waitForTimeout(600);
 const fed=await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);const f=h.shadowRoot.querySelector('form[data-renal]');const cr=h.shadowRoot.querySelector('.cr-big b').textContent;return {d:f.elements.drug.value,c:f.elements.crcl.value,cr:cr,t:h.shadowRoot.querySelector('#rnOut').textContent};});
 if(fed.d!=='meropenem'||parseInt(fed.cr)!==parseInt(fed.c)||fed.t.indexOf('CrCl '+fed.c)<0)F(k,'CrCl did not feed renal card '+JSON.stringify(fed).slice(0,200));
 await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);const f=h.shadowRoot.querySelector('form[data-crcl]');f.elements.scr.value='300';f.elements.scr.dispatchEvent(new Event('input',{bubbles:true}));});await p.waitForTimeout(600);
 const fed2=await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);return {c:h.shadowRoot.querySelector('form[data-renal]').elements.crcl.value,cr:h.shadowRoot.querySelector('.cr-big b').textContent};});
 if(parseInt(fed2.cr)!==parseInt(fed2.c))F(k,'live CrCl update did not reach renal card '+JSON.stringify(fed2));
 const ev=await p.evaluate(()=>Spectra.analytics.events().filter(e=>/renal/.test(e.name)).map(e=>e.props));
 if(!ev.length||ev.some(e=>Object.keys(e).some(x=>/age|wt|scr|weight|crcl$/i.test(x))))F(k,'renal analytics '+JSON.stringify(ev).slice(0,200));
 if(url==='site/index.html'){await p.setViewportSize({width:390,height:844});await p.evaluate(()=>Assist.ask('cefepime dose CrCl 40'));await p.waitForTimeout(600);
  const sw=await p.evaluate(()=>document.documentElement.scrollWidth);if(sw>390)F(k,'phone overflow '+sw);
  const el=await p.evaluateHandle(()=>[...document.querySelectorAll('#askOut .qa')].pop());await el.asElement().screenshot({path:'/tmp/claude-0/-home-claude/208383c1-d62b-5fad-bd16-b70d78732fbb/scratchpad/renal-phone.png'});}
 if(errs.length)F(k,'page errors '+errs.join(' | '));await p.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL RENAL DOSE CHECKS PASSED (reference values = sources, every band shown, HD/CRRT/SLED, CrCl feed, routing, privacy)');})();
