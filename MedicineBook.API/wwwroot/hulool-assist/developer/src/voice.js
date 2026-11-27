/* Hulool 360° Assist — voice search.
   Tap the microphone, ask the question aloud, and the words appear in the search box for checking before they are sent
   (a misheard medicine name is never searched silently). Uses the browser's own speech recognition (Web Speech API):
   Chrome / Edge / Android and Safari on iPhone, iPad and Mac. Where it is not available the microphone is not shown.
   Privacy: the browser's speech service converts speech to text (on Chrome this is Google's service, on Apple devices Apple's,
   or on the device itself where supported), so a one-time note asks users not to say patient names or numbers.
   Analytics record only that voice was used and whether it worked, never what was said. */
(function(){
"use strict";
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var inp=document.getElementById("askQ"),send=document.getElementById("bkSend");
if(!inp||!send)return;
function track(n,p){try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.track)Spectra.analytics.track(n,p||{});}catch(e){}}
function get(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function put(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var MIC='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
var STOP='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>';
var btn=document.createElement("button");btn.type="button";btn.className="bk-mic";btn.id="bkMic";btn.setAttribute("aria-label","Ask by voice");btn.title="Ask by voice";btn.innerHTML=MIC;
var note=document.createElement("div");note.className="vc-note";note.id="vcNote";note.hidden=true;note.setAttribute("aria-live","polite");
send.parentNode.insertBefore(btn,send);
var box=document.getElementById("askForm");box.insertBefore(note,box.firstChild);
/* inside a native Hulool app (Android WebView / iOS WKWebView have no browser speech recognition) the app can supply its own:
   window.HuloolNativeVoice={start:function(){…}} — the app listens with the phone's speech service, then calls
   Voice.receive("heard text") or Voice.fail("no-speech"). The same review step follows. */
var NATIVE=function(){return window.HuloolNativeVoice&&typeof window.HuloolNativeVoice.start==="function"?window.HuloolNativeVoice:null;};
if(!SR&&!NATIVE()){btn.hidden=true;btn.setAttribute("data-unsupported","1");
 window.Voice={supported:false};
 var tries=0,iv=setInterval(function(){if(NATIVE()){clearInterval(iv);boot();}else if(++tries>20)clearInterval(iv);},250);
 return;}
boot();
function boot(){btn.hidden=false;btn.removeAttribute("data-unsupported");
var rec=null,on=false,finalText="",placeholder=inp.getAttribute("placeholder"),gotAny=false;
function say(html,kind){note.innerHTML=html;note.className="vc-note"+(kind?" vc-"+kind:"");note.hidden=!html;}
function setOn(v){on=v;btn.classList.toggle("on",v);btn.innerHTML=v?STOP:MIC;btn.setAttribute("aria-label",v?"Stop listening":"Ask by voice");btn.setAttribute("aria-pressed",v?"true":"false");
 inp.setAttribute("placeholder",v?"Listening… ask your question":placeholder);}
function fire(){try{inp.dispatchEvent(new Event("input",{bubbles:true}));}catch(e){}}
var MSG={"not-allowed":"The microphone is blocked. Allow the microphone for this page in the browser settings, then tap the microphone again.",
 "service-not-allowed":"Voice is switched off in this browser. Type the question instead, or use Chrome, Edge or Safari.",
 "no-speech":"Nothing was heard. Tap the microphone and speak after the tone.",
 "audio-capture":"No microphone was found on this device.",
 "network":"Voice needs an internet connection in this browser. Type the question instead.",
 "language-not-supported":"English voice recognition is not available in this browser."};
function start(){
 rec=new SR();rec.lang=/^en/i.test(navigator.language||"")?navigator.language:"en-US";rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
 finalText="";gotAny=false;
 rec.onstart=function(){setOn(true);say("Listening… ask your question, then pause.","live");};
 rec.onresult=function(e){var interim="";for(var i=e.resultIndex;i<e.results.length;i++){var t=e.results[i][0].transcript;if(e.results[i].isFinal)finalText+=t;else interim+=t;}
  gotAny=true;inp.value=(finalText+interim).replace(/\s+/g," ").trim();fire();};
 rec.onerror=function(e){fail(e.error);};
 rec.onend=function(){finish(finalText||inp.value);};
 try{rec.start();}catch(x){say("Voice could not start. Tap the microphone again.","err");setOn(false);}}
function fail(code){track("assist_voice",{result:"error",code:String(code||"unknown").slice(0,24)});
 /* a file opened from a phone's file viewer or a chat app's preview cannot be given the microphone: say so plainly */
 if((code==="not-allowed"||code==="service-not-allowed")&&(location.protocol==="file:"||!window.isSecureContext||!/^https?:$/.test(location.protocol))){say("This viewer doesn’t allow the microphone. Open Hulool 360° in Chrome or Safari from its https:// web address, then tap the microphone and choose Allow.","err");setOn(false);return;}
 say(MSG[code]||"Voice did not work this time. Tap the microphone to try again.","err");setOn(false);}
function finish(t0){setOn(false);var t=String(t0||"").replace(/\s+/g," ").trim();if(!t){if(!/vc-err/.test(note.className))say("");return;}
  /* medicine names split by the speech service are joined and checked against the data, then shown for review */
  var U=window.Understand?Understand.fix(t,{voice:true}):{q:t,changes:[]},shown=U.changes.length?U.spelt.replace(/\s{2,}/g," ").trim():t;
  inp.value=shown;fire();try{inp.focus();inp.setSelectionRange(shown.length,shown.length);}catch(x){}
  say('Heard: “'+esc(t)+'”'+(shown!==t?' → <b>'+esc(shown)+'</b>':'')+'. Check it, then press <b>Enter</b> or the arrow to ask.',"ok");
  track("assist_voice",{result:"ok",corrected:shown!==t});}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function listen(){var N=NATIVE();if(N){finalText="";setOn(true);say("Listening… ask your question, then pause.","live");try{N.start();}catch(x){fail("unknown");}return;}start();}
function begin(){if(get("hulool_voice_ok")==="1"){listen();return;}
 say('<p><b>Voice search.</b> Your speech is turned into text by this browser’s speech service. Do not say patient names, MRNs or other identifiers.</p><p><button type="button" class="vc-go">Start voice search</button> <button type="button" class="vc-no">Not now</button></p>',"ask");
 note.querySelector(".vc-go").addEventListener("click",function(){put("hulool_voice_ok","1");say("");listen();});
 note.querySelector(".vc-no").addEventListener("click",function(){say("");btn.focus();});
 note.querySelector(".vc-go").focus();}
btn.addEventListener("click",function(){if(on){var N=NATIVE();try{if(N){if(N.stop)N.stop();setOn(false);say("");}else rec.stop();}catch(x){}return;}begin();});
/* sending, clearing or typing hides the voice note */
document.addEventListener("assist:answer",function(){if(!on)say("");});document.addEventListener("spectra:answer",function(){if(!on)say("");});
inp.addEventListener("keydown",function(e){if(!on&&/vc-ok|vc-err/.test(note.className)&&e.key!=="Enter")say("");});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&on){try{rec&&rec.abort();var N=NATIVE();if(N&&N.stop)N.stop();}catch(x){}setOn(false);say("");}});
window.Voice={supported:true,native:!!NATIVE(),start:begin,stop:function(){try{rec&&rec.stop();}catch(x){}},
 /* for a native app: interim text while listening, then the final text or an error code */
 partial:function(t){if(on){inp.value=String(t||"");fire();}},receive:function(t){finish(t);},fail:fail};
}
})();
