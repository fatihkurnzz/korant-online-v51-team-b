// Üçüncü tur (ek): mevcut MobilYerlesimTestleri'nin kapsamadığı 800×480 ve 1280×720 yatay ölçüler, iki yanda çentik / alt
// ev çubuğu güvenli alanları ve yazı tamponu sığması. Mevcut test dosyalarına dokunmaz; mevcut denetimi yeni girdilerle çağırır.
using System.Collections.Generic;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    public class UcuncuTurHudTestleri
    {
        // en/boy CSS pikseli; sol/alt/sag/ust fiziksel piksel (Screen.safeArea kesikleri). Ölçek dpr ile çarpılır.
        [TestCase(667,375,2,0,0,0,0)]
        [TestCase(667,375,2,88,42,0,0)]       // solda çentik, altta ev çubuğu
        [TestCase(667,375,3,0,0,132,0)]       // sağda çentik
        [TestCase(800,480,1,0,0,0,0)]
        [TestCase(800,480,2,0,0,0,0)]
        [TestCase(800,480,2,88,42,88,0)]      // iki yanda kesik
        [TestCase(800,480,3,132,63,0,0)]
        [TestCase(1280,720,1,0,0,0,0)]
        [TestCase(1280,720,2,88,42,0,0)]
        [TestCase(1280,720,3,0,63,132,0)]
        [TestCase(1280,720,2,96,42,96,24)]    // tablet: iki yan + üst
        public void YeniOlculerdeKontrollerVeKartlar(int en,int boy,int dpr,int sol,int alt,int sag,int ust)
            => new MobilYerlesimTestleri().KontrollerVeKartlar(en*dpr,boy*dpr,dpr,sol,alt,sag,ust);

        // Görünür düğme ile dokunma alanı aynı yerde: alt düğmelerin yeri ölçekli genişlikten türetilir (çift kaynak yok).
        [TestCase(667,375)] [TestCase(800,480)] [TestCase(1280,720)] [TestCase(568,320)] [TestCase(540,320)]
        public void AltDugmeGorunumuVeDokunmaAyni(int en,int boy)
        {
            var m=new MobilSavasDuzeni(Veri.Duzen,en,boy,1,new Dikdortgen(0,0,en,boy));
            foreach(string ad in new[]{"hiz","oto_iksir","otomatik"})
            {
                var r=m.Oge(ad); var o=Veri.Duzen.Bul(ad); float s=m.DugmeOlcegi(o);
                var temel=o.darFarkli && m.Dar ? o.dar : o.genis;
                Assert.AreEqual(s*temel.g,r.g,.01,ad); Assert.AreEqual(s*temel.yuk,r.yuk,.01,ad);
                Assert.GreaterOrEqual(r.g,44-.01,ad); Assert.GreaterOrEqual(r.yuk,44-.01,ad);
            }
        }

        // Kesik yazı: KarakterYazici sabit tamponu taşanı SESSİZCE atar. Her kalıp en kötü değerle kendi bileşeninin tamponuna sığmalı.
        // Kapasiteler Gorunumler/*.cs'teki `new KarakterYazici(n)` değerleridir (değişirse bu tablo da güncellenmeli).
        static readonly (string bilesen,string durum,string parca,int kapasite,long a,long b)[] Kaliplar =
        {
            ("beceri","kilitli","kilit_seviye",16,65,0),
            ("oyuncu_karti","normal","sv",16,65,0),
            ("hedef_karti","normal","alt",16,65,0),
            ("boss_cubugu","evre2","yuzde",16,100,0),
            ("dalga","normal","buyuk",24,99,99),
            ("kontrol","normal","hiz",8,3,0),
            ("oyuncu_karti","normal","can_yazi",32,9_999_999,9_999_999),
            ("oyuncu_karti","normal","mana_yazi",32,9_999_999,9_999_999),
            ("hedef_karti","normal","cubuk_yazi",32,99_999_999,99_999_999),
        };

        [Test]
        public void KalipTamponaSigar()
        {
            int bulunan=0; var eksik=new List<string>();
            foreach(var k in Kaliplar)
            {
                var kalip=Veri.Jeton.Kalip(k.bilesen,k.durum,k.parca);
                if(kalip==null) { eksik.Add(k.bilesen+"."+k.parca); continue; }
                bulunan++;
                var genis=new KarakterYazici(256); kalip.Yaz(genis,k.a,k.b);
                Assert.LessOrEqual(genis.Uzunluk,k.kapasite,$"{k.bilesen}.{k.parca} '{genis}' > {k.kapasite}");
            }
            TestContext.WriteLine("kalıp bulunan "+bulunan+" · jetonda yok (yedek kalıp kullanılır): "+string.Join(", ",eksik));
            Assert.IsEmpty(eksik,"jetonda bulunmayan kalıp: bileşen/parça adı değişti mi?");
        }

        // Durum adı (SavasArayuzu.DurumSayisi, tampon 48): ön ek + büyük harf ad.
        [Test]
        public void TamponTasarsaKeser_OlumsuzKontrol()
        {
            var y=new KarakterYazici(8).Ekle("123456789");
            Assert.AreEqual(8,y.Uzunluk); // davranış: sessiz kesme. KalipTamponaSigar bu yüzden gereklidir.
        }
    }
}
