// The same Calculate flow inside a sandboxed frame (scripts allowed, forms NOT allowed), as in a preview or a locked-down app frame
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
(async()=>{const html=fs.readFileSync('site/standalone/hulool-assist.html','utf8');const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'qp-'));fs.writeFileSync(path.join(dir,'f.html'),'<!doctype html><body style="margin:0"><iframe sandbox="allow-scripts" style="width:1200px;height:900px;border:0" srcdoc="'+esc(html)+'"></iframe>');
const b=await chromium.launch();let fail=0;
for(const how of ['click','enter']){const p=await b.newPage({viewport:{width:1220,height:920}});await p.goto('file://'+path.join(dir,'f.html'));await p.waitForTimeout(1500);const F=p.frames()[1];
 // 1) full monograph quick prep
 await F.evaluate(()=>Admixa.open('meropenem-500-mg-1000-mg'));await p.waitForTimeout(200);
 const host=await F.evaluateHandle(()=>[...document.querySelectorAll('.ax-host')].pop());const form=await host.evaluateHandle(h=>h.shadowRoot.querySelector('[data-qp]'));
 const el=async k=>(await form.evaluateHandle((f,k)=>f.elements[k],k)).asElement();
 await (await el('dose')).fill('1000');await (await el('wt')).fill('58');await (await el('tau')).selectOption('8');await (await el('crcl')).fill('164');
 if(how==='click')await (await form.evaluateHandle(f=>f.querySelector('button[type=submit]'))).asElement().click();else{await (await el('crcl')).press('Enter');}
 await p.waitForTimeout(250);const out=await host.evaluate(h=>h.shadowRoot.querySelector('#qpOut').textContent.replace(/\s+/g,' '));
 const ok1=/1000 mg every 8 h/.test(out)&&/safe range/.test(out)&&/CrCl 164/.test(out);console.log(how,'monograph quick prep:',ok1?'OK':'FAIL '+out.slice(0,120));if(!ok1)fail++;
 // 2) quick form under an answer, and the refine form of a plan
 await F.evaluate(()=>Assist.ask('meropenem dose'));await p.waitForTimeout(150);
 const q=await F.evaluateHandle(()=>[...document.querySelectorAll('.ax-quick')].pop());const qf=await q.evaluateHandle(h=>h.shadowRoot.querySelector('[data-qp]'));
 await (await qf.evaluateHandle(f=>f.elements.dose)).asElement().fill('2000');await (await qf.evaluateHandle(f=>f.elements.tau)).asElement().selectOption('8');
 await (await qf.evaluateHandle(f=>f.querySelector('button[type=submit]'))).asElement().click();await p.waitForTimeout(200);
 const o2=await q.evaluate(h=>h.shadowRoot.querySelector('#qpOut').textContent);const ok2=/2000 mg every 8 h/.test(o2.replace(/\s+/g,' '));console.log(how,'answer quick form:',ok2?'OK':'FAIL');if(!ok2)fail++;
 await F.evaluate(()=>Assist.ask('Vancomycin 1.5 g q12h 80 kg'));await p.waitForTimeout(150);
 const v=await F.evaluateHandle(()=>[...document.querySelectorAll('#askOut .qa')].pop().querySelector('.ax-host'));const vf=await v.evaluateHandle(h=>h.shadowRoot.querySelector('[data-refine]'));
 await (await vf.evaluateHandle(f=>f.elements.crcl)).asElement().fill('30');await (await vf.evaluateHandle(f=>f.querySelector('button[type=submit]'))).asElement().click();await p.waitForTimeout(200);
 const o3=await v.evaluate(h=>{const f=h.shadowRoot.querySelector('[data-refine]');return f&&f.elements.crcl.value;});const ok3=o3==='30';console.log(how,'refine form:',ok3?'OK':'FAIL '+o3);if(!ok3)fail++;await p.close();}
await b.close();console.log(fail?'FAIL '+fail:'ALL CALCULATE BUTTONS WORK IN A SANDBOXED FRAME (click and Enter)');})();
