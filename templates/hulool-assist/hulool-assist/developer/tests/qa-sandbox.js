// The question box must work where HTML form submission is blocked (sandboxed previews, locked-down app frames).
// Usage: node qa-sandbox.js <path to standalone/spectra.html>
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const src=path.resolve(process.argv[2]||'../standalone/spectra.html');const html=fs.readFileSync(src,'utf8');
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'spx-'));fs.writeFileSync(path.join(dir,'frame.html'),'<!doctype html><body style="margin:0"><iframe sandbox="allow-scripts" style="width:390px;height:800px;border:0" srcdoc="'+esc(html)+'"></iframe>');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [label,url,frame] of [['direct','file://'+src,0],['sandboxed frame','file://'+path.join(dir,'frame.html'),1]])for(const [dn,dev] of [['phone',devices['iPhone 13']],['pc',{viewport:{width:1366,height:850}}]]){
 const c=await b.newContext(dev);await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url);await p.waitForTimeout(1200);const F=frame?p.frames()[1]:p.mainFrame();const n=()=>F.$$eval('#askOut .qa',a=>a.length);const bad=[];
 await F.click('#askQ');await F.type('#askQ','meropenem');await p.keyboard.press('Enter');await p.waitForTimeout(300);if(await n()!==1)bad.push('Enter');
 await F.type('#askQ','candida auris');await F.click('#bkSend');await p.waitForTimeout(300);if(await n()!==2)bad.push('send button');
 await F.type('#askQ','teicoplanin');await p.keyboard.down('Shift');await p.keyboard.press('Enter');await p.keyboard.up('Shift');if(!(await F.inputValue('#askQ')).includes('\n'))bad.push('Shift+Enter');
 await p.keyboard.press('Enter');await p.waitForTimeout(300);if(await n()!==3)bad.push('Enter after new line');
 await F.click('#bkSlash button >> nth=0');await p.waitForTimeout(300);if(await n()!==4)bad.push('quick action');
 await F.evaluate(()=>document.querySelector('#bkBrowse [data-tab="drug"]').click());await F.click('#gs');await F.type('#gs','cefid');await p.waitForTimeout(400);await p.keyboard.press('Enter');await p.waitForTimeout(300);
 if(await F.evaluate(()=>curDrug)!=='Cefiderocol')bad.push('chart search');
 await F.evaluate(()=>document.getElementById('nvBack').click());await p.waitForTimeout(200);await F.click('#askQ');await F.type('#askQ','amox');await p.waitForTimeout(300);
 const picks=await F.$$eval('#nxParse .nx-pick',a=>a.map(x=>x.textContent));if(picks.length<2)bad.push('suggestions not tappable '+picks.join(','));
 else{await F.click('#nxParse .nx-pick >> nth=0');await p.waitForTimeout(300);const h=await F.$eval('#askOut .qa:last-child .qa-card h3',e=>e.textContent);if(h!==picks[0])bad.push('suggestion tap -> '+h);}
 await F.type('#askQ','amox');await p.keyboard.press('Enter');await p.waitForTimeout(300);if(!/Which one did you mean/.test(await F.$eval('#askOut .qa:last-child',e=>e.textContent)))bad.push('partial word + Enter');
 if(errs.length)bad.push('errors '+errs.join('|'));console.log(label+' / '+dn+': '+(bad.length?'FAIL '+bad.join(', '):'ok'));if(bad.length)fail++;await c.close();}
await b.close();console.log(fail?'FAIL':'ALL SEARCH AND QUESTION-BOX CHECKS PASSED (direct and sandboxed)');process.exit(fail?1:0);})();
