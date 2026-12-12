using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class SanalListeHesabiTestleri
    {
        [Test]
        public void DuzListe_BastaGorunenler()
        {
            // 100 öğe, satır 88, aralık 0, görünüm 400 → 0..4 (4. satır 352–440 kısmen görünür)
            var a = SanalListeHesabi.Hesapla(0f, 400f, 100, 1, 88f, 0f, 0f);
            Assert.AreEqual(new GorunurAralik(0, 5), a);
        }

        [Test]
        public void DuzListe_KaymaVeTampon()
        {
            // kayma 200: görünüm 200–600 → satır 2 (176–264) .. satır 6 (528–616)
            Assert.AreEqual(new GorunurAralik(2, 7), SanalListeHesabi.Hesapla(200f, 400f, 100, 1, 88f, 0f, 0f));
            Assert.AreEqual(new GorunurAralik(1, 8), SanalListeHesabi.Hesapla(200f, 400f, 100, 1, 88f, 0f, 0f, 1));
        }

        [Test]
        public void TamSinirdaSatirGorunmez()
        {
            // kayma tam 88: 0. satırın sonu görünüm başına değiyor → görünmez
            Assert.AreEqual(1, SanalListeHesabi.Hesapla(88f, 400f, 100, 1, 88f, 0f, 0f).Ilk);
            // aralıklı: satır 0 = 0–88, satır 1 = 98–186; kayma 90 → satır 0 görünmez, boşlukta başlar
            Assert.AreEqual(1, SanalListeHesabi.Hesapla(90f, 400f, 100, 1, 88f, 10f, 0f).Ilk);
        }

        [Test]
        public void DolguHesabaKatilir()
        {
            // baş dolgusu 50: satır 0 = 50–138; kayma 0, görünüm 40 → hiçbir satır görünmez
            Assert.IsTrue(SanalListeHesabi.Hesapla(0f, 40f, 10, 1, 88f, 0f, 50f).BosMu);
            Assert.AreEqual(new GorunurAralik(0, 1), SanalListeHesabi.Hesapla(0f, 51f, 10, 1, 88f, 0f, 50f));
        }

        [Test]
        public void SonaKirpilir()
        {
            Assert.AreEqual(new GorunurAralik(5, 10), SanalListeHesabi.Hesapla(616f, 400f, 10, 1, 88f, 0f, 0f, 2)); // ilk görünen 7, tampon 2 → 5
            Assert.AreEqual(new GorunurAralik(0, 3), SanalListeHesabi.Hesapla(0f, 1000f, 3, 1, 88f, 0f, 0f));
        }

        [Test]
        public void BosDurumlar()
        {
            Assert.IsTrue(SanalListeHesabi.Hesapla(0f, 400f, 0, 1, 88f, 0f, 0f).BosMu);
            Assert.IsTrue(SanalListeHesabi.Hesapla(0f, 0f, 10, 1, 88f, 0f, 0f).BosMu);
            Assert.IsTrue(SanalListeHesabi.Hesapla(5000f, 400f, 10, 1, 88f, 0f, 0f).BosMu);
        }

        [Test]
        public void EksiKayma_EsnekTasma()
        {
            Assert.AreEqual(new GorunurAralik(0, 4), SanalListeHesabi.Hesapla(-50f, 400f, 100, 1, 88f, 0f, 0f));
        }

        [Test]
        public void Izgara_SatirBasinaCaprazKadarOge()
        {
            // 4 sütun, 23 öğe → 6 satır; satır 100 + aralık 10; görünüm 250 kayma 220 → satır 2 (220–320) .. satır 4 (440–540)
            Assert.AreEqual(6, SanalListeHesabi.SatirSayisi(23, 4));
            var a = SanalListeHesabi.Hesapla(220f, 250f, 23, 4, 100f, 10f, 0f);
            Assert.AreEqual(new GorunurAralik(8, 20), a);
            // son satır eksik dolu
            Assert.AreEqual(new GorunurAralik(20, 23), SanalListeHesabi.Hesapla(560f, 100f, 23, 4, 100f, 10f, 0f));
        }

        [Test]
        public void Konumlar()
        {
            Assert.AreEqual(12f + 3 * 98f, SanalListeHesabi.AnaKonum(3, 1, 88f, 10f, 12f), 1e-4f);
            Assert.AreEqual(12f + 1 * 110f, SanalListeHesabi.AnaKonum(6, 4, 100f, 10f, 12f), 1e-4f);
            Assert.AreEqual(2, SanalListeHesabi.CaprazIndeks(6, 4));
            Assert.AreEqual(5f + 2 * 130f, SanalListeHesabi.CaprazKonum(6, 4, 120f, 10f, 5f), 1e-4f);
            Assert.AreEqual(0, SanalListeHesabi.CaprazIndeks(6, 1));
        }

        [Test]
        public void IcerikBoyu()
        {
            Assert.AreEqual(10f + 5 * 88f + 4 * 6f + 20f, SanalListeHesabi.IcerikBoyu(5, 1, 88f, 6f, 10f, 20f), 1e-4f);
            Assert.AreEqual(3 * 100f + 2 * 10f, SanalListeHesabi.IcerikBoyu(23, 8, 100f, 10f, 0f, 0f), 1e-4f);
            Assert.AreEqual(30f, SanalListeHesabi.IcerikBoyu(0, 1, 88f, 6f, 10f, 20f), 1e-4f);
        }

        [Test]
        public void OtomatikCapraz()
        {
            // genişlik 1000, hücre 200, aralık 20, dolgu 10+10 → (980 + 20) / 220 = 4.54 → 4
            Assert.AreEqual(4, SanalListeHesabi.OtomatikCapraz(1000f, 200f, 20f, 10f, 10f));
            // tam sığan: 4·200 + 3·20 = 860
            Assert.AreEqual(4, SanalListeHesabi.OtomatikCapraz(860f, 200f, 20f, 0f, 0f));
            Assert.AreEqual(1, SanalListeHesabi.OtomatikCapraz(50f, 200f, 20f, 0f, 0f));
        }

        [Test]
        public void IndekseKayma_SinirIcinde()
        {
            // 10 öğe × 88, görünüm 400 → azami kayma 480
            Assert.AreEqual(0f, SanalListeHesabi.IndekseKayma(0, 10, 1, 88f, 0f, 0f, 0f, 400f));
            Assert.AreEqual(264f, SanalListeHesabi.IndekseKayma(3, 10, 1, 88f, 0f, 0f, 0f, 400f), 1e-4f);
            Assert.AreEqual(480f, SanalListeHesabi.IndekseKayma(9, 10, 1, 88f, 0f, 0f, 0f, 400f), 1e-4f);
            Assert.AreEqual(0f, SanalListeHesabi.IndekseKayma(5, 3, 1, 88f, 0f, 0f, 0f, 400f));
        }

        [Test]
        public void KaydirmaBoyuncaHerOgeBirKezIlkOlur()
        {
            // 1 birim adımlarla kaydırınca aralık hiç geri gitmez ve atlamaz
            int onceki = 0;
            for (float k = 0; k <= 88f * 100; k += 7f)
            {
                var a = SanalListeHesabi.Hesapla(k, 400f, 100, 1, 88f, 0f, 0f);
                Assert.GreaterOrEqual(a.Ilk, onceki);
                Assert.LessOrEqual(a.Ilk - onceki, 1);
                onceki = a.Ilk;
            }
        }
    }
}
