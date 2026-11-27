# Verification log: Hulool 360° Assist 7.0

Hulool 360° Assist adds **no new clinical content**. It routes questions to the four existing modules and displays their data unchanged.

| Module | Data file | Source | Integrity check |
|---|---|---|---|
| Spectra | `js/app.js` | Spectra 2.2 verification log (4 Oct 2026): IDSA, CDC, WHO, FDA labels, AHFS | byte-identical to Spectra 2.2; all answers re-computed against the chart (`qa-lumen.js`, `qa4.js`) |
| IV Admixture | `js/admixa-engine.js` (data, planner, dose check) and `js/admixa-ui.js` (renderers) | Admixa AI monographs, each with its own references (FDA labels, DailyMed, Trissel's) and review note | lifted verbatim from the Admixa AI file; planner numbers re-computed for all 30 medicines (`qa-assist.js`) |
| Extemporaneous Guide | `js/magistral-data.js` | Extemporaneous Preparation Handbook, 4th ed. (2024), as in bench. | 181 monographs; formula rows equal the data (`qa-assist.js`) |
| Restricted Medicines | `js/restrictions-data.js` | HMC Formulary list (30 Dec 2024); HMC Formulary Restrictions register (1 Jan 2025); HMC list of items restricted to Qatari patients (1 Jan 2025) | 397 entries, 2,126 items, 66 Qatari-only; every entry and item answered (`qa-assist.js`) |

## Data audit and corrections (21 November 2026)
An automated consistency audit was run over all four datasets: duplicate keys; broken cross-links; Cerner numbers against the HMC Formulary list; formula strength (active ingredient ÷ final volume) against the stated mg/mL; final volume against the "q.s. to" row and the procedure; label beyond-use days against stated stability; IV planner maximum concentrations against monograph text; register type against wording. Every flag was reviewed by hand against the record's own source text. Confirmed errors and their corrections:

**Extemporaneous Guide: standard batch volume (`v`) was wrong in 16 formulas.** The value had been calculated by adding every millilitre row, including the volume the vehicle is "made up to", instead of taking the final volume. This changed the batch shown and, more importantly, the **scaling factor**: e.g. *Azathioprine 50 mg/mL, 100 mL* scaled from 85 mL gave 58.8 tablets (≈ 29 mg/mL) instead of 100 tablets (50 mg/mL). Corrected to the final volume stated in the handbook's formula/procedure; each now satisfies active ÷ volume = labelled strength.

| Formula | Was | Now (handbook) | Check |
|---|---|---|---|
| Azathioprine 50 mg/mL | 85 mL | 50 mL (q.s. to 50) | 50 × 50 mg ÷ 50 mL = 50 mg/mL |
| Captopril 5 mg/mL | 150 | 100 (make up to 100) | 500 mg ÷ 100 mL = 5 |
| Hydralazine 1 mg/mL | 105 | 100 (q.s. to 100) | 100 mg ÷ 100 = 1 |
| Hydroxyurea 100 mg/mL | 150 | 100 (q.s. to 100) | 10 g ÷ 100 = 100 |
| Itraconazole 20 mg/mL | 107.5 | 100 (q.s. to 100) | 2 g ÷ 100 = 20 |
| Leucovorin 5 mg/mL | 75 | 60 (q.s. to 60) | 300 mg ÷ 60 = 5 |
| Morphine 0.2 mg/mL | 110 | 100 (q.s. to 100) | 20 mg ÷ 100 = 0.2 |
| Potassium citrate 1 mEq/mL | 1010 | 900 (complete to 900) | 100 g K citrate·H₂O (MW 324.4) = 925 mEq ÷ 900 mL ≈ 1.0 |
| Pyridostigmine 12 mg/mL | 105 | 100 (q.s. to 100) | 1.2 g ÷ 100 = 12 |
| Pyridoxine 20 mg/mL | 60 | 100 (20 × 2 mL ampoules + 60 mL syrup) | 2 g ÷ 100 = 20 |
| Sildenafil 5 mg/mL | 105 | 100 (q.s. to 100) | 500 mg ÷ 100 = 5 |
| Sodium bicarbonate 5% ear drops | 100.5 | 100 (q.s.) | 5 g ÷ 100 mL = 5% |
| Sodium citrate 0.3 M | 2200 | 2000 (make up to 2000) | 176.46 g ÷ 294.1 g/mol ÷ 2 L = 0.30 M |
| Valganciclovir 50 mg/mL | 45 | 90 (45 + 45 mL vehicle) | 4.5 g ÷ 90 = 50 |
| Magic mouthwash, adult and paediatric | 199 | 200 (200 mL bottle; diphenhydramine 1 mL had been omitted) | — |

Missing units filled ("ML") for four vehicle rows: baclofen 2 mg/mL (glycerol), bosentan (glycerin), sulfasalazine (water), valganciclovir (Ora-Sweet).

**IV Admixture: heparin 1,000 units/mL Cerner number was mistyped** as `89000023170` (11 digits). The HMC Formulary list gives `8900003170` = HEPARIN SOD. 1000 IU/ML, 5 mL (BOVINE) IV, matching the monograph's 5 mL vials. Corrected. (The near-miss `8900002317` is conjugated oestrogen vaginal cream, so the number was not merely truncated.)

**Formulary list: one duplicated row removed** (8900009877 pantoprazole 40 mg, two identical rows); 2,126 unique items remain.

**Follow-up suggestion fixed:** overview answers suggested "<medicine> 1 g" for every IV medicine (e.g. "Heparin 1 g"). A dose example is now offered only for the 30 medicines with the planner, taken from that medicine's own vial and dose range (e.g. Gentamicin 80 mg, Piperacillin/Tazobactam 4500 mg); otherwise the stability question is offered.

**IV Admixture: vancomycin dose check ignored kidney function.** Reported by the user: 1 g every 6 h at CrCl 16 mL/min was shown as "within the safe range" because the vancomycin rule had no renal limit. Added from the vancomycin injection FDA label (Pfizer): in renal impairment "dosage adjustment must be made", daily dose ≈ 15 × CrCl (mL/min) mg, and the initial dose no less than 15 mg/kg. Below CrCl 50 mL/min the daily total is checked against this: amber above the label dose, red above twice it (e.g. 4,000 mg/day at CrCl 16, label ≈ 240 mg/day → red). Threshold and amber/red bands are an HGH setting for P&T confirmation. **Update check** now states what it used (weight, interval, CrCl) and highlights the verdict.

**Reviewed and found correct (no change):** planner maximum concentrations for ceftazidime–avibactam (50 mg/mL total = 40 mg/mL ceftazidime, as labelled) and piperacillin–tazobactam (90 mg/mL total = 80 mg/mL piperacillin); cefiderocol and cefotaxime planner limits are conservative caps where the monograph states no fixed maximum; register entries without a linked item (13) are register-only entries; item names that differ from the register generic (aciclovir/acyclovir, torasemide/torsemide, etamsylate, dalfampridine/fampridine, menotrophins, onabotulinumtoxinA) are synonyms; spelling in the register ("intiated", "LECOVORIN") is kept verbatim from the source.

**Not re-audited here:** clinical statements in Spectra (verified 4 Oct 2026, see that log) and the clinical text of each Admixa monograph against its references.

**Brand-name synonyms** used only to find register entries (not shown as content): Tazocin, Avycaz, Zavicefta, Zerbaxa, AmBisome, Fetroja, Tygacil, Zyvox, Cubicin, colistin (→ colistimethate), Targocid, Vfend, Cancidas, Meronem, Invanz.

**Local changes** made by administrators after go-live are recorded in the content pack history (author, date, reason, before/after) and are not covered by this log.

Sign-off required before go-live: pharmacy (IV and compounding), ID / antimicrobial stewardship, P&T.
