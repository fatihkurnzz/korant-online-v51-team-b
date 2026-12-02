#!/usr/bin/env python3
"""Yapit yayim uyarlamasi (yalniz derleme ciktisi uzerinde; ana kaynaga dokunmaz).
Yapit sunucusu .m4a ve .bin uzantilarini sunmuyor. Bu adim ciktinin bir kopyasinda:
  *.m4a -> *.mp4  (ayni AAC/MP4 kabi; icerik degismez)
  *.bin -> *.wasm (ikili gorsel paketleri; icerik degismez, yalniz ad)
ve paketlenmis betiklerdeki ".m4a" / ".bin" uzanti dizgilerini buna gore degistirir.
Kullanim: uzanti_uyarla.py <yapit_cikti> <hedef>"""
import sys, os, shutil, hashlib, json, re
src, dst = sys.argv[1], sys.argv[2]
if os.path.exists(dst): shutil.rmtree(dst)
shutil.copytree(src, dst)
n = {'m4a': 0, 'bin': 0, 'js': 0}
for d, _, fs in os.walk(dst):
    for f in fs:
        p = os.path.join(d, f)
        if f.endswith('.m4a'): os.rename(p, p[:-4] + '.mp4'); n['m4a'] += 1
        elif f.endswith('.bin'): os.rename(p, p[:-4] + '.wasm'); n['bin'] += 1
for d, _, fs in os.walk(dst):
    for f in fs:
        if not f.endswith(('.js', '.html')): continue
        p = os.path.join(d, f); s = open(p, encoding='utf-8').read()
        t = s.replace('.m4a', '.mp4')
        t = re.sub(r'\.bin(?=["\'`])', '.wasm', t)
        if t != s: open(p, 'w', encoding='utf-8').write(t); n['js'] += 1
man = {}
for d, _, fs in os.walk(dst):
    for f in fs:
        p = os.path.join(d, f); r = os.path.relpath(p, dst)
        if r.startswith('parti_') or r == 'MANIFEST_SHA256.json': continue
        man[r] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
json.dump(dict(sorted(man.items())), open(os.path.join(dst, 'MANIFEST_SHA256.json'), 'w'), indent=0)
print(n, len(man))
