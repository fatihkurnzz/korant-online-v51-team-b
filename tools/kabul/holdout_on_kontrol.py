#!/usr/bin/env python3
"""B2 K3 bağımsız holdout — koşu ÖNCESİ ön kontrol.

Gizli holdout tohumları bu depoda YOKTUR. Bu araç onları üretmez, aramaz,
tahmin etmez; kullanıcı tohumları ayrı (salt okunur) bir doğrulama ortamında
verdiğinde, koşudan önce şu denetimleri yapar ve makinece okunur JSON basar:

  a  çalışma ağacı temiz ve HEAD == aday
  b  dondurulmuş NI-2 dosyaları belge tablosuyla, REV04 tanımları onaylı SHA-256'larla eşleşiyor
  c  N=200, NT=40, 54 seviye ve tohum formülleri kabul.py ile aynı
  d  tohumlar kabul aralığında
  e  R28, R29-turnuva, R29-ölçüm, H1-ekonomi ve Köz aralıkları birbirinden ayrık
  f  hiçbiri test/denge/TOHUM_KAYDI.json'daki kullanılmış aralıklarla çakışmıyor
  g  taahhüt dosyasının SHA-256'sı kayıtlı taahhütle aynı (REV04 emanetçi kapsam notuyla)
  h  etkin araç/girdi kümesi (b2_girdi_esitligi.py: motor, koşucular, ölçütler, fikstürler) aday dondurulurken
     üretilen manifestteki SHA-256'larla birebir aynı (--girdi-manifesti)

Tohum aralıkları kabul.py kaynağından (AST) TÜRETİLİR; H1/Köz biçimi
test/pve/b2_ekonomi.py ve b2_koz_kos.py'nin gerçek argümanlarıdır.

KAPALI HÜKÜM (fail-closed): doğrulanamayan denetim (BILINMIYOR) geçmiş sayılmaz. Holdout kipinde `kosuya_hazir`
yalnız bütün denetimler GECTI ise doğrudur; açık denemede (--deneme) yalnız g ve h bilinmeyebilir (deneme taahhüt ve
dondurulmuş manifest taşımaz), öbür denetimlerin bilinmemesi orada da engeldir.

Holdout kipinde tohum değerleri çıktıda daima gizlenir. Açık değer yalnız --deneme
kipinde yazılır; --tohumlari-gizle bu kipte de gizlemeyi korur.

Çıkış kodu: 0 = koşuya hazır, 1 = en az bir KALDI ya da engelleyen BILINMIYOR, 2 = kullanım hatası.
"""
import argparse
import ast
import hashlib
import json
from pathlib import Path
import re
import shlex
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import b2_girdi_esitligi as girdi_esitligi  # noqa: E402  (aynı dizin; etkin girdi kümesi ve manifest okuyucu)

DEPO = Path(__file__).resolve().parents[2]
BELGE = 'docs/B_KOORDINASYON/B2_OLCUM_TANIMI_NI2.md'
KAYIT = 'test/denge/TOHUM_KAYDI.json'
KABUL = 'test/denge/kabul.py'
GECTI, KALDI, BILINMIYOR = 'GECTI', 'KALDI', 'BILINMIYOR'

# Değişmeyen NI-2 sabitleri; B2_OLCUM_TANIMI_NI2.md tablosuyla çapraz doğrulanır (b).
DONDURULMUS = {
    'test/denge/r28_actual.mjs': '56b1a7375da24f0d8bd3917068d9eea8ba4e8c33c2ede9551f0bb82bde8cfa16',
    'test/denge/kabul_altyapi.mjs': 'ab14bd930021cac2501fb0d64a6aace908fb60d166ed625ffa03b3fb049cc9b2',
    'test/denge/R28_HEDEFLERI.json': '3cbfc2f1c30dec8bb3f8ba864f8f215d796dd2cf8593ff7206122dc69844743e',
    'test/denge/R29_META_OLCUTU.json': '30c2cc8f0489fe696d51ad2b3d268aaf87ec348805697bf067d92cc8329b4424',
    'test/denge/evidence/fixtures_default.json': '077686d41cb224c2ac1b74cae47f1677d2aca9525792cdc75cbf8e33a505f874',
    'test/denge/evidence/fixtures_alt.json': 'aed0774f6dbfa77666c4404bc4ae1d7ec729e1b5b8c9a660f1dbd9ffc37fdcfe',
    'test/denge/evidence/fixtures_offense.json': 'e520ae80dc896f89d9f7dc2c03aede70d3a5f51f5232ed31d6cfa11c9f8981ae',
}
NI2_TARIHSEL_ARACLAR = {
    'tools/denge/meydan_kalibre.mjs': '82376710304b41f850f753e051790976afcbaf40e01656cba8a57349fcb648bb',
    'test/denge/kabul.py': 'c23fa2cf52984ff00e1beabd04b9f5d249f20e1bf95436d62af95d3327279944',
    'test/denge/kabul_test.py': 'f8b8c3d4818d1e6efebe0c3f0fac7e5ff7bd0f4d0967fc175ee930ea771da356',
}
# Onaylı REV04 merkezî tanımları (team-b/integration @ 45585678dff2583713f741d5e4f830c807c7b254)
REV04_TANIMLAR = {
    'test/denge/KS1_KABUL_TANIMI.json': '9a3398ee0564ce8bbe57712583a7843e6338b225bff050ff2a671981883273af',
    'test/denge/R29_META_OLCUTU_v2.json': '8dfa1582ba1e90b510506ee87b51cc8ed94f3c88654b0ee3974c2d76d71d0468',
}
REV04_ARACLAR = (
    'tools/denge/r29_secici.mjs',
    'tools/denge/meydan_kalibre.mjs',
    'test/denge/r28_ozet.py',
    'test/denge/kabul.py',
    'test/denge/kabul_test.py',
)
TAAHHUT = 'ba30599b305a12cf0ae3d0684b7b380aab5a43b8f57ecfb99b758b735ce71f75'  # B2_BIRLESIK_HOLDOUT_NI2A_V2
DENEMEDE_BILINMEYEBILIR = frozenset({'g_taahhut', 'h_etkin_girdiler'})
BEKLENEN = {'N': 200, 'NT': 40, 'seviye_sayisi': 54, 'ilk_seviye': 12, 'son_seviye': 65}

# H1 / Köz (kaynak: test/pve/b2_ekonomi.py, b2_koz_kos.py, koz_gercek.mjs, EKONOMI_65.mjs, b2_h1_ledger.mjs)
H1_BLOK = 16                 # 16 blok × 64 (8 uzmanlık × 4 premium × 2 halk) = 1.024 yörünge
EKONOMI_GENISLIK = 2_000_000  # EKONOMI_65: rng(SEED_OFFSET + küçük sabit); defter kipi en çok ≈ +1,92M
KOZ_CARPAN = 0x9e3779b1      # koz_gercek.mjs: (OFF + ((si*128+gün-1)*1024+k) * çarpan) mod 2^32
KOZ_TERS = pow(KOZ_CARPAN, -1, 2**32)
KOZ_YORUNGE, KOZ_GUN, KOZ_YUVA = 1024, 65, 1024
U32 = 2**32
# Kayıttaki protokollerin korumalı aralıkları (taban → [(bağıl baş, bağıl son)))
KAYIT_ARALIK = {
    'r28': [(0, 1_000_000)],
    'r29': [(0, 7_000_000), (50_000_000, 57_000_000)],
    'genel': [(0, 7_000_000), (50_000_000, 57_000_000)],
    'ekonomi': [(0, EKONOMI_GENISLIK)],
    'koz': [(0, 2)],
    'koz_kafes': [(0, 2)],
}


def sha256(yol):
    with Path(yol).open('rb') as dosya:
        return hashlib.file_digest(dosya, 'sha256').hexdigest()


def sonuc(durum, ayrinti):
    return {'durum': durum, 'ayrinti': ayrinti}


# ---------------------------------------------------------------- a
def git(depo, *komut):
    return subprocess.run(['git', *komut], cwd=depo, text=True, capture_output=True)


def denetle_git(depo, aday):
    bas = git(depo, 'rev-parse', 'HEAD')
    if bas.returncode:
        return sonuc(BILINMIYOR, f'git çalışmadı: {bas.stderr.strip()}')
    bas = bas.stdout.strip()
    cozum = git(depo, 'rev-parse', '--verify', '--quiet', f'{aday}^{{commit}}')
    durum = git(depo, 'status', '--porcelain', '--untracked-files=all')
    if durum.returncode:
        # Başarısız `git status` boş çıktı verir; dönüş kodu denetlenmezse kirli ağaç "temiz" sayılırdı.
        return sonuc(KALDI, {'neden': 'git status başarısız; çalışma ağacı temizliği doğrulanamadı',
                            'rc': durum.returncode, 'stderr': durum.stderr.strip()})
    kirli = [satir for satir in durum.stdout.splitlines() if satir]
    ayrinti = {'head': bas, 'aday': aday, 'aday_cozumu': cozum.stdout.strip() or None,
               'kirli_dosya_sayisi': len(kirli), 'kirli_ornek': kirli[:10]}
    if len(aday) < 7 or cozum.returncode or cozum.stdout.strip() != bas:
        ayrinti['neden'] = 'HEAD aday commit değil (ya da aday çözülemedi / 7 karakterden kısa)'
        return sonuc(KALDI, ayrinti)
    if kirli:
        ayrinti['neden'] = 'çalışma ağacı temiz değil (izlenmeyen dosyalar dahil)'
        return sonuc(KALDI, ayrinti)
    return sonuc(GECTI, ayrinti)


# ---------------------------------------------------------------- b
def belge_tablosu(metin):
    """Belgedeki `| \\`yol\\` ... | \\`sha256\\` |` satırlarını ayrıştırır."""
    tablo = {}
    for satir in metin.splitlines():
        es = re.match(r'\|\s*(?:[^|`]*)`([^`|]+)`[^|]*\|\s*`([0-9a-f]{64})`', satir)
        if es:
            tablo.setdefault(es.group(1), set()).add(es.group(2))
    return tablo


def denetle_sha(depo, sabit=None):
    ozel_sabit = sabit is not None
    sabit = DONDURULMUS if sabit is None else sabit
    belge = Path(depo) / BELGE
    if not belge.is_file():
        return sonuc(KALDI, f'{BELGE} yok')
    tablo = belge_tablosu(belge.read_text())
    satirlar, rev04_tanim_satirlar, rev04_arac_satirlar, kaldi = {}, {}, {}, False
    for yol, pin in sabit.items():
        dosya = Path(depo) / yol
        gercek = sha256(dosya) if dosya.is_file() else None
        belgede = sorted(tablo.get(yol, ()))
        tamam = gercek == pin and belgede == [pin]
        kaldi |= not tamam
        satirlar[yol] = {'dosya': gercek, 'belge': belgede, 'arac_sabiti': pin, 'esit': tamam}
    if not ozel_sabit:
        for yol, pin in REV04_TANIMLAR.items():
            dosya = Path(depo) / yol
            gercek = sha256(dosya) if dosya.is_file() else None
            tamam = gercek == pin
            kaldi |= not tamam
            rev04_tanim_satirlar[yol] = {'dosya': gercek, 'rev04_sabiti': pin, 'esit': tamam}
        for yol in REV04_ARACLAR:
            dosya = Path(depo) / yol
            var = dosya.is_file()
            kaldi |= not var
            rev04_arac_satirlar[yol] = {
                'dosya': sha256(dosya) if var else None,
                'var': var,
                'ni2_tarihsel': NI2_TARIHSEL_ARACLAR.get(yol),
            }
    return sonuc(
        KALDI if kaldi else GECTI,
        {
            'belge': BELGE,
            'revizyon': 'REV04/KS1',
            'dosyalar': satirlar,
            'rev04_tanimlar': rev04_tanim_satirlar,
            'rev04_araclar': rev04_arac_satirlar,
            'rev04_notu': 'NI-2 belgesi değiştirilmez; REV04 koşucularının son hashleri aday dondurulurken emanetçi tarafından '
                          'sabitlenir ve h_etkin_girdiler denetiminde (--girdi-manifesti) doğrulanır; burada yalnız varlık bakılır.',
        },
    )


# ---------------------------------------------------------------- c
def kabul_sabitleri(depo):
    """N, NT, seviyeler ve tohum formülü sabitlerini kabul.py kaynağından türetir."""
    agac = ast.parse((Path(depo) / KABUL).read_text())
    seviyeler, ana = None, None
    for dugum in agac.body:
        if isinstance(dugum, ast.Assign) and getattr(dugum.targets[0], 'id', None) == 'LEVELS':
            seviyeler = eval(compile(ast.Expression(dugum.value), KABUL, 'eval'), {'__builtins__': {}, 'range': range})
        if isinstance(dugum, ast.FunctionDef) and dugum.name == 'main':
            ana = ast.unparse(dugum)
    if seviyeler is None or ana is None:
        raise ValueError('kabul.py: LEVELS ya da main() bulunamadı')

    def bul(desen, ad):
        es = re.search(desen, ana)
        if not es:
            raise ValueError(f'kabul.py: {ad} formülü beklenen biçimde değil')
        return es

    es = bul(r'options\.n, options\.nt = \((\d+), (\d+)\) if options\.pilot is None else \((\d+), (\d+)\)', 'N/NT')
    n, nt, pilot_n, pilot_nt = map(int, es.groups())
    bul(r'seed28 = set\(range\(options\.r28_seed, options\.r28_seed \+ 2 \* options\.n\)\)', 'R28 aralığı')
    adim = int(bul(r'start = options\.r29_seed \+ level \* (\d+)\n', 'R29 seviye adımı').group(1))
    bul(r'range\(start, start \+ 2 \* options\.nt\)', 'R29 turnuva aralığı')
    es = bul(r'range\(start \+ (\d+), start \+ (\d+) \+ 2 \* options\.n\)', 'R29 ölçüm aralığı')
    if es.group(1) != es.group(2):
        raise ValueError('kabul.py: R29 ölçüm kaydırması tutarsız')
    kaydirma = int(es.group(1))
    ust_ifade = bul(r'max_seed = (.+)\n', 'üst sınır').group(1)
    ust = eval(ust_ifade, {'__builtins__': {}, 'max': max, 'LEVELS': seviyeler})
    alt = int(bul(r'all\(\((\d+) <= seed <= max_seed for seed in', 'alt sınır').group(1))
    return {'N': n, 'NT': nt, 'pilot_N': pilot_n, 'pilot_NT': pilot_nt, 'seviyeler': list(seviyeler),
            'adim': adim, 'kaydirma': kaydirma, 'alt': alt, 'ust': ust, 'ust_ifade': ust_ifade}


def denetle_sabitler(depo):
    try:
        s = kabul_sabitleri(depo)
    except (OSError, ValueError, SyntaxError) as hata:
        return sonuc(KALDI, str(hata)), None
    gozlenen = {'N': s['N'], 'NT': s['NT'], 'seviye_sayisi': len(s['seviyeler']),
                'ilk_seviye': s['seviyeler'][0], 'son_seviye': s['seviyeler'][-1]}
    ayrinti = {'beklenen': BEKLENEN, 'kabul_py': gozlenen,
               'formul': {'r28': '[r28, r28+2N)', 'r29_turnuva': f'[r29+L*{s["adim"]}, +2NT)',
                          'r29_olcum': f'[r29+{s["kaydirma"]}+L*{s["adim"]}, +2N)',
                          'alt': s['alt'], 'ust': s['ust'], 'ust_ifade': s['ust_ifade']}}
    return sonuc(GECTI if gozlenen == BEKLENEN else KALDI, ayrinti), s


# ---------------------------------------------------------------- aralıklar
def aday_araliklari(s, tohum):
    """[(grup, etiket, baş, son)) — yarı açık; kabul.py formülleriyle."""
    cikti = []
    if tohum.get('r28_seed') is not None:
        cikti.append(('R28', 'R28', tohum['r28_seed'], tohum['r28_seed'] + 2 * s['N']))
    if tohum.get('r29_seed') is not None:
        for seviye in s['seviyeler']:
            bas = tohum['r29_seed'] + seviye * s['adim']
            cikti.append(('R29-turnuva', f'R29-turnuva Sv{seviye}', bas, bas + 2 * s['NT']))
            cikti.append(('R29-olcum', f'R29-olcum Sv{seviye}', bas + s['kaydirma'], bas + s['kaydirma'] + 2 * s['N']))
    for sira, taban in enumerate(tohum.get('h1_blok_tohumlari') or []):
        cikti.append((f'H1-ekonomi#{sira + 1}', f'H1-ekonomi blok {sira + 1}', taban, taban + EKONOMI_GENISLIK))
    if tohum.get('koz_seed') is not None:
        cikti.append(('Koz', 'Koz taban+bootstrap', tohum['koz_seed'], tohum['koz_seed'] + 2))
    return cikti


def kayit_araliklari(kayit):
    cikti = []
    for sira, girdi in enumerate(kayit.get('kayitlar', [])):
        for bas, son in KAYIT_ARALIK[girdi['protokol']]:
            cikti.append((sira, girdi['taban'] + bas, girdi['taban'] + son))
    return cikti


def koz_kafes_cakisir(kayit_taban, aday_taban, kayit_yorunge=KOZ_YORUNGE, kayit_savas=KOZ_YUVA,
                      aday_yorunge=KOZ_YORUNGE, aday_savas=KOZ_YUVA):
    """İki Köz tabanının karma tohum kümeleri kesişiyor mu?

    tohum = taban + ((yörünge*128 + gün-1)*1024 + k) * çarpan (mod 2^32); çarpan tek olduğundan
    kesişim, indis farkı j = (kayıt - aday) * çarpan^-1 geçerli bir (Δyörünge, Δgün, Δk) ise vardır.
    """
    j = ((kayit_taban - aday_taban) * KOZ_TERS) % U32   # = aday indisi - kayıt indisi
    for fark in (j, j - U32):
        for dk in (fark % KOZ_YUVA, fark % KOZ_YUVA - KOZ_YUVA):
            if not -kayit_savas < dk < aday_savas:
                continue
            kalan = (fark - dk) // KOZ_YUVA
            for dg in (kalan % 128, kalan % 128 - 128):
                if abs(dg) < KOZ_GUN and -kayit_yorunge < (kalan - dg) // 128 < aday_yorunge:
                    return True
    return False


# ---------------------------------------------------------------- d
def denetle_aralik(s, tohum, gizle):
    sorunlar = []

    def bak(ad, deger, alt, ust):
        if not alt <= deger <= ust:
            sorunlar.append(ad if gizle else f'{ad}={deger} ∉ [{alt}, {ust}]')

    for ad in ('r28_seed', 'r29_seed'):
        if tohum.get(ad) is not None:
            bak(ad, tohum[ad], s['alt'], s['ust'])
    bloklar = tohum.get('h1_blok_tohumlari') or []
    for sira, deger in enumerate(bloklar):
        bak(f'h1_blok_tohumu#{sira + 1}', deger, s['alt'], U32 - EKONOMI_GENISLIK)
    if bloklar and len(bloklar) != H1_BLOK:
        sorunlar.append(f'H1 blok tohumu sayısı {len(bloklar)}; {H1_BLOK} olmalı (16×64 = 1.024 yörünge)')
    if len(set(bloklar)) != len(bloklar):
        sorunlar.append('H1 blok tohumları benzersiz değil')
    if tohum.get('koz_seed') is not None:
        bak('koz_seed', tohum['koz_seed'], s['alt'], U32 - 2)
    if bool(bloklar) != (tohum.get('koz_seed') is not None):
        sorunlar.append('H1 için blok tohumları ve koz_seed birlikte verilmeli')
    ayrinti = {'r28_r29_araligi': [s['alt'], s['ust']], 'h1_araligi': [s['alt'], U32 - EKONOMI_GENISLIK],
               'verilen': sorted(ad for ad, deger in tohum.items() if deger not in (None, [])), 'sorunlar': sorunlar}
    return sonuc(KALDI if sorunlar else GECTI, ayrinti)


# ---------------------------------------------------------------- e
def denetle_ayrik(araliklar, gizle):
    cakisma = []
    sirali = sorted(araliklar, key=lambda a: a[2])
    for i, (grup, etiket, bas, son) in enumerate(sirali):
        for grup2, etiket2, bas2, _ in sirali[i + 1:]:
            if bas2 >= son:
                break
            if etiket2 != etiket:
                cakisma.append([grup.split('#')[0], grup2.split('#')[0]] if gizle else [etiket, etiket2])
    ayrinti = {'aralik_sayisi': len(araliklar), 'gruplar': sorted({a[0].split('#')[0] for a in araliklar}),
               'cakismalar': cakisma[:50], 'cakisma_sayisi': len(cakisma),
               'koz_notu': 'Köz savaş tohumları karma (OFF + i*0x9e3779b1 mod 2^32) olduğundan aralık olarak '
                           'denetlenemez; yalnız taban ve bootstrap (taban+1) aralık olarak, tabanlar kafes '
                           'kesişimiyle denetlenir. Baskın simülatörü R28/R29 simülatöründen ayrıdır.'}
    return sonuc(KALDI if cakisma else GECTI, ayrinti)


# ---------------------------------------------------------------- f
def denetle_kayit(araliklar, tohum, kayit, gizle):
    if kayit is None:
        return sonuc(BILINMIYOR, f'{KAYIT} okunamadı')
    girdiler = kayit.get('kayitlar', [])
    bilinmeyen = sorted({g['protokol'] for g in girdiler} - set(KAYIT_ARALIK))
    if bilinmeyen:
        return sonuc(KALDI, f'Kayıtta tanınmayan protokol: {bilinmeyen}')
    vurulan = {}
    for sira, bas, son in kayit_araliklari(kayit):
        for _, etiket, abas, ason in araliklar:
            if abas < son and bas < ason:
                vurulan.setdefault(sira, set()).add(etiket.split(' Sv')[0])
    koz = tohum.get('koz_seed')
    if koz is not None:
        for sira, girdi in enumerate(girdiler):
            if girdi['protokol'] == 'koz_kafes' and koz_kafes_cakisir(
                    girdi['taban'], koz, girdi.get('yorunge', KOZ_YORUNGE), girdi.get('savas', KOZ_YUVA),
                    aday_savas=tohum.get('koz_savas') or 64):
                vurulan.setdefault(sira, set()).add('Koz kafes')
    bantlar = set()
    for bant in kayit.get('yogun_bantlar', []):
        for _, etiket, abas, ason in araliklar:
            if abas < bant['son'] and bant['bas'] < ason:
                bantlar.add((bant['bas'], bant['son']))
    ayrinti = {'kayit': KAYIT, 'kayit_girdi_sayisi': len(girdiler), 'cakisan_kayit_sayisi': len(vurulan),
               'yogun_bant_uyarisi_sayisi': len(bantlar)}
    ayrinti['cakisan_aday_gruplari'] = sorted(set().union(*vurulan.values())) if vurulan else []
    if not gizle:
        ayrinti['cakisan_kayitlar'] = [{**girdiler[sira], 'aday_araliklari': sorted(etiketler)}
                                       for sira, etiketler in sorted(vurulan.items())][:50]
        ayrinti['yogun_bantlar'] = sorted(bantlar)
    if bantlar and not vurulan:
        ayrinti['uyari'] = ('Açık kayıtla kesin çakışma yok, ancak aralıklar yoğun kullanılmış bir banda düşüyor; '
                            'kayıt belge taramasıyla toplandığından eksik olabilir. Engellemez.')
    return sonuc(KALDI if vurulan else GECTI, ayrinti)


# ---------------------------------------------------------------- g
def denetle_taahhut(dosya, beklenen):
    tanim = ('Taahhüdün hangi bayt dizisinden hesaplandığı depoda YAZMIYOR (BİLİNMİYOR); '
             'araç "taahhüt dosyasının ham baytlarının SHA-256\'sı" varsayımını kullanır. '
             'REV04/R29-meta-v2 gereği aday dondurulmadan önce emanetçi kapsamı doğrular.')
    if dosya is None:
        return sonuc(BILINMIYOR, {'beklenen': beklenen, 'tanim': tanim, 'neden': '--taahhut-dosyasi verilmedi'})
    if not Path(dosya).is_file():
        return sonuc(KALDI, {'beklenen': beklenen, 'tanim': tanim, 'neden': 'taahhüt dosyası okunamadı'})
    gercek = sha256(dosya)
    return sonuc(GECTI if gercek == beklenen else KALDI, {'beklenen': beklenen, 'dosya_sha256': gercek, 'tanim': tanim})


# ---------------------------------------------------------------- h
def denetle_girdiler(depo, manifest):
    """Etkin araç/girdi SHA-256 sabitlemesi: ağaç, aday dondurulurken üretilen manifestle birebir aynı olmalı.

    Manifest `tools/kabul/b2_girdi_esitligi.py uret` çıktısıdır. Verilmemişse denetim BILINMIYOR'dur (sabitleme
    doğrulanamadı; holdout kipinde engeldir). REV04 koşucuları/tanımları manifestte yoksa KALDI.
    """
    if manifest is None:
        return sonuc(BILINMIYOR, {'neden': '--girdi-manifesti verilmedi; etkin araç/girdi SHA-256 sabitlemesi doğrulanamadı'})
    try:
        beklenen = girdi_esitligi.manifest_oku(manifest)
        gercek = girdi_esitligi.kume(Path(depo))
        manifest_ozeti = sha256(manifest)
    except (OSError, ValueError, TypeError) as hata:
        return sonuc(KALDI, {'neden': f'manifest ya da etkin girdi kümesi okunamadı: {hata}'})
    fark = sorted(k for k in set(beklenen) | set(gercek) if k not in beklenen or k not in gercek or beklenen[k] != gercek[k])
    eksik = sorted(yol for yol in {*REV04_ARACLAR, *REV04_TANIMLAR, *DONDURULMUS} if yol not in beklenen)
    ayrinti = {'manifest_sha256': manifest_ozeti, 'dosya': len(beklenen), 'fark_sayisi': len(fark), 'fark': fark[:50],
               'manifestte_olmayan_zorunlu': eksik, 'rev04_araclar': {yol: beklenen.get(yol) for yol in REV04_ARACLAR}}
    if fark or eksik:
        ayrinti['neden'] = 'etkin girdi manifestle aynı değil' if fark else 'manifest REV04 araç/tanımlarını kapsamıyor'
        return sonuc(KALDI, ayrinti)
    return sonuc(GECTI, ayrinti)


# ---------------------------------------------------------------- komutlar
def komutlar(tohum, cikti, is_sayisi, gizle, koz_savas=None):
    def t(ad, deger):
        return f'${ad}' if gizle else str(deger)

    def satir(*parcalar):
        return ' '.join(p if p.startswith('$') else shlex.quote(p) for p in parcalar)

    sonuc_ = {'ortam': 'export NODE_PATH=/opt/korant-tools/node_modules:/opt/node22/lib/node_modules'}
    if tohum.get('r28_seed') is not None and tohum.get('r29_seed') is not None:
        ortak = ['--r28-seed', t('R28_TOHUM', tohum['r28_seed']), '--r29-seed', t('R29_TOHUM', tohum['r29_seed']),
                 '--jobs', str(is_sayisi)]
        sonuc_['r28'] = satir('python3', KABUL, f'{cikti}/r28', '--protocol', 'r28', *ortak)
        sonuc_['r29'] = satir('python3', KABUL, f'{cikti}/r29', '--protocol', 'r29', *ortak)
    if tohum.get('h1_blok_tohumlari') and tohum.get('koz_seed') is not None:
        bloklar = [p for sira, deger in enumerate(tohum['h1_blok_tohumlari'])
                   for p in ('--calibration-seed', t(f'H1_BLOK_{sira + 1}', deger))]
        savas = [] if koz_savas is None else ['--battles-per-snapshot', str(koz_savas)]
        sonuc_['h1'] = [
            satir('python3', 'test/pve/b2_ekonomi.py', f'{cikti}/h1/ekonomi', '--jobs', str(is_sayisi), *bloklar),
            satir('python3', 'test/pve/b2_koz_kos.py', f'{cikti}/h1/ekonomi', f'{cikti}/h1/baskin',
                  '--calibration-seed', t('KOZ_TOHUM', tohum['koz_seed']), *savas, '--jobs', str(is_sayisi)),
            satir('python3', 'test/pve/b2_h1_gates.py', '--raids', f'{cikti}/h1/baskin', '--economy',
                  f'{cikti}/h1/ekonomi', '--samples', str(H1_BLOK)) + ' > ' + shlex.quote(f'{cikti}/h1/gates.json'),
        ]
        sonuc_['h1_notu'] = ('b2_ekonomi.py ve b2_koz_kos.py manifestlerine sabit "developer calibration only" yazar; '
                             'holdout kipleri yoktur. Anlık görüntü başına savaş sayısının kabul değeri belgede '
                             'yazmıyor (koşucu varsayılanı 64). Ekipman/eşit bütçe kapıları (--gear/--equal) ayrı girdidir.')
    return sonuc_


# ---------------------------------------------------------------- ana akış
def kontrol(depo, aday, tohum, *, taahhut_dosyasi=None, taahhut=TAAHHUT, deneme=False, gizle=None,
            kayit=..., cikti='<ÇIKTI>', is_sayisi=2, sabit=None, girdi_manifesti=None):
    # Doğrudan Python çağrıları da CLI ile aynı gizli varsayılanı kullanır.
    gizle = bool(gizle or not deneme)
    depo = Path(depo)
    if kayit is ...:
        try:
            kayit = json.loads((depo / KAYIT).read_text())
        except (OSError, ValueError):
            kayit = None
    denetimler = {'a_agac_ve_aday': denetle_git(depo, aday), 'b_dondurulmus_sha256': denetle_sha(depo, sabit)}
    denetimler['c_sabitler'], s = denetle_sabitler(depo)
    if s is None:
        eksik = sonuc(BILINMIYOR, 'kabul.py sabitleri türetilemedi')
        denetimler.update(d_kabul_araligi=eksik, e_aralar_ayrik=eksik, f_kayitla_cakisma=eksik)
    else:
        araliklar = aday_araliklari(s, tohum)
        denetimler['d_kabul_araligi'] = denetle_aralik(s, tohum, gizle)
        denetimler['e_aralar_ayrik'] = denetle_ayrik(araliklar, gizle)
        denetimler['f_kayitla_cakisma'] = denetle_kayit(araliklar, tohum, kayit, gizle)
    denetimler['g_taahhut'] = denetle_taahhut(taahhut_dosyasi, taahhut)
    denetimler['h_etkin_girdiler'] = denetle_girdiler(depo, girdi_manifesti)
    durumlar = [d['durum'] for d in denetimler.values()]
    kalan = [ad for ad, d in denetimler.items() if d['durum'] == KALDI]
    bilinmeyen = [ad for ad, d in denetimler.items() if d['durum'] == BILINMIYOR]
    # Kapalı hüküm: doğrulanamayan denetim geçmiş sayılmaz. Açık denemede yalnız taahhüt ve manifest bilinmeyebilir.
    engel = [ad for ad in bilinmeyen if not (deneme and ad in DENEMEDE_BILINMEYEBILIR)]
    rapor = {
        'arac': 'tools/kabul/holdout_on_kontrol.py', 'bicim': 1,
        'kip': 'acik_deneme' if deneme else 'holdout_on_kontrol',
        'aday': aday, 'tohumlar_gizli': gizle,
        'denetimler': denetimler,
        'ozet': {durum: durumlar.count(durum) for durum in (GECTI, KALDI, BILINMIYOR)},
        'kalan': kalan,
        'bilinmeyen': bilinmeyen,
        'engelleyen_bilinmeyen': engel,
        'kosuya_hazir': not kalan and not engel,
        'holdout_sayilir': not deneme and all(d == GECTI for d in durumlar),
    }
    if not gizle:
        rapor['tohumlar'] = tohum
    if deneme:
        rapor['deneme_notu'] = ('AÇIK DENEME: bu tohumlar açıklanmıştır; TOHUM_KAYDI.json\'a "acik_deneme_yanmis" '
                                'olarak kaydedilmelidir ve sonuç bağımsız holdout SAYILMAZ.')
    elif not rapor['holdout_sayilir']:
        rapor['holdout_notu'] = 'En az bir denetim GECTI değil; ilgili kabul kapısı BLOCKED kalır.'
    if rapor['kosuya_hazir'] or deneme:
        rapor['komutlar'] = komutlar(tohum, cikti, is_sayisi, gizle, tohum.get('koz_savas'))
    return rapor


def kayda_ekle(depo, tohum, kaynak):
    """Yalnız açık deneme tohumları için: kayda acik_deneme_yanmis olarak yazar."""
    yol = Path(depo) / KAYIT
    kayit = json.loads(yol.read_text())
    var = {(g['taban'], g['protokol']) for g in kayit['kayitlar']}
    yeni = [(tohum.get('r28_seed'), 'r28'), (tohum.get('r29_seed'), 'r29'), (tohum.get('koz_seed'), 'koz'),
            *((taban, 'ekonomi') for taban in tohum.get('h1_blok_tohumlari') or [])]
    yeni[2] = (tohum.get('koz_seed'), 'koz_kafes')
    eklenen = 0
    for taban, protokol in yeni:
        if taban is not None and (taban, protokol) not in var:
            ek = {'yorunge': KOZ_YORUNGE, 'savas': tohum.get('koz_savas') or 64} if protokol == 'koz_kafes' else {}
            kayit['kayitlar'].append({'taban': taban, 'protokol': protokol, 'sinif': 'acik_deneme_yanmis',
                                      'kaynak': kaynak, **ek})
            eklenen += 1
    kayit['kayitlar'].sort(key=lambda g: (g['taban'], g['protokol']))
    yol.write_text(json.dumps(kayit, ensure_ascii=False, indent=1) + '\n')
    return eklenen


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--aday', required=True, help='Dondurulmuş aday commit SHA (HEAD ile aynı olmalı)')
    p.add_argument('--r28-seed', type=int, help='kabul.py --r28-seed')
    p.add_argument('--r29-seed', type=int, help='kabul.py --r29-seed')
    p.add_argument('--h1-blok-tohumu', type=int, action='append', default=[],
                   help='b2_ekonomi.py --calibration-seed; 16 kez verilir (blok başına bir tohum)')
    p.add_argument('--koz-seed', type=int, help='b2_koz_kos.py --calibration-seed (tek değer)')
    p.add_argument('--koz-savas', type=int, help='b2_koz_kos.py --battles-per-snapshot (verilmezse koşucu varsayılanı)')
    p.add_argument('--tohum-dosyasi', type=Path,
                   help='JSON: {"r28_seed":..,"r29_seed":..,"h1_blok_tohumlari":[..16..],"koz_seed":..}; '
                        'tohumlar komut satırında/süreç listesinde görünmesin diye')
    p.add_argument('--taahhut-dosyasi', type=Path, help='SHA-256\'sı taahhütle karşılaştırılacak dosya')
    p.add_argument('--girdi-manifesti', type=Path,
                   help='Aday dondurulurken üretilen etkin girdi manifesti (b2_girdi_esitligi.py uret); '
                        'verilmezse h denetimi BILINMIYOR kalır ve holdout kipinde koşuya hazır sayılmaz')
    p.add_argument('--taahhut', default=TAAHHUT, help='Beklenen taahhüt (varsayılan: B2_BIRLESIK_HOLDOUT_NI2A_V2)')
    p.add_argument('--deneme', action='store_true', help='Açık deneme kipi: sonuç holdout sayılmaz, tohumlar yanar')
    p.add_argument('--kayda-ekle', action='store_true', help='Yalnız --deneme ile: tohumları TOHUM_KAYDI.json\'a yaz')
    p.add_argument('--tohumlari-gizle', action='store_true',
                   help='Açık denemede de tohum değeri/çakışan kayıt yazma (holdout kipinde zaten gizli)')
    p.add_argument('--cikti-dizini', default='<ÇIKTI>', help='Önerilen komutlardaki çıktı dizini')
    p.add_argument('--jobs', type=int, default=2)
    p.add_argument('--rapor', type=Path, help='JSON raporu ayrıca bu dosyaya yaz')
    p.add_argument('--depo', type=Path, default=DEPO, help=argparse.SUPPRESS)
    a = p.parse_args(argv)
    tohum = {'r28_seed': a.r28_seed, 'r29_seed': a.r29_seed, 'h1_blok_tohumlari': a.h1_blok_tohumu,
             'koz_seed': a.koz_seed}
    if a.tohum_dosyasi:
        try:
            dosya = json.loads(a.tohum_dosyasi.read_text())
        except (OSError, ValueError) as hata:
            p.error(f'--tohum-dosyasi okunamadı: {type(hata).__name__}')
        fazla = set(dosya) - set(tohum)
        if fazla or any(tohum[ad] not in (None, []) for ad in dosya):
            p.error('--tohum-dosyasi: tanınmayan alan ya da komut satırıyla çifte girdi')
        tohum.update(dosya)
    tam = [tohum['r28_seed'], tohum['r29_seed'], tohum['koz_seed'], *tohum['h1_blok_tohumlari']]
    if any(type(deger) is not int for deger in tam if deger is not None) or type(tohum['h1_blok_tohumlari']) is not list:
        p.error('Tohumlar tam sayı olmalı')
    if (tohum['r28_seed'] is None) != (tohum['r29_seed'] is None):
        p.error('--r28-seed ve --r29-seed birlikte verilmeli')
    if all(deger is None for deger in tam[:3]) and not tohum['h1_blok_tohumlari']:
        p.error('En az bir tohum grubu gerekli (R28+R29 ya da H1 blok tohumları + Köz)')
    if a.kayda_ekle and (not a.deneme or a.tohumlari_gizle):
        p.error('--kayda-ekle yalnız --deneme ile ve --tohumlari-gizle olmadan kullanılır')
    tohum['koz_savas'] = a.koz_savas
    rapor = kontrol(a.depo, a.aday, tohum, taahhut_dosyasi=a.taahhut_dosyasi, taahhut=a.taahhut, deneme=a.deneme,
                    gizle=a.tohumlari_gizle, cikti=a.cikti_dizini, is_sayisi=a.jobs, girdi_manifesti=a.girdi_manifesti)
    if a.kayda_ekle:
        rapor['kayda_eklenen'] = kayda_ekle(a.depo, tohum, f'açık deneme, holdout_on_kontrol.py --deneme, aday {a.aday}')
    metin = json.dumps(rapor, ensure_ascii=False, indent=2) + '\n'
    if a.rapor:
        a.rapor.write_text(metin)
    sys.stdout.write(metin)
    return 0 if rapor['kosuya_hazir'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
