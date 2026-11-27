import os,shutil,hashlib
S='src';O='site'
shutil.rmtree(O,ignore_errors=True)
for d in ['css','js','standalone']: os.makedirs(f'{O}/{d}')
APPHASH=hashlib.sha256(open(f'{S}/app.js','rb').read()).hexdigest()[:12]
CV='2026-11-21+'+APPHASH+'+assist'
rd=lambda f:open(f'{S}/{f}',encoding='utf8').read()
css='\n'.join(rd(f) for f in ['styles.css','theme.css','x.css','bench.css','lumen.css','assist.css'])
# load order matters: data and engines first, the shell (desk.js) after the router, analytics last
JS=['config.js','content-pack.js','app.js','spectra-complete.js','viz.js','orbit.js','ask.js','orrery.js',
    'magistral-data.js','magistral.js','admixa-engine.js','admixa-ui.js','renal-data.js','admixa.js','restrictions-data.js','restrictions.js','enteral-data.js','enteral-hmc.js','enteral.js','understand.js','assist.js',
    'ui.js','desk.js','voice.js','admin.js','analytics.js']
src={f:rd(f) for f in JS}
src['analytics.js']=src['analytics.js'].replace('__CV__',CV)
src['admin.js']=src['admin.js'].replace('__APPHASH__',APPHASH)
body=rd('body.html')
FONT='<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Outfit:wght@300..800&family=Great+Vibes&family=Cormorant+Garamond:ital,wght@1,500&display=swap" rel="stylesheet" media="print" data-font>'
ICON=rd('icon-links.html')
META=ICON+'<meta name="description" content="Hulool 360° Assist: one question box for IV admixture, extemporaneous preparations, restricted medicines and antimicrobial coverage, answered from verified HGH/HMC data.">\n<meta name="theme-color" content="#060913">'
def head(extra,styles):
    return f'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n{extra}<title>Hulool 360° Assist</title>\n{META}\n{FONT}\n{styles}\n</head>\n<body>\n'
tail=''.join(f'<script src="js/{f}" defer></script>\n' for f in JS)+'</body>\n</html>\n'
CSP='<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src \'self\' data:; base-uri \'none\'; form-action \'none\'">\n'
open(f'{O}/index.html','w',encoding='utf8').write(head('','<link rel="stylesheet" href="css/styles.css">')+body+tail)
open(f'{O}/index-csp.html','w',encoding='utf8').write(head(CSP,'<link rel="stylesheet" href="css/styles.css">')+body+tail)
inline=''.join('<script>\n'+src[f].replace('</script','<\\/script')+'\n</script>\n' for f in JS)
open(f'{O}/standalone/hulool-assist.html','w',encoding='utf8').write(head('',f'<style>\n{css}</style>')+body+inline+'</body>\n</html>\n')
# Compact standalone: the same scripts, gzip-compressed and unpacked in the browser (fflate 0.8.2, MIT), so the single file stays well under 2 MB
# and still opens in phone file previews that show larger HTML files as plain text.
import gzip,base64,json as _json
_ff=open('vendor/fflate-0.8.2.min.js',encoding='utf8').read()
_pay=base64.b64encode(gzip.compress(_json.dumps([src[f] for f in JS]).encode('utf8'),9,mtime=0)).decode('ascii')
_loader=('<script>/* fflate 0.8.2 - MIT licence - (c) 2023 Arjun Barrett */\n'+_ff.replace('</script','<\\/script')+'\n</script>\n'
 '<script>(function(){var b=atob("'+_pay+'"),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);'
 'var L=JSON.parse(fflate.strFromU8(fflate.gunzipSync(u)));for(var j=0;j<L.length;j++){var s=document.createElement("script");s.text=L[j];document.body.appendChild(s);}})();</script>\n')
open(f'{O}/standalone/hulool-assist.html','w',encoding='utf8').write(head('',f'<style>\n{css}</style>')+body+_loader+'</body>\n</html>\n')
open(f'{O}/css/styles.css','w',encoding='utf8').write(css)
for f in JS: open(f'{O}/js/{f}','w',encoding='utf8').write(src[f])
print('built',len(JS),'scripts')
