/* Hulool Assist — Admixa module glue. Each Admixa answer is drawn by Admixa AI's own renderers inside a
   shadow root that carries Admixa's stylesheet, so the cards look exactly as in Admixa AI. */
(function(){
"use strict";
if(!window.AdmixaUI||!window.AdmixaEngine)return;
/* Dose calculators added by an administrator (monograph field "calc"): turned into planner and dose-check entries
   with the same structure as the built-in 30, so the card, plan and dose check look and work identically. */
function syncCalc(){var E=AdmixaEngine,D=E.PREP.D,PM=E.NLU.PREPMAP;
 for(var i=D.length-1;i>=0;i--)if(D[i].custom){delete E.SAFE[D[i].id];D.splice(i,1);}
 Object.keys(PM).forEach(function(k){if(String(PM[k]).indexOf("adm:")===0)delete PM[k];});
 E.DATA.forEach(function(d){var c=d.calc;if(!c||!c.on||PM[d.id])return;var p=calcEntry(d);D.push(p);PM[d.id]=p.id;var S=calcSafe(c);if(S)E.SAFE[p.id]=S;});}
function calcEntry(d){var c=d.calc,b=(c.bags||[]).filter(function(x){return x[0]!=null;}).map(function(x){return [+x[0],+x[1]];}).sort(function(a,b){return a[0]-b[0];}),last=(c.bags||[]).filter(function(x){return x[0]==null;})[0];
 b.push([1e9,last?+last[1]:(b.length?b[b.length-1][1]:100)]);
 return {id:"adm:"+d.id,custom:true,name:d.name,vials:c.vials.map(function(v){return {mg:+v[0],add:+v[1],conc:+v[0]/+v[2],vol:+v[2],dil:v[3]||""};}).sort(function(a,b){return b.mg-a.mg;}),
  bags:b,max:c.max||null,min:c.min||null,diluents:d.diluents||"",time:function(){return c.time;},stab:{rt:c.rt==null?null:c.rt,fr:c.fr==null?null:c.fr},stabTxt:d.stability||"",range:[c.lo,c.hi],notes:c.note?[c.note]:undefined};}
function calcSafe(c){var S={},any=false;
 if(c.dlo!=null&&c.dhi!=null&&c.dmax!=null){S.dose=[c.dlo,c.dhi,c.dmax];any=true;}
 if(c.daymax!=null){S.day=[c.daymax,c.daymax];any=true;}
 if(c.klo!=null&&c.khi!=null&&c.kmax!=null){S.kg=[c.klo,c.khi,c.kmax];any=true;}
 if(c.kdaymax!=null){S.kgDay=[c.kdaymax];any=true;}
 if(c.renal!=null){S.renal=c.renal;any=true;}if(c.tdm){S.tdm=true;any=true;}
 if(!any)return null;S.src=c.src||"";return S;}
syncCalc();
var AX=AdmixaUI.make(AdmixaEngine.DATA);
var FIX=".rn-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:10px 0 6px}.rn-head b{font-size:17px}.rn-head span{font-size:12px;opacity:.75}.rn-at{margin:10px 0 6px;font-size:14px}.rn-regs{display:grid;gap:8px}.rn-reg{padding:10px 12px;border-radius:14px;border:1px solid rgba(249,115,22,.35);background:rgba(249,115,22,.06)}.rn-lab{margin:0 0 4px;font-size:12.5px;font-weight:600;opacity:.85}.rn-dose{margin:2px 0;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline}.rn-dose b{font-size:15px}.rn-band{font-size:12px;padding:2px 8px;border-radius:999px;background:rgba(249,115,22,.18)}.rn-edge{font-size:12px;opacity:.8;margin:4px 0}.rn-by{margin:4px 0 0}.rn-src{display:inline-block;font-size:11.5px;padding:2px 8px;border-radius:6px;border:1px solid rgba(148,163,184,.4);opacity:.9}.rn-all summary,.rn-refs summary{cursor:pointer;font-size:12.5px;font-weight:600;margin-top:6px}.rn-all table{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:4px}.rn-all td{padding:4px 6px;border-top:1px solid rgba(148,163,184,.25);vertical-align:top}.rn-all tr.on td{background:rgba(249,115,22,.15);font-weight:600}.rn-refs{margin-top:10px}.rn-ref{margin:8px 0;padding-left:10px;border-left:2px solid rgba(148,163,184,.4)}.rn-ref p{margin:4px 0 0;font-size:13px;line-height:1.45}.rn-ver{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;font-size:12px}.rn-ver span{padding:3px 9px;border-radius:999px}.rn-ver .pend{background:rgba(234,179,8,.15)}.rn-ver .ok{background:rgba(16,185,129,.18)}.rn select{font:inherit;width:100%;padding:8px;border-radius:10px;border:1px solid rgba(148,163,184,.45);background:transparent;color:inherit}.rn select option{color:#111}.rn-mode button[aria-pressed=true]{background:rgba(249,115,22,.22);border-color:rgba(249,115,22,.8)}.rn-mode button{border-color:rgba(249,115,22,.45)}"+".cr-big{margin:12px 0;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,rgba(251,146,60,.18),rgba(234,88,12,.08));border:1px solid rgba(249,115,22,.45)}.cr-big small{display:block;font-size:12px;opacity:.8}.cr-big b{display:block;font-size:34px;line-height:1.1;margin:2px 0}.cr-big b em{font-style:normal;font-size:16px;font-weight:600;opacity:.8}.cr-big span{font-size:13px;opacity:.85}.cr-t{width:100%;border-collapse:collapse;margin:8px 0;font-size:14px}.cr-t th,.cr-t td{text-align:left;padding:7px 8px;border-bottom:1px solid rgba(148,163,184,.25)}.cr-t tr.on td{font-weight:700;background:rgba(249,115,22,.12)}.cr-sub{font-size:12.5px;opacity:.8}.cr-scr{display:flex;gap:6px}.cr-scr input{flex:1;min-width:0}.cr-scr select{flex:none;width:auto}.cr-sex button[aria-pressed=true]{background:linear-gradient(135deg,#FB923C,#EA580C)!important;color:#fff;border-color:transparent}.cr+.mcardwrap,.mcardwrap+.mcardwrap{margin-top:14px}.al-rx{border:0;padding:0;margin:10px 0 4px;display:flex;flex-wrap:wrap;gap:8px}.al-rx legend{font-size:13px;opacity:.8;margin-bottom:6px}.al-rx button{font:inherit;font-size:13px;padding:8px 12px;border-radius:999px;border:1px solid rgba(16,185,129,.45);background:transparent;color:inherit;cursor:pointer;text-align:left}.al-rx button[aria-pressed=true]{background:linear-gradient(135deg,#34D399,#059669);color:#fff;border-color:transparent}.al-verdict{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:14px;margin:12px 0;border:2px solid}.al-verdict b{display:block;font-size:17px;margin-bottom:2px}.al-verdict span{font-size:14px;line-height:1.45}.al-vi{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:20px;color:#fff}.al-verdict.al-safe{border-color:#10B981;background:rgba(16,185,129,.12)}.al-safe .al-vi{background:#10B981}.al-verdict.al-caution{border-color:#F59E0B;background:rgba(245,158,11,.12)}.al-caution .al-vi{background:#F59E0B}.al-verdict.al-avoid{border-color:#EF4444;background:rgba(239,68,68,.12)}.al-avoid .al-vi{background:#EF4444}.al-g{margin:12px 0;padding:12px;border-radius:14px;border:1px solid rgba(139,92,246,.2)}.al-g h3{margin:0 0 8px;font-size:15px}.al-g h3 small{opacity:.7;font-weight:500}.al-g.al-avoid h3{color:#EF4444}.al-g.al-caution h3{color:#F59E0B}.al-g.al-safe h3{color:#10B981}.al-c{margin:6px 0}.al-c>small{display:block;opacity:.7;font-size:12px;margin-bottom:4px}.al-ch{display:flex;flex-wrap:wrap;gap:6px}.al-chip{font:inherit;font-size:13px;padding:5px 10px;border-radius:10px;border:1px solid currentColor;background:transparent;cursor:pointer;color:inherit}.al-g.al-avoid .al-chip{color:#F87171}.al-g.al-caution .al-chip{color:#FBBF24}.al-g.al-safe .al-chip{color:#34D399}.al-tip{font-size:12px;opacity:.7}"+".alg-sub,.alg-ref{opacity:.8;font-size:13px;line-height:1.45}.alg-ref{margin-top:12px}.alg-grid{display:grid;grid-template-columns:auto 40px auto;grid-template-rows:auto auto auto;gap:6px 10px;align-items:center;justify-content:start;margin:12px 0;font-weight:700;font-size:18px}.alg-w{grid-column:2;text-align:center;padding:4px 8px;border-radius:10px;background:rgba(139,92,246,.18)}.alg-p{opacity:.9;font-size:15px}.alg-vols{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:10px 0}.alg-vols div{border:1px solid rgba(139,92,246,.3);border-radius:12px;padding:10px}.alg-vols small{display:block;opacity:.75;font-size:12px}.alg-vols b{font-size:20px}"+".ax-shell{min-height:0;padding:0;background:transparent;font-size:15px}.ax-shell .mcardwrap{margin:0}.ax-shell .dhero h1{font-size:clamp(24px,4vw,34px)}"+
 ".ax-shell .actions-card [data-print]{display:none}.ax-gal-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}.ax-gal figure{margin:0}.ax-gal-b{display:block;width:100%;padding:0;border:1px solid rgba(139,92,246,.25);border-radius:14px;overflow:hidden;cursor:zoom-in;background:#fff;aspect-ratio:4/3}.ax-gal-b img{width:100%;height:100%;object-fit:cover;display:block}.ax-gal figcaption{font-size:13px;margin-top:6px;line-height:1.35;opacity:.85}.ax-zoom{position:fixed;inset:0;z-index:2147483000;background:rgba(6,9,19,.88);display:flex;align-items:center;justify-content:center;padding:16px}.ax-zoom figure{margin:0;max-width:min(1100px,100%);text-align:center}.ax-zoom img{max-width:100%;max-height:80vh;border-radius:12px;background:#fff}.ax-zoom figcaption{color:#fff;margin-top:10px;font-size:15px}.ax-zoom-x{position:absolute;top:12px;right:12px;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:28px;cursor:pointer}.ax-shell .ax-flash{animation:axf 1.2s ease}@keyframes axf{0%{box-shadow:0 0 0 4px rgba(139,92,246,.55)}100%{box-shadow:0 0 0 0 rgba(139,92,246,0)}}@media (prefers-reduced-motion:reduce){.ax-shell .ax-flash{animation:none}}.ax-shell .ax-upd{margin:8px 0 0}@media (max-width:560px){.ax-shell .mcardwrap{padding:12px;border-radius:20px}}";
var FONT="https://fonts.googleapis.com/css2?family=Outfit:wght@300..800&family=JetBrains+Mono:wght@500;600&display=swap";
try{if(!document.querySelector("link[data-admixa-ai-font]")){var l=document.createElement("link");l.rel="stylesheet";l.href=FONT;l.setAttribute("data-admixa-ai-font","");document.head.appendChild(l);}}catch(e){}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function track(n,p){try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.track)Spectra.analytics.track(n,p||{});}catch(e){}}
function theme(){return document.documentElement.getAttribute("data-theme")==="light"?"light":"dark";}
new MutationObserver(function(){Array.prototype.forEach.call(document.querySelectorAll(".ax-host"),function(h){var s=h.shadowRoot&&h.shadowRoot.querySelector(".ax-shell");if(s)s.setAttribute("data-theme",theme());});}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
function toast(m){var t=document.getElementById("bkToast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("on");},1700);}
function copy(t){function fb(){try{var a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();var ok=document.execCommand("copy");a.remove();toast(ok?"Copied":"Copy blocked by the browser");}catch(e){toast("Copy blocked by the browser");}}
 try{if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(function(){toast("Copied");},fb);else fb();}catch(e){fb();}}

/* draw one Admixa answer (a) into a container, in Admixa's own interface */
function mount(container,html,a){
 var host=document.createElement("div");host.className="ax-host";container.appendChild(host);
 var sr=host.attachShadow({mode:"open"});
 sr.innerHTML="<style>"+AdmixaUI.CSS+FIX+"</style><div class=\"ax-shell\" data-theme=\""+theme()+"\">"+html+"</div>";
 host._a=a;wire(sr,host);return host;}
/* compact "Quick prep & dose check" card: the same form and output as in the full monograph */
function hasCalc(id){return !!AdmixaEngine.NLU.PREPMAP[id];}
function qpHTML(d){return '<div class="mcardwrap"><section class="card qp"><h2>Quick prep &amp; dose check: '+esc(AX.shortName(d))+'</h2>'+
 '<form data-qp autocomplete="off"><div class="qrow"><label>Dose (mg)<input name="dose" inputmode="decimal" placeholder="e.g. '+(AdmixaEngine.PREP.D.find(function(p){return p.id===AdmixaEngine.NLU.PREPMAP[d.id];})||{vials:[{mg:1000}]}).vials[0].mg+'"></label><label>Weight (kg)<input name="wt" inputmode="decimal" placeholder="optional"></label></div>'+
 '<div class="qrow"><label>Frequency<select name="tau"><option value="">—</option>'+[4,6,8,12,24,36,48].map(function(t){return '<option value="'+t+'">q'+t+'h</option>';}).join("")+'</select></label><label>CrCl<input name="crcl" inputmode="decimal" placeholder="optional"></label></div>'+
 '<button class="btn primary" type="submit">Calculate</button></form><div id="qpOut"></div></section></div>';}
function mountQuick(el,d){var h=mount(el,qpHTML(d),{d:d});h._monoId=d.id;h.classList.add("ax-quick");return h;}
/* pictures added by an administrator (data: images only, validated on save) */
function gallery(d){var L=d&&d.images;if(!L||!L.length)return "";return '<section class="card ax-gal" aria-label="Pictures"><h2>Pictures</h2><div class="ax-gal-grid">'+L.map(function(im,i){
 var ok=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+=*$/.test(String(im.src));if(!ok)return "";
 return '<figure><button type="button" class="ax-gal-b" data-zoom="'+i+'" aria-label="Enlarge picture: '+esc(im.cap)+'"><img src="'+im.src+'" alt="'+esc(im.cap)+'" loading="lazy"></button><figcaption>'+esc(im.cap)+'</figcaption></figure>';}).join("")+'</div></section>';}
function cardHTML(a){return '<div class="mcardwrap">'+AX.cardBody(a)+(a&&a.d&&(a.kind==="mono"||a.kind==="prep")?gallery(a.d):"")+(a&&a.strengths?(a.res||[]).map(function(r){return gallery(r.d);}).join(""):"")+'</div>';}
function wire(sr,host){
 function alRun(){var f=sr.querySelector("form[data-allergy]");if(!f)return;var o={allergen:f.elements.a.value||null,target:f.elements.t.value||null,rx:f.elements.rx.value||"unknown"};host._al=o;var out=sr.querySelector("#alOut");if(out)out.innerHTML=alResult(o.allergen,o.rx,o.target);track("allergy_check",{a:o.allergen,t:o.target,rx:o.rx});}
 sr.addEventListener("change",function(e){if(e.target.closest&&e.target.closest("form[data-allergy]"))alRun();});
 function rnRun(){var f=sr.querySelector("form[data-renal]");if(!f)return;var c=parseFloat(String(f.elements.crcl.value).replace(",","."));var o={drug:f.elements.drug.value||null,crcl:isFinite(c)?c:null,mode:f.elements.mode.value||"crcl"};var out=sr.querySelector("#rnOut");if(out)out.innerHTML=rnResult(o);if(o.drug)track("renal_check",{drug:o.drug,mode:o.mode,band:o.crcl!=null?crBand(o.crcl):null});}
 sr.addEventListener("change",function(e){if(e.target.closest&&e.target.closest("form[data-renal]"))rnRun();});
 var rnT=null;sr.addEventListener("input",function(e){if(e.target.closest&&e.target.closest("form[data-renal]")){clearTimeout(rnT);rnT=setTimeout(rnRun,250);}});
 sr.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-rmode]");if(!b)return;var f=b.closest("form");f.elements.mode.value=b.getAttribute("data-rmode");Array.prototype.forEach.call(f.querySelectorAll("[data-rmode]"),function(x){x.setAttribute("aria-pressed",String(x===b));});rnRun();});
 function crRun(){var f=sr.querySelector("form[data-crcl]");if(!f)return;var n=function(k){var v=parseFloat(String(f.elements[k].value).replace(",","."));return isFinite(v)?v:null;};var o={sex:f.elements.sex.value||null,age:n("age"),wt:n("wt"),ht:n("ht"),scr:n("scr"),unit:f.elements.unit.value};var out=sr.querySelector("#crOut");if(out)out.innerHTML=crResult(o);var R=crCalc(o);if(!R.err)track("calc_crcl",{band:crBand(R.val),weight:R.use});
  var rf=sr.querySelector("form[data-renal]");if(rf&&!R.err&&rf.elements.mode.value==="crcl"){rf.elements.crcl.value=Math.round(R.val);rnRun();}}
 var crT=null;sr.addEventListener("input",function(e){if(e.target.closest&&e.target.closest("form[data-crcl]")){clearTimeout(crT);crT=setTimeout(crRun,250);}});
 sr.addEventListener("change",function(e){if(e.target.closest&&e.target.closest("form[data-crcl]"))crRun();});
 sr.addEventListener("click",function(e){var b=e.target.closest("button,a");if(!b)return;
  if(b.hasAttribute("data-sex")){var fs=b.closest("form");fs.elements.sex.value=b.getAttribute("data-sex");Array.prototype.forEach.call(fs.querySelectorAll("[data-sex]"),function(x){x.setAttribute("aria-pressed",String(x===b));});crRun();return;}
  if(b.hasAttribute("data-rx")){var f=b.closest("form");f.elements.rx.value=b.getAttribute("data-rx");Array.prototype.forEach.call(f.querySelectorAll("[data-rx]"),function(x){x.setAttribute("aria-pressed",String(x===b));});alRun();return;}
  if(b.hasAttribute("data-alt")){var f2=sr.querySelector("form[data-allergy]");if(f2){f2.elements.t.value=b.getAttribute("data-alt");alRun();var v=sr.querySelector(".al-verdict");if(v)try{v.scrollIntoView({block:"nearest",behavior:"smooth"});}catch(e3){}}return;}
  if(b.hasAttribute("data-open")){e.preventDefault();openMono(b.getAttribute("data-open"));return;}
  if(b.hasAttribute("data-zoom")){var img=b.querySelector("img");if(!img)return;var z=document.createElement("div");z.className="ax-zoom";z.setAttribute("role","dialog");z.setAttribute("aria-modal","true");z.setAttribute("aria-label",img.alt);
   z.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="ax-zoom-x" aria-label="Close picture">×</button>';z.querySelector("img").src=img.src;z.querySelector("img").alt=img.alt;z.querySelector("figcaption").textContent=img.alt;
   var shell=sr.querySelector(".ax-shell");shell.appendChild(z);var x2=z.querySelector(".ax-zoom-x");x2.focus();
   function close(){z.remove();try{b.focus();}catch(e2){}document.removeEventListener("keydown",kd,true);}function kd(ev){if(ev.key==="Escape"){ev.preventDefault();close();}}
   z.addEventListener("click",function(ev){if(ev.target===z||ev.target===x2)close();});document.addEventListener("keydown",kd,true);track("admixa_picture_open",{id:host._a&&host._a.d&&host._a.d.id});return;}
  if(b.hasAttribute("data-copy")&&host._a&&host._a.label){copy(host._a.label);track("admixa_label_copy",{id:host._a.d&&host._a.d.id});return;}
  if(b.hasAttribute("data-copycode")){copy(b.getAttribute("data-copycode"));return;}});
 /* Buttons work by direct tap: sandboxed previews and locked-down app frames block form submission,
    so Calculate / Update check never rely on the submit event (Enter in a field does the same). */
 function run(f){
  var num=function(n){var v=f.elements[n]&&f.elements[n].value;v=parseFloat(v);return isFinite(v)&&v>0?v:null;};
  if(f.hasAttribute("data-alg")){var g=function(n){return algNum(f.elements[n]&&f.elements[n].value);},u=f.elements.unit?f.elements.unit.value:"%";var R=algCalc(g("hi"),g("lo")==null?0:g("lo"),g("want"),g("vol"),g("have"),u);var out=sr.querySelector("#algOut");if(out)out.innerHTML=algResult(R,u,"mL");track("calc_alligation",{ok:!R.err});return;}
  if(f.hasAttribute("data-refine")&&host._a){var a=host._a,p=Object.assign({},a.p,{wt:num("wt"),tau:num("tau"),crcl:num("crcl")});if(p.perKg&&p.wt)p.dose=Math.round(p.perKg*p.wt*10)/10;
   var na=rePrep(a.d,p);host.shadowRoot.querySelector(".ax-shell").innerHTML=cardHTML(na);host._a=na;AX.st.ctx={id:na.d.id,p:na.p};
   /* visible confirmation of what the check now uses, and the verdict brought into view */
   var parts=[];if(p.wt)parts.push(p.wt+" kg");if(p.tau)parts.push("every "+p.tau+" h");if(p.crcl)parts.push("CrCl "+p.crcl+" mL/min");
   var v=host.shadowRoot.querySelector(".verdict"),nf=host.shadowRoot.querySelector("[data-refine]");
   if(nf){var st=document.createElement("p");st.className="note info ax-upd";st.setAttribute("role","status");st.textContent="Dose check updated"+(parts.length?" for "+parts.join(", "):"")+".";nf.parentNode.insertBefore(st,nf.nextSibling);}
   if(v){v.classList.add("ax-flash");try{v.scrollIntoView({block:"nearest",behavior:"smooth"});}catch(e){}}
   track("admixa_dose_check",{id:na.d.id,level:na.sc?na.sc.level:null});return;}
  if(f.hasAttribute("data-qp")){var id=host._monoId,d=AX.byId(id),dose=num("dose");var out=sr.querySelector("#qpOut");if(!d||!dose){if(out)out.innerHTML='<p class="note warn">Enter a dose in mg.</p>';return;}
   var na2=rePrep(d,{dose:dose,wt:num("wt"),tau:num("tau"),crcl:num("crcl"),raw:""});if(out){out.innerHTML='<div class="mcardwrap">'+AX.cardBody(na2)+'</div>';}host._a=na2;}}
 sr.addEventListener("submit",function(e){e.preventDefault();run(e.target);});
 sr.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest('button[type="submit"]');if(!b)return;var f=b.closest("form");if(!f||!(f.hasAttribute("data-qp")||f.hasAttribute("data-refine")||f.hasAttribute("data-alg")))return;e.preventDefault();run(f);},true);
 sr.addEventListener("keydown",function(e){if(e.key!=="Enter"||e.target.tagName==="TEXTAREA")return;var f=e.target.closest&&e.target.closest("form");if(!f||!(f.hasAttribute("data-qp")||f.hasAttribute("data-refine")||f.hasAttribute("data-alg")))return;e.preventDefault();run(f);});

}
function monoHTML(id){var h=AX.renderMono(id),g=gallery(AX.byId(id));if(!g)return h;var i=h.lastIndexOf("</div>");return i>-1?h.slice(0,i)+g+h.slice(i):h+g;}
function rePrep(d,p){return AX.prepAnswer(d,Object.assign({raw:""},p));}

/* Alligation calculator (alligation alternate): mix a higher and a lower strength to obtain a strength between them.
   parts of higher = desired − lower; parts of lower = higher − desired (Ansel's Pharmaceutical Calculations; Remington). */
var ALG_RE=/\b(al+[ei]gation|alligat\w*|al+egat\w*|mix\w* (two|2) (strengths|concentrations|solutions)|two (strengths|concentrations) to (make|get|prepare))\b/i;
function algIs(q){return ALG_RE.test(String(q||""));}
function algNum(v){v=parseFloat(String(v==null?"":v).replace(",","."));return isFinite(v)?v:null;}
function algParse(q){var s=String(q||"").toLowerCase().replace(/,/g,"."),o={hi:null,lo:null,want:null,vol:null,have:null,unit:"%"};
 if(/mg\s*\/\s*ml/.test(s))o.unit="mg/mL";else if(/units?\s*\/\s*ml/.test(s))o.unit="units/mL";
 var cre=/(\d+(?:\.\d+)?)\s*(%|mg\s*\/\s*ml|units?\s*\/\s*ml)/g,m,c=[],wantAt=-1;
 var w=/\b(to (make|get|prepare|obtain|give)|desired|final|target|required|need(ed)?)\b/.exec(s);if(w)wantAt=w.index;
 while((m=cre.exec(s))){c.push({v:+m[1],at:m.index});}
 /* water, saline or another diluent counts as 0 % */
 var dil=/\b(water|wfi|swfi|diluent|saline|normal saline|ns|vehicle|base|syrup)\b/.test(s)&&c.length===2;
 var vre=/(\d+(?:\.\d+)?)\s*(ml|l|litre|liter|g|gm|grams?)\b(?!\s*\/)/g,vs=[];
 var s2=s.replace(/(\d+(?:\.\d+)?)\s*(mg|units?)\s*\/\s*ml/g," ");
 while((m=vre.exec(s2))){var n=+m[1];if(/^l|^lit/.test(m[2]))n*=1000;vs.push({v:n,at:m.index});}
 if(vs.length)o.vol=vs[vs.length-1].v;
 var want=null;if(wantAt>-1){var after=c.filter(function(x){return x.at>wantAt;});if(after.length)want=after[0];}
 var rest=c.filter(function(x){return x!==want;}).map(function(x){return x.v;});
 if(!want&&c.length===3){var srt=c.map(function(x){return x.v;}).sort(function(a,b){return a-b;});o.lo=srt[0];o.want=srt[1];o.hi=srt[2];return o;}
 if(want)o.want=want.v;
 if(dil&&want){o.hi=Math.max.apply(null,rest.concat([0]));o.lo=0;return o;}
 if(rest.length>=2){o.hi=Math.max.apply(null,rest);o.lo=Math.min.apply(null,rest);}else if(rest.length===1){o.hi=rest[0];if(/\b(water|wfi|swfi|diluent|saline|ns|vehicle|base)\b/.test(s))o.lo=0;}
 return o;}
function r2(x){return Math.round(x*100)/100;}
function algCalc(hi,lo,want,vol,have){
 if(hi==null||lo==null||want==null)return {err:"Enter the higher strength, the lower strength (0 for water or diluent) and the strength you want."};
 if(hi<lo){var t=hi;hi=lo;lo=t;}
 if(lo<0)return {err:"Strengths cannot be negative."};
 if(arguments[5]==="%"&&hi>100)return {err:"A percentage strength cannot exceed 100%."};
 if(!(want>lo&&want<hi))return {err:"The strength you want ("+want+") must lie between the two strengths you mix ("+lo+" and "+hi+")."};
 var ph=want-lo,pl=hi-want,pt=ph+pl,R={hi:hi,lo:lo,want:want,ph:r2(ph),pl:r2(pl),pt:r2(pt)};
 if(vol!=null&&vol>0){R.vol=vol;R.vh=vol*ph/pt;R.vl=vol-R.vh;}
 else if(have!=null&&have>0){R.vh=have;R.vl=have*pl/ph;R.vol=R.vh+R.vl;}
 if(R.vol){R.check=(R.vh*hi+R.vl*lo)/R.vol;}
 return R;}
function algFmt(x){return x==null?"—":(Math.abs(x)>=100?Math.round(x*10)/10:r2(x)).toString();}
function algResult(R,u,vu){if(R.err)return '<p class="note warn"><span>'+esc(R.err)+'</span></p>';
 var grid='<div class="alg-grid" role="img" aria-label="Alligation diagram"><span class="alg-c">'+algFmt(R.hi)+'</span><span></span><span class="alg-p">'+algFmt(R.ph)+' part'+(R.ph===1?'':'s')+'</span>'+
  '<span></span><span class="alg-w">'+algFmt(R.want)+'</span><span></span>'+
  '<span class="alg-c">'+algFmt(R.lo)+'</span><span></span><span class="alg-p">'+algFmt(R.pl)+' part'+(R.pl===1?'':'s')+'</span></div>';
 var h='<div class="alg-out">'+grid+'<p><b>Ratio:</b> '+algFmt(R.ph)+' parts of '+algFmt(R.hi)+' '+esc(u)+' to '+algFmt(R.pl)+' parts of '+algFmt(R.lo)+' '+esc(u)+' (total '+algFmt(R.pt)+' parts).</p>';
 if(R.vol){h+='<div class="alg-vols"><div><small>Higher strength ('+algFmt(R.hi)+' '+esc(u)+')</small><b>'+algFmt(R.vh)+' '+esc(vu)+'</b></div><div><small>'+(R.lo===0?'Diluent (0)':'Lower strength ('+algFmt(R.lo)+' '+esc(u)+')')+'</small><b>'+algFmt(R.vl)+' '+esc(vu)+'</b></div><div><small>Total</small><b>'+algFmt(R.vol)+' '+esc(vu)+'</b></div></div>'+
  '<p class="note info"><span>Check: ('+algFmt(R.vh)+' × '+algFmt(R.hi)+' + '+algFmt(R.vl)+' × '+algFmt(R.lo)+') ÷ '+algFmt(R.vol)+' = <b>'+algFmt(R.check)+' '+esc(u)+'</b></span></p>';}
 else h+='<p class="note info"><span>Enter the total amount you need (or the amount of the higher strength you have) to get the volumes.</span></p>';
 return h+'</div>';}
function algHTML(o){var v=function(x){return x==null?"":String(x);};var u=o.unit||"%";

 var R=algCalc(o.hi,o.lo,o.want,o.vol,o.have,o.unit);
 return '<div class="mcardwrap"><section class="card qp alg"><h2>Alligation calculator</h2><p class="alg-sub">Mix a higher and a lower strength to make a strength in between. Use 0 for water, saline or another diluent.</p>'+
 '<form data-alg autocomplete="off"><div class="qrow"><label>Higher strength<input name="hi" inputmode="decimal" value="'+v(o.hi)+'" placeholder="e.g. 50"></label><label>Lower strength<input name="lo" inputmode="decimal" value="'+v(o.lo)+'" placeholder="0 = diluent"></label></div>'+
 '<div class="qrow"><label>Strength wanted<input name="want" inputmode="decimal" value="'+v(o.want)+'" placeholder="e.g. 10"></label><label>Unit<select name="unit">'+["%","mg/mL","units/mL"].map(function(x){return '<option'+(x===u?' selected':'')+'>'+x+'</option>';}).join("")+'</select></label></div>'+
 '<div class="qrow"><label>Total amount needed (mL or g)<input name="vol" inputmode="decimal" value="'+v(o.vol)+'" placeholder="e.g. 500"></label><label>or amount of higher strength you have<input name="have" inputmode="decimal" value="'+v(o.have)+'" placeholder="optional"></label></div>'+
 '<button class="btn primary" type="submit">Calculate</button></form><div id="algOut" aria-live="polite">'+((o.hi!=null&&o.want!=null)?algResult(R,u,"mL"):"")+'</div>'+
 '<p class="alg-ref">Method: alligation alternate (Ansel\'s Pharmaceutical Calculations; Remington). Assumes the volumes are additive; for viscous or concentrated solutions (e.g. glucose 50%, alcohol) make up to final volume and verify. Independent double-check before use.</p></section></div>';}
/* Antibiotic allergy check (cross-sensitivity). Sources: BCCDC/Antibiotic Wise Beta-lactam Antibiotic Cross-Allergy Chart
   (adapted from Interior Health, May 2025) for penicillins/cephalexin rows; VCH-PHC Antibiotic Allergy Cross-Sensitivity Chart
   (April 2021) for all other pairs; BCCDC, BC Med J 2019;61(9):350-1 for reaction assessment. Newer chart wins where both list a pair. */
var AL_D=[
 ["amoxicillin","Amoxicillin (incl. amoxicillin-clavulanate)","pen","amoxicillin,amoxycillin,amoxil,augmentin,co-amoxiclav,coamoxiclav,amoxiclav,amox"],
 ["ampicillin","Ampicillin (incl. ampicillin-sulbactam)","pen","ampicillin,unasyn,ampicillin-sulbactam,ampi"],
 ["cloxacillin","Cloxacillin / flucloxacillin","pen","cloxacillin,flucloxacillin,dicloxacillin,floxapen,orbenin"],
 ["penicillin","Penicillin (benzylpenicillin / penicillin V)","pen","penicillin,penicillins,benzylpenicillin,penicillin g,penicillin v,phenoxymethylpenicillin,pen v,pen g,benzathine,bicillin,pcn"],
 ["piperacillin","Piperacillin-tazobactam","pen","piperacillin,piperacillin-tazobactam,piperacillin tazobactam,pip tazo,piptazo,pip-tazo,tazocin,zosyn"],
 ["cephalexin","Cephalexin","c1","cephalexin,cefalexin,keflex"],
 ["cefadroxil","Cefadroxil","c1","cefadroxil,duricef"],
 ["cefazolin","Cefazolin","c1","cefazolin,cephazolin,ancef,kefzol"],
 ["cefoxitin","Cefoxitin","c2","cefoxitin,mefoxin"],
 ["cefprozil","Cefprozil","c2","cefprozil,cefzil"],["cefaclor","Cefaclor","c2","cefaclor,distaclor,ceclor"],
 ["cefuroxime","Cefuroxime","c2","cefuroxime,zinnat,zinacef"],
 ["cefixime","Cefixime","c3","cefixime,suprax"],
 ["cefotaxime","Cefotaxime","c3","cefotaxime,claforan"],
 ["ceftazidime","Ceftazidime (incl. ceftazidime-avibactam)","c3","ceftazidime,fortum,fortaz,ceftazidime-avibactam,ceftazidime avibactam,avycaz,zavicefta"],
 ["cefpodoxime","Cefpodoxime","c3","cefpodoxime,orelox,vantin"],["cefdinir","Cefdinir","c3","cefdinir,omnicef"],
 ["ceftriaxone","Ceftriaxone","c3","ceftriaxone,rocephin"],
 ["cefepime","Cefepime","c4","cefepime,maxipime"],
 ["ceftaroline","Ceftaroline","c5","ceftaroline,zinforo,teflaro"],["ceftolozane","Ceftolozane-tazobactam","c5","ceftolozane,ceftolozane-tazobactam,zerbaxa"],["cefiderocol","Cefiderocol","c5","cefiderocol,fetcroja"],
 ["aztreonam","Aztreonam","mono","aztreonam,azactam,cayston"],
 ["ertapenem","Ertapenem","carb","ertapenem,invanz"],
 ["imipenem","Imipenem","carb","imipenem,imipenem-cilastatin,tienam,primaxin"],
 ["meropenem","Meropenem","carb","meropenem,merrem,meronem"],
 ["amikacin","Amikacin","amg","amikacin"],["gentamicin","Gentamicin","amg","gentamicin,genta"],["tobramycin","Tobramycin","amg","tobramycin"],["streptomycin","Streptomycin","amg","streptomycin"],
 ["azithromycin","Azithromycin","mac","azithromycin,zithromax"],["clarithromycin","Clarithromycin","mac","clarithromycin,klaricid,biaxin"],["erythromycin","Erythromycin","mac","erythromycin"],
 ["ciprofloxacin","Ciprofloxacin","fq","ciprofloxacin,cipro,ciproxin"],["levofloxacin","Levofloxacin","fq","levofloxacin,tavanic,levaquin"],["moxifloxacin","Moxifloxacin","fq","moxifloxacin,avelox"],
 ["doxycycline","Doxycycline","tet","doxycycline,vibramycin"],["minocycline","Minocycline","tet","minocycline,minocin"],
 ["teicoplanin","Teicoplanin","gly","teicoplanin,targocid"],
 ["sulfadiazine","Sulfadiazine","sul","sulfadiazine,sulphadiazine"],["dapsone","Dapsone","sul","dapsone"],["trimethoprim","Trimethoprim (alone)","oth","trimethoprim"],
 ["colistin","Colistin (colistimethate)","pmx","colistin,colistimethate,colomycin,polymyxin e"],["polymyxinb","Polymyxin B","pmx","polymyxin b,polymyxin"],
 ["linezolid","Linezolid","oth","linezolid,zyvox"],["nitrofurantoin","Nitrofurantoin","oth","nitrofurantoin,macrobid,macrodantin"],["fosfomycin","Fosfomycin","oth","fosfomycin,monurol"],["rifampicin","Rifampicin","oth","rifampicin,rifampin,rifadin"],
 ["chloramphenicol","Chloramphenicol","oth","chloramphenicol"],["clindamycin","Clindamycin","oth","clindamycin,dalacin"],["cotrimoxazole","Co-trimoxazole (sulfa)","sul","cotrimoxazole,co-trimoxazole,sulfamethoxazole,trimethoprim-sulfamethoxazole,septrin,bactrim,sulfa,sulpha,sulphonamide,sulfonamide,tmp-smx,smx-tmp"],
 ["daptomycin","Daptomycin","oth","daptomycin,cubicin"],["metronidazole","Metronidazole","oth","metronidazole,flagyl"],["tigecycline","Tigecycline","tet","tigecycline,tygacil"],["vancomycin","Vancomycin","gly","vancomycin,vanco,vancocin"],
 ["fluconazole","Fluconazole","azole","fluconazole,diflucan"],["itraconazole","Itraconazole","azole","itraconazole,sporanox"],["voriconazole","Voriconazole","azole","voriconazole,vfend"],["posaconazole","Posaconazole","azole","posaconazole,noxafil"],["isavuconazole","Isavuconazole","azole","isavuconazole,isavuconazonium,cresemba"],
 ["caspofungin","Caspofungin","ech","caspofungin,cancidas"],["micafungin","Micafungin","ech","micafungin,mycamine"],["anidulafungin","Anidulafungin","ech","anidulafungin,ecalta,eraxis"],["amphotericin","Amphotericin B","afo","amphotericin,amphotericin b,ambisome,fungizone,abelcet"],
 ["acyclovir","Aciclovir / valaciclovir","av","acyclovir,aciclovir,valacyclovir,valaciclovir,zovirax,valtrex"],["ganciclovir","Ganciclovir / valganciclovir","av","ganciclovir,valganciclovir,cymevene,valcyte"]];
var AL_CLS={pen:"Penicillins",c1:"1st-generation cephalosporins",c2:"2nd-generation cephalosporins",c3:"3rd-generation cephalosporins",c4:"4th-generation cephalosporin",c5:"Advanced cephalosporins",mono:"Monobactam",carb:"Carbapenems",amg:"Aminoglycosides",mac:"Macrolides",fq:"Fluoroquinolones",tet:"Tetracyclines",gly:"Glycopeptides",sul:"Sulfonamide antibiotics / sulfones",pmx:"Polymyxins",oth:"Other antibacterials",azole:"Azole antifungals",ech:"Echinocandins",afo:"Polyene antifungal",av:"Antivirals"};
var AL_BL={pen:1,c1:1,c2:1,c3:1,c4:1,c5:1,mono:1,carb:1};
var AL_CLASSRULE={tet:"avoid",pmx:"avoid",sul:"avoid",azole:"caution",ech:"caution",gly:"caution"};
var AL_P={},AL_O={};function alK(a,b){return a<b?a+"|"+b:b+"|"+a;}
/* VCH-PHC 2021 (X = avoid, * = caution) */
"amoxicillin|ampicillin X,amoxicillin|cefadroxil X,ampicillin|cefadroxil X,cefepime|cefixime *,cefepime|cefotaxime X,cefixime|cefotaxime *,amoxicillin|cefprozil X,ampicillin|cefprozil X,cefadroxil|cefprozil X,cefepime|ceftazidime *,cefixime|ceftazidime *,cefotaxime|ceftazidime *,cefepime|ceftriaxone X,cefixime|ceftriaxone *,cefotaxime|ceftriaxone X,ceftazidime|ceftriaxone *,cefepime|cefuroxime X,cefixime|cefuroxime *,cefotaxime|cefuroxime X,cefoxitin|cefuroxime X,ceftazidime|cefuroxime *,ceftriaxone|cefuroxime X,amoxicillin|cephalexin X,ampicillin|cephalexin X,cefadroxil|cephalexin X,cefprozil|cephalexin X,azithromycin|clarithromycin X,amoxicillin|cloxacillin X,ampicillin|cloxacillin X,azithromycin|erythromycin X,clarithromycin|erythromycin X,amikacin|gentamicin X,ertapenem|imipenem X,ciprofloxacin|levofloxacin X,ertapenem|meropenem X,imipenem|meropenem X,ciprofloxacin|moxifloxacin X,levofloxacin|moxifloxacin X,amoxicillin|penicillin X,ampicillin|penicillin X,cefoxitin|penicillin *,cloxacillin|penicillin X,amoxicillin|piperacillin X,ampicillin|piperacillin X,cefadroxil|piperacillin *,cefprozil|piperacillin *,cephalexin|piperacillin *,cloxacillin|piperacillin X,penicillin|piperacillin X,amikacin|streptomycin X,gentamicin|streptomycin X,amikacin|tobramycin X,gentamicin|tobramycin X,streptomycin|tobramycin X".split(",").forEach(function(x){var p=x.split(" ");AL_P[alK.apply(null,p[0].split("|"))]=p[1]==="X"?"avoid":"caution";});
/* Global references, used only where the two charts are silent: AAAAI/ACAAI 2022 practice parameter (aztreonam shares the
   ceftazidime R1 side chain); beta-lactam side-chain tables (Northwestern Medicine 2024; J Allergy Clin Immunol Pract 2018). */
"aztreonam|ceftazidime X,aztreonam|cefiderocol X,cefiderocol|ceftazidime X,ceftazidime|ceftolozane *,aztreonam|ceftolozane *,cefiderocol|ceftolozane *,ampicillin|cefaclor X,cefaclor|cephalexin X,amoxicillin|cefaclor X,cefaclor|cefadroxil X,cefaclor|cefprozil X,cefaclor|piperacillin *,cefotaxime|cefpodoxime X,cefpodoxime|ceftriaxone X,cefepime|cefpodoxime X,cefpodoxime|cefuroxime *,cefixime|cefpodoxime *,cefpodoxime|ceftazidime *,cefdinir|cefixime *,ceftaroline|ceftriaxone *,cefotaxime|ceftaroline *,cefepime|ceftaroline *,cefpodoxime|ceftaroline *,acyclovir|ganciclovir *,cotrimoxazole|dapsone *,dapsone|sulfadiazine *".split(",").forEach(function(x){var p=x.split(" ");var k=alK.apply(null,p[0].split("|"));if(!AL_P[k])AL_P[k]=p[1]==="X"?"avoid":"caution";});
/* BCCDC 2025 rows (newer; override). Columns in chart order. */
(function(){var C=["amoxicillin","ampicillin","cloxacillin","penicillin","piperacillin","cephalexin","cefadroxil","cefazolin","cefoxitin","cefprozil","cefuroxime","cefixime","cefotaxime","ceftazidime","ceftriaxone","cefepime"];
 var R={amoxicillin:"-XXXXXXSSXSSSSSS",ampicillin:"X-XXXXXSSXSSSSSS",cloxacillin:"XX-XXSSSSSSSSSSS",penicillin:"XXX-XSSSCSSSSSSS",cephalexin:"XXSSC-XSSXSSSSSS"};
 Object.keys(R).forEach(function(r){R[r].split("").forEach(function(v,i){var c=C[i];if(v==="-")return;var k=alK(r,c);if(v==="X")AL_P[k]="avoid";else if(v==="C")AL_P[k]="caution";else delete AL_P[k];});});})();
function alById(id){for(var i=0;i<AL_D.length;i++)if(AL_D[i][0]===id)return AL_D[i];return null;}
function alNorm(s){return String(s||"").toLowerCase().replace(/[‐–—]/g,"-").replace(/[^a-z0-9\- ]/g," ").replace(/\s+/g," ").trim();}
var AL_KEYS=[];AL_D.forEach(function(d){d[3].split(",").forEach(function(a){AL_KEYS.push([alNorm(a),d[0]]);});});AL_KEYS.sort(function(a,b){return b[0].length-a[0].length;});
function alFind(q){var t=" "+alNorm(q)+" ",hits=[];AL_KEYS.forEach(function(k){var re=new RegExp("(^|[^a-z0-9])"+k[0].replace(/[-]/g,"[- ]?")+"(?=$|[^a-z0-9])");var m=re.exec(t);if(m&&!hits.some(function(h){return h.id===k[1];})){hits.push({id:k[1],at:m.index});t=t.slice(0,m.index)+" ".repeat(m[0].length)+t.slice(m.index+m[0].length);}});return hits.sort(function(a,b){return a.at-b.at;});}
var AL_RE=/\b(allerg\w*|anaphyla\w*|hypersensitiv\w*|cross[- ]?(reactiv\w*|sensitiv\w*|allerg\w*))\b/i;
function alIs(q){q=String(q||"");return AL_RE.test(q)&&(alFind(q).length>0||/\b(antibiotic|beta[- ]?lactam|check|tool|chart|checker)\b/i.test(q));}
function alParse(q){var s=String(q||""),t=alNorm(s),H=alFind(s),allergen=null,target=null;
 /* the drug next to the allergy word is the allergen ("penicillin allergy", "allergic to amoxicillin") */
 var m=/\ballerg\w*\s+(?:to|with|for)?\s*([a-z][a-z\- ]{2,40})/.exec(t),m2=/([a-z][a-z\- ]{2,40})\s+(?:allerg\w*|hypersensitiv\w*|anaphyla\w*)/.exec(t);
 if(m2){var h2=alFind(m2[1]);if(h2.length)allergen=h2[h2.length-1].id;}
 if(!allergen&&m){var h1=alFind(m[1]);if(h1.length)allergen=h1[0].id;}
 if(!allergen&&H.length)allergen=H[0].id;
 H.forEach(function(h){if(!target&&h.id!==allergen)target=h.id;});
 var rx="unknown";if(/\b(sjs|stevens|johnson|ten\b|toxic epidermal|dress|agep|pustulosis|exfoliat|interstitial nephritis|nephritis|hepatitis|ha?emolytic|icu|intensive care|blister|skin peel)/.test(t))rx="severe";
 else if(/\b(anaphyla|angioedema|swelling|hives|urticaria|wheez|bronchospasm|stridor|hypotension|low blood pressure|collapse|throat|immediate)/.test(t))rx="immediate";
 else if(/\b(nausea|vomit|diarrh|headache|gi upset|stomach|intoleran|side effect|taste)/.test(t))rx="intolerance";
 else if(/\b(rash|itch|maculopapular|morbilliform|mild)/.test(t))rx="mild";
 return {allergen:allergen,target:target,rx:rx};}
function alPair(a,b,rx){var A=alById(a),B=alById(b);if(!A||!B)return null;
 if(rx==="intolerance")return {v:"safe",why:"A side effect (nausea, diarrhoea, headache) is not an allergy: no cross-reactivity restriction. Consider removing the allergy label."};
 if(a===b)return {v:"avoid",why:"This is the medicine the patient reacted to."};
 if(rx==="severe"&&AL_BL[A[2]]&&AL_BL[B[2]])return {v:"avoid",why:"Severe delayed reaction to a beta-lactam (SJS, TEN, DRESS, AGEP, interstitial nephritis, hepatitis, haemolytic anaemia, or ICU admission): avoid ALL beta-lactams."};
 var ov=AL_O[alK(a,b)];if(ov)return {v:ov.v==="safe"?"safe":ov.v,why:ov.why+(ov.src?" (Source: "+ov.src+")":"")};
 var p=AL_P[alK(a,b)],ex=!!p;
 var same=A[2]===B[2];
 if(!p&&same&&AL_CLASSRULE[A[2]])p=AL_CLASSRULE[A[2]];
 if(!p&&((a==="trimethoprim"&&B[2]==="sul")||(b==="trimethoprim"&&A[2]==="sul")))p=rx==="severe"?"tmpsev":"tmp";
 if(!p&&AL_BL[A[2]]&&AL_BL[B[2]]&&(A[2]==="carb")!==(B[2]==="carb"))p="carb";
 if(!p&&AL_BL[A[2]]&&AL_BL[B[2]]&&(A[2]==="mono"||B[2]==="mono"))p="mono";
 if(rx==="severe"&&p==="caution")p="avoid";
 if(p==="avoid")return {v:"avoid",why:same&&!ex&&!AL_BL[A[2]]?"Same class ("+AL_CLS[A[2]]+"): cross-sensitivity expected.":(same?"Same class ("+AL_CLS[A[2]]+"), same or similar structure: cross-reaction reported or expected.":"Same or similar side chain: cross-reaction reported or expected.")};
 if(p==="caution"&&same&&!AL_BL[A[2]]&&!ex)return rx==="immediate"?{v:"avoid",why:"Same class ("+AL_CLS[A[2]]+") and an immediate reaction: avoid, or use only after allergy assessment."}:{v:"caution",why:"Same class ("+AL_CLS[A[2]]+"): cross-reactivity possible but not consistent. Give the first dose under monitoring."};
 var sc=AL_BL[A[2]]&&AL_BL[B[2]]?"Similar side chain":"Similar structure";
 if(p==="caution")return rx==="immediate"?{v:"avoid",why:sc+" and an immediate (IgE-type) reaction: avoid, or use only after allergy assessment."}:{v:"caution",why:sc+": possible cross-reaction. Give the first dose under monitoring (vital signs at 15, 30 and 60 minutes)."};
 if(p==="carb")return {v:"safe",why:"Carbapenem and penicillin/cephalosporin: cross-reactivity under 1%; may be given without testing or extra precautions, even after anaphylaxis (AAAAI/ACAAI 2022). The 2019 chart advised caution: follow local policy."};
 if(p==="mono")return {v:"safe",why:"Aztreonam does not cross-react with penicillins or other cephalosporins; only ceftazidime-type side chains are shared (AAAAI/ACAAI 2022)."};
 if(p==="tmpsev")return {v:"avoid",why:"Severe co-trimoxazole reaction: avoid trimethoprim unless it is known to be tolerated (NHS SPS)."};
 if(p==="tmp")return {v:"safe",why:"Trimethoprim alone is usually tolerated after a non-severe co-trimoxazole reaction (NHS SPS); avoid after a severe reaction."};
 return {v:"safe",why:AL_BL[A[2]]&&AL_BL[B[2]]?"Different side chain: considered safe to prescribe.":"Different structure: not cross-sensitive."};}
var AL_RXT={unknown:"Reaction not known / mild",mild:"Mild delayed rash",immediate:"Immediate (anaphylaxis, hives, swelling, wheeze)",severe:"Severe delayed (SJS, TEN, DRESS, AGEP, organ injury) or ICU",intolerance:"Side effect only (nausea, diarrhoea, headache)"};
function alResult(a,rx,target){var A=alById(a);if(!A)return '<p class="note info"><span>Choose the antibiotic the patient is allergic to.</span></p>';
 var G={avoid:[],caution:[],safe:[]};AL_D.forEach(function(d){var r=alPair(a,d[0],rx);if(r)G[r.v].push({d:d,r:r});});
 var h="";
 if(target){var T=alById(target),r=alPair(a,target,rx);if(T&&r){var lab={safe:"CAN BE GIVEN",caution:"USE WITH CAUTION",avoid:"AVOID"}[r.v];
  h+='<div class="al-verdict al-'+r.v+'" role="status"><div class="al-vi">'+({safe:"✓",caution:"!",avoid:"✕"}[r.v])+'</div><div><b>'+esc(T[1])+': '+lab+'</b><span>'+esc(r.why)+'</span></div></div>';}}
 if(rx==="severe"&&AL_BL[A[2]])h+='<p class="note warn"><span><b>Avoid all penicillins, cephalosporins and carbapenems.</b> Choose a non-beta-lactam; refer to an allergy specialist.</span></p>';
 if(rx==="immediate")h+='<p class="note warn"><span>Immediate (IgE-type) reaction: use an agent marked safe, give the first dose under observation, and consider allergy referral.</span></p>';
 if(A[2]==="sul")h+='<p class="note info"><span>Non-antibiotic sulfonamides (furosemide, thiazides, sulfonylureas, celecoxib, acetazolamide) are not expected to cross-react (NHS SPS 2026).</span></p>';
 if(a==="vancomycin")h+='<p class="note info"><span>Flushing or itching during a fast vancomycin infusion (vancomycin infusion reaction) is not an allergy: slow the infusion rate.</span></p>';
 if(A[2]==="pen"&&rx!=="severe"&&rx!=="intolerance")h+='<p class="note info"><span>Most penicillin allergy labels are not true allergy (only about 5–8% of adults test positive). Low-risk histories can be assessed for de-labelling (direct oral challenge).</span></p>';
 if(rx==="intolerance")h+='<p class="note info"><span>Not a true allergy. Re-document the reaction as intolerance and consider de-labelling.</span></p>';
 function grp(k,t,ic){var L=G[k];if(!L.length)return "";var by={};L.forEach(function(x){(by[x.d[2]]=by[x.d[2]]||[]).push(x);});
  return '<section class="al-g al-'+k+'"><h3>'+ic+' '+t+' <small>('+L.length+')</small></h3>'+Object.keys(by).map(function(c){return '<div class="al-c"><small>'+esc(AL_CLS[c])+'</small><div class="al-ch">'+by[c].map(function(x){return '<button type="button" class="al-chip" data-alt="'+x.d[0]+'" title="'+esc(x.r.why)+'">'+esc(x.d[1].replace(/ \(.*\)$/,""))+'</button>';}).join("")+'</div></div>';}).join("")+'</section>';}
 h+=grp("avoid","Avoid","✕")+grp("caution","Use with caution (monitor first dose)","!")+grp("safe","Considered safe to prescribe","✓");
 return h+'<p class="al-tip">Tap any antibiotic to see why.</p>';}
function alHTML(o){var opts=function(sel,ph){return '<option value="">'+ph+'</option>'+Object.keys(AL_CLS).map(function(c){return '<optgroup label="'+esc(AL_CLS[c])+'">'+AL_D.filter(function(d){return d[2]===c;}).map(function(d){return '<option value="'+d[0]+'"'+(d[0]===sel?" selected":"")+'>'+esc(d[1])+'</option>';}).join("")+'</optgroup>';}).join("");};
 return '<div class="mcardwrap"><section class="card qp al"><h2>Anti-infective allergy check</h2>'+
 '<form data-allergy autocomplete="off"><div class="qrow"><label>Allergic to<select name="a">'+opts(o.allergen,"Choose antibiotic…")+'</select></label><label>Want to give (optional)<select name="t">'+opts(o.target,"Any / show all")+'</select></label></div>'+
 '<fieldset class="al-rx"><legend>What happened?</legend>'+Object.keys(AL_RXT).map(function(k){return '<button type="button" data-rx="'+k+'" aria-pressed="'+(k===o.rx)+'">'+esc(AL_RXT[k])+'</button>';}).join("")+'</fieldset><input type="hidden" name="rx" value="'+esc(o.rx)+'"></form>'+
 '<div id="alOut" aria-live="polite">'+alResult(o.allergen,o.rx,o.target)+'</div>'+
 '<p class="alg-ref">Sources: BCCDC / Antibiotic Wise Beta-lactam Antibiotic Cross-Allergy Chart (adapted from Interior Health, May 2025); VCH-PHC Pharmacy Antibiotic Allergy Cross-Sensitivity Chart (April 2021); BCCDC, Beta-lactam allergy: benefits of de-labeling can be achieved safely, BC Med J 2019;61(9):350–351; AAAAI/ACAAI, Drug allergy: a 2022 practice parameter update, J Allergy Clin Immunol 2022;150:1333–93; Northwestern Medicine Beta-lactam Cross-Reaction Table (updated May 2024); Cross-reactivity in β-lactam allergy, J Allergy Clin Immunol Pract 2018;6:72–81; NHS Specialist Pharmacy Service, Choosing medicines in sulfonamide hypersensitivity (2026). Decision support only: confirm the allergy history and follow local policy.</p></section></div>';}
function alText(o){var A=alById(o.allergen);if(!A)return "Here is the **antibiotic allergy check**. Choose the antibiotic the patient is allergic to and what happened; the safe, caution and avoid lists appear at once.";
 var t="**"+A[1].replace(/ \(.*\)$/,"")+" allergy** ("+AL_RXT[o.rx].toLowerCase()+")";
 if(o.target){var T=alById(o.target),r=alPair(o.allergen,o.target,o.rx);t+=": **"+T[1].replace(/ \(.*\)$/,"")+" — "+{safe:"can be given",caution:"use with caution",avoid:"avoid"}[r.v]+".** "+r.why;}
 else{var n={avoid:0,caution:0,safe:0};AL_D.forEach(function(d){var r=alPair(o.allergen,d[0],o.rx);if(r)n[r.v]++;});t+=": "+n.avoid+" to avoid, "+n.caution+" with caution, "+n.safe+" considered safe. Change the reaction below to update.";}
 return t;}

/* Creatinine clearance (Cockcroft-Gault). CrCl (mL/min) = (140 − age) × weight (kg) / (72 × SCr mg/dL), × 0.85 if female.
   SCr µmol/L ÷ 88.4 = mg/dL. IBW (Devine): male 50 kg, female 45.5 kg, + 0.9055 kg per cm above 152.4 cm (2.3 kg per inch over 5 ft).
   AdjBW = IBW + 0.4 × (actual − IBW). Weight suggestion by BMI: <18.5 actual; 18.5–24.9 IBW (actual if lower); ≥25 AdjBW. */
var CR_RE=/\b(cockcroft\w*|gault|creatinine clearance|cr\s?cl|crcl|clcr|renal function calc\w*)\b/i;
function crIs(q,hasDrug){q=String(q||"");if(!CR_RE.test(q))return false;if(!hasDrug)return true;return /\b(calculat\w*|calculator|cockcroft\w*|compute|estimate)\b/i.test(q);}
function crParse(q){var s=String(q||"").toLowerCase().replace(/,/g," "),o={sex:null,age:null,wt:null,ht:null,scr:null,unit:"umol"};
 if(/\b(female|woman|lady|f)\b/.test(s))o.sex="f";else if(/\b(male|man|m)\b/.test(s))o.sex="m";
 var m;if((m=/(\d{1,3})\s*(?:y|yo|yrs?|years?)(?:\s*old)?\b/.exec(s))||(m=/\bage[d:\s]*(\d{1,3})\b/.exec(s)))o.age=+m[1];
 if((m=/(\d{1,3}(?:\.\d+)?)\s*kg\b/.exec(s))||(m=/\b(?:weight|wt)[:\s]*(\d{1,3}(?:\.\d+)?)/.exec(s)))o.wt=+m[1];
 if((m=/(\d{2,3}(?:\.\d+)?)\s*cm\b/.exec(s))||(m=/\b(?:height|ht)[:\s]*(\d{2,3}(?:\.\d+)?)/.exec(s)))o.ht=+m[1];
 if((m=/(\d+(?:\.\d+)?)\s*(µmol|umol|micromol)/.exec(s))){o.scr=+m[1];o.unit="umol";}
 else if((m=/(\d+(?:\.\d+)?)\s*mg\s*\/\s*dl/.exec(s))){o.scr=+m[1];o.unit="mgdl";}
 else if((m=/\b(?:scr|creat\w*|cr)[:\s]*(?:of\s*)?(\d+(?:\.\d+)?)/.exec(s))){o.scr=+m[1];o.unit=o.scr<20?"mgdl":"umol";o.unitGuessed=true;}
 return o;}
function crR1(x){return Math.round(x*10)/10;}
function crCalc(o){var e=[];if(!o.sex)e.push("sex");if(!(o.age>0))e.push("age");if(!(o.wt>0))e.push("weight");if(!(o.scr>0))e.push("serum creatinine");
 if(e.length)return {err:"Enter "+e.join(", ")+"."};
 /* plausibility limits: values outside them are almost always typing or unit errors, so no result is shown */
 var lim=[];
 if(o.age<18)lim.push("Age "+o.age+" years: Cockcroft-Gault is validated in adults only (18–120 years). For children use the bedside Schwartz equation.");
 else if(o.age>120)lim.push("Age "+o.age+" years is outside 18–120 years.");
 if(o.wt<20||o.wt>350)lim.push("Weight "+o.wt+" kg is outside 20–350 kg.");
 if(o.ht!=null&&o.ht!==""&&(o.ht<120||o.ht>230))lim.push("Height "+o.ht+" cm is outside 120–230 cm.");
 if(o.unit==="umol"&&(o.scr<20||o.scr>2000))lim.push("Serum creatinine "+o.scr+" µmol/L is outside 20–2,000 µmol/L"+(o.scr<20?" (did you mean mg/dL?)":"")+".");
 if(o.unit==="mgdl"&&(o.scr<0.2||o.scr>22.6))lim.push("Serum creatinine "+o.scr+" mg/dL is outside 0.2–22.6 mg/dL"+(o.scr>22.6?" (did you mean µmol/L?)":"")+".");
 if(lim.length)return {err:"Check the values: "+lim.join(" "),range:true};
 var scr=o.unit==="umol"?o.scr/88.4:o.scr,f=o.sex==="f"?0.85:1,k=function(w){return (140-o.age)*w*f/(72*scr);};
 var R={scrMg:scr,scrUmol:scr*88.4,abw:o.wt,ca:k(o.wt),warn:[]};
 if(o.ht>0){var hm=o.ht/100;R.bmi=o.wt/(hm*hm);R.ibw=(o.sex==="f"?45.5:50)+0.9055*(o.ht-152.4);if(R.ibw<1)R.ibw=null;}
 if(R.ibw){R.ci=k(R.ibw);if(o.wt>R.ibw){R.adj=R.ibw+0.4*(o.wt-R.ibw);R.cj=k(R.adj);}
  if(R.bmi<18.5){R.use="actual";R.why="BMI below 18.5 (underweight): actual body weight.";}
  else if(R.bmi<25){if(o.wt<R.ibw){R.use="actual";R.why="Normal BMI and actual weight below ideal: actual body weight.";}else{R.use="ibw";R.why="Normal BMI (18.5–24.9): ideal body weight.";}}
  else{R.use=R.adj?"adj":"actual";R.why="BMI 25 or above (overweight/obese): adjusted body weight.";}}
 else{R.use="actual";R.why="No height entered: actual body weight used. Add height to get ideal and adjusted body weight.";}
 R.val=R.use==="ibw"?R.ci:R.use==="adj"?R.cj:R.ca;R.w=R.use==="ibw"?R.ibw:R.use==="adj"?R.adj:o.wt;
 if(o.unitGuessed)R.warn.push("Creatinine unit was not stated: "+o.scr+" was read as "+(o.unit==="umol"?"µmol/L":"mg/dL")+". Check the unit on the card.");
 if(R.scrMg<0.6)R.warn.push("Low serum creatinine (below about 53 µmol/L, e.g. elderly or low muscle mass) can overestimate CrCl; some centres round it up to 1 mg/dL (88 µmol/L). Use clinical judgement.");
 R.warn.push("Valid only when renal function is stable (not in acute kidney injury or on dialysis); less reliable at extremes of muscle mass, amputation, pregnancy or oedema.");
 return R;}
function crBand(v){v=Math.round(v);return v>=90?"≥ 90 mL/min":v>=60?"60–89 mL/min":v>=30?"30–59 mL/min":v>=15?"15–29 mL/min":"below 15 mL/min";}
function crResult(o){var R=crCalc(o);if(R.err)return '<p class="note '+(R.range?'warn':'info')+'"><span>'+esc(R.err)+'</span></p>';
 var f=function(x){return x==null?"—":crR1(x);},lab={actual:"Actual body weight",ibw:"Ideal body weight",adj:"Adjusted body weight"};
 var h='<div class="cr-big"><small>Estimated creatinine clearance</small><b>'+Math.round(R.val)+' <em>mL/min</em></b><span>'+esc(lab[R.use])+' '+f(R.w)+' kg · band '+crBand(R.val)+'</span></div>';
 h+='<p class="note info"><span>'+esc(R.why)+'</span></p>';
 h+='<table class="cr-t"><thead><tr><th>Weight used</th><th>kg</th><th>CrCl (mL/min)</th></tr></thead><tbody>'+
  '<tr'+(R.use==="actual"?' class="on"':'')+'><td>Actual</td><td>'+f(R.abw)+'</td><td>'+f(R.ca)+'</td></tr>'+
  (R.ibw?'<tr'+(R.use==="ibw"?' class="on"':'')+'><td>Ideal (Devine)</td><td>'+f(R.ibw)+'</td><td>'+f(R.ci)+'</td></tr>':'')+
  (R.adj?'<tr'+(R.use==="adj"?' class="on"':'')+'><td>Adjusted (IBW + 0.4 × excess)</td><td>'+f(R.adj)+'</td><td>'+f(R.cj)+'</td></tr>':'')+'</tbody></table>';
 h+='<p class="cr-sub">Serum creatinine '+f(R.scrUmol)+' µmol/L = '+(Math.round(R.scrMg*100)/100)+' mg/dL'+(R.bmi?' · BMI '+f(R.bmi)+' kg/m²':'')+'</p>';
 h+=R.warn.map(function(w){return '<p class="note warn"><span>'+esc(w)+'</span></p>';}).join("");
 return h;}
function crHTML(o,rn){var v=function(x){return x==null?"":String(x);};var R0=crCalc(o);
 return '<div class="mcardwrap">'+(rn!==false?'':'')+'<section class="card qp cr"><h2>Creatinine clearance (Cockcroft-Gault)</h2>'+
 '<form data-crcl autocomplete="off"><fieldset class="al-rx cr-sex"><legend>Sex</legend><button type="button" data-sex="m" aria-pressed="'+(o.sex==="m")+'">Male</button><button type="button" data-sex="f" aria-pressed="'+(o.sex==="f")+'">Female</button></fieldset><input type="hidden" name="sex" value="'+v(o.sex)+'">'+
 '<div class="qrow"><label>Age (years)<input name="age" inputmode="numeric" value="'+v(o.age)+'" placeholder="e.g. 65"></label><label>Weight (kg)<input name="wt" inputmode="decimal" value="'+v(o.wt)+'" placeholder="e.g. 80"></label></div>'+
 '<div class="qrow"><label>Height (cm, optional)<input name="ht" inputmode="decimal" value="'+v(o.ht)+'" placeholder="for IBW / AdjBW"></label><label>Serum creatinine<span class="cr-scr"><input name="scr" inputmode="decimal" value="'+v(o.scr)+'" placeholder="e.g. 110"><select name="unit"><option value="umol"'+(o.unit!=="mgdl"?" selected":"")+'>µmol/L</option><option value="mgdl"'+(o.unit==="mgdl"?" selected":"")+'>mg/dL</option></select></span></label></div></form>'+
 '<div id="crOut" aria-live="polite">'+crResult(o)+'</div>'+
 '<p class="alg-ref">Equation: CrCl = (140 − age) × weight ÷ (72 × SCr in mg/dL), × 0.85 if female (Cockcroft DW, Gault MH. Nephron 1976;16:31–41). IBW: Devine (Drug Intell Clin Pharm 1974;8:650–5). Weight selection by BMI: Pharmacotherapy 2012;32:604–12; as presented by MDCalc (Creatinine Clearance, Cockcroft-Gault Equation). For drug dosing; CKD staging uses eGFR (KDIGO 2012). Independent check before use.</p></section>'+(rn===false?'':rnHTML({drug:o.drug||null,crcl:R0.err?null:Math.round(R0.val),mode:"crcl"}))+'</div>';}

/* conversation */
function article(q){var out=document.getElementById("askOut");var art=document.createElement("article");art.className="qa as-admixa";var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";a.innerHTML='<span class="qa-av" aria-hidden="true"></span><div class="qa-body"><p class="as-badge m-admixa"><i></i>Admixa · IV, injectable &amp; chemotherapy preparation</p></div>';art.appendChild(a);out.hidden=false;out.appendChild(art);return {art:art,body:a.querySelector(".qa-body")};}
function fu(body,items){var f=document.createElement("div");f.className="bk-fu";items.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;b.setAttribute("data-q",x);f.appendChild(b);});body.appendChild(f);}
function finish(A,a,q){var d=a&&a.d;if(d)AX.st.ctx={id:d.id,p:a.p};
 track("admixa_ask",{q:a&&a.kind!=="none"?String(q).slice(0,80):null,qlen:String(q).length,intent:a?a.kind:"none",id:d?d.id:null,level:a&&a.sc?a.sc.level:null});
 document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"admixa",intent:a?a.kind:"none",title:d?AX.shortName(d):null,art:A.art}}));
 try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}}
/* a dose example only for medicines that have the preparation planner, taken from the planner's own vial and range */
function doseHint(id){var d=AX.byId(id),pid=d&&AdmixaEngine.NLU.PREPMAP[d.id];if(!pid)return null;var p=AdmixaEngine.PREP.D.find(function(x){return x.id===pid;});if(!p)return null;
 var mg=d.id.indexOf("vanco")>-1?1500:p.vials[0].mg;mg=Math.min(Math.max(mg,p.range[0]),p.range[1]);return AX.shortName(d)+" "+(mg>=1000&&mg%1000===0?(mg/1000)+" g":mg+" mg");}
function followups(a){var d=a&&a.d;if(!d)return ["Which medicines need dextrose only?","Vancomycin 1.5 g q12h","Meropenem"];var n=AX.shortName(d),pid=AdmixaEngine.NLU.PREPMAP[d.id];
 var L=[];if(a.kind!=="prep"&&pid){var dh=doseHint(d.id);if(dh)L.push(dh);}L.push("How long is "+n+" stable?");L.push("Which diluent for "+n+"?");if(a.kind!=="field")L.push("Infusion rate for "+n);return L.slice(0,3);}
function answer(q){var a=AX.converse(q),A=article(q);
 var t=document.createElement("div");t.className="bk-txt ax-txt";t.innerHTML=AX.md(AX.offlineText(a));A.body.appendChild(t);
 if(a&&["prep","mono","search","compare"].indexOf(a.kind)>-1){var h=mount(A.body,cardHTML(a),a);}
 if(a&&a.d&&a.kind!=="prep"&&hasCalc(a.d.id))mountQuick(A.body,a.d);
 fu(A.body,followups(a));finish(A,a,q);return a;}
/* the allergy check is its own module: own badge, colour and analytics (it reuses the card renderer only) */
function alArticle(q){var out=document.getElementById("askOut");var art=document.createElement("article");art.className="qa as-allergy";var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";a.innerHTML='<span class="qa-av" aria-hidden="true"></span><div class="qa-body"><p class="as-badge m-allergy"><i></i>Allergy Check · Anti-infective cross-allergy</p></div>';art.appendChild(a);out.hidden=false;out.appendChild(art);return {art:art,body:a.querySelector(".qa-body")};}
function alAnswer(q){var o=alParse(q),A=alArticle(q),t=document.createElement("div");t.className="bk-txt ax-txt";t.innerHTML=AX.md(alText(o));A.body.appendChild(t);
 var h=mount(A.body,alHTML(o),{kind:"allergy"});h._al=o;
 fu(A.body,["Penicillin allergy: can I give ceftriaxone?","Amoxicillin anaphylaxis: can I give cefazolin?","Ceftazidime allergy: can I give aztreonam?"]);
 track("allergy_ask",{q:String(q).slice(0,80),qlen:String(q).length,intent:o.target?"pair":"list",id:o.allergen,level:o.rx});
 document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"allergy",intent:o.target?"pair":"list",title:"Allergy check",art:A.art}}));try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}return {kind:"allergy"};}
/* Calculators is its own module: own badge, colour and analytics */
function calcArticle(q,sub){var out=document.getElementById("askOut");var art=document.createElement("article");art.className="qa as-calc";var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";a.innerHTML='<span class="qa-av" aria-hidden="true"></span><div class="qa-body"><p class="as-badge m-calculators"><i></i>Calculators · '+esc(sub)+'</p></div>';art.appendChild(a);out.hidden=false;out.appendChild(art);return {art:art,body:a.querySelector(".qa-body")};}
function calcDone(A,intent,title,q){track("calc_ask",{q:String(q).slice(0,80),qlen:String(q).length,intent:intent});document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"calculators",intent:intent,title:title,art:A.art}}));try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}return {kind:intent};}
function crAnswer(q){var o=crParse(q);o.drug=rnFind(q);var A=calcArticle(q,"Creatinine clearance"),R=crCalc(o),t=document.createElement("div");t.className="bk-txt ax-txt";
 t.innerHTML=AX.md(R.err?"Here is the **creatinine clearance (Cockcroft-Gault) calculator**. "+R.err.replace("Enter","Enter the")+" The result updates as you type.":"**Estimated CrCl: "+Math.round(R.val)+" mL/min** (Cockcroft-Gault, "+({actual:"actual",ibw:"ideal",adj:"adjusted"}[R.use])+" body weight "+crR1(R.w)+" kg). "+R.why);A.body.appendChild(t);
 mount(A.body,crHTML(o),{kind:"crcl"});fu(A.body,["CrCl female 78 years 52 kg 155 cm creatinine 95","CrCl male 45 years 120 kg 175 cm creatinine 1.3 mg/dL","Alligation 50% and 5% to make 10% 500 mL"]);
 return calcDone(A,"crcl","CrCl (Cockcroft-Gault)",q);}
function calcHub(q){var A=calcArticle(q,"Pharmacy calculators"),t=document.createElement("div");t.className="bk-txt ax-txt";t.innerHTML=AX.md("**Pharmacy calculators:** creatinine clearance (Cockcroft-Gault) with **renal dose adjustment** of anti-infectives underneath, and alligation. Fill in a card; results update at once.");A.body.appendChild(t);
 mount(A.body,crHTML({sex:null,age:null,wt:null,ht:null,scr:null,unit:"umol"})+algHTML({hi:null,lo:null,want:null,vol:null,have:null,unit:"%"}),{kind:"calc"});
 return calcDone(A,"hub","Calculators",q);}
function calcIs(q,hasDrug){return rnIs(q)||algIs(q)||crIs(q,hasDrug)||/^\s*(pharmacy\s+)?(calculators?|calc|calcs)\s*$/i.test(String(q||""));}
function calcAnswer(q){if(rnIs(q)&&!/\b(age|years?|yrs?|kg|creatinine\s+\d|scr)\b/i.test(q))return rnAnswer(q);if(algIs(q))return algAnswer(q);if(crIs(q,false))return crAnswer(q);return calcHub(q);}
function algAnswer(q){var o=algParse(q),A=calcArticle(q,"Alligation"),R=algCalc(o.hi,o.lo,o.want,o.vol,o.have,o.unit),t=document.createElement("div");t.className="bk-txt ax-txt";
 var u=o.unit;t.innerHTML=AX.md((o.hi!=null&&o.want!=null&&!R.err)?("**Alligation:** mix **"+algFmt(R.ph)+" parts of "+algFmt(R.hi)+" "+u+"** with **"+algFmt(R.pl)+" parts of "+algFmt(R.lo)+" "+u+"** to make "+algFmt(R.want)+" "+u+"."+(R.vol?" For **"+algFmt(R.vol)+" mL**: "+algFmt(R.vh)+" mL of "+algFmt(R.hi)+" "+u+" + "+algFmt(R.vl)+" mL of "+(R.lo===0?"diluent":algFmt(R.lo)+" "+u)+".":"")):(R.err&&o.want!=null?R.err:"Here is the **alligation calculator**. Enter the two strengths you will mix and the strength you want."));A.body.appendChild(t);
 mount(A.body,algHTML(o),{kind:"alligation"});fu(A.body,["Alligation 50% and 5% to make 10% 500 mL","Alligation 23.4% NaCl and water to make 3% 100 mL","CrCl male 65 years 80 kg 170 cm creatinine 110"]);
 return calcDone(A,"alligation","Alligation calculator",q);}
function openMono(id){var d=AX.byId(id);if(!d)return;var A=article(AX.shortName(d)+": full monograph");
 var h=mount(A.body,monoHTML(id),{d:d});h._monoId=id;fu(A.body,followups({d:d,kind:"mono"}));
 AX.st.ctx={id:id,p:{}};track("admixa_open",{id:id});document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"admixa",intent:"mono",title:AX.shortName(d),art:A.art}}));try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}}
/* parse without answering (router + live strip) */
function parse(q){return AdmixaEngine.NLU.parse(q,AX.drugs);}
/* rebuild after an administrator adds, edits or removes a monograph (keeps the conversation context) */
function rebuild(){syncCalc();var c=AX.st.ctx;AX=AdmixaUI.make(AdmixaEngine.DATA);AX.st.ctx=(c&&c.id&&AX.byId(c.id))?c:{};if(window.Admixa)window.Admixa.ui=AX;}
/* ===== Renal dose adjustment (Calculators): anti-infectives, adults. Every dose is shown with its own source; sources are never merged.
   Bands come from the institutional guide (UCSF IDMP) or, where it gives none, from the label / guideline named on the row. ===== */
function RN(){return window.RENAL_DATA||{drugs:[],sources:{}};}
function rnDrug(id){return RN().drugs.find(function(d){return d.id===id;})||null;}
var RN_KEY=/\b(renal(?:ly)?|kidney|crcl|cr\s?cl|clcr|creatinine clearance|gfr|egfr|dialy\w*|ha?emodialy\w*|hd|crrt|cvvh\w*|cvvhd\w*|sled\w*|pirrt|capd|peritoneal|esrd|eskd|aki|renal impairment)\b/i;
function rnFind(q){var t=" "+String(q||"").toLowerCase().replace(/[^a-z0-9\- ]+/g," ")+" ",best=null,bl=0;
 RN().drugs.forEach(function(d){var names=[d.name.toLowerCase().replace(/\(.*?\)/g," ").replace(/\b(iv|oral|axetil)\b/g," ").trim()].concat(String(d.aliases||"").toLowerCase().split(","));
  names.forEach(function(n){n=n.trim();if(n.length<3)return;var re=new RegExp("(^|[^a-z])"+n.replace(/[-\s]+/g,"[-\\s]?")+"([^a-z]|$)");if(re.test(t)&&n.length>bl){best=d.id;bl=n.length;}});});return best;}
function rnIs(q){q=String(q||"");return !!(RN_KEY.test(q)&&rnFind(q))||/\brenal dos(e|ing)\b|\bdose adjust\w* (for|in) (renal|kidney)/i.test(q);}
function rnParse(q){q=String(q||"");var o={drug:rnFind(q),crcl:null,mode:"crcl"};
 var m=q.match(/\b(?:crcl|cr\s?cl|clcr|creatinine clearance|gfr|egfr)\s*(?:of|is|=|:|~)?\s*(\d{1,3}(?:\.\d+)?)/i)||q.match(/(\d{1,3}(?:\.\d+)?)\s*(?:ml\s*\/\s*min)/i);if(m)o.crcl=parseFloat(m[1]);
 if(/\b(crrt|cvvh\w*|cvvhd\w*|continuous renal|continuous ha?emo)/i.test(q))o.mode="crrt";else if(/\b(sled\w*|pirrt|extended daily dialy\w*|sustained low)/i.test(q))o.mode="sled";else if(/\b(ha?emodialy\w*|\bhd\b|ihd|intermittent dialy\w*|on dialysis|dialysis patient|esrd|eskd)\b/i.test(q))o.mode="hd";
 return o;}
/* the band(s) a CrCl falls in; on a boundary the source leaves open, both neighbours are returned */
function rnBands(r,c){var v=Math.round(c),h=r.bands.filter(function(b){return v>=b.r[0]&&v<=b.r[1];});var edge=h.length>1;
 if(!h.length){h=r.bands.filter(function(b){return b.r[0]===v+1||b.r[1]===v-1;});edge=h.length>0;}return {hit:h,edge:edge};}
function rnSrc(k,ed){var S=RN().sources[k]||{name:k};return '<span class="rn-src" title="'+esc(S.kind||"")+'">'+esc(ed||S.name)+'</span>';}
function rnResult(o){var d=o.drug&&rnDrug(o.drug);if(!d)return '<p class="note info"><span>Choose a medicine to see its renal dose.</span></p>';
 var h='<div class="rn-head"><b>'+esc(d.name)+'</b><span>'+esc(d.cls)+'</span></div>';
 if(d.note)h+='<p class="note warn"><span>'+esc(d.note)+'</span></p>';
 if(o.mode==="crcl"){
  if(o.crcl==null||!isFinite(o.crcl)){h+='<p class="note info"><span>Enter the CrCl (or calculate it above) to see the dose for this patient.</span></p>';}
  else if(o.crcl<0||o.crcl>250){h+='<p class="note warn"><span>CrCl '+esc(o.crcl)+' mL/min is outside the plausible range (0–250).</span></p>';}
  else if(!d.regimens.length){h+='<p class="note info"><span>No CrCl bands for this medicine in the sources held; see the references below.</span></p>';}
  else{var v=Math.round(o.crcl);h+='<p class="rn-at">Dose at <b>CrCl '+v+' mL/min</b> (adults, by indication)</p><div class="rn-regs">';
   d.regimens.forEach(function(r){var B=rnBands(r,v);
    h+='<div class="rn-reg"><p class="rn-lab">'+esc(r.label)+'</p>'+(B.hit.length?B.hit.map(function(b){return '<p class="rn-dose"><span class="rn-band">CrCl '+esc(b.t)+'</span><b>'+esc(b.dose)+'</b></p>';}).join(""):'<p class="rn-dose"><span class="rn-band">—</span><b>Not stated by this source at this CrCl</b></p>')+
    (B.edge?'<p class="rn-edge">This CrCl sits on a band boundary the source leaves open; both neighbouring bands are shown.</p>':'')+'<p class="rn-by">'+rnSrc(r.src)+'</p>'+
    '<details class="rn-all"><summary>All bands</summary><table><tbody>'+r.bands.map(function(b){var on=B.hit.indexOf(b)>-1;return '<tr'+(on?' class="on"':'')+'><td>'+esc(b.t)+'</td><td>'+esc(b.dose)+'</td></tr>';}).join("")+'</tbody></table></details></div>';});
   h+='</div>';}}
 else{var L=d[o.mode]||[],lab={hd:"Intermittent haemodialysis",crrt:"Continuous renal replacement therapy (CRRT)",sled:"SLED / SLED-f (prolonged intermittent RRT)"}[o.mode];
  h+='<p class="rn-at"><b>'+lab+'</b></p>'+(L.length?L.map(function(x){return '<div class="rn-reg"><p class="rn-dose"><b>'+esc(x.text)+'</b></p><p class="rn-by">'+rnSrc(x.src,x.ed)+'</p></div>';}).join(""):'<p class="note info"><span>No '+lab.toLowerCase()+' recommendation in the sources held for this medicine; see the references below.</span></p>');
  if(o.mode==="crrt"&&L.some(function(x){return x.src==="UCSFD";}))h+='<p class="rn-edge">'+esc(RN().sources.UCSFD.note)+'</p>';}
 var R=d.refs||[];if(R.length)h+='<details class="rn-refs" open><summary>Other accredited references ('+R.length+')</summary>'+R.map(function(x){return '<div class="rn-ref">'+rnSrc(x.src,x.ed)+'<p>'+esc(x.text)+'</p></div>';}).join("")+'</details>';
 /* a Lexicomp / UpToDate line appears only once a pharmacist has recorded that check */
 if(d.lexicomp||d.uptodate)h+='<p class="rn-ver">'+(d.lexicomp?'<span class="ok">Lexicomp: '+esc(d.lexicomp)+'</span>':'')+(d.uptodate?'<span class="ok">UpToDate: '+esc(d.uptodate)+'</span>':'')+'</p>';
 return h;}
function rnOpts(sel){var D=RN().drugs.slice().sort(function(a,b){return a.name.localeCompare(b.name);});return '<option value="">Choose a medicine…</option>'+D.map(function(d){return '<option value="'+d.id+'"'+(d.id===sel?' selected':'')+'>'+esc(d.name)+'</option>';}).join("");}
function rnHTML(o){var m=o.mode||"crcl",B=function(k,l){return '<button type="button" data-rmode="'+k+'" aria-pressed="'+(m===k)+'">'+l+'</button>';};
 return '<section class="card qp rn"><h2>Renal dose adjustment · anti-infectives</h2><form data-renal autocomplete="off">'+
  '<div class="qrow"><label>Medicine<select name="drug">'+rnOpts(o.drug)+'</select></label><label>CrCl (mL/min)<input name="crcl" inputmode="decimal" value="'+(o.crcl==null?"":o.crcl)+'" placeholder="from the calculator"></label></div>'+
  '<fieldset class="al-rx rn-mode"><legend>Kidney function</legend>'+B("crcl","By CrCl")+B("hd","Haemodialysis")+B("crrt","CRRT")+B("sled","SLED")+'</fieldset><input type="hidden" name="mode" value="'+m+'"></form>'+
  '<div id="rnOut" aria-live="polite">'+rnResult(o)+'</div>'+
  '<p class="alg-ref">Adults only. Doses differ by indication; each row names its source and edition. Sources: UCSF Health IDMP adult dosing (non-dialysis; haemodialysis and CRRT), AHFS Drug Information, US FDA and UK SmPC labels, International Consensus Guidelines for the Polymyxins (2019), UK Renal Pharmacy Group SLED guidance (2020). Confirm against HMC antimicrobial policy and the ID/clinical pharmacist before prescribing.</p></section>';}
function rnAnswer(q){var o=rnParse(q),A=calcArticle(q,"Renal dose adjustment"),d=o.drug&&rnDrug(o.drug),t=document.createElement("div");t.className="bk-txt ax-txt";
 var msg=!d?"Here is the **renal dose adjustment** tool for anti-infectives. Choose a medicine and enter the CrCl, or pick haemodialysis, CRRT or SLED.":
  o.mode!=="crcl"?"**"+d.name+"** in **"+{hd:"intermittent haemodialysis",crrt:"CRRT",sled:"SLED"}[o.mode]+"** — each recommendation is shown with its source.":
  o.crcl==null?"**"+d.name+"**: enter the CrCl (or calculate it with the CrCl calculator) to see the dose. All bands and references are below.":"**"+d.name+"** at **CrCl "+Math.round(o.crcl)+" mL/min** — the dose for each indication is shown with its source.";
 t.innerHTML=AX.md(msg);A.body.appendChild(t);var h=mount(A.body,'<div class="mcardwrap">'+rnHTML(o)+'</div>',{kind:"renal"});
 fu(A.body,[d?d.name.replace(/\s*\(.*\)/,"")+" in haemodialysis":"Meropenem renal dose CrCl 25","Cefepime dose CrCl 40","CrCl male 65 years 80 kg 170 cm creatinine 110"]);
 track("renal_ask",{drug:o.drug,mode:o.mode,band:o.crcl!=null?crBand(o.crcl):null});
 return calcDone(A,"renal","Renal dose adjustment",q);}
window.Calc={is:calcIs,answer:calcAnswer,crcl:{parse:crParse,calc:crCalc},alligation:{parse:algParse,calc:algCalc},renal:{is:rnIs,parse:rnParse,find:rnFind,bands:rnBands,result:rnResult}};
/* administrators can add, edit and remove agents and pair rules (Admin → Allergy agents / Allergy pair rules) */
window.ALLERGY_ADMIN=window.ALLERGY_ADMIN||{drugs:AL_D.map(function(d){return {id:d[0],name:d[1],cls:d[2],aliases:d[3]};}),pairs:[]};
function alReindex(){var D=ALLERGY_ADMIN.drugs;AL_D.length=0;D.forEach(function(d){AL_D.push([d.id,d.name,d.cls,String(d.aliases||"")]);});
 AL_KEYS=[];AL_D.forEach(function(d){d[3].split(",").forEach(function(a){a=alNorm(a);if(a)AL_KEYS.push([a,d[0]]);});});AL_KEYS.sort(function(a,b){return b[0].length-a[0].length;});
 AL_O={};ALLERGY_ADMIN.pairs.forEach(function(x){if(x&&x.a&&x.b)AL_O[alK(x.a,x.b)]={v:x.v,why:x.why,src:x.src};});}
window.AllergyCheck={is:alIs,answer:alAnswer,parse:alParse,pair:alPair,drugs:AL_D,classes:AL_CLS,reindex:alReindex};
window.Admixa={isAlligation:algIs,alligation:{parse:algParse,calc:algCalc},calcEntry:calcEntry,syncCalc:syncCalc,builtInCalc:function(id){var v=AdmixaEngine.NLU.PREPMAP[id];return !!v&&String(v).indexOf("adm:")!==0;},doseHint:doseHint,rebuild:rebuild,answer:answer,open:openMono,parse:parse,ui:AX,mountInto:function(el,a){var h=mount(el,cardHTML(a),a);if(a&&a.d&&a.kind!=="prep"&&hasCalc(a.d.id))mountQuick(el,a.d);return h;},hasCalc:hasCalc,mountMono:function(el,id){var h=mount(el,monoHTML(id),{d:AX.byId(id)});h._monoId=id;return h;},
 hasContext:function(){return !!AX.st.ctx.id;},contextName:function(){var d=AX.st.ctx.id&&AX.byId(AX.st.ctx.id);return d?AX.shortName(d):null;},clear:function(){AX.st.ctx={};},
 fieldQuestion:function(q){var t=AdmixaEngine.NLU.norm(q);return AX.FIELD_Q.some(function(f){return f[0].test(t);});},suggest:function(q){return AX.acMatches(q);}};
})();
