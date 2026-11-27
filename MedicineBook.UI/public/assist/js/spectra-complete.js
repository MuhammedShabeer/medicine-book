/* Spectra Complete (Hulool 360° Assist, 21 Nov 2026).
   Adds every remaining anti-infective agent (systemic and topical, regardless of HMC formulary status) and the organisms
   they need, on top of the verified Spectra 2.2 chart (app.js, unchanged). Every coverage cell cites an accredited source:
   FDA prescribing information (DailyMed), UK SmPC (emc), IDSA / CDC / WHO / ACG / AASLD-IDSA / DHHS / ACIP guidance.
   Loaded right after app.js; it extends the same data structures, then re-renders. */
(function(){
"use strict";
if(typeof GROUPS==="undefined"||typeof DRUG26==="undefined")return;
var TOP="Topical (skin, eye, ear, vaginal)";

/* ---------- references ---------- */
function addRef(k,t,u){k=String(k).toUpperCase();if(REFNUM[k])return k;REFS.push([k,t,u]);REFNUM[k]=REFS.length;return k;}
function lab(name){return addRef("L:"+name,"FDA prescribing information: "+name+" (DailyMed)","https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query="+encodeURIComponent(name));}
function smpc(name){return addRef("S:"+name,"UK Summary of Product Characteristics: "+name+" (emc)","https://www.medicines.org.uk/emc/search?q="+encodeURIComponent(name));}
[
 ["ACG24","Chey WD, et al. ACG Clinical Guideline: Treatment of Helicobacter pylori Infection. Am J Gastroenterol 2024;119:1730-53","https://gi.org/guidelines/"],
 ["SSTI14","Stevens DL, et al. Practice Guidelines for the Diagnosis and Management of Skin and Soft Tissue Infections: 2014 Update by IDSA. Clin Infect Dis 2014;59:e10-52","https://www.idsociety.org/practice-guideline/skin-and-soft-tissue-infections/"],
 ["HISTO07","Wheat LJ, et al. Clinical Practice Guidelines for the Management of Patients with Histoplasmosis: 2007 Update by IDSA. Clin Infect Dis 2007;45:807-25","https://www.idsociety.org/practice-guideline/histoplasmosis/"],
 ["BLASTO08","Chapman SW, et al. Clinical Practice Guidelines for the Management of Blastomycosis: 2008 Update by IDSA. Clin Infect Dis 2008;46:1801-12","https://www.idsociety.org/practice-guideline/blastomycosis/"],
 ["COCCI16","Galgiani JN, et al. 2016 IDSA Clinical Practice Guideline for the Treatment of Coccidioidomycosis. Clin Infect Dis 2016;63:e112-46","https://www.idsociety.org/practice-guideline/coccidioidomycosis/"],
 ["BABE20","Krause PJ, et al. Clinical Practice Guidelines by IDSA, SHEA and others: 2020 Guideline on Diagnosis and Management of Babesiosis. Clin Infect Dis 2021;72:e49-64","https://www.idsociety.org/practice-guideline/babesiosis/"],
 ["CDCBABE","CDC. Clinical Care of Babesiosis","https://www.cdc.gov/babesiosis/hcp/clinical-care/index.html"],
 ["LEP18","WHO. Guidelines for the diagnosis, treatment and prevention of leprosy, 2018","https://www.who.int/publications/i/item/9789290226383"],
 ["HAT24","WHO. Guidelines for the treatment of human African trypanosomiasis, 2024 (fexinidazole now also recommended for rhodesiense HAT)","https://www.who.int/publications/i/item/9789240096035"],
 ["CHAGAS","CDC. Clinical Care of Chagas Disease (antiparasitic treatment)","https://www.cdc.gov/chagas/hcp/clinical-care/index.html"],
 ["LF","CDC. Clinical Treatment of Lymphatic Filariasis","https://www.cdc.gov/filarial-worms/hcp/clinical-care/index.html"],
 ["LOA","CDC. Clinical Treatment of Loiasis","https://www.cdc.gov/filarial-worms/hcp/clinical-care/loiasis.html"],
 ["ONCHO","CDC. Clinical Treatment of Onchocerciasis (ivermectin every 6 months; doxycycline 200 mg daily for 6 weeks; DEC should not be used)","https://www.cdc.gov/filarial-worms/hcp/clinical-care/onchocerciasis.html"],
 ["FASC","CDC. Fasciola: treatment (triclabendazole)","https://www.cdc.gov/parasites/fasciola/treatment.html"],
 ["CLON","CDC. Clonorchis and Opisthorchis: treatment (praziquantel or albendazole)","https://www.cdc.gov/parasites/clonorchis/treatment.html"],
 ["LICE","CDC. Clinical Care of Head Lice (products and age limits)","https://www.cdc.gov/lice/hcp/clinical-care/index.html"],
 ["AMEBA","CDC. Amebiasis: treatment of invasive and luminal infection","https://www.cdc.gov/amebiasis/hcp/clinical-care/index.html"],
 ["TOXOCDC","CDC. Toxoplasmosis: clinical care (including spiramycin in pregnancy)","https://www.cdc.gov/toxoplasmosis/hcp/clinical-care/index.html"],
 ["ACIP23","Jones JM, et al. Use of Nirsevimab for the Prevention of RSV Disease Among Infants and Young Children: ACIP, 2023. MMWR 2023;72:920-5","https://www.cdc.gov/mmwr/volumes/72/wr/mm7234a4.htm"],
 ["ACIP25","Moline HL, et al. Use of Clesrovimab for Prevention of RSV-Associated Lower Respiratory Tract Disease in Infants: ACIP, 2025. MMWR 2025;74(32)","https://www.cdc.gov/mmwr/volumes/74/wr/mm7432a3.htm"],
 ["PREP21","CDC. Preexposure Prophylaxis for the Prevention of HIV Infection in the United States, 2021 Update: Clinical Practice Guideline","https://www.cdc.gov/hivnexus/hcp/prep/index.html"],
 ["PERI","DHHS Panel. Recommendations for the Use of Antiretroviral Drugs During Pregnancy and Interventions to Reduce Perinatal HIV Transmission","https://clinicalinfo.hiv.gov/en/guidelines/perinatal"],
 ["HCVR","AASLD-IDSA. HCV Guidance: initial treatment by genotype and retreatment after DAA failure","https://www.hcvguidelines.org/"],
 ["HBV18","Terrault NA, et al. Update on Prevention, Diagnosis, and Treatment of Chronic Hepatitis B: AASLD 2018 Hepatitis B Guidance. Hepatology 2018;67:1560-99","https://www.aasld.org/practice-guidelines/chronic-hepatitis-b"],
 ["EML23","WHO Model List of Essential Medicines, 23rd list (2023)","https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02"],
 ["FDAOTE","US FDA. FDA approves treatment for uncomplicated urinary tract infections in adult women who have limited or no alternative oral antibacterial treatment options (sulopenem etzadroxil/probenecid), 25 Oct 2024","https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-new-treatment-uncomplicated-urinary-tract-infections-adult-women-who-have-limited-or-no"]
].forEach(function(r){addRef(r[0],r[1],r[2]);});

/* ---------- helpers: bacterial rows use the 2026 change model (badge + source), cells carry their own citations ---------- */
function C(t,r){return {q:t,r:r};}           /* conditional / limited, cited */
function Y(r){return {r:r};}                 /* active, cited */
function insertBac(nd){var d={c:nd.c,n:nd.n,src:nd.src,tag:nd.tag,why:nd.why,top:nd.top,complete:1,cov:nd.cov,chg:{},isNew:true};
 Object.keys(d.cov).forEach(function(o){d.chg[o]={t:"Added in Spectra Complete (Nov 2026)",src:nd.src,act:"new"};});
 var at=-1;DRUG26.forEach(function(x,i){if(x.c===d.c)at=i;});
 if(at>=0){DRUG26.splice(at+1,0,d);}else{DRUG26.push(d);}}
function addCov(list,dn,o,v,src){var d=list.find(function(x){return x.n===dn;});if(!d)return;d.cov[o]=v;if(d.chg)d.chg[o]={t:"Added in Spectra Complete (Nov 2026)",src:src||d.src||"LABEL",act:"new"};}
SRC.COMPLETE="Spectra Complete (Nov 2026): each cell cites its FDA label, UK SmPC or guideline";

/* ---------- new bacterial organisms ---------- */
[{id:"bv",f:"anae",n:"Bacterial vaginosis",s:"Gardnerella and mixed anaerobes",site:"Vagina; pregnancy",only26:1},
 {id:"hpylori",f:"gneg",n:"Helicobacter pylori",s:"",site:"Stomach, duodenum (peptic ulcer, gastric cancer risk)",only26:1}
].forEach(function(o){ORG26.push(o);ALLORGS.push(o);orgById[o.id]=o;});
SHORT.bv="Bacterial vaginosis";SHORT.hpylori="H. pylori";
ORGNOTE26.bv=["CDC 2021: metronidazole 500 mg orally twice daily for 7 days, metronidazole 0.75% gel intravaginally once daily for 5 days, or clindamycin 2% cream intravaginally at bedtime for 7 days. Alternatives: clindamycin orally or as ovules, secnidazole 2 g single oral dose, or tinidazole.",["CDC"]];
ORGNOTE26.hpylori=["ACG 2024: when antibiotic susceptibility is unknown, bismuth quadruple therapy (PPI, bismuth, tetracycline, metronidazole) for 14 days is preferred. Rifabutin-based triple therapy (omeprazole, amoxicillin, rifabutin) and vonoprazan–amoxicillin dual therapy are alternatives. Use clarithromycin- or levofloxacin-based regimens only when susceptibility is confirmed. Test for eradication after treatment.",["ACG24"]];

/* ---------- new bacterial agents (systemic) ---------- */
var B=[
 {c:"Cephalosporins",n:"Cefadroxil",src:"COMPLETE",cov:{strep:C("S. pyogenes pharyngitis; skin infections",[lab("cefadroxil")]),mssa:C("Skin infections",[lab("cefadroxil")]),gnb:C("UTI: E. coli, P. mirabilis, Klebsiella",[lab("cefadroxil")])}},
 {c:"Cephalosporins",n:"Cefaclor/cefprozil",src:"COMPLETE",cov:{strep:Y([lab("cefaclor"),lab("cefprozil")]),mssa:C("Skin infections",[lab("cefprozil")]),gnb:Y([lab("cefaclor")]),gnbbl:C("H. influenzae and M. catarrhalis β-lactamase producers",[lab("cefaclor"),lab("cefprozil")])}},
 {c:"Cephalosporins",n:"Cefpodoxime/cefdinir",src:"COMPLETE",cov:{strep:Y([lab("cefpodoxime"),lab("cefdinir")]),mssa:C("Skin infections",[lab("cefpodoxime"),lab("cefdinir")]),gnb:C("Respiratory; cefpodoxime also uncomplicated UTI (E. coli, Klebsiella, P. mirabilis)",[lab("cefpodoxime")]),gnbbl:C("H. influenzae and M. catarrhalis β-lactamase producers",[lab("cefdinir"),lab("cefpodoxime")])}},
 {c:"Cephalosporins",n:"Cefotetan",src:"COMPLETE",cov:{strep:Y([lab("cefotetan")]),mssa:Y([lab("cefotetan")]),gnb:Y([lab("cefotetan")]),gnbbl:Y([lab("cefotetan")]),pepto:Y([lab("cefotetan")]),bact:C("Not recommended for intra-abdominal infection: rising B. fragilis resistance",["IAI"]),ngon:C("Pelvic inflammatory disease: cefotetan 2 g IV q12h with doxycycline",["CDC"])}},
 {c:"Penicillins",n:"Flucloxacillin/dicloxacillin/oxacillin/nafcillin",src:"COMPLETE",cov:{mssa:Y([smpc("flucloxacillin"),lab("nafcillin"),lab("oxacillin")]),sepi:C("Methicillin-susceptible strains only",[smpc("flucloxacillin")]),strep:C("Flucloxacillin: also streptococcal infections (UK SmPC)",[smpc("flucloxacillin")])}},
 {c:"Penicillins",n:"Temocillin",src:"COMPLETE",cov:{gnb:Y([smpc("temocillin")]),gnbbl:Y([smpc("temocillin")]),esbl:C("Mainly urinary tract infection and bacteraemia from a urinary source",[smpc("temocillin")]),space:C("Active against AmpC-producing Enterobacterales; not Acinetobacter or Pseudomonas",[smpc("temocillin")])}},
 {c:"Carbapenems",n:"Sulopenem etzadroxil/probenecid (oral)",src:"COMPLETE",cov:{gnb:C("Uncomplicated UTI (E. coli, K. pneumoniae, P. mirabilis) in adult women with limited or no other oral options",["FDAOTE",lab("sulopenem")]),esbl:C("Cystitis only",["IDSA"])}},
 {c:"Other",n:"Trimethoprim (alone)",src:"COMPLETE",cov:{gnb:C("Uncomplicated cystitis; check local resistance",[lab("trimethoprim")])}},
 {c:"Lipoglycopeptides",n:"Dalbavancin",src:"COMPLETE",cov:{strep:C("Skin infections (S. pyogenes, S. agalactiae, S. dysgalactiae, S. anginosus group)",[lab("dalbavancin")]),entero:C("Vancomycin-susceptible E. faecalis; skin infections",[lab("dalbavancin")]),mssa:C("Skin infections (ABSSSI)",[lab("dalbavancin")]),camrsa:C("Skin infections (ABSSSI)",[lab("dalbavancin")]),hamrsa:C("Skin infections (ABSSSI)",[lab("dalbavancin")])}},
 {c:"Lipoglycopeptides",n:"Oritavancin",src:"COMPLETE",cov:{strep:C("Skin infections (S. pyogenes, S. agalactiae, S. dysgalactiae, S. anginosus group)",[lab("oritavancin")]),entero:C("Vancomycin-susceptible E. faecalis; skin infections",[lab("oritavancin")]),mssa:C("Skin infections (ABSSSI)",[lab("oritavancin")]),camrsa:C("Skin infections (ABSSSI)",[lab("oritavancin")]),hamrsa:C("Skin infections (ABSSSI)",[lab("oritavancin")])}},
 {c:"Lipoglycopeptides",n:"Telavancin",src:"COMPLETE",cov:{strep:C("Skin infections",[lab("telavancin")]),entero:C("Vancomycin-susceptible E. faecalis; skin infections",[lab("telavancin")]),mssa:C("Skin infections; HABP/VABP",[lab("telavancin")]),camrsa:C("Skin infections; HABP/VABP when alternatives are unsuitable",[lab("telavancin")]),hamrsa:C("Skin infections; HABP/VABP when alternatives are unsuitable",[lab("telavancin")])}},
 {c:"Tetracyclines",n:"Eravacycline",src:"COMPLETE",cov:{strep:C("S. anginosus group; intra-abdominal infection",[lab("eravacycline")]),entero:C("Intra-abdominal infection (E. faecalis, E. faecium)",[lab("eravacycline")]),mssa:C("Intra-abdominal infection",[lab("eravacycline")]),gnb:C("Intra-abdominal infection",[lab("eravacycline")]),gnbbl:C("Intra-abdominal infection",[lab("eravacycline")]),space:C("Enterobacter cloacae, Citrobacter freundii (intra-abdominal); not Pseudomonas",[lab("eravacycline")]),cre:C("Only when β-lactams are unsuitable; not for urinary or bloodstream infection",["IDSA"]),bact:C("Intra-abdominal infection",[lab("eravacycline")])}},
 {c:"Tetracyclines",n:"Omadacycline",src:"COMPLETE",cov:{strep:C("CAP (S. pneumoniae); skin (S. pyogenes, S. anginosus group)",[lab("omadacycline")]),entero:C("E. faecalis; skin infections",[lab("omadacycline")]),mssa:Y([lab("omadacycline")]),camrsa:C("Skin infections (ABSSSI)",[lab("omadacycline")]),gnb:C("H. influenzae, K. pneumoniae",[lab("omadacycline")]),myco:Y([lab("omadacycline")]),legion:Y([lab("omadacycline")])}},
 {c:"Fluoroquinolones",n:"Delafloxacin",src:"COMPLETE",cov:{strep:Y([lab("delafloxacin")]),entero:C("E. faecalis; skin infections",[lab("delafloxacin")]),mssa:Y([lab("delafloxacin")]),camrsa:C("Skin infections (ABSSSI)",[lab("delafloxacin")]),hamrsa:C("Skin infections (ABSSSI)",[lab("delafloxacin")]),gnb:Y([lab("delafloxacin")]),space:C("Enterobacter cloacae",[lab("delafloxacin")]),pseudo:C("Skin infections (ABSSSI)",[lab("delafloxacin")]),myco:C("CAP",[lab("delafloxacin")]),legion:C("CAP",[lab("delafloxacin")])}},
 {c:"Aminoglycosides",n:"Plazomicin",src:"COMPLETE",cov:{gnb:C("Complicated UTI incl. pyelonephritis",[lab("plazomicin")]),gnbbl:C("Complicated UTI",[lab("plazomicin")]),space:C("Enterobacter cloacae, P. mirabilis (complicated UTI)",[lab("plazomicin")]),esbl:C("Complicated UTI",[lab("plazomicin")]),cre:C("Complicated UTI only",[lab("plazomicin")])}},
 {c:"Pleuromutilins",n:"Lefamulin",src:"COMPLETE",cov:{strep:C("CAP: S. pneumoniae",[lab("lefamulin")]),mssa:C("CAP (methicillin-susceptible)",[lab("lefamulin")]),gnb:C("CAP: H. influenzae",[lab("lefamulin")]),myco:C("CAP",[lab("lefamulin")]),legion:C("CAP",[lab("lefamulin")])}},
 {c:"Other",n:"Fusidic acid (oral / IV)",src:"COMPLETE",cov:{mssa:Y([smpc("fusidic acid")]),camrsa:C("Susceptible strains; combine with another agent for systemic infection to limit resistance",[smpc("fusidic acid")]),hamrsa:C("Susceptible strains; combine with another agent",[smpc("fusidic acid")])}},
 {c:"Other",n:"Rifaximin / rifamycin SV (non-absorbed)",src:"COMPLETE",cov:{gnb:C("Travellers' diarrhoea from non-invasive E. coli only; not for systemic infection",[lab("rifaximin"),lab("rifamycin")])}},
 {c:"Other",n:"Methenamine hippurate",src:"COMPLETE",cov:{gnb:C("Prophylaxis of recurrent UTI only; not for treatment",[lab("methenamine hippurate")])}},
 {c:"Aminoglycosides",n:"Streptomycin",src:"COMPLETE",cov:{brucella:C("With doxycycline: alternative to doxycycline + rifampin",["BRUC"])}},
 {c:"Other",n:"Secnidazole",src:"COMPLETE",cov:{bv:C("2 g single oral dose: alternative",["CDC",lab("secnidazole")])}},
 {c:"Other",n:"Tinidazole",src:"COMPLETE",cov:{bv:C("Alternative",["CDC"])}},
 {c:"Other",n:"Rifabutin (H. pylori regimen)",src:"COMPLETE",cov:{hpylori:C("With omeprazole + amoxicillin (rifabutin triple therapy): option when susceptibility is unknown",["ACG24",lab("Talicia")])}},
 /* ---------- topical antibacterials ---------- */
 {c:TOP,top:1,n:"Mupirocin",src:"COMPLETE",cov:{strep:C("Impetigo (S. pyogenes)",[lab("mupirocin"),"SSTI14"]),mssa:C("Impetigo; nasal decolonisation",[lab("mupirocin"),"SSTI14"]),camrsa:C("Nasal decolonisation (nasal ointment)",[lab("mupirocin nasal")]),hamrsa:C("Nasal decolonisation (nasal ointment)",[lab("mupirocin nasal")])}},
 {c:TOP,top:1,n:"Retapamulin / ozenoxacin",src:"COMPLETE",cov:{strep:C("Impetigo",[lab("retapamulin"),lab("ozenoxacin"),"SSTI14"]),mssa:C("Impetigo (retapamulin: methicillin-susceptible only)",[lab("retapamulin"),lab("ozenoxacin")])}},
 {c:TOP,top:1,n:"Topical fusidic acid (cream, eye drops)",src:"COMPLETE",cov:{strep:C("Impetigo and skin infections",[smpc("fusidic acid cream")]),mssa:C("Impetigo; staphylococcal conjunctivitis (eye drops)",[smpc("fusidic acid cream"),smpc("fusidic acid eye drops")])}},
 {c:TOP,top:1,n:"Neomycin–polymyxin B–bacitracin (skin, eye, ear)",src:"COMPLETE",cov:{strep:C("Superficial eye and skin infections",[lab("neomycin polymyxin B bacitracin ophthalmic")]),mssa:C("Superficial eye and skin infections",[lab("neomycin polymyxin B bacitracin ophthalmic")]),gnb:C("H. influenzae, E. coli, Klebsiella (eye)",[lab("neomycin polymyxin B bacitracin ophthalmic")]),pseudo:C("Polymyxin B component: eye and ear preparations",[lab("neomycin polymyxin B bacitracin ophthalmic")])}},
 {c:TOP,top:1,n:"Silver sulfadiazine 1% cream",src:"COMPLETE",cov:{mssa:C("Burn wound infection",[lab("silver sulfadiazine")]),gnb:C("Burn wound infection",[lab("silver sulfadiazine")]),space:C("Proteus, Enterobacter (burn wounds)",[lab("silver sulfadiazine")]),pseudo:C("Burn wound infection",[lab("silver sulfadiazine")])}},
 {c:TOP,top:1,n:"Fluoroquinolone eye/ear drops (ciprofloxacin, ofloxacin, moxifloxacin, levofloxacin, besifloxacin)",src:"COMPLETE",cov:{strep:C("Bacterial conjunctivitis",[lab("moxifloxacin ophthalmic"),lab("besifloxacin")]),sepi:C("Bacterial conjunctivitis",[lab("moxifloxacin ophthalmic")]),mssa:C("Conjunctivitis; otitis externa",[lab("moxifloxacin ophthalmic"),lab("ciprofloxacin otic")]),gnb:C("H. influenzae conjunctivitis",[lab("moxifloxacin ophthalmic")]),pseudo:C("Otitis externa; bacterial keratitis",[lab("ciprofloxacin otic"),lab("ofloxacin ophthalmic")])}},
 {c:TOP,top:1,n:"Aminoglycoside eye drops (gentamicin, tobramycin)",src:"COMPLETE",cov:{mssa:C("External eye infections",[lab("tobramycin ophthalmic")]),strep:C("External eye infections",[lab("tobramycin ophthalmic")]),gnb:C("External eye infections",[lab("tobramycin ophthalmic")]),pseudo:C("External eye infections",[lab("tobramycin ophthalmic"),lab("gentamicin ophthalmic")])}},
 {c:TOP,top:1,n:"Chloramphenicol eye drops or ointment",src:"COMPLETE",cov:{strep:C("Acute bacterial conjunctivitis",[smpc("chloramphenicol eye drops")]),mssa:C("Acute bacterial conjunctivitis",[smpc("chloramphenicol eye drops")]),gnb:C("H. influenzae, E. coli conjunctivitis",[smpc("chloramphenicol eye drops")])}},
 {c:TOP,top:1,n:"Erythromycin 0.5% eye ointment",src:"COMPLETE",cov:{ngon:C("Prophylaxis of gonococcal ophthalmia neonatorum (all newborns)",["CDC"])}}
];
B.forEach(insertBac);
/* existing bacterial agents, new organisms */
addCov(DRUG26,"Metronidazole","bv",C("Oral 7 days or 0.75% vaginal gel 5 days: recommended",["CDC"]),"CDC");
addCov(DRUG26,"Clindamycin","bv",C("2% vaginal cream 7 days: recommended; oral or ovules: alternative",["CDC"]),"CDC");
addCov(DRUG26,"Tetracycline/doxycycline","hpylori",C("Tetracycline (not doxycycline) in bismuth quadruple therapy: preferred",["ACG24"]),"COMPLETE");
addCov(DRUG26,"Metronidazole","hpylori",C("In bismuth quadruple therapy: preferred",["ACG24"]),"COMPLETE");
addCov(DRUG26,"Amoxicillin/ampicillin","hpylori",C("Amoxicillin: with vonoprazan (dual) or in rifabutin triple therapy",["ACG24"]),"COMPLETE");
addCov(DRUG26,"Clarithromycin/azithromycin","hpylori",C("Clarithromycin only when susceptibility is confirmed",["ACG24"]),"COMPLETE");
addCov(DRUG26,"Levofloxacin/moxifloxacin","hpylori",C("Levofloxacin only when susceptibility is confirmed",["ACG24"]),"COMPLETE");

/* ---------- other groups: organisms ---------- */
Object.assign(FAM,{
 derm:{name:"Dermatophytes",c:"--c6",bg:"--c6-bg"},
 dimorph:{name:"Endemic dimorphic fungi",c:"--gneg",bg:"--gneg-bg"},
 lep:{name:"Mycobacterium leprae",c:"--anae",bg:"--anae-bg"},
 tryp:{name:"Trypanosomes",c:"--c5",bg:"--c5-bg"}
});
function addOrg(g,o,fam){var G=GROUPS[g];if(fam&&G.fams.indexOf(fam)<0)G.fams.push(fam);G.orgs.push(o);ALLORGS.push(o);orgById[o.id]=o;}
addOrg("fun",{id:"derm",f:"derm",n:"Dermatophytes",sh:"Dermatophytes",s:"Trichophyton, Microsporum, Epidermophyton",site:"Skin (tinea), hair (tinea capitis), nails (onychomycosis)",note:"Oral terbinafine or itraconazole for onychomycosis; oral griseofulvin or terbinafine granules for tinea capitis; topical azoles, terbinafine or ciclopirox for localised skin infection.",r:[lab("terbinafine"),lab("griseofulvin"),lab("itraconazole")]},"derm");
addOrg("fun",{id:"dimorph",f:"dimorph",n:"Endemic dimorphic fungi",sh:"Histoplasma, Blastomyces, Coccidioides",s:"Histoplasma, Blastomyces, Coccidioides",site:"Lungs; disseminated disease and CNS in immunocompromised patients",note:"Itraconazole for mild–moderate histoplasmosis and blastomycosis; liposomal amphotericin B for severe or CNS disease, then itraconazole. Fluconazole is the usual choice for coccidioidomycosis, including meningitis.",r:["HISTO07","BLASTO08","COCCI16"]},"dimorph");
addOrg("myc",{id:"lep",f:"lep",n:"Mycobacterium leprae (leprosy)",sh:"Leprosy",s:"Paucibacillary and multibacillary",site:"Skin, peripheral nerves",note:"WHO 2018: three-drug multidrug therapy (rifampicin, dapsone, clofazimine) for all patients: 6 months for paucibacillary and 12 months for multibacillary leprosy. Single-dose rifampicin is recommended as post-exposure prophylaxis for contacts.",r:["LEP18"]},"lep");
addOrg("par",{id:"chagas",f:"tryp",n:"Trypanosoma cruzi (Chagas disease)",sh:"T. cruzi",s:"American trypanosomiasis",site:"Heart, gut; congenital",note:"Benznidazole or nifurtimox; treatment is recommended for acute, congenital and reactivated infection and for children; in adults with chronic infection it is decided case by case.",r:["CHAGAS"]},"tryp");
addOrg("par",{id:"hat",f:"tryp",n:"Trypanosoma brucei (sleeping sickness)",sh:"T. brucei",s:"Human African trypanosomiasis: gambiense and rhodesiense",site:"Blood, lymph, CNS (second stage)",note:"WHO 2024: fexinidazole for gambiense HAT and now also for rhodesiense HAT, taken with food for the full 10 days; pentamidine (gambiense first stage) or NECT (severe gambiense second stage) when fexinidazole is unsuitable; suramin (rhodesiense first stage) and melarsoprol (rhodesiense second stage) remain alternatives.",r:["HAT24"]});
addOrg("par",{id:"babesia",f:"proto",n:"Babesia microti (babesiosis)",sh:"Babesia",s:"Tick-borne; transfusion-transmitted",site:"Red blood cells",note:"IDSA 2020: atovaquone plus azithromycin is preferred; clindamycin plus quinine is the alternative. Consider exchange transfusion for high-grade parasitaemia (over 10%) or severe disease.",r:["BABE20","CDCBABE"]});
addOrg("par",{id:"filaria",f:"helm",n:"Filarial worms",sh:"Filariae",s:"Wuchereria, Brugia (lymphatic filariasis), Onchocerca (river blindness), Loa loa",site:"Lymphatics, skin, eye",note:"DEC is the drug of choice for lymphatic filariasis and loiasis (caution with high Loa microfilaraemia). Onchocerciasis: ivermectin every 6 months, plus doxycycline 200 mg daily for 6 weeks; DEC should not be used (accelerates onchocercal blindness).",r:["LF","LOA","ONCHO"]});
addOrg("par",{id:"fluke",f:"helm",n:"Liver flukes",sh:"Liver flukes",s:"Fasciola, Clonorchis, Opisthorchis",site:"Liver, bile ducts",note:"Fasciola: triclabendazole (praziquantel is not effective). Clonorchis and Opisthorchis: praziquantel, or albendazole.",r:["FASC","CLON"]});
addOrg("par",{id:"lice",f:"ecto",n:"Head lice (Pediculus capitis)",sh:"Head lice",s:"",site:"Scalp hair",note:"Topical pediculicides by age: permethrin 1% (≥2 months), pyrethrins (≥2 years), ivermectin 0.5% lotion, spinosad 0.9% and benzyl alcohol 5% (≥6 months), malathion 0.5% (≥6 years). Oral ivermectin is not FDA-approved for lice.",r:["LICE"]});

/* ---------- other groups: agents ---------- */
function addDrugs(g,list){var G=GROUPS[g];list.forEach(function(d){d.complete=1;G.drugs.push(d);});}
function ext(g,dn,o,v){var d=GROUPS[g].drugs.find(function(x){return x.n===dn;});if(d)d.cov[o]=v;}
/* antifungal */
addDrugs("fun",[
 {c:"Other antifungals",n:"Terbinafine",cov:{derm:P("Onychomycosis (oral); tinea capitis (oral granules, ≥4 years); tinea pedis, cruris, corporis (topical)",[lab("terbinafine")])}},
 {c:"Other antifungals",n:"Griseofulvin",cov:{derm:L("Tinea capitis, corporis, pedis, cruris, barbae and unguium; long courses",[lab("griseofulvin")])}},
 {c:"Azoles",n:"Ketoconazole",cov:{dimorph:L("Oral: only when other treatments are unavailable or not tolerated (FDA 2013 restriction)",[lab("ketoconazole tablets")]),derm:L("Topical only (cream, shampoo); oral ketoconazole is not for skin or nail infections",[lab("ketoconazole cream"),lab("ketoconazole tablets")])}},
 {c:"Polyenes",n:"Amphotericin B deoxycholate (conventional)",cov:{cryp:L("Induction with flucytosine when liposomal amphotericin is unavailable",["CRYPTO"]),calb:L("Alternative; more nephrotoxic than lipid formulations",["IDSA_CAN"])}},
 {c:"Other antifungals",n:"Ibrexafungerp (oral)",cov:{calb:L("Vulvovaginal candidiasis; prevention of recurrence (check current market availability)",[lab("ibrexafungerp")])}},
 {c:"Azoles",n:"Oteseconazole (oral)",cov:{calb:L("Recurrent vulvovaginal candidiasis in females who are not of reproductive potential",[lab("oteseconazole")])}},
 {c:TOP,top:1,n:"Nystatin (oral suspension, cream)",cov:{calb:L("Suspension: mild oropharyngeal candidiasis (alternative); cream: cutaneous candidiasis",["IDSA_CAN",lab("nystatin")])}},
 {c:TOP,top:1,n:"Topical azoles (clotrimazole, miconazole, econazole, ketoconazole, luliconazole, sertaconazole)",cov:{calb:L("Cutaneous candidiasis; vulvovaginal candidiasis (intravaginal)",["CDC",lab("clotrimazole vaginal")]),derm:L("Tinea pedis, cruris and corporis",[lab("econazole"),lab("luliconazole")])}},
 {c:TOP,top:1,n:"Ciclopirox / efinaconazole / tavaborole",cov:{derm:L("Onychomycosis (nail lacquer or solution); ciclopirox cream also tinea",[lab("efinaconazole"),lab("tavaborole"),lab("ciclopirox")]),calb:L("Ciclopirox cream: cutaneous candidiasis",[lab("ciclopirox")])}}
]);
ext("fun","Itraconazole","derm",L("Onychomycosis (capsules)",[lab("itraconazole")]));
ext("fun","Itraconazole","dimorph",P("Mild–moderate histoplasmosis and blastomycosis; step-down after amphotericin",["HISTO07","BLASTO08"]));
ext("fun","Fluconazole","dimorph",L("Coccidioidomycosis: usual first choice, including meningitis; less effective for histoplasmosis",["COCCI16","HISTO07"]));
ext("fun","Amphotericin B (liposomal)","dimorph",P("Severe or CNS histoplasmosis or blastomycosis; severe coccidioidomycosis",["HISTO07","BLASTO08","COCCI16"]));
ext("fun","Posaconazole","dimorph",L("Alternative when first-line azoles fail or are not tolerated (limited data)",["HISTO07","COCCI16"]));
ext("fun","Voriconazole","dimorph",L("Alternative when first-line azoles fail or are not tolerated (limited data)",["HISTO07","BLASTO08","COCCI16"]));

/* antiviral */
addDrugs("vir",[
 {c:"HIV: individual antiretrovirals",n:"Dolutegravir",cov:{hiv:P("Recommended initial regimens: with TAF or TDF plus FTC or 3TC; or dolutegravir/lamivudine",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Bictegravir-emtricitabine-TAF",cov:{hiv:P("Recommended initial regimen",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Raltegravir",cov:{hiv:L("Alternative integrase inhibitor (e.g. drug interactions, pregnancy)",["DHHS","PERI"])}},
 {c:"HIV: individual antiretrovirals",n:"Elvitegravir/cobicistat (co-formulated)",cov:{hiv:L("Certain clinical situations only",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Cabotegravir (oral, injectable)",cov:{hiv:L("With long-acting rilpivirine for virologically suppressed adults; long-acting cabotegravir for PrEP",["DHHS","PREP21"])}},
 {c:"HIV: individual antiretrovirals",n:"Lenacapavir",cov:{hiv:L("Twice-yearly PrEP; treatment of multidrug-resistant HIV with an optimised background regimen",[lab("lenacapavir")])}},
 {c:"HIV: individual antiretrovirals",n:"Darunavir (boosted)",cov:{hiv:L("Boosted darunavir regimens: certain clinical situations (e.g. resistance concerns)",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Atazanavir (boosted)",cov:{hiv:L("Certain clinical situations only",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Lopinavir-ritonavir",cov:{hiv:L("Not recommended for initial therapy in adults",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Efavirenz",cov:{hiv:L("Certain clinical situations only",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Rilpivirine",cov:{hiv:L("Only if HIV RNA under 100,000 copies/mL and CD4 over 200 cells/mm³; long-acting with cabotegravir",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Doravirine",cov:{hiv:L("Certain clinical situations only",["DHHS"])}},
 {c:"HIV: individual antiretrovirals",n:"Nevirapine",cov:{hiv:L("Not recommended for initial therapy (boxed warnings: hepatotoxicity, skin reactions)",["DHHS",lab("nevirapine")])}},
 {c:"HIV: individual antiretrovirals",n:"Etravirine",cov:{hiv:L("Treatment-experienced patients",[lab("etravirine")])}},
 {c:"HIV: individual antiretrovirals",n:"Zidovudine",cov:{hiv:L("Neonatal prophylaxis; intrapartum IV in selected pregnancies",["PERI"])}},
 {c:"HIV: individual antiretrovirals",n:"Abacavir",cov:{hiv:L("Only if HLA-B*5701 negative and no chronic hepatitis B",["DHHS",lab("abacavir")])}},
 {c:"HIV: individual antiretrovirals",n:"Maraviroc",cov:{hiv:L("CCR5-tropic virus only; treatment-experienced patients",[lab("maraviroc")])}},
 {c:"HIV: individual antiretrovirals",n:"Fostemsavir",cov:{hiv:L("Heavily treatment-experienced adults with multidrug-resistant HIV",[lab("fostemsavir")])}},
 {c:"HIV: individual antiretrovirals",n:"Ibalizumab",cov:{hiv:L("Heavily treatment-experienced adults with multidrug-resistant HIV",[lab("ibalizumab")])}},
 {c:"HIV: individual antiretrovirals",n:"Enfuvirtide",cov:{hiv:L("Treatment-experienced patients with ongoing replication; rarely used",[lab("enfuvirtide")])}},
 {c:"Hepatitis B / HIV",n:"Adefovir",cov:{hbv:L("Not preferred: weaker potency and resistance",["HBV18"])}},
 {c:"Hepatitis B / HIV",n:"Peginterferon alfa-2a",cov:{hbv:L("Selected adults; finite course",["HBV18"])}},
 {c:"Hepatitis C",n:"Ledipasvir-sofosbuvir",cov:{hcv:L("Genotypes 1, 4, 5 and 6",["HCVR"])}},
 {c:"Hepatitis C",n:"Sofosbuvir-velpatasvir-voxilaprevir",cov:{hcv:L("Retreatment after DAA failure",["HCVR"])}},
 {c:"Hepatitis C",n:"Elbasvir-grazoprevir",cov:{hcv:L("Genotypes 1 and 4 (genotype 1a: NS5A resistance testing first)",["HCVR"])}},
 {c:"RSV prevention",n:"Nirsevimab",cov:{rsv:P("Infants under 8 months in their first RSV season if the mother was not vaccinated; high-risk children 8–19 months in their second season",["ACIP23","ACIP25"])}},
 {c:"RSV prevention",n:"Clesrovimab",cov:{rsv:P("Alternative to nirsevimab: infants under 8 months in their first RSV season if the mother was not vaccinated",["ACIP25"])}},
 {c:"RSV prevention",n:"Palivizumab",cov:{rsv:L("Eligible high-risk children only when nirsevimab is unavailable",["ACIP23"])}},
 {c:TOP,top:1,n:"Aciclovir / penciclovir cream",cov:{hsv:L("Recurrent herpes labialis (modest benefit)",[lab("penciclovir cream"),lab("acyclovir cream")])}},
 {c:TOP,top:1,n:"Trifluridine eye drops / ganciclovir eye gel",cov:{hsv:L("Herpes simplex keratitis",[lab("trifluridine ophthalmic"),lab("ganciclovir ophthalmic gel")])}}
]);

/* TB, mycobacteria, leprosy */
addDrugs("myc",[
 {c:"MDR-TB / second-line",n:"Cycloserine / terizidone",cov:{tbmdr:L("Group B for longer individualised regimens",["TBW"])}},
 {c:"MDR-TB / second-line",n:"Ethionamide / prothionamide",cov:{tbmdr:L("Group C; component of the 9-month all-oral regimen",["TBW"])}},
 {c:"MDR-TB / second-line",n:"Para-aminosalicylic acid (PAS)",cov:{tbmdr:L("Group C",["TBW"])}},
 {c:"MDR-TB / second-line",n:"Meropenem or imipenem + amoxicillin-clavulanate",cov:{tbmdr:L("Group C; carbapenem always given with clavulanate",["TBW"])}},
 {c:"MDR-TB / second-line",n:"Streptomycin",cov:{tbmdr:L("Only if amikacin cannot be used and susceptibility is confirmed",["TBW"])}},
 {c:"NTM agents",n:"Tigecycline (for NTM)",cov:{mabs:L("Part of a multidrug regimen for M. abscessus",["NTM"])}},
 {c:"Leprosy",n:"Dapsone (for leprosy)",cov:{lep:P("WHO multidrug therapy, with rifampicin and clofazimine",["LEP18"])}}
]);
ext("myc","Rifampicin (R)","lep",P("WHO multidrug therapy; single dose as post-exposure prophylaxis for contacts",["LEP18"]));
ext("myc","Clofazimine","lep",P("WHO multidrug therapy for all patients",["LEP18"]));
ext("myc","Isoniazid (H)","tbmdr",L("High dose: component of the 9-month all-oral regimen",["TBW"]));

/* antiparasitic */
addDrugs("par",[
 {c:"Antimalarials",n:"Mefloquine",cov:{pfu:L("Prophylaxis; treatment only when other options are unavailable (neuropsychiatric boxed warning)",["CDCMAL",lab("mefloquine")]),pviv:L("Prophylaxis",["CDCMAL"])}},
 {c:"Antimalarials",n:"Doxycycline (malaria, filariasis)",cov:{pfu:L("With quinine for treatment; daily prophylaxis",["CDCMAL"]),filaria:L("Onchocerciasis: 200 mg daily for 6 weeks (targets Wolbachia)",["ONCHO"])}},
 {c:"Antimalarials",n:"Clindamycin (antiparasitic)",cov:{pfu:L("With quinine, including in pregnancy",["CDCMAL"]),babesia:L("With quinine: alternative",["BABE20"]),toxo:L("With pyrimethamine: alternative for toxoplasmosis",["OI"])}},
 {c:"Antimalarials",n:"Sulfadoxine-pyrimethamine",cov:{pfu:L("Intermittent preventive treatment in pregnancy; seasonal chemoprevention with amodiaquine",["MAL"])}},
 {c:"Antiprotozoals",n:"Atovaquone + azithromycin",cov:{babesia:P("Preferred treatment",["BABE20","CDCBABE"])}},
 {c:"Antiprotozoals",n:"Benznidazole",cov:{chagas:P("First-line treatment",["CHAGAS",lab("benznidazole")])}},
 {c:"Antiprotozoals",n:"Nifurtimox",cov:{chagas:P("First-line treatment",["CHAGAS",lab("nifurtimox")]),hat:L("With eflornithine (NECT): severe second-stage gambiense HAT",["HAT24"])}},
 {c:"Antiprotozoals",n:"Fexinidazole",cov:{hat:P("Gambiense HAT and now rhodesiense HAT; with food, full 10 days",["HAT24",lab("fexinidazole")])}},
 {c:"Antiprotozoals",n:"Pentamidine (for HAT)",cov:{hat:L("Gambiense first stage when fexinidazole is unsuitable",["HAT24"])}},
 {c:"Antiprotozoals",n:"Eflornithine",cov:{hat:L("With nifurtimox (NECT): severe second-stage gambiense HAT",["HAT24"])}},
 {c:"Antiprotozoals",n:"Suramin",cov:{hat:L("Rhodesiense first stage (alternative)",["HAT24"])}},
 {c:"Antiprotozoals",n:"Melarsoprol",cov:{hat:L("Rhodesiense second stage (alternative); high risk of encephalopathy",["HAT24"])}},
 {c:"Antiprotozoals",n:"Pentavalent antimonials (sodium stibogluconate, meglumine antimoniate)",cov:{leish:L("Visceral and cutaneous leishmaniasis in selected regions",["LEISH"])}},
 {c:"Antiprotozoals",n:"Iodoquinol / diloxanide furoate",cov:{ehis:L("Luminal agent after metronidazole or tinidazole",["AMEBA"])}},
 {c:"Antiprotozoals",n:"Secnidazole (trichomoniasis)",cov:{trich:L("Single 2 g oral dose, age 12 years and over",[lab("secnidazole")])}},
 {c:"Antiprotozoals",n:"Spiramycin",cov:{toxo:L("Infection acquired in pregnancy: to reduce fetal transmission",["TOXOCDC"])}},
 {c:"Anthelmintics",n:"Diethylcarbamazine (DEC)",cov:{filaria:P("Lymphatic filariasis and loiasis (caution with high Loa microfilaraemia); not for onchocerciasis",["LF","LOA","ONCHO"])}},
 {c:"Anthelmintics",n:"Moxidectin",cov:{filaria:L("Onchocerciasis, age 12 years and over",[lab("moxidectin")])}},
 {c:"Anthelmintics",n:"Triclabendazole",cov:{fluke:P("Fascioliasis: drug of choice",["FASC",lab("triclabendazole")])}},
 {c:"Anthelmintics",n:"Pyrantel pamoate",cov:{sth:L("Pinworm (over the counter)",["PIN"])}},
 {c:"Anthelmintics",n:"Niclosamide",cov:{taenia:L("Alternative to praziquantel; not available in the US",["TAEN"])}},
 {c:TOP,top:1,n:"Permethrin 1% / pyrethrins (lice)",cov:{lice:P("First line, over the counter: permethrin ≥2 months, pyrethrins ≥2 years",["LICE"])}},
 {c:TOP,top:1,n:"Ivermectin 0.5% lotion / spinosad 0.9% / benzyl alcohol 5%",cov:{lice:L("Prescription options, age 6 months and over",["LICE"])}},
 {c:TOP,top:1,n:"Malathion 0.5% lotion",cov:{lice:L("Age 6 years and over; flammable",["LICE"])}},
 {c:TOP,top:1,n:"Abametapir 0.74% lotion",cov:{lice:L("Age 6 months and over",[lab("abametapir")])}},
 {c:TOP,top:1,n:"Benzyl benzoate / crotamiton",cov:{scab:L("Alternatives: benzyl benzoate is a WHO essential medicine (not licensed in the US); crotamiton has frequent treatment failure",["EML23","SCAB"])}},
 {c:TOP,top:1,n:"Lindane",cov:{scab:L("Second line only (boxed warning: neurotoxicity); check availability — lindane shampoo is no longer available in the US or Canada",[lab("lindane"),"LICE"]),lice:L("Not recommended; lindane shampoo is no longer available in the US or Canada",["LICE"])}}
]);
ext("par","Ivermectin","filaria",P("Onchocerciasis: every 6 months (with doxycycline 6 weeks)",["ONCHO"]));
ext("par","Albendazole","filaria",L("Lymphatic filariasis: with DEC or ivermectin in mass drug administration; loiasis",["LF","LOA"]));
ext("par","Albendazole","fluke",L("Clonorchis and Opisthorchis: alternative",["CLON"]));
ext("par","Praziquantel","fluke",P("Clonorchis and Opisthorchis; not effective for Fasciola",["CLON","FASC"]));

/* ---------- second pass: remaining agents so that no anti-infective is left out ---------- */
[["AAD24","Reynolds RV, et al. Guidelines of care for the management of acne vulgaris. J Am Acad Dermatol 2024;90:1006.e1-30 (American Academy of Dermatology)","https://www.aad.org/member/clinical-quality/guidelines/acne"],
 ["EASL23","EASL Clinical Practice Guidelines on hepatitis delta virus. J Hepatol 2023;79:433-60","https://easlcampus.eu/sites/default/files/2023-06/EASL%20Clinical%20Practice%20Guidelines%20on%20hepatitis%20delta%20virus.pdf"],
 ["CYCLO","CDC. Clinical Care of Cyclosporiasis (TMP-SMX)","https://www.cdc.gov/cyclosporiasis/hcp/clinical-care/index.html"],
 ["CYSTO","CDC. Clinical Treatment of Cystoisosporiasis (TMP-SMX)","https://www.cdc.gov/cystoisospora/hcp/clinical-care/index.html"],
 ["FLUOLD","CDC. Influenza Antiviral Medications: Summary for Clinicians — adamantanes not recommended (resistance)","https://www.cdc.gov/flu/hcp/antivirals/summary-clinicians.html"],
 ["TBKC","WHO consolidated guidelines on tuberculosis, Module 4 — kanamycin and capreomycin no longer recommended (worse outcomes)","https://www.who.int/publications/i/item/9789240125124"]
].forEach(function(r){addRef(r[0],r[1],r[2]);});
/* acne organism */
[{id:"acnes",f:"gpbac",n:"Cutibacterium acnes (acne)",s:"Acne vulgaris",site:"Skin (face, back, chest)",only26:1}].forEach(function(o){ORG26.push(o);ALLORGS.push(o);orgById[o.id]=o;});
SHORT.acnes="C. acnes (acne)";
ORGNOTE26.acnes=["AAD 2024: topical antibiotics (clindamycin, erythromycin) should be combined with benzoyl peroxide and not used alone; oral doxycycline, minocycline or sarecycline for moderate–severe acne, limited to the shortest course (usually ≤3–4 months) and combined with topical therapy.",["AAD24"]];
[
 {c:"Cephalosporins",n:"Cefditoren",src:"COMPLETE",cov:{strep:C("Pharyngitis, CAP, skin infections",[lab("cefditoren")]),mssa:C("Skin infections",[lab("cefditoren")]),gnb:C("H. influenzae (respiratory)",[lab("cefditoren")]),gnbbl:C("H. influenzae and M. catarrhalis β-lactamase producers",[lab("cefditoren")])}},
 {c:"Lincosamides",n:"Lincomycin",src:"COMPLETE",cov:{strep:C("Serious infections when penicillin is unsuitable",[lab("lincomycin")]),mssa:C("Serious infections when penicillin is unsuitable",[lab("lincomycin")])}},
 {c:"Streptogramins",n:"Quinupristin-dalfopristin",src:"COMPLETE",cov:{strep:C("Skin infections (S. pyogenes)",[lab("quinupristin dalfopristin")]),mssa:C("Skin infections",[lab("quinupristin dalfopristin")])}},
 {c:"Tetracyclines",n:"Sarecycline",src:"COMPLETE",cov:{acnes:C("Moderate–severe non-nodular acne, age 9 years and over",[lab("sarecycline"),"AAD24"])}},
 {c:"Other",n:"Faecal microbiota products (Rebyota, Vowst)",src:"COMPLETE",cov:{cdiff:C("Prevention of recurrent C. difficile infection after antibiotic treatment of a recurrence",[lab("Rebyota"),lab("Vowst")])}},
 {c:TOP,top:1,n:"Topical clindamycin or erythromycin (acne)",src:"COMPLETE",cov:{acnes:C("Always with benzoyl peroxide; not as monotherapy",["AAD24"])}},
 {c:TOP,top:1,n:"Polymyxin B–trimethoprim, sulfacetamide or azithromycin eye drops",src:"COMPLETE",cov:{strep:C("Bacterial conjunctivitis",[lab("polymyxin B trimethoprim ophthalmic"),lab("azithromycin ophthalmic")]),mssa:C("Bacterial conjunctivitis",[lab("polymyxin B trimethoprim ophthalmic"),lab("sulfacetamide ophthalmic")]),gnb:C("H. influenzae conjunctivitis",[lab("polymyxin B trimethoprim ophthalmic"),lab("azithromycin ophthalmic")]),pseudo:C("Polymyxin B–trimethoprim: P. aeruginosa conjunctivitis",[lab("polymyxin B trimethoprim ophthalmic")])}},
 {c:TOP,top:1,n:"Gentamicin cream or ointment",src:"COMPLETE",cov:{mssa:C("Superficial skin infections",[lab("gentamicin cream")]),strep:C("Superficial skin infections",[lab("gentamicin cream")]),pseudo:C("Superficial skin infections",[lab("gentamicin cream")])}}
].forEach(insertBac);
addCov(DRUG26,"Tetracycline/doxycycline","acnes",C("Doxycycline: moderate–severe acne, shortest course, with topical therapy",["AAD24"]),"COMPLETE");
addCov(DRUG26,"Minocycline (high-dose)","acnes",C("Standard-dose minocycline: moderate–severe acne, shortest course",["AAD24"]),"COMPLETE");
/* fungi */
addDrugs("fun",[
 {c:"Polyenes",n:"Amphotericin B lipid complex (ABLC)",cov:{calb:L("Alternative lipid formulation",["IDSA_CAN"]),asp:L("Alternative lipid formulation",["ASP16"]),muc:L("Alternative lipid formulation",["MUC19"])}},
 {c:TOP,top:1,n:"Natamycin 5% eye drops",cov:{fus:P("Fungal keratitis (Fusarium): topical first line",[lab("natamycin ophthalmic")]),asp:L("Fungal keratitis",[lab("natamycin ophthalmic")])}},
 {c:TOP,top:1,n:"Tolnaftate / undecylenic acid (OTC)",cov:{derm:L("Tinea pedis, cruris and corporis",[lab("tolnaftate")])}}
]);
/* viruses */
FAM.vhf={name:"Haemorrhagic fever viruses",c:"--c6",bg:"--c6-bg"};
addOrg("vir",{id:"hdv",f:"hep",n:"Hepatitis D (HDV)",sh:"HDV",s:"Requires hepatitis B co-infection",site:"Liver",note:"EASL 2023: bulevirtide (approved in the EU) for compensated chronic HDV, alone or with peginterferon alfa; peginterferon alfa for 48 weeks is the alternative. Treat the hepatitis B as well.",r:["EASL23"]});
addOrg("vir",{id:"ebola",f:"vhf",n:"Ebola virus (Zaire ebolavirus)",sh:"Ebola",s:"Ebola virus disease",site:"Systemic",note:"Two FDA-approved monoclonal antibody treatments for Zaire ebolavirus: atoltivimab/maftivimab/odesivimab (Inmazeb) and ansuvimab (Ebanga). Neither is active against Sudan or other ebolaviruses.",r:[lab("Inmazeb"),lab("Ebanga")]},"vhf");
addDrugs("vir",[
 {c:"Hepatitis D",n:"Bulevirtide",cov:{hdv:P("Compensated chronic HDV, alone or with peginterferon alfa (EU-approved; not FDA-approved)",["EASL23"])}},
 {c:"Ebola",n:"Atoltivimab/maftivimab/odesivimab (Inmazeb)",cov:{ebola:P("Zaire ebolavirus infection, adults and children",[lab("Inmazeb")])}},
 {c:"Ebola",n:"Ansuvimab (Ebanga)",cov:{ebola:P("Zaire ebolavirus infection, adults and children",[lab("Ebanga")])}},
 {c:"Poxviruses",n:"Brincidofovir",cov:{mpox:L("FDA-approved for smallpox; mpox only under CDC expanded access in severe disease",[lab("brincidofovir"),"MPOX"])}},
 {c:"Influenza",n:"Amantadine / rimantadine",cov:{flu:L("Not recommended: circulating influenza A viruses are resistant; no activity against influenza B",["FLUOLD"])}}
]);
ext("vir","Peginterferon alfa-2a","hdv",L("48 weeks: alternative, or with bulevirtide",["EASL23"]));
GROUPS.vir.drugs.forEach(function(d){if(d.n==="Aciclovir / penciclovir cream"){d.n="Penciclovir or docosanol cream";d.cov.hsv=L("Recurrent herpes labialis (modest benefit); aciclovir 5% cream is used the same way",[lab("penciclovir cream"),lab("acyclovir cream"),lab("docosanol")]);}});
/* mycobacteria */
addDrugs("myc",[{c:"MDR-TB / second-line",n:"Kanamycin / capreomycin",cov:{tbmdr:L("No longer recommended (worse outcomes); replaced by all-oral regimens",["TBKC"])}}]);
/* parasites */
addOrg("par",{id:"cyclo",f:"proto",n:"Cyclospora and Cystoisospora",sh:"Cyclospora / Cystoisospora",s:"Intestinal coccidia",site:"Small intestine (prolonged diarrhoea, worse in HIV)",note:"TMP-SMX is the treatment of choice for both; no highly effective alternative exists for sulfa allergy (ciprofloxacin and nitazoxanide are less effective).",r:["CYCLO","CYSTO"]});
ext("par","Co-trimoxazole (TMP-SMX)","cyclo",P("Treatment of choice",["CYCLO","CYSTO"]));

/* ---------- third pass (proofreading, 21 Nov 2026): corrections, IDSA 2026 updates, new FDA approvals, missing organisms ---------- */
[["IDSA26U","Tamma PD, et al. IDSA 2026 Guidance on the Treatment of Antimicrobial Resistant Gram-Negative Infections. Clin Infect Dis 2026 (doi:10.1093/cid/ciag481) — summary of updates","https://www.healio.com/news/infectious-disease/20260917/idsa-updates-guidance-on-resistant-gramnegative-infections"],
 ["IDSACRE","IDSA AMR Guidance — CRE: uncomplicated cystitis (nitrofurantoin, TMP-SMX, ciprofloxacin or levofloxacin preferred; susceptibility is unlikely) and cUTI (TMP-SMX, ciprofloxacin or levofloxacin if susceptible)","https://www.guidelinecentral.com/guideline/308215/"],
 ["FDATEB","US FDA. FDA approves first oral carbapenem therapy for complicated urinary tract infections (tebipenem pivoxil, Utebzi), June 2026","https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-first-oral-carbapenem-therapy-complicated-urinary-tract-infections"],
 ["FDAFZ","FDA approval of cefepime-zidebactam (Zaynich), 30 May 2026: cUTI including pyelonephritis (E. coli, K. pneumoniae, P. mirabilis, Enterobacter cloacae complex, P. aeruginosa) — review in Contagion Live","https://www.contagionlive.com/view/review-of-cefepime-and-zidebactam-a-novel-antibiotic-approved-to-treat-complicated-urinary-tract-infections"],
 ["MUTT","Prajna NV, et al. The Mycotic Ulcer Treatment Trial (MUTT I): topical natamycin vs voriconazole for filamentous fungal keratitis. JAMA Ophthalmol 2013;131:422-9","https://pubmed.ncbi.nlm.nih.gov/?term=Mycotic+Ulcer+Treatment+Trial+natamycin+voriconazole+JAMA+Ophthalmol+2013"],
 ["LYME20","Lantos PM, et al. Clinical Practice Guidelines by IDSA, AAN and ACR: 2020 Guidelines for the Prevention, Diagnosis and Treatment of Lyme Disease. Clin Infect Dis 2021;72:e1-48","https://www.idsociety.org/practice-guideline/lyme-disease/"],
 ["RICK16","Biggs HM, et al. Diagnosis and Management of Tickborne Rickettsial Diseases. MMWR Recomm Rep 2016;65(2)","https://www.cdc.gov/mmwr/volumes/65/rr/rr6502a1.htm"],
 ["QFEV13","Anderson A, et al. Diagnosis and Management of Q Fever — United States, 2013. MMWR Recomm Rep 2013;62(3)","https://www.cdc.gov/mmwr/preview/mmwrhtml/rr6203a1.htm"],
 ["TULA","CDC. Clinical Care of Tularemia (ciprofloxacin, levofloxacin, gentamicin, doxycycline; aminoglycoside first for severe infection)","https://www.cdc.gov/tularemia/hcp/clinical-care/"],
 ["PLAG21","Nelson CA, et al. Antimicrobial Treatment and Prophylaxis of Plague: Recommendations for Naturally Acquired Infections and Bioterrorism Response. MMWR Recomm Rep 2021;70(3)","https://www.cdc.gov/mmwr/volumes/70/rr/rr7003a1.htm"],
 ["ANTH23","Bower WA, et al. CDC Guidelines for the Prevention and Treatment of Anthrax, 2023. MMWR Recomm Rep 2023;72(6)","https://www.cdc.gov/mmwr/volumes/72/rr/rr7206a1.htm"],
 ["PERT05","Tiwari T, et al. Recommended Antimicrobial Agents for the Treatment and Postexposure Prophylaxis of Pertussis: 2005 CDC Guidelines. MMWR Recomm Rep 2005;54(RR-14)","https://www.cdc.gov/mmwr/preview/mmwrhtml/rr5414a1.htm"],
 ["DIPH","CDC. Clinical Guidance for Diphtheria (antitoxin; only erythromycin or penicillin recommended)","https://www.cdc.gov/diphtheria/hcp/clinical-guidance/index.html"],
 ["LEPTO","CDC Yellow Book: Leptospirosis (doxycycline for mild disease; IV penicillin for severe; ceftriaxone or cefotaxime alternatives)","https://www.cdc.gov/yellow-book/hcp/travel-associated-infections-diseases/leptospirosis.html"],
 ["IDSA17D","Shane AL, et al. 2017 IDSA Clinical Practice Guidelines for the Diagnosis and Management of Infectious Diarrhea. Clin Infect Dis 2017;65:e45-80","https://www.aafp.org/pubs/afp/issues/2018/0515/p676.html"],
 ["XDRSHIG","CDC Health Alert Network: Increase in extensively drug-resistant Shigella infections (HAN 486, 24 Feb 2023)","https://cdc.gov/han/2023/han00486.html"],
 ["SPORO07","Kauffman CA, et al. Clinical Practice Guidelines for the Management of Sporotrichosis: 2007 Update by IDSA. Clin Infect Dis 2007;45:1255-65","https://www.idsociety.org/practice-guideline/sporotrichosis/"],
 ["TALA","NIH/CDC/HIVMA-IDSA Guidelines for Opportunistic Infections in Adults and Adolescents with HIV — Talaromycosis","https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-opportunistic-infections/talaromycosis"],
 ["HEV18","EASL Clinical Practice Guidelines on hepatitis E virus infection. J Hepatol 2018;68:1256-71","https://easl.eu/publication/easl-clinical-practice-guidelines-on-hepatitis-e-virus-infection/"],
 ["ADENO","Matthes-Martin S, et al. ECIL-4 guidelines for diagnosis and treatment of adenovirus infection in leukemia and stem cell transplantation. Transpl Infect Dis 2012;14:555-63","https://pubmed.ncbi.nlm.nih.gov/?term=ECIL-4+adenovirus+Matthes-Martin"],
 ["NAEG","CDC. Clinical Care of Naegleria fowleri infection (combination: amphotericin B IV and intrathecal, azithromycin, posaconazole, rifampin, miltefosine, dexamethasone; contact CDC)","https://www.cdc.gov/naegleria/hcp/clinical-care/"],
 ["TOXOC","CDC. Clinical Care of Toxocariasis","https://cdc.gov/toxocariasis/hcp/clinical-care/index.html"],
 ["TRICH","CDC. Clinical Care of Trichinellosis","https://www.cdc.gov/trichinellosis/hcp/clinical-care/"]
].forEach(function(r){addRef(r[0],r[1],r[2]);});
function setCov(list,dn,o,v,src){addCov(list,dn,o,v,src);}
/* corrections to existing cells */
setCov(DRUG26,"Ciprofloxacin/norfloxacin","cre",C("Cystitis or cUTI only if susceptible (susceptibility is uncommon in CRE)",["IDSACRE"]),"IDSA");
setCov(DRUG26,"Levofloxacin/moxifloxacin","cre",C("Levofloxacin: cystitis or cUTI only if susceptible (uncommon in CRE)",["IDSACRE"]),"IDSA");
setCov(DRUG26,"Trimethoprim-sulfamethoxazole","cre",C("Cystitis or cUTI only if susceptible (uncommon in CRE)",["IDSACRE"]),"IDSA");
setCov(DRUG26,"Nitrofurantoin/fosfomycin","cre",C("Nitrofurantoin: cystitis only, if susceptible (uncommon in CRE)",["IDSACRE"]),"IDSA");
setCov(DRUG26,"Ceftazidime-avibactam","cre",C("Preferred for KPC and OXA-48-like; for NDM only combined with aztreonam (aztreonam-avibactam slightly preferred)",["IDSA","IDSA26U"]),"IDSA");
setCov(DRUG26,"Meropenem/imipenem/doripenem","entero",C("E. faecalis only (imipenem most active); not E. faecium",[lab("imipenem cilastatin"),lab("meropenem")]),"COMPLETE");
setCov(DRUG26,"Pivmecillinam (oral)","cre",C("KPC: cystitis option if susceptible (added in IDSA 2026)",["IDSA26U"]),"IDSA");
setCov(DRUG26,"Gepotidacin (oral)","cre",C("KPC: cystitis option if susceptible (added in IDSA 2026)",["IDSA26U"]),"IDSA");
GROUPS.fun.drugs.forEach(function(d){if(d.n==="Natamycin 5% eye drops"){d.cov.fus=P("Fungal keratitis: labelled; preferred over topical voriconazole for Fusarium keratitis (MUTT I)",[lab("natamycin ophthalmic"),"MUTT"]);}});
/* new FDA approvals (2026) */
[
 {c:"Newer agents (added 2026)",n:"Cefepime-zidebactam",src:"COMPLETE",cov:{gnb:C("cUTI including pyelonephritis",["FDAFZ"]),gnbbl:C("cUTI including pyelonephritis",["FDAFZ"]),space:C("Enterobacter cloacae complex (cUTI)",["FDAFZ"]),esbl:C("cUTI (labelled spectrum)",["FDAFZ"]),cre:C("Active in vitro incl. metallo-β-lactamase producers; labelled for cUTI only; not yet positioned by IDSA (next update)",["FDAFZ","IDSA26U"]),pseudo:C("cUTI (labelled)",["FDAFZ"])}},
 {c:"Carbapenems",n:"Tebipenem pivoxil (oral)",src:"COMPLETE",cov:{gnb:C("cUTI incl. pyelonephritis in adults with limited or no oral options",["FDATEB"]),gnbbl:C("cUTI with limited or no oral options",["FDATEB"]),esbl:C("cUTI with limited oral options; to be positioned in the next IDSA update",["FDATEB","IDSA26U"])}},
 {c:"Other",n:"Fosfomycin (IV)",src:"COMPLETE",cov:{gnb:C("Complicated UTI (IV formulation; added in IDSA 2026)",["IDSA26U"]),esbl:C("Urinary infection option (added in IDSA 2026)",["IDSA26U"]),cre:C("KPC: urinary infection option (added in IDSA 2026)",["IDSA26U"])}}
].forEach(insertBac);
/* missing bacterial organisms */
[{id:"lyme",f:"spir",n:"Borrelia burgdorferi (Lyme disease)",s:"",site:"Skin (erythema migrans), nerves, heart, joints"},
 {id:"rick",f:"atyp",n:"Rickettsia (spotted fever, typhus)",s:"incl. Rocky Mountain spotted fever; also Ehrlichia, Anaplasma",site:"Systemic, vascular endothelium"},
 {id:"coxiella",f:"atyp",n:"Coxiella burnetii (Q fever)",s:"",site:"Lungs, liver; endocarditis (chronic)"},
 {id:"tular",f:"gneg",n:"Francisella tularensis (tularemia)",s:"",site:"Skin and lymph nodes, lungs, systemic"},
 {id:"plague",f:"gneg",n:"Yersinia pestis (plague)",s:"Bubonic, septicaemic, pneumonic",site:"Lymph nodes, blood, lungs"},
 {id:"anthrax",f:"gpbac",n:"Bacillus anthracis (anthrax)",s:"Cutaneous, inhalation, gastrointestinal, meningitis",site:"Skin, lungs, gut, CNS"},
 {id:"pert",f:"gneg",n:"Bordetella pertussis (whooping cough)",s:"",site:"Respiratory tract"},
 {id:"diph",f:"gpbac",n:"Corynebacterium diphtheriae (diphtheria)",s:"",site:"Pharynx (membrane), skin; toxin-mediated heart and nerve damage"},
 {id:"lepto",f:"spir",n:"Leptospira (leptospirosis)",s:"",site:"Systemic; kidney, liver (Weil disease), lungs"},
 {id:"dysen",f:"gneg",n:"Shigella and Campylobacter (dysentery)",s:"Febrile bloody diarrhoea",site:"Colon"}
].forEach(function(o){o.only26=1;ORG26.push(o);ALLORGS.push(o);orgById[o.id]=o;});
Object.assign(SHORT,{lyme:"Lyme (Borrelia)",rick:"Rickettsia",coxiella:"Q fever (Coxiella)",tular:"Tularemia",plague:"Plague (Y. pestis)",anthrax:"Anthrax",pert:"Pertussis",diph:"Diphtheria",lepto:"Leptospirosis",dysen:"Shigella / Campylobacter"});
Object.assign(ORGNOTE26,{
 lyme:["IDSA/AAN/ACR 2020: erythema migrans — doxycycline 10 days, or amoxicillin or cefuroxime axetil 14 days; azithromycin only if these cannot be used. Neurological Lyme: IV ceftriaxone or oral doxycycline. Carditis: start IV ceftriaxone if hospitalised, then oral. Lyme arthritis: oral therapy for 28 days.",["LYME20"]],
 rick:["CDC 2016: doxycycline is the treatment of choice for all suspected tickborne rickettsial diseases in patients of all ages, including children; start on clinical suspicion without waiting for confirmation.",["RICK16"]],
 coxiella:["CDC 2013: acute Q fever — doxycycline 100 mg twice daily for 14 days. Chronic Q fever (e.g. endocarditis): doxycycline plus hydroxychloroquine for at least 18 months. Pregnancy: TMP-SMX until delivery.",["QFEV13"]],
 tular:["CDC: ciprofloxacin, levofloxacin, gentamicin (10 days) or doxycycline (14–21 days). For severe infection consider an aminoglycoside first; doxycycline monotherapy should not be used for severe infection.",["TULA"]],
 plague:["CDC 2021: first-line agents are aminoglycosides (gentamicin, streptomycin) and fluoroquinolones (ciprofloxacin, levofloxacin, moxifloxacin); doxycycline and chloramphenicol are alternatives. Use combination therapy for severe disease or meningitis.",["PLAG21"]],
 anthrax:["CDC 2023: cutaneous anthrax without systemic involvement — oral doxycycline or a fluoroquinolone. Systemic anthrax — IV combination of a bactericidal agent (fluoroquinolone or meropenem) with a protein-synthesis inhibitor (linezolid or clindamycin), plus antitoxin; meningitis needs three drugs.",["ANTH23"]],
 pert:["CDC 2005: azithromycin is preferred at all ages (including infants under 1 month); clarithromycin and erythromycin are alternatives (avoid erythromycin under 1 month: pyloric stenosis). TMP-SMX if macrolides cannot be used, age 2 months and over.",["PERT05"]],
 diph:["CDC: diphtheria antitoxin is recommended for respiratory diphtheria (request from CDC in the US). Only erythromycin or penicillin is recommended; penicillin resistance has been reported in several regions.",["DIPH"]],
 lepto:["CDC: doxycycline is the drug of choice for mild disease (azithromycin, ampicillin or amoxicillin are alternatives). Severe disease: IV penicillin is the drug of choice; ceftriaxone or cefotaxime are alternatives. Weekly doxycycline 200 mg may be considered as prophylaxis for short high-risk exposures.",["LEPTO"]],
 dysen:["IDSA 2017: empirical therapy for febrile bloody diarrhoea in adults is a fluoroquinolone or azithromycin, chosen by local susceptibility and travel history; a third-generation cephalosporin for infants under 3 months or neurological involvement. Avoid antibiotics in Shiga toxin-producing E. coli. XDR Shigella: CDC has no treatment recommendation — consult an ID specialist.",["IDSA17D","XDRSHIG"]]
});
var BX=[
 ["Tetracycline/doxycycline","lyme","Doxycycline: erythema migrans (10 days), neurological (oral), arthritis (28 days)","LYME20"],
 ["Amoxicillin/ampicillin","lyme","Amoxicillin: erythema migrans and arthritis","LYME20"],
 ["Cefuroxime","lyme","Cefuroxime axetil: erythema migrans and arthritis","LYME20"],
 ["Ceftriaxone/cefotaxime","lyme","Ceftriaxone IV: neurological Lyme; carditis in hospital","LYME20"],
 ["Clarithromycin/azithromycin","lyme","Azithromycin: erythema migrans only if first-line agents cannot be used","LYME20"],
 ["Tetracycline/doxycycline","rick","Doxycycline: treatment of choice at all ages, including children","RICK16"],
 ["Chloramphenicol","rick","Limited alternative; higher risk of death than doxycycline","RICK16"],
 ["Tetracycline/doxycycline","coxiella","Acute: 14 days; chronic: with hydroxychloroquine ≥18 months","QFEV13"],
 ["Trimethoprim-sulfamethoxazole","coxiella","Pregnancy: until delivery","QFEV13"],
 ["Gentamicin/tobramycin/amikacin","tular","Gentamicin: consider first for severe infection (10 days)","TULA"],
 ["Ciprofloxacin/norfloxacin","tular","Ciprofloxacin: 10 days (off-label)","TULA"],
 ["Levofloxacin/moxifloxacin","tular","Levofloxacin: 10 days (off-label)","TULA"],
 ["Tetracycline/doxycycline","tular","Doxycycline 14–21 days; not for severe infection","TULA"],
 ["Gentamicin/tobramycin/amikacin","plague","Gentamicin: first line","PLAG21"],
 ["Streptomycin","plague","First line","PLAG21"],
 ["Ciprofloxacin/norfloxacin","plague","Ciprofloxacin: first line","PLAG21"],
 ["Levofloxacin/moxifloxacin","plague","First line","PLAG21"],
 ["Tetracycline/doxycycline","plague","Doxycycline: alternative","PLAG21"],
 ["Chloramphenicol","plague","Alternative; used for plague meningitis","PLAG21"],
 ["Ciprofloxacin/norfloxacin","anthrax","Ciprofloxacin: cutaneous (oral); systemic (IV, in combination)","ANTH23"],
 ["Levofloxacin/moxifloxacin","anthrax","Cutaneous (oral); systemic (IV, in combination)","ANTH23"],
 ["Tetracycline/doxycycline","anthrax","Doxycycline: cutaneous disease (oral)","ANTH23"],
 ["Meropenem/imipenem/doripenem","anthrax","Meropenem: systemic anthrax and meningitis, in combination","ANTH23"],
 ["Linezolid/tedizolid","anthrax","Linezolid: systemic anthrax, protein-synthesis inhibitor in combination","ANTH23"],
 ["Clindamycin","anthrax","Systemic anthrax: protein-synthesis inhibitor in combination","ANTH23"],
 ["Clarithromycin/azithromycin","pert","Azithromycin: preferred at all ages; clarithromycin alternative","PERT05"],
 ["Erythromycin","pert","Alternative; avoid under 1 month of age (pyloric stenosis)","PERT05"],
 ["Trimethoprim-sulfamethoxazole","pert","If macrolides cannot be used; age ≥2 months","PERT05"],
 ["Erythromycin","diph","Recommended, with diphtheria antitoxin","DIPH"],
 ["Penicillin V/G","diph","Recommended, with antitoxin; resistance reported in several regions","DIPH"],
 ["Tetracycline/doxycycline","lepto","Doxycycline: drug of choice for mild disease; weekly prophylaxis for high-risk exposure","LEPTO"],
 ["Penicillin V/G","lepto","IV penicillin: drug of choice for severe disease","LEPTO"],
 ["Ceftriaxone/cefotaxime","lepto","Severe disease: alternative","LEPTO"],
 ["Clarithromycin/azithromycin","lepto","Azithromycin: alternative for mild disease","LEPTO"],
 ["Amoxicillin/ampicillin","lepto","Alternative for mild disease","LEPTO"],
 ["Clarithromycin/azithromycin","dysen","Azithromycin: empirical option for febrile bloody diarrhoea; choose by susceptibility","IDSA17D"],
 ["Ciprofloxacin/norfloxacin","dysen","Ciprofloxacin: empirical option by local susceptibility and travel; resistance is common","IDSA17D"],
 ["Ceftriaxone/cefotaxime","dysen","Third-generation cephalosporin: infants <3 months or neurological involvement","IDSA17D"]
];
BX.forEach(function(x){setCov(DRUG26,x[0],x[1],C(x[2],[x[3]]),"COMPLETE");});
/* missing fungi */
addOrg("fun",{id:"sporo",f:"dimorph",n:"Sporothrix (sporotrichosis)",sh:"Sporothrix",s:"",site:"Skin and lymphatics, bones and joints, lungs, disseminated",note:"IDSA 2007: itraconazole for cutaneous, lymphocutaneous and osteoarticular disease; lipid amphotericin B for severe, disseminated or CNS disease, then itraconazole. Terbinafine, saturated potassium iodide or fluconazole are alternatives for lymphocutaneous disease.",r:["SPORO07"]});
addOrg("fun",{id:"talaro",f:"dimorph",n:"Talaromyces marneffei (talaromycosis)",sh:"Talaromyces",s:"Southeast Asia; advanced HIV",site:"Skin, blood, bone marrow, lungs",note:"HIV OI guidelines: induction with liposomal amphotericin B for 2 weeks, then itraconazole consolidation and secondary prophylaxis.",r:["TALA"]});
addOrg("fun",{id:"scedo",f:"mould",n:"Scedosporium / Lomentospora",sh:"Scedosporium",s:"Highly resistant moulds",site:"Lungs, sinuses, CNS, skin; immunocompromised and near-drowning",note:"ECMM/ISHAM 2021: voriconazole is first line for Scedosporium; Lomentospora prolificans is pan-resistant — voriconazole combined with terbinafine. Surgery where possible.",r:["RAREM"]});
ext("fun","Itraconazole","sporo",P("Cutaneous, lymphocutaneous and osteoarticular disease; step-down after amphotericin",["SPORO07"]));
ext("fun","Amphotericin B (liposomal)","sporo",P("Severe, disseminated or CNS disease",["SPORO07"]));
ext("fun","Terbinafine","sporo",L("Alternative for lymphocutaneous disease",["SPORO07"]));
ext("fun","Fluconazole","sporo",L("Alternative for lymphocutaneous disease when others cannot be used",["SPORO07"]));
ext("fun","Amphotericin B (liposomal)","talaro",P("Induction for 2 weeks",["TALA"]));
ext("fun","Itraconazole","talaro",P("Consolidation, then secondary prophylaxis",["TALA"]));
ext("fun","Voriconazole","scedo",P("First line for Scedosporium; with terbinafine for Lomentospora",["RAREM"]));
ext("fun","Terbinafine","scedo",L("Lomentospora prolificans: combined with voriconazole",["RAREM"]));
/* missing viruses */
addOrg("vir",{id:"hev",f:"hep",n:"Hepatitis E (HEV)",sh:"HEV",s:"Chronic infection in transplant recipients",site:"Liver",note:"EASL 2018: in chronic HEV after solid-organ transplant, first reduce immunosuppression; if viraemia persists, ribavirin for 3 months. Acute HEV in immunocompetent patients usually needs no antiviral.",r:["HEV18"]});
addOrg("vir",{id:"adeno",f:"resp",n:"Adenovirus",sh:"Adenovirus",s:"Severe or disseminated disease in stem cell transplant recipients",site:"Lungs, liver, gut, bladder, disseminated",note:"ECIL-4: cidofovir for severe or disseminated adenovirus disease in allogeneic stem cell transplant recipients, with reduction of immunosuppression where possible.",r:["ADENO"]});
ext("vir","Ribavirin","hev",L("Chronic HEV after reducing immunosuppression: 3 months",["HEV18"]));
ext("vir","Cidofovir","adeno",L("Severe or disseminated disease in stem cell transplant recipients",["ADENO"]));
/* missing parasites */
addOrg("par",{id:"naeg",f:"proto",n:"Naegleria fowleri (amoebic meningoencephalitis)",sh:"Naegleria",s:"Primary amoebic meningoencephalitis (PAM)",site:"Brain",note:"CDC: combination of amphotericin B (IV and intrathecal), azithromycin, posaconazole, rifampin, miltefosine and dexamethasone; contact CDC urgently (US: 770-488-7100). Fluconazole has been replaced by posaconazole in the CDC table.",r:["NAEG"]});
addOrg("par",{id:"toxoc",f:"helm",n:"Toxocara (visceral and ocular larva migrans)",sh:"Toxocara",s:"",site:"Liver, lungs, eye",note:"CDC: albendazole 400 mg twice daily or mebendazole 100–200 mg twice daily for 5 days for visceral disease; ocular disease mainly needs measures to protect the eye (steroids), with the same antiparasitic doses for active infection.",r:["TOXOC"]});
addOrg("par",{id:"trichin",f:"helm",n:"Trichinella (trichinellosis)",sh:"Trichinella",s:"",site:"Muscle",note:"CDC: albendazole or mebendazole; steroids in more severe cases.",r:["TRICH"]});
ext("par","Miltefosine","naeg",L("Part of the CDC combination regimen",["NAEG"]));
ext("par","Albendazole","toxoc",P("Visceral: 400 mg twice daily for 5 days",["TOXOC"]));
ext("par","Mebendazole","toxoc",L("Visceral: 100–200 mg twice daily for 5 days",["TOXOC"]));
ext("par","Albendazole","trichin",P("Recommended",["TRICH"]));
ext("par","Mebendazole","trichin",P("Recommended",["TRICH"]));

/* ---------- pharmacist safety notes (boxed warnings and key cautions, from the labels) ---------- */
var BPN={
 "Telavancin":{warn:[["Boxed warning: fetal risk; increased mortality in HABP/VABP with CrCl ≤50 mL/min; nephrotoxicity",[lab("telavancin")]]]},
 "Delafloxacin":{warn:[["Boxed warning (fluoroquinolones): tendinitis and tendon rupture, peripheral neuropathy, CNS effects, myasthenia gravis exacerbation",[lab("delafloxacin")]]]},
 "Plazomicin":{warn:[["Boxed warning: nephrotoxicity, ototoxicity, neuromuscular blockade, fetal harm",[lab("plazomicin")]]],mon:[["Therapeutic drug monitoring recommended in renal impairment",[lab("plazomicin")]]]},
 "Streptomycin":{warn:[["Boxed warning: neurotoxicity (ototoxicity), nephrotoxicity, neuromuscular blockade",[lab("streptomycin")]]]},
 "Eravacycline":{note:[["Tetracycline-class effects: tooth discolouration, avoid in pregnancy and young children",[lab("eravacycline")]]]},
 "Omadacycline":{note:[["Higher mortality than moxifloxacin in the CAP trial (label warning)",[lab("omadacycline")]]]},
 "Silver sulfadiazine 1% cream":{note:[["Avoid in late pregnancy, premature infants and newborns in the first 2 months (kernicterus risk)",[lab("silver sulfadiazine")]]]}
};
Object.keys(BPN).forEach(function(k){PN[k]=Object.assign({},PN[k]||{},BPN[k]);});
var GPN={
 fun:{"Ketoconazole":{warn:[["Boxed warning (oral): hepatotoxicity, QT prolongation with interacting drugs; not for skin or nail infections",[lab("ketoconazole tablets")]]]},
      "Griseofulvin":{warn:[["Contraindicated in pregnancy; men should avoid fathering a child for 6 months after treatment (UK SmPC)",[lab("griseofulvin"),smpc("griseofulvin")]]]},
      "Terbinafine":{warn:[["Liver failure has been reported: check liver function before oral treatment",[lab("terbinafine")]]]}},
 vir:{"Abacavir":{warn:[["Boxed warning: hypersensitivity reactions — test for HLA-B*5701 before starting",[lab("abacavir")]]]},
      "Nevirapine":{warn:[["Boxed warning: severe hepatotoxicity and skin reactions",[lab("nevirapine")]]]}},
 myc:{"Cycloserine / terizidone":{warn:[["Neuropsychiatric effects (depression, psychosis, seizures); give pyridoxine",["TBW"]]]}},
 par:{"Mefloquine":{warn:[["Boxed warning: neuropsychiatric adverse reactions that can persist; vestibular effects",[lab("mefloquine")]]]},
      "Melarsoprol":{warn:[["Reactive encephalopathy in a proportion of patients; specialist use only",["HAT24"]]]},
      "Lindane":{warn:[["Boxed warning: neurotoxicity including seizures; not for premature infants or patients under 110 lb (50 kg)",[lab("lindane"),"LICE"]]]}}
};
Object.keys(GPN).forEach(function(g){var pn=GROUPS[g].pn=GROUPS[g].pn||{};Object.keys(GPN[g]).forEach(function(k){pn[k]=Object.assign({},pn[k]||{},GPN[g][k]);});});

/* ---------- re-render the chart with the complete data ---------- */
window.SPECTRA_COMPLETE={version:"2026-11-21",added:{bac:B.length},topCategory:TOP};
try{syncGroupUI();renderAll();renderChanges();renderToolkit();renderRefs();}catch(e){}
})();
