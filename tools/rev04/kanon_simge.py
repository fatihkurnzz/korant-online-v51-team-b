#!/usr/bin/env python3
# esleme/simge.json → kanon/simge.json (paket `simge`). Yalnız gerçek kullanım noktası olan ve içeriği doğrulanan simgeler:
#  - para/kaynak (saydam, EK1 hale düzeltmeli F09): akce, gem, san, energy, toz, kulce
#  - element taşları (KAPANIS, saydam): shard_kor, shard_ayaz, shard_simsek
#  - çerçevesi pişmiş kare döşemeler (iç alan kırpılır): iksir-can, iksir-mana, ember
# Bağlanmayanlar ve nedenleri esleme/simge_eski_kalan.json içinde.
import csv, io, json, sys
from pathlib import Path
D = Path(__file__).resolve().parent
d = json.loads((D / 'esleme/simge.json').read_text('utf8'))
teslim = {r['kaynak_koku'] + '/' + r['dosya_yolu']: r['sha256'] for r in csv.DictReader(io.StringIO(
    (D.parents[1] / 'docs/B_KOORDINASYON/kanit_fable/rev04/01_TUM_KAYNAK_DOSYA_SHA256.csv').read_text('utf-8-sig')))}
SEC = {  # dosya adı sonu → (anahtar, kırp?)
    'F09_5_currency_akce_256px.webp': ('akce', 0), 'F09_3_currency_yakut_256px.webp': ('gem', 0), 'F09_4_currency_san_256px.webp': ('san', 0),
    'F09_6_hud_enerji_256px.webp': ('energy', 0), 'F09_1_currency_ors_tozu_256px.webp': ('toz', 0), 'F09_2_currency_kulce_256px.webp': ('kulce', 0),
    'gem_kor_256.webp': ('shard_kor', 0), 'gem_ayaz_256.webp': ('shard_ayaz', 0), 'gem_simsek_256.webp': ('shard_simsek', 0),
    '01_pot_hp_small_256.webp': ('iksir-can', 22), '03_pot_hp_large_256.webp': ('iksir-mana', 22), '06_pot_energy_256.webp': ('ember', 22),
}
NEDEN = {
    'durum': 'oyunda durum simgesi için görsel kancası yok (STATUS[x].icon Unicode); dosya adları içerikle uyuşmuyor',
    'etkinlik': 'kullanım noktası doğrulanmadı / mevcut etkinlik madalyonu korunur',
    'iksir': 'çerçevesi pişmiş; renk kimliği uyuşmuyor (İnce taş altın) ya da oyunda karşılığı yok; mevcut V15/V13 boyalı simge kalır',
    'para': 'mevcut V13/V15 boyalı simge kalır ya da kullanım noktası yok', 'hud': 'onaylı HUD korunur', 'tas': '',
}
cik, eski, gorulen = [], [], set()
for x in d:
    yol = x['kaynak']; ad = yol.rsplit('/', 1)[-1]
    kullan = ad in SEC and x.get('hedef_px') and 'KULLANMA' not in x['oyun_kimligi']
    if not kullan:
        eski.append({'kaynak': yol, 'oyun_kimligi': x['oyun_kimligi'], 'neden': NEDEN.get(x['tur'], '')}); continue
    k, kirp = SEC[ad]
    if k in gorulen: sys.exit('çift: ' + k)
    gorulen.add(k)
    if yol not in teslim: sys.exit('teslim listesinde yok: ' + yol)
    r = {'k': 'simge:' + k, 'paket': 'simge', 'kaynak': yol, 'sha256': teslim[yol], 'boyut': [128, 128], 'kalite': 90}
    if kirp: r['kirp'] = [kirp, kirp, 256 - kirp, 256 - kirp]
    cik.append(r)
eksik = {v[0] for v in SEC.values()} - gorulen
if eksik: sys.exit('bulunamadı: ' + ', '.join(sorted(eksik)))
(D / 'kanon/simge.json').write_text(json.dumps(cik, ensure_ascii=False, indent=0) + '\n', 'utf8')
(D / 'esleme/simge_eski_kalan.json').write_text(json.dumps(eski, ensure_ascii=False, indent=1) + '\n', 'utf8')
print(len(cik), 'kanon;', len(eski), 'bağlanmadı')
