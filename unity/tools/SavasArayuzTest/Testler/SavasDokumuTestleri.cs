using System.Linq;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class SavasDokumuTestleri
    {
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
