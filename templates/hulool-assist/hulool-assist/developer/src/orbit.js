/* Spectra (Hulool 360°) — spectral wheel and compare mode.
   The wheel draws one sector per organism group (grouped and coloured by family): lit = active,
   hatched = conditional, dark = not covered. Compare overlays two drugs. Reads app.js data only;
   all nodes it adds are decorative or interactive helpers marked data-viz (no clinical wording). */
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";
function svgEl(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e;}
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;}
function hoverOK(){try{return matchMedia("(hover:hover) and (pointer:fine)").matches;}catch(e){return false;}}
function reduced(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function safe(f){try{f();}catch(e){if(window.console)console.warn("orbit:",e);}}
function orgsNow(){return ORGS();}
function drugsNow(){return DATA();}
function oLabel(o){try{return grp==="bac"?orgName(o):o.n;}catch(e){return o.n;}}
function shortLabel(o){return (grp==="bac"&&SHORT[o.id])||o.sh||oLabel(o);}
function status(v){if(!v)return "off";if(v===1)return "on";if(v.q)return "lim";return "on";}
function statusText(v){if(!v)return "Not covered";if(v===1)return "Active";if(v.q)return "Conditional: "+v.q;if(v.p)return "First line: "+v.p;return "Active";}
/* organisms in display order, grouped by family */
function layout(){var fams=[];famList().forEach(function(f){var os=orgsNow().filter(function(o){return o.f===f;});if(os.length)fams.push({f:f,os:os});});return fams;}
function polar(r,a){a=(a-90)*Math.PI/180;return [200+r*Math.cos(a),200+r*Math.sin(a)];}
function sectorPath(r0,r1,a0,a1){
 var p0=polar(r1,a0),p1=polar(r1,a1),p2=polar(r0,a1),p3=polar(r0,a0),lg=(a1-a0)>180?1:0;
 return "M"+p0[0].toFixed(2)+" "+p0[1].toFixed(2)+"A"+r1+" "+r1+" 0 "+lg+" 1 "+p1[0].toFixed(2)+" "+p1[1].toFixed(2)+
  "L"+p2[0].toFixed(2)+" "+p2[1].toFixed(2)+"A"+r0+" "+r0+" 0 "+lg+" 0 "+p3[0].toFixed(2)+" "+p3[1].toFixed(2)+"Z";
}
var uid=0;
/* rings: [{cov, r0, r1}] — one ring per drug (1 = wheel, 2 = compare) */
function drawWheel(rings,opts){
 opts=opts||{};uid++;
 var fams=layout(),n=0;fams.forEach(function(F){n+=F.os.length;});
 var famGap=n>20?5:8,gap=n>20?1.1:1.8,per=(360-fams.length*famGap)/n;
 var svg=svgEl("svg",{viewBox:"0 0 400 400",class:"wheel","aria-hidden":opts.interactive?"false":"true",role:opts.interactive?"group":"img"});
 if(opts.label)svg.setAttribute("aria-label",opts.label);
 var defs=svgEl("defs",{});svg.appendChild(defs);
 fams.forEach(function(F){var pid="h"+uid+"-"+F.f,pat=svgEl("pattern",{id:pid,width:"6",height:"6",patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"});
  pat.appendChild(svgEl("rect",{width:"6",height:"6",fill:"var(--wheel-off)"}));pat.appendChild(svgEl("rect",{width:"2.6",height:"6",fill:"var("+FAM[F.f].c+")"}));defs.appendChild(pat);});
 /* faint guide circles */
 svg.appendChild(svgEl("circle",{cx:200,cy:200,r:rings[rings.length-1].r1+14,class:"wg"}));
 var a=famGap/2,idx=0,sectors=[];
 fams.forEach(function(F){
  var fa0=a;
  F.os.forEach(function(o){
   var a0=a+gap/2,a1=a+per-gap/2;
   rings.forEach(function(R,ri){
    var st=status(R.cov[o.id]);
    var p=svgEl("path",{d:sectorPath(R.r0,R.r1,a0,a1),class:"sec s-"+st,"data-o":o.id,"data-ring":String(ri),"data-a0":a0.toFixed(2),"data-a1":a1.toFixed(2)});
    p.style.setProperty("--d",(idx*18)+"ms");
    p.setAttribute("fill",st==="on"?"var("+FAM[F.f].c+")":st==="lim"?"url(#h"+uid+"-"+F.f+")":"var(--wheel-off)");
    if(opts.interactive&&ri===0){p.setAttribute("tabindex",idx===0?"0":"-1");p.setAttribute("role","button");
     p.setAttribute("aria-label",oLabel(o)+" ("+FAM[F.f].name+"): "+statusText(R.cov[o.id]));sectors.push(p);}
    svg.appendChild(p);
   });
   a+=per;idx++;
  });
  /* family arc on the outside */
  var outer=rings[rings.length-1].r1+7,arc=svgEl("path",{d:sectorPath(outer,outer+4,fa0+1,a-1),class:"famarc"});arc.setAttribute("fill","var("+FAM[F.f].c+")");svg.appendChild(arc);
  a+=famGap;
 });
 return {svg:svg,sectors:sectors};
}

/* ---------- drug page: the spectral wheel ---------- */
function current(){return drugsNow().filter(function(x){return x.n===curDrug;})[0];}
function decorate(){
 var dd=document.getElementById("drugDetail");if(!dd)return;var head=dd.querySelector(".panel");if(!head||head.querySelector(".wheelbox"))return;
 var d=current();if(!d)return;
 var t=orgsNow().length,n=orgsNow().filter(function(o){return d.cov[o.id];}).length;
 head.classList.add("hashero");
 var box=el("div","wheelbox");box.setAttribute("data-viz","");
 var w=drawWheel([{cov:d.cov,r0:96,r1:168}],{interactive:true,label:"Spectral wheel for "+d.n+": "+n+" of "+t+" organism groups covered. Use arrow keys to move between organisms."});
 var stage=el("div","wstage");stage.appendChild(w.svg);
 var core=el("div","wcore");core.setAttribute("aria-live","polite");
 stage.appendChild(core);box.appendChild(stage);
 var row=el("div","wactions");
 var cmp=el("button","wbtn","Compare with another drug");cmp.type="button";cmp.addEventListener("click",function(){openCompare(d.n);});
 row.appendChild(cmp);box.appendChild(row);
 var anchor=head.querySelector(".fpwide");head.insertBefore(box,anchor||null);
 function idle(){core.innerHTML="";core.appendChild(el("b","wnum",String(n)));core.appendChild(el("span","wden","of "+t));core.appendChild(el("small","wcap","groups covered"));}
 function show(p){
  var o=orgById[p.getAttribute("data-o")];if(!o)return;w.sectors.forEach(function(x){x.classList.toggle("cur",x===p);});
  core.innerHTML="";var nm=el("b","wname",shortLabel(o));nm.setAttribute("lang","en");var st=el("span","wst s-"+status(d.cov[o.id]),status(d.cov[o.id])==="on"?"Active":status(d.cov[o.id])==="lim"?"Conditional":"Not covered");
  var go=el("button","wgo","Open");go.setAttribute("aria-label","Open "+oLabel(o));go.type="button";go.addEventListener("click",function(){openOrg(o.id);});
  core.appendChild(nm);core.appendChild(st);core.appendChild(go);
  try{document.dispatchEvent(new CustomEvent("spectra:wheel",{detail:{drug:d.n,org:o.id,status:status(d.cov[o.id])}}));}catch(e){}
 }
 var pinned=null;
 idle();
 w.sectors.forEach(function(p,i){
  p.addEventListener("click",function(e){e.stopPropagation();if(pinned===p){pinned=null;p.classList.remove("cur");idle();}else{pinned=p;show(p);}});
  p.addEventListener("keydown",function(e){var j=-1;
   if(e.key==="ArrowRight"||e.key==="ArrowDown")j=(i+1)%w.sectors.length;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")j=(i-1+w.sectors.length)%w.sectors.length;
   else if(e.key==="Enter"||e.key===" "){e.preventDefault();pinned=p;show(p);return;}else if(e.key==="Escape"){pinned=null;p.classList.remove("cur");idle();return;}
   if(j>=0){e.preventDefault();w.sectors.forEach(function(x){x.setAttribute("tabindex","-1");});w.sectors[j].setAttribute("tabindex","0");w.sectors[j].focus();pinned=w.sectors[j];show(w.sectors[j]);}});
 });
 /* tap anywhere near the ring -> nearest sector; hover readout on PC */
 function nearest(ev){var r=w.svg.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*400-200,y=(ev.clientY-r.top)/r.height*400-200,dist=Math.sqrt(x*x+y*y);
  if(dist<80||dist>200)return null;var ang=(Math.atan2(y,x)*180/Math.PI+90+360)%360,best=null,bd=1e9;
  w.sectors.forEach(function(p){var a0=+p.getAttribute("data-a0"),a1=+p.getAttribute("data-a1"),m=(a0+a1)/2,dd=Math.abs(((ang-m+540)%360)-180);if(dd<bd){bd=dd;best=p;}});return best;}
 w.svg.addEventListener("click",function(ev){if(ev.target.classList&&ev.target.classList.contains("sec"))return;var p=nearest(ev);if(p){pinned=p;show(p);}});
 if(hoverOK()){w.svg.addEventListener("mousemove",function(ev){var p=ev.target.classList&&ev.target.classList.contains("sec")?ev.target:nearest(ev);if(p&&!p.classList.contains("cur"))show(p);});
  stage.addEventListener("mouseleave",function(){if(pinned)show(pinned);else{w.sectors.forEach(function(x){x.classList.remove("cur");});idle();}});}
 if(!reduced()){w.svg.classList.add("sweep");setTimeout(function(){w.svg.classList.remove("sweep");},1400);}
}
function openOrg(id){
 curOrg=id;renderOrgPanel();renderOrgDetail();
 var b=document.querySelector('.tabs button[data-v="bug"]');if(b)b.click();
 var od=document.getElementById("orgDetail");if(od)od.scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"});
}
var mo=new MutationObserver(function(){safe(decorate);});
var dd=document.getElementById("drugDetail");if(dd){mo.observe(dd,{childList:true});safe(decorate);}

/* ---------- organism page: the target ---------- */
var TIERS=[["first","First line"],["on","Active"],["lim","Conditional"]];
function tierOf(v){if(!v)return null;if(v!==1&&v.p)return "first";if(v!==1&&v.q)return "lim";return "on";}
function decorateOrg(){
 var od=document.getElementById("orgDetail");if(!od)return;var hero=od.querySelector(".hero");if(!hero||hero.querySelector(".targetbox"))return;
 var o=orgById[curOrg];if(!o)return;var ds=drugsFor(o.id);if(!ds.length)return;uid++;
 var groups={first:[],on:[],lim:[]};ds.forEach(function(d){var t=tierOf(d.cov[o.id]);if(t)groups[t].push(d);});
 var tiers=TIERS.filter(function(t){return groups[t[0]].length;});
 var rMin=96,rMax=172,rs=tiers.map(function(t,i){var base=tiers.length===1?134:rMin+(rMax-rMin)*i/(tiers.length-1);return Math.min(182,Math.max(base,groups[t[0]].length*23/(2*Math.PI)));});
 var famC="var("+FAM[o.f].c+")";
 var box=el("div","targetbox");box.setAttribute("data-viz","");hero.classList.add("hastarget");
 var svg=svgEl("svg",{viewBox:"0 0 400 400",class:"target",role:"group","aria-label":"Target for "+oLabel(o)+": "+tiers.map(function(t){return groups[t[0]].length+" "+t[1].toLowerCase();}).join(", ")+". Use arrow keys to move between drugs."});
 var defs=svgEl("defs",{}),pat=svgEl("pattern",{id:"th"+uid,width:"5",height:"5",patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"});
 pat.appendChild(svgEl("rect",{width:"5",height:"5",fill:"var(--tgt-bg)"}));pat.appendChild(svgEl("rect",{width:"2.2",height:"5",fill:famC}));defs.appendChild(pat);svg.appendChild(defs);
 tiers.forEach(function(t,i){svg.appendChild(svgEl("circle",{cx:200,cy:200,r:rs[i],class:"tring t-"+t[0]}));});
 svg.appendChild(svgEl("circle",{cx:200,cy:200,r:52,class:"tcore",fill:famC}));
 var dots=[],k=0;
 tiers.forEach(function(t,i){var list=groups[t[0]],n=list.length,off=i*17;
  list.forEach(function(d,j){var a=off+360*j/n,pt=polar(rs[i],a);
   var g=svgEl("circle",{cx:pt[0].toFixed(1),cy:pt[1].toFixed(1),r:n>18?7.5:9.5,class:"tdot d-"+t[0],tabindex:k===0?"0":"-1",role:"button","data-d":d.n,
    "aria-label":d.n+" ("+d.c+"): "+t[1]});
   g.setAttribute("fill",t[0]==="lim"?"url(#th"+uid+")":t[0]==="first"?"var(--tgt-first)":famC);
   g.style.setProperty("--d",(k*22)+"ms");svg.appendChild(g);dots.push({el:g,d:d,t:t,x:pt[0],y:pt[1]});k++;});});
 var stage=el("div","tstage");stage.appendChild(svg);var core=el("div","tcorebox");stage.appendChild(core);box.appendChild(stage);
 var read=el("div","tread");read.setAttribute("aria-live","polite");box.appendChild(read);
 var leg=el("div","tlegend");tiers.forEach(function(t){var s=el("span","tl tl-"+t[0]);s.appendChild(el("i",""));s.appendChild(document.createTextNode(t[1]+" "+groups[t[0]].length));leg.appendChild(s);});box.appendChild(leg);
 hero.appendChild(box);
 function idle(){core.innerHTML="";core.appendChild(el("b","tnum",String(ds.length)));core.appendChild(el("small","tcap",ds.length===1?"option":"options"));
  read.innerHTML="";read.appendChild(el("span","thint","Tap a dot to identify the drug"));}
 var pinned=null;
 function show(D){dots.forEach(function(x){x.el.classList.toggle("cur",x===D);});read.innerHTML="";
  var nm=el("b","tname",D.d.n);nm.setAttribute("lang","en");read.appendChild(nm);read.appendChild(el("span","wst s-"+(D.t[0]==="lim"?"lim":"on"),D.t[1]));
  var go=el("button","wgo","Open");go.type="button";go.setAttribute("aria-label","Open "+D.d.n);go.addEventListener("click",function(){openDrug(D.d.n);});read.appendChild(go);
  try{document.dispatchEvent(new CustomEvent("spectra:target",{detail:{org:o.id,drug:D.d.n,tier:D.t[0]}}));}catch(e){}}
 function near(ev){var r=svg.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width*400,y=(ev.clientY-r.top)/r.height*400,best=null,bd=1e9;
  dots.forEach(function(D){var dd=(D.x-x)*(D.x-x)+(D.y-y)*(D.y-y);if(dd<bd){bd=dd;best=D;}});return bd<45*45?best:null;}
 svg.addEventListener("click",function(ev){var D=near(ev);if(!D)return;if(pinned===D){pinned=null;D.el.classList.remove("cur");idle();}else{pinned=D;show(D);}});
 if(hoverOK()){svg.addEventListener("mousemove",function(ev){var D=near(ev);if(D&&!D.el.classList.contains("cur"))show(D);});
  stage.addEventListener("mouseleave",function(){if(pinned)show(pinned);else{dots.forEach(function(x){x.el.classList.remove("cur");});idle();}});}
 dots.forEach(function(D,i){D.el.addEventListener("keydown",function(e){var j=-1;
  if(e.key==="ArrowRight"||e.key==="ArrowDown")j=(i+1)%dots.length;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")j=(i-1+dots.length)%dots.length;
  else if(e.key==="Enter"||e.key===" "){e.preventDefault();pinned=D;show(D);return;}else if(e.key==="Escape"){pinned=null;D.el.classList.remove("cur");idle();return;}
  if(j>=0){e.preventDefault();dots.forEach(function(x){x.el.setAttribute("tabindex","-1");});dots[j].el.setAttribute("tabindex","0");dots[j].el.focus();pinned=dots[j];show(dots[j]);}});});
 idle();
 if(!reduced()){svg.classList.add("sweep");setTimeout(function(){svg.classList.remove("sweep");},1400);}
}
function openDrug(n){
 var dl=document.getElementById("q");if(dl)dl.value="";curDrug=n;renderDrugList();renderDrugDetail();
 var b=document.querySelector('.tabs button[data-v="drug"]');if(b)b.click();
 var dd=document.getElementById("drugDetail");if(dd)dd.scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"});
}
var mo2=new MutationObserver(function(){safe(decorateOrg);});
var odn=document.getElementById("orgDetail");if(odn){mo2.observe(odn,{childList:true});safe(decorateOrg);}

/* ---------- compare mode ---------- */
var sheet=null,cmpA=null,cmpB=null,lastFocus=null;
function options(sel){return drugsNow().map(function(x){return '<option value="'+escAttr(x.n)+'"'+(x.n===sel?" selected":"")+'>'+escHtml(x.n)+'</option>';}).join("");}
function escHtml(s){return String(s).replace(/[&<>]/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[m];});}
function escAttr(s){return escHtml(s).replace(/"/g,"&quot;");}
function openCompare(a){
 cmpA=a;var ds=drugsNow();cmpB=null;
 for(var i=0;i<ds.length;i++){if(ds[i].n!==a){cmpB=ds[i].n;break;}}
 if(!sheet){
  sheet=el("div","cmp");sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-labelledby","cmpT");sheet.hidden=true;
  document.body.appendChild(sheet);
  sheet.addEventListener("click",function(e){if(e.target===sheet||(e.target.closest&&e.target.closest("[data-x]")))closeCompare();});
  sheet.addEventListener("change",function(e){var nm=e.target.name;if(nm==="a")cmpA=e.target.value;if(nm==="b")cmpB=e.target.value;paint();
   var back=sheet.querySelector('select[name="'+nm+'"]');if(back)back.focus();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&sheet&&!sheet.hidden)closeCompare();});
  sheet.addEventListener("keydown",function(e){if(e.key==="Escape")closeCompare();
   if(e.key==="Tab"){var f=sheet.querySelectorAll("select,button"),first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault();}else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault();}}});
 }
 lastFocus=document.activeElement;sheet.hidden=false;document.documentElement.classList.add("sp-open");paint();
 var s=sheet.querySelector('select[name="b"]');if(s)s.focus();
 try{document.dispatchEvent(new CustomEvent("spectra:compare",{detail:{a:cmpA,b:cmpB}}));}catch(e){}
}
function closeCompare(){if(!sheet||sheet.hidden)return;sheet.hidden=true;document.documentElement.classList.remove("sp-open");if(lastFocus&&lastFocus.focus)lastFocus.focus();}
function paint(){
 var ds=drugsNow(),A=ds.filter(function(x){return x.n===cmpA;})[0],B=ds.filter(function(x){return x.n===cmpB;})[0];if(!A||!B)return;
 sheet.innerHTML='<div class="cmp-card"><div class="cmp-head"><h2 id="cmpT">Compare spectra</h2><button type="button" class="cmp-x" data-x aria-label="Close compare">×</button></div>'+
  '<div class="cmp-pick"><label><span class="k ka"></span><span class="sr">Inner ring</span><select name="a">'+options(cmpA)+'</select></label>'+
  '<label><span class="k kb"></span><span class="sr">Outer ring</span><select name="b">'+options(cmpB)+'</select></label></div>'+
  '<div class="cmp-body"><div class="cmp-stage"></div><div class="cmp-lists"></div></div>'+
  '<p class="cmp-note">Inner ring: first drug. Outer ring: second drug. Solid = active, striped = conditional, dark = not covered. Open each drug for the conditions and sources.</p></div>';
 var w=drawWheel([{cov:A.cov,r0:70,r1:122},{cov:B.cov,r0:130,r1:176}],{label:"Inner ring "+A.n+", outer ring "+B.n});
 sheet.querySelector(".cmp-stage").appendChild(w.svg);
 var both=[],onlyA=[],onlyB=[],neither=[];
 orgsNow().forEach(function(o){var x=!!A.cov[o.id],y=!!B.cov[o.id];(x&&y?both:x?onlyA:y?onlyB:neither).push(o);});
 function li(o,cov){var s=status(cov[o.id]);return '<li><i style="--fc:var('+FAM[o.f].c+')" class="dot '+s+'"></i>'+escHtml(shortLabel(o))+(s==="lim"?' <em>conditional</em>':'')+'</li>';}
 function block(t,arr,cov){return '<section><h3>'+escHtml(t)+' <span>'+arr.length+'</span></h3>'+(arr.length?'<ul>'+arr.map(function(o){return li(o,cov);}).join("")+'</ul>':'<p>None</p>')+'</section>';}
 sheet.querySelector(".cmp-lists").innerHTML=block("Only "+A.n,onlyA,A.cov)+block("Only "+B.n,onlyB,B.cov)+block("Both",both,A.cov)+block("Neither",neither,A.cov);
}
window.Spectra=window.Spectra||{};window.Spectra.viz={drawWheel:drawWheel,openOrg:openOrg,openDrug:openDrug,status:status};window.Spectra.compare=function(a,b){openCompare(a||curDrug);if(b){cmpB=b;paint();}};
})();
