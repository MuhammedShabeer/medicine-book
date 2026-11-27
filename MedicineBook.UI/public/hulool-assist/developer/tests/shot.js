const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const qs=['Does cefiderocol cover Stenotrophomonas?','What covers E. coli, Bacteroides and Enterococcus?','Meropenem','Candida auris'];
for(const [n,o] of [['desk',{viewport:{width:1440,height:900}}],['phone',devices['iPhone 13']]]){
 const c=await b.newContext(o);const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text())});
 await p.goto('http://127.0.0.1:8773/site/index.html');await p.waitForTimeout(1500);await p.screenshot({path:`shots/${n}-0.png`});
 await p.click('#askQ');await p.keyboard.type('narrowest option for mssa',{delay:15});await p.waitForTimeout(250);await p.screenshot({path:`shots/${n}-parse.png`});await p.keyboard.press('Enter');await p.waitForTimeout(900);await p.screenshot({path:`shots/${n}-rank.png`});
 for(let i=0;i<qs.length;i++){await p.evaluate(q=>Spectra.ask(q),qs[i]);await p.waitForTimeout(900);await p.screenshot({path:`shots/${n}-${i+1}.png`});}
 await p.click('#askOut .qa:last-child .bk-fu-map');await p.waitForTimeout(900);await p.screenshot({path:`shots/${n}-map.png`});
 if(n==='phone'){await p.click('#bkMenu');await p.waitForTimeout(500);await p.screenshot({path:`shots/${n}-menu.png`});await p.click('#bkScrim',{position:{x:360,y:400}});}
 await p.evaluate(()=>{document.getElementById('thm').click()});await p.waitForTimeout(300);await p.screenshot({path:`shots/${n}-dark.png`});
 await c.close();}
console.log(errs.join('\n')||'no errors');await b.close();})();
