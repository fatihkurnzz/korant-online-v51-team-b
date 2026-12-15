#!/usr/bin/env python3
"""48×24 hızlı tanı. Tam piksel ölçümü ve görsel kabul ayrıca yapılır."""
import json
import statistics
import sys
from pathlib import Path

HEDEF, ALT = 0.63, 0.60


def ozet(yollar):
    sonuc = dict(yontem='48×24 üst görsel örneklemesi, yalnız tanı', esik=HEDEF,
                 tolerans_alt=ALT, halk={}, ekran={})
    for yol in yollar:
        ad = yol.stem.lower()
        if ('sancak' in ad) == ('ocak' in ad):
            raise ValueError(f'Halk adı belirsiz: {yol}')
        halk = 'sancak' if 'sancak' in ad else 'ocak'
        if halk in sonuc['halk']:
            raise ValueError(f'Yinelenen halk: {halk}')
        veri = json.loads(yol.read_text(encoding='utf-8-sig'))
        oranlar = []
        hata = bos = 0
        for ekran, boyutlar in veri.items():
            for boy, m in boyutlar.items():
                if not isinstance(m, dict):
                    hata += 1
                    continue
                # Eski çıktıda r4 sayacı durum nesnesiyle eziliyordu.
                sayi = m.get('r4')
                if isinstance(sayi, dict) or sayi is None:
                    sayi = sum(m.get('kategori', {}).values())
                sayilar = [sayi, m.get('eski'), m.get('tuval'), m.get('yok')]
                if any(type(n) is not int or n < 0 for n in sayilar) or sum(sayilar) != 48 * 24:
                    hata += 1
                    continue
                toplam = sayi + m['eski']
                oran = sayi / toplam if toplam else None
                if oran is None:
                    bos += 1
                else:
                    oranlar.append(oran)
                sonuc['ekran'].setdefault(ekran, {})[f'{halk} {boy}'] = dict(
                    kapsama=oran, r4=sayi, eski=m['eski'], tuval=m['tuval'],
                    yok=m['yok'], kategori=m.get('kategori', {}))
        sonuc['halk'][halk] = dict(
            ekran=len(veri), olcum=len(oranlar), olcum_hatasi=hata, olculmedi=bos,
            ortalama=round(statistics.mean(oranlar), 4) if oranlar else None,
            medyan=round(statistics.median(oranlar), 4) if oranlar else None,
            en_yuksek=max(oranlar, default=None),
            esik_ustu=sum(x >= HEDEF for x in oranlar),
            tolerans=sum(ALT <= x < HEDEF for x in oranlar),
            acik=sum(x < ALT for x in oranlar))
    return sonuc


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit('kapsam_ozet.py olcum_sancak.json olcum_ocak.json sonuc.json')
    cik = ozet(map(Path, sys.argv[1:3]))
    Path(sys.argv[3]).write_text(json.dumps(cik, ensure_ascii=False, indent=1), encoding='utf-8')
    print(json.dumps(cik['halk'], ensure_ascii=False))
