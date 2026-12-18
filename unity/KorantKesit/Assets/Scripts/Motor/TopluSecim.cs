using System;
using System.Collections.Generic;

namespace Korant.Motor
{
    [Serializable]
    public sealed class TopluParca
    {
        public int id,sira,grup,akce;
        public ParcalaTeklifi bedel;
        [NonSerialized] public string ad;

        public string Ozet(bool sat) => "#"+id+(grup==0?" · Özel":"")+" · "+ad+
            "\n"+(sat?akce+" Akçe":bedel.Onizleme());
    }

    [Serializable]
    public sealed class TopluKomut
    {
        public string type;
        public int[] ids;
    }

    // Her teklif kendi kimlik kopyasını alır. Rastgele taş hesabı yalnız gerçek komutta yapılır.
    public sealed class TopluBedel
    {
        public readonly TopluKomut Komut;
        public readonly int Akce,Toz,Ozel;
        readonly string[] tasAdi=new string[3];
        readonly int[] alt=new int[3],ust=new int[3];
        readonly bool tasli,sat;

        internal TopluBedel(List<TopluParca> secilen,bool satis)
        {
            sat=satis;
            tasli=!sat && !string.IsNullOrEmpty(secilen[0].bedel.tasAdi);
            Komut=new TopluKomut {type=sat?"item.sell":"item.dismantle",ids=new int[secilen.Count]};
            for(int i=0;i<secilen.Count;i++)
            {
                var x=secilen[i];
                Komut.ids[i]=x.id;
                if(x.grup==0) Ozel++;
                var b=x.bedel;
                Akce+=sat?x.akce:b.akce;
                if(sat) continue;
                if(!tasli) { Toz+=b.toz; continue; }
                tasAdi[b.kademe]=b.tasAdi;
                alt[b.kademe]+=b.alt;
                ust[b.kademe]+=b.ust;
            }
        }

        public string Onizleme()
        {
            if(sat) return Akce+" Akçe";
            if(!tasli) return Toz+" Örs Tozu";
            string s=Akce+" Akçe";
            for(int i=0;i<3;i++)
                if(ust[i]>0) s+=" · "+alt[i]+(alt[i]==ust[i]?"":"–"+ust[i])+" "+tasAdi[i];
            return s;
        }

        public string Sonuc(int akce,int toz,int[] tas)
        {
            string s=Komut.ids.Length+" eşya ";
            if(sat) return s+"satıldı · +"+akce+" Akçe";
            s+="parçalandı · +";
            if(!tasli) return s+toz+" Örs Tozu";
            s+=akce+" Akçe";
            if(tas==null || tas.Length!=3) return s+" · Taşları çantada kontrol et.";
            bool varMi=false;
            for(int i=0;i<tas.Length;i++)
                if(tas[i]>0) { s+=" · +"+tas[i]+" "+tasAdi[i]; varMi=true; }
            return varMi?s:s+" · Taş çıkmadı";
        }
    }

    public sealed class TopluSecim
    {
        readonly Dictionary<int,TopluParca> uygun=new Dictionary<int,TopluParca>();
        readonly List<TopluParca> secilen=new List<TopluParca>();
        public int Adet=>secilen.Count;
        public bool Secili(int id)=>uygun.TryGetValue(id,out var x) && secilen.Contains(x);
        public const int SatirSayisi=4;
        public int SonSayfa=>Math.Max(0,(Adet-1)/SatirSayisi);

        // Liste teklifin sırasını izler. Aynı adlı eşyaları yalnız örnek kimliği ayırır.
        public TopluParca Satir(int sayfa,int satir)
        {
            if(sayfa<0 || sayfa>SonSayfa || satir<0 || satir>=SatirSayisi) return null;
            int i=sayfa*SatirSayisi+satir;
            return i<Adet?secilen[i]:null;
        }

        public bool SecimdenCikar(int id) => uygun.TryGetValue(id,out var x) && secilen.Remove(x);

        public bool AyniSecim(TopluBedel teklif)
        {
            var ids=teklif?.Komut.ids;
            if(Adet==0 || ids==null || ids.Length!=Adet) return false;
            for(int i=0;i<Adet;i++) if(ids[i]!=secilen[i].id) return false;
            return true;
        }

        public TopluSecim(IEnumerable<TopluParca> parcalar)
        {
            foreach(var x in parcalar)
            {
                if(x==null || x.id<=0 || x.bedel==null || x.bedel.kademe<0 || x.bedel.kademe>2 ||
                    uygun.ContainsKey(x.id)) throw new ArgumentException("Geçersiz toplu seçim.");
                uygun.Add(x.id,x);
            }
        }

        public void Degistir(int id)
        {
            if(uygun.TryGetValue(id,out var x) && !secilen.Remove(x)) secilen.Add(x);
        }

        public void Grup(int grup)
        {
            secilen.Clear();
            if(grup!=1 && grup!=2) return;
            foreach(var x in uygun.Values) if(x.grup>0 && x.grup<=grup) secilen.Add(x);
            // Web'de hızlı seçim çanta kaydının sırasını, elle seçim dokunma sırasını kullanır.
            secilen.Sort((a,b)=>a.sira.CompareTo(b.sira));
        }

        public TopluBedel Teklif(bool sat)=>Adet==0?null:new TopluBedel(secilen,sat);
    }
}
