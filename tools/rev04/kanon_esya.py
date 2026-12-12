#!/usr/bin/env python3
# esleme/ekipman.json (ajan analizi + entegratör hükmü) → kanon/esya.json. 128 px türevler bayt aynı kullanılır.
# Kararlar: tam set önizlemeleri yuvaya basılmaz (girmez). UYUMSUZ 13 Savaşçı parçasından haç motifli 6'sı aynı çizimin haçsız
# (güneş motifli) Şifacı eşiyle karşılanır; A001/A002 Savaşçı (keten/kumaş — sınıf uyumsuz) 9 parça eski grafikte kalır.
import json
from pathlib import Path
D = Path(__file__).resolve().parent
d = json.loads((D / 'esleme/ekipman.json').read_text('utf8'))
kimlik = {x['oyun_kimligi']: x for x in d if '*' not in x['oyun_kimligi']}
HAC = {'a:warrior:2:helm': 'a:priest:2:helm', 'a:warrior:3:chest': 'a:priest:3:chest', 'a:warrior:3:helm': 'a:priest:3:helm',
       'a:warrior:5:chest': 'a:priest:5:chest', 'a:warrior:5:helm': 'a:priest:5:helm', 'u:fplate_w_helm': 'u:fplate_p_helm'}
EK_ESKI = {'a:warrior:1:gloves', 'a:warrior:1:boots'}  # A002 kumaş takımının kalanı (set tutarlılığı)
cik, eski = [], []
for x in d:
    i = x['oyun_kimligi']
    if '*' in i:
        continue
    k = x
    n = x.get('not', '')
    if i in EK_ESKI:
        eski.append({'oyun_kimligi': i, 'neden': 'A002 Savaşçı takımı kumaş/cübbe çizimi (Şifacı kopyası); set bütün olarak eski grafikte'})
        continue
    if x['hukum'] == 'UYUMSUZ':
        if i in HAC:
            k = kimlik[HAC[i]]
            n = f'haç motifli özgün parça yerine aynı çizimin haçsız eşi ({HAC[i]})'
        else:
            eski.append({'oyun_kimligi': i, 'neden': x.get('not', '')})
            continue
    cik.append({'k': 'esya:' + i, 'paket': 'esya', 'kaynak': k['kaynak128'].replace('<KOK>/', ''),
                'sha256': k['sha256_128'], 'kod': x['kod'], 'hukum': x['hukum'], 'not': n})
(D / 'kanon/esya.json').write_text(json.dumps(cik, ensure_ascii=False, indent=0) + '\n', 'utf8')
(D / 'esleme/esya_eski_kalan.json').write_text(json.dumps(eski, ensure_ascii=False, indent=1) + '\n', 'utf8')
print(len(cik), 'kanon satırı;', len(eski), 'UYUMSUZ eski grafikte')
