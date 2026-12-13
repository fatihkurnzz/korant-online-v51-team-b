using System.Collections.Generic;
using System.Linq;
using Korant.Arayuz.Bilesenler;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class AgacTestleri
    {
        static Dictionary<string, BilesenAgaci> _a;
        static Dictionary<string, BilesenAgaci> A => _a ??= HudAgaci.Oku(Veri.JetonMetni);

        [Test]
        public void YirmiUcBilesenAgaci()
        {
            Assert.AreEqual(23, A.Count);
            foreach (var b in A.Values)
            {
                Assert.IsNotEmpty(b.parcalar, b.ad);
                // ebeveyn çocuktan önce, ebeveyn adı var
                var gorulen = new HashSet<string>();
                foreach (var p in b.parcalar)
                {
                    if (p.ebeveyn != null) Assert.IsTrue(gorulen.Contains(p.ebeveyn), $"{b.ad}.{p.ad} ebeveyni {p.ebeveyn} önce gelmeli");
                    gorulen.Add(p.ad);
                }
            }
        }

        [TestCase("oyuncu_karti", "kart", null)]
        [TestCase("oyuncu_karti", "can_dolu", "can")]
        [TestCase("oyuncu_karti", "can", "cubuklar")]
        [TestCase("oyuncu_karti", "mana_dolu", "mana")]   // div.yb.mp ≠ div.yb.hp: önce tam adım
        [TestCase("sonuc", "odul_listesi", "kart_esya")]
        [TestCase("oyuncu_karti", "sv", "ad")]
        [TestCase("oyuncu_karti", "portre_resim", "portre")]
        [TestCase("hedef_karti", "cubuk_yazi", "cubuk")]
        [TestCase("beceri", "ikon_resim", "ikon")]
        [TestCase("beceri", "mana", "dugme")]       // durum sınıfları farklı (act.sel ↔ basic)
        [TestCase("beceri", "bekleme", "dugme")]
        [TestCase("iksir", "sayi", "dugme")]
        [TestCase("iksir", "ikon_resim", "ikon")]
        [TestCase("bas_ustu", "can_iz", "can")]
        [TestCase("bas_ustu", "mana_dolu", "mana")]
        [TestCase("bas_ustu", "sira_dolumu_dolu", "sira_dolumu")]
        [TestCase("bas_ustu", "durum_kotu", "durumlar")]
        [TestCase("kontrol", "cikis", null)]          // tek adımlı seçici: ölçekleyici ayrı yerleştirir
        [TestCase("kontrol", "hiz", null)]
        [TestCase("sonuc", "kutu", "karartma")]
        [TestCase("sonuc", "odul_satiri_ikon", "odul_satiri")]
        [TestCase("sonuc", "dugme_vurgulu", "dugmeler")]
        [TestCase("boss_cubugu", "cubuk_dolu", "cubuk")]
        [TestCase("sayi", "alt", "yazi")]
        public void EbeveynSecicidenCikar(string bilesen, string parca, string ebeveyn)
        {
            var p = A[bilesen].Bul(parca);
            Assert.IsNotNull(p, parca);
            Assert.AreEqual(ebeveyn, p.ebeveyn);
        }

        [Test]
        public void GizliDurumlarJetondan()
        {
            var b = A["beceri"];
            CollectionAssert.Contains(b.Bul("dugme").gizliDurumlar, "bos");
            CollectionAssert.DoesNotContain(b.Bul("dugme").gizliDurumlar, "temel");
            CollectionAssert.Contains(b.Bul("ikon").gizliDurumlar, "kilitli");
            CollectionAssert.Contains(b.Bul("mana").gizliDurumlar, "temel"); // temel saldırıda MP rozeti yok
            CollectionAssert.DoesNotContain(b.Bul("mana").gizliDurumlar, "secili");
            Assert.IsTrue(b.Bul("ad").HepGizli(b.durumlar.Count)); // small: web'de display:none
            CollectionAssert.AreEquivalent(new[] { "normal" }, A["dalga"].Bul("kucuk").gizliDurumlar);
            var bu = A["bas_ustu"];
            CollectionAssert.DoesNotContain(bu.Bul("durumlar").gizliDurumlar, "durumlu");
            CollectionAssert.Contains(bu.Bul("durumlar").gizliDurumlar, "dusman");
        }

        [Test]
        public void GoreliKonumlar()
        {
            var b = A["oyuncu_karti"];
            var r = b.Goreli(b.Bul("cubuklar"));
            Assert.AreEqual(68.1f - 5.6f, r.x, 1e-3);
            Assert.AreEqual(21.1f - 16.4f, r.y, 1e-3);
            Assert.AreEqual(160.2f, r.g, 1e-3);
            var k = b.Goreli(b.Bul("kart"));
            Assert.AreEqual(5.6f, k.x, 1e-3); // kök: tuvale göre
            // ölçülmemiş parça ebeveynini doldurur
            var be = A["beceri"];
            var svg = be.Bul("ikon_svg");
            Assert.IsFalse(svg.olculdu);
            Assert.AreEqual(be.Bul(svg.ebeveyn).konum.g, svg.konum.g);
            // halka göre farklı ölçüm: Elentha
            Assert.AreEqual(120.8f, A["bilgi_satiri"].Bul("baslik").konum.g, 1e-3);
            Assert.AreEqual(105.4f, HudAgaci.Oku(Veri.JetonMetni, "Kragmir")["bilgi_satiri"].Bul("baslik").konum.g, 1e-3);
        }

        [TestCase("button#bexit.rb.on", "button#bexit")]
        [TestCase("div.box.p25bres.p25r.zafer", "div.box")]
        [TestCase("img", "img")]
        [TestCase("i.on", "i.on")]
        public void SeciciKisaltma(string a, string b) => Assert.AreEqual(b, HudAgaci.Kisalt(a));

        [Test]
        public void TemaCikariciSavasJetonunuOkur()
        {
            foreach (var t in new[] { Taraf.Elentha, Taraf.Kragmir })
            {
                var m = TemaCikarici.Cikar(Veri.JetonMetni, null, null, t);
                Assert.AreEqual(2.0, m.Birim, 1e-9);
                Assert.IsNotNull(m.Bul("oyuncu_karti", "normal", "kart"));
                Assert.IsNotNull(m.Bul("beceri", "secili", "dugme"));
                Assert.IsNotNull(m.Bul("sayi", "kritik", "yazi"));
                // her jeton parçası temada
                foreach (var b in A.Values)
                foreach (var p in b.parcalar)
                foreach (var d in p.durumlar)
                    Assert.IsNotNull(m.Bul(b.ad, d, p.ad), $"{t}: {b.ad}@{d}.{p.ad}");
            }
        }
    }
}
