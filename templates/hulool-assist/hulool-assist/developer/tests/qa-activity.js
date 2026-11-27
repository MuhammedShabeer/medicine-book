/* Hulool 360° — administrators' activity log, on all three builds: who searched what and when, admin-only, filters, CSV, privacy. */
const {chromium}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
(async()=>{const b=await chromium.launch();
for(const url of ['site/index.html','site/index-csp.html','site/standalone/hulool-assist.html']){const k=url;const c=await b.newContext({viewport:{width:1366,height:900},acceptDownloads:true});
 await c.addInitScript(()=>{window.SPECTRA_CONFIG=Object.assign(window.SPECTRA_CONFIG||{},{user:{name:'Dr Sara'},analytics:{userId:'E10234',role:'pharmacist',site:'HGH'},admin:{roles:['sysadmin']}});try{localStorage.clear();}catch(e){}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Assist&&window.Spectra&&Spectra.admin,null,{timeout:20000});await p.waitForTimeout(500);
 if(await p.evaluate(()=>Spectra.analytics.openPanel())!==false)F(k,'usage panel opened for a non-administrator');
 if(await p.evaluate(()=>Spectra.admin.grant({role:'pharmacist'})))F(k,'pharmacist became administrator');
 await p.evaluate(()=>{['Meropenem renal dose CrCl 25','Is linezolid restricted?','vancomicin','Ahmed bed 12 MRN 445566','CrCl for Ahmed male 65 years 80 kg creatinine 110','Penicillin allergy: can I give ceftriaxone?'].forEach(q=>Assist.ask(q));});
 const ev=await p.evaluate(()=>Spectra.analytics.events().filter(e=>e.name==='assist_search'));
 if(ev.length!==6)F(k,'search events '+ev.length);
 if(ev.some(e=>e.uname!=='Dr Sara'||e.uid!=='E10234'||e.role!=='pharmacist'||e.site!=='HGH'||!e.ts))F(k,'identity/time missing '+JSON.stringify(ev[0]).slice(0,200));
 if(/ahmed|445566/i.test(JSON.stringify(ev)))F(k,'patient name or MRN stored');
 const mods=ev.map(e=>e.props.module).join(',');if(mods!=='calculators,restrictions,overview,none,calculators,allergy')F(k,'modules '+mods);
 await p.evaluate(()=>{Spectra.admin.grant({role:'sysadmin',user:'Admin'});Spectra.admin.open();});await p.waitForTimeout(300);await p.click('[data-tab="log"]');await p.waitForTimeout(300);
 const rows=await p.$$eval('.lg-t tbody tr',r=>r.map(x=>[...x.cells].map(c=>c.textContent)));
 if(rows.length!==6)F(k,'rows '+rows.length);
 const r0=rows.find(r=>/Meropenem renal dose CrCl 25/.test(r[5]));if(!r0||!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(r0[0])||r0[1]!=='Dr Sara · E10234'||r0[2]!=='pharmacist · HGH'||r0[4]!=='Calculators'||!/Answered by Calculators/.test(r0[6])||r0[7]!=='typed')F(k,'row content '+JSON.stringify(r0));
 if(!rows.some(r=>/CrCl for … male 65 years/.test(r[5])))F(k,'calculator question not scrubbed');
 if(!rows.some(r=>/no match — \d+ characters, text not stored/.test(r[5])))F(k,'unmatched placeholder');
 /* filters */
 await p.selectOption('[data-lf="mod"]','calculators');await p.waitForTimeout(200);if((await p.$$('.lg-t tbody tr')).length!==2)F(k,'module filter');
 await p.selectOption('[data-lf="mod"]','');await p.fill('[data-lf="q"]','linezolid');await p.waitForTimeout(200);if((await p.$$('.lg-t tbody tr')).length!==1)F(k,'text filter');
 await p.fill('[data-lf="q"]','');await p.fill('[data-lf="user"]','nobody');await p.waitForTimeout(200);if((await p.$$('.lg-t tbody tr')).length!==0)F(k,'user filter');
 await p.fill('[data-lf="user"]','E10234');await p.waitForTimeout(200);if((await p.$$('.lg-t tbody tr')).length!==6)F(k,'user filter by ID');
 await p.selectOption('[data-lf="type"]','all');await p.waitForTimeout(200);if((await p.$$('.lg-t tbody tr')).length<=6)F(k,'all actions');
 await p.selectOption('[data-lf="type"]','search');
 /* CSV */
 const csv=await p.evaluate(()=>Spectra.admin.log.csv());const lines=csv.split('\r\n');
 if(!lines[0].startsWith('﻿Date and time,User name,Staff ID,Role,Site,Action,Module')||lines.length!==7)F(k,'csv '+lines.length+' '+lines[0].slice(0,80));
 if(errs.length)F(k,'page errors '+errs.join(' | '));
 if(url==='site/index.html')await p.screenshot({path:'/tmp/claude-0/-home-claude/208383c1-d62b-5fad-bd16-b70d78732fbb/scratchpad/actlog.png'});
 await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL ACTIVITY-LOG CHECKS PASSED (admin-only, who/what/when/module/result/device, filters, CSV, no patient names or MRNs)');})();
