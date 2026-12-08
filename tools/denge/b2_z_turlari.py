#!/usr/bin/env python3
"""B2 R29 Tur 4 — K15 çift bazlı z freninin v93 + kit v2 kökünde artımlı yeniden ölçümü (Opus K15 yöntem 2 hattı, değiştirilmeden).

  python3 tools/denge/b2_z_turlari.py <calisma> --t0 <T2.js> --m0 <tam_matris_dizini> --off 760000000 [--tur 8 --jobs 4]
Her tur k: cift_fren2.py T(k-1) M(k-1) → T(k) (yalnız MEYDAN_KURULUM.K[L].z değişir; MEYDAN_UZMAN ve {s,d} T2 ile birebir — denetlenir);
artimli.py plan → değişen hücreler + %2 eşitlik örneği; hucre_olc.mjs (dondurulmuş duel) ile ölçüm; artimli.py birlestir → M(k).
Durma: V×V sert hücre (güncelleme öncesi) iki tur üst üste düşmezse ya da --tur sınırı. Kaldığı yerden sürer (tur dizinleri).
Kurallar (kaynakta sabit, değiştirilmez): cap 0,2; motor toplam freni [−cap, 0]; olağan kurulum frenlenmez; zayıf kurulum güçlendirilmez.
"""
import argparse, json, re, shutil, subprocess, sys, hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ARAC = ROOT / 'docs/B_KOORDINASYON_ROL/opus/arac'


def sabit_kisim(p):
    """Tablonun z dışındaki her şeyi: MEYDAN_UZMAN bloğu + K satırlarının s/d alanları + wq/wc/ww/cap ve kod."""
    s = Path(p).read_text(); k0 = s.index('export const MEYDAN_KURULUM = { K: {')
    def zsiz(m):
        r = json.loads(m.group(2)); r.pop('z', None); r.pop('z2', None); return '\n  ' + m.group(1) + ': ' + json.dumps(r, separators=(',', ':'), sort_keys=True)
    return s[:k0] + re.sub(r'\n  (\d+): (\{.*?\}),?(?=\n)', zsiz, s[k0:])


def kok(calisma, ad, tablo):
    k = calisma / f'kok_{ad}' / 'oyun-son'
    if not (k / 'shared/meydan-denge.js').exists():
        shutil.copytree(ROOT / 'oyun-son/shared', k / 'shared', dirs_exist_ok=True)
        shutil.copyfile(tablo, k / 'shared/meydan-denge.js')
    assert hashlib.sha256((k / 'shared/meydan-denge.js').read_bytes()).digest() == hashlib.sha256(Path(tablo).read_bytes()).digest()
    return k


def sh(*a):
    r = subprocess.run([str(x) for x in a], capture_output=True, text=True)
    if r.returncode: sys.exit(f'HATA {a}\n{r.stdout}\n{r.stderr}')
    return r.stdout


def main():
    p = argparse.ArgumentParser(); p.add_argument('calisma', type=Path); p.add_argument('--t0', type=Path, required=True)
    p.add_argument('--m0', type=Path, required=True); p.add_argument('--off', type=int, required=True)
    p.add_argument('--tur', type=int, default=8); p.add_argument('--fren', default='cift_fren2.py', help='z güncelleyici (cift_fren3.py = D-2 z2)'); p.add_argument('--jobs', type=int, default=4)
    a = p.parse_args(); c = a.calisma.resolve(); c.mkdir(parents=True, exist_ok=True)
    sabit0 = sabit_kisim(a.t0)
    kayit_f = c / 'turlar.json'; kayit = json.loads(kayit_f.read_text()) if kayit_f.exists() else []
    T, M = a.t0.resolve(), a.m0.resolve()
    for k in range(1, a.tur + 1):
        d = c / f'tur{k}'; d.mkdir(exist_ok=True); Tk = d / f'T4_{k}.js'
        if not (d / 'bitti.json').exists():
            out = sh('python3', '-I', ARAC / a.fren, T, M, Tk, d / 'rapor.json')
            assert sabit_kisim(Tk) == sabit0, 'z dışı tablo değişti'
            sh('python3', '-I', ARAC / 'artimli.py', 'plan', T, Tk, M, d)
            kk = kok(c, f'tur{k}', Tk)
            sh('python3', ROOT / 'tools/denge/b2_hucre.py', kk, d / 'hucre.json', d / 'olc', '--off', a.off, '--jobs', a.jobs)
            sh('python3', ROOT / 'tools/denge/b2_hucre.py', kk, d / 'kontrol.json', d / 'kont', '--off', a.off, '--jobs', a.jobs)
            birl = sh('python3', '-I', ARAC / 'artimli.py', 'birlestir', M, d)
            r = json.loads((d / 'rapor.json').read_text()); h = json.loads((d / 'hucre.json').read_text())
            ks = json.loads((d / 'kontrol_sonuc.json').read_text())
            rec = {'tur': k, 'girdi_tablo': str(T), 'tablo': str(Tk), 'tablo_sha256': hashlib.sha256(Tk.read_bytes()).hexdigest(),
                   'sert_vxv_once': r['sert_hucre_once'], 'fren': r['fren'], 'geri': r['geri'],
                   'olculen_hucre': sum(len(v) for v in h.values()), **ks, 'cift_fren2': out.strip(), 'birlestir': birl.strip()}
            (d / 'bitti.json').write_text(json.dumps(rec, ensure_ascii=False, indent=1))
            kayit = [x for x in kayit if x['tur'] != k] + [rec]; kayit_f.write_text(json.dumps(kayit, ensure_ascii=False, indent=1))
            print(json.dumps(rec, ensure_ascii=False), flush=True)
        rec = json.loads((d / 'bitti.json').read_text())
        T, M = Tk, d / 'mat'
        s = [x['sert_vxv_once'] for x in sorted(kayit, key=lambda x: x['tur'])]
        if len(s) >= 3 and s[-1] >= s[-2] >= s[-3]:
            print('iki tur ilerleme yok → dur'); break
    # Son matristen ölçülen V×V sert (güncelleme uygulanmamış hâli = son tablonun ölçümü) için bir rapor daha
    sh('python3', '-I', ARAC / a.fren, T, M, c / 'son_kontrol.js', c / 'son_rapor.json')
    print(json.dumps({'son_tablo': str(T), 'son_sert_vxv': json.loads((c / 'son_rapor.json').read_text())['sert_hucre_once']}))


if __name__ == '__main__':
    main()
