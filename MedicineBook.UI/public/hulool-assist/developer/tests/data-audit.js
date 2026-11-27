global.window={};require('../src/restrictions-data.js');require('../src/magistral-data.js');require('../src/admixa-engine.js');
const R=window.RESTRICT_DATA,M=window.MAGISTRAL_DATA,A=window.AdmixaEngine;const out={};const add=(k,v)=>(out[k]=out[k]||[]).push(v);
// ---- Restrictions
const rid=new Set(R.restrictions.map(r=>r.id));
const dupId=R.restrictions.map(r=>r.id).filter((x,i,a)=>a.indexOf(x)!==i);if(dupId.length)add('R dup ids',dupId);
const gen={};R.restrictions.forEach(r=>{const k=r.generic.toLowerCase().trim();(gen[k]=gen[k]||[]).push(r.id);});Object.entries(gen).filter(([k,v])=>v.length>1).forEach(([k,v])=>add('R duplicate generic',k+' '+v));
R.restrictions.forEach(r=>{if(!r.wording||r.wording.length<10)add('R empty wording',r.id+' '+r.generic);if(!['init','ams','senior','note','spec'].includes(r.type))add('R bad type',r.id+' '+r.type);
 if(r.type==='ams'&&!/infect|ID\b|antimicrob|stewardship/i.test(r.wording))add('R ams type but wording lacks ID',r.id+' '+r.generic+': '+r.wording.slice(0,120));
 if(r.type==='init'&&!/initia/i.test(r.wording))add('R init type but wording lacks "initial"',r.id+' '+r.generic+': '+r.wording.slice(0,120));
 if(/infectious/i.test(r.wording)&&r.type!=='ams')add('R wording mentions ID but type is '+r.type,r.id+' '+r.generic);});
const ino={};R.items.forEach(i=>{(ino[i.itemNo]=ino[i.itemNo]||[]).push(i.name);if(!/^\d{10}$/.test(i.itemNo))add('I bad itemNo',i.itemNo+' '+i.name);if(i.restrictionId&&!rid.has(i.restrictionId))add('I broken link',i.itemNo+' -> '+i.restrictionId);
 if(i.qatariOnly&&!i.qatariWording)add('I qatari without wording',i.itemNo+' '+i.name);});
Object.entries(ino).filter(([k,v])=>v.length>1).forEach(([k,v])=>add('I duplicate itemNo',k+' '+v.join(' / ')));
const linked=new Set(R.items.map(i=>i.restrictionId).filter(Boolean));R.restrictions.forEach(r=>{if(!linked.has(r.id))add('R no linked item',r.id+' '+r.generic);});
// item name vs restriction generic plausibility
R.items.filter(i=>i.restrictionId).forEach(i=>{const r=R.restrictions.find(x=>x.id===i.restrictionId);if(!r)return;const w=r.generic.toLowerCase().replace(/\[.*?\]|\(.*?\)/g,'').split(/[^a-z]+/).filter(x=>x.length>=5);if(w.length&&!w.some(x=>i.name.toLowerCase().includes(x.slice(0,5))))add('I name does not match its restriction',i.itemNo+' '+i.name+'  →  '+r.generic);});
// ---- Magistral
const shortest=o=>{const ds=[],re=/(\d+)\s*(hours?|days?|weeks?|months?)/gi;let m;while((m=re.exec(String(o.stab)))){const n=+m[1],u=m[2].toLowerCase();ds.push(u[0]==='h'?n/24:u[0]==='w'?n*7:u[0]==='m'?n*30:n);}return ds;};
const mid=M.map(o=>o.id).filter((x,i,a)=>a.indexOf(x)!==i);if(mid.length)add('M dup ids',mid);
M.forEach(o=>{const ds=shortest(o);if(!ds.length)add('M stability has no number',o.id+' '+o.t+': '+o.stab);
 else if(o.d&&o.d>Math.max(...ds))add('M label days exceed stated stability',o.id+' '+o.t+': d='+o.d+' stab='+o.stab);
 if(o.fr&&/room temp|25\s*º?°?C/i.test(o.st)&&!/refrig|4\s*º?°?C/i.test(o.st))add('M fridge flag vs storage text',o.id+' '+o.t+': '+o.st);
 o.f.forEach(f=>{if(!/^\d+(\.\d+)?$/.test(String(f[1]).trim()))add('M non-numeric qty',o.id+' '+o.t+': '+f.join(' | '));});
 if(!o.s||!o.s.length)add('M no procedure',o.id+' '+o.t);if(!o.ref)add('M no reference',o.id+' '+o.t);
 const mv=String(o.t).match(/\b(\d+(?:\.\d+)?)\s*MG\s*\/\s*ML/i),vol=o.f.filter(f=>/ML/i.test(f[2])).reduce((s,f)=>s+ +f[1],0);
 if(o.v&&vol>0&&Math.abs(vol-o.v)/o.v>0.02&&!o.s.join(' ').match(/make up|q\.?s|final volume|to volume/i))add('M vehicle volumes ≠ batch (no q.s. step)',o.id+' '+o.t+': vehicles '+vol+' mL vs batch '+o.v+' mL');
 // strength check: drug mg / batch mL
 if(mv&&o.v){const d=o.f[0];const sm=String(d[0]).match(/(\d+(?:\.\d+)?)\s*MG\b/i);if(sm&&/TAB|CAP|VIAL|AMP|SACHET/i.test(d[2])){const mg=+sm[1]*+d[1],c=mg/o.v;if(Math.abs(c-+mv[1])/+mv[1]>0.05)add('M strength mismatch (first ingredient)',o.id+' '+o.t+': '+d.join(' × ')+' in '+o.v+' mL = '+c.toFixed(2)+' mg/mL');}}});
// ---- Admixa
const D=A.DATA;const aid=D.map(d=>d.id).filter((x,i,a)=>a.indexOf(x)!==i);if(aid.length)add('A dup ids',aid);
const allItems=new Set(R.items.map(i=>i.itemNo));
D.forEach(d=>{(d.cernerCodes||[]).forEach(c=>{if(!/^89\d{8}$/.test(c))add('A bad Cerner code',d.name+' '+c);else if(!allItems.has(c))add('A Cerner code not in HMC formulary list',d.name+' '+c);});
 if(d.product&&d.cernerCodes)d.cernerCodes.forEach(c=>{if(!d.product.includes(c))add('A code not in product text',d.name+' '+c);});
 const pc=(d.product||'').match(/89\d{8}/g)||[];pc.forEach(c=>{if(!(d.cernerCodes||[]).includes(c))add('A product text code missing from cernerCodes',d.name+' '+c);});
 if(!d.stability)add('A no stability',d.name);if(!d.references||!d.references.length)add('A no references',d.name);
 const it=R.items.find(i=>(d.cernerCodes||[]).includes(i.itemNo));if(it){const w=d.name.toLowerCase().split(/[^a-z]+/).filter(x=>x.length>=5);if(w.length&&!w.some(x=>it.name.toLowerCase().includes(x.slice(0,5))))add('A Cerner code points to a different item',d.name+' '+it.itemNo+' = '+it.name);}});
// planner vs monograph text (max concentration)
A.PREP.D.forEach(p=>{const mono=D.find(d=>A.NLU.PREPMAP[d.id]===p.id);if(!mono)return add('A planner has no monograph',p.id);
 const mc=String(mono.maxConc||'').match(/(\d+(?:\.\d+)?)\s*mg\/mL/i);const pk=Object.keys(p).filter(k=>/max/i.test(k));
 if(mc&&p.maxConc&&Math.abs(+mc[1]-p.maxConc)>1e-6)add('A planner max conc ≠ monograph',p.id+' planner '+p.maxConc+' vs text '+mono.maxConc);});
for(const k of Object.keys(out))console.log('\n## '+k+' ('+out[k].length+')\n'+out[k].slice(0,40).map(x=>'- '+x).join('\n'));
console.log('\nKEYS of a PREP drug:',Object.keys(A.PREP.D[0]).join(','));
