#!/usr/bin/env python3
"""Han koşu arşivi (A2-07): ham h_*.json → kosular_tam.jsonl.gz.

Eski satır içi arşivleyici alanları serileşmiş boyuta göre süzüyordu (len(json.dumps(v)) < 300); bu yüzden 58 k4x4 satırında
`kesif` sessizce düştü ve okuyucular onu "Keşif 0" diye saydı. Bu araç:
  * alanları ADIYLA seçer, boyuta bakmaz;
  * zorunlu alan yoksa durur (eksik ≠ sıfır), Keşif rotasında Keşif başlangıcı 0 ise durur;
  * toplu ham günlük taşımamak için yalnız gün gün `days` ve `ledger` dizilerini, adıyla ve belgeli olarak dışarıda bırakır;
  * belirlenimci gzip yazar (mtime=0, sıralı anahtarlar, dosya adına göre sıra).
Kullanım: python3 -I tools/kabul/han/han_arsivle.py <koşu dizini> <çıktı.jsonl.gz>
"""
import glob
import gzip
import io
import json
import os
import sys

ZORUNLU = ('rota', 'path', 'race', 'tier', 'begin', 'end', 'first65', 'paid', 'bronzeDays', 'fights', 'wins', 'kesif', 'han')
UST = ('hanHak', 'seedOffset', 'checks', 'policyCap', 'kural', 'rota')
DISARIDA = ('days', 'ledger')  # gün gün ham diziler; özet araçları ham h_*.json'dan çalışır


class ArsivHatasi(Exception):
    pass


def satir(yol):
    with open(yol, encoding='utf-8') as f:
        j = json.load(f)
    eksik = [k for k in UST if k not in j]
    if eksik:
        raise ArsivHatasi(f'{os.path.basename(yol)}: üst alan yok: {eksik}')
    if len(j.get('rows') or []) != 1:
        raise ArsivHatasi(f'{os.path.basename(yol)}: tek koşu satırı bekleniyordu')
    r = j['rows'][0]
    eksik = [k for k in ZORUNLU if k not in r]
    if eksik:
        raise ArsivHatasi(f'{os.path.basename(yol)}: alan yok (eksik sıfır sayılmaz): {eksik}')
    if not isinstance(r['kesif'], dict):
        raise ArsivHatasi(f'{os.path.basename(yol)}: kesif nesne değil')
    if r['rota'] != 'aktif' and not r['kesif'].get('start'):
        raise ArsivHatasi(f'{os.path.basename(yol)}: Keşif rotası ({r["rota"]}) Keşif başlatmamış')
    bilinmeyen = sorted(set(r) - set(ZORUNLU) - set(DISARIDA))
    if bilinmeyen:
        raise ArsivHatasi(f'{os.path.basename(yol)}: tanımsız alan (arşive alınacak mı kararı gerekir): {bilinmeyen}')
    out = {'kosu': os.path.basename(yol)[2:-5], **{k: j[k] for k in UST if k != 'rota'}, **{k: r[k] for k in ZORUNLU}}
    out['disarida'] = list(DISARIDA)
    return out


def arsivle(dizin):
    dosyalar = sorted(glob.glob(os.path.join(dizin, 'h_*.json')))
    if not dosyalar:
        raise ArsivHatasi('h_*.json bulunamadı')
    satirlar = [satir(f) for f in dosyalar]
    metin = ''.join(json.dumps(x, ensure_ascii=False, sort_keys=True) + '\n' for x in satirlar)
    b = io.BytesIO()
    with gzip.GzipFile(filename='', fileobj=b, mode='wb', compresslevel=9, mtime=0) as g:
        g.write(metin.encode('utf-8'))
    return b.getvalue(), len(satirlar)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    try:
        veri, n = arsivle(sys.argv[1])
    except ArsivHatasi as e:
        sys.exit(f'HATA: {e}')
    with open(sys.argv[2], 'wb') as f:
        f.write(veri)
    print(n)
