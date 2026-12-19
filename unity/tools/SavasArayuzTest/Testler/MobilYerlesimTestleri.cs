using System.Collections.Generic;
using Korant.Arayuz.Bilesenler;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class MobilYerlesimTestleri
    {
        [TestCase(1)]
        [TestCase(2)]
        public void AnittaBosYanSutunVarkenGovdeMerkeziniKapatma(float dpr)
        {
            var alan=new Dikdortgen(0,0,667*dpr,375*dpr);
            var istek=new Dikdortgen(250*dpr,164*dpr,88*dpr,22*dpr);
            var govde=new Dikdortgen(319*dpr,140*dpr,32*dpr,54*dpr);
            var dolu=new List<Dikdortgen>{
                new Dikdortgen(0,0,667*dpr,160*dpr),
                new Dikdortgen(0,190*dpr,667*dpr,185*dpr),
                new Dikdortgen(140*dpr,164*dpr,102*dpr,22*dpr)};
            var baslar=new List<Dikdortgen>();
            for(int i=0;i<8;i++)baslar.Add(new Dikdortgen((230+26*i)*dpr,127*dpr,14*dpr,16*dpr));
            var yer=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu,baslar,new List<Dikdortgen>{govde});
            Ayri(yer,govde,"gövde");
            for(int i=0;i<3;i++)Ayri(yer,dolu[i],"önceki çubuk");
            Iceride(alan,yer,"anıt");
        }

        [TestCase(1)]
        [TestCase(2)]
        public void UcluSavastaYanaEgilenGovdeyiKoru(float dpr)
        {
            var alan=new Dikdortgen(0,0,400*dpr,260*dpr);
            var istek=new Dikdortgen(145*dpr,105*dpr,88*dpr,26*dpr);
            var bas=new Dikdortgen(216*dpr,80*dpr,16*dpr,16*dpr);
            var beden=new Dikdortgen(184*dpr,88*dpr,52*dpr,56*dpr);
            var dolu=new List<Dikdortgen>{new Dikdortgen(0,0,400*dpr,78*dpr)};
            var r=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu,
                new List<Dikdortgen>{bas},new List<Dikdortgen>{beden});
            Ayri(r,beden,"öne eğik gövde"); Ayri(r,bas,"yüz"); Ayri(r,dolu[0],"üst kart");
            Iceride(alan,r,"çubuk");
        }

        [Test]
        public void YuzKapaniyorsaDoluSutununYaninaGec()
        {
            var alan=new Dikdortgen(0,0,400,200);
            var istek=new Dikdortgen(140,100,90,20);
            var bas=new Dikdortgen(172,98,26,24);
            var dolu=new List<Dikdortgen>{
                new Dikdortgen(100,0,180,98),new Dikdortgen(100,122,180,78),
                new Dikdortgen(100,100,38,20),new Dikdortgen(232,100,48,20)
            };
            var g=BasUstuDuzeni.Yerlestir(alan,istek,2,dolu,new List<Dikdortgen>{bas});
            Iceride(alan,g,"yan sütun");
            Ayri(g,bas,"yüz");
            for(int i=0;i<4;i++)Ayri(g,dolu[i],"sabit alan");
        }

        [TestCase(1)]
        [TestCase(2)]
        public void KalabaliktaGogusYerineYandakiBosluk(float dpr)
        {
            var alan=new Dikdortgen(0,0,400*dpr,280*dpr);
            var istek=new Dikdortgen(156*dpr,100*dpr,88*dpr,16*dpr);
            var baslar=new List<Dikdortgen>{
                new Dikdortgen(190*dpr,78*dpr,20*dpr,20*dpr),
                new Dikdortgen(40*dpr,120*dpr,20*dpr,20*dpr),
                new Dikdortgen(320*dpr,120*dpr,20*dpr,20*dpr),
                new Dikdortgen(200*dpr,170*dpr,20*dpr,20*dpr)
            };
            var dolu=new List<Dikdortgen>{new Dikdortgen(0,0,400*dpr,80*dpr)};
            var yer=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu,baslar);
            Ayri(yer,new Dikdortgen(190*dpr,78*dpr,20*dpr,53*dpr),"baş ve gövde");
            Ayri(yer,dolu[0],"üst şerit");
            Iceride(alan,yer,"gövdeyi koru");
            Assert.AreEqual(istek.y,yer.y);
        }

        [TestCase(1)]
        [TestCase(2)]
        public void KadrodaBasVeCanCubugu(float dpr)
        {
            var alan=new Dikdortgen(0,0,400*dpr,280*dpr);
            var istek=new Dikdortgen(120*dpr,100*dpr,90*dpr,20*dpr);
            var bas=new Dikdortgen(154*dpr,95*dpr,22*dpr,22*dpr);
            var dolu=new List<Dikdortgen>();
            var baslar=new List<Dikdortgen>{bas};
            var a=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu,baslar);
            var b=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu,baslar);
            Ayri(a,bas,"ilk yüz"); Ayri(b,bas,"ikinci yüz"); Ayri(a,b,"iki çubuk");
            Assert.AreEqual(istek.OrtaX,a.OrtaX);
            Assert.AreEqual(2,dolu.Count);
            // Yüz bütün görünümü kaplasa da geçerli bir çubuk konumu gerekiyor.
            baslar[0]=alan;
            var c=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu,baslar);
            Iceride(alan,c,"sıkışık görünüm"); Ayri(a,c,"önceki 1"); Ayri(b,c,"önceki 2");
        }

        [TestCase(800,480,1)]
        [TestCase(667,375,1)]
        [TestCase(1600,960,2)]
        [TestCase(1280,720,1)]
        public void DalgaGirisindeCanCubuguUstBilgininDisindaKalir(int w,int h,int dpr)
        {
            var m=new MobilSavasDuzeni(Veri.Duzen,w,h,dpr,default);
            var dolu=new List<Dikdortgen>();
            BasUstuDuzeni.UstSeridiKoru(m,dpr,dolu);
            Assert.AreEqual(4,dolu.Count);
            var alan=new Dikdortgen(4,4,w-8,h-8);
            for(int i=0;i<4;i++)
            {
                var istek=new Dikdortgen(dolu[i].OrtaX-45*dpr,4,90*dpr,20*dpr);
                var r=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu);
                for(int j=0;j<dolu.Count-1;j++)Ayri(r,dolu[j],"giriş / üst sıra");
            }
        }

        [TestCase(667,375,1)]
        [TestCase(800,480,1)]
        [TestCase(880,406,1)]
        [TestCase(1600,960,2)]
        public void AnitVeSekizKahramaninCanCubuklariAyrilir(int w,int h,int dpr)
        {
            var m=new MobilSavasDuzeni(Veri.Duzen,w,h,dpr,default);
            var kap=HudAgaci.Oku(Veri.JetonMetni)["boss_cubugu"].Bul("kap").konum;
            var r=m.Boss(kap.g,kap.yuk);
            var ortak=new Dikdortgen(r.x*dpr,r.y*dpr,r.g*dpr,r.yuk*dpr);
            var dolu=new List<Dikdortgen>();
            BasUstuDuzeni.UstSeridiKoru(m,dpr,dolu,ortak);
            Assert.AreEqual(5,dolu.Count);
            var alan=new Dikdortgen(4,4,w-8,h-8);
            for(int i=0;i<9;i++)
            {
                var istek=new Dikdortgen(ortak.OrtaX+((i%3)-1)*80*dpr,ortak.y,90*dpr,(i%2==0?20:32)*dpr);
                var g=BasUstuDuzeni.Yerlestir(alan,istek,2*dpr,dolu);
                Iceride(alan,g,"Anıt");
                for(int j=0;j<dolu.Count-1;j++)Ayri(g,dolu[j],"Anıt ve kadro "+i+" / "+j);
            }
        }

        [TestCase("w_basic","none","","Yumruk")]
        [TestCase("w_basic","none",null,"Yumruk")]
        [TestCase("w_basic",null,null,"Kılıç Darbesi")]
        [TestCase("w_basic","sword","sword","Kılıç Darbesi")]
        [TestCase("w_basic","none","sword","Kılıç Darbesi")]
        [TestCase("w_ozel","none","","Kılıç Darbesi")]
        public void TemelSaldiriYalnizBosEldeDegisir(string id,string model,string tip,string beklenen)
        {
            Assert.AreEqual(beklenen,BeceriMetni.GorunenAd(id,"Kılıç Darbesi",model,tip));
        }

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
        public void BeceriYardimi()
        {
            Assert.AreEqual("Pusat — Bağlama · 136 mana",BeceriMetni.Baslik("Pusat","Bağlama",136));
            Assert.AreEqual("Vuruş",BeceriMetni.Baslik(null,"Vuruş",0));
            Assert.AreEqual("Geçerli hedef yok",BeceriMetni.Yonerge("enemy","Saldır",-1,"Geçersiz",false));
            Assert.AreEqual("Rakibe dokun veya Saldır · Kurt",BeceriMetni.Yonerge("enemy","Saldır",8,"Kurt",false));
            Assert.AreEqual("Kendine dokun veya Kullan",BeceriMetni.Yonerge("ally","Kullan",1,null,true));
            Assert.AreEqual("Müttefike dokun veya Kullan · Can",BeceriMetni.Yonerge("ally","Kullan",2,"Can",false));
            Assert.AreEqual("Diriltmek için Kullan · Ada",BeceriMetni.Yonerge("dead","Kullan",2,"Ada",false));
            foreach(string tur in new[]{"self","enemies","allies","random"})
            {
                var y=BeceriMetni.Yonerge(tur,"Kullan",0,"Kurt",false);
                StringAssert.Contains("Kullan",y);
                StringAssert.DoesNotContain("Kurt",y);
            }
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
                foreach(string ad in new[]{"baslik","aciklama"})
                    Assert.AreEqual("satir",a["bilgi_satiri"].Bul(ad).ebeveyn);
                Assert.IsNotEmpty(a["sonuc"].Bul("dugme").ornekMetin);
                var kart=a["sonuc"].Bul("kart_bos");
                Assert.AreEqual("kart_esya",kart.ebeveyn);
                Assert.IsNotEmpty(kart.ornekMetin);
                Assert.AreEqual("ust",a["boss_cubugu"].Bul("ad").ebeveyn);
                Assert.AreEqual("ust",a["boss_cubugu"].Bul("evre").ebeveyn);
                foreach(string ad in new[]{"ust","baslik"}) Assert.AreEqual("bant",a["duyuru"].Bul(ad).ebeveyn);
            }
        }

        [TestCase(500,300,1)]
        [TestCase(500,300,4)]
        [TestCase(568,320,2,42,6,26,14)]
        [TestCase(557,300,1)]
        [TestCase(558,300,1)]
        [TestCase(568,320,1)]
        [TestCase(760,300,1)]
        [TestCase(960,723,1)]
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
                if(dokunma) Assert.IsTrue(r.g*m.Dpr>=43.999f && r.yuk*m.Dpr>=43.999f,$"{ad} {r} × {m.Dpr}");
                foreach(var c in yerler) Ayri(c.Value,r,c.Key+" / "+ad);
                yerler.Add(ad,r);
            }
            foreach(var ad in new[]{"cikis","hiz","oto_iksir","otomatik"}) Ekle(ad,m.Oge(ad));
            foreach(var ad in new[]{"oyuncu_karti","hedef_karti","dalga"}) Ekle(ad,m.Oge(ad),false);
            var a=HudAgaci.Oku(Veri.JetonMetni);
            var kap=a["boss_cubugu"].Bul("kap").konum;
            var boss=m.Boss(kap.g,kap.yuk);
            Ekle("boss",boss,false);
            Ekle("Saldır / Kullan",m.Birincil());
            Ekle("Ayrıntı",m.Ayrinti());
            Ekle("Beceri bilgisi",m.BeceriBilgisi(false));
            Ekle("duyuru",m.Duyuru(boss.Alt,a["duyuru"].Bul("bant").konum.yuk),false);
            yerler.Remove("Ayrıntı");
            yerler.Remove("Beceri bilgisi");
            Ekle("Kapat",m.Ayrinti(true));
            Ekle("Etkiler",m.Etkiler());
            var panel=m.BeceriBilgisi(true,true);
            Iceride(m.Alan,panel,"Etkiler paneli");
            foreach(var ad in new[]{"Kapat","Etkiler","Saldır / Kullan","cikis"})
                Ayri(panel,yerler[ad],ad+" / panel");
            var s=Veri.Duzen.BeceriSirasi(m.Alan.g);
            var cerceve=m.Oge("beceri_cubugu");
            Iceride(m.Alan,cerceve,"çerçeve");
            for(int i=0;i<8;i++)
            {
                var x=m.YuvaX(i,s);
                var r=new Dikdortgen(cerceve.x+x,cerceve.y+s.dolguY,s.yuva,s.yuva);
                Ekle("yuva "+i,r);
                Iceride(cerceve,r,"yuva "+i);
            }
        }

        [Test]
        public void AltSiraGecisleri()
        {
            var d=Veri.Duzen;
            int adet=0;
            foreach(int h in new[]{300,319,320,375,406})
            for(int w=500;w<=568;w++)
            {
                // Kesik alanlar iki yanda ve üstte eşit değil.
                var m=new MobilSavasDuzeni(d,w+68,h+20,1,new Dikdortgen(42,6,w,h));
                var s=d.BeceriSirasi(m.Alan.g);
                var kap=m.Oge("beceri_cubugu");
                var birincil=m.Birincil();
                Iceride(m.Alan,birincil,"birincil");
                Ayri(kap,birincil,"çubuk / birincil");
                Ayri(m.Oge("bilgi_satiri"),birincil,"bilgi / birincil");
                Iceride(m.Alan,m.Etkiler(),"Etkiler");
                Ayri(m.Ayrinti(true),m.Etkiler(),"Etkiler / Kapat");
                Ayri(m.Oge("cikis"),m.Etkiler(),"Etkiler / çıkış");
                foreach(var (acik,ikili) in new[]{(true,true),(true,false),(false,false)})
                {
                    var bilgi=m.BeceriBilgisi(acik,ikili);
                    Iceride(m.Alan,bilgi,"bilgi");
                    Assert.GreaterOrEqual(bilgi.g,ikili ? 252 : 300);
                    Assert.GreaterOrEqual(bilgi.yuk,acik ? 140 : 44);
                    Ayri(kap,bilgi,"çubuk / bilgi");
                    Ayri(birincil,bilgi,"eylem / bilgi");
                    Ayri(m.Ayrinti(ikili),bilgi,"ayrıntı / bilgi");
                    if(ikili) Ayri(m.Etkiler(),bilgi,"etkiler / bilgi");
                    Ayri(m.Oge("cikis"),bilgi,"çıkış / bilgi");
                }
                Iceride(m.Alan,kap,"beceri");
                float sag=m.Alan.x;
                void Dugme(string k)
                {
                    var r=m.Oge(k);
                    Iceride(m.Alan,r,k);
                    Assert.IsTrue(r.g>=44 && r.yuk>=44 && r.x>=sag+.999f,k+" / "+w);
                    var o=d.Bul(k);
                    float olcek=m.DugmeOlcegi(o);
                    Assert.AreEqual(r.g,olcek*o.dar.g,.001,k);
                    Assert.AreEqual(r.yuk,olcek*o.dar.yuk,.001,k);
                    sag=r.Sag;
                }
                Dugme("otomatik");
                Dugme("hiz");
                for(int i=0;i<8;i++)
                {
                    var r=new Dikdortgen(kap.x+m.YuvaX(i,s),kap.y+s.dolguY,s.yuva,s.yuva);
                    Assert.IsTrue(r.x>=sag+.999f && r.g>=44 && r.yuk>=44,$"yuva {i} / {w}");
                    Iceride(kap,r,"yuva");
                    sag=r.Sag;
                }
                Dugme("oto_iksir");
                adet++;
            }
            Assert.AreEqual(345,adet);
        }

        [TestCase(500,300,true)]
        [TestCase(525,307,true)]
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
            // Kaynak düzeni ve yerel sonuçta Tekrar, Devam, Döküm seçenekleri.
            foreach(int secim in an=="zafer"?new[]{-1,0,1,2,3,4,5,6,7}:new[]{-1,0,1,4,5})
            {
                var ornek=JsonCozucu.Nesne(JsonCozucu.Nesne(anlar,an),halk);
                var o=HudDuzenVerisi.Rects(JsonCozucu.Nesne(ornek,dar?"667x375":"880x406"));
                var k=o["sonuc.kutu"].r;
                var kutu=m.Sonuc(k.g,k.yuk);
                Iceride(m.Alan,kutu,an);
                var dugmeler=new List<Dikdortgen>();
                foreach(var p in o)
                {
                    if(!p.Key.StartsWith("sonuc.dugme.") && p.Key!="sonuc.kapat" && p.Key!="sonuc.kart.2") continue;
                    var t=p.Value.r;
                    if(secim>=0 && p.Key.StartsWith("sonuc.dugme."))
                    {
                        int no=p.Key[p.Key.Length-1]-'0';
                        if(an=="yenilgi" && no>=1) no++;
                        var satir=o["sonuc.dugmeler"].r;
                        var yer=MobilSavasDuzeni.SonucDugmesi(no,(secim&1)!=0,(secim&2)!=0,satir.g,t.g,(secim&4)!=0);
                        bool gorunur=no==3 || (secim&(1<<no))!=0;
                        Assert.AreEqual(gorunur,yer.genislik>0,p.Key);
                        if(!gorunur) continue;
                        t=new Dikdortgen(satir.x+yer.x,t.y,yer.genislik,t.yuk);
                        Iceride(satir,t,p.Key);
                    }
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
                int sayi=secim<0?(an=="zafer"?5:4):2+(secim&1)+((secim>>1)&1)+(secim>>2);
                Assert.AreEqual(sayi+(o.ContainsKey("sonuc.kart.2")?1:0),dugmeler.Count);
            }
        }
    }
}
