#!/usr/bin/env python3
"""Teşhis: her HUD parçasının/yazısının referansa göre kayması (referans pikseli) ve o kutudaki yerel SSIM. Puanı değiştirmez.
python3 -I tools/hud11/hizala.py <çekim.png> <kutu.json> <sancak|ocak>"""
import sys, os, json, cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); c = cv2.imread(sys.argv[1]); K = json.load(open(sys.argv[2])); irk = sys.argv[3]
r = cv2.resize(cv2.imread(os.path.join(D, 'referans', '2737.jpg' if irk == 'sancak' else '2739.jpg')), (c.shape[1], c.shape[0]), interpolation=cv2.INTER_AREA)
a = cv2.cvtColor(c, cv2.COLOR_BGR2GRAY).astype(np.float32); b = cv2.cvtColor(r, cv2.COLOR_BGR2GRAY).astype(np.float32); G = lambda x: cv2.GaussianBlur(x.astype(np.float64), (11, 11), 1.5)
m1, m2 = G(a), G(b); s1, s2, s12 = G(a * a) - m1 * m1, G(b * b) - m2 * m2, G(a * b) - m1 * m2
m = ((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 * m1 + m2 * m2 + 6.5025) * (s1 + s2 + 58.5225)); k = c.shape[1] / 1536; P = 10
for e in K:
    x0, y0, x1, y1 = int(max(0, e['x'] - 2)), int(max(0, e['y'] - 2)), int(min(c.shape[1], e['x'] + e['w'] + 2)), int(min(c.shape[0], e['y'] + e['h'] + 2))
    if x1 - x0 < 6 or y1 - y0 < 6: continue
    t = a[y0:y1, x0:x1]; X0, Y0, X1, Y1 = max(0, x0 - P), max(0, y0 - P), min(c.shape[1], x1 + P), min(c.shape[0], y1 + P)
    res = cv2.matchTemplate(b[Y0:Y1, X0:X1], t, cv2.TM_CCOEFF_NORMED); _, mx, _, loc = cv2.minMaxLoc(res)
    dx, dy = (X0 + loc[0] - x0) / k, (Y0 + loc[1] - y0) / k
    print(f"{e['ad'][:34]:34s} ssim={100 * m[y0:y1, x0:x1].mean():5.1f} kay=({dx:+5.1f},{dy:+5.1f}) ilinti={mx:.2f} kutu=({e['x'] / k:.0f},{e['y'] / k:.0f},{e['w'] / k:.0f}x{e['h'] / k:.0f})")
