#!/usr/bin/env python3
"""Teşhis: çekim / referans / yerel SSIM ısısı üst üste, bir bölgenin yakın görünümü. python3 -I yakin.py <çekim> <sancak|ocak> x0 y0 x1 y1 <çıktı> [ölçek]"""
import sys, os, cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); cur, irk = sys.argv[1], sys.argv[2]; x0, y0, x1, y1 = map(int, sys.argv[3:7]); k = float(sys.argv[8]) if len(sys.argv) > 8 else 2
c = cv2.imread(cur); r = cv2.resize(cv2.imread(os.path.join(D, 'referans', '2737.jpg' if irk == 'sancak' else '2739.jpg')), (c.shape[1], c.shape[0]), interpolation=cv2.INTER_AREA)
a = cv2.cvtColor(c, cv2.COLOR_BGR2GRAY).astype(np.float64); b = cv2.cvtColor(r, cv2.COLOR_BGR2GRAY).astype(np.float64); G = lambda x: cv2.GaussianBlur(x, (11, 11), 1.5)
m1, m2 = G(a), G(b); s1, s2, s12 = G(a * a) - m1 * m1, G(b * b) - m2 * m2, G(a * b) - m1 * m2
m = ((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 * m1 + m2 * m2 + 6.5025) * (s1 + s2 + 58.5225))
h = cv2.applyColorMap((255 * (1 - np.clip(m, 0, 1))).astype(np.uint8), cv2.COLORMAP_INFERNO)
o = np.vstack([x[y0:y1, x0:x1] for x in (c, r, h)]); cv2.imwrite(sys.argv[7], cv2.resize(o, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)); print('bölge SSIM %.2f' % (100 * m[y0:y1, x0:x1].mean()))
