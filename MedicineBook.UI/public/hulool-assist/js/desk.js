/* spectra. (edition 5.0) — conversational shell in the "bench." style.
   Adds to each answer: a one-line summary computed from the chart, card head tiles, contextual follow-ups,
   an on-demand spectrum map (the Spectral Orrery), copy; plus sidebar (recent / try asking / browse),
   context-aware quick actions, live understanding, and the full chart ("explore" mode).
   Reads app.js data only; never writes clinical content. Loaded after ask.js, orrery.js and ui.js. */
(function(){
"use strict";
var root=document.documentElement;
function $(id){return document.getElementById(id);}
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function track(n,p){try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.track)Spectra.analytics.track(n,p||{});}catch(e){}}
function store(k,v){try{if(v===undefined){var x=localStorage.getItem("spectra.desk."+k);return x?JSON.parse(x):null;}localStorage.setItem("spectra.desk."+k,JSON.stringify(v));}catch(e){return null;}}
function reduced(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}

/* ---------- theme: paper (light) by default ---------- */
var saved=null;try{saved=localStorage.getItem("spectra-theme");}catch(e){}
if(saved!=="light"&&saved!=="dark")root.setAttribute("data-theme","dark");
$("nvThm").addEventListener("click",function(){var t=$("thm");if(t)t.click();});

/* ---------- data helpers ---------- */
function oName(o){try{return grp==="bac"?orgName(o):o.n;}catch(e){return o.n;}}
function oLab(o){var n=oName(o),dup=ORGS().filter(function(x){return oName(x)===n;}).length>1;return dup&&grp==="bac"?n+" ("+orgSub(o)+")":n;}
function tier(v){if(!v)return "off";if(v!==1&&v.p)return "first";if(v!==1&&v.q)return "lim";return "on";}
var TL={first:"first line",on:"active",lim:"conditional",off:"not covered"};
function drug(n){return DATA().filter(function(d){return d.n===n;})[0];}
function org(id){return ORGS().filter(function(o){return o.id===id;})[0];}
function covN(d){return ORGS().filter(function(o){return d.cov[o.id];}).length;}
function limN(d){return ORGS().filter(function(o){return tier(d.cov[o.id])==="lim";}).length;}
function totals(){var o=0,d=0;GORDER.forEach(function(g){o+=(g==="bac"?(ver==="2026"?ORG.concat(ORG26):ORG):GROUPS[g].orgs).length;d+=(g==="bac"?(ver==="2026"?DRUG26:DRUG):GROUPS[g].drugs).length;});
 var r=0;try{r=Array.isArray(REFS)?REFS.length:Object.keys(REFS).length;}catch(e){}return {o:o,d:d,r:r};}
function shortD(n){return n.length>28?n.split(/[\/(]/)[0].trim():n;}

/* ---------- one-line summary + follow-ups for each answer ---------- */
function summarise(intent,f,art){
 f=f||{};var N=ORGS().length,G=GROUPS[grp].label.toLowerCase(),d,o,s="",fu=[];
 if(intent==="coverage"){d=drug(f.drug);o=org(f.org);if(d&&o){var t=tier(d.cov[o.id]);
   s="<b>"+esc(d.n)+"</b> against <b>"+esc(oLab(o))+"</b>: "+(t==="off"?"<b>not covered</b> in this chart.":"<b>"+TL[t]+"</b>"+(t==="lim"?", under the condition below.":"."))+(art.querySelectorAll(".qa-card").length>1?" The organism name matched more than one row; each is shown.":"");
   fu=["What covers "+oName(o)+"?","Narrowest option for "+oName(o),"What does "+d.n+" miss?"];}}
 else if(intent==="organism"){o=org(f.org);if(o){var ds=drugsFor(o.id),fl=ds.filter(function(x){return tier(x.cov[o.id])==="first";}).length,lm=ds.filter(function(x){return tier(x.cov[o.id])==="lim";}).length;
   s="<b>"+ds.length+" option"+(ds.length===1?"":"s")+"</b> cover <b>"+esc(oLab(o))+"</b> in the "+esc(G)+" chart"+(fl?": "+fl+" first line":"")+(lm?(fl?", ":": ")+lm+" conditional":"")+".";
   fu=["Narrowest option for "+oName(o),"Broadest option for "+oName(o)];if(ds.length>1)fu.push(ds[0].n+" vs "+ds[1].n);}}
 else if(intent==="drug"){d=drug(f.drug);if(d){var l=limN(d);s="<b>"+esc(d.n)+"</b> ("+esc(d.c)+") covers <b>"+covN(d)+" of "+N+"</b> organisms in the "+esc(G)+" chart"+(l?", "+l+" of them conditionally":"")+".";
   fu=["What does "+d.n+" miss?","Drugs similar to "+d.n];}}
 else if(intent==="compare"){var A=drug(f.a),B=drug(f.b);if(A&&B){var both=0,a=0,b=0;ORGS().forEach(function(x){var p=!!A.cov[x.id],q=!!B.cov[x.id];if(p&&q)both++;else if(p)a++;else if(q)b++;});
   s="Both cover <b>"+both+"</b>; only <b>"+esc(shortD(A.n))+"</b> covers <b>"+a+"</b>; only <b>"+esc(shortD(B.n))+"</b> covers <b>"+b+"</b> (of "+N+").";
   fu=["What does "+A.n+" miss?","What does "+B.n+" miss?","Drugs similar to "+B.n];}}
 else if(intent==="cover"){var c=art.querySelector(".qa-card"),subs=c?c.querySelectorAll(".qa-sub"):[],first=c&&c.querySelector(".xn");var K=(f.orgs||[]).length;
   if(/^Single agents/.test(subs[0]&&subs[0].textContent||"")){var nS=subs[0].textContent.replace("Single agents ",""),row=first.closest(".xr"),cond=row&&row.querySelector(".xc.c-lim");
    s="<b>"+esc(nS)+" single agent"+(nS==="1"?"":"s")+"</b> cover all "+K+" organisms. "+(cond?"Top-ranked":"Narrowest fully active")+": <b>"+esc(first.getAttribute("data-arg"))+"</b>.";}
   else if(first)s="No single agent covers all "+K+"; the best two-agent combination is <b>"+esc((first.getAttribute("data-arg")||"").replace(" vs "," with "))+"</b>.";
   else s="Nothing in this chart covers all "+K+" organisms, alone or in pairs.";
   if(f.drugs&&f.drugs[0])fu.push("What does "+f.drugs[0]+" miss?");(f.orgs||[]).slice(0,2).forEach(function(id){var x=org(id);if(x)fu.push("Narrowest option for "+oName(x));});}
 else if(intent==="rank"){o=org(f.org);var top=f.drugs&&f.drugs[0]?drug(f.drugs[0]):null;if(o&&top){var br=/Broadest/.test(art.querySelector("h3").textContent);
   s=(br?"Broadest":"Narrowest effective")+" option for <b>"+esc(oLab(o))+"</b>: <b>"+esc(top.n)+"</b>, covering "+covN(top)+" of "+N+" organisms.";
   fu=["What does "+top.n+" miss?"];if(f.drugs[1])fu.push(f.drugs[0]+" vs "+f.drugs[1]);fu.push("What covers "+oName(o)+"?");}}
 else if(intent==="similar"){d=drug(f.drug);var tw=f.twins&&f.twins[0],pct=art.querySelector(".xs b");if(d&&tw){s="Closest spectrum to <b>"+esc(d.n)+"</b>: <b>"+esc(tw)+"</b>"+(pct?" ("+esc(pct.textContent)+" match)":"")+".";fu=[d.n+" vs "+tw,"What does "+d.n+" miss?"];}}
 else if(intent==="gaps"){d=drug(f.drug);if(d){var off=ORGS().filter(function(x){return !d.cov[x.id];});s="<b>"+esc(d.n)+"</b> misses <b>"+off.length+" of "+N+"</b> organisms in this chart"+(limN(d)?" and covers "+limN(d)+" only conditionally":"")+".";
   fu=["Drugs similar to "+d.n];if(off[0])fu.push("What covers "+oName(off[0])+"?");}}
 else if(intent==="choose")s="That matches more than one name. Which did you mean?";
 else if(intent==="mismatch")s="Those belong to different drug groups, so the chart does not pair them.";
 else if(intent==="none")s="I couldn't match that to a drug or organism in the chart.";
 return {s:s,fu:fu.slice(0,3)};
}
var GLYPH={cover:"∀",rank:"↧",similar:"≈",gaps:"∅",compare:"vs",choose:"?",mismatch:"≠",none:"?"};
function tile(card,intent){var h=card.querySelector(".qa-head h3");if(!h||card.querySelector(".bk-fdot"))return;
 var p=card.querySelector(".qa-pill"),t=p?(p.className.match(/p-(\w+)/)||[])[1]:"",txt=h.textContent.replace(/^(Covering all|Narrowest effective agents for|Broadest agents for|Spectrum twins of|What)\s*/,"").replace(/[^A-Za-z0-9]/g,"");
 var fd=el("span","bk-fdot t-"+(t||"n")+(GLYPH[intent]?" g":""),GLYPH[intent]||(txt.slice(0,2)||"Sp"));fd.setAttribute("aria-hidden","true");var hd=card.querySelector(".qa-head");hd.insertBefore(fd,hd.firstChild);}
var VD={first:["★","Yes, first-line choice","Recommended first choice in the chart."],on:["✓","Yes, covered","Active against this organism in the chart."],lim:["!","Only under conditions","Covered only in the situation described below. Read it before use."],off:["✕","No, not covered","Do not rely on this drug for this organism. See what does cover it."]};
function verdicts(art,d){
 var f=d.focus||{},N=ORGS().length;
 Array.prototype.forEach.call(art.querySelectorAll(".qa-card"),function(card){var hd=card.querySelector(".qa-head");if(!hd||card.querySelector(".lu-verdict"))return;var v=null;
  if(d.intent==="coverage"){var p=card.querySelector(".qa-pill"),t=p?(p.className.match(/p-(\w+)/)||[])[1]:null;if(t&&VD[t])v={t:t,ic:VD[t][0],big:VD[t][1],sub:VD[t][2]};}
  else if(d.intent==="organism"){/* each card carries its own organism: read its numbers from that card, not from the first focus */
   var tx=(card.querySelector(".qa-text")||{}).textContent||"",mN=tx.match(/^(\d+) options?/),mF=tx.match(/(\d+) first line/),n=mN?+mN[1]:card.querySelectorAll(".qa-chip").length,fl=mF?+mF[1]:0;
   v={t:n?"on":"off",ic:String(n),big:n===1?"1 drug covers it":n+" drugs cover it",sub:n?(fl?fl+" first-line choice"+(fl>1?"s":"")+". ":"")+"Listed below in order: first line, covered, conditional.":"Nothing in this chart covers it."};}
  else if(d.intent==="drug"){var dd=drug(f.drug);if(dd){var k=covN(dd);v={t:"n",ic:String(k),big:"Covers "+k+" of "+N+" organisms",sub:(limN(dd)?limN(dd)+" of them only under conditions. ":"")+"The wheel shows which."};}}
  if(!v)return;var box=el("div","lu-verdict t-"+v.t);box.innerHTML='<span class="lu-vic" aria-hidden="true">'+esc(v.ic)+'</span><span><b>'+esc(v.big)+'</b><small>'+esc(v.sub)+'</small></span>';
  hd.parentNode.insertBefore(box,hd.nextSibling);});
}
function decorate(art,d){
 var body=art.querySelector(".qa-body");if(!body)return;verdicts(art,d);
 if(!body.querySelector(".as-badge")){var bg=el("p","as-badge m-spectra");bg.innerHTML="<i></i>Spectra · Antimicrobial coverage";body.insertBefore(bg,body.firstChild);}
 Array.prototype.forEach.call(body.querySelectorAll(".qa-card"),function(c){tile(c,d.intent);});
 var S=summarise(d.intent,d.focus,art);
 if(S.s){var p=el("p","bk-txt");p.innerHTML=S.s;body.insertBefore(p,body.querySelector(".as-badge").nextSibling);}
 var fu=el("div","bk-fu");
 S.fu.forEach(function(q){var b=el("button","",q);b.type="button";b.setAttribute("data-q",q);fu.appendChild(b);});
 if(d.focus&&d.intent!=="choose"&&d.intent!=="mismatch"&&d.intent!=="none"){var m=el("button","bk-fu-map","Show on the spectrum map");m.type="button";m.setAttribute("data-map","1");fu.appendChild(m);}
 if(d.intent!=="none"){var c=el("button","bk-fu-copy","Copy");c.type="button";c.setAttribute("data-copy","1");fu.appendChild(c);}
 body.appendChild(fu);art._focus=d.focus;art._intent=d.intent;
}

/* ---------- the spectrum map card (Spectral Orrery, on demand) ---------- */
function caption(mode,f){var N=ORGS().length,d,o;f=f||{};
 switch(mode){
  case "drug":d=drug(f.drug);return d?d.n+": lines reach the "+covN(d)+" of "+N+" organisms it covers (dashed = conditional).":"";
  case "coverage":d=drug(f.drug);o=org(f.org);return d&&o?d.n+" against "+oName(o)+" ("+TL[tier(d.cov[o.id])]+"); faint lines show the rest of its spectrum.":"";
  case "organism":o=org(f.org);return o?"The "+drugsFor(o.id).length+" lit dots are the drugs that cover "+oName(o)+".":"";
  case "cover":return "Lit dots cover all "+(f.orgs||[]).length+" selected organisms; lines trace the top option.";
  case "similar":return (f.drug||"")+" linked to its closest spectrum twins.";
  case "gaps":d=drug(f.drug);return d?"Outlined sectors are the "+ORGS().filter(function(x){return !d.cov[x.id];}).length+" organisms "+d.n+" misses.":"";
  case "compare":return (f.a||"")+" (violet lines) against "+(f.b||"")+" (teal lines).";
  default:return "";}}
function mapCard(art){
 var body=art.querySelector(".qa-body"),old=body.querySelector(".bk-mapcard");if(old){old.scrollIntoView({block:"nearest",behavior:reduced()?"auto":"smooth"});return;}
 var c=el("div","qa-card bk-mapcard");
 c.innerHTML='<div class="qa-head"><span class="bk-fdot t-map" aria-hidden="true"></span><h3>Spectrum map</h3><span class="qa-meta">'+esc(GROUPS[grp].label)+" · "+DATA().length+" drugs · "+ORGS().length+' organisms</span></div><div class="bk-orr"></div><p class="bk-cap"></p><p class="qa-note">Each dot is a drug, placed so that drugs with similar spectra sit together; larger dots cover more. The ring is every organism, by family. Tap a dot or a sector to ask about it.</p>';
 body.insertBefore(c,body.querySelector(".bk-fu"));
 var r=Spectra.orrery.draw(c.querySelector(".bk-orr"),art._focus,{onDrug:function(n){Spectra.ask(n);},onOrg:function(id){var o=org(id);if(o)Spectra.ask("What covers "+oName(o));},label:"Spectrum map"});
 c.querySelector(".bk-cap").textContent=caption(r.mode,art._focus);
 track("map_open",{intent:art._intent});c.scrollIntoView({block:"nearest",behavior:reduced()?"auto":"smooth"});
}
function toast(m){var t=$("bkToast");t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("on");},1800);}
function copyArt(art){
 var txt=["Q: "+art.querySelector(".qa-q").textContent];var s=art.querySelector(".bk-txt");if(s)txt.push(s.textContent);
 Array.prototype.forEach.call(art.querySelectorAll(".qa-card:not(.bk-mapcard)"),function(c){txt.push(c.innerText.replace(/\n{2,}/g,"\n").trim());});
 txt.push("Source: Spectra verified chart (Hulool 360°). Check the local antibiogram.");
 var t=txt.join("\n\n");
 function fallback(){try{var a=el("textarea");a.value=t;a.setAttribute("readonly","");a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();var ok=document.execCommand("copy");a.remove();toast(ok?"Copied":"Copy blocked by the browser");}catch(e){toast("Copy blocked by the browser");}}
 try{if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(function(){toast("Copied");},fallback);else fallback();}catch(e){fallback();}
 track("answer_copy",{intent:art._intent});
}
var out=$("askOut");
out.addEventListener("click",function(e){var b=e.target.closest?e.target.closest("button"):null;if(!b)return;var art=b.closest(".qa");
 if(b.hasAttribute("data-q")){Assist.ask(b.getAttribute("data-q"),{via:"shortcut"});}
 else if(b.hasAttribute("data-map")&&art)mapCard(art);
 else if(b.hasAttribute("data-copy")&&art)copyArt(art);});

/* ---------- home: tiles, try asking, recent ---------- */
var IC={check:'<path d="M20 6 9 17l-5-5"/>',solve:'<circle cx="8" cy="9" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="12" cy="16" r="4"/>',narrow:'<path d="M4 6h16M7 12h10M10 18h4"/>',twins:'<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/>',gaps:'<circle cx="12" cy="12" r="8"/><path d="M12 4v4M12 16v4"/>',cmp:'<path d="M7 4v16M17 4v16M3 8l4-4 4 4M13 16l4 4 4-4"/>'};
var TILES=[["admixa","Admixa","IV admixture · injectables · chemotherapy","Reconstitution, diluents, bag, rate, stability and a dose check for injectables, including chemotherapy preparation",["Vancomycin 1.5 g q12h 80 kg","How is oxaliplatin prepared?"]],
 ["spectra","Spectra","Antimicrobial coverage","Bug–drug coverage with verdicts, comparisons, narrowest options and gaps",["Does cefiderocol cover Stenotrophomonas?","What covers E. coli, Bacteroides and Enterococcus?"]],
 ["allergy","Allergy Check","Anti-infective cross-allergy","Which antibacterials, antifungals and antivirals can be given in a reported allergy: safe, caution or avoid, with the reason",["Penicillin allergy: can I give ceftriaxone?","Sulfa allergy"]],
 ["restrictions","HMC Restrictions","Restricted medicines · HMC formulary","Who may prescribe, register wording, criteria and Qatari-only items",["Is linezolid restricted?","Which medicines need ID approval?"]],
 ["enteral","Enteral Tube","Crush, split, open","Whether each product can be crushed, split, opened or dispersed, and how to give it via the feeding tube",["Can amlodipine be crushed?","Which can't be crushed but can be dissolved?"]],
 ["calculators","Calculators","CrCl · Renal dosing · Alligation","Creatinine clearance (actual, ideal and adjusted body weight), renal dose adjustment of anti-infectives including haemodialysis, CRRT and SLED, and alligation",["CrCl male 65 years 80 kg 170 cm creatinine 110","Meropenem renal dose CrCl 25"]],
 ["magistral","Magistral","Extemporaneous compounding","Formulas that scale, step-by-step procedures and labels with beyond-use dates",["Omeprazole 300 mL","How do I make baclofen 5 mg/mL syrup?"]]];
var TRY=["Meropenem","Vancomycin 1.5 g q12h 80 kg","Candida auris","Is tigecycline restricted?","Omeprazole 300 mL","Tazocin for E. coli"];
function svgI(p){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';}
/* module panels: one line-drawn glyph per module inside a lens ring (the Hulool ring), the live size of each data set, two example questions */
var GLYPH={admixa:'<path d="M8 3h8v9a4 4 0 0 1-8 0z"/><path d="M8 7h8"/><path d="M12 16v3"/><path d="M12 22c-1.1 0-2-.8-2-1.8 0-.9 2-3.2 2-3.2s2 2.3 2 3.2c0 1-.9 1.8-2 1.8z"/>',
 spectra:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 1v4M23 12h-4"/>',
 allergy:'<path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
 restrictions:'<rect x="4.5" y="10.5" width="15" height="11" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><path d="M12 14.5v3"/>',
 enteral:'<circle cx="8" cy="8" r="5.5"/><path d="m4.1 11.9 7.8-7.8"/><path d="M14.5 13.5c3.5 0 2 7 6.5 7"/><circle cx="14.5" cy="13.5" r="1.2" fill="currentColor"/>',
 calculators:'<rect x="4" y="2.5" width="16" height="19" rx="3"/><path d="M8 7h8"/><path d="M8 12h2M14 12h2M8 16.5h2M14 16.5h2"/>',
 magistral:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 21.5h6"/><path d="M13 11 19.5 2.5"/>'};
function tileCount(id){try{var T=totals();return {admixa:[AdmixaEngine.DATA.length,"monographs"],spectra:[T.d,"drugs · "+T.o+" organisms"],allergy:[AllergyCheck.drugs.length,"anti-infectives"],
 restrictions:[RESTRICT_DATA.restrictions.length,"register entries"],enteral:[window.Enteral?Enteral.counts().products:0,"products"],calculators:[window.RENAL_DATA?RENAL_DATA.drugs.length:0,"renal-dosed anti-infectives"],magistral:[MAGISTRAL_DATA.length,"formulas"]}[id];}catch(e){return null;}}
var ARROW='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>';
$("bkTiles").innerHTML=TILES.map(function(t,i){var c=tileCount(t[0]);
 return '<div class="as-mod m-'+t[0]+'" id="obp-'+t[0]+'" role="tabpanel" aria-labelledby="obn-'+t[0]+'"'+(i?' hidden':'')+'><div class="hx-top"><span class="as-mdot hx-lens" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+GLYPH[t[0]]+'</svg></span>'+
  (c?'<p class="hx-count"><b>'+c[0]+'</b><span>'+c[1]+'</span></p>':'')+'</div>'+
  '<h2>'+t[1]+'</h2><p class="as-mtag">'+t[2]+'</p><p class="as-mdesc">'+esc(t[3])+'</p><div class="as-mq">'+t[4].map(function(q){return '<button type="button" class="bk-tile" data-q="'+esc(q)+'"><span>'+esc(q)+'</span>'+ARROW+'</button>';}).join("")+'</div></div>';}).join("");
/* the orbit: seven modules circle the Hulool core; choosing one lights its beam, shows its data size in the core and opens its panel */
(function(){var st=$("obStage"),N=TILES.length;if(!st)return;
 var rings='<svg class="ob-rings" viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="obG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67E8F9"/><stop offset=".5" stop-color="#A78BFA"/><stop offset="1" stop-color="#EC4899"/></linearGradient></defs>'+
  '<circle cx="200" cy="200" r="150" class="r1"/><circle cx="200" cy="200" r="112" class="r2"/><circle cx="200" cy="200" r="188" class="r3"/>'+
  Array.apply(null,{length:72}).map(function(_,k){var a=k*5*Math.PI/180,r1=k%6?184:178;return '<line x1="'+(200+r1*Math.cos(a)).toFixed(1)+'" y1="'+(200+r1*Math.sin(a)).toFixed(1)+'" x2="'+(200+188*Math.cos(a)).toFixed(1)+'" y2="'+(200+188*Math.sin(a)).toFixed(1)+'"/>';}).join("")+'</svg>';
 var nodes=TILES.map(function(t,i){var a=(i*360/N-90).toFixed(2),c=tileCount(t[0]);
  return '<button type="button" role="tab" class="ob-node m-'+t[0]+'" id="obn-'+t[0]+'" aria-controls="obp-'+t[0]+'" aria-selected="'+(i?'false':'true')+'" tabindex="'+(i?-1:0)+'" data-m="'+t[0]+'" style="--a:'+a+'deg" aria-label="'+esc(t[1])+(c?', '+c[0]+' '+c[1]:'')+'">'+
   '<span class="ob-dot"><span class="ob-orb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+GLYPH[t[0]]+'</svg></span><span class="ob-name">'+esc(t[1])+'</span></span></button>';}).join("");
 st.setAttribute("role","tablist");st.setAttribute("aria-label","Hulool 360° modules");
 st.innerHTML=rings+'<div class="ob-spin"><span class="ob-beam" aria-hidden="true"></span>'+nodes+'</div><div class="ob-core" aria-hidden="true"><span class="ob-ring"></span><b id="obNum"></b><span id="obLbl"></span><i id="obMod"></i></div>';
 var W=$("hxOrbit");
 function pick(id,focus){var i=0;TILES.forEach(function(t,k){var on=t[0]===id;if(on)i=k;var n=$("obn-"+t[0]),pn=$("obp-"+t[0]);n.setAttribute("aria-selected",on?"true":"false");n.tabIndex=on?0:-1;pn.hidden=!on;if(on&&focus)n.focus();});
  var t=TILES[i],c=tileCount(t[0])||["",""];W.className="ob m-"+t[0];W.style.setProperty("--ba",(i*360/N-90)+"deg");var want=-(i*360/N),cur=W._rot||0,d=((want-cur)%360+540)%360-180;W._rot=cur+d;W.style.setProperty("--rot",W._rot+"deg");
  $("obNum").textContent=c[0];$("obLbl").textContent=c[1];$("obMod").textContent=t[1];
  var pn=$("obp-"+t[0]);pn.classList.remove("ob-in");void pn.offsetWidth;pn.classList.add("ob-in");}
 st.addEventListener("click",function(e){var n=e.target.closest(".ob-node");if(n)pick(n.getAttribute("data-m"));});
 st.addEventListener("keydown",function(e){var n=e.target.closest(".ob-node");if(!n)return;var i=TILES.findIndex(function(t){return t[0]===n.getAttribute("data-m");}),j=-1;
  if(e.key==="ArrowRight"||e.key==="ArrowDown")j=(i+1)%N;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")j=(i+N-1)%N;else if(e.key==="Home")j=0;else if(e.key==="End")j=N-1;
  if(j>-1){e.preventDefault();pick(TILES[j][0],true);}});
 /* a soft light follows the pointer across the panel */
 $("bkTiles").addEventListener("pointermove",function(e){var m=e.target.closest(".as-mod");if(!m)return;var r=m.getBoundingClientRect();m.style.setProperty("--px",(e.clientX-r.left)+"px");m.style.setProperty("--py",(e.clientY-r.top)+"px");});
 pick(TILES[0][0]);window.HuloolOrbit={pick:pick};})();
$("bkTiles").addEventListener("click",function(e){var b=e.target.closest(".bk-tile");if(b)Assist.ask(b.getAttribute("data-q"),{via:"shortcut"});});
$("bkTry").innerHTML=TRY.map(function(q){return '<button type="button" data-q="'+esc(q)+'"><i style="background:var(--line2)"></i>'+esc(q)+'</button>';}).join("");
function recent(){var r=store("recent")||[],L=$("bkRecent");
 L.innerHTML=r.length?r.map(function(x){return '<button type="button" data-q="'+esc(x.q)+'"><i style="background:var('+(x.k==="org"?"--b-teal":x.k==="drug"?"--b-violet":x.k==="prep"?"--m-mag":x.k==="iv"?"--m-adm":x.k==="rx"?"--m-rx":x.k==="ent"?"--m-ent":x.k==="all"?"--c1":"--b-amber")+')"></i>'+esc(x.t)+'</button>';}).join(""):'<p class="bk-empty">Nothing yet</p>';}
function remember(d){var f=d.focus||{},it=null;
 if(d.intent==="drug"||d.intent==="gaps"||d.intent==="similar"){if(f.drug)it={t:f.drug,q:f.drug,k:"drug"};}
 else if(d.intent==="organism"||d.intent==="rank"){var o=org(f.org);if(o)it={t:oLab(o),q:oName(o),k:"org"};}
 else if(d.intent==="coverage"){var o2=org(f.org);if(o2&&f.drug)it={t:f.drug+" → "+(SHORT[o2.id]||oName(o2)),q:"Does "+f.drug+" cover "+oName(o2)+"?",k:"cov"};}
 else if(d.intent==="compare"&&f.a)it={t:shortD(f.a)+" vs "+shortD(f.b),q:f.a+" vs "+f.b,k:"cov"};
 if(!it)return;var r=(store("recent")||[]).filter(function(x){return x.q!==it.q;});r.unshift(it);store("recent",r.slice(0,8));recent();}
function sideAsk(e){var b=e.target.closest("button[data-q]");if(b){closeSide();Assist.ask(b.getAttribute("data-q"),{via:"shortcut"});}}
$("bkRecent").addEventListener("click",sideAsk);$("bkTry").addEventListener("click",sideAsk);
$("bkBrowse").addEventListener("click",function(e){var b=e.target.closest("button[data-tab]");if(!b)return;closeSide();setMode("explore");var t=document.querySelector('.tabs button[data-v="'+b.getAttribute("data-tab")+'"]');if(t)t.click();window.scrollTo(0,0);});

/* ---------- quick actions above the composer: they follow the conversation ---------- */
var ctx=null;
function slash(){var f=ctx&&ctx.focus||{},L=[];
 if(mod==="magistral"&&window.Magistral&&Magistral.hasContext()){var mc=Magistral.context(),mo=mc.o;L=[["steps","Procedure","Walk me through the steps"],["label","Label & expiry","Make the label"]];if(mo.v)L.push(["scale","Double the batch","Scale to "+(mo.v*2)+" mL"]);if(Magistral.variants(mo).length)L.push(["cmp","Other formulas","Compare the other formulas"]);L.push(["fridge","Fridge preparations","Fridge suspensions"]);}
 else if((mod==="admixa"||mod==="overview")&&window.Admixa&&Admixa.contextName()){var an=Admixa.contextName();L=[["steps","Stability","How long is "+an+" stable?"],["fridge","Diluent","Which diluent for "+an+"?"],["scale","Full monograph",an+" monograph"],["label","Restricted?","Is "+an+" restricted?"]];}
 else if(mod==="enteral"&&window.Enteral&&Enteral.lastId()!=null){var en=Enteral.name(Enteral.lastId());L=[["check","Crush?","Can "+en+" be crushed?"],["cmp","Split?","Can "+en+" tablets be split?"],["steps","Open capsule?","Can "+en+" capsules be opened?"],["label","Restricted?","Is "+en+" restricted?"]];}
 else if(mod==="restrictions"){L=[["covers","ID approval list","Which medicines need ID approval?"],["label","Qatari-only items","Which items are restricted to Qatari patients?"],["cmp","Controlled drugs","Which controlled drugs are in the register?"]];}
 else{
 var d=f.drug||f.a||(f.drugs&&f.drugs[0]),o=f.org||(f.orgs&&f.orgs[0]),O=o?org(o):null;
 if(O){L.push(["covers","What covers it","What covers "+oName(O)+"?"]);L.push(["narrow","Narrowest option","Narrowest option for "+oName(O)]);}
 if(d){L.push(["gaps","What it misses","What does "+d+" miss?"]);L.push(["twins","Similar drugs","Drugs similar to "+d]);}
 if(ctx)L.push(["map","Show map",null]);
}
 /* before any answer: one shortcut per kind of question, across all four modules */
 if(!L.length)L=[["scale","IV dose","Vancomycin 1.5 g q12h 80 kg"],["steps","IV stability","How long is meropenem stable?"],["fridge","Scale a formula","Omeprazole 300 mL"],["label","Restricted?","Is linezolid restricted?"],["gaps","Crush list","Show the HMC crush list"],["check","Does it cover?","Does cefiderocol cover Stenotrophomonas?"],["allergy","Allergy check","Penicillin allergy: can I give ceftriaxone?"],["calc","CrCl calculator","CrCl calculator"],["narrow","Narrowest option","Narrowest option for MSSA"]];
 var SI={calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v4"/>',allergy:'<path d="M12 3c3 3 6 5.5 6 10a6 6 0 0 1-12 0c0-4.5 3-7 6-10z"/><path d="M9 13h6"/>',covers:'<path d="M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z"/>',narrow:IC.narrow,gaps:IC.gaps,twins:IC.twins,map:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',check:IC.check,solve:IC.solve,steps:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',fridge:'<path d="M12 2v20M4 7l16 10M20 7 4 17"/>',scale:'<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/>',label:'<path d="M20 12 12 20l-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',cmp:'<path d="M8 3v18M16 3v18M3 8h5M16 16h5"/>'};
 $("bkSlash").innerHTML=L.map(function(x){return '<button type="button"'+(x[2]?' data-q="'+esc(x[2])+'" title="'+esc(x[2])+'"':' data-map="1" title="Show the last answer on the spectrum map"')+'>'+svgI(SI[x[0]]||IC.check)+'<span>'+esc(x[1])+'</span></button>';}).join("");}
$("bkSlash").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-map")){var a=out.querySelectorAll(".qa");if(a.length)mapCard(a[a.length-1]);}else Assist.ask(b.getAttribute("data-q"),{via:"shortcut"});});

/* ---------- conversation ---------- */
var hello=$("nvHello"),inp=$("askQ"),send=$("bkSend"),scroller=$("bkScroll");
document.addEventListener("spectra:answer",function(e){var d=e.detail||{};
 if(d.intent==="clear"){hello.hidden=false;ctx=null;slash();scroller.scrollTop=0;return;}
 hello.hidden=true;var a=out.querySelectorAll(".qa"),art=a[a.length-1];
 if(art){decorate(art,d);try{art.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"});}catch(x){}}
 if(d.focus)ctx=d;mod="spectra";slash();remember(d);inp.value="";size();paintParse();closeSide();
});
var mod=null;
document.addEventListener("assist:answer",function(e){var d=e.detail||{};hello.hidden=true;mod=d.module;
 if(d.title&&d.intent!=="none"){var k={magistral:"prep",admixa:"iv",restrictions:"rx",enteral:"ent",overview:"all"}[d.module]||"drug",qq=d.module==="enteral"?"Can "+d.title.replace(/\s*\(.*?\)/g,"")+" be crushed?":d.module==="restrictions"?"Is "+d.title.replace(/\s*\[.*?\]|\s*\(.*?\)/g,"")+" restricted?":d.title;
  var r=(store("recent")||[]).filter(function(x){return x.q!==qq;});r.unshift({t:d.title,q:qq,k:k});store("recent",r.slice(0,8));recent();}
 slash();inp.value="";size();paintParse();closeSide();});
function newChat(){if(Spectra.askClear)Spectra.askClear();if(window.Magistral)Magistral.clear();if(window.Admixa)Admixa.clear();if(window.Enteral)Enteral.clear();Assist.setLast(null);mod=null;closeSide();setMode("chat");inp.focus();}
$("nvNew").addEventListener("click",newChat);$("nvNew2").addEventListener("click",newChat);

/* composer: auto-growing text box; Enter sends, Shift+Enter adds a line */
function size(){inp.style.height="auto";inp.style.height=Math.min(140,inp.scrollHeight)+"px";send.disabled=!inp.value.trim();}
inp.addEventListener("input",size);
/* questions are sent directly, never by form submission: sandboxed previews and some app frames block forms */
function go(){var q=inp.value.trim();if(!q)return;Assist.ask(q);if(window.matchMedia&&matchMedia("(pointer:coarse)").matches)inp.blur();}
inp.addEventListener("keydown",function(e){if((e.key==="Enter"||e.keyCode===13)&&!e.shiftKey&&!e.isComposing){e.preventDefault();go();}});
inp.addEventListener("beforeinput",function(e){if((e.inputType==="insertLineBreak"||e.inputType==="insertParagraph")&&!e.shiftKey&&!shiftDown){e.preventDefault();go();}});
var shiftDown=false;document.addEventListener("keydown",function(e){if(e.key==="Shift")shiftDown=true;});document.addEventListener("keyup",function(e){if(e.key==="Shift")shiftDown=false;});
send.addEventListener("click",go);
$("askForm").addEventListener("submit",function(e){e.preventDefault();},true);
var phFull=inp.getAttribute("placeholder");function fitPh(){inp.setAttribute("placeholder",window.innerWidth<480?(userName?"How can I help, "+userName+"?":"Ask about any medicine…"):(userName?"How can I help you, "+userName+"? Ask about a medicine, dose, preparation or restriction…":phFull));}fitPh();window.addEventListener("resize",fitPh);

/* live understanding: what Spectra will answer, while typing (records nothing) */
var parse=$("nxParse"),pT=null;
function paintParse(){var v=inp.value;if(!v.trim()){parse.hidden=true;parse.innerHTML="";return;}
 var Rt=Assist.decide(v,{partialLast:true}),P=Spectra.askPreview(Rt.q||v);
 parse.hidden=false;parse.innerHTML="";
 if(Rt.m!=="spectra"||!P){/* the other modules: a module label and tappable suggestions, each tagged by module */
  parse.className="nx-parse k-"+Rt.m;parse.appendChild(el("span","nx-int as-int m-"+Rt.m,Assist.label(Rt)||"Keep typing…"));
  var TK=Assist.tokens(v,Rt),TAG={iv:"IV",prep:"Prep",rx:"Rx",ent:"Tube"};
  TK.forEach(function(t){var b=el("button","nx-tok nx-pick t-"+t.t,"");b.type="button";b.innerHTML='<em>'+TAG[t.t]+'</em>'+esc(t.n);b.title=t.q||t.n;b.setAttribute("aria-label","Ask: "+(t.q||t.n));
   b.addEventListener("mousedown",function(e){e.preventDefault();});b.addEventListener("click",function(){if(t.fn)t.fn();else Assist.ask(t.q||t.n,{prefer:{iv:"admixa",rx:"restrictions",prep:"magistral",ent:"enteral"}[t.t],via:"suggestion"});});parse.appendChild(b);});
  if(!TK.length&&Rt.m==="none")parse.appendChild(el("span","nx-hint","no medicine, organism or preparation recognised yet"));
  return;}
 parse.className="nx-parse k-"+P.kind;
 var PL={coverage:"Checking coverage",organism:"About this organism",drug:"About this drug",compare:"Comparing two drugs",cover:"Drugs that cover all of these",similar:"Similar drugs",gaps:"What it misses",choose:"Tap the one you mean",mismatch:"Different drug groups",none:"Keep typing…"};
 parse.appendChild(el("span","nx-int",P.kind==="rank"?(/Broadest/.test(P.label)?"Broadest option":"Narrowest option"):(PL[P.kind]||P.label)));
 /* every suggestion is a button. Tapping it asks the question Spectra has understood, written out in full:
    a single name asks about that name; a pair or list asks the coverage / comparison / cover-all question */
 var D=P.tokens.filter(function(t){return t.t==="drug";}).map(function(t){return t.n;}),O=P.tokens.filter(function(t){return t.t==="org";}).map(function(t){return t.n;});
 function list(a){return a.length<2?a[0]:a.slice(0,-1).join(", ")+" and "+a[a.length-1];}
 function canon(t){
  if(P.kind==="choose")return t.n;
  switch(P.kind){
   case "coverage":return D[0]&&O.length?"Does "+D[0]+" cover "+(t.t==="org"?t.n:O[0])+"?":t.n;
   case "compare":return D.length>1?D[0]+" vs "+D[1]:t.n;
   case "cover":return O.length>1?"What covers "+list(O)+"?":t.n;
   case "rank":return (/Broadest/.test(P.label)?"Broadest":"Narrowest")+" option for "+(O[0]||t.n);
   case "similar":return "Drugs similar to "+(D[0]||t.n);
   case "gaps":return "What does "+(D[0]||t.n)+" miss?";
   default:return t.n;}}
 P.tokens.forEach(function(t){var q=canon(t),b=el("button","nx-tok nx-pick t-"+t.t,t.n);b.type="button";b.title=q;b.setAttribute("aria-label","Ask: "+q);
  b.addEventListener("mousedown",function(e){e.preventDefault();});
  b.addEventListener("click",function(){Assist.ask(q,{prefer:"spectra",via:"suggestion"});});parse.appendChild(b);});
 /* a partial name may also be an IV monograph or a restricted medicine: offer those too, tagged by module */
 if(P.kind==="choose"||P.kind==="drug"||P.kind==="none"||(Rt.A.drugs.length&&v.trim().split(/\s+/).length<=2)){var TAG2={iv:"IV",prep:"Prep",rx:"Rx",ent:"Tube"};Assist.tokens(v,Rt).filter(function(t){return t.t!=="prep";}).slice(0,3).forEach(function(t){var b=el("button","nx-tok nx-pick t-"+t.t,"");b.type="button";b.innerHTML='<em>'+TAG2[t.t]+'</em>'+esc(t.n);b.title=t.q||t.n;b.setAttribute("aria-label","Ask: "+(t.q||t.n));
  b.addEventListener("mousedown",function(e){e.preventDefault();});b.addEventListener("click",function(){if(t.fn)t.fn();else Assist.ask(t.q||t.n,{prefer:{iv:"admixa",rx:"restrictions",prep:"magistral",ent:"enteral"}[t.t],via:"suggestion"});});parse.appendChild(b);});}
 if(P.group)parse.appendChild(el("span","nx-grp","Spectra · "+P.group));}
inp.addEventListener("input",function(){clearTimeout(pT);pT=setTimeout(paintParse,70);});

/* ---------- mobile drawer ---------- */
var side=$("bkSide"),scrim=$("bkScrim"),menu=$("bkMenu");
function openSide(){side.classList.add("on");scrim.hidden=false;menu.setAttribute("aria-expanded","true");var b=side.querySelector("button");if(b)b.focus();}
function closeSide(){if(!side.classList.contains("on"))return;side.classList.remove("on");scrim.hidden=true;menu.setAttribute("aria-expanded","false");}
menu.addEventListener("click",function(){side.classList.contains("on")?closeSide():openSide();});scrim.addEventListener("click",closeSide);
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeSide();
 var t=e.target,typing=t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable);
 if(e.key==="/"&&!typing&&!root.classList.contains("nv-x")){e.preventDefault();inp.focus();}});

/* ---------- modes: conversation (default) and the full chart ("explore") ---------- */
function setMode(m,noHist){
 var x=m==="explore";if(x===root.classList.contains("nv-x"))return;
 root.classList.toggle("nv-x",x);$("nvXpl").toggleAttribute("inert",!x);$("nvApp").toggleAttribute("inert",x);
 if(!noHist){try{if(x)history.pushState({spectra:"explore"},"");else if(history.state&&history.state.spectra==="explore")history.back();}catch(e){}}
 if(x)window.scrollTo(0,0);track("mode_change",{to:m});
}
window.addEventListener("popstate",function(e){var x=!!(e.state&&e.state.spectra==="explore");setMode(x?"explore":"chat",true);});
$("nvBack").addEventListener("click",function(){setMode("chat");});
var V=Spectra.viz,od=V.openDrug,oo=V.openOrg;
V.openDrug=function(n){setMode("explore");od(n);};
V.openOrg=function(id){setMode("explore");oo(id);};
Spectra.mode=function(m){setMode(m==="explore"?"explore":"chat");};
$("nvXpl").setAttribute("inert","");
try{var qs=new URLSearchParams(location.search);if(qs.get("view")==="explore"||location.hash==="#explore")setMode("explore",true);}catch(e){}

var T=totals();$("bkFootNote").textContent="One question box over seven referenced modules: Admixa ("+AdmixaEngine.DATA.length+" IV, injectable and chemotherapy monographs), Spectra ("+T.d+" drugs, "+T.o+" organisms), Allergy Check ("+(window.AllergyCheck?AllergyCheck.drugs.length:0)+" anti-infectives), HMC Restrictions ("+RESTRICT_DATA.restrictions.length+" register entries, "+RESTRICT_DATA.items.length+" items), Enteral Tube ("+(window.Enteral?Enteral.counts().drugs+" medicines, "+Enteral.counts().products+" products":"")+"), Calculators (CrCl, renal dosing of "+(window.RENAL_DATA?RENAL_DATA.drugs.length:0)+" anti-infectives, alligation) and Magistral ("+MAGISTRAL_DATA.length+" formulas). Answers are taken from these referenced sources; quick summaries and lists are compiled automatically from them. Confirm against the full monograph and local policy before use.";
recent();slash();size();
/* ---------- greeting: addresses the signed-in user by name ----------
   The Hulool 360° app supplies the name (config user.name, Hulool360.setUserName(name), or a postMessage
   {source:"hulool",type:"spectra:setUser",displayName:"Dr Sara"}). The name is shown on screen and, when analytics.logUserName
   is true, recorded with each event for the administrators' activity log; it is never written to the URL. */
var userName=null;
function cleanName(n){n=String(n==null?"":n).replace(/<[^>]*>/g,"").replace(/[<>{}\[\]"`\\\u0000-\u001f]/g,"").replace(/\s+/g," ").trim();return n.slice(0,40)||null;}
function partOfDay(){var h=new Date().getHours();return h>=5&&h<12?"Good morning":h>=12&&h<17?"Good afternoon":"Good evening";}
function greet(){var g=$("asGreet");if(!g)return;var hi=partOfDay()+(userName?", "+userName:"");
 g.textContent="";var b=document.createElement("b");b.textContent=hi+".";g.appendChild(b);g.appendChild(document.createTextNode(" How can I help you today?"));
 fitPh();}
function setUserName(n){userName=cleanName(n);greet();try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.setUserName)Spectra.analytics.setUserName(userName);}catch(e){}return userName;}
try{var CU=(window.SPECTRA_CONFIG||{}).user||{};if(CU.name)setUserName(CU.name);}catch(e){}
greet();setInterval(greet,600000);
window.addEventListener("message",function(e){var m=e.data;if(!m||typeof m!=="object"||m.source!=="hulool"||m.type!=="spectra:setUser")return;
 var po=((window.SPECTRA_CONFIG||{}).analytics||{}).parentOrigin;if(po&&po!=="*"&&e.origin!==po)return;
 try{if(e.source!==window.parent)return;}catch(x){return;}if(m.displayName!=null||m.name!=null)setUserName(m.displayName!=null?m.displayName:m.name);});
window.Hulool360=window.Hulool360||{};window.Hulool360.setUserName=setUserName;window.Spectra.setUserName=setUserName;
})();
