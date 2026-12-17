using NUnit.Framework;

namespace Korant.Arayuz.Testler
{
    public sealed class YaziGirisiTestleri
    {
        [TestCase(880,406,0,0,0)]
        [TestCase(667,375,0,12,0)]
        [TestCase(568,320,0,0,0)]
        [TestCase(2400,1080,64,16,110)]
        [TestCase(1920,440,0,0,0)]
        public void GuvenliSatirKlavyeVeCentikleCakismaz(int en,int boy,int alt,int ust,int yan)
        {
            GuvenliAlanHesabi.Capalar(yan,alt,en-yan,boy-ust-alt,en,boy,true,true,true,true,
                out float x,out float y,out float sag,out float tepe);
            float taban = y*boy, yukseklik = (tepe-y)*boy;
            Assert.GreaterOrEqual((sag-x)*en*.18f,44);
            foreach (float oran in new[]{0,.35f,.55f,.72f,.88f})
            {
                var k = boy*oran;
                var satir = YaziGirisi.Satir(taban,yukseklik,k);
                Assert.GreaterOrEqual(taban+satir.alt*yukseklik,k);
                Assert.Greater(satir.ust,satir.alt);
                Assert.LessOrEqual(taban+satir.ust*yukseklik,boy-ust);
                if (oran <= .72f) Assert.GreaterOrEqual((satir.ust-satir.alt)*yukseklik,44);
            }
        }

        [Test]
        public void SistemZatenDaralttiysaIkinciKezDusulmez()
        {
            var satir = YaziGirisi.Satir(0,320,0);
            Assert.AreEqual(satir,YaziGirisi.Satir(400,320,400));
            Assert.AreEqual(satir,YaziGirisi.Satir(0,320,480));
            Assert.AreEqual(satir,YaziGirisi.Satir(0,0,0));
        }

        [TestCase("Şimşek")]
        [TestCase("İğdır Ocağı")]
        [TestCase("Örs için çelik lazım.")]
        [TestCase("5000")]
        public void AndroidIptalindeTaslakKalirYeniGirisTemizBaslar(string metin)
        {
            var y = new YaziGirisi();
            y.Degisti(metin,false);
            y.Degisti("",true);
            Assert.AreEqual(metin,y.Bitir(15,"",true));
            y.Degisti("",false);
            Assert.AreEqual("",y.Bitir(21,"",true));
            Assert.AreEqual("Son düzenleme",y.Bitir(33,"Son düzenleme",false));
        }

        [Test]
        public void GeriOdakBeklerkenVeKapanmaOlayiSirasindaAltEkranaGecmez()
        {
            var y = new YaziGirisi();
            bool Geri(int kare) => y.GeriYazidaKalir(kare,false,false,false);
            Assert.IsFalse(Geri(0));
            Assert.IsTrue(y.GeriYazidaKalir(1,false,false,true));
            Assert.IsTrue(y.GeriYazidaKalir(2,true,false,false));
            Assert.IsTrue(y.GeriYazidaKalir(3,false,true,false));
            y.Bitir(4,"Yazı",false);
            Assert.IsTrue(Geri(4));
            Assert.IsTrue(Geri(5));
            Assert.IsFalse(Geri(6));
        }
    }
}
