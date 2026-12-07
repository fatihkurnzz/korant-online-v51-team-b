#!/usr/bin/env python3
"""H1 altyapısı negatif testleri ve kesinti/devam eşitliği (REV02 §5 "Zorunlu açık prova ve negatif testler").

  python3 tools/kabul/h1/negatif_test.py [--calisma DİZİN] [--prova PROVA_DİZİNİ]

Küçük geliştirici koşuları (açık geliştirici tohumları, alt küme) üretir; kopyalar üzerinde tahrifat yapar ve
koşucunun/doğrulayıcının beklendiği gibi RET/GEÇERSİZ verdiğini denetler. --prova verilirse tam 1.024 yörüngelik
açık prova dizininde de (sabit bağlantılı kopya üzerinde) kapsam/karma tahrifatları denenir.
Her test JSON satırı basar; sonda özet. Çıkış 0 = bütün negatif testler beklendiği gibi.
"""
import argparse
import copy
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

H1 = Path(__file__).resolve().parent
sys.path.insert(0, str(H1))
import h1_kos  # noqa: E402
import h1_dogrula  # noqa: E402
from ortak import BILIMSEL, DEPO, etkin_girdiler, kanonik, kosucu_kimligi, sha_bayt, sha_dosya  # noqa: E402

TOHUM = {'ekonomi_tohumlari': [860_000_001 + 2_000_000 * i for i in range(16)], 'baskin_tohumu': 897_000_001}
ALT = ['b00-sur-0-0', 'b01-nisanci-2-1', 'b02-otaci-3-0']
SONUC = []


def kaydet(ad, beklenen, gozlenen, ayrinti=''):
    gecti = beklenen == gozlenen
    SONUC.append({'test': ad, 'beklenen': beklenen, 'gozlenen': gozlenen, 'gecti': gecti, 'ayrinti': str(ayrinti)[:300]})
    print(json.dumps(SONUC[-1], ensure_ascii=False), flush=True)


def girdi(kip='gelistirici', n=8, **degis):
    g = {'sema': 'korant-h1-girdi/1', 'kip': kip,
         'aday': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=DEPO, text=True).strip(),
         'tanim_sha256': sha_dosya(H1 / 'tanim.json'), 'kosucu': kosucu_kimligi(DEPO), 'snapshot_savas': n,
         **copy.deepcopy(TOHUM)}
    g.update(degis)
    return g


MAN = ('kip', 'aday', 'tanim_sha256', 'kosucu', 'snapshot_savas', 'etkin_girdi_ozeti')


def yaz(yol, veri):
    """Birleşik test girdisini iki katmana böler: <yol>.man.json (aday manifesti) ve <yol> (gizli paket, manifest SHA'sına bağlı).
    `_manifest_sha` gizli paketin bağlandığı manifest SHA'sını ezer (yanlış bağ testi). Bilinmeyen alanlar pakete gider."""
    yol = Path(yol)
    if veri.get('sema') != 'korant-h1-girdi/1':
        yol.write_text(json.dumps(veri, ensure_ascii=False, indent=1) + '\n')
        return yol
    v = dict(veri)
    m = {'sema': 'korant-h1-aday/1', **{k: v.pop(k) for k in MAN if k in v}}
    m.setdefault('etkin_girdi_ozeti', sha_bayt(kanonik(etkin_girdiler(DEPO))))
    v.pop('sema')
    mb = (json.dumps(m, ensure_ascii=False, indent=1) + '\n').encode()
    (yol.parent / (yol.name + '.man.json')).write_bytes(mb)
    g = {'sema': 'korant-h1-gizli/1', 'aday_manifest_sha256': v.pop('_manifest_sha', sha_bayt(mb)), **v}
    yol.write_text(json.dumps(g, ensure_ascii=False, indent=1) + '\n')
    return yol


def kayit_yaz(yol, girdi_yolu, **degis):
    """Aday dışı taahhüt kaydı (korant-h1-taahhut-kaydi/1); döner: (yol, kaydın SHA-256'sı)."""
    girdi_yolu = Path(girdi_yolu)
    e = {'taahhut': sha_dosya(girdi_yolu), 'aday_manifest_sha256': sha_dosya(girdi_yolu.parent / (girdi_yolu.name + '.man.json')),
         'kayit_tarihi': '2026-12-06T00:00:00+00:00', 'yetkili': 'test-muhafiz', **degis}
    k = {'sema': 'korant-h1-taahhut-kaydi/1', 'kayitlar': [e] * (2 if degis.pop('_cift', False) else 1)}
    if '_cift' in e:
        del e['_cift']
    Path(yol).write_text(json.dumps(k, ensure_ascii=False, indent=1) + '\n')
    return Path(yol), sha_dosya(yol)


def kos(cikti, girdi_yolu, *ek, kip='gelistirici'):
    g = Path(girdi_yolu)
    r = subprocess.run([sys.executable, str(H1 / 'h1_kos.py'), str(cikti), '--kip', kip, '--manifest', str(g.parent / (g.name + '.man.json')),
                        '--girdi', str(girdi_yolu), *ek], capture_output=True, text=True)
    try:
        son = json.loads(r.stdout.strip().splitlines()[-1])
    except (IndexError, ValueError):
        son = {'durum': 'COKTU', 'stderr': r.stderr[-300:]}
    return r.returncode, son


def dogrula(dizin, **k):
    return h1_dogrula.dogrula(dizin, DEPO, k.get('girdi'), k.get('iddia'))


def kopya(kaynak, hedef):
    shutil.copytree(kaynak, hedef, copy_function=os.link)    # sabit bağlantı: tahrifatta dosya yeniden YAZILIR
    return Path(hedef)


def yeniden_yaz(yol, veri):
    yol = Path(yol)
    yol.unlink()
    yol.write_bytes(veri)


def karma_tazele(tdir, ad):
    """Tutarlı sahtecilik: tahrif edilen dosyanın karmasını tamam.json'a işle (anlamsal denetimler sınansın)."""
    tamam = json.loads((tdir / 'tamam.json').read_text())
    tamam['dosyalar'][ad] = sha_dosya(tdir / ad)
    yeniden_yaz(tdir / 'tamam.json', json.dumps(tamam, ensure_ascii=False, indent=1).encode() + b'\n')


def baskin_tahrif(tdir, fn, tazele=True):
    satirlar = [json.loads(s) for s in (tdir / 'baskin.jsonl').read_bytes().splitlines()]
    satirlar = fn(satirlar)
    yeniden_yaz(tdir / 'baskin.jsonl', ''.join(json.dumps(s) + '\n' for s in satirlar).encode())
    if tazele:
        karma_tazele(tdir, 'baskin.jsonl')


def bekle_gecersiz(ad, dizin, icerik=None, **k):
    s = dogrula(dizin, **k)
    hata = ' | '.join(s['hatalar'])
    ok = (not s['altyapi_gecerli']) and (icerik is None or icerik in hata)
    kaydet(ad, 'GECERSIZ', 'GECERSIZ' if ok else ('GECERSIZ(baska neden)' if not s['altyapi_gecerli'] else 'GECERLI'), hata)


def node_sarmalayici(dizin, kip):
    """Gerçek node'u çağırıp sonucu bozan sarmalayıcı (yalnız geliştirici --node)."""
    gercek = shutil.which('node')
    yol = Path(dizin) / f'node_{kip}'
    if kip == 'eksik_savas':
        govde = (f'"{gercek}" "$@"; rc=$?\ncase "$*" in *koz_gercek.mjs*) out="${{@: -1}}"; python3 -c "\n'
                 'import json,sys;p=sys.argv[1];L=[json.loads(x) for x in open(p)];L[0][\'savas\'].pop();'
                 'open(p,\'w\').write(\'\'.join(json.dumps(x)+chr(10) for x in L))" "$out";; esac\nexit $rc\n')
    elif kip == 'yutulmus':
        govde = f'"{gercek}" "$@"; rc=$?\ncase "$*" in *koz_gercek.mjs*) echo "Hata yakalandi: TypeError" >&2;; esac\nexit $rc\n'
    else:
        govde = f'"{gercek}" "$@"; rc=$?\ncase "$*" in *koz_gercek.mjs*) exit 7;; esac\nexit $rc\n'
    yol.write_text('#!/bin/bash\n' + govde)
    yol.chmod(0o755)
    return yol


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--calisma', type=Path)
    p.add_argument('--prova', type=Path)
    a = p.parse_args()
    W = Path(a.calisma or tempfile.mkdtemp(prefix='h1neg-')).resolve()
    W.mkdir(parents=True, exist_ok=True)
    G = yaz(W / 'girdi.json', girdi())

    # --- 0. taban koşu (geçerli olmalı)
    rc, son = kos(W / 'taban', G, '--sadece', ','.join(ALT), '--jobs', '3')
    s = dogrula(W / 'taban')
    kaydet('taban_gelistirici_kosu_gecerli', True, s['altyapi_gecerli'] and rc == 0, s['hatalar'][:3])
    taban = W / 'taban'

    # --- 1. kesinti/devam eşitliği: SIGKILL ortası, sonra devam; bilimsel dosyalar kesintisizle bayt bayt aynı
    kes = W / 'kesinti'
    pr = subprocess.Popen([sys.executable, str(H1 / 'h1_kos.py'), str(kes), '--kip', 'gelistirici', '--manifest',
                           str(G.parent / (G.name + '.man.json')), '--girdi', str(G),
                           '--sadece', ','.join(ALT), '--jobs', '1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    import time
    while not (kes / 'yorunge').is_dir() or not any((kes / 'yorunge').glob('*/tamam.json')):
        if pr.poll() is not None:                   # koşucu erken çıktıysa sonsuz bekleme yok: test başarısız sayılır
            raise SystemExit(f'kesinti testi: koşucu ilk yörüngeden önce çıktı (rc={pr.returncode})')
        time.sleep(0.5)
    time.sleep(4)                                   # ikinci yörünge yarıdayken
    pr.kill()
    pr.wait()
    yarim = [d.name for d in (kes / 'yorunge').iterdir() if d.name.startswith('.deneme-')]
    bekle_gecersiz('kesinti_sonrasi_yarim_cikti_reddedilir', kes)
    rc, son = kos(kes, G, '--sadece', ','.join(ALT), '--jobs', '3')
    esit = all(sha_dosya(kes / 'yorunge' / e / f) == sha_dosya(taban / 'yorunge' / e / f) for e in ALT for f in BILIMSEL)
    isletim = (kes / 'isletim.jsonl').read_text()
    kaydet('kesinti_devam_bilimsel_esitlik', True, bool(yarim) and esit and rc == 0 and 'yarim_deneme_silindi' in isletim
           and son['yorunge']['yeniden_kullanildi'] >= 1, {'yarim': yarim, 'esit': esit, 'son': son['yorunge']})
    kaydet('kesinti_devam_dogrulayici_gecerli', True, dogrula(kes)['altyapi_gecerli'])

    # --- 2. girdi / taahhüt / aday / koşucu (koşucu RET, başlamaz)
    tanim = json.loads((H1 / 'tanim.json').read_text())
    tsha = sha_dosya(H1 / 'tanim.json')

    def ret(ad, yol, *ek, kip='gelistirici', icerik='', dizin=None):
        rc, son = kos(dizin or W / ('ret_' + ad), yol, *ek, kip=kip)
        ok = rc == h1_kos.KAPAT and son.get('durum') == 'RET' and icerik in son.get('neden', '')
        kaydet(ad, 'RET', 'RET' if ok else f'rc={rc}', son.get('neden') or son)
        if dizin is None and (W / ('ret_' + ad) / 'yorunge').exists():
            kaydet(ad + '_bos_kalir', True, not any((W / ('ret_' + ad) / 'yorunge').iterdir()))

    ret('yanlis_taahhut_girdi_bagi', yaz(W / 'g_kabul.json', girdi('bagimsiz_kabul', ortak_ornekler={'r28_seed': 1, 'r29_seed': 2})),
        '--taahhut', '0' * 64, kip='bagimsiz_kabul', icerik='taahhüt ↔ gizli paket')
    gk = W / 'g_kabul.json'
    ret('taahhut_kaydi_verilmemis', gk, '--taahhut', sha_dosya(gk), kip='bagimsiz_kabul', icerik='--taahhut-kaydi')
    ret('kabul_taahhutsuz', gk, kip='bagimsiz_kabul', icerik='--taahhut zorunlu')
    ret('yanlis_aday', yaz(W / 'g_aday.json', girdi(aday='0' * 40)), icerik='yanlış aday')
    ret('kisa_aday', yaz(W / 'g_kisa.json', girdi(aday='57b04f1')), icerik='40 karakter')
    kos_bozuk = kosucu_kimligi(DEPO)
    kos_bozuk['tools/kabul/h1/h1_dogrula.py'] = '0' * 64
    ret('yanlis_kosucu', yaz(W / 'g_kosucu.json', girdi(kosucu=kos_bozuk)), icerik='başka bir koşucu')
    ret('yanlis_tanim', yaz(W / 'g_tanim.json', girdi(tanim_sha256='1' * 64)), icerik='ölçüm tanımı')
    # katmanlı mimaride ilk bağ manifest kipidir: prova manifesti kabul komutunda taahhüt denetiminden ÖNCE reddedilir
    ret('prova_girdisi_kabulde', yaz(W / 'g_prova.json', girdi('acik_prova', n=64)), kip='bagimsiz_kabul',
        icerik='manifest kipi')
    # (taahhütsüz kabul: yukarıdaki kabul_taahhutsuz)
    gp = W / 'g_prova.json'
    ret('prova_girdisi_kabul_taahhutlu', gp, '--taahhut', sha_dosya(gp), kip='bagimsiz_kabul', icerik='manifest kipi')
    ret('kip_uyusmazligi', yaz(W / 'g_kip.json', girdi('acik_prova', n=64)), icerik='manifest kipi')
    # --- yeni mimari: katman bağları ve aday dışı taahhüt kaydı
    ret('paket_baska_manifeste_bagli', yaz(W / 'g_bag.json', girdi(_manifest_sha='e' * 64)), icerik='başka bir aday manifestine')
    ret('yanlis_etkin_girdi_ozeti', yaz(W / 'g_etkin.json', girdi(etkin_girdi_ozeti='d' * 64)), icerik='etkin girdilere')
    gkk = yaz(W / 'g_kk.json', girdi('bagimsiz_kabul', n=8, ortak_ornekler={'r28_seed': 1, 'r29_seed': 2}))
    kd_dis = Path(tempfile.mkdtemp(prefix='h1-muhafiz-'))
    ky, ksha = kayit_yaz(kd_dis / 'kayit.json', gkk)
    ret('kayit_sha_yanlis', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky), '--taahhut-kaydi-sha', 'f' * 64,
        kip='bagimsiz_kabul', icerik='bildirilen değerle')
    ret('kayit_sha_bildirilmemis', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky), kip='bagimsiz_kabul',
        icerik='--taahhut-kaydi-sha')
    ky2, ksha2 = kayit_yaz(kd_dis / 'bos.json', gkk, taahhut='a' * 64)
    ret('eksik_kayit', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky2), '--taahhut-kaydi-sha', ksha2,
        kip='bagimsiz_kabul', icerik='eksik kayıt')
    ky3, ksha3 = kayit_yaz(kd_dis / 'cift.json', gkk, _cift=True)
    ret('cift_kayit_belirsiz', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky3), '--taahhut-kaydi-sha', ksha3,
        kip='bagimsiz_kabul', icerik='birden çok')
    ky4, ksha4 = kayit_yaz(kd_dis / 'baska.json', gkk, aday_manifest_sha256='c' * 64)
    ret('kayit_baska_manifest', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky4), '--taahhut-kaydi-sha', ksha4,
        kip='bagimsiz_kabul', icerik='başka bir aday manifesti')
    ky5, ksha5 = kayit_yaz(kd_dis / 'yetkisiz.json', gkk, yetkili='')
    ret('kayit_yetkisiz', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky5), '--taahhut-kaydi-sha', ksha5,
        kip='bagimsiz_kabul', icerik='yetkili')
    ky6, ksha6 = kayit_yaz(DEPO / 'tools/kabul/h1/_kayit_test.json', gkk)
    try:
        ret('kayit_aday_agacinda', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky6), '--taahhut-kaydi-sha', ksha6,
            kip='bagimsiz_kabul', icerik='aday kaynak ağacının içinde')
    finally:
        ky6.unlink()
    # geçerli kayıt + bütün bağlar: snapshot resmî değerden (64) farklıysa kabul BAŞLAMAZ; kayıt denetiminden geçtiği kanıtlanır
    ret('gecerli_kayit_resmi_disi_snapshot', gkk, '--taahhut', sha_dosya(gkk), '--taahhut-kaydi', str(ky), '--taahhut-kaydi-sha', ksha,
        kip='bagimsiz_kabul', icerik='resmî tanımla bağlı değil')
    # GPT/Neon 01: n=3 (günlük hak) ile kurulmuş geçerli kayıt da resmî 64'e bağlı olmadığından BAŞLAMAZ
    gkk3 = yaz(W / 'g_kk3.json', girdi('bagimsiz_kabul', n=3, ortak_ornekler={'r28_seed': 1, 'r29_seed': 2}))
    ky_3, ksha_3 = kayit_yaz(kd_dis / 'kayit3.json', gkk3)
    ret('kabul_yanlis_resmi_snapshot_3', gkk3, '--taahhut', sha_dosya(gkk3), '--taahhut-kaydi', str(ky_3), '--taahhut-kaydi-sha', ksha_3,
        kip='bagimsiz_kabul', icerik='resmî tanımla bağlı değil')
    # §11.3: resmî 64 ile kurulmuş geçerli kayıt snapshot kapısını GEÇER ama muhafız şartları (temiz/salt okunur aday, ortak
    # örneklem ve tohum ayrıklığı) olmadan kabul yine BAŞLAMAZ (BLOCKED); hiçbir yörünge koşulmaz
    gk64 = yaz(W / 'g_kk64.json', girdi('bagimsiz_kabul', n=tanim['snapshot_savas']['resmi'], ortak_ornekler={'r28_seed': 1, 'r29_seed': 2}))
    ky64, ksha64 = kayit_yaz(kd_dis / 'kayit64.json', gk64)
    rc, son = kos(W / 'ret_kabul_resmi64_muhafizsiz', gk64, '--taahhut', sha_dosya(gk64), '--taahhut-kaydi', str(ky64),
                  '--taahhut-kaydi-sha', ksha64, kip='bagimsiz_kabul')
    neden = son.get('neden', '')
    kaydet('kabul_resmi64_snapshot_gecer_muhafizsiz_ret', 'RET',
           'RET' if rc == h1_kos.KAPAT and son.get('durum') == 'RET' and 'resmî tanımla' not in neden
           and any(x in neden for x in ('temiz değil', 'salt okunur', 'git deposunun', 'tohum denetimi')) else f'rc={rc}', neden)
    kaydet('kabul_resmi64_muhafizsiz_yorunge_yok', True,
           not (W / 'ret_kabul_resmi64_muhafizsiz' / 'yorunge').exists()
           or not any((W / 'ret_kabul_resmi64_muhafizsiz' / 'yorunge').iterdir()))
    # döngü yokluğu: kayıt ve paket değişince tanım, koşucu kimliği, etkin girdi özeti ve aday commit'i aynı kalır
    once = (sha_dosya(H1 / 'tanim.json'), kosucu_kimligi(DEPO), sha_bayt(kanonik(etkin_girdiler(DEPO))),
            subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=DEPO, text=True))
    kayit_yaz(kd_dis / 'yeni.json', yaz(W / 'g_yeni.json', girdi('bagimsiz_kabul', baskin_tohumu=1)))
    sonra = (sha_dosya(H1 / 'tanim.json'), kosucu_kimligi(DEPO), sha_bayt(kanonik(etkin_girdiler(DEPO))),
             subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=DEPO, text=True))
    etkin = set(etkin_girdiler(DEPO))
    kaydet('dongusel_bagimlilik_yok', True, once == sonra and not any('kayit' in k or 'gizli' in k for k in etkin)
           and 'kabul_taahhutleri' not in json.loads((H1 / 'tanim.json').read_text()))
    ret('prova_yanlis_snapshot_savas', yaz(W / 'g_p8.json', girdi('acik_prova', n=8)), kip='acik_prova',
        icerik='prova değeriyle')
    ret('snapshot_savas_aralik_disi', yaz(W / 'g_n2.json', girdi(n=2)), icerik='3–1024')
    ret('tekrarli_blok_tohumu', yaz(W / 'g_tekrar.json', girdi(ekonomi_tohumlari=[TOHUM['ekonomi_tohumlari'][0]] * 16)),
        icerik='benzersiz')
    ret('eksik_blok_tohumu', yaz(W / 'g_15.json', girdi(ekonomi_tohumlari=TOHUM['ekonomi_tohumlari'][:15])),
        icerik='benzersiz')
    ret('fazla_alan', yaz(W / 'g_fazla.json', {**girdi(), 'gizli_ayar': 1}), icerik='tanınmayan')
    g_eksik = girdi()
    del g_eksik['baskin_tohumu']
    ret('eksik_zorunlu_alan', yaz(W / 'g_eksik.json', g_eksik), icerik='eksik')
    ret('alt_kume_provada', yaz(W / 'g_p64.json', girdi('acik_prova', n=64)), '--sadece', ALT[0], kip='acik_prova',
        icerik='yalnız geliştirici')
    # farklı girdiyle aynı dizine devam (farklı etkin girdi/manifest)
    ret('farkli_girdiyle_ayni_dizin', yaz(W / 'g_n3.json', girdi(n=3)), '--sadece', ','.join(ALT), icerik='farklı aday/girdi',
        dizin=taban)

    # F3: koşucunun okuduğu tohum kaydı / çakışma aracı / kabul.py hash kapsamında — manifest sonrası değişirse RET
    for ad, yol, icerik in (('f3_tohum_kaydi_degisti', DEPO / 'test/denge/TOHUM_KAYDI.json', 'etkin girdilere'),
                            ('f3_holdout_araci_degisti', DEPO / 'tools/kabul/holdout_on_kontrol.py', 'başka bir koşucu'),
                            ('f3_kabul_py_degisti', DEPO / 'test/denge/kabul.py', 'başka bir koşucu')):
        gf3 = yaz(W / f'g_{ad}.json', girdi())
        eski = yol.read_bytes()
        try:
            yol.write_bytes(eski + b'\n')
            ret(ad, gf3, icerik=icerik)
        finally:
            yol.write_bytes(eski)
    kaydet('f3_kapsam_listesi', True, all(k in etkin_girdiler(DEPO) for k in ('tools/kabul/holdout_on_kontrol.py', 'test/denge/kabul.py',
                                                                            'test/denge/TOHUM_KAYDI.json')))
    # F4: geliştirici/prova çıktısı hiçbir koşulda kabul kanıtı değildir
    s4 = dogrula(taban)
    kaydet('f4_gelistirici_kabul_kaniti_false', True, s4['kabul_kaniti'] is False and s4['altyapi_gecerli'] is True)
    # Kabul kipinin iç denetimleri: geçerli kayıt bağı kabul edilir (kayit_oku), tohum ve ortam denetimleri
    gb = yaz(W / 'g_kayitli.json', girdi('bagimsiz_kabul', n=8))
    kyy, kshh = kayit_yaz(kd_dis / 'gecerli.json', gb)
    try:
        h1_kos.kayit_oku(kyy, kshh, sha_dosya(gb), sha_dosya(Path(str(gb) + '.man.json')), 'bagimsiz_kabul', W / 'cikti_yok')
        kaydet('kayitli_taahhut_bag_kabul_edilir', True, True)
    except h1_kos.Ret as hata:
        kaydet('kayitli_taahhut_bag_kabul_edilir', True, False, hata)
    g = {**girdi('bagimsiz_kabul', n=8)}
    for ad, gg, icerik in (
            ('kabul_ortak_ornek_bildirimi_eksik', g, 'ortak_ornekler'),
            ('kabul_gelistirici_tohum_cakismasi', {**g, 'ortak_ornekler': {'r28_seed': 950_000_000, 'r29_seed': 960_000_000},
                                                  'ekonomi_tohumlari': [650_000_000 + 2_000_000 * i for i in range(16)]}, 'RET'),
            ('kabul_yanmis_prova_tohumu', {**g, 'ortak_ornekler': {'r28_seed': 1_900_000_000, 'r29_seed': 1_950_000_000},
                                          'ekonomi_tohumlari': [1_210_000_001 + 2_000_000 * i for i in range(16)]}, 'RET')):
        try:
            h1_kos.tohum_denetimi(gg, 'bagimsiz_kabul')
            kaydet(ad, 'RET', 'GECTI')
        except h1_kos.Ret as hata:
            kaydet(ad, 'RET', 'RET' if icerik in str(hata) else f'RET(baska): {hata}', hata)
    for ad, cikti, icerik in (('kabul_cikti_git_deposunda', DEPO / 'tools/kabul/h1/_gecici', 'git deposunun'),
                              ('kabul_kaynak_yazilabilir', Path(tempfile.mkdtemp(prefix='h1-disari-')), 'salt okunur')):
        try:
            h1_kos.ortam_denetimi({**g, 'aday': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=DEPO,
                                                                        text=True).strip()}, 'bagimsiz_kabul', cikti)
            kaydet(ad, 'RET', 'GECTI')
        except h1_kos.Ret as hata:
            kaydet(ad, 'RET', 'RET' if icerik in str(hata) else f'RET(baska): {hata}', hata)
    # §11.3 tanım içeriği: resmî 64, karar kesin, günlük hak 3, 16 blok × 64 = 1.024 yörünge, GA bandı ve 15 sd değişmedi
    s_t = tanim['snapshot_savas']
    kaydet('tanim_resmi_snapshot_64', True, s_t['resmi'] == 64 and s_t['prova_degeri'] == 64 and s_t['durum'] == 'KARAR_KESIN'
           and tanim['baskin']['gunluk_hak'] == 3 and tanim['bloklar'] == 16 and len(h1_kos.yorungeler(tanim)) == 1024
           and tanim['olcut']['kapi1_bandi'] == [0.285, 0.315] and 't(0,975; 15)' in tanim['olcut']['guven']
           and len(tanim['baskin']['beklenen_baskin_gunleri']) == 18, s_t)
    # snapshot bağı birim testleri (koşucu snapshot_denetimi + bağımsız doğrulayıcı snapshot_beklenen; tanım varyantları)
    def t_var(**d):
        t2 = copy.deepcopy(tanim)
        t2['snapshot_savas'].update(d)
        return t2
    null_t = t_var(resmi=None, durum='KARAR_BEKLIYOR')
    for ad, tt, kip_s, n, beklenen, icerik in (
            ('snap_kabul_resmi_null_ret', null_t, 'bagimsiz_kabul', 64, 'RET', 'resmî tanımla'),
            ('snap_kabul_resmi_disi_ret', tanim, 'bagimsiz_kabul', 8, 'RET', 'resmî tanımla'),
            ('snap_kabul_3_ret', tanim, 'bagimsiz_kabul', 3, 'RET', 'resmî tanımla'),
            ('snap_kabul_64_gecer', tanim, 'bagimsiz_kabul', 64, 'GECTI', ''),
            ('snap_prova_64_gecer', tanim, 'acik_prova', 64, 'GECTI', ''),
            ('snap_prova_8_ret', tanim, 'acik_prova', 8, 'RET', 'prova değeriyle'),
            ('snap_prova_null_tarihsel_64_gecer', null_t, 'acik_prova', 64, 'GECTI', ''),
            ('snap_tanim_tutarsiz_ret', t_var(prova_degeri=8), 'acik_prova', 8, 'RET', 'tutarsız'),
            ('snap_tanim_resmi_gunluk_haktan_kucuk_ret', t_var(resmi=2, prova_degeri=2), 'bagimsiz_kabul', 2, 'RET', 'geçersiz'),
            ('snap_gelistirici_serbest', tanim, 'gelistirici', 8, 'GECTI', '')):
        try:
            h1_kos.snapshot_denetimi(tt, kip_s, n)
            g_kos = 'GECTI'
        except h1_kos.Ret as hata:
            g_kos = 'RET' if icerik in str(hata) else f'RET(baska): {hata}'
        bn, th = h1_dogrula.snapshot_beklenen(tt, kip_s)
        g_dog = ('RET' if th or (kip_s == 'bagimsiz_kabul' and (bn is None or n != bn)) or (kip_s == 'acik_prova' and n != bn)
                 else 'GECTI')
        kaydet(ad, beklenen + '/' + beklenen, g_kos + '/' + g_dog)

    # --- 3. üretim sırasında: eksik savaş, yutulmuş istisna, çıkış kodu
    for kip_s, ad in (('eksik_savas', 'uretimde_eksik_savas'), ('yutulmus', 'uretimde_yutulmus_istisna'),
                      ('cikis', 'uretimde_sifir_olmayan_cikis')):
        rc, son = kos(W / ad, G, '--sadece', ALT[0], '--node', str(node_sarmalayici(W, kip_s)))
        ok = rc == 2 and son.get('yorunge', {}).get('gecersiz') == 1 and not any((W / ad / 'yorunge').glob('b*'))
        kaydet(ad, 'GECERSIZ', 'GECERSIZ' if ok else f'rc={rc}', son.get('hatalar'))

    # --- 4. çapraz koşu kayıt noktası (başka girdinin yörüngesi bu koşuya taşınırsa)
    G3 = yaz(W / 'g_baska.json', girdi(n=8, baskin_tohumu=898_000_001))
    kos(W / 'baska', G3, '--sadece', ALT[0])
    capraz = kopya(taban, W / 'capraz')
    shutil.rmtree(capraz / 'yorunge' / ALT[0])
    shutil.copytree(W / 'baska' / 'yorunge' / ALT[0], capraz / 'yorunge' / ALT[0])
    rc, son = kos(capraz, G, '--sadece', ','.join(ALT), '--dogrulama-yok')
    kaydet('capraz_kosu_kayit_noktasi_kosucuda', 'GECERSIZ',
           'GECERSIZ' if rc == 2 and 'başka bir koşuya' in ' '.join(son.get('hatalar', [])) else f'rc={rc}', son.get('hatalar'))
    bekle_gecersiz('capraz_kosu_kayit_noktasi_dogrulayicida', capraz, 'başka koşunun')

    # --- 5. doğrulayıcı: ham kanıt tahrifatları (taban kopyaları)
    def vaka(ad, islem, icerik=None, **k):
        d = kopya(taban, W / ('v_' + ad))
        islem(d)
        bekle_gecersiz(ad, d, icerik, **k)

    t0 = lambda d: d / 'yorunge' / ALT[0]  # noqa: E731
    vaka('eksik_yorunge', lambda d: shutil.rmtree(t0(d)), 'eksik')
    vaka('fazladan_yorunge', lambda d: shutil.copytree(t0(d), d / 'yorunge' / 'b00-sur-0-9'), 'fazla')
    vaka('tekrarli_yorunge', lambda d: shutil.copytree(t0(d), d / 'yorunge' / 'b03-sur-0-0'), 'fazla')
    vaka('yarim_deneme_dizini', lambda d: (d / 'yorunge' / f'.deneme-{ALT[0]}-x').mkdir(), 'yarım')
    vaka('bozuk_ham_karma', lambda d: baskin_tahrif(t0(d), lambda L: [*L[:-1], {**L[-1], 'lvl': L[-1]['lvl'] + 1}],
                                                     tazele=False), 'ham karma bozuk')
    vaka('eksik_baskin_gunu', lambda d: baskin_tahrif(t0(d), lambda L: L[:-1]), 'takvim')
    vaka('yanlis_baskin_gunu', lambda d: baskin_tahrif(t0(d), lambda L: [{**L[0], 'day': 7}, *L[1:]]), 'takvim')
    vaka('eksik_savas_ham', lambda d: baskin_tahrif(t0(d), lambda L: [{**L[0], 'savas': L[0]['savas'][:-1]}, *L[1:]]),
         'savaş')
    vaka('degistirilmis_odeme', lambda d: baskin_tahrif(t0(d), lambda L: [
        {**L[0], 'savas': [{**L[0]['savas'][0], 'payUnits': L[0]['savas'][0]['payUnits'] + 1024,
                            'pay': L[0]['savas'][0]['pay'] + 1}, *L[0]['savas'][1:]]}, *L[1:]]), 'ödeme')
    vaka('yanlis_tohum_formulu', lambda d: baskin_tahrif(t0(d), lambda L: [
        {**L[0], 'savas': [{**L[0]['savas'][0], 'seed': L[0]['savas'][0]['seed'] + 1}, *L[0]['savas'][1:]]}, *L[1:]]),
         'tohum')
    vaka('yasa_disi_kusanim', lambda d: baskin_tahrif(t0(d), lambda L: [
        {**L[0], 'esya': [[L[0]['esya'][0][0], L[0]['esya'][0][1], 15], *L[0]['esya'][1:]]}, *L[1:]]), 'uyuşmuyor')

    def ozet_tahrif(d):
        tamam = json.loads((t0(d) / 'tamam.json').read_text())
        tamam['first65'] = (tamam['first65'] or 0) + 3
        yeniden_yaz(t0(d) / 'tamam.json', json.dumps(tamam).encode())
    vaka('degistirilmis_ozet_first65', ozet_tahrif, 'first65')

    def ekonomi_tahrif(d):
        e = json.loads((t0(d) / 'ekonomi.json').read_text())
        e['seedOffset'] += 1
        yeniden_yaz(t0(d) / 'ekonomi.json', json.dumps(e).encode())
        karma_tazele(t0(d), 'ekonomi.json')
    vaka('ekonomi_tohum_uyusmazligi', ekonomi_tahrif, 'ekonomi')

    def manifest_tahrif(d):
        k = json.loads((d / 'kosu.json').read_text())
        k['etkin_girdiler']['oyun-son/shared/katki.js'] = '0' * 64
        yeniden_yaz(d / 'kosu.json', json.dumps(k, sort_keys=True, separators=(',', ':')).encode())
    vaka('farkli_etkin_girdi_manifesti', manifest_tahrif, 'etkin girdi')

    def girdi_tahrif(d):
        g2 = json.loads((d / 'girdi.json').read_text())
        g2['baskin_tohumu'] += 1
        yeniden_yaz(d / 'girdi.json', json.dumps(g2).encode())
    vaka('girdi_taahhut_bagi_dogrulayicida', girdi_tahrif, 'taahhütle')

    def manifest_tahrif(d):
        m = json.loads((d / 'aday_manifest.json').read_text())
        m['snapshot_savas'] = 64
        yeniden_yaz(d / 'aday_manifest.json', json.dumps(m).encode())
    vaka('aday_manifesti_dogrulayicida', manifest_tahrif, 'aday manifesti')
    vaka('yabanci_kok_dosyasi', lambda d: (d / 'eski_stderr.txt').write_text('x'), 'beklenmeyen dosya')

    # GPT/Neon 01: tutarlı (karması tazelenmiş) ekonomi first65 sahteciliği, negatif payUnits, kabul iddiasıyla resmî dışı N
    def ekonomi_first65_tahrif(d):
        e = json.loads((t0(d) / 'ekonomi.json').read_text())
        e['rows'][0]['first65'] = (e['rows'][0]['first65'] or 0) + 2
        yeniden_yaz(t0(d) / 'ekonomi.json', json.dumps(e).encode())
        karma_tazele(t0(d), 'ekonomi.json')
    vaka('ekonomi_bozuk_first65_tutarli', ekonomi_first65_tahrif, 'first65')

    vaka('baskin_negatif_payunits', lambda d: baskin_tahrif(t0(d), lambda L: [
        {**L[0], 'savas': [{**L[0]['savas'][0], 'payUnits': -1, 'pay': -1 / 1024}, *L[0]['savas'][1:]]}, *L[1:]]), 'ödeme')

    def dogrulayici_snapshot_uyusmaz_tahrif(d):
        m = json.loads((d / 'aday_manifest.json').read_text())
        m['kip'] = 'bagimsiz_kabul'
        mb = (json.dumps(m, ensure_ascii=False, indent=1) + '\n').encode()
        yeniden_yaz(d / 'aday_manifest.json', mb)
        k = json.loads((d / 'kosu.json').read_text())
        k['kip'] = 'bagimsiz_kabul'
        k['aday_manifest_sha256'] = sha_bayt(mb)
        yeniden_yaz(d / 'kosu.json', json.dumps(k, sort_keys=True, separators=(',', ':')).encode())
    vaka('dogrulayici_resmi_snapshot_uyusmaz', dogrulayici_snapshot_uyusmaz_tahrif,
         'resmî tanımla uyuşmuyor', girdi=taban / 'girdi.json', iddia='bagimsiz_kabul')
    s = dogrula(taban, iddia='bagimsiz_kabul')
    kaydet('gelistirici_cikti_kabul_iddiasi', 'GECERSIZ', 'GECERSIZ' if not s['altyapi_gecerli'] else 'GECERLI', s['hatalar'][:2])

    # --- 5b. bozuk tamam.json, zarif duraklatma/devam eşitliği ve paralel doğrulayıcı bayt paritesi
    bozuk_tamam = kopya(taban, W / 'bozuk_tamam_json')
    yeniden_yaz(t0(bozuk_tamam) / 'tamam.json', b'{bozuk')
    rc_bt, son_bt = kos(bozuk_tamam, G, '--sadece', ','.join(ALT), '--dogrulama-yok')
    kaydet('bozuk_tamam_json_devam', 'GECERSIZ',
           'GECERSIZ' if rc_bt == 2 and son_bt.get('yorunge', {}).get('gecersiz') == 1
           and 'bozuk' in ' '.join(son_bt.get('hatalar', [])) else f'rc={rc_bt}', son_bt.get('hatalar'))

    dur_dizin = W / 'duraklat_devam'
    rc1, s1 = kos(dur_dizin, G, '--sadece', ','.join(ALT), '--jobs', '1', '--en-cok-yorunge', '1')
    sd1 = dogrula(dur_dizin)
    kaydet('duraklatilmis_cikti_dogrulayicida_gecersiz', 'GECERSIZ',
           'GECERSIZ' if not sd1['altyapi_gecerli'] and sd1['hesaplama_tamam'] is False else 'GECERLI', sd1['hatalar'][:2])
    rc2, s2 = kos(dur_dizin, G, '--sadece', ','.join(ALT), '--jobs', '2', '--en-cok-yorunge', '1')
    rc3, s3 = kos(dur_dizin, G, '--sadece', ','.join(ALT), '--jobs', '2')
    esit_dur = all(sha_dosya(dur_dizin / 'yorunge' / e / f) == sha_dosya(taban / 'yorunge' / e / f)
                   for e in ALT for f in BILIMSEL)
    dur_ok = (rc1 == h1_kos.DURAKLATILDI and s1.get('duraklatildi') is True and s1.get('tamamlanan_yorunge') == 1
              and s1.get('kalan_yorunge') == 2 and s1.get('hesaplama_tamam') is False
              and rc2 == h1_kos.DURAKLATILDI and s2.get('duraklatildi') is True and s2.get('tamamlanan_yorunge') == 2
              and s2.get('yorunge', {}).get('yeniden_kullanildi') == 1
              and rc3 == 0 and s3.get('kosu_bitti') is True and s3.get('altyapi_gecerli') is True
              and s3.get('duraklatildi') is False and s3.get('yorunge', {}).get('yeniden_kullanildi') == 2
              and esit_dur)
    kaydet('duraklat_devam_bilimsel_esitlik', True, dur_ok, {'rc': [rc1, rc2, rc3], 'esit': esit_dur})

    par_d = W / 'par_dogrula'
    par_d.mkdir()
    for jn in (1, 2):
        alt_d = par_d / f'j{jn}'
        alt_d.mkdir()
        subprocess.run([sys.executable, str(H1 / 'h1_dogrula.py'), str(taban), '--kaynak', str(DEPO),
                        '--jobs', str(jn), '--cikti', str(alt_d / 'analiz.json')],
                       check=True, capture_output=True, text=True)
    par_ok = (sha_dosya(par_d / 'j1' / 'analiz.json') == sha_dosya(par_d / 'j2' / 'analiz.json')
              and sha_dosya(par_d / 'j1' / 'ozet_disari.json') == sha_dosya(par_d / 'j2' / 'ozet_disari.json'))
    kaydet('dogrulayici_paralel_esitlik', True, par_ok)

    # --- 6. kapı analizi: bilinen ihlal RED, bant içi GEÇER (birim; yalnız istatistik katmanı)
    from fractions import Fraction
    bek = h1_kos.yorungeler(tanim)

    def sahte(deger):
        return {y['etiket']: {'kisisel': {n: Fraction(deger(y)).limit_denominator(10 ** 9) for n in (3, 8, 64)}, 'eski': Fraction(0),
                              'harcanabilir': 0, 'kalan_birim': 0, 'first65': [40, 36, 32, 28][y['kademe']]} for y in bek}
    ihlal = h1_dogrula.analiz(sahte(lambda y: 0.25 + 0.001 * (y['blok'] % 3)), bek, tanim, 64, 1024000, True, 'acik_prova')
    icinde = h1_dogrula.analiz(sahte(lambda y: 0.30 + 0.0005 * ((y['blok'] % 4) - 1.5)), bek, tanim, 64, 1024000, True,
                               'acik_prova')
    kenar = h1_dogrula.analiz(sahte(lambda y: 0.31 + 0.08 * ((y['blok'] % 2) - 0.5)), bek, tanim, 64, 1024000, True,
                              'acik_prova')
    kaydet('bilinen_kabul_ihlali_reddedilir', 'RET', 'GECTI' if ihlal['kapi1']['gecti'] else 'RET', ihlal['kapi1']['ga95'])
    kaydet('ga_bant_ortasi_kabul', 'GECTI', 'GECTI' if icinde['kapi1']['gecti'] else 'RET', icinde['kapi1']['ga95'])
    kaydet('ga_kismen_disarida_reddedilir', 'RET', 'GECTI' if kenar['kapi1']['gecti'] else 'RET', kenar['kapi1']['ga95'])
    kapsam_eksik = h1_dogrula.analiz(sahte(lambda y: 0.30), bek, tanim, 64, 1024000, False, 'acik_prova')
    kaydet('kapsam_eksikken_kapi_gecmez', 'RET', 'GECTI' if kapsam_eksik['kapi1'].get('gecti') else 'RET')

    # --- 7. tam açık prova dizininde (varsa) kapsam/karma tahrifatları
    if a.prova:
        prova = a.prova.resolve()
        s = dogrula(prova)
        kaydet('prova_dogrulayici_gecerli', True, s['altyapi_gecerli'], s['hatalar'][:3])
        s = dogrula(prova, iddia='bagimsiz_kabul')
        kaydet('acik_prova_bagimsiz_kabul_olarak_sunulamaz', 'GECERSIZ',
               'GECERSIZ' if not s['altyapi_gecerli'] and 'açık prova' in ' '.join(s['hatalar']) else 'GECERLI')
        hedef = sorted(p.name for p in (prova / 'yorunge').iterdir())[517]
        for ad, islem, icerik in (
                ('prova_eksik_yorunge', lambda d: shutil.rmtree(d / 'yorunge' / hedef), 'eksik'),
                ('prova_bozuk_ham_karma', lambda d: baskin_tahrif(d / 'yorunge' / hedef, lambda L: [
                    {**L[0], 'savas': L[0]['savas'][::-1]}, *L[1:]], tazele=False), 'ham karma'),
                ('prova_tekrarli_yorunge', lambda d: shutil.copytree(d / 'yorunge' / hedef, d / 'yorunge' / (hedef + 'x')),
                 'fazla')):
            d = kopya(prova, W / ad)
            islem(d)
            bekle_gecersiz(ad, d, icerik)
            shutil.rmtree(d)

    ozet = {'toplam': len(SONUC), 'gecti': sum(r['gecti'] for r in SONUC),
            'kalan': [r['test'] for r in SONUC if not r['gecti']], 'calisma': str(W)}
    (W / 'negatif_sonuc.json').write_text(json.dumps({'ozet': ozet, 'testler': SONUC}, ensure_ascii=False, indent=1) + '\n')
    print(json.dumps(ozet, ensure_ascii=False))
    return 0 if not ozet['kalan'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
