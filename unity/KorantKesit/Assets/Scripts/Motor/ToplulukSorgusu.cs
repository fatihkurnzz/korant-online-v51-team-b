using System;
using System.Text.RegularExpressions;

namespace Korant.Motor
{
    // İki görünümün araması pencereye aittir. Liste yalnız clan.search sonucundan gelir.
    public sealed class KlanArama
    {
        [Serializable] public class Sorgu { public string liste,ara; public bool basvuru; }
        readonly string[] metin={"",""};
        int gorunum;
        public string Liste {get;set;}
        public void Degistir()=>gorunum=1-gorunum;
        public void Ara(string s)=>metin[gorunum]=(s??"").Trim();
        public Sorgu Veri()=>new Sorgu{liste=Liste,ara=metin[gorunum],basvuru=gorunum==1};
        public void Kapat()
        {
            gorunum=0;
            Liste=null;
            metin[0]=metin[1]="";
        }
    }

    // Süzme, sıralama ve inceleme yalnız son market.list yanıtında çalışır.
    public sealed class PazarArama
    {
        [Serializable] public class Sorgu
        {
            public string liste,ara="",tur="",nadir="",sinif="",sira="",secili="";
            public bool suzgec,ayrinti;
        }
        public Sorgu Veri {get;private set;}=new Sorgu();
        public bool AltSayfa=>Veri.suzgec || Veri.ayrinti;
        public void Kapat()=>Veri=new Sorgu();
        public void Yenile(string liste)
        {
            Veri.liste=liste;
            Veri.suzgec=Veri.ayrinti=false;
        }
        public void Sec(string yol,string metin=null)
        {
            switch(yol)
            {
                case "pazar:liste": Veri.suzgec=Veri.ayrinti=false; return;
                case "pazar:suz": Veri.suzgec=true; Veri.ayrinti=false; return;
                case "pazar:sifirla": Veri=new Sorgu{liste=Veri.liste,secili=Veri.secili}; return;
                case "yaz:pazarAra": Veri.ara=(metin??"").Trim(); Veri.suzgec=false; return;
            }
            string[] parca=yol.Split(new[]{':'},3);
            if(parca.Length!=3 || parca[0]!="pazar") throw new ArgumentException("Geçersiz pazar seçimi.");
            switch(parca[1])
            {
                case "sec": Veri.secili=parca[2]; Veri.ayrinti=true; Veri.suzgec=false; break;
                case "tur": Veri.tur=parca[2]; break;
                case "nadir": Veri.nadir=parca[2]; break;
                case "sinif": Veri.sinif=parca[2]; break;
                case "sira": Veri.sira=parca[2]; break;
                default: throw new ArgumentException("Geçersiz pazar süzgeci.");
            }
        }
        public int Sayfa(int adet,int kapasite,int onceki,Func<int,string> hedef)
        {
            if(AltSayfa) return onceki;
            if(!string.IsNullOrEmpty(Veri.secili))
            {
                for(int i=0;i<adet;i++) if(hedef(i)=="pazar:sec:"+Veri.secili) return i/kapasite;
                Veri.secili="";
            }
            return 0;
        }
    }

    public static class ToplulukSorgusu
    {
        static bool Karakter(string id) => Regex.IsMatch(id,@"\A[0-9]{1,15}\z");

        // JsonUtility yalnız seçilen alanı göndermeli. Boş metin o alanı temizler.
        [Serializable] public class Duyuru { public string type="clan.settings",notice; }
        [Serializable] public class Tanitim { public string type="clan.settings",promo; }
        [Serializable] public class Guc { public string type="clan.settings"; public int minPower; }
        public static bool KlanMetni(string yol)=>yol is "yaz:klanDuyuru" or "yaz:klanTanitim";
        public static (object veri,string onay) KlanAyari(string yol,string metin)
        {
            if(yol=="yaz:klanGuc")
            {
                if(!Regex.IsMatch(metin,@"\A[0-9]{1,8}\z"))
                    throw new ArgumentException("0 ile 99.999.999 arasında bir güç gir.");
                int n=int.Parse(metin,System.Globalization.CultureInfo.InvariantCulture);
                return (new Guc{minPower=n},"En düşük başvuru gücü "+n+" olsun mu?");
            }
            if(!KlanMetni(yol)) throw new ArgumentException("Geçersiz klan ayarı.");
            metin=metin.Replace("\r\n","\n").Replace('\r','\n').Trim();
            int satir=0;
            foreach(var s in metin.Split('\n')) if(!string.IsNullOrWhiteSpace(s)) satir++;
            if(satir>6 || metin.Length>400) throw new ArgumentException("En çok 400 karakter ve 6 dolu satır girebilirsin.");
            bool ic=yol=="yaz:klanDuyuru";
            object veri=ic ? new Duyuru{notice=metin} : new Tanitim{promo=metin};
            string alan=ic?"Yalnız klan üyelerinin göreceği duyuru":"Tüm oyuncuların göreceği tanıtım";
            return (veri,alan+(metin.Length==0?" silinsin mi?":" kaydedilsin mi?"));
        }

        public static string KlanYolu(string k,bool uye)
        {
            if(k=="klan" && uye) return "k_hq";
            if(!uye && (k=="uyeler" || k.StartsWith("k_",StringComparison.Ordinal))) return "klan";
            return k;
        }

        public static (string kanal,string alici) Hedef(string yol)
        {
            if (yol == "g" || yol == "f" || yol == "c") return (yol,null);
            if (yol.StartsWith("p:",StringComparison.Ordinal))
            {
                // Başlıktaki görünen ad komuta girmez. Alıcı yalnızca yerel karakter kimliği.
                string id=yol.Split(':')[1];
                if (Karakter(id)) return ("p",id);
            }
            throw new ArgumentException("Geçersiz sohbet kanalı.");
        }

        public static bool Ulufe(string k)=>k=="ulufe" || (k.StartsWith("ulufe:",StringComparison.Ordinal) && Karakter(k.Substring(6)));
        public static bool OtagSayfasi(string k)=>k is "otag" or "otagSecim" or "hazine" || Ulufe(k);
        public static bool Otag(string k)=>OtagSayfasi(k) ||
            (k.StartsWith("kart:",StringComparison.Ordinal) && Oku(k)!=null);

        public static string Okundu(string k,int yeni) => yeni<=0?null:k switch {
            "bildirimler"=>"{\"type\":\"notif.read\"}",
            "haberler"=>"{\"type\":\"news.read\"}",
            _=>null
        };

        public static bool Siralama(string k)=>k=="siralama" || k?.StartsWith("siralama:",StringComparison.Ordinal)==true;

        static string SiraOku(string k)
        {
            var m=Regex.Match(k,@"\A(siralama|siraSec):(p|c):(now|d|w|m):(0|1)\z");
            if(!m.Success) throw new ArgumentException("Geçersiz sıralama seçimi.");
            if(m.Groups[1].Value=="siraSec") return null;
            string tur=m.Groups[2].Value, donem=m.Groups[3].Value;
            string halk=m.Groups[4].Value=="1"?"true":"false";
            if(donem=="now")
                return "{\"type\":\""+(tur=="p"?"rank.top":"clan.top")+"\",\"fac\":"+halk+"}";
            return "{\"type\":\"rank.period\",\"kind\":\""+tur+"\",\"per\":\""+donem+"\",\"fac\":"+halk+"}";
        }

        public static string Oku(string k)
        {
            if(k.StartsWith("siralama:",StringComparison.Ordinal) || k.StartsWith("siraSec:",StringComparison.Ordinal)) return SiraOku(k);
            if(k=="diyarAkisi") return "{\"type\":\"ann.feed\",\"since\":0}";
            if(OtagSayfasi(k)) return "{\"type\":\"realm.view\"}";
            if(k.StartsWith("ulufe:",StringComparison.Ordinal)) throw new ArgumentException("Geçersiz ulufe alıcısı.");
            if(k.StartsWith("klanKart:",StringComparison.Ordinal))
            {
                string id=k.Substring("klanKart:".Length);
                if(!Regex.IsMatch(id,@"\A[a-z0-9-]{1,32}\z")) throw new ArgumentException("Geçersiz klan kimliği.");
                return "{\"type\":\"clan.page\",\"id\":\""+id+"\"}";
            }
            if(k.StartsWith("k_uye:",StringComparison.Ordinal))
            {
                if(!Regex.IsMatch(k,@"\Ak_uye:([0-9]{1,15}|b[0-9]{1,4}|bot:[0-9]{1,10}:[0-9]{1,3}:[0-9]{1,3})\z"))
                    throw new ArgumentException("Geçersiz üye kimliği.");
                k="uyeler";
            }
            if(k.StartsWith("rapor:",StringComparison.Ordinal) || k.StartsWith("raporTur:",StringComparison.Ordinal) ||
                k.StartsWith("raporBirim:",StringComparison.Ordinal))
            {
                var m=Regex.Match(k,@"\A[^:]+:[0-9]{1,15}:([0-9]{1,15}:[0-9]|d:[0-9]{1,15}:[0-9a-z]{9,20})\z");
                if(!m.Success) throw new ArgumentException("Geçersiz savaş raporu.");
                return "{\"type\":\"report.get\",\"id\":\""+m.Groups[1].Value+"\"}";
            }
            if(k.StartsWith("kanDavasi:",StringComparison.Ordinal))
            {
                if(!Karakter(k.Substring("kanDavasi:".Length))) throw new ArgumentException("Geçersiz rakip.");
                k="kanDavasi";
            }
            if (k.StartsWith("kart:",StringComparison.Ordinal))
            {
                string id=k.Substring(5);
                if (!Karakter(id) && !Regex.IsMatch(id,@"\Abot:[0-9]+:[0-9]+:[0-9]+\z"))
                    throw new ArgumentException("Geçersiz kart kimliği.");
                return "{\"type\":\"player.card\",\"id\":\""+id+"\"}";
            }
            if (k.StartsWith("sohbet:",StringComparison.Ordinal))
            {
                var h=Hedef(k.Substring(7));
                string alici=h.alici==null ? "" : ",\"to\":\""+h.alici+"\"";
                return "{\"type\":\"chat.list\",\"ch\":\""+h.kanal+"\""+alici+"}";
            }
            string tur=k switch {
                "zaferAniti"=>"zafer.view",
                "monument" or "anitSampiyon" or "anitLider" or "anitKrallar"=>"monument.view",
                "ozel"=>"chat.convs","siralama"=>"rank.top","halkYarisi"=>"war.view",
                "diyarHarita" or "diyarDurum" or "diyarNufus"=>"realm.map",
                "haberler"=>"news.list","bildirimler"=>"notif.list","yakutKarti"=>"pay.view", "posta"=>"mail.list","arkadas"=>"friend.list","klan"=>"clan.search",
                "baskin" or "baskinSira" or "baskinOdul"=>"baskin.view",
                "akin" or "akinSira"=>"akin.view",
                "kanDavasi"=>"feud.list",
                "raporlar" or "savunmalar"=>"report.list",
                "sezon" or "sezonSira" or "sezonSon"=>"season.view",
                "arena"=>"arena.list","hisar"=>"hisar.view","nobet"=>"nobet.view","ilan"=>"market.list","benim"=>"market.mine",
                "k_hq" or "k_gorev" or "k_av" or "k_avSira" or "k_avSon" or "k_sancak" or "k_dukkan" or "k_hazine" or "uyeler"
                    or "k_yonetim" or "k_yetki" or "k_basvuru" or "k_duyuru" or "k_tanitim" or "k_tesis"
                    or "k_arma" or "k_armaKaynak" or "k_bagis" or "k_seviye" or "k_gunluk"=>"clan.view",
                _=>null
            };
            return tur==null ? null : "{\"type\":\""+tur+"\"}";
        }
    }
}
