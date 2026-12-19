using System.Linq;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class SavasDokumuTestleri
    {
        [Test]
        public void GanimettenCantaya()
        {
            var d=new SavasDokumu{birimler=new[]{"Sen"}};
            var bilgi=new SonucBilgisi {Yerel=true,Zafer=true,Dokum=d,CantaKimlikleri=new[]{17,0,23}};
            bilgi.Esyalar.AddRange(new[]{"Yüzük","Taş","Yüzük"});
            Assert.AreEqual(17,bilgi.CantaKimligi(0));
            Assert.AreEqual(0,bilgi.CantaKimligi(1));
            Assert.IsTrue(d.Sec(2));
            Assert.AreEqual(0,bilgi.CantaKimligi(2));
            Assert.IsTrue(d.Sec(3));
            Assert.AreEqual(23,bilgi.CantaKimligi(2));
            foreach(int i in new[]{-1,3}) Assert.AreEqual(0,bilgi.CantaKimligi(i));
            bilgi.Yerel=false;
            Assert.AreEqual(0,bilgi.CantaKimligi(0));
            bilgi.Yerel=true;
            bilgi.Zafer=false;
            Assert.AreEqual(0,bilgi.CantaKimligi(0));
            bilgi.Zafer=true;
            bilgi.CantaKimlikleri=new[]{42};
            Assert.AreEqual(0,bilgi.CantaKimligi(0));
        }

        [Test]
        public void SimgeYalnizBagliEsyaIcin()
        {
            var s=new SonucBilgisi {Yerel=true,Zafer=true,CantaKimlikleri=new[]{2,0,3},
                CantaSimgeleri=new[]{"j_ring_0","w_sword_0","a_priest_0_legs"}};
            s.Esyalar.AddRange(new[]{"Yüzük","Çanta dolu","Etek"});
            Assert.AreEqual("j_ring_0",s.CantaSimgesi(0));
            Assert.AreEqual("a_priest_0_legs",s.CantaSimgesi(2));
            foreach(int i in new[]{-1,1,3}) Assert.IsNull(s.CantaSimgesi(i));
            s.Zafer=false;
            Assert.IsNull(s.CantaSimgesi(0));
            s.Zafer=true;
            s.CantaSimgeleri[0]="../esya";
            Assert.IsNull(s.CantaSimgesi(0));
            s.CantaSimgeleri=new[]{"j_ring_0"};
            Assert.IsNull(s.CantaSimgesi(0));
        }

        [Test]
        public void RaporOlmadanAcma()
        {
            var d=new SavasDokumu();
            Assert.IsFalse(d.Sec(2));
            d.birimler=new[]{"Sen","Rakip"};
            Assert.IsTrue(d.Sec(2));
            Assert.IsFalse(d.Etkin(2));
            Assert.IsTrue(d.Sec(2));
            Assert.AreEqual("Sen\nRakip",d.Metin);
            Assert.IsFalse(d.Tur);
        }

        [TestCase(1)]
        [TestCase(8)]
        [TestCase(9)]
        [TestCase(1407)]
        public void SayfaKaybiYok(int adet)
        {
            var satir=Enumerable.Range(1,adet).Select(i=>"Tur "+i).ToArray();
            var d=new SavasDokumu{birimler=satir,turlar=satir};
            foreach(int no in new[]{-1,0,1,3}) Assert.IsFalse(d.Sec(no));
            Assert.IsTrue(d.Sec(2));
            var okunan=d.Metin;
            for(int i=8;i<adet;i+=8)
            {
                Assert.IsTrue(d.Etkin(1));
                Assert.IsTrue(d.Sec(1));
                okunan+="\n"+d.Metin;
            }
            Assert.AreEqual(string.Join("\n",satir),okunan);
            Assert.IsFalse(d.Etkin(1));
            var son=d.Metin;
            d.Sec(1);
            Assert.AreEqual(son,d.Metin);
            d.Sec(2);
            Assert.IsTrue(d.Tur);
            Assert.IsFalse(d.Etkin(0));
            d.Sec(0);
            Assert.AreEqual("Tur 1",d.Metin.Split('\n')[0]);
            d.Sec(2);
            Assert.AreEqual(son,d.Metin);
            foreach(int no in new[]{-1,3})
            {
                Assert.IsTrue(d.Sec(no));
                Assert.IsFalse(d.Acik);
                Assert.IsFalse(d.Sec(0));
                Assert.IsTrue(d.Sec(2));
                Assert.AreEqual(son,d.Metin);
            }
        }
    }
}
