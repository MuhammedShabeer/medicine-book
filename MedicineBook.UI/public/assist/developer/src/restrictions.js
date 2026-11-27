/* Hulool Assist — Restrictions module (HMC formulary restrictions).
   Data: HMC Formulary list (30 Dec 2024), HMC Formulary Restrictions register (1 Jan 2025) and the HMC list of
   items restricted to Qatari patients (1 Jan 2025), unchanged from the Hulool 360° Formulary restrictions app.
   Types, condition flags, labels and colours follow that app. The register wording is always shown verbatim. */
(function(){
"use strict";
var DATA=window.RESTRICT_DATA;if(!DATA)return;
var RS=DATA.restrictions,IT=DATA.items,byR={};
var TYPES={init:{label:"Initial prescribing",color:"--hfr-init",hint:"A specialty starts therapy; others may continue"},
 ams:{label:"ID / antimicrobial",color:"--hfr-ams",hint:"Infectious Diseases team controls prescribing"},
 senior:{label:"Consultant or specialist",color:"--hfr-senior",hint:"Prescribing limited by grade"},
 note:{label:"Approval record",color:"--hfr-note",hint:"Approval history, no prescriber limit stated"},
 spec:{label:"Specialty or team",color:"--hfr-spec",hint:"Use limited to named services"},
 free:{label:"No restriction listed",color:"--hfr-free",hint:"No register entry linked"}};
var FLAGS={qatari:{label:"Qatari patients only",tone:"red",hint:"Eligibility limited by nationality"},cd:{label:"Controlled drug",tone:"red",hint:"Controlled drug status in register"},
 nominated:{label:"Nominated prescribers",tone:"amber",hint:"Only named consultants may prescribe"},form:{label:"Varies by dosage form",tone:"amber",hint:"Restriction applies to some forms only"},
 criteria:{label:"Criteria or protocol",tone:"",hint:"Indication, protocol or checklist applies"},consultant:{label:"Consultant level",tone:"",hint:"Wording mentions consultants"}};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function norm(s){return String(s||"").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function track(n,p){try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.track)Spectra.analytics.track(n,p||{});}catch(e){}}
function list(a){return a.length<2?(a[0]||""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];}
/* plain-language summary of who may prescribe (as in the restrictions app) */
function summary(r){var sp=(r.specialties||[]).filter(function(x){return x!=="Infectious Diseases";}),n=sp.slice(0,3),more=sp.length>3?" and others":"";
 switch(r.type){case "ams":return sp.length?"Infectious Diseases team, plus "+list(n)+more:"Infectious Diseases team only";
  case "init":return sp.length?"Initial prescribing by "+list(n)+more:"Initial prescribing is restricted";
  case "spec":return sp.length?"Restricted to "+list(n)+more:"Restricted use. Read the register wording";
  case "senior":return "Consultants and specialists or fellows";case "note":return "Approval record. Read the register wording";default:return "No restriction listed";}}
function flagsOf(r,items){var f=(r&&r.conditions||[]).slice();if(items&&items.some(function(i){return i.qatariOnly;})&&f.indexOf("qatari")<0)f.push("qatari");if(r&&/controlled/i.test(r.status||"")&&f.indexOf("cd")<0)f.push("cd");return f;}

/* ---------- index: generic names, synonyms in [brackets], and item names ---------- */
var KEYS=[];
function base(s){return norm(String(s).replace(/\[.*?\]/g," ").replace(/\(.*?\)/g," "));}
var SYN={"tazocin":"piperacillin and tazobactam","pip tazo":"piperacillin and tazobactam","piptazo":"piperacillin and tazobactam","avycaz":"ceftazidime and avibactam","zavicefta":"ceftazidime and avibactam","zerbaxa":"ceftolozane tazobactam","ambisome":"amphotericin b","fetroja":"cefiderocol","tygacil":"tigecycline","zyvox":"linezolid","cubicin":"daptomycin","colistin":"colistimethate","targocid":"teicoplanin","vfend":"voriconazole","cancidas":"caspofungin","meronem":"meropenem","invanz":"ertapenem"};
function synKeys(){Object.keys(SYN).forEach(function(k){var t=SYN[k],hit=false;RS.forEach(function(r){var b=base(r.generic);if(b===t){KEYS.push({k:norm(k),r:r.id});hit=true;}});if(!hit&&IKEYS[t]){IKEYS[norm(k)]=IKEYS[t];KEYS.push({k:norm(k),item:1});}});}
function itemKey(n){return norm(String(n).replace(/\(.*$/,"").replace(/\s\d.*$/,""));}
/* (re)build the index from the data; called again after an administrator edits the register */
var IKEYS={};
function reindex(){RS=DATA.restrictions;IT=DATA.items;byR={};RS.forEach(function(r){byR[r.id]=r;});KEYS=[];
RS.forEach(function(r){var b=base(r.generic);if(b.length>=3)KEYS.push({k:b,r:r.id});if(/ and /.test(b))KEYS.push({k:b.replace(/ and /g," "),r:r.id});var m=String(r.generic).match(/\[(.*?)\]/g);if(m)m.forEach(function(x){var s=norm(x);if(s.length>=3)KEYS.push({k:s,r:r.id});});});
IKEYS={};IT.forEach(function(i){var k=itemKey(i.name);if(k.length>=3)(IKEYS[k]=IKEYS[k]||[]).push(i);});
Object.keys(IKEYS).forEach(function(k){KEYS.push({k:k,item:1});});
synKeys();
KEYS.sort(function(a,b){return b.k.length-a.k.length;});
}
reindex();
var STOP={"is":1,"the":1,"restricted":1,"restriction":1,"restrictions":1,"formulary":1,"who":1,"can":1,"prescribe":1,"approval":1,"for":1,"a":1,"of":1,"and":1,"criteria":1,"on":1,"hmc":1,"drug":1,"medicine":1};
function match(q){
 var t=" "+norm(q)+" ",hits=[],used=[];
 for(var i=0;i<KEYS.length;i++){var K=KEYS[i];if(K.k.length<4&&!/^(atg|ivig)$/.test(K.k))continue;
  var at=t.indexOf(" "+K.k+" ");if(at<0)continue;
  if(used.some(function(u){return at+1<u[1]&&at+1+K.k.length>u[0];})&&!hits.some(function(h){return h.k===K.k;}))continue;
  used.push([at+1,at+1+K.k.length]);hits.push(K);}
 if(!hits.length){/* prefix match on a single word (e.g. "linezol"), at least 5 letters */
  var w=norm(q).split(" ").filter(function(x){return x.length>=5&&!STOP[x];});
  w.forEach(function(x){KEYS.forEach(function(K){if(K.k.indexOf(x)===0&&!hits.some(function(h){return h.k===K.k;}))hits.push(K);});});
  hits=hits.slice(0,8);}
 var rids={},items=[];
 hits.forEach(function(h){if(h.r)rids[h.r]=1;else (IKEYS[h.k]||[]).forEach(function(i){if(items.indexOf(i)<0)items.push(i);});});
 items.forEach(function(i){if(i.restrictionId)rids[i.restrictionId]=1;});
 Object.keys(rids).forEach(function(id){IT.forEach(function(i){if(i.restrictionId===id&&items.indexOf(i)<0)items.push(i);});});
 var res=Object.keys(rids).map(function(id){return byR[id];}).filter(Boolean);
 var free=items.filter(function(i){return !i.restrictionId;});
 return {restrictions:res,items:items,free:free,found:res.length+items.length>0,keys:hits.map(function(h){return h.k;})};
}
/* by Cerner item number */
function byItem(no){return IT.filter(function(i){return i.itemNo===String(no);});}

/* ---------- card ---------- */
function card(r,items){
 var ty=TYPES[r?r.type:"free"]||TYPES.spec,fl=flagsOf(r,items),its=(items||[]).filter(function(i){return r?i.restrictionId===r.id:!i.restrictionId;});
 var h='<div class="rx-card" style="--rx:var('+ty.color+')"><div class="rx-head"><span class="rx-ic" aria-hidden="true">'+(r?(r.type==="ams"?"🛡":r.type==="init"?"▶":r.type==="senior"?"🎓":r.type==="note"?"📜":"🩺"):"✓")+'</span><div><p class="rx-type">'+esc(ty.label)+(r&&r.status?' · <b>'+esc(r.status.replace(/\s+/g," "))+'</b>':'')+'</p><h3>'+esc(r?r.generic:(its[0]?its[0].name:""))+'</h3><p class="rx-sum">'+esc(r?summary(r):"On the HMC formulary · no restriction listed")+'</p></div></div>';
 if(r){h+='<div class="rx-word"><p class="rx-wl">Register wording</p>'+esc(r.wording).split("\n").map(function(x){return x.trim()?"<p>"+x+"</p>":"";}).join("")+'</div>';
  if(fl.length)h+='<div class="rx-flags">'+fl.map(function(f){var F=FLAGS[f];return F?'<span class="rx-flag t-'+(F.tone||"n")+'" title="'+esc(F.hint)+'">'+esc(F.label)+'</span>':"";}).join("")+'</div>';
  if(r.specialties&&r.specialties.length)h+='<div class="rx-specs"><p class="rx-wl">Specialties named</p>'+r.specialties.map(function(s){return '<span>'+esc(s)+'</span>';}).join("")+'</div>';
  if(r.approved||r.available)h+='<p class="rx-dates">'+(r.approved?"Approved "+esc(r.approved):"")+(r.approved&&r.available?" · ":"")+(r.available?"Available since "+esc(r.available):"")+'</p>';}
 if(its.length){h+='<div class="rx-items"><p class="rx-wl">Formulary items ('+its.length+')</p>'+its.slice(0,12).map(function(i){return '<div class="rx-item"><span class="rx-no">'+esc(i.itemNo)+'</span><span class="rx-nm">'+esc(i.name)+'</span><span class="rx-uom">'+esc(i.uom)+'</span>'+(i.qatariOnly?'<span class="rx-q" title="'+esc(i.qatariWording||"")+'">Qatari only'+(i.qatariWording?": "+esc(i.qatariWording):"")+'</span>':'')+'</div>';}).join("")+(its.length>12?'<p class="rx-more">+ '+(its.length-12)+' more items</p>':'')+'</div>';}
 h+='<p class="rx-src">'+esc(DATA.source)+'. Confirm current status in the HMC formulary before prescribing.</p></div>';
 return h;
}
function cardsFor(q){var M=/\b89\d{8}\b/.exec(q),m=M?{restrictions:[],items:byItem(M[0])}:match(q);
 if(M){m.items.forEach(function(i){if(i.restrictionId&&byR[i.restrictionId]&&m.restrictions.indexOf(byR[i.restrictionId])<0)m.restrictions.push(byR[i.restrictionId]);});m.found=m.items.length>0;}
 var html=m.restrictions.slice(0,4).map(function(r){return card(r,m.items);}).join("");
 var free=m.items.filter(function(i){return !i.restrictionId;});if(free.length)html+=card(null,free);
 return {m:m,html:html};}

/* ---------- conversation ---------- */
function article(q){var out=document.getElementById("askOut");var art=document.createElement("article");art.className="qa as-restrictions";var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";a.innerHTML='<span class="qa-av" aria-hidden="true"></span><div class="qa-body"><p class="as-badge m-restrictions"><i></i>HMC Restrictions · Restricted medicines</p></div>';art.appendChild(a);out.hidden=false;out.appendChild(art);return {art:art,body:a.querySelector(".qa-body")};}
function fu(body,items){var f=document.createElement("div");f.className="bk-fu";items.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;b.setAttribute("data-q",x);f.appendChild(b);});body.appendChild(f);}
function answer(q){var C=cardsFor(q),A=article(q),m=C.m,t=document.createElement("div");t.className="bk-txt";
 if(!m.found)t.innerHTML="<p>I couldn't find that in the HMC formulary list (30 Dec 2024) or the restrictions register. It may be non-formulary, or listed under another name: try the generic name or the Cerner item number.</p>";
 else if(m.restrictions.length){var r=m.restrictions[0];t.innerHTML="<p><b>"+esc(r.generic)+"</b>: "+esc(TYPES[r.type].label)+" restriction. "+esc(summary(r))+"."+(m.restrictions.length>1?" The register has "+m.restrictions.length+" matching entries; each is shown.":"")+"</p>";}
 else t.innerHTML="<p><b>"+esc(m.items[0].name)+"</b> is on the HMC formulary with <b>no restriction listed</b>.</p>";
 A.body.appendChild(t);var c=document.createElement("div");c.className="rx-wrap";c.innerHTML=C.html;A.body.appendChild(c);
 var nm=m.restrictions[0]?base(m.restrictions[0].generic):(m.items[0]?itemKey(m.items[0].name):null),L=[];
 if(nm){L.push(nm.replace(/\b\w/g,function(x){return x.toUpperCase();}));}L.push("Which medicines need ID approval?");fu(A.body,L);
 track("restriction_ask",{q:m.found?String(q).slice(0,80):null,qlen:String(q).length,n:m.restrictions.length,items:m.items.length});
 document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"restrictions",intent:m.found?"restriction":"none",title:m.restrictions[0]?m.restrictions[0].generic:(m.items[0]?m.items[0].name:null),art:A.art}}));
 try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}}
/* category lists: "which medicines need ID approval", "qatari only", "controlled" */
function listFor(q){var t=norm(q);var f=null,label="";
 if(/\b(id|infectious|antimicrobial|ams)\b/.test(t)){f=function(r){return r.type==="ams";};label="ID / antimicrobial restrictions";}
 else if(/\bqatari\b/.test(t)){var qi=IT.filter(function(i){return i.qatariOnly;});return {label:"Items restricted to Qatari patients",items:qi};}
 else if(/\bcontrolled\b/.test(t)){f=function(r){return /controlled/i.test(r.status);};label="Controlled drugs in the register";}
 else if(/\binitial\b/.test(t)){f=function(r){return r.type==="init";};label="Initial-prescribing restrictions";}
 return f?{label:label,restrictions:RS.filter(f)}:null;}
function answerList(q,L){var A=article(q),t=document.createElement("div");t.className="bk-txt";var n=L.restrictions?L.restrictions.length:L.items.length;
 t.innerHTML="<p><b>"+n+"</b> "+esc(L.label.toLowerCase())+". Tap one to open its entry.</p>";A.body.appendChild(t);
 var c=document.createElement("div");c.className="rx-list";c.innerHTML=(L.restrictions?L.restrictions.map(function(r){return '<button type="button" data-q="Is '+esc(base(r.generic))+' restricted?" style="--rx:var('+TYPES[r.type].color+')"><b>'+esc(r.generic)+'</b><span>'+esc(summary(r))+'</span></button>';}):L.items.map(function(i){return '<button type="button" data-q="'+esc(i.itemNo)+' restriction" style="--rx:var(--hfr-red)"><b>'+esc(i.name)+'</b><span>'+esc(i.qatariWording||"Qatari patients only")+'</span></button>';})).join("");A.body.appendChild(c);
 track("restriction_list",{label:L.label,n:n});document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"restrictions",intent:"list",art:A.art}}));try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}}
window.Restrictions={match:match,cardsFor:cardsFor,answer:function(q){var L=listFor(q);if(L&&!match(q).restrictions.length)answerList(q,L);else answer(q);},listFor:listFor,summary:summary,types:TYPES,flags:FLAGS,data:DATA,byItem:byItem,reindex:reindex};
})();
