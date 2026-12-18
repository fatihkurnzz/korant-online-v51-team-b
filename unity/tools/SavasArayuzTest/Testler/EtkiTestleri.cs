using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class EtkiTestleri
    {
        static KurulumMetaIcerigi Meta()=>KurulumMetaIcerigi.Coz(File.ReadAllText(Veri.MetaYolu));

        [Test]
        public void SimgeKatalogu()
        {
            var m=Meta();
            using var veri=JsonDocument.Parse(Veri.JetonMetni);
            var simgeler=veri.RootElement.GetProperty("durum_ikonlari").GetProperty("ikonlar");
            using var kaynak=JsonDocument.Parse(File.ReadAllText(Veri.MetaYolu));
            CollectionAssert.AreEquivalent(kaynak.RootElement.GetProperty("durumlar").EnumerateObject().Select(x=>x.Name),
                simgeler.EnumerateObject().Select(x=>x.Name));
            Assert.AreEqual(26,simgeler.EnumerateObject().Count());
            var yollar=new HashSet<string>();
            foreach(var p in simgeler.EnumerateObject())
            {
                Assert.IsTrue(m.Durum(p.Name,out string ad,out bool iyi));
                Assert.AreEqual(ad,p.Value.GetProperty("ad").GetString());
                Assert.AreEqual(iyi,p.Value.GetProperty("iyi").GetBoolean());
                string yol=Path.Combine(Veri.Unity,"KorantKesit",p.Value.GetProperty("unity").GetString());
                Assert.IsTrue(yollar.Add(yol) && File.Exists(yol),yol);
            }
            foreach(var halk in new[]{"Elentha","Kragmir"})
            {
                var a=HudAgaci.Oku(Veri.JetonMetni,halk)["bas_ustu"];
                Assert.IsNotEmpty(a.Bul("seviye").ornekMetin);
                Assert.AreEqual(88,a.Bul("kok").konum.g);
                Assert.AreEqual(EtkiSeridi.CubukBoyu,a.Bul("kok").konum.yuk);
            }
        }

        [Test]
        public void SimgeSiniriVeHavuz()
        {
            var s=new EtkiSeridi();
            for(int n=1;n<=26;n++)
            {
                var liste=Enumerable.Range(0,n).Select(i=>"e"+i).ToArray();
                Assert.IsTrue(s.Guncelle(liste));
                Assert.IsFalse(s.Guncelle(liste));
                Assert.AreEqual(40,s.Boy);
                Assert.AreEqual(n>5 ? 4 : n,s.Simge);
                Assert.AreEqual(n-s.Simge,s.Fazla);
                for(int i=0;i<Math.Min(5,n);i++)
                {
                    Assert.AreEqual(i<s.Simge?liste[i]:null,s.Kod(i));
                    Assert.IsTrue(s.Sol(i)>=0 && s.Sol(i)+16<=88);
                    if(i>0) Assert.GreaterOrEqual(s.Sol(i)-s.Sol(i-1),18);
                }
            }
            Assert.IsTrue(s.Guncelle(null));
            Assert.AreEqual(22,s.Boy);
            for(int i=0;i<5;i++) Assert.IsNull(s.Kod(i));
            Assert.IsTrue(s.Guncelle(new[]{"shield","poison"}));
            Assert.IsTrue(s.Guncelle(new[]{"poison","shield"}));
            Assert.AreEqual("poison",s.Kod(0));
        }

        [Test]
        public void SayfaOnceligiVeBirimDegisikligi()
        {
            var m=new SavasHudModeli();
            var b=new EtkiSayfalari();
            var meta=Meta();
            foreach(int id in new[]{3,2,1,4})
            {
                m.Ekle(new HudBirimi {Id=id,Dost=id==1,Ad="Birim "+id,Can=id==4 ? 0 : 100,CanMax=100});
                m.DurumlarDegisti(id,new[]{"sis"});
            }
            m.DurumlarDegisti(1,new[]{"atkUp","atkDown","atkUp","sis","atkDown"});
            b.Yenile(m,2);
            Assert.AreEqual(4,b.Adet);
            Assert.AreEqual("Etkiler",b.Tus);
            b.Ilerle();
            Assert.AreEqual("Sonraki",b.Tus);
            var (ad,yazi)=b.Oku(meta);
            StringAssert.EndsWith("Dost · Birim 1",ad);
            Assert.AreEqual("Yararlı · Güçlenme\nZararlı · Zayıflık\nYararlı · Güçlenme\nsis",yazi);
            b.Ilerle();
            Assert.AreEqual("Zararlı · Zayıflık",b.Oku(meta).metin);
            b.Ilerle();
            StringAssert.EndsWith("Rakip · Birim 2",b.Oku(meta).baslik);
            m.DurumlarDegisti(1,null);
            b.Yenile(m,2);
            Assert.AreEqual(1,b.No);
            Assert.AreEqual("sis",b.Oku(null).metin);
            b.Ilerle();
            Assert.AreEqual("Beceri",b.Tus);
            StringAssert.EndsWith("Birim 3",b.Oku(meta).baslik);
            b.Ilerle();
            Assert.AreEqual(0,b.No);
            b.Ilerle();
            m.Kaldir(2);
            b.Yenile(m,2);
            Assert.AreEqual(0,b.No);
            b.Ilerle();
            m.CanDegisti(3,0,100,0,0);
            b.Yenile(m,1);
            Assert.AreEqual(0,b.Adet);
            Assert.AreEqual(0,b.No);
        }

        [TestCase(1f)]
        [TestCase(1.35f)]
        public void KalabalikEtkiCubuklari(float olcek)
        {
            var alan=new Dikdortgen(4,4,492,292);
            foreach(float x in new[]{0f,250f,500f})
            foreach(float y in new[]{0f,150f,300f})
            foreach(bool karisik in new[]{false,true})
            {
                var dolu=new List<Dikdortgen>();
                for(int i=0;i<12;i++)
                {
                    var istek=new Dikdortgen(x-44*olcek,y,88*olcek,(karisik && i%2==0 ? 22:40)*olcek);
                    var r=BasUstuDuzeni.Yerlestir(alan,istek,2,dolu);
                    Assert.IsTrue(r.x>=alan.x && r.y>=alan.y && r.Sag<=alan.Sag && r.Alt<=alan.Alt);
                    for(int j=0;j<i;j++)
                    {
                        var a=dolu[j];
                        Assert.IsTrue(r.Sag+1.99f<=a.x || a.Sag+1.99f<=r.x ||
                            r.Alt+1.99f<=a.y || a.Alt+1.99f<=r.y,$"{x} {y} · {i} {j} · {karisik}");
                    }
                }
            }
        }
    }
}
