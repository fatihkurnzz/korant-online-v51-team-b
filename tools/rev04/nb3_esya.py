"""Dört NB3 arşivinden tam kimlikle güncelle. E01 mevcut kitte doğrulandı.
python tools/rev04/nb3_esya.py /kaynak/*of_4.zip
python tools/rev04/nb3_esya.py --denetle
"""
import csv
import io
import json
from pathlib import Path
import sys
import zipfile
from PIL import Image
from paketle import OYUN, MANIFEST, PAKET_BUTCE, TOPLAM_BUTCE, sha, denetle, ciktilari_yaz

DIR = MANIFEST.parent
INDEX = OYUN / 'js/rev04-dizin.js'
ART = OYUN / 'img/r4'
SPEC = json.loads((DIR / 'esleme/nb3-karar.json').read_text())
PREFIX = 'Gemini/NB3/'
CSV_HASH = '2d999cb641a5cd1823dddf448e368e8970d95b10bdd7ad3bb67f754131f106ef'


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def icons(paths):
    require(len(paths) == 4 and {sha(p.read_bytes()) for p in paths} == set(SPEC['arsivler']), 'Teslim farklı')
    seen = set()
    with zipfile.ZipFile(paths[0]) as z:
        raw = z.read('Korant-V51-NB3-Kimlikler.csv')
    require(sha(raw) == CSV_HASH, 'Kimlik listesi değişti')
    rows = {r['Çıktı']: r for r in csv.DictReader(io.StringIO(raw.decode('utf-8-sig')), delimiter=';')}
    for p in paths:
        with zipfile.ZipFile(p) as z:
            for entry in z.infolist():
                name = Path(entry.filename).name
                if not name.endswith('.png'):
                    continue
                require(name in rows and name not in seen, name)
                seen.add(name)
                r = rows[name]
                group = r['Grup']
                if group == 'E01' or group[0] not in 'ER':
                    continue
                key = r['Kimlik']
                require((key in SPEC['oncelikli']) == (group == 'R01') and key not in SPEC['korunan'], key)
                src = z.read(entry)
                with Image.open(io.BytesIO(src)) as im:
                    require(im.size == (512, 512) and im.format == 'PNG', name)
                    im = im.convert('RGBA')
                    require(im.getextrema()[3] == (0, 255), name)
                    out = io.BytesIO()
                    im.thumbnail((192, 192), Image.Resampling.LANCZOS)
                    im.save(out, 'WEBP', quality=90, method=5)
                yield 'esya:' + key, PREFIX + entry.filename, sha(src), out.getvalue()
    require(len(seen) == len(rows) == 475, 'Eksik teslim')


def verify(m, buffers):
    errors = denetle(buffers)
    require(not errors, errors[:3])
    items = [r for r in m['parcalar'] if r['paket'] == 'esya']
    gemini = [r for r in items if r['kaynak'].startswith(PREFIX)]
    require(len(gemini) == 374 and len(items) == 683, 'Eşya sayısı')
    require(len(set(r['yayin_sha256'] for r in gemini)) == 374, 'Yinelenen simge')
    require(not {'esya:' + k for k in SPEC['korunan']}.intersection(r['k'] for r in items), 'İstisna')
    print(len(items), 'eşya,', len(gemini), 'NB3,', m['paketler']['esya']['bayt'], 'bayt')


def main(args):
    m = json.loads(MANIFEST.read_bytes())
    buffers = {p: p.read_bytes() for p in [MANIFEST, INDEX, *(ART / (k + '.bin') for k in m['paketler'])]}
    if args == ['--denetle']:
        return verify(m, buffers)
    require(not denetle(buffers), 'Paket başlangıçta tutarsız')
    prefix, content = buffers[INDEX].decode().split('export const R4 = ')
    index = json.loads(content.rstrip(';\n'))['p']
    package = ART / 'esya.bin'
    old = buffers[package]
    patch = {}
    for k, name, source, data in icons([Path(x) for x in args]):
        require(k not in patch, k)
        patch[k] = (dict(k=k, kaynak=name, kaynak_sha256=source, boyut=[192,192], paket='esya',
                         ofset=0, uzunluk=len(data), yayin_sha256=sha(data), bayt_ayni=False), data)
    for r in m['parcalar']:
        if r['paket'] != 'esya' or r['k'] in patch:
            continue
        pos = r['ofset']
        patch[r['k']] = (r, old[pos:pos+r['uzunluk']])
    data, offsets = bytearray(), []
    for k, (r, chunk) in sorted(patch.items()):
        r['ofset'] = len(data)
        offsets.append([k, len(data), len(chunk)])
        data.extend(chunk)
    require(len(data) <= PAKET_BUTCE, 'Paket bütçesi')
    h = sha(data)
    index['esya'] = dict(u='img/r4/esya.bin?v='+h[:10], n=len(data), h=h, v=offsets)
    m['paketler']['esya'] = dict(bayt=len(data), sha256=h)
    require(sum(r['bayt'] for r in m['paketler'].values()) <= TOPLAM_BUTCE, 'Toplam bütçe')
    m['parcalar'] = [patch[k][0] for k in sorted(patch)] + [r for r in m['parcalar'] if r['paket'] != 'esya']
    m['surum'] = sha(json.dumps(index, sort_keys=True).encode())[:12]
    js = json.dumps(dict(s=m['surum'], p=index), ensure_ascii=False, separators=(',', ':'))
    changes = {package: bytes(data), INDEX: (prefix+'export const R4 = '+js+';\n').encode(),
               MANIFEST: (json.dumps(m, ensure_ascii=False, indent=1)+'\n').encode()}
    verify(m, {**buffers, **changes})
    ciktilari_yaz({f: raw for f, raw in changes.items() if buffers[f] != raw})


if __name__ == '__main__':
    main(sys.argv[1:])
