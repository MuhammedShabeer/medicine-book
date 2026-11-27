/* Spectra (Hulool 360°) — content administration layer.
   Lets a SYSTEM ADMINISTRATOR (role granted by the Hulool host) add, edit and remove drugs, organisms,
   coverage, pharmacist notes and references without coding. Every edit is an audited, append-only
   change ("op") in a versioned content pack that is applied over the verified base data in app.js.
   Ordinary users never see the editor; they only receive packs that an administrator has published.
   NOTE: the authoritative permission check is server-side (Hulool must accept a published pack only
   from a sysadmin session). The client gate below hides the editor; it is not a security boundary. */
(function(){
"use strict";
var CFG=window.SPECTRA_CONFIG||{},CC=CFG.content||{},AC=CFG.admin||{},AN=CFG.analytics||{};
var ROLES=(AC.roles||["sysadmin"]).map(String),BASE="0605d7f3df65";
var LSK={draft:"spectra-admin-draft",cache:"spectra-content-cache"};
var LS={get:function(k){try{return localStorage.getItem(k);}catch(e){return null;}},set:function(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}},del:function(k){try{localStorage.removeItem(k);}catch(e){}}};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m];});}
function uuid(){try{if(crypto.randomUUID)return crypto.randomUUID();}catch(e){}var s="";for(var i=0;i<32;i++)s+=Math.floor(Math.random()*16).toString(16);return s.slice(0,8)+"-"+s.slice(8,12)+"-4"+s.slice(13,16)+"-a"+s.slice(17,20)+"-"+s.slice(20);}
function emit(n,d){try{document.dispatchEvent(new CustomEvent("spectra:"+n,{detail:d}));}catch(e){}}
function clone(o){return o==null?o:JSON.parse(JSON.stringify(o));}
function inIframe(){try{return window.parent&&window.parent!==window;}catch(e){return true;}}
function post(msg){
 try{if(inIframe())window.parent.postMessage(msg,(AN.parentOrigin||"*"));}catch(e){}
 var j;try{j=JSON.stringify(msg);}catch(e){return;}
 try{if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(j);}catch(e){}
 try{if(window.SpectraChannel)window.SpectraChannel.postMessage(j);}catch(e){}
 try{if(window.flutter_inappwebview)window.flutter_inappwebview.callHandler("spectra",msg);}catch(e){}
}

/* ================= live data accessors (globals from app.js) ================= */
function groups(){return GORDER.slice();}
function gLabel(g){return GROUPS[g].label;}
function orgsOf(g){return g==="bac"?ORG.concat(ORG26):GROUPS[g].orgs;}
function drugsOf(g){return g==="bac"?DRUG26:GROUPS[g].drugs;}
function pnOf(g){if(g==="bac")return PN;if(!GROUPS[g].pn)GROUPS[g].pn={};return GROUPS[g].pn;}
function famsOf(g){return g==="bac"?famOrder:GROUPS[g].fams;}
function findDrug(g,n){var a=drugsOf(g);for(var i=0;i<a.length;i++)if(a[i].n===n)return a[i];return null;}
function findOrg(g,id){var a=orgsOf(g);for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null;}
function refExists(k){return Object.prototype.hasOwnProperty.call(REFNUM,k);}

/* ---------- normalised model used by the editor and stored in ops ---------- */
function covIn(v){if(v===1||v===true)return {s:"active",t:"",r:[]};if(!v)return null;
 if(v.p)return {s:"first",t:v.p,r:(v.r||[]).slice()};if(v.q)return {s:"limited",t:v.q,r:(v.r||[]).slice()};return {s:"active",t:"",r:(v.r||[]).slice()};}
function covOut(g,c){if(c.s==="first")return {p:c.t,r:c.r.slice()};if(c.s==="limited")return c.r.length?{q:c.t,r:c.r.slice()}:{q:c.t};
 if(g==="bac"&&!c.r.length)return 1;return {r:c.r.slice()};}
function linesIn(a){return (a||[]).map(function(x){return {t:x[0],r:(x[1]||[]).slice()};});}
function linesOut(a){return (a||[]).map(function(x){return [x.t,x.r.slice()];});}
function drugModel(g,d){
 var p=pnOf(g)[d.n]||{},cov={};
 Object.keys(d.cov).forEach(function(k){var c=covIn(d.cov[k]);if(c)cov[k]=c;});
 return {n:d.n,c:d.c,tag:d.tag||"",src:d.src||"",cov:cov,
  pn:{aw:p.aw||null,awx:p.awx||"",po:p.po?{t:p.po[0],r:(p.po[1]||[]).slice()}:null,warn:linesIn(p.warn),mon:linesIn(p.mon),ix:linesIn(p.ix),note:linesIn(p.note)}};
}
function orgModel(g,o){
 var note="",r=[];
 if(g==="bac"){var n=ORGNOTE26[o.id];if(Array.isArray(n)){note=n[0];r=(n[1]||[]).slice();}else note=n||"";}
 else{note=o.note||"";r=(o.r||[]).slice();}
 return {id:o.id,n:o.n,sh:g==="bac"?(SHORT[o.id]||""):(o.sh||""),s:o.s||"",f:o.f,site:o.site||"",note:note,r:r};
}
function refModel(k){var i=REFNUM[k];if(!i)return null;var x=REFS[i-1];return {k:x[0],t:x[1],u:x[2]||""};}

/* ---------- validation ---------- */
var KEYRE=/^[A-Z0-9_]{2,24}$/,IDRE=/^[a-z0-9_]{2,32}$/;
function needRefs(list,where,pending){(list||[]).forEach(function(k){if(!refExists(k)&&!(pending&&pending[k]))throw new Error(where+": unknown reference key “"+k+"”");});}
function txt(v,max,label,req){v=(v==null?"":String(v)).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").trim();if(req&&!v)throw new Error(label+" is required");if(v.length>max)throw new Error(label+" is longer than "+max+" characters");return v;}
function validateOp(op,pending){
 if(!op||!op.op)throw new Error("Malformed change");
 if(isRec(op)){validateRec(op);return;}
 if(op.op!=="ref.put"&&groups().indexOf(op.group)<0)throw new Error("Unknown drug group");
 if(op.op==="drug.put"){var v=op.value;v.n=txt(v.n,120,"Drug name",true);v.c=txt(v.c,80,"Class",true);v.tag=txt(v.tag,120,"Tag");
  Object.keys(v.cov).forEach(function(k){var c=v.cov[k];if(!findOrg(op.group,k))throw new Error("Coverage: organism “"+k+"” is not in "+gLabel(op.group));
   if(["active","first","limited"].indexOf(c.s)<0)throw new Error("Coverage status");c.t=txt(c.t,300,"Coverage text for "+k,c.s!=="active");needRefs(c.r,"Coverage "+k,pending);});
  ["warn","mon","ix","note"].forEach(function(f){(v.pn[f]||[]).forEach(function(x){x.t=txt(x.t,500,"Note",true);needRefs(x.r,"Pharmacist note",pending);});});
  if(v.pn.po){v.pn.po.t=txt(v.pn.po.t,200,"IV→PO / oral note",true);needRefs(v.pn.po.r,"IV→PO note",pending);}
  if(v.pn.aw&&["A","W","R"].indexOf(v.pn.aw)<0)throw new Error("AWaRe must be A, W or R");
  if(v.src&&!refExists(v.src)&&!SRC[v.src]&&!(pending&&pending[v.src]))throw new Error("Source key “"+v.src+"” not found");
 }
 else if(op.op==="org.put"){var o=op.value;o.n=txt(o.n,120,"Organism name",true);o.sh=txt(o.sh,60,"Short name");o.s=txt(o.s,160,"Subtitle");o.site=txt(o.site,200,"Common sites");o.note=txt(o.note,1200,"Note");
  if(famsOf(op.group).indexOf(o.f)<0)throw new Error("Family is not valid for "+gLabel(op.group));if(!IDRE.test(o.id))throw new Error("Organism ID must be 2–32 lower-case letters, digits or _");needRefs(o.r,"Organism note",pending);}
 else if(op.op==="ref.put"){var r=op.value;if(!KEYRE.test(r.k))throw new Error("Reference key must be 2–24 capitals, digits or _");r.t=txt(r.t,400,"Citation",true);r.u=txt(r.u,500,"URL");if(r.u&&!/^https:\/\/[^\s<>"']+$/.test(r.u))throw new Error("URL must start with https://");}
 else if(op.op!=="drug.del"&&op.op!=="org.del")throw new Error("Unknown change type "+op.op);
 op.reason=txt(op.reason,500,"Reason for change",true);if(op.reason.length<5)throw new Error("Please give a reason for the change (at least 5 characters)");
}

/* ---------- apply one change to the live data (idempotent upserts) ---------- */
function insertByClass(arr,d){var at=-1;arr.forEach(function(x,i){if(x.c===d.c)at=i;});if(at>=0)arr.splice(at+1,0,d);else arr.push(d);}
function fixSel(){
 groups().forEach(function(g){var os=orgsOf(g),ds=drugsOf(g);if(!os.length||!ds.length)return;
  [SEL[g],g==="bac"?null:GROUPS[g].first].forEach(function(s){if(!s)return;if(!findOrg(g,s.org))s.org=os[0].id;if(!findDrug(g,s.drug))s.drug=ds[0].n;});});
 if(ORGS().length&&!ORGS().some(function(o){return o.id===curOrg;}))curOrg=ORGS()[0].id;
 if(DATA().length&&!DATA().some(function(d){return d.n===curDrug;}))curDrug=DATA()[0].n;
}
function renameSel(g,a,b){if(SEL[g]&&SEL[g].drug===a)SEL[g].drug=b;if(g!=="bac"&&GROUPS[g].first.drug===a)GROUPS[g].first.drug=b;if(grp===g&&curDrug===a)curDrug=b;}
function applyOp(op){
 if(isRec(op)){applyRec(op);return;}
 var g=op.group,v=op.value;
 if(op.op==="ref.put"){var i=REFNUM[v.k];if(!op.key&&i)throw new Error("Reference key "+v.k+" already exists");if(op.key&&!i)throw new Error("Reference "+op.key+" was not found");if(i){REFS[i-1][1]=v.t;REFS[i-1][2]=v.u||"";}else{REFS.push([v.k,v.t,v.u||""]);REFNUM[v.k]=REFS.length;}if(SRC[v.k])SRC[v.k]=v.t;return;}
 if(op.op==="drug.put"){
  var arr=drugsOf(g),pn=pnOf(g),d=op.key?findDrug(g,op.key):null;
  if(op.key&&!d)throw new Error("Drug “"+op.key+"” was not found in "+gLabel(g));
  if(!op.key&&findDrug(g,v.n))throw new Error("A drug called “"+v.n+"” already exists in "+gLabel(g));
  if(d&&d.n!==v.n&&findDrug(g,v.n))throw new Error("A drug called “"+v.n+"” already exists in "+gLabel(g));
  var old={};
  if(!d){d={n:v.n,c:v.c,cov:{}};if(g==="bac"){d.chg={};d.isNew=true;}insertByClass(arr,d);}
  else{old=d.cov;if(d.n!==v.n){if(pn[d.n]){pn[v.n]=pn[d.n];delete pn[d.n];}renameSel(g,d.n,v.n);d.n=v.n;}
   if(d.c!==v.c){arr.splice(arr.indexOf(d),1);d.c=v.c;insertByClass(arr,d);}}
  if(v.tag)d.tag=v.tag;else delete d.tag;
  if(v.src){d.src=v.src;if(!SRC[v.src]&&REFNUM[v.src])SRC[v.src]=REFS[REFNUM[v.src]-1][1];}else if(g==="bac"&&d.isNew&&!d.src)d.src="ADMIN";
  var nc={};Object.keys(v.cov).forEach(function(k){nc[k]=covOut(g,v.cov[k]);});
  if(g==="bac"){d.chg=d.chg||{};Object.keys(old).concat(Object.keys(nc)).forEach(function(k){
   if(JSON.stringify(old[k])!==JSON.stringify(nc[k]))d.chg[k]=nc[k]?{t:"Local update: "+op.reason,src:"ADMIN",act:"set"}:{t:"Removed: "+op.reason,src:"ADMIN",act:"remove"};});}
  d.cov=nc;
  var p={},m=v.pn||{};
  var keepAw=pn[v.n]&&pn[v.n].awx;
  if(g==="bac"){p.aw=m.aw||null;if(m.awx||keepAw)p.awx=m.awx||keepAw;}
  if(m.po)p.po=[m.po.t,m.po.r.slice()];
  ["warn","mon","ix","note"].forEach(function(f){if(m[f]&&m[f].length)p[f]=linesOut(m[f]);});
  if(g!=="bac"&&!Object.keys(p).length)delete pn[v.n];else pn[v.n]=p;
  return;
 }
 if(op.op==="drug.del"){var a2=drugsOf(g),x=findDrug(g,op.key);if(!x)return;if(a2.length<2)throw new Error("A group must keep at least one drug");a2.splice(a2.indexOf(x),1);delete pnOf(g)[op.key];return;}
 if(op.op==="org.put"){
  var o=op.key?findOrg(g,op.key):null;
  if(op.key&&!o)throw new Error("Organism “"+op.key+"” was not found in "+gLabel(g));
  if(!o){if(orgById[v.id]&&(findOrg(g,v.id)||!op.restore))throw new Error("Organism ID “"+v.id+"” already exists");
   o={id:v.id,f:v.f,n:v.n,s:v.s,site:v.site};(g==="bac"?ORG26:GROUPS[g].orgs).push(o);orgById[v.id]=o;}
  else{o.n=v.n;o.s=v.s;o.site=v.site;o.f=v.f;o.edited=true;}
  if(g==="bac"){SHORT[o.id]=v.sh||v.n;if(v.note)ORGNOTE26[o.id]=v.r.length?[v.note,v.r.slice()]:v.note;else delete ORGNOTE26[o.id];}
  else{if(v.sh)o.sh=v.sh;else delete o.sh;if(v.note)o.note=v.note;else delete o.note;if(v.r.length)o.r=v.r.slice();else delete o.r;}
  return;
 }
 if(op.op==="org.del"){var oa=g==="bac"?(ORG26.some(function(q){return q.id===op.key;})?ORG26:ORG):GROUPS[g].orgs,oo=null;
  oa.forEach(function(q){if(q.id===op.key)oo=q;});if(!oo)return;if(orgsOf(g).length<2)throw new Error("A group must keep at least one organism");
  oa.splice(oa.indexOf(oo),1);drugsOf(g).forEach(function(d){delete d.cov[op.key];if(d.chg)delete d.chg[op.key];});return;}
}

/* ================= Hulool 360° Assist datasets =================
   The same audited, append-only change log also covers the other three modules: IV admixture monographs (Admixa),
   extemporaneous formulas (Magistral), the restrictions register and the formulary items. Changes are ops
   {op:"rec.put"|"rec.del", ds, key, before, value, reason}; after each one the module re-indexes, so answers change at once. */
function FD(n,l,t,o){return {n:n,l:l,t:t||"text",o:o||{}};}
var DS={
 admixa:{label:"IV admixture",one:"IV monograph",key:"id",arr:function(){return window.AdmixaEngine?AdmixaEngine.DATA:[];},
  title:function(r){return r.name;},sub:function(r){return [r.drugClass,r.form].filter(Boolean).join(" · ");},
  fields:[FD("name","Name and strength","text",{req:1,max:120}),FD("form","Dosage form","text",{max:60}),FD("drugClass","Class","text",{max:80}),FD("highAlert","High-alert medicine","bool"),
   FD("cernerCodes","Cerner item numbers (comma-separated, 10 digits starting 89)","list",{re:/^89\d{8}$/,max:20}),FD("product","Product / presentation","area",{max:600}),FD("aliases","Other names (comma-separated)","text",{max:300}),
   FD("reconstitution","Reconstitution","area",{max:2000}),FD("diluents","Compatible diluents","area",{max:800}),FD("dilution","Dilution","area",{max:2000}),FD("maxConc","Maximum concentration","text",{max:200}),
   FD("rate","Infusion rate","area",{max:800}),FD("stability","Stability","area",{req:1,max:2000}),FD("storage","Storage","area",{max:600}),FD("comments","Comments","area",{max:3000}),
   FD("references","References — one per line: Title | https://link (link optional)","refs",{req:1,max:20}),FD("reviewNote","Review note","area",{max:600}),FD("lastReviewed","Last reviewed (YYYY-MM-DD)","text",{re:/^(\d{4}-\d{2}-\d{2})?$/,max:10}),FD("images","Pictures","images",{max:6}),FD("calc","Dose calculator and dose check","calc")]},
 magistral:{label:"Extemporaneous",one:"formula",key:"id",arr:function(){return window.MAGISTRAL_DATA||[];},
  title:function(r){return r.t;},sub:function(r){return [r.fm,r.d?r.d+" days":"",r.pg?"Handbook p."+r.pg:""].filter(Boolean).join(" · ");},
  fields:[FD("t","Title (medicine, strength and form)","text",{req:1,max:160}),FD("fm","Dosage form","text",{req:1,max:40}),FD("v","Standard batch volume (mL)","num",{req:1}),
   FD("f","Formula — one ingredient per line: Ingredient | quantity | unit","ing",{req:1,max:20}),FD("s","Procedure — one step per line","lines",{req:1,max:30,each:600}),
   FD("stab","Stability (as written in the source)","text",{req:1,max:300}),FD("d","Beyond-use date used for labels (days)","num",{req:1}),FD("st","Storage","text",{max:160}),
   FD("fr","Store in the refrigerator","bool"),FD("rt","May be stored at room temperature","bool"),FD("ax","Auxiliary label","text",{max:160}),
   FD("nt","Notes","area",{max:1500}),FD("ref","Reference (full citation)","area",{req:1,max:1500}),FD("pg","Handbook page (if from the handbook)","num",{}),FD("src","Source label shown on the card when there is no handbook page (e.g. HGH local formula, P&T 11/2026)","text",{max:120})]},
 restrictions:{label:"Restrictions",one:"restriction",key:"id",arr:function(){return window.RESTRICT_DATA?RESTRICT_DATA.restrictions:[];},
  title:function(r){return r.generic;},sub:function(r){var T=window.Restrictions&&Restrictions.types[r.type];return (T?T.label:r.type)+(r.status?" · "+r.status:"");},
  fields:[FD("generic","Generic name (brand or synonyms in [brackets])","text",{req:1,max:200}),FD("status","Status (e.g. Restricted, Controlled)","text",{max:80}),
   FD("type","Type of restriction","select",{req:1,opts:function(){var T=window.Restrictions?Restrictions.types:{};return Object.keys(T).filter(function(k){return k!=="free";}).map(function(k){return [k,T[k].label];});}}),
   FD("wording","Register wording (verbatim)","area",{req:1,max:4000}),FD("conditions","Flags","multi",{opts:function(){var F2=window.Restrictions?Restrictions.flags:{};return Object.keys(F2).filter(function(k){return k!=="qatari"&&k!=="cd";}).map(function(k){return [k,F2[k].label];});}}),
   FD("specialties","Specialties or teams (comma-separated)","list",{max:30}),FD("approved","Approved (date as in register)","text",{max:40}),FD("available","Available since","text",{max:40})]},
 enteral:{label:"Enteral tube",one:"enteral medicine",key:"id",arr:function(){return window.ENTERAL_DATA?ENTERAL_DATA.drugs:[];},
  title:function(r){return r.n;},sub:function(r){return [r.p?"Handbook p."+r.p:"",(r.pr||[]).length+" products",r.u?"current guidance":""].filter(Boolean).join(" · ");},
  fields:[FD("n","Medicine name","text",{req:1,max:120}),FD("p","Handbook page (if from the handbook)","num",{}),
   FD("m","Best option via the tube","select",{req:1,opts:function(){var M=window.ENTERAL_DATA?ENTERAL_DATA.mlab:{};return Object.keys(M).map(function(k){return [k,M[k]];});}}),
   FD("h","How to give it via the tube","area",{req:1,max:1500}),FD("f","Feed (breaks, timing, interactions)","area",{max:800}),FD("j","Jejunal tube","area",{max:600}),
   FD("a","Other routes","text",{max:200}),FD("c","Caution","area",{max:600}),FD("dn","Some forms must not be crushed","bool"),FD("hz","Handling hazard for staff","bool"),FD("fb","Feed break or timing needed","bool"),
   FD("upd","Current guidance (shown above the handbook text and takes precedence; leave blank if none)","area",{max:1200}),FD("updSrc","Current guidance sources — reference keys or full citations, one per line","lines",{max:6,each:400}),
   FD("pr","Products — one per line: Product (maker) | Form & strength | type | crush/open verdict | split | note. Type: tablet, capsule, dispersible, orodisp, liquid, other. Verdict: yes, disperse, no, unsuitable, avoid, caution, granules, bicarb, mixed, nodata, extemp, disc, liquid, na. Split: yes, no or blank","prod",{max:40}),
   FD("src","Source label when not from the handbook (e.g. HGH P&T 11/2026)","text",{max:120})]},
 renal:{label:"Renal dosing",one:"renal dose entry",key:"id",arr:function(){return window.RENAL_DATA?RENAL_DATA.drugs:[];},
  title:function(r){return r.name;},sub:function(r){return [r.cls,(r.regimens||[]).length+" regimens",r.lexicomp?"Lexicomp checked":"Lexicomp pending",r.uptodate?"UpToDate checked":"UpToDate pending"].join(" · ");},
  fields:[FD("name","Medicine name","text",{req:1,max:120}),FD("cls","Class","text",{max:80}),FD("aliases","Other names (comma-separated)","text",{max:300}),
   FD("note","Safety note shown above the doses","area",{max:800}),
   FD("bands","Dose by CrCl — one line per band: Regimen / indication | CrCl band (>50, 26-50, <10, >=60, <=20 or all) | Dose | Source key (UCSF, AHFS, FDA, SMPC, POLY, VANC, UKRPG, HMC)","lines",{max:150,each:400}),
   FD("hdL","Intermittent haemodialysis — one per line: Source key | Edition (optional) | Recommendation","lines",{max:12,each:700}),
   FD("crrtL","CRRT — one per line: Source key | Edition (optional) | Recommendation","lines",{max:12,each:700}),
   FD("sledL","SLED — one per line: Source key | Edition (optional) | Recommendation","lines",{max:12,each:700}),
   FD("refsL","Other accredited references — one per line: Source key | Edition | Text","lines",{max:12,each:1200}),
   FD("lexicomp","Lexicomp check — e.g. 'Agrees · checked 2026-12-01 by Clinical Pharmacist' or the differing Lexicomp dose (blank = not yet checked)","area",{max:800}),
   FD("uptodate","UpToDate check — same format (blank = not yet checked)","area",{max:800})]},
 allergy:{label:"Allergy agents",one:"allergy agent",key:"id",arr:function(){return window.ALLERGY_ADMIN?ALLERGY_ADMIN.drugs:[];},
  title:function(r){return r.name;},sub:function(r){var C=window.AllergyCheck?AllergyCheck.classes:{};return (C[r.cls]||r.cls)+" · "+String(r.aliases||"").split(",").length+" names";},
  fields:[FD("name","Agent name as shown","text",{req:1,max:120}),
   FD("cls","Class","select",{req:1,opts:function(){var C=window.AllergyCheck?AllergyCheck.classes:{};return Object.keys(C).map(function(k){return [k,C[k]];});}}),
   FD("aliases","Names recognised in questions (comma-separated; generic and brand names)","text",{req:1,max:500})]},
 allergy_pairs:{label:"Allergy pair rules",one:"cross-reactivity rule",key:"id",arr:function(){return window.ALLERGY_ADMIN?ALLERGY_ADMIN.pairs:[];},
  title:function(r){var n=function(id){var d=window.ALLERGY_ADMIN&&ALLERGY_ADMIN.drugs.find(function(x){return x.id===id;});return d?d.name:id;};return n(r.a)+" ↔ "+n(r.b);},sub:function(r){return ({avoid:"Avoid",caution:"Caution",safe:"No restriction"}[r.v]||r.v)+" · "+(r.src||"");},
  fields:[FD("a","Allergen (agent the patient reacted to)","select",{req:1,opts:function(){return (window.ALLERGY_ADMIN?ALLERGY_ADMIN.drugs:[]).map(function(d){return [d.id,d.name];});}}),
   FD("b","Agent to be given","select",{req:1,opts:function(){return (window.ALLERGY_ADMIN?ALLERGY_ADMIN.drugs:[]).map(function(d){return [d.id,d.name];});}}),
   FD("v","Verdict (overrides the chart for this pair, both directions)","select",{req:1,opts:function(){return [["avoid","Avoid"],["caution","Caution — first dose under monitoring"],["safe","No cross-reactivity restriction"]];}}),
   FD("why","Explanation shown to staff","area",{req:1,max:600}),FD("src","Source (guideline, chart or P&T decision)","text",{req:1,max:300})]},
 enteral_hmc:{label:"Crush list (HMC)",one:"HMC crush entry",key:"i",arr:function(){return window.ENTERAL_HMC?ENTERAL_HMC.items:[];},
  title:function(r){return r.n;},sub:function(r){var V=window.Enteral&&Enteral.hmcVerdicts?Enteral.hmcVerdicts:{};return r.i+" · "+((V[r.v]||[r.v])[0])+" · "+r.l;},
  fields:[FD("i","Cerner item number (10 digits)","text",{req:1,re:/^\d{10}$/,max:10,fixed:1}),FD("n","Item name","text",{req:1,max:200}),
   FD("v","Crush / open verdict","select",{req:1,opts:function(){var V=window.Enteral&&Enteral.hmcVerdicts?Enteral.hmcVerdicts:{};return Object.keys(V).map(function(k){return [k,V[k][0]];});}}),
   FD("s","Split","select",{opts:function(){return [["","Not stated"],["yes","Can be split"],["no","Do not split"]];}}),
   FD("t","How to give it / caution (shown to staff)","area",{req:1,max:1200}),
   FD("l","Evidence level","select",{req:1,opts:function(){return [["label","Product label (SmPC)"],["guideline","Accredited guideline"],["handbook","Handbook (2007)"],["rule","General rule only"]];}}),
   FD("r","Sources: reference keys (e.g. SPSR, GRAMP, ISMP) or full citations, one per line","lines",{req:1,max:8,each:400}),
   FD("dz","Must not be crushed, but can be dissolved or dispersed whole and given via the tube","bool"),
   FD("veh","Dissolve instead: liquid, volume and method (shown when the box above is ticked)","area",{max:600}),
   FD("d","Handbook medicine number (optional, links the handbook card)","num",{})]},
 items:{label:"Formulary items",one:"formulary item",key:"itemNo",arr:function(){return window.RESTRICT_DATA?RESTRICT_DATA.items:[];},
  title:function(r){return r.name;},sub:function(r){return r.itemNo+(r.qatariOnly?" · Qatari patients only":"");},
  fields:[FD("itemNo","Cerner item number (10 digits)","text",{req:1,re:/^\d{10}$/,max:10,fixed:1}),FD("name","Item name","text",{req:1,max:200}),FD("uom","Unit of measure","text",{max:20}),
   FD("restrictionId","Linked restriction","select",{opts:function(){return [["","No restriction listed"]].concat((window.RESTRICT_DATA?RESTRICT_DATA.restrictions:[]).map(function(r){return [r.id,r.generic];}));}}),
   FD("qatariOnly","Restricted to Qatari patients","bool"),FD("qatariWording","Qatari-only wording","text",{max:300}),FD("qatariExceptions","Exceptions","text",{max:300})]}
};
function isRec(op){return op&&(op.op==="rec.put"||op.op==="rec.del");}
function dsOf(n){var d=DS[n];if(!d)throw new Error("Unknown dataset");return d;}
function recFind(d,k){var a=d.arr();for(var i=0;i<a.length;i++)if(String(a[i][d.key])===String(k))return a[i];return null;}
function recModel(ds,r){var d=dsOf(ds),m={};m[d.key]=r[d.key];d.fields.forEach(function(f){var v=r[f.n];
 if(ds==="renal"&&/^(bands|hdL|crrtL|sledL|refsL)$/.test(f.n)){var j=function(x){return [x.src,x.ed||"",x.text].join(" | ");};
  m[f.n]=f.n==="bands"?[].concat.apply([],(r.regimens||[]).map(function(g){return g.bands.map(function(b){return [g.label,b.t,b.dose,g.src].join(" | ");});})):((r[{hdL:"hd",crrtL:"crrt",sledL:"sled",refsL:"refs"}[f.n]]||[]).map(j));return;}
 if(ds==="enteral"&&f.n==="upd"){m[f.n]=r.u?String(r.u[0]):"";return;}if(ds==="enteral"&&f.n==="updSrc"){m[f.n]=r.u?(r.u[1]||[]).slice():[];return;}
 if(f.t==="list"||f.t==="lines"||f.t==="multi")v=(Array.isArray(v)?v:(v?[v]:[])).slice();else if(f.t==="ing")v=(v||[]).map(function(x){return x.slice();});
 else if(f.t==="calc")v=v?clone(v):{on:false};
 else if(f.t==="prod")v=(r.pr||[]).map(function(p){return [p.b,p.f,p.kind,p.v,p.s||"",(p.n||[]).map(function(n){var N=window.Enteral?Enteral.notes:{};return /^tested:/.test(n)?"tested within "+n.slice(7)+" min":N[n]||n;}).join("; ")].join(" | ");});
 else if(f.t==="images")v=(v||[]).map(function(x){return {src:x.src,cap:x.cap||""};});
 else if(f.t==="refs")v=(v||[]).map(function(x){return {title:x.title||"",url:x.url||""};});else if(f.t==="bool")v=!!v;else if(f.t==="num")v=(v==null||v==="")?null:+v;else v=v==null?"":String(v);m[f.n]=v;});return m;}
function rnBand(t){t=String(t).replace(/\s+/g,"");if(/^all$/i.test(t))return [0,9999];var m=/^(>=|>|<=|<)(\d+)$/.exec(t);if(m){var v=+m[2];return {">=":[v,9999],">":[v+1,9999],"<=":[0,v],"<":[0,v-1]}[m[1]];}
 m=/^(\d+)-(\d+)$/.exec(t);if(m&&+m[1]<=+m[2])return [+m[1],+m[2]];return null;}
function rnSrcOk(k){return !!(window.RENAL_DATA&&RENAL_DATA.sources[k]);}
function rnSplit(s){return String(s).split("|").map(function(z){return z.trim();});}
function validateRec(op){
 var d=dsOf(op.ds);
 if(op.op==="rec.del"){if(op.key==null||op.key==="")throw new Error("Nothing selected to remove");op.reason=txt(op.reason,600,"Reason for change",true);return;}
 var v=op.value||{};op.reason=txt(op.reason,600,"Reason for change",true);
 if(op.ds==="renal"){(v.bands||[]).forEach(function(l){var a=rnSplit(l);if(a.length!==4||!a[0]||!a[2])throw new Error("Dose by CrCl: write each line as Regimen | CrCl band | Dose | Source key — “"+l+"”");
   if(!rnBand(a[1]))throw new Error("Dose by CrCl: band “"+a[1]+"” is not valid (use >50, 26-50, <10, >=60, <=20 or all)");if(!rnSrcOk(a[3]))throw new Error("Dose by CrCl: source key “"+a[3]+"” is not known (use "+Object.keys(RENAL_DATA.sources).join(", ")+")");});
  ["hdL","crrtL","sledL","refsL"].forEach(function(k){(v[k]||[]).forEach(function(l){var a=rnSplit(l);if(a.length<2||!a[a.length-1])throw new Error("Write each line as Source key | Edition | Text — “"+l+"”");if(!rnSrcOk(a[0]))throw new Error("Source key “"+a[0]+"” is not known (use "+Object.keys(RENAL_DATA.sources).join(", ")+")");});});}
 if(op.ds==="allergy_pairs"&&v.a&&v.a===v.b)throw new Error("Choose two different agents");
 d.fields.forEach(function(f){var o=f.o,x=v[f.n];
  if(f.t==="text"||f.t==="area"){x=txt(x,o.max||500,f.l,o.req);if(o.re&&!o.re.test(x))throw new Error(f.l+": the format is not valid");}
  else if(f.t==="num"){if(x===""||x==null)x=null;else{x=+x;if(!isFinite(x)||x<0)throw new Error(f.l+" must be a number");}if(o.req&&(x==null||x<=0))throw new Error(f.l+" is required");}
  else if(f.t==="bool")x=!!x;
  else if(f.t==="select"){x=x==null?"":String(x);var ok=o.opts().some(function(p){return p[0]===x;});if(!ok||(o.req&&!x))throw new Error(f.l+": choose an option");}
  else if(f.t==="multi"){var keys=o.opts().map(function(p){return p[0];});x=(x||[]).filter(function(k){return keys.indexOf(k)>-1;});}
  else if(f.t==="list"||f.t==="lines"){x=(x||[]).map(function(s){return txt(s,o.each||200,f.l);}).filter(Boolean);if(o.max&&x.length>o.max)throw new Error(f.l+": at most "+o.max+" entries");
   if(o.re)x.forEach(function(s){if(!o.re.test(s))throw new Error(f.l+": “"+s+"” is not valid");});if(o.req&&!x.length)throw new Error(f.l+" is required");}
  else if(f.t==="ing"){x=(x||[]).map(function(r){if(!Array.isArray(r)||r.length!==3)throw new Error("Formula: write each line as Ingredient | quantity | unit");
    var q=String(r[1]).trim();if(!/^\d+(\.\d+)?$/.test(q))throw new Error("Formula: the quantity for “"+r[0]+"” must be a number");return [txt(r[0],160,"Ingredient",true),q,txt(r[2],20,"Unit",true)];});
   if(o.req&&!x.length)throw new Error(f.l+" is required");if(o.max&&x.length>o.max)throw new Error(f.l+": at most "+o.max+" lines");}
  else if(f.t==="calc")x=validateCalc(x||{on:false},v,op);
  else if(f.t==="prod"){var TY=["tablet","capsule","dispersible","orodisp","liquid","other"],VE=["yes","disperse","no","unsuitable","avoid","caution","granules","bicarb","mixed","nodata","extemp","disc","liquid","na"];
   x=(x||[]).map(function(line){var a=Array.isArray(line)?line:String(line).split("|").map(function(z){return z.trim();});if(!String(a[0]||"").trim())return null;
    if(a.length<4)throw new Error("Products: write each line as Product | Form & strength | type | verdict | split | note");
    var ty=String(a[2]).toLowerCase(),ve=String(a[3]).toLowerCase(),sp=String(a[4]||"").toLowerCase();
    if(TY.indexOf(ty)<0)throw new Error("Products: type “"+a[2]+"” is not one of "+TY.join(", "));if(VE.indexOf(ve)<0)throw new Error("Products: verdict “"+a[3]+"” is not one of "+VE.join(", "));
    if(sp&&sp!=="yes"&&sp!=="no")throw new Error("Products: split must be yes, no or blank");
    return [txt(a[0],160,"Product",true),txt(a[1]||"",160,"Form & strength"),ty,ve,sp,txt(a[5]||"",400,"Product note")];}).filter(Boolean);
   if(o.max&&x.length>o.max)throw new Error(f.l.split(" —")[0]+": at most "+o.max+" lines");}
  else if(f.t==="images"){var tot=0;x=(x||[]).map(function(im){var src=String(im&&im.src||"");
    if(!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+=*$/.test(src))throw new Error("Pictures: only JPEG, PNG or WebP pictures added here are accepted");
    if(src.length>600000)throw new Error("Pictures: one picture is too large after compression");tot+=src.length;
    return {src:src,cap:txt(im.cap,160,"Picture caption",true)};});
   if(x.length>(o.max||6))throw new Error("Pictures: at most "+(o.max||6)+" per monograph");if(tot>2400000)throw new Error("Pictures: total size is too large; remove a picture");}
  else if(f.t==="refs"){x=(x||[]).map(function(r){var u=String(r.url||"").trim();if(u&&!/^https:\/\/[^\s]+$/.test(u))throw new Error("Reference link must start with https://");return {title:txt(r.title,400,"Reference title",true),url:u};});
   if(o.req&&!x.length)throw new Error("At least one reference is required");if(o.max&&x.length>o.max)throw new Error("At most "+o.max+" references");}
  v[f.n]=x;});
 if(op.ds==="magistral"&&!v.pg&&!v.src)throw new Error("Give the handbook page or a source label for this formula");
 var k=op.key!=null?op.key:v[d.key];if(k==null||k==="")throw new Error("Missing record key");v[d.key]=k;
}
/* administrator-defined dose calculator: every number is checked, and the plan is computed at the lowest, middle and highest
   dose before it is accepted, so a calculator that would exceed its own maximum concentration cannot be saved */
function validateCalc(c,v,op){
 if(!c.on)return {on:false};
 var id=op.key!=null?op.key:v.id;if(id&&window.Admixa&&Admixa.builtInCalc&&Admixa.builtInCalc(id))throw new Error("This medicine already has the validated built-in calculator; it cannot be replaced here");
 function n(x,l,o){o=o||{};if(x===""||x==null){if(o.req)throw new Error("Calculator: "+l+" is required");return null;}x=+x;if(!isFinite(x)||x<0||(o.pos&&x<=0))throw new Error("Calculator: "+l+" must be a positive number");if(o.max&&x>o.max)throw new Error("Calculator: "+l+" is too large");return x;}
 var out={on:true};
 out.vials=(c.vials||[]).map(function(r,i){if(r.length<3)throw new Error("Calculator: write each vial as strength mg | diluent added mL | volume after reconstitution mL | reconstitute with");
  var mg=n(r[0],"vial strength",{req:1,pos:1}),add=n(r[1],"diluent added",{req:1}),vol=n(r[2],"vial volume",{req:1,pos:1});if(add>vol+1e-9)throw new Error("Calculator: the volume after reconstitution cannot be less than the diluent added ("+mg+" mg vial)");
  return [mg,add,vol,txt(r[3]||"",60,"Reconstitution fluid")];});
 if(!out.vials.length)throw new Error("Calculator: add at least one vial");if(out.vials.length>3)throw new Error("Calculator: at most 3 vial sizes");
 out.bags=(c.bags||[]).map(function(r){if(r.length<2)throw new Error("Calculator: write each bag line as up to dose mg | bag mL (last line: any | bag mL)");var any=r[0]==null||/^\s*(any|else|above|rest)\s*$/i.test(String(r[0]));
  return [any?null:n(r[0],"bag dose limit",{req:1,pos:1}),n(r[1],"bag volume",{req:1,pos:1,max:3000})];});
 if(!out.bags.length)throw new Error("Calculator: add at least one bag line");
 out.max=n(c.max,"maximum concentration");out.min=n(c.min,"minimum concentration");if(out.max!=null&&out.min!=null&&out.min>=out.max)throw new Error("Calculator: the minimum concentration must be below the maximum");
 out.time=n(c.time,"infusion time",{req:1,pos:1,max:1440});out.rt=n(c.rt,"room-temperature stability");out.fr=n(c.fr,"refrigerated stability");
 out.lo=n(c.lo,"lowest dose",{req:1,pos:1});out.hi=n(c.hi,"highest dose",{req:1,pos:1});if(out.lo>out.hi)throw new Error("Calculator: the lowest dose must not exceed the highest");
 ["dlo","dhi","dmax","daymax","klo","khi","kmax","kdaymax","renal"].forEach(function(k){out[k]=n(c[k],{dlo:"usual dose (low)",dhi:"usual dose (high)",dmax:"maximum single dose",daymax:"maximum daily dose",klo:"usual mg/kg (low)",khi:"usual mg/kg (high)",kmax:"maximum mg/kg",kdaymax:"maximum mg/kg/day",renal:"renal threshold"}[k]);});
 if([out.dlo,out.dhi,out.dmax].some(function(x){return x!=null;})&&!(out.dlo!=null&&out.dhi!=null&&out.dmax!=null&&out.dlo<=out.dhi&&out.dhi<=out.dmax))throw new Error("Dose check: give usual low ≤ usual high ≤ maximum single dose");
 if([out.klo,out.khi,out.kmax].some(function(x){return x!=null;})&&!(out.klo!=null&&out.khi!=null&&out.kmax!=null&&out.klo<=out.khi&&out.khi<=out.kmax))throw new Error("Dose check: give usual mg/kg low ≤ high ≤ maximum");
 if(out.daymax!=null&&out.dmax!=null&&out.daymax<out.dmax)throw new Error("Dose check: the maximum daily dose cannot be below the maximum single dose");
 out.tdm=!!c.tdm;out.note=txt(c.note||"",300,"Calculator note");out.src=txt(c.src,400,"Dose-check source",true);
 // simulate with the real planner
 if(window.Admixa&&Admixa.calcEntry&&window.AdmixaEngine){var e=Admixa.calcEntry({name:v.name,diluents:v.diluents,stability:v.stability,calc:out});
  [out.lo,(out.lo+out.hi)/2,out.hi].forEach(function(d){var p;try{p=AdmixaEngine.PREP.plan(e,d,{});}catch(err){throw new Error("Calculator: cannot prepare "+d+" mg ("+err.message+")");}
   if(!p.concOk)throw new Error("Calculator: at "+d+" mg the final concentration would be "+AdmixaEngine.PREP.fmt(p.conc,2)+" mg/mL, outside the limits; adjust the bag volumes");});}
 return out;}
function refreshModule(ds){try{if(window.Understand)Understand.reindex();}catch(e){}try{
 if(ds==="admixa"&&window.Admixa&&Admixa.rebuild)Admixa.rebuild();
 else if((ds==="restrictions"||ds==="items")&&window.Restrictions&&Restrictions.reindex)Restrictions.reindex();
 else if(ds==="magistral"&&window.Magistral&&Magistral.reindex)Magistral.reindex();
 else if(ds==="enteral"&&window.Enteral&&Enteral.reindex)Enteral.reindex();
 else if(ds==="enteral_hmc"&&window.Enteral&&Enteral.hreindex)Enteral.hreindex();
 else if((ds==="allergy"||ds==="allergy_pairs")&&window.AllergyCheck&&AllergyCheck.reindex)AllergyCheck.reindex();}catch(e){errors.push({error:"refresh "+ds+": "+e.message});}}
function applyRec(op){
 var d=dsOf(op.ds),a=d.arr();
 if(op.op==="rec.del"){var x=recFind(d,op.key);if(!x)return;a.splice(a.indexOf(x),1);refreshModule(op.ds);return;}
 var v=op.value,r=op.key!=null?recFind(d,op.key):null;
 if(op.key!=null&&!r)throw new Error(d.one+" “"+op.key+"” was not found");
 if(op.key==null){var ex=recFind(d,v[d.key]);if(ex&&!op.restore)throw new Error("A "+d.one+" with the key “"+v[d.key]+"” already exists");r=ex;if(!r){r={};a.push(r);}}
 r[d.key]=v[d.key];d.fields.forEach(function(f){var y=v[f.n];if(f.t==="num"&&y==null){delete r[f.n];return;}r[f.n]=clone(y);});
 if(op.ds==="admixa"){if(!Array.isArray(r.extra))r.extra=[];r.updatedAt=op.at||null;}
 if(op.ds==="magistral"){r.p=String(r.t||"").trim().charAt(0).toUpperCase();if(!r.st)r.st=r.fr?"Refrigerate":r.rt?"Room temperature":"See stability";}
 if(op.ds==="items"&&!r.restrictionId)r.restrictionId=null;
 if(op.ds==="renal"){["regimens","refs","hd","crrt","sled"].forEach(function(k){if(!Array.isArray(r[k]))r[k]=[];});
  if(v.bands){var G={},order=[];v.bands.forEach(function(l){var a=rnSplit(l),key=a[0]+"\u0000"+a[3];if(!G[key]){G[key]={label:a[0],src:a[3],bands:[]};order.push(key);}G[key].bands.push({r:rnBand(a[1]),t:a[1],dose:a[2]});});r.regimens=order.map(function(k){return G[k];});}
  var dl=function(L){return (L||[]).map(function(l){var a=rnSplit(l);return a.length>=3?{src:a[0],ed:a[1],text:a.slice(2).join(" | ")}:{src:a[0],text:a[1]};});};
  if(v.hdL)r.hd=dl(v.hdL);if(v.crrtL)r.crrt=dl(v.crrtL);if(v.sledL)r.sled=dl(v.sledL);if(v.refsL)r.refs=dl(v.refsL);
  ["bands","hdL","crrtL","sledL","refsL"].forEach(function(k){delete r[k];});}
 if(op.ds==="allergy_pairs"){var A2=[r.a,r.b].sort();r.id=A2.join("|");}
 if(op.ds==="enteral_hmc"){r.s=r.s||null;if(!r.dz){delete r.dz;delete r.veh;}else{r.dz=1;if(!r.veh)throw new Error("Dissolve instead: give the liquid and method");}if(r.d==null||r.d==="")r.d=null;r.r=(r.r||[]).slice();if(!r.f)r.f=/\bCAPS?\b|CAPSULE/i.test(r.n)?"cap":"tab";refreshModule(op.ds);}
 if(op.ds==="enteral"){var NC={};var N=window.Enteral?Enteral.notes:{};Object.keys(N).forEach(function(k){NC[N[k].toLowerCase()]=k;});
  r.pr=(v.pr||[]).map(function(a){return {b:a[0],f:a[1],kind:a[2],v:a[3],s:a[4]||null,n:a[5]?a[5].split(/\s*;\s*/).filter(Boolean).map(function(t){var m=/^tested within (.+) min$/.exec(t);return m?"tested:"+m[1]:NC[t.toLowerCase()]||t;}):[]};});
  r.u=v.upd?[v.upd,(v.updSrc||[]).slice()]:null;delete r.upd;delete r.updSrc;r.dn=!!v.dn;r.hz=!!v.hz;r.fb=!!v.fb;refreshModule(op.ds);}
 refreshModule(op.ds);
}
function newKey(ds,v){var d=DS[ds],a=d.arr();
 if(ds==="admixa"){var b=String(v.name||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"monograph",k=b,i=2;while(recFind(d,k))k=b+"-"+(i++);return k;}
 if(ds==="magistral"){var m=0;a.forEach(function(r){if(+r.id>m)m=+r.id;});return m+1;}
 if(ds==="enteral"){var e=0;a.forEach(function(r){if(+r.id>=e)e=+r.id+1;});return e;}
 if(ds==="restrictions"){var n=0;a.forEach(function(r){var q=+String(r.id).replace(/\D/g,"");if(q>=n)n=q+1;});return "r"+n;}
 if(ds==="allergy"){var ab=String(v.name||"").toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]+/g,"").slice(0,30)||"agent",ak=ab,ai=2;while(recFind(d,ak))ak=ab+(ai++);return ak;}
 if(ds==="allergy_pairs")return [v.a,v.b].sort().join("|");
 if(ds==="renal"){var rb=String(v.name||"").toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]+/g,"").slice(0,30)||"drug",rk=rb,ri=2;while(recFind(d,rk))rk=rb+(ri++);return rk;}
 if(v[d.key]!=null&&String(v[d.key]).trim()!=="")return String(v[d.key]).trim();
 return String(v.itemNo||"").trim();}
function opArea(op){return op&&op.ds&&DS[op.ds]?DS[op.ds].label:(op&&op.group?gLabel(op.group):"References");}
/* ---------- content state ---------- */
var published=null,draft=[],appliedIds={},errors=[],source="base",admin=null,keyRows=0;
function opTitle(op){var v=op.value||{};switch(op.op){
 case"drug.put":return (op.key?"Edit drug ":"Add drug ")+(v.n||op.key);case"drug.del":return "Remove drug "+op.key;
 case"org.put":return (op.key?"Edit organism ":"Add organism ")+(v.n||op.key);case"org.del":return "Remove organism "+((op.before&&op.before.n)||op.key);
 case"ref.put":return (op.key?"Edit reference ":"Add reference ")+v.k;
 case"rec.put":return (op.key!=null?"Edit ":"Add ")+DS[op.ds].one+" "+(DS[op.ds].title(v)||op.key);
 case"rec.del":return "Remove "+DS[op.ds].one+" "+((op.before&&DS[op.ds].title(op.before))||op.key);}return op.op;}
function opRef(op){var v=op.value||{},r=[];if(op.op==="drug.put"){Object.keys(v.cov||{}).forEach(function(k){r=r.concat(v.cov[k].r);});}else if(op.op==="org.put")r=v.r||[];else if(op.op==="ref.put")r=[v.k];
 for(var i=0;i<r.length;i++)if(refExists(r[i]))return r[i];return "ADMINREF";}
function ensureAdminMeta(){
 SRC.ADMIN="Local update approved by the Hulool system administrator (see the content audit log)";
 if(!refExists("ADMINREF")){REFS.push(["ADMINREF","Hulool 360° Spectra local content updates — each change, its author, date and reason are recorded in the content pack audit log",""]);REFNUM.ADMINREF=REFS.length;}
}
function applyList(list,mark){
 var n=0;list.forEach(function(op){if(appliedIds[op.id])return;
  try{validateOp(clone(op));applyOp(op);appliedIds[op.id]=1;n++;
   ensureAdminMeta();KEYPOINTS.push([opArea(op),(mark==="draft"?"Draft — ":"Local update — ")+opTitle(op),op.reason+(op.at?" ("+op.at.slice(0,10)+(op.by?", "+op.by:"")+")":""),opRef(op)]);keyRows++;}
  catch(e){errors.push({id:op.id,title:opTitle(op),error:e.message});}});
 return n;
}
function rerender(){try{fixSel();renderAll();renderRefs();renderChanges();}catch(e){errors.push({error:"render: "+e.message});}}
function validPack(p){return p&&p.format==="spectra-content-pack"&&p.schema===1&&Array.isArray(p.changes)&&typeof p.version==="number";}
function usePack(p,src){
 if(!validPack(p))return false;if(published&&p.version<published.version)return false;
 published=p;source=src;var n=applyList(p.changes,"pub");if(n)rerender();
 emit("content",{source:src,id:p.id,version:p.version,changes:p.changes.length,base_match:p.base===BASE});
 return true;
}
/* 1) bundled pack (js/content-pack.js) */
usePack(window.SPECTRA_CONTENT,"bundled");
/* 2) device cache (last published/remote pack seen on this device) */
try{var cached=JSON.parse(LS.get(LSK.cache)||"null");if(validPack(cached)&&(!published||cached.version>published.version))usePack(cached,"cache");}catch(e){}
/* 3) Hulool server (authoritative) */
if(CC.url&&window.fetch){
 fetch(CC.url,{cache:"no-store",credentials:"include"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();})
 .then(function(p){if(validPack(p)&&(!published||p.version>=published.version)){LS.set(LSK.cache,JSON.stringify(p));usePack(p,"server");}})
 .catch(function(e){errors.push({error:"content server: "+e.message});});
}

/* ================= administrator access ================= */
function grant(info){
 info=info||{};var role=String(info.role||"");
 if(ROLES.indexOf(role)<0){emit("admin",{action:"denied",role:role});return false;}
 admin={role:role,user:String(info.user||info.userId||"").slice(0,64)||null,token:info.token?String(info.token):null,at:new Date().toISOString()};
 try{draft=JSON.parse(LS.get(LSK.draft)||"[]");if(!Array.isArray(draft))draft=[];}catch(e){draft=[];}
 if(applyList(draft,"draft"))rerender();
 showButton();emit("admin",{action:"granted",role:role});return true;
}
function revoke(){if(!admin)return;admin=null;closeConsole();var b=document.getElementById("adBtn");if(b)b.remove();if(draft.length)location.reload();}
function saveDraft(){LS.set(LSK.draft,JSON.stringify(draft));}
function addToDraft(op){
 if(!admin)throw new Error("Administrator access is required");
 op.id=uuid();op.at=new Date().toISOString();op.by=admin.user;op.role=admin.role;
 var pending={};draft.forEach(function(o){if(o.op==="ref.put")pending[o.value.k]=1;});
 validateOp(op,pending);
 applyOp(op);appliedIds[op.id]=1;ensureAdminMeta();KEYPOINTS.push([opArea(op),"Draft — "+opTitle(op),op.reason,opRef(op)]);
 draft.push(op);saveDraft();rerender();
 emit("admin",{action:"draft",op:op.op,group:op.group||op.ds||null,key:op.key||(op.value&&(op.value.n||op.value.k||(op.ds&&DS[op.ds]&&DS[op.ds].title(op.value))))||null});
}
function buildPack(){return {format:"spectra-content-pack",schema:1,id:(published&&published.id)||uuid(),version:(published?published.version:0)+1,
 base:BASE,published:new Date().toISOString(),publishedBy:admin?admin.user:null,changes:(published?published.changes:[]).concat(draft)};}
function packJS(p){return "/* Spectra content pack v"+p.version+" — published "+p.published+(p.publishedBy?" by "+p.publishedBy:"")+". Generated by the Spectra admin console; do not edit by hand. */\nwindow.SPECTRA_CONTENT = "+JSON.stringify(p,null,1)+";\n";}
function download(name,data,type){try{var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);}catch(e){}}
function publish(){
 if(!admin)return Promise.reject(new Error("Administrator access is required"));
 if(!draft.length)return Promise.reject(new Error("There are no draft changes to publish"));
 var p=buildPack();
 function done(where){published=p;source=where;LS.set(LSK.cache,JSON.stringify(p));draft=[];saveDraft();
  post({source:"spectra",type:"content-published",pack:p});emit("admin",{action:"published",version:p.version,changes:p.changes.length,where:where});return {pack:p,where:where};}
 if(CC.saveUrl&&window.fetch){
  var h={"Content-Type":"application/json"};if(admin.token)h.Authorization="Bearer "+admin.token;
  return fetch(CC.saveUrl,{method:"POST",headers:h,body:JSON.stringify(p),credentials:"include"}).then(function(r){
   if(r.status===401||r.status===403)throw new Error("The Hulool server refused this publish: your session is not a system-administrator session.");
   if(r.status===409)throw new Error("Someone else has published a newer version. Reload, review and publish again.");
   if(!r.ok)throw new Error("The Hulool server returned HTTP "+r.status+"; nothing was published.");
   return done("server");});
 }
 return Promise.resolve(done("host"));
}
window.Spectra=window.Spectra||{};
window.Spectra.content={version:function(){return published?published.version:0;},id:function(){return published?published.id:null;},
 pack:function(){return clone(published);},source:function(){return source;},errors:function(){return errors.slice();},
 load:function(p){if(!validPack(p))return false;LS.set(LSK.cache,JSON.stringify(p));return usePack(p,"host");}};
window.Spectra.admin={log:{rows:function(){return logFiltered();},csv:logCSV,set:function(k,v){LG.f[k]=v;}},grant:grant,revoke:revoke,isAdmin:function(){return !!admin;},open:function(){if(admin)openConsole();},close:closeConsole,
 draft:function(){return clone(draft);},publish:publish,exportPack:function(){return clone(buildPack());},
 apply:function(op){addToDraft(clone(op));return true;}};
window.addEventListener("message",function(e){
 var d=e.data;if(!d||typeof d!=="object"||d.source!=="hulool")return;
 try{if(e.source!==window.parent)return;}catch(x){return;}
 var po=AN.parentOrigin;
 /* admin and content commands require a configured, exact parent origin */
 if(!po||po==="*"||e.origin!==po){if(/^spectra:(grantAdmin|loadContent)$/.test(d.type))errors.push({error:"Refused "+d.type+": set analytics.parentOrigin in config.js"});return;}
 if(d.type==="spectra:grantAdmin")grant(d);else if(d.type==="spectra:revokeAdmin")revoke();
 else if(d.type==="spectra:loadContent")window.Spectra.content.load(d.pack);
 else if(d.type==="spectra:openAdmin"&&admin)openConsole();
});

/* ================= admin console UI ================= */
var ui=null,st={tab:"admixa",g:"bac",sel:null,q:"",msg:null,lastFocus:null};
function showButton(){
 if(document.getElementById("adBtn"))return;var thm=document.getElementById("thm");if(!thm)return;
 var b=document.createElement("button");b.type="button";b.id="adBtn";b.className="thm adbtn";b.setAttribute("aria-label","Open content administration");b.title="Content administration";
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>';
 b.addEventListener("click",openConsole);thm.parentNode.insertBefore(b,thm);
}
function openConsole(){
 if(!admin)return;
 if(!ui){ui=document.createElement("div");ui.className="ad";ui.setAttribute("role","dialog");ui.setAttribute("aria-modal","true");ui.setAttribute("aria-labelledby","adTitle");ui.hidden=true;document.body.appendChild(ui);
  ui.addEventListener("click",onClick);ui.addEventListener("change",onChange);ui.addEventListener("input",onInput);
  ui.addEventListener("keydown",function(e){if(e.key==="Escape"){closeConsole();}});}
 st.lastFocus=document.activeElement;st.g=grp;ui.hidden=false;document.documentElement.classList.add("sp-open");draw();var c=ui.querySelector(".ad-x");if(c)c.focus();
 emit("admin",{action:"open"});
}
function closeConsole(){if(!ui||ui.hidden)return;ui.hidden=true;document.documentElement.classList.remove("sp-open");if(st.lastFocus&&st.lastFocus.focus)st.lastFocus.focus();}
function refsStr(r){return (r||[]).join(", ");}
function parseRefs(s){return String(s||"").split(/[,\s]+/).map(function(x){return x.trim().toUpperCase();}).filter(Boolean);}
function linesStr(a){return (a||[]).map(function(x){return x.t+(x.r.length?" ["+x.r.join(", ")+"]":"");}).join("\n");}
function parseLines(s){return String(s||"").split(/\n+/).map(function(l){l=l.trim();if(!l)return null;var m=l.match(/^(.*?)\s*\[([A-Za-z0-9_ ,]+)\]\s*$/);return m?{t:m[1].trim(),r:parseRefs(m[2])}:{t:l,r:[]};}).filter(Boolean);}
function one(s){var a=parseLines(s);return a.length?a[0]:null;}
function slug(n,g){var b=String(n).toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"").slice(0,24)||"org";var id=b,i=2;while(orgById[id])id=b.slice(0,22)+"_"+(i++);return id;}

function head(){
 var pv=published?("Published v"+published.version+(published.published?" · "+published.published.slice(0,10):"")):"Base content (no local updates published)";
 return '<header class="ad-head"><div><h2 id="adTitle">Hulool 360° Assist content administration</h2><small>'+esc(admin.user||"Administrator")+' · '+esc(admin.role)+' · '+esc(pv)+'</small></div>'+
 '<div class="ad-hb"><button type="button" class="ad-pub" data-a="publish"'+(draft.length?'':' disabled')+'>Publish'+(draft.length?' ('+draft.length+')':'')+'</button><button type="button" class="ad-x" data-a="close" aria-label="Close administration">×</button></div></header>'+
 (st.msg?'<div class="ad-msg '+(st.msg.ok?'ok':'err')+'" role="'+(st.msg.ok?'status':'alert')+'">'+esc(st.msg.t)+'</div>':'')+
 '<nav class="ad-tabs" role="tablist">'+[["admixa","IV admixture"],["magistral","Extemporaneous"],["restrictions","Restrictions"],["items","Formulary items"],["enteral","Enteral tube"],["enteral_hmc","Crush list (HMC)"],["renal","Renal dosing"],["allergy","Allergy agents"],["allergy_pairs","Allergy pair rules"],["drug","Spectra drugs"],["org","Spectra organisms"],["ref","References"],["draft","Draft ("+draft.length+")"],["hist","History"],["log","Activity log"]].map(function(t){return '<button type="button" role="tab" data-tab="'+t[0]+'" aria-selected="'+(st.tab===t[0])+'">'+esc(t[1])+'</button>';}).join("")+'</nav>';
}
function groupSel(){return '<label class="ad-fl"><span>Drug group</span><select data-f="group">'+groups().map(function(g){return '<option value="'+g+'"'+(g===st.g?' selected':'')+'>'+esc(gLabel(g))+'</option>';}).join("")+'</select></label>';}
function draw(){
 if(!ui)return;var h='<div class="ad-card">'+head();
 if(st.tab==="drug"||st.tab==="org"){
  var list=st.tab==="drug"?drugsOf(st.g).map(function(d){return [d.n,d.n,d.c];}):orgsOf(st.g).map(function(o){return [o.id,o.n,FAM[o.f]?FAM[o.f].name:o.f];});
  var q=st.q.toLowerCase();list=list.filter(function(x){return !q||(x[1]+" "+x[2]).toLowerCase().indexOf(q)>-1;});
  h+='<div class="ad-tools">'+groupSel()+'<label class="ad-fl grow"><span>Find</span><input type="search" data-f="q" value="'+esc(st.q)+'" placeholder="Search…"></label><button type="button" class="ad-add" data-a="new">+ Add '+(st.tab==="drug"?"drug":"organism")+'</button></div>'+
   '<div class="ad-main"><div class="ad-list" role="listbox" aria-label="Items">'+list.map(function(x){return '<button type="button" role="option" data-sel="'+esc(x[0])+'" aria-selected="'+(st.sel===x[0])+'"><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></button>';}).join("")+'</div><div class="ad-form">'+(st.sel!==null?(st.tab==="drug"?drugForm():orgForm()):'<p class="ad-empty">Select an item to edit, or add a new one.</p>')+'</div></div>';
 }
 else if(DS[st.tab]){var D2=DS[st.tab];
  h+='<div class="ad-tools"><label class="ad-fl grow"><span>Find</span><input type="search" data-f="q" value="'+esc(st.q)+'" placeholder="Name or key…"></label><button type="button" class="ad-add" data-a="new">+ Add '+esc(D2.one)+'</button></div>'+
   '<div class="ad-main">'+recList(st.tab)+'<div class="ad-form">'+(st.sel!==null?recForm(st.tab):'<p class="ad-empty">Select a '+esc(D2.one)+' to edit or remove it, or add a new one. Every change needs a reason and source, goes to the draft first and is recorded in the audit history.</p>')+'</div></div>';
 }
 else if(st.tab==="log"){h+=logView();}
 else if(st.tab==="ref"){
  h+='<div class="ad-tools"><label class="ad-fl grow"><span>Find</span><input type="search" data-f="q" value="'+esc(st.q)+'" placeholder="Key or citation…"></label><button type="button" class="ad-add" data-a="new">+ Add reference</button></div>';
  var rq=st.q.toLowerCase();
  h+='<div class="ad-main"><div class="ad-list">'+REFS.filter(function(r){return !rq||(r[0]+" "+r[1]).toLowerCase().indexOf(rq)>-1;}).map(function(r){return '<button type="button" role="option" data-sel="'+esc(r[0])+'" aria-selected="'+(st.sel===r[0])+'"><b>['+REFNUM[r[0]]+'] '+esc(r[0])+'</b><small>'+esc(r[1].slice(0,90))+'</small></button>';}).join("")+'</div><div class="ad-form">'+(st.sel!==null?refForm():'<p class="ad-empty">Select a reference to edit, or add a new one. Cite references in other forms by their KEY.</p>')+'</div></div>';
 }
 else if(st.tab==="draft"){
  h+='<div class="ad-pane"><p class="ad-help">Draft changes are already shown in the app on <b>this device only</b>, so you can check them. Users see them only after you <b>Publish</b>.</p>'+
   (draft.length?'<ol class="ad-log">'+draft.map(function(op,i){return '<li><div><b>'+esc(opTitle(op))+'</b><small>'+esc(opArea(op))+' · '+esc(op.reason)+'</small></div><button type="button" data-a="discard" data-i="'+i+'">Discard</button></li>';}).join("")+'</ol><p><button type="button" class="ad-danger" data-a="discardAll">Discard all drafts</button></p>':'<p class="ad-empty">No draft changes.</p>')+
   (errors.length?'<h3>Problems</h3><ul class="ad-err">'+errors.map(function(e){return '<li>'+esc((e.title?e.title+": ":"")+e.error)+'</li>';}).join("")+'</ul>':'')+'</div>';
 }
 else{
  var ch=published?published.changes.slice().reverse():[];
  h+='<div class="ad-pane"><p class="ad-help">The complete, append-only audit trail of published changes (newest first). <b>Undo</b> adds a reversing change to the draft; nothing is ever deleted from history.</p>'+
   (published&&published.base!==BASE?'<p class="ad-msg err">This pack was made for a different base release ('+esc(published.base)+'); review the changes after updating the module.</p>':'')+
   (ch.length?'<ol class="ad-log">'+ch.map(function(op){return '<li><div><b>'+esc(opTitle(op))+'</b><small>'+esc((op.at||"").slice(0,16).replace("T"," "))+' · '+esc(op.by||"—")+' · '+esc(op.reason)+'</small></div>'+(op.op!=="ref.put"||op.before?'<button type="button" data-a="undo" data-id="'+esc(op.id)+'">Undo</button>':'')+'</li>';}).join("")+'</ol>':'<p class="ad-empty">Nothing has been published yet; the verified base content is in use.</p>')+
   '<div class="ad-row"><button type="button" data-a="exportJs">Download content-pack.js</button><button type="button" data-a="exportJson">Download JSON</button><label class="ad-imp">Import pack (.json)<input type="file" accept="application/json,.json" data-f="import"></label></div></div>';
 }
 ui.innerHTML=h+'</div>';
}
function fieldset(label,inner){return '<fieldset class="ad-fs"><legend>'+esc(label)+'</legend>'+inner+'</fieldset>';}
function inp(label,f,val,attrs){return '<label class="ad-fl"><span>'+esc(label)+'</span><input data-f="'+f+'" value="'+esc(val)+'"'+(attrs||"")+'></label>';}
function area(label,f,val,hint,rows){return '<label class="ad-fl"><span>'+esc(label)+'</span><textarea data-f="'+f+'" rows="'+(rows||3)+'">'+esc(val)+'</textarea>'+(hint?'<em>'+esc(hint)+'</em>':'')+'</label>';}
function reasonBox(){return '<label class="ad-fl req"><span>Reason for change and source (required — recorded in the audit log)</span><textarea data-f="reason" rows="2" placeholder="e.g. IDSA 2026 update; P&amp;T approval 12/2026"></textarea></label>';}
function drugForm(){
 var g=st.g,isNew=st.sel==="",d=isNew?null:findDrug(g,st.sel),m=d?drugModel(g,d):{n:"",c:"",tag:"",src:"",cov:{},pn:{aw:null,po:null,warn:[],mon:[],ix:[],note:[]}};
 var classes={};drugsOf(g).forEach(function(x){classes[x.c]=1;});
 var rows=famsOf(g).map(function(f){var os=orgsOf(g).filter(function(o){return o.f===f;});if(!os.length)return "";
  return '<tr class="fam"><th colspan="4">'+esc(FAM[f]?FAM[f].name:f)+'</th></tr>'+os.map(function(o){var c=m.cov[o.id]||{s:"",t:"",r:[]};
   return '<tr data-org="'+esc(o.id)+'"><td>'+esc(g==="bac"?orgName(o):o.n)+'</td><td><select data-c="s" aria-label="Status for '+esc(o.n)+'"><option value="">Not covered</option><option value="active"'+(c.s==="active"?" selected":"")+'>Active</option><option value="first"'+(c.s==="first"?" selected":"")+'>First line</option><option value="limited"'+(c.s==="limited"?" selected":"")+'>Limited / conditional</option></select></td>'+
   '<td><input data-c="t" value="'+esc(c.t)+'" placeholder="Condition / note"'+(c.s==="first"||c.s==="limited"?'':' disabled')+' aria-label="Text for '+esc(o.n)+'"></td><td><input data-c="r" value="'+esc(refsStr(c.r))+'" placeholder="REF, REF" aria-label="References for '+esc(o.n)+'"></td></tr>';}).join("");}).join("");
 var p=m.pn;
 return '<form class="ad-f" data-form="drug" novalidate><h3>'+(isNew?"New drug — "+esc(gLabel(g)):esc(m.n))+'</h3>'+
  fieldset("Identity",inp("Name","n",m.n,' maxlength="120" required')+'<label class="ad-fl"><span>Class</span><input data-f="c" list="adCls" value="'+esc(m.c)+'" maxlength="80" required><datalist id="adCls">'+Object.keys(classes).map(function(c){return '<option value="'+esc(c)+'">';}).join("")+'</datalist></label>'+
   inp("Label shown under the name (optional)","tag",m.tag,' maxlength="120"')+(g==="bac"?inp("Source reference key (optional)","src",m.src,' maxlength="24"'):""))+
  fieldset("Coverage — one row per organism",'<div class="ad-tw"><table class="ad-cov"><thead><tr><th>Organism</th><th>Status</th><th>Condition / note</th><th>References</th></tr></thead><tbody>'+rows+'</tbody></table></div>')+
  fieldset("Pharmacist notes",(g==="bac"?'<label class="ad-fl"><span>WHO AWaRe</span><select data-f="aw"><option value="">Not confirmed</option>'+[["A","Access"],["W","Watch"],["R","Reserve"]].map(function(a){return '<option value="'+a[0]+'"'+(p.aw===a[0]?" selected":"")+'>'+a[1]+'</option>';}).join("")+'</select></label>':"")+
   inp(g==="bac"?"IV→PO switch note":"Oral use note","po",p.po?linesStr([p.po]):"",' placeholder="text [REF]"')+
   area("Boxed warning / safety alert","warn",linesStr(p.warn),"One point per line. End a line with [KEY, KEY] to cite references.")+
   area("Monitoring","mon",linesStr(p.mon))+area("Key interactions","ix",linesStr(p.ix))+area("Pharmacist points","note",linesStr(p.note)))+
  reasonBox()+'<div class="ad-row"><button type="submit" class="ad-save">Save to draft</button>'+(isNew?'':'<button type="button" class="ad-danger" data-a="delete">Remove drug</button>')+'</div></form>';
}
function orgForm(){
 var g=st.g,isNew=st.sel==="",o=isNew?null:findOrg(g,st.sel),m=o?orgModel(g,o):{id:"",n:"",sh:"",s:"",f:famsOf(g)[0],site:"",note:"",r:[]};
 return '<form class="ad-f" data-form="org" novalidate><h3>'+(isNew?"New organism — "+esc(gLabel(g)):esc(m.n))+'</h3>'+
  fieldset("Identity",inp("Name","n",m.n,' maxlength="120" required')+inp("Short name (matrix column)","sh",m.sh,' maxlength="60"')+inp("Subtitle","s",m.s,' maxlength="160"')+
   '<label class="ad-fl"><span>Family</span><select data-f="f">'+famsOf(g).map(function(f){return '<option value="'+f+'"'+(m.f===f?" selected":"")+'>'+esc(FAM[f]?FAM[f].name:f)+'</option>';}).join("")+'</select></label>'+
   (isNew?'':'<p class="ad-help">ID: <code>'+esc(m.id)+'</code> (fixed; used by coverage)</p>')+inp("Common sites","site",m.site,' maxlength="200"'))+
  fieldset(g==="bac"?"Current-guidance note (2026 view)":"Clinical note",area("Note","note",m.note,"",4)+inp("References for the note","r",refsStr(m.r),' placeholder="REF, REF"'))+
  '<p class="ad-help">Set which drugs cover this organism from each drug\'s form (Drugs tab).</p>'+
  reasonBox()+'<div class="ad-row"><button type="submit" class="ad-save">Save to draft</button>'+(isNew?'':'<button type="button" class="ad-danger" data-a="delete">Remove organism</button>')+'</div></form>';
}
function refForm(){
 var isNew=st.sel==="",m=isNew?{k:"",t:"",u:""}:refModel(st.sel);
 return '<form class="ad-f" data-form="ref" novalidate><h3>'+(isNew?"New reference":"["+REFNUM[m.k]+"] "+esc(m.k))+'</h3>'+
  fieldset("Citation",(isNew?inp("Key (capitals, e.g. IDSA_2027)","k",m.k,' maxlength="24"'):'')+area("Full citation","t",m.t,"Authors. Title. Journal/Issuer, year.",3)+inp("URL (https://, optional)","u",m.u,' inputmode="url"'))+
  reasonBox()+'<div class="ad-row"><button type="submit" class="ad-save">Save to draft</button></div></form>';
}
/* ---------- dataset editor (IV admixture, extemporaneous, restrictions, formulary items) ---------- */
function recList(ds){var d=DS[ds],q=st.q.toLowerCase(),all=d.arr().filter(function(r){return !q||(d.title(r)+" "+d.sub(r)+" "+r[d.key]).toLowerCase().indexOf(q)>-1;}),
  L=all.slice().sort(function(a,b){return String(d.title(a)).localeCompare(String(d.title(b)));}).slice(0,250);
 return '<div class="ad-list" role="listbox" aria-label="'+esc(d.label)+'">'+(all.length>250?'<p class="ad-help">Showing 250 of '+all.length+'. Type in Find to narrow the list.</p>':'')+
  L.map(function(r){var k=String(r[d.key]);return '<button type="button" role="option" data-sel="'+esc(k)+'" aria-selected="'+(st.sel===k)+'"><b>'+esc(d.title(r))+'</b><small>'+esc(d.sub(r))+'</small></button>';}).join("")+
  (all.length?'':'<p class="ad-empty">Nothing matches.</p>')+'</div>';}
function recField(f,v,isNew){var o=f.o,id='adr_'+f.n;
 if(f.t==="bool")return '<label class="ad-ck"><input type="checkbox" data-f="'+f.n+'"'+(v?' checked':'')+'> '+esc(f.l)+'</label>';
 if(f.t==="select")return '<label class="ad-fl"><span>'+esc(f.l)+'</span><select data-f="'+f.n+'">'+o.opts().map(function(p){return '<option value="'+esc(p[0])+'"'+(p[0]===(v||"")?' selected':'')+'>'+esc(p[1])+'</option>';}).join("")+'</select></label>';
 if(f.t==="multi")return '<fieldset class="ad-fs ad-multi"><legend>'+esc(f.l)+'</legend>'+o.opts().map(function(p){return '<label class="ad-ck"><input type="checkbox" data-m="'+f.n+'" value="'+esc(p[0])+'"'+((v||[]).indexOf(p[0])>-1?' checked':'')+'> '+esc(p[1])+'</label>';}).join("")+'</fieldset>';
 if(f.t==="calc")return calcField(v||{on:false});
 if(f.t==="images"){st.imgs=(v||[]).map(function(x){return {src:x.src,cap:x.cap};});return '<fieldset class="ad-fs ad-imgs"><legend>Pictures (optional, up to 6)</legend><p class="ad-help">For example the vial, a reconstitution step or the label. Pictures are reduced to 1,280 px and compressed automatically; each needs a caption, which is also read aloud by screen readers. Do not upload pictures that show patients or patient details.</p><div class="ad-imglist" id="adImgList">'+imgList()+'</div><label class="ad-imgadd"><input type="file" accept="image/jpeg,image/png,image/webp" multiple data-imgfile><span>+ Add pictures</span></label><p class="ad-imgmsg" id="adImgMsg" role="status"></p></fieldset>';}
 if(f.t==="lines")return area(f.l,f.n,(v||[]).join("\n"),"",6);
 if(f.t==="prod")return area(f.l,f.n,(v||[]).map(function(x){return Array.isArray(x)?x.join(" | "):x;}).join("\n"),"Example: Istin (Pfizer) | Tablets 5 mg, 10 mg | tablet | yes | | Film-coated",8);
 if(f.t==="ing")return area(f.l,f.n,(v||[]).map(function(r){return r.join(" | ");}).join("\n"),"Example: OMEPRAZOLE 20 MG CAPSULE | 10 | CAP",5);
 if(f.t==="refs")return area(f.l,f.n,(v||[]).map(function(r){return r.title+(r.url?" | "+r.url:"");}).join("\n"),"",4);
 if(f.t==="list")return inp(f.l,f.n,(v||[]).join(", "),' maxlength="2000"');
 if(f.t==="num")return inp(f.l,f.n,v==null?"":String(v),' inputmode="decimal"');
 if(f.t==="area")return area(f.l,f.n,v||"","",f.n==="wording"||f.n==="comments"?5:3);
 return inp(f.l,f.n,v||"",' maxlength="'+(o.max||500)+'"'+(o.fixed&&!isNew?' readonly':''));}
function calcField(c){var B=st.sel&&window.Admixa&&Admixa.builtInCalc&&Admixa.builtInCalc(st.sel);
 if(B)return fieldset("Dose calculator and dose check",'<p class="ad-help">This medicine uses the validated built-in calculator and dose check. Its numbers change only through a reviewed release.</p>');
 function nv(x){return x==null?"":String(x);}function ni(l,k,ph){return '<label class="ad-fl"><span>'+esc(l)+'</span><input data-c2="'+k+'" inputmode="decimal" value="'+esc(nv(c[k]))+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+'></label>';}
 return '<fieldset class="ad-fs ad-calc"><legend>Dose calculator and dose check (optional)</legend>'+
  '<label class="ad-ck"><input type="checkbox" data-c2="on"'+(c.on?' checked':'')+'> Add a dose calculator for this medicine</label>'+
  '<p class="ad-help">The calculator works exactly like the built-in ones: it picks the vials, draw-up volume, bag, final concentration, rate and use-by time, then runs the dose check. Before saving, the plan is computed at the lowest, middle and highest dose; it is refused if any result falls outside your concentration limits.</p>'+
  '<label class="ad-fl"><span>Vials — one per line: strength mg | diluent added mL | volume after reconstitution mL | reconstitute with</span><textarea data-c2="vials" rows="3" placeholder="1000 | 20 | 20 | SWFI&#10;80 | 0 | 2 |   (ready solution: diluent 0)">'+esc((c.vials||[]).map(function(r){return r.join(" | ");}).join("\n"))+'</textarea></label>'+
  '<label class="ad-fl"><span>Bag by dose — one per line: up to dose mg | bag mL; last line: any | bag mL</span><textarea data-c2="bags" rows="3" placeholder="1000 | 100&#10;any | 250">'+esc((c.bags||[]).map(function(r){return (r[0]==null?"any":r[0])+" | "+r[1];}).join("\n"))+'</textarea></label>'+
  '<div class="ad-g2">'+ni("Maximum final concentration (mg/mL)","max")+ni("Minimum final concentration (mg/mL)","min")+ni("Infusion time (minutes)","time")+ni("Stability at room temperature (hours)","rt")+ni("Stability at 2–8 °C (hours)","fr")+ni("Lowest dose accepted (mg)","lo")+ni("Highest dose accepted (mg)","hi")+'</div>'+
  '<h4 class="ad-sub">Dose check (adult, normal renal function)</h4><div class="ad-g2">'+ni("Usual dose, low (mg)","dlo")+ni("Usual dose, high (mg)","dhi")+ni("Maximum single dose (mg)","dmax")+ni("Maximum daily dose (mg)","daymax")+
  ni("Usual mg/kg, low","klo")+ni("Usual mg/kg, high","khi")+ni("Maximum mg/kg per dose","kmax")+ni("Maximum mg/kg/day","kdaymax")+ni("Renal adjustment below CrCl (mL/min)","renal")+'</div>'+
  '<label class="ad-ck"><input type="checkbox" data-c2="tdm"'+(c.tdm?' checked':'')+'> Therapeutic drug monitoring required</label>'+
  '<label class="ad-fl"><span>Calculator note shown on the card (optional)</span><input data-c2="note" value="'+esc(c.note||"")+'" maxlength="300"></label>'+
  '<label class="ad-fl req"><span>Source of the calculator and dose limits (required)</span><input data-c2="src" value="'+esc(c.src||"")+'" maxlength="400" placeholder="e.g. FDA label 2025; Trissel\'s; HGH P&amp;T 11/2026"></label></fieldset>';}
function imgList(){return (st.imgs||[]).map(function(im,i){return '<div class="ad-img"><img src="'+im.src+'" alt=""><label class="ad-fl"><span>Caption '+(i+1)+'</span><input data-imgcap="'+i+'" maxlength="160" value="'+esc(im.cap||"")+'" placeholder="e.g. Vial after reconstitution with 20 mL SWFI"></label><button type="button" class="ad-danger" data-imgdel="'+i+'" aria-label="Remove picture '+(i+1)+'">Remove</button></div>';}).join("");}
function imgRefresh(){var L=ui.querySelector("#adImgList");if(L){Array.prototype.forEach.call(L.querySelectorAll("[data-imgcap]"),function(e){var k=+e.getAttribute("data-imgcap");if(st.imgs[k])st.imgs[k].cap=e.value;});L.innerHTML=imgList();}}
/* reduce a picture to at most 1,280 px and about 350 kB, as JPEG (transparent areas on white) */
function shrink(file,cb){if(!/^image\/(jpeg|png|webp)$/.test(file.type))return cb(new Error(file.name+": choose a JPEG, PNG or WebP picture"));if(file.size>20e6)return cb(new Error(file.name+" is larger than 20 MB"));
 var rd=new FileReader();rd.onerror=function(){cb(new Error("Could not read "+file.name));};rd.onload=function(){var im=new Image();im.onerror=function(){cb(new Error("Could not open "+file.name));};im.onload=function(){
  var out=null;[[1280,.82],[1280,.7],[1024,.68],[800,.62]].some(function(t){var k=Math.min(1,t[0]/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*k)),h=Math.max(1,Math.round(im.naturalHeight*k));
   var c=document.createElement("canvas");c.width=w;c.height=h;var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,w,h);g.drawImage(im,0,0,w,h);out=c.toDataURL("image/jpeg",t[1]);return out.length<=480000;});
  cb(null,out);};im.src=rd.result;};rd.readAsDataURL(file);}
function recForm(ds){var d=DS[ds],isNew=st.sel==="",r=isNew?null:recFind(d,st.sel),m=r?recModel(ds,r):{};
 if(!isNew&&!r)return '<p class="ad-empty">This '+esc(d.one)+' is no longer in the data.</p>';
 var used=ds==="restrictions"&&r?(window.RESTRICT_DATA?RESTRICT_DATA.items.filter(function(i){return i.restrictionId===r.id;}).length:0):0;
 return '<form class="ad-f" data-form="'+ds+'" novalidate><h3>'+(isNew?"New "+esc(d.one):esc(d.title(r)))+'</h3>'+(isNew?'':'<p class="ad-help">Key: <code>'+esc(String(r[d.key]))+'</code>'+(used?' · linked to '+used+' formulary item'+(used>1?'s':''):'')+'</p>')+
  fieldset(d.label,d.fields.map(function(f){return recField(f,m[f.n],isNew);}).join(""))+
  reasonBox()+'<div class="ad-row"><button type="submit" class="ad-save">Save to draft</button>'+(isNew?'':'<button type="button" class="ad-danger" data-a="delete">Remove '+esc(d.one)+'</button>')+'</div></form>';}
function recCollect(form,ds){var d=DS[ds],v={};
 function el(n){return form.querySelector('[data-f="'+n+'"]');}
 d.fields.forEach(function(f){var e=el(f.n),s=e?e.value:"";
  if(f.t==="bool")v[f.n]=!!(e&&e.checked);
  else if(f.t==="multi")v[f.n]=Array.prototype.map.call(form.querySelectorAll('[data-m="'+f.n+'"]:checked'),function(x){return x.value;});
  else if(f.t==="calc"){var g=function(k){var e2=form.querySelector('[data-c2="'+k+'"]');return e2?(e2.type==="checkbox"?e2.checked:e2.value):null;};
   if(!form.querySelector('[data-c2="on"]')){var rr0=st.sel?recFind(d,st.sel):null;v[f.n]=rr0&&rr0.calc?clone(rr0.calc):{on:false};return;}
   var lines=function(k){return String(g(k)||"").split(/\n+/).map(function(x){return x.trim();}).filter(Boolean).map(function(x){return x.split(/\s*\|\s*/);});};
   var c={on:!!g("on"),vials:lines("vials"),bags:lines("bags"),tdm:!!g("tdm"),note:g("note"),src:g("src")};["max","min","time","rt","fr","lo","hi","dlo","dhi","dmax","daymax","klo","khi","kmax","kdaymax","renal"].forEach(function(k){c[k]=g(k);});v[f.n]=c;}
  else if(f.t==="images"){imgRefresh();v[f.n]=(st.imgs||[]).map(function(x){return {src:x.src,cap:x.cap};});}
  else if(f.t==="lines")v[f.n]=String(s).split(/\n+/).map(function(x){return x.trim();}).filter(Boolean);
  else if(f.t==="prod")v[f.n]=String(s).split(/\n+/).map(function(x){return x.trim();}).filter(Boolean);
  else if(f.t==="list")v[f.n]=String(s).split(/\s*,\s*/).map(function(x){return x.trim();}).filter(Boolean);
  else if(f.t==="ing")v[f.n]=String(s).split(/\n+/).map(function(x){return x.trim();}).filter(Boolean).map(function(x){return x.split(/\s*\|\s*/);});
  else if(f.t==="refs")v[f.n]=String(s).split(/\n+/).map(function(x){return x.trim();}).filter(Boolean).map(function(x){var i=x.lastIndexOf("|");return i>-1&&/^\s*https?:/.test(x.slice(i+1))?{title:x.slice(0,i).trim(),url:x.slice(i+1).trim()}:{title:x,url:""};});
  else v[f.n]=s;});
 var key=st.sel===""?null:(function(){var r=recFind(d,st.sel);return r?r[d.key]:st.sel;})();
 if(key==null){v[d.key]=newKey(ds,v);if(ds==="items"&&recFind(d,v[d.key]))throw new Error("Item "+v[d.key]+" already exists");}
 return {op:"rec.put",ds:ds,key:key,before:key!=null?recModel(ds,recFind(d,key)):null,reason:val(form,"reason"),value:v};}
function val(form,f){var e=form.querySelector('[data-f="'+f+'"]');return e?e.value:"";}
function collect(form){
 var kind=form.getAttribute("data-form"),g=st.g,reason=val(form,"reason"),op;
 if(DS[kind])return recCollect(form,kind);
 if(kind==="drug"){
  var cov={};Array.prototype.forEach.call(form.querySelectorAll("tr[data-org]"),function(tr){var s=tr.querySelector('[data-c="s"]').value;if(!s)return;
   cov[tr.getAttribute("data-org")]={s:s,t:s==="active"?"":tr.querySelector('[data-c="t"]').value,r:parseRefs(tr.querySelector('[data-c="r"]').value)};});
  var key=st.sel===""?null:st.sel,before=key?drugModel(g,findDrug(g,key)):null;
  op={op:"drug.put",group:g,key:key,before:before,reason:reason,value:{n:val(form,"n"),c:val(form,"c"),tag:val(form,"tag"),src:val(form,"src").toUpperCase(),cov:cov,
   pn:{aw:val(form,"aw")||null,awx:before?before.pn.awx:"",po:one(val(form,"po")),warn:parseLines(val(form,"warn")),mon:parseLines(val(form,"mon")),ix:parseLines(val(form,"ix")),note:parseLines(val(form,"note"))}}};
 }else if(kind==="org"){
  var okey=st.sel===""?null:st.sel,ob=okey?orgModel(g,findOrg(g,okey)):null;
  op={op:"org.put",group:g,key:okey,before:ob,reason:reason,value:{id:okey||slug(val(form,"n"),g),n:val(form,"n"),sh:val(form,"sh"),s:val(form,"s"),f:val(form,"f"),site:val(form,"site"),note:val(form,"note"),r:parseRefs(val(form,"r"))}};
 }else{
  var rk=st.sel===""?String(val(form,"k")).trim().toUpperCase():st.sel;
  if(st.sel===""&&refExists(rk))throw new Error("Reference key "+rk+" already exists");
  op={op:"ref.put",key:st.sel===""?null:st.sel,before:st.sel===""?null:refModel(st.sel),reason:reason,value:{k:rk,t:val(form,"t"),u:val(form,"u")}};
 }
 return op;
}
function say(t,ok){st.msg={t:t,ok:!!ok};}
/* show an error WITHOUT redrawing, so nothing the administrator typed is lost */
function flash(t){st.msg={t:t,ok:false};var m=ui.querySelector(".ad-msg");if(!m){m=document.createElement("div");var tabs=ui.querySelector(".ad-tabs");tabs.parentNode.insertBefore(m,tabs);}
 m.className="ad-msg err";m.setAttribute("role","alert");m.textContent=t;var f=ui.querySelector(".ad-form");if(f)f.scrollTop=0;}

/* ================= Activity log (administrators only) =================
   Every search and action: date and time, user (name and staff ID from Hulool), role, site, module, what was asked,
   how it was answered and on which device. Source: this device's log, the Hulool server (analytics.logUrl) or an imported export.
   Free text that matched nothing is not stored (it may hold patient identifiers); only its length is. */
var LG={src:"device",rows:null,f:{user:"",mod:"",type:"search",from:"",to:"",q:""},n:200,msg:""};
var EVN={assist_search:"Search",renal_ask:"Renal dose question",renal_check:"Renal dose check",calc_ask:"Calculator",calc_crcl:"CrCl calculated",allergy_ask:"Allergy question",allergy_check:"Allergy check",
 admixa_ask:"Admixa answer",admixa_open:"Monograph opened",assist_voice:"Voice search",assist_spelling:"Spelling understood",session_start:"Session started",identify:"Signed in",admin:"Administration"};
var MODN={admixa:"Admixa",spectra:"Spectra",allergy:"Allergy Check",restrictions:"HMC Restrictions",enteral:"Enteral Tube",calculators:"Calculators",magistral:"Magistral",overview:"Several modules",none:"No result"};
function logRows(){if(LG.src==="device")return (window.Spectra&&Spectra.analytics?Spectra.analytics.events():[]);return LG.rows||[];}
function fmtTs(ts){var d=new Date(ts);if(isNaN(d))return String(ts||"");var p=function(n){return (n<10?"0":"")+n;};
 return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+" "+p(d.getHours())+":"+p(d.getMinutes())+":"+p(d.getSeconds());}
function evModule(e){var p=e.props||{};if(p.module)return p.module;if(/^renal|^calc/.test(e.name))return "calculators";if(/^allergy/.test(e.name))return "allergy";if(/^admixa/.test(e.name))return "admixa";return "";}
function evDetail(e){var p=e.props||{};
 if(e.name==="assist_search")return p.q?p.q:(p.qlen?"(no match — "+p.qlen+" characters, text not stored)":"");
 if(p.q)return p.q;var o=[];["drug","id","mode","band","intent","a","t","rx","result","code","action","role"].forEach(function(k){if(p[k]!=null&&p[k]!=="")o.push(k+": "+p[k]);});return o.join(" · ");}
function evResult(e){var p=e.props||{};if(e.name!=="assist_search")return p.matched===false?"No result":"";return p.matched?("Answered by "+(MODN[p.answered_by]||p.answered_by||"")+(p.corrected?" · spelling corrected":"")):"No result";}
function evUser(e){return [e.uname,e.uid].filter(Boolean).join(" · ")||"Not signed in";}
function logFiltered(){var f=LG.f,from=f.from?new Date(f.from+"T00:00:00").getTime():null,to=f.to?new Date(f.to+"T23:59:59").getTime():null,q=f.q.toLowerCase(),u=f.user.toLowerCase();
 return logRows().filter(function(e){if(f.type==="search"&&e.name!=="assist_search")return false;
  var t=new Date(e.ts).getTime();if(from&&t<from)return false;if(to&&t>to)return false;
  if(u&&evUser(e).toLowerCase().indexOf(u)<0)return false;if(f.mod&&evModule(e)!==f.mod)return false;
  if(q&&(evDetail(e)+" "+(EVN[e.name]||e.name)).toLowerCase().indexOf(q)<0)return false;return true;}).sort(function(a,b){return String(b.ts).localeCompare(String(a.ts));});}
function logView(){var A=logRows(),R=logFiltered(),f=LG.f,users={};A.forEach(function(e){var k=evUser(e);users[k]=(users[k]||0)+1;});
 var hasServer=!!(AN.logUrl);
 var h='<div class="ad-tools lg-tools"><div class="lg-src" role="group" aria-label="Log source">'+
  '<button type="button" data-la="src-device" aria-pressed="'+(LG.src==="device")+'">This device</button>'+
  (hasServer?'<button type="button" data-la="src-server" aria-pressed="'+(LG.src==="server")+'">Hulool server (all users)</button>':'')+
  '<button type="button" data-la="import" aria-pressed="'+(LG.src==="file")+'">Import export file</button><input type="file" accept=".json,application/json" data-lfile hidden></div>'+
  '<button type="button" class="ad-add" data-la="csv">Export CSV ('+R.length+')</button></div>'+
  (LG.msg?'<p class="lg-msg">'+esc(LG.msg)+'</p>':'')+
  '<div class="lg-filters">'+
  '<label class="ad-fl"><span>Show</span><select data-lf="type"><option value="search"'+(f.type==="search"?" selected":"")+'>Searches</option><option value="all"'+(f.type==="all"?" selected":"")+'>All actions</option></select></label>'+
  '<label class="ad-fl"><span>User</span><input type="search" data-lf="user" list="lgUsers" value="'+esc(f.user)+'" placeholder="Name or staff ID"><datalist id="lgUsers">'+Object.keys(users).map(function(k){return '<option value="'+esc(k)+'">';}).join("")+'</datalist></label>'+
  '<label class="ad-fl"><span>Module</span><select data-lf="mod"><option value="">All modules</option>'+Object.keys(MODN).map(function(k){return '<option value="'+k+'"'+(f.mod===k?" selected":"")+'>'+esc(MODN[k])+'</option>';}).join("")+'</select></label>'+
  '<label class="ad-fl"><span>From</span><input type="date" data-lf="from" value="'+esc(f.from)+'"></label><label class="ad-fl"><span>To</span><input type="date" data-lf="to" value="'+esc(f.to)+'"></label>'+
  '<label class="ad-fl grow"><span>Contains</span><input type="search" data-lf="q" value="'+esc(f.q)+'" placeholder="e.g. meropenem"></label></div>'+
  '<p class="lg-sum"><b>'+R.length+'</b> of '+A.length+' events · '+Object.keys(users).length+' users · source: '+({device:"this device",server:"Hulool server",file:"imported file"}[LG.src])+'</p>'+
  '<div class="lg-wrap"><table class="lg-t"><thead><tr><th>Date and time</th><th>User</th><th>Role · site</th><th>Action</th><th>Module</th><th>Search / detail</th><th>Result</th><th>How</th><th>Device</th></tr></thead><tbody>'+
  R.slice(0,LG.n).map(function(e){var p=e.props||{},c=e.ctx||{};return '<tr><td>'+esc(fmtTs(e.ts))+'</td><td>'+esc(evUser(e))+'</td><td>'+esc([e.role,e.site].filter(Boolean).join(" · "))+'</td><td>'+esc(EVN[e.name]||e.name)+'</td><td>'+esc(MODN[evModule(e)]||evModule(e))+'</td><td>'+esc(evDetail(e))+'</td><td>'+esc(evResult(e))+'</td><td>'+esc(p.via||"")+'</td><td>'+esc([c.device,c.os].filter(Boolean).join(" · "))+'</td></tr>';}).join("")+
  '</tbody></table></div>'+(R.length>LG.n?'<p class="lg-more"><button type="button" data-la="more">Show 200 more</button></p>':'')+
  (R.length?'':'<p class="ad-empty">No events match these filters.</p>');
 return h;}
function logCSV(){var R=logFiltered(),cell=function(v){v=v==null?"":String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
 var rows=[["Date and time","User name","Staff ID","Role","Site","Action","Module","Search / detail","Result","How","Device","OS","Session","Event ID"]].concat(R.map(function(e){var p=e.props||{},c=e.ctx||{};return [fmtTs(e.ts),e.uname||"",e.uid||"",e.role||"",e.site||"",EVN[e.name]||e.name,MODN[evModule(e)]||evModule(e),evDetail(e),evResult(e),p.via||"",c.device||"",c.os||"",e.sid||"",e.id||""];}));
 var csv="﻿"+rows.map(function(r){return r.map(cell).join(",");}).join("\r\n");
 try{var b=new Blob([csv],{type:"text/csv"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="hulool-activity-log-"+new Date().toISOString().slice(0,10)+".csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);}catch(e){}
 emit("admin",{action:"activity_log_export",rows:R.length});return csv;}
function logLoad(){LG.msg="Loading from the Hulool server…";draw();var hd={"Accept":"application/json"};if(AN.authHeader)hd.Authorization=AN.authHeader;
 fetch(AN.logUrl,{headers:hd,credentials:"include"}).then(function(r){if(!r.ok)throw new Error("Server answered "+r.status);return r.json();}).then(function(j){var ev=Array.isArray(j)?j:(j&&j.events)||[];LG.rows=ev.filter(function(e){return e&&e.ts&&e.name;});LG.src="server";LG.msg="";LG.n=200;draw();})
 .catch(function(err){LG.msg="Could not load the server log: "+err.message;draw();});}
function logImport(file){var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result),ev=Array.isArray(j)?j:(j&&j.events)||[];LG.rows=ev.filter(function(e){return e&&e.ts&&e.name;});LG.src="file";LG.msg=LG.rows.length+" events imported from "+file.name;LG.n=200;}catch(e){LG.msg="This file is not a Hulool usage export (JSON).";}draw();};r.readAsText(file);}
function onClick(e){
 var t=e.target.closest?e.target.closest("button"):null;if(!t)return;
 if(t.hasAttribute("data-tab")){st.tab=t.getAttribute("data-tab");st.sel=null;st.q="";st.msg=null;draw();return;}
 if(t.hasAttribute("data-sel")){st.sel=t.getAttribute("data-sel");st.msg=null;draw();var f=ui.querySelector(".ad-form");if(f&&window.innerWidth<820)f.scrollIntoView();return;}
 if(t.hasAttribute("data-la")){var la=t.getAttribute("data-la");
  if(la==="src-device"){LG.src="device";LG.msg="";LG.n=200;draw();}else if(la==="src-server")logLoad();else if(la==="import"){var fi=ui.querySelector("[data-lfile]");if(fi)fi.click();}
  else if(la==="csv")logCSV();else if(la==="more"){LG.n+=200;draw();}return;}
 if(t.hasAttribute("data-imgdel")){imgRefresh();st.imgs.splice(+t.getAttribute("data-imgdel"),1);imgRefresh();return;}
 var a=t.getAttribute("data-a");if(!a)return;
 if(a==="close"){closeConsole();return;}
 if(a==="new"){st.sel="";st.msg=null;draw();return;}
 if(a==="delete"){
  if(!t.getAttribute("data-armed")){t.setAttribute("data-armed","1");t.textContent="Tap again to confirm removal";return;}
  var form=ui.querySelector("form.ad-f"),reason=val(form,"reason");
  try{var kind=form.getAttribute("data-form"),g=st.g;
   if(DS[kind]){var rr=recFind(DS[kind],st.sel);addToDraft({op:"rec.del",ds:kind,key:rr?rr[DS[kind].key]:st.sel,before:rr?recModel(kind,rr):null,reason:reason});say("Removal saved to draft. Publish to apply it for all users.",true);st.sel=null;draw();return;}
   addToDraft({op:kind==="drug"?"drug.del":"org.del",group:g,key:st.sel,before:kind==="drug"?drugModel(g,findDrug(g,st.sel)):orgModel(g,findOrg(g,st.sel)),reason:reason});
   say("Removal saved to draft. Publish to apply it for all users.",true);st.sel=null;}catch(err){flash(err.message);return;}
  draw();return;}
 if(a==="publish"){t.disabled=true;publish().then(function(r){say("Published version "+r.pack.version+(r.where==="server"?" to the Hulool server. All users receive it on their next load.":". The pack was sent to the Hulool app; for a bundled deployment, also download content-pack.js and replace js/content-pack.js."),true);draw();})
  .catch(function(err){say(err.message,false);draw();});return;}
 if(a==="discard"||a==="discardAll"){if(a==="discard")draft.splice(+t.getAttribute("data-i"),1);else draft=[];saveDraft();location.reload();return;}
 if(a==="undo"){var op=null;(published?published.changes:[]).forEach(function(o){if(o.id===t.getAttribute("data-id"))op=o;});if(!op)return;
  try{var inv;
   if(op.op==="drug.put")inv=op.before?{op:"drug.put",group:op.group,key:op.value.n,value:clone(op.before)}:{op:"drug.del",group:op.group,key:op.value.n};
   else if(op.op==="drug.del")inv={op:"drug.put",group:op.group,key:null,value:clone(op.before)};
   else if(op.op==="org.put")inv=op.before?{op:"org.put",group:op.group,key:op.value.id,value:clone(op.before)}:{op:"org.del",group:op.group,key:op.value.id};
   else if(op.op==="org.del")inv={op:"org.put",group:op.group,key:null,restore:true,value:clone(op.before)};
   else if(op.op==="ref.put")inv={op:"ref.put",key:op.value.k,value:clone(op.before)};
   else if(op.op==="rec.put"){var K=op.value[DS[op.ds].key];inv=op.before?{op:"rec.put",ds:op.ds,key:K,value:clone(op.before)}:{op:"rec.del",ds:op.ds,key:K};}
   else if(op.op==="rec.del")inv={op:"rec.put",ds:op.ds,key:null,restore:true,value:clone(op.before)};
   inv.before=null;inv.reason="Undo of: "+opTitle(op)+" ("+(op.at||"").slice(0,10)+")";addToDraft(inv);say("Undo saved to draft.",true);}catch(err){say(err.message,false);}
  draw();return;}
 if(a==="exportJs"){var p=published||buildPack();download("content-pack.js",packJS(p),"text/javascript");post({source:"spectra",type:"export",format:"content-pack.js",data:packJS(p)});return;}
 if(a==="exportJson"){var pj=JSON.stringify(published||buildPack(),null,1);download("spectra-content-pack.json",pj,"application/json");post({source:"spectra",type:"export",format:"json",data:pj});return;}
}
function onChange(e){if(e.target.hasAttribute&&e.target.hasAttribute("data-lfile")){if(e.target.files&&e.target.files[0])logImport(e.target.files[0]);return;}
 var lf=e.target.getAttribute&&e.target.getAttribute("data-lf");if(lf&&e.target.tagName==="SELECT"){LG.f[lf]=e.target.value;LG.n=200;draw();return;}
 var f=e.target.getAttribute&&e.target.getAttribute("data-f");
 if(e.target.hasAttribute&&e.target.hasAttribute("data-imgfile")){var files=Array.prototype.slice.call(e.target.files||[]),msg=ui.querySelector("#adImgMsg"),inp=e.target;imgRefresh();
  if((st.imgs||[]).length+files.length>6){if(msg)msg.textContent="At most 6 pictures per monograph.";inp.value="";return;}
  if(msg)msg.textContent="Preparing "+files.length+" picture"+(files.length>1?"s":"")+"…";var left=files.length,errs2=[];
  files.forEach(function(fl){shrink(fl,function(err,src){if(err)errs2.push(err.message);else st.imgs.push({src:src,cap:""});if(--left===0){imgRefresh();inp.value="";if(msg)msg.textContent=errs2.length?errs2.join(" "):"Added. Write a caption for each picture, then save.";}});});return;}
 if(f==="group"){st.g=e.target.value;st.sel=null;st.msg=null;draw();return;}
 if(e.target.getAttribute("data-c")==="s"){var tr=e.target.closest("tr"),ti=tr.querySelector('[data-c="t"]');ti.disabled=!(e.target.value==="first"||e.target.value==="limited");return;}
 if(f==="import"){var file=e.target.files&&e.target.files[0];if(!file)return;var rd=new FileReader();rd.onload=function(){
  try{var p=JSON.parse(rd.result);if(!validPack(p))throw new Error("Not a Spectra content pack");if(published&&p.version<=published.version)throw new Error("This pack (v"+p.version+") is not newer than the published v"+published.version);
   var have={};(published?published.changes:[]).forEach(function(o){have[o.id]=1;});draft=draft.concat(p.changes.filter(function(o){return !have[o.id];}).map(function(o){return o;}));saveDraft();location.reload();}
  catch(err){say(err.message,false);draw();}};rd.readAsText(file);}
}
function onInput(e){var lf=e.target.getAttribute&&e.target.getAttribute("data-lf");if(lf){LG.f[lf]=e.target.value;LG.n=200;var pos=e.target.selectionStart;draw();var x=ui.querySelector('[data-lf="'+lf+'"]');if(x){x.focus();try{if(pos!=null)x.setSelectionRange(pos,pos);}catch(z){}}return;}
 if(e.target.getAttribute&&e.target.getAttribute("data-f")==="q"){st.q=e.target.value;var pos=e.target.selectionStart;draw();var q=ui.querySelector('[data-f="q"]');if(q){q.focus();try{q.setSelectionRange(pos,pos);}catch(x){}}}}
document.addEventListener("submit",function(e){
 var form=e.target;if(!ui||!ui.contains(form))return;e.preventDefault();
 try{var op=collect(form);addToDraft(op);
  if(op.op==="rec.put")st.sel=String(op.value[DS[op.ds].key]);else if(op.op==="drug.put")st.sel=op.value.n;else if(op.op==="org.put")st.sel=op.value.id;else st.sel=op.value.k;
  say("Saved to draft and shown on this device. Publish to make it live for all users.",true);}
 catch(err){flash(err.message);return;}
 draw();var m=ui.querySelector(".ad-msg");if(m&&m.scrollIntoView)m.scrollIntoView({block:"nearest"});
},true);
})();
