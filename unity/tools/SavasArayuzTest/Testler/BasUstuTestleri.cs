using System.Collections.Generic;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class BasUstuTestleri
    {
        [TestCase(500,300,0,0)]
        [TestCase(568,320,47,16)]
        [TestCase(812,375,56,24)]
        [TestCase(1024,768,64,45)]
        [TestCase(2400,1080,200,90)]
        public void BuyukCubuklarGuvenliAlanda(int w,int h,int sol,int ust)
        {
            var alan=new Dikdortgen(sol+4,ust+4,w-sol*2-8,h-ust*2-8);
            var dolu=new List<Dikdortgen>(12);
            foreach(float x in new[]{0f,w/2f,w})
            foreach(float y in new[]{0f,h/2f,h})
            {
                dolu.Clear();
                for(int i=0;i<12;i++)
                {
                    var r=BasUstuDuzeni.Yerlestir(alan,new Dikdortgen(x,y,88*1.35f,22*1.35f),2,dolu);
                    Assert.IsTrue(r.x>=alan.x && r.y>=alan.y && r.Sag<=alan.Sag && r.Alt<=alan.Alt);
                    for(int j=0;j<i;j++)
                    {
                        var a=dolu[j];
                        Assert.IsTrue(a.Sag+1.99f<=r.x || r.Sag+1.99f<=a.x || a.Alt+1.99f<=r.y || r.Alt+1.99f<=a.y,
                            $"Üst üste geldi · {x} {y} · {i} {j}");
                    }
                }
            }
        }

        [Test]
        public void EngellenmeyenBirimYerindeKalir()
        {
            var a=new Dikdortgen(30,0,560,320);
            var dolu=new List<Dikdortgen>();
            var r=new Dikdortgen(120,100,119,30);
            Assert.AreEqual(r,BasUstuDuzeni.Yerlestir(a,r,2,dolu));
            Assert.AreEqual(68,BasUstuDuzeni.Yerlestir(a,r,2,dolu).y);
            var diger=new Dikdortgen(241,100,119,30);
            Assert.AreEqual(diger,BasUstuDuzeni.Yerlestir(a,diger,2,dolu));
        }
    }
}
