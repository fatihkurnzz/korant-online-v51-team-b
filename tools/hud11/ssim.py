#!/usr/bin/env python3
"""V51 HUD v11 — canlı oyun çekimini onaylı referansla ölçer. Yöntem ve 7 sabit bölge teslim paketinin measure_fidelity.py dosyasıdır
(bu dizindeki kopya bayt bayt aynıdır; maske yok, referans özgün). Kullanım:
  python3 -I tools/hud11/ssim.py <sancak.png> <ocak.png> [çıktı.json] [--isi <dizin>]
--isi: bölge başına yerel SSIM ısı haritası (yalnız teşhis; puanı değiştirmez)."""
import json, sys, os, importlib.util
import cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('mf', os.path.join(D, 'measure_fidelity.py')); mf = importlib.util.module_from_spec(sp); sp.loader.exec_module(mf)
REF = {'sancak': os.path.join(D, 'referans', '2737.jpg'), 'ocak': os.path.join(D, 'referans', '2739.jpg')}

def isi(cur, ref, yol):
    c = cv2.imread(cur); r = cv2.resize(cv2.imread(ref), (c.shape[1], c.shape[0]), interpolation=cv2.INTER_AREA)
    a = cv2.cvtColor(c, cv2.COLOR_BGR2GRAY).astype(np.float64); b = cv2.cvtColor(r, cv2.COLOR_BGR2GRAY).astype(np.float64)
    C1, C2 = 6.5025, 58.5225; G = lambda x: cv2.GaussianBlur(x, (11, 11), 1.5)
    m1, m2 = G(a), G(b); s1, s2, s12 = G(a * a) - m1 * m1, G(b * b) - m2 * m2, G(a * b) - m1 * m2
    m = ((2 * m1 * m2 + C1) * (2 * s12 + C2)) / ((m1 * m1 + m2 * m2 + C1) * (s1 + s2 + C2))
    h = cv2.applyColorMap((255 * (1 - np.clip(m, 0, 1))).astype(np.uint8), cv2.COLORMAP_INFERNO)
    cv2.imwrite(yol, np.vstack([c, r, h]))

def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; isd = sys.argv[sys.argv.index('--isi') + 1] if '--isi' in sys.argv else None
    if isd: a = [x for x in a if x != isd]
    out = {}
    for irk, yol in zip(('sancak', 'ocak'), a[:2]):
        if not os.path.exists(yol): continue
        d = out[irk] = mf.measure_pair(yol, REF[irk])
        print(f"{irk.upper():7s} TAM EKRAN: SSIM={d['ssim_pct']:.2f}  PixSim={d['pixel_similarity_pct']:.2f}  MAE={d['mae']:.2f}")
        for k, v in d['regions'].items(): print(f"  [{'OK' if v['ssim_pct'] >= 90 else '--'}] {k:28s} SSIM={v['ssim_pct']:6.2f}  PixSim={v['pixel_similarity_pct']:6.2f}")
        if isd: os.makedirs(isd, exist_ok=True); isi(yol, REF[irk], os.path.join(isd, f'isi_{irk}.png'))
    if len(a) > 2: json.dump(out, open(a[2], 'w'), indent=2)
main()
