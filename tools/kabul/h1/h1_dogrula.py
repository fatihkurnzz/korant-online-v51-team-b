#!/usr/bin/env python3
"""H1 bağımsız doğrulayıcı ve kapı analizi — koşucudan (h1_kos.py) BAĞIMSIZ yeniden hesaplama.

Bu dosya koşucuyu ve onun yardımcılarını import ETMEZ. Ham kanıttan yeniden kurar ve denetler:
  - koşu kimliği (kosu.json SHA-256), etkin girdi SHA'ları ↔ dondurulmuş kaynak ağacı, koşucu/tanım SHA'ları
  - katmanlar: aday manifesti (kosu.json aday_manifest_sha256) ↔ gizli paket (gizli_paket_sha256 = taahhüt) ↔ taahhüt kaydı (kabulde)
  - beklenen 1.024 yörüngenin tamamı; eksik / tekrarlı / fazladan / yarım (.deneme-*) kayıt yok
  - her dosyanın karması; anlık görüntü ↔ baskın satırı bağı (seviye, kuşanılan eşyalar)
  - takvim (başlangıç tarihinden bağımsız hesaplanan cumartesi/pazar günleri), gün başına savaş sayısı
  - baskın tohum formülü, ekonomi/baskın ortam değişkenleri ve komutları
  - sabit noktalı ödeme: payUnits, ham D/H/A/M/C/acts/eff/bHp'den Python'da yeniden hesaplanır (katki.js sabitleri
    dondurulmuş ağaçtan veri olarak çıkarılır, formül burada ayrı yazılmıştır)
  - yasal kuşanım: her kuşanılan eşyanın artısı Örs tavanını (maxPlusOf) aşmaz
Kapı 1: 16 blok ortalaması, Student-t (15 sd) %95 GA, tamamı [0,285; 0,315] içinde.

Çıkış: 0 = altyapı geçerli (kapı sonucu analizde), 1 = geçersiz kanıt, 2 = kullanım hatası.
"""
import argparse
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime, timedelta, timezone
from fractions import Fraction
import gzip
import hashlib
import json
import math
import os
from pathlib import Path
import shutil
import statistics
import subprocess
import sys

T975_15 = 2.131449545559323   # t(0,975; 15); scipy varsa onunla çapraz doğrulanır
U32 = 2 ** 32
HALK = {'sur': 'sancak', 'agu': 'ocak', 'otaci': 'ocak', 'alaz': 'sancak',
        'yaran': 'ocak', 'nisanci': 'sancak', 'bozan': 'sancak', 'boran': 'ocak'}
KOK_DOSYALARI = {'kosu.json', 'kosu.kilit', 'girdi.json', 'aday_manifest.json', 'taahhut_kaydi.json', 'isletim.jsonl', 'durum.json',
                 'analiz.json', 'ozet_disari.json', 'yorunge'}


def sha(veri):
    return hashlib.sha256(veri).hexdigest()


def sha_yol(yol):
    with Path(yol).open('rb') as akis:
        return hashlib.file_digest(akis, 'sha256').hexdigest()


class Defter:
    def __init__(self):
        self.hatalar, self.sayac = [], defaultdict(int)

    def bak(self, kosul, mesaj, ad=None):
        if ad:
            self.sayac[ad] += 1
        if not kosul:
            self.hatalar.append(mesaj)
        return kosul


def js_round(x):
    return math.floor(x + 0.5)


def koz_pay_units(r, K, milli):
    """katki.js kozPay'in bağımsız Python karşılığı (yalnız payUnits ve ok)."""
    B = max(1, r.get('bHp') or 1)
    acts = r.get('acts') or 0
    eff_r = (r.get('eff') or 0) / acts if acts else 0
    d = max(0, r.get('D') or 0) / B
    parca = {c: min(K['cap'][c], K['w'][c] * max(0, r.get(c) or 0) / B) for c in ('H', 'A', 'M', 'C')}
    sup = min(K['cap']['sup'], parca['H'] + parca['A'] + parca['M'] + parca['C'])
    sc = d + sup
    if acts < K['minActs'] or eff_r < K['minEff'] or not ((r.get('D') or 0) > 0) or sc < K['minSc']:
        return 0, 0
    x = max(0, sc - K['minSc'])
    bonus = js_round(K['bonusCap'] * -math.expm1(-x / K['kap']) * milli)
    return 1, js_round(K['base'] * milli) + bonus


def takvim(tanim):
    bas = datetime.fromisoformat(tanim['baskin']['baslangic'])
    # anlık görüntü günü d → (d-1). gün; o günün son oturumu (+18 sa) + 1 sa; UTC+3 sunucu saatinde cumartesi/pazar
    return [d for d in range(1, tanim['baskin']['ufuk_gun'] + 1)
            if (bas + timedelta(days=d - 1, hours=19)).astimezone(timezone(timedelta(hours=3))).weekday() >= 5]


def snapshot_beklenen(tanim, kip):
    """Koşucudan bağımsız: kipe göre beklenen snapshot başına savaş sayısı ve tanım tutarlılığı (§11.3 resmî 64).
    Döner (beklenen N ya da None, tanım hatası ya da None). Kabulde resmî zorunlu; açık provada resmî, yoksa prova_degeri."""
    s = tanim['snapshot_savas']
    resmi, prova = s.get('resmi'), s.get('prova_degeri')
    if resmi is not None and (type(resmi) is not int or resmi < tanim['baskin']['gunluk_hak']):
        return None, f'snapshot_savas.resmi geçersiz ({resmi})'
    if resmi is not None and prova != resmi:
        return None, f'snapshot_savas.resmi ({resmi}) ≠ prova_degeri ({prova})'
    if kip == 'bagimsiz_kabul':
        return resmi, None
    if kip == 'acik_prova':
        return (prova if resmi is None else resmi), None
    return None, None


def beklenen_yorungeler(tanim):
    cikti = []
    for blok in range(tanim['bloklar']):
        j = 0
        for yol in tanim['uzmanliklar']:
            for kademe in tanim['kademeler']:
                for takas in tanim['halk_takasi']:
                    cikti.append(dict(etiket=f'b{blok:02d}-{yol}-{kademe}-{takas}', blok=blok, j=j, yol=yol,
                                      kademe=kademe, takas=takas, tohum_indisi=blok * 64 + j))
                    j += 1
    return cikti


def etkin(kaynak, kosu):
    """kosu.json'daki etkin girdi listesinin AYNI yolları kaynakta yeniden karmalanır; liste kapsamı da denetlenir."""
    kaynak = Path(kaynak)
    gercek = {ad: sha_yol(kaynak / ad) if (kaynak / ad).is_file() else None for ad in kosu['etkin_girdiler']}
    paylasilan = {str(p.relative_to(kaynak)) for p in (kaynak / 'oyun-son/shared').rglob('*') if p.is_file()}
    return gercek, paylasilan


def _betacf(a, b, x):
    qab, qap, qam = a + b, a + 1.0, a - 1.0
    c, d = 1.0, 1.0 - qab * x / qap
    if abs(d) < 1e-300:
        d = 1e-300
    d = 1.0 / d
    h = d
    for m in range(1, 201):
        m2 = 2 * m
        for aa in (m * (b - m) * x / ((qam + m2) * (a + m2)),
                   -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))):
            d = 1.0 + aa * d
            if abs(d) < 1e-300:
                d = 1e-300
            c = 1.0 + aa / c
            if abs(c) < 1e-300:
                c = 1e-300
            d = 1.0 / d
            delta = d * c
            h *= delta
            if abs(delta - 1.0) < 3e-15:
                return h
    return h


def _betainc(a, b, x):
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    bt = math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log(1.0 - x))
    if x < (a + 1.0) / (a + b + 2.0):
        return bt * _betacf(a, b, x) / a
    return 1.0 - bt * _betacf(b, a, 1.0 - x) / b


def _t_ppf_975(df):
    if df == 1:
        return 1.0 / math.tan(math.pi * 0.025)
    if df == 2:
        return math.sqrt(2.0) * 0.95 / math.sqrt(1.0 - 0.95 * 0.95)
    lo, hi = 1.5, 4.5
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if _betainc(0.5 * df, 0.5, df / (df + mid * mid)) > 0.05:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def t_carpani(n):
    if n < 2:
        raise ValueError('GA için en az 2 blok gerekli')
    saf = _t_ppf_975(n - 1)
    try:
        from scipy.stats import t
        deger = float(t.ppf(.975, n - 1))
    except ImportError:
        deger = None
    if deger is not None and abs(deger - saf) > 1e-12:
        raise RuntimeError('scipy t(0,975;df) saf Python hesabıyla uyuşmuyor')
    if n == 16:
        if abs(saf - T975_15) > 1e-12:
            raise RuntimeError('t(0,975;15) sabitle uyuşmuyor')
        return T975_15
    return saf


def ga(ortalamalar):
    n = len(ortalamalar)
    m = statistics.fmean(ortalamalar)
    s = statistics.stdev(ortalamalar)
    t_val = t_carpani(n)
    yari = t_val * s / math.sqrt(n)
    return {'n_blok': n, 'ortalama': m, 'sd': s, 't': t_val, 'ga95': [m - yari, m + yari]}


def dogrula(dizin, kaynak, girdi_yolu=None, iddia=None, jobs=1):
    D = Defter()
    dizin, kaynak = Path(dizin), Path(kaynak)
    kosu_bayt = (dizin / 'kosu.json').read_bytes()
    kosu = json.loads(kosu_bayt)
    kimlik = sha(kosu_bayt)
    tanim_bayt = (kaynak / 'tools/kabul/h1/tanim.json').read_bytes()
    tanim = json.loads(tanim_bayt)
    kip = kosu['kip']
    D.bak(kip in ('gelistirici', 'acik_prova', 'bagimsiz_kabul'), f'bilinmeyen kip {kip}')
    if iddia:
        D.bak(iddia == kip, f'çıktı "{iddia}" olarak sunuldu ama koşu kipi "{kip}" (açık prova/geliştirici kabul sayılamaz)')
    D.bak(kosu['tanim_sha256'] == sha(tanim_bayt), 'tanım SHA-256 kaynakla uyuşmuyor')
    # koşucu ve etkin girdi bağı (dondurulmuş kaynak ağacı)
    for ad, ozet in kosu['kosucu'].items():
        D.bak((kaynak / ad).is_file() and sha_yol(kaynak / ad) == ozet, f'koşucu dosyası uyuşmuyor: {ad}', 'kosucu')
    gercek, paylasilan = etkin(kaynak, kosu)
    for ad, ozet in kosu['etkin_girdiler'].items():
        D.bak(gercek[ad] == ozet, f'etkin girdi uyuşmuyor: {ad}', 'etkin_girdi')
    D.bak(paylasilan <= set(kosu['etkin_girdiler']), 'kaynaktaki shared/ dosyalarının bir kısmı manifestte yok')
    D.bak(set(kosu['kosucu']) <= set(kosu['etkin_girdiler']), 'koşucu dosyaları etkin girdilerde değil')
    if kip != 'gelistirici':
        D.bak(kosu['agac_temiz'] is True, 'aday ağacı temiz değildi')
        D.bak(kosu['alt_kume'] is None, 'alt küme yalnız geliştirici kipinde olabilir')
    # katman 2: aday manifesti (açık) — koşu manifestiyle ve etkin girdilerle bağ
    m_bayt = (dizin / 'aday_manifest.json').read_bytes()
    D.bak(sha(m_bayt) == kosu['aday_manifest_sha256'], 'aday manifesti koşu kaydındaki SHA-256 ile uyuşmuyor')
    man = json.loads(m_bayt)
    D.bak(man.get('sema') == 'korant-h1-aday/1' and man['kip'] == kip and man['aday'] == kosu['aday']
          and man['tanim_sha256'] == kosu['tanim_sha256'] and man['kosucu'] == kosu['kosucu']
          and man['snapshot_savas'] == kosu['snapshot_savas'], 'aday manifesti alanları koşu kaydıyla uyuşmuyor')
    ozet = sha(json.dumps(kosu['etkin_girdiler'], ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode())
    D.bak(man['etkin_girdi_ozeti'] == ozet, 'aday manifestinin etkin girdi özeti koşunun etkin girdileriyle uyuşmuyor')
    # katman 3: gizli paket ↔ taahhüt ↔ manifest
    girdi_yolu = Path(girdi_yolu) if girdi_yolu else dizin / 'girdi.json'
    girdi_bayt = girdi_yolu.read_bytes()
    D.bak(sha(girdi_bayt) == kosu['gizli_paket_sha256'], 'gizli paket baytları koşu kaydındaki taahhütle uyuşmuyor')
    girdi = json.loads(girdi_bayt)
    D.bak(girdi.get('sema') == 'korant-h1-gizli/1' and girdi['aday_manifest_sha256'] == kosu['aday_manifest_sha256'],
          'gizli paket başka bir aday manifestine bağlı')
    N = kosu['snapshot_savas']
    resmi = tanim['snapshot_savas']['resmi']
    beklenen_n, tanim_hatasi = snapshot_beklenen(tanim, kip)
    D.bak(tanim_hatasi is None, f'tanım: {tanim_hatasi}')
    if kip == 'bagimsiz_kabul':
        D.bak(resmi is not None and N == resmi, f'snapshot savaş sayısı resmî tanımla uyuşmuyor ({N} ↔ {resmi})')
        # katman 4: aday dışı taahhüt kaydı (açık kopya koşu dizininde)
        kd = dizin / 'taahhut_kaydi.json'
        if D.bak(kd.is_file() and kosu.get('taahhut_kaydi_sha256') == sha(kd.read_bytes()), 'taahhüt kaydı yok ya da SHA-256 uyuşmuyor'):
            es = [x for x in json.loads(kd.read_bytes()).get('kayitlar', []) if x.get('taahhut') == kosu['gizli_paket_sha256']]
            D.bak(len(es) == 1 and es[0].get('aday_manifest_sha256') == kosu['aday_manifest_sha256'] and es[0].get('yetkili'),
                  'taahhüt kayıtta tek ve bu aday manifesti için değil')
    elif kip == 'acik_prova':
        D.bak(N == beklenen_n, f'açık prova resmî/dondurulmuş prova değeriyle koşulmamış ({N} ↔ {beklenen_n})')
    D.bak(type(N) is int and N >= tanim['baskin']['gunluk_hak'], 'snapshot savaş sayısı günlük haktan küçük')
    # Örs tavanı ve ödeme sabitleri: dondurulmuş ağaçtan veri olarak
    node = shutil.which('node') or 'node'
    veri = json.loads(subprocess.check_output([node, '--experimental-default-type=module',
                                               str(kaynak / 'tools/kabul/h1/cikar.mjs'), str(kaynak / 'oyun-son')]))
    K, milli, tam = veri['katki'], veri['birim']['milli'], veri['birim']['tam']
    tavan = veri['max_plus']
    gunler = takvim(tanim)
    D.bak(gunler == tanim['baskin']['beklenen_baskin_gunleri'], 'tanımdaki baskın günleri takvimle uyuşmuyor')
    # kapsam
    beklenen = beklenen_yorungeler(tanim)
    if kosu['alt_kume'] is not None:
        beklenen = [y for y in beklenen if y['etiket'] in set(kosu['alt_kume'])]
        D.bak(len(beklenen) == len(kosu['alt_kume']), 'alt kümede bilinmeyen etiket')
    D.bak(len({y['etiket'] for y in beklenen}) == len(beklenen), 'beklenen etiketler benzersiz değil')
    D.bak(len(set(girdi['ekonomi_tohumlari'])) == tanim['bloklar'] == len(girdi['ekonomi_tohumlari']),
          'blok tohumları benzersiz/eksiksiz değil')
    D.bak(set(p.name for p in dizin.iterdir()) <= KOK_DOSYALARI, f'çıktı kökünde beklenmeyen dosya: '
          f'{sorted(set(p.name for p in dizin.iterdir()) - KOK_DOSYALARI)}')
    var = sorted(p.name for p in (dizin / 'yorunge').iterdir())
    D.bak(not [v for v in var if v.startswith('.')], f'yarım/gizli deneme dizini kalmış: {[v for v in var if v.startswith(".")][:3]}')
    D.bak(var == sorted(y['etiket'] for y in beklenen) or [v for v in var if v.startswith('.')],
          f'yörünge kümesi beklenenle aynı değil: eksik {sorted({y["etiket"] for y in beklenen} - set(var))[:5]}, '
          f'fazla {sorted(set(var) - {y["etiket"] for y in beklenen})[:5]}')
    if jobs < 0:
        raise ValueError('--jobs 0 veya pozitif olmalı')
    isci = min(os.cpu_count() or 2, 8) if jobs == 0 else jobs
    mevcut_gorevler = [(dizin / 'yorunge' / y['etiket'], y, kimlik, girdi, tanim, N, K, milli, tam, tavan, gunler)
                       for y in beklenen if (dizin / 'yorunge' / y['etiket']).is_dir()]
    if isci > 1 and len(mevcut_gorevler) > 1:
        with ProcessPoolExecutor(max_workers=isci) as havuz:
            cikti_harita = {et: (res, err, say) for et, res, err, say in havuz.map(_yorunge_is, mevcut_gorevler)}
    else:
        cikti_harita = {et: (res, err, say) for et, res, err, say in map(_yorunge_is, mevcut_gorevler)}
    yorunge = {}
    for y in beklenen:
        hedef = dizin / 'yorunge' / y['etiket']
        if not D.bak(hedef.is_dir(), f'{y["etiket"]}: yok'):
            continue
        res, err, say = cikti_harita[y['etiket']]
        D.hatalar.extend(err)
        for k, v in say.items():
            D.sayac[k] += v
        if res is not None:
            yorunge[y['etiket']] = res
    sonuc = {'sema': 'korant-h1-analiz/1', 'kip': kip, 'kosu_kimligi': kimlik, 'aday': kosu['aday'],
             'aday_manifest_sha256': kosu['aday_manifest_sha256'], 'gizli_paket_sha256': kosu['gizli_paket_sha256'], 'tanim_sha256': kosu['tanim_sha256'], 'snapshot_savas': N,
             'denetim_sayaclari': dict(D.sayac), 'yorunge_sayisi': len(yorunge)}
    tam_kapsam = kosu['alt_kume'] is None and len(yorunge) == len(beklenen) == len(beklenen_yorungeler(tanim))
    sonuc['altyapi_gecerli'] = not D.hatalar and len(yorunge) == len(beklenen)
    sonuc['hatalar'] = D.hatalar[:50]
    sonuc['hata_sayisi'] = len(D.hatalar)
    if sonuc['altyapi_gecerli']:
        sonuc.update(analiz(yorunge, beklenen, tanim, N, tam, tam_kapsam, kip))
    sonuc['durum'] = ('GECERSIZ' if not sonuc['altyapi_gecerli'] else
                      'KAPSAM_EKSIK' if not tam_kapsam else
                      'GECTI' if sonuc['kapi1']['gecti'] else 'RET')
    # F4: hesaplamanın bitmesi ürün kabulü değildir; kabul kanıtı yalnız bağımsız kabul kipinde, geçerli altyapı, tam kapsam ve
    # bütün bağlayıcı kapılar (Kapı 1 GA bandı, XP 40/36/32/28 ±1) geçtiğinde
    sonuc['hesaplama_tamam'] = sonuc['altyapi_gecerli'] and tam_kapsam
    sonuc['kabul_kaniti'] = bool(kip == 'bagimsiz_kabul' and sonuc['hesaplama_tamam'] and sonuc.get('kapi1', {}).get('gecti')
                                 and sonuc.get('xp', {}).get('gecti'))
    return sonuc


def _yorunge_is(gorev):
    hedef, y, kimlik, girdi, tanim, N, K, milli, tam, tavan, gunler = gorev
    D_y = Defter()
    try:
        res = yorunge_dogrula(D_y, hedef, y, kimlik, girdi, tanim, N, K, milli, tam, tavan, gunler)
    except (OSError, ValueError, KeyError, TypeError) as hata:
        D_y.bak(False, f'{y["etiket"]}: okunamadı ({type(hata).__name__}: {hata})')
        res = None
    return y['etiket'], res, D_y.hatalar, dict(D_y.sayac)


def yorunge_dogrula(D, hedef, y, kimlik, girdi, tanim, N, K, milli, tam, tavan, gunler):
    et = y['etiket']
    tamam = json.loads((hedef / 'tamam.json').read_bytes())
    D.bak(tamam['kosu_kimligi'] == kimlik, f'{et}: başka koşunun kayıt noktası', 'kimlik')
    halk = HALK[y['yol']] if not y['takas'] else {'ocak': 'sancak', 'sancak': 'ocak'}[HALK[y['yol']]]
    for k in ('blok', 'j', 'yol', 'kademe', 'takas', 'tohum_indisi'):
        D.bak(tamam[k] == y[k], f'{et}: kimlik alanı {k} uyuşmuyor')
    D.bak(tamam['halk'] == halk, f'{et}: halk uyuşmuyor')
    D.bak(sorted(p.name for p in hedef.iterdir()) == sorted([*tamam['dosyalar'], 'tamam.json']),
          f'{et}: dizinde fazladan/eksik dosya')
    D.bak(set(tamam['dosyalar']) == {'ekonomi.json', 'anlik.jsonl.gz', 'baskin.jsonl', 'ekonomi_stderr.txt',
                                      'baskin_stderr.txt'}, f'{et}: dosya listesi beklenen değil')
    icerik = {}
    for ad, ozet in tamam['dosyalar'].items():
        yol_ad = hedef / ad
        if yol_ad.is_file():
            veri_ad = yol_ad.read_bytes()
            icerik[ad] = veri_ad
            D.bak(sha(veri_ad) == ozet, f'{et}: ham karma bozuk ({ad})', 'ham_karma')
        else:
            D.bak(False, f'{et}: ham karma bozuk ({ad})', 'ham_karma')
    tohum = girdi['ekonomi_tohumlari'][y['blok']]
    env_e = tamam['ekonomi']['ortam']
    beklenen_e = {'PATHS': y['yol'], 'TIERS': str(y['kademe']), 'SWAP_FACTION': str(y['takas']),
                  'SEED_OFFSET': str(tohum), 'POLICY_CAP': str(tanim['ekonomi']['politika_tavani']),
                  'DAYS': str(tanim['ekonomi']['gun'])}
    D.bak({k: env_e.get(k) for k in beklenen_e} == beklenen_e, f'{et}: ekonomi ortamı uyuşmuyor', 'ortam')
    env_b = tamam['baskin']['ortam']
    D.bak({k: env_b.get(k) for k in ('OFF', 'N', 'SEED_INDEX')} ==
          {'OFF': str(girdi['baskin_tohumu']), 'N': str(N), 'SEED_INDEX': str(y['tohum_indisi'])},
          f'{et}: baskın ortamı uyuşmuyor', 'ortam')
    D.bak(tamam['ekonomi']['komut'][-2].endswith(tanim['ekonomi']['kosucu']) and
          tamam['baskin']['komut'][1].endswith(tanim['baskin']['kosucu']), f'{et}: komut beklenen koşucu değil')
    D.bak(tamam['ekonomi']['cikis'] == 0 and tamam['baskin']['cikis'] == 0, f'{et}: sıfır olmayan çıkış')
    D.bak(icerik['baskin_stderr.txt'].decode('utf-8') == 'koz_gercek bitti\n', f'{et}: baskın stderr beklenmeyen içerik')
    hata_e = icerik['ekonomi_stderr.txt'].decode('utf-8').splitlines()
    D.bak(len(hata_e) == 1 and hata_e[0].startswith(f'{y["yol"]} {halk} {y["kademe"]} '),
          f'{et}: ekonomi stderr beklenmeyen içerik')
    ek = json.loads(icerik['ekonomi.json'])
    D.bak(len(ek['rows']) == 1 and ek['seedOffset'] == tohum and ek['policyCap'] == tanim['ekonomi']['politika_tavani'],
          f'{et}: ekonomi sonucu kimliği uyuşmuyor', 'ekonomi')
    satir = ek['rows'][0]
    D.bak(satir['path'] == y['yol'] and satir['tier'] == y['kademe'] and satir['race'] == halk,
          f'{et}: ekonomi satırı yanlış yörünge')
    D.bak(tamam['first65'] == satir['first65'], f'{et}: first65 uyuşmuyor')
    anlik_bayt = gzip.decompress(icerik['anlik.jsonl.gz'])
    D.bak(sha(anlik_bayt) == tamam['anlik_sha256'], f'{et}: anlık görüntü karması bozuk', 'anlik')
    anlik = [json.loads(s) for s in anlik_bayt.splitlines()]
    D.bak([s['day'] for s in anlik] == list(range(1, tanim['baskin']['ufuk_gun'] + 1)),
          f'{et}: anlık görüntü günleri eksik/yanlış')
    D.bak(all(s['p']['faction'] == halk and s['seedOffset'] == tohum for s in anlik), f'{et}: anlık görüntü halk/tohum')
    gun_anlik = {s['day']: s for s in anlik}
    kayitlar = [json.loads(s) for s in icerik['baskin.jsonl'].splitlines()]
    D.bak([k['day'] for k in kayitlar] == gunler, f'{et}: baskın günleri takvimle uyuşmuyor', 'takvim')
    birikim = defaultdict(Fraction)       # önek → kişisel birikim (tam Köz)
    eski = Fraction(0)
    gozlenen = 0
    for k in kayitlar:
        S = gun_anlik.get(k['day'])
        if not D.bak(S is not None, f'{et}: gün {k["day"]} için anlık görüntü yok'):
            continue
        D.bak(k['dosya'] == f'snap_{et}.jsonl' and k['path'] == y['yol'] and k['tier'] == y['kademe']
              and k['lvl'] == S['p']['lvl'] and S['p']['lvl'] >= 15, f'{et}: gün {k["day"]} kimlik/seviye')
        esyalar = {i['id']: i for i in S['p']['items']}
        kusanilan = [[esyalar[i]['b'], esyalar[i]['g'], esyalar[i]['p']] for i in S['p']['heroes']['h0']['eq'].values()
                     if i in esyalar]
        D.bak(kusanilan == k['esya'], f'{et}: gün {k["day"]} baskın eşyası anlık görüntüyle uyuşmuyor', 'esya_bag')
        for b, g, art in k['esya']:
            D.bak(type(art) is int and 0 <= art <= tavan.get(b, tavan['*']), f'{et}: yasa dışı kuşanım {b}+{art}', 'yasal')
        D.bak(len(k['savas']) == N, f'{et}: gün {k["day"]} {len(k["savas"])} savaş (beklenen {N})', 'savas_sayisi')
        odeme = []
        for i, s in enumerate(k['savas']):
            tohum_k = (girdi['baskin_tohumu'] + ((y['tohum_indisi'] * 128 + k['day'] - 1) * 1024 + i) * 0x9e3779b1) % U32
            D.bak(s.get('seed') == tohum_k, f'{et}: gün {k["day"]} savaş {i} tohum formülü', 'tohum')
            ok, pu = koz_pay_units(s, K, milli)
            D.bak(s.get('payUnits') == pu and bool(s.get('ok')) == bool(ok) and s.get('pay') == pu / milli,
                  f'{et}: gün {k["day"]} savaş {i} ödeme yeniden hesapla uyuşmuyor ({s.get("payUnits")} ↔ {pu})', 'odeme')
            odeme.append(pu)
        birikim[N] += Fraction(3 * sum(odeme), N * tam)
        eski += Fraction(3 * sum(s['eski'] for s in k['savas']), N)
        gozlenen += sum(odeme[:3])
    return {'kisisel': birikim, 'eski': eski, 'harcanabilir': gozlenen // tam, 'kalan_birim': gozlenen % tam,
            'first65': satir['first65']}


def analiz(yorunge, beklenen, tanim, N, tam, tam_kapsam, kip):
    out = {}
    bloklar = defaultdict(list)
    for y in beklenen:
        bloklar[y['blok']].append(yorunge[y['etiket']])
    bant = tanim['olcut']['kapi1_bandi']

    def kapi(n):
        ort = [float(sum(r['kisisel'][n] for r in rs) / len(rs)) for _, rs in sorted(bloklar.items())]
        if len(ort) < 2:
            return {'n_blok': len(ort), 'blok_ortalamalari': ort, 'gecti': False, 'not': 'tek blok: GA yok'}
        g = ga(ort)
        return {**g, 'blok_ortalamalari': ort, 'bant': bant,
                'gecti': tam_kapsam and bant[0] <= g['ga95'][0] <= g['ga95'][1] <= bant[1]}

    out['kapi1'] = kapi(N)
    out['kapi1']['eski_kural_eslenmis_blok'] = [float(sum(r['eski'] for r in rs) / len(rs))
                                               for _, rs in sorted(bloklar.items())]
    hucre = defaultdict(list)
    for y in beklenen:
        hucre[(y['yol'], y['kademe'], y['takas'])].append(float(yorunge[y['etiket']]['kisisel'][N]))
    yol_ort = {yol: statistics.fmean([v for (p, _, _), vs in hucre.items() if p == yol for v in vs])
               for yol in tanim['uzmanliklar'] if any(k[0] == yol for k in hucre)}
    out['dagilim'] = {'yol_kademe_takas': {f'{a}/{b}/{c}': statistics.fmean(v) for (a, b, c), v in sorted(hucre.items())},
                      'yol': yol_ort, 'yol_en_yuksek_en_dusuk': max(yol_ort.values()) / min(yol_ort.values()),
                      'not': 'H1 baskın kohortu uzmanlık oranı bilgi amaçlıdır; Kapı 2 (≤1,50) eşit bütçe ölçümüyle ayrıca ölçülür.'}
    gruplar = []
    for kademe in tanim['kademeler']:
        hedef = tanim['olcut']['xp_hedefleri'][kademe]
        gun = [yorunge[y['etiket']]['first65'] for y in beklenen if y['kademe'] == kademe]
        ulasan = [g for g in gun if g is not None]
        ort = statistics.fmean(ulasan) if ulasan else None
        gruplar.append({'kademe': kademe, 'hedef': hedef, 'yorunge': len(gun), 'ulasan': len(ulasan), 'gun_ortalama': ort,
                        'gecti': ort is not None and len(ulasan) == len(gun)
                        and abs(ort - hedef) <= tanim['olcut']['xp_toleransi']})
    out['xp'] = {'gruplar': gruplar, 'gecti': tam_kapsam and all(g['gecti'] for g in gruplar)}
    out['harcanabilir_ilk3'] = {'tam_koz_toplam': sum(r['harcanabilir'] for r in yorunge.values()),
                                'sifir_alan_yorunge': sum(1 for r in yorunge.values() if r['harcanabilir'] == 0)}
    return out


def disari_ozet(sonuc):
    """Dışarı çıkabilecek izinli özet: tohum, komut, ortam ve ham satır içermez."""
    alan = ('sema', 'kip', 'aday', 'aday_manifest_sha256', 'gizli_paket_sha256', 'tanim_sha256', 'snapshot_savas', 'altyapi_gecerli', 'durum',
            'hesaplama_tamam', 'kabul_kaniti', 'hata_sayisi', 'yorunge_sayisi')
    ozet = {k: sonuc.get(k) for k in alan}
    if 'kapi1' in sonuc:
        ozet['kapi1'] = {k: sonuc['kapi1'].get(k) for k in ('n_blok', 'ortalama', 'sd', 'ga95', 'bant', 'gecti')}
        ozet['xp_gecti'] = sonuc['xp']['gecti']
    return ozet


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('dizin', type=Path)
    p.add_argument('--kaynak', type=Path, required=True, help='dondurulmuş aday ağacı (salt okunur)')
    p.add_argument('--girdi', type=Path, help='bağımsız kabulde gizli girdi (çıktı dizininde tutulmaz)')
    p.add_argument('--iddia', choices=('gelistirici', 'acik_prova', 'bagimsiz_kabul'),
                   help='çıktının hangi kip olarak sunulduğu; koşu kipiyle aynı değilse GEÇERSİZ')
    p.add_argument('--cikti', type=Path)
    p.add_argument('--jobs', type=int, default=1, help='paralel doğrulama işçisi (0 = otomatik)')
    a = p.parse_args(argv)
    if sys.version_info < (3, 11):
        p.error('Python 3.11+ gerekli')
    try:
        sonuc = dogrula(a.dizin, a.kaynak, a.girdi, a.iddia, jobs=a.jobs)
    except (OSError, ValueError, KeyError, TypeError, RuntimeError) as hata:
        sonuc = {'sema': 'korant-h1-analiz/1', 'altyapi_gecerli': False, 'durum': 'GECERSIZ', 'kabul_kaniti': False,
                 'hatalar': [f'kanıt okunamadı: {type(hata).__name__}: {hata}'], 'hata_sayisi': 1}
    metin = json.dumps(sonuc, ensure_ascii=False, indent=1) + '\n'
    if a.cikti:
        a.cikti.write_text(metin)
        (a.cikti.parent / 'ozet_disari.json').write_text(json.dumps(disari_ozet(sonuc), ensure_ascii=False, indent=1) + '\n')
    print(json.dumps(disari_ozet(sonuc), ensure_ascii=False))
    return 0 if sonuc['altyapi_gecerli'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
