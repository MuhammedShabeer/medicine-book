# Spectra Complete — verification log (21 November 2026)

Spectra inside Hulool 360° Assist now covers **every anti-infective agent class**, systemic and topical, whether or not it is on the HMC formulary. The verified Spectra 2.2 chart (`js/app.js`) is unchanged; the additions are in `js/spectra-complete.js`, which extends the same data, so search, verdicts, comparisons, maps and the admin panel work on them exactly as before.

| Group | Agents (was) | Organisms (was) | Topical agents |
|---|---|---|---|
| Antibacterial | 92 (49) | 40 (27) | 12 |
| Antifungal | 27 (15) | 15 (10) | 5 |
| Antiviral | 59 (24) | 14 (10) | 2 |
| TB & mycobacteria | 23 (15) | 7 (6) | 0 |
| Antiparasitic | 47 (20) | 26 (16) | 6 |
| **Total** | **248** (123) | **102** (69) | 25 |

752 coverage cells in all, 216 references; every new cell cites its source.

**New organisms:** bacterial vaginosis, *Helicobacter pylori*, *Cutibacterium acnes*; dermatophytes, endemic dimorphic fungi (Histoplasma, Blastomyces, Coccidioides); hepatitis D, Ebola (Zaire); *M. leprae*; *T. cruzi*, *T. brucei*, *Babesia*, filarial worms, liver flukes, head lice, *Cyclospora/Cystoisospora*.

## Sources and method
Every new coverage cell cites its source in the cell itself (shown as a numbered reference in the app). Sources are, in order of preference:
1. **Regulatory labels:** FDA prescribing information (DailyMed) and UK Summaries of Product Characteristics (emc) — for indications and the organisms each agent is labelled against.
2. **Guidelines of accredited institutions:** IDSA (AMR 2026, SSTI 2014, endemic mycoses, babesiosis 2020, candidiasis 2016), CDC (STI 2021, malaria, parasitic diseases, lice), WHO (TB Module 4, leprosy 2018, HAT 2024, malaria, cryptococcal disease, essential medicines 2023), ACG 2024 (*H. pylori*), AAD 2024 (acne), AASLD-IDSA (HCV), AASLD 2018 (HBV), EASL 2023 (HDV), DHHS (antiretrovirals, perinatal), ACIP/MMWR (nirsevimab 2023, clesrovimab 2025), ATS/ERS/ESCMID/IDSA 2020 (NTM).
3. Facts most likely to have changed recently were re-checked online on 21 Nov 2026: fexinidazole now recommended for rhodesiense HAT (WHO 2024); clesrovimab as an alternative to nirsevimab, with only nirsevimab for high-risk children 8–19 months (ACIP 2025); sulopenem indication (FDA 2024); vancomycin renal dosing (label); onchocerciasis regimen (CDC: ivermectin every 6 months, doxycycline 6 weeks, no DEC); head-lice products and age limits (CDC).

**Sanford Guide:** subscription-only, so it could not be read for this check. The entries rest on the primary labels and guidelines that Sanford itself summarises. If the department provides Sanford pages, every entry can be cross-checked against them.

**Review:** all 252 new cells were listed (below) and read against their sources; two were corrected before release (prescription head-lice products changed from first line to option; lindane availability wording limited to the shampoo). Agent names were adjusted where they collided with existing names in search (e.g. topical acne clindamycin/erythromycin, co-formulated antivirals).

**Scope notes:** vaccines and immunoglobulins are not included (the RSV and Ebola monoclonal antibodies are included because they are pathogen-specific treatments or prophylaxis). Antiseptics (chlorhexidine, povidone-iodine) are not bug–drug agents. Agents no longer recommended (adamantanes for influenza, kanamycin/capreomycin for TB, lopinavir for initial HIV therapy) are listed with that statement, so a search finds them and sees why. Availability differs by country; listing does not imply HMC formulary status.

## Third proofreading pass (21 Nov 2026)
Checked against IDSA AMR guidance (2024 and the 2026 update), IDSA CRE guidance, FDA approvals, CDC clinical-care pages and WHO guidelines.

**Corrections**
- Carbapenem-resistant Enterobacterales: ciprofloxacin, levofloxacin, TMP-SMX and nitrofurantoin now read "only if susceptible (uncommon)"; an unsupported percentage was removed.
- Ceftazidime-avibactam: metallo-β-lactamase (NDM) producers only in combination with aztreonam.
- Carbapenems against enterococci: *E. faecalis* only (imipenem most active); never *E. faecium*.
- Pivmecillinam and gepotidacin: listed as options for KPC-producer cystitis (IDSA 2026 update).
- Natamycin: fungal keratitis wording aligned with MUTT I (natamycin preferred over voriconazole for *Fusarium*).
- *Naegleria*: regimen follows CDC (miltefosine-based combination; posaconazole in place of older azoles).

**New agents:** cefepime-zidebactam; tebipenem pivoxil (oral); fosfomycin (IV).

**New organisms**
- Bacterial: *Borrelia burgdorferi* (Lyme), *Rickettsia* spp., *Coxiella burnetii*, *Francisella tularensis*, *Yersinia pestis*, *Bacillus anthracis*, *Bordetella pertussis*, *Corynebacterium diphtheriae*, *Leptospira* spp., *Shigella* (including XDR).
- Fungal: *Sporothrix*, *Talaromyces marneffei*, *Scedosporium/Lomentospora*.
- Viral: hepatitis E, adenovirus.
- Parasitic: *Naegleria fowleri*, *Toxocara*, *Trichinella*.

Each new organism cites its guideline (IDSA Lyme 2020, CDC rickettsial 2016, CDC Q fever 2013, CDC tularemia, CDC plague 2021, CDC anthrax 2023, CDC pertussis 2005, CDC diphtheria, CDC leptospirosis, IDSA infectious diarrhoea 2017, CDC XDR *Shigella* advisory, IDSA sporotrichosis 2007, talaromycosis guidance, EASL HEV 2018, adenovirus guidance, CDC *Naegleria*, *Toxocara* and *Trichinella* pages).

**Not added:** cholera — no current CDC clinical page could be verified in this pass, so it was left out rather than added unverified.

**Limits:** no review can promise zero errors. Before go-live the Spectra content should be signed off by HMC Pharmacy, Infectious Diseases and the P&T committee. Sanford Guide was not read (subscription).

## New references (125)
- Chey WD, et al. ACG Clinical Guideline: Treatment of Helicobacter pylori Infection. Am J Gastroenterol 2024;119:1730-53 — https://gi.org/guidelines/
- Stevens DL, et al. Practice Guidelines for the Diagnosis and Management of Skin and Soft Tissue Infections: 2014 Update by IDSA. Clin Infect Dis 2014;59:e10-52 — https://www.idsociety.org/practice-guideline/skin-and-soft-tissue-infections/
- Wheat LJ, et al. Clinical Practice Guidelines for the Management of Patients with Histoplasmosis: 2007 Update by IDSA. Clin Infect Dis 2007;45:807-25 — https://www.idsociety.org/practice-guideline/histoplasmosis/
- Chapman SW, et al. Clinical Practice Guidelines for the Management of Blastomycosis: 2008 Update by IDSA. Clin Infect Dis 2008;46:1801-12 — https://www.idsociety.org/practice-guideline/blastomycosis/
- Galgiani JN, et al. 2016 IDSA Clinical Practice Guideline for the Treatment of Coccidioidomycosis. Clin Infect Dis 2016;63:e112-46 — https://www.idsociety.org/practice-guideline/coccidioidomycosis/
- Krause PJ, et al. Clinical Practice Guidelines by IDSA, SHEA and others: 2020 Guideline on Diagnosis and Management of Babesiosis. Clin Infect Dis 2021;72:e49-64 — https://www.idsociety.org/practice-guideline/babesiosis/
- CDC. Clinical Care of Babesiosis — https://www.cdc.gov/babesiosis/hcp/clinical-care/index.html
- WHO. Guidelines for the diagnosis, treatment and prevention of leprosy, 2018 — https://www.who.int/publications/i/item/9789290226383
- WHO. Guidelines for the treatment of human African trypanosomiasis, 2024 (fexinidazole now also recommended for rhodesiense HAT) — https://www.who.int/publications/i/item/9789240096035
- CDC. Clinical Care of Chagas Disease (antiparasitic treatment) — https://www.cdc.gov/chagas/hcp/clinical-care/index.html
- CDC. Clinical Treatment of Lymphatic Filariasis — https://www.cdc.gov/filarial-worms/hcp/clinical-care/index.html
- CDC. Clinical Treatment of Loiasis — https://www.cdc.gov/filarial-worms/hcp/clinical-care/loiasis.html
- CDC. Clinical Treatment of Onchocerciasis (ivermectin every 6 months; doxycycline 200 mg daily for 6 weeks; DEC should not be used) — https://www.cdc.gov/filarial-worms/hcp/clinical-care/onchocerciasis.html
- CDC. Fasciola: treatment (triclabendazole) — https://www.cdc.gov/parasites/fasciola/treatment.html
- CDC. Clonorchis and Opisthorchis: treatment (praziquantel or albendazole) — https://www.cdc.gov/parasites/clonorchis/treatment.html
- CDC. Clinical Care of Head Lice (products and age limits) — https://www.cdc.gov/lice/hcp/clinical-care/index.html
- CDC. Amebiasis: treatment of invasive and luminal infection — https://www.cdc.gov/amebiasis/hcp/clinical-care/index.html
- CDC. Toxoplasmosis: clinical care (including spiramycin in pregnancy) — https://www.cdc.gov/toxoplasmosis/hcp/clinical-care/index.html
- Jones JM, et al. Use of Nirsevimab for the Prevention of RSV Disease Among Infants and Young Children: ACIP, 2023. MMWR 2023;72:920-5 — https://www.cdc.gov/mmwr/volumes/72/wr/mm7234a4.htm
- Moline HL, et al. Use of Clesrovimab for Prevention of RSV-Associated Lower Respiratory Tract Disease in Infants: ACIP, 2025. MMWR 2025;74(32) — https://www.cdc.gov/mmwr/volumes/74/wr/mm7432a3.htm
- CDC. Preexposure Prophylaxis for the Prevention of HIV Infection in the United States, 2021 Update: Clinical Practice Guideline — https://www.cdc.gov/hivnexus/hcp/prep/index.html
- DHHS Panel. Recommendations for the Use of Antiretroviral Drugs During Pregnancy and Interventions to Reduce Perinatal HIV Transmission — https://clinicalinfo.hiv.gov/en/guidelines/perinatal
- AASLD-IDSA. HCV Guidance: initial treatment by genotype and retreatment after DAA failure — https://www.hcvguidelines.org/
- Terrault NA, et al. Update on Prevention, Diagnosis, and Treatment of Chronic Hepatitis B: AASLD 2018 Hepatitis B Guidance. Hepatology 2018;67:1560-99 — https://www.aasld.org/practice-guidelines/chronic-hepatitis-b
- WHO Model List of Essential Medicines, 23rd list (2023) — https://www.who.int/publications/i/item/WHO-MHP-HPS-EML-2023.02
- US FDA. FDA approves treatment for uncomplicated urinary tract infections in adult women who have limited or no alternative oral antibacterial treatment options (sulopenem etzadroxil/probenecid), 25 Oct 2024 — https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-new-treatment-uncomplicated-urinary-tract-infections-adult-women-who-have-limited-or-no
- FDA prescribing information: cefadroxil (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cefadroxil
- FDA prescribing information: cefaclor (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cefaclor
- FDA prescribing information: cefprozil (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cefprozil
- FDA prescribing information: cefpodoxime (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cefpodoxime
- FDA prescribing information: cefdinir (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cefdinir
- FDA prescribing information: cefotetan (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cefotetan
- UK Summary of Product Characteristics: flucloxacillin (emc) — https://www.medicines.org.uk/emc/search?q=flucloxacillin
- FDA prescribing information: nafcillin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=nafcillin
- FDA prescribing information: oxacillin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=oxacillin
- UK Summary of Product Characteristics: temocillin (emc) — https://www.medicines.org.uk/emc/search?q=temocillin
- FDA prescribing information: sulopenem (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=sulopenem
- FDA prescribing information: trimethoprim (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=trimethoprim
- FDA prescribing information: dalbavancin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=dalbavancin
- FDA prescribing information: oritavancin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=oritavancin
- FDA prescribing information: telavancin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=telavancin
- FDA prescribing information: eravacycline (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=eravacycline
- FDA prescribing information: omadacycline (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=omadacycline
- FDA prescribing information: delafloxacin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=delafloxacin
- FDA prescribing information: plazomicin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=plazomicin
- FDA prescribing information: lefamulin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=lefamulin
- UK Summary of Product Characteristics: fusidic acid (emc) — https://www.medicines.org.uk/emc/search?q=fusidic%20acid
- FDA prescribing information: rifaximin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=rifaximin
- FDA prescribing information: rifamycin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=rifamycin
- FDA prescribing information: methenamine hippurate (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=methenamine%20hippurate
- FDA prescribing information: secnidazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=secnidazole
- FDA prescribing information: Talicia (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Talicia
- FDA prescribing information: mupirocin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=mupirocin
- FDA prescribing information: mupirocin nasal (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=mupirocin%20nasal
- FDA prescribing information: retapamulin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=retapamulin
- FDA prescribing information: ozenoxacin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ozenoxacin
- UK Summary of Product Characteristics: fusidic acid cream (emc) — https://www.medicines.org.uk/emc/search?q=fusidic%20acid%20cream
- UK Summary of Product Characteristics: fusidic acid eye drops (emc) — https://www.medicines.org.uk/emc/search?q=fusidic%20acid%20eye%20drops
- FDA prescribing information: neomycin polymyxin B bacitracin ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=neomycin%20polymyxin%20B%20bacitracin%20ophthalmic
- FDA prescribing information: silver sulfadiazine (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=silver%20sulfadiazine
- FDA prescribing information: moxifloxacin ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=moxifloxacin%20ophthalmic
- FDA prescribing information: besifloxacin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=besifloxacin
- FDA prescribing information: ciprofloxacin otic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ciprofloxacin%20otic
- FDA prescribing information: ofloxacin ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ofloxacin%20ophthalmic
- FDA prescribing information: tobramycin ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=tobramycin%20ophthalmic
- FDA prescribing information: gentamicin ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=gentamicin%20ophthalmic
- UK Summary of Product Characteristics: chloramphenicol eye drops (emc) — https://www.medicines.org.uk/emc/search?q=chloramphenicol%20eye%20drops
- FDA prescribing information: terbinafine (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=terbinafine
- FDA prescribing information: griseofulvin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=griseofulvin
- FDA prescribing information: itraconazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=itraconazole
- FDA prescribing information: ketoconazole tablets (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ketoconazole%20tablets
- FDA prescribing information: ketoconazole cream (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ketoconazole%20cream
- FDA prescribing information: ibrexafungerp (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ibrexafungerp
- FDA prescribing information: oteseconazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=oteseconazole
- FDA prescribing information: nystatin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=nystatin
- FDA prescribing information: clotrimazole vaginal (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=clotrimazole%20vaginal
- FDA prescribing information: econazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=econazole
- FDA prescribing information: luliconazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=luliconazole
- FDA prescribing information: efinaconazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=efinaconazole
- FDA prescribing information: tavaborole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=tavaborole
- FDA prescribing information: ciclopirox (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ciclopirox
- FDA prescribing information: lenacapavir (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=lenacapavir
- FDA prescribing information: nevirapine (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=nevirapine
- FDA prescribing information: etravirine (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=etravirine
- FDA prescribing information: abacavir (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=abacavir
- FDA prescribing information: maraviroc (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=maraviroc
- FDA prescribing information: fostemsavir (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=fostemsavir
- FDA prescribing information: ibalizumab (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ibalizumab
- FDA prescribing information: enfuvirtide (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=enfuvirtide
- FDA prescribing information: penciclovir cream (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=penciclovir%20cream
- FDA prescribing information: acyclovir cream (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=acyclovir%20cream
- FDA prescribing information: trifluridine ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=trifluridine%20ophthalmic
- FDA prescribing information: ganciclovir ophthalmic gel (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=ganciclovir%20ophthalmic%20gel
- FDA prescribing information: mefloquine (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=mefloquine
- FDA prescribing information: benznidazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=benznidazole
- FDA prescribing information: nifurtimox (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=nifurtimox
- FDA prescribing information: fexinidazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=fexinidazole
- FDA prescribing information: moxidectin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=moxidectin
- FDA prescribing information: triclabendazole (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=triclabendazole
- FDA prescribing information: abametapir (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=abametapir
- FDA prescribing information: lindane (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=lindane
- Reynolds RV, et al. Guidelines of care for the management of acne vulgaris. J Am Acad Dermatol 2024;90:1006.e1-30 (American Academy of Dermatology) — https://www.aad.org/member/clinical-quality/guidelines/acne
- EASL Clinical Practice Guidelines on hepatitis delta virus. J Hepatol 2023;79:433-60 — https://easlcampus.eu/sites/default/files/2023-06/EASL%20Clinical%20Practice%20Guidelines%20on%20hepatitis%20delta%20virus.pdf
- CDC. Clinical Care of Cyclosporiasis (TMP-SMX) — https://www.cdc.gov/cyclosporiasis/hcp/clinical-care/index.html
- CDC. Clinical Treatment of Cystoisosporiasis (TMP-SMX) — https://www.cdc.gov/cystoisospora/hcp/clinical-care/index.html
- CDC. Influenza Antiviral Medications: Summary for Clinicians — adamantanes not recommended (resistance) — https://www.cdc.gov/flu/hcp/antivirals/summary-clinicians.html
- WHO consolidated guidelines on tuberculosis, Module 4 — kanamycin and capreomycin no longer recommended (worse outcomes) — https://www.who.int/publications/i/item/9789240125124
- FDA prescribing information: cefditoren (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=cefditoren
- FDA prescribing information: lincomycin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=lincomycin
- FDA prescribing information: quinupristin dalfopristin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=quinupristin%20dalfopristin
- FDA prescribing information: sarecycline (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=sarecycline
- FDA prescribing information: Rebyota (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Rebyota
- FDA prescribing information: Vowst (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Vowst
- FDA prescribing information: polymyxin B trimethoprim ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=polymyxin%20B%20trimethoprim%20ophthalmic
- FDA prescribing information: azithromycin ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=azithromycin%20ophthalmic
- FDA prescribing information: sulfacetamide ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=sulfacetamide%20ophthalmic
- FDA prescribing information: gentamicin cream (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=gentamicin%20cream
- FDA prescribing information: natamycin ophthalmic (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=natamycin%20ophthalmic
- FDA prescribing information: tolnaftate (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=tolnaftate
- FDA prescribing information: Inmazeb (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Inmazeb
- FDA prescribing information: Ebanga (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=Ebanga
- FDA prescribing information: brincidofovir (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=brincidofovir
- FDA prescribing information: docosanol (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=docosanol
- FDA prescribing information: streptomycin (DailyMed) — https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=streptomycin
- UK Summary of Product Characteristics: griseofulvin (emc) — https://www.medicines.org.uk/emc/search?q=griseofulvin

## Every new coverage cell
| Group | Class | Agent | Organism | Verdict | Sources |
|---|---|---|---|---|---|
| bac | Penicillins | Amoxicillin/ampicillin | Helicobacter pylori | COND: Amoxicillin: with vonoprazan (dual) or in rifabutin triple therapy | ACG24 |
| bac | Penicillins | Flucloxacillin/dicloxacillin/oxacillin/nafcillin | Staph aureus (MSSA) | Active | S:flucloxacillin, L:nafcillin, L:oxacillin |
| bac | Penicillins | Flucloxacillin/dicloxacillin/oxacillin/nafcillin | Staph epidermidis | COND: Methicillin-susceptible strains only | S:flucloxacillin |
| bac | Penicillins | Flucloxacillin/dicloxacillin/oxacillin/nafcillin | Streptococci | COND: Flucloxacillin: also streptococcal infections (UK SmPC) | S:flucloxacillin |
| bac | Penicillins | Temocillin | E. coli, Klebsiella, H. influenzae | Active | S:temocillin |
| bac | Penicillins | Temocillin | E. coli, Klebsiella, H. influenzae | Active | S:temocillin |
| bac | Penicillins | Temocillin | ESBL E. coli, Klebsiella | COND: Mainly urinary tract infection and bacteraemia from a urinary source | S:temocillin |
| bac | Penicillins | Temocillin | SPACE organisms | COND: Active against AmpC-producing Enterobacterales; not Acinetobacter or Pseudomonas | S:temocillin |
| bac | Cephalosporins | Cefadroxil | Streptococci | COND: S. pyogenes pharyngitis; skin infections | L:cefadroxil |
| bac | Cephalosporins | Cefadroxil | Staph aureus (MSSA) | COND: Skin infections | L:cefadroxil |
| bac | Cephalosporins | Cefadroxil | E. coli, Klebsiella, H. influenzae | COND: UTI: E. coli, P. mirabilis, Klebsiella | L:cefadroxil |
| bac | Cephalosporins | Cefaclor/cefprozil | Streptococci | Active | L:cefaclor, L:cefprozil |
| bac | Cephalosporins | Cefaclor/cefprozil | Staph aureus (MSSA) | COND: Skin infections | L:cefprozil |
| bac | Cephalosporins | Cefaclor/cefprozil | E. coli, Klebsiella, H. influenzae | Active | L:cefaclor |
| bac | Cephalosporins | Cefaclor/cefprozil | E. coli, Klebsiella, H. influenzae | COND: H. influenzae and M. catarrhalis β-lactamase producers | L:cefaclor, L:cefprozil |
| bac | Cephalosporins | Cefpodoxime/cefdinir | Streptococci | Active | L:cefpodoxime, L:cefdinir |
| bac | Cephalosporins | Cefpodoxime/cefdinir | Staph aureus (MSSA) | COND: Skin infections | L:cefpodoxime, L:cefdinir |
| bac | Cephalosporins | Cefpodoxime/cefdinir | E. coli, Klebsiella, H. influenzae | COND: Respiratory; cefpodoxime also uncomplicated UTI (E. coli, Klebsiella, P. mirabilis) | L:cefpodoxime |
| bac | Cephalosporins | Cefpodoxime/cefdinir | E. coli, Klebsiella, H. influenzae | COND: H. influenzae and M. catarrhalis β-lactamase producers | L:cefdinir, L:cefpodoxime |
| bac | Cephalosporins | Cefotetan | Streptococci | Active | L:cefotetan |
| bac | Cephalosporins | Cefotetan | Staph aureus (MSSA) | Active | L:cefotetan |
| bac | Cephalosporins | Cefotetan | E. coli, Klebsiella, H. influenzae | Active | L:cefotetan |
| bac | Cephalosporins | Cefotetan | E. coli, Klebsiella, H. influenzae | Active | L:cefotetan |
| bac | Cephalosporins | Cefotetan | Above the diaphragm | Active | L:cefotetan |
| bac | Cephalosporins | Cefotetan | Below the diaphragm | COND: Not recommended for intra-abdominal infection: rising B. fragilis resistance | IAI |
| bac | Cephalosporins | Cefotetan | Neisseria gonorrhoeae | COND: Pelvic inflammatory disease: cefotetan 2 g IV q12h with doxycycline | CDC |
| bac | Cephalosporins | Cefditoren | Streptococci | COND: Pharyngitis, CAP, skin infections | L:cefditoren |
| bac | Cephalosporins | Cefditoren | Staph aureus (MSSA) | COND: Skin infections | L:cefditoren |
| bac | Cephalosporins | Cefditoren | E. coli, Klebsiella, H. influenzae | COND: H. influenzae (respiratory) | L:cefditoren |
| bac | Cephalosporins | Cefditoren | E. coli, Klebsiella, H. influenzae | COND: H. influenzae and M. catarrhalis β-lactamase producers | L:cefditoren |
| bac | Carbapenems | Sulopenem etzadroxil/probenecid (oral) | E. coli, Klebsiella, H. influenzae | COND: Uncomplicated UTI (E. coli, K. pneumoniae, P. mirabilis) in adult women with limited or no other oral options | FDAOTE, L:sulopenem |
| bac | Carbapenems | Sulopenem etzadroxil/probenecid (oral) | ESBL E. coli, Klebsiella | COND: Cystitis only | IDSA |
| bac | Macrolides | Clarithromycin/azithromycin | Helicobacter pylori | COND: Clarithromycin only when susceptibility is confirmed | ACG24 |
| bac | Tetracyclines | Tetracycline/doxycycline | Helicobacter pylori | COND: Tetracycline (not doxycycline) in bismuth quadruple therapy: preferred | ACG24 |
| bac | Tetracyclines | Tetracycline/doxycycline | Cutibacterium acnes (acne) | COND: Doxycycline: moderate–severe acne, shortest course, with topical therapy | AAD24 |
| bac | Tetracyclines | Minocycline (high-dose) | Cutibacterium acnes (acne) | COND: Standard-dose minocycline: moderate–severe acne, shortest course | AAD24 |
| bac | Tetracyclines | Eravacycline | Streptococci | COND: S. anginosus group; intra-abdominal infection | L:eravacycline |
| bac | Tetracyclines | Eravacycline | Enterococci | COND: Intra-abdominal infection (E. faecalis, E. faecium) | L:eravacycline |
| bac | Tetracyclines | Eravacycline | Staph aureus (MSSA) | COND: Intra-abdominal infection | L:eravacycline |
| bac | Tetracyclines | Eravacycline | E. coli, Klebsiella, H. influenzae | COND: Intra-abdominal infection | L:eravacycline |
| bac | Tetracyclines | Eravacycline | E. coli, Klebsiella, H. influenzae | COND: Intra-abdominal infection | L:eravacycline |
| bac | Tetracyclines | Eravacycline | SPACE organisms | COND: Enterobacter cloacae, Citrobacter freundii (intra-abdominal); not Pseudomonas | L:eravacycline |
| bac | Tetracyclines | Eravacycline | CRE | COND: Only when β-lactams are unsuitable; not for urinary or bloodstream infection | IDSA |
| bac | Tetracyclines | Eravacycline | Below the diaphragm | COND: Intra-abdominal infection | L:eravacycline |
| bac | Tetracyclines | Omadacycline | Streptococci | COND: CAP (S. pneumoniae); skin (S. pyogenes, S. anginosus group) | L:omadacycline |
| bac | Tetracyclines | Omadacycline | Enterococci | COND: E. faecalis; skin infections | L:omadacycline |
| bac | Tetracyclines | Omadacycline | Staph aureus (MSSA) | Active | L:omadacycline |
| bac | Tetracyclines | Omadacycline | MRSA, community | COND: Skin infections (ABSSSI) | L:omadacycline |
| bac | Tetracyclines | Omadacycline | E. coli, Klebsiella, H. influenzae | COND: H. influenzae, K. pneumoniae | L:omadacycline |
| bac | Tetracyclines | Omadacycline | Mycoplasma, Chlamydophila | Active | L:omadacycline |
| bac | Tetracyclines | Omadacycline | Legionella pneumophila | Active | L:omadacycline |
| bac | Tetracyclines | Sarecycline | Cutibacterium acnes (acne) | COND: Moderate–severe non-nodular acne, age 9 years and over | L:sarecycline, AAD24 |
| bac | Fluoroquinolones | Levofloxacin/moxifloxacin | Helicobacter pylori | COND: Levofloxacin only when susceptibility is confirmed | ACG24 |
| bac | Fluoroquinolones | Delafloxacin | Streptococci | Active | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | Enterococci | COND: E. faecalis; skin infections | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | Staph aureus (MSSA) | Active | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | MRSA, community | COND: Skin infections (ABSSSI) | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | MRSA, hospital | COND: Skin infections (ABSSSI) | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | E. coli, Klebsiella, H. influenzae | Active | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | SPACE organisms | COND: Enterobacter cloacae | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | Pseudomonas aeruginosa | COND: Skin infections (ABSSSI) | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | Mycoplasma, Chlamydophila | COND: CAP | L:delafloxacin |
| bac | Fluoroquinolones | Delafloxacin | Legionella pneumophila | COND: CAP | L:delafloxacin |
| bac | Aminoglycosides | Plazomicin | E. coli, Klebsiella, H. influenzae | COND: Complicated UTI incl. pyelonephritis | L:plazomicin |
| bac | Aminoglycosides | Plazomicin | E. coli, Klebsiella, H. influenzae | COND: Complicated UTI | L:plazomicin |
| bac | Aminoglycosides | Plazomicin | SPACE organisms | COND: Enterobacter cloacae, P. mirabilis (complicated UTI) | L:plazomicin |
| bac | Aminoglycosides | Plazomicin | ESBL E. coli, Klebsiella | COND: Complicated UTI | L:plazomicin |
| bac | Aminoglycosides | Plazomicin | CRE | COND: Complicated UTI only | L:plazomicin |
| bac | Aminoglycosides | Streptomycin | Brucella spp. | COND: With doxycycline: alternative to doxycycline + rifampin | BRUC |
| bac | Lincosamides | Clindamycin | Bacterial vaginosis | COND: 2% vaginal cream 7 days: recommended; oral or ovules: alternative | CDC |
| bac | Lincosamides | Lincomycin | Streptococci | COND: Serious infections when penicillin is unsuitable | L:lincomycin |
| bac | Lincosamides | Lincomycin | Staph aureus (MSSA) | COND: Serious infections when penicillin is unsuitable | L:lincomycin |
| bac | Other | Metronidazole | Bacterial vaginosis | COND: Oral 7 days or 0.75% vaginal gel 5 days: recommended | CDC |
| bac | Other | Metronidazole | Helicobacter pylori | COND: In bismuth quadruple therapy: preferred | ACG24 |
| bac | Other | Trimethoprim (alone) | E. coli, Klebsiella, H. influenzae | COND: Uncomplicated cystitis; check local resistance | L:trimethoprim |
| bac | Other | Fusidic acid (oral / IV) | Staph aureus (MSSA) | Active | S:fusidic acid |
| bac | Other | Fusidic acid (oral / IV) | MRSA, community | COND: Susceptible strains; combine with another agent for systemic infection to limit resistance | S:fusidic acid |
| bac | Other | Fusidic acid (oral / IV) | MRSA, hospital | COND: Susceptible strains; combine with another agent | S:fusidic acid |
| bac | Other | Rifaximin / rifamycin SV (non-absorbed) | E. coli, Klebsiella, H. influenzae | COND: Travellers' diarrhoea from non-invasive E. coli only; not for systemic infection | L:rifaximin, L:rifamycin |
| bac | Other | Methenamine hippurate | E. coli, Klebsiella, H. influenzae | COND: Prophylaxis of recurrent UTI only; not for treatment | L:methenamine hippurate |
| bac | Other | Secnidazole | Bacterial vaginosis | COND: 2 g single oral dose: alternative | CDC, L:secnidazole |
| bac | Other | Tinidazole | Bacterial vaginosis | COND: Alternative | CDC |
| bac | Other | Rifabutin (H. pylori regimen) | Helicobacter pylori | COND: With omeprazole + amoxicillin (rifabutin triple therapy): option when susceptibility is unknown | ACG24, L:Talicia |
| bac | Other | Faecal microbiota products (Rebyota, Vowst) | Clostridioides difficile | COND: Prevention of recurrent C. difficile infection after antibiotic treatment of a recurrence | L:Rebyota, L:Vowst |
| bac | Lipoglycopeptides | Dalbavancin | Streptococci | COND: Skin infections (S. pyogenes, S. agalactiae, S. dysgalactiae, S. anginosus group) | L:dalbavancin |
| bac | Lipoglycopeptides | Dalbavancin | Enterococci | COND: Vancomycin-susceptible E. faecalis; skin infections | L:dalbavancin |
| bac | Lipoglycopeptides | Dalbavancin | Staph aureus (MSSA) | COND: Skin infections (ABSSSI) | L:dalbavancin |
| bac | Lipoglycopeptides | Dalbavancin | MRSA, community | COND: Skin infections (ABSSSI) | L:dalbavancin |
| bac | Lipoglycopeptides | Dalbavancin | MRSA, hospital | COND: Skin infections (ABSSSI) | L:dalbavancin |
| bac | Lipoglycopeptides | Oritavancin | Streptococci | COND: Skin infections (S. pyogenes, S. agalactiae, S. dysgalactiae, S. anginosus group) | L:oritavancin |
| bac | Lipoglycopeptides | Oritavancin | Enterococci | COND: Vancomycin-susceptible E. faecalis; skin infections | L:oritavancin |
| bac | Lipoglycopeptides | Oritavancin | Staph aureus (MSSA) | COND: Skin infections (ABSSSI) | L:oritavancin |
| bac | Lipoglycopeptides | Oritavancin | MRSA, community | COND: Skin infections (ABSSSI) | L:oritavancin |
| bac | Lipoglycopeptides | Oritavancin | MRSA, hospital | COND: Skin infections (ABSSSI) | L:oritavancin |
| bac | Lipoglycopeptides | Telavancin | Streptococci | COND: Skin infections | L:telavancin |
| bac | Lipoglycopeptides | Telavancin | Enterococci | COND: Vancomycin-susceptible E. faecalis; skin infections | L:telavancin |
| bac | Lipoglycopeptides | Telavancin | Staph aureus (MSSA) | COND: Skin infections; HABP/VABP | L:telavancin |
| bac | Lipoglycopeptides | Telavancin | MRSA, community | COND: Skin infections; HABP/VABP when alternatives are unsuitable | L:telavancin |
| bac | Lipoglycopeptides | Telavancin | MRSA, hospital | COND: Skin infections; HABP/VABP when alternatives are unsuitable | L:telavancin |
| bac | Pleuromutilins | Lefamulin | Streptococci | COND: CAP: S. pneumoniae | L:lefamulin |
| bac | Pleuromutilins | Lefamulin | Staph aureus (MSSA) | COND: CAP (methicillin-susceptible) | L:lefamulin |
| bac | Pleuromutilins | Lefamulin | E. coli, Klebsiella, H. influenzae | COND: CAP: H. influenzae | L:lefamulin |
| bac | Pleuromutilins | Lefamulin | Mycoplasma, Chlamydophila | COND: CAP | L:lefamulin |
| bac | Pleuromutilins | Lefamulin | Legionella pneumophila | COND: CAP | L:lefamulin |
| bac | Topical (skin, eye, ear, vaginal) | Mupirocin | Streptococci | COND: Impetigo (S. pyogenes) | L:mupirocin, SSTI14 |
| bac | Topical (skin, eye, ear, vaginal) | Mupirocin | Staph aureus (MSSA) | COND: Impetigo; nasal decolonisation | L:mupirocin, SSTI14 |
| bac | Topical (skin, eye, ear, vaginal) | Mupirocin | MRSA, community | COND: Nasal decolonisation (nasal ointment) | L:mupirocin nasal |
| bac | Topical (skin, eye, ear, vaginal) | Mupirocin | MRSA, hospital | COND: Nasal decolonisation (nasal ointment) | L:mupirocin nasal |
| bac | Topical (skin, eye, ear, vaginal) | Retapamulin / ozenoxacin | Streptococci | COND: Impetigo | L:retapamulin, L:ozenoxacin, SSTI14 |
| bac | Topical (skin, eye, ear, vaginal) | Retapamulin / ozenoxacin | Staph aureus (MSSA) | COND: Impetigo (retapamulin: methicillin-susceptible only) | L:retapamulin, L:ozenoxacin |
| bac | Topical (skin, eye, ear, vaginal) | Topical fusidic acid (cream, eye drops) | Streptococci | COND: Impetigo and skin infections | S:fusidic acid cream |
| bac | Topical (skin, eye, ear, vaginal) | Topical fusidic acid (cream, eye drops) | Staph aureus (MSSA) | COND: Impetigo; staphylococcal conjunctivitis (eye drops) | S:fusidic acid cream, S:fusidic acid eye drops |
| bac | Topical (skin, eye, ear, vaginal) | Neomycin–polymyxin B–bacitracin (skin, eye, ear) | Streptococci | COND: Superficial eye and skin infections | L:neomycin polymyxin B bacitracin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Neomycin–polymyxin B–bacitracin (skin, eye, ear) | Staph aureus (MSSA) | COND: Superficial eye and skin infections | L:neomycin polymyxin B bacitracin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Neomycin–polymyxin B–bacitracin (skin, eye, ear) | E. coli, Klebsiella, H. influenzae | COND: H. influenzae, E. coli, Klebsiella (eye) | L:neomycin polymyxin B bacitracin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Neomycin–polymyxin B–bacitracin (skin, eye, ear) | Pseudomonas aeruginosa | COND: Polymyxin B component: eye and ear preparations | L:neomycin polymyxin B bacitracin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Silver sulfadiazine 1% cream | Staph aureus (MSSA) | COND: Burn wound infection | L:silver sulfadiazine |
| bac | Topical (skin, eye, ear, vaginal) | Silver sulfadiazine 1% cream | E. coli, Klebsiella, H. influenzae | COND: Burn wound infection | L:silver sulfadiazine |
| bac | Topical (skin, eye, ear, vaginal) | Silver sulfadiazine 1% cream | SPACE organisms | COND: Proteus, Enterobacter (burn wounds) | L:silver sulfadiazine |
| bac | Topical (skin, eye, ear, vaginal) | Silver sulfadiazine 1% cream | Pseudomonas aeruginosa | COND: Burn wound infection | L:silver sulfadiazine |
| bac | Topical (skin, eye, ear, vaginal) | Fluoroquinolone eye/ear drops (ciprofloxacin, ofloxacin, moxifloxacin, levofloxacin, besifloxacin) | Streptococci | COND: Bacterial conjunctivitis | L:moxifloxacin ophthalmic, L:besifloxacin |
| bac | Topical (skin, eye, ear, vaginal) | Fluoroquinolone eye/ear drops (ciprofloxacin, ofloxacin, moxifloxacin, levofloxacin, besifloxacin) | Staph epidermidis | COND: Bacterial conjunctivitis | L:moxifloxacin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Fluoroquinolone eye/ear drops (ciprofloxacin, ofloxacin, moxifloxacin, levofloxacin, besifloxacin) | Staph aureus (MSSA) | COND: Conjunctivitis; otitis externa | L:moxifloxacin ophthalmic, L:ciprofloxacin otic |
| bac | Topical (skin, eye, ear, vaginal) | Fluoroquinolone eye/ear drops (ciprofloxacin, ofloxacin, moxifloxacin, levofloxacin, besifloxacin) | E. coli, Klebsiella, H. influenzae | COND: H. influenzae conjunctivitis | L:moxifloxacin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Fluoroquinolone eye/ear drops (ciprofloxacin, ofloxacin, moxifloxacin, levofloxacin, besifloxacin) | Pseudomonas aeruginosa | COND: Otitis externa; bacterial keratitis | L:ciprofloxacin otic, L:ofloxacin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Aminoglycoside eye drops (gentamicin, tobramycin) | Staph aureus (MSSA) | COND: External eye infections | L:tobramycin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Aminoglycoside eye drops (gentamicin, tobramycin) | Streptococci | COND: External eye infections | L:tobramycin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Aminoglycoside eye drops (gentamicin, tobramycin) | E. coli, Klebsiella, H. influenzae | COND: External eye infections | L:tobramycin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Aminoglycoside eye drops (gentamicin, tobramycin) | Pseudomonas aeruginosa | COND: External eye infections | L:tobramycin ophthalmic, L:gentamicin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Chloramphenicol eye drops or ointment | Streptococci | COND: Acute bacterial conjunctivitis | S:chloramphenicol eye drops |
| bac | Topical (skin, eye, ear, vaginal) | Chloramphenicol eye drops or ointment | Staph aureus (MSSA) | COND: Acute bacterial conjunctivitis | S:chloramphenicol eye drops |
| bac | Topical (skin, eye, ear, vaginal) | Chloramphenicol eye drops or ointment | E. coli, Klebsiella, H. influenzae | COND: H. influenzae, E. coli conjunctivitis | S:chloramphenicol eye drops |
| bac | Topical (skin, eye, ear, vaginal) | Erythromycin 0.5% eye ointment | Neisseria gonorrhoeae | COND: Prophylaxis of gonococcal ophthalmia neonatorum (all newborns) | CDC |
| bac | Topical (skin, eye, ear, vaginal) | Topical clindamycin or erythromycin (acne) | Cutibacterium acnes (acne) | COND: Always with benzoyl peroxide; not as monotherapy | AAD24 |
| bac | Topical (skin, eye, ear, vaginal) | Polymyxin B–trimethoprim, sulfacetamide or azithromycin eye drops | Streptococci | COND: Bacterial conjunctivitis | L:polymyxin B trimethoprim ophthalmic, L:azithromycin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Polymyxin B–trimethoprim, sulfacetamide or azithromycin eye drops | Staph aureus (MSSA) | COND: Bacterial conjunctivitis | L:polymyxin B trimethoprim ophthalmic, L:sulfacetamide ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Polymyxin B–trimethoprim, sulfacetamide or azithromycin eye drops | E. coli, Klebsiella, H. influenzae | COND: H. influenzae conjunctivitis | L:polymyxin B trimethoprim ophthalmic, L:azithromycin ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Polymyxin B–trimethoprim, sulfacetamide or azithromycin eye drops | Pseudomonas aeruginosa | COND: Polymyxin B–trimethoprim: P. aeruginosa conjunctivitis | L:polymyxin B trimethoprim ophthalmic |
| bac | Topical (skin, eye, ear, vaginal) | Gentamicin cream or ointment | Staph aureus (MSSA) | COND: Superficial skin infections | L:gentamicin cream |
| bac | Topical (skin, eye, ear, vaginal) | Gentamicin cream or ointment | Streptococci | COND: Superficial skin infections | L:gentamicin cream |
| bac | Topical (skin, eye, ear, vaginal) | Gentamicin cream or ointment | Pseudomonas aeruginosa | COND: Superficial skin infections | L:gentamicin cream |
| bac | Streptogramins | Quinupristin-dalfopristin | Streptococci | COND: Skin infections (S. pyogenes) | L:quinupristin dalfopristin |
| bac | Streptogramins | Quinupristin-dalfopristin | Staph aureus (MSSA) | COND: Skin infections | L:quinupristin dalfopristin |
| fun | Azoles | Fluconazole | Endemic dimorphic fungi | COND: Coccidioidomycosis: usual first choice, including meningitis; less effective for histoplasmosis | COCCI16, HISTO07 |
| fun | Azoles | Itraconazole | Dermatophytes | COND: Onychomycosis (capsules) | L:itraconazole |
| fun | Azoles | Itraconazole | Endemic dimorphic fungi | FIRST: Mild–moderate histoplasmosis and blastomycosis; step-down after amphotericin | HISTO07, BLASTO08 |
| fun | Azoles | Voriconazole | Endemic dimorphic fungi | COND: Alternative when first-line azoles fail or are not tolerated (limited data) | HISTO07, BLASTO08, COCCI16 |
| fun | Azoles | Posaconazole | Endemic dimorphic fungi | COND: Alternative when first-line azoles fail or are not tolerated (limited data) | HISTO07, COCCI16 |
| fun | Polyenes | Amphotericin B (liposomal) | Endemic dimorphic fungi | FIRST: Severe or CNS histoplasmosis or blastomycosis; severe coccidioidomycosis | HISTO07, BLASTO08, COCCI16 |
| fun | Other antifungals | Terbinafine | Dermatophytes | FIRST: Onychomycosis (oral); tinea capitis (oral granules, ≥4 years); tinea pedis, cruris, corporis (topical) | L:terbinafine |
| fun | Other antifungals | Griseofulvin | Dermatophytes | COND: Tinea capitis, corporis, pedis, cruris, barbae and unguium; long courses | L:griseofulvin |
| fun | Azoles | Ketoconazole | Endemic dimorphic fungi | COND: Oral: only when other treatments are unavailable or not tolerated (FDA 2013 restriction) | L:ketoconazole tablets |
| fun | Azoles | Ketoconazole | Dermatophytes | COND: Topical only (cream, shampoo); oral ketoconazole is not for skin or nail infections | L:ketoconazole cream, L:ketoconazole tablets |
| fun | Polyenes | Amphotericin B deoxycholate (conventional) | Cryptococcus neoformans | COND: Induction with flucytosine when liposomal amphotericin is unavailable | CRYPTO |
| fun | Polyenes | Amphotericin B deoxycholate (conventional) | Candida albicans | COND: Alternative; more nephrotoxic than lipid formulations | IDSA_CAN |
| fun | Other antifungals | Ibrexafungerp (oral) | Candida albicans | COND: Vulvovaginal candidiasis; prevention of recurrence (check current market availability) | L:ibrexafungerp |
| fun | Azoles | Oteseconazole (oral) | Candida albicans | COND: Recurrent vulvovaginal candidiasis in females who are not of reproductive potential | L:oteseconazole |
| fun | Topical (skin, eye, ear, vaginal) | Nystatin (oral suspension, cream) | Candida albicans | COND: Suspension: mild oropharyngeal candidiasis (alternative); cream: cutaneous candidiasis | IDSA_CAN, L:nystatin |
| fun | Topical (skin, eye, ear, vaginal) | Topical azoles (clotrimazole, miconazole, econazole, ketoconazole, luliconazole, sertaconazole) | Candida albicans | COND: Cutaneous candidiasis; vulvovaginal candidiasis (intravaginal) | CDC, L:clotrimazole vaginal |
| fun | Topical (skin, eye, ear, vaginal) | Topical azoles (clotrimazole, miconazole, econazole, ketoconazole, luliconazole, sertaconazole) | Dermatophytes | COND: Tinea pedis, cruris and corporis | L:econazole, L:luliconazole |
| fun | Topical (skin, eye, ear, vaginal) | Ciclopirox / efinaconazole / tavaborole | Dermatophytes | COND: Onychomycosis (nail lacquer or solution); ciclopirox cream also tinea | L:efinaconazole, L:tavaborole, L:ciclopirox |
| fun | Topical (skin, eye, ear, vaginal) | Ciclopirox / efinaconazole / tavaborole | Candida albicans | COND: Ciclopirox cream: cutaneous candidiasis | L:ciclopirox |
| fun | Polyenes | Amphotericin B lipid complex (ABLC) | Candida albicans | COND: Alternative lipid formulation | IDSA_CAN |
| fun | Polyenes | Amphotericin B lipid complex (ABLC) | Aspergillus spp. | COND: Alternative lipid formulation | ASP16 |
| fun | Polyenes | Amphotericin B lipid complex (ABLC) | Mucorales | COND: Alternative lipid formulation | MUC19 |
| fun | Topical (skin, eye, ear, vaginal) | Natamycin 5% eye drops | Fusarium spp. | FIRST: Fungal keratitis (Fusarium): topical first line | L:natamycin ophthalmic |
| fun | Topical (skin, eye, ear, vaginal) | Natamycin 5% eye drops | Aspergillus spp. | COND: Fungal keratitis | L:natamycin ophthalmic |
| fun | Topical (skin, eye, ear, vaginal) | Tolnaftate / undecylenic acid (OTC) | Dermatophytes | COND: Tinea pedis, cruris and corporis | L:tolnaftate |
| vir | HIV: individual antiretrovirals | Dolutegravir | HIV-1 | FIRST: Recommended initial regimens: with TAF or TDF plus FTC or 3TC; or dolutegravir/lamivudine | DHHS |
| vir | HIV: individual antiretrovirals | Bictegravir-emtricitabine-TAF | HIV-1 | FIRST: Recommended initial regimen | DHHS |
| vir | HIV: individual antiretrovirals | Raltegravir | HIV-1 | COND: Alternative integrase inhibitor (e.g. drug interactions, pregnancy) | DHHS, PERI |
| vir | HIV: individual antiretrovirals | Elvitegravir/cobicistat (co-formulated) | HIV-1 | COND: Certain clinical situations only | DHHS |
| vir | HIV: individual antiretrovirals | Cabotegravir (oral, injectable) | HIV-1 | COND: With long-acting rilpivirine for virologically suppressed adults; long-acting cabotegravir for PrEP | DHHS, PREP21 |
| vir | HIV: individual antiretrovirals | Lenacapavir | HIV-1 | COND: Twice-yearly PrEP; treatment of multidrug-resistant HIV with an optimised background regimen | L:lenacapavir |
| vir | HIV: individual antiretrovirals | Darunavir (boosted) | HIV-1 | COND: Boosted darunavir regimens: certain clinical situations (e.g. resistance concerns) | DHHS |
| vir | HIV: individual antiretrovirals | Atazanavir (boosted) | HIV-1 | COND: Certain clinical situations only | DHHS |
| vir | HIV: individual antiretrovirals | Lopinavir-ritonavir | HIV-1 | COND: Not recommended for initial therapy in adults | DHHS |
| vir | HIV: individual antiretrovirals | Efavirenz | HIV-1 | COND: Certain clinical situations only | DHHS |
| vir | HIV: individual antiretrovirals | Rilpivirine | HIV-1 | COND: Only if HIV RNA under 100,000 copies/mL and CD4 over 200 cells/mm³; long-acting with cabotegravir | DHHS |
| vir | HIV: individual antiretrovirals | Doravirine | HIV-1 | COND: Certain clinical situations only | DHHS |
| vir | HIV: individual antiretrovirals | Nevirapine | HIV-1 | COND: Not recommended for initial therapy (boxed warnings: hepatotoxicity, skin reactions) | DHHS, L:nevirapine |
| vir | HIV: individual antiretrovirals | Etravirine | HIV-1 | COND: Treatment-experienced patients | L:etravirine |
| vir | HIV: individual antiretrovirals | Zidovudine | HIV-1 | COND: Neonatal prophylaxis; intrapartum IV in selected pregnancies | PERI |
| vir | HIV: individual antiretrovirals | Abacavir | HIV-1 | COND: Only if HLA-B*5701 negative and no chronic hepatitis B | DHHS, L:abacavir |
| vir | HIV: individual antiretrovirals | Maraviroc | HIV-1 | COND: CCR5-tropic virus only; treatment-experienced patients | L:maraviroc |
| vir | HIV: individual antiretrovirals | Fostemsavir | HIV-1 | COND: Heavily treatment-experienced adults with multidrug-resistant HIV | L:fostemsavir |
| vir | HIV: individual antiretrovirals | Ibalizumab | HIV-1 | COND: Heavily treatment-experienced adults with multidrug-resistant HIV | L:ibalizumab |
| vir | HIV: individual antiretrovirals | Enfuvirtide | HIV-1 | COND: Treatment-experienced patients with ongoing replication; rarely used | L:enfuvirtide |
| vir | Hepatitis B / HIV | Adefovir | Hepatitis B (HBV) | COND: Not preferred: weaker potency and resistance | HBV18 |
| vir | Hepatitis B / HIV | Peginterferon alfa-2a | Hepatitis B (HBV) | COND: Selected adults; finite course | HBV18 |
| vir | Hepatitis B / HIV | Peginterferon alfa-2a | Hepatitis D (HDV) | COND: 48 weeks: alternative, or with bulevirtide | EASL23 |
| vir | Hepatitis C | Ledipasvir-sofosbuvir | Hepatitis C (HCV) | COND: Genotypes 1, 4, 5 and 6 | HCVR |
| vir | Hepatitis C | Sofosbuvir-velpatasvir-voxilaprevir | Hepatitis C (HCV) | COND: Retreatment after DAA failure | HCVR |
| vir | Hepatitis C | Elbasvir-grazoprevir | Hepatitis C (HCV) | COND: Genotypes 1 and 4 (genotype 1a: NS5A resistance testing first) | HCVR |
| vir | RSV prevention | Nirsevimab | Respiratory syncytial virus (RSV) | FIRST: Infants under 8 months in their first RSV season if the mother was not vaccinated; high-risk children 8–19 months in their second season | ACIP23, ACIP25 |
| vir | RSV prevention | Clesrovimab | Respiratory syncytial virus (RSV) | FIRST: Alternative to nirsevimab: infants under 8 months in their first RSV season if the mother was not vaccinated | ACIP25 |
| vir | RSV prevention | Palivizumab | Respiratory syncytial virus (RSV) | COND: Eligible high-risk children only when nirsevimab is unavailable | ACIP23 |
| vir | Topical (skin, eye, ear, vaginal) | Penciclovir or docosanol cream | Herpes simplex (HSV-1, HSV-2) | COND: Recurrent herpes labialis (modest benefit); aciclovir 5% cream is used the same way | L:penciclovir cream, L:acyclovir cream, L:docosanol |
| vir | Topical (skin, eye, ear, vaginal) | Trifluridine eye drops / ganciclovir eye gel | Herpes simplex (HSV-1, HSV-2) | COND: Herpes simplex keratitis | L:trifluridine ophthalmic, L:ganciclovir ophthalmic gel |
| vir | Hepatitis D | Bulevirtide | Hepatitis D (HDV) | FIRST: Compensated chronic HDV, alone or with peginterferon alfa (EU-approved; not FDA-approved) | EASL23 |
| vir | Ebola | Atoltivimab/maftivimab/odesivimab (Inmazeb) | Ebola virus (Zaire ebolavirus) | FIRST: Zaire ebolavirus infection, adults and children | L:Inmazeb |
| vir | Ebola | Ansuvimab (Ebanga) | Ebola virus (Zaire ebolavirus) | FIRST: Zaire ebolavirus infection, adults and children | L:Ebanga |
| vir | Poxviruses | Brincidofovir | Mpox | COND: FDA-approved for smallpox; mpox only under CDC expanded access in severe disease | L:brincidofovir, MPOX |
| vir | Influenza | Amantadine / rimantadine | Influenza A and B | COND: Not recommended: circulating influenza A viruses are resistant; no activity against influenza B | FLUOLD |
| myc | First-line TB | Rifampicin (R) | Mycobacterium leprae (leprosy) | FIRST: WHO multidrug therapy; single dose as post-exposure prophylaxis for contacts | LEP18 |
| myc | MDR-TB / second-line | Clofazimine | Mycobacterium leprae (leprosy) | FIRST: WHO multidrug therapy for all patients | LEP18 |
| myc | MDR-TB / second-line | Cycloserine / terizidone | TB, MDR/RR or pre-XDR | COND: Group B for longer individualised regimens | TBW |
| myc | MDR-TB / second-line | Ethionamide / prothionamide | TB, MDR/RR or pre-XDR | COND: Group C; component of the 9-month all-oral regimen | TBW |
| myc | MDR-TB / second-line | Para-aminosalicylic acid (PAS) | TB, MDR/RR or pre-XDR | COND: Group C | TBW |
| myc | MDR-TB / second-line | Meropenem or imipenem + amoxicillin-clavulanate | TB, MDR/RR or pre-XDR | COND: Group C; carbapenem always given with clavulanate | TBW |
| myc | MDR-TB / second-line | Streptomycin | TB, MDR/RR or pre-XDR | COND: Only if amikacin cannot be used and susceptibility is confirmed | TBW |
| myc | NTM agents | Tigecycline (for NTM) | Mycobacterium abscessus | COND: Part of a multidrug regimen for M. abscessus | NTM |
| myc | Leprosy | Dapsone (for leprosy) | Mycobacterium leprae (leprosy) | FIRST: WHO multidrug therapy, with rifampicin and clofazimine | LEP18 |
| myc | MDR-TB / second-line | Kanamycin / capreomycin | TB, MDR/RR or pre-XDR | COND: No longer recommended (worse outcomes); replaced by all-oral regimens | TBKC |
| par | Antiprotozoals | Co-trimoxazole (TMP-SMX) | Cyclospora and Cystoisospora | FIRST: Treatment of choice | CYCLO, CYSTO |
| par | Anthelmintics | Ivermectin | Filarial worms | FIRST: Onchocerciasis: every 6 months (with doxycycline 6 weeks) | ONCHO |
| par | Anthelmintics | Albendazole | Filarial worms | COND: Lymphatic filariasis: with DEC or ivermectin in mass drug administration; loiasis | LF, LOA |
| par | Anthelmintics | Albendazole | Liver flukes | COND: Clonorchis and Opisthorchis: alternative | CLON |
| par | Anthelmintics | Praziquantel | Liver flukes | FIRST: Clonorchis and Opisthorchis; not effective for Fasciola | CLON, FASC |
| par | Antimalarials | Mefloquine | P. falciparum, uncomplicated | COND: Prophylaxis; treatment only when other options are unavailable (neuropsychiatric boxed warning) | CDCMAL, L:mefloquine |
| par | Antimalarials | Mefloquine | P. vivax / P. ovale | COND: Prophylaxis | CDCMAL |
| par | Antimalarials | Doxycycline (malaria, filariasis) | P. falciparum, uncomplicated | COND: With quinine for treatment; daily prophylaxis | CDCMAL |
| par | Antimalarials | Doxycycline (malaria, filariasis) | Filarial worms | COND: Onchocerciasis: 200 mg daily for 6 weeks (targets Wolbachia) | ONCHO |
| par | Antimalarials | Clindamycin (antiparasitic) | P. falciparum, uncomplicated | COND: With quinine, including in pregnancy | CDCMAL |
| par | Antimalarials | Clindamycin (antiparasitic) | Babesia microti (babesiosis) | COND: With quinine: alternative | BABE20 |
| par | Antimalarials | Clindamycin (antiparasitic) | Toxoplasma gondii | COND: With pyrimethamine: alternative for toxoplasmosis | OI |
| par | Antimalarials | Sulfadoxine-pyrimethamine | P. falciparum, uncomplicated | COND: Intermittent preventive treatment in pregnancy; seasonal chemoprevention with amodiaquine | MAL |
| par | Antiprotozoals | Atovaquone + azithromycin | Babesia microti (babesiosis) | FIRST: Preferred treatment | BABE20, CDCBABE |
| par | Antiprotozoals | Benznidazole | Trypanosoma cruzi (Chagas disease) | FIRST: First-line treatment | CHAGAS, L:benznidazole |
| par | Antiprotozoals | Nifurtimox | Trypanosoma cruzi (Chagas disease) | FIRST: First-line treatment | CHAGAS, L:nifurtimox |
| par | Antiprotozoals | Nifurtimox | Trypanosoma brucei (sleeping sickness) | COND: With eflornithine (NECT): severe second-stage gambiense HAT | HAT24 |
| par | Antiprotozoals | Fexinidazole | Trypanosoma brucei (sleeping sickness) | FIRST: Gambiense HAT and now rhodesiense HAT; with food, full 10 days | HAT24, L:fexinidazole |
| par | Antiprotozoals | Pentamidine (for HAT) | Trypanosoma brucei (sleeping sickness) | COND: Gambiense first stage when fexinidazole is unsuitable | HAT24 |
| par | Antiprotozoals | Eflornithine | Trypanosoma brucei (sleeping sickness) | COND: With nifurtimox (NECT): severe second-stage gambiense HAT | HAT24 |
| par | Antiprotozoals | Suramin | Trypanosoma brucei (sleeping sickness) | COND: Rhodesiense first stage (alternative) | HAT24 |
| par | Antiprotozoals | Melarsoprol | Trypanosoma brucei (sleeping sickness) | COND: Rhodesiense second stage (alternative); high risk of encephalopathy | HAT24 |
| par | Antiprotozoals | Pentavalent antimonials (sodium stibogluconate, meglumine antimoniate) | Leishmania (visceral) | COND: Visceral and cutaneous leishmaniasis in selected regions | LEISH |
| par | Antiprotozoals | Iodoquinol / diloxanide furoate | Entamoeba histolytica | COND: Luminal agent after metronidazole or tinidazole | AMEBA |
| par | Antiprotozoals | Secnidazole (trichomoniasis) | Trichomonas vaginalis | COND: Single 2 g oral dose, age 12 years and over | L:secnidazole |
| par | Antiprotozoals | Spiramycin | Toxoplasma gondii | COND: Infection acquired in pregnancy: to reduce fetal transmission | TOXOCDC |
| par | Anthelmintics | Diethylcarbamazine (DEC) | Filarial worms | FIRST: Lymphatic filariasis and loiasis (caution with high Loa microfilaraemia); not for onchocerciasis | LF, LOA, ONCHO |
| par | Anthelmintics | Moxidectin | Filarial worms | COND: Onchocerciasis, age 12 years and over | L:moxidectin |
| par | Anthelmintics | Triclabendazole | Liver flukes | FIRST: Fascioliasis: drug of choice | FASC, L:triclabendazole |
| par | Anthelmintics | Pyrantel pamoate | Roundworm, hookworm, pinworm, whipworm | COND: Pinworm (over the counter) | PIN |
| par | Anthelmintics | Niclosamide | Taenia (intestinal tapeworm) | COND: Alternative to praziquantel; not available in the US | TAEN |
| par | Topical (skin, eye, ear, vaginal) | Permethrin 1% / pyrethrins (lice) | Head lice (Pediculus capitis) | FIRST: First line, over the counter: permethrin ≥2 months, pyrethrins ≥2 years | LICE |
| par | Topical (skin, eye, ear, vaginal) | Ivermectin 0.5% lotion / spinosad 0.9% / benzyl alcohol 5% | Head lice (Pediculus capitis) | COND: Prescription options, age 6 months and over | LICE |
| par | Topical (skin, eye, ear, vaginal) | Malathion 0.5% lotion | Head lice (Pediculus capitis) | COND: Age 6 years and over; flammable | LICE |
| par | Topical (skin, eye, ear, vaginal) | Abametapir 0.74% lotion | Head lice (Pediculus capitis) | COND: Age 6 months and over | L:abametapir |
| par | Topical (skin, eye, ear, vaginal) | Benzyl benzoate / crotamiton | Scabies | COND: Alternatives: benzyl benzoate is a WHO essential medicine (not licensed in the US); crotamiton has frequent treatment failure | EML23, SCAB |
| par | Topical (skin, eye, ear, vaginal) | Lindane | Scabies | COND: Second line only (boxed warning: neurotoxicity); check availability — lindane shampoo is no longer available in the US or Canada | L:lindane, LICE |
| par | Topical (skin, eye, ear, vaginal) | Lindane | Head lice (Pediculus capitis) | COND: Not recommended; lindane shampoo is no longer available in the US or Canada | LICE |
