using System;
using System.Text.RegularExpressions;

namespace Korant.Motor
{
    public static class ToplulukSorgusu
    {
        static bool Karakter(string id) => Regex.IsMatch(id,@"\A[0-9]{1,15}\z");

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

        public static string Oku(string k)
        {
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
                "ozel"=>"chat.convs","siralama"=>"rank.top",
                "posta"=>"mail.list","arkadas"=>"friend.list","klan"=>"clan.search",
                "baskin" or "baskinSira" or "baskinOdul"=>"baskin.view",
                "akin" or "akinSira"=>"akin.view",
                "kanDavasi"=>"feud.list",
                "raporlar" or "savunmalar"=>"report.list",
                "sezon" or "sezonSira" or "sezonSon"=>"season.view",
                "arena"=>"arena.list","hisar"=>"hisar.view","nobet"=>"nobet.view","ilan"=>"market.list","benim"=>"market.mine",
                "k_hq" or "k_gorev" or "k_av" or "k_sancak" or "k_dukkan" or "k_hazine" or "uyeler"
                    or "k_yonetim" or "k_yetki" or "k_basvuru"=>"clan.view",
                _=>null
            };
            return tur==null ? null : "{\"type\":\""+tur+"\"}";
        }
    }
}
