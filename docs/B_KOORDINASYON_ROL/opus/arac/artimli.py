#!/usr/bin/env python3
"""B2-01 (Opus) K15 artımlı tur: değişmeyen hücreleri KANITLA devral, kalanını dondurulmuş duel() kopyasıyla (hucre_olc.mjs) yeniden ölç.

Kullanım:
  python3 -I artimli.py plan  <onceki_tablo.mjs> <yeni_tablo.mjs> <onceki_matris_dizini> <tur_dizini>
      → <tur_dizini>/hucre.json (yeniden ölçülecek hücreler), devir.json (devralınan hücre listesi + parmak izi kanıtı),
        kontrol.json (devralınanlardan rastgele %2 örnek: aynı tohumla yeniden ölçülüp bayt eşitliği denetlenecek)
  python3 -I artimli.py birlestir <onceki_matris_dizini> <tur_dizini>
      → <tur_dizini>/L{L}.json (turnuvalar[L] = B + birleşik maçlar), kontrol sonucu (eşit / fark)

Hücre = (L, (a,pa), (b,pb)), a ≠ b, turnuva B sırasında (a,pa) önce; iki katman ve NT tohumu birlikte.
Etkin girdi parmak izi: hücrenin düellosunda duelMultSpec/kurulumFreni'nin okuyabileceği her tablo değeri:
  MEYDAN_UZMAN.S[L] satırı (y, çapalar, X), MEYDAN_UZMAN lim/xlim, MEYDAN_KURULUM.K[L].s ve .d, K[L].z'nin a→b ve b→a vektörleri
  (iki profil × iki katman; olağan kurulum da üyelik payı alabildiği için yol çiftinin BÜTÜN profilleri aynı izle bağlıdır),
  wq/wc/ww/cap. Diğer bütün girdiler turlar arasında sabittir ve ayrıca denetlenir: shared/ (meydan-denge.js hariç) SHA-256,
  hucre_olc.mjs SHA-256 (blok dışı = dondurulmuş 0c24d83), OFF ve NT (tur_dizini/sabit.json). Oto kararı (v92 K12) denge çarpanını
  kullanmaz; bu yüzden tablo yalnız bu çiftin hasarına girer.
"""
import gzip, hashlib, json, os, random, re, sys
import os as _os
SEVIYELER = [int(x) for x in _os.environ['ZSEVIYE'].split(',')] if _os.environ.get('ZSEVIYE') else list(range(12, 66))  # küçük set (varsayılan 54 seviye, davranış aynı)

P = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran']
PROF = ['default', 'alt', 'offense']


def tablo(path):
    s = open(path).read()
    u0 = s.index('export const MEYDAN_UZMAN = {'); k0 = s.index('export const MEYDAN_KURULUM = { K: {')
    uz = {int(m.group(1)): json.loads(m.group(2)) for m in re.finditer(r'\n  (\d+): (\[.*?\]),?(?=\n)', s[u0:k0])}
    ku = {int(m.group(1)): json.loads(m.group(2)) for m in re.finditer(r'\n  (\d+): (\{.*?\}),?(?=\n)', s[k0:])}
    sab = re.search(r'export const MEYDAN_UZMAN = \{ lim: ([0-9.]+), xlim: ([0-9.]+)', s).groups()
    kp = tuple(g for g in re.search(r'\}, wq: ([0-9.]+), wc: ([0-9.]+), ww: ([0-9.]+), cap: ([0-9.]+)(?:, norm: (\d+))? \};', s).groups() if g is not None)  # norm (D-2): yoksa eski parmak izi birebir
    return uz, ku, sab, kp


def iz(T, L, a, b):
    """Tam bağımlılık: duelMultSpec(a,b) ve (b,a) yalnız şunları okur — y_std/y_rare ve çapalar gS/gR (a ve b sütunları), X (a–b çifti,
    iki katman), lim/xlim; kurulumFreni: K[L].s'nin a ve b sütunları (q/c imzaları + silah), d'nin a ve b sütunları, z'nin a→b ve b→a
    değerleri; wq/wc/ww/cap. Başka uzmanlık çiftinin değerleri bu hücrenin hiçbir hesabına girmez."""
    uz, ku, sab, kp = T; R = uz[L]; K = ku[L]; ia, ib = P.index(a), P.index(b)
    if ia > ib: ia, ib = ib, ia
    k = [x for x in range(28)][sum(7 - t for t in range(ia)) + (ib - ia - 1)]
    X = None if len(R) < 5 or R[4] is None else ([R[4][0][k], R[4][1][k]] if not isinstance(R[4][0], (int, float)) else R[4][k])
    sutun = lambda M, c: [r[c] for r in M]
    s_ = [[sutun(K['s'][p], ia), sutun(K['s'][p], ib)] for p in range(3)]
    d_ = [[[K['d'][p][t][ia], K['d'][p][t][ib]] for t in range(2)] for p in range(2)]
    z = K.get('z'); zz = [[[z[p][t][ia * 8 + ib], z[p][t][ib * 8 + ia]] for t in range(2)] for p in range(2)] if z else None
    yy = [[R[r][ia], R[r][ib]] for r in range(4)]
    z2 = K.get('z2')
    if z2 is not None:  # D-2 z2: a→b ve b→a, her rakip sınıfı (yoksa eski parmak izi birebir)
        zz2 = [[[[z2[p][q][t][ia * 8 + ib], z2[p][q][t][ib * 8 + ia]] for t in range(2)] for q in range(3)] for p in range(2)]
        return hashlib.sha256(json.dumps([yy, X, sab, s_, d_, zz, kp, zz2], separators=(',', ':')).encode()).hexdigest()
    return hashlib.sha256(json.dumps([yy, X, sab, s_, d_, zz, kp], separators=(',', ':')).encode()).hexdigest()


def yukle(d, L):
    f = f'{d}/L{L}.json'
    return json.load(gzip.open(f + '.gz') if not os.path.exists(f) else open(f))['turnuvalar'][str(L)]


def plan(onceki, yeni, mdir, tdir):
    A, Bt = tablo(onceki), tablo(yeni); os.makedirs(tdir, exist_ok=True)
    hucre, devir, kontrol = {}, {}, {}
    random.seed(20261204)
    for L in SEVIYELER:
        Bl = [tuple(x) for x in yukle(mdir, L)['B']]
        h, dv = [], []
        for i in range(len(Bl)):
            for j in range(i + 1, len(Bl)):
                a, pa = Bl[i]; b, pb = Bl[j]
                if a == b: continue
                f0, f1 = iz(A, L, a, b), iz(Bt, L, a, b)
                (dv if f0 == f1 else h).append([a, pa, b, pb, f1])
        hucre[L] = [x[:4] for x in h]; devir[L] = dv
        kontrol[L] = [x[:4] for x in random.sample(dv, max(1, len(dv) // 50))] if dv else []
    json.dump(hucre, open(f'{tdir}/hucre.json', 'w')); json.dump(devir, open(f'{tdir}/devir.json', 'w'))
    json.dump(kontrol, open(f'{tdir}/kontrol.json', 'w'))
    n_h = sum(len(v) for v in hucre.values()); n_d = sum(len(v) for v in devir.values())
    print(f'yeniden ölçülecek hücre {n_h} · devralınan {n_d} · eşitlik denetimi örneği {sum(len(v) for v in kontrol.values())}')


def birlestir(mdir, tdir):
    fark = 0; esit = 0
    for L in SEVIYELER:
        t = yukle(mdir, L); Bl = [tuple(x) for x in t['B']]; idx = {b: i for i, b in enumerate(Bl)}
        yeni = json.load(open(f'{tdir}/olc/L{L}.json'))['hucre'][str(L)]
        kont = json.load(open(f'{tdir}/kont/L{L}.json'))['hucre'][str(L)] if os.path.exists(f'{tdir}/kont/L{L}.json') else []
        cv = lambda m: {'i': idx[(m['a'], m['pa'])], 'j': idx[(m['b'], m['pb'])], **{k: m[k] for k in ('stratum', 'n', 'swap', 'fs', 'seed', 'winner', 'turns')}}
        yeni = [cv(m) for m in yeni]; olculen = {(m['i'], m['j']) for m in yeni}
        devir = [m for m in t['matches'] if (m['i'], m['j']) not in olculen]
        key = lambda m: (m['i'], m['j'], m['stratum'], m['n'], m['swap'], m['fs'])
        eski_k = {key(m): m for m in t['matches']}
        for m in map(cv, kont):
            o = eski_k.get(key(m)); ok = o is not None and all(o[k] == m[k] for k in ('seed', 'winner', 'turns'))
            esit += ok; fark += not ok
        os.makedirs(f'{tdir}/mat', exist_ok=True)
        json.dump({'turnuvalar': {str(L): {'B': t['B'], 'matches': devir + yeni}}}, open(f'{tdir}/mat/L{L}.json', 'w'))
    json.dump({'kontrol_mac_esit': esit, 'kontrol_mac_fark': fark}, open(f'{tdir}/kontrol_sonuc.json', 'w'))
    print(f'eşitlik denetimi: {esit} maç eşit, {fark} fark')
    if fark: sys.exit(2)


if __name__ == '__main__':
    if sys.argv[1] == 'plan': plan(*sys.argv[2:6])
    else: birlestir(*sys.argv[2:4])
