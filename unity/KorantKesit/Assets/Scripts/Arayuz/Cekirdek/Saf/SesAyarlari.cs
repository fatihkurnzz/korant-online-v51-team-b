using System;
using System.Collections.Generic;

namespace Korant.Arayuz
{
    public enum SesGrubu { Genel, Arayuz, Savas, Ortam, Muzik, Seslendirme }

    // V51 audio.js varsayılanları. Kanalı susturmak son seçilen düzeyi değiştirmez.
    public sealed class SesAyarlari
    {
        public const int Adet=6;
        static readonly int[] Baslangic={70,80,80,50,50,85};
        static readonly string[] Adlar={"Genel","Arayüz","Savaş","Ortam","Müzik","Seslendirme"};
        static readonly string[] Kodlar={"master","ui","battle","amb","music","voice"};
        readonly int[] duzey=(int[])Baslangic.Clone();
        readonly bool[] sessiz=new bool[Adet];
        public static string Ad(SesGrubu grup)=>Adlar[(int)grup];
        static string Kok(int i)=>"korant.ses."+Kodlar[i];
        static string Acik(int i)=>i==0?"korant.ses.acik":Kok(i)+".acik";

        public void Oku(Func<string,int,int> oku)
        {
            for(int i=0;i<Adet;i++)
            {
                int deger=oku(Kok(i),Baslangic[i]);
                duzey[i]=deger<0 || deger>100 ? Baslangic[i] : deger;
                sessiz[i]=oku(Acik(i),1)==0;
            }
        }

        public void Yaz(Action<string,int> yaz)
        {
            for(int i=0;i<Adet;i++)
            {
                yaz(Kok(i),duzey[i]);
                yaz(Acik(i),sessiz[i]?0:1);
            }
        }
        public int Duzey(SesGrubu grup)=>duzey[(int)grup];
        public bool Sessiz(SesGrubu grup)=>sessiz[(int)grup];
        public void Sustur(SesGrubu grup)=>sessiz[(int)grup]=!Sessiz(grup);
        public void Ayarla(SesGrubu grup,int ses)=>duzey[(int)grup]=Math.Max(0,Math.Min(100,ses));
        public void Sifirla()
        {
            Array.Copy(Baslangic,duzey,Adet);
            Array.Clear(sessiz,0,Adet);
        }
        public float Kazanc(SesGrubu grup,bool konusuyor=false)
        {
            if(sessiz[0] || Sessiz(grup)) return 0;
            float genel=duzey[0]*.01f;
            if(grup==SesGrubu.Genel) return genel;
            float pay=konusuyor ? grup==SesGrubu.Muzik ? .501f : grup==SesGrubu.Ortam ? .631f : 1f : 1f;
            return genel*Duzey(grup)*.01f*pay;
        }
        public static string SehirOrtami(bool kragmir,int yer,long zaman)
        {
            if(yer==1) return "amb_yemin_pazari";
            if(yer==2) return "amb_klan_karargahi";
            long saat=(zaman/3600000+3)%24;
            return (kragmir?"amb_kragmir_":"amb_elentha_")+(saat>=18 || saat<5?"gece":"gunduz");
        }

        public static SesGrubu Kanal(string ad)
        {
            if(ad.StartsWith("ui.",StringComparison.Ordinal) || ad.StartsWith("anvil.",StringComparison.Ordinal)
                || ad.StartsWith("rar.",StringComparison.Ordinal) || ad=="id.siege") return SesGrubu.Arayuz;
            return SesGrubu.Savas;
        }
    }

    // Süreler saniye cinsinden oyun hızından bağımsız ilerler.
    public sealed class ZiyaretSesi
    {
        readonly Dictionary<string,double> son=new Dictionary<string,double>();
        readonly Func<string,bool> oynat;
        string kisi,halk;
        double giris;
        bool selam;
        public ZiyaretSesi(Func<string,bool> cal)=>oynat=cal;
        static string Konusan(string sayfa)
        {
            if(sayfa==null) return null;
            int ayir=sayfa.IndexOf(':');
            switch(ayir<0?sayfa:sayfa.Substring(0,ayir))
            {
                case "kervan": case "merchant": case "c_silah": case "tezgah": case "tuccarSat": case "iksir": return "tuccar";
                case "anvil": return "demirci";
                case "han": return "han_sahibi";
                case "gate": case "yol": case "sefer": case "bolge": case "asama": case "zindan": return "muhafiz";
                case "gunluk": case "ana": case "anaAdim": case "anaBolum": case "anaHazir":
                case "quests": case "weekly": case "monthly": return "gorev_veren";
                case "k_hq": case "k_hazine": case "k_gorev": case "k_av": case "k_sancak":
                case "k_dukkan": case "uyeler": return "klan_yetkilisi";
                default: return null;
            }
        }
        public void Gir(bool kragmir,string sayfa,double an)
        {
            string taraf=kragmir?"kragmir":"elentha", yeni=Konusan(sayfa);
            if(kisi==yeni && taraf==halk) return;
            Unut();
            if(yeni==null) return;
            halk=taraf;
            kisi=yeni;
            giris=an;
            selam=Cal("karsilama",an,120);
        }
        bool Cal(string olay,double an,double ara)
        {
            string ad="npc_"+halk+"_"+kisi+"_"+olay;
            if(son.TryGetValue(ad,out var t) && an-t<ara) return false;
            if(!oynat(ad)) return false;
            son[ad]=an;
            return true;
        }
        public static bool IslemBasarili(string tur,string sonuc) => tur!="anvil.upgrade" || sonuc=="ok";

        public void Islem(string tur,bool basarili,double an)
        {
            if(!basarili || kisi==null) return;
            string konusan=tur switch
            {
                "shop.buy" or "npc.buy" or "npc.pot" or "npc.scroll" or "npc.sell" or "item.sell"=>"tuccar",
                "anvil.upgrade"=>"demirci",
                "han.drink"=>"han_sahibi",
                "mq.claim" or "daily.gift" or "quest.claim" or "weekly.claim" or "monthly.claim" or "quest.bonus" or "weekly.bonus" or "monthly.bonus"=>"gorev_veren",
                "clan.donate" or "clan.claim" or "clan.quest"=>"klan_yetkilisi",
                "battle.start"=>"muhafiz",
                _=>null
            };
            if(kisi==konusan) Cal("onay",an,8);
            if(tur=="battle.start") Unut();
        }
        public void Cik(double an)
        {
            if(selam && an-giris>1.5) Cal("veda",an,4);
            Unut();
        }
        public void Unut() { kisi=halk=null; selam=false; }
    }
}
