"""python tools/astra/guncelle.py <Astra63 FINAL.zip>. Arşiv üyelerini diske açmadan doğrular."""
import csv, hashlib, io, json, sys, zipfile
from pathlib import Path
from PIL import Image

tools = Path(__file__).resolve().parent
game = tools.parents[1] / 'oyun-son'
def sha(b): return hashlib.sha256(b).hexdigest()

def paket(name, entries):
    buf = bytearray()
    index = []
    for key, part in entries:
        index.append([key, len(buf), len(part)])
        buf.extend(part)
    h = sha(buf)
    f = 'img/r4/' + name + '.bin'
    (game / f).write_bytes(buf)
    return dict(u=f+'?v='+h[:10], n=len(buf), h=h, v=index)

def webp(im, quality):
    dest = io.BytesIO()
    im.save(dest, 'WEBP', quality=quality, method=5)
    return dest.getvalue()

def run(z):
    def read(path): return z.read('Astra63/'+path)
    def table(path): return list(csv.DictReader(io.StringIO(read(path).decode('utf-8-sig'))))
    def checked(path, expected):
        b = read(path)
        if sha(b) != expected: raise ValueError(path)
        return b
    path = game/'js/astra-dizin.js'
    index, boxes = [json.loads(line.split(' = ',1)[1].rstrip(';')) for line in path.read_text().splitlines()]
    old = (game/'img/r4/astra.bin').read_bytes()
    if sha(old) != index['h']: raise ValueError('astra.bin')
    manifest = json.loads((tools/'manifest.json').read_text())
    parts = {key:old[o:o+n] for key,o,n in index['v']}
    sources = {}
    for r in table('B/degisim.csv'):
        key = r['anahtar']
        if manifest[key]['kaynak'] not in (r['A_SHA256'],r['B_SHA256']): raise ValueError(key)
        src = 'B/'+r['B_dosya']
        data = checked(src, r['B_SHA256'])
        if ':bust.' not in key:
            im = Image.open(io.BytesIO(data)).convert('RGBA')
            im = im.crop(im.getbbox())
            im.thumbnail((504,736), Image.Resampling.LANCZOS)
            canvas = Image.new('RGBA',(512,768))
            canvas.paste(im,((512-im.width)//2,754-im.height))
            boxes[key.split(':')[1]] = canvas.getbbox()
            data = webp(canvas,96)
        parts[key] = data
        manifest[key] = dict(sanat=None, dosya=r['B_dosya'], kaynak=r['B_SHA256'], yayin=sha(data), secim='EK4A-B')
        sources[key] = [src, r['B_SHA256'], sha(data)]
    if len(sources)!=8: raise ValueError('B')
    packs = {'form':[], 'poz_sancak':[], 'poz_ocak':[]}
    for r in table('VARLIKLAR.csv'):
        src = r['dosya']
        data = checked(src, r['sha256'])
        if r['grup']=='form':
            name='form'
            key='form:'+Path(src).stem.split('_')[0]
        else:
            name='poz_'+r['kimlik'].split('.')[0]
            key='poz:'+r['kimlik']+'.'+r['tip']
        im=Image.open(io.BytesIO(data))
        if tuple(map(int,(r['en'],r['boy'])))!=im.size or r['kip']!=im.mode: raise ValueError(src)
        b=webp(im,92 if name=='form' else 91)
        if key in sources: raise ValueError(key)
        packs[name].append((key,b))
        sources[key]=[src,sha(data),sha(b)]
    if list(map(len,packs.values()))!=[6,24,24]:raise ValueError('Eksik katman')
    output={k:paket(k,sorted(seq)) for k,seq in packs.items()}
    d=paket('astra',parts.items())
    path.write_text('export const ASTRA = '+json.dumps(d)+';\nexport const KUTU = '+json.dumps(boxes)+';\n')
    (game/'js/sunum-dizin.js').write_text('export const SUNUM = '+json.dumps(output)+';\n')
    (tools/'manifest.json').write_text(json.dumps(manifest,indent=1,ensure_ascii=False))
    (tools/'sunum.json').write_text(json.dumps(sources,indent=1,ensure_ascii=False))
    print(boxes, {k:v['n'] for k,v in output.items()})

if __name__=='__main__':
    with zipfile.ZipFile(sys.argv[1]) as z:run(z)
