// TemaCikarici gerçek jeton dosyalarıyla: unity/tools/tasarim_jetonlari.json, unity/kabul/.jeton_ham.json, unity/kabul/vitrin_duzeni.json
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Korant.Arayuz.Bilesenler;
using NUnit.Framework;

namespace Korant.Arayuz.Testler.Bilesenler
{
    public class TemaCikariciTestleri
    {
        static string _unity;
        static readonly Dictionary<Taraf, TemaModeli> Onbellek = new Dictionary<Taraf, TemaModeli>();

        static string Unity
        {
            get
            {
                if (_unity != null) return _unity;
                var d = new DirectoryInfo(AppContext.BaseDirectory);
                while (d != null && !File.Exists(Path.Combine(d.FullName, "tools", "tasarim_jetonlari.json"))) d = d.Parent;
                Assert.IsNotNull(d, "unity/tools/tasarim_jetonlari.json bulunamadı");
                return _unity = d.FullName;
            }
        }

        static TemaModeli Tema(Taraf t)
        {
            if (Onbellek.TryGetValue(t, out var m)) return m;
            var jeton = File.ReadAllText(Path.Combine(Unity, "tools", "tasarim_jetonlari.json"));
            var hamYol = Path.Combine(Unity, "kabul", ".jeton_ham.json");
            var vitrinYol = Path.Combine(Unity, "kabul", "vitrin_duzeni.json");
            m = TemaCikarici.Cikar(jeton, File.Exists(hamYol) ? File.ReadAllText(hamYol) : null,
                File.Exists(vitrinYol) ? File.ReadAllText(vitrinYol) : null, t);
            return Onbellek[t] = m;
        }

        static IEnumerable<Taraf> Taraflar => new[] { Taraf.Elentha, Taraf.Kragmir };

        [TestCaseSource(nameof(Taraflar))]
        public void TumDurumlarVar_27Bilesen47Durum(Taraf t)
        {
            var m = Tema(t);
            Assert.AreEqual(27, m.Parcalar.Values.Select(p => p.Bilesen).Distinct().Count());
            Assert.AreEqual(47, m.Parcalar.Values.Select(p => p.Bilesen + "@" + p.Durum).Distinct().Count());
            Assert.AreEqual(2, m.Birim);
            Assert.AreEqual(88, m.DokunmaEnAz);
        }

        [TestCaseSource(nameof(Taraflar))]
        public void DugmeDurumEtkileri(Taraf t)
        {
            var m = Tema(t);
            foreach (var tur in new[] { "ikincil", "birincil", "onay", "tehlike", "kucuk" })
            {
                var n = m.Bul("dugme." + tur, "normal", "kok");
                var b = m.Bul("dugme." + tur, "basili", "kok");
                var d = m.Bul("dugme." + tur, "devre_disi", "kok");
                Assert.IsFalse(n.DurumEtkisiVar, tur);
                Assert.AreEqual(1.2, b.Parlaklik, 1e-9, tur);
                Assert.AreEqual(2, b.OtelemeY, 1e-9, tur); // translateY(1px) = 2 birim aşağı
                Assert.AreEqual(0.8, d.GriTon, 1e-9, tur);
                Assert.AreEqual(0.7, d.Parlaklik, 1e-9, tur);
                Assert.IsNotNull(n.Dilim?.SpriteYolu, tur);
            }
        }

        [TestCaseSource(nameof(Taraflar))]
        public void DilimCizimKalinliklariJetonCarpaniylaTutarli(Taraf t)
        {
            var m = Tema(t);
            var d = m.Bul("dugme.birincil", "normal", "kok").Dilim;
            // ppu_carpani (T,R,B,L) = dilim / çizim
            Assert.AreEqual(1.214, d.DilimTRBL[0] / d.CizimTRBL[0], 1e-3);
            Assert.AreEqual(3.143, d.DilimTRBL[1] / d.CizimTRBL[1], 1e-3);
            var s = m.Bul("sekme", "secili", "dugme").Dilim;
            Assert.AreEqual(4, s.DilimTRBL.Max() / s.CizimTRBL[1], 1e-3);
            Assert.AreEqual(1.375, s.DilimTRBL.Min() / s.CizimTRBL[0], 1e-3);
            var c = m.Bul("pencere", "normal", "cerceve").Dilim;
            Assert.AreEqual(DilimTekrari.Yuvarla, c.Yatay);
            Assert.AreEqual(DilimTekrari.Esnet, c.Dikey);
        }

        [Test]
        public void KartOzelDilimKopyasiniKullanir()
        {
            foreach (var t in Taraflar)
                StringAssert.EndsWith("v13_ic_kart_dilim48.png", Tema(t).Bul("kart", "normal", "kart").Dilim.SpriteYolu);
        }

        [TestCaseSource(nameof(Taraflar))]
        public void SekmeDurumlari(Taraf t)
        {
            var m = Tema(t);
            Assert.AreEqual(2, m.Bul("sekme", "basili", "dugme").OtelemeX, 1e-9); // translateX(1px)
            var k = m.Bul("sekme", "kilitli", "dugme");
            Assert.AreEqual(0.5, k.Opaklik, 1e-9);
            Assert.AreEqual(0.7, k.GriTon, 1e-9);
            Assert.AreEqual(0.8, k.Parlaklik, 1e-9);
            Assert.AreNotEqual(m.Bul("sekme", "secili", "dugme").Dilim.SpriteYolu, m.Bul("sekme", "normal", "dugme").Dilim.SpriteYolu);
        }

        [TestCaseSource(nameof(Taraflar))]
        public void SozdeOgelerHamDosyadanGelir(Taraf t)
        {
            var m = Tema(t);
            Assert.IsTrue(m.Bul("pencere", "normal", "cerceve").Sozde.TryGetValue("::before", out var arka));
            Assert.IsFalse(arka.Kutu.Bos);
            Assert.IsTrue(m.Bul("modal", "normal", "kutu").Sozde.ContainsKey("::before"));
            var tepelik = m.Bul("pencere.baslik", "normal", "yazi").Sozde["::after"];
            Assert.AreEqual(300, tepelik.Genislik, 1e-9);
            Assert.IsTrue(tepelik.Spritelar.Any(s => s.SpriteYolu.EndsWith("v15_halk_tepelik_cerceve.png")));
            StringAssert.Contains("/" + t + "/", tepelik.Spritelar[0].SpriteYolu);
            Assert.IsNotNull(m.Bul("modal.baslik", "normal", "kok").Sozde["::before"].Spritelar.SingleOrDefault());
        }

        [Test]
        public void ElenthaTepelikKesikGradyaniDegiskendenTamamlanir()
        {
            var m = Tema(Taraf.Elentha);
            var tepelik = m.Bul("pencere.baslik", "normal", "yazi").Sozde["::after"];
            Assert.IsNotNull(tepelik.KutuUst);
            Assert.AreEqual(2, tepelik.KutuUst.Gradyanlar.Count);
            Assert.IsTrue(m.Uyarilar.Any(u => u.Contains("değişkeninden tamamlandı")));
        }

        [Test]
        public void KragmirAmblemVeCerceveAyriKatman()
        {
            var tepelik = Tema(Taraf.Kragmir).Bul("pencere.baslik", "normal", "yazi").Sozde["::after"];
            Assert.AreEqual(2, tepelik.Spritelar.Count);
            StringAssert.EndsWith("v15_halk_tepelik_cerceve.png", tepelik.Spritelar[0].SpriteYolu); // alt katman
            StringAssert.EndsWith("amblem.png", tepelik.Spritelar[1].SpriteYolu);
            Assert.AreEqual(57, tepelik.Spritelar[1].BoyutX.Px, 1e-9); // 28.5px
        }

        [TestCaseSource(nameof(Taraflar))]
        public void YaziStilleri(Taraf t)
        {
            var m = Tema(t);
            var y = m.Bul("dugme.birincil", "normal", "kok").Yazi;
            Assert.AreEqual("Cinzel-Black", y.YaziTipi);
            Assert.AreEqual(28, y.Boyut, 1e-9);
            Assert.AreEqual(1, y.Golgeler.Count);
            Assert.AreEqual("SourceSerif4-Bold", m.Bul("liste", "normal", "baslik").Yazi.YaziTipi);
        }

        [TestCaseSource(nameof(Taraflar))]
        public void CipVeRozetKutulari(Taraf t)
        {
            var m = Tema(t);
            var cip = m.Bul("liste.cip", "normal", "kok");
            Assert.AreEqual(2, cip.Kutu.KenarlikKalinligi, 1e-9);
            Assert.IsNotNull(cip.Kutu.Cokgen);
            foreach (var g in new[] { "g1", "g2" })
                Assert.AreEqual(1, m.Bul("rozet.nadirlik", g, "kok").Kutu.Gradyanlar.Count, g);
            Assert.IsNotNull(m.Bul("rozet.nadirlik", "g0", "kok").Kutu.ArkaRenk);
        }

        [TestCaseSource(nameof(Taraflar))]
        public void KaynakHapiVeKarartmaSpritelari(Taraf t)
        {
            var m = Tema(t);
            StringAssert.EndsWith("p35_hud_nameplate_pill.png", m.Bul("pencere.kaynak", "normal", "hap").Spritelar.Single().SpriteYolu);
            var k = m.Bul("pencere", "normal", "karartma");
            Assert.AreEqual(ArkaBoyutKipi.Kapla, k.Spritelar.Single().Kip);
            StringAssert.Contains("/" + t + "/Arka/", k.Spritelar.Single().SpriteYolu);
            Assert.AreEqual(1, k.KutuUst.Gradyanlar.Count); // gradyan sprite'ın üstünde (CSS ilk katman)
        }

        [Test]
        public void SekmeAraligiVitrindenTuretilir()
        {
            var m = Tema(Taraf.Elentha);
            Assert.AreEqual(12, m.TuretilmisOlculer["sekme.serit.aralik"], 1e-9);
        }

        [Test]
        public void VitrinDuzeni_SahnelerVeOgeler()
        {
            var d = VitrinDuzeni.Coz(File.ReadAllText(Path.Combine(Unity, "kabul", "vitrin_duzeni.json")));
            Assert.AreEqual("#120d09", d.Zemin);
            foreach (var ad in new[] { "pencere", "dugmeler", "modal" })
            foreach (var t in Taraflar)
            foreach (var b in new[] { "880x406", "667x375" })
                Assert.IsNotNull(d.Bul(ad, t, b), ad + t + b);
            var s = d.Bul("pencere", Taraf.Kragmir, "667x375");
            Assert.AreEqual(750, s.TuvalYuk);
            Assert.AreEqual((667, 375), s.PikselBoyutu());
            var o = d.Bul("dugmeler", Taraf.Elentha, "880x406").Oge("dugme.kucuk@basili");
            Assert.AreEqual(("dugme.kucuk", "basili"), o.BilesenDurum());
        }
    }
}
