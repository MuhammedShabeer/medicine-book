// Every suggestion shown while typing can be tapped and gives the expected answer; the chart search drop-down items can be tapped.
// Usage: node qa-picks.js <path to standalone/spectra.html>
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const src=path.resolve(process.argv[2]||'../standalone/spectra.html');const html=fs.readFileSync(src,'utf8');
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spx-'));fs.writeFileSync(path.join(dir,'frame.html'),'<!doctype html><body style="margin:0"><iframe sandbox="allow-scripts" style="width:390px;height:844px;border:0" srcdoc="'+esc(html)+'"></iframe>');
const CASES=[['trep',0,'Treponema pallidum',/Treponema pallidum/],['amox',1,'Amoxicillin-clavulanate',/^Amoxicillin-clavulanate$/],['amox',0,'Amoxicillin/ampicillin',/^Amoxicillin\/ampicillin$/],
 ['does cefiderocol cover stenotrophomonas',1,'Does Cefiderocol cover Stenotrophomonas maltophilia?',/Cefiderocol.*Stenotrophomonas/],['meropenem vs cefiderocol',1,'Meropenem/imipenem/doripenem vs Cefiderocol',/vs/],
 ['narrowest option for mssa',0,'Narrowest option for Staph aureus (MSSA)',/Narrowest effective agents/],['similar to vancomycin',0,'Drugs similar to Vancomycin/daptomycin',/Spectrum twins of Vancomycin/],['what does ceftriaxone miss',0,'What does Ceftriaxone/cefotaxime miss?',/What Ceftriaxone\/cefotaxime misses/],
 ['candida auris',0,'Candida auris',/Candida auris/],['tazocin for e coli',0,null,/Piperacillin-tazobactam/]];
(async()=>{const b=await chromium.launch();let fail=0;
for(const [label,url,frame] of [['direct','file://'+src,0],['sandboxed','file://'+path.join(dir,'frame.html'),1]])for(const [dn,dev] of [['phone',devices['iPhone 13']],['android',devices['Pixel 7']],['pc',{viewport:{width:1366,height:850}}]]){
 const c=await b.newContext(dev);await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url);await p.waitForTimeout(1200);const F=frame?p.frames()[1]:p.mainFrame();const bad=[];const touch=!!dev.hasTouch;
 for(const [typed,k,q,re] of CASES){await F.click('#askQ');await F.fill('#askQ','');await F.type('#askQ',typed,{delay:5});await p.waitForTimeout(250);
  const picks=await F.$$('#nxParse .nx-pick');if(picks.length<=k){bad.push(typed+': only '+picks.length+' tappable');continue;}
  const sel='#nxParse .nx-pick >> nth='+k;if(touch)await F.tap(sel);else await F.click(sel);await p.waitForTimeout(300);
  const art=await F.$eval('#askOut .qa:last-child',e=>({q:e.querySelector('.qa-q').textContent,h:[...e.querySelectorAll('.qa-card h3')].map(x=>x.textContent).join(' | ')})).catch(()=>null);
  if(!art){bad.push(typed+': no answer');continue;}if(q&&art.q!==q)bad.push(typed+': asked "'+art.q+'"');if(!re.test(art.h))bad.push(typed+': answer "'+art.h+'"');}
 // chart search drop-down: every visible option can be chosen by tapping
 await F.evaluate(()=>document.querySelector('#bkBrowse [data-tab="bug"]').click());await p.waitForTimeout(200);
 for(const [typed,k] of [['cand',1],['cand',3],['cef',2],['strep',0]]){await F.click('#gs');await F.fill('#gs','');await F.type('#gs',typed,{delay:5});await p.waitForTimeout(350);
  const opts=await F.$$eval('#gres [role=option]',a=>a.map(x=>x.querySelector('b').textContent));if(opts.length<=k){bad.push('chart search '+typed+': '+opts.length+' options');continue;}
  const sel='#gres [role=option] >> nth='+k;if(touch)await F.tap(sel);else await F.click(sel);await p.waitForTimeout(300);
  const shown=await F.evaluate(()=>{const v=document.querySelector('.tabs button[aria-selected="true"]').dataset.v;if(v==='drug')return curDrug;const o=ORGS().find(o=>o.id===curOrg);return o?(typeof orgName==='function'&&grp==='bac'?orgName(o):o.n):null;});
  if(!shown||opts[k].indexOf(shown)<0&&shown.indexOf(opts[k])<0)bad.push('chart search '+typed+' #'+k+': chose "'+opts[k]+'" but shows "'+shown+'"');}
 if(errs.length)bad.push('errors '+errs.join('|'));console.log(label+' / '+dn+': '+(bad.length?'FAIL\n  '+bad.join('\n  '):'ok'));if(bad.length)fail++;await c.close();}
await b.close();console.log(fail?'FAIL':'ALL SUGGESTIONS AND DROP-DOWN ITEMS CAN BE CHOSEN (direct and sandboxed, phone and PC)');process.exit(fail?1:0);})();
