/* Hulool 360° Assist — voice search on all three builds, with a simulated speech service (the browser API is replaced by a stub
   that "hears" a fixed sentence), plus a browser without speech recognition. */
const {chromium}=require('playwright');const R={};let fail=0;const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const STUB=`window.__heard=[];window.__err=null;
class FakeSR{constructor(){this.lang='';}start(){window.__srStarted=(window.__srStarted||0)+1;const me=this;setTimeout(()=>{me.onstart&&me.onstart();
 if(window.__err){me.onerror&&me.onerror({error:window.__err});me.onend&&me.onend();return;}
 const t=window.__heard.shift()||'';const w=t.split(' ');const half=w.slice(0,Math.ceil(w.length/2)).join(' ');
 me.onresult&&me.onresult({resultIndex:0,results:[Object.assign([{transcript:half}],{isFinal:false})]});
 setTimeout(()=>{me.onresult&&me.onresult({resultIndex:0,results:[Object.assign([{transcript:t}],{isFinal:true})]});me.onend&&me.onend();},60);},30);}
 stop(){}abort(){}}
window.webkitSpeechRecognition=FakeSR;window.SpeechRecognition=FakeSR;`;
const HEAR=[
 ['vancomycin dilution for a child','vancomycin dilution for a child','admixa'],
 ['safe tri axon stability','ceftriaxone stability','admixa'],
 ['van co mycin lock','vancomycin lock','admixa'],
 ['mero penem cover pseudomonas','meropenem cover pseudomonas','spectra'],
 ['can I crush amlo dipine','can I crush amlodipine','enteral'],
 ['is line zolid restricted','is linezolid restricted','restrictions'],
 ['penicillin allergy can I give cef azolin','penicillin allergy can I give cefazolin','allergy'],
 ['omeprazole suspension','omeprazole suspension','magistral']];
(async()=>{const b=await chromium.launch();
for(const url of ['site/index.html','site/index-csp.html','site/standalone/hulool-assist.html']){const k=url;
 /* 1. no speech recognition in this browser: no microphone */
 {const c=await b.newContext();await c.addInitScript('window.webkitSpeechRecognition=undefined;window.SpeechRecognition=undefined;');
  const p=await c.newPage();await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Voice,null,{timeout:20000});
  const v=await p.evaluate(()=>({sup:Voice.supported,hidden:document.getElementById('bkMic').hidden}));if(v.sup||!v.hidden)F(k,'mic shown without speech support '+JSON.stringify(v));await c.close();}
 /* 1b. native app (WebView without speech recognition) supplies its own voice: the microphone appears and the same review follows */
 {const c=await b.newContext();await c.addInitScript('window.webkitSpeechRecognition=undefined;window.SpeechRecognition=undefined;try{localStorage.setItem("hulool_voice_ok","1")}catch(e){}');
  const p=await c.newPage();await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Voice,null,{timeout:20000});
  await p.evaluate(()=>{window.__nat=0;window.HuloolNativeVoice={start:function(){window.__nat++;}};});await p.waitForTimeout(700);
  if(!(await p.isVisible('#bkMic')))F(k,'native: mic not shown');else{await p.click('#bkMic');await p.waitForTimeout(100);
   if(await p.evaluate(()=>window.__nat)!==1)F(k,'native start not called');
   await p.evaluate(()=>{Voice.partial('van co');Voice.receive('van co mycin lock');});await p.waitForTimeout(100);
   const v=await p.evaluate(()=>({v:document.getElementById('askQ').value,n:document.getElementById('vcNote').textContent,on:document.getElementById('bkMic').classList.contains('on')}));
   if(v.v!=='vancomycin lock'||!/Check it/.test(v.n)||v.on)F(k,'native receive '+JSON.stringify(v));
   await p.click('#bkMic');await p.evaluate(()=>Voice.fail('no-speech'));const e=await p.$eval('#vcNote',x=>x.textContent);if(!/Nothing was heard/.test(e))F(k,'native fail '+e);}
  await c.close();}
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.addInitScript(STUB);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Voice&&window.Understand,null,{timeout:20000});await p.waitForTimeout(500);
 if(!(await p.isVisible('#bkMic')))F(k,'mic not visible');
 /* 2. first use: privacy note, nothing starts until accepted; "Not now" starts nothing */
 await p.evaluate(()=>window.__heard.push('vancomycin'));await p.click('#bkMic');await p.waitForTimeout(150);
 const n1=await p.$eval('#vcNote',e=>({h:e.hidden,t:e.textContent}));if(n1.h||!/Do not say patient names/.test(n1.t))F(k,'privacy note missing');
 if(await p.evaluate(()=>window.__srStarted||0))F(k,'listening started before consent');
 await p.click('#vcNote .vc-no');if(await p.evaluate(()=>window.__srStarted||0))F(k,'"Not now" started listening');
 await p.click('#bkMic');await p.click('#vcNote .vc-go');await p.waitForTimeout(300);
 if((await p.evaluate(()=>window.__srStarted||0))!==1)F(k,'consent did not start listening');
 /* 3. each sentence: text appears for review (not sent), split names joined, Enter sends to the right module */
 for(const [heard,want,mod] of HEAR){await p.fill('#askQ','');await p.evaluate(h=>window.__heard.push(h),heard);
  await p.click('#bkMic');await p.waitForTimeout(350);
  const st=await p.evaluate(()=>({v:document.getElementById('askQ').value,note:document.getElementById('vcNote').textContent,n:document.querySelectorAll('#askOut .qa').length,on:document.getElementById('bkMic').classList.contains('on')}));
  if(st.v.toLowerCase()!==want.toLowerCase())F(k,'heard "'+heard+'" -> box "'+st.v+'" (expected "'+want+'")');
  if(!/Check it, then press Enter/.test(st.note))F(k,'review note missing for '+heard);if(st.on)F(k,'still listening after end');
  const before=st.n;await p.focus('#askQ');await p.keyboard.press('Enter');await p.waitForTimeout(500);
  const after=await p.evaluate(()=>{const a=document.querySelectorAll('#askOut .qa');return {n:a.length,m:Assist.last()&&Assist.last().m};});
  const routed=await p.evaluate(q=>Assist.decide(q).m,st.v);
  if(after.n!==before+1)F(k,'Enter did not send '+heard);if(routed!==mod)F(k,'"'+st.v+'" routed to '+routed+' (expected '+mod+')');}
 /* 3b. ordinary spoken sentences are never changed by voice joining */
 const SAME=["how do I prepare vancomycin for a child","what is the maximum concentration of meropenem","can I crush the tablet and give it through the tube","is piperacillin tazobactam compatible with vancomycin","patient has penicillin allergy with rash can I give cefazolin","how long is ampicillin stable in the fridge","calculate creatinine clearance for a seventy year old man","heparin lock for central line","which medicines need protection from light","can metformin be split in half","red man syndrome with vancomycin","dose for a child of ten kilos","sodium chloride zero point nine percent","five percent dextrose in water","folic acid","folinic acid rescue","blood level of gentamicin","flush the line with saline","peripheral line or central line","give over one hour"];
 const ch=await p.evaluate(S=>S.filter(s=>Understand.fix(s,{voice:true}).changes.length).map(s=>s+' => '+Understand.fix(s,{voice:true}).spelt),SAME);ch.forEach(x=>F(k,'voice changed a correct sentence: '+x));
 /* 4. errors give a plain message and stop listening */
 for(const [code,re] of [['not-allowed',/microphone is blocked/],['no-speech',/Nothing was heard/],['network',/internet connection/]]){
  await p.evaluate(c=>window.__err=c,code);await p.click('#bkMic');await p.waitForTimeout(200);
  const e=await p.evaluate(()=>({t:document.getElementById('vcNote').textContent,on:document.getElementById('bkMic').classList.contains('on')}));
  if(!re.test(e.t)||e.on)F(k,'error '+code+' -> '+JSON.stringify(e));}
 await p.evaluate(()=>window.__err=null);
 /* 5. analytics: voice use counted, nothing said is stored */
 const ev=await p.evaluate(()=>Spectra.analytics.events().filter(e=>e.name==='assist_voice').map(e=>e.props));
 if(ev.length<8)F(k,'voice events '+ev.length);if(JSON.stringify(ev).match(/tri axon|mycin|penem|zolid|dipine|azolin|suspension/i))F(k,'speech text stored in analytics '+JSON.stringify(ev));
 /* 6. phone: microphone and send fit beside the box */
 await p.setViewportSize({width:375,height:740});await p.waitForTimeout(200);
 const ph=await p.evaluate(()=>{const m=document.getElementById('bkMic').getBoundingClientRect(),s=document.getElementById('bkSend').getBoundingClientRect(),q=document.getElementById('askQ').getBoundingClientRect();return {mr:m.right,sl:s.left,sr:s.right,qw:q.width,vw:innerWidth,sw:document.documentElement.scrollWidth};});
 if(ph.mr>ph.sl||ph.sr>ph.vw||ph.qw<150||ph.sw>ph.vw)F(k,'phone layout '+JSON.stringify(ph));
 if(url==='site/index.html')await p.screenshot({path:'/tmp/claude-0/-home-claude/208383c1-d62b-5fad-bd16-b70d78732fbb/scratchpad/voice-phone.png'});
 if(errs.length)F(k,'page errors '+errs.join(' | '));await c.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL VOICE CHECKS PASSED (consent note, review before sending, split names joined, errors, privacy, phone)');})();
