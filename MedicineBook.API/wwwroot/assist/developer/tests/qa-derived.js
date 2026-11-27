/* Hulool 360° Assist — every summary the app derives from monograph text (vehicle tiles and chips, topic lists, calculator table)
   says what the monograph says: a vehicle or instruction that the text rules out is never shown as compatible or required. All 3 builds. */
const {chromium}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const shadowText=`(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);return h?h.shadowRoot.querySelector('.ax-shell').innerText:a.innerText;})()`;
const names=t=>t.split('\n').filter(l=>/^[A-Za-z]/.test(l)&&!/^(diluents|comments|stability|storage|rate|dilution|reconstitution|maxConc):/.test(l));
(async()=>{const b=await chromium.launch();
for(const url of ['site/index.html','site/index-csp.html','site/standalone/hulool-assist.html']){const k=url;const p=await b.newPage({viewport:{width:1280,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Assist&&window.AdmixaEngine,null,{timeout:20000});await p.waitForTimeout(600);
 const ask=async q=>{await p.evaluate(q=>Assist.ask(q),q);await p.waitForTimeout(500);return p.evaluate(shadowText);};
 /* 1. amphotericin: D5W only; saline shown as NOT compatible */
 let t=await ask('amphotericin B liposomal monograph');
 if(!/Vehicles\s*\n?\s*D5W\s*\n/.test(t+'\n')||/Vehicles[^\n]*\n?[^\n]*NS 0\.9%/.test(t))F(k,'amphotericin vehicles tile wrong: '+(t.match(/Vehicles[\s\S]{0,40}/)||[''])[0]);
 const chips=await p.evaluate(async()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);h.shadowRoot.querySelector('[data-open]').click();await new Promise(r=>setTimeout(r,500));
  const out=[];document.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)e.shadowRoot.querySelectorAll('.vchip').forEach(c=>out.push(c.textContent.trim()));});return out;});
 if(chips.join('|')!=='D5W|✕ Not NS 0.9%')F(k,'amphotericin chips '+chips.join('|'));
 /* 2. no monograph shows a vehicle as compatible that its text rules out */
 const bad=await p.evaluate(()=>{const NEG=/\b(?:in-?compatible|not\s+compatible|do\s+not(?:\s+use)?|never|avoid(?:ing)?|except|not|no|without)\b[^.;:\n)]*/gi;
  const V=[[/\b(NS|0\.9\s*%?\s*(sodium chloride|nacl)|normal saline)\b/i,'NS'],[/\bD5W\b|dextrose 5\s*%|glucose 5/i,'D5W'],[/\b(LR|lactated ringer'?s?|ringer'?s lactate)\b/i,'LR']];
  return AdmixaEngine.DATA.filter(d=>{const t=String(d.diluents||'');const pos=t.replace(NEG,' '),neg=(t.match(NEG)||[]).join(' ');return V.some(([r])=>r.test(neg)&&!r.test(pos));}).map(d=>d.id);});
 for(const id of bad){await p.evaluate(id=>{const d=AdmixaEngine.DATA.find(x=>x.id===id);Assist.ask(d.name+' monograph');},id);await p.waitForTimeout(400);
  const tile=await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();const h=[...a.querySelectorAll('*')].find(e=>e.shadowRoot);const s=[...h.shadowRoot.querySelectorAll('.stat')].find(x=>/Vehicles/.test(x.innerText));return s?s.innerText:'';});
  const d=await p.evaluate(id=>AdmixaEngine.DATA.find(x=>x.id===id).diluents,id);
  if(/incompatible with normal saline/i.test(d)&&/NS 0\.9%/.test(tile))F(k,id+' tile shows saline: '+tile);
  if(/(no|not|incompatible with)\s+(dextrose|D5W)/i.test(d)&&!/D5W only/i.test(d)&&/D5W/.test(tile))F(k,id+' tile shows dextrose: '+tile);}
 /* 3. topic lists */
 t=await ask('Which medicines need dextrose only?');const dx=names(t).join('|');
 for(const must of ['Amphotericin B (liposomal)','Mycophenolate','Oxaliplatin'])if(dx.indexOf(must)<0)F(k,'dextrose-only list missing '+must);
 for(const not of ['Ampicillin','Meropenem','Cefiderocol','Tigecycline'])if(dx.indexOf(not)>-1)F(k,'dextrose-only list wrongly has '+not);
 if(!/dextrose only \(not saline\)/.test(t))F(k,'dextrose-only title');
 t=await ask('which medicines need sodium chloride only');const ns=names(t).join('|');if(ns.indexOf('Ertapenem')<0||/Potassium Chloride 2 mmol/.test(t))F(k,'saline-only list wrong: '+t.slice(0,200));
 t=await ask('which medicines need protection from light');const li=names(t).join('|');
 for(const not of ['Acetylcysteine','Aztreonam'])if(li.indexOf(not)>-1)F(k,'light list wrongly has '+not);
 for(const must of ['Doxorubicin 50 mg','Cefotaxime','Multivitamin'])if(li.indexOf(must)<0)F(k,'light list missing '+must);
 if(/^\s*30 results/m.test(t))F(k,'light list cut at 30');
 /* 4. the calculator table agrees with the monographs */
 const c=await p.evaluate(()=>{const D=AdmixaEngine.PREP.D;const v=D.find(x=>x.id==='vanco').vials.find(x=>x.mg===500),cf=D.find(x=>x.id==='cefiderocol');return [v.add,cf.max];});
 if(c[0]!==9.7||c[1]!==20)F(k,'calculator vs monograph '+c);
 if(errs.length)F(k,'page errors '+errs.join(' | '));await p.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL DERIVED-SUMMARY CHECKS PASSED (vehicle tiles and chips, dextrose-only / saline-only / light lists, calculator table = monographs)');})();
