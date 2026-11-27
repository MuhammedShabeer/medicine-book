/* Spectra (Hulool 360°) — "Ask Spectra" assistant.
   Deterministic: recognises drug and organism names in a typed question and answers ONLY from the
   verified chart data (coverage, condition text, organism notes, citations). No generative text,
   no guessing: if a question cannot be matched, it says so and suggests valid names. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
var form=$("askForm"),inp=$("askQ"),out=$("askOut"),chips=$("askChips");if(!form||!inp||!out)return;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m];});}
function norm(s){s=String(s||"").toLowerCase();if(s.normalize)s=s.normalize("NFD").replace(/[̀-ͯ]/g,"");
 return (" "+s.replace(/β/g,"beta").replace(/[^a-z0-9]+/g," ")+" ").replace(/\s+/g," ");}
function emit(n,d){try{document.dispatchEvent(new CustomEvent("spectra:"+n,{detail:d}));}catch(e){}}

/* ---------- name index (built live from app.js data, so admin edits are included) ---------- */
function orgsOf(g){return g==="bac"?(ver==="2026"?ORG.concat(ORG26):ORG):GROUPS[g].orgs;}
function drugsOf(g){return g==="bac"?(ver==="2026"?DRUG26:DRUG):GROUPS[g].drugs;}
function oName(g,o){try{return g==="bac"?orgName(o):o.n;}catch(e){return o.n;}}
function oSub(g,o){try{return g==="bac"?orgSub(o):(o.s||"");}catch(e){return o.s||"";}}
/* everyday names that map onto chart entries (only added when that entry exists) */
var ORG_SYN={mrsa:["camrsa","hamrsa"],"staph aureus":["mssa"],"s aureus":["mssa"],"staphylococcus aureus":["mssa"],pneumococcus:["strep"],"strep pneumoniae":["strep"],"s pneumoniae":["strep"],
 "e coli":["gnb"],klebsiella:["gnb"],"h influenzae":["gnb"],enterococcus:["entero"],"e faecalis":["entero"],"e faecium":["vre"],acinetobacter:["crab"],"c diff":["cdiff"],"c difficile":["cdiff"],"clostridium difficile":["cdiff"],
 gonorrhoea:["ngon"],gonorrhea:["ngon"],gonococcus:["ngon"],meningococcus:["nmen"],syphilis:["tpall"],typhoid:["typhi"],"enteric fever":["typhi"],chlamydia:["chlam"],mycoplasma:["myco"],anaerobes:["bact"],bacteroides:["bact"],
 candida:["calb","cgla","ckru","cpar","caur"],pcp:["pjp"],pjp:["pjp"],pneumocystis:["pjp"],aspergillus:["asp"],mucor:["muc"],mucormycosis:["muc"],
 tb:["tbds"],tuberculosis:["tbds"],"mdr tb":["tbmdr"],"xdr tb":["tbmdr"],"latent tb":["ltbi"],malaria:["pfu","psev"],falciparum:["pfu"],vivax:["pviv"],covid:["cov"],"covid 19":["cov"],"sars cov 2":["cov"],
 flu:["flu"],influenza:["flu"],herpes:["hsv"],shingles:["vzv"],chickenpox:["vzv"],"hep b":["hbv"],"hepatitis b":["hbv"],"hep c":["hcv"],"hepatitis c":["hcv"],hiv:["hiv"],
 threadworm:["sth"],hookworm:["sth"],roundworm:["sth"],pinworm:["sth"],whipworm:["sth"],tapeworm:["taenia"],hydatid:["echino"],"kala azar":["leish"],bilharzia:["schisto"]};
var DRUG_SYN={tazocin:"piperacillin",piptaz:"piperacillin","pip tazo":"piperacillin","pip taz":"piperacillin",augmentin:"amoxicillin clavulanate","co amoxiclav":"amoxicillin clavulanate","amox clav":"amoxicillin clavulanate",
 bactrim:"trimethoprim|trimoxazole",septrin:"trimethoprim|trimoxazole","tmp smx":"trimethoprim|trimoxazole",cotrimoxazole:"trimethoprim|trimoxazole","co trimoxazole":"trimethoprim|trimoxazole",
 vanc:"vancomycin",vanco:"vancomycin",mero:"meropenem",cipro:"ciprofloxacin",levo:"levofloxacin",moxi:"moxifloxacin",doxy:"doxycycline",ambisome:"amphotericin",amphotericin:"amphotericin",acyclovir:"aciclovir",valacyclovir:"valaciclovir",
 tamiflu:"oseltamivir",paxlovid:"nirmatrelvir",zerbaxa:"ceftolozane",avycaz:"ceftazidime avibactam",zavicefta:"ceftazidime avibactam",fetroja:"cefiderocol",targocid:"teicoplanin",flagyl:"metronidazole"};
function index(){
 var orgA=[],drugA=[];
 GORDER.forEach(function(g){
  orgsOf(g).forEach(function(o){
   var names=[oName(g,o),o.n,(g==="bac"&&SHORT[o.id])||"",o.sh||""],sub=oSub(g,o);
   names.forEach(function(n){if(!n)return;orgA.push({a:norm(n),g:g,id:o.id});n.split(/,|\(|\//).forEach(function(p){p=norm(p);if(p.trim().length>=4)orgA.push({a:p,g:g,id:o.id});});});
   String(sub).split(/[,;]/).forEach(function(p){p=norm(p);if(p.trim().length>=5)orgA.push({a:p,g:g,id:o.id,weak:1});});
  });
  drugsOf(g).forEach(function(d){
   drugA.push({a:norm(d.n),g:g,id:d.n});
   d.n.replace(/\([^)]*\)/g," ").split(/\/|\+|,/).forEach(function(p){p=norm(p);if(p.trim().length>=4)drugA.push({a:p,g:g,id:d.n});});
  });
 });
 GORDER.forEach(function(g){drugsOf(g).forEach(function(d){var nn=norm(d.n);Object.keys(DRUG_SYN).forEach(function(k){
  if(DRUG_SYN[k].split("|").some(function(t){return nn.indexOf(t)>-1;}))drugA.push({a:norm(k),g:g,id:d.n,syn:1});});});});
 Object.keys(ORG_SYN).forEach(function(k){ORG_SYN[k].forEach(function(id){GORDER.forEach(function(g){if(orgsOf(g).some(function(o){return o.id===id;}))orgA.push({a:norm(k),g:g,id:id,syn:1});});});});
 return {org:orgA,drug:drugA};
}
/* replace brand names / abbreviations with the chart's generic wording */
function expand(q){return q;}
function find(q){
 var I=index(),hits={drug:[],org:[]},used=q;
 /* one pass over drug AND organism names, longest name first, so "Linezolid (for TB)" stays a drug
    and "TB, isoniazid-resistant (rifampicin-susceptible)" stays an organism */
 var by={};I.org.forEach(function(e){(by[e.a]=by[e.a]||[]).push({k:"org",e:e});});I.drug.forEach(function(e){(by[e.a]=by[e.a]||[]).push({k:"drug",e:e});});
 Object.keys(by).sort(function(a,b){return b.length-a.length;}).forEach(function(a){
  if(a.trim().length<2)return;var at=used.indexOf(a);if(at<0)return;
  by[a].forEach(function(x){hits[x.k].push({g:x.e.g,id:x.e.id,at:at,weak:x.e.weak});});
  used=used.slice(0,at)+" "+new Array(a.length-1).join("_")+" "+used.slice(at+a.length);
 });
 /* partial words (≥4 letters) when nothing matched whole, e.g. "merop", "cefid" */
 if(!hits.drug.length&&!hits.org.length){
  q.trim().split(" ").filter(function(w){return w.length>=4;}).forEach(function(w){
   I.drug.forEach(function(e){if(e.a.indexOf(" "+w)>-1&&!hits.drug.some(function(h){return h.id===e.id&&h.g===e.g;}))hits.drug.push({g:e.g,id:e.id,at:q.indexOf(w),partial:1});});
   I.org.forEach(function(e){if(!e.weak&&e.a.indexOf(" "+w)>-1&&!hits.org.some(function(h){return h.id===e.id&&h.g===e.g;}))hits.org.push({g:e.g,id:e.id,at:q.indexOf(w),partial:1});});
  });
 }
 function uniq(a){var s={},o=[];a.sort(function(x,y){return x.at-y.at;}).forEach(function(h){var k=h.g+"|"+h.id;if(!s[k]){s[k]=1;o.push(h);}});return o;}
 hits.drug=uniq(hits.drug);hits.org=uniq(hits.org);
 if(hits.org.some(function(h){return !h.weak;}))hits.org=hits.org.filter(function(h){return !h.weak;});
 return hits;
}
/* choose one group consistent across the matched drug(s) and organism(s) */
function resolve(h){
 var gs=GORDER.slice().sort(function(a,b){return (a===grp?-1:0)-(b===grp?-1:0);});
 function inG(list,g){return list.filter(function(x){return x.g===g;});}
 if(h.drug.length&&h.org.length){for(var i=0;i<gs.length;i++){var d=inG(h.drug,gs[i]),o=inG(h.org,gs[i]);if(d.length&&o.length)return {g:gs[i],drugs:d,orgs:o};}
  return {g:null,drugs:h.drug,orgs:h.org,mismatch:true};}
 var list=h.drug.length?h.drug:h.org;for(var j=0;j<gs.length;j++){var x=inG(list,gs[j]);if(x.length)return {g:gs[j],drugs:h.drug.length?x:[],orgs:h.org.length?x:[]};}
 return {g:null,drugs:[],orgs:[]};
}

/* ---------- answer building blocks ---------- */
function useGroup(g){if(g&&grp!==g)setGroup(g);}
function drugObj(n){return DATA().filter(function(d){return d.n===n;})[0];}
function orgObj(id){return ORGS().filter(function(o){return o.id===id;})[0];}
function tier(v){if(!v)return "off";if(v!==1&&v.p)return "first";if(v!==1&&v.q)return "lim";return "on";}
var TL={first:"First line",on:"Active",lim:"Conditional",off:"Not covered"};
function cites(keys){keys=(keys||[]).filter(function(k){return REFNUM[k];});if(!keys.length)return "";
 return '<ul class="qa-refs">'+keys.map(function(k){var r=REFS[REFNUM[k]-1];return '<li><span>['+REFNUM[k]+']</span> '+(r[2]?'<a href="'+esc(r[2])+'" target="_blank" rel="noopener">'+esc(r[1])+'</a>':esc(r[1]))+'</li>';}).join("")+'</ul>';}
function srcLine(d){var s=d&&d.src&&SRC[d.src];return s?'<p class="qa-src">Source: '+esc(s)+'</p>':"";}
function pill(t){return '<span class="qa-pill p-'+t+'">'+TL[t]+'</span>';}
function btn(act,arg,label,extra){return '<button type="button" class="qa-btn" data-act="'+act+'" data-arg="'+esc(arg)+'"'+(extra?' data-arg2="'+esc(extra)+'"':'')+'>'+esc(label)+'</button>';}
function chipList(ds,o){return ds.map(function(d){return '<button type="button" class="qa-chip c-'+tier(d.cov[o.id])+'" data-act="cov" data-arg="'+esc(d.n)+'" data-arg2="'+esc(o.id)+'">'+esc(d.n)+'</button>';}).join("");}
function oLab(o){var n=oName(grp,o),dup=ORGS().filter(function(x){return x!==o&&oName(grp,x)===n;}).length;return dup&&oSub(grp,o)?n+" ("+oSub(grp,o)+")":n;}
function orgNote(o){
 if(grp==="bac"){var n=ver==="2026"&&ORGNOTE26[o.id];if(n)return {t:Array.isArray(n)?n[0]:n,r:Array.isArray(n)?(n[1]||[]):[]};return o.note?{t:o.note,r:[]}:null;}
 return o.note?{t:o.note,r:o.r||[]}:null;
}

function ansCoverage(dn,oid){
 var d=drugObj(dn),o=orgObj(oid);if(!d||!o)return null;
 var v=d.cov[o.id],t=tier(v),txt=v&&v!==1?(v.p||v.q||""):"",ch=grp==="bac"&&d.chg&&d.chg[o.id];
 var h='<div class="qa-head"><h3>'+esc(d.n)+' <span class="qa-arrow" aria-hidden="true">→</span> '+esc(oName(grp,o))+'</h3>'+pill(t)+(oSub(grp,o)?'<span class="qa-meta">'+esc(oSub(grp,o))+'</span>':'')+'</div>';
 if(t==="off"){
  var alts=drugsFor(o.id).filter(function(x){return x.n!==d.n;}).sort(function(a,b){var r={first:0,on:1,lim:2};return r[tier(a.cov[o.id])]-r[tier(b.cov[o.id])];}).slice(0,8);
  h+='<p class="qa-text">Not listed as active against '+esc(oName(grp,o))+' in this chart'+(ch&&ch.act==="remove"?' (removed in the 2026 update)':'')+'.</p>';
  if(ch&&ch.act==="remove")h+='<p class="qa-text qa-upd">'+esc(String(ch.t).replace(/^Removed: /,""))+'</p>';
  if(alts.length)h+='<p class="qa-sub">Options that are covered</p><div class="qa-chips">'+chipList(alts,o)+'</div>';
 }else{
  if(txt)h+='<p class="qa-text">'+esc(txt)+'</p>';else h+='<p class="qa-text">Active against '+esc(oName(grp,o))+' in this chart.</p>';
  if(ch&&ch.act!=="remove")h+='<p class="qa-text qa-upd"><span class="qa-tag">2026 update</span> '+esc(ch.t)+(SRC[ch.src]?' — '+esc(SRC[ch.src]):'')+'</p>';
 }
 h+=cites(v&&v!==1?v.r:null)+(!(v&&v!==1&&v.r&&v.r.length)&&!(ch&&ch.act!=="remove"&&SRC[ch.src]===SRC[d.src])?srcLine(d):"");
 h+='<div class="qa-actions">'+btn("drug",d.n,"Open "+d.n)+btn("org",o.id,"Open "+oName(grp,o))+'</div>';
 return {html:h,intent:"coverage",focus:{drug:d.n,org:o.id}};
}
function ansOrg(oid){
 var o=orgObj(oid);if(!o)return null;var ds=drugsFor(o.id),T={first:[],on:[],lim:[]};ds.forEach(function(d){T[tier(d.cov[o.id])].push(d);});
 var h='<div class="qa-head"><h3>'+esc(oName(grp,o))+'</h3><span class="qa-meta">'+esc(FAM[o.f]?FAM[o.f].name:"")+(oSub(grp,o)?' — '+esc(oSub(grp,o)):"")+'</span></div>';
 h+='<p class="qa-text">'+ds.length+' option'+(ds.length===1?'':'s')+' in this chart'+(T.first.length?': '+T.first.length+' first line':'')+(T.on.length?(T.first.length?', ':': ')+T.on.length+' active':'')+(T.lim.length?', '+T.lim.length+' conditional':'')+'.</p>';
 [["first","First line"],["on","Active"],["lim","Conditional — tap to see the condition"]].forEach(function(k){if(T[k[0]].length)h+='<p class="qa-sub">'+k[1]+'</p><div class="qa-chips">'+chipList(T[k[0]],o)+'</div>';});
 var n=orgNote(o);if(n)h+='<p class="qa-sub">Current guidance</p><p class="qa-text">'+esc(n.t)+'</p>'+cites(n.r);
 h+='<div class="qa-actions">'+btn("org",o.id,"Open "+oName(grp,o)+" target")+'</div>';
 return {html:h,intent:"organism",focus:{org:o.id}};
}
function ansDrug(dn){
 var d=drugObj(dn);if(!d)return null;var os=ORGS(),on=[],lim=[];os.forEach(function(o){var t=tier(d.cov[o.id]);if(t==="lim")lim.push(o);else if(t!=="off")on.push(o);});
 var h='<div class="qa-head"><h3>'+esc(d.n)+'</h3><span class="qa-meta">'+esc(d.c)+'</span></div><div class="qa-split"><div class="qa-wheel"></div><div>';
 h+='<p class="qa-text"><b class="qa-big">'+(on.length+lim.length)+'</b> of '+os.length+' organism groups covered'+(lim.length?' ('+lim.length+' conditional)':'')+'.</p>';
 if(on.length)h+='<p class="qa-sub">Active</p><div class="qa-chips">'+on.map(function(o){return '<button type="button" class="qa-chip c-'+tier(d.cov[o.id])+'" data-act="cov" data-arg="'+esc(d.n)+'" data-arg2="'+esc(o.id)+'">'+esc(oLab(o))+'</button>';}).join("")+'</div>';
 if(lim.length)h+='<p class="qa-sub">Conditional — tap to see the condition</p><div class="qa-chips">'+lim.map(function(o){return '<button type="button" class="qa-chip c-lim" data-act="cov" data-arg="'+esc(d.n)+'" data-arg2="'+esc(o.id)+'">'+esc(oLab(o))+'</button>';}).join("")+'</div>';
 h+='</div></div>'+srcLine(d)+'<div class="qa-actions">'+btn("drug",d.n,"Open "+d.n)+btn("cmp",d.n,"Compare with another drug")+'</div>';
 return {html:h,intent:"drug",wheel:{cov:d.cov},focus:{drug:d.n}};
}
function ansCompare(a,b){
 var A=drugObj(a),B=drugObj(b);if(!A||!B)return null;var os=ORGS(),S={a:[],b:[],both:[]};
 os.forEach(function(o){var x=!!A.cov[o.id],y=!!B.cov[o.id];if(x&&y)S.both.push(o);else if(x)S.a.push(o);else if(y)S.b.push(o);});
 function list(t,arr){return '<div class="qa-col"><p class="qa-sub">'+esc(t)+' <span>'+arr.length+'</span></p>'+(arr.length?'<div class="qa-chips">'+arr.map(function(o){return '<span class="qa-chip c-static">'+esc(oLab(o))+'</span>';}).join("")+'</div>':'<p class="qa-text qa-none">None</p>')+'</div>';}
 var h='<div class="qa-head"><h3>'+esc(A.n)+' <span class="qa-arrow" aria-hidden="true">vs</span> '+esc(B.n)+'</h3></div><div class="qa-split"><div class="qa-wheel"></div><div class="qa-cols">'+list("Only "+A.n,S.a)+list("Only "+B.n,S.b)+list("Both",S.both)+'</div></div>';
 h+='<p class="qa-note">Inner ring '+esc(A.n)+', outer ring '+esc(B.n)+'. Counts include conditional coverage; open each drug for the conditions and sources.</p>';
 h+='<div class="qa-actions">'+btn("cmpfull",A.n,"Open full compare",B.n)+btn("drug",A.n,"Open "+A.n)+btn("drug",B.n,"Open "+B.n)+'</div>';
 return {html:h,intent:"compare",wheel2:{a:A.cov,b:B.cov},focus:{a:A.n,b:B.n}};
}
function ansNone(q){
 var I=index(),words=q.trim().split(" ").filter(function(w){return w.length>=3;}),sug=[],seen={};
 words.forEach(function(w){I.drug.concat(I.org).forEach(function(e){var name=e.id.length>3&&!/^[a-z]+$/.test(e.id)?e.id:null;var k=e.g+e.id;
  if(e.a.indexOf(" "+w.slice(0,3))>-1&&!seen[k]&&sug.length<6){seen[k]=1;var lab=name||oName(e.g,orgsOf(e.g).filter(function(o){return o.id===e.id;})[0]||{n:e.id});sug.push(lab);}});});
 var h='<div class="qa-head"><h3>No match in the chart</h3></div><p class="qa-text">Spectra answers only about the drugs and organisms in its verified chart. Try a drug or organism name, for example "What covers ESBL?" or "Cefiderocol vs meropenem".</p>';
 if(sug.length)h+='<p class="qa-sub">Did you mean</p><div class="qa-chips">'+sug.map(function(s){return '<button type="button" class="qa-chip" data-act="ask" data-arg="'+esc(s)+'">'+esc(s)+'</button>';}).join("")+'</div>';
 return {html:h,intent:"none"};
}

/* ---------- answer a question ---------- */
/* ---------- Spectra X: reasoning over the chart (all deterministic, computed from coverage data) ---------- */
var RX={narrow:/ narrow(est|er)? /,broad:/ (broad(est|er)?|widest) /,similar:/ (similar|like|alternatives?|instead|twins?|equivalents?|replace|substitutes?) /,
 gaps:/ (miss(es|ing)?|gaps?|blind ?spots?|holes?|doesn t cover|does not cover|wont cover|won t cover|weak(ness|nesses)?|lacks?) /};
function distinctAt(l){var s={};l.forEach(function(x){s[x.at]=1;});return Object.keys(s).length;}
function wv(v){return !v?0:(v!==1&&v.q&&!v.p)?.5:1;}
function breadth(d){return ORGS().filter(function(o){return d.cov[o.id];}).length;}
function best(ds,o){var t="off";ds.forEach(function(d){var x=tier(d.cov[o.id]);if(x==="first"||(x==="on"&&t!=="first")||(x==="lim"&&t==="off"))t=x;});return t;}
function grid(ds,os){return '<span class="xg" role="img" aria-label="'+esc(os.map(function(o,i){return (i+1)+" "+oLab(o)+": "+TL[best(ds,o)];}).join("; "))+'">'+os.map(function(o,i){return '<i class="xc c-'+best(ds,o)+'">'+(i+1)+'</i>';}).join("")+'</span>';}
function meter(k,n){return '<span class="xm" aria-label="covers '+k+' of '+n+'"><span style="--w:'+(n?Math.round(100*k/n):0)+'%"></span></span><span class="xk">'+k+'/'+n+'</span>';}
function plan(raw){
 var q=expand(norm(raw)),h=find(q),r=resolve(h);
 var partial=h.drug.concat(h.org).filter(function(x){return x.partial;});
 if(partial.length>1)return {kind:"choose",h:h,partial:partial,q:q};
 if(r.mismatch)return {kind:"mismatch",h:h,q:q};
 if(!r.g)return {kind:"none",q:q,h:h};
 var D=r.drugs,O=r.orgs,P={g:r.g,q:q,h:h,drugs:D.map(function(x){return x.id;}),orgs:O.map(function(x){return x.id;})};
 if(D.length>=2)P.kind="compare";
 else if(D.length&&O.length)P.kind="coverage";
 else if(O.length&&distinctAt(O)>=2){P.kind="cover";P.orgs=P.orgs.slice(0,8);}
 else if(O.length&&(RX.narrow.test(q)||RX.broad.test(q))&&O.length===1){P.kind="rank";P.dir=RX.broad.test(q)&&!RX.narrow.test(q)?"broad":"narrow";}
 else if(O.length)P.kind="organism";
 else if(RX.gaps.test(q))P.kind="gaps";
 else if(RX.similar.test(q))P.kind="similar";
 else P.kind="drug";
 return P;
}
var KIND={coverage:"Coverage check",organism:"Organism profile",drug:"Drug spectrum",compare:"Head-to-head",cover:"Cover-all solver",rank:"Spectrum ranking",similar:"Spectrum twins",gaps:"Spectrum gaps",choose:"Which one?",mismatch:"Different drug groups",none:"No match yet"};
/* live preview while typing: what Spectra understood (no analytics, no rendering) */
function preview(raw){
 var P=plan(raw),tok=[];if(!String(raw).trim())return null;
 function onm(g,id){var o=orgsOf(g).filter(function(z){return z.id===id;})[0];return o?oName(g,o):id;}
 if(P.g){P.drugs.forEach(function(d){tok.push({t:"drug",n:d});});var seen={};P.orgs.forEach(function(id){var n=onm(P.g,id);if(!seen[n]){seen[n]=1;tok.push({t:"org",n:n});}});}
 else if(P.h){P.h.drug.forEach(function(d){tok.push({t:"drug",n:d.id});});P.h.org.slice(0,4).forEach(function(o){tok.push({t:"org",n:onm(o.g,o.id)});});}
 var label=KIND[P.kind];if(P.kind==="rank")label=P.dir==="broad"?"Broadest agents":"Narrowest effective agents";
 return {kind:P.kind,label:label,group:P.g?GROUPS[P.g].label:null,tokens:tok.slice(0,9)};
}
function ansCover(ids){
 var os=ids.map(orgObj).filter(Boolean);if(os.length<2)return null;var all=DATA(),N=ORGS().length;
 function lim(ds){return os.filter(function(o){return best(ds,o)==="lim";}).length;}
 function uni(ds){return ORGS().filter(function(o){return ds.some(function(d){return d.cov[o.id];});}).length;}
 var singles=all.filter(function(d){return os.every(function(o){return d.cov[o.id];});}).sort(function(a,b){return lim([a])-lim([b])||breadth(a)-breadth(b)||a.n.localeCompare(b.n);});
 var pairs=[];
 if(singles.length<3){for(var i=0;i<all.length;i++)for(var j=i+1;j<all.length;j++){var A=all[i],B=all[j];
  if(singles.indexOf(A)>-1||singles.indexOf(B)>-1)continue;
  if(os.every(function(o){return A.cov[o.id]||B.cov[o.id];}))pairs.push([A,B]);}
  pairs.sort(function(x,y){return lim(x)-lim(y)||uni(x)-uni(y)||(x[0].n+x[1].n).localeCompare(y[0].n+y[1].n);});pairs=pairs.slice(0,5);}
 var h='<div class="qa-head"><h3>Covering all '+os.length+' organisms</h3></div>';
 h+='<ol class="xo">'+os.map(function(o){return '<li><button type="button" class="qa-chip c-static-b" data-act="ask" data-arg="'+esc(oName(grp,o))+'">'+esc(oLab(o))+'</button></li>';}).join("")+'</ol>';
 function row(ds,i){return '<li class="xr'+(i===0?' xr-top':'')+'"><button type="button" class="xn" data-act="ask" data-arg="'+esc(ds.map(function(d){return d.n;}).join(" vs "))+'">'+(ds.length>1?ds.map(function(d){return '<span class="xpn">'+esc(d.n)+'</span>';}).join('<span class="xplus">with</span>'):esc(ds[0].n))+'</button>'+grid(ds,os)+'<span class="xb">'+meter(uni(ds),N)+'</span></li>';}
 if(singles.length){h+='<p class="qa-sub">Single agents <span>'+singles.length+'</span></p><p class="qa-note">Ordered by fewest conditional organisms, then narrowest overall spectrum.</p><ul class="xl">'+singles.slice(0,8).map(function(d,i){return row([d],i);}).join("")+'</ul>';}
 if(pairs.length){h+='<p class="qa-sub">'+(singles.length?'Also: two-agent combinations':'No single agent covers all of them. Two-agent combinations')+' <span>'+pairs.length+'</span></p><ul class="xl">'+pairs.map(function(p,i){return row(p,singles.length?1:i);}).join("")+'</ul>';}
 if(!singles.length&&!pairs.length)h+='<p class="qa-text">No single agent or two-agent combination in this chart covers all of these organisms.</p>';
 h+='<p class="qa-note">Computed from this chart\'s coverage only: numbered squares follow the organism list (solid = active, striped = conditional, empty = not covered); the bar is the overall breadth. This is not a regimen recommendation. Site of infection, severity, interactions, toxicity, the local antibiogram and stewardship or ID advice decide therapy.</p>';
 var top=singles.length?[singles[0].n]:pairs.length?[pairs[0][0].n,pairs[0][1].n]:[];
 return {html:h,intent:"cover",focus:{orgs:os.map(function(o){return o.id;}),drugs:top}};
}
function ansRank(oid,dir){
 var o=orgObj(oid);if(!o)return null;var N=ORGS().length;
 var ds=drugsFor(o.id).slice().sort(function(a,b){var r={first:0,on:1,lim:2};return dir==="broad"?(breadth(b)-breadth(a)||r[tier(a.cov[o.id])]-r[tier(b.cov[o.id])]):(r[tier(a.cov[o.id])]===2)-(r[tier(b.cov[o.id])]===2)||breadth(a)-breadth(b)||r[tier(a.cov[o.id])]-r[tier(b.cov[o.id])]||a.n.localeCompare(b.n);});
 var h='<div class="qa-head"><h3>'+(dir==="broad"?"Broadest agents for ":"Narrowest effective agents for ")+esc(oLab(o))+'</h3></div>';
 h+='<ul class="xl">'+ds.slice(0,10).map(function(d,i){var t=tier(d.cov[o.id]);return '<li class="xr'+(i===0?' xr-top':'')+'"><button type="button" class="xn" data-act="cov" data-arg="'+esc(d.n)+'" data-arg2="'+esc(o.id)+'">'+esc(d.n)+'</button>'+pill(t)+'<span class="xb">'+meter(breadth(d),N)+'</span></li>';}).join("")+'</ul>';
 h+='<p class="qa-note">Breadth is the number of organism groups each agent covers in this chart'+(dir==="broad"?'':'; conditional options are listed after fully active ones')+'. A stewardship cue for de-escalation, not a recommendation: confirm with susceptibility results and local guidance.</p>';
 return {html:h,intent:"rank",focus:{org:o.id,drugs:ds.slice(0,5).map(function(d){return d.n;})}};
}
function ansSimilar(dn){
 var d=drugObj(dn);if(!d)return null;var os=ORGS();
 function sim(a,b){var mn=0,mx=0;os.forEach(function(o){var x=wv(a.cov[o.id]),y=wv(b.cov[o.id]);mn+=Math.min(x,y);mx+=Math.max(x,y);});return mx?mn/mx:0;}
 var L=DATA().filter(function(x){return x!==d;}).map(function(x){return {d:x,s:sim(d,x),plus:os.filter(function(o){return x.cov[o.id]&&!d.cov[o.id];}).length,minus:os.filter(function(o){return d.cov[o.id]&&!x.cov[o.id];}).length};}).sort(function(a,b){return b.s-a.s||a.d.n.localeCompare(b.d.n);}).slice(0,6);
 var h='<div class="qa-head"><h3>Spectrum twins of '+esc(d.n)+'</h3><span class="qa-meta">'+esc(d.c)+'</span></div>';
 h+='<ul class="xl">'+L.map(function(x,i){return '<li class="xr'+(i===0?' xr-top':'')+'"><button type="button" class="xn" data-act="ask" data-arg="'+esc(d.n+" vs "+x.d.n)+'">'+esc(x.d.n)+'</button><span class="xs"><b>'+Math.round(x.s*100)+'%</b> match</span><span class="xd"><span class="xd-p">+'+x.plus+'</span> <span class="xd-m">−'+x.minus+'</span></span></li>';}).join("")+'</ul>';
 h+='<p class="qa-note">Match = weighted overlap of the two spectra in this chart (conditional coverage counts half). +n = organisms the alternative adds; −n = organisms it loses. Tap one to compare. Similar spectrum does not mean interchangeable: check the site, pharmacokinetics, resistance mechanism and allergy.</p>';
 return {html:h,intent:"similar",focus:{drug:d.n,twins:L.slice(0,4).map(function(x){return x.d.n;})}};
}
function ansGaps(dn){
 var d=drugObj(dn);if(!d)return null;var os=ORGS(),off=os.filter(function(o){return !d.cov[o.id];}),lim=os.filter(function(o){return tier(d.cov[o.id])==="lim";});
 var h='<div class="qa-head"><h3>What '+esc(d.n)+' misses</h3><span class="qa-meta">'+esc(d.c)+'</span></div>';
 h+='<p class="qa-text"><b class="qa-big">'+off.length+'</b> of '+os.length+' organism groups not covered in this chart'+(lim.length?', and '+lim.length+' covered only conditionally':'')+'.</p>';
 var fams={};off.forEach(function(o){(fams[o.f]=fams[o.f]||[]).push(o);});
 Object.keys(fams).forEach(function(f){h+='<p class="qa-sub">'+esc(FAM[f]?FAM[f].name:f)+'</p><div class="qa-chips">'+fams[f].map(function(o){return '<button type="button" class="qa-chip" data-act="ask" data-arg="'+esc("What covers "+oName(grp,o))+'">'+esc(oLab(o))+'</button>';}).join("")+'</div>';});
 if(lim.length)h+='<p class="qa-sub">Conditional only</p><div class="qa-chips">'+lim.map(function(o){return '<button type="button" class="qa-chip c-lim" data-act="cov" data-arg="'+esc(d.n)+'" data-arg2="'+esc(o.id)+'">'+esc(oLab(o))+'</button>';}).join("")+'</div>';
 h+='<p class="qa-note">Tap a gap to see what covers it.</p><div class="qa-actions">'+btn("drug",d.n,"Open "+d.n)+btn("ask","Drugs similar to "+d.n,"Find spectrum twins")+'</div>';
 return {html:h,intent:"gaps",focus:{drug:d.n,gaps:true}};
}

/* ---------- answer a question ---------- */
function build(raw,noEmit){
 var P=plan(raw),q=P.q,h=P.h,res=null,cards=[];
 if(P.kind==="choose"){
  var names=P.partial.slice(0,8).map(function(x){var o=x.id;if(h.org.indexOf(x)>-1){var oo=orgsOf(x.g).filter(function(z){return z.id===x.id;})[0];o=oo?oName(x.g,oo):x.id;}return o;});
  cards.push({html:'<div class="qa-head"><h3>Which one did you mean?</h3></div><div class="qa-chips">'+names.map(function(n){return '<button type="button" class="qa-chip" data-act="ask" data-arg="'+esc(n)+'">'+esc(n)+'</button>';}).join("")+'</div>',intent:"choose"});
  return {cards:cards,P:P,choose:1};
 }
 if(P.kind==="mismatch"){
  var dG=GROUPS[h.drug[0].g].label,oG=GROUPS[h.org[0].g].label;
  cards.push({html:'<div class="qa-head"><h3>Different drug groups</h3></div><p class="qa-text">'+esc(h.drug[0].id)+' is in '+esc(dG)+', but the organism you named is in '+esc(oG)+', so this chart does not pair them.</p><div class="qa-actions">'+btn("ask",h.drug[0].id,"Show "+h.drug[0].id)+'</div>',intent:"mismatch"});
 }else if(P.g){
  useGroup(P.g);
  if(P.kind==="compare")res=ansCompare(P.drugs[0],P.drugs[1]);
  else if(P.kind==="coverage")P.orgs.slice(0,3).forEach(function(id){var x=ansCoverage(P.drugs[0],id);if(x)cards.push(x);});
  else if(P.kind==="cover")res=ansCover(P.orgs);
  else if(P.kind==="rank")res=ansRank(P.orgs[0],P.dir);
  else if(P.kind==="organism")P.orgs.slice(0,5).forEach(function(id){var x=ansOrg(id);if(x)cards.push(x);});
  else if(P.kind==="gaps")res=ansGaps(P.drugs[0]);
  else if(P.kind==="similar")res=ansSimilar(P.drugs[0]);
  else res=ansDrug(P.drugs[0]);
  if(res)cards.push(res);
 }
 if(!cards.length)cards.push(ansNone(q));
 return {cards:cards,P:P};
}
function answer(raw){
 var B=build(raw),cards=B.cards,P=B.P;
 render(raw,cards);
 if(B.choose){emit("ask",{q:String(raw).slice(0,80),qlen:String(raw).length,intent:"choose",n:1,group:null});return;}
 var matched=cards[0].intent!=="none";
 emit("ask",{q:matched?String(raw).slice(0,80):null,qlen:String(raw).length,intent:cards[0].intent,n:cards.length,group:P.g||null});
}
/* cards for a question without adding to the conversation (used by the Hulool Assist drug overview) */
function cardsFor(raw){var B=build(raw);return B.cards;}

var thread=[],MAXT=40;
function reduced(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
/* AI edition: chronological conversation (oldest first, newest at the bottom) */
function render(q,cards){
 var art=document.createElement("article");art.className="qa";
 var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";
 var av=document.createElement("span");av.className="qa-av";av.setAttribute("aria-hidden","true");a.appendChild(av);
 var body=document.createElement("div");body.className="qa-body";a.appendChild(body);art.appendChild(a);
 cards.forEach(function(c,i){var card=document.createElement("div");card.className="qa-card";card.style.setProperty("--i",i);card.innerHTML=c.html;body.appendChild(card);
  var w=card.querySelector(".qa-wheel");if(w&&window.Spectra&&Spectra.viz){
   if(c.wheel)w.appendChild(Spectra.viz.drawWheel([{cov:c.wheel.cov,r0:96,r1:168}],{label:"Coverage wheel"}).svg);
   if(c.wheel2)w.appendChild(Spectra.viz.drawWheel([{cov:c.wheel2.a,r0:70,r1:122},{cov:c.wheel2.b,r0:130,r1:176}],{label:"Inner and outer ring comparison"}).svg);}});
 out.hidden=false;out.appendChild(art);
 thread.push(art);while(thread.length>MAXT){var old=thread.shift();old.remove();}
 var f=null;cards.forEach(function(c){if(!f&&c.focus)f=c.focus;});
 emit("answer",{focus:f,intent:cards[0].intent,n:cards.length,group:grp});
 try{art.scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"});}catch(e){art.scrollIntoView();}
}
function clearThread(){out.innerHTML="";out.hidden=true;thread=[];emit("answer",{focus:null,intent:"clear",n:0,group:grp});}
form.addEventListener("submit",function(e){e.preventDefault();var q=inp.value.trim();if(!q)return;answer(q);inp.value="";if(matchMedia("(pointer:coarse)").matches)inp.blur();});
out.addEventListener("click",function(e){var b=e.target.closest?e.target.closest("[data-act]"):null;if(!b)return;var a=b.getAttribute("data-act"),x=b.getAttribute("data-arg"),y=b.getAttribute("data-arg2");
 if(a==="clear"){clearThread();inp.focus();return;}
 if(a==="ask"){inp.value=x;answer(x);return;}
 if(a==="cov"){var o=orgObj(y);var r=ansCoverage(x,y);if(r)render(x+" → "+(o?oName(grp,o):y),[r]);return;}
 if(a==="drug")Spectra.viz.openDrug(x);
 else if(a==="org")Spectra.viz.openOrg(x);
 else if(a==="cmp")Spectra.compare(x);
 else if(a==="cmpfull")Spectra.compare(x,y);
});
var EX=["What covers E. coli, Bacteroides and Enterococcus?","Narrowest option for MSSA","Drugs similar to cefiderocol","What does ceftriaxone miss?","Meropenem vs cefiderocol","Does cefiderocol cover Stenotrophomonas?"];
if(chips)chips.innerHTML=EX.map(function(t){return '<button type="button" class="ask-chip">'+esc(t)+'</button>';}).join("");
if(chips)chips.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".ask-chip"):null;if(!b)return;inp.value=b.textContent;answer(b.textContent);});
window.Spectra=window.Spectra||{};window.Spectra.ask=function(q){inp.value=q;answer(q);};window.Spectra.askClear=clearThread;window.Spectra.cardsFor=function(q){try{return cardsFor(q);}catch(e){return [];}};window.Spectra.askPreview=function(q){try{return preview(q);}catch(e){return null;}};window.Spectra.askPlan=function(q){try{return plan(q);}catch(e){return null;}};
})();
