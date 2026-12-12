using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class YerlesimHesabiTestleri
    {
        [Test]
        public void WebEsikleri_IkiKati()
        {
            var e = YerlesimEsikleri.Web;
            Assert.AreEqual(1520f, e.DarGenislik);
            Assert.AreEqual(960f, e.KisaYukseklik);
            Assert.AreEqual(716f, e.CokDarSerbestYukseklik);
        }

        // web .narrow: w < 760 px → mantıksal < 1520
        [TestCase(1519.9f, true)]
        [TestCase(1520f, false)]
        [TestCase(1760f, false)]
        public void Dar_SiniriWebIleAyni(float genislik, bool dar)
        {
            var d = YerlesimHesabi.Hesapla(genislik, 812f);
            Assert.AreEqual(dar, d.Dar);
            Assert.AreEqual(dar ? ProfilTuru.Dar : ProfilTuru.Genis, d.Profil);
        }

        // web .short: h <= 480 px → mantıksal <= 960
        [TestCase(960f, true)]
        [TestCase(960.1f, false)]
        [TestCase(812f, true)]
        public void Kisa_SiniriWebIleAyni(float yukseklik, bool kisa)
        {
            Assert.AreEqual(kisa, YerlesimHesabi.Hesapla(1760f, yukseklik).Kisa);
        }

        // web .tiny: h - güvenli pay < 358 px → mantıksal < 716
        [Test]
        public void CokDar_GuvenliPayDusulur()
        {
            Assert.IsFalse(YerlesimHesabi.Hesapla(1760f, 812f, 96f).CokDar); // 716: sınırda değil
            var d = YerlesimHesabi.Hesapla(1760f, 812f, 96.5f);
            Assert.IsTrue(d.CokDar);
            Assert.AreEqual(ProfilTuru.CokDar, d.Profil, "CokDar, Dar ve Genis'ten önceliklidir");
            Assert.AreEqual(715.5f, d.SerbestYukseklik, 1e-4f);
            Assert.AreEqual(ProfilTuru.CokDar, YerlesimHesabi.Hesapla(1000f, 700f).Profil);
        }

        [Test]
        public void WebOlcuMantiksalCevrimi_AyniSinifiVerir()
        {
            // web 880×406 (ana tasarım): short, narrow değil
            var a = YerlesimHesabi.Hesapla(880 * 2, 406 * 2);
            Assert.IsTrue(a.Kisa);
            Assert.IsFalse(a.Dar);
            // web 667×375: short + narrow
            var b = YerlesimHesabi.Hesapla(667 * 2, 375 * 2);
            Assert.IsTrue(b.Kisa);
            Assert.IsTrue(b.Dar);
        }

        [TestCase(2400f, 1080f, ProfilTuru.Genis)] // 20:9 telefon → 1804
        [TestCase(1920f, 1080f, ProfilTuru.Dar)] // 16:9 → 1443
        [TestCase(2048f, 1536f, ProfilTuru.Dar)] // 4:3 tablet → 1083 (rehber: 4:3 dar profile düşer)
        [TestCase(1334f, 750f, ProfilTuru.Dar)] // iPhone 8 → 1444
        [TestCase(2532f, 1170f, ProfilTuru.Genis)] // iPhone 13 → 1757
        public void Match1Tuvalde_OranProfiliBelirler(float ekranG, float ekranY, ProfilTuru beklenen)
        {
            float g = YerlesimHesabi.MantiksalGenislik(ekranG, ekranY);
            Assert.AreEqual(beklenen, YerlesimHesabi.Hesapla(g, 812f).Profil);
        }

        [Test]
        public void AyniSinif_OlcuFarkiniYokSayar()
        {
            var a = YerlesimHesabi.Hesapla(1700f, 812f);
            var b = YerlesimHesabi.Hesapla(1750f, 812f);
            Assert.IsTrue(a.AyniSinif(b));
            Assert.AreNotEqual(a, b);
            Assert.IsFalse(a.AyniSinif(YerlesimHesabi.Hesapla(1400f, 812f)));
        }

        [Test]
        public void GuvenliAlanCapalari()
        {
            // 2400×1080 ekranda soldan 100 px çentik
            GuvenliAlanHesabi.Capalar(100, 0, 2300, 1080, 2400, 1080, true, true, true, true, out var x0, out var y0, out var x1, out var y1);
            Assert.AreEqual(100f / 2400f, x0, 1e-6f);
            Assert.AreEqual(0f, y0);
            Assert.AreEqual(1f, x1, 1e-6f);
            Assert.AreEqual(1f, y1);
            // sol kenar kapalı: çentik yok sayılır
            GuvenliAlanHesabi.Capalar(100, 0, 2300, 1080, 2400, 1080, false, true, true, true, out x0, out _, out _, out _);
            Assert.AreEqual(0f, x0);
            // ölçü yoksa tam ekran
            GuvenliAlanHesabi.Capalar(0, 0, 0, 0, 0, 0, true, true, true, true, out x0, out y0, out x1, out y1);
            Assert.AreEqual(new[] { 0f, 0f, 1f, 1f }, new[] { x0, y0, x1, y1 });
        }
    }
}
