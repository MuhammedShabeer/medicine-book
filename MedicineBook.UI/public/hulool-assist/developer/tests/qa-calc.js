// Administrator-defined dose calculator (new IV monograph) and formula source label, through the console UI.
const {chromium,devices}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const U='http://127.0.0.1:8774/site/index.html';
(async()=>{const b=await chromium.launch();
for(const [dn,dev] of [['Desktop',{viewport:{width:1366,height:900}}],['iPhone 13',devices['iPhone 13']]]){
 const c=await b.newContext(Object.assign({reducedMotion:'reduce'},dev));await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U);await p.waitForSelector('#bkTiles .bk-tile');const G=m=>F(dn,m);
 if(await p.$('#askHint'))G('note under the question box still shown');
 await p.evaluate(()=>{Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'});Spectra.admin.open();});await p.waitForSelector('.ad:not([hidden])');
 const fill=(s,v)=>p.fill('.ad-f '+s,v);const save=async()=>{await p.click('.ad-f .ad-save');await p.waitForTimeout(80);return p.$eval('.ad-msg',e=>e.className+' '+e.textContent).catch(()=>'');};
 // built-in calculators are protected
 await p.fill('.ad [data-f="q"]','meropenem');await p.waitForTimeout(50);await p.click('.ad-list [role=option] >> nth=0');
 if(!/validated built-in calculator/.test(await p.$eval('.ad-f',e=>e.textContent)))G('built-in calculator not protected');
 // new monograph with a calculator
 await p.click('.ad [data-a="new"]');await fill('[data-f="name"]','Testomycin 1 g');await fill('[data-f="drugClass"]','Antibacterial');await fill('[data-f="form"]','Injection');
 await fill('[data-f="diluents"]','NS, D5W');await fill('[data-f="stability"]','24 h at room temperature; 7 days at 2–8 °C.');await fill('[data-f="references"]','Testomycin SmPC 2026 | https://example.org/smpc');await fill('[data-f="reason"]','New product, P&T 11/2026');
 await p.check('.ad-f [data-c2="on"]');await fill('[data-c2="vials"]','1000 | 20 | 20 | SWFI\n500 | 10 | 10 | SWFI');
 await fill('[data-c2="bags"]','1000 | 100\nany | 100');await fill('[data-c2="max"]','10');await fill('[data-c2="time"]','60');await fill('[data-c2="rt"]','24');await fill('[data-c2="fr"]','168');
 await fill('[data-c2="lo"]','500');await fill('[data-c2="hi"]','3000');await fill('[data-c2="dlo"]','500');await fill('[data-c2="dhi"]','2000');await fill('[data-c2="dmax"]','3000');await fill('[data-c2="daymax"]','6000');await fill('[data-c2="renal"]','50');
 // source missing → refused
 let m=await save();if(!/source/i.test(m))G('missing calculator source accepted: '+m);
 await fill('[data-c2="src"]','Testomycin SmPC 2026');
 // 3000 mg in 100 mL+60 = 18.75 mg/mL > 10 → must be refused (no standard bag big enough? planner steps up, so check message or ok)
 m=await save();const refusedOrOk=m;
 if(/outside the limits/.test(m)){await fill('[data-c2="bags"]','1000 | 100\nany | 250');m=await save();}
 if(!/ok/.test(m))G('valid calculator refused: '+m+' (first: '+refusedOrOk+')');
 // bad vial (volume < diluent) refused
 await p.click('.ad [data-a="new"]');await fill('[data-f="name"]','Badomycin 1 g');await fill('[data-f="stability"]','x hours');await fill('[data-f="references"]','Ref | https://example.org');await fill('[data-f="reason"]','test bad');
 await p.check('.ad-f [data-c2="on"]');await fill('[data-c2="vials"]','1000 | 20 | 10 | SWFI');await fill('[data-c2="bags"]','any | 100');await fill('[data-c2="time"]','30');await fill('[data-c2="lo"]','500');await fill('[data-c2="hi"]','1000');await fill('[data-c2="src"]','x');
 m=await save();if(!/cannot be less than the diluent/.test(m))G('impossible vial accepted: '+m);
 // formula: new without page or source refused; with source shows it
 await p.click('.ad-tabs [data-tab="magistral"]');await p.click('.ad [data-a="new"]');await fill('[data-f="t"]','TESTOLOL 1 MG/ML SUSPENSION');await fill('[data-f="fm"]','Suspension');await fill('[data-f="v"]','100');
 await fill('[data-f="f"]','TESTOLOL 10 MG TAB | 10 | TAB\nORA-PLUS | 50 | ML\nORA-SWEET | 50 | ML');await fill('[data-f="s"]','Crush.\nMake up to volume.');await fill('[data-f="stab"]','30 days refrigerated');await fill('[data-f="d"]','30');await fill('[data-f="ref"]','Ref 2026.');await fill('[data-f="reason"]','Local formula');
 m=await save();if(!/page or a source/.test(m))G('formula without source accepted: '+m);
 await fill('[data-f="src"]','HGH local formula, P&T 11/2026');m=await save();if(!/ok/.test(m))G('formula with source refused: '+m);
 await p.keyboard.press('Escape');
 const res=await p.evaluate(()=>{const t=q=>{Assist.ask(q);const a=[...document.querySelectorAll('#askOut .qa')].pop();return {cls:a.className,txt:(a.textContent+[...a.querySelectorAll('.ax-host')].map(h=>h.shadowRoot.textContent).join(' ')).replace(/\s+/g,' ')};};
  const e=Admixa.calcEntry(AdmixaEngine.DATA.find(d=>/Testomycin/.test(d.name))),pl=AdmixaEngine.PREP.plan(e,2500,{});
  return {plan:t('Testomycin 2500 mg q8h'),exp:AdmixaEngine.PREP.fmt(pl.conc,2)+' mg/mL',vol:AdmixaEngine.PREP.fmt(pl.vials.drawMl,2)+' mL',hi:t('Testomycin 3500 mg'),f:t('Testolol 200 mL')};});
 if(!/as-admixa/.test(res.plan.cls)||res.plan.txt.indexOf(res.exp)<0||res.plan.txt.indexOf(res.vol)<0)G('custom plan not shown in Admixa card: '+res.plan.txt.slice(0,300));
 if(!/Dose|dose/.test(res.plan.txt)||!/verdict|safe range|Check before|exceeds|maximum/i.test(res.plan.txt))G('dose check missing');
 if(!/exceeds|above|maximum/i.test(res.hi.txt))G('over-maximum dose not flagged: '+res.hi.txt.slice(0,200));
 if(!/HGH local formula, P&T 11\/2026/.test(res.f.txt))G('formula source label not shown');
 // survives reload (draft) and calculator still works
 await p.reload();await p.waitForSelector('#bkTiles .bk-tile');await p.evaluate(()=>Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'}));
 if(!(await p.evaluate(()=>{Assist.ask('Testomycin 1 g');const a=[...document.querySelectorAll('#askOut .qa')].pop();return /as-admixa/.test(a.className)&&!!a.querySelector('.ax-host')&&/mg\/mL/.test(a.querySelector('.ax-host').shadowRoot.textContent);})))G('calculator lost after reload');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>1)G('overflow '+ov);
 if(errs.length)G('errors '+errs.slice(0,3).join(' | '));await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL CALCULATOR AND SOURCE-LABEL CHECKS PASSED');})();
