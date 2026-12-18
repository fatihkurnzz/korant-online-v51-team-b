using System;
using System.Globalization;
using System.Text.RegularExpressions;

namespace Korant.Motor
{
    public static class Sefer
    {
        // Yalnız görünüm tercihi saklanır. Kilit ve haklar her açılışta dünya kaydından okunur.
        public static string Anahtar(string halk,long olusturma,string ad) =>
            "dd_sefer_kademe_"+halk+"_"+(olusturma>0?olusturma.ToString(CultureInfo.InvariantCulture):ad);

        public static bool ZindanKarti(string yol) => yol is "rift" or "kule" or "seal";
        public static string ZindanDonusu(string kip) =>
            ZindanKarti(kip)?kip:kip=="depth"?"yerAlti":null;

        public static string Sorgu(string yol)
        {
            if(yol=="hizliAv") return "{\"type\":\"quick.info\"}";
            if(!yol.StartsWith("vs:",StringComparison.Ordinal)) return null;
            var m=Regex.Match(yol,@"\Avs:([0-9]):([1-9][0-9]?-[1-9][0-9]?)\z");
            if(!m.Success) throw new ArgumentException("Geçersiz sefer.");
            return "{\"type\":\"codex.stage\",\"stage\":\""+m.Groups[2].Value+"\",\"tier\":"+m.Groups[1].Value+"}";
        }
    }
}
