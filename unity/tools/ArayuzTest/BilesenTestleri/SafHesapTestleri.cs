// Korant.Arayuz.Bilesenler.Saf (UnityEngine'siz bileşen hesapları) testleri — Unity olmadan: dotnet test unity/tools/ArayuzTest
using System;
using System.Collections.Generic;
using System.Linq;
using Korant.Arayuz.Bilesenler;
using NUnit.Framework;

namespace Korant.Arayuz.Testler.Bilesenler
{
    public class JsonVeCssTestleri
    {
        [Test]
        public void Json_IcIceNesneDiziSayi()
        {
            var o = JsonCozucu.Coz("{\"a\":{\"b\":[1,2.5,-3e2,null,true,\"x\\u00e7\"]},\"n\":NaN}");
            var b = JsonCozucu.Dizi(JsonCozucu.Nesne(o, "a"), "b");
            Assert.AreEqual(6, b.Count);
            Assert.AreEqual(2.5, (double)b[1]);
            Assert.AreEqual(-300, (double)b[2]);
            Assert.IsNull(b[3]);
            Assert.AreEqual(true, b[4]);
            Assert.AreEqual("xç", b[5]);
            Assert.IsTrue(double.IsNaN(JsonCozucu.Sayi(o, "n")));
        }

        [Test]
        public void Css_Renkler()
        {
            Assert.IsTrue(Css.Renk("rgba(196, 164, 104, 0.34)", out var r));
            Assert.IsTrue(r.Yakin(Rgba.Bayt(196, 164, 104, 0.34)));
            Assert.IsTrue(Css.Renk("#C5A059", out var h));
            Assert.IsTrue(h.Yakin(Rgba.Bayt(0xC5, 0xA0, 0x59)));
            Assert.IsTrue(Css.Renk("transparent", out var t));
            Assert.AreEqual(0, t.A);
        }

        [Test]
        public void Css_DortluKisaltmaVeDizi()
        {
            CollectionAssert.AreEqual(new[] { 10.0, 6, 5, 6 }, Css.Dortlu("10px 6px 5px"));
            var d = Css.Dortlu(new List<object> { "203px", "-404.797px", null, "440px" });
            Assert.AreEqual(203, d[0]);
            Assert.AreEqual(-404.797, d[1], 1e-9);
            Assert.IsTrue(double.IsNaN(d[2]));
        }

        [Test]
        public void Css_GolgelerIcVeYayilma()
        {
            var g = Css.Golgeler("rgba(0, 0, 0, 0.5) 0px 2px 4px 0px, rgb(196, 164, 104) 0px 0px 0px 1px inset");
            Assert.AreEqual(2, g.Count);
            Assert.IsFalse(g[0].Ic);
            Assert.AreEqual(2, g[0].Y);
            Assert.AreEqual(4, g[0].Bulaniklik);
            Assert.IsTrue(g[1].Ic);
            Assert.AreEqual(1, g[1].Yayilma);
        }

        [Test]
        public void Css_FiltreDevreDisiVeBasili()
        {
            var f = Css.Filtre("grayscale(0.8) brightness(0.7)");
            Assert.AreEqual(0.8, f.GriTon, 1e-9);
            Assert.AreEqual(0.7, f.Parlaklik, 1e-9);
            var b = Css.Filtre("brightness(1.2) drop-shadow(rgba(0, 0, 0, 0.8) 0px 2px 3px)");
            Assert.AreEqual(1.2, b.Parlaklik, 1e-9);
            Assert.AreEqual(1, b.DusenGolgeler.Count);
        }

        [Test]
        public void Css_FiltreMatrisi_W3cIleAyni()
        {
            // grayscale(1): luma = .2126R + .7152G + .0722B
            var c = CssFiltresi.Uygula(new Rgba(1, 0, 0), 1, 1);
            Assert.AreEqual(0.2126, c.R, 1e-9);
            Assert.AreEqual(0.2126, c.G, 1e-9);
            // brightness doğrusal çarpar, 1'de kırpar
            var p = CssFiltresi.Uygula(new Rgba(0.9, 0.5, 0.1), 0, 1.2);
            Assert.AreEqual(1, p.R, 1e-9);
            Assert.AreEqual(0.6, p.G, 1e-9);
            Assert.IsTrue(CssFiltresi.Etkisiz(0, 1));
        }

        [Test]
        public void Css_OtelemeMatris()
        {
            Assert.IsTrue(Css.Oteleme("matrix(1, 0, 0, 1, 0, 1)", out var x, out var y));
            Assert.AreEqual(0, x);
            Assert.AreEqual(1, y);
            Assert.IsTrue(Css.Oteleme("translateX(1px)", out x, out y));
            Assert.AreEqual(1, x);
        }

        [Test]
        public void Css_DogrusalGradyanRengi()
        {
            var k = Css.ArkaKatmanlar("linear-gradient(90deg, rgb(0, 0, 0) 0%, rgb(255, 255, 255) 100%)");
            Assert.AreEqual(1, k.Count);
            var g = k[0].Gradyan;
            Assert.AreEqual(90, g.Aci, 1e-9);
            var orta = g.Renk(50, 5, 100, 10);
            Assert.AreEqual(0.5, orta.R, 1e-6);
            Assert.AreEqual(0, g.Renk(0, 5, 100, 10).R, 1e-6);
        }

        [Test]
        public void Css_RadyalGradyanDaireEnYakinKenar()
        {
            var k = Css.ArkaKatmanlar("radial-gradient(circle closest-side at 40% 34%, #ffffff 0 7%, #000000 70%, rgba(0,0,0,0) 71%)");
            var g = k[0].Gradyan;
            Assert.AreEqual(GradyanTuru.Radyal, g.Tur);
            Assert.IsTrue(g.Daire);
            Assert.AreEqual(0.4, g.MerkezX, 1e-9);
            var (rx, ry) = g.Yaricap(100, 100);
            Assert.AreEqual(34, rx, 1e-9); // en yakın kenar: üst (34)
            Assert.AreEqual(rx, ry, 1e-9);
            Assert.AreEqual(1, g.Renk(40, 34, 100, 100).R, 1e-6);
        }

        [Test]
        public void Css_ArkaKatmanSirasiVeUrl()
        {
            var k = Css.ArkaKatmanlar("linear-gradient(rgb(0, 0, 0), rgb(1, 1, 1)), url(blob)");
            Assert.AreEqual(2, k.Count);
            Assert.AreEqual(ArkaKatmanTuru.Dogrusal, k[0].Tur);
            Assert.AreEqual(ArkaKatmanTuru.Url, k[1].Tur);
        }

        [Test]
        public void Css_KirpmaCokgeniCalc()
        {
            var c = Css.Cokgen("polygon(5px 0, 100% 0, 100% calc(100% - 5px), calc(100% - 5px) 100%, 0 100%, 0 5px)");
            Assert.IsNotNull(c);
            var n = KutuMeshHesabi.Cokgen(c, 2, 200, 100);
            Assert.AreEqual(6, n.Count);
            Assert.AreEqual(10, n[0].X, 1e-9);
            Assert.AreEqual(90, n[2].Y, 1e-9);
            Assert.AreEqual(190, n[3].X, 1e-9);
        }
    }

    public class DilimTestleri
    {
        static DilimGirdisi Dugme(double g, double yuk)
        {
            // dugme.*: dilim T,R,B,L = 34,88,34,88 px; çizim kalınlığı 14 CSS px = 28 birim (dört kenar)
            return new DilimGirdisi
            {
                X = 0, Y = 0, G = g, Yuk = yuk,
                CizimSol = 28, CizimSag = 28, CizimAlt = 28, CizimUst = 28,
                U0 = 0, V0 = 0, U1 = 1, V1 = 1, IcU0 = 0.25, IcU1 = 0.75, IcV0 = 0.25, IcV1 = 0.75,
                DilimSol = 88, DilimSag = 88, DilimAlt = 34, DilimUst = 34, DokuG = 352, DokuYuk = 136,
                Dolgu = true,
            };
        }

        [Test]
        public void Carpan_JetondakiPpuCarpaniylaAyni()
        {
            // TASARIM_JETONLARI: düğme yatay 88/28 = 3,143; dikey 34/28 = 1,214; sekme 16 birim: 64/16 = 4, 22/16 = 1,375
            Assert.AreEqual(3.143, DilimMeshHesabi.Carpan(88, 14, 2), 1e-3);
            Assert.AreEqual(1.214, DilimMeshHesabi.Carpan(34, 14, 2), 1e-3);
            Assert.AreEqual(28, DilimMeshHesabi.CizimKalinligi(88, 1, DilimMeshHesabi.Carpan(88, 14, 2)), 1e-9);
            Assert.AreEqual(28, DilimMeshHesabi.CizimKalinligi(34, 1, DilimMeshHesabi.Carpan(34, 14, 2)), 1e-9);
        }

        [Test]
        public void Hesapla_DokuzHucreVeKenarKalinliklari()
        {
            var h = DilimMeshHesabi.Hesapla(Dugme(188, 94));
            Assert.AreEqual(9, h.Count);
            Assert.AreEqual(28, h[0].Genislik, 1e-9);
            Assert.AreEqual(28, h[0].Yukseklik, 1e-9);
            Assert.AreEqual(188 - 56, h[1].Genislik, 1e-9);
            Assert.AreEqual(0.25, h[1].U0, 1e-9);
            Assert.AreEqual(0.75, h[1].U1, 1e-9);
        }

        [Test]
        public void Hesapla_DolguYoksaOrtaAtlanir()
        {
            var d = Dugme(188, 94);
            d.Dolgu = false;
            Assert.AreEqual(8, DilimMeshHesabi.Hesapla(d).Count);
        }

        [Test]
        public void Hesapla_CssCakismaKuraliHepsiniAyniOranlaKuculturur()
        {
            // 40 birim yükseklik, alt+üst 56 → f = 40/56; yatay kenarlar da aynı oranla
            var h = DilimMeshHesabi.Hesapla(Dugme(188, 40));
            double f = 40.0 / 56;
            Assert.AreEqual(28 * f, h[0].Genislik, 1e-9);
            Assert.AreEqual(28 * f, h[0].Yukseklik, 1e-9);
            Assert.AreEqual(6, h.Count); // orta satır sıfır yükseklik → atlanır
        }

        [Test]
        public void Hesapla_TasmaDisariBuyutur()
        {
            var d = Dugme(188, 94);
            d.TasmaSol = 4;
            d.TasmaUst = 8;
            var h = DilimMeshHesabi.Hesapla(d);
            Assert.AreEqual(-4, h.Min(x => x.X0), 1e-9);
            Assert.AreEqual(102, h.Max(x => x.Y1), 1e-9);
        }

        [Test]
        public void Yuvarla_TamSayidaKaro()
        {
            // orta doku 176 px, kenar ölçeği 28/34 → karo 144,94; 500 birim → round(3,45) = 3
            Assert.AreEqual(3, DilimMeshHesabi.KaroSayisi(DilimTekrari.Yuvarla, 500, 176, 28, 34));
            Assert.AreEqual(1, DilimMeshHesabi.KaroSayisi(DilimTekrari.Esnet, 500, 176, 28, 34));
            var d = Dugme(556, 94);
            d.YatayTekrar = DilimTekrari.Yuvarla;
            var h = DilimMeshHesabi.Hesapla(d);
            Assert.AreEqual(9 + 2 * 2 + 2, h.Count); // üst, alt, orta satırlarda 3'er karo
        }
    }

    public class KutuMeshTestleri
    {
        [Test]
        public void IceCek_DikdortgenVeAlan()
        {
            var p = KutuMeshHesabi.Dikdortgen(100, 50);
            Assert.AreEqual(5000, Math.Abs(KutuMeshHesabi.Alan(p)), 1e-9);
            var ic = KutuMeshHesabi.IceCek(p, 5);
            Assert.AreEqual(90 * 40, Math.Abs(KutuMeshHesabi.Alan(ic)), 1e-6);
            var dis = KutuMeshHesabi.IceCek(p, -5);
            Assert.AreEqual(110 * 60, Math.Abs(KutuMeshHesabi.Alan(dis)), 1e-6);
            Assert.IsTrue(KutuMeshHesabi.DisbukeyMi(p));
        }

        [Test]
        public void Kirp_YariDuzlem()
        {
            var p = KutuMeshHesabi.Dikdortgen(100, 50);
            var k = KutuMeshHesabi.Kirp(p, true, 30, true);
            var (minX, _, maxX, _) = KutuMeshHesabi.Sinirlar(k);
            Assert.AreEqual(0, minX, 1e-9);
            Assert.AreEqual(30, maxX, 1e-9);
        }

        [Test]
        public void Uret_ArkaRenkVeKenarlik()
        {
            var s = new KutuStiliModeli { ArkaRenk = Rgba.Bayt(0, 0, 0, 0.35), KenarlikKalinligi = 2, KenarlikRengi = Rgba.Beyaz };
            var m = new RenkliMesh();
            KutuMeshHesabi.Uret(s, 100, 50, m);
            Assert.Greater(m.Ucgen.Count, 0);
            Assert.AreEqual(0, m.Ucgen.Count % 3);
            Assert.IsTrue(m.Renk.Any(r => r.Yakin(Rgba.Beyaz)));
            Assert.IsTrue(m.Konum.All(n => n.X >= -1e-9 && n.X <= 100 + 1e-9 && n.Y >= -1e-9 && n.Y <= 50 + 1e-9));
        }

        [Test]
        public void GradyanDoldur_EksenHizaliDuraklardaBantlar()
        {
            var g = Css.ArkaKatmanlar("linear-gradient(rgb(0, 0, 0) 0%, rgb(255, 255, 255) 50%, rgb(255, 255, 255) 100%)")[0].Gradyan;
            var m = new RenkliMesh();
            KutuMeshHesabi.GradyanDoldur(KutuMeshHesabi.Dikdortgen(10, 100), g, 0, 0, 10, 100, m);
            // 50% durağında köşe olmalı: y=50'de beyaz
            Assert.IsTrue(Enumerable.Range(0, m.Konum.Count).Any(i => Math.Abs(m.Konum[i].Y - 50) < 1e-9 && m.Renk[i].Yakin(Rgba.Beyaz)));
            Assert.IsTrue(Enumerable.Range(0, m.Konum.Count).Any(i => Math.Abs(m.Konum[i].Y) < 1e-9 && m.Renk[i].Yakin(Rgba.Siyah)));
        }
    }

    public class YardimciTestleri
    {
        [Test]
        public void Dokunma_En88Birim()
        {
            var (y, d) = DokunmaAlaniHesabi.Pay(152, 76, 88);
            Assert.AreEqual(0, y);
            Assert.AreEqual(6, d);
        }

        [Test]
        public void Tmp_KarakterAraligiVeAltKatman()
        {
            Assert.AreEqual(5, TmpStilHesabi.KarakterAraligi(0.7, 14), 1e-9);
            // 28 birim yazı, örnekleme 48, dolgu 6: doku pikseli 7*28/48 birim
            var (x, y) = TmpStilHesabi.AltKatmanOteleme(0, 2, 28, 48, 6);
            Assert.AreEqual(0, x);
            Assert.AreEqual(-2 / (7.0 * 28 / 48), y, 1e-9);
        }

        [Test]
        public void YaziTipiEslemesi()
        {
            Assert.AreEqual("Cinzel-Black", TmpStilHesabi.YaziTipiDosyasi("Cinzel", 800));
            Assert.AreEqual("Cinzel-Bold", TmpStilHesabi.YaziTipiDosyasi("Cinzel", 700));
            Assert.AreEqual("SourceSerif4-SemiBold", TmpStilHesabi.YaziTipiDosyasi("Inter", 600));
            Assert.AreEqual("SourceSerif4-Bold", TmpStilHesabi.YaziTipiDosyasi("Inter", 800));
        }

        [Test]
        public void DurumAdlari_GidisDonus()
        {
            foreach (GorselDurum d in Enum.GetValues(typeof(GorselDurum)))
            {
                Assert.IsTrue(GorselDurumAdlari.Coz(GorselDurumAdlari.JetonAdi(d), out var g));
                Assert.AreEqual(d, g);
            }

            Assert.AreEqual("dugme.birincil@devre_disi.kok", GorselDurumAdlari.Anahtar("dugme.birincil", GorselDurum.DevreDisi, "kok"));
        }
    }
}
