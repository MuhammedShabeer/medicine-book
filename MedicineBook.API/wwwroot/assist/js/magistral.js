/* Hulool Assist — Magistral module (extemporaneous preparation; the bench. assistant).
   Data: Extemporaneous Preparation Handbook, 4th ed. (2024), 181 monographs (window.MAGISTRAL_DATA).
   Quantities, stabilities and storage are always read from the monograph, never generated.
   Answers render into the shared conversation (#askOut) with bench's card anatomy and colour codes. */
(function(){
"use strict";
var D=window.MAGISTRAL_DATA||[];
function $(s,r){return (r||document).querySelector(s);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function nice(s){return s.toLowerCase().replace(/\b([a-z])/g,function(c){return c.toUpperCase();}).replace(/\bMl\b/g,"mL").replace(/\bMg\b/g,"mg").replace(/\bMcg\b/g,"mcg").replace(/\bMeq\b/gi,"mEq").replace(/\b(Of|In|With|And)\b/g,function(m){return m.toLowerCase();});}
function split(t){var m=t.match(/^(.*?)\s+(\d[\d.\/]*\s*(?:MG|MCG|mEq|M|%|G)[^ ]*(?:\/ML)?.*)$/i);return m?{n:nice(m[1]),s:nice(m[2])}:{n:nice(t),s:""};}
function fmt(n){var r=Math.abs(n)>=100?n.toFixed(0):Math.abs(n)>=10?n.toFixed(1):n.toFixed(2);return String(+r);}
function track(n,p){try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.track)Spectra.analytics.track(n,p||{});}catch(e){}}
function reduced(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
var FAM=function(f){return {Suspension:"Suspension",Solution:"Solution","Topical solution":"Solution",Syrup:"Syrup",Elixir:"Syrup",Mixture:"Syrup",Mouthwash:"Mouthwash","Ear drop":"Drops","Eye drop":"Drops",Nasal:"Drops",Ointment:"Semisolid",Emollient:"Semisolid",Lotion:"Semisolid"}[f]||"Other";};
/* bench colour codes per formulation family: [tint, strong] */
var FC={Suspension:["#e9efff","#2f5bff"],Solution:["#dff7ef","#00916e"],Syrup:["#fff0dc","#c56a00"],Mouthwash:["#ffe5f0","#d1306f"],Drops:["#ece6ff","#6a3df0"],Semisolid:["#f4f9d0","#6b7d00"],Other:["#eeeeee","#444444"]};

/* ---------- knowledge helpers (as in bench.) ---------- */
function key(o){return split(o.t).n.toLowerCase();}
function first(o){return key(o).split(/[\s\/(]/)[0];}
function shortest(o){var ds=[],re=/(\d+)\s*(hours?|days?|weeks?|months?)/gi,m;while((m=re.exec(String(o.stab)))){var n=+m[1],u=m[2].toLowerCase();ds.push(u.indexOf("hour")===0?n/24:u.indexOf("week")===0?n*7:u.indexOf("month")===0?n*30:n);}return ds.length?Math.min.apply(null,ds):(o.d||0);}
function cold(o){return o.fr&&!/do not refrig/i.test(o.st);}
function lifeTxt(o){return o.d<2&&/hour/i.test(o.stab)?"24 h":(o.d||"—")+" days";}
function lev(a,b){var m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;var d=[];for(var i=0;i<=m;i++){d.push([i]);}for(var j=1;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function variants(o){var k=first(o);if(k.length<4)return [];return D.filter(function(b){return b.id!==o.id&&first(b)===k&&!/^(sodium|potassium|isopropyl|acetic|magic|leukemic|chlorhexidine|hydrogen|lugol)/.test(k);});}

/* ---------- intent parser (as in bench.) ---------- */
var STOP={};("show me the a an of for to and with in on is are can i we you how what which make prepare give need get please list all any my this that it its do does should could would why when about tell compare difference between vs versus formula steps procedure label expiry discard bud beyond use date scale batch volume ml days day over more than at least fridge refrigerated refrigerate room temperature temp oral topical external suspension suspensions syrup syrups solution solutions mouthwash drops drop ointment contains containing using without new other formulas options strength strengths alternative alternatives storage store stability shelf life double half triple "+
 "cover covers covered coverage against bug bugs drug drugs organism organisms narrowest broadest similar miss misses gaps restricted restriction infusion iv").split(" ").forEach(function(w){STOP[w]=1;});
var NAMES=null;function names(){if(!NAMES){var s={};D.forEach(function(o){s[first(o)]=1;});NAMES=Object.keys(s);}return NAMES;}
function parse(text){
 var t=" "+String(text).toLowerCase().replace(/[“”"]/g," ")+" ",it={raw:text},m;
 m=t.match(/(\d+(?:\.\d+)?)\s*(ml|l|litre|liter)\b/);if(m)it.vol=+m[1]*(/^l/.test(m[2])?1000:1);
 else if((m=t.match(/\b(?:make it|to|scale(?: to)?)\s+(\d{2,4})\b/)))it.vol=+m[1];
 m=t.match(/\b(\d+(?:\.\d+)?)\s*(?:x|×|times)\b/)||t.match(/\b(?:x|×)\s*(\d+(?:\.\d+)?)\b/);if(m)it.mult=+m[1];
 if(/\bdouble\b/.test(t))it.mult=2;if(/\bhalf\b/.test(t))it.mult=.5;if(/\btriple\b/.test(t))it.mult=3;
 if(/\b(steps?|procedure|method|how (?:do i |to )?(?:make|prepare|compound)|walk me|guide)\b/.test(t))it.act="steps";
 if(/\b(label|expir\w*|discard|bud|beyond[- ]use|use by)\b/.test(t))it.act="label";
 if(/\b(compare|difference|differences|versus|other (?:formulas?|strengths?|options?)|which (?:formula|one))\b/.test(t))it.act="compare";
 if(/\b(fridge|refrigerat\w*|cold chain|2\s*-\s*8)\b/.test(t))it.fr=1;
 if(/\broom temp/.test(t))it.rt=1;
 if(/\boral\b/.test(t))it.part="A";if(/\b(topical|external)\b/.test(t))it.part="B";
 var fm={suspension:"Suspension",solution:"Solution",syrup:"Syrup",elixir:"Syrup",mouthwash:"Mouthwash",drop:"Drops",ointment:"Semisolid"};
 for(var k in fm)if(new RegExp("\\b"+k+"s?\\b").test(t))it.fam=fm[k];
 m=t.match(/(?:over|>|more than|at least|longer than|≥)\s*(\d+)\s*(?:d\b|days?)/);if(m)it.life=+m[1];
 m=t.match(/\b(?:contains?|containing|using|made with)\s+([a-z][a-z0-9\-]*(?:[\s-][a-z0-9]+)?)/);if(m&&!/^(the|a|it|this)\b/.test(m[1]))it.ing=m[1].replace(/\s+(suspension|syrup|solution|in|and).*$/,"");
 m=t.match(/(\d+(?:\.\d+)?)\s*(mg|mcg|meq|%)\b/);if(m)it.str=m[1];
 var words=t.replace(/[^a-z0-9\s\-®]/g," ").split(/\s+/).filter(function(w){return w.length>=3&&!STOP[w];});
 var N=names(),hits=[],fixes=[];
 words.forEach(function(w){
  var ex=N.filter(function(n){return n===w||(w.length>=5&&n.indexOf(w)===0);});
  if(!ex.length&&w.length>=6){var c=N.map(function(n){return [n,lev(w,n)];}).filter(function(x){return x[1]<=2;}).sort(function(a,b){return a[1]-b[1];});if(c.length){ex=[c[0][0]];fixes.push([w,c[0][0]]);}}
  hits.push.apply(hits,ex);});
 var cands=D.filter(function(o){return hits.indexOf(first(o))>-1;});
 if(cands.length){var sec=words.filter(function(w){return hits.indexOf(w)<0;}),ref=cands.filter(function(o){return sec.some(function(w){return key(o).indexOf(w)>-1;});});if(ref.length)cands=ref;}
 if(it.str&&cands.length){var s=cands.filter(function(o){return new RegExp("\\b"+it.str.replace(".","\\.")+"\\s*(mg|mcg|meq|%)","i").test(o.t);});if(s.length)cands=s;}
 if(it.fam&&cands.length>1){var s2=cands.filter(function(o){return FAM(o.fm)===it.fam;});if(s2.length)cands=s2;}
 if(it.ing&&cands.length&&/^(ora|methyl|simple|glycer|syrup|water)/.test(it.ing)){var s3=cands.filter(function(o){return o.f.some(function(f){return f[0].toLowerCase().replace(/[\s-]/g,"").indexOf(it.ing.replace(/[\s-]/g,""))>-1;});});if(s3.length){cands=s3;it.ingUsed=1;}}
 it.cands=cands;it.fixes=fixes;it.filter=!!(it.fam||it.fr||it.rt||it.part||it.life||(it.ing&&!it.ingUsed));
 return it;
}
function filterList(it){
 return D.filter(function(o){return (!it.fam||FAM(o.fm)===it.fam)&&(!it.fr||cold(o))&&(!it.rt||o.rt)&&(!it.part||o.p===it.part)&&(!it.life||(o.d||0)>=it.life)&&(!it.ing||o.f.some(function(f){return f[0].toLowerCase().replace(/[\s-]/g,"").indexOf(it.ing.replace(/[\s-]/g,""))>-1;}));});
}

/* ---------- conversation primitives (shared thread) ---------- */
var out=null,ctx=null;
function article(q){out=out||document.getElementById("askOut");
 var art=document.createElement("article");art.className="qa mg";var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";a.innerHTML='<span class="qa-av" aria-hidden="true"></span><div class="qa-body"><p class="as-badge m-magistral"><i></i>Magistral · Extemporaneous compounding</p></div>';art.appendChild(a);
 out.hidden=false;out.appendChild(art);return {art:art,body:a.querySelector(".qa-body")};}
function say(body,html){var p=document.createElement("div");p.className="bk-txt mg-txt";p.innerHTML=html;body.appendChild(p);return p;}
function follow(body,items){var f=document.createElement("div");f.className="bk-fu";items.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;b.setAttribute("data-q",x);f.appendChild(b);});body.appendChild(f);}
function head(o){var sp=split(o.t),c=FC[FAM(o.fm)];
 return '<div class="mg-ch"><div class="mg-fdot" style="--ft:'+c[0]+';--fs:'+c[1]+'">'+esc(sp.n.slice(0,2))+'</div><div class="mg-ct"><h3>'+esc(sp.n)+'</h3><div class="mg-s">'+esc(sp.s||o.fm)+'</div>'+
 '<div class="mg-pills"><span class="mg-pl">'+esc(o.fm)+'</span><span class="mg-pl ok">◷ '+esc(lifeTxt(o))+'</span><span class="mg-pl '+(cold(o)?"cold":"warm")+'">'+(cold(o)?"❄ Refrigerate":"☀ "+(/do not refrig/i.test(o.st)?"Do not refrigerate":"Room temp"))+'</span><span class="mg-pl">'+(o.pg?'Handbook p.'+o.pg:esc(o.src||'Local formula'))+'</span>'+(o.nt?'<span class="mg-pl warn">⚠ Note</span>':'')+'</div></div></div>';}
function card(body){var c=document.createElement("div");c.className="mg-card";body.appendChild(c);return c;}
function decor(s){var x=esc(s);x=x.replace(/\b(\d+(?:\.\d+)?\s?(?:mL|ml|ML|mg|MG|g|gm|GM|liter|minutes?|min|hours?|%))/g,'<span class="q">$1</span>');x=x.replace(/\b(Crush|Triturate|triturate|Levigate|levigate|Dissolve|dissolve|Transfer|transfer|Measure|measure|Weigh|weigh|Mix|mix|Add|add|Shake|shake|Filter|filter|Stir|stir|Dilute|dilute|Prepare|prepare|Rinse|rinse|Reconstitute|reconstitute)\b/g,'<span class="v">$1</span>');return x;}
function copyText(t){
 function fb(){try{var a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();var ok=document.execCommand("copy");a.remove();toast(ok?"Copied":"Copy blocked by the browser");}catch(e){toast("Copy blocked by the browser");}}
 try{if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(function(){toast("Copied");},fb);else fb();}catch(e){fb();}}
function toast(m){var t=document.getElementById("bkToast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("on");},1700);}

/* ---------- cards ---------- */
function scaledRows(o,f){var warn=false;var rows=o.f.map(function(r){var raw=String(r[1]),num=parseFloat(raw.replace(/[^\d.]/g,"")),qs=/q\.?s/i.test(raw),a=raw,w=false;
  if(!isNaN(num)){var v=num*f;a=(qs?"q.s. ":"")+fmt(v);w=/^(TAB|CAP|VIAL|AMP)/i.test(r[2]||"")&&Math.abs(v-Math.round(v))>.01;if(w)warn=true;}
  return {name:nice(r[0]),amt:a,unit:(r[2]||"").toLowerCase(),base:(f!==1&&!isNaN(num))?raw:null,w:w};});return {rows:rows,warn:warn};}
function prepCard(body,o,vol){
 var c=card(body),target=vol&&o.v?vol:o.v||null;
 function draw(){var f=target&&o.v?target/o.v:1,S=scaledRows(o,f);
  c.innerHTML=head(o)+'<div class="mg-cb">'+(o.v?'<div class="mg-volrow"><div class="mg-step"><button type="button" data-d="-" aria-label="Decrease volume">−</button><input class="mg-v" inputmode="decimal" aria-label="Batch volume in mL" value="'+fmt(target)+'"><span>mL</span><button type="button" data-d="+" aria-label="Increase volume">+</button></div><div class="mg-pre">'+[.5,1,2,3].map(function(m){return '<button type="button" data-m="'+m+'" class="'+(Math.abs(f-m)<.001?"on":"")+'">'+m+'×</button>';}).join("")+'</div></div>':'')+
  '<table class="mg-f"><tbody>'+S.rows.map(function(r){return '<tr><td>'+esc(r.name)+'</td><td class="q'+(r.w?" w":"")+'">'+esc(r.amt)+'<small>'+esc(r.unit)+'</small>'+(r.base?'<span class="o">base '+esc(r.base)+'</span>':'')+'</td></tr>';}).join("")+'</tbody></table>'+
  (S.warn?'<div class="mg-flag">⚠ This batch needs a fractional tablet or capsule count. Choose a volume that gives whole units (try the 1×, 2× or 3× presets); the concentration must stay as labelled.</div>':'')+
  (o.nt?'<div class="mg-flag x">⚠ '+esc(o.nt)+'</div>':'')+'<p class="mg-ref">Ref: '+esc(o.ref.slice(0,160))+(o.ref.length>160?"…":"")+'</p></div>'+
  '<div class="mg-cf"><button type="button" class="p" data-a="steps">▶ Start procedure</button><button type="button" data-a="label">🏷 Label &amp; expiry</button>'+(variants(o).length?'<button type="button" data-a="compare">⇄ Other formulas ('+variants(o).length+')</button>':'')+'<button type="button" data-a="copy">Copy</button></div>';
 }
 c.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.d){var st=o.v>=100?10:5;target=Math.max(st,(target||o.v)+(b.dataset.d==="+"?st:-st));if(ctx&&ctx.o===o)ctx.vol=target;draw();return;}
  if(b.dataset.m){target=o.v*+b.dataset.m;if(ctx&&ctx.o===o)ctx.vol=target;draw();return;}
  var a=b.dataset.a;if(!a)return;
  if(a==="copy"){var f=target&&o.v?target/o.v:1;copyText(o.t+"\n"+scaledRows(o,f).rows.map(function(r){return "- "+r.name+": "+r.amt+" "+r.unit;}).join("\n")+"\nShelf life: "+o.stab+"\nStorage: "+o.st+"\nSource: Extemporaneous Preparation Handbook, 4th ed. (2024), p."+o.pg);track("magistral_copy",{id:o.id});return;}
  ctx={o:o,vol:target};window.Assist.ask(a==="steps"?"Walk me through the steps":a==="label"?"Make the label":"Compare the other formulas");});
 c.addEventListener("change",function(e){if(e.target.classList.contains("mg-v")){var v=parseFloat(e.target.value);if(v>0){target=v;if(ctx&&ctx.o===o)ctx.vol=v;draw();}}});
 draw();
}
function stepsCard(body,o){
 var c=card(body),done={},n=0;
 function draw(){n=Object.keys(done).length;
  c.innerHTML=head(o)+'<div class="mg-cb"><div class="mg-prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+o.s.length+'" aria-valuenow="'+n+'"><i style="width:'+(n/o.s.length*100)+'%"></i></div><p class="mg-pc">'+n+'/'+o.s.length+' confirmed · tap a step when done</p>'+
  o.s.map(function(s,i){return '<button type="button" class="mg-chk'+(done[i]?" d":"")+'" data-i="'+i+'" aria-pressed="'+(done[i]?"true":"false")+'"><span class="bx">'+(done[i]?"✓":i+1)+'</span><span class="tx">'+decor(s)+'</span></button>';}).join("")+
  (n===o.s.length?'<div class="mg-exp"><small>Complete</small><b>Bottled. Label and verify.</b><span>Storage: '+esc(o.st)+'</span></div>':'')+'</div>';}
 c.addEventListener("click",function(e){var b=e.target.closest(".mg-chk");if(!b)return;var i=+b.dataset.i;if(done[i])delete done[i];else done[i]=1;draw();if(Object.keys(done).length===o.s.length){toast("Procedure complete");track("magistral_procedure_complete",{id:o.id});}var nb=c.querySelector('.mg-chk[data-i="'+i+'"]');if(nb)nb.focus();});
 draw();
}
function labelCard(body,o,vol){
 var c=card(body),now=new Date(),p=function(x){return String(x).padStart(2,"0");},lot="EXT-"+String(now.getFullYear()).slice(2)+p(now.getMonth()+1)+p(now.getDate())+"-"+String(o.id).padStart(3,"0");
 c.innerHTML=head(o)+'<div class="mg-cb"><div class="mg-lgrid"><div><div class="mg-fld"><label>Compounded</label><input type="datetime-local" class="mg-bd" value="'+now.getFullYear()+"-"+p(now.getMonth()+1)+"-"+p(now.getDate())+"T"+p(now.getHours())+":"+p(now.getMinutes())+'"></div>'+
  '<div class="mg-fld"><label>Lot</label><input class="mg-lot" value="'+lot+'"></div><div class="mg-fld"><label>Patient / MRN (optional, printed only, never stored)</label><input class="mg-pt" placeholder="—" autocomplete="off"></div><div class="mg-exp mg-expd"></div></div><div class="mg-lbl"></div></div></div>'+
  '<div class="mg-cf"><button type="button" class="p" data-a="cpl">Copy label text</button></div>';
 function upd(){var st=new Date(c.querySelector(".mg-bd").value||Date.now()),days=shortest(o),end=new Date(st.getTime()+days*864e5),left=end-Date.now();
  function f(d){return d.toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"})+(days<2?" "+d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"");}
  var ex=c.querySelector(".mg-expd");ex.className="mg-exp mg-expd"+(left<0?" x":"");ex.innerHTML='<small>Discard after</small><b>'+f(end)+'</b><span>'+(days<1?Math.round(days*24)+" h":days+" days")+" after compounding · "+(left<0?"expired":Math.floor(left/864e5)+" d "+Math.floor(left%864e5/36e5)+" h left")+'</span>';
  var a=(o.ax+" "+o.st).toLowerCase(),aux=[];if(/shake/.test(a))aux.push(["Shake well",""]);if(cold(o))aux.push(["Refrigerate","c"]);if(/do not refrig/.test(a))aux.push(["Do not refrigerate","y"]);if(/light/.test(a))aux.push(["Protect from light","y"]);if(/external/.test(a))aux.push(["External use only","y"]);
  var sp=split(o.t),pt=c.querySelector(".mg-pt").value;
  c.querySelector(".mg-lbl").innerHTML='<h4>'+esc(sp.n)+" "+esc(sp.s)+'</h4><div class="r"><span>Volume</span><b>'+(vol||o.v?fmt(vol||o.v)+" mL":"—")+'</b><span>Lot</span><b>'+esc(c.querySelector(".mg-lot").value)+'</b>'+(pt?'<span>Patient</span><b>'+esc(pt)+'</b>':'')+'<span>Prepared</span><b>'+f(st)+'</b><span>Discard</span><b class="red">'+f(end)+'</b><span>Storage</span><b>'+esc(o.st)+'</b></div><div class="ax">'+aux.map(function(x){return '<em class="'+x[1]+'">'+x[0]+'</em>';}).join("")+'</div>';}
 c.addEventListener("input",upd);
 c.addEventListener("click",function(e){var b=e.target.closest('[data-a="cpl"]');if(b){copyText(c.querySelector(".mg-lbl").innerText);track("magistral_label_copy",{id:o.id});}});
 upd();
}
function listCard(body,arr,limit){
 limit=limit||12;var c=card(body);c.classList.add("mg-listc");
 c.innerHTML=arr.slice(0,limit).map(function(o){var sp=split(o.t);return '<button type="button" class="mg-row" data-id="'+o.id+'"><i style="background:'+FC[FAM(o.fm)][1]+'"></i><span>'+esc(sp.n)+' <span class="s2">'+esc(sp.s)+'</span></span><span class="m">'+esc(lifeTxt(o))+" · "+(cold(o)?"❄":"☀")+'</span></button>';}).join("")+(arr.length>limit?'<button type="button" class="mg-more">+ '+(arr.length-limit)+' more: show all</button>':'');
 c.addEventListener("click",function(e){var r=e.target.closest(".mg-row");if(r){open(+r.dataset.id);return;}if(e.target.closest(".mg-more")){c.remove();listCard(body,arr,999);}});
}
function compareCard(body,arr){
 var c=card(body),best=Math.max.apply(null,arr.map(function(o){return o.d||0;}));
 function row(lab,fn,hl){return '<tr><th scope="row">'+lab+'</th>'+arr.map(function(o){return '<td class="'+(hl&&hl(o)?"best":"")+'">'+fn(o)+'</td>';}).join("")+'</tr>';}
 c.innerHTML='<div class="mg-cmp"><table><thead><tr><th></th>'+arr.map(function(o){var sp=split(o.t);return '<td><b>'+esc(sp.s||o.fm)+'</b><br><span class="pg">'+(o.pg?'Handbook p.'+o.pg:esc(o.src||'Local formula'))+'</span></td>';}).join("")+'</tr></thead><tbody>'+
  row("Components",function(o){return esc(o.f.map(function(f){return nice(f[0]);}).join(" · "));})+row("Shelf life",function(o){return esc(o.stab);},function(o){return (o.d||0)===best&&arr.length>1;})+row("Storage",function(o){return esc(o.st);})+row("Steps",function(o){return o.s.length;})+row("Base batch",function(o){return o.v?fmt(o.v)+" mL":"—";})+
  '<tr><th></th>'+arr.map(function(o){return '<td><button type="button" class="mg-open" data-id="'+o.id+'">Open</button></td>';}).join("")+'</tr></tbody></table></div>';
 c.addEventListener("click",function(e){var b=e.target.closest("[data-id]");if(b)open(+b.dataset.id);});
}

/* ---------- conversation logic (as in bench.) ---------- */
function title(o){var sp=split(o.t);return (sp.n+" "+sp.s).trim();}
function done(info){track("magistral_ask",{q:info.matched?String(info.q).slice(0,80):null,qlen:String(info.q).length,intent:info.intent,id:info.o?info.o.id:null,n:info.n||null});
 document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"magistral",intent:info.intent,title:info.o?title(info.o):null,o:info.o||null,art:info.art}}));
 try{info.art.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"});}catch(e){}}
function respondPrep(A,o,vol){ctx={o:o,vol:vol||null};var sp=split(o.t),vv=variants(o);
 say(A.body,'<p><b>'+esc(sp.n)+" "+esc(sp.s)+'</b>: '+(o.v?"standard batch <b>"+fmt(o.v)+" mL</b>":"fixed formula")+", stable for <b>"+esc(o.stab)+"</b>; storage: <b>"+esc(o.st.replace(/\.$/,""))+"</b>."+(vol&&o.v?" Scaled to <b>"+fmt(vol)+" mL</b> (×"+fmt(vol/o.v)+").":"")+(vv.length?" The handbook has "+vv.length+" other formula"+(vv.length>1?"s":"")+" for "+esc(sp.n.toLowerCase())+".":"")+'</p>');
 prepCard(A.body,o,vol);follow(A.body,["Walk me through the steps","Make the label"].concat(vv.length?["Compare the other formulas"]:[]).concat(o.v?["Scale to "+fmt(o.v*2)+" mL"]:[]));}
function open(id){var o=D[id];if(!o)return;var A=article(title(o));respondPrep(A,o,null);done({q:title(o),matched:1,intent:"prep",o:o,art:A.art});}
function answer(text,useCtx){
 var it=parse(text),A=article(text),o=null,intent="prep";
 if(it.fixes.length)say(A.body,'<p class="mg-fix">Reading “'+esc(it.fixes[0][0])+'” as <b>'+esc(nice(it.fixes[0][1]))+'</b>.</p>');
 if(it.cands.length===1)o=it.cands[0];
 else if(it.cands.length>1){var uniq={};it.cands.forEach(function(c){uniq[first(c)]=1;});var U=Object.keys(uniq);
  if(it.act==="compare"||(U.length===1&&!it.vol&&!it.mult&&!it.act)){var nm={};it.cands.forEach(function(c){nm[split(c.t).n]=1;});var NM=Object.keys(nm);
   say(A.body,'<p>The handbook has <b>'+it.cands.length+' formulas</b> for '+esc(NM.length<=2?NM.join(" / "):nice(U.join(" / ")))+'. '+(it.cands.length<=4?"Here they are side by side; the longest shelf life is highlighted.":"Tap one to open it.")+'</p>');
   if(it.cands.length<=4)compareCard(A.body,it.cands);else listCard(A.body,it.cands);ctx={o:it.cands[0],vol:null};
   done({q:text,matched:1,intent:"compare",o:it.cands[0],art:A.art,n:it.cands.length});return;}
  o=it.cands[0];}
 if(!o&&!it.filter&&useCtx&&ctx)o=ctx.o;
 if(o){var vol=it.vol||(it.mult&&o.v?o.v*it.mult:null)||(ctx&&ctx.o===o?ctx.vol:null);
  if(it.act==="steps"){ctx={o:o,vol:vol};intent="steps";say(A.body,"<p>Procedure for <b>"+esc(split(o.t).n)+"</b>: "+o.s.length+" steps. Tick each one as you go.</p>");stepsCard(A.body,o);follow(A.body,["Make the label","Show the formula again"]);}
  else if(it.act==="label"){ctx={o:o,vol:vol};intent="label";say(A.body,"<p>Beyond-use date for <b>"+esc(split(o.t).n)+"</b> is <b>"+esc(lifeTxt(o))+"</b> after compounding"+(/&|,/.test(o.stab)?" (the shortest of the temperature-specific periods is applied)":"")+". Adjust the time if it was prepared earlier.</p>");labelCard(A.body,o,vol);}
  else if(it.act==="compare"){intent="compare";var v=[o].concat(variants(o));if(v.length>1){say(A.body,"<p>"+v.length+" formulas for <b>"+esc(split(o.t).n)+"</b>:</p>");compareCard(A.body,v);}else say(A.body,"<p><b>"+esc(split(o.t).n)+"</b> has only one formula in the handbook.</p>");}
  else if(/\b(storage|store|stability|shelf)\b/i.test(text)){ctx={o:o,vol:vol};intent="storage";say(A.body,"<p><b>"+esc(split(o.t).n)+"</b>: stability <b>"+esc(o.stab)+"</b>; storage <b>"+esc(o.st)+"</b>"+(o.ax&&o.ax!==o.st?"; labels: "+esc(o.ax):"")+".</p><p class=\"mg-ref\">Ref: "+esc(o.ref.slice(0,160))+(o.ref.length>160?"…":"")+"</p>");follow(A.body,["Make the label","Walk me through the steps"]);}
  else{if(/^\s*(show the formula again)\s*$/i.test(text))vol=ctx&&ctx.vol;respondPrep(A,o,vol);}
  done({q:text,matched:1,intent:intent,o:o,art:A.art});return;}
 if(it.filter){var L=filterList(it),chips=[it.fam&&it.fam.toLowerCase()+"s",it.fr&&"refrigerated",it.rt&&"room temperature",it.part&&(it.part==="A"?"oral":"external"),it.life&&"≥ "+it.life+" days",it.ing&&"containing "+it.ing].filter(Boolean);
  if(!L.length){say(A.body,"<p>Nothing in the handbook matches <b>"+esc(chips.join(", "))+"</b>.</p>");done({q:text,matched:0,intent:"filter_none",art:A.art});return;}
  say(A.body,"<p>"+L.length+" preparation"+(L.length>1?"s":"")+": "+esc(chips.join(" · "))+". Tap one to open it.</p>");listCard(A.body,L.sort(function(a,c){return a.t.localeCompare(c.t);}));done({q:text,matched:1,intent:"filter",art:A.art,n:L.length});return;}
 say(A.body,"<p>I couldn't match that to a preparation. Try a drug name (e.g. <b>baclofen</b>), a request like <b>fridge syrups</b>, or <b>contains Ora-Plus</b>.</p>");follow(A.body,["Omeprazole 300 mL","Fridge suspensions over 60 days","Contains methylcellulose"]);
 done({q:text,matched:0,intent:"none",art:A.art});
}
/* live preview: preparations matching what is typed (no side effects) */
function preview(text){var it=parse(text);return {cands:it.cands.slice(0,4).map(function(o){return {id:o.id,n:title(o)};}),act:it.act||null,filter:it.filter,vol:it.vol||it.mult||null,fixes:it.fixes};}
window.Magistral={reindex:function(){NAMES=null;},data:D,parse:parse,filterList:filterList,variants:variants,answer:answer,open:open,preview:preview,title:title,split:split,shortest:shortest,lifeTxt:lifeTxt,cold:cold,fam:FAM,
 hasContext:function(){return !!ctx;},context:function(){return ctx;},clear:function(){ctx=null;}};
})();
