/* Hulool 360° Assist — the umbrella router. One question box over seven verified modules:
   Admixa (IV admixture), Magistral (extemporaneous guide), Restrictions (restricted medicines), Spectra
   (antimicrobial coverage) and Enteral (medicines via feeding tubes). Each answer comes from a module's own data and keeps that module's interface;
   nothing is generated. A bare medicine name opens a tabbed overview across every module that knows it. */
(function(){
"use strict";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function track(n,p){try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.track)Spectra.analytics.track(n,p||{});}catch(e){}}
var FORMW=/\b(suspensions?|syrups?|oral|mouthwash(es)?|drops?|ointments?|lotions?|elixirs?|enemas?|compound\w*|extemporaneous|magistral|ora-?plus|ora-?sweet|methylcellulose|oral liquid|capsules?|triturat\w*|levigat\w*)\b/i;
var MAGW=/\b(mls?|litres?|liters?|formulas?|batch|scale|double|half|triple|labels?|expir\w*|discard|bud|beyond[- ]use|steps?|procedure|fridge|refrigerat\w*|room temp\w*|contains?|containing|shelf)\b/i;
var CALCW=/\b(dose|doses|dosing|calculat\w*|prepar\w*|plan|how much)\b/i;
var ADM=/\b(iv|i\.v\.|intravenous\w*|infus\w*|reconstitut\w*|dilut\w*|diluents?|vehicles?|compatib\w*|admix\w*|inject\w*|concentration|y-?site|push|bolus|vials?|bags?|pump|rate|stable|stability|monograph|cerner)\b/i;
var RES=/\b(restrict\w*|formulary|non-?formulary|approval|approve\w*|who can prescribe|prescrib\w*|qatari|controlled drugs?)\b/i;
var CTXW=/\b(it|this|that|again|steps?|procedure|label|formula|batch)\b/i;
var MOD={admixa:{name:"Admixa",tag:"IV admixture",sub:"IV, injectable & chemotherapy preparation"},magistral:{name:"Magistral",tag:"Extemporaneous compounding",sub:"Extemporaneous compounding"},
 restrictions:{name:"HMC Restrictions",tag:"Restrictions",sub:"Restricted medicines · HMC formulary"},spectra:{name:"Spectra",tag:"Spectra",sub:"Antimicrobial coverage"},
 enteral:{name:"Enteral Tube",tag:"Enteral",sub:"Crush, split, open via feeding tube"},
 allergy:{name:"Allergy Check",tag:"Allergy",sub:"Anti-infective cross-allergy"},
 calculators:{name:"Calculators",tag:"Calculators",sub:"CrCl · Renal dosing · Alligation"}};
var NOENT={parse:function(){return {ids:[],brand:{},intent:"general",route:false,found:false};}};function ENT(){return window.Enteral||NOENT;}
var last=null;
var _fn=null;function FORMNAMES(){if(_fn)return _fn;_fn=[];try{var all=(typeof DRUG26!=="undefined"?DRUG26:[]).slice();Object.keys(GROUPS).forEach(function(g){if(GROUPS[g].drugs)all=all.concat(GROUPS[g].drugs);});
 all.forEach(function(d){var n=String(d.n).replace(/\([^)]*\)/g," ").replace(/\s+/g," ").trim().toLowerCase();if(FORMW.test(n)||MAGW.test(n)||ADM.test(n))_fn.push(n);});_fn.sort(function(a,b){return b.length-a.length;});}catch(e){}return _fn;}
function decide(q,opt){var U=window.Understand?Understand.fix(q,opt):{q:String(q),raw:String(q),changes:[],ask:[]};if(opt&&opt.raw)U={q:String(q),raw:String(q),changes:[],ask:[]};var r=route(U.q);r.U=U;r.q=U.q;return r;}
function route(q){
 var P=(Spectra.askPlan&&Spectra.askPlan(q))||{kind:"none"},M=Magistral.parse(q),A=Admixa.parse(q),X=Restrictions.match(q),E=ENT().parse(q),sk=P.kind||"none";
 /* one injectable named two ways (co-trimoxazole = trimethoprim-sulfamethoxazole) is one medicine, not a comparison */
 if(sk==="compare"&&A.drugs.length===1&&!/\b(vs|versus|compar\w*|differen\w*|better|than|or|and)\b/i.test(q))sk="drug";
 var strong={coverage:1,compare:1,cover:1,rank:1,similar:1,gaps:1,organism:1,mismatch:1}[sk];
 var ad=A.drugs.length>0,spPartial=!!(P.h&&P.h.drug&&P.h.drug.some(function(x){return x.partial;}));if(spPartial&&ad&&(sk==="compare"||sk==="choose"))strong=false;
 /* words inside a drug's own parenthesised label, e.g. "Amikacin (IV or inhaled liposomal)" or "Pritelivir (oral)", are part of the name, not an intent */
 var qs=String(q).replace(/\([^)]*\)/g," ");
 /* a Spectra agent whose own name contains a formulation word ("eye drops", "cream", "lotion") is a name, not an intent */
 FORMNAMES().forEach(function(n){var i=qs.toLowerCase().indexOf(n);if(i>-1)qs=qs.slice(0,i)+" "+qs.slice(i+n.length);});
 var mc=M.cands.length>0,mAct=!!(M.act||M.vol||M.mult),r={P:P,M:M,A:A,X:X,E:E};
 function to(m,extra){r.m=m;if(extra)for(var k in extra)r[k]=extra[k];return r;}
 /* anti-infective allergy check: its own module */
 if(window.AllergyCheck&&AllergyCheck.is(q)&&!/\b(crush\w*|tube|restrict\w*)\b/i.test(q))return to("allergy");
 /* pharmacy calculators (alligation, CrCl): their own module */
 if(window.Calc&&Calc.is(q,A.drugs.length>0))return to("calculators");
 if(window.Enteral&&Enteral.listQ&&(Enteral.listQ.test(q)||Enteral.dzQ.test(q))&&!E.found)return to("enteral");
 if(RES.test(q)&&!FORMW.test(qs))return to("restrictions");
 var cer=/\b89\d{8}\b/.exec(q);if(cer)return A.intent==="cerner"&&ad?to("admixa"):to("restrictions");
 /* crush / split / open / via the feeding tube: the enteral module answers, whichever other module also knows the medicine */
 if(E.found&&E.route&&(!/^(coverage|organism|cover|rank|mismatch)$/.test(sk)||(/\b(tubes?|peg|pej|gastrostomy|jejunostomy|enteral\w*|crush\w*|halv\w*)\b/i.test(q)&&!/\b(cover\w*|active against|treat\w*|susceptib\w*)\b/i.test(q))))return to("enteral");
 if(E.found&&E.intent!=="general"&&/\b(can|could|may|should|is it ok|safe|how|okay)\b/i.test(q)&&!/^(coverage|organism|cover|rank|mismatch)$/.test(sk)&&!(mc&&(MAGW.test(qs)||mAct)))return to("enteral");
 if(!E.found&&last==="enteral"&&Enteral.lastId()!=null&&/\b(it|this|that|tablets?|capsules?|crush\w*|split\w*|halv\w*|open\w*|tube|dispers\w*)\b/i.test(q)&&(E.route||E.intent!=="general")&&!ad&&!mc&&!strong)return to("enteral",{ctx:1});
 /* chemotherapy monographs (Admixa) */
 if(!A.drugs.length&&/\b(chemo\w*|cytotoxics?|antineoplastics?)\b/i.test(q)&&!/\b(crush\w*|tube|restrict\w*|cover\w*)\b/i.test(q))return to("admixa");
 /* enzyme replacement therapies (patient's own medicines) live in Admixa */
 if(/\b(enzymes?|enzyme replacement\w*|ert)\b/i.test(q)&&!/\b(liver|cardiac|pancrea\w*|digestive|creon)\b/i.test(q))return to("admixa");
 /* antibiotic/heparin catheter locks live in Admixa */
 if(/\b(lock|locks|heplock|heplocks)\b/i.test(q)&&(A.topic==="lock"||A.drugs.some(function(x){var d=Admixa.ui&&Admixa.ui.byId&&Admixa.ui.byId(x.id);return d&&/lock/i.test(d.form||"");})))return to("admixa");
 /* IV-preparation lists ("which medicines need dextrose only / a filter / protection from light / a central line") are Admixa questions */
 if((!ad||/\b(only|need|needs|require\w*|must)\b/i.test(q)&&/\b(sodium chloride|saline|dextrose|d5w)\b/i.test(q)&&/\b(which|what|list)\b[^?]*\b(medicines?|drugs?)\b/i.test(q))&&/\b(which|what|list|show|any)\b[^?]*\b(medicines?|drugs?|meds|injectables?|infusions?|antibiotics?|items?)\b/i.test(q)&&/\b(dextrose|d5w|glucose|saline|ns|sodium chloride|filters?|filtered|micron|light|sunlight|central(?:\s+line)?)\b/i.test(q)&&!/\b(crush\w*|tube|restrict\w*|cover\w*|suspension|syrup|oral)\b/i.test(q))return to("admixa");
 /* an Admixa fortified eye-drop monograph and a Magistral formula for the same eye drop: show both */
 if(mc&&ad&&A.drugs.some(function(x){var d=Admixa.ui&&Admixa.ui.byId&&Admixa.ui.byId(x.id);return d&&d.drugClass==="Ophthalmic";})&&/\b(eye|ophthalm\w*|fortified)\b/i.test(q)){if(Admixa.fieldQuestion(q)||ADM.test(qs))return to("admixa");var hv=["admixa","magistral"];if(X.found)hv.push("restrictions");return to("overview",{have:hv});}
 /* a fortified/ophthalmic Admixa monograph asked about as an eye drop: Admixa answers (not Spectra coverage) */
 if(ad&&!/\b(cover\w*|active against|susceptib\w*|spectrum|organisms?|resistan\w*)\b/i.test(q)&&A.drugs.some(function(x){var d=Admixa.ui&&Admixa.ui.byId&&Admixa.ui.byId(x.id);return d&&d.drugClass==="Ophthalmic";})&&/\b(eye|eyes|eyedrops?|ophthalm\w*|fortified|ocular|drops)\b/i.test(q))return to("admixa");
 if(mc&&FORMW.test(qs))return to("magistral");
 /* a dose is an IV preparation question unless an organism is also named (then it is a coverage question) */
 if(ad&&(A.dose||A.perKg)&&!/^(coverage|organism|cover|rank|mismatch)$/.test(sk))return to("admixa");
 /* "meropenem dose", "vancomycin calculator", "prepare cefazolin": open the dose calculator */
 if(ad&&CALCW.test(qs)&&!/^(coverage|organism|cover|rank|mismatch)$/.test(sk)&&!(mc&&MAGW.test(qs)))return to("admixa");
 if(ad&&!strong&&(ADM.test(qs)||Admixa.fieldQuestion(q))&&!(mc&&MAGW.test(qs)))return to("admixa");
 if(A.intent==="compare"&&ad)return to("admixa");
 /* one injectable named two ways (e.g. co-trimoxazole = trimethoprim-sulfamethoxazole) makes Spectra think of a comparison: IV-preparation words decide */
 if(ad&&sk==="compare"&&A.drugs.length===1&&/\b(iv|i\.v|inj\w*|infus\w*|dilut\w*|stabil\w*|reconstitut\w*|diluent\w*|rate|bag|admix\w*|ampoule\w*|vial\w*|prepar\w*|compatib\w*)\b/i.test(q)&&!/\b(vs|versus|compare\w*|cover\w*|organism\w*|active against|spectrum)\b/i.test(q))return to("admixa");
 if(strong&&!(mc&&(MAGW.test(qs)||mAct)))return to("spectra");
 if(!mc&&!ad&&!strong&&sk!=="drug"&&Magistral.hasContext()&&last==="magistral"&&(mAct||CTXW.test(q)||/\b(stab\w*|stor\w*|shelf)\b/i.test(q)))return to("magistral",{ctx:1});
 if(!ad&&!mc&&!strong&&sk!=="drug"&&Admixa.hasContext()&&(Admixa.fieldQuestion(q)||ADM.test(q)||((A.dose||A.perKg||A.wt||A.crcl||A.tau)&&last==="admixa")))return to("admixa",{ctx:1});
 if(mc&&(MAGW.test(qs)||mAct))return to("magistral");
 var have=[];if(ad)have.push("admixa");if(sk==="drug")have.push("spectra");if(X.found)have.push("restrictions");if(mc)have.push("magistral");if(E.found&&!have.length&&sk==="none"&&!M.filter&&!(A.intent==="search"&&A.topic))have.push("enteral");else if(E.found&&have.length&&!RES.test(q))have.push("enteral");
 if(have.length>=2)return to("overview",{have:have});
 if(have.length===1)return to(have[0]);
 if(M.filter)return to("magistral");
 if(A.intent==="search"&&A.topic)return to("admixa");
 if(sk!=="none")return to("spectra");
 if(mAct&&Magistral.hasContext())return to("magistral",{ctx:1});
 return to("none");
}
/* a short human label for the live strip */
function label(r){var A=r.A||{},M=r.M||{};
 switch(r.m){case "admixa":return A.dose||A.perKg?"IV dose & preparation":A.intent==="compare"?"Comparing two injectables":r.ctx?"IV preparation · follow-up":A.topic&&!A.drugs.length?"IV monographs: "+A.topic:"IV preparation";
  case "magistral":return M.act==="steps"?"Preparation procedure":M.act==="label"?"Label & expiry":M.act==="compare"?"Comparing formulas":M.vol||M.mult?"Scaling the batch":M.filter&&!M.cands.length?"Finding preparations":"Extemporaneous preparation";
  case "restrictions":return "Restriction status";case "enteral":return r.E&&r.E.intent==="split"?"Splitting tablets":r.E&&r.E.intent==="open"?"Opening capsules":"Crushing & feeding-tube use";case "allergy":return "Allergy check";case "calculators":return "Calculator";case "overview":return "Medicine overview · "+r.have.length+" modules";case "none":return "Keep typing…";default:return null;}}
/* suggestions for the live strip, labelled by module */
function tokens(q,r){if(r&&r.q)q=r.q;var out=[],seen={};function add(t,n,qq,fn){var k=t+"|"+n;if(seen[k])return;seen[k]=1;out.push({t:t,n:n,q:qq,fn:fn});}
 (r.A.drugs||[]).slice(0,2).forEach(function(h){var d=Admixa.ui.byId(h.id);if(d){var nm=Admixa.ui.shortName(d);add("iv",nm,r.m==="admixa"&&(r.A.dose||r.A.perKg)?null:nm,r.m==="admixa"&&(r.A.dose||r.A.perKg)?function(){Assist.ask(q);}:null);}});
 if(!(r.A.drugs||[]).length&&String(q).trim().length>=3)Admixa.suggest(q).slice(0,2).forEach(function(x){var nm=Admixa.ui.shortName(x.d);add("iv",nm,nm);});
 (r.M.cands||[]).slice(0,3).forEach(function(o){var t=Magistral.title(o);add("prep",t,null,function(){Magistral.open(o.id);});});
 (r.X.restrictions||[]).slice(0,2).forEach(function(x){var nm=x.generic.replace(/\s*\[.*?\]|\s*\(.*?\)/g,"");add("rx",nm,"Is "+nm+" restricted?");});
 ((r.E&&r.E.ids)||[]).slice(0,1).forEach(function(id){var nm=Enteral.name(id);if(nm)add("ent",nm,"Can "+nm+" be crushed?");});
 return out.slice(0,7);}
/* shared article */
function article(q,mod){var out=document.getElementById("askOut");
 var art=document.createElement("article");art.className="qa as-"+mod;var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";a.innerHTML='<span class="qa-av" aria-hidden="true"></span><div class="qa-body"></div>';art.appendChild(a);
 out.hidden=false;out.appendChild(art);return {art:art,body:a.querySelector(".qa-body")};}
function fu(body,items){var f=document.createElement("div");f.className="bk-fu";items.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;b.setAttribute("data-q",x);f.appendChild(b);});body.appendChild(f);}
function finish(A,mod,intent,title){document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:mod,intent:intent,title:title||null,art:A.art}}));
 try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}}
function none(q){var A=article(q,"none");
 var p=document.createElement("div");p.className="bk-txt";p.innerHTML="<p>I couldn't match that to a medicine, organism or preparation in the verified data. Try a medicine (<b>meropenem</b>), a dose (<b>vancomycin 1.5 g q12h</b>), an organism (<b>Candida auris</b>), a preparation (<b>omeprazole 300 mL</b>) or <b>is linezolid restricted?</b> or <b>can amlodipine be crushed?</b></p>";A.body.appendChild(p);
 fu(A.body,["Vancomycin 1.5 g q12h","Is meropenem restricted?","Omeprazole 300 mL","Does cefiderocol cover Stenotrophomonas?"]);
 track("assist_no_result",{qlen:String(q).length});last="none";finish(A,"none","none");}
/* ---------- the medicine overview: one answer, a tab per module ---------- */
var ORDER=["admixa","spectra","enteral","restrictions","magistral"];
function overview(q,r){var A=article(q,"overview"),have=ORDER.filter(function(m){return r.have.indexOf(m)>-1;});
 /* a suggestion tapped from one module opens that module's tab first */
 if(r.prefer&&have.indexOf(r.prefer)>0){have.splice(have.indexOf(r.prefer),1);have.unshift(r.prefer);}
 var bd=document.createElement("p");bd.className="as-badge m-overview";bd.innerHTML="<i></i>Hulool 360° Assist · "+have.length+" modules";A.body.appendChild(bd);
 var nm=(r.A.drugs[0]&&Admixa.ui.shortName(Admixa.ui.byId(r.A.drugs[0].id)))||(r.P.drugs&&r.P.drugs[0])||(r.X.restrictions[0]&&r.X.restrictions[0].generic)||(r.E.ids[0]!=null&&Enteral.name(r.E.ids[0]))||q;
 var t=document.createElement("div");t.className="bk-txt";t.innerHTML="<p><b>"+esc(nm)+"</b> appears in "+have.map(function(m){return "<b>"+MOD[m].name+"</b>";}).join(", ").replace(/, ([^,]*)$/," and $1")+". Switch tabs to see each.</p>";A.body.appendChild(t);
 var tabs=document.createElement("div");tabs.className="as-tabs";tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Modules");
 var panels=document.createElement("div");panels.className="as-panels";uid++;
 have.forEach(function(m,i){var b=document.createElement("button");b.type="button";b.className="as-tab m-"+m;b.id="ast"+uid+m;b.setAttribute("role","tab");b.setAttribute("aria-selected",i===0?"true":"false");b.setAttribute("aria-controls","asp"+uid+m);b.tabIndex=i===0?0:-1;b.innerHTML="<i></i>"+MOD[m].name;tabs.appendChild(b);
  var p=document.createElement("div");p.className="as-panel";p.id="asp"+uid+m;p.setAttribute("role","tabpanel");p.setAttribute("aria-labelledby",b.id);p.hidden=i!==0;p._m=m;panels.appendChild(p);});
 A.body.appendChild(tabs);A.body.appendChild(panels);
 function fill(p){if(p._done)return;p._done=1;var m=p._m;
  if(m==="admixa"){var a=Admixa.ui.converse(r.A.drugs[0]?Admixa.ui.byId(r.A.drugs[0].id).name.replace(/\s\d.*$/,""):q);if(a&&a.d){Admixa.mountInto(p,a);Admixa.ui.st.ctx={id:a.d.id,p:a.p||{}};}}
  else if(m==="spectra"){(Spectra.cardsFor(q)||[]).forEach(function(c){var d=document.createElement("div");d.className="qa-card as-scard";d.innerHTML=c.html;p.appendChild(d);var w=d.querySelector(".qa-wheel");if(w&&c.wheel&&Spectra.viz)w.appendChild(Spectra.viz.drawWheel([{cov:c.wheel.cov,r0:96,r1:168}],{label:"Coverage wheel"}).svg);});}
  else if(m==="enteral"){var EC=Enteral.cardsFor(q,"general"),w3=document.createElement("div");w3.className="en-wrap";w3.innerHTML=EC.html;p.appendChild(w3);}
  else if(m==="restrictions"){var C=Restrictions.cardsFor(q),w2=document.createElement("div");w2.className="rx-wrap";w2.innerHTML=C.html;p.appendChild(w2);}
  else if(m==="magistral"){var c=document.createElement("div");c.className="as-card as-also m-magistral";c.innerHTML='<div class="as-list">'+r.M.cands.slice(0,8).map(function(o){return '<button type="button" data-mg="'+o.id+'"><b>'+esc(Magistral.title(o))+'</b><span>'+esc(o.fm)+" · "+esc(Magistral.lifeTxt(o))+" · "+(Magistral.cold(o)?"❄ refrigerate":"☀ room temp")+'</span></button>';}).join("")+'</div>';p.appendChild(c);}}
 function select(b){Array.prototype.forEach.call(tabs.children,function(x){var on=x===b;x.setAttribute("aria-selected",on?"true":"false");x.tabIndex=on?0:-1;});
  Array.prototype.forEach.call(panels.children,function(p){p.hidden=p.id!==b.getAttribute("aria-controls");if(!p.hidden)fill(p);});track("assist_overview_tab",{module:b.className.replace(/.*m-/,"")});}
 tabs.addEventListener("click",function(e){var b=e.target.closest(".as-tab");if(b)select(b);});
 tabs.addEventListener("keydown",function(e){var L=Array.prototype.slice.call(tabs.children),i=L.indexOf(document.activeElement);if(i<0)return;var j=e.key==="ArrowRight"?(i+1)%L.length:e.key==="ArrowLeft"?(i-1+L.length)%L.length:e.key==="Home"?0:e.key==="End"?L.length-1:-1;if(j>=0){e.preventDefault();L[j].focus();select(L[j]);}});
 fill(panels.children[0]);
 var f=[];if(have.indexOf("admixa")>-1){var ah=r.A.drugs&&r.A.drugs[0]&&Admixa.doseHint(r.A.drugs[0].id);f.push(ah||("How long is "+nm+" stable?"));}if(have.indexOf("restrictions")>-1)f.push("Is "+nm+" restricted?");if(have.indexOf("spectra")>-1&&r.P.drugs)f.push("What does "+r.P.drugs[0]+" miss?");if(have.indexOf("enteral")>-1&&r.E.ids[0]!=null)f.push("Can "+Enteral.name(r.E.ids[0])+" be crushed?");fu(A.body,f.slice(0,3));
 track("assist_overview",{modules:have.join(","),qlen:String(q).length});last="overview";finish(A,"overview","overview",nm);}
var uid=0;
/* "Showing results for …": every spelling or phrasing change is shown, with the original one tap away */
function fixNote(r,n0){var U=r.U;if(!U||(!U.changes.length&&!U.ask.length))return;var L=document.querySelectorAll("#askOut .qa");if(L.length<=n0)return;var art=L[L.length-1],qp=art.querySelector(".qa-q");
 var d=document.createElement("div");d.className="as-fix";d.setAttribute("role","note");var h="";
 if(U.changes.length)h+='<p>Showing results for '+U.changes.map(function(c){return '<b>'+esc(c.to)+'</b>';}).join(", ")+' <span>(you typed '+U.changes.map(function(c){return "“"+esc(c.from)+"”";}).join(", ")+')</span>. <button type="button" class="as-fix-raw">Search exactly as typed</button></p>';
 U.ask.forEach(function(a){h+='<p>Did you mean '+a.options.map(function(o){return '<button type="button" class="as-fix-opt" data-fq="'+esc(U.raw.split(a.from).join(o))+'">'+esc(o)+'</button>';}).join(" or ")+' for “'+esc(a.from)+'”?</p>';});
 d.innerHTML=h;if(qp&&qp.nextSibling)art.insertBefore(d,qp.nextSibling);else art.insertBefore(d,art.firstChild);
 var rb=d.querySelector(".as-fix-raw");if(rb)rb.addEventListener("click",function(){ask(U.raw,{raw:1,via:"original"});});
 Array.prototype.forEach.call(d.querySelectorAll(".as-fix-opt"),function(b){b.addEventListener("click",function(){ask(b.getAttribute("data-fq"),{via:"did_you_mean"});});});
 track("assist_spelling",{changes:U.changes.length,asked:U.ask.length});}
document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest("[data-mg]"):null;if(b){Magistral.open(+b.getAttribute("data-mg"));}});
function ask(q,opt){q=String(q||"").trim();if(!q)return;var raw=q,r=decide(q,opt);if(opt&&opt.prefer)r.prefer=opt.prefer;q=r.q;
 var n0=document.querySelectorAll("#askOut .qa").length;
 if(r.m==="spectra"){last="spectra";Spectra.ask(q);}
 else if(r.m==="magistral"){last="magistral";Magistral.answer(q,!!r.ctx);}
 else if(r.m==="admixa"){last="admixa";Admixa.answer(q);}
 else if(r.m==="restrictions"){last="restrictions";Restrictions.answer(q);}
 else if(r.m==="enteral"){last="enteral";Enteral.answer(q,!!r.ctx);}
 else if(r.m==="allergy"){last="allergy";AllergyCheck.answer(q);}
 else if(r.m==="calculators"){last="calculators";Calc.answer(q);}
 else if(r.m==="overview")overview(q,r);
 else none(q);
 if(r.m!=="admixa"&&r.A&&r.A.drugs&&r.A.drugs[0]){Admixa.ui.st.ctx={id:r.A.drugs[0].id,p:{}};}
 fixNote(r,n0);
 searchEvent(raw,r,opt);
 var inp=document.getElementById("askQ");if(inp)inp.value="";
}
/* one analytics event for EVERY search, whichever module answers: the Hulool 360° app receives it with the rest of the usage log.
   The question text is kept only when it matched the data (medicine, organism, formula or register entry), so free text
   that matched nothing (which may contain patient details) is counted but never stored. */
function topics(r){var t=[];
 if(r.m==="admixa"||r.m==="overview")(r.A.drugs||[]).slice(0,2).forEach(function(h){var d=Admixa.ui.byId(h.id);if(d)t.push(Admixa.ui.shortName(d));});
 if(r.m==="magistral"||r.m==="overview")(r.M.cands||[]).slice(0,1).forEach(function(o){t.push(Magistral.split(o.t).n);});
 if(r.m==="restrictions"||r.m==="overview")(r.X.restrictions||[]).slice(0,2).forEach(function(x){t.push(x.generic.replace(/\s*\[.*?\]|\s*\(.*?\)/g,""));});
 if(r.m==="enteral"&&window.Enteral&&Enteral.listQ&&(Enteral.listQ.test(r.P&&r.P.q||"")||Enteral.dzQ.test(r.P&&r.P.q||""))&&!(r.E&&r.E.ids.length))t.push(Enteral.dzQ.test(r.P&&r.P.q||"")?"Dissolve instead of crushing":"HMC crush list");
 if(r.m==="enteral"||r.m==="overview")((r.E&&r.E.ids)||[]).slice(0,2).forEach(function(id){var n=Enteral.name(id);if(n&&t.indexOf(n)<0)t.push(n);});
 if(r.m==="spectra"||r.m==="overview")(((r.P&&r.P.q&&Spectra.askPreview&&Spectra.askPreview(r.P.q))||{}).tokens||[]).slice(0,3).forEach(function(k){if(k.n&&t.indexOf(k.n)<0)t.push(k.n);});
 return t;}
/* calculator and allergy questions can carry free words around the numbers: anything that is not a known medical or
   everyday word, a number or a unit is replaced by "…" before logging, so a patient's name never reaches the log */
function scrubQ(q,m){if(m!=="calculators"&&m!=="allergy")return q;var V=null;try{V=Understand.vocab();}catch(e){}if(!V)return q;
 return q.replace(/[A-Za-z][A-Za-z'-]*/g,function(w){var l=w.toLowerCase();return (V.known[l]||V.target[l]||l.length<=2||/^(mg|mcg|ml|kg|cm|umol|mmol|dl|l|crcl|clcr|hd|crrt|sled|male|female|years?|yrs?|yo|creatinine|scr|dose|renal|allergy|allergic)$/.test(l))?w:"…";});}
function searchEvent(q,r,opt){var tp=r.m!=="none"?topics(r):[];
 /* "matched" = the question named something in the data, or asked for a list the data can answer */
 var ok=r.m!=="none"&&(tp.length>0||!!r.ctx||(r.m==="restrictions"&&!!Restrictions.listFor(r.q||q))||(r.m==="magistral"&&!!r.M.filter)||(r.m==="admixa"&&r.A.intent==="search"&&!!r.A.topic)||(r.m==="spectra"&&r.P&&r.P.kind!=="none")||r.m==="calculators"||r.m==="allergy");
 if(r.ctx&&!tp.length){if(r.m==="enteral"&&Enteral.lastId()!=null)tp.push(Enteral.name(Enteral.lastId()));if(r.m==="admixa"&&Admixa.contextName())tp.push(Admixa.contextName());if(r.m==="magistral"&&Magistral.hasContext())tp.push(Magistral.split(Magistral.context().o.t).n);}
 track("assist_search",{module:ok?r.m:"none",answered_by:r.m,modules:r.have?r.have.join(","):r.m,matched:ok,follow_up:!!r.ctx,via:(opt&&opt.via)||"typed",
  q:ok?scrubQ(String(r.U&&r.U.changes.length?r.U.spelt:q),r.m).slice(0,80):null,corrected:!!(r.U&&r.U.changes.length),qlen:String(q).length,topic:tp[0]||null,topics:tp.slice(0,3).join(" | ")||null,item_name:tp[0]||null});}
window.Assist={ask:ask,decide:decide,understand:function(q,o){return window.Understand?Understand.fix(q,o):{q:q,changes:[],ask:[]};},label:label,tokens:tokens,modules:MOD,last:function(){return last;},setLast:function(m){last=m;}};
})();
