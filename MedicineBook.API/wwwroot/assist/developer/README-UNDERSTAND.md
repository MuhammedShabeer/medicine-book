# Question understanding (misspellings and everyday phrasing)

File: `src/understand.js`, loaded after the module data and before `assist.js`.

## What it does

Every question typed into Hulool 360° Assist goes through `Understand.fix(q)` before it is routed. This happens in `Assist.decide`, so the live suggestion strip and the answer use the same understanding.

1. **Spelling.** Each word that is not already a real word is matched to the closest name or term in the verified data. A word counts as real if it appears in the data text or in the everyday-word list.

   The names it can match come from:
   - Admixa names and aliases
   - Spectra drugs and organisms
   - Allergy Check agents and brands
   - HMC Restrictions generics
   - Enteral Tube medicines, brands and HMC items
   - Magistral titles
   - pharmacy keywords

   Matching uses Damerau–Levenshtein distance on the word as typed, then on a phonetic skeleton (ph→f, c→k/s, doubled letters, and so on). Typical corrections:
   - `vancomicin` → vancomycin
   - `morfin` → morphine
   - `amlodepine` → amlodipine
   - `peniciline` → penicillin
   - `creatinin clearence` → creatinine clearance
2. **Phrasing.** Everyday wording is mapped to the words the modules understand:
   - "smash / grind" → crush
   - "through the NG tube" → via feeding tube
   - "does X work against Y" → does X cover Y
   - "how long does X last" → how long is X stable
   - "kidney function calculator" → CrCl calculator
   - "ecoli" → E. coli
   - "lok" → lock

## Safety rules

- A word is only ever replaced by a name or term that **already exists in the data**. Nothing new is invented.
- When **two different names are equally close** (for example folic / folinic), no choice is made. The user sees "Did you mean A or B?".
- When the typo is two or more letters off, the start of the word must agree. For example, *testozumab* is never turned into trastuzumab.
- Short words of six letters or fewer allow one letter of difference, unless the word sounds identical. This keeps personal names and everyday words from becoming medicines (Khalid, sister, Hassan and similar).
- Every correction is shown above the answer: "Showing results for **vancomycin** (you typed "vancomicin")". The **Search exactly as typed** button re-runs the original question with no correction.
- While typing, the word still being typed is never corrected.
- When the administrator adds, edits or deletes data, the word list is rebuilt (`Understand.reindex()` is called from `refreshModule`).

## Analytics

A corrected search is logged with the corrected wording, never the misspelt text, and with `corrected: true`. Event `assist_spelling` records only how many words were corrected or offered.

## API

| Call | Returns |
|---|---|
| `Understand.fix(q, {partialLast})` | `{q, raw, spelt, changes:[{from,to}], ask:[{from,options}]}` |
| `Understand.nearest(word)` | closest data names, or `null` |
| `Understand.reindex()` | rebuilds the word list after data changes |

## Tests

`tests/qa-understand.js` runs on all three builds. It checks that:
- the ~3,300 names in the data are never changed;
- about 3,000 generated typos of data names are each corrected to the right name (94%) or offered as a choice (1.6%), and **none is corrected to a different medicine**;
- 34 misspelt or everyday questions reach the right module;
- 40 personal names and everyday words are left alone;
- the note, "Search exactly as typed", "Did you mean", analytics and the live strip behave as described.
