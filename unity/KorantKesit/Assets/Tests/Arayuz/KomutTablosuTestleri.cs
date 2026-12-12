// KomutTablosu davranışı + ACT kapsam raporu. Kapsam bir RAPORDUR: çoğu web komutu henüz kayıtlı değil, test bu yüzden
// başarısız olmaz; yalnız listeyi okuyabildiğini ve çekirdek komutların web adlarıyla eşleştiğini doğrular.
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.CompilerServices;
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class KomutTablosuTestleri
    {
        sealed class SahteHedef : ICekirdekKomutHedefi
        {
            public readonly List<string> Gunluk = new List<string>();
            public void ModalKapat() => Gunluk.Add("modal");
            public void PencereKapat() => Gunluk.Add("pencere");
            public void Onayla() => Gunluk.Add("evet");
            public void SekmeSec(string sekmeId) => Gunluk.Add("sekme:" + sekmeId);
        }

        [Test]
        public void Kaydet_Calistir()
        {
            var t = new KomutTablosu();
            KomutVerisi gelen = default;
            t.Kaydet("satinal", v => gelen = v);
            var kaynak = new object();
            Assert.IsTrue(t.Calistir("satinal", "kilic", kaynak));
            Assert.AreEqual("satinal", gelen.Ad);
            Assert.AreEqual("kilic", gelen.Arg);
            Assert.AreSame(kaynak, gelen.Kaynak);
        }

        [Test]
        public void BilinmeyenKomut_LoglanirHataVermez()
        {
            var t = new KomutTablosu();
            string uyari = null;
            t.UyariGunlugu = m => uyari = m;
            Assert.IsFalse(t.Calistir("yokBoyle"));
            StringAssert.Contains("yokBoyle", uyari);
            Assert.IsFalse(t.Calistir(null));
        }

        [Test]
        public void AyniAdUzerineYazar_SilVeKayitliMi()
        {
            var t = new KomutTablosu();
            int n = 0;
            t.Kaydet("a", () => n = 1);
            t.Kaydet("a", () => n = 2);
            t.Calistir("a");
            Assert.AreEqual(2, n);
            Assert.AreEqual(1, t.Sayi);
            Assert.IsTrue(t.KayitliMi("a"));
            Assert.IsTrue(t.Sil("a"));
            Assert.IsFalse(t.KayitliMi("a"));
            Assert.Throws<ArgumentException>(() => t.Kaydet("", () => { }));
        }

        [Test]
        public void Calisti_OlayiYalnizBasariliCagrida()
        {
            var t = new KomutTablosu();
            var adlar = new List<string>();
            t.Calisti += v => adlar.Add(v.Ad);
            t.Kaydet("x", () => { });
            t.Calistir("x");
            t.Calistir("y");
            CollectionAssert.AreEqual(new[] { "x" }, adlar);
        }

        [Test]
        public void CekirdekKomutlari_WebAdlariyla()
        {
            var t = new KomutTablosu();
            var h = new SahteHedef();
            CekirdekKomutlari.Kaydet(t, h);
            t.Calistir("closeModal");
            t.Calistir("closeWin");
            t.Calistir("yes");
            t.Calistir("tab", "envanter");
            CollectionAssert.AreEqual(new[] { "modal", "pencere", "evet", "sekme:envanter" }, h.Gunluk);
        }

        [Test]
        public void ActAdlariniOku_KacisVeBosDizi()
        {
            var a = KomutKapsami.ActAdlariniOku("{\"toplam\":2,\"adlar\": [ \"a\\\"b\", \"c\\u0064\" ], \"x\":[\"z\"]}");
            CollectionAssert.AreEqual(new[] { "a\"b", "cd" }, a);
            Assert.AreEqual(0, KomutKapsami.ActAdlariniOku("{\"adlar\":[]}").Count);
            Assert.Throws<FormatException>(() => KomutKapsami.ActAdlariniOku("{}"));
        }

        [Test]
        public void KapsamHesabi()
        {
            var t = new KomutTablosu();
            t.Kaydet("a", () => { });
            t.Kaydet("unityOzel", () => { });
            var r = KomutKapsami.Hesapla(t, new[] { "a", "b", "c", "a" });
            Assert.AreEqual(3, r.WebToplam);
            CollectionAssert.AreEqual(new[] { "a" }, r.Kayitli);
            CollectionAssert.AreEqual(new[] { "b", "c" }, r.Eksik);
            CollectionAssert.AreEqual(new[] { "unityOzel" }, r.YalnizUnity);
        }

        /// <summary>Kapsam raporu: unity/tools/act_listesi.json'daki web ACT adlarından kaçı kayıtlı. Rapor amaçlıdır.</summary>
        [Test]
        public void ActKapsamRaporu()
        {
            string yol = ActListesiYolu();
            if (yol == null)
            {
                Assert.Inconclusive("unity/tools/act_listesi.json bulunamadı (node unity/tools/act_listesi.mjs ile üretin)");
                return;
            }

            var web = KomutKapsami.ActAdlariniOku(File.ReadAllText(yol));
            Assert.Greater(web.Count, 400, "web ACT listesi beklenenden kısa");

            // Şimdilik yalnız çekirdek komutlar kayıtlı. Ekranlar taşındıkça kayıtları buraya (ya da ortak bir kurulum
            // noktasına) eklenir ve sayı artar.
            var t = new KomutTablosu();
            CekirdekKomutlari.Kaydet(t, new SahteHedef());
            var r = KomutKapsami.Hesapla(t, web);
            TestContext.WriteLine(r.ToString());
            TestContext.WriteLine("Kayıtlı: " + string.Join(", ", r.Kayitli));
            Assert.AreEqual(0, r.YalnizUnity.Count, "web'de olmayan komut adı: " + string.Join(", ", r.YalnizUnity));
            CollectionAssert.IsSubsetOf(new[] { "closeModal", "closeWin", "tab", "yes" }, r.Kayitli);
        }

        static string ActListesiYolu([CallerFilePath] string kaynakDosya = "")
        {
#if UNITY_5_3_OR_NEWER
            string bas = UnityEngine.Application.dataPath; // unity/KorantKesit/Assets
#else
            string bas = TestContext.CurrentContext.TestDirectory;
#endif
            // derleme çıktısı depo dışında olabilir: bu kaynak dosyanın yolundan da yukarı yürünür
            return YukariAra(bas) ?? (string.IsNullOrEmpty(kaynakDosya) ? null : YukariAra(Path.GetDirectoryName(kaynakDosya)));
        }

        static string YukariAra(string bas)
        {
            for (var d = new DirectoryInfo(bas); d != null; d = d.Parent)
            {
                string aday = Path.Combine(d.FullName, "tools", "act_listesi.json");
                if (File.Exists(aday)) return aday;
                aday = Path.Combine(d.FullName, "unity", "tools", "act_listesi.json");
                if (File.Exists(aday)) return aday;
            }

            return null;
        }
    }
}
