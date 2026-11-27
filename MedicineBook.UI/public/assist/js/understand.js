/* Hulool 360° Assist — question understanding for every module.
   Before a question is routed, misspelt medicine, brand, organism and pharmacy words are matched to the names that exist in
   the verified data (Admixa, Spectra, Allergy Check, HMC Restrictions, Enteral Tube, Calculators, Magistral), and everyday
   phrasings are mapped to the words the modules understand. Nothing is invented: a word is only ever replaced by a name or
   term already in the data, every replacement is shown to the user ("Showing results for …"), and the original wording can
   be searched instead. Two equally close names are never chosen between: the user is asked which one was meant. */
(function(){
"use strict";
/* everyday English and clinical words that are never "corrected" */
var STOP=("a an and are as at be been but by can could did do does done for from had has have how i if in into is it its may me might must my no not "+
 "of on or our over please should so than that the their them then there these they this to up us was we were what when where which who whom why will "+
 "with would you your yes ok okay hi hello hey thanks thank tell show give given giving get got need needs want know about any all also other another some "+
 "same more most less least much many very just only one two three four five six seven eight nine ten first second next last before after again "+
 "patient patients pt child children kid kids baby babies infant infants neonate neonates adult adults elderly man woman male female boy girl pregnant pregnancy breastfeeding "+
 "kidney kidneys renal liver hepatic heart blood urine weight height age years year old kg mg mcg ml mls litre liter gram grams unit units hour hours hr hrs min mins minute minutes day days week weeks month months "+
 "dose doses dosing tablet tablets tab tabs capsule capsules cap caps vial vials bag bags drug drugs medicine medicines medication medications med meds "+
 "safe ok fine good bad best better worse worst normal high low new old use used using take taken make made mix mixed mixing time times long short "+
 "which whats what's hows how's isnt isn't cant can't dont don't doesnt doesn't wont won't shouldnt shouldn't im i'm ive i've "+
 "here now today tomorrow yesterday same each every per via instead without within between against under above below near "+
 "miss misses missed missing compare compared comparing comparison versus difference different differ similar like alike gap gaps broad broadest narrow narrowest "+
 "list lists all every show find search look looking help explain mean means meaning recipe recipes guide steps step procedure method way ways "+
 "work works working kill kills treat treats treating treatment therapy option options choice choices first line empirical empiric "+
 "allowed allow okay possible possibly instead swap switch change changed replace replacing stop start continue "+
 "mother father brother sister son daughter wife husband family friend name names bed beds room file mrn kid toddler teen nurse doctor pharmacist ward unit icu picu nicu clinic hospital hmc hgh "+
 "please pls thanks thank sorry quick quickly fast slow slowly urgent right wrong true false sure "+
 "big small large little full half whole part piece water juice milk food feed feeds meal meals empty stomach morning night daily twice").split(/\s+/);
/* pharmacy and module words that misspellings are matched to */
var KEY=("crush crushed crushing crushable split splitting splitted halve halved open opened opening dissolve dissolved disperse dispersed dispersible "+
 "tube tubes feeding nasogastric gastrostomy jejunostomy enteral enterally swallow swallowing chew chewable sublingual "+
 "restricted restriction restrictions formulary approval approved prescribe prescriber prescribing consultant specialist qatari "+
 "cover covers coverage covering organism organisms bacteria bacterial bug bugs infection infections active spectrum susceptible susceptibility resistant resistance "+
 "allergy allergic allergies rash anaphylaxis anaphylactic hives urticaria intolerance reaction cross reactivity alternative alternatives "+
 "alligation calculator calculate calculation clearance creatinine cockcroft gault crcl serum "+
 "dilution dilute diluted diluent diluents reconstitute reconstitution reconstituted stability stable expiry expire expires infusion infuse infused "+
 "rate concentration compatible compatibility incompatible injection injectable intravenous intramuscular subcutaneous bolus push syringe "+
 "suspension solution syrup preparation prepare prepared formula formulation compounding extemporaneous ointment cream lotion drops eye ear "+
 "label labels storage store stored refrigerate refrigerator fridge room temperature protect light shelf "+
 "chemotherapy chemo cytotoxic monoclonal antibody monograph monographs enzyme enzymes replacement lock locks heparin antidote "+
 "pediatric paediatric neonatal maximum minimum loading maintenance").split(/\s+/);
/* everyday phrasings -> the words the modules understand (applied after spelling) */
var PHRASE=[
 [/\blok\b/gi,"lock"],[/\blocks?\s+solution\b/gi,"lock"],
 [/\b(e[\s.-]?coli|e\.\s?coli|escherichia)\b/gi,"E. coli"],
 [/\b(staph(?:ylococcus)?\s+aureus|s\.?\s?aureus)\b/gi,"Staph aureus"],
 [/\bpseudomonas\s+aeruginosa\b/gi,"Pseudomonas"],
 [/\b(smash(?:ed|ing)?|grind(?:ing)?|ground up|pulveri[sz]e[ds]?)\b/gi,"crush"],
 [/\b(cut|break|broken|snap)\s+(?:it\s+|the tablet\s+|them\s+)?(?:in(?:to)?\s+)?(?:half|halves|two)\b/gi,"split"],
 [/\bthrough (?:a |the )?(?:ng|peg|feeding|nasogastric)\s*tube\b/gi,"via feeding tube"],
 [/\b(ngt|ng tube|peg tube|peg-tube|nasogastric tube)\b/gi,"feeding tube"],
 [/\bhow long (?:is it |will it |does it |can it )?(?:good|last|keep|stay(?: good)?|be kept|be stored)\b/gi,"how long is it stable"],
 [/\b(shelf[- ]?life|how long (?:does|will) (\w+) (?:last|keep|stay))\b/gi,function(m,a,b){return b?"how long is "+b+" stable":"stability";}],
 [/\bwhat (?:bugs|organisms|bacteria|germs|infections) (?:does|do|will|can) (.+?) (?:kill|treat|cover|work on|act on)\b/gi,"what does $1 cover"],
 [/\b(does|do|will|can) (.+?) (?:work|act|kill|treat)(?: against| on| for)\b/gi,"$1 $2 cover"],
 [/\b(kidney|renal) function (?:calc\w*|calculator|estimate)\b/gi,"CrCl calculator"],
 [/\bcreatinine clearance\b/gi,"CrCl"],
 [/\b(?:how (?:do|to|should) (?:i |we |you )?)(?:mix|make up|make|prepare|dissolve) (?:an? |the )?(?=(?:iv|inj|vial))/gi,"how to reconstitute "]];
var _V=null;
function words(s){return String(s||"").toLowerCase().match(/[a-z][a-z'-]*[a-z]|[a-z]/g)||[];}
function skel(w){return w.toLowerCase().replace(/ph/g,"f").replace(/th/g,"t").replace(/ck/g,"k").replace(/qu/g,"kw").replace(/c(?=[eiy])/g,"s").replace(/c/g,"k")
 .replace(/z/g,"s").replace(/y/g,"i").replace(/ae|oe/g,"e").replace(/x/g,"ks").replace(/(.)\1+/g,"$1").replace(/e$/,"");}
function dl(a,b,max){var n=a.length,m=b.length;if(Math.abs(n-m)>max)return max+1;var d=[],i,j;for(i=0;i<=n;i++){d[i]=[i];}for(j=0;j<=m;j++)d[0][j]=j;
 for(i=1;i<=n;i++){var lo=max+1;for(j=1;j<=m;j++){var c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);if(d[i][j]<lo)lo=d[i][j];}if(lo>max)return max+1;}return d[n][m];}
function build(){var known={},target={},T=[],freq={};
 function k(w){known[w]=1;}function t(w,disp){if(w.length<4)return;known[w]=1;if(!target[w]){target[w]=disp||w;T.push(w);}}
 function names(s){words(String(s||"").replace(/\b(mg|mcg|ml|iu|units?|g)\b/gi," ")).forEach(function(w){if(!/^(and|with|for|the|oral|tab|tabs|tablet|capsule|cap|inj|vial|bag)$/.test(w))t(w);});}
 STOP.forEach(k);KEY.forEach(function(w){t(w);});k("allegation");
 try{AdmixaEngine.DATA.forEach(function(d){names(d.name);names([].concat(d.aliases||[]).join(" "));});}catch(e){}
 try{Magistral.data.forEach(function(o){names(o.t);});}catch(e){}
 try{Restrictions.data.restrictions.forEach(function(x){names(x.generic);});}catch(e){}
 try{Enteral.data.drugs.forEach(function(d){names(d.n);(d.pr||[]).forEach(function(p){names(p.b);});});Enteral.brands.forEach(function(b){names(b[0]);});}catch(e){}
 try{(window.ENTERAL_HMC&&ENTERAL_HMC.items||[]).forEach(function(x){names(x.k);names(x.n);});}catch(e){}
 try{AllergyCheck.drugs.forEach(function(d){names(d[0]);names(d[1]);String(d[3]||"").split(",").forEach(names);});}catch(e){}
 try{[].concat(typeof DRUG26!=="undefined"?DRUG26:[],typeof DRUG!=="undefined"?DRUG:[]).forEach(function(d){names(d.n);});
  Object.keys(GROUPS).forEach(function(g){(GROUPS[g].drugs||[]).forEach(function(d){names(d.n);});(GROUPS[g].orgs||[]).forEach(function(o){names(o.n);names(o.s);});});
  [].concat(typeof ORG!=="undefined"?ORG:[],typeof ORG26!=="undefined"?ORG26:[]).forEach(function(o){names(o.n);names(o.s);});}catch(e){}
 ["vanc","vanco","mero","cipro","levo","moxi","doxy","piptaz","tazocin","augmentin","bactrim","septrin","cotrimoxazole","ambisome","tamiflu","paxlovid","zerbaxa","avycaz","zavicefta","fetroja","targocid","flagyl",
  "mrsa","mssa","vre","esbl","cre","crab","pneumococcus","klebsiella","enterococcus","acinetobacter","gonorrhoea","gonorrhea","meningococcus","syphilis","typhoid","chlamydia","mycoplasma","anaerobes","bacteroides",
  "candida","pneumocystis","aspergillus","mucormycosis","tuberculosis","malaria","falciparum","vivax","covid","influenza","herpes","shingles","chickenpox","hepatitis","threadworm","hookworm","roundworm","pinworm","tapeworm","hydatid","bilharzia",
  "penicillin","penicillins","cephalosporin","cephalosporins","carbapenem","carbapenems","sulfonamide","sulfa","macrolide","quinolone","fluoroquinolone","aminoglycoside","tetracycline","glycopeptide","azole","echinocandin","betalactam"].forEach(function(w){t(w);});
 /* every word written anywhere in the verified data is a real word: never corrected (it is matched as it stands) */
 try{var SP=[];try{SP=[GROUPS,DRUG26,ORG,ORG26,KEYPOINTS,window.SPECTRA_CONTENT];}catch(e){}[AdmixaEngine.DATA,window.MAGISTRAL_DATA,window.RESTRICT_DATA,window.ENTERAL_DATA,window.ENTERAL_HMC].concat(SP).forEach(function(D){words(JSON.stringify(D).replace(/\\n/g," ")).forEach(function(w){if(w.length<=24){if(!known[w])freq[w]=(freq[w]||0)+1;else if(freq[w])freq[w]++;}});});}catch(e){}
 var bySk={};T.forEach(function(w){var s=skel(w);(bySk[s]=bySk[s]||[]).push(w);});
 /* a word seen only once or twice in the data text, one letter from a medicine or pharmacy name, is a typo in the source, not a word */
 var rare={};Object.keys(freq).forEach(function(w){if(known[w])return;if(freq[w]<3&&w.length>=5){if(bySk[skel(w)])return;rare[w]=1;}known[w]=1;});
 _V={known:known,target:target,T:T,sk:T.map(skel),bySk:bySk,rare:rare,key:KEY.reduce(function(o,w){o[w]=1;return o;},{})};return _V;}
/* the closest data name to one unknown word, or several when two are equally close */
function nearest(w){var V=_V||build(),s=skel(w),L=s.length,W=w.length;if(W<4)return null;
 var max=W<=6?1:W<=9?2:3,C=[];
 /* candidates: names that sound the same (same skeleton) or are a few letters away from it */
 V.T.forEach(function(t,i){var ts=V.sk[i];if(Math.abs(ts.length-L)>max+1)return;if(ts[0]!==s[0]&&t[0]!==w[0]&&!(W>=7&&ts.slice(1,4)===s.slice(1,4)))return;
  var d=ts===s?0:dl(s,ts,max);var r=dl(w,t,max+2);if(!(r<=max||(d===0&&r<=max+2)))return;
  /* two or more letters off: the start of the name must agree (testozumab is not trastuzumab) */
  if(r>=2&&dl(w.slice(0,3),t.slice(0,3),2)>1&&dl(s.slice(0,3),ts.slice(0,3),2)>1)return;C.push({t:t,r:r,d:d});});
 if(!C.length)return null;
 /* the spelling as typed decides first ("aspiin" is aspirin, not aspen); the sound only when nothing is closer as typed ("morfin" is morphine).
    Two different names equally close as typed are never chosen between (folic / folinic): the user is asked */
 var minR=Math.min.apply(null,C.map(function(c){return c.r;}));
 var hits=C.filter(function(c){return c.r===minR;}).map(function(c){return c.t;});
 if(hits.length===1){var alt=C.filter(function(c){return c.d===0&&c.r===minR+1&&c.t!==hits[0];});if(alt.length)hits=hits.concat(alt.map(function(c){return c.t;}));}
 return hits.filter(function(h,i){return hits.indexOf(h)===i;});}
/* fix(q): {q: understood question, raw: original, changes:[{from,to}], ask:[{from,options}]} */
/* speech services often split an unfamiliar medicine name into ordinary words ("safe tri axon", "van co mycin"):
   in voice mode, two or three neighbouring words that together sound like exactly one data name are joined */
/* the name that sounds closest to a joined spoken phrase (skeleton only: speech has no spelling); one clear winner or none */
function nearestSound(j){var V=_V||build(),s=skel(j),max=s.length>=9?2:1,best=max+1,hits=[];
 V.T.forEach(function(t,i){var ts=V.sk[i];if(Math.abs(ts.length-s.length)>max||ts[0]!==s[0])return;var d=ts===s?0:dl(s,ts,max);if(d<best){best=d;hits=[t];}else if(d===best)hits.push(t);});
 return best<=max&&hits.length===1?hits:null;}
var STOPSET="a an the is are am was be can could i me my you we to of for in on at by and or with does do did give given what which how who when where it its this that there please".split(" ").reduce(function(o,w){o[w]=1;return o;},{});
function voiceJoin(raw){var V=_V||build(),re=/[A-Za-z]+/g,m,W=[],ch=[];while((m=re.exec(raw)))W.push({w:m[0],i:m.index});
 var out="",pos=0;for(var n=0;n<W.length;n++){var done=false;
  for(var k=3;k>=2&&!done;k--){if(n+k>W.length)continue;var seg=W.slice(n,k+n),ok=true;
   for(var z=0;z<seg.length;z++){var lw=seg[z].w.toLowerCase();if(z&&seg[z].i!==seg[z-1].i+seg[z-1].w.length+1)ok=false;if(STOPSET[lw])ok=false;}
   if(!ok)continue;var j=seg.map(function(x){return x.w.toLowerCase();}).join("");if(j.length<6)continue;
   var h=V.target[j]?[j]:null;
   /* a spoken word that is itself a medicine name is only joined when the joined phrase is exactly another name */
   if(!h&&seg.some(function(x){var l=x.w.toLowerCase();return V.target[l]&&l.length>=5&&!V.key[l];}))continue;
   /* a sound-alike join needs at least one piece that is not a real word ("tri", "mycin", "dipine"): "central line" is never sertraline */
   if(!h&&seg.every(function(x){var l=x.w.toLowerCase();return V.known[l]&&l.length>=4;}))continue;
   if(!h)h=nearestSound(j)||nearest(j);if(!h||h.length!==1||V.key[h[0]])continue;
   var from=raw.slice(seg[0].i,seg[k-1].i+seg[k-1].w.length);out+=raw.slice(pos,seg[0].i)+h[0];pos=seg[0].i+from.length;ch.push({from:from,to:h[0]});n+=k-1;done=true;}}
 return {text:out+raw.slice(pos),changes:ch};}
function fix(q,opt){var V=_V||build(),raw=String(q||""),out=raw,changes=[],ask=[];
 if(opt&&opt.voice){var vj=voiceJoin(raw);if(vj.changes.length){var r2=fix(vj.text,{});r2.raw=raw;r2.changes=vj.changes.concat(r2.changes);r2.changed=true;return r2;}}
 var partial=opt&&opt.partialLast&&!/\s$/.test(raw);
 var re=/[A-Za-z][A-Za-z'-]*[A-Za-z]/g,m,parts=[],last=0;
 var all=[];while((m=re.exec(raw)))all.push({w:m[0],i:m.index});
 all.forEach(function(x,n){var lw=x.w.toLowerCase();
  if(partial&&n===all.length-1)return;
  if(lw.length<4||/-/.test(lw))return;
  /* a word that only appears once or twice in the data text may itself be a typo there: still matched to a name one letter away */
  if(V.known[lw]&&!(V.rare[lw]&&!V.target[lw]))return;
  if(V.rare[lw]&&!V.target[lw]){var hr=nearest(lw);if(!hr||hr.length!==1||dl(lw,hr[0],1)>1)return;}
  /* two pieces of one name typed apart ("amlo dipine") */
  var h=nearest(lw);
  if(!h){var nx=all[n+1];if(nx&&nx.i===x.i+x.w.length+1&&!V.known[nx.w.toLowerCase()]){var j=(lw+nx.w.toLowerCase());if(V.target[j]||(h=nearest(j))){x.join=nx;nx.skip=1;h=V.target[j]?[j]:h;}}}
  if(!h)return;
  if(h.length>1&&h.every(function(o){return V.key[o]&&o.slice(0,4)===h[0].slice(0,4);}))h=[h.sort(function(a,b){return b.length-a.length;})[0]];
  /* two spellings of one name (sulfa/sulpha, a doubled letter) are the same medicine */
  if(h.length>1&&h.every(function(o){return skel(o)===skel(h[0]);}))h=[h[0]];
  if(h.length>1){ask.push({from:x.w,options:h.slice(0,4)});return;}
  x.to=h[0];});
 /* rebuild the question with the replacements (case kept for display) */
 var buf="",pos=0;all.forEach(function(x){if(x.skip||!x.to)return;var end=x.join?x.join.i+x.join.w.length:x.i+x.w.length;buf+=raw.slice(pos,x.i)+x.to;pos=end;changes.push({from:raw.slice(x.i,end),to:x.to});});
 out=buf+raw.slice(pos);
 var spelt=out;
 PHRASE.forEach(function(p){out=out.replace(p[0],p[1]);});
 out=out.replace(/\s{2,}/g," ").trim();
 return {q:out,raw:raw,spelt:spelt,changes:changes,ask:ask,changed:changes.length>0,rephrased:out!==spelt.replace(/\s{2,}/g," ").trim()};}
/* build the word list while the page is idle, so the first question is not kept waiting */
try{(window.requestIdleCallback||function(f){setTimeout(f,400);})(function(){if(!_V)try{build();}catch(e){}});}catch(e){}
window.Understand={fix:fix,voiceJoin:voiceJoin,nearest:nearest,skel:skel,reindex:function(){_V=null;},vocab:function(){return _V||build();}};
})();
