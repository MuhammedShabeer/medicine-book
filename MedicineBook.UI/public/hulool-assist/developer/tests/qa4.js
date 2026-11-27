// Spectral wheel + compare: every group, 3 devices, keyboard, CSP, no overflow, data-consistency
const {chromium,devices}=require('playwright');const U='http://127.0.0.1:8774/site/';const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);};
(async()=>{const b=await chromium.launch();
for(const [name,opt] of [['iPhone SE',devices['iPhone SE']],['Pixel 7',devices['Pixel 7']],['Desktop 1366',{viewport:{width:1366,height:900}}]]){
 const c=await b.newContext(Object.assign({reducedMotion:'reduce'},opt));await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|fonts/.test(m.text()))errs.push(m.text());});
 await p.goto(U+'index-csp.html#explore');await p.waitForSelector('.org');
 for(const g of ['bac','fun','vir','myc','par']){
  await p.evaluate(g=>{setGroup(g);document.querySelector('.tabs button[data-v="drug"]').click();},g);await p.waitForTimeout(80);
  // every drug: wheel sector states must equal the data
  const bad=await p.evaluate(async()=>{const out=[];for(const d of DATA()){curDrug=d.n;renderDrugList();renderDrugDetail();await new Promise(r=>setTimeout(r,0));
    const secs=[...document.querySelectorAll('#drugDetail .wheelbox .sec')];if(secs.length!==ORGS().length){out.push(d.n+' sectors '+secs.length);continue;}
    secs.forEach(s=>{const v=d.cov[s.dataset.o];const want=!v?'s-off':(v!==1&&v.q)?'s-lim':'s-on';if(!s.classList.contains(want))out.push(d.n+' '+s.dataset.o+' '+want);});
    const n=ORGS().filter(o=>d.cov[o.id]).length;const num=document.querySelector('#drugDetail .wnum');if(!num||num.textContent!==String(n))out.push(d.n+' count');}return out;});
  if(bad.length)F(name,g+': '+bad.slice(0,5).join(' | '));
 }
 // organism targets: every organism in every group
 for(const g of ['bac','fun','vir','myc','par']){
  await p.evaluate(g=>{setGroup(g);document.querySelector('.tabs button[data-v="bug"]').click();},g);
  const bad=await p.evaluate(async()=>{const out=[];for(const o of ORGS()){curOrg=o.id;renderOrgPanel();renderOrgDetail();await new Promise(r=>setTimeout(r,0));
    const ds=drugsFor(o.id),dots=[...document.querySelectorAll('#orgDetail .target .tdot')];if(dots.length!==ds.length){out.push(o.id+' dots '+dots.length+'/'+ds.length);continue;}
    dots.forEach(el=>{const d=ds.find(x=>x.n===el.dataset.d);const v=d&&d.cov[o.id];const want=!v?'?':(v!==1&&v.p)?'d-first':(v!==1&&v.q)?'d-lim':'d-on';if(!el.classList.contains(want))out.push(o.id+' '+el.dataset.d+' '+want);});
    const num=document.querySelector('#orgDetail .tnum');if(!num||num.textContent!==String(ds.length))out.push(o.id+' count');}return out;});
  if(bad.length)F(name,'target '+g+': '+bad.slice(0,5).join(' | '));
 }
 await p.evaluate(async()=>{setGroup('bac');curOrg='esbl';renderOrgPanel();renderOrgDetail();await new Promise(r=>setTimeout(r,0));document.querySelector('.targetbox').scrollIntoView({block:'center'});});await p.waitForTimeout(80);
 {const dh=await p.$('#orgDetail .target .tdot[data-d="Ertapenem"]');const bx=await dh.boundingBox();
  // tap 6 px off-centre: nearest-dot hit must still select it
  if(opt.hasTouch)await p.touchscreen.tap(bx.x+bx.width/2+6,bx.y+bx.height/2+6);else await p.mouse.click(bx.x+bx.width/2+6,bx.y+bx.height/2+6);await p.waitForTimeout(80);
  const rd=await p.$eval('.tread',e=>e.innerText);if(!/Ertapenem/.test(rd))F(name,'target readout '+rd);
  await p.click('.tread .wgo');await p.waitForTimeout(150);const st=await p.evaluate(()=>document.querySelector('.tabs button[aria-selected="true"]').dataset.v+':'+curDrug);if(st!=='drug:Ertapenem')F(name,'open drug '+st);}
 // interaction on bacterial cefiderocol
 await p.evaluate(async()=>{setGroup('bac');curDrug='Cefiderocol';renderDrugList();renderDrugDetail();await new Promise(r=>setTimeout(r,0));document.querySelector('.wheelbox').scrollIntoView({block:'center'});});await p.waitForTimeout(100);
 const id=await p.evaluate(()=>{const s=document.querySelector('.wheelbox .sec[data-o="steno"]');return !!s;});if(!id)F(name,'no steno sector');
 const bx=await (await p.$('.wheelbox .sec[data-o="steno"]')).boundingBox();
 if(opt.hasTouch)await p.touchscreen.tap(bx.x+bx.width/2,bx.y+bx.height/2);else await p.mouse.click(bx.x+bx.width/2,bx.y+bx.height/2);
 await p.waitForTimeout(100);const core=await p.$eval('.wcore',e=>e.innerText);if(!/Stenotrophomonas/.test(core)||!/Conditional/.test(core))F(name,'readout '+core);
 const sz=await p.$eval('.wstage',e=>e.getBoundingClientRect().width);const vw=await p.evaluate(()=>innerWidth);if(sz>vw||sz<200)F(name,'wheel size '+sz);
 await p.click('.wcore .wgo');await p.waitForTimeout(200);const tab=await p.evaluate(()=>document.querySelector('.tabs button[aria-selected="true"]').dataset.v+':'+curOrg);if(tab!=='bug:steno')F(name,'open organism '+tab);
 // keyboard (desktop)
 if(!opt.hasTouch){await p.evaluate(()=>{document.querySelector('.tabs button[data-v="drug"]').click();curDrug='Cefiderocol';renderDrugDetail();});await p.waitForTimeout(50);await p.focus('.wheelbox .sec[tabindex="0"]');await p.keyboard.press('ArrowRight');
  const f=await p.evaluate(()=>document.activeElement.getAttribute('data-o'));if(!f)F(name,'arrow key focus');}
 // compare
 await p.evaluate(()=>{document.querySelector('.tabs button[data-v="drug"]').click();curDrug='Cefiderocol';renderDrugDetail();});await p.waitForTimeout(50);await p.click('.wbtn');await p.waitForSelector('.cmp:not([hidden])');
 await p.selectOption('.cmp select[name="b"]','Meropenem/imipenem/doripenem');await p.waitForTimeout(100);
 const cm=await p.evaluate(()=>{const counts=[...document.querySelectorAll('.cmp-lists h3 span')].map(s=>+s.textContent);const A=DATA().find(d=>d.n==='Cefiderocol'),B=DATA().find(d=>d.n==='Meropenem/imipenem/doripenem');
  const os=ORGS();const exp=[os.filter(o=>A.cov[o.id]&&!B.cov[o.id]).length,os.filter(o=>B.cov[o.id]&&!A.cov[o.id]).length,os.filter(o=>A.cov[o.id]&&B.cov[o.id]).length,os.filter(o=>!A.cov[o.id]&&!B.cov[o.id]).length];
  const card=document.querySelector('.cmp-card').getBoundingClientRect();return {counts,exp,sum:counts.reduce((a,b)=>a+b,0),total:os.length,fit:card.width<=innerWidth+1,secs:document.querySelectorAll('.cmp .sec').length};});
 if(JSON.stringify(cm.counts)!==JSON.stringify(cm.exp)||cm.sum!==cm.total)F(name,'compare counts '+JSON.stringify(cm));if(!cm.fit)F(name,'compare overflow');if(cm.secs!==cm.total*2)F(name,'compare sectors '+cm.secs);
 await p.keyboard.press('Escape');if(!(await p.$eval('.cmp',e=>e.hidden)))F(name,'compare esc');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>1)F(name,'overflow '+ov);
 if(errs.length)F(name,'errors/CSP '+errs.join('|'));if(R[name])fail++;await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL WHEEL, TARGET AND COMPARE CHECKS PASSED (every drug and every organism in every group matches the data)');})();
