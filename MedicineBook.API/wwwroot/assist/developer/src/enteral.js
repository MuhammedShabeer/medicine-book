/* Hulool 360° Assist — Enteral module (medicines via enteral feeding tubes).
   Answers "Can X be crushed / split / opened / given via the tube?" from ENTERAL_DATA: a verdict for every product the
   handbook lists, the handbook's recommended method for the medicine (page cited) and, where newer guidance differs,
   the current-guidance box, which takes precedence. Nothing is generated. */
(function(){
"use strict";
var DATA=window.ENTERAL_DATA;if(!DATA)return;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function norm(s){return String(s||"").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function track(n,p){try{if(window.Spectra&&Spectra.analytics&&Spectra.analytics.track)Spectra.analytics.track(n,p||{});}catch(e){}}
var SOLID={tablet:1,dispersible:1,orodisp:1,capsule:1};
/* verdicts: the answer to "can it be crushed?" (tablets) or "can it be opened?" (capsules) */
var V={yes:{t:"Can be crushed",c:"Can be opened",tone:"ok",cls:"pos"},
 disperse:{t:"Disperse in water (no crushing needed)",c:"Disperse in water",tone:"ok",cls:"pos"},
 no:{t:"Do not crush",c:"Do not open",tone:"bad",cls:"neg"},
 unsuitable:{t:"Not suitable for tube use",c:"Not suitable for tube use",tone:"bad",cls:"neg"},
 avoid:{t:"Not recommended (manufacturer or handbook advises against)",c:"Not recommended (manufacturer or handbook advises against)",tone:"bad",cls:"neg"},
 caution:{t:"Possible, with caution (see note)",c:"Possible, with caution (see note)",tone:"warn",cls:"cond"},
 granules:{t:"Open capsule; give granules whole, do not crush them",c:"Open capsule; give granules whole, do not crush them",tone:"warn",cls:"cond"},
 bicarb:{t:"Only crushed into 8.4% sodium bicarbonate",c:"Only into 8.4% sodium bicarbonate",tone:"warn",cls:"cond"},
 mixed:{t:"Depends on the brand (see note)",c:"Depends on the brand (see note)",tone:"warn",cls:"cond"},
 nodata:{t:"No data for this product in the handbook",c:"No data for this product in the handbook",tone:"nd",cls:"nd"},
 extemp:{t:"Use an extemporaneous liquid",c:"Use an extemporaneous liquid",tone:"nd",cls:"nd"},
 disc:{t:"Discontinued product",c:"Discontinued product",tone:"nd",cls:"nd"},
 liquid:{t:"Liquid: no crushing needed",c:"Liquid",tone:"liq",cls:"liq"},
 na:{t:"Not an oral tablet or capsule",c:"Not an oral tablet or capsule",tone:"nd",cls:"na"}};
var SHORT={yes:"Crush ✓",disperse:"Disperse ✓",no:"Do not crush",unsuitable:"Not for tube",avoid:"Not recommended",caution:"Caution",granules:"Granules whole",bicarb:"In bicarbonate",mixed:"Brand-dependent",nodata:"No data",extemp:"Extemp. liquid",disc:"Discontinued",liquid:"Liquid",na:"Not oral solid"};
var NOTE={mr:"Modified release",ec:"Enteric coated",film:"Film-coated","sugar-coat":"Sugar-coated: may be hard to crush",coat:"Coated: hard to crush","coat-clog":"Coating fragments may block the tube",
 block:"Risk of tube blockage","granules-block":"Granules may block tubes finer than 8 Fr","may-stick":"Granules may stick in fine-bore tubes",
 hazard:"Staff-exposure hazard: closed system and protective equipment","no-crush":"Do not crush: disperse the whole tablet in a closed syringe",
 sorbitol:"Contains sorbitol (diarrhoea at high doses)",tested:"Passed through an 8 Fr tube in testing",immediate:"Prepare immediately before giving (no stability data)","no-stab":"No stability data: give immediately",
 "no-data-mfr":"No manufacturer data: give immediately",inj:"Injection","inj-tube":"The injection solution can be given via the tube",rectal:"Rectal use only",nonoral:"Not for tube use",
 "ec-granules":"Enteric-coated granules: give whole, never crush","mr-granules":"Modified-release granules: give whole, never crush",
 "liquid-pref":"Use the liquid formulation instead","liquid-avail":"A liquid formulation is available: use it","dispersible-pref":"Use the dispersible tablets instead",
 irritant:"Contents are irritant","irritant-oral":"Opened capsule irritates the oesophagus if swallowed","reduced-abs":"Absorption may be reduced",inaccurate:"Risk of an inaccurate dose",
 light:"Light-sensitive","liquid-fill":"Liquid-filled capsule",chewable:"Chewable tablet",sublingual:"For sublingual use only",buccal:"For buccal use only",lozenge:"Lozenge",orodisp:"Orodispersible tablet",
 bicarb:"Prepared in 8.4% sodium bicarbonate","insol-excip":"Contains insoluble excipients","pil-whole":"Leaflet says swallow whole; manufacturer allows crushing if necessary",disperses:"Also disperses in water",
 "no-disp":"Does not disperse readily",sediment:"Settles quickly: risk of under-dosing",unstable:"Drug is unstable once crushed","brand-alpharma":"Alpharma advises against crushing; other brands tested could be dispersed or crushed"};
var KEY={hazard:1,"no-crush":1,block:1,"granules-block":1,"ec-granules":1,"mr-granules":1,"brand-alpharma":1,"coat-clog":1,"may-stick":1,bicarb:1,"liquid-pref":1,"liquid-avail":1,"dispersible-pref":1,irritant:1,"reduced-abs":1,unstable:1,sediment:1,inaccurate:1,mr:1,ec:1,immediate:1};
function noteTxt(n){if(/^tested:/.test(n))return "Disperses in 10 mL water within "+n.slice(7)+" min; passed through an 8 Fr tube in testing";return NOTE[n]||String(n);}
function isCap(p){return p.kind==="capsule";}
function vLabel(p){var v=V[p.v]||V.nodata;return isCap(p)?v.c:v.t;}
function sLabel(p){return p.s==="yes"?"Scored: can be split":p.s==="no"?"Do not split":"Not stated";}

/* ---------- index: medicine names (with the older names in brackets) and the brand names of the listed products ---------- */
var SALT=/\b(hydrochloride|hydrobromide|sodium|potassium|calcium|maleate|mesilate|mesylate|tartrate|fumarate|succinate|sulfate|sulphate|phosphate|acetate|citrate|besilate|bromide|dihydrochloride|dipropionate|nitrate|mononitrate|dinitrate|salts?|preparations?)\b/g;
var KEYS=[],D=[],byId={};
function reindex(){D=DATA.drugs;byId={};D.forEach(function(d){byId[d.id]=d;});KEYS=[];var seen={};
 function add(k,id,pi){k=norm(k);if(k.length<4)return;var s=k+"|"+id+"|"+(pi==null?"":pi);if(seen[s])return;seen[s]=1;KEYS.push({k:k,id:id,pi:pi});}
 D.forEach(function(d){var n=String(d.n);add(n.replace(/\(.*?\)/g," "),d.id);var m=n.match(/\(([^)]+)\)/g);if(m)m.forEach(function(x){add(x,d.id);});
  var bare=norm(n.replace(/\(.*?\)/g," ")).replace(SALT," ").replace(/\s+/g," ").trim();add(bare,d.id);
  if(m)m.forEach(function(x){add(norm(x).replace(SALT," ").trim(),d.id);});
  (d.pr||[]).forEach(function(p,i){var b=String(p.b||"").replace(/\(.*$/,"").trim();if(!b||/^(various|other|extemporaneous|immediate|modified|short|long|with )/i.test(b))return;
   var nb=norm(b);if(nb===bare||nb.indexOf(bare)===0)return;add(b,d.id,i);});});
 KEYS.sort(function(a,b){return b.k.length-a.k.length;});SN=null;}
reindex();
/* ---------- HMC formulary layer (ENTERAL_HMC): verdict per stocked item, with evidence level and sources ---------- */
var HM=window.ENTERAL_HMC||{items:[],src:{}},HG={},HKEYS=[];
var HV={yes:["Can be crushed or dispersed","ok"],disperse:["Disperse whole in water; do not crush","ok"],open:["Capsule can be opened","ok"],
 granules:["Open; give granules whole, never crush","warn"],hazard:["Only with hazardous-drug precautions (pharmacy)","warn"],caution:["Ask the specialist first","warn"],
 no:["Do not crush or open","bad"],nottube:["Not suitable via tube: use an alternative (a liquid if one exists)","bad"],avoid:["Not recommended","bad"],
 nodata:["No accredited data","nd"],"rule-crush":["Probably crushable (general rule only, not verified)","nd"],"rule-open":["Probably can be opened (general rule only, not verified)","nd"],
 na:["Not for crushing (sublingual, vaginal or inhaled)","nd"]};
var LV={label:"Product label (SmPC)",guideline:"Accredited guideline",handbook:"Handbook (2007)",rule:"General rule only"};
function hlabel(n){var t=String(n).replace(/\s*\(.*$/,"").replace(/\s+\d.*$/,"").replace(/[.,]+$/,"").trim();return t.charAt(0)+t.slice(1).toLowerCase();}
function hreindex(){HG={};HKEYS=[];var seen={};(HM.items||[]).forEach(function(it,ix){var g=it.d!=null?"d"+it.d:"h:"+norm(it.k||hlabel(it.n));
  (HG[g]=HG[g]||{g:g,d:it.d,label:hlabel(it.n),items:[]}).items.push(ix);});
 Object.keys(HG).forEach(function(g){var G=HG[g],nm=norm(G.label).replace(SALT," ").replace(/\s+/g," ").trim(),full=norm(G.label);
  var ks=[nm,full];G.items.forEach(function(i){var it=HM.items[i],l=norm(hlabel(it.n));var l2=l.replace(/([a-z])\d+\b/g,"$1").replace(/\s+/g," ").trim();ks.push(l,l2,l.replace(SALT," ").replace(/\s+/g," ").trim(),norm(it.k||""));
   [l,l2].forEach(function(z){if(/^vit /.test(z))ks.push("vitamin "+z.slice(4));});});
  ks.forEach(function(k){if(k&&k.length>=4&&!seen[k+"|"+g]){seen[k+"|"+g]=1;HKEYS.push({k:k,id:G.d!=null?G.d:g});}});});
 HKEYS.sort(function(a,b){return b.k.length-a.k.length;});}
hreindex();
/* common brand names -> HMC items (HMC lists items by generic name) */
var BR=[["duodart",/DUTASTERIDE.*TAMSULOSIN/],["combodart",/DUTASTERIDE.*TAMSULOSIN/],["jalyn",/DUTASTERIDE.*TAMSULOSIN/],["avodart",/^DUTASTERIDE 0\.5 MG/],["omnic",/TAMSULOSIN/],["flomax",/TAMSULOSIN/],["proscar",/FINASTRIDE/],
 ["nexium",/ESOMEPRAZOLE/],["losec",/^OMEPRAZOLE/],["prilosec",/^OMEPRAZOLE/],["controloc",/PANTOPRAZOLE/],["protonix",/PANTOPRAZOLE/],["pariet",/RABEPRAZOLE/],["lanzor",/LANSOPRAZOLE/],["prevacid",/LANSOPRAZOLE/],["zantac",/RANITIDINE/],
 ["glucophage",/^METFORMIN/],["januvia",/^SITAGLIPTIN 100/],["janumet",/SITAGLIPTIN.*METFORMIN/],["galvus met",/VILDAGLIPTIN.*METFORMIN/],["galvus",/VILDAGLIPTIN 50 MG$/],["trajenta",/LINAGLIPTIN/],["jardiance",/EMPAGLIFLOZIN/],["forxiga",/DAPAGLIFLOZIN/],["diamicron",/GLICLAZIDE/],["amaryl",/GLIMEPIRIDE/],["novonorm",/REPAGLINIDE/],["actos",/PIOGLITAZONE/],["glucobay",/ACARBOSE/],
 ["lipitor",/ATORVASTATIN/],["crestor",/ROSUVASTATIN/],["zocor",/SIMVASTATIN/],["ezetrol",/EZETIMIBE/],["lipanthyl",/FENOFIBRATE/],["lopid",/GEMFIBROZIL/],["vascepa",/ICOSAPENT/],
 ["plavix",/CLOPIDOGREL/],["brilinta",/TICAGRELOR/],["brilique",/TICAGRELOR/],["eliquis",/APIXABAN/],["xarelto",/RIVAROXABAN/],["pradaxa",/DABIGATRAN/],["coumadin",/WARFARIN/],["marevan",/WARFARIN/],["aggrenox",/DIPYRIDAMOLE/],["pletal",/CILOSTAZOL/],["trental",/PENTOXIFYLLINE/],
 ["entresto",/SACUBUTRIL/],["concor",/BISOPROLOL/],["tenormin",/^ATENOLOL/],["betaloc",/METOPROLOL TARTRATE/],["inderal",/PROPRANOLOL/],["coversyl",/PERINDOPRIL/],["diovan",/^VALSARTAN \d+ ?MG$/],["exforge",/VALSARTAN.*AMLODIPINE/],["co-diovan",/VALSARTAN.*HCTZ/],["cozaar",/^LOSARTAN/],["aprovel",/IRBESARTAN/],["norvasc",/AMLODIPINE/],["adalat",/NIFEDIPINE/],["isoptin",/VERAPAMIL/],["lasix",/FRUSEMIDE/],["aldactone",/SPIRONOLACTONE/],["inspra",/EPLERENONE/],["natrilix",/INDAPAMIDE/],["imdur",/ISOSORBIDE MONONITR/],["ranexa",/RANOLAZINE/],["procoralan",/IVABRADINE/],["lanoxin",/DIGOXIN/],["cordarone",/AMIODARONE/],["vastarel",/TRIMETAZIDINE/],
 ["augmentin",/CO-AMOXICLAV/],["ciprobay",/CIPROFLOXACIN/],["cipro",/CIPROFLOXACIN/],["zithromax",/AZITHROMYCIN/],["klacid",/CLARITHROMYCIN/],["tavanic",/LEVOFLOXACIN/],["avelox",/MOXIFLOXACIN/],["flagyl",/METRONIDAZOLE/],["zyvox",/LINEZOLID/],["valtrex",/VALACICLOVIR/],["tamiflu",/OSELTAMIVIR/],["diflucan",/FLUCONAZOLE/],["vfend",/VORICONAZOLE/],["noxafil",/POSACONAZOLE/],["bactrim",/CO-TRIMOXAZOLE/],["septrin",/CO-TRIMOXAZOLE/],["macrobid",/NITROFURANTOIN/],["xifaxan",/RIFAXIMIN/],
 ["panadol",/PARACETAMOL 500/],["brufen",/IBUPROFEN/],["voltaren",/DICLOFENAC/],["arcoxia",/ETORICOXIB/],["celebrex",/CELECOXIB/],["mobic",/MELOXICAM/],["tramal",/TRAMADOL/],["oxycontin",/OXYCODONE.*(ER|SR)/],["mst",/MORPHINE.*(SR|M\/R|P\.R)/],
 ["neurontin",/GABAPENTIN/],["lyrica",/PREGABALIN/],["keppra",/LEVETIRACETAM/],["tegretol",/CARBAMAZEPINE/],["depakine",/VALPROATE/],["epilim",/VALPROATE/],["lamictal",/LAMOTRIGINE/],["topamax",/TOPIRAMATE/],["vimpat",/LACOSAMIDE/],["briviact",/BRIVARACETAM/],["trileptal",/OXCARBAZEPINE/],["rivotril",/CLONAZEPAM/],["xanax",/ALPRAZOLAM/],["valium",/DIAZEPAM/],["ativan",/LORAZEPAM/],["stilnox",/ZOLPIDEM/],
 ["seroquel",/QUETIAPINE/],["risperdal",/RISPERIDONE/],["zyprexa",/OLANZAPINE/],["abilify",/ARIPIPRAZOLE/],["clozaril",/CLOZAPINE/],["latuda",/LURASIDONE/],["invega",/PALIPERIDONE/],["cipralex",/ESCITALOPRAM/],["lexapro",/ESCITALOPRAM/],["zoloft",/SERTRALINE/],["lustral",/SERTRALINE/],["prozac",/FLUOXETINE/],["seroxat",/PAROXITINE/],["paxil",/PAROXITINE/],["effexor",/VENLAFAXINE/],["cymbalta",/DULOXETINE/],["remeron",/MIRTAZ/],["trintellix",/VORTIOXETINE/],["brintellix",/VORTIOXETINE/],["aricept",/DONEPEZIL/],["ebixa",/MEMANTINE/],["sinemet",/LEVODOPA 100MG \+ CARBIDOPA 25MG|CARBIDOPA 50MG CR/],["stalevo",/ENTACAPON/],["mirapex",/PRAMIPEXOLE/],["sifrol",/PRAMIPEXOLE/],["strattera",/ATOMOXETINE/],["concerta",/METHYLPHENIDATE.*ER/],["ritalin",/METHYLPHENIDATE HCL 10MG/],
 ["eltroxin",/THYROXINE/],["euthyrox",/THYROXINE/],["neo-mercazole",/CARBIMAZOLE/],["zyloric",/ALLOPURINOL/],["adenuric",/FEBUXOSTAT/],["fosamax",/ALENDRONATE/],["binosto",/ALENDRONATE/],["mimpara",/CINACALCET/],["renvela",/SEVELAMER/],["exjade",/DEFERASIROX/],["jadenu",/DEFERASIROX/],["ferriprox",/DEFERIPRONE/],
 ["prograf",/^TACROLIMUS \d/],["advagraf",/TACROLIMUS.*EXTENDED/],["neoral",/CICLOSPORIN/],["cellcept",/MYCOPHENOLATE/],["myfortic",/MYCOPHENOLATE/],["rapamune",/SIROLIMUS/],["imuran",/AZATHIOPRINE/],["plaquenil",/HYDROXYCHLOROQUINE/],["arava",/LEFLUNOMIDE/],["xeljanz",/TOFACITINIB/],["olumiant",/BARICITINIB/],["rinvoq",/UPADACITINIB/],["cibinqo",/ABROCITINIB/],["otezla",/APREMILAST/],["gilenya",/FINGOLIMOD/],["aubagio",/TERIFLUNOMIDE/],["tecfidera",/DIMETHYLFUMARATE/],["fampyra",/FAMPRIDINE/],["mavenclad",/CLADRIBINE/],["esbriet",/PIRFENIDONE/],["ocaliva",/OBETICHOLIC/],["resolor",/PRUCALOPRIDE/],
 ["betmiga",/MIRABEGRON/],["vesicare",/SOLIFENACIN/],["detrusitol",/TOLTERODINE/],["xatral",/ALFUZOSIN/],["cialis",/TADALAFIL/],["viagra",/SILDENAFIL/],["revatio",/SILDENAFIL/],["levitra",/VARDENAFIL/],["priligy",/DAPOXETINE/],["uptravi",/SELEXIPAG/],["opsumit",/MACITENTAN/],["tracleer",/BOSENTAN/],["revolade",/ELTROMBOPAG/],["doptelet",/AVATROMBOPAG/],
 ["xeloda",/CAPECITABINE/],["glivec",/IMATINIB/],["gleevec",/IMATINIB/],["sprycel",/DASATINIB/],["tasigna",/NILOTINIB/],["tarceva",/ERLOTINIB/],["tagrisso",/OSIMERTINIB/],["ibrance",/PALBOCICLIB/],["kisqali",/RIBOCICLIB/],["verzenios",/ABEMACICLIB/],["verzenio",/ABEMACICLIB/],["zytiga",/ABIRATERONE/],["xtandi",/ENZALUTAMIDE/],["erleada",/APALUTAMIDE/],["femara",/LETROZOLE/],["arimidex",/ANASTROZOLE/],["aromasin",/EXEMESTANE/],["nolvadex",/TAMOXIFEN/],["casodex",/BICALUTAMIDE/],["revlimid",/LENALIDOMIDE/],["imnovid",/POMALIDOMIDE/],["pomalyst",/POMALIDOMIDE/],["imbruvica",/IBRUTINIB/],["calquence",/ACALABRUTINIB/],["venclexta",/VENETOCLAX/],["venclyxto",/VENETOCLAX/],["jakavi",/RUXOLITINIB/],["jakafi",/RUXOLITINIB/],["votrient",/PAZOPANIB/],["nexavar",/SORAFENIB/],["sutent",/SUNITINIB/],["lenvima",/LENVATINIB/],["inlyta",/AXITINIB/],["lynparza",/OLAPARIB/],["zejula",/NIRAPARIB/],["stivarga",/REGORAFENIB/],["iclusig",/PONATINIB/],["lonsurf",/TRIFLURIDINE/],["temodal",/TEMOZOLAMIDE/],["temodar",/TEMOZOLAMIDE/],["tykerb",/LAPATINIB/],["tyverb",/LAPATINIB/],["xalkori",/CRIZOTINIB/],["alecensa",/ALECTINIB/],["lorbrena",/LORLATINIB/],["lorviqua",/LORLATINIB/],["tafinlar",/DABRAFENIB/],["mekinist",/TRAMETINIB/],["retevmo",/SELPERCATINIB/],["retsevmo",/SELPERCATINIB/],["rydapt",/MIDOSTAURIN/],["orserdu",/ELACESTRANT/],["hydrea",/HYDROXYUREA/],["purinethol",/MERCAPTOPURINE/],["leukeran",/CHLORAMBUCIL/],["alkeran",/MELPHALAN/],["navelbine",/VINORELBINE/],["afinitor",/EVEROLIMUS/],
 ["biktarvy",/BICTEGRAVI/],["descovy",/EMTRICITABINE/],["tivicay",/^DOLUTEGRAVIR 50 MG$/],["dovato",/DOLUTEGRAVIR.*LAMIVUDINE/],["rezolsta",/DARUNAVIR/],["prezcobix",/DARUNAVIR/],["kaletra",/LOPINAVIR/],["paxlovid",/NIRMATRELVIR/],["sovaldi",/SOFOSBUVIR/],["baraclude",/ENTECAVIR/],["vemlidy",/TENOFOVIR ALFENAMIDE/],["prevymis",/LETERMOVIR/],["valcyte",/VALGANCICLOVIR/],["sirturo",/BEDAQUILINE/],["lagevrio",/MOLNUPIRAVIR/],["avigan",/FAVIPIRAVIR/],["riamet",/ARTEMETHER/],["coartem",/ARTEMETHER/],["malarone",/ATOVAQUONE/],
 ["zofran",/ONDANSETRON/],["motilium",/DOMPERIDONE/],["maxolon",/METOCLOPRAMIDE/],["stemetil",/PROCHLORPERAZINE/],["emend",/APREPITANT/],["akynzeo",/NETUPITANT/],["buscopan",/HYOSCINE/],["duspatalin",/MEBEVERINE/],["colofac",/MEBEVERINE/],["pentasa",/MESALAZINE.*S\/R/],["asacol",/MESALAZINE (400|1600)/],["mezavant",/MESALAZINE 1200|MESALAZINE.*MR/],["entocort",/BUDESONIDE 3/],["budenofalk",/BUDESONIDE 3/],["cortiment",/BUDESONIDE 9/],["creon",/PANCREATIC ENZYMES/],["ursofalk",/URSODEOXYCHOLIC/],["daflon",/DIOSMIN/],["xenical",/ORLISTAT/],
 ["singulair",/MONTELUKAST/],["aerius",/DESLORATADINE/],["xyzal",/LEVOCETRIZINE/],["telfast",/FEXOFENADINE/],["medrol",/METHYLPREDNISOLONE/],["florinef",/FLUDROCORTISONE/],["dostinex",/CABERGOLIN/],["duphaston",/DYDROGESTERONE 10MG$/],["femoston",/DYDROGESTERONE.*ESTRADIOL/],["primolut",/NORETHISTERONE/],["visanne",/DIENOGEST/],["provera",/MEDROXYPROGESTERONE/],["clomid",/CLOMIPHENE/],["evista",/RALOXIFENE/],["livial",/TIBOLONE/],["cerazette",/DESOGESTREL/],["lioresal",/BACLOFEN/],["zanaflex",/TIZANIDINE/],["mestinon",/PYRIDOSTIGMINE/],["imigran",/SUMATRIPTAN/],["zomig",/ZOLMITRIPTAN/],["betaserc",/BETAHISTINE/],["stugeron",/CINNARIZINE/],["sandocal",/SANDOCAL/],["calcichew",/CALCIUM CARBONATE.*CHEW/],["slow-k",/POT.CHLORIDE/]];
function brandHits(t){var out=[];BR.forEach(function(b){if(t.indexOf(" "+norm(b[0])+" ")<0)return;(HM.items||[]).forEach(function(it,ix){if(b[1].test(it.n.toUpperCase()))out.push({b:b[0],ix:ix});});});return out;}
function hgroup(id){return HG[typeof id==="string"?id:"d"+id]||null;}
var STOP={"can":1,"crush":1,"crushed":1,"split":1,"tablet":1,"tablets":1,"capsule":1,"capsules":1,"open":1,"opened":1,"tube":1,"tubes":1,"feeding":1,"enteral":1,"through":1,"given":1,"divided":1,"divide":1,"halved":1,"which":1,"there":1};
function match(q){var t=" "+norm(q)+" ",hits=[],used=[];
 for(var i=0;i<KEYS.length;i++){var K=KEYS[i],at=t.indexOf(" "+K.k+" ");if(at<0)continue;
  if(used.some(function(u){return at+1<u[1]&&at+1+K.k.length>u[0];}))continue;used.push([at+1,at+1+K.k.length]);hits.push(K);}
 if(!hits.length){norm(q).split(" ").filter(function(w){return w.length>=5&&!STOP[w];}).forEach(function(w){KEYS.forEach(function(K){if(K.k.indexOf(w)===0&&K.pi==null&&!hits.some(function(h){return h.id===K.id;}))hits.push(K);});});hits=hits.slice(0,3);}
 for(var j=0;j<HKEYS.length;j++){var HK=HKEYS[j],at2=t.indexOf(" "+HK.k+" ");if(at2<0)continue;if(used.some(function(u){return at2+1<u[1]&&at2+1+HK.k.length>u[0];}))continue;used.push([at2+1,at2+1+HK.k.length]);hits.push({k:HK.k,id:HK.id});}
 var hf={};brandHits(t).forEach(function(bh){var it=HM.items[bh.ix],gid=it.d!=null?it.d:"h:"+norm(it.k||hlabel(it.n));if(!HG[typeof gid==="string"?gid:"d"+gid])return;
  if(!hits.some(function(h){return h.id===gid;}))hits.push({k:bh.b,id:gid});(hf[gid]=hf[gid]||[]).push(bh.ix);});
 var ids=[],brand={};hits.forEach(function(h){if(ids.indexOf(h.id)<0)ids.push(h.id);if(h.pi!=null)(brand[h.id]=brand[h.id]||[]).push(h.pi);});
 return {ids:ids.slice(0,3),brand:brand,hf:hf};}
var W={crush:/\b(crush\w*|grind\w*|pulveri[sz]\w*|pestle)\b/i,split:/\b(split\w*|halv\w*|halves|divid\w*|quarter\w*|break\w*|broken|score[ds]?|cut)\b/i,
 open:/\b(open\w*|sprinkl\w*|empt\w*|capsule contents?|contents of the capsule)\b/i,disperse:/\b(dispers\w*|dissolv\w*)\b/i};
var ROUTE=/\b(crush\w*|split\w*|halv\w*|divid\w*|dispers\w*|ng|ngt|nasogastric|peg|pej|rig|nj|gj|gastrostomy|jejunostomy|nasojejunal|enteral\w*|feeding tubes?|via (the )?tube|through (the )?tube|down (the )?tube|tube[- ]?fe\w*|tube administration|open (the |a )?capsules?|opened capsules?|chew\w*)\b/i;
function parse(q){var m=match(q),intent="general";
 if(W.crush.test(q))intent="crush";else if(W.split.test(q))intent="split";else if(W.open.test(q))intent="open";else if(W.disperse.test(q))intent="crush";
 return {ids:m.ids,brand:m.brand,hf:m.hf,intent:intent,route:ROUTE.test(q),found:m.ids.length>0};}

/* ---------- the clear answer: one sentence per verdict group ---------- */
function groupBy(list){var g={};list.forEach(function(x){var k=x.p.v;(g[k]=g[k]||[]).push(x);});return g;}
function prodName(p){return String(p.b).replace(/\s+/g," ")+(p.f?" · "+p.f:"");}
function headline(d,intent,only){
 var all=(d.pr||[]).map(function(p,i){return {p:p,i:i};}),solids=all.filter(function(x){return SOLID[x.p.kind];});
 if(only&&only.length)solids=solids.filter(function(x){return only.indexOf(x.i)>-1;}).concat([]),all=all.filter(function(x){return only.indexOf(x.i)>-1;});
 var tabs=solids.filter(function(x){return !isCap(x.p);}),caps=solids.filter(function(x){return isCap(x.p);});
 var pool=intent==="open"?(caps.length?caps:solids):intent==="crush"||intent==="split"?(tabs.length?tabs:solids):solids;
 if(intent==="split"){var st=tabs.filter(function(x){return x.p.s;});
  if(!tabs.length)return {tone:"nd",big:"No tablets listed",line:"The handbook lists no tablets for "+d.n+"."};
  if(!st.length)return {tone:"nd",big:"Not stated",line:"The handbook does not say whether these tablets can be split. Do not split modified-release or enteric-coated tablets unless the product information allows it."};
  var y=st.filter(function(x){return x.p.s==="yes";}),n=st.filter(function(x){return x.p.s==="no";});
  return {tone:n.length&&!y.length?"bad":y.length&&!n.length?"ok":"warn",big:n.length&&!y.length?"No":y.length&&!n.length&&st.length===tabs.length?"Yes":"Depends on the product",
   line:(y.length?"Scored, can be split: "+y.map(function(x){return prodName(x.p);}).join("; ")+". ":"")+(n.length?"Do not split: "+n.map(function(x){return prodName(x.p);}).join("; ")+". ":"")+(st.length<tabs.length?"Not stated for the other tablets.":"")};}
 if(!pool.length){var liq=all.filter(function(x){return x.p.v==="liquid";});
  return liq.length?{tone:"liq",big:"Liquid available",line:"No tablets or capsules are listed for "+d.n+"; use the liquid: "+liq.map(function(x){return prodName(x.p);}).join("; ")+"."}:{tone:"nd",big:"No oral solid listed",line:"See the handbook method below."};}
 var cls={};pool.forEach(function(x){cls[(V[x.p.v]||V.nodata).cls]=1;});var k=Object.keys(cls);
 var verb=intent==="open"?"opened":"crushed";
 var allD=pool.every(function(x){return x.p.v==="disperse";}),nc=pool.some(function(x){return (x.p.n||[]).indexOf("no-crush")>-1;});
 var noC=pool.every(function(x){return x.p.v==="no"||(x.p.v==="disperse"&&(x.p.n||[]).indexOf("no-crush")>-1);});
 if(intent!=="open"&&noC&&nc)return {tone:"bad",big:"No: do not crush",line:null,groups:groupBy(pool),verb:verb,sub:"Disperse the whole tablet in water in a closed syringe instead."};
 if(k.length===1&&k[0]==="pos"&&nc)return {tone:"warn",big:"Do not crush: disperse the whole tablet instead",line:null,groups:groupBy(pool),verb:verb};
 var big=k.length===1&&k[0]==="pos"?(allD?"Crushing not needed: disperses in water":"Yes"):k.length===1&&k[0]==="neg"?"No":k.length===1&&k[0]==="nd"?"No product data":"Depends on the product";
 var tone=big.indexOf("Yes")===0||big.indexOf("Crushing not needed")===0?"ok":big==="No"?"bad":big==="No product data"?"nd":"warn";
 return {tone:tone,big:big,line:null,groups:groupBy(pool),verb:verb};}

/* ---------- card ---------- */
function upd(d){if(!d.u)return "";var R=DATA.refs,refs=(d.u[1]||[]).map(function(k){var r=R.filter(function(x){return x[0]===k;})[0];return r?(r[2]?'<a href="'+esc(r[2])+'" target="_blank" rel="noopener">'+esc(r[1])+'</a>':esc(r[1])):esc(k);});
 return '<div class="en-upd"><p class="en-lab">Current guidance — takes precedence over the handbook</p><p>'+esc(d.u[0])+'</p>'+(refs.length?'<p class="en-ref">'+refs.join("<br>")+'</p>':'')+'</div>';}
function row(p,hi){var v=V[p.v]||V.nodata,notes=(p.n||[]).map(noteTxt).filter(Boolean);
 return '<tr class="'+(hi?"en-hi":"")+'"><td data-l="Product"><b>'+esc(p.b)+'</b></td><td data-l="Form">'+esc(p.f||"—")+'</td><td data-l="'+(isCap(p)?"Open capsule":"Crush")+'"><span class="en-v t-'+v.tone+'">'+esc(SHORT[p.v]&&isCap(p)&&p.v==="yes"?"Open ✓":isCap(p)&&p.v==="no"?"Do not open":SHORT[p.v]||"No data")+'</span></td><td data-l="Split">'+(SOLID[p.kind]&&!isCap(p)?'<span class="en-s s-'+(p.s||"ns")+'">'+esc(sLabel(p))+'</span>':'<span class="en-s s-na">—</span>')+'</td><td data-l="Note">'+esc(notes.join(". "))+'</td></tr>';}
function isCapItem(it){return /\bCAPS?\b|CAPSULE/i.test(it.n)||it.f==="cap";}
function hHead(items,intent){var pool=items;
 if(intent==="open"){var c=items.filter(isCapItem);if(c.length)pool=c;}else if(intent==="crush"||intent==="split"){var t=items.filter(function(it){return !isCapItem(it);});if(t.length)pool=t;}
 if(intent==="split"){var y=pool.filter(function(it){return it.s==="yes";}),n=pool.filter(function(it){return it.s==="no";});
  if(!y.length&&!n.length)return {tone:"nd",big:"Not stated",line:"No accredited source states whether these HMC tablets can be split. Do not split modified-release, enteric-coated or film-coated hazardous tablets unless the product information allows it.",pool:pool};
  return {tone:n.length&&!y.length?"bad":y.length&&!n.length?"ok":"warn",big:n.length&&!y.length?"No":y.length===pool.length?"Yes":"Depends on the item",pool:pool,split:1};}
 if(intent!=="split"&&pool.length&&pool.every(function(it){return it.dz;}))return {tone:"warn",big:"Do not crush: dissolve or disperse it instead",pool:pool,dz:1};
 var C=function(v){return {yes:"pos",disperse:"pos",open:"pos",granules:"cond",hazard:"cond",caution:"cond",no:"neg",nottube:"neg",avoid:"neg",nodata:"nd",na:"nd","rule-crush":"rule","rule-open":"rule"}[v]||"nd";};
 var cl={};pool.forEach(function(it){cl[C(it.v)]=1;});var k=Object.keys(cl);
 var big=k.length===1&&k[0]==="pos"?(pool.every(function(it){return it.v==="disperse";})?"Yes: disperse whole in water (do not crush)":"Yes"):k.length===1&&k[0]==="neg"?"No":k.length===1&&k[0]==="rule"?"Probably, but not verified":k.length===1&&k[0]==="nd"?"No accredited data":k.length===1&&k[0]==="cond"&&pool.every(function(it){return it.v==="hazard";})?"Only with hazardous-drug precautions":k.length===1&&k[0]==="cond"&&pool.every(function(it){return it.v==="granules";})?"Do not crush: give the pellets or granules whole":k.length===1&&k[0]==="cond"&&pool.every(function(it){return it.v==="caution";})?"Ask the specialist before crushing":"Depends on the item";
 var tone=big.indexOf("Yes")===0?"ok":big==="No"?"bad":big.indexOf("Probably")===0||big==="No accredited data"?"nd":"warn";
 return {tone:tone,big:big,pool:pool};}
function srcList(keys){return keys.map(function(k){var r=(HM.src||{})[k];return r?(r[1]?'<a href="'+esc(r[1])+'" target="_blank" rel="noopener">'+esc(r[0])+'</a>':esc(r[0])):esc(k);});}
function hBlock(G,intent,withHead,focus){var items=G.items.map(function(i){return HM.items[i];}),fitems=focus&&focus.length?focus.map(function(i){return HM.items[i];}):items,h=hHead(fitems,intent),H="";
 if(withHead){var q=intent==="open"?"Can the capsules be opened?":intent==="split"?"Can the tablets be split?":intent==="crush"?"Can it be crushed?":"Can it be crushed or opened?";
  H+='<div class="en-ans t-'+h.tone+'"><p class="en-q">'+esc(q)+' · '+(focus&&focus.length?'the HMC item you asked about':'HMC formulary items')+'</p><p class="en-big">'+esc(h.big)+'</p>';
  if(h.line)H+='<p class="en-line">'+esc(h.line)+'</p>';
  H+='<ul class="en-glist">'+h.pool.map(function(it){var V2=HV[it.v]||HV.nodata,lab=intent==="split"?(it.s==="yes"?"Can be split":it.s==="no"?"Do not split":"Split not stated"):V2[0],tn=intent==="split"?(it.s==="yes"?"ok":it.s==="no"?"bad":"nd"):V2[1];
   return '<li><span class="en-v t-'+tn+'">'+esc(lab)+'</span> <b>'+esc(it.n)+'</b> <span class="en-kn">('+esc(it.i)+')</span>'+(it.dz&&intent!=="split"?'<span class="en-dz"><b>Don\'t crush. Dissolve instead:</b> '+esc(it.veh)+'</span>':'')+'</li>';}).join("")+'</ul></div>';}
 var all=[];items.forEach(function(it){it.r.forEach(function(r){if(all.indexOf(r)<0)all.push(r);});});
 H+='<details class="en-det en-hmc"'+(withHead?' open':'')+'><summary>HMC formulary items ('+items.length+'): how to give each one and the evidence</summary><div class="en-tw"><table class="en-t"><thead><tr><th>HMC item</th><th>Crush / open</th><th>Split</th><th>How / caution</th><th>Evidence</th></tr></thead><tbody>'+
  items.map(function(it){var V2=HV[it.v]||HV.nodata;return '<tr><td data-l="HMC item"><b>'+esc(it.n)+'</b><br><span class="en-kn">'+esc(it.i)+'</span></td><td data-l="Crush / open"><span class="en-v t-'+V2[1]+'">'+esc(V2[0])+'</span>'+(it.dz?'<span class="en-dz"><b>Don\'t crush. Dissolve instead:</b> '+esc(it.veh)+'</span>':'')+'</td><td data-l="Split"><span class="en-s s-'+(it.s||"ns")+'">'+(it.s==="yes"?"Can be split":it.s==="no"?"Do not split":"Not stated")+'</span></td><td data-l="How / caution">'+esc(it.t)+'</td><td data-l="Evidence"><span class="en-lv l-'+esc(it.l)+'">'+esc(LV[it.l]||it.l)+'</span><br><span class="en-kn">'+esc(it.r.join(", "))+'</span></td></tr>';}).join("")+
  '</tbody></table></div><ol class="en-refs">'+srcList(all).map(function(x,i){return '<li><b>'+esc(all[i])+'</b> '+x+'</li>';}).join("")+'</ol></details>';
 return H;}
function hcard(G,intent,focus){var items=G.items.map(function(i){return HM.items[i];}),hz=items.some(function(it){return /hazard/i.test(it.t);});
 return '<div class="en-card"><div class="en-head"><p class="en-cat">Enteral tube administration · HMC formulary · checked '+esc(HM.checked||"")+'</p><h3>'+esc(G.label)+'</h3><div class="en-tags"><span class="en-tag t-m">Not in the 2007 handbook</span>'+(hz?'<span class="en-tag t-hz">Handling hazard</span>':'')+'</div></div>'+hBlock(G,intent,true,focus)+
  '<p class="en-src">Cross-checked against ISMP, ASPEN 2026, NHS SPS, NHS Grampian, Farm Hosp 2021, NIOSH 2024 and EMA product information. "General rule only" means no product-specific source was found: confirm with the SmPC before crushing.</p></div>';}
function card(d,intent,brandIdx,focus){var h=headline(d,intent,null),ML=DATA.mlab,hb=brandIdx&&brandIdx.length?brandIdx:[];
 var H='<div class="en-card"><div class="en-head"><p class="en-cat">Enteral tube administration · Handbook p.'+esc(d.p)+'</p><h3>'+esc(d.n)+'</h3><div class="en-tags">'+(ML[d.m]?'<span class="en-tag t-m">Best option: '+esc(ML[d.m])+'</span>':'')+(d.dn?'<span class="en-tag t-dn">Some forms must not be crushed</span>':'')+(d.hz?'<span class="en-tag t-hz">Handling hazard</span>':'')+(d.fb?'<span class="en-tag t-fb">Feed timing matters</span>':'')+'</div></div>';
 /* the direct answer */
 H+=upd(d);
 var HGd=hgroup(d.id);if(HGd){H+=hBlock(HGd,intent,true,focus);H+='<p class="en-sub">Handbook products (UK, 2007)'+(brandIdx&&brandIdx.length?' · the brand you asked about':'')+'</p>';}
 var q=intent==="open"?"Can the capsules be opened?":intent==="split"?"Can the tablets be split?":intent==="crush"?"Can it be crushed?":"Can it be crushed or opened?";
 H+='<div class="en-ans t-'+h.tone+'"><p class="en-q">'+esc(q)+'</p><p class="en-big">'+esc(h.big)+'</p>';
 if(hb.length){H+='<ul class="en-glist">'+hb.map(function(i){var p=d.pr[i];return p?'<li><span class="en-v t-'+(V[p.v]||V.nodata).tone+'">'+esc(intent==="split"?sLabel(p):vLabel(p))+'</span> <b>'+esc(p.b)+'</b> '+esc(p.f||"")+((p.n||[]).filter(function(n){return KEY[n];}).length?' <span class="en-kn">('+esc((p.n||[]).filter(function(n){return KEY[n];}).map(noteTxt).join("; "))+')</span>':'')+'</li>':"";}).join("")+'</ul>';}
 else if(h.line)H+='<p class="en-line">'+esc(h.line)+'</p>';
 else if(h.groups){var order=["yes","disperse","granules","bicarb","caution","mixed","no","avoid","unsuitable","nodata","extemp","disc"];
  var allP=[];Object.keys(h.groups).forEach(function(g){allP=allP.concat(h.groups[g]);});
  var common=Object.keys(KEY).filter(function(n){return allP.length>1&&allP.every(function(x){return (x.p.n||[]).indexOf(n)>-1;});});
  if(allP.some(function(x){return (x.p.n||[]).indexOf("hazard")>-1;})&&common.indexOf("hazard")<0)common.push("hazard");
  if(h.sub)H+='<p class="en-line"><b>'+esc(h.sub)+'</b></p>';
  H+='<ul class="en-glist">'+order.filter(function(k){return h.groups[k];}).map(function(k){var L=h.groups[k],cap=L.every(function(x){return isCap(x.p);});
   return '<li><span class="en-v t-'+V[k].tone+'">'+esc(cap?V[k].c:V[k].t)+'</span> '+L.map(function(x){var kn=(x.p.n||[]).filter(function(n){return KEY[n]&&common.indexOf(n)<0&&!(h.sub&&n==="no-crush");}).map(noteTxt);return '<b>'+esc(x.p.b)+'</b> '+esc(x.p.f||"")+(kn.length?' <span class="en-kn">('+esc(kn.join("; "))+')</span>':'');}).join("; ")+'</li>';}).join("")+'</ul>';
  if(common.length)H+='<p class="en-common">⚠ '+esc(common.map(noteTxt).join(". "))+'.</p>';}
 H+='</div>';
 H+='<div class="en-how"><p class="en-lab">How to give it via the tube</p><p>'+esc(d.h)+'</p></div>';
 H+='<dl class="en-dl"><div><dt>Feed</dt><dd>'+esc(d.f||"—")+'</dd></div><div><dt>Jejunal tube</dt><dd>'+esc(d.j||"—")+'</dd></div><div><dt>Other routes</dt><dd>'+esc(d.a||"—")+'</dd></div>'+(d.c?'<div class="en-cw"><dt>Caution</dt><dd>'+esc(d.c)+'</dd></div>':'')+'</dl>';
 var pr=d.pr||[];if(pr.length){H+='<details class="en-det"'+(intent!=="general"||hb.length?' open':'')+'><summary>All products in the handbook ('+pr.length+')</summary><div class="en-tw"><table class="en-t"><thead><tr><th>Product</th><th>Form &amp; strength</th><th>Crush / open</th><th>Split</th><th>Note</th></tr></thead><tbody>'+pr.map(function(p,i){return row(p,hb.indexOf(i)>-1);}).join("")+'</tbody></table></div></details>';}
 H+='<p class="en-src">'+esc(DATA.source)+', p.'+esc(d.p)+' (summarised). Products are the UK products listed in 2007: check the product you hold and its current product information.</p></div>';
 return H;}
function cardsFor(q,intent){var P=parse(q);intent=intent||P.intent;return {P:P,html:P.ids.map(function(id){return typeof id==="string"?(HG[id]?hcard(HG[id],intent,(P.hf||{})[id]):""):card(byId[id],intent,P.brand[id],(P.hf||{})[id]);}).join("")};}

/* ---------- conversation ---------- */
function article(q){var out=document.getElementById("askOut");var art=document.createElement("article");art.className="qa as-enteral";var qp=document.createElement("p");qp.className="qa-q";qp.textContent=q;art.appendChild(qp);
 var a=document.createElement("div");a.className="qa-a";a.innerHTML='<span class="qa-av" aria-hidden="true"></span><div class="qa-body"><p class="as-badge m-enteral"><i></i>Enteral tube · crush, split, open</p></div>';art.appendChild(a);out.hidden=false;out.appendChild(art);return {art:art,body:a.querySelector(".qa-body")};}
function fu(body,items){var f=document.createElement("div");f.className="bk-fu";items.forEach(function(x){var b=document.createElement("button");b.type="button";b.textContent=x;b.setAttribute("data-q",x);f.appendChild(b);});body.appendChild(f);}
function strip(d){return String(d.n).replace(/\s*\(.*?\)/g,"").replace(SALT,"").replace(/\s+/g," ").trim();}
var SN=null;function shortN(d){if(!SN||SN._n!==D.length){SN={_n:D.length};var c={};D.forEach(function(x){var k=strip(x).toLowerCase();c[k]=(c[k]||0)+1;});
 D.forEach(function(x){var k=strip(x);var full=String(x.n).replace(/\s*\(.*?\)/g,"").trim();var ok=k.length>=4&&c[k.toLowerCase()]===1;if(ok){var m=match("can "+k+" be crushed");ok=m.ids.length===1&&m.ids[0]===x.id;}SN[x.id]=ok?k:full;});}return SN[d.id]||d.n;}
var DZQ=/\b(dissolv\w*|dispers\w*)\b.*\b(instead|but|list|which|what|medicines|meds|items|all)\b|\b(can.?t|cannot|can not|must not|do not|don.?t|not)\s+(be\s+)?crush\w*\s+but\b|\bdissolve list\b/i;
var LISTQ=/\b((do[- ]not[- ]|dont[- ])?crush(ing)? list|enteral (tube )?list|all (the )?(hmc )?(oral )?(medicines|meds|items|drugs)|a ?- ?z|full list|list (all|every)|show all)\b/i;
function listCard(){var items=(HM.items||[]).slice().sort(function(a,b){return a.n.localeCompare(b.n);}),cnt={};items.forEach(function(it){var t=(HV[it.v]||HV.nodata)[1];cnt[t]=(cnt[t]||0)+1;});
 return '<div class="en-card en-list"><div class="en-head"><p class="en-cat">Enteral tube administration · HMC formulary · checked '+esc(HM.checked||"")+'</p><h3>HMC crush list: '+items.length+' tablets and capsules</h3><div class="en-tags"><span class="en-tag">'+(cnt.ok||0)+' can be given</span><span class="en-tag t-dn">'+(cnt.bad||0)+' do not crush</span><span class="en-tag t-fb">'+(cnt.warn||0)+' with conditions</span><span class="en-tag">'+(cnt.nd||0)+' no data / rule only</span><span class="en-tag t-fb">'+items.filter(function(it){return it.dz;}).length+' dissolve instead of crushing</span></div></div>'+
  '<div class="en-lf"><label><span class="en-lab">Find a medicine, brand or item number</span><input type="search" class="en-lq" placeholder="e.g. metformin, Duodart, 8900005446" autocomplete="off"></label><div class="en-lc" role="group" aria-label="Filter by verdict"><button type="button" data-t="" aria-pressed="true">All</button><button type="button" data-t="ok" aria-pressed="false">Can be given</button><button type="button" data-t="bad" aria-pressed="false">Do not crush</button><button type="button" data-t="warn" aria-pressed="false">Conditions</button><button type="button" data-t="nd" aria-pressed="false">No data</button><button type="button" data-t="dz" aria-pressed="false">Don\'t crush, dissolve instead</button></div><p class="en-lcount"></p></div>'+
  '<div class="en-tw"><table class="en-t"><thead><tr><th>HMC item</th><th>Crush / open</th><th>Split</th><th>How / caution</th><th>Evidence</th></tr></thead><tbody>'+
  items.map(function(it){var V2=HV[it.v]||HV.nodata;return '<tr data-t="'+V2[1]+'" data-dz="'+(it.dz?1:0)+'" data-s="'+esc((it.n+" "+it.i+" "+BR.filter(function(b){return b[1].test(it.n.toUpperCase());}).map(function(b){return b[0];}).join(" ")).toLowerCase())+'"><td data-l="HMC item"><b>'+esc(it.n)+'</b><br><span class="en-kn">'+esc(it.i)+'</span></td><td data-l="Crush / open"><span class="en-v t-'+V2[1]+'">'+esc(V2[0])+'</span>'+(it.dz?'<span class="en-dz"><b>Don\'t crush. Dissolve instead:</b> '+esc(it.veh)+'</span>':'')+'</td><td data-l="Split"><span class="en-s s-'+(it.s||"ns")+'">'+(it.s==="yes"?"Can be split":it.s==="no"?"Do not split":"Not stated")+'</span></td><td data-l="How / caution">'+esc(it.t)+'</td><td data-l="Evidence"><span class="en-lv l-'+esc(it.l)+'">'+esc(LV[it.l]||it.l)+'</span><br><span class="en-kn">'+esc(it.r.join(", "))+'</span></td></tr>';}).join("")+
  '</tbody></table></div><ol class="en-refs">'+Object.keys(HM.src||{}).map(function(k){return '<li><b>'+esc(k)+'</b> '+srcList([k])[0]+'</li>';}).join("")+'</ol></div>';}
function wireList(root,pre){var q=root.querySelector(".en-lq"),bs=root.querySelectorAll(".en-lc button"),rows=root.querySelectorAll("tbody tr"),c=root.querySelector(".en-lcount"),tone=pre||"";
 for(var k=0;k<bs.length;k++)bs[k].setAttribute("aria-pressed",bs[k].getAttribute("data-t")===tone?"true":"false");
 function run(){var v=(q.value||"").toLowerCase().trim(),n=0;for(var i=0;i<rows.length;i++){var r=rows[i],ok=(!tone||(tone==="dz"?r.getAttribute("data-dz")==="1":r.getAttribute("data-t")===tone))&&(!v||r.getAttribute("data-s").indexOf(v)>-1);r.hidden=!ok;if(ok)n++;}c.textContent=n+" of "+rows.length+" items shown";}
 q.addEventListener("input",run);for(var i=0;i<bs.length;i++)bs[i].addEventListener("click",function(e){tone=e.currentTarget.getAttribute("data-t");for(var j=0;j<bs.length;j++)bs[j].setAttribute("aria-pressed",bs[j]===e.currentTarget?"true":"false");run();});run();}
var lastId=null;
function answer(q,ctx){
 if((LISTQ.test(q)||DZQ.test(q))&&!match(q).ids.length){var dzq=DZQ.test(q),A0=article(q),w0=document.createElement("div");w0.className="en-wrap";w0.innerHTML=listCard();A0.body.appendChild(w0);wireList(w0,dzq?"dz":"");
  track("enteral_ask",{q:"crush list",qlen:String(q).length,intent:"list",n:0});
  document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"enteral",intent:"list",title:"HMC crush list",art:A0.art}}));try{A0.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}return;}
 var C=cardsFor(q),P=C.P,A=article(q);
 if(!P.found&&ctx&&lastId!=null&&(byId[lastId]||HG[lastId])){P.ids=[lastId];P.found=true;C.html=typeof lastId==="string"?hcard(HG[lastId],P.intent):card(byId[lastId],P.intent,null);}
 if(!P.found){var t=document.createElement("div");t.className="bk-txt";t.innerHTML="<p>That medicine is not in the enteral tube handbook or on the HMC oral formulary list. Check the spelling or try the generic name.</p>";A.body.appendChild(t);}
 else{var w=document.createElement("div");w.className="en-wrap";w.innerHTML=C.html;A.body.appendChild(w);
  var id0=P.ids[0],d=typeof id0==="string"?null:byId[id0],n=name(id0),L=[];lastId=id0;var hasCap=d?(d.pr||[]).some(isCap):(HG[id0]?HG[id0].items.some(function(i){return isCapItem(HM.items[i]);}):false);
  if(P.intent!=="crush")L.push("Can "+n+" be crushed?");if(P.intent!=="split")L.push("Can "+n+" tablets be split?");if(P.intent!=="open"&&hasCap)L.push("Can "+n+" capsules be opened?");fu(A.body,L.slice(0,3));}
 track("enteral_ask",{q:P.found?String(q).slice(0,80):null,qlen:String(q).length,intent:P.intent,n:P.ids.length});
 document.dispatchEvent(new CustomEvent("assist:answer",{detail:{module:"enteral",intent:P.found?P.intent:"none",title:P.found?(typeof P.ids[0]==="string"?HG[P.ids[0]].label:byId[P.ids[0]].n):null,art:A.art}}));
 try{A.art.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}}
function name(id){if(typeof id==="string")return HG[id]?HG[id].label:null;var d=byId[id];return d?shortN(d):null;}
function counts(){var n=0;D.forEach(function(d){n+=(d.pr||[]).length;});return {drugs:D.length,products:n};}
window.Enteral={brands:BR,dzQ:DZQ,listQ:LISTQ,listCard:listCard,hmcVerdicts:HV,hmc:HM,hreindex:hreindex,hgroup:hgroup,lastId:function(){return lastId;},clear:function(){lastId=null;},parse:parse,match:match,cardsFor:cardsFor,answer:answer,reindex:reindex,data:DATA,byId:function(id){return byId[id];},name:name,counts:counts,verdicts:V,notes:NOTE,route:ROUTE,headline:headline};
})();
