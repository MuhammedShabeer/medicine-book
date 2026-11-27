#!/usr/bin/env python3
"""Builds src/renal-data.js (Hulool 360° renal dose adjuster) from the transcribed source files in this folder.
Every dose comes from a named source line; nothing is computed or merged between sources."""
import json, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'src', 'renal-data.js')

SOURCES = {
 'UCSF':  {'name': 'UCSF Health IDMP — Adult antimicrobial dosing, non-dialysis', 'url': 'https://idmp.ucsf.edu/adult-antimicrobial-dosing-non-dialysis', 'kind': 'Institutional guideline (USA)'},
 'UCSFD': {'name': 'UCSF Health IDMP — Antimicrobial dosing in intermittent and continuous haemodialysis', 'url': 'https://idmp.ucsf.edu/antimicrobial-dosing-intermittent-continuous-hemodialysis', 'kind': 'Institutional guideline (USA)', 'note': 'CRRT assumes CVVHD, ultrafiltration 2 L/h, residual GFR <10 mL/min. qPM = once daily in the evening, i.e. after HD on dialysis days.'},
 'AHFS':  {'name': 'AHFS Drug Information (ASHP)', 'url': 'https://www.drugs.com/monograph/', 'kind': 'Drug compendium (USA)'},
 'FDA':   {'name': 'US FDA prescribing information', 'url': 'https://dailymed.nlm.nih.gov/', 'kind': 'Regulatory label (USA)'},
 'SMPC':  {'name': 'UK Summary of Product Characteristics (emc)', 'url': 'https://www.medicines.org.uk/emc', 'kind': 'Regulatory label (UK/EU)'},
 'POLY':  {'name': 'International Consensus Guidelines for the Optimal Use of the Polymyxins (ACCP/ESCMID/IDSA/ISAP/SCCM/SIDP), Pharmacotherapy 2019;39:10-39', 'url': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7437259', 'kind': 'International consensus guideline'},
 'VANC':  {'name': 'ASHP/IDSA/PIDS/SIDP consensus guideline for vancomycin therapeutic monitoring (as summarised in AHFS)', 'url': 'https://www.drugs.com/monograph/vancomycin.html', 'kind': 'Consensus guideline (USA)'},
 'HMC':   {'name': 'HMC local guidance (recorded by an administrator)', 'url': '', 'kind': 'Local policy'},
 'UKRPG': {'name': 'UK Renal Pharmacy Group — Principles of drug dosing during SLED and SLED-f, version 1, December 2020', 'url': '', 'kind': 'Professional group guidance (UK)'},
}

# canonical drugs: id -> (display name, class, aliases, names used in the source files)
DRUGS = [
 ('acyclovir', 'Aciclovir (acyclovir) IV', 'Antiviral', 'aciclovir,acyclovir,zovirax', ['acyclovir IV']),
 ('amikacin', 'Amikacin', 'Aminoglycoside', 'amikacin', ['amikacin']),
 ('amoxiclav', 'Amoxicillin-clavulanate (co-amoxiclav)', 'Penicillin + beta-lactamase inhibitor', 'co-amoxiclav,amoxiclav,augmentin,amoxicillin clavulanate', ['amoxicillin-clavulanate', 'co-amoxiclav']),
 ('ampicillin', 'Ampicillin IV', 'Penicillin', 'ampicillin', ['ampicillin']),
 ('ampsulb', 'Ampicillin-sulbactam', 'Penicillin + beta-lactamase inhibitor', 'unasyn,ampicillin sulbactam,sulbactam', ['ampicillin-sulbactam']),
 ('aztreonam', 'Aztreonam', 'Monobactam', 'azactam,aztreonam', ['aztreonam']),
 ('cefazolin', 'Cefazolin', 'Cephalosporin (1st)', 'cefazolin,cephazolin,kefzol', ['cefazolin']),
 ('cefepime', 'Cefepime', 'Cephalosporin (4th)', 'cefepime,maxipime', ['cefepime']),
 ('cefiderocol', 'Cefiderocol', 'Siderophore cephalosporin', 'fetroja,cefiderocol', ['cefiderocol']),
 ('cefotaxime', 'Cefotaxime', 'Cephalosporin (3rd)', 'cefotaxime,claforan', ['cefotaxime']),
 ('ceftaroline', 'Ceftaroline', 'Cephalosporin (anti-MRSA)', 'ceftaroline,teflaro,zinforo', ['ceftaroline']),
 ('ceftazidime', 'Ceftazidime', 'Cephalosporin (3rd)', 'ceftazidime,fortum,fortaz', ['ceftazidime']),
 ('cazavi', 'Ceftazidime-avibactam', 'Cephalosporin + beta-lactamase inhibitor', 'avycaz,zavicefta,ceftazidime avibactam', ['ceftazidime-avibactam']),
 ('ceftolozane', 'Ceftolozane-tazobactam', 'Cephalosporin + beta-lactamase inhibitor', 'zerbaxa,ceftolozane', ['ceftolozane-tazobactam']),
 ('ceftriaxone', 'Ceftriaxone', 'Cephalosporin (3rd)', 'ceftriaxone,rocephin', ['ceftriaxone']),
 ('cefuroxime', 'Cefuroxime oral (axetil)', 'Cephalosporin (2nd)', 'cefuroxime,zinnat,cefuroxime axetil', ['cefuroxime PO']),
 ('ciprofloxacin', 'Ciprofloxacin', 'Fluoroquinolone', 'cipro,ciprofloxacin,ciprobay', ['ciprofloxacin', 'ciprofloxacin IV', 'ciprofloxacin PO']),
 ('clarithromycin', 'Clarithromycin', 'Macrolide', 'clarithromycin,klacid,biaxin', ['clarithromycin']),
 ('colistin', 'Colistimethate (colistin) IV', 'Polymyxin', 'colistin,colistimethate,colomycin,cms', ['colistin IV', 'colistimethate']),
 ('polymyxinb', 'Polymyxin B', 'Polymyxin', 'polymyxin b', ['polymyxin B']),
 ('cotrimoxazole', 'Co-trimoxazole (sulfamethoxazole-trimethoprim)', 'Sulfonamide', 'bactrim,septrin,co-trimoxazole,cotrimoxazole,tmp-smx,sulfamethoxazole trimethoprim', ['sulfamethoxazole-trimethoprim', 'co-trimoxazole']),
 ('daptomycin', 'Daptomycin', 'Lipopeptide', 'cubicin,daptomycin', ['daptomycin']),
 ('ertapenem', 'Ertapenem', 'Carbapenem', 'invanz,ertapenem', ['ertapenem']),
 ('fluconazole', 'Fluconazole', 'Azole antifungal', 'diflucan,fluconazole', ['fluconazole']),
 ('ganciclovir', 'Ganciclovir IV', 'Antiviral', 'cymevene,cytovene,ganciclovir', ['ganciclovir', 'ganciclovir IV']),
 ('gentamicin', 'Gentamicin', 'Aminoglycoside', 'gentamicin,garamycin', ['gentamicin']),
 ('imipenem', 'Imipenem-cilastatin', 'Carbapenem', 'tienam,primaxin,imipenem', ['imipenem-cilastatin']),
 ('levofloxacin', 'Levofloxacin', 'Fluoroquinolone', 'tavanic,levaquin,levofloxacin', ['levofloxacin']),
 ('linezolid', 'Linezolid', 'Oxazolidinone', 'zyvox,linezolid', ['linezolid']),
 ('meropenem', 'Meropenem', 'Carbapenem', 'meronem,merrem,meropenem', ['meropenem']),
 ('metronidazole', 'Metronidazole', 'Nitroimidazole', 'flagyl,metronidazole', ['metronidazole']),
 ('nitrofurantoin', 'Nitrofurantoin', 'Nitrofuran', 'macrobid,macrodantin,nitrofurantoin', ['nitrofurantoin']),
 ('oseltamivir', 'Oseltamivir', 'Antiviral (neuraminidase inhibitor)', 'tamiflu,oseltamivir', ['oseltamivir']),
 ('piptazo', 'Piperacillin-tazobactam', 'Penicillin + beta-lactamase inhibitor', 'tazocin,zosyn,pip-tazo,piptaz,piperacillin tazobactam', ['piperacillin-tazobactam']),
 ('teicoplanin', 'Teicoplanin', 'Glycopeptide', 'targocid,teicoplanin', ['teicoplanin']),
 ('tigecycline', 'Tigecycline', 'Glycylcycline', 'tygacil,tigecycline', ['tigecycline']),
 ('valacyclovir', 'Valaciclovir (valacyclovir)', 'Antiviral', 'valtrex,valacyclovir,valaciclovir', ['valacyclovir']),
 ('valganciclovir', 'Valganciclovir', 'Antiviral', 'valcyte,valganciclovir', ['valganciclovir']),
 ('vancomycin', 'Vancomycin', 'Glycopeptide', 'vancomycin,vancocin,vanco', ['vancomycin IV', 'vancomycin PO']),
 ('voriconazole', 'Voriconazole', 'Azole antifungal', 'vfend,voriconazole', ['voriconazole']),
 ('micafungin', 'Micafungin', 'Echinocandin', 'mycamine,micafungin', ['micafungin']),
 ('caspofungin', 'Caspofungin', 'Echinocandin', 'cancidas,caspofungin', ['caspofungin']),
 ('anidulafungin', 'Anidulafungin', 'Echinocandin', 'ecalta,eraxis,anidulafungin', ['anidulafungin']),
 ('ambisome', 'Amphotericin B liposomal', 'Polyene antifungal', 'ambisome,liposomal amphotericin', ['amphotericin B liposomal']),
 ('azithromycin', 'Azithromycin', 'Macrolide', 'zithromax,azithromycin', ['azithromycin']),
 ('doxycycline', 'Doxycycline', 'Tetracycline', 'doxycycline,vibramycin', ['doxycycline']),
 ('moxifloxacin', 'Moxifloxacin', 'Fluoroquinolone', 'avelox,moxifloxacin', ['moxifloxacin']),
]
NAME2ID = {}
for d in DRUGS:
    for n in d[4]: NAME2ID[n.lower()] = d[0]

def band(b):
    b = b.strip().replace(' ', '')
    if b in ('all', ''): return [0, 9999]
    m = re.match(r'^(>=|>|<=|<)(\d+)$', b)
    if m:
        op, v = m.group(1), int(m.group(2))
        return {'>=': [v, 9999], '>': [v + 1, 9999], '<=': [0, v], '<': [0, v - 1]}[op]
    m = re.match(r'^(\d+)-(\d+)$', b)
    if m: return [int(m.group(1)), int(m.group(2))]
    raise ValueError('band ' + b)

data = {d[0]: {'id': d[0], 'name': d[1], 'cls': d[2], 'aliases': d[3], 'regimens': [], 'refs': [], 'hd': [], 'crrt': [], 'sled': [], 'lexicomp': '', 'uptodate': '', 'note': ''} for d in DRUGS}

def drug_of(n):
    k = n.strip().lower()
    if k in NAME2ID: return NAME2ID[k]
    raise KeyError(n)

# 1. UCSF non-dialysis bands -> regimens
regs = {}
for line in open(os.path.join(HERE, 'ucsf_nondialysis.txt')):
    if not line.strip() or line.startswith('#'): continue
    p = [x.strip() for x in line.split('|')]
    did = drug_of(p[0]); lab = p[1]
    if p[0].lower().endswith(' po') and did == 'ciprofloxacin': lab = 'Oral · ' + lab
    if p[0].lower().endswith(' iv') and did == 'ciprofloxacin': lab = 'IV · ' + lab
    if p[0].lower() == 'vancomycin po': lab = 'Oral · ' + lab
    if p[0].lower() == 'vancomycin iv': lab = 'IV · ' + lab
    key = (did, lab)
    if key not in regs:
        regs[key] = {'label': lab, 'src': 'UCSF', 'bands': []}
        data[did]['regimens'].append(regs[key])
    regs[key]['bands'].append({'r': band(p[2]), 't': p[2], 'dose': p[3]})

# 2. UCSF dialysis
for line in open(os.path.join(HERE, 'ucsf_dialysis.txt')):
    if not line.strip() or line.startswith('#'): continue
    p = [x.strip() for x in line.split('|')]
    did = drug_of(p[0]); mod = p[1].lower()
    data[did]['hd' if mod == 'hd' else 'crrt'].append({'src': 'UCSFD', 'text': p[2]})

# 3. label / compendium / guideline lines
SRCMAP = [('FDA', 'FDA'), ('AHFS', 'AHFS'), ('UK SmPC', 'SMPC'), ('Int. Consensus', 'POLY'), ('UKRPG', 'UKRPG'), ('ASHP/IDSA', 'VANC')]
for line in open(os.path.join(HERE, 'label_ahfs.txt')):
    if not line.strip() or line.startswith('#'): continue
    p = [x.strip() for x in line.split('|')]
    did = drug_of(p[0]); src = next(v for k, v in SRCMAP if k in p[1])
    if 'AHFS' in p[1] and 'consensus' in p[1].lower(): src = 'AHFS'
    entry = {'src': src, 'ed': p[1], 'text': p[2]}
    (data[did]['sled'] if src == 'UKRPG' else data[did]['refs']).append(entry)

# 4. bands that come from a label / guideline (drugs the institutional guide does not band)
EXTRA = {
 'colistin': {'label': 'Maintenance, mg colistin base activity (CBA) per day, given in 2 doses q12h, after a 300 mg CBA loading dose', 'src': 'POLY', 'bands': [
   ([0, 4], 'CrCl 0', '130 mg CBA/day'), ([5, 9], '5 to <10', '145 mg CBA/day'), ([10, 19], '10 to <20', '160 mg CBA/day'), ([20, 29], '20 to <30', '175 mg CBA/day'),
   ([30, 39], '30 to <40', '195 mg CBA/day'), ([40, 49], '40 to <50', '220 mg CBA/day'), ([50, 59], '50 to <60', '245 mg CBA/day'), ([60, 69], '60 to <70', '275 mg CBA/day'),
   ([70, 79], '70 to <80', '300 mg CBA/day'), ([80, 89], '80 to <90', '340 mg CBA/day'), ([90, 9999], '>=90', '360 mg CBA/day')]},
 'teicoplanin': {'label': 'Maintenance from day 5 (no adjustment for the first 4 days)', 'src': 'SMPC', 'bands': [
   ([81, 9999], '>80', 'Usual maintenance dose'), ([30, 80], '30-80', 'Half the maintenance dose: usual dose every 2 days, or half the dose daily'),
   ([0, 29], '<30', 'One-third of the dose: usual dose every 3 days, or one-third daily')]},
 'clarithromycin': {'label': 'Oral, usual 500 mg BID', 'src': 'AHFS', 'bands': [
   ([30, 9999], '>=30', 'No adjustment'), ([0, 29], '<30', '500 mg once, then 250 mg BID (or halve the dose / double the interval)')]},
 'cefotaxime': {'label': 'All indications', 'src': 'AHFS', 'bands': [
   ([20, 9999], '>=20', 'Usual dose'), ([0, 19], '<20', '50% of the usual dose at the usual interval')]},
 'ceftriaxone': None,
}
for did, r in EXTRA.items():
    if not r: continue
    data[did]['regimens'].append({'label': r['label'], 'src': r['src'], 'bands': [{'r': b[0], 't': b[1], 'dose': b[2]} for b in r['bands']]})

NOTES = {
 'vancomycin': 'IV vancomycin is not dosed by CrCl band: use AUC-guided (400–600 mg·h/L) or level-guided dosing per the HMC vancomycin protocol / pharmacist.',
 'gentamicin': 'Aminoglycosides: extended-interval dosing by CrCl, then level-guided. Follow the HMC aminoglycoside protocol / pharmacist.',
 'amikacin': 'Aminoglycosides: extended-interval dosing by CrCl, then level-guided. Follow the HMC aminoglycoside protocol / pharmacist.',
 'voriconazole': 'No renal adjustment of the dose. IV: the vehicle (SBECD) accumulates when CrCl <50 mL/min — oral is preferred unless IV is justified; monitor serum creatinine.',
 'colistin': 'Doses are in mg colistin base activity (CBA): 1 million IU ≈ 33 mg CBA ≈ 80 mg colistimethate sodium. Use the unit printed on your product.',
 'nitrofurantoin': 'Sources differ on the CrCl threshold: AHFS/FDA label contraindicate below 60 mL/min; UCSF: data limited below 60, consider alternatives.',
 'imipenem': 'Seizure risk rises in renal impairment; do not use with CrCl <15 unless haemodialysis starts within 48 h (AHFS).',
}
for k, v in NOTES.items(): data[k]['note'] = v

out = {'version': '2026-11-24', 'sources': SOURCES, 'drugs': [data[d[0]] for d in DRUGS]}
js = ('/* Hulool 360° — renal dose adjustment of anti-infectives (adults). Built by renal/build_renal.py from transcribed sources;\n'
      '   every dose is shown with its source; sources are never merged. Lexicomp / UpToDate columns are filled by a pharmacist with access. */\n'
      'window.RENAL_DATA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(OUT, 'w').write(js)
print('drugs', len(out['drugs']), 'regimens', sum(len(d['regimens']) for d in out['drugs']), 'refs', sum(len(d['refs']) for d in out['drugs']), 'bytes', len(js))
