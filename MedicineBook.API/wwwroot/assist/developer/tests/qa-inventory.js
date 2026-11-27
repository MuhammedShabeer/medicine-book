/* Hulool 360° — nothing lost: every dataset keeps its full size and every public API is present, on all three builds. */
const {chromium}=require('playwright');let fail=0;const R={};const F=(k,m)=>{(R[k]=R[k]||[]).push(m);fail++;};
const EXP={admixa:213,prep:30,magistral:181,restrictions:397,items:2126,qatari:66,enteral:344,products:1180,hmc:895,allergy:66,renal:47,renalBands:203};
(async()=>{const b=await chromium.launch();
for(const url of ['site/index.html','site/index-csp.html','site/standalone/hulool-assist.html']){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8774/'+url);await p.waitForFunction(()=>window.Assist&&window.RENAL_DATA&&window.Spectra,null,{timeout:20000});
 const n=await p.evaluate(()=>({admixa:AdmixaEngine.DATA.length,prep:AdmixaEngine.PREP.D.length,magistral:MAGISTRAL_DATA.length,restrictions:RESTRICT_DATA.restrictions.length,items:RESTRICT_DATA.items.length,qatari:RESTRICT_DATA.items.filter(i=>i.qatariOnly).length,
  enteral:ENTERAL_DATA.drugs.length,products:ENTERAL_DATA.drugs.reduce((a,d)=>a+(d.pr||[]).length,0),hmc:ENTERAL_HMC.items.length,allergy:AllergyCheck.drugs.length,renal:RENAL_DATA.drugs.length,renalBands:RENAL_DATA.drugs.reduce((a,d)=>a+d.regimens.reduce((x,r)=>x+r.bands.length,0),0),
  apis:['Assist','Admixa','AdmixaEngine','Magistral','Restrictions','Enteral','Spectra','AllergyCheck','Calc','Understand','Voice','Hulool360','ALLERGY_ADMIN'].filter(k=>!window[k]),
  sub:[!!Spectra.admin,!!Spectra.analytics,!!Calc.renal,!!Calc.crcl,!!Calc.alligation].every(Boolean)}));
 for(const k in EXP)if(n[k]!==EXP[k])F(url,k+' '+n[k]+' (expected '+EXP[k]+')');
 if(n.apis.length)F(url,'missing '+n.apis);if(!n.sub)F(url,'sub-APIs missing');if(errs.length)F(url,'errors '+errs.join(' | '));await p.close();}
await b.close();console.log(JSON.stringify(R,null,1));console.log(fail?'FAIL '+fail:'ALL INVENTORY CHECKS PASSED (every dataset complete, every API present, 3 builds)');})();
