using System.Collections.Generic;
using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class PencereAyariTestleri
    {
        [TestCase("Posta", true)]
        [TestCase("Sıralama Klan", true)] // web: 'önek ' ile eşleşme
        [TestCase("Sıralamalar", false)]
        [TestCase("Sorun / Teknik Destek", true)]
        [TestCase("Çanta", false)]
        [TestCase("Karakter", false)]
        [TestCase("", false)]
        public void DerliBaslik_WebTablosuylaAyni(string baslik, bool derli)
        {
            Assert.AreEqual(derli, PencereAyari.DerliBaslikMi(baslik));
        }

        [Test]
        public void DerliTablosu19Pencere()
        {
            Assert.AreEqual(19, PencereAyari.DerliBasliklar.Length);
        }

        [Test]
        public void DerliAlaniTabloyuEzer()
        {
            Assert.IsFalse(new PencereAyari("Posta") { Derli = false }.DerliMi());
            Assert.IsTrue(new PencereAyari("Çanta") { Derli = true }.DerliMi());
        }

        [Test]
        public void VarsayilanSekme_IlkAcikSekme()
        {
            var a = new PencereAyari("Klan")
            {
                Sekmeler = new List<SekmeAyari> { new SekmeAyari("uye", "Üyeler") { Kapali = true }, new SekmeAyari("hazine", "Hazine") },
            };
            a.VarsayilanSekmeyiSec();
            Assert.AreEqual("hazine", a.Sekme);
            Assert.IsNotNull(a.SekmeBul("uye"));
            Assert.IsNull(a.SekmeBul("yok"));
        }
    }
}
