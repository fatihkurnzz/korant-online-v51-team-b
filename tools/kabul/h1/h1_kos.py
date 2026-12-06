#!/usr/bin/env python3
"""H1 kişisel Köz katkısı koşucusu (16 blok × 64 yörünge): ekonomi → baskın → bağımsız doğrulama → kapı.

Kipler (tools/kabul/h1/tanim.json "kipler"):
  gelistirici     kalibrasyon/hata ayıklama; --sadece ile alt küme; kabul kanıtı DEĞİL
  acik_prova      açık girdilerle tam 1.024 yörünge; bütün bağlar kabul kipindeki gibi; kabul kanıtı DEĞİL
  bagimsiz_kabul  ayrı salt okunur ortam, önceden kayıtlı taahhüt; her belirsizlikte BAŞLAMAZ (fail-closed)

Girdi: --girdi DOSYA (şema korant-h1-girdi/1). Dosyanın baytları bir kez okunur; SHA-256'sı taahhütle karşılaştırılır
ve AYNI baytlar ayrıştırılır (taahhüt ↔ çalışan girdi bağı). Tohumlar komut satırında yer almaz.

Kayıt noktası: her yörünge `yorunge/<etiket>/` dizinine yalnız TAMAMLANINCA atomik olarak taşınır (`.deneme-*` geçici
dizini). Yeniden çalıştırmada yarım denemeler silinir ve baştan koşulur; tamamlanmış yörünge, koşu kimliği ve dosya
karmaları eşleşirse yeniden kullanılır, eşleşmezse koşu DURUR (başka koşu/commit/girdi karışmaz).
Değişken işletim verisi (süre, makine) `isletim.jsonl`'dedir; bilimsel dosyalar (ortak.BILIMSEL) belirlenimcidir.

Çıkış: 0 = koşu bitti ve doğrulayıcı geçerli dedi (kapı sonucu ayrıca durum.json'da); 2 = koşu bitmedi / geçersiz;
3 = girdi/ortam reddi (başlamadı).
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import fcntl
import gzip
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import (BILIMSEL, DEPO, ISLETIM, VARSAYILAN_HALK, etkin_girdiler, gz_yaz, kanonik, kosucu_kimligi,  # noqa: E402
                   sha_bayt, sha_dosya, yorungeler)

KIPLER = ('gelistirici', 'acik_prova', 'bagimsiz_kabul')
GIRDI_ALANLARI = {'sema', 'kip', 'aday', 'tanim_sha256', 'kosucu', 'snapshot_savas', 'ekonomi_tohumlari',
                  'baskin_tohumu'}
GIRDI_ISTEGE = {'ortak_ornekler', 'not'}
U32 = 2 ** 32
KAPAT = 3


class Ret(Exception):
    """Girdi/ortam reddi: koşu başlamaz."""


class Gecersiz(Exception):
    """Üretim sırasında doğrulanamayan çıktı."""


def oku_json(yol):
    return json.loads(Path(yol).read_bytes())


def yaz_atomik(yol, veri):
    yol = Path(yol)
    gecici = yol.with_name(yol.name + '.yaziliyor')
    with gecici.open('wb') as akis:
        akis.write(veri)
        akis.flush()
        os.fsync(akis.fileno())
    gecici.replace(yol)


def git(*komut):
    return subprocess.run(['git', *komut], cwd=DEPO, text=True, capture_output=True)


# --------------------------------------------------------------------------- girdi
def girdi_oku(yol, taahhut, kip, tanim, tanim_sha):
    bayt = Path(yol).read_bytes()             # tek okuma: aşağıdaki her şey bu baytlardan
    ozet = sha_bayt(bayt)
    if kip == 'bagimsiz_kabul':
        if not taahhut:
            raise Ret('bağımsız kabul: --taahhut zorunlu')
        if taahhut != ozet:
            raise Ret('taahhüt ↔ girdi bağı tutmuyor (girdi baytlarının SHA-256\'sı taahhütle aynı değil)')
        if taahhut not in tanim['kabul_taahhutleri']:
            raise Ret('taahhüt tanim.json kabul_taahhutleri listesinde önceden kayıtlı değil (belirsiz taahhüt)')
    elif taahhut and taahhut != ozet:
        raise Ret('verilen --taahhut girdi baytlarıyla eşleşmiyor')
    try:
        girdi = json.loads(bayt)
    except ValueError as hata:
        raise Ret(f'girdi JSON değil: {hata}') from None
    if not isinstance(girdi, dict):
        raise Ret('girdi nesne olmalı')
    eksik, fazla = GIRDI_ALANLARI - set(girdi), set(girdi) - GIRDI_ALANLARI - GIRDI_ISTEGE
    if eksik or fazla:
        raise Ret(f'girdi şeması: eksik {sorted(eksik)}, tanınmayan {sorted(fazla)}')
    if girdi['sema'] != 'korant-h1-girdi/1':
        raise Ret('girdi şeması korant-h1-girdi/1 değil')
    if girdi['kip'] != kip:
        raise Ret(f'girdi kipi ({girdi["kip"]}) komut kipiyle ({kip}) aynı değil')
    if not re.fullmatch(r'[0-9a-f]{40}', str(girdi['aday'])):
        raise Ret('aday tam 40 karakterlik commit SHA olmalı')
    if girdi['tanim_sha256'] != tanim_sha:
        raise Ret('girdi başka bir ölçüm tanımına bağlı (tanim_sha256 uyuşmuyor)')
    if girdi['kosucu'] != kosucu_kimligi(DEPO):
        raise Ret('girdi başka bir koşucuya bağlı (kosucu SHA-256 uyuşmuyor)')
    n = girdi['snapshot_savas']
    if type(n) is not int or not 3 <= n <= 1024:
        raise Ret('snapshot_savas 3–1024 tam sayı olmalı')
    tohumlar = girdi['ekonomi_tohumlari']
    if (type(tohumlar) is not list or len(tohumlar) != tanim['bloklar'] or len(set(tohumlar)) != len(tohumlar)
            or any(type(t) is not int or not 0 <= t <= U32 - tanim['ekonomi']['tohum_genisligi'] for t in tohumlar)):
        raise Ret(f'ekonomi_tohumlari {tanim["bloklar"]} benzersiz, aralıkta tam sayı olmalı')
    if type(girdi['baskin_tohumu']) is not int or not 0 <= girdi['baskin_tohumu'] <= U32 - 2:
        raise Ret('baskin_tohumu aralıkta tam sayı olmalı')
    return girdi, bayt, ozet


def tohum_denetimi(girdi, kip):
    """R28/R29/H1/Köz ayrıklığı ve kullanılmış tohumlarla çakışma (holdout_on_kontrol mantığı). Kabulde her bulgu RET."""
    sys.path.insert(0, str(DEPO / 'tools/kabul'))
    import holdout_on_kontrol as hk
    s = hk.kabul_sabitleri(DEPO)
    ortak = girdi.get('ortak_ornekler') or {}
    if kip == 'bagimsiz_kabul' and set(ortak) != {'r28_seed', 'r29_seed'}:
        raise Ret('bağımsız kabul: ortak_ornekler {r28_seed, r29_seed} bildirilmeli (çakışma denetimi belirsiz kalamaz)')
    tohum = {'r28_seed': ortak.get('r28_seed'), 'r29_seed': ortak.get('r29_seed'),
             'h1_blok_tohumlari': girdi['ekonomi_tohumlari'], 'koz_seed': girdi['baskin_tohumu'],
             'koz_savas': girdi['snapshot_savas']}
    araliklar = hk.aday_araliklari(s, tohum)
    kayit = json.loads((DEPO / hk.KAYIT).read_text())
    bulgu = {'aralik': hk.denetle_aralik(s, tohum, gizle=True), 'ayrik': hk.denetle_ayrik(araliklar, gizle=True),
             'kayit': hk.denetle_kayit(araliklar, tohum, kayit, gizle=True)}
    # holdout aracı R28/R29'u 900M altında reddeder; H1 blok alt sınırı da aynı (geliştirici aralığı 300M–899M)
    bulgu['yogun_bant'] = bulgu['kayit']['ayrinti']['yogun_bant_uyarisi_sayisi']
    sorun = [ad for ad in ('aralik', 'ayrik', 'kayit') if bulgu[ad]['durum'] != hk.GECTI]
    if kip == 'bagimsiz_kabul' and (sorun or bulgu['yogun_bant']):
        raise Ret(f'tohum denetimi kabul kipinde RET: {sorun or ["yoğun bant uyarısı"]}')
    return {'sorunlu_denetimler': sorun, 'yogun_bant_uyarisi': bulgu['yogun_bant'],
            'ayrinti': {ad: bulgu[ad]['durum'] for ad in ('aralik', 'ayrik', 'kayit')}}


def ortam_denetimi(girdi, kip, cikti):
    bas = git('rev-parse', 'HEAD').stdout.strip()
    kirli = [s for s in git('status', '--porcelain', '--untracked-files=all').stdout.splitlines() if s]
    if girdi['aday'] != bas:
        raise Ret(f'yanlış aday: girdi {girdi["aday"][:12]}, HEAD {bas[:12]}')
    if kirli and kip != 'gelistirici':
        raise Ret(f'çalışma ağacı temiz değil ({len(kirli)} dosya); {kirli[:3]}')
    if kip == 'bagimsiz_kabul':
        # Ayrı ortam: çıktı kaynak ağacının ve herhangi bir git deposunun dışında; etkin girdiler yazılamaz (salt okunur)
        for ust in [cikti, *cikti.parents]:
            if (ust / '.git').exists():
                raise Ret('bağımsız kabul: çıktı dizini bir git deposunun içinde (gizli ham çıktı sızabilir)')
        yazilabilir = [ad for ad in etkin_girdiler(DEPO) if os.stat(DEPO / ad).st_mode & 0o222]
        if yazilabilir:
            raise Ret(f'bağımsız kabul: dondurulmuş kaynak salt okunur değil ({len(yazilabilir)} yazılabilir dosya)')
    return {'head': bas, 'agac_temiz': not kirli, 'kirli_dosya_sayisi': len(kirli)}


def surumler(node):
    try:
        import scipy
        scipy_surum = scipy.__version__
    except ImportError:
        scipy_surum = None
    return {'node': subprocess.check_output([node, '--version'], text=True).strip(),
            'python': platform.python_version(), 'scipy': scipy_surum}


# --------------------------------------------------------------------------- yörünge
def denetle_ekonomi(ham, y, tohum, tanim, halk):
    if len(ham.get('rows', [])) != 1 or ham.get('seedOffset') != tohum or ham.get('policyCap') != tanim['ekonomi']['politika_tavani']:
        raise Gecersiz('ekonomi kimliği uyuşmuyor (satır sayısı/tohum/politika)')
    satir = ham['rows'][0]
    if satir['path'] != y['yol'] or satir['tier'] != y['kademe'] or satir['race'] != halk:
        raise Gecersiz('ekonomi satırı yanlış yörünge')
    return satir


def denetle_anlik(satirlar, tohum, tanim, halk):
    gunler = [s['day'] for s in satirlar]
    if gunler != list(range(1, tanim['ekonomi']['gun'] + 1)):
        raise Gecersiz('ekonomi anlık görüntü günleri eksik/yanlış')
    if any(s['p']['faction'] != halk or s['seedOffset'] != tohum for s in satirlar):
        raise Gecersiz('anlık görüntü halk/tohum uyuşmuyor')


def denetle_baskin(kayitlar, y, n, baskin_tohumu, tanim, snap_ad):
    beklenen = tanim['baskin']['beklenen_baskin_gunleri']
    if [k['day'] for k in kayitlar] != beklenen:
        raise Gecersiz(f'baskın günleri takvimle uyuşmuyor: {[k["day"] for k in kayitlar]}')
    for k in kayitlar:
        if k['dosya'] != snap_ad or k['path'] != y['yol'] or k['tier'] != y['kademe']:
            raise Gecersiz('baskın kaydı yanlış yörünge')
        if len(k['savas']) != n:
            raise Gecersiz(f'gün {k["day"]}: {len(k["savas"])} savaş, {n} bekleniyordu (eksik savaş)')
        for i, s in enumerate(k['savas']):
            beklenen_tohum = (baskin_tohumu + ((y['tohum_indisi'] * 128 + k['day'] - 1) * 1024 + i) * 0x9e3779b1) % U32
            if s.get('seed') != beklenen_tohum:
                raise Gecersiz(f'gün {k["day"]} savaş {i}: tohum formülü tutmuyor')
            pu = s.get('payUnits')
            if type(pu) is not int or pu < 0 or s.get('pay') * 1024 != pu:
                raise Gecersiz(f'gün {k["day"]} savaş {i}: sabit noktalı ödeme geçersiz')


def calistir(komut, ortam, stdout, stderr):
    with Path(stdout).open('wb') as out, Path(stderr).open('wb') as err:   # her denemede YENİ dosya (eski stderr eklenmez)
        return subprocess.run(komut, cwd=DEPO, env=ortam, stdout=out, stderr=err).returncode


def yorunge_kos(y, ctx):
    kok, son = ctx['cikti'] / 'yorunge', ctx['cikti'] / 'yorunge' / y['etiket']
    if son.is_dir():
        kayit = oku_json(son / 'tamam.json')
        if kayit['kosu_kimligi'] != ctx['kimlik']:
            raise Gecersiz(f'{y["etiket"]}: kayıt noktası başka bir koşuya ait (çapraz commit/girdi/manifest)')
        for ad, ozet in kayit['dosyalar'].items():
            if sha_dosya(son / ad) != ozet:
                raise Gecersiz(f'{y["etiket"]}: kayıt noktası dosyası bozuk ({ad})')
        if sorted(p.name for p in son.iterdir()) != sorted([*kayit['dosyalar'], 'tamam.json']):
            raise Gecersiz(f'{y["etiket"]}: kayıt noktasında fazladan/eksik dosya')
        return 'yeniden_kullanildi'
    for eski in kok.glob(f'.deneme-{y["etiket"]}-*'):
        ctx['isletim']({'olay': 'yarim_deneme_silindi', 'etiket': y['etiket'], 'dizin': eski.name})
        shutil.rmtree(eski)
    deneme = Path(tempfile.mkdtemp(prefix=f'.deneme-{y["etiket"]}-', dir=kok))
    t0 = time.time()
    girdi, tanim = ctx['girdi'], ctx['tanim']
    tohum = girdi['ekonomi_tohumlari'][y['blok']]
    halk = VARSAYILAN_HALK[y['yol']] if not y['takas'] else ({'ocak': 'sancak', 'sancak': 'ocak'}[VARSAYILAN_HALK[y['yol']]])
    snap = deneme / 'anlik_tam.jsonl'
    env_e = {'PATH': os.defpath, 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC', 'PATHS': y['yol'], 'TIERS': str(y['kademe']),
             'SWAP_FACTION': str(y['takas']), 'SEED_OFFSET': str(tohum),
             'POLICY_CAP': str(tanim['ekonomi']['politika_tavani']), 'DAYS': str(tanim['ekonomi']['gun']), 'SNAP': str(snap)}
    kom_e = [ctx['node'], '--experimental-default-type=module', str(DEPO / tanim['ekonomi']['kosucu']), str(DEPO / 'oyun-son')]
    rc = calistir(kom_e, env_e, deneme / 'ekonomi.json', deneme / 'ekonomi_stderr.txt')
    if rc:
        raise Gecersiz(f'{y["etiket"]}: ekonomi çıkış kodu {rc}')
    satir = denetle_ekonomi(oku_json(deneme / 'ekonomi.json'), y, tohum, tanim, halk)
    hata_e = (deneme / 'ekonomi_stderr.txt').read_text().splitlines()
    if len(hata_e) != 1 or not hata_e[0].startswith(f'{y["yol"]} {halk} {y["kademe"]} '):
        raise Gecersiz(f'{y["etiket"]}: ekonomi stderr beklenmeyen çıktı içeriyor (yutulmuş istisna?)')
    with snap.open('rb') as akis:
        ham_satirlar = akis.read().splitlines(keepends=True)
    denetle_anlik([json.loads(s) for s in ham_satirlar], tohum, tanim, halk)
    ufuk = b''.join(s for s in ham_satirlar if json.loads(s)['day'] <= tanim['baskin']['ufuk_gun'])
    snap.unlink()
    girdi_dizin = deneme / 'baskin_girdi'
    girdi_dizin.mkdir()
    snap_ad = f'snap_{y["etiket"]}.jsonl'
    (girdi_dizin / snap_ad).write_bytes(ufuk)
    env_b = {'PATH': os.defpath, 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC', 'OFF': str(girdi['baskin_tohumu']),
             'N': str(girdi['snapshot_savas']), 'SEED_INDEX': str(y['tohum_indisi'])}
    kom_b = [ctx['node'], '--experimental-default-type=module', str(DEPO / tanim['baskin']['kosucu']),
             str(DEPO / 'oyun-son'), str(girdi_dizin), str(deneme / 'baskin.jsonl')]
    rc = calistir(kom_b, env_b, os.devnull, deneme / 'baskin_stderr.txt')
    if rc:
        raise Gecersiz(f'{y["etiket"]}: baskın çıkış kodu {rc}')
    if (deneme / 'baskin_stderr.txt').read_text() != 'koz_gercek bitti\n':
        raise Gecersiz(f'{y["etiket"]}: baskın stderr beklenmeyen çıktı içeriyor (yutulmuş istisna?)')
    kayitlar = [json.loads(s) for s in (deneme / 'baskin.jsonl').read_bytes().splitlines()]
    denetle_baskin(kayitlar, y, girdi['snapshot_savas'], girdi['baskin_tohumu'], tanim, snap_ad)
    (deneme / 'anlik.jsonl.gz').write_bytes(gz_yaz(ufuk))
    shutil.rmtree(girdi_dizin)
    dosyalar = {ad: sha_dosya(deneme / ad) for ad in (*BILIMSEL, *ISLETIM)}
    tamam = {'sema': 'korant-h1-yorunge/1', 'kosu_kimligi': ctx['kimlik'], **{k: y[k] for k in
             ('etiket', 'blok', 'j', 'yol', 'kademe', 'takas', 'tohum_indisi')}, 'halk': halk,
             'anlik_sha256': sha_bayt(ufuk), 'ekonomi': {'komut': kom_e[1:], 'ortam': env_e, 'cikis': 0},
             'baskin': {'komut': kom_b[1:], 'ortam': env_b, 'cikis': 0},
             'first65': satir['first65'], 'dosyalar': dosyalar}
    yaz_atomik(deneme / 'tamam.json', json.dumps(tamam, ensure_ascii=False, indent=1).encode() + b'\n')
    deneme.rename(son)                          # atomik: yörünge ya tam vardır ya yoktur
    ctx['isletim']({'olay': 'yorunge_tamam', 'etiket': y['etiket'], 'sure_sn': round(time.time() - t0, 2)})
    return 'kosuldu'


# --------------------------------------------------------------------------- ana akış
def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('cikti', type=Path)
    p.add_argument('--kip', choices=KIPLER, required=True)
    p.add_argument('--girdi', type=Path, required=True)
    p.add_argument('--taahhut', help='bağımsız kabulde zorunlu: girdi dosyası baytlarının SHA-256\'sı')
    p.add_argument('--jobs', type=int, default=4)
    p.add_argument('--sadece', help='yalnız geliştirici kipinde: virgüllü etiket listesi (alt küme)')
    p.add_argument('--node', help='yalnız geliştirici kipinde: node yolu (test sarmalayıcısı için)')
    p.add_argument('--dogrulama-yok', action='store_true', help='yalnız geliştirici: sonda doğrulayıcıyı çağırma')
    a = p.parse_args(argv)
    cikti = a.cikti.resolve()
    try:
        if a.kip != 'gelistirici' and (a.sadece or a.node or a.dogrulama_yok):
            raise Ret('--sadece/--node/--dogrulama-yok yalnız geliştirici kipinde')
        if a.jobs < 1:
            raise Ret('--jobs pozitif olmalı')
        tanim_bayt = (DEPO / 'tools/kabul/h1/tanim.json').read_bytes()
        tanim, tanim_sha = json.loads(tanim_bayt), sha_bayt(tanim_bayt)
        girdi, girdi_bayt, girdi_sha = girdi_oku(a.girdi, a.taahhut, a.kip, tanim, tanim_sha)
        resmi = tanim['snapshot_savas']['resmi']
        if a.kip == 'bagimsiz_kabul' and (resmi is None or girdi['snapshot_savas'] != resmi):
            raise Ret(f'snapshot başına savaş sayısı resmî tanımla bağlı değil (resmî: {resmi}, girdi: '
                      f'{girdi["snapshot_savas"]}; durum {tanim["snapshot_savas"]["durum"]})')
        if a.kip == 'acik_prova' and girdi['snapshot_savas'] != tanim['snapshot_savas']['prova_degeri']:
            raise Ret('açık prova dondurulmuş prova değeriyle koşulur (tanim.json snapshot_savas.prova_degeri)')
        node = a.node or shutil.which('node')
        if not node:
            raise Ret('Node.js 22 gerekli')
        try:
            surum = surumler(node)
        except (OSError, subprocess.CalledProcessError) as hata:
            raise Ret(f'node/python sürümü okunamadı: {hata}') from None
        ortam = ortam_denetimi(girdi, a.kip, cikti)
        tohum = tohum_denetimi(girdi, a.kip)
    except Ret as hata:
        print(json.dumps({'durum': 'RET', 'kip': a.kip, 'neden': str(hata)}, ensure_ascii=False))
        return KAPAT
    hedef = yorungeler(tanim)
    if a.sadece:
        istenen = set(a.sadece.split(','))
        hedef = [y for y in hedef if y['etiket'] in istenen]
        if len(hedef) != len(istenen):
            print(json.dumps({'durum': 'RET', 'neden': 'bilinmeyen etiket'}, ensure_ascii=False))
            return KAPAT
    kosu = {'sema': 'korant-h1-kosu/1', 'kip': a.kip, 'aday': girdi['aday'], 'agac_temiz': ortam['agac_temiz'],
            'tanim_sha256': tanim_sha, 'girdi_sha256': girdi_sha, 'kosucu': girdi['kosucu'],
            'etkin_girdiler': etkin_girdiler(DEPO), 'surumler': surum, 'snapshot_savas': girdi['snapshot_savas'],
            'alt_kume': sorted(y['etiket'] for y in hedef) if a.sadece else None, 'tohum_denetimi': tohum}
    cikti.mkdir(parents=True, exist_ok=True)
    (cikti / 'yorunge').mkdir(exist_ok=True)
    with (cikti / 'kosu.kilit').open('a') as kilit:
        try:
            fcntl.flock(kilit, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            print(json.dumps({'durum': 'RET', 'neden': 'bu dizinde koşu zaten çalışıyor'}, ensure_ascii=False))
            return KAPAT
        kayitli = cikti / 'kosu.json'
        if kayitli.exists():
            if oku_json(kayitli) != json.loads(kanonik(kosu)):
                print(json.dumps({'durum': 'RET', 'neden': 'dizindeki koşu farklı aday/girdi/etkin girdi/kip ile başlamış; '
                                  'ayrı dizin kullan'}, ensure_ascii=False))
                return KAPAT
        else:
            yaz_atomik(kayitli, kanonik(kosu))
        if a.kip != 'bagimsiz_kabul':                   # gizli girdi çıktı dizinine kopyalanmaz
            yaz_atomik(cikti / 'girdi.json', girdi_bayt)
        kimlik = sha_dosya(kayitli)
        isletim_kilit = __import__('threading').Lock()

        def isletim(olay):
            with isletim_kilit, (cikti / 'isletim.jsonl').open('a') as akis:
                akis.write(json.dumps({'zaman': time.strftime('%Y-%m-%dT%H:%M:%S'), **olay}, ensure_ascii=False) + '\n')

        isletim({'olay': 'basla', 'kip': a.kip, 'jobs': a.jobs, 'makine': platform.node(), 'pid': os.getpid()})
        ctx = {'cikti': cikti, 'kimlik': kimlik, 'girdi': girdi, 'tanim': tanim, 'node': node, 'isletim': isletim}
        hatalar = []

        def is_(y):
            try:
                return yorunge_kos(y, ctx)
            except Gecersiz as hata:
                hatalar.append(str(hata))
                isletim({'olay': 'gecersiz', 'etiket': y['etiket'], 'neden': str(hata)})
                return None

        with ThreadPoolExecutor(max_workers=a.jobs) as havuz:
            sonuc = list(havuz.map(is_, hedef))
        kosu_bitti = not hatalar and all(sonuc)
        dogrulama = None
        if kosu_bitti and not a.dogrulama_yok:
            komut = [sys.executable, str(DEPO / 'tools/kabul/h1/h1_dogrula.py'), str(cikti), '--kaynak', str(DEPO),
                     '--cikti', str(cikti / 'analiz.json'), '--iddia', a.kip]
            if a.kip == 'bagimsiz_kabul':
                komut += ['--girdi', str(a.girdi.resolve())]
            r = subprocess.run(komut, capture_output=True, text=True)
            dogrulama = oku_json(cikti / 'analiz.json') if (cikti / 'analiz.json').exists() else None
            if r.returncode not in (0, 1) or dogrulama is None:
                hatalar.append(f'doğrulayıcı çalışmadı: {r.stderr[-400:]}')
        gecerli = bool(dogrulama and dogrulama['altyapi_gecerli'])
        durum = {'sema': 'korant-h1-durum/1', 'kip': a.kip, 'kosu_bitti': kosu_bitti, 'altyapi_gecerli': gecerli,
                 'kapi1': dogrulama['kapi1']['gecti'] if gecerli and dogrulama.get('kapi1') else None,
                 'xp': dogrulama['xp']['gecti'] if gecerli and dogrulama.get('xp') else None,
                 'kabul_kaniti': a.kip == 'bagimsiz_kabul' and gecerli,
                 'sinif': {'gelistirici': 'geliştirici kalibrasyonu — kabul kanıtı DEĞİL',
                           'acik_prova': 'açık prova — kabul kanıtı DEĞİL',
                           'bagimsiz_kabul': 'bağımsız kabul koşusu'}[a.kip],
                 'yorunge': {'kosuldu': sonuc.count('kosuldu'), 'yeniden_kullanildi': sonuc.count('yeniden_kullanildi'),
                             'gecersiz': len(hatalar)}, 'hatalar': hatalar[:20]}
        yaz_atomik(cikti / 'durum.json', json.dumps(durum, ensure_ascii=False, indent=1).encode() + b'\n')
        isletim({'olay': 'bitti', **{k: durum[k] for k in ('kosu_bitti', 'altyapi_gecerli', 'kapi1')}})
        print(json.dumps(durum, ensure_ascii=False))
        return 0 if (kosu_bitti and (gecerli or a.dogrulama_yok)) else 2


if __name__ == '__main__':
    raise SystemExit(main())
