/* Spectra X — the Spectral Orrery.
   Stars = drugs, placed by principal-component analysis of their coverage vectors (drugs with similar
   spectra sit close together); star size = spectrum breadth. Ring = every organism of the group,
   by family. Beams = coverage (solid active, dashed conditional). Computed live from app.js data;
   it never writes clinical content. API: Spectra.orrery.draw(box, focus, opts) */
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg",uid=0;
function svgEl(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e;}
function tier(v){if(!v)return "off";if(v!==1&&v.p)return "first";if(v!==1&&v.q)return "lim";return "on";}
function wv(v){return !v?0:(v!==1&&v.q&&!v.p)?.5:1;}
function oName(o){try{return grp==="bac"?orgName(o):o.n;}catch(e){return o.n;}}
function shortName(o){return (grp==="bac"&&SHORT[o.id])||o.sh||oName(o);}
function polar(r,a){a=(a-90)*Math.PI/180;return [500+r*Math.cos(a),500+r*Math.sin(a)];}
function arc(r0,r1,a0,a1){var p0=polar(r1,a0),p1=polar(r1,a1),p2=polar(r0,a1),p3=polar(r0,a0),lg=(a1-a0)>180?1:0;
 return "M"+p0[0].toFixed(1)+" "+p0[1].toFixed(1)+"A"+r1+" "+r1+" 0 "+lg+" 1 "+p1[0].toFixed(1)+" "+p1[1].toFixed(1)+"L"+p2[0].toFixed(1)+" "+p2[1].toFixed(1)+"A"+r0+" "+r0+" 0 "+lg+" 0 "+p3[0].toFixed(1)+" "+p3[1].toFixed(1)+"Z";}

/* ---------- layout: organisms on the ring ---------- */
function ringLayout(){
 var fams=[],n=0;famList().forEach(function(f){var os=ORGS().filter(function(o){return o.f===f;});if(os.length){fams.push({f:f,os:os});n+=os.length;}});
 var fg=n>20?4:7,gap=n>20?.9:1.6,per=(360-fams.length*fg)/n,a=fg/2,out=[],fa=[];
 fams.forEach(function(F){var s=a;F.os.forEach(function(o){out.push({o:o,f:F.f,a0:a+gap/2,a1:a+per-gap/2,am:a+per/2});a+=per;});fa.push({f:F.f,a0:s,a1:a});a+=fg;});
 return {orgs:out,fams:fa};
}
/* ---------- layout: drugs as stars (PCA of coverage, then gentle de-overlap) ---------- */
var cache={};
function starLayout(){
 var ds=DATA(),os=ORGS(),key=grp+"|"+ver+"|"+ds.length+"|"+os.length+"|"+ds.map(function(d){return d.n;}).join(",").length;
 if(cache[key])return cache[key];
 var X=ds.map(function(d){return os.map(function(o){return wv(d.cov[o.id]);});}),m=os.length,n=ds.length;
 var mu=[];for(var j=0;j<m;j++){var s=0;for(var i=0;i<n;i++)s+=X[i][j];mu.push(n?s/n:0);}
 var Z=X.map(function(r){return r.map(function(v,j){return v-mu[j];});});
 var C=[];for(var a=0;a<m;a++){C.push([]);for(var b=0;b<m;b++){var t=0;for(var k=0;k<n;k++)t+=Z[k][a]*Z[k][b];C[a].push(t);}}
 function power(M,skip){var v=[];for(var i=0;i<m;i++)v.push(1+((i*7)%5)/10);
  for(var it=0;it<200;it++){var w=[];for(var r=0;r<m;r++){var t=0;for(var c=0;c<m;c++)t+=M[r][c]*v[c];w.push(t);}
   if(skip){var dp=0;for(var q=0;q<m;q++)dp+=w[q]*skip[q];for(var q2=0;q2<m;q2++)w[q2]-=dp*skip[q2];}
   var nm=Math.sqrt(w.reduce(function(s,x){return s+x*x;},0))||1;v=w.map(function(x){return x/nm;});}
  var sm=v.reduce(function(s,x){return s+x;},0);if(sm<0)v=v.map(function(x){return -x;});return v;}
 var e1=power(C,null),e2=power(C,e1);
 var P=Z.map(function(r){var x=0,y=0;for(var j=0;j<m;j++){x+=r[j]*e1[j];y+=r[j]*e2[j];}return [x,y];});
 var rr=P.map(function(p){return Math.sqrt(p[0]*p[0]+p[1]*p[1]);}).sort(function(a,b){return a-b;}),mx=Math.max(1e-9,rr[Math.floor(rr.length*.85)]||rr[rr.length-1]||1);
 var R=255,st=ds.map(function(d,i){var br=os.filter(function(o){return d.cov[o.id];}).length,fc={},top=null;os.forEach(function(o){if(d.cov[o.id])fc[o.f]=(fc[o.f]||0)+wv(d.cov[o.id]);});Object.keys(fc).forEach(function(k){if(!top||fc[k]>fc[top])top=k;});
  var ang=i*2.39996;return {d:d,br:br,fam:top,r:8+15*br/Math.max(1,m),x:500+P[i][0]/mx*R+Math.cos(ang)*.8,y:500+P[i][1]/mx*R+Math.sin(ang)*.8};});
 for(var it=0;it<160;it++){for(var p=0;p<st.length;p++)for(var q=p+1;q<st.length;q++){var A=st[p],B=st[q],dx=B.x-A.x,dy=B.y-A.y,d=Math.sqrt(dx*dx+dy*dy)||.01,min=A.r+B.r+10;
   if(d<min){var push=(min-d)/2,ux=dx/d,uy=dy/d;A.x-=ux*push;A.y-=uy*push;B.x+=ux*push;B.y+=uy*push;}}
  st.forEach(function(S){var dx=S.x-500,dy=S.y-500,d=Math.sqrt(dx*dx+dy*dy);if(d>340){S.x=500+dx/d*340;S.y=500+dy/d*340;}});}
 cache={};cache[key]=st;return st;
}

/* ---------- draw ---------- */
function draw(box,f,opts){
 opts=opts||{};f=f||{};uid++;box.innerHTML="";
 var RL=ringLayout(),ST=starLayout(),byOrg={},byDrug={};RL.orgs.forEach(function(x){byOrg[x.o.id]=x;});ST.forEach(function(s){byDrug[s.d.n]=s;});
 var svg=svgEl("svg",{viewBox:"-70 -70 1140 1140",class:"orr",role:"group"});
 var defs=svgEl("defs",{});svg.appendChild(defs);
 var g0=svgEl("radialGradient",{id:"og"+uid});g0.appendChild(svgEl("stop",{offset:"0","stop-color":"var(--s1)","stop-opacity":".22"}));g0.appendChild(svgEl("stop",{offset:"1","stop-color":"var(--s1)","stop-opacity":"0"}));defs.appendChild(g0);
 RL.fams.forEach(function(F){var pt=svgEl("pattern",{id:"op"+uid+F.f,width:"7",height:"7",patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"});
  pt.appendChild(svgEl("rect",{width:"7",height:"7",fill:"var(--wheel-off)"}));pt.appendChild(svgEl("rect",{width:"3",height:"7",fill:"var("+FAM[F.f].c+")"}));defs.appendChild(pt);});
 svg.appendChild(svgEl("circle",{cx:500,cy:500,r:360,fill:"url(#og"+uid+")"}));
 [120,240,360].forEach(function(r){svg.appendChild(svgEl("circle",{cx:500,cy:500,r:r,class:"orr-grid"}));});

 /* what is lit */
 var D=[].concat(f.drug?[f.drug]:[],f.a?[f.a,f.b]:[],f.drugs||[],f.twins||[]).filter(function(n){return byDrug[n];});
 var Os=[].concat(f.org?[f.org]:[],f.orgs||[]).filter(function(id){return byOrg[id];});
 var main=f.drug||f.a||(f.drugs&&f.drugs[0])||null,lit={},covBy={};
 if(main&&byDrug[main]){var md=byDrug[main].d;RL.orgs.forEach(function(x){covBy[x.o.id]=tier(md.cov[x.o.id]);});}
 if(f.org&&!f.drug)ST.forEach(function(s){if(s.d.cov[f.org])lit[s.d.n]=tier(s.d.cov[f.org]);});
 if(f.orgs&&f.orgs.length)ST.forEach(function(s){if(Os.every(function(id){return s.d.cov[id];}))lit[s.d.n]="first";});
 var mode=f.a?"compare":f.twins?"similar":f.orgs?"cover":f.gaps?"gaps":f.org&&f.drug?"coverage":f.org?"organism":main?"drug":"idle";
 svg.classList.add("m-"+mode);

 /* ring */
 var gR=svgEl("g",{class:"orr-ring"});svg.appendChild(gR);
 RL.orgs.forEach(function(x){
  var st=mode==="idle"?"idle":mode==="organism"||mode==="cover"?(Os.indexOf(x.o.id)>-1?"sel":"dim"):(f.a?"cmp":(covBy[x.o.id]||"off"));
  if(mode==="gaps")st=covBy[x.o.id]==="off"?"gap":"dim";
  var fill=st==="lim"?"url(#op"+uid+x.f+")":(st==="off"||st==="dim"||st==="gap")?"var(--wheel-off)":"var("+FAM[x.f].c+")";
  if(f.a){var A=byDrug[f.a],B=byDrug[f.b],ta=A?tier(A.d.cov[x.o.id]):"off",tb=B?tier(B.d.cov[x.o.id]):"off";st=(ta!=="off"&&tb!=="off")?"both":ta!=="off"?"onlyA":tb!=="off"?"onlyB":"off";fill=st==="off"?"var(--wheel-off)":"var("+FAM[x.f].c+")";}
  var p=svgEl("path",{d:arc(392,452,x.a0,x.a1),class:"orr-sec st-"+st,"data-o":x.o.id,fill:fill,tabindex:"-1",role:"button","aria-label":oName(x.o)+" ("+FAM[x.f].name+")"});
  if(Os.indexOf(x.o.id)>-1||(f.org===x.o.id))p.classList.add("hl");
  gR.appendChild(p);
 });
 RL.fams.forEach(function(F){var a=svgEl("path",{d:arc(462,468,F.a0+.6,F.a1-.6),class:"orr-fam",fill:"var("+FAM[F.f].c+")"});gR.appendChild(a);});

 /* beams */
 var gB=svgEl("g",{class:"orr-beams"});svg.appendChild(gB);
 function beam(s,x,t,cls){var p=polar(388,x.am),cx=(s.x+p[0])/2+(500-(s.x+p[0])/2)*.45,cy=(s.y+p[1])/2+(500-(s.y+p[1])/2)*.45;
  var b=svgEl("path",{d:"M"+s.x.toFixed(1)+" "+s.y.toFixed(1)+"Q"+cx.toFixed(1)+" "+cy.toFixed(1)+" "+p[0].toFixed(1)+" "+p[1].toFixed(1),class:"orr-beam b-"+t+(cls?" "+cls:""),stroke:"var("+FAM[x.f].c+")"});
  b.style.setProperty("--d",(gB.childNodes.length*14)+"ms");gB.appendChild(b);}
 if(mode==="drug"||mode==="coverage"||mode==="gaps"){var s=byDrug[main];if(s)RL.orgs.forEach(function(x){var t=tier(s.d.cov[x.o.id]);if(t!=="off"&&(mode!=="coverage"||x.o.id===f.org||true))beam(s,x,t,mode==="coverage"&&x.o.id!==f.org?"faint":"");});}
 if(mode==="compare")[f.a,f.b].forEach(function(n,k){var s=byDrug[n];if(s)RL.orgs.forEach(function(x){var t=tier(s.d.cov[x.o.id]);if(t!=="off")beam(s,x,t,k?"bB":"bA");});});
 if(mode==="organism"){var x=byOrg[f.org];if(x)ST.forEach(function(s){if(lit[s.d.n])beam(s,x,lit[s.d.n]==="first"?"on":lit[s.d.n],(f.drugs&&f.drugs.indexOf(s.d.n)>-1)||!f.drugs?"":"faint");});}
 if(mode==="cover"){(f.drugs||[]).forEach(function(n){var s=byDrug[n];if(s)Os.forEach(function(id){var t=tier(s.d.cov[id]);if(t!=="off")beam(s,byOrg[id],t,"");});});}
 if(mode==="similar"){var c=byDrug[f.drug];if(c)(f.twins||[]).forEach(function(n){var s=byDrug[n];if(s){var l=svgEl("line",{x1:c.x,y1:c.y,x2:s.x,y2:s.y,class:"orr-link"});gB.appendChild(l);}});}

 /* stars */
 var gS=svgEl("g",{class:"orr-stars"});svg.appendChild(gS);var nodes=[];
 ST.forEach(function(s,i){
  var cls="orr-star",n=s.d.n;
  if(mode!=="idle"){if(D.indexOf(n)>-1||lit[n])cls+=" on";else cls+=" dim";}
  if(n===main||n===f.a)cls+=" main";if(n===f.b)cls+=" mainB";if(lit[n]==="first"||(f.orgs&&lit[n]))cls+=" first";if(lit[n]==="lim")cls+=" lim";
  var g=svgEl("g",{class:cls,transform:"translate("+s.x.toFixed(1)+" "+s.y.toFixed(1)+")",tabindex:i===0?"0":"-1",role:"button","data-d":n,"aria-label":n+" ("+s.d.c+"): covers "+s.br+" of "+ORGS().length});
  g.style.setProperty("--d",(i*17)+"ms");g.style.setProperty("--tw",((i*37)%50)/10+"s");
  g.appendChild(svgEl("circle",{r:(s.r+9).toFixed(1),class:"orr-glow"}));var cc=svgEl("circle",{r:s.r.toFixed(1),class:"orr-core"});if(s.fam&&FAM[s.fam])cc.style.setProperty("--fc","var("+FAM[s.fam].c+")");g.appendChild(cc);
  gS.appendChild(g);nodes.push(g);
 });
 /* labels: focused stars and selected organisms */
 var gL=svgEl("g",{class:"orr-labels","aria-hidden":"true"});svg.appendChild(gL);
 var placed=[];function label(x,y,t,cls,anchor){if(cls!=="org"&&placed.some(function(q){return Math.abs(q[1]-y)<30&&Math.abs(q[0]-x)<170;}))return;placed.push([x,y]);var e=svgEl("text",{x:x.toFixed(1),y:y.toFixed(1),class:"orr-lab "+(cls||""),"text-anchor":anchor||"middle"});e.textContent=t;gL.appendChild(e);}
 var labD=[].concat(D);if(mode==="organism"||mode==="cover")ST.slice().sort(function(a,b){return (lit[a.d.n]==="first"?0:1)-(lit[b.d.n]==="first"?0:1)||a.br-b.br;}).forEach(function(s){if(lit[s.d.n]&&labD.length<5&&labD.indexOf(s.d.n)<0)labD.push(s.d.n);});
 labD.slice(0,8).forEach(function(n){var s=byDrug[n];if(s){var t=n.length>26?n.slice(0,24)+"…":n;label(s.x,s.y-s.r-12,t,n===main||n===f.a||n===f.b?"main":"");}});
 function olab(x){var p=polar(372,x.am),side=p[0]>520?"end":p[0]<480?"start":"middle",t=shortName(x.o);t=t.length>22?t.slice(0,20)+"…":t;label(p[0],p[1]+(p[1]>500?-4:20),t,"org",side);}
 Os.forEach(function(id){if(byOrg[id])olab(byOrg[id]);});
 if(mode==="coverage"&&byOrg[f.org])olab(byOrg[f.org]);
 box.appendChild(svg);svg.setAttribute("aria-label",opts.label||"Spectral orrery");
 /* interaction: tap a star or a sector to ask about it; arrows move between stars */
 if(opts.interactive!==false){
  svg.addEventListener("click",function(e){var t=e.target.closest?e.target.closest("[data-d],[data-o]"):null;if(!t)return;
   if(t.getAttribute("data-d"))opts.onDrug&&opts.onDrug(t.getAttribute("data-d"));else opts.onOrg&&opts.onOrg(t.getAttribute("data-o"));});
  svg.addEventListener("keydown",function(e){var i=nodes.indexOf(document.activeElement);if(i<0)return;var j=-1;
   if(e.key==="ArrowRight"||e.key==="ArrowDown")j=(i+1)%nodes.length;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")j=(i-1+nodes.length)%nodes.length;
   else if(e.key==="Enter"||e.key===" "){e.preventDefault();opts.onDrug&&opts.onDrug(nodes[i].getAttribute("data-d"));return;}
   if(j>=0){e.preventDefault();nodes.forEach(function(n){n.setAttribute("tabindex","-1");});nodes[j].setAttribute("tabindex","0");nodes[j].focus();opts.onPeek&&opts.onPeek(nodes[j].getAttribute("data-d"));}});
  if(opts.onPeek){svg.addEventListener("mouseover",function(e){var t=e.target.closest?e.target.closest("[data-d],[data-o]"):null;if(t)opts.onPeek(t.getAttribute("data-d"),t.getAttribute("data-o"));});
   svg.addEventListener("mouseleave",function(){opts.onPeek(null);});}
 }
 return {svg:svg,mode:mode,stars:ST,ring:RL};
}
window.Spectra=window.Spectra||{};window.Spectra.orrery={draw:draw,layout:starLayout};
})();
