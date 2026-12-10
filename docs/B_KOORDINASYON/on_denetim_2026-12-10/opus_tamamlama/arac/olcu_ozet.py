# test/tarayici/olcu.js ve dil.js çıktılarının özeti: ekran başına <11 px yazı, <44 px dokunma, kırılma; EN'de Türkçe kalan düğümler
import json, sys, glob, re, collections
D = sys.argv[1]; out = {}
for f in sorted(glob.glob(D + '/olcu_*.json')):
    d = json.load(open(f)); k = f.split('/')[-1][:-5]; tip = collections.Counter(); ekr = collections.Counter(); minpx = []
    for e in d['ekran']:
        for t in e.get('tr', []):
            m = re.match(r'(\w+)\s*([\d.]+)?', t); ty = m.group(1); tip[ty] += 1
            if ty == 'YAZI':
                px = float(m.group(2) or 0)
                if px > 0: ekr[e['e']] += 1; minpx.append(px); tip['YAZI_gercek'] += 1
                else: tip['YAZI_0px_gizli'] += 1
            if ty == 'HEDEF': ekr['dok:' + e['e']] += 1
    out[k] = dict(acilan=f"{d['acilan']}/{d['ekranSayisi']}", toplam=d.get('trSayi'), tur=dict(tip), en_kucuk_yazi_px=min(minpx) if minpx else None, yazi_11_alti_ekran_sayisi=len([x for x in ekr if not x.startswith('dok:')]), en_cok=ekr.most_common(12), hedef_44_alti_ekran=len([x for x in ekr if x.startswith('dok:')]), hata=len(d.get('err', [])), hataliEkran=d.get('hataliEkran'))
for f in sorted(glob.glob(D + '/dil_*.json')):
    d = json.load(open(f)); k = f.split('/')[-1][:-5]; ekr = collections.Counter(); ornek = []
    for e in d['ekran']:
        for t in e.get('tr', []): ekr[e['e']] += 1; len(ornek) < 25 and ornek.append(f"{e['e']}: {t[:90]}")
    out[k] = dict(acilan=f"{d['acilan']}/{d['ekranSayisi']}", tr_dugum=d.get('trSayi'), ekran=len(ekr), en_cok=ekr.most_common(10), ornek=ornek)
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1); print(json.dumps(out, ensure_ascii=False, indent=1)[:5000])
