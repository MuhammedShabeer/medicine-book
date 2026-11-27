# Hulool 360° Assist (edition 8)

One question box over seven pharmacy modules, for HGH Pharmacy (HMC). Start with **INTEGRATION.md**.

| Module | Answers | Data |
|---|---|---|
| **Admixa** | IV, injectable and chemotherapy preparation: reconstitution, diluents, bag, rate, stability, dose check and plan, pictures | 213 monographs (30 with dose calculators) |
| **Spectra** | Bug–drug coverage with verdicts, comparisons, narrowest option, gaps | 248 agents, 102 organisms |
| **Allergy Check** | Anti-infective cross-allergy: what can be given, by reaction type | 66 agents + local pair rules |
| **HMC Restrictions** | Who may prescribe, verbatim register wording, Qatari-only items | 397 entries, 2,126 formulary items |
| **Enteral Tube** | Crush, split, open or disperse, and how to give via NG/PEG/NJ | 344 medicines, 1,180 products, HMC crush list (895) |
| **Calculators** | CrCl (Cockcroft-Gault), **renal dose adjustment** (CrCl, HD, CRRT, SLED), alligation | 47 renal-dosed anti-infectives, 203 bands |
| **Magistral** | Extemporaneous formulas scaled to any volume, procedure, label | 181 formulas |

## How it works
- **One box, automatic routing:** each question goes to the module that recognises it. A medicine known to several modules gives tabs.
- **Understands misspellings and everyday phrasing** ("vancomicin", "can I smash amlodipine through the NG tube"). Every correction is shown, with "Search exactly as typed".
- **Voice search:** questions are shown for checking before they are sent.
- **Greets the user by name**, and works on phone and desktop in light and dark mode.
- **Admin console** (system administrators only): add, edit and remove data in every module. Each change needs a reason and a source, and changes go through draft, publish, history and undo.
- **Activity log** (administrators only): who searched what, when, in which module, with what result. Patient names and MRNs are never stored.
- **Sources on every answer.** Answers come from the referenced data; quick summaries are compiled automatically from it, so confirm against the full monograph and local policy before use.

## What's in the zip
```
hulool-assist/
├── INTEGRATION.md            ← start here
├── index.html · index-csp.html · standalone/hulool-assist.html
├── css/ · js/ · icons/
├── js/config.js              ← the only file you edit
├── ADMIN.md · ANALYTICS.md · QA-REPORT.md · VERIFICATION-LOG.md · *-LOG.md
├── examples/                 ← iframe, React, React Native, Flutter, endpoint receiver, SQL schema
└── developer/                ← src/, build.py, tests/ (18 suites), renal-sources/, README-*.md
```

## Single-file version
`standalone/hulool-assist.html` holds the same scripts, compressed (fflate 0.8.2, MIT licence). It behaves identically and passes every test. Deploy `index.html` on the Hulool server; use the standalone file for review or offline use.
