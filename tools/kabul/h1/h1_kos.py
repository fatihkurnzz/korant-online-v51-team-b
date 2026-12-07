#!/usr/bin/env python3
"""H1 kişisel Köz katkısı koşucusu (16 blok × 64 yörünge): ekonomi → baskın → bağımsız doğrulama → kapı.

Kipler (tools/kabul/h1/tanim.json "kipler"):
  gelistirici     kalibrasyon/hata ayıklama; --sadece ile alt küme; kabul kanıtı DEĞİL
  acik_prova      açık girdilerle tam 1.024 yörünge; bütün bağlar kabul kipindeki gibi; kabul kanıtı DEĞİL
  bagimsiz_kabul  ayrı salt okunur ortam, önceden kayıtlı taahhüt; her belirsizlikte BAŞLAMAZ (fail-closed)

Girdi katmanları (döngüsüz): tanim.json (sabit, ağaçta) → --manifest (aday/koşucu, açık, ağaç dışı) → --girdi (gizli tohum
paketi; taahhüt = baytlarının SHA-256'sı; baytlar bir kez okunur ve AYNI baytlar ayrıştırılır) → --taahhut-kaydi (aday dışı,
SHA-256'sı --taahhut-kaydi-sha ile önceden bildirilen kayıt). Tohumlar komut satırında yer almaz.

Kayıt noktası: her yörünge `yorunge/<etiket>/` dizinine yalnız TAMAMLANINCA atomik olarak taşınır (`.deneme-*` geçici
dizini). Yeniden çalıştırmada yarım denemeler silinir ve baştan koşulur; tamamlanmış yörünge, koşu kimliği ve dosya
karmaları eşleşirse yeniden kullanılır, eşleşmezse koşu DURUR (başka koşu/commit/girdi karışmaz).
Değişken işletim verisi (süre, makine) `isletim.jsonl`'dedir; bilimsel dosyalar (ortak.BILIMSEL) belirlenimcidir.

Çıkış: 0 = koşu bitti ve doğrulayıcı geçerli dedi (kapı sonucu ayrıca durum.json'da); 2 = koşu bitmedi / geçersiz;
3 = girdi/ortam reddi (başlamadı).
"""
import argparse
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
import fcntl
import gzip
import json
import os
from pathlib import Path
import platform
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ortak import (BILIMSEL, DEPO, ISLETIM, PYTHON_EN_AZ, VARSAYILAN_HALK, etkin_girdiler, gz_yaz, kanonik, kosucu_kimligi,  # noqa: E402
                   sha_bayt, sha_dosya, yorungeler)

KIPLER = ('gelistirici', 'acik_prova', 'bagimsiz_kabul')
U32 = 2 ** 32
KAPAT = 3
DURAKLATILDI = 4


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


# --------------------------------------------------------------------------- girdi katmanları
# 1 tanım (aday ağacında, sabit) → 2 aday manifesti (açık, ağaç dışı) → 3 gizli paket (taahhüt = SHA-256) → 4 taahhüt kaydı (aday dışı).
# Hiçbir katman sonrakini okumaz: kayıt ya da paket değişince tanım, koşucu kimliği ve aday commit'i DEĞİŞMEZ (döngü yok).
MANIFEST_ALANLARI = {'sema', 'kip', 'aday', 'tanim_sha256', 'kosucu', 'etkin_girdi_ozeti', 'snapshot_savas'}
PAKET_ALANLARI = {'sema', 'aday_manifest_sha256', 'ekonomi_tohumlari', 'baskin_tohumu'}
PAKET_ISTEGE = {'ortak_ornekler', 'not'}


def _json(bayt, ad):
    try:
        x = json.loads(bayt)
    except ValueError as hata:
        raise Ret(f'{ad} JSON değil: {hata}') from None
    if not isinstance(x, dict):
        raise Ret(f'{ad} nesne olmalı')
    return x


def etkin_ozet():
    return sha_bayt(kanonik(etkin_girdiler(DEPO)))


def manifest_oku(yol, kip, tanim, tanim_sha):
    bayt = Path(yol).read_bytes()
    m = _json(bayt, 'aday manifesti')
    if set(m) != MANIFEST_ALANLARI:
        raise Ret(f'aday manifesti şeması: eksik {sorted(MANIFEST_ALANLARI - set(m))}, tanınmayan {sorted(set(m) - MANIFEST_ALANLARI)}')
    if m['sema'] != 'korant-h1-aday/1':
        raise Ret('aday manifesti şeması korant-h1-aday/1 değil')
    if m['kip'] != kip:
        raise Ret(f'manifest kipi ({m["kip"]}) komut kipiyle ({kip}) aynı değil')
    if not re.fullmatch(r'[0-9a-f]{40}', str(m['aday'])):
        raise Ret('aday tam 40 karakterlik commit SHA olmalı')
    if m['tanim_sha256'] != tanim_sha:
        raise Ret('manifest başka bir ölçüm tanımına bağlı (tanim_sha256 uyuşmuyor)')
    if m['kosucu'] != kosucu_kimligi(DEPO):
        raise Ret('manifest başka bir koşucuya bağlı (kosucu SHA-256 uyuşmuyor)')
    if m['etkin_girdi_ozeti'] != etkin_ozet():
        raise Ret('manifest başka etkin girdilere bağlı (etkin_girdi_ozeti uyuşmuyor)')
    n = m['snapshot_savas']
    if type(n) is not int or not 3 <= n <= 1024:
        raise Ret('snapshot_savas 3–1024 tam sayı olmalı')
    return m, bayt, sha_bayt(bayt)


def paket_oku(yol, taahhut, kip, tanim, manifest_sha):
    bayt = Path(yol).read_bytes()             # tek okuma: aşağıdaki her şey bu baytlardan
    ozet = sha_bayt(bayt)
    if kip == 'bagimsiz_kabul' and not taahhut:
        raise Ret('bağımsız kabul: --taahhut zorunlu')
    if taahhut and taahhut != ozet:
        raise Ret('taahhüt ↔ gizli paket bağı tutmuyor (paket baytlarının SHA-256\'sı taahhütle aynı değil)')
    g = _json(bayt, 'gizli paket')
    eksik, fazla = PAKET_ALANLARI - set(g), set(g) - PAKET_ALANLARI - PAKET_ISTEGE
    if eksik or fazla:
        raise Ret(f'gizli paket şeması: eksik {sorted(eksik)}, tanınmayan {sorted(fazla)}')
    if g['sema'] != 'korant-h1-gizli/1':
        raise Ret('gizli paket şeması korant-h1-gizli/1 değil')
    if g['aday_manifest_sha256'] != manifest_sha:
        raise Ret('gizli paket başka bir aday manifestine bağlı (aday_manifest_sha256 uyuşmuyor)')
    tohumlar = g['ekonomi_tohumlari']
    if (type(tohumlar) is not list or len(tohumlar) != tanim['bloklar'] or len(set(tohumlar)) != len(tohumlar)
            or any(type(t) is not int or not 0 <= t <= U32 - tanim['ekonomi']['tohum_genisligi'] for t in tohumlar)):
        raise Ret(f'ekonomi_tohumlari {tanim["bloklar"]} benzersiz, aralıkta tam sayı olmalı')
    if type(g['baskin_tohumu']) is not int or not 0 <= g['baskin_tohumu'] <= U32 - 2:
        raise Ret('baskin_tohumu aralıkta tam sayı olmalı')
    return g, bayt, ozet


def kayit_oku(yol, beklenen_sha, taahhut, manifest_sha, kip, cikti):
    """Aday dışı, önceden kayıtlı taahhüt kaynağı. Kabulde zorunlu; diğer kiplerde verilirse aynı denetim."""
    if yol is None:
        if kip == 'bagimsiz_kabul':
            raise Ret('bağımsız kabul: --taahhut-kaydi ve --taahhut-kaydi-sha zorunlu (taahhüdün önceden kayıtlı kaynağı)')
        return None, None, None
    yol = Path(yol).resolve()
    if not beklenen_sha:
        raise Ret('--taahhut-kaydi-sha verilmeli (kaydın SHA-256\'sı koşudan önce bildirilir)')
    if yol == DEPO or DEPO in yol.parents:
        raise Ret('taahhüt kaydı aday kaynak ağacının içinde; aday dışında korunan kaynak olmalı')
    if yol == cikti or cikti in yol.parents:
        raise Ret('taahhüt kaydı koşu çıktı dizininin içinde olamaz')
    bayt = yol.read_bytes()
    if sha_bayt(bayt) != beklenen_sha:
        raise Ret('taahhüt kaydının SHA-256\'sı bildirilen değerle aynı değil (kayıt değişmiş ya da yanlış kayıt)')
    k = _json(bayt, 'taahhüt kaydı')
    if k.get('sema') != 'korant-h1-taahhut-kaydi/1' or not isinstance(k.get('kayitlar'), list):
        raise Ret('taahhüt kaydı şeması korant-h1-taahhut-kaydi/1 değil')
    es = [x for x in k['kayitlar'] if isinstance(x, dict) and x.get('taahhut') == taahhut]
    if len(es) != 1:
        raise Ret('taahhüt kayıtta yok ya da birden çok kez var (belirsiz taahhüt)' if es else 'taahhüt kayıtta yok (eksik kayıt)')
    e = es[0]
    if set(e) != {'taahhut', 'aday_manifest_sha256', 'kayit_tarihi', 'yetkili'} or not e['yetkili'] or not e['kayit_tarihi']:
        raise Ret('taahhüt kaydı girdisi eksik alanlı (yetkili/kayıt tarihi)')
    if e['aday_manifest_sha256'] != manifest_sha:
        raise Ret('kayıttaki taahhüt başka bir aday manifesti için (yanlış aday/koşucu)')
    return k, bayt, sha_bayt(bayt)


def girdiler_oku(a, tanim, tanim_sha, cikti):
    m, m_bayt, m_sha = manifest_oku(a.manifest, a.kip, tanim, tanim_sha)
    g, g_bayt, g_sha = paket_oku(a.girdi, a.taahhut, a.kip, tanim, m_sha)
    k, k_bayt, k_sha = kayit_oku(a.taahhut_kaydi, a.taahhut_kaydi_sha, g_sha, m_sha, a.kip, cikti)
    birlesik = {**g, 'kip': m['kip'], 'aday': m['aday'], 'tanim_sha256': m['tanim_sha256'], 'kosucu': m['kosucu'],
                'snapshot_savas': m['snapshot_savas']}
    return birlesik, {'manifest': (m_bayt, m_sha), 'paket': (g_bayt, g_sha), 'kayit': (k_bayt, k_sha)}


def snapshot_denetimi(tanim, kip, n):
    """Snapshot başına savaş sayısının tanıma bağı (§11.3: resmî 64; günlük hak 3 ayrı kavramdır).
    bagimsiz_kabul: resmî değer dolu ve girdi = resmî; acik_prova: girdi = resmî (resmî yoksa tarihsel prova_degeri);
    resmî ile prova_degeri ayrışırsa tanım tutarsız (RET). gelistirici serbest (3–1024 manifestte denetlenir)."""
    s = tanim['snapshot_savas']
    resmi, prova = s.get('resmi'), s.get('prova_degeri')
    if resmi is not None and (type(resmi) is not int or resmi < tanim['baskin']['gunluk_hak']):
        raise Ret(f'tanım: snapshot_savas.resmi geçersiz ({resmi})')
    if resmi is not None and prova != resmi:
        raise Ret(f'tanım tutarsız: snapshot_savas.resmi ({resmi}) ≠ prova_degeri ({prova})')
    if kip == 'bagimsiz_kabul' and (resmi is None or n != resmi):
        raise Ret(f'snapshot başına savaş sayısı resmî tanımla bağlı değil (resmî: {resmi}, girdi: {n}; durum {s.get("durum")})')
    if kip == 'acik_prova' and n != (prova if resmi is None else resmi):
        raise Ret(f'açık prova resmî/dondurulmuş prova değeriyle koşulur (tanim.json snapshot_savas; beklenen '
                  f'{prova if resmi is None else resmi}, girdi {n})')
    return resmi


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
            'python': platform.python_version(), 'python_gerekli': '>=3.11', 'scipy': scipy_surum}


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
        try:
            kayit = oku_json(son / 'tamam.json')
            kimlik = kayit['kosu_kimligi']
            dosyalar = kayit['dosyalar']
        except (OSError, ValueError, KeyError, TypeError) as hata:
            raise Gecersiz(f'{y["etiket"]}: kayıt noktası bozuk (tamam.json: {hata})') from None
        if kimlik != ctx['kimlik']:
            raise Gecersiz(f'{y["etiket"]}: kayıt noktası başka bir koşuya ait (çapraz commit/girdi/manifest)')
        if not isinstance(dosyalar, dict):
            raise Gecersiz(f'{y["etiket"]}: kayıt noktası dosyaları geçersiz')
        for ad, ozet in dosyalar.items():
            if not (son / ad).is_file() or sha_dosya(son / ad) != ozet:
                raise Gecersiz(f'{y["etiket"]}: kayıt noktası dosyası bozuk ({ad})')
        if sorted(p.name for p in son.iterdir()) != sorted([*dosyalar, 'tamam.json']):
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
    anlik_obj = [json.loads(s) for s in ham_satirlar]
    denetle_anlik(anlik_obj, tohum, tanim, halk)
    ufuk_gun = tanim['baskin']['ufuk_gun']
    ufuk = b''.join(s for s, obj in zip(ham_satirlar, anlik_obj) if obj['day'] <= ufuk_gun)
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
    p.add_argument('--manifest', type=Path, required=True, help='aday/koşucu manifesti (korant-h1-aday/1; aday ağacı dışında)')
    p.add_argument('--girdi', type=Path, required=True, help='gizli tohum paketi (korant-h1-gizli/1)')
    p.add_argument('--taahhut', help='bağımsız kabulde zorunlu: gizli paket baytlarının SHA-256\'sı')
    p.add_argument('--taahhut-kaydi', type=Path, help='bağımsız kabulde zorunlu: aday dışı taahhüt kaydı (korant-h1-taahhut-kaydi/1)')
    p.add_argument('--taahhut-kaydi-sha', help='taahhüt kaydının önceden bildirilen SHA-256\'sı')
    p.add_argument('--jobs', type=int, default=4, help='paralel işçi (0 = otomatik CPU)')
    p.add_argument('--en-cok-yorunge', type=int, default=0, help='bu çağrıda yeni koşulacak en çok yörünge (0 = sınırsız)')
    p.add_argument('--sure-butcesi', type=float, default=0.0, help='yumuşak süre bütçesi, sn (0 = sınırsız)')
    p.add_argument('--ilerleme', action='store_true', help='stderr üzerine ilerleme özeti bas')
    p.add_argument('--sadece', help='yalnız geliştirici kipinde: virgüllü etiket listesi (alt küme)')
    p.add_argument('--node', help='yalnız geliştirici kipinde: node yolu (test sarmalayıcısı için)')
    p.add_argument('--dogrulama-yok', action='store_true', help='yalnız geliştirici: sonda doğrulayıcıyı çağırma')
    a = p.parse_args(argv)
    cikti = a.cikti.resolve()
    try:
        if sys.version_info < PYTHON_EN_AZ:
            raise Ret(f'Python {".".join(map(str, PYTHON_EN_AZ))}+ gerekli (bulunan {platform.python_version()})')
        if a.kip != 'gelistirici' and (a.sadece or a.node or a.dogrulama_yok):
            raise Ret('--sadece/--node/--dogrulama-yok yalnız geliştirici kipinde')
        if a.jobs < 0:
            raise Ret('--jobs 0 veya pozitif olmalı')
        if a.en_cok_yorunge < 0:
            raise Ret('--en-cok-yorunge negatif olamaz')
        if a.sure_butcesi < 0:
            raise Ret('--sure-butcesi negatif olamaz')
        tanim_bayt = (DEPO / 'tools/kabul/h1/tanim.json').read_bytes()
        tanim, tanim_sha = json.loads(tanim_bayt), sha_bayt(tanim_bayt)
        girdi, katman = girdiler_oku(a, tanim, tanim_sha, cikti)
        snapshot_denetimi(tanim, a.kip, girdi['snapshot_savas'])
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
    isciler = min(os.cpu_count() or 2, 8) if a.jobs == 0 else a.jobs
    hedef = yorungeler(tanim)
    if a.sadece:
        istenen = set(a.sadece.split(','))
        hedef = [y for y in hedef if y['etiket'] in istenen]
        if len(hedef) != len(istenen):
            print(json.dumps({'durum': 'RET', 'neden': 'bilinmeyen etiket'}, ensure_ascii=False))
            return KAPAT
    kosu = {'sema': 'korant-h1-kosu/1', 'kip': a.kip, 'aday': girdi['aday'], 'agac_temiz': ortam['agac_temiz'],
            'tanim_sha256': tanim_sha, 'aday_manifest_sha256': katman['manifest'][1], 'gizli_paket_sha256': katman['paket'][1],
            'taahhut_kaydi_sha256': katman['kayit'][1], 'kosucu': girdi['kosucu'],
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
        yaz_atomik(cikti / 'aday_manifest.json', katman['manifest'][0])     # açık katman
        if katman['kayit'][0] is not None:
            yaz_atomik(cikti / 'taahhut_kaydi.json', katman['kayit'][0])   # açık: yalnız taahhüt özetleri
        if a.kip != 'bagimsiz_kabul':                   # gizli paket çıktı dizinine kopyalanmaz
            yaz_atomik(cikti / 'girdi.json', katman['paket'][0])
        kimlik = sha_dosya(kayitli)
        isletim_kilit = threading.Lock()

        def isletim(olay):
            with isletim_kilit, (cikti / 'isletim.jsonl').open('a') as akis:
                akis.write(json.dumps({'zaman': time.strftime('%Y-%m-%dT%H:%M:%S'), **olay}, ensure_ascii=False) + '\n')

        isletim({'olay': 'basla', 'kip': a.kip, 'jobs': isciler, 'makine': platform.node(), 'pid': os.getpid()})
        ctx = {'cikti': cikti, 'kimlik': kimlik, 'girdi': girdi, 'tanim': tanim, 'node': node, 'isletim': isletim}
        hatalar = []
        dur_olay = threading.Event()
        dur_neden = None

        def is_(y):
            try:
                return yorunge_kos(y, ctx)
            except Gecersiz as hata:
                with isletim_kilit:
                    hatalar.append(str(hata))
                isletim({'olay': 'gecersiz', 'etiket': y['etiket'], 'neden': str(hata)})
                return None

        hazir_hedef = [y for y in hedef if (cikti / 'yorunge' / y['etiket']).is_dir()]
        kalan_hedef = [y for y in hedef if not (cikti / 'yorunge' / y['etiket']).is_dir()]
        sonuc = []
        t_basla = time.monotonic()

        def durdur(signum, _frame):
            nonlocal dur_neden
            if dur_neden is None:
                dur_neden = f'sinyal:{signum}'
            dur_olay.set()

        onceki_sig = {}
        for sig in (signal.SIGINT, signal.SIGTERM):
            try:
                onceki_sig[sig] = signal.getsignal(sig)
                signal.signal(sig, durdur)
            except ValueError:
                pass
        try:
            with ThreadPoolExecutor(max_workers=isciler) as havuz:
                if hazir_hedef:
                    sonuc.extend(havuz.map(is_, hazir_hedef))
                if not hatalar and kalan_hedef:
                    aktif = {}
                    indeks = 0
                    yeni_baslatilan = 0
                    while indeks < len(kalan_hedef) or aktif:
                        while len(aktif) < isciler and indeks < len(kalan_hedef):
                            if dur_olay.is_set():
                                break
                            if a.en_cok_yorunge and yeni_baslatilan >= a.en_cok_yorunge:
                                dur_neden = 'yorunge_limiti'
                                dur_olay.set()
                                break
                            if a.sure_butcesi and (time.monotonic() - t_basla) >= a.sure_butcesi:
                                dur_neden = 'sure_butcesi'
                                dur_olay.set()
                                break
                            y = kalan_hedef[indeks]
                            indeks += 1
                            yeni_baslatilan += 1
                            aktif[havuz.submit(is_, y)] = y
                        if not aktif:
                            break
                        biten, _ = wait(aktif, return_when=FIRST_COMPLETED)
                        for fut in biten:
                            y = aktif.pop(fut)
                            r = fut.result()
                            sonuc.append(r)
                            if a.ilerleme:
                                gecen = max(0.01, time.monotonic() - t_basla)
                                yeni_tam = sum(1 for x in sonuc[len(hazir_hedef):] if x == 'kosuldu')
                                eta = ((len(kalan_hedef) - len(sonuc) + len(hazir_hedef)) * gecen / max(1, yeni_tam)) if yeni_tam else 0.0
                                print(f'[h1] {len(sonuc)}/{len(hedef)} (yeni={yeni_tam}, eta={eta:.0f}sn) son={y["etiket"]}',
                                      file=sys.stderr, flush=True)
        finally:
            for sig, eski in onceki_sig.items():
                try:
                    signal.signal(sig, eski)
                except ValueError:
                    pass

        tamamlanan = sum(1 for r in sonuc if r in ('kosuldu', 'yeniden_kullanildi'))
        kalan = len(hedef) - tamamlanan
        duraklatildi = bool(kalan > 0 and not hatalar and dur_olay.is_set())
        kosu_bitti = not hatalar and kalan == 0
        dogrulama = None
        if kosu_bitti and not a.dogrulama_yok:
            komut = [sys.executable, str(DEPO / 'tools/kabul/h1/h1_dogrula.py'), str(cikti), '--kaynak', str(DEPO),
                     '--cikti', str(cikti / 'analiz.json'), '--iddia', a.kip, '--jobs', str(isciler)]
            if a.kip == 'bagimsiz_kabul':
                komut += ['--girdi', str(a.girdi.resolve())]
            r = subprocess.run(komut, capture_output=True, text=True)
            dogrulama = oku_json(cikti / 'analiz.json') if (cikti / 'analiz.json').exists() else None
            if r.returncode not in (0, 1) or dogrulama is None:
                hatalar.append(f'doğrulayıcı çalışmadı: {r.stderr[-400:]}')
        gecerli = bool(dogrulama and dogrulama['altyapi_gecerli'])
        durum = {'sema': 'korant-h1-durum/1', 'kip': a.kip, 'kosu_bitti': kosu_bitti, 'altyapi_gecerli': gecerli,
                 'duraklatildi': duraklatildi, 'duraklatma_nedeni': dur_neden if duraklatildi else None,
                 'tamamlanan_yorunge': tamamlanan, 'kalan_yorunge': kalan,
                 'kapi1': dogrulama['kapi1']['gecti'] if gecerli and dogrulama.get('kapi1') else None,
                 'xp': dogrulama['xp']['gecti'] if gecerli and dogrulama.get('xp') else None,
                 'hesaplama_tamam': kosu_bitti and gecerli,
                 # F4: yalnız bağımsız kabul kipi + geçerli altyapı + tam kapsam + bütün bağlayıcı kapılar (Kapı 1, XP)
                 'kabul_kaniti': bool(a.kip == 'bagimsiz_kabul' and gecerli and dogrulama.get('kabul_kaniti') is True),
                 'sinif': {'gelistirici': 'geliştirici kalibrasyonu — kabul kanıtı DEĞİL',
                           'acik_prova': 'açık prova — kabul kanıtı DEĞİL',
                           'bagimsiz_kabul': 'bağımsız kabul koşusu'}[a.kip],
                 'yorunge': {'kosuldu': sonuc.count('kosuldu'), 'yeniden_kullanildi': sonuc.count('yeniden_kullanildi'),
                             'gecersiz': len(hatalar)}, 'hatalar': hatalar[:20]}
        yaz_atomik(cikti / 'durum.json', json.dumps(durum, ensure_ascii=False, indent=1).encode() + b'\n')
        if duraklatildi:
            isletim({'olay': 'duraklatildi', 'neden': dur_neden, 'tamamlanan': tamamlanan, 'kalan': kalan})
        isletim({'olay': 'bitti', **{k: durum[k] for k in ('kosu_bitti', 'altyapi_gecerli', 'kapi1', 'duraklatildi')}})
        print(json.dumps(durum, ensure_ascii=False))
        if duraklatildi:
            return DURAKLATILDI
        return 0 if (kosu_bitti and (gecerli or a.dogrulama_yok)) else 2


if __name__ == '__main__':
    raise SystemExit(main())
