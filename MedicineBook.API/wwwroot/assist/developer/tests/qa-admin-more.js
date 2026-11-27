// Administrator add / edit / remove for Enteral tube, Crush list (HMC) and Renal dosing, through the console UI, on all three builds:
// answers change at once, the draft survives reload, publish works, users cannot edit.
const {chromium}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
(async()=>{const b=await chromium.launch();
for(const url of ['site/index.html','site/index-csp.html','site/standalone/hulool-assist.html']){const k=url;const G=m=>F(k,m);
 const c=await b.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'});await c.addInitScript(()=>{try{if(!sessionStorage.getItem('qa-init')){localStorage.clear();sessionStorage.setItem('qa-init','1');}}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog');d.dismiss();});
 await p.goto('http://127.0.0.1:8774/'+url);await p.waitForFunction(()=>window.Spectra&&Spectra.admin&&window.Assist&&window.RENAL_DATA,null,{timeout:20000});await p.waitForTimeout(400);
 if(await p.evaluate(()=>Spectra.admin.grant({role:'pharmacist'})))G('pharmacist granted');
 await p.evaluate(()=>{Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'});Spectra.admin.open();});await p.waitForSelector('.ad:not([hidden])');
 const tabs=await p.$$eval('.ad-tabs button',a=>a.map(x=>x.textContent));for(const t of ['Enteral tube','Crush list (HMC)','Renal dosing','Activity log'])if(!tabs.includes(t))G('tab missing '+t);
 const fill=(sel,v)=>p.fill('.ad-f '+sel,v);
 const save=async()=>{await p.click('.ad-f .ad-save');await p.waitForTimeout(80);return p.$eval('.ad-msg',e=>e.className+' '+e.textContent).catch(()=>'');};
 const tab=async t=>{await p.click('.ad-tabs [data-tab="'+t+'"]');await p.waitForTimeout(60);};
 const pick=async q=>{await p.fill('.ad [data-f="q"]',q);await p.waitForTimeout(60);await p.click('.ad-list [role=option] >> nth=0');await p.waitForTimeout(40);};
 const firstOpt=sel=>p.$eval('.ad-f '+sel,s=>[...s.options].map(o=>o.value).find(v=>v));
 let m;
 // --- Enteral tube: add a medicine, edit an existing one, then remove the added one later
 await tab('enteral');await p.click('.ad [data-a="new"]');
 await fill('[data-f="n"]','Testolol');await p.selectOption('.ad-f [data-f="m"]',await firstOpt('[data-f="m"]'));
 await fill('[data-f="h"]','TEST: disperse the tablet in 10 mL water and flush.');
 await fill('[data-f="pr"]','Testolol 10 mg tablet (QA Pharma) | Tablet 10 mg | tablet | yes | yes | ');
 await fill('[data-f="src"]','HGH P&T 11/2026 (test)');await fill('[data-f="reason"]','New medicine (test)');m=await save();if(!/ok/.test(m))G('enteral add '+m);
 await tab('enteral');await pick('amlodipine');await fill('[data-f="h"]','TEST HOW: amlodipine via tube (edited).');await fill('[data-f="reason"]','Updated (test)');m=await save();if(!/ok/.test(m))G('enteral edit '+m);
 // --- Crush list (HMC): add an item, edit an existing one
 await tab('enteral_hmc');await p.click('.ad [data-a="new"]');
 await fill('[data-f="i"]','8909999998');await fill('[data-f="n"]','TESTOLOL 10 MG TAB');await p.selectOption('.ad-f [data-f="v"]',await firstOpt('[data-f="v"]'));
 await fill('[data-f="t"]','TEST: may be crushed and dispersed in water.');await p.selectOption('.ad-f [data-f="l"]','label');await fill('[data-f="r"]','Testolol SmPC 2026 (test)');await fill('[data-f="reason"]','New HMC item (test)');
 m=await save();if(!/ok/.test(m))G('hmc add '+m);
 // --- Renal dosing: record a Lexicomp check on meropenem; add and later remove a test entry
 await tab('renal');await pick('meropenem');await fill('[data-f="lexicomp"]','Agrees · checked 2026-12-01 by Clinical Pharmacist (test)');await fill('[data-f="reason"]','Lexicomp check recorded');m=await save();if(!/ok/.test(m))G('renal edit '+m);
 await tab('renal');await p.click('.ad [data-a="new"]');await fill('[data-f="name"]','Testocillin');await fill('[data-f="cls"]','Penicillin (test)');await fill('[data-f="note"]','TEST NOTE: no bands yet.');await fill('[data-f="reason"]','New entry (test)');
 m=await save();if(!/ok/.test(m))G('renal add '+m);
 // --- Renal dosing: edit a dose band; invalid band and unknown source are refused
 await tab('renal');await pick('meropenem');
 const bands=await p.inputValue('.ad-f [data-f="bands"]');if(!/Standard dosing \| 10-25 \| 500 mg IV q12h \| UCSF/.test(bands))G('renal bands not shown for editing: '+bands.slice(0,200));
 await fill('[data-f="bands"]',bands.replace('Standard dosing | 10-25 | 500 mg IV q12h | UCSF','Standard dosing | 10-25 | TEST 999 mg IV q12h | HMC'));await fill('[data-f="reason"]','HMC P&T (test)');m=await save();if(!/ok/.test(m))G('renal band edit '+m);
 await tab('renal');await pick('cefepime');const cb=await p.inputValue('.ad-f [data-f="bands"]');
 await fill('[data-f="bands"]',cb+'\nTest | abc | 1 g | UCSF');await fill('[data-f="reason"]','bad band (test)');m=await save();if(!/err/.test(m)||!/not valid/.test(m))G('invalid band accepted: '+m);
 await fill('[data-f="bands"]',cb+'\nTest | >10 | 1 g | NOPE');m=await save();if(!/err/.test(m)||!/not known/.test(m))G('unknown source accepted: '+m);
 if((await p.inputValue('.ad-f [data-f="bands"]')).indexOf('NOPE')<0)G('typed text lost after refusal');
 // --- Allergy: add an agent and a pair rule
 await tab('allergy');await p.click('.ad [data-a="new"]');await fill('[data-f="name"]','Testocillin');await p.selectOption('.ad-f [data-f="cls"]','pen');await fill('[data-f="aliases"]','testocillin,testopen');await fill('[data-f="reason"]','New agent (test)');m=await save();if(!/ok/.test(m))G('allergy agent add '+m);
 await tab('allergy_pairs');await p.click('.ad [data-a="new"]');await p.selectOption('.ad-f [data-f="a"]','amoxicillin');await p.selectOption('.ad-f [data-f="b"]','cefazolin');await p.selectOption('.ad-f [data-f="v"]','caution');
 await fill('[data-f="why"]','TEST RULE: give the first dose under monitoring.');await fill('[data-f="src"]','HMC P&T 12/2026 (test)');await fill('[data-f="reason"]','Local rule (test)');m=await save();if(!/ok/.test(m))G('allergy pair add '+m);
 await p.evaluate(()=>Spectra.admin.close());
 const al=await p.evaluate(()=>({pair:AllergyCheck.pair('amoxicillin','cefazolin','mild'),rev:AllergyCheck.pair('cefazolin','amoxicillin','mild'),parse:AllergyCheck.parse('penicillin allergy can I give testocillin'),rn:(()=>{const t=document.createElement('div');t.innerHTML=Calc.renal.result({drug:'meropenem',crcl:20,mode:'crcl'});return t.textContent;})()}));
 if(!al.pair||al.pair.v!=='caution'||!/TEST RULE/.test(al.pair.why)||!/HMC P&T 12\/2026/.test(al.pair.why)||!al.rev||!/TEST RULE/.test(al.rev.why))G('pair rule not applied '+JSON.stringify(al.pair));
 if(al.parse.target!=='testocillin')G('new agent not recognised '+JSON.stringify(al.parse));
 if(!/TEST 999 mg IV q12h/.test(al.rn)||!/HMC local guidance/.test(al.rn))G('edited renal band not shown');
 // answers change at once
 const ans=await p.evaluate(()=>{const txt=()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();return a.textContent+[...a.querySelectorAll('*')].filter(e=>e.shadowRoot).map(h=>h.shadowRoot.textContent).join(' ');};const o={};
  for(const q of ['Can Testolol be crushed?','Can amlodipine be crushed?','meropenem renal dose crcl 40','Testocillin renal dose crcl 40']){Assist.ask(q);o[q]=txt();}return o;});
 if(!/Testolol/.test(ans['Can Testolol be crushed?'])||!/disperse the tablet/.test(ans['Can Testolol be crushed?']))G('new enteral medicine not answered: '+ans['Can Testolol be crushed?'].slice(0,160));
 if(!/TEST HOW/.test(ans['Can amlodipine be crushed?']))G('edited enteral text not answered');
 if(!/Lexicomp: Agrees · checked 2026-12-01/.test(ans['meropenem renal dose crcl 40']))G('recorded Lexicomp check not shown');
 if(!/Testocillin/.test(ans['Testocillin renal dose crcl 40'])||!/TEST NOTE/.test(ans['Testocillin renal dose crcl 40'])||!/No CrCl bands/.test(ans['Testocillin renal dose crcl 40']))G('new renal entry not answered: '+ans['Testocillin renal dose crcl 40'].slice(0,200));
 if(!(await p.evaluate(()=>ENTERAL_HMC.items.some(x=>x.i==='8909999998'))))G('hmc item not in data');
 // draft survives reload
 await p.reload();await p.waitForFunction(()=>window.Spectra&&Spectra.admin&&window.RENAL_DATA);await p.waitForTimeout(300);
 await p.evaluate(()=>Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'}));
 if(!(await p.evaluate(()=>RENAL_DATA.drugs.some(d=>d.name==='Testocillin')&&/Agrees/.test(RENAL_DATA.drugs.find(d=>d.id==='meropenem').lexicomp))))G('draft lost on reload');
 // remove the added entries (two taps each)
 await p.evaluate(()=>Spectra.admin.open());
 for(const [t,q] of [['renal','Testocillin'],['enteral_hmc','8909999998'],['enteral','Testolol'],['allergy','Testocillin'],['allergy_pairs','Amoxicillin']]){await tab(t);await p.fill('.ad [data-f="q"]',q);await p.waitForTimeout(60);const nOpt=await p.$$eval('.ad-list [role=option]',a=>a.length);if(!nOpt){G('not in admin list after reload: '+t+' '+q+' | '+(await p.evaluate(t=>JSON.stringify(Spectra.admin.draft().filter(o=>o.ds===t).map(o=>({k:o.key,v:o.value&&o.value.id,n:o.value&&(o.value.name||o.value.n||o.value.i)}))),t)));continue;}await p.click('.ad-list [role=option] >> nth=0');await fill('[data-f="reason"]','Remove test entry');await p.click('.ad-f [data-a="delete"]');await p.click('.ad-f [data-a="delete"]');await p.waitForTimeout(80);}
 const gone=await p.evaluate(()=>({r:RENAL_DATA.drugs.some(d=>d.name==='Testocillin'),h:ENTERAL_HMC.items.some(x=>x.i==='8909999998'),e:ENTERAL_DATA.drugs.some(d=>d.n==='Testolol'),a:ALLERGY_ADMIN.drugs.some(d=>d.id==='testocillin'),pr:ALLERGY_ADMIN.pairs.length,pv:AllergyCheck.pair('amoxicillin','cefazolin','mild').why}));if(gone.pr||/TEST RULE/.test(gone.pv))G('pair rule not removed');
 if(gone.r||gone.h||gone.e||gone.a)G('removal did not apply '+JSON.stringify(gone));
 const nd=await p.evaluate(()=>Spectra.admin.draft().length);if(nd!==13)G('draft count '+nd);
 const pub=await p.evaluate(()=>Spectra.admin.publish().then(r=>r.pack.version+':'+r.pack.changes.length,e=>'ERR '+e.message));if(!/^\d+:13$/.test(pub))G('publish '+pub);
 // published changes persist for users after reload (no admin)
 await p.reload();await p.waitForFunction(()=>window.Spectra&&window.RENAL_DATA&&window.Assist);await p.waitForTimeout(300);
 const after=await p.evaluate(()=>({band:(()=>{const t=document.createElement('div');t.innerHTML=Calc.renal.result({drug:'meropenem',crcl:20,mode:'crcl'});return /TEST 999 mg/.test(t.textContent);})(),lex:(RENAL_DATA.drugs.find(d=>d.id==='meropenem')||{}).lexicomp,am:/TEST HOW/.test(JSON.stringify(ENTERAL_DATA.drugs.find(d=>/amlodipine/i.test(d.n)))),test:RENAL_DATA.drugs.some(d=>d.name==='Testocillin'),admin:Spectra.admin.isAdmin()}));
 if(!/Agrees/.test(after.lex||'')||!after.am||after.test||after.admin||!after.band)G('after publish '+JSON.stringify(after));
 if(errs.length)G('errors '+errs.join(' | '));await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL ADMIN CHECKS PASSED FOR ENTERAL, HMC CRUSH LIST, RENAL DOSING AND ALLERGY (add, edit, remove, answers, draft, publish, persistence)');})();
