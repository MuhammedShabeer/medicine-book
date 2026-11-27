# HMC formulary crush list — verification log (21 November 2026)

**Scope:** every tablet and capsule on the HMC formulary list (30 Dec 2024): 895 items, 534 medicines. Three non-swallowed items (inhalation capsule, oral typhoid vaccine, sterilising tablet) were left out.

**In the app:** Enteral Tube module. Ask "Can X be crushed?", "Can X tablets be split?", "Can X capsules be opened?", or "Show the HMC crush list" (A–Z list with search by name or item number, and a verdict filter). For medicines also in the handbook, the HMC items are answered first and the handbook's 2007 UK products are shown below.

## Sources used (all cited on each item)
| Key | Source |
|---|---|
| ISMP | ISMP, Oral Dosage Forms That Should Not Be Crushed, 2016 (the latest edition ISMP published) |
| ASPEN | ASPEN, Medications via Enteral Feeding Tubes: A Clinician's Guide, April 2026 |
| SPSR / SPSE | NHS Specialist Pharmacy Service: crushing/opening rules (Feb 2025); enteral tube choice (Oct 2025) |
| SPSAC, SPSAP, SPSPPI, SPSSSRI, SPSST, SPSFZ, SPSGL, SPSACE, SPSARB, SPSPD, SPSCLZ | NHS SPS class articles, 2024–2026 (anticoagulants, antiplatelets, PPIs, SSRIs, statins, flozins, gliptins, ACE inhibitors, ARBs, Parkinson's, clozapine) |
| GRAMP | NHS Grampian, Administration of Medicines to Adults via Enteral Tubes, v3 (2023; review July 2026) |
| FH21 | Tejedor-Tejada et al., oral antineoplastics in swallowing disorders, *Farm Hosp* 2021 |
| NIOSH | NIOSH List of Hazardous Drugs in Healthcare Settings, 2024 |
| BCC | BC Cancer, Pharmacy FAQ: medications by NG tube (2020) |
| CCF | Cleveland Clinic Drug Information Service, Clinical Rx Forum 2025 (duloxetine) |
| L_* | EMA product information, section 4.2: Paxlovid, Entresto, Verzenios, Calquence, Kisqali, Xeljanz, Venclyxto, Prevymis, Tivicay, Olumiant |
| HB | Handbook of Drug Administration via Enteral Feeding Tubes (White & Bradnam, 2007) |

**Order of precedence:**
1. Dosage-form rules come first: modified release, enteric coated, sublingual (SPS, ASPEN, ISMP).
2. Then the product label (SmPC).
3. Then NHS SPS and NHS Grampian.
4. Then the specialist oncology sources (*Farm Hosp* 2021, BC Cancer).
5. Then the handbook.
6. Hazardous-drug handling warnings from NIOSH 2024 are added on top.

## Results
| Verdict | Items |
|---|---|
| Can be crushed or dispersed | 235 |
| Disperse whole in water; do not crush | 95 |
| Capsule can be opened / give granules whole | 12 / 11 |
| Do not crush or open | 167 |
| Not suitable: use liquid or alternative / not recommended | 37 / 1 |
| Only with hazardous-drug precautions (pharmacy) | 59 |
| Ask the specialist first (HIV, transplant, nanocrystal) | 17 |
| No accredited data | 56 |
| Probably crushable / openable — general rule only, NOT verified | 187 / 5 |
| Not for crushing (sublingual) | 13 |

**Evidence level:** 19 product label · 427 accredited guideline · 227 handbook · 222 general rule only.

## Limits (please read)
- **Institutional lists:** Cleveland Clinic, MD Anderson and the Harvard hospitals do not publish their full do-not-crush lists; only Cleveland Clinic's duloxetine note was public.
- **Subscription sources:** Lexicomp, NEWT Guidelines, *Don't Rush to Crush* (SHPA) and Sanford are subscription-only and were not consulted.
- **General-rule items:** 192 items carry "general rule only". No product-specific accredited source was found for them, so each needs a check of its own SmPC 4.2 before crushing. These are marked amber in the app and listed in the CSV for review.
- **Unit of issue:** some HMC items list the unit as CAP where the medicine is usually a tablet (e.g. amlodipine). The app flags these; check the stocked product.
- **Sign-off:** HMC Pharmacy (medication safety / nutrition support) should review and sign off before go-live. The admin can correct any entry under Admin > Crush list (HMC) (draft → publish → undo).

## Update (21 Nov 2026, evening): "Don't crush, dissolve instead"
- **39 HMC items** must not be crushed but can be dispersed or dissolved whole (or their capsule contents given whole) via the tube. Each one shows the liquid, volume and method, with its accredited source.
- **Medicines included:** esomeprazole/Nexium, omeprazole MUPS, lansoprazole, osimertinib, ciprofloxacin, finasteride, fludrocortisone, levothyroxine, azathioprine, methotrexate, tamoxifen, everolimus, dasatinib (in orange or apple juice, not water), crizotinib and lenalidomide (hot water), lenvatinib, capecitabine (pharmacy), pancreatic enzymes and dipyridamole MR (granules whole).
- **Sources:** NHS SPS PPI guidance (Sep 2026), NHS Grampian (2023), ISMP (2016), *Farm Hosp* 2021, BC Cancer, NIOSH 2024, NHS SPS antiplatelet guidance (2024) and the handbook.
- **In the app:** ask "Which can't be crushed but can be dissolved?", or use the "Don't crush, dissolve instead" filter on the crush list. The admin can tick or untick this flag and edit the method for any item.
- **Corrections made in this pass:**
  - **Wrong handbook notes:** some salt-named items had picked up another medicine's handbook note. They are now matched correctly or marked "general rule only": sodium bicarbonate, sodium chloride, potassium iodide, calcium dobesilate, leucovorin and methimazole.
  - **Nexium:** the 2007 handbook row for Nexium tablets is corrected to "disperse in water, do not crush the pellets" (SPS 2026).

## Update: brand names (21 Nov 2026)
- **What changed:** HMC lists items by generic name, so brand names such as Duodart, Nexium or Glucophage found nothing. The app now recognises 312 common brand names. Each one opens the exact HMC item, and the crush-list search accepts brands too.
- **Duodart (dutasteride 0.5 mg + tamsulosin 0.4 mg, item 8900004737):**
  - **Verdict:** not suitable via tube. Do not open, crush or chew. The capsule holds a dutasteride soft capsule plus modified-release tamsulosin pellets.
  - **Handling:** women who are or may become pregnant must not handle a broken capsule.
  - **Alternative:** ask the urologist (standard-release doxazosin per NHS Grampian).
  - **Sources:** ISMP 2016 (Jalyn), NHS Grampian, NIOSH 2024.
