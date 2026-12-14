"""python derle.py <açılmış nihai paket> <açılmış altı önceki sanat ZIP'i> <depo> <Astra63 FINAL.zip>"""
import csv, hashlib, io, json, re, subprocess, sys
from pathlib import Path
from PIL import Image

g, a, repo, son = map(Path, sys.argv[1:])
if not son.is_file(): raise SystemExit('B ve Gemini kaynak arşivi gerekli')
root = repo/'oyun-son'
tools = repo/'tools/astra'
tools.mkdir(parents=True, exist_ok=True)
subprocess.run([sys.executable, str(Path(__file__).with_name('fix.py')), g, tools], check=True)
def table(name):
    return csv.DictReader((g/'TABLOLAR'/name).open(encoding='utf-8-sig'))
def sha(b):
    return hashlib.sha256(b).hexdigest()
files = {p.name:p for p in sorted(a.rglob('*.webp'))}
ids = {}
for r in table('SANAT_361.csv'):
    p = g/r['paket_yolu']
    assert sha(p.read_bytes()) == r['sha256']
    files[p.name] = p
    ids[p.name] = r['sanat_id']
keys, manifest, boxes = [], {}, {}
buf = bytearray()
def add(key, name):
    p = files[name]
    src = b = p.read_bytes()
    if key.startswith('kahraman:') and 'bust.' not in key:
        im = Image.open(tools/name if '_clean' in name else p).convert('RGBA')
        im = im.crop(im.getbbox())
        im.thumbnail((504,736),Image.Resampling.LANCZOS)
        canvas = Image.new('RGBA',(512,768))
        canvas.paste(im,((512-im.width)//2,754-im.height))
        boxes[key.split(':')[1]] = canvas.getbbox()
        dest = io.BytesIO()
        canvas.save(dest,'WEBP',quality=96)
        b = dest.getvalue()
    assert key not in manifest, key
    keys.append([key,len(buf),len(b)])
    buf.extend(b)
    manifest[key] = dict(sanat=ids.get(name),dosya=name,kaynak=sha(src),yayin=sha(b))
for name, sid in ids.items():
    k = Path(name).stem
    if k.startswith(('hero_', 'npc_', 'mob_', 'skill_', 'status_', 'badge_')):
        continue
    if k.endswith(('_128','_960x52','_1024x96','_1600x900','_768')):
        continue
    add('vfx:'+k[4:-4] if k.startswith('vfx_') else 'ui:'+k,name)
add('yaratik:kul_kurdu','mob_kul_kurdu_full_512.webp')
add('yaratik:kul_kurdu:p','mob_kul_kurdu_portrait_256.webp')
for r in table('IS_251.csv'):
    k, cat = r['kimlik'],r['kategori']
    name = Path(r['guncel_paket_yolu'] or r['nihai_varlik_yolu']).name
    if cat in ('DURUM','YETENEK','ROZET'):
        add(dict(DURUM='durum',YETENEK='yetenek',ROZET='rozet')[cat]+':'+k,name)
    if cat=='KAHRAMAN':
        k = k.split()[0]
        add('kahraman:'+k,name)
        if 'warrior' in k:
            add('kahraman:bust.'+k,name.replace('full_768','portrait_256'))
    if cat=='YARATIK':
        add('yaratik:'+k,'mob_'+k+'_full_512.webp')
        add('yaratik:'+k+':p','mob_'+k+'_portrait_256.webp')
    if cat=='NPC':
        n = name.split('npc_')[-1].split('_full')[0]
        add('npc:'+n,name)
        add('npc:'+n+'-yuz',name.replace('full_768','portrait_256'))
for k,n in [('akce','ikon-akce'),('energy','ikon-enerji'),('gem','ikon-yakut'),('kulce','ikon-kulce'),('iksir-can','icon_pot_hp'),('iksir-mana','icon_pot_mp'),('ember','icon_ember_tav_kozu')]:
    add('simge:'+k,n+'_256.webp')
for f in ['elentha','kragmir']:
    add('sahne:secim-'+f,'scene_'+f+'_karakter_secimi_1920x1080.webp')
for k in ('dipsiz-kuyu','yeralti-ocagi','koru-sancak'):
    add('sahne:'+k,('koru-sancak_oba_avi' if k=='koru-sancak' else k)+'_1920x1080.webp')
d = dict(u='img/r4/astra.bin?v='+sha(buf)[:10],n=len(buf),h=sha(buf),v=keys)
(root/'img/r4').mkdir(exist_ok=True,parents=True)
(root/'js').mkdir(exist_ok=True,parents=True)
(root/'img/r4/astra.bin').write_bytes(buf)
(root/'js/astra-dizin.js').write_text('export const ASTRA = '+json.dumps(d)+';\nexport const KUTU = '+json.dumps(boxes)+';\n')
(tools/'manifest.json').write_text(json.dumps(manifest,indent=1,ensure_ascii=False))
print(len(keys),len(buf),boxes)

subprocess.run([sys.executable, str(tools/'guncelle.py'), str(son)], check=True)
