# Hulool 360° Assist content administration (system administrators only)

Only a user to whom the Hulool app grants the **sysadmin** role can edit (`Spectra.admin.grant({role:"sysadmin", user, token})` or the iframe message `spectra:grantAdmin`). Ordinary users never see the editor; a grant with any other role is refused. **The server must accept a publish only from a sysadmin session**; the client gate hides the editor but is not a security boundary.

## 1. How it works
Every edit is an audited, append-only change in one versioned **content pack**, applied over the verified base data at load. The same pack covers all four modules.
1. **Draft:** a saved change is shown at once on the administrator's device only, so it can be checked in a real answer.
2. **Publish:** the pack (version + 1) goes to `content.saveUrl` (or to the Hulool app via message). Every user receives it on their next load (`content.url`), or from the device cache.
3. **History:** newest first, with author, date and reason. **Undo** adds a reversing change; nothing is erased.

## 2. What an administrator can do

| Console tab | Add | Edit | Remove |
|---|---|---|---|
| **IV admixture** (66 monographs) | ✓ | dose calculator and dose check (see below); name and strength, form, class, high-alert flag, Cerner item numbers, product, other names, reconstitution, diluents, dilution, maximum concentration, rate, stability, storage, comments, references (title + https link), review note, last-reviewed date | ✓ |
| **Extemporaneous** (181 formulas) | ✓ | title, dosage form, standard batch volume, formula (ingredient \| quantity \| unit), procedure steps, stability text, beyond-use days, storage, fridge / room-temperature flags, auxiliary label, notes, reference | ✓ |
| **Restrictions** (397 entries) | ✓ | generic name (synonyms in [brackets]), status, type (Initial prescribing / ID–antimicrobial / Consultant or specialist / Approval record / Specialty or team), verbatim wording, flags, specialties, approved, available since | ✓ (linked items then show "No restriction listed") |
| **Formulary items** (2,126) | ✓ | item name, unit, linked restriction, Qatari-only flag, wording and exceptions (item number fixed once created) | ✓ |
| **Spectra drugs / organisms / references** | as in Spectra 2.2 | coverage per organism, pharmacist notes, AWaRe, references | ✓ |
| **Draft · History** | — | discard drafts; undo any published change | — |

Answers change immediately after a save: the module re-indexes (a new restriction answers "Is X restricted?", a new item answers its Cerner number, a new formula scales, a new IV monograph opens in Admixa's card).

**Dose calculator for added medicines.** Any IV monograph without a calculator (a new one, or one of the 36 existing monographs without it, e.g. heparin) can be given one in the **Dose calculator and dose check** section of its form:
- vials (strength mg | diluent added mL | volume after reconstitution mL | reconstitution fluid), up to three sizes;
- bag by dose (up to dose mg | bag mL; last line "any | bag mL");
- maximum and minimum final concentration, infusion time, room-temperature and 2–8 °C stability, lowest and highest dose accepted;
- dose check: usual dose range, maximum single and daily dose, mg/kg range and maximum, maximum mg/kg/day, renal threshold (CrCl), TDM flag;
- a required **source** for the numbers.

The calculator then works exactly like the built-in ones: vial choice with least waste, draw-up volume, bag, final concentration, rate, use-by time, and the green / amber / red dose check, in Admixa's own card. **Before saving, the plan is computed at the lowest, middle and highest dose; it is refused if any result falls outside the concentration limits**, or if a vial's volume is less than the diluent added.

The **30 validated built-in calculators** (meropenem, vancomycin, etc.) contain medicine-specific rules (e.g. vancomycin rate limits, voriconazole bag removal) and remain protected: their numbers change only through a reviewed release. Their monograph text is editable.

**Pictures on IV monographs.** In the IV admixture tab, **+ Add pictures** attaches up to 6 pictures per monograph (JPEG, PNG or WebP; e.g. the vial, a reconstitution step, the label). Each is reduced to 1,280 px and compressed to about 350 kB on the device before saving, and each needs a caption (also used as the screen-reader description). Pictures appear in a **Pictures** section of the full monograph and of IV preparation answers, and enlarge on tap (close with × or Esc). They travel inside the content pack like any other change, so they work offline and under the strict security policy; only pictures added through this form are accepted. Do not upload pictures showing patients or patient details.

**Formula source label.** A new extemporaneous formula needs either a handbook page or a source label (e.g. "HGH local formula, P&T 11/2026"); the label is shown on the card where the page number normally appears.

## 3. Safeguards (all tested)
- A **reason and source** is required for every change (e.g. "P&T 11/2026; SmPC 2026").
- Required fields per dataset; length limits; numbers checked (formula quantities, batch volume, beyond-use days); Cerner numbers must be 10 digits (89…); reference links must be `https://`.
- Duplicate keys refused; removal needs two taps.
- All text is escaped; no HTML or script can be injected.
- If a save is refused, nothing typed is lost.

## 4. Server contract
Unchanged from Spectra: `GET content.url` returns the newest pack; `POST content.saveUrl` stores a pack only for sysadmin sessions (`examples/endpoint-receiver.js`). Pack format `spectra-content-pack`, schema 1; dataset changes are `{op:"rec.put"|"rec.del", ds:"admixa"|"magistral"|"restrictions"|"items", key, before, value, reason, at, by}`.

## 5. Admin activity in analytics
`admin_granted`, `admin_denied`, `admin_open`, `admin_draft` (op, dataset, record), `admin_published` (version, number of changes) and `content_loaded` are recorded like any other event.


## Enteral tube (Admin > Enteral tube)
Each medicine: name, handbook page, best option, how to give it, feed, jejunal tube, other routes, caution, flags (some forms must not be crushed, handling hazard, feed timing), current guidance with sources, and one product per line:

`Product (maker) | Form & strength | type | verdict | split | note`

- type: tablet, capsule, dispersible, orodisp, liquid, other
- verdict: yes, disperse, no, unsuitable, avoid, caution, granules, bicarb, mixed, nodata, extemp, disc, liquid, na
- split: yes, no or blank

Lines that do not follow this are refused. Changes go through the same draft → publish → history/undo as every other module.

## Edition 8 additions

### Crush list (HMC) — Admin › Crush list (HMC)
Fields: Cerner item number (10 digits, fixed once created), item name, crush/open verdict, split, how to give it / caution, evidence level, and sources (one per line). Saving updates the Enteral Tube answers immediately.

### Renal dosing — Admin › Renal dosing
Fields: medicine name, class, other names, safety note, and the following dose sections:
- **Dose by CrCl** — one line per band: `Regimen / indication | CrCl band | Dose | Source key`
  - Bands: `>50`, `26-50`, `<10`, `>=60`, `<=20` or `all`.
  - Source keys: `UCSF`, `AHFS`, `FDA`, `SMPC`, `POLY`, `VANC`, `UKRPG`, or `HMC` for a local decision.
- **Intermittent haemodialysis**, **CRRT** and **SLED** — one line each: `Source key | Edition | Recommendation`
- **Other accredited references** — `Source key | Edition | Text`
- **Lexicomp check** and **UpToDate check** — free text, e.g. "Agrees · checked 2026-12-01 by Clinical Pharmacist". This appears under the medicine only once it is filled in.

Invalid bands and unknown source keys are refused with a clear message, and nothing typed is lost.

### Allergy Check — Admin › Allergy agents / Allergy pair rules
- **Agents:** name, class, and the names recognised in questions (generic and brand). A new agent is recognised in questions straight away.
- **Pair rules:** a local override for a pair of agents. It applies in both directions.
  - Fields: allergen, agent to be given, verdict (avoid / caution / no restriction), the explanation shown to staff, and the source (e.g. "HMC P&T 12/2026").
  - The rule takes precedence over the chart for that pair. Two built-in rules always come first:
    1. "Avoid all beta-lactams" after a severe delayed reaction.
    2. "Not an allergy" for an intolerance.

### Activity log — Admin › Activity log
Who searched what and when: user name and staff ID, role, site, module, search, result, method and device. You can filter it and export it as CSV. See `developer/README-ACTIVITY-LOG.md`.

### Server contract
Dataset keys in content packs are now `admixa`, `magistral`, `restrictions`, `items`, `enteral`, `enteral_hmc`, `renal`, `allergy` and `allergy_pairs`, plus the Spectra drug, organism and reference operations. The pack format is unchanged (`spectra-content-pack`, schema 1).
