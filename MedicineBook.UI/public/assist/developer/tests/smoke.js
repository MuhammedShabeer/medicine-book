const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [n,o] of [['desk',{viewport:{width:1440,height:900}}],['phone',devices['iPhone 13']]]){
 const c=await b.newContext(o);await c.route(/fonts\./,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errs.push(n+' console: '+m.text())});
 await p.goto('http://127.0.0.1:8774/site/index.html');await p.waitForTimeout(1500);await p.screenshot({path:`shots/${n}-0.png`});
 const qs=['Vancomycin 1.5 g q12h 80 kg','Meropenem','Is linezolid restricted?','Omeprazole 300 mL','Does cefiderocol cover Stenotrophomonas?','How long is it stable?','Which medicines need ID approval?','asdfgh'];
 for(let i=0;i<qs.length;i++){await p.evaluate(q=>Assist.ask(q),qs[i]);await p.waitForTimeout(900);
  const info=await p.evaluate(()=>{const a=[...document.querySelectorAll('#askOut .qa')].pop();return a.className+' | '+(a.querySelector('.as-badge,.qa-card h3')||{textContent:''}).textContent.slice(0,60)+' | hosts '+a.querySelectorAll('.ax-host').length+' tabs '+a.querySelectorAll('.as-tab').length});
  console.log(n,qs[i],'=>',info);await p.screenshot({path:`shots/${n}-${i+1}.png`});}
 await p.click('#askQ');await p.keyboard.type('mero',{delay:20});await p.waitForTimeout(300);await p.screenshot({path:`shots/${n}-strip.png`});
 await c.close();}
console.log(errs.join('\n')||'no errors');await b.close();})();
