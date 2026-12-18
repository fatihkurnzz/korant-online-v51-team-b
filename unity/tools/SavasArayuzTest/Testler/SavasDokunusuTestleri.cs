using System;
using System.Numerics;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class SavasDokunusuTestleri
    {
        const double Iska=double.PositiveInfinity;

        [TestCase(0,1.2,-4,0,0,1,3.3)]
        [TestCase(0,1.2,4,0,0,-1,3.3)]
        [TestCase(4,1.2,0,-1,0,0,3.3)]
        [TestCase(0,4,0,0,-1,0,1.6)]
        [TestCase(0,-4,0,0,1,0,4)]
        [TestCase(0,1,0,1,0,0,0)]
        public void GovdeVeKapak(double x,double y,double z,double dx,double dy,double dz,double beklenen)
        {
            Assert.AreEqual(beklenen,SavasDokunusu.Kesisim(x,y,z,dx,dy,dz,2.4),1e-6);
        }

        [Test]
        public void KoselerVeIskalar()
        {
            for(int i=0;i<8;i++)
            {
                double a=i*Math.PI/4, x=Math.Cos(a),z=Math.Sin(a);
                Assert.AreEqual(3.3,SavasDokunusu.Kesisim(4*x,1,4*z,-x,0,-z,2.4),1e-6);
                double b=a+Math.PI/8;
                Assert.AreEqual(Iska,SavasDokunusu.Kesisim(.68*Math.Cos(b),4,.68*Math.Sin(b),0,-1,0,2.4));
            }
            Assert.AreEqual(Iska,SavasDokunusu.Kesisim(0,3,-1,0,0,1,2.4));
            Assert.AreEqual(Iska,SavasDokunusu.Kesisim(0,1,-1,0,0,-1,2.4));
            Assert.AreEqual(Iska,SavasDokunusu.Kesisim(0,1,-1,0,0,0,2.4));
            Assert.AreEqual(Iska,SavasDokunusu.Kesisim(0,1,-1,0,0,1,0));
            Assert.AreEqual(2.4225,SavasDokunusu.Kesisim(0,.42,-3,0,0,1,.84),1e-6);
        }

        [Test]
        public void GovdeyiUcgenlerleKarsilastir()
        {
            // Üretimdeki düzlem kırpmasından bağımsız olarak 8 yüzü ve iki kapağı üçgenlere ayır.
            double DisYuz(Vector3 p,Vector3 v,Vector3 a,Vector3 b,Vector3 c)
            {
                var u=b-a;
                var w=c-a;
                var t=Vector3.Cross(v,w);
                float payda=Vector3.Dot(u,t);
                if(Math.Abs(payda)<1e-8f) return Iska;
                var k=p-a;
                float x=Vector3.Dot(k,t)/payda;
                if(x<0 || x>1) return Iska;
                var n=Vector3.Cross(k,u);
                float y=Vector3.Dot(v,n)/payda;
                if(y<0 || x+y>1) return Iska;
                float yol=Vector3.Dot(w,n)/payda;
                return yol<0 ? Iska : yol;
            }

            int isabet=0,iska=0;
            foreach(double boy in new[]{.9,1.8,2.4,4.2})
            for(int i=0;i<360;i++)
            {
                double aci=i*Math.PI/180;
                var p=new Vector3((float)Math.Cos(aci)*6,1+i%5,(float)Math.Sin(aci)*6);
                var v=Vector3.Normalize(new Vector3((i%11-5)*.24f,(i%13-2)*.31f,(i%7-3)*.21f)-p);
                double enYakin=Iska;
                float olcek=(float)Math.Max(1.1,boy/1.8);
                var taban=Vector3.UnitY*((float)boy-1.8f*olcek)*.5f;
                var h=Vector3.UnitY*1.8f*olcek;
                Vector3 Kose(int j)=>taban+new Vector3((float)Math.Sin(j*Math.PI/4),0,(float)Math.Cos(j*Math.PI/4))*(.525f*olcek);
                for(int j=0;j<8;j++)
                {
                    var a=Kose(j);
                    var b=Kose(j+1);
                    enYakin=Math.Min(enYakin,DisYuz(p,v,a,b,b+h));
                    enYakin=Math.Min(enYakin,DisYuz(p,v,a,b+h,a+h));
                    enYakin=Math.Min(enYakin,DisYuz(p,v,taban,a,b));
                    enYakin=Math.Min(enYakin,DisYuz(p,v,taban+h,a+h,b+h));
                }
                double hesap=SavasDokunusu.Kesisim(p.X,p.Y,p.Z,v.X,v.Y,v.Z,boy);
                Assert.AreEqual(enYakin,hesap,.0001,$"Boy {boy}, açı {i}");
                if(enYakin==Iska) iska++; else isabet++;
            }
            Assert.IsTrue(isabet>0 && iska>0 && isabet+iska==1440);
        }

        [TestCase(false)]
        [TestCase(true)]
        public void OndeOlanGovdeHerSiradaKazanir(bool ters)
        {
            var s=new SavasDokunusu(70);
            double on=SavasDokunusu.Kesisim(.3,.4,-3,0,0,1,1.9);
            double arka=SavasDokunusu.Kesisim(0,1,-5,0,0,1,2.2);
            if(ters) s.Dene(4,arka,0,0);
            s.Dene(2,Iska,1,1);
            s.Dene(3,on,87,10);
            if(!ters) s.Dene(4,arka,0,0);
            s.Dene(5,Iska,0,0);
            Assert.AreEqual(3,s.Secilen);
        }

        [TestCase(1f)]
        [TestCase(2.5f)]
        [TestCase(4f)]
        public void YakinlikVeSurukleme(float dpr)
        {
            var s=new SavasDokunusu(70*dpr);
            s.Dene(1,Iska,70*dpr,0);
            Assert.AreEqual(-1,s.Secilen);
            s.Dene(3,Iska,69*dpr,0);
            s.Dene(4,Iska,20*dpr,10*dpr);
            s.Dene(5,Iska,10*dpr,20*dpr);
            Assert.AreEqual(4,s.Secilen);
            Assert.IsTrue(SavasDokunusu.Tiklama(8*dpr,8*dpr,dpr));
            Assert.IsFalse(SavasDokunusu.Tiklama(12*dpr,0,dpr));
            Assert.IsFalse(SavasDokunusu.Tiklama(9*dpr,9*dpr,dpr));
        }

        [Test]
        public void BirincilSadeceIzinliHedefiSecer()
        {
            var m=new SavasHudModeli();
            m.Ekle(new HudBirimi{Id=1,Dost=true,Can=20,CanMax=40});
            m.Ekle(new HudBirimi{Id=2,Dost=true,Can=30,CanMax=100});
            m.Ekle(new HudBirimi{Id=3,Dost=true,Can=0,CanMax=60});
            m.Ekle(new HudBirimi{Id=4,Dost=true,Can=0,CanMax=40});
            m.Ekle(new HudBirimi{Id=11,Can=60,CanMax=60});
            m.Ekle(new HudBirimi{Id=12,Can=50,CanMax=50});
            m.HedefSecildi(12);
            Assert.AreEqual(12,m.BirincilHedef("enemy",new[]{11,12}));
            Assert.AreEqual(11,m.BirincilHedef("enemy",new[]{11}));
            Assert.AreEqual(2,m.BirincilHedef("ally",new[]{1,2}));
            Assert.AreEqual(1,m.BirincilHedef("ally",new[]{1}));
            Assert.AreEqual(4,m.BirincilHedef("dead",new[]{4,3}));
            Assert.AreEqual(3,m.BirincilHedef("dead",new[]{3,4}));
            foreach(string k in new[]{"enemy","ally","dead"}) Assert.AreEqual(-1,m.BirincilHedef(k,Array.Empty<int>()));
            foreach(string k in new[]{"self","random","enemies","allies"}) Assert.AreEqual(0,m.BirincilHedef(k,Array.Empty<int>()));
        }
    }
}
