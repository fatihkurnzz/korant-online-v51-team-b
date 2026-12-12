#!/usr/bin/env python3
# esleme/yetenek.json (203 kimlik; semantik denetim + çapraz öneri) → kanon/yetenek.json.
# Kural: teslim tablosu (YETENEK_203_KESIN_ESLEME_TABLOSU.csv) dosya düzeyinde doğru ama 83 satırı anlamca yanlış; semantik öncelik
# gereği önerilen çapraz eşleme (aynı REV04 kaynakları içinde permütasyon; hiçbir dosya iki kimliğe gitmez) uygulanır.
# 'eski' ve önerisiz UYUMSUZ kimlikler eski ikonda kalır (esleme/yetenek_eski_kalan.json). Pişmiş çerçeve kırpılır (oyun kendi
# çerçevesini çizer): 256 px kaynaktan iç alan → 128 px.
import csv, io, json, re, sys
from pathlib import Path
D = Path(__file__).resolve().parent
KIRP = int(sys.argv[1]) if len(sys.argv) > 1 else 22
d = json.loads((D / 'esleme/yetenek.json').read_text('utf8'))
teslim = {r['kaynak_koku'] + '/' + r['dosya_yolu']: r['sha256'] for r in csv.DictReader(io.StringIO(
    (D.parents[1] / 'docs/B_KOORDINASYON/kanit_fable/rev04/01_TUM_KAYNAK_DOSYA_SHA256.csv').read_text('utf-8-sig')))}
YOL = re.compile(r'((?:KAPANIS|EK_URETIM|TABAN)/\S.*?_256\.webp)')
cik, eski, kullanilan = [], [], {}
for y in d:
    o = y.get('oneri') or ''
    m = YOL.search(o)
    if o.strip() == 'eski' or (not m and y['hukum'] == 'UYUMSUZ'):
        eski.append({'id': y['id'], 'neden': y['neden']})
        continue
    yol = m.group(1) if m else y['kaynak'].replace('<KOK>/', '')
    if yol not in teslim:
        sys.exit(f"teslim listesinde yok: {yol} ({y['id']})")
    if yol in kullanilan:
        sys.exit(f"aynı dosya iki kimliğe: {yol} → {kullanilan[yol]}, {y['id']}")
    kullanilan[yol] = y['id']
    cik.append({'k': 'yetenek:' + y['id'], 'paket': 'yetenek', 'kaynak': yol, 'sha256': teslim[yol], 'kirp': [KIRP, KIRP, 256 - KIRP, 256 - KIRP],
                'boyut': [128, 128], 'kalite': 88, 'hukum': y['hukum'], 'capraz': bool(m), 'grup': y['grup']})
(D / 'kanon/yetenek.json').write_text(json.dumps(cik, ensure_ascii=False, indent=0) + '\n', 'utf8')
(D / 'esleme/yetenek_eski_kalan.json').write_text(json.dumps(eski, ensure_ascii=False, indent=1) + '\n', 'utf8')
print(len(cik), 'kanon;', len(eski), 'eski ikonda;', sum(x['capraz'] for x in cik), 'çapraz')
