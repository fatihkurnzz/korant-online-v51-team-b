#!/usr/bin/env python3
"""holdout_on_kontrol.py birim testleri (yalnız stdlib; savaş simülasyonu koşmaz).

Buradaki tohum değerleri SENTETİK ve AÇIKTIR; hiçbiri holdout olarak kullanılamaz
(TOHUM_KAYDI.json'da acik_deneme_yanmis olarak kayıtlıdır).
"""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import holdout_on_kontrol as hk  # noqa: E402

DEPO = hk.DEPO
BOS_KAYIT = {'kayitlar': [], 'yogun_bantlar': []}
TEMIZ = {'r28_seed': 1901000000, 'r29_seed': 1905000000,
         'h1_blok_tohumlari': [2001000001 + 2000000 * i for i in range(16)], 'koz_seed': 2091000001}


def gecici_depo(hedef):
    """Dondurulmuş dosyaları, REV04 tanım/araçlarını ve belgeyi kopyalayıp tek commit'li git deposu kurar."""
    for yol in [*hk.DONDURULMUS, *hk.REV04_TANIMLAR, *hk.REV04_ARACLAR, hk.BELGE]:
        (hedef / yol).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(DEPO / yol, hedef / yol)
    (hedef / hk.KAYIT).write_text(json.dumps(BOS_KAYIT))
    kimlik = ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false']
    for komut in (['init', '-q'], ['add', '-A'], [*kimlik, 'commit', '-q', '-m', 'aday']):
        subprocess.run(['git', *komut], cwd=hedef, check=True, capture_output=True)
    return subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=hedef, text=True).strip()


class GeciciDepo(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.depo = Path(self._tmp.name) / 'depo'
        self.depo.mkdir()
        self.aday = gecici_depo(self.depo)
        # Etkin girdi kümesi geçici depoda yalnız kopyalanan dosyalardır (gerçek küme motorun tamamını ister)
        ge = hk.girdi_esitligi
        yama = mock.patch.multiple(ge, DIZINLER=['test/denge/evidence'],
                                   DOSYALAR=sorted({*hk.DONDURULMUS, *hk.REV04_TANIMLAR, *hk.REV04_ARACLAR}))
        yama.start()
        self.addCleanup(yama.stop)
        self.manifest = Path(self._tmp.name) / 'girdi_manifesti.json'   # depo DIŞINDA: çalışma ağacını kirletmez
        self.manifest_yaz()

    def manifest_yaz(self, degistir=None):
        girdiler = hk.girdi_esitligi.kume(self.depo)
        if degistir:
            degistir(girdiler)
        self.manifest.write_text(json.dumps({'sema': hk.girdi_esitligi.SEMA, 'dosya_sayisi': len(girdiler), 'girdiler': girdiler}))

    def tearDown(self):
        self._tmp.cleanup()

    def kontrol(self, tohum=TEMIZ, **secenek):
        return hk.kontrol(self.depo, secenek.pop('aday', self.aday), dict(tohum), **secenek)

    def durum(self, rapor, ad):
        return rapor['denetimler'][ad]['durum']


class TamAkis(GeciciDepo):
    def test_taahhutsuz_ve_manifestsiz_holdout_kosuya_hazir_degil(self):
        # Kapalı hüküm: KALDI yok ama taahhüt ve etkin girdi sabitlemesi doğrulanamadı → hazır değil, komut verilmez
        rapor = self.kontrol()
        self.assertEqual(rapor['kalan'], [])
        self.assertEqual(self.durum(rapor, 'g_taahhut'), hk.BILINMIYOR)
        self.assertEqual(self.durum(rapor, 'h_etkin_girdiler'), hk.BILINMIYOR)
        self.assertEqual(rapor['bilinmeyen'], ['g_taahhut', 'h_etkin_girdiler'])
        self.assertEqual(rapor['engelleyen_bilinmeyen'], ['g_taahhut', 'h_etkin_girdiler'])
        self.assertFalse(rapor['kosuya_hazir'])
        self.assertFalse(rapor['holdout_sayilir'])
        self.assertNotIn('komutlar', rapor)
        # yalnız biri eksikken de hazır değil
        yalniz_manifest = self.kontrol(girdi_manifesti=self.manifest)
        self.assertEqual(yalniz_manifest['engelleyen_bilinmeyen'], ['g_taahhut'])
        self.assertFalse(yalniz_manifest['kosuya_hazir'])

    def test_acik_denemede_yalniz_taahhut_ve_manifest_bilinmeyebilir(self):
        rapor = self.kontrol(deneme=True)
        self.assertEqual(rapor['bilinmeyen'], ['g_taahhut', 'h_etkin_girdiler'])
        self.assertEqual(rapor['engelleyen_bilinmeyen'], [])
        self.assertTrue(rapor['kosuya_hazir'])
        self.assertFalse(rapor['holdout_sayilir'])
        self.assertEqual(set(rapor['komutlar']) - {'ortam', 'h1_notu'}, {'r28', 'r29', 'h1'})
        self.assertIn('--protocol r28', rapor['komutlar']['r28'])
        self.assertIn('--protocol r29', rapor['komutlar']['r29'])
        self.assertEqual(rapor['komutlar']['h1'][0].count('--calibration-seed'), 16)
        self.assertIn('--samples 16', rapor['komutlar']['h1'][2])

    def test_taahhut_eslesirse_holdout_sayilir_denemede_sayilmaz(self):
        dosya = self.depo.parent / (self.depo.name + '.taahhut')
        dosya.write_bytes(b'gizli olmayan test girdisi\n')
        try:
            ozet = hk.sha256(dosya)
            manifestsiz = self.kontrol(taahhut_dosyasi=dosya, taahhut=ozet)
            self.assertFalse(manifestsiz['holdout_sayilir'])
            self.assertFalse(manifestsiz['kosuya_hazir'])
            rapor = self.kontrol(taahhut_dosyasi=dosya, taahhut=ozet, girdi_manifesti=self.manifest)
            self.assertEqual(rapor['bilinmeyen'], [])
            self.assertTrue(rapor['kosuya_hazir'])
            self.assertTrue(rapor['holdout_sayilir'])
            self.assertIn('komutlar', rapor)
            deneme = self.kontrol(taahhut_dosyasi=dosya, taahhut=ozet, deneme=True)
            self.assertFalse(deneme['holdout_sayilir'])
            self.assertIn('acik_deneme_yanmis', deneme['deneme_notu'])
            yanlis = self.kontrol(taahhut_dosyasi=dosya)
            self.assertEqual(self.durum(yanlis, 'g_taahhut'), hk.KALDI)
            self.assertNotIn('komutlar', yanlis)
        finally:
            dosya.unlink()

    def test_kirli_agac(self):
        (self.depo / 'izlenmeyen.txt').write_text('x')
        rapor = self.kontrol()
        self.assertEqual(self.durum(rapor, 'a_agac_ve_aday'), hk.KALDI)
        self.assertFalse(rapor['kosuya_hazir'])
        self.assertNotIn('komutlar', rapor)

    def git_hatasi(self, asama, rc=128, stdout=''):
        gercek = hk.git

        def sahte(depo, *komut):
            if asama in komut:
                return subprocess.CompletedProcess(['git', *komut], rc, stdout, 'sentetik git hatası')
            return gercek(depo, *komut)
        return mock.patch.object(hk, 'git', side_effect=sahte)

    def test_git_status_basarisizsa_temiz_sayilmaz(self):
        # Başarısız `git status` boş çıktı verir; dönüş kodu denetlenmezse kirli ağaç temiz sayılırdı
        (self.depo / 'izlenmeyen.txt').write_text('x')
        for stdout in ('', '?? izlenmeyen.txt\n'):
            with self.git_hatasi('status', stdout=stdout):
                sonuc = hk.denetle_git(self.depo, self.aday)
            self.assertEqual(sonuc['durum'], hk.KALDI, stdout)
            self.assertEqual(sonuc['ayrinti']['rc'], 128)
        (self.depo / 'izlenmeyen.txt').unlink()
        with self.git_hatasi('status'):
            self.assertEqual(hk.denetle_git(self.depo, self.aday)['durum'], hk.KALDI)   # ağaç gerçekten temizken de
        self.assertEqual(hk.denetle_git(self.depo, self.aday)['durum'], hk.GECTI)

    def test_git_calismazsa_bilinmiyor_ve_her_kipte_engel(self):
        for deneme in (False, True):
            with self.git_hatasi('HEAD'):
                rapor = self.kontrol(deneme=deneme)
            self.assertEqual(self.durum(rapor, 'a_agac_ve_aday'), hk.BILINMIYOR)
            self.assertIn('a_agac_ve_aday', rapor['engelleyen_bilinmeyen'])
            self.assertFalse(rapor['kosuya_hazir'], deneme)
            self.assertFalse(rapor['holdout_sayilir'])

    def test_kayit_okunamazsa_denemede_de_hazir_degil(self):
        rapor = self.kontrol(kayit=None, deneme=True)
        self.assertEqual(self.durum(rapor, 'f_kayitla_cakisma'), hk.BILINMIYOR)
        self.assertEqual(rapor['engelleyen_bilinmeyen'], ['f_kayitla_cakisma'])
        self.assertFalse(rapor['kosuya_hazir'])

    def test_etkin_girdi_manifesti(self):
        h = lambda: hk.denetle_girdiler(self.depo, self.manifest)   # noqa: E731
        self.assertEqual(hk.denetle_girdiler(self.depo, None)['durum'], hk.BILINMIYOR)
        self.assertEqual(h()['durum'], hk.GECTI)
        self.assertEqual(set(h()['ayrinti']['rev04_araclar']), set(hk.REV04_ARACLAR))
        # manifestten sonra koşucu değişti
        arac = self.depo / 'tools/denge/r29_secici.mjs'
        ozgun = arac.read_bytes()
        arac.write_bytes(ozgun + b'\n// degisti\n')
        sonuc = h()
        self.assertEqual(sonuc['durum'], hk.KALDI)
        self.assertEqual(sonuc['ayrinti']['fark'], ['tools/denge/r29_secici.mjs'])
        arac.write_bytes(ozgun)
        # zorunlu dosya silindi / kümeye manifestte olmayan dosya girdi
        arac.unlink()
        self.assertEqual(h()['durum'], hk.KALDI)
        arac.write_bytes(ozgun)
        fazla = self.depo / 'test/denge/evidence/fazla.json'
        fazla.write_text('{}')
        self.assertEqual(h()['ayrinti']['fark'], ['test/denge/evidence/fazla.json'])
        fazla.unlink()
        self.assertEqual(h()['durum'], hk.GECTI)
        # manifest REV04 aracını kapsamıyor (küme daraltılmış) → KALDI
        with mock.patch.object(hk.girdi_esitligi, 'DOSYALAR', sorted({*hk.DONDURULMUS, *hk.REV04_TANIMLAR})):
            self.manifest_yaz()
            sonuc = h()
            self.assertEqual(sonuc['durum'], hk.KALDI)
            self.assertEqual(sonuc['ayrinti']['manifestte_olmayan_zorunlu'], sorted(hk.REV04_ARACLAR))
        # bozuk / eski şema / geçersiz hash / yok
        for icerik in ('{', json.dumps({'sema': 'korant-b2-girdi/1', 'dosya_sayisi': 0, 'girdiler': {}}),
                       json.dumps({'sema': hk.girdi_esitligi.SEMA, 'dosya_sayisi': 1, 'girdiler': {'a': None}})):
            self.manifest.write_text(icerik)
            self.assertEqual(h()['durum'], hk.KALDI, icerik)
        self.manifest.unlink()
        self.assertEqual(h()['durum'], hk.KALDI)

    def test_cikis_kodu_bilinmeyende_sifir_degil(self):
        komut = [sys.executable, str(Path(hk.__file__)), '--depo', str(self.depo), '--aday', self.aday,
                 '--r28-seed', str(TEMIZ['r28_seed']), '--r29-seed', str(TEMIZ['r29_seed'])]
        holdout = subprocess.run(komut, capture_output=True, text=True)
        rapor = json.loads(holdout.stdout)
        self.assertEqual(rapor['kalan'], [])
        self.assertIn('g_taahhut', rapor['engelleyen_bilinmeyen'])
        self.assertEqual(holdout.returncode, 1)
        self.assertFalse(rapor['kosuya_hazir'])

    def test_head_aday_degil(self):
        rapor = self.kontrol(aday='0' * 40)
        self.assertEqual(self.durum(rapor, 'a_agac_ve_aday'), hk.KALDI)

    def test_sha_uyusmazligi_dosya(self):
        with (self.depo / 'test/denge/kabul_altyapi.mjs').open('a') as dosya:
            dosya.write('\n// değişti\n')
        rapor = self.kontrol()
        self.assertEqual(self.durum(rapor, 'b_dondurulmus_sha256'), hk.KALDI)
        satir = rapor['denetimler']['b_dondurulmus_sha256']['ayrinti']['dosyalar']['test/denge/kabul_altyapi.mjs']
        self.assertFalse(satir['esit'])

    def test_rev04_tanim_degisirse_kalir(self):
        ks1 = self.depo / 'test/denge/KS1_KABUL_TANIMI.json'
        ks1.write_text(ks1.read_text() + '\n')
        rapor = self.kontrol()
        self.assertEqual(self.durum(rapor, 'b_dondurulmus_sha256'), hk.KALDI)
        satir = rapor['denetimler']['b_dondurulmus_sha256']['ayrinti']['rev04_tanimlar']['test/denge/KS1_KABUL_TANIMI.json']
        self.assertFalse(satir['esit'])

    def test_sha_uyusmazligi_belge(self):
        belge = self.depo / hk.BELGE
        eski = hk.DONDURULMUS['test/denge/R28_HEDEFLERI.json']
        belge.write_text(belge.read_text().replace(eski, 'f' * 64))
        self.assertEqual(self.durum(self.kontrol(), 'b_dondurulmus_sha256'), hk.KALDI)

    def test_kabul_sabiti_degisirse_kalir(self):
        kabul = self.depo / hk.KABUL
        kabul.write_text(kabul.read_text().replace('(200, 40) if options.pilot', '(100, 40) if options.pilot'))
        rapor = self.kontrol()
        self.assertEqual(self.durum(rapor, 'c_sabitler'), hk.KALDI)

    def test_tohumlari_gizle(self):
        tohum = dict(TEMIZ, r28_seed=TEMIZ['r29_seed'] + 50000000 + 44 * 100000 + 10)
        kayit = {'kayitlar': [{'taban': TEMIZ['koz_seed'], 'protokol': 'koz', 'sinif': 'acik_deneme_yanmis',
                               'kaynak': 'test'}], 'yogun_bantlar': []}
        metin = json.dumps(self.kontrol(tohum, gizle=True, kayit=kayit, deneme=True), ensure_ascii=False)
        for deger in [tohum['r28_seed'], tohum['r29_seed'], tohum['koz_seed'], *tohum['h1_blok_tohumlari']]:
            self.assertNotIn(str(deger), metin)
        self.assertIn('$R28_TOHUM', metin)
        self.assertIn('$H1_BLOK_16', metin)


class Tohumlar(GeciciDepo):
    def test_aralik_disi(self):
        for tohum in (dict(TEMIZ, r28_seed=899999999), dict(TEMIZ, r29_seed=4238466897),
                      dict(TEMIZ, koz_seed=660000000),
                      dict(TEMIZ, h1_blok_tohumlari=[650000000, *TEMIZ['h1_blok_tohumlari'][1:]])):
            self.assertEqual(self.durum(self.kontrol(tohum), 'd_kabul_araligi'), hk.KALDI, tohum)
        self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, r29_seed=4238466896, r28_seed=3000000000)),
                                    'd_kabul_araligi'), hk.GECTI)

    def test_h1_blok_sayisi_ve_eksik_koz(self):
        self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, h1_blok_tohumlari=TEMIZ['h1_blok_tohumlari'][:8])),
                                    'd_kabul_araligi'), hk.KALDI)
        self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, koz_seed=None)), 'd_kabul_araligi'), hk.KALDI)

    def test_r28_r29_cakisma(self):
        r29 = TEMIZ['r29_seed']
        for r28 in (r29 + 12 * 100000 + 79,            # turnuva Sv12 son tohumu (NT=40 -> 80 tohum)
                    r29 + 50000000 + 65 * 100000 + 399,  # ölçüm Sv65 son tohumu
                    r29 + 30 * 100000 - 399):            # R28'in son tohumu turnuva Sv30'un ilkine değer
            self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, r28_seed=r28)), 'e_aralar_ayrik'), hk.KALDI, r28)
        for r28 in (r29 + 12 * 100000 + 80, r29 + 30 * 100000 - 400):   # sınırın hemen dışı
            self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, r28_seed=r28)), 'e_aralar_ayrik'), hk.GECTI, r28)

    def test_h1_ve_koz_cakisma(self):
        bloklar = TEMIZ['h1_blok_tohumlari']
        yakin = [bloklar[0], bloklar[0] + 1000000, *bloklar[2:]]
        self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, h1_blok_tohumlari=yakin)), 'e_aralar_ayrik'), hk.KALDI)
        self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, koz_seed=bloklar[3] + 5)), 'e_aralar_ayrik'), hk.KALDI)
        self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, koz_seed=TEMIZ['r28_seed'] - 1)), 'e_aralar_ayrik'),
                         hk.KALDI)   # bootstrap = taban+1 → R28'in ilk tohumu
        icinde = [TEMIZ['r29_seed'] + 50000000 + 20 * 100000 - 1000000, *bloklar[1:]]
        self.assertEqual(self.durum(self.kontrol(dict(TEMIZ, h1_blok_tohumlari=icinde)), 'e_aralar_ayrik'), hk.KALDI)

    def test_sentetik_kayitla_yanmis(self):
        def kayit(taban, protokol, **ek):
            return {'kayitlar': [{'taban': taban, 'protokol': protokol, 'sinif': 'acik_deneme_yanmis',
                                  'kaynak': 'test', **ek}], 'yogun_bantlar': []}
        r29 = TEMIZ['r29_seed']
        for k in (kayit(TEMIZ['r28_seed'] - 500000, 'r28'), kayit(r29 + 6000000, 'r29'),
                  kayit(r29 - 50000000 + 6400000, 'genel'),          # açık R29'un ölçüm yarısı adayın turnuvasına düşer
                  kayit(TEMIZ['h1_blok_tohumlari'][15] + 1999999, 'ekonomi'), kayit(TEMIZ['koz_seed'] + 1, 'koz')):
            self.assertEqual(self.durum(self.kontrol(kayit=k), 'f_kayitla_cakisma'), hk.KALDI, k)
        for k in (kayit(TEMIZ['r28_seed'] + 400, 'r28'), kayit(TEMIZ['koz_seed'] + 2, 'koz'), BOS_KAYIT):
            self.assertEqual(self.durum(self.kontrol(kayit=k), 'f_kayitla_cakisma'), hk.GECTI, k)
        self.assertEqual(self.durum(self.kontrol(kayit=None), 'f_kayitla_cakisma'), hk.BILINMIYOR)
        self.assertEqual(self.durum(self.kontrol(kayit=kayit(1, 'bilinmeyen')), 'f_kayitla_cakisma'), hk.KALDI)

    def test_koz_kafesi(self):
        taban = TEMIZ['koz_seed']

        def kaydir(yorunge, gun, k):
            return (taban + ((yorunge * 128 + gun) * 1024 + k) * hk.KOZ_CARPAN) % hk.U32

        self.assertTrue(hk.koz_kafes_cakisir(taban, taban))
        self.assertTrue(hk.koz_kafes_cakisir(kaydir(1023, 64, 63), taban, aday_savas=64))
        self.assertTrue(hk.koz_kafes_cakisir(kaydir(-1023, -64, -1023), taban))
        self.assertFalse(hk.koz_kafes_cakisir(kaydir(1024, 0, 0), taban))
        self.assertFalse(hk.koz_kafes_cakisir(kaydir(0, 0, 64), taban, kayit_savas=64, aday_savas=64))
        self.assertFalse(hk.koz_kafes_cakisir(kaydir(0, 0, -8), taban, kayit_savas=8, aday_savas=64))
        self.assertTrue(hk.koz_kafes_cakisir(kaydir(0, 0, -7), taban, kayit_savas=8, aday_savas=64))
        self.assertFalse(hk.koz_kafes_cakisir(kaydir(-512, 0, 0), taban, kayit_yorunge=512))
        kayit = {'kayitlar': [{'taban': kaydir(300, 10, 5), 'protokol': 'koz_kafes',
                               'sinif': 'acik_deneme_yanmis', 'kaynak': 'test'}]}
        self.assertEqual(self.durum(self.kontrol(kayit=kayit), 'f_kayitla_cakisma'), hk.KALDI)


class GercekDepo(unittest.TestCase):
    """Salt okunur: gerçek depodaki belge, koşucu ve kayıtla."""

    def test_dondurulmus_tablo_gercek_depoda_esit(self):
        self.assertEqual(hk.denetle_sha(DEPO)['durum'], hk.GECTI)

    def test_sabitler_kabul_py_ile_ayni(self):
        durum, s = hk.denetle_sabitler(DEPO)
        self.assertEqual(durum['durum'], hk.GECTI)
        self.assertEqual((s['adim'], s['kaydirma'], s['alt'], s['ust']),
                         (100000, 50000000, 900000000, 2**32 - 50000000 - 65 * 100000 - 400))

    def test_gercek_kayit_gecerli_ve_yanmis_tohumlari_yakalar(self):
        kayit = json.loads((DEPO / hk.KAYIT).read_text())
        self.assertTrue(kayit['kayitlar'])
        for girdi in kayit['kayitlar']:
            self.assertIn(girdi['protokol'], hk.KAYIT_ARALIK)
            self.assertIn(girdi['sinif'], ('gelistirici', 'acik_deneme_yanmis'))
            self.assertEqual(girdi['sinif'] == 'gelistirici', girdi['taban'] < 900000000, girdi)
            self.assertTrue(girdi['kaynak'])
        _, s = hk.denetle_sabitler(DEPO)
        bloklar = [3001000001 + 2000000 * i for i in range(16)]
        for tohum in ({'r28_seed': 982000000, 'r29_seed': 3100000000},     # kabul.py varsayılanı
                      {'r28_seed': 3100000000, 'r29_seed': 987000000},
                      {'r28_seed': 3100000000, 'r29_seed': 937000000},     # ölçüm yarısı 987M bloğuna düşer
                      {'h1_blok_tohumlari': [1210000001, *bloklar[1:]], 'koz_seed': 3200000001},
                      {'h1_blok_tohumlari': bloklar, 'koz_seed': 1393000001},
                      {'h1_blok_tohumlari': bloklar, 'koz_seed': 977600001},
                      TEMIZ):                                             # test/deneme sabitleri de yanmıştır
            sonuc = hk.denetle_kayit(hk.aday_araliklari(s, tohum), tohum, kayit, False)
            self.assertEqual(sonuc['durum'], hk.KALDI, tohum)

    def test_komut_satiri_hatalari(self):
        komut = [sys.executable, str(Path(hk.__file__)), '--aday', 'a' * 40]
        for ek in ([], ['--r28-seed', '1901000000'], ['--kayda-ekle', '--r28-seed', '1', '--r29-seed', '2']):
            self.assertEqual(subprocess.run([*komut, *ek], capture_output=True).returncode, 2, ek)


if __name__ == '__main__':
    unittest.main()
