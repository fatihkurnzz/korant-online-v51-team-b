// Beklenen değerler Node 22 Intl çıktısıdır (oyun-son/js/ui-core.js fmt, i18n.js fmtNum / fmtPct); bkz. MetinYardimci başlığı.
using System;
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class MetinYardimciTestleri
    {
        [TestCase("istanbul", "İSTANBUL")]
        [TestCase("ılık", "ILIK")]
        [TestCase("çiğ şöğüt", "ÇİĞ ŞÖĞÜT")]
        [TestCase("IİiıÇçŞşĞğÖöÜü", "IİİIÇÇŞŞĞĞÖÖÜÜ")]
        [TestCase("straße", "STRASSE")]
        [TestCase("ZATEN BÜYÜK", "ZATEN BÜYÜK")]
        [TestCase("", "")]
        public void BuyukHarf_Turkce(string girdi, string beklenen)
        {
            Assert.AreEqual(beklenen, MetinYardimci.BuyukHarf(girdi));
        }

        [Test]
        public void BuyukHarf_DegismeyenMetinAyniNesne()
        {
            const string s = "KORANT 123";
            Assert.AreSame(s, MetinYardimci.BuyukHarf(s));
            Assert.IsNull(MetinYardimci.BuyukHarf((string)null));
        }

        [TestCase("İSTANBUL", "istanbul")]
        [TestCase("ILIK", "ılık")]
        [TestCase("İI", "iı")]
        public void KucukHarf_Turkce(string girdi, string beklenen)
        {
            Assert.AreEqual(beklenen, MetinYardimci.KucukHarf(girdi));
        }

        [Test]
        public void IlkHarfBuyuk()
        {
            Assert.AreEqual("İnci", MetinYardimci.IlkHarfBuyuk("inci"));
            Assert.AreEqual("Işık", MetinYardimci.IlkHarfBuyuk("ışık"));
            Assert.AreEqual("Ok", MetinYardimci.IlkHarfBuyuk("Ok"));
        }

        [Test]
        public void BuyukHarf_TamponYerinde()
        {
            var t = "kılıç".ToCharArray();
            MetinYardimci.BuyukHarf(t.AsSpan());
            Assert.AreEqual("KILIÇ", new string(t));
        }

        // web fmt = Math.round(n).toLocaleString('tr-TR') / 'en-US'
        [TestCase(0d, "0", "0")]
        [TestCase(1d, "1", "1")]
        [TestCase(-1d, "-1", "-1")]
        [TestCase(999d, "999", "999")]
        [TestCase(1000d, "1.000", "1,000")]
        [TestCase(1234d, "1.234", "1,234")]
        [TestCase(12345d, "12.345", "12,345")]
        [TestCase(123456d, "123.456", "123,456")]
        [TestCase(1234567d, "1.234.567", "1,234,567")]
        [TestCase(-1234d, "-1.234", "-1,234")]
        [TestCase(1234.5d, "1.235", "1,235")]
        [TestCase(1234.4999d, "1.234", "1,234")]
        [TestCase(2.5d, "3", "3")]
        [TestCase(-2.5d, "-2", "-2")]
        [TestCase(-0.4d, "-0", "-0")]
        [TestCase(0.1234d, "0", "0")]
        [TestCase(999.9995d, "1.000", "1,000")]
        [TestCase(1e15d, "1.000.000.000.000.000", "1,000,000,000,000,000")]
        [TestCase(123456789012d, "123.456.789.012", "123,456,789,012")]
        [TestCase(double.NaN, "NaN", "NaN")]
        [TestCase(double.PositiveInfinity, "∞", "∞")]
        [TestCase(double.NegativeInfinity, "-∞", "-∞")]
        public void Sayi_WebFmtIleAyni(double n, string tr, string en)
        {
            Assert.AreEqual(tr, MetinYardimci.Sayi(n));
            Assert.AreEqual(en, MetinYardimci.Sayi(n, Dil.Ingilizce));
        }

        // web fmtNum(n) = Intl.NumberFormat(locale).format(n) (en çok 3 ondalık)
        [TestCase(1234.5d, "1.234,5", "1,234.5")]
        [TestCase(1234.4999d, "1.234,5", "1,234.5")]
        [TestCase(2.5d, "2,5", "2.5")]
        [TestCase(-2.5d, "-2,5", "-2.5")]
        [TestCase(-0.4d, "-0,4", "-0.4")]
        [TestCase(0.1234d, "0,123", "0.123")]
        [TestCase(3.14159d, "3,142", "3.142")]
        [TestCase(0.0005d, "0,001", "0.001")]
        [TestCase(1234.5678d, "1.234,568", "1,234.568")]
        [TestCase(999.9995d, "1.000", "1,000")]
        [TestCase(1.0005d, "1,001", "1.001")]
        [TestCase(0.30000000000000004d, "0,3", "0.3")]
        [TestCase(-0.0001d, "-0", "-0")]
        [TestCase(1234d, "1.234", "1,234")]
        public void Ondalik_WebFmtNumIleAyni(double n, string tr, string en)
        {
            Assert.AreEqual(tr, MetinYardimci.Ondalik(n));
            Assert.AreEqual(en, MetinYardimci.Ondalik(n, dil: Dil.Ingilizce));
        }

        [TestCase(1234.5678d, 1, "1.234,6")]
        [TestCase(1234.56d, 0, "1.235")]
        [TestCase(0.25d, 1, "0,3")]
        [TestCase(0.35d, 1, "0,4")]
        [TestCase(1.005d, 2, "1,01")]
        [TestCase(2.675d, 2, "2,68")]
        public void Ondalik_AzamiHane(double n, int hane, string tr)
        {
            Assert.AreEqual(tr, MetinYardimci.Ondalik(n, hane));
        }

        [Test]
        public void Ondalik_AsgariHane()
        {
            Assert.AreEqual("1,50", MetinYardimci.Ondalik(1.5, 2, 2));
            Assert.AreEqual("2,00", MetinYardimci.Ondalik(2, 2, 2));
        }

        // web fmtPct(v, digits)
        [TestCase(0.15d, 0, "%15", "15%")]
        [TestCase(0.155d, 1, "%15,5", "15.5%")]
        [TestCase(1d, 0, "%100", "100%")]
        [TestCase(-0.05d, 0, "-%5", "-5%")]
        [TestCase(0.12345d, 1, "%12,3", "12.3%")]
        [TestCase(0.005d, 0, "%1", "1%")]
        [TestCase(12.3456d, 2, "%1.234,56", "1,234.56%")]
        [TestCase(0d, 0, "%0", "0%")]
        public void Yuzde_WebFmtPctIleAyni(double v, int hane, string tr, string en)
        {
            Assert.AreEqual(tr, MetinYardimci.Yuzde(v, hane));
            Assert.AreEqual(en, MetinYardimci.Yuzde(v, hane, Dil.Ingilizce));
        }

        [Test]
        public void SayiYaz_TampondaTahsissiz()
        {
            var t = new char[MetinYardimci.AzamiSayiUzunlugu];
            int n = MetinYardimci.SayiYaz(-1234567.5, t);
            Assert.AreEqual("-1.234.567", new string(t, 0, n)); // Math.round(-1234567.5) = -1234567
            Assert.Throws<ArgumentException>(() => MetinYardimci.SayiYaz(1234567, new char[3]));
        }

        [Test]
        public void JsYuvarla_MathRoundIleAyni()
        {
            Assert.AreEqual(3d, MetinYardimci.JsYuvarla(2.5));
            Assert.AreEqual(-2d, MetinYardimci.JsYuvarla(-2.5));
            Assert.AreEqual(0d, MetinYardimci.JsYuvarla(0.49999999999999994));
            Assert.IsTrue(BitConverter.DoubleToInt64Bits(MetinYardimci.JsYuvarla(-0.4)) < 0, "-0 olmalı");
        }
    }
}
