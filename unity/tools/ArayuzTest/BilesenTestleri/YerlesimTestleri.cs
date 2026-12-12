// Yerleşim hesapları: CapaUyumu (iki boyutlu vitrin ölçümünden çapa), SozdeYerlesim (CSS mutlak konum), vitrin türetilmiş ölçüleri.
using System;
using System.IO;
using Korant.Arayuz.Bilesenler;
using NUnit.Framework;

namespace Korant.Arayuz.Testler.Bilesenler
{
    public class YerlesimTestleri
    {
        static string UnityKlasoru()
        {
            var d = new DirectoryInfo(AppContext.BaseDirectory);
            while (d != null && !File.Exists(Path.Combine(d.FullName, "tools", "tasarim_jetonlari.json"))) d = d.Parent;
            Assert.IsNotNull(d);
            return d.FullName;
        }

        static VitrinDuzeni Vitrin() => VitrinDuzeni.Coz(File.ReadAllText(Path.Combine(UnityKlasoru(), "kabul", "vitrin_duzeni.json")));

        [Test]
        public void Capa_YuzdeKenarYuvarlanir()
        {
            // çerçeve sol kenarı: 1760'ta 35,2 ve 1334'te 26,7 → %2
            var k = CapaUyumu.Kenar(35.2, 1760, 26.7, 1334);
            Assert.AreEqual(0.02, k.Capa, 1e-12);
            Assert.AreEqual(0, k.Oteleme, 0.1);
        }

        [Test]
        public void Capa_SabitKenar()
        {
            var k = CapaUyumu.Kenar(24, 812, 24, 750);
            Assert.AreEqual(0, k.Capa, 1e-12);
            Assert.AreEqual(24, k.Oteleme, 1e-9);
            var esit = CapaUyumu.Kenar(36, 920, 36, 920); // ebeveyn iki boyutta aynı → sabit
            Assert.AreEqual(0, esit.Capa);
            Assert.AreEqual(36, esit.Oteleme);
        }

        [Test]
        public void Capa_OrtaliBaslikSimetrikCapa()
        {
            // pencere başlığı: çerçeveye göre ortalı, genişliği metne göre (412,4 / 356,4) → iki kenar 0,5 etrafında simetrik
            var e = CapaUyumu.Eksen(673.8 - 35.2, 412.4, 1689.6, 488.8 - 26.7, 356.4, 1280.6);
            Assert.IsFalse(e.MerkezKipi);
            Assert.AreEqual(0.5, (e.Bas.Capa + e.Son.Capa) / 2, 1e-3);
            Assert.AreEqual(673.8 - 35.2, e.Bas.Konum(1689.6), 0.2);
            Assert.AreEqual(488.8 - 26.7 + 356.4, e.Son.Konum(1280.6), 0.2);
        }

        [Test]
        public void Capa_DisariTasanKenarMerkezKipine()
        {
            // kenar doğrusu 0..1 dışına çıkıyor (ebeveyn küçülürken öğe büyüyor) → merkez çapası + a boyutu
            var e = CapaUyumu.Eksen(100, 100, 1000, 100, 300, 900);
            Assert.IsTrue(e.MerkezKipi);
            Assert.AreEqual(e.Bas.Capa, e.Son.Capa, 1e-12);
            Assert.AreEqual(100, e.Son.Oteleme - e.Bas.Oteleme, 1e-9);
        }

        [Test]
        public void Capa_VitrinPencereParcalariIkiBoyutuTutar()
        {
            var v = Vitrin();
            foreach (var sahne in new[] { "pencere", "dugmeler" })
            {
                var a = v.Bul(sahne, Taraf.Elentha, "880x406");
                var b = v.Bul(sahne, Taraf.Elentha, "667x375");
                var ca = a.Oge("pencere").Unity;
                var cb = b.Oge("pencere").Unity;
                foreach (var id in new[] { "pencere.kaynak", "pencere.kapat", "pencere.sayfa", "sekme.serit" })
                {
                    var oa = a.Oge(id);
                    if (oa == null) continue;
                    var ob = b.Oge(id);
                    var x = CapaUyumu.Eksen(oa.Unity.X - ca.X, oa.Unity.G, ca.G, ob.Unity.X - cb.X, ob.Unity.G, cb.G);
                    var y = CapaUyumu.Eksen(oa.Unity.Y - ca.Y, oa.Unity.Yuk, ca.Yuk, ob.Unity.Y - cb.Y, ob.Unity.Yuk, cb.Yuk);
                    Assert.IsFalse(x.MerkezKipi || y.MerkezKipi, sahne + " " + id);
                    // iki boyutta da ölçülen kenarlar ±0,5 birim
                    Assert.AreEqual(oa.Unity.X - ca.X, x.Bas.Konum(ca.G), 0.5, id);
                    Assert.AreEqual(ob.Unity.X - cb.X, x.Bas.Konum(cb.G), 0.5, id);
                    Assert.AreEqual(ob.Unity.X - cb.X + ob.Unity.G, x.Son.Konum(cb.G), 0.5, id);
                    Assert.AreEqual(ob.Unity.Y - cb.Y + ob.Unity.Yuk, y.Son.Konum(cb.Yuk), 0.5, id);
                }
            }
        }

        [Test]
        public void Capa_UnityDonusumuYEkseniniCevirir()
        {
            var x = new CapaEkseni { Bas = new CapaKenari { Capa = 0, Oteleme = 10 }, Son = new CapaKenari { Capa = 1, Oteleme = -20 } };
            var y = new CapaEkseni { Bas = new CapaKenari { Capa = 0, Oteleme = 30 }, Son = new CapaKenari { Capa = 0, Oteleme = 130 } };
            var u = CapaUyumu.Unity(x, y);
            Assert.AreEqual((0.0, 1.0, 1.0, 1.0), (u.minX, u.minY, u.maxX, u.maxY));
            Assert.AreEqual((10.0, -130.0, -20.0, -30.0), (u.offMinX, u.offMinY, u.offMaxX, u.offMaxY));
        }

        [Test]
        public void Sozde_MutlakKonumDolguKutusunda()
        {
            // 200×100 ebeveyn, kenarlık 10, ::after { position:absolute; top:0; right:0; width:20; height:20 }
            var r = SozdeYerlesim.Hesapla(200, 100, new double[] { 10, 10, 10, 10 }, null, true,
                new double[] { 0, 0, double.NaN, double.NaN }, 20, 20, null);
            Assert.AreEqual((170.0, 10.0, 20.0, 20.0), r);
        }

        [Test]
        public void Sozde_IkiKenarBoyutuBelirler()
        {
            // inset: 0 (top/right/bottom/left) ve genişlik yok → dolgu kutusunu kaplar
            var r = SozdeYerlesim.Hesapla(200, 100, new double[] { 4, 4, 4, 4 }, null, true,
                new double[] { 0, 0, 0, 0 }, double.NaN, double.NaN, null);
            Assert.AreEqual((4.0, 4.0, 192.0, 92.0), r);
        }

        [Test]
        public void Sozde_MutlakDegilseSoldaDikeydeOrtali()
        {
            var r = SozdeYerlesim.Hesapla(300, 60, null, new double[] { 0, 0, 0, 12 }, false, null, 40, 20, null);
            Assert.AreEqual((12.0, 20.0, 40.0, 20.0), r);
        }

        [Test]
        public void VitrinTuretilmisOlculer_UcuDeVar()
        {
            var u = UnityKlasoru();
            var m = TemaCikarici.Cikar(File.ReadAllText(Path.Combine(u, "tools", "tasarim_jetonlari.json")),
                File.ReadAllText(Path.Combine(u, "kabul", ".jeton_ham.json")), File.ReadAllText(Path.Combine(u, "kabul", "vitrin_duzeni.json")), Taraf.Kragmir);
            Assert.AreEqual(12, m.TuretilmisOlculer["sekme.serit.aralik"], 1e-9);
            Assert.AreEqual(18, m.TuretilmisOlculer["liste.satir.aralik"], 1e-9);
            Assert.AreEqual(16, m.TuretilmisOlculer["modal.icerik.dugme_aralik"], 1e-9);
        }
    }
}
