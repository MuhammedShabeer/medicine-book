/* Runs the app's CrCl calculator against the independent reference vectors (crcl-test-vectors.json), on the page,
   the strict-CSP page and the standalone file, and checks the range limits block impossible values. */
const {chromium}=require('playwright');const V=require('./crcl-test-vectors.json');
(async()=>{const b=await chromium.launch();const F=[];
for(const u of ['index.html','index-csp.html','standalone/hulool-assist.html']){const p=await b.newPage();await p.goto('http://localhost:8774/site/'+u);await p.waitForFunction(()=>window.Calc&&Calc.crcl,null,{timeout:20000});
 const r=await p.evaluate(V=>{const out=[];for(const c of V.cases){const i=c.input,e=c.expected;const R=Calc.crcl.calc({sex:i.sex,age:i.age,wt:i.weight_kg,ht:i.height_cm,scr:i.scr,unit:i.scr_unit});
  if(!e.valid){if(!R.err)out.push(c.case+': should be rejected');continue;}
  if(R.err){out.push(c.case+': rejected ('+R.err+')');continue;}
  const use={actual:'actual',ibw:'ibw',adj:'adj'}[R.use];if(use!==e.weight_used)out.push(c.case+': weight '+use+' vs '+e.weight_used);
  if(Math.abs(R.val-e.crcl)>V.tolerance_ml_min)out.push(c.case+': '+R.val+' vs '+e.crcl);
  if(Math.abs(R.ca-e.crcl_actual)>V.tolerance_ml_min)out.push(c.case+': actual '+R.ca+' vs '+e.crcl_actual);}
  return out;},V);
 r.forEach(x=>F.push(u+' '+x));
 const q=await p.evaluate(()=>{const o=Calc.crcl.parse('crcl male 40 years 70 kg 170 cm creatinine 18');return Calc.crcl.calc(o).warn.join(' ');});if(!/unit was not stated/.test(q))F.push(u+' missing unit-guess warning');
 await p.close();}
console.log(F.length?F.slice(0,20).join('\n')+'\nFAIL '+F.length:'ALL CRCL CHECKS PASSED ('+V.cases.length+' reference cases x 3 builds, incl. range limits)');await b.close();process.exit(F.length?1:0);})();
