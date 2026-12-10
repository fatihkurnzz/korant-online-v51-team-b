#!/usr/bin/env python3
"""Ogg Opus dosyasının başlığındaki çıkış kazancını (OpusHead "output gain", RFC 7845 §5.1, Q7.8 dB) değiştirir.
Ses paketlerine DOKUNMAZ: yeniden kodlama yoktur, içerik/süre/döngü dikişi bit düzeyinde aynıdır; yalnız ilk Ogg sayfasının
2 baytı ve o sayfanın CRC'si değişir. Kod çözücü (RFC gereği) çıkışı bu kazançla ölçekler → gerçek tepe düşer, kuşak kaybı olmaz.
  python3 -I tools/ses/opus_kazanc.py <girdi.ogg> <cikti.ogg> <dB>      (ör. -2.2; mevcut değerin ÜSTÜNE eklenmez, mutlak yazılır)
  python3 -I tools/ses/opus_kazanc.py <dosya.ogg>                        (yalnız mevcut başlık kazancını yazdırır)
"""
import sys, struct

def crc_tablo():
    T = []
    for i in range(256):
        r = i << 24
        for _ in range(8): r = ((r << 1) ^ 0x04c11db7) & 0xffffffff if r & 0x80000000 else (r << 1) & 0xffffffff
        T.append(r)
    return T
T = crc_tablo()
def ogg_crc(b):
    c = 0
    for x in b: c = ((c << 8) & 0xffffffff) ^ T[((c >> 24) ^ x) & 0xff]
    return c

def ilk_sayfa(d):
    assert d[:4] == b'OggS', 'Ogg değil'
    nseg = d[26]; boy = 27 + nseg + sum(d[27:27 + nseg])
    govde = 27 + nseg
    assert d[govde:govde + 8] == b'OpusHead', 'ilk paket OpusHead değil'
    return boy, govde

def oku(yol):
    d = open(yol, 'rb').read(); boy, g = ilk_sayfa(d)
    return struct.unpack_from('<h', d, g + 16)[0] / 256.0

def yaz(girdi, cikti, db):
    d = bytearray(open(girdi, 'rb').read()); boy, g = ilk_sayfa(d)
    q = round(db * 256); assert -32768 <= q <= 32767
    struct.pack_into('<h', d, g + 16, q)
    d[22:26] = b'\0\0\0\0'
    struct.pack_into('<I', d, 22, ogg_crc(bytes(d[:boy])))
    open(cikti, 'wb').write(d)
    return q / 256.0

if __name__ == '__main__':
    if len(sys.argv) == 2: print(oku(sys.argv[1]))
    else: print('eski', oku(sys.argv[1]), 'dB → yeni', yaz(sys.argv[1], sys.argv[2], float(sys.argv[3])), 'dB')
