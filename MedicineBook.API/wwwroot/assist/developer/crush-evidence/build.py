import json, re, collections
from evidence import SRC, E, NIOSH1, NIOSH2

O = json.load(open('oral.json'))
EN = json.load(open('/home/claude/ent/crush/enteral.json'))

SYN = {'frusemide':'furosemide','paroxitine':'paroxetine','mirtazepine':'mirtazapine','finastride':'finasteride','cephalexin':'cefalexin',
 'acyclovir':'aciclovir','albendazol':'albendazole','cabergolin':'cabergoline','levocetrizine':'levocetirizine','oestradiol':'estradiol',
 'phenobarbitone':'phenobarbital','benzhexol':'trihexyphenidyl','thyroxine':'levothyroxine','sulphasalazine':'sulfasalazine',
 'sulphadiazine':'sulfadiazine','temozolamide':'temozolomide','ribaverine':'ribavirin','rifaximine':'rifaximin','probencid':'probenecid',
 'sulpride':'sulpiride','alfuzosine':'alfuzosin','indomethacin':'indometacin','torsemide':'torasemide',
 'flupenthixol':'flupentixol','cloxacillin':'flucloxacillin','leucovorin':'calcium folinate','pot':'potassium','sod':'sodium',
 'hydroxyurea':'hydroxycarbamide','glyceryl':'glyceryl trinitrate','salbutamol':'salbutamol','mycophenolate':'mycophenolate'}
# handbook index by first word of the medicine name (and bracketed synonyms)
HBI = collections.defaultdict(list)
GENW = {'sodium','potassium','calcium','magnesium','iron','ferrous','zinc','vitamin','vit','co','aluminium','sod','pot'}
def hkey(words):
    if not words: return ''
    if words[0] in GENW and len(words) > 1: return words[0] + ' ' + words[1]
    return words[0]
for d in EN['drugs']:
    for nm in [d['n']] + re.findall(r'\(([^)]+)\)', d['n']):
        w = re.sub(r'[^a-z ]', ' ', re.sub(r'\(.*?\)', '', nm).lower()).split()
        if w: HBI[hkey(w)].append(d)

MR = re.compile(r'(M/R|\bMR\b|S/R|\bSR\b|E/R|\bER\b|\bXR\b|\bXL\b|\bCR\b|L\.A|\bLA\b|P\.R\b|PROLONG|RETARD|CHRONO|\bOCAS\b|\bMMX\b|EXTENDED RELEASE|\bCD\b)')
EC = re.compile(r'(E\.C\b|\bEC\b|GASTRO-RESISTANT|GASTRO RESISTANT)')
SL = re.compile(r'(S/L|S\.L\b|\bSL\b|SUBLINGUAL|BUCCAL|LYOPHILISATE)')
ODT = re.compile(r'(\bODT\b|MELT|ORODISPERSIBLE|VELOTAB|ORAL DISPERSIBLE)')
DISP = re.compile(r'(LIQUITAB|DISPERS|\bDT\b|SOLUBLE|EFFER)')
CHEW = re.compile(r'CHEW')
NONORAL = re.compile(r'(VAGINAL|INHALATION|DRY POWDER|VACCINE|STERLIZING)')

KEYS = sorted(E.keys(), key=len, reverse=True)
def find_key(name):
    n = re.sub(r'^(Z[NZ]-\s*|ZN |ZZ )', '', name.upper()).lower()
    for k in KEYS:
        if re.search(r'\b' + re.escape(k), n): return k
    return None
def first_word(name):
    n = re.sub(r'^(Z[NZ]-\s*|ZN |ZZ )', '', name.upper()).lower()
    w = re.sub(r'[^a-z ]', ' ', n).split()
    if not w: return ''
    w[0] = SYN.get(w[0], w[0]).split()[0] if w[0] not in ('sod','pot') else {'sod':'sodium','pot':'potassium'}[w[0]]
    if w[0] == 'calcium' and len(w) > 1 and w[1] == 'folinate': return 'calcium folinate'
    return hkey(w)

def hb_verdict(d, cap):
    pr = [p for p in d['pr'] if p['kind'] in (('capsule',) if cap else ('tablet', 'dispersible', 'orodisp')) and 'mr' not in p['n'] and 'ec' not in p['n']]
    if not pr: pr = [p for p in d['pr'] if p['kind'] in ('tablet', 'capsule', 'dispersible')]
    vs = [p['v'] for p in pr]
    sp = [p['s'] for p in pr if p['s']]
    hz = d.get('hz') or any('hazard' in p['n'] for p in pr)
    for want, out in (('yes', 'yes'), ('disperse', 'disperse'), ('granules', 'granules'), ('caution', 'caution'), ('no', 'no'), ('unsuitable', 'nottube'), ('avoid', 'nottube'), ('mixed', 'caution')):
        if want in vs:
            v = out; break
    else:
        v = 'nodata'
    if cap and v == 'yes': v = 'open'
    if hz and v in ('yes', 'open', 'disperse'): v = 'hazard' if (d['n'].split()[0].lower() in NIOSH1) else v
    return v, ('yes' if 'yes' in sp else 'no' if 'no' in sp else None), hz, pr

def niosh(name):
    n = name.lower()
    for g in NIOSH1:
        if re.search(r'\b' + g, n): return 1
    for g in NIOSH2:
        if re.search(r'\b' + g, n): return 2
    return 0

out = []
for x in O:
    nm = x['name']; up = nm.upper()
    namecap = bool(re.search(r'\bCAPS?\b|CAPSULE', up)); unitcap = x['uom'] == 'CAP' and not namecap
    cap = namecap
    form = 'mr' if MR.search(up) else 'ec' if EC.search(up) else 'sl' if SL.search(up) else 'odt' if ODT.search(up) else 'disp' if DISP.search(up) else 'chew' if CHEW.search(up) else 'nonoral' if NONORAL.search(up) else ('cap' if cap else 'tab')
    hz = niosh(nm)
    k = find_key(nm)
    v = None; s = None; note = ''; src = []; level = ''
    if k:
        v, s, note, src = E[k]; src = list(src); level = 'label' if any(z.startswith('L_') for z in src) else 'guideline'
    else:
        fw = first_word(nm)
        if fw in HBI:
            d = HBI[fw][0]
            v, s, h, pr = hb_verdict(d, cap)
            note = d['h']; src = ['HB']; level = 'handbook'
            if d.get('u'): note = d['u'][0] + ' (current guidance) ' + note
            if h and 'NIOSH' not in src and hz: src.append('NIOSH')
    # dosage-form rules take precedence for modified-release / gastro-resistant / sublingual / non-oral items
    fnote = ''
    if form == 'mr':
        special = k in ('esomeprazole', 'lansoprazole', 'omeprazole') or re.search(r'DIPYRIDAMOLE', up)
        if re.search(r'DIPYRIDAMOLE', up):
            v, fnote, src = 'granules', 'Modified-release capsule: open and give the granules whole in water; never crush.', src + ['SPSAP']
        elif re.search(r'DEVIDABLE|DIVIDABLE', up):
            v, s, fnote = 'no', 'yes', 'Modified release: do not crush; the HMC item is marked divisible, so it may be halved along the score.'
            src += ['SPSR']
        elif not special:
            v, fnote = 'no', 'Modified-release product: do not crush, chew or open. Convert to an immediate-release form or liquid if needed.'
            src = src + ['SPSR', 'ASPEN', 'ISMP']; s = s if s == 'yes' and False else None
        level = level or 'rule'
    elif form == 'ec' and k not in ('esomeprazole', 'lansoprazole', 'omeprazole', 'pantoprazole', 'rabeprazole', 'posaconazole'):
        v, fnote = 'no', 'Enteric-coated (gastro-resistant): do not crush; crushing destroys the coating.'
        src = src + ['SPSR', 'ASPEN', 'ISMP']; level = level or 'rule'
    elif form == 'sl' and k != 'fentanyl':
        v, fnote = 'na', 'Sublingual/buccal or oral lyophilisate: dissolves in the mouth; not for crushing or tube use.'
        src = src + ['ISMP']; level = level or 'rule'
    elif form == 'nonoral':
        v, fnote, level = 'na', 'Not an oral tablet/capsule for swallowing (vaginal, inhalation, vaccine or non-medicinal).', 'rule'
    elif form == 'odt' and v in (None, 'nodata', 'yes'):
        v, fnote = 'disperse', 'Orodispersible: disperse in water (no crushing needed).'; src = src + ['SPSR']; level = level or 'rule'
    elif form == 'disp' and v in (None, 'nodata', 'yes'):
        v, fnote = 'disperse', 'Dispersible/soluble/effervescent: dissolve fully in water before giving (effervescents need a large volume; mind sodium).'; src = src + ['SPSE', 'ISMP']; level = level or 'rule'
    elif form == 'chew' and v in (None, 'nodata'):
        v, fnote = 'yes', 'Chewable tablet: may be crushed and dispersed.'; src = src + ['SPSR']; level = level or 'rule'
    if v is None:
        if hz == 1:
            v, fnote, level = 'hazard', 'NIOSH Table 1 hazardous drug: do not crush or open on the ward; pharmacy to prepare (closed system / safety cabinet). No product-specific data found.', 'rule'
            src = ['NIOSH', 'SPSR', 'BCC']
        elif cap:
            v, fnote, level = 'rule-open', 'No product-specific source found. General rule: hard capsules can often be opened; soft capsules usually cannot. Confirm with SmPC 4.2 before opening.', 'rule'
            src = ['SPSR']
        else:
            v, fnote, level = 'rule-crush', 'No product-specific source found. General rule: plain or film-coated immediate-release tablets can usually be crushed. Confirm with SmPC 4.2 before crushing.', 'rule'
            src = ['SPSR', 'ASPEN']
    if hz and 'NIOSH' not in src: src.append('NIOSH')
    if unitcap: fnote = (fnote + ' ').lstrip() + 'HMC lists the unit of issue as CAP: confirm whether the stocked product is a tablet or capsule.'
    hzn = ''
    if hz == 1 and v not in ('no', 'na'): hzn = 'NIOSH Table 1 hazardous drug: prepare only with hazardous-drug precautions (closed system, gloves); not on an open ward bench.'
    elif hz == 2 and v not in ('no', 'na'): hzn = 'NIOSH hazardous drug: wear gloves, avoid dust; women who are pregnant should not handle crushed product.'
    seen = []; src = [z for z in src if not (z in seen or seen.append(z))]
    fw2 = first_word(nm)
    did = HBI[fw2][0]['id'] if fw2 in HBI else None
    out.append(dict(itemNo=x['itemNo'], name=nm, form=form, v=v, s=s, note=' '.join(t for t in (fnote, note, hzn) if t).strip(), src=src, level=level or 'rule', key=k, d=did))

# Medicines that must NOT be crushed but can be dispersed/dissolved whole (or the capsule contents given whole) via the tube.
DZ = [
 (r'ESOMEPRAZOLE', 'Still (non-carbonated) water only. Tablets: disperse whole until they break into pellets. Capsules: open and mix pellets with water. Never crush the pellets.', ['SPSPPI','ISMP']),
 (r'OMEPRAZOLE', 'Water (not milk or carbonated water): disperse MUPS tablet in about 25 mL water; pellets may block tubes finer than 8 Fr.', ['SPSPPI','GRAMP']),
 (r'LANSOPRAZOLE', 'Water: orodispersible tablet in 10 mL water (best for fine-bore tubes); capsules: open and give granules whole. Withhold feed 30 min before and after.', ['SPSPPI','GRAMP']),
 (r'OSIMERTINIB', 'Still water: 50 mL by mouth; via NG tube disperse in 15 mL water, then flush. Do not crush.', ['FH21','ISMP']),
 (r'CIPROFLOXACIN', 'Deionised water (e.g. water for injections); flush with 65 mL deionised water. Withhold feed 2 h before and after. Do not crush.', ['GRAMP']),
 (r'FINASTRIDE|FINASTERIDE', 'Water: 10-15 mL in the syringe barrel; do not crush. Pregnant staff must not handle.', ['GRAMP','ISMP']),
 (r'FLUDROCORTISONE', 'Water in the syringe barrel; do not crush.', ['GRAMP']),
 (r'THYROXINE|LEVOTHYROXINE', 'Water in the syringe barrel; do not crush (avoid dust). Keep timing consistent with feeds.', ['GRAMP']),
 (r'AZATHIOPRINE', 'Water: 10 mL in a closed syringe, with gloves. Do not crush (cytotoxic).', ['HB','NIOSH']),
 (r'METHOTREXATE', 'Water in a closed syringe, with gloves; a manufactured liquid is preferred. Do not crush (cytotoxic).', ['HB','FH21','NIOSH']),
 (r'TAMOXIFEN', 'Water in a closed syringe, or a pharmacy-made liquid. Never crush outside a safety cabinet.', ['BCC','NIOSH']),
 (r'EVEROLIMUS', 'Water: 30 mL, stir about 7 min. Do not crush (mucous-membrane irritant).', ['FH21','ISMP']),
 (r'DASATINIB', 'Orange or apple juice: 30 mL (water reduces bioavailability). Do not crush.', ['FH21','ISMP']),
 (r'CRIZOTINIB', 'Hot water (50 C): dissolve the whole capsule without opening or crushing; tested via tube.', ['FH21']),
 (r'LENALIDOMIDE', 'Hot water (55 C): disperse the whole unopened capsule; pharmacy preparation (teratogen); tested via gastrostomy.', ['FH21','NIOSH']),
 (r'LENVATINIB', 'Water or apple juice: whole unopened capsules, stand 10 min then shake 3 min; tested via NG tube.', ['FH21','ISMP']),
 (r'CAPECITABINE', 'Warm water: 4 tablets in 200 mL, shake 15 min; pharmacy/closed system only. Do not crush on the ward.', ['FH21','NIOSH']),
 (r'PANCREATIC ENZYMES|PANCREX', 'Water or acidic juice: open the capsule and give granules whole (tube larger than 10 Fr); never crush; not for jejunal tubes.', ['GRAMP','ISMP']),
 (r'DIPYRIDAMOLE', 'Water, juice or soft food: open the MR capsule and give the granules whole; never crush.', ['SPSAP']),
]
for o in out:
    if o['v'] in ('no','na','nottube') and not re.search(r'DIPYRIDAMOLE', o['name']): continue
    for pat, veh, src in DZ:
        if re.search(pat, o['name']) and not (re.search(r'OMEPRAZOLE', o['name']) and re.search(r'ESOMEPRAZOLE', o['name']) and pat=='OMEPRAZOLE'):
            if pat=='OMEPRAZOLE' and 'ESOMEPRAZOLE' in o['name']: continue
            o['dz'] = 'must'; o['veh'] = veh
            for z in src:
                if z not in o['src']: o['src'].append(z)
            break
json.dump(out, open('hmc_crush.json', 'w'), indent=0)
print('dissolve-instead items:', sum(1 for o in out if o.get('dz')))
c = collections.Counter(o['v'] for o in out); print(c)
print(collections.Counter(o['level'] for o in out))
