using System;

namespace Korant.Motor
{
    // Eşya ve onay düğmeleri aynı dokunuşu paylaşır. İkinci parmak yeni bir
    // düğmeye basınca birincinin bıraktığı eski komut tekrar çalışamaz.
    public sealed class SecimDokunusu
    {
        object tus;
        int parmak;

        public void Bas(object hedef,int id,bool etkin)
        {
            tus=etkin?hedef:null;
            parmak=id;
        }

        public bool Birak(object hedef,int id)
        {
            if(tus==null || parmak!=id || !ReferenceEquals(tus,hedef)) return false;
            Iptal();
            return true;
        }

        public void Gizle(object hedef)
        {
            if(ReferenceEquals(tus,hedef)) Iptal();
        }

        public void Iptal() => tus=null;
    }

    public sealed class CantaSirasi
    {
        static readonly string[] Filtre={"all","weapon","armor","jewel","free","eq"};
        static readonly string[] Tur={"Hepsi","Silah","Zırh","Takı","Boşta","Kuşanılı"};
        static readonly string[] Kod={"deger","sv","yeni"};
        static readonly string[] Ad={"Değer","Seviye","Yeni"};
        int filtre,sira;
        public bool TumTurler=>filtre==0;
        public bool SilahYolu(int adet,string adim) =>
            TumTurler && adet==0 && (adim is "bar" or "hunt" or "carsi" or "merchant");
        public static int FiltreSayisi=>Tur.Length;
        public static string TurAdi(int index)=>Tur[index];
        public int SeciliFiltre=>filtre;
        public void FiltreSec(int index)
        {
            if(index>=0 && index<Filtre.Length) filtre=index;
        }
        public string FiltreAdi=>Tur[filtre];
        public string SiraAdi=>Ad[sira];
        public void Hepsi()=>filtre=0;
        public void Sifirla()=>filtre=sira=0;
        public void Degistir(bool tur)
        {
            if(tur) filtre=(filtre+1)%Filtre.Length;
            else sira=(sira+1)%Kod.Length;
        }
        public string Sorgu(int orsDonusu=0) =>
            "{\"filtre\":\""+Filtre[filtre]+"\",\"sira\":\""+Kod[sira]+"\",\"orsDonusu\":"+
            Math.Max(0,orsDonusu).ToString(System.Globalization.CultureInfo.InvariantCulture)+"}";
    }

    [Serializable]
    public sealed class YanNitelik
    {
        public string ad,deger;
        public int[] esikler;
        public bool Guclendi=>esikler!=null && esikler.Length>0;
        public string Gecmis=>Guclendi?"+"+string.Join(" +",esikler):"—";
    }

    [Serializable]
    public sealed class YanNitelikListesi
    {
        public YanNitelik[] satirlar;
        public int siradaki,tavan;
        public bool Var=>satirlar!=null && satirlar.Length>0;
        public string Ipucu=>siradaki>0 && siradaki<=tavan
            ?"Sıradaki yan nitelik artışı +"+siradaki+" seviyesinde."
            :"Bu eşyada başka yan nitelik artışı yok.";
    }

    [Serializable]
    public sealed class SetYuvasi
    {
        public string ad;
        public bool secili;
        public int id,arti;

        public bool Takili=>id>0;
        public string Etiket=>secili?ad+" · Seçili":ad;
        public string Durum=>Takili?"Takılı":"Eksik";
        public string Seviye=>Takili?"+"+arti:"—";

        public static string Sayac(SetYuvasi[] yuvalar)
        {
            if(yuvalar==null || yuvalar.Length!=Canta.AyrintiSatir) return null;
            int adet=0;
            foreach(var y in yuvalar)
                if(y.Takili) adet++;
            return "Set "+adet+"/"+yuvalar.Length;
        }

        public string Aciklama(int incelenen)
        {
            if(!Takili) return "Bu yuvada set parçası eksik.";
            return id==incelenen?"Bu eşya takılı.":"Bu yuvada aynı setten başka bir parça takılı.";
        }
    }

    public static class Canta
    {
        public const int Kapasite = 15;
        public const int AyrintiSatir = 5;
        public const float SekmeEn=.545f/6;
        public const float AlanEn=.92f, AlanBoy=.607f, YuvaEn=.105f, YuvaBoy=.32f;
        public const float IslemBoy=.26f, GezintiBoy=.15f, GeriEn=.095f;

        // Ölçüler güvenli alanın oranıdır. Dar ekranda yalnız gereken yönde büyüt.
        public static (float en,float boy) Panel(float en,float boy)
        {
            float oran(float piksel,float hedef,float normal) =>
                piksel>0 ? Math.Min(1f,Math.Max(normal,hedef/piksel)) : normal;
            return (oran(en,500,.70f),oran(boy,302,.85f));
        }

        public static (float en,float boy) DonanimPaneli(float en,float boy)
        {
            var p=Panel(en,boy);
            return (Math.Max(.96f,p.en),Math.Max(.96f,p.boy));
        }

        public static int SonAyrintiSayfasi(int adet) => Math.Max(0, (adet - 1) / AyrintiSatir);
        public static int SonSayfa(int adet) => Math.Max(0, (adet - 1) / Kapasite);

        public static int IlkUygunOrsSatiri(int adet,Func<int,OrsTeklifi> teklif)
        {
            for(int i=0;i<adet;i++)
                if(teklif(i)?.Onaylanabilir==true) return i;
            return -1;
        }

        // Seçili parça tavanda veya masrafı karşılanamıyor olsa da değiştirme.
        // Yalnız seçim yoksa veya örnek artık yoksa ilk uygun teklifi bul.
        public static (int id,int sayfa) OrsSecimi(int adet,int onceki,Func<int,int> kimlik,Func<int,OrsTeklifi> teklif)
        {
            if(adet<=0) return (0,0);
            if(onceki>0)
                for(int i=0;i<adet;i++)
                    if(kimlik(i)==onceki) return (onceki,i/Kapasite);
            int secim=Math.Max(0,IlkUygunOrsSatiri(adet,teklif));
            return (kimlik(secim),secim/Kapasite);
        }

        // Doğrudan geçişte kayıp veya yinelenmiş kimliği başka bir eşya ile değiştirme.
        public static int TekilEsyaSayfasi(int adet,int id,Func<int,int> kimlik)
        {
            if(id<=0) return -1;
            int sayfa=-1;
            for(int i=0;i<adet;i++)
                if(kimlik(i)==id)
                {
                    if(sayfa>=0) return -1;
                    sayfa=i/Kapasite;
                }
            return sayfa;
        }

        // Örste sayfa değişmişse çantaya dönerken seçili eşyanın yeni konumunu bul.
        public static int EsyaSayfasi(int adet,int onceki,int id,Func<int,int> kimlik)
        {
            if (id > 0)
                for (int i = 0; i < adet; i++)
                    if (kimlik(i) == id) return i / Kapasite;
            return Math.Max(0, Math.Min(onceki, SonSayfa(adet)));
        }

        // Aynı tabanın farklı örnekleri aynı simgeyi taşır. Seçim yalnız örnek kimliğidir.
        public static int Secim(int adet, int sayfa, int id, Func<int,int> kimlik)
        {
            int ilk = sayfa * Kapasite;
            if (sayfa < 0 || ilk >= adet) return -1;
            for (int i = ilk; i < Math.Min(adet, ilk + Kapasite); i++)
                if (kimlik(i) == id) return i - ilk;
            return 0;
        }
    }

    [Serializable]
    public sealed class ParcalaTeklifi
    {
        public int toz,kademe,alt,ust,akce;
        public string tasAdi;

        public string Kart(int satisDegeri) => "Satış "+satisDegeri+" Akçe · Parçalama "+Onizleme();

        public string Onizleme()
        {
            if(string.IsNullOrEmpty(tasAdi)) return toz+" Örs Tozu";
            string aralik=alt==ust?alt.ToString():alt+" veya "+ust;
            return akce+" Akçe · "+aralik+" "+tasAdi;
        }

        // Tek eşya komutunda yalnız o eşyanın taş kademesi ödül alabilir.
        public string Sonuc(int gelenToz,int gelenAkce,int[] tas)
        {
            if(string.IsNullOrEmpty(tasAdi)) return "Parçalandı · +"+gelenToz+" Örs Tozu";
            if(tas==null || kademe<0 || kademe>=tas.Length) return "Parçalandı. Ödüllerini çantada kontrol et.";
            var miktar=tas[kademe];
            return "Parçalandı · +"+gelenAkce+" Akçe"+(miktar>0?" · +"+miktar+" "+tasAdi:" · Taş çıkmadı");
        }
    }

    [Serializable]
    public sealed class EkipmanYuvasi
    {
        public string ad,yuva,ozet,komut;
        public bool secili,bos;
    }

    [Serializable]
    public sealed class KusanmaPlani
    {
        public int id;
        public string engel;
        public bool dogrudan;
        public EkipmanYuvasi[] yuvalar;
        public int Onerilen => yuvalar == null ? -1 : Array.FindIndex(yuvalar, y=>y!=null && y.secili);

        // Aynı adlı iki yüzükte veya iki elde etiket ve simge yeterli değildir.
        // Denemedeki her seçim, onayda aynı örneği aynı yuvaya yerleştirmeli.
        public bool DenemeUyumlu(DonanimPlani plan)
        {
            if(dogrudan || id<=0 || plan==null || plan.takili || plan.id!=id || plan.mevcut==null ||
                Onerilen<0 || plan.Onerilen!=Onerilen || plan.secimler.Length!=yuvalar.Length) return false;
            for(int i=0;i<yuvalar.Length;i++)
            {
                var yuva=yuvalar[i]?.yuva;
                var parcalar=plan.secimler[i]?.parcalar;
                if(string.IsNullOrEmpty(yuva) || parcalar==null || (i>0 && yuva==yuvalar[0].yuva) ||
                    !Array.Exists(parcalar,x=>x!=null && x.id==id && x.yuva==yuva)) return false;
            }
            return true;
        }
    }

    [Serializable]
    public sealed class OrsDenemesi
    {
        public bool muska, koz;
        public string olasilik, bilgi, komut;
        public string Onizleme => (muska ? (koz ? "Muska ve köz" : "Yalnız muska") :
            (koz ? "Yalnız köz" : "Muska ve köz kapalı"))+" · Geri tuşuyla seçime dön\n"+olasilik;
    }

    [Serializable]
    public sealed class OrsSonucu
    {
        public string @out;
        public int from,plus,fee,stones;

        // Yeniden sıralanan listeden okuma. Bedel yanıttan, sarflar gönderilmiş komuttan gelir.
        public string Bildirim(int id,bool muska,bool koz)
        {
            string sonuc=@out switch {
                "ok"=>"Güçlendirme başarılı", "drop" or "break"=>"Seviye düştü",
                "safe"=>"Muska korudu", "fail"=>"Seviye değişmedi", _=>"Örs sonucu"
            };
            return "#"+id+" · "+sonuc+" · +"+from+" › +"+plus+
                "\nHarcanan "+fee+" Akçe · "+stones+" taş"+(muska?" · 1 muska":"")+(koz?" · 1 köz":"");
        }
    }

    [Serializable]
    public sealed class OrsTeklifi
    {
        public int muska, koz;
        public bool tasEksik;
        public string eksik, ozet;
        public OrsDenemesi[] denemeler;

        public string OnayOzeti(OrsDenemesi deneme,string fark) =>
            ozet+"\n"+(string.IsNullOrEmpty(fark)?"":"Başarıda "+fark+"\n")+deneme.olasilik;

        public OrsDenemesi Bul(bool muskaSecili, bool kozSecili) =>
            denemeler == null ? null : Array.Find(denemeler, d =>
                d.muska == muskaSecili && d.koz == kozSecili);

        public string Uyari(int adet,Func<int,int> kimlik,Func<int,OrsTeklifi> teklif)
        {
            if(!tasEksik) return eksik;
            int i=Canta.IlkUygunOrsSatiri(adet,teklif);
            return i<0?eksik:eksik+" "+(i/Canta.Kapasite+1)+". sayfadaki #"+kimlik(i)+" güçlendirilebilir.";
        }

        public bool Onaylanabilir => string.IsNullOrEmpty(eksik) && Bul(false,false) != null;
    }

    // Ana UI iş parçacığında, asenkron gönderimden önce onayı tüket.
    public sealed class TekOnay<T> where T : class
    {
        T istek;
        public bool Bekliyor => istek != null;
        public void Ac(T secim) => istek = secim;
        public void Vazgec() => istek = null;
        public T Al()
        {
            var secim = istek;
            Vazgec();
            return secim;
        }
    }
}
