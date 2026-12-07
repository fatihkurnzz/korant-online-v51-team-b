#!/usr/bin/env python3
"""H1 bağımsız kabul yolunun SENTETİK pozitif uçtan uca testi (P2-H). Gerçek gizli tohum KULLANMAZ.

Yalnız test için: geçerli HEAD'den ayrı bir çalışma ağacı açılır; içindeki tanim.json küçültülür (16 blok × 1 yörünge: sur, kademe 0,
halk takası 0) ve `snapshot_savas.resmi` sentetik olarak 3 yapılır; bu ağaçta yerel, dalsız bir "SENTETİK" commit atılır ve ağaç
salt okunur yapılır. Ardından dört katman kurulur: aday manifesti (ağaç dışı), gizli paket (AÇIK sentetik tohumlar), aday dışı taahhüt
kaydı (ayrı geçici dizin, SHA'sı koşudan önce hesaplanır) ve kabul kipinde tam akış koşulur. Beklenen: koşu biter, doğrulayıcı geçerli,
`hesaplama_tamam = true`, `kabul_kaniti` yalnız Kapı 1 ve XP geçerse true (F4), gizli paket çıktı dizinine kopyalanmaz, dışarı özeti tohum içermez; gizli paket olmadan doğrulama
GEÇERSİZ; kesinti sonrası aynı komutla devam eşit bilimsel çıktı verir.
Sentetik tohumlar AÇIKTIR (TOHUM_KAYDI'nda acik_deneme_yanmis); hiçbir gerçek kabul sayılmaz. Ana çalışma ağacı ve dal değişmez.
  python3 tools/kabul/h1/sentetik_kabul_test.py --calisma <boş dizin (git deposu dışında)>
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import signal
import stat
import subprocess
import sys
import time

DEPO = Path(__file__).resolve().parents[3]
TOHUM = {'ekonomi_tohumlari': [4_100_000_001 + 2_000_000 * i for i in range(16)], 'baskin_tohumu': 4_150_000_001,
         'ortak_ornekler': {'r28_seed': 4_160_000_000, 'r29_seed': 4_170_000_000}}
SONUC = []


def kaydet(ad, ok, ayrinti=''):
    SONUC.append({'test': ad, 'gecti': bool(ok), 'ayrinti': str(ayrinti)[:300]})
    print(json.dumps(SONUC[-1], ensure_ascii=False), flush=True)


def sh(*k, **o):
    return subprocess.run(k, capture_output=True, text=True, **o)


def salt_okunur(kok, ac):
    for d, _, fs in os.walk(kok):
        if '/.git' in d:
            continue
        for f in fs:
            p = Path(d) / f
            m = p.stat().st_mode
            p.chmod((m | stat.S_IWUSR) if ac else (m & ~0o222))


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('--calisma', type=Path, required=True)
    a.add_argument('--jobs', type=int, default=min(4, os.cpu_count() or 2))
    o = a.parse_args()
    W = o.calisma.resolve(); W.mkdir(parents=True, exist_ok=True)
    assert not any((u / '.git').exists() for u in [W, *W.parents]), 'çalışma dizini git deposu dışında olmalı'
    if sh('git', 'status', '--porcelain', '--untracked-files=all', cwd=DEPO).stdout.strip():
        sys.exit('ana çalışma ağacı temiz olmalı (test HEAD koduyla koşar)')
    wt = W / 'aday'
    sh('git', 'worktree', 'add', '-q', '--detach', str(wt), 'HEAD', cwd=DEPO, check=True)
    try:
        t = json.loads((wt / 'tools/kabul/h1/tanim.json').read_text())
        t.update(uzmanliklar=['sur'], kademeler=[0], halk_takasi=[0])
        t['snapshot_savas'].update(resmi=3, prova_degeri=3, durum='SENTETIK_TEST')
        (wt / 'tools/kabul/h1/tanim.json').write_text(json.dumps(t, ensure_ascii=False, indent=1) + '\n')
        env = {**os.environ, 'GIT_AUTHOR_NAME': 'sentetik', 'GIT_AUTHOR_EMAIL': 'sentetik@yerel', 'GIT_COMMITTER_NAME': 'sentetik',
               'GIT_COMMITTER_EMAIL': 'sentetik@yerel'}
        sh('git', 'commit', '-qam', 'SENTETİK — yalnız H1 kabul yolu testi (yayımlanmaz)', cwd=wt, env=env, check=True)
        aday = sh('git', 'rev-parse', 'HEAD', cwd=wt).stdout.strip()
        H = wt / 'tools/kabul/h1'
        man = W / 'aday_manifest.json'
        man.write_text(sh(sys.executable, str(H / 'manifest_yap.py'), '--kip', 'bagimsiz_kabul', '--snapshot-savas', '3', check=True).stdout)
        (W / 'tohum.json').write_text(json.dumps(TOHUM))
        paket = W / 'muhafiz' / 'gizli_paket.json'
        paket.parent.mkdir()
        paket.write_text(sh(sys.executable, str(H / 'girdi_yap.py'), '--manifest', str(man), '--tohumlar', str(W / 'tohum.json'),
                            '--not', 'SENTETİK açık tohumlar', check=True).stdout)
        taahhut = hashlib.sha256(paket.read_bytes()).hexdigest()
        kayit = W / 'muhafiz' / 'taahhut_kaydi.json'
        ksha = sh(sys.executable, str(H / 'taahhut_kaydi_yap.py'), '--kayit', str(kayit), '--taahhut', taahhut, '--manifest', str(man),
                  '--yetkili', 'sentetik-muhafiz', '--tarih', '2026-12-06T00:00:00+00:00', check=True).stdout.strip()
        salt_okunur(wt, False)
        cikti = W / 'kosu'
        komut = [sys.executable, str(H / 'h1_kos.py'), str(cikti), '--kip', 'bagimsiz_kabul', '--manifest', str(man), '--girdi', str(paket),
                 '--taahhut', taahhut, '--taahhut-kaydi', str(kayit), '--taahhut-kaydi-sha', ksha, '--jobs', str(o.jobs)]
        # kesinti: ilk yörüngeler tamamlanınca süreç grubu öldürülür, sonra aynı komutla devam
        pr = subprocess.Popen(komut, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        while not (cikti / 'yorunge').is_dir() or not any((cikti / 'yorunge').glob('b*/tamam.json')):
            time.sleep(0.5)
            if pr.poll() is not None:
                break
        erken = pr.poll()
        try:
            os.killpg(pr.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        pr.wait()
        kaydet('sentetik_kesinti_kosu_sirasinda', erken is None, {'erken_cikis_rc': erken})
        r = sh(*komut)
        durum = json.loads(r.stdout.strip().splitlines()[-1]) if r.stdout.strip() else {'stderr': r.stderr[-400:]}
        kaydet('sentetik_kabul_kosu_bitti_ve_gecerli', r.returncode == 0 and durum.get('kosu_bitti') and durum.get('altyapi_gecerli'), durum)
        analiz = json.loads((cikti / 'analiz.json').read_text())
        kapilar = bool(analiz.get('kapi1', {}).get('gecti') and analiz.get('xp', {}).get('gecti'))
        # F4: hesaplama tamam ≠ kabul; kabul kanıtı yalnız bütün bağlayıcı kapılar geçerse
        kaydet('sentetik_hesaplama_tamam', durum.get('hesaplama_tamam') is True and analiz.get('hesaplama_tamam') is True)
        kaydet('sentetik_kabul_kaniti_kapilara_bagli', durum.get('kabul_kaniti') is kapilar and analiz.get('kabul_kaniti') is kapilar
               and durum.get('sinif') == 'bağımsız kabul koşusu', {'kapi1': analiz.get('kapi1', {}).get('gecti'), 'xp': analiz.get('xp', {}).get('gecti'),
                                                                 'kabul_kaniti': durum.get('kabul_kaniti')})
        isletim = (cikti / 'isletim.jsonl').read_text()
        kaydet('sentetik_kesinti_devam', 'yarim_deneme_silindi' in isletim or durum.get('yorunge', {}).get('yeniden_kullanildi', 0) >= 1,
               durum.get('yorunge'))
        kaydet('gizli_paket_ciktida_yok', not (cikti / 'girdi.json').exists() and (cikti / 'aday_manifest.json').exists()
               and (cikti / 'taahhut_kaydi.json').exists())
        disari = (cikti / 'ozet_disari.json').read_text()
        kaydet('disari_ozet_tohum_icermez', not any(str(x) in disari for x in [*TOHUM['ekonomi_tohumlari'], TOHUM['baskin_tohumu']]))
        dg = [sys.executable, str(H / 'h1_dogrula.py'), str(cikti), '--kaynak', str(wt), '--iddia', 'bagimsiz_kabul']
        r1 = sh(*dg, '--girdi', str(paket))
        o1 = json.loads(r1.stdout)
        kaydet('dogrulayici_gizli_paketle_gecerli', r1.returncode == 0 and o1['altyapi_gecerli'] and o1['kabul_kaniti'] is kapilar, r1.stdout[-300:])
        r2 = sh(*dg)
        kaydet('dogrulayici_gizli_paketsiz_gecersiz', r2.returncode == 1, r2.stdout[-200:])
        kaydet('aday_commit_ayri', aday != sh('git', 'rev-parse', 'HEAD', cwd=DEPO).stdout.strip()
               and sh('git', 'status', '--porcelain', cwd=DEPO).stdout.strip() == '')
        bilim = {str(p.relative_to(cikti)): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(cikti.glob('yorunge/*/*'))
                 if p.name in ('ekonomi.json', 'anlik.jsonl.gz', 'baskin.jsonl')}
        (W / 'sentetik_bilimsel_sha256.json').write_text(json.dumps(bilim, indent=1))
    finally:
        salt_okunur(wt, True)
        sh('git', 'worktree', 'remove', '--force', str(wt), cwd=DEPO)
    ozet = {'toplam': len(SONUC), 'gecti': sum(x['gecti'] for x in SONUC), 'kalan': [x['test'] for x in SONUC if not x['gecti']]}
    (W / 'sentetik_sonuc.json').write_text(json.dumps({'ozet': ozet, 'testler': SONUC, 'aday_sentetik': aday}, ensure_ascii=False, indent=1))
    print(json.dumps(ozet, ensure_ascii=False))
    return 0 if not ozet['kalan'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
