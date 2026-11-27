// Administrator add / edit / remove for IV admixture, extemporaneous, restrictions and formulary items, through the console UI;
// changes answer immediately, survive reload (draft), publish, undo; users cannot edit; every search reaches analytics.
const {chromium,devices}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const U='http://127.0.0.1:8774/site/index.html';
const last=()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();return a?a.textContent+[...a.querySelectorAll('.ax-host')].map(h=>h.shadowRoot.textContent).join(' '):'';};
(async()=>{const b=await chromium.launch();
for(const [dn,dev] of [['Desktop',{viewport:{width:1366,height:900}}],['iPhone 13',devices['iPhone 13']]]){
 const c=await b.newContext(Object.assign({reducedMotion:'reduce'},dev));await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{errs.push('dialog');d.dismiss();});
 await p.goto(U);await p.waitForSelector('#bkTiles .bk-tile');const G=m=>F(dn,m);const k=dn;
 // ordinary user
 if(await p.evaluate(()=>Spectra.admin.grant({role:'pharmacist'})))G('pharmacist granted');
 if(await p.evaluate(()=>{try{Spectra.admin.apply({op:'rec.del',ds:'restrictions',key:'r3',reason:'x test'});return 1;}catch(e){return 0;}}))G('user could delete');
 await p.evaluate(()=>Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'}));await p.evaluate(()=>Spectra.admin.open());await p.waitForSelector('.ad:not([hidden])');
 const tabs=await p.$$eval('.ad-tabs button',a=>a.map(x=>x.textContent));if(!['IV admixture','Extemporaneous','Restrictions','Formulary items'].every(t=>tabs.includes(t)))G('tabs '+tabs);
 const fill=async(sel,v)=>{await p.fill('.ad-f '+sel,v);};
 const save=async()=>{await p.click('.ad-f .ad-save');await p.waitForTimeout(80);return p.$eval('.ad-msg',e=>e.className+' '+e.textContent).catch(()=>'');};
 // 1) restrictions: edit wording of an existing entry (linezolid)
 await p.click('.ad-tabs [data-tab="restrictions"]');await p.fill('.ad [data-f="q"]','linezolid');await p.waitForTimeout(50);await p.click('.ad-list [role=option] >> nth=0');
 await fill('[data-f="wording"]','TEST WORDING: Infectious Diseases approval required (P&T 11/2026).');await fill('[data-f="reason"]','P&T decision 11/2026');let m=await save();if(!/ok/.test(m))G('restriction edit '+m);
 // validation: missing reason is refused, nothing typed is lost
 await p.click('.ad-tabs [data-tab="restrictions"]');await p.click('.ad [data-a="new"]');await fill('[data-f="generic"]','Testozumab');m=await save();if(!/err/.test(m)||!/Reason|required/i.test(m))G('missing fields not refused: '+m);
 if(await p.inputValue('.ad-f [data-f="generic"]')!=='Testozumab')G('typed text lost after error');
 await fill('[data-f="wording"]','Restricted to Oncology.');await p.selectOption('.ad-f [data-f="type"]','spec');await fill('[data-f="specialties"]','Oncology');await fill('[data-f="reason"]','New formulary addition, P&T 11/2026');
 m=await save();if(!/ok/.test(m))G('restriction add '+m);
 // 2) formulary item linked to the new restriction
 await p.click('.ad-tabs [data-tab="items"]');await p.click('.ad [data-a="new"]');await fill('[data-f="itemNo"]','8909999999');await fill('[data-f="name"]','TESTOZUMAB 100 MG VIAL');await fill('[data-f="uom"]','VIA');
 const rid=await p.evaluate(()=>RESTRICT_DATA.restrictions.find(r=>r.generic==='Testozumab').id);await p.selectOption('.ad-f [data-f="restrictionId"]',rid);await p.check('.ad-f [data-f="qatariOnly"]');await fill('[data-f="reason"]','New item 11/2026');
 m=await save();if(!/ok/.test(m))G('item add '+m);
 // 3) IV admixture: add a monograph (bad reference link refused first)
 await p.click('.ad-tabs [data-tab="admixa"]');await p.click('.ad [data-a="new"]');await fill('[data-f="name"]','Testomycin 1 g');await fill('[data-f="drugClass"]','Antibacterial');await fill('[data-f="form"]','Injection');
 await fill('[data-f="stability"]','24 hours at room temperature (test).');await fill('[data-f="diluents"]','NS, D5W.');await fill('[data-f="references"]','Manufacturer SmPC | http://insecure.example');await fill('[data-f="reason"]','Test monograph');
 m=await save();if(!/https/.test(m))G('insecure link not refused: '+m);
 await fill('[data-f="references"]','Testomycin SmPC 2026 | https://example.org/smpc');m=await save();if(!/ok/.test(m))G('admixa add '+m);
 // edit an existing monograph's stability
 await p.fill('.ad [data-f="q"]','acyclovir');await p.waitForTimeout(50);await p.click('.ad-list [role=option] >> nth=0');await fill('[data-f="stability"]','TEST STABILITY 12 hours.');await fill('[data-f="reason"]','Updated per SmPC 2026');m=await save();if(!/ok/.test(m))G('admixa edit '+m);
 // 4) extemporaneous: add a formula; bad quantity refused
 await p.click('.ad-tabs [data-tab="magistral"]');await p.click('.ad [data-a="new"]');await fill('[data-f="t"]','TESTOLOL 1 MG/ML SUSPENSION');await fill('[data-f="fm"]','Suspension');await fill('[data-f="v"]','100');
 await fill('[data-f="f"]','TESTOLOL 10 MG TAB | ten | TAB');await fill('[data-f="s"]','Crush tablets.\nAdd vehicle to volume.');await fill('[data-f="stab"]','30 days refrigerated');await fill('[data-f="d"]','30');await p.check('.ad-f [data-f="fr"]');
 await fill('[data-f="ref"]','Test reference 2026.');await fill('[data-f="src"]','HGH local formula (test)');await fill('[data-f="reason"]','Local formula approved');m=await save();if(!/quantity/.test(m))G('bad quantity not refused: '+m);
 await fill('[data-f="f"]','TESTOLOL 10 MG TAB | 10 | TAB\nORA-PLUS | 50 | ML\nORA-SWEET | 50 | ML');m=await save();if(!/ok/.test(m))G('magistral add '+m);
 // remove a formula (two taps)
 const delT=await p.evaluate(()=>Magistral.title(MAGISTRAL_DATA.find(o=>/AMIODARONE/.test(o.t))));
 await p.fill('.ad [data-f="q"]','amiodarone 5 mg');await p.waitForTimeout(50);await p.click('.ad-list [role=option] >> nth=0');await fill('[data-f="reason"]','Withdrawn locally (test)');await p.click('.ad-f [data-a="delete"]');await p.click('.ad-f [data-a="delete"]');await p.waitForTimeout(80);
 await p.evaluate(()=>Spectra.admin.close&&Spectra.admin.close());await p.keyboard.press('Escape');
 // the answers change at once
 const ans=await p.evaluate(q=>{const o={};for(const x of q){Spectra.askClear();Assist.ask(x);o[x]=(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();return a.textContent+[...a.querySelectorAll('.ax-host')].map(h=>h.shadowRoot.textContent).join(' ');})();}return o;},
  ['Is linezolid restricted?','Is testozumab restricted?','8909999999','Testomycin','How long is acyclovir stable?','Testolol 200 mL','Amiodarone suspension']);
 if(!/TEST WORDING/.test(ans['Is linezolid restricted?']))G('edited wording not shown');
 if(!/Oncology/.test(ans['Is testozumab restricted?']))G('new restriction not answered: '+ans['Is testozumab restricted?'].slice(0,120));
 if(!/TESTOZUMAB 100 MG VIAL/.test(ans['8909999999'])||!/Qatari/.test(ans['8909999999']))G('new item not answered');
 if(!/Testomycin/.test(ans['Testomycin'])||!/24 hours/.test(ans['Testomycin']))G('new monograph not answered: '+ans['Testomycin'].slice(0,160));
 if(!/TEST STABILITY 12 hours/.test(ans['How long is acyclovir stable?']))G('edited stability not answered: '+ans['How long is acyclovir stable?'].slice(0,200));
 if(!/ORA-PLUS/i.test(ans['Testolol 200 mL'])||!/×2/.test(ans['Testolol 200 mL']))G('new formula not answered/scaled: '+ans['Testolol 200 mL'].slice(0,300));
 if(await p.evaluate(()=>MAGISTRAL_DATA.some(o=>/^AMIODARONE 5 MG/.test(o.t))))G('removed formula still in data');
 // draft survives reload, publish, then undo one change
 await p.reload();await p.waitForSelector('#bkTiles .bk-tile');await p.evaluate(()=>Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'}));
 if(!(await p.evaluate(()=>{Assist.ask('Is testozumab restricted?');return /Oncology/.test([...document.querySelectorAll('#askOut .qa')].pop().textContent);})))G('draft lost on reload');
 const nd=await p.evaluate(()=>Spectra.admin.draft().length);if(nd!==7)G('draft count '+nd);
 const pub=await p.evaluate(()=>Spectra.admin.publish().then(r=>r.pack.version+':'+r.pack.changes.length,e=>'ERR '+e.message));if(!/^\d+:7$/.test(pub))G('publish '+pub);
 await p.evaluate(()=>Spectra.admin.open());await p.click('.ad-tabs [data-tab="hist"]');
 const ui=await p.$$eval('.ad-log li',a=>a.map(x=>x.textContent));if(ui.length!==7||!ui.some(t=>/Add formulary item TESTOZUMAB/.test(t)))G('history '+ui.slice(0,3));
 // undo the formula removal: restores it
 const iDel=ui.findIndex(t=>/Remove formula/.test(t));await p.click('.ad-log li >> nth='+iDel+' >> button');await p.waitForTimeout(80);
 if(!(await p.evaluate(()=>MAGISTRAL_DATA.some(o=>/^AMIODARONE 5 MG/.test(o.t)))))G('undo did not restore the formula');
 // a user on a new device receives the published pack
 const p2=await c.newPage();await p2.goto(U);await p2.waitForSelector('#bkTiles .bk-tile');
 if(!(await p2.evaluate(()=>{Assist.ask('Is testozumab restricted?');return /Oncology/.test([...document.querySelectorAll('#askOut .qa')].pop().textContent)&&!Spectra.admin.isAdmin();})))G('published pack not received by user');
 // analytics: every search is one assist_search event, with module, topic and method
 const an=await p2.evaluate(()=>{Spectra.analytics.clear();const qs=['Meropenem','Vancomycin 1 g','Is linezolid restricted?','Omeprazole 300 mL','Candida auris','Ahmed bed 12 MRN 445566','How long is it stable?'];qs.forEach(q=>Assist.ask(q));
  const ev=Spectra.analytics.events().filter(e=>e.name==='assist_search'),s=Spectra.analytics.summary();return {n:ev.length,mods:ev.map(e=>e.props.module).join(','),leak:/445566|ahmed/i.test(JSON.stringify(ev)),total:s.searches_total,bym:JSON.stringify(s.searches_by_module),top:JSON.stringify(s.top_topics),fu:ev[6].props.follow_up};});
 if(an.n!==7||an.total!==7)G('search events '+an.n+'/'+an.total);if(an.mods!=='overview,admixa,restrictions,magistral,spectra,none,admixa')G('modules '+an.mods);if(an.leak)G('identifier stored');if(!an.fu)G('follow-up not marked');
 if(!/Meropenem/.test(an.top)||!/No result/.test(an.bym))G('summary '+an.bym+' '+an.top);
 if(await p2.evaluate(()=>Spectra.analytics.openPanel())!==false)G('usage panel opened without administrator');await p2.evaluate(()=>{Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'});Spectra.analytics.openPanel();});const pn=await p2.$eval('.sp-panel',e=>e.textContent);if(!/Searches by module/.test(pn)||!/Most asked medicines and topics/.test(pn))G('usage panel');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>1)G('overflow '+ov);
 if(errs.length)G('errors '+errs.slice(0,3).join(' | '));await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL ADMIN DATA AND SEARCH-ANALYTICS CHECKS PASSED (add, edit, remove, validate, draft, publish, undo, user delivery, every search logged)');})();
