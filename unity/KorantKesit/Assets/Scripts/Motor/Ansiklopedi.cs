using System;
using System.Text.RegularExpressions;

namespace Korant.Motor
{
    public static class Ansiklopedi
    {
        public static bool Kartlar(string yol)=>yol!=null &&
            (yol.StartsWith("yaratiklar:",StringComparison.Ordinal) || yol.StartsWith("kitap",StringComparison.Ordinal));

        public static string Sorgu(string yol)
        {
            if(yol.StartsWith("kitapCanli:",StringComparison.Ordinal))
            {
                var m=Regex.Match(yol,@"\AkitapCanli:([a-z0-9_]{1,64})\z");
                if(!m.Success) throw new ArgumentException("Geçersiz yaratık.");
                return "{\"type\":\"codex.get\",\"mob\":\""+m.Groups[1].Value+"\"}";
            }
            if(yol.StartsWith("kitapEsya:",StringComparison.Ordinal))
            {
                var m=Regex.Match(yol,@"\AkitapEsya:([012]):([a-z0-9_:]{1,96})\z");
                if(!m.Success) throw new ArgumentException("Geçersiz eşya.");
                return "{\"type\":\"codex.item\",\"g\":"+m.Groups[1].Value+",\"b\":\""+m.Groups[2].Value+"\"}";
            }
            return null;
        }
    }
}
