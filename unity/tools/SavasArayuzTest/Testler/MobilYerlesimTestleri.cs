using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class MobilYerlesimTestleri
    {
        static void Iceride(Dikdortgen alan,Dikdortgen r,string ad)
        {
            Assert.IsTrue(r.g>0 && r.yuk>0 && r.x>=alan.x-.1f && r.y>=alan.y-.1f &&
                r.Sag<=alan.Sag+.1f && r.Alt<=alan.Alt+.1f,$"{ad} {r} alan {alan}");
        }

        static void Ayri(Dikdortgen a,Dikdortgen b,string ad)
        {
            Assert.IsTrue(a.Sag<=b.x+.1f || b.Sag<=a.x+.1f || a.Alt<=b.y+.1f || b.Alt<=a.y+.1f,$"{ad} {a} / {b}");
        }

        [Test]
        public void BosGuvenliAlanTamEkranaDoner()
        {
            var m=new MobilSavasDuzeni(Veri.Duzen,667,375,0,default);
            Assert.AreEqual(new Dikdortgen(0,0,667,375),m.Alan);
            Assert.AreEqual(1,m.Dpr);
        }

        [Test]
        public void YerlesimIcinGerekliEbeveynler()
        {
            foreach(string halk in new[]{"Elentha","Kragmir"})
            {
                var a=HudAgaci.Oku(Veri.JetonMetni,halk);
                var kart=a["sonuc"].Bul("kart_bos");
                Assert.AreEqual("kart_esya",kart.ebeveyn);
                Assert.IsNotEmpty(kart.ornekMetin);
                Assert.AreEqual("ust",a["boss_cubugu"].Bul("ad").ebeveyn);
                Assert.AreEqual("ust",a["boss_cubugu"].Bul("evre").ebeveyn);
                foreach(string ad in new[]{"ust","baslik"}) Assert.AreEqual("bant",a["duyuru"].Bul(ad).ebeveyn);
            }
        }

        [TestCase(568,320,1)]
        [TestCase(640,360,1)]
        [TestCase(667,375,1)]
        [TestCase(759,360,1)]
        [TestCase(760,360,1)]
        [TestCase(880,406,1)]
        [TestCase(1920,1080,3)]
        [TestCase(2340,1080,3)]
        [TestCase(2340,1080,3,102,48,33,18)]
        [TestCase(1920,1080,4,0,72,132,0)]
        public void KontrollerVeKartlar(int en,int boy,int dpr,int sol=0,int alt=0,int sag=0,int ust=0)
        {
            var m=new MobilSavasDuzeni(Veri.Duzen,en,boy,dpr,new Dikdortgen(sol,alt,en-sol-sag,boy-ust-alt));
            Assert.AreEqual(sol,m.Alan.x*m.Dpr,.01);
            Assert.AreEqual(ust,m.Alan.y*m.Dpr,.01);
            Assert.AreEqual(en-sag,m.Alan.Sag*m.Dpr,.01);
            Assert.AreEqual(boy-alt,m.Alan.Alt*m.Dpr,.01);
            var yerler=new Dictionary<string,Dikdortgen>();
            void Ekle(string ad,Dikdortgen r,bool dokunma=true)
            {
                Iceride(m.Alan,r,ad);
                if(dokunma) Assert.IsTrue(r.g>=44 && r.yuk>=44,$"{ad} {r}");
                foreach(var c in yerler) Ayri(c.Value,r,c.Key+" / "+ad);
                yerler.Add(ad,r);
            }
            foreach(var ad in new[]{"cikis","hiz","oto_iksir","otomatik"}) Ekle(ad,m.Oge(ad));
            foreach(var ad in new[]{"oyuncu_karti","hedef_karti","dalga","bilgi_satiri"}) Ekle(ad,m.Oge(ad),false);
            var a=HudAgaci.Oku(Veri.JetonMetni);
            var kap=a["boss_cubugu"].Bul("kap").konum;
            var boss=m.Boss(kap.g,kap.yuk);
            Ekle("boss",boss,false);
            Ekle("duyuru",m.Duyuru(boss.Alt,a["duyuru"].Bul("bant").konum.yuk),false);
            var s=Veri.Duzen.BeceriSirasi(m.Alan.g);
            var cerceve=m.Oge("beceri_cubugu");
            Iceride(m.Alan,cerceve,"çerçeve");
            for(int i=0;i<8;i++)
            {
                var x=HudDuzenVerisi.SabitYuvaX(i,s.dolguX,s.yuva,s.aralik);
                var r=new Dikdortgen(cerceve.x+x,cerceve.y+s.dolguY,s.yuva,s.yuva);
                Ekle("yuva "+i,r);
                Iceride(cerceve,r,"yuva "+i);
            }
        }

        [TestCase(667,375,true)]
        [TestCase(568,320,true)]
        [TestCase(780,360,true)]
        [TestCase(880,406,false)]
        public void SonucDugmeleri(int en,int boy,bool dar)
        {
            var m=new MobilSavasDuzeni(Veri.Duzen,en,boy,1,new Dikdortgen(0,0,en,boy));
            Assert.AreEqual(dar,m.DarSonuc);
            var anlar=JsonCozucu.Nesne((Dictionary<string,object>)JsonCozucu.Coz(Veri.DuzenMetni),"anlar");
            foreach(string an in new[]{"zafer","yenilgi"})
            foreach(string halk in new[]{"Elentha","Kragmir"})
            {
                var ornek=JsonCozucu.Nesne(JsonCozucu.Nesne(anlar,an),halk);
                var o=HudDuzenVerisi.Rects(JsonCozucu.Nesne(ornek,dar?"667x375":"880x406"));
                var k=o["sonuc.kutu"].r;
                var kutu=m.Sonuc(k.g,k.yuk);
                Iceride(m.Alan,kutu,an);
                var dugmeler=new List<Dikdortgen>();
                foreach(var p in o)
                {
                    if(!p.Key.StartsWith("sonuc.dugme.") && p.Key!="sonuc.kapat") continue;
                    var t=p.Value.r;
                    float s=kutu.g/k.g;
                    var r=new Dikdortgen(kutu.x+(t.x-k.x)*s,kutu.y+(t.y-k.y)*s,t.g*s,t.yuk*s);
                    Iceride(kutu,r,p.Key);
                    var pay=DokunmaAlaniHesabi.Pay(t.g*2,t.yuk*2,MobilSavasDuzeni.DokunmaAltSiniri(2,s));
                    float dx=(float)pay.yatay*s/2, dy=(float)pay.dikey*s/2;
                    r=new Dikdortgen(r.x-dx,r.y-dy,r.g+2*dx,r.yuk+2*dy);
                    Assert.IsTrue(r.yuk>=43.999f && r.g>=43.999f,p.Key+" "+r);
                    Iceride(m.Alan,r,p.Key);
                    foreach(var d in dugmeler) Ayri(r,d,p.Key);
                    dugmeler.Add(r);
                }
                Assert.AreEqual(an=="zafer"?5:4,dugmeler.Count);
            }
        }
    }
}
