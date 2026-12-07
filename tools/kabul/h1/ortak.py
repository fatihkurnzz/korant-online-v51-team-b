"""H1 koşucusu ve doğrulayıcısının paylaştığı KÜÇÜK, saf yardımcılar (hesap içermez).

Doğrulayıcı (h1_dogrula.py) ölçüm sonucunu koşucudan bağımsız yeniden hesaplar; buradan yalnız dosya karması,
kanonik JSON ve sabit kimlik listeleri alınır. Ödeme, tohum formülü, takvim ve güven aralığı burada YOKTUR.
"""
import gzip
import hashlib
import io
import json
from pathlib import Path

H1_DIZIN = Path(__file__).resolve().parent
DEPO = H1_DIZIN.parents[2]

# EKONOMI_65.mjs içindeki varsayılan halk (SWAP_FACTION=1 karşı halkı seçer)
VARSAYILAN_HALK = {'sur': 'sancak', 'agu': 'ocak', 'otaci': 'ocak', 'alaz': 'sancak',
                   'yaran': 'ocak', 'nisanci': 'sancak', 'bozan': 'sancak', 'boran': 'ocak'}

# Etkin girdi kümesi: savaş/ekonomi simülasyonunun okuduğu bütün kaynak (shared tamamı) + koşucu zinciri + tanım
ETKIN_DOSYALAR = ('test/pve/EKONOMI_65.mjs', 'test/pve/koz_gercek.mjs', 'test/pve/ortak.mjs',
                  'test/pve/PLANS_R33.json', 'test/pve/b2_h1_ledger.mjs',
                  'tools/kabul/h1/tanim.json', 'tools/kabul/h1/h1_kos.py', 'tools/kabul/h1/h1_dogrula.py',
                  'tools/kabul/h1/ortak.py', 'tools/kabul/h1/cikar.mjs',
                  # F3: koşucunun gerçekten okuduğu tohum/çakışma denetim girdileri
                  'tools/kabul/holdout_on_kontrol.py', 'test/denge/kabul.py', 'test/denge/TOHUM_KAYDI.json')
ETKIN_DIZINLER = ('oyun-son/shared',)
KOSUCU_DOSYALARI = ('tools/kabul/h1/h1_kos.py', 'tools/kabul/h1/h1_dogrula.py', 'tools/kabul/h1/ortak.py',
                    'tools/kabul/h1/cikar.mjs', 'tools/kabul/h1/tanim.json',
                    'tools/kabul/holdout_on_kontrol.py', 'test/denge/kabul.py')   # F3: çakışma/aralık mantığı koşucunun parçası
PYTHON_EN_AZ = (3, 11)   # hashlib.file_digest; yeniden üretim ortamı (kosu.json surumler)
BILIMSEL = ('ekonomi.json', 'anlik.jsonl.gz', 'baskin.jsonl')       # kesintili/kesintisiz eşitliği bu dosyalarda aranır
ISLETIM = ('ekonomi_stderr.txt', 'baskin_stderr.txt')               # karma alınır; bilimsel eşitliğe girmez


def sha_bayt(veri):
    return hashlib.sha256(veri).hexdigest()


def sha_dosya(yol):
    with Path(yol).open('rb') as akis:
        return hashlib.file_digest(akis, 'sha256').hexdigest()


def kanonik(veri):
    return json.dumps(veri, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()


def etkin_girdiler(kok):
    kok = Path(kok)
    dosyalar = [kok / ad for ad in ETKIN_DOSYALAR]
    for dizin in ETKIN_DIZINLER:
        dosyalar += [p for p in (kok / dizin).rglob('*') if p.is_file()]
    return {str(p.relative_to(kok)): sha_dosya(p) for p in sorted(dosyalar)}


def kosucu_kimligi(kok):
    return {ad: sha_dosya(Path(kok) / ad) for ad in KOSUCU_DOSYALARI}


def yorungeler(tanim):
    """Kanonik sıra: (blok, j, etiket, uzmanlık, kademe, takas, tohum_indisi)."""
    cikti = []
    for blok in range(tanim['bloklar']):
        j = 0
        for yol in tanim['uzmanliklar']:
            for kademe in tanim['kademeler']:
                for takas in tanim['halk_takasi']:
                    cikti.append({'blok': blok, 'j': j, 'etiket': f'b{blok:02d}-{yol}-{kademe}-{takas}', 'yol': yol,
                                  'kademe': kademe, 'takas': takas, 'tohum_indisi': blok * 64 + j})
                    j += 1
    return cikti


def gz_yaz(veri):
    """Belirlenimci gzip (mtime=0, düzey 9)."""
    tampon = io.BytesIO()
    with gzip.GzipFile(fileobj=tampon, mode='wb', compresslevel=9, mtime=0) as akis:
        akis.write(veri)
    return tampon.getvalue()
