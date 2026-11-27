const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
const U='http://127.0.0.1:8774/site/index.html';
const plan=[['home',[]],['iv',['Vancomycin 1.5 g q12h 80 kg']],['overview',['Meropenem']],['rx',['Is linezolid restricted?']],['prep',['Omeprazole 300 mL']],['spectra',['Does cefiderocol cover Stenotrophomonas?']]];
for(const [dn,o] of [['pc',{viewport:{width:1440,height:900},deviceScaleFactor:1}],['phone',Object.assign({},devices['iPhone 13'])]])for(const th of ['dark','light'])for(const [n,qs] of plan){
 if(th==='light'&&!['home','iv','prep'].includes(n))continue;
 const c=await b.newContext(Object.assign({reducedMotion:'reduce'},o));await c.route(/fonts\./,r=>r.abort());await c.addInitScript(()=>{window.SPECTRA_CONFIG={user:{name:'Dr Sara'}};});const p=await c.newPage();await p.goto(U);await p.waitForSelector('#bkTiles .bk-tile');
 if(th==='light')await p.evaluate(()=>document.getElementById('nvThm').click());
 for(const q of qs)await p.evaluate(q=>Assist.ask(q),q);await p.waitForTimeout(400);
 if(qs.length)await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();a.scrollIntoView({block:'start'});});await p.waitForTimeout(200);
 await p.screenshot({path:`shots/${dn}-${th}-${n}.png`});await c.close();}
await b.close();})();
(async()=>{const {chromium,devices}=require('playwright');const b=await chromium.launch();
for(const [dn,o] of [['pc',{viewport:{width:1440,height:900}}],['phone',devices['iPhone 13']]]){const c=await b.newContext(o);await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();await p.goto('http://127.0.0.1:8774/site/index.html');await p.waitForSelector('#bkTiles .bk-tile');
 await p.evaluate(()=>{Spectra.admin.grant({role:'sysadmin',user:'HGH-SA-01'});Spectra.admin.open();});await p.fill('.ad [data-f="q"]','vanco');await p.waitForTimeout(80);await p.click('.ad-list [role=option] >> nth=0');await p.waitForTimeout(150);await p.screenshot({path:`shots/${dn}-admin-iv.png`});
 await p.click('.ad-tabs [data-tab="restrictions"]');await p.fill('.ad [data-f="q"]','linezolid');await p.waitForTimeout(80);await p.click('.ad-list [role=option] >> nth=0');await p.waitForTimeout(150);await p.screenshot({path:`shots/${dn}-admin-rx.png`});
 await p.evaluate(()=>{Spectra.admin.close();['Meropenem','Vancomycin 1 g','Is linezolid restricted?','Omeprazole 300 mL','Candida auris'].forEach(q=>Assist.ask(q));Spectra.analytics.openPanel();});await p.waitForTimeout(150);await p.screenshot({path:`shots/${dn}-analytics.png`});await c.close();}
await b.close();})();
