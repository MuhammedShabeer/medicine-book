# QA report: Hulool 360° Assist 7.0 (21 November 2026)

All suites run on the final build (Chromium via Playwright; iPhone SE/13/15 Pro, Pixel 7, Galaxy S9+, Galaxy Z Fold, iPad Mini, iPad Pro, desktop 1366/1920; widths 320–1440 px).

| Suite | What it checks | Result |
|---|---|---|
| `qa-assist.js` | **Routing from each module's own data:** 2,123 Spectra coverage pairs, 69 organisms and 123 drugs stay with Spectra; all 66 IV monographs by name and by "How long is X stable?"; all 30 planner doses answered by Admixa with **final concentration and draw-up volume equal to Admixa's own planner**; all 181 formulas open the right card with the right number of ingredient rows; all 397 register entries answer "Is X restricted?" with the right entry; all 2,126 items answer by Cerner number. **Flows on 3 devices:** umbrella and four modules, greeting with and without a name, overview tabs (each filled), context follow-ups, Admixa dose-check form and full monograph inside its own card, ID-approval list count equals the register, live-strip IV suggestion tappable, Recent, theme follows into Admixa cards, no identifier or name stored, no overflow, standalone file. | **Passed** |
| `qa-admin-data.js` | **Administration of the new datasets through the console UI** (desktop and iPhone): edit a restriction's wording; add a restriction and a linked Qatari-only item; add an IV monograph (insecure link refused first); edit a monograph's stability; add a formula (non-numeric quantity refused first); remove a formula; missing reason refused without losing input. Each change answers at once; draft survives reload; publish (7 changes); history; undo restores the removed formula; a user on another page receives the published pack and cannot edit. **Analytics:** 7 searches → 7 `assist_search` events with the right module, topic and follow-up flag; summary and usage panel; unmatched text and names not stored. | **Passed** |
| `qa-calc.js` | Administrator-defined dose calculator on a new IV monograph through the console (desktop and iPhone): built-in calculators protected; missing source refused; impossible vial refused; plan numbers equal the planner; dose check flags a dose above the maximum daily dose; survives reload. New formula refused without page or source; source label shown on the card. Note under the question box removed. | **Passed** |
| `qa-calculate-sandbox.js` | **Calculate** in the full-monograph quick prep, the quick form under an answer, and **Update check** on a plan, by tap and by Enter, inside a sandboxed frame that blocks form submission (as in previews and locked-down app frames). The previous build failed this test (empty result); fixed. | **Passed** |
| `qa-pictures.js` | Pictures on IV monographs (PC under the strict security policy, and iPhone): non-picture file refused; 3000 × 2000 photo reduced to 1,280 px and under 480 kB; missing caption refused; gallery in the full monograph and in an IV plan answer; enlarge, close by × and Esc; survives reload; an unsafe picture source injected through the API is refused. | **Passed** |
| `qa-lumen.js` | Spectra (complete: 248 agents × 102 organisms) inside Assist: all 6,294 pair questions, every verdict, banner, summary and map state equal the chart; cover-all 1,322, rankings 200, similar 248, gaps 248 recomputed | **Passed** |
| `qa-picks.js`, `qa-sandbox.js` | every live suggestion and chart drop-down item can be chosen; question box, Enter, Shift+Enter, send, quick actions — direct and sandboxed, phone and PC | **Passed** |
| `qa2.js` | 9 devices: layout, analytics schema and version stamps (`7.0.0-assist`), endpoint delivery, blocked storage, iframe host, reference integrity | **Passed** |
| `qa3.js` | Spectra content administration end to end, permission model, phone console | **Passed** |
| `qa4.js` | every wheel sector, target and compare count; keyboard; strict CSP | **Passed** |

| Data audit | consistency of all four datasets (see `VERIFICATION-LOG.md`): 16 formula batch volumes, 1 Cerner number, 1 duplicate item and 4 missing units corrected | **Corrected; suites re-run** |

**Found and fixed during testing**
- Spectra Complete: agent names that shared a word with an existing agent (topical clindamycin/erythromycin; co-formulated antivirals; aciclovir cream; "long-acting") took over searches for that agent; renamed. Names containing a formulation word ("eye drops", "cream") were being sent to the compounding guide; the router now treats a known agent's full name as a name.
- Reported by the user: in a sandboxed preview, **Calculate** in the meropenem quick prep did nothing, because the frame blocks form submission. All Admixa buttons now act on tap and Enter directly.
- "mero 1g" went to a Spectra comparison; a dose with an IV medicine now always opens the IV plan unless an organism is also named.
- "meropenem dose", "vancomycin calculator" and "prepare cefazolin" now open IV Admixture with a quick dose calculator; the calculator is also added under every IV answer for the 30 medicines that have one.
- Words inside a drug's own label, e.g. *Amikacin (IV or inhaled liposomal)* or *Pritelivir (oral)*, were read as an IV or formulation intent; parenthesised label text is now ignored for routing.
- Typing "mero" showed only Spectra suggestions; IV and restriction suggestions are now added.
- A Spectra suggestion tapped from the live strip opened an overview on the IV tab; the tapped module's tab now opens first.
- Magistral badge colour class mismatch; umbrella too tall on 900-px screens.
- A typed but unknown "is xyzzol restricted" counted as a matched search; `matched` now requires a real hit.

**Not automated:** real-device checks inside the Hulool WebViews; screen-reader passes.


## Third proofreading pass (21 Nov 2026)
- Every suite above re-run on the final build and passed.
- Admin: the new agents (e.g. cefepime-zidebactam, tebipenem pivoxil) and new organisms (e.g. *Borrelia*, *Yersinia pestis*, *Coxiella*) open in the admin panel and save to draft.
- Fixed: label reference keys were mixed case, so saving an edited Spectra Complete agent was refused ("unknown reference key"). Keys are now upper case.
- Fixed: Spectra searches were logged to analytics without the medicine or organism name; the topic is now recorded (e.g. "Tetracycline/doxycycline").


## Enteral Tube module (21 Nov 2026)
- `qa-enteral.js`: 344 medicines × crush / split / tube questions (1,032) answered by the Enteral module with the right medicine; headline verdict agrees with the product data; follow-ups, brand rows, overview tab, analytics and phones checked. **Passed.**
- All earlier suites re-run on this build: **Passed** (`qa-assist` and `qa-lumen` updated for five modules on the home screen).
- Admin: an enteral entry edited (product verdict, note, current guidance), saved to draft and shown at once; a malformed product line is refused with a clear message.


## HMC crush list (21 Nov 2026)
- `qa-enteral.js` now also asks about every HMC item label (535 questions): each routes to the Enteral module and shows a verdict; every item has a valid verdict and at least one known source; HMC headlines agree with the item verdicts. **Passed.**
- "Show the HMC crush list": 895 items, search and verdict filter work on desktop and phone (no horizontal overflow); logged to analytics.
- Admin > Crush list (HMC): an entry edited, saved to draft and reflected in the answer at once.
- All earlier suites re-run: **Passed.**

## Admixa additions (22 Nov 2026)
- **Co-trimoxazole 80/16 mg per mL injection (5 mL, Cerner 8900004653):**
  - **Sources:** FDA label (Rev. 02/2025) and UK SmPC (rev. 16/09/2026), cross-checked with GlobalRPh.
  - **Stability:** given by concentration (6 h / 4 h / 2 h).
  - **Routing:** questions using co-trimoxazole, Septrin or Bactrim now go to Admixa.
- **Fortified eye drops:**
  - **New monographs:** amphotericin B liposomal 5 mg/mL and 2 mg/mL (with the HGH workflow pictures), cefazolin 5%, ceftazidime 5%, vancomycin 15/25/50 mg/mL, amikacin 40 mg/mL, linezolid 0.2%, voriconazole 1% and colistin 0.19% (placeholder: method not verified).
  - **Gentamicin fortified:** updated with Cerner numbers and a 7-day beyond-use date.
  - **Searching:** eye-drop monographs only answer when the question mentions eye, ophthalmic or fortified, so IV questions are unaffected.
- **Tests:** all suites re-run and passed.

## Catheter (heparin/antibiotic) locks: checked against Stanford 2015, IDSA 2009 and Bookstaver 2013 (22 Nov 2026)
- **Monographs:** 7 lock monographs: vancomycin, daptomycin, gentamicin, ceftazidime, cefazolin (new; prepared at HGH, confirmed 22 Nov 2026), and ampicillin and ciprofloxacin (reference only; not prepared at HGH).
- **Calculations:** every concentration was recalculated.
- **Errors in the Stanford guideline:**
  - Ceftazidime step 3 gives 0.83 mg/mL, not 1 mg/mL, so the final lock is 0.42 mg/mL.
  - The ampicillin recipe gives heparin 3,000 units/mL, not 5,000.
  - The corrections are written into the monographs.
- **Mixing order:** vancomycin and gentamicin are now diluted before they meet high-strength heparin.
- **Stability:** 72 h room-temperature data added for vancomycin, gentamicin and cefazolin.
- **Search:** "heparin locks", "heplock" and "antibiotic lock" list all 7.
- **Tests:** all suites re-run and passed.

## Ammonul and eye-drop search fixes (22 Nov 2026)
- **Ammonul:** the sodium phenylacetate/sodium benzoate 10%/10% monograph was updated and checked against the US label (Rev. 12/2016) and Häberle 2019.
  - Cerner numbers added: 8900001505, and arginine 10% 8900001517.
  - The two HGH cards are attached as pictures.
- **Amphotericin eye drops:**
  - A question without a strength now goes to Admixa and lists both strengths (2 and 5 mg/mL), with both HGH pictures in the answer. Before, these questions could go to Spectra or to the IV monograph.
  - "Amphotericin B eye drops" and similar wordings are now recognised.
- **Data fix:** the tacrolimus 5 mg/mL monograph had been removed by mistake during an edit; it is restored, and the monograph count is 83.
- **Tests:** all suites re-run and passed.

## Enzyme replacement therapies (22 Nov 2026)
- **New Admixa class "Enzyme replacement", with four patient's-own medicines:**

  | Medicine | Item no. | Checked against |
  |---|---|---|
  | Galsulfase (Naglazyme) | 8911000447 | US PI, 9/2024 |
  | Imiglucerase (Cerezyme) | 8911001112 | SmPC, 02/2026 |
  | Elosulfase alfa (Vimizim) | 8911002470 | EMA SmPC |
  | Alglucosidase alfa (Myozyme) | 8911002896 | SmPC, 05/2024 |

- **Item numbers:** taken from the HGH IV list dated 28/03/2023.
- **Each monograph states:** "Check Dr direction for dilutions".
- **Search:** "enzymes", "enzyme replacement" and "ERT" list all four.
- **Tests:** all suites re-run and passed.

## 12 monographs added from the HGH IV list (22 Nov 2026)
- **Added:**
  - acetylcysteine 200 mg/mL;
  - alteplase 1 mg/mL;
  - clarithromycin 500 mg;
  - clonidine 150 mcg/mL;
  - deferoxamine 500 mg;
  - esomeprazole 40 mg;
  - pantoprazole 40 mg;
  - pentamidine 300 mg;
  - levobupivacaine 0.5%;
  - ropivacaine 2 mg/mL;
  - somatostatin 3 mg;
  - sodium benzoate 20%.
- **Sources:** each monograph is built from the current SmPC or label, or ANMF/Häberle for sodium benzoate. Item numbers and dispensing categories come from the HGH list (28/03/2023).
- **Dextrose 50%:** not added, at the pharmacy's request.
- **New classes:** Antidote, Thrombolytic, Gastrointestinal, Local anaesthetic, Antihypertensive, Antiprotozoal.
- **Admixa total:** 99 monographs.
- **Tests:** all suites re-run and passed.

## Alligation calculator (22 Nov 2026)
- **How to open it:** type "alligation" in the chat (spellings such as alegation, allegation and aligation also work). A calculator card opens inside the Admixa answer.
- **Typed in one line:** a question such as "alligation 50% and 5% to make 10% 500 mL" is answered directly.
- **What it shows:** the parts ratio, an alligation diagram, the volume of each strength, and a back-check of the final strength.
- **Inputs:**
  - total amount needed, or the amount of the higher strength you have;
  - units: %, mg/mL or units/mL;
  - 0 for water or another diluent.
- **Out-of-range strength:** if the strength wanted is not between the two strengths, the calculator says so.
- **Tested:** search page, strict-CSP page and standalone file. Every use is logged in analytics.
- **Tests:** all suites re-run and passed.

## Chemotherapy monographs (22 Nov 2026)
- **Added:** 114 chemotherapy monographs, each recording diluent, reconstitution, concentration, final dilution, stability at room temperature and in the fridge, infusion rate and special instructions.
- **References:**
  - product leaflets (SmPC / prescribing information);
  - BC Cancer Chemotherapy Preparation and Stability Chart (A–K, revised 1 Nov 2026);
  - ASHP Injectable Drug Information;
  - Lexi-Drugs;
  - USP <797>/<800>;
  - NIOSH List of Hazardous Drugs 2024;
  - ASCO/ONS Antineoplastic Therapy Administration Safety Standards 2024;
  - ISMP high-alert list.
  - The internal source document is not cited and contains no person names.
- **Cross-checks:** 60 monographs checked against the BC Cancer chart, and 10 against current SmPCs.
- **Corrections:**
  - brentuximab: 24 h total;
  - carfilzomib: 4 h at room temperature;
  - glofitamab: 24 h at 30 °C;
  - daratumumab SC: 24 h fridge + 12 h at room temperature;
  - fluorouracil: refrigeration;
  - bevacizumab: 25 mg/mL (confirmed);
  - dostarlimab: 500 mg/10 mL (confirmed);
  - Caelyx: dilution volumes (confirmed).
- **Not yet checked:** 47 monographs (BC Cancer L–Z chart not accessible); each is flagged in its review note.
- **Not added again:** cyclosporine, ganciclovir, mycophenolate, tacrolimus and IV rituximab already have monographs.
- **Tests:** all suites passed.

## Anti-infective allergy check (22 Nov 2026)
- **How to open it:** type "allergy" with an antibiotic (e.g. "penicillin allergy can I give ceftriaxone?"), or tap the new "Allergy check" shortcut.
- **What the user picks:**
  - the drug the patient is allergic to;
  - what happened: not known or mild; immediate (anaphylaxis); severe delayed (SJS, TEN, DRESS, AGEP, organ injury, ICU); or side effect only;
  - optionally, the drug they want to give.
- **What it shows:** an instant verdict (can be given / use with caution / avoid) with the reason, plus Avoid, Caution and Safe lists grouped by class. Tapping any drug shows its verdict.
- **Coverage:** 66 anti-infectives: penicillins, cephalosporins (1st generation to advanced), aztreonam, carbapenems, aminoglycosides, macrolides, fluoroquinolones, tetracyclines, glycopeptides, sulfonamides, polymyxins, other antibacterials, azole and echinocandin antifungals, amphotericin, and aciclovir/ganciclovir.
- **Sources:** BCCDC 2025 chart (takes precedence), VCH-PHC 2021 chart, BC Med J 2019, AAAAI/ACAAI 2022 practice parameter, Northwestern Medicine 2024 table, J Allergy Clin Immunol Pract 2018, NHS SPS 2026 (sulfonamides).
- **Tested:** CSP page and standalone file; every use is logged in analytics.
- **Tests:** all suites passed.

## Allergy Check is now its own module (22 Nov 2026)
- **Separate from Admixa:**
  - green colour and its own answer badge ("Allergy Check · Anti-infective cross-allergy");
  - its own home tile (6th module) and analytics label ("Allergy Check": allergy_ask, allergy_check).
- **Admixa no longer answers allergy questions.**
- **Tests:** updated for six modules; all suites passed.

## Crush-list filter fix (22 Nov 2026)
- **Problem:** in the HMC crush list, typing in "Find a medicine, brand or item number" counted the matches but did not hide the other rows, so Duodart (and every other match) stayed buried in the 895-row list.
- **Fixed:** matching rows now appear on their own, on phone and computer.

## Module headings (22 Nov 2026)
- **Headings:**
  - **Admixa**, with "IV admixture · injectable preparation" underneath.
  - **Magistral**, with "Extemporaneous compounding" underneath.
- **Applied everywhere:** home tiles (the description is now also shown on phones), overview tabs, answer badges, the module legend and analytics labels.
- **Tests:** all suites passed.

## Module order (22 Nov 2026)
- **Change:** Magistral moved to last on the home tiles and in the module legend.
- **New order:** Admixa, Restricted Medicines, Spectra, Enteral Tube, Allergy Check, Magistral.
- **Tests:** all suites passed; the Spectra umbrella test now selects the Spectra tile by name.

## Module names and order (22 Nov 2026)
- **Order:** Admixa, Spectra, Allergy Check, HMC Restrictions, Enteral Tube, Magistral.
- **Renamed:** "Restricted Medicines" is now **HMC Restrictions** (tile, legend, answer badge, overview tabs, analytics).
- **Admixa:** now described as "IV admixture · injectables · chemotherapy", with a chemotherapy example ("How is oxaliplatin prepared?").
- **Tests:** all suites passed.

## Calculators module (22 Nov 2026)
- **New 7th module, "Calculators",** placed before Magistral, with:
  - **Alligation:** moved here from Admixa.
  - **Creatinine clearance (Cockcroft-Gault):**
    - inputs: sex, age, weight, optional height, and serum creatinine in µmol/L or mg/dL;
    - shows actual, ideal (Devine) and adjusted body weight, with the weight to use chosen by BMI (as presented by MDCalc);
    - warns about children, low creatinine and unstable renal function.
- **How to open it:** the tile, the "CrCl calculator" shortcut, or questions such as "crcl", "cockcroft", "creatinine clearance ..." and "calculators".
- **Admixa dose checks** that include a CrCl value still go to Admixa.
- **Analytics:** calc_ask, calc_crcl, calc_alligation.
- **Tests:** all suites passed.

## CrCl safety limits and test kit (22 Nov 2026)
- **Values that are rejected,** with an explanation instead of a result:
  - age outside 18–120 years (under 18: use Schwartz);
  - weight outside 20–350 kg;
  - height outside 120–230 cm;
  - creatinine outside 20–2,000 µmol/L or 0.2–22.6 mg/dL, with a hint when the unit looks wrong.
- **Typed creatinine without a unit:** the answer says which unit was assumed.
- **Alligation:** rejects negative strengths and percentages above 100%.
- **Developer kit in developer/tests:** crcl-test-vectors.json/.csv (82 cases from an independent Python implementation), CrclCalculator.cs (C# port; not compiled here), README-CRCL.md, and qa-crcl.js.
- **Result:** all 82 cases match on all three builds; all 11 suites passed.

## 22 Nov 2026 — question understanding
New src/understand.js: misspellings and everyday phrasing understood across all seven modules. qa-understand.js on 3 builds: 0 names changed, 2,817/2,989 typos corrected, 47 offered as a choice, 0 swapped for a different medicine; all 12 suites pass.

## 23 Nov 2026 — voice search
New src/voice.js: microphone in the search box (Web Speech API; native-app bridge HuloolNativeVoice). Consent note, review before sending, split medicine names joined (understand.js voice mode). qa-voice.js on 3 builds.

## 23 Nov 2026 — derived-summary audit
Fixed: amphotericin vehicles tile/chips (NS shown though text says incompatible); dextrose-only list (ampicillin, meropenem, cefiderocol, tigecycline wrongly listed); light list (light purple / slight pink tint matched; capped at 30); saline-only question opened KCl; dextrose-only chip routed to HMC Restrictions; calculator vancomycin 500 mg 10 -> 9.7 mL and cefiderocol max 25 -> 20 mg/mL to match monographs. New qa-derived.js. All 14 suites pass on 3 builds.

## 24 Nov 2026 — accuracy statement
Replaced 'nothing is estimated or AI-generated' (subtitle, footnote, Spectra footnote) with an accurate statement: answers from referenced sources; quick summaries compiled automatically — confirm against the full monograph. All 14 suites pass on 3 builds.

## 24 Nov 2026 — Hulool Orbit home design
Module tiles replaced by a 360° dial (tablist, keyboard, reduced motion); live data size in the core; one glass panel per module. Footnote lists all seven modules. All 14 suites pass on 3 builds.

## 24 Nov 2026 — renal dose adjustment
Calculators: renal dosing of 47 anti-infectives (CrCl bands, HD, CRRT, SLED), each row with its source (UCSF IDMP, AHFS, FDA, UK SmPC, polymyxin consensus 2019, UKRPG SLED 2020). CrCl calculator feeds the renal card. Lexicomp/UpToDate fields for pharmacist verification + checklist CSV. qa-renal.js (203 bands x 3 builds). All 15 suites pass.

## 24 Nov 2026 — activity log
Admin → Activity log: date/time, user name + staff ID, role, site, action, module, search, result, method, device; filters, CSV export; server source (analytics.logUrl) or imported file. Usage panel admin-only. Calculator/allergy questions scrubbed of unknown words; unmatched text never stored. Renal dosing added to admin tabs. All 16 suites pass.

## 24 Nov 2026 — edition 8 integration package
Admin add/edit/remove for every dataset incl. renal doses (CrCl bands, HD, CRRT, SLED, references), allergy agents and pair rules, HMC crush list. Fixed: new renal / HMC records got an empty key. Deterministic build (developer kit rebuilds byte-identical files). INTEGRATION.md added. 18 suites pass on 3 builds.
