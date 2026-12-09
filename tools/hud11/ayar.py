#!/usr/bin/env python3
"""V51 HUD v11 — yazı ayarı: her yazının yazı tipi / boyut / en / konum / kalınlık / harf aralığı adaylarını CANLI OYUNDA dener,
referans kutusundaki yerel SSIM'i en yükselten değeri seçer (koordinat inişi). Referans ekrana basılmaz; yalnız ölçülür.
python3 -I tools/hud11/ayar.py <sancak|ocak> <çıktı.json> <geçici dizin> [avatar.png]"""
import sys, os, json, subprocess, cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); irk, cikti, tmp = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(tmp, exist_ok=True)
ref = cv2.cvtColor(cv2.resize(cv2.imread(os.path.join(D, 'referans', '2737.jpg' if irk == 'sancak' else '2739.jpg')), (1334, 750), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float64)
ET = ['anvil', 'mine', 'han', 'zaferAniti', 'monument', 'portal', 'iksir', 'karaborsa', 'wheel', 'ahir']
KEYS = ['lv', 'ad', 'gucl', 'guc', 'avn', 'prem', 'menut', 'suret', 'akcet', 'enerjit', 'yakutt', 'saat', 'havat'] + ['navt-' + k for k in ('karakter', 'canta', 'ansiklopedi', 'gorev', 'klan', 'kervan')] + ['savast', 'denemet', 'sohbet', 'sekme1', 'sekme2', 'sekme3', 'sekme4'] + ['et-' + e for e in ET]
env = dict(os.environ, NODE_PATH='/opt/korant-tools/node_modules:/opt/node22/lib/node_modules')
pr = subprocess.Popen(['node', os.path.join(D, 'ayar.js'), irk] + [a for a in sys.argv[4:5] if a != 'sabit'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env=env, cwd=os.path.join(D, '..', '..'))
def oku():
    while True:
        l = pr.stdout.readline()
        if not l: raise SystemExit('sunucu kapandı')
        l = l.strip()
        if l == 'HAZIR' or l == 'OK' or l.startswith('K'): return l
def yolla(o): pr.stdin.write(json.dumps(o) + '\n'); pr.stdin.flush(); return oku()
oku(); ADAY = os.path.join(D, '..', '..', 'oyun-son', 'fonts', 'aday', 'aday.css')  # aday yazı tipleri yalnız deney içindir; depoda/yayında yok → 'sabit' kipi
if os.path.exists(ADAY): yolla({'op': 'css', 'css': open(ADAY).read()})
elif 'sabit' not in sys.argv: sys.argv.append('sabit')
K0 = json.loads(yolla({'op': 'kutu', 'ks': KEYS})[1:]); KEYS = [k for k in KEYS if k in K0]
P = 14
PEN = {k: (max(0, int(v['x']) - P), max(0, int(v['y']) - 9), min(1334, int(v['x'] + v['w']) + P), min(750, int(v['y'] + v['h']) + 9)) for k, v in K0.items()}
G = lambda x: cv2.GaussianBlur(x, (11, 11), 1.5)
def puan(png):
    c = cv2.cvtColor(cv2.imread(png), cv2.COLOR_BGR2GRAY).astype(np.float64); o = {}
    for k in KEYS:
        x0, y0, x1, y1 = PEN[k]; X0, Y0, X1, Y1 = max(0, x0 - 8), max(0, y0 - 8), min(1334, x1 + 8), min(750, y1 + 8)
        a, b = c[Y0:Y1, X0:X1], ref[Y0:Y1, X0:X1]; m1, m2 = G(a), G(b); s1, s2, s12 = G(a * a) - m1 * m1, G(b * b) - m2 * m2, G(a * b) - m1 * m2
        m = ((2 * m1 * m2 + 6.5025) * (2 * s12 + 58.5225)) / ((m1 * m1 + m2 * m2 + 6.5025) * (s1 + s2 + 58.5225))
        o[k] = float(m[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0].mean())
    return o
mut = lambda k: not (k == 'sohbet' or k.startswith('sekme') or k.startswith('et-'))  # .k11t: --x/--y mutlak; ötekilerde göreli kayma
DUR = {k: {'ff': None, 'fs': K0[k]['fs'] or (22 if k == 'sohbet' else 20.5 if k.startswith('sekme') else (21 if irk == 'ocak' else 24)), 'sx': 1.0, 'x': K0[k]['vx'] if mut(k) else 0.0, 'y': K0[k]['vy'] if mut(k) else 0.0, 'fw': K0[k]['fw'], 'ls': (.4 if k.startswith('et-') and irk == 'sancak' else 0.0)} for k in KEYS}
ILK = {k: dict(v) for k, v in DUR.items()}
def css(d, k=''): X, Y = ('--tx', '--ty') if k.startswith('sekme') else ('--x', '--y'); return {**({'--ff': d['ff']} if d['ff'] else {}), '--fs': f"{d['fs']:.2f}", '--sx': f"{d['sx']:.3f}", X: f"{d['x']:.2f}", Y: f"{d['y']:.2f}", '--fw': f"{int(d['fw'])}", '--ls': f"{d['ls']:.2f}"}
n = [0]
def dene(deg):  # deg: {anahtar: {param: değer}} → puanlar
    yolla({'op': 'set', 'v': {k: css({**DUR[k], **deg.get(k, {})}, k) for k in KEYS}}); n[0] += 1; f = os.path.join(tmp, 'a.png'); yolla({'op': 'cek', 'out': f}); return puan(f)
taban = dene({}); print('başlangıç ortalama %.2f' % (100 * np.mean(list(taban.values()))), flush=True)
SERIF = ['gelasio', 'eb-garamond', 'cormorant-garamond', 'crimson-pro', 'spectral', 'lora', 'pt-serif', 'libre-baskerville', 'alegreya', 'merriweather', 'noto-serif', 'libre-caslon-text', 'cardo', 'vollkorn']
SANS = ['roboto', 'roboto-condensed', 'open-sans']
AD = [None] + ['"A-%s"' % f for f in SERIF + SANS]
SABIT = 'sabit' in sys.argv
if not SABIT:
    # 1) yazı tipi × boyut
    T = {k: {} for k in KEYS}
    for ff in AD:
        for q in (.86, .93, 1.0, 1.07, 1.14):
            r = dene({k: {'ff': ff, 'fs': DUR[k]['fs'] * q} for k in KEYS})
            for k in KEYS: T[k][ff] = max(T[k].get(ff, -1), r[k])
    top = {ff: float(np.mean([T[k][ff] for k in KEYS])) for ff in AD}
    print('yazı tipi ortalamaları:', json.dumps({str(a): round(100 * b, 2) for a, b in sorted(top.items(), key=lambda x: -x[1])}), flush=True)
    serifler = [None] + ['"A-%s"' % f for f in SERIF]; sansl = ['"A-%s"' % f for f in SANS]
    eniyiS = max(serifler, key=lambda f: top[f]); eniyiN = max(sansl, key=lambda f: top[f])
    for k in KEYS:
        DUR[k]['ff'] = eniyiS if (irk == 'sancak' or T[k][eniyiS] >= T[k][eniyiN] - .004) else eniyiN
    print('seçilen:', eniyiS, eniyiN, {k: DUR[k]['ff'] for k in KEYS if DUR[k]['ff'] != eniyiS}, flush=True)
else: eniyiS = eniyiN = None
# 2) koordinat inişi
def tur(param, adaylar, gore=False):
    en = dene({}); sec = {k: DUR[k][param] for k in KEYS}
    for a in adaylar:
        r = dene({k: {param: (DUR[k][param] * a if gore == 'carp' else DUR[k][param] + a if gore == 'ekle' else a)} for k in KEYS})
        for k in KEYS:
            if r[k] > en[k] + 1e-5: en[k] = r[k]; sec[k] = (DUR[k][param] * a if gore == 'carp' else DUR[k][param] + a if gore == 'ekle' else a)
    for k in KEYS:  # sınır: yazı kendi kutusundan kaçamaz (konum ±7 px, boyut ±%22, en .88–1.12, aralık ±1.2)
        v = sec[k]; b = ILK[k][param]
        if param in ('x', 'y'): v = min(b + 7, max(b - 7, v))
        elif param == 'fs': v = min(b * 1.22, max(b * .78, v))
        elif param == 'sx': v = min(1.12, max(.88, v))
        elif param == 'ls': v = min(b + 1.2, max(b - 1.2, v))
        DUR[k][param] = v
    print(f'{param}: ortalama {100 * np.mean(list(en.values())):.2f}', flush=True)
for gec in range(3):
    tur('x', [-6, -4, -3, -2, -1, 1, 2, 3, 4, 6] if gec == 0 else [-1.5, -1, -.5, .5, 1, 1.5], 'ekle')
    tur('y', [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5] if gec == 0 else [-1.5, -1, -.5, .5, 1, 1.5], 'ekle')
    tur('fs', [.84, .88, .92, .96, 1.04, 1.08, 1.12, 1.16] if gec == 0 else [.96, .98, 1.02, 1.04], 'carp')
    tur('sx', [.82, .86, .9, .94, .97, 1.03, 1.06, 1.1, 1.15] if gec == 0 else [.96, .98, 1.02, 1.04], 'carp')
    tur('fw', [400, 500, 600, 700])
    tur('ls', [-1, -.6, -.3, .3, .6, 1] if gec == 0 else [-.2, -.1, .1, .2], 'ekle')
son = dene({}); print('son ortalama %.2f (%d çekim)' % (100 * np.mean(list(son.values())), n[0]), flush=True)
json.dump({'irk': irk, 'serif': eniyiS, 'sans': eniyiN, 'yazi': DUR, 'puan': {k: round(100 * son[k], 2) for k in KEYS}, 'ilk': {k: round(100 * taban[k], 2) for k in KEYS}}, open(cikti, 'w'), indent=1, ensure_ascii=False)
yolla({'op': 'cek', 'out': os.path.join(tmp, 'son.png')}); pr.stdin.write('{"op":"bitir"}\n'); pr.stdin.flush()
