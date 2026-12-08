#!/usr/bin/env python3
"""Bir meydan-denge.js dosyasının VERİ bloklarını (MEYDAN_DENGE.T, MEYDAN_UZMAN.S, MEYDAN_KURULUM.K) başka bir meydan-denge.js'in
KODUNA aktarır; isteğe bağlı --norm 0|1 MEYDAN_KURULUM şema bayrağını yazar (kurulumFreniNorm, D-2 07.12.2026).
  python3 -I tools/denge/tablo_aktar.py <veri_kaynagi.js> <kod_kaynagi.js> <cikti.js> [--norm 1]"""
import sys, re
a = sys.argv[1:]; norm = None
if '--norm' in a: i = a.index('--norm'); norm = a[i + 1]; a = a[:i] + a[i + 2:]
veri, kod, cikti = (open(a[0]).read(), open(a[1]).read(), a[2])
def blok(s, bas, son):
    i = s.index(bas); j = s.index(son, i); return i, j
for bas, son in (('export const MEYDAN_DENGE = { lim: 0.8, T: {', '\n} };'), ('export const MEYDAN_UZMAN = ', '\n} };'), ('export const MEYDAN_KURULUM = { K: {', '}, wq:')):
    i, j = blok(veri, bas, son); k0, k1 = blok(kod, bas, son); kod = kod[:k0] + veri[i:j] + kod[k1:]
i = kod.index('}, wq:', kod.index('export const MEYDAN_KURULUM')); e = kod.index('};', i)
kuyruk = re.sub(r', norm: \d+', '', kod[i:e])
if norm is not None and norm != '0': kuyruk = kuyruk.rstrip() + f', norm: {int(norm)} '
kod = kod[:i] + kuyruk + kod[e:]
open(cikti, 'w').write(kod)
