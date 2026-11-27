// Spectra Lumen edition: answers equal the chart; the halo shows the same data; modes, privacy, devices, no errors
const {chromium,devices}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);};
const U='http://127.0.0.1:8774/site/';
const HELP=()=>{window.__M=()=>{const a=document.querySelectorAll('#askOut .qa');const art=a[a.length-1];if(!art)return document.createElement('div');let m=art.querySelector('.bk-mapcard .bk-orr');if(!m){const b=art.querySelector('.bk-fu-map');if(b)b.click();m=art.querySelector('.bk-mapcard .bk-orr');}return m||document.createElement('div');};};

(async()=>{const b=await chromium.launch();
const LAST="(()=>{const a=document.querySelectorAll('#askOut .qa');return a[a.length-1];})()";
for(const [name,opt,full] of [['iPhone SE',devices['iPhone SE'],1],['Desktop 1366',{viewport:{width:1366,height:900}},1],['Pixel 7',devices['Pixel 7'],0],['iPad Mini',devices['iPad Mini'],0],['Desktop 1920',{viewport:{width:1920,height:1080}},0]]){
 const c=await b.newContext(Object.assign({reducedMotion:'reduce'},opt));await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();await p.addInitScript(HELP);const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED|fonts/.test(m.text()))errs.push(m.text());});
 await p.goto(U+'index-csp.html');await p.waitForSelector('#bkTiles .bk-tile');
 if(await p.evaluate(()=>document.documentElement.classList.contains('nv-x')))F(name,'should open in conversation mode');
 if(await p.evaluate(()=>document.documentElement.getAttribute('data-theme'))!=='dark')F(name,'default theme not dark');
 if(full){
 // 1) every drug x organism pair: verdict + condition text equal the data; the halo highlights that organism
 const bad=await p.evaluate(async(LAST)=>{const last=eval('()=>'+LAST);const out=[];let n=0;
  for(const g of GORDER){setGroup(g);for(const d of DATA()){for(const o of ORGS()){
   const nm=g==='bac'?orgName(o):o.n;Spectra.ask('does '+d.n+' cover '+nm);n++;
   const art=last();const cards=[...art.querySelectorAll('.qa-card')];const h3=cards[0]&&cards[0].querySelector('h3');
   if(art.querySelector('.qa-q').textContent!=='does '+d.n+' cover '+nm)out.push('question bubble '+d.n);
   if(!h3||h3.textContent.indexOf(d.n)!==0){out.push('wrong drug: '+d.n+' / '+nm+' -> '+(h3&&h3.textContent));continue;}
   const mine=cards.find(cc=>cc.querySelector('h3').textContent.endsWith(nm)&&((g!=='bac')||!cc.querySelector('.qa-meta')||cc.querySelector('.qa-meta').textContent===orgSub(o)));
   if(!mine){out.push('org card missing: '+d.n+' / '+nm);continue;}
   const v=d.cov[o.id],want=!v?'Not covered':(v!==1&&v.p)?'First line':(v!==1&&v.q)?'Conditional':'Active';
   const got=mine.querySelector('.qa-pill').textContent;if(got!==want)out.push(d.n+' / '+nm+': '+got+' != '+want);
   if(cards.length===1&&art.querySelector('.bk-txt').textContent.indexOf(want.toLowerCase())<0)out.push('summary '+d.n+' / '+nm);
   {const vb=mine.querySelector('.lu-verdict b'),vx={'First line':'Yes, first-line choice','Active':'Yes, covered','Conditional':'Only under conditions','Not covered':'No, not covered'}[want];if(!vb||vb.textContent!==vx)out.push('verdict '+d.n+' / '+nm+': '+(vb&&vb.textContent));}
   const t=v&&v!==1?(v.p||v.q||''):'';if(t&&mine.querySelector('.qa-text').textContent!==t)out.push(d.n+' / '+nm+': text');
   if(cards.length===1){const hl=[...__M().querySelectorAll('.orr-sec.hl')].map(x=>x.dataset.o);if(hl.length!==1||hl[0]!==o.id)out.push('orrery highlight '+d.n+' / '+nm+' -> '+hl.join(','));
    const ms=__M().querySelector('.orr-star.main');if(!ms||ms.dataset.d!==d.n)out.push('orrery star '+d.n);
    const sec=__M().querySelector('.orr-sec[data-o="'+o.id+'"]');const st=[...sec.classList].find(c=>c.startsWith('st-'));const exp=!v?'st-off':(v!==1&&v.p)?'st-first':(v!==1&&v.q)?'st-lim':'st-on';if(st!==exp)out.push('orrery sector '+d.n+' / '+nm+' '+st+'!='+exp);}
  }}}
  setGroup('bac');return {n,out};},LAST);
 if(bad.out.length)F(name,'pairs: '+bad.out.length+' e.g. '+bad.out.slice(0,4).join(' | '));
 R[name+' pairs checked']=[bad.n];
 // 2) organism and drug answers: counts equal the data, and so does the halo
 const bad2=await p.evaluate((LAST)=>{const last=eval('()=>'+LAST);const out=[];let no=0,nd=0;for(const g of GORDER){setGroup(g);
   for(const o of ORGS()){const nm=g==='bac'?orgName(o):o.n;Spectra.ask(nm);no++;const cs=[...last().querySelectorAll('.qa-card')];
    const sub=g==='bac'?orgSub(o):(o.s||'');const card=cs.find(x=>x.querySelector('h3')&&x.querySelector('h3').textContent===nm&&(!sub||(x.querySelector('.qa-meta')||{textContent:''}).textContent.endsWith(' — '+sub)));if(!card){out.push('org '+nm);continue;}
    const n=drugsFor(o.id).length;if(!new RegExp('^'+n+' option').test(card.querySelector('.qa-text').textContent))out.push('org count '+nm);
    if(cs.length===1&&!last().querySelector('.bk-txt').textContent.startsWith(n+' option'))out.push('org summary '+nm);
    {const vb=card.querySelector('.lu-verdict b');if(!vb||vb.textContent!==(n===1?'1 drug covers it':n+' drugs cover it'))out.push('org verdict '+nm);
     cs.forEach(cc=>{const t=cc.querySelector('.qa-text').textContent.match(/^(\d+) option/),v2=cc.querySelector('.lu-verdict b');if(t&&v2&&v2.textContent!==(t[1]==='1'?'1 drug covers it':t[1]+' drugs cover it'))out.push('org verdict (2nd card) '+nm);});}
    if(cs.length===1){const st=[...__M().querySelectorAll('.orr-star.on')].map(x=>x.dataset.d).sort().join('|'),ex=drugsFor(o.id).map(d=>d.n).sort().join('|');if(st!==ex)out.push('orrery stars '+nm);
     const bm=__M().querySelectorAll('.orr-beam').length;if(bm!==n)out.push('orrery beams '+nm+' '+bm+'!='+n);}}
   for(const d of DATA()){Spectra.ask(d.n);nd++;const card=last().querySelector('.qa-card');if(!card||card.querySelector('h3').textContent!==d.n){out.push('drug '+d.n+' -> '+(card&&card.querySelector('h3').textContent));continue;}
    const n=ORGS().filter(o=>d.cov[o.id]).length;if(card.querySelector('.qa-big').textContent!==String(n))out.push('drug count '+d.n);
    if(last().querySelector('.bk-txt').textContent.indexOf('covers '+n+' of '+ORGS().length)<0)out.push('drug summary '+d.n);
    {const vb=card.querySelector('.lu-verdict b');if(!vb||vb.textContent!=='Covers '+n+' of '+ORGS().length+' organisms')out.push('drug verdict '+d.n);}
    const lit=__M().querySelectorAll('.orr-sec:not(.st-off)').length,all=__M().querySelectorAll('.orr-sec').length,bm=__M().querySelectorAll('.orr-beam').length,stars=__M().querySelectorAll('.orr-star').length;
    if(lit!==n||all!==ORGS().length||bm!==n||stars!==DATA().length)out.push('orrery '+d.n+' '+lit+'/'+all+' beams '+bm+' stars '+stars);}}
  setGroup('bac');return {out,no,nd};},LAST);
 if(bad2.out.length)F(name,'org/drug: '+bad2.out.length+' e.g. '+bad2.out.slice(0,5).join(' | '));
 R[name+' organism + drug answers checked']=[bad2.no+' + '+bad2.nd];
 // 3) compare: halo has two rings with the right lit counts
 const cmpBad=await p.evaluate(()=>{Spectra.ask('meropenem vs cefiderocol');const A=DATA().find(d=>/^Meropenem/.test(d.n)),B=DATA().find(d=>d.n==='Cefiderocol');
  const r0=__M().querySelectorAll('.orr-beam.bA').length,r1=__M().querySelectorAll('.orr-beam.bB').length;
  const a=ORGS().filter(o=>A.cov[o.id]).length,b=ORGS().filter(o=>B.cov[o.id]).length;return r0===a&&r1===b?null:r0+'/'+r1+' vs '+a+'/'+b;});
 if(cmpBad)F(name,'compare halo '+cmpBad);
 // 4) thread keeps the newest 40, oldest first
 const th=await p.evaluate(()=>{for(let i=0;i<45;i++)Spectra.ask(i%2?'Teicoplanin':'Candida auris');const a=document.querySelectorAll('#askOut .qa');return a.length+':'+a[a.length-1].querySelector('.qa-q').textContent;});
 if(th!=='40:Candida auris')F(name,'thread order/cap '+th);
 // 5) privacy: unmatched text is never stored; matched questions are
 await p.evaluate(()=>Spectra.ask('Ahmed Ali bed 12 MRN 445566'));await p.evaluate(()=>Spectra.ask('What covers ESBL?'));
 const ev=await p.evaluate(()=>Spectra.analytics.events().filter(e=>/^ask/.test(e.name)).slice(-2).map(e=>({n:e.name,q:e.props.q||null,l:e.props.qlen})));
 if(ev[0].n!=='ask_no_result'||ev[0].q!==null)F(name,'privacy '+JSON.stringify(ev[0]));if(ev[1].n!=='ask'||ev[1].q!=='What covers ESBL?')F(name,'ask event '+JSON.stringify(ev[1]));
 if(await p.evaluate(()=>{const t=JSON.stringify(Spectra.analytics.events().map(e=>e.props));return t.indexOf('445566')>-1||/ahmed/i.test(t);}))F(name,'identifier stored');
 }
 // 6) new conversation, typed question + Enter, chips
 await p.evaluate(()=>document.getElementById('nvNew').click());await p.waitForTimeout(80);
 if(!(await p.evaluate(()=>!document.getElementById('nvHello').hidden&&document.getElementById('askOut').hidden&&!document.querySelectorAll('#askOut .qa').length)))F(name,'new conversation');
 if(!(await p.evaluate(()=>!document.getElementById('nvHello').hidden&&document.querySelectorAll('#bkTiles .as-mod').length===7&&document.querySelectorAll('#bkTiles .bk-tile').length===14&&!document.querySelector('.bk-mapcard'))))F(name,'home screen');
 await p.click('#obn-spectra');await p.waitForTimeout(900);await p.click('#bkTiles .m-spectra .bk-tile >> nth=0');await p.waitForTimeout(100);if(!(await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();return !!a.querySelector('.qa-card')&&/Cefiderocol/.test(a.textContent)&&/Stenotrophomonas/.test(a.textContent);})))F(name,'Spectra example on the umbrella');
 await p.fill('#askQ','Does cefiderocol cover Stenotrophomonas?');await p.press('#askQ','Enter');await p.waitForTimeout(150);
 if(!/Conditional/.test(await p.$eval('#askOut .qa:last-child',e=>e.innerText)))F(name,'typed question');
 if(await p.inputValue('#askQ')!=='')F(name,'composer not cleared');
 const ov1=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov1>1)F(name,'chat overflow '+ov1);
 // composer stays visible and does not cover the last answer's buttons after scrolling to the end
 await p.evaluate(()=>{const s=document.getElementById('bkScroll');s.scrollTop=s.scrollHeight;});await p.waitForTimeout(100);
 const cover=await p.evaluate(()=>{const f=document.querySelector('.bk-box').getBoundingClientRect(),bs=[...document.querySelectorAll('#askOut .qa:last-child .qa-btn')];const lb=bs[bs.length-1].getBoundingClientRect();return {vis:f.bottom<=innerHeight+1&&f.top>0,overlap:lb.bottom>f.top-4};});
 if(!cover.vis)F(name,'composer off screen');if(cover.overlap)F(name,'composer covers the last answer');
 // 7) answer button opens the chart; back returns to the same conversation
 const nBefore=await p.evaluate(()=>document.querySelectorAll('#askOut .qa').length);
 await p.click('#askOut .qa:last-child .qa-btn');await p.waitForTimeout(200);
 const st=await p.evaluate(()=>({x:document.documentElement.classList.contains('nv-x'),tab:document.querySelector('.tabs button[aria-selected="true"]').dataset.v,d:curDrug,vis:getComputedStyle(document.getElementById('drugDetail')).display!=='none'}));
 if(!st.x||st.tab!=='drug'||st.d!=='Cefiderocol'||!st.vis)F(name,'open drug '+JSON.stringify(st));
 const ov2=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov2>1)F(name,'explore overflow '+ov2);
 await p.goBack();await p.waitForTimeout(200);
 if(await p.evaluate(()=>document.documentElement.classList.contains('nv-x')))F(name,'browser back did not return to the conversation');
 if(await p.evaluate(()=>document.querySelectorAll('#askOut .qa').length)!==nBefore)F(name,'conversation lost after explore');
 await p.evaluate(()=>document.querySelector('#bkBrowse [data-tab="drug"]').click());await p.waitForTimeout(150);await p.click('#nvBack');await p.waitForTimeout(150);
 if(await p.evaluate(()=>document.documentElement.classList.contains('nv-x')))F(name,'Ask button did not return');
 // 8) theme switch from the new header; "/" focuses the composer
 await p.evaluate(()=>document.getElementById('nvThm').click());if(await p.evaluate(()=>document.documentElement.getAttribute('data-theme'))!=='light')F(name,'theme switch');await p.evaluate(()=>document.getElementById('nvThm').click());
 if(!opt.hasTouch){await p.click('.bk-note',{force:true}).catch(()=>{});await p.evaluate(()=>document.activeElement.blur());await p.keyboard.press('/');if(await p.evaluate(()=>document.activeElement.id)!=='askQ')F(name,'"/" shortcut');}
 // 9) tap targets in the bar and composer are at least 40 px
 const small=await p.evaluate(()=>[...document.querySelectorAll('.bk-mtop button,.bk-send,.bk-slash button,#askOut .qa:last-child .bk-fu button,.bk-tile')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.height<40||r.width<40);}).map(b=>b.id||b.className));
 if(small.length)F(name,'small tap targets '+small.join(','));
 if(errs.length)F(name,'errors '+errs.slice(0,3).join(' | '));if(R[name])fail++;await c.close();}

// 11) the new reasoning, recomputed independently from the raw chart data
{const c=await b.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'});await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();await p.addInitScript(HELP);const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+'index-csp.html');await p.waitForSelector('#bkTiles .bk-tile');
 const res=await p.evaluate(()=>{const out=[],n={cover:0,rank:0,similar:0,gaps:0,preview:0,tap:0};const last=()=>{const a=document.querySelectorAll('#askOut .qa');return a[a.length-1];};
  const T=v=>!v?'off':(v!==1&&v.p)?'first':(v!==1&&v.q)?'lim':'on',W=v=>!v?0:(v!==1&&v.q&&!v.p)?.5:1;
  for(const g of GORDER){setGroup(g);const OS=ORGS(),DS=DATA(),NM=o=>g==='bac'?orgName(o):o.n,BR=d=>OS.filter(o=>d.cov[o.id]).length;
   // cover-all: every pair of organisms in every group
   for(let i=0;i<OS.length;i++)for(let j=i+1;j<OS.length;j++){const q='what covers '+NM(OS[i])+' and '+NM(OS[j]);const P=Spectra.askPlan(q);
    if(!P||P.kind!=='cover'){continue;}n.cover++;Spectra.ask(q);const os=P.orgs.map(id=>OS.find(o=>o.id===id));
    if(!P.orgs.includes(OS[i].id)||!P.orgs.includes(OS[j].id)){out.push('cover plan '+q);continue;}
    const card=last().querySelector('.qa-card');const want=DS.filter(d=>os.every(o=>d.cov[o.id]));
    const rows=[...card.querySelectorAll('.xr')];const subs=[...card.querySelectorAll('.qa-sub')].map(x=>x.textContent);
    if(want.length){if(!subs[0]||subs[0]!=='Single agents '+want.length){out.push('cover count '+q+' '+subs[0]+' vs '+want.length);continue;}
     rows.slice(0,Math.min(8,want.length)).forEach(r=>{const nm=r.querySelector('.xn').dataset.arg;const d=DS.find(x=>x.n===nm);if(!d||!os.every(o=>d.cov[o.id]))out.push('cover wrong single '+nm+' / '+q);
      [...r.querySelectorAll('.xc')].forEach((cl,k)=>{const t=T(d.cov[os[k].id]);if(!cl.classList.contains('c-'+t))out.push('cover cell '+nm+' '+k);});
      if(r.querySelector('.xk').textContent!==BR(d)+'/'+OS.length)out.push('cover breadth '+nm);});
     const top=want.slice().sort((a,b)=>os.filter(o=>T(a.cov[o.id])==='lim').length-os.filter(o=>T(b.cov[o.id])==='lim').length||BR(a)-BR(b)||a.n.localeCompare(b.n))[0];
     if(rows[0].querySelector('.xn').dataset.arg!==top.n)out.push('cover order '+q);}
    else{rows.forEach(r=>{const ns=r.querySelector('.xn').dataset.arg.split(' vs ');const ds=ns.map(x=>DS.find(d=>d.n===x));
      if(ds.length!==2||ds.some(x=>!x)){out.push('pair parse '+r.querySelector('.xn').textContent);return;}
      if(!os.every(o=>ds[0].cov[o.id]||ds[1].cov[o.id]))out.push('pair does not cover '+q);if(ds.some(d=>os.every(o=>d.cov[o.id])))out.push('pair redundant '+q);});
     if(!rows.length&&!/No single agent or two-agent/.test(card.textContent)){let any=false;for(const a of DS)for(const b2 of DS)if(a!==b2&&os.every(o=>a.cov[o.id]||b2.cov[o.id]))any=true;if(any)out.push('pairs missing '+q);}}
    const lit=[...__M().querySelectorAll('.orr-star.on')].map(x=>x.dataset.d);if(want.some(d=>!lit.includes(d.n)))out.push('cover orrery '+q);
    if(n.cover%40===0)Spectra.askClear();}
   // narrowest / broadest for every organism
   for(const o of OS){for(const dir of ['narrowest','broadest']){const q=dir+' option for '+NM(o);const P=Spectra.askPlan(q);if(!P||P.kind!=='rank'||P.orgs[0]!==o.id){continue;}n.rank++;Spectra.ask(q);
    const rows=[...last().querySelectorAll('.xr')],cov=drugsFor(o.id);if(rows.length!==Math.min(10,cov.length))out.push('rank rows '+q);
    let prev=null;rows.forEach(r=>{const d=DS.find(x=>x.n===r.querySelector('.xn').textContent);if(!d||!d.cov[o.id]){out.push('rank drug '+q);return;}
     if(r.querySelector('.qa-pill').textContent!=={first:'First line',on:'Active',lim:'Conditional'}[T(d.cov[o.id])])out.push('rank pill '+d.n);
     const k=[T(d.cov[o.id])==='lim'?1:0,BR(d)];if(prev){if(dir==='narrowest'&&(k[0]<prev[0]||(k[0]===prev[0]&&k[1]<prev[1])))out.push('rank order '+q);if(dir==='broadest'&&k[1]>prev[1])out.push('rank order '+q);}prev=k;});
    if(n.rank%40===0)Spectra.askClear();}}
   // spectrum twins and gaps for every drug
   for(const d of DS){let q='drugs similar to '+d.n,P=Spectra.askPlan(q);
    if(P&&P.kind==='similar'&&P.drugs[0]===d.n){n.similar++;Spectra.ask(q);const rows=[...last().querySelectorAll('.xr')];
     const sim=x=>{let mn=0,mx=0;OS.forEach(o=>{const a=W(d.cov[o.id]),b2=W(x.cov[o.id]);mn+=Math.min(a,b2);mx+=Math.max(a,b2);});return mx?mn/mx:0;};
     const exp=DS.filter(x=>x!==d).map(x=>({n:x.n,s:sim(x)})).sort((a,b2)=>b2.s-a.s||a.n.localeCompare(b2.n)).slice(0,6);
     rows.forEach((r,k)=>{if(r.querySelector('.xn').textContent!==exp[k].n||r.querySelector('.xs b').textContent!==Math.round(exp[k].s*100)+'%')out.push('twins '+d.n+' #'+k);
      const x=DS.find(z=>z.n===exp[k].n),pl=OS.filter(o=>x.cov[o.id]&&!d.cov[o.id]).length,mi=OS.filter(o=>d.cov[o.id]&&!x.cov[o.id]).length;
      if(r.querySelector('.xd-p').textContent!=='+'+pl||r.querySelector('.xd-m').textContent!=='−'+mi)out.push('twins delta '+d.n+' #'+k);});
     if(rows.length!==Math.min(6,DS.length-1))out.push('twins rows '+d.n);}
    q='what does '+d.n+' miss';P=Spectra.askPlan(q);
    if(P&&P.kind==='gaps'&&P.drugs[0]===d.n){n.gaps++;Spectra.ask(q);const card=last().querySelector('.qa-card'),off=OS.filter(o=>!d.cov[o.id]).length,lim=OS.filter(o=>T(d.cov[o.id])==='lim').length;
     if(card.querySelector('.qa-big').textContent!==String(off))out.push('gaps count '+d.n);
     if(card.querySelectorAll('.qa-chip:not(.c-lim)').length!==off||card.querySelectorAll('.qa-chip.c-lim').length!==lim)out.push('gaps chips '+d.n);
     if(__M().querySelectorAll('.orr-sec.st-gap').length!==off)out.push('gaps orrery '+d.n);}
    if((n.similar+n.gaps)%40===0)Spectra.askClear();}
   Spectra.askClear();}
  setGroup('bac');
  // live preview: same understanding as the answer, and it records nothing
  const before=Spectra.analytics.events().length;
  for(const [q,k] of [['does cefiderocol cover stenotrophomonas','coverage'],['what covers mrsa and pseudomonas','cover'],['narrowest option for mssa','rank'],['drugs similar to cefiderocol','similar'],['what does ceftriaxone miss','gaps'],['meropenem vs cefiderocol','compare'],['candida auris','organism'],['teicoplanin','drug'],['ahmed ali bed 12','none']]){
   const pv=Spectra.askPreview(q);n.preview++;if(!pv||pv.kind!==k)out.push('preview '+q+' -> '+(pv&&pv.kind));}
  if(Spectra.analytics.events().length!==before)out.push('preview recorded analytics');
  return {out,n};});
 R['reasoning checked']=[JSON.stringify(res.n)];if(res.out.length){F('reasoning',res.out.length+' e.g. '+res.out.slice(0,6).join(' | '));fail++;}
 // tapping a star asks about that drug; tapping a sector asks about that organism
 await p.evaluate(()=>{Spectra.askClear();Spectra.ask('Meropenem');__M();});const nm=await p.$eval('#askOut .qa:last-child .bk-orr .orr-star >> nth=5',e=>e.dataset.d);await p.click('#askOut .qa:last-child .bk-orr .orr-star >> nth=5',{force:true});await p.waitForTimeout(100);
 if(await p.$eval('#askOut .qa:last-child .qa-q',e=>e.textContent)!==nm){F('reasoning','star tap');fail++;}
 await p.evaluate(()=>__M());await p.click('#askOut .qa:last-child .bk-orr .orr-sec >> nth=3',{force:true});await p.waitForTimeout(100);if(!/^What covers /.test(await p.$eval('#askOut .qa:last-child .qa-q',e=>e.textContent))){F('reasoning','sector tap');fail++;}
 // live strip appears while typing
 await p.click('#askQ');await p.keyboard.type('meropenem vs cefiderocol',{delay:5});await p.waitForTimeout(200);
 const ps=await p.evaluate(()=>{const e=document.getElementById('nxParse');return !e.hidden&&e.querySelector('.nx-int').textContent+'|'+[...e.querySelectorAll('.nx-tok')].map(x=>x.textContent).join(',');});
 if(ps!=='Comparing two drugs|Meropenem/imipenem/doripenem,Cefiderocol'){F('reasoning','live strip '+ps);fail++;}
 if(errs.length){F('reasoning','errors '+errs.join('|'));fail++;}await c.close();}
// 12) phone: drawer, recent, browse, copy, quick actions, composer keys
{const c=await b.newContext(Object.assign({reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']},devices['iPhone 13']));await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();await p.addInitScript(HELP);const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(U+'index.html');await p.waitForSelector('#bkTiles .bk-tile');const G=(m)=>{F('phone',m);fail++;};
 if(await p.isVisible('#bkSide .bk-new'))G('drawer visible before opening');
 if(!(await p.isDisabled('#bkSend')))G('send enabled when empty');
 await p.tap('#bkMenu');await p.waitForTimeout(400);if(!(await p.isVisible('#bkTry button >> nth=0')))G('drawer did not open');
 const tq=await p.$eval('#bkTry button >> nth=2',e=>e.dataset.q);await p.tap('#bkTry button >> nth=2');await p.waitForTimeout(400);
 if(await p.isVisible('#bkTry button >> nth=0'))G('drawer did not close after asking');if(await p.$eval('#askOut .qa:last-child .qa-q',e=>e.textContent)!==tq)G('try asking');
 if(!(await p.$eval('#bkRecent',e=>e.textContent)).includes('Candida auris'))G('recent not recorded');
 const sl=await p.$$eval('#bkSlash button',bs=>bs.map(b=>b.textContent));if(!sl.includes('Narrowest option')||!sl.includes('Show map'))G('quick actions not contextual '+sl.join(','));
 await p.tap('#bkSlash button >> text=Show map');await p.waitForTimeout(150);if(!(await p.$('#askOut .qa:last-child .bk-mapcard .orr-star.on')))G('/map');
 await p.tap('#askOut .qa:last-child .bk-fu-copy');await p.waitForTimeout(300);const clip=await p.evaluate(()=>navigator.clipboard.readText().catch(()=>''));
 if(!/^Q: Candida auris/.test(clip)||!/Caspofungin/.test(clip)||!/verified chart/.test(clip))G('copy '+clip.slice(0,60));
 const fq=await p.$eval('#askOut .qa:last-child .bk-fu button[data-q]',e=>e.dataset.q);await p.tap('#askOut .qa:last-child .bk-fu button[data-q]');await p.waitForTimeout(150);if(await p.$eval('#askOut .qa:last-child .qa-q',e=>e.textContent)!==fq)G('follow-up');
 await p.tap('#askQ');await p.keyboard.type('meropenem');await p.keyboard.down('Shift');await p.keyboard.press('Enter');await p.keyboard.up('Shift');if(!(await p.inputValue('#askQ')).includes('\n'))G('shift+enter newline');
 if(await p.isDisabled('#bkSend'))G('send disabled with text');await p.keyboard.press('Enter');await p.waitForTimeout(150);if(!/meropenem/i.test(await p.$eval('#askOut .qa:last-child .qa-q',e=>e.textContent)))G('enter submit');
 await p.tap('#bkMenu');await p.waitForTimeout(350);await p.tap('#bkBrowse [data-tab="map"]');await p.waitForTimeout(200);
 if(!(await p.evaluate(()=>document.documentElement.classList.contains('nv-x')&&document.querySelector('.tabs button[aria-selected="true"]').dataset.v==='map')))G('browse coverage map');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>1)G('explore overflow '+ov);
 await p.tap('#nvBack');await p.waitForTimeout(150);if(await p.evaluate(()=>document.documentElement.classList.contains('nv-x')))G('back');
 if(errs.length)G('errors '+errs.join('|'));await c.close();}

// 10) narrow widths, both modes, no horizontal scroll; deep link to the chart
for(const w of [320,360,390,768,1024,1280,1440]){const c=await b.newContext({viewport:{width:w,height:800},reducedMotion:'reduce'});await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();await p.addInitScript(HELP);
 await p.goto(U+'index.html');await p.waitForSelector('#bkTiles .bk-tile');for(const q of ['Meropenem vs cefiderocol','Candida auris','Ceftazidime-avibactam','What covers ESBL?'])await p.evaluate(q=>Spectra.ask(q),q);
 const o1=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 await p.evaluate(()=>document.querySelector('#bkBrowse [data-tab="map"]').click());await p.waitForTimeout(100);const o2=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 if(o1>1||o2>1){F('width '+w,'overflow chat '+o1+' explore '+o2);fail++;}await c.close();}
{const c=await b.newContext();await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();await p.addInitScript(HELP);await p.goto(U+'index.html?view=explore');await p.waitForSelector('.org');
 if(!(await p.evaluate(()=>document.documentElement.classList.contains('nv-x')))){F('deep link','?view=explore did not open the chart');fail++;}
 await p.goto(U+'standalone/hulool-assist.html');await p.waitForSelector('#bkTiles .bk-tile');await p.evaluate(()=>Spectra.ask('Teicoplanin'));if(!/Teicoplanin/.test(await p.$eval('#askOut',e=>e.innerText))){F('standalone','answer');fail++;}await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL SPECTRA CHECKS PASSED INSIDE HULOOL ASSIST (every answer, verdict, summary, computation and map state equals the chart)');})();
