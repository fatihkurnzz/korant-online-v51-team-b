using System;

namespace Korant.Arayuz
{
    // Oyun hızından ve ses kanallarının kazancından bağımsız iki kısa metin.
    public sealed class GorselSes
    {
        const string YaziAnahtari="korant.ayar.altyazi", HatirlatAnahtari="korant.ayar.hatirlat";
        public bool Altyazi { get; private set; }
        public bool Hatirlat { get; private set; }=true;
        string replik,ipucu;
        double replikSon,ipucuSon;

        public void Oku(Func<string,int,int> oku)
        {
            Altyazi=oku(YaziAnahtari,0)==1;
            Hatirlat=oku(HatirlatAnahtari,1)!=0;
            Temizle();
        }

        public void Yaz(Action<string,int> yaz)
        {
            yaz(YaziAnahtari,Altyazi?1:0);
            yaz(HatirlatAnahtari,Hatirlat?1:0);
        }

        public void AltyaziDegistir() { Altyazi=!Altyazi; Temizle(); }
        public void HatirlatDegistir()=>Hatirlat=!Hatirlat;
        public void Sifirla()=>Oku((_,d)=>d);

        public void Temizle()
        {
            replik=ipucu=null;
            replikSon=ipucuSon=0;
        }

        public bool Konus(string metin,double sure,double an)
        {
            if(!Altyazi || string.IsNullOrWhiteSpace(metin)) return false;
            replik=metin;
            replikSon=an+Math.Max(1.8,Math.Max(sure+.8,metin.Length*.055));
            return true;
        }

        public static string Ors(string sonuc,int plus) => sonuc switch {
            "ok" => plus>=10?"id.plus10":"anvil.ok",
            "safe"=>"anvil.safe","drop"=>"anvil.drop","break"=>"anvil.break",
            "fail"=>"anvil.fail",_=>null
        };

        // Bazı web olaylarının ayrı ses dosyası yok. Yazı her zaman gerçek olayı anlatır.
        public static string Klip(string ad)=>ad switch {
            "anvil.safe" or "anvil.drop" or "anvil.break"=>"anvil.fail",
            "id.plus10"=>"anvil.ok",_=>ad
        };

        public static string Karsilik(string ad)=>ad switch {
            "anvil.ok"=>"Örs başarılı", "anvil.fail"=>"Örs başarısız",
            "anvil.drop" or "anvil.break"=>"Örs · Seviye düştü",
            "anvil.safe"=>"Örs · Muska korudu", "id.plus10"=>"Örs · +10 oldu!",
            "bt.boss"=>"Boss geliyor", "bt.wave"=>"Yeni dalga", "bt.enrage"=>"Boss öfkelendi",
            "bt.victory"=>"Zafer", "bt.defeat"=>"Yenilgi", "id.siege"=>"Kuşatma borusu",
            "id.ocak"=>"Ork davulu", "id.sancak"=>"İnsan borusu",
            "rar.2"=>"Eşsiz eşya kazandın", "ui.horn"=>"Boru çaldı", "ann.ping"=>"Duyuru", _=>null
        };

        public void Bildir(string ad,double an)
        {
            if(!Altyazi) return;
            var yazi=Karsilik(ad);
            if(yazi==null) return;
            ipucu=yazi;
            ipucuSon=an+1.8;
        }

        public string Replik(double an)=>an<replikSon?replik:null;
        public string Ipucu(double an)=>an<ipucuSon?ipucu:null;
    }
}
