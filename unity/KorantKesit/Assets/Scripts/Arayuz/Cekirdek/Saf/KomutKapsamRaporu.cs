using System.Collections.Generic;
using System.Globalization;

namespace Korant.Arayuz
{
    /// <summary>Web ACT adlarından kaçının Unity komut tablosunda kayıtlı olduğu. Bir rapordur, başarısızlık ölçütü değildir.</summary>
    public sealed class KomutKapsamRaporu
    {
        public KomutKapsamRaporu(int webToplam, List<string> kayitli, List<string> eksik, List<string> yalnizUnity)
        {
            WebToplam = webToplam;
            Kayitli = kayitli;
            Eksik = eksik;
            YalnizUnity = yalnizUnity;
        }

        /// <summary>act_listesi.json'daki benzersiz ACT adı sayısı.</summary>
        public int WebToplam { get; }
        /// <summary>Web'de olan ve Unity'de kayıtlı adlar (sıralı).</summary>
        public List<string> Kayitli { get; }
        /// <summary>Web'de olup Unity'de kayıtlı olmayan adlar (sıralı).</summary>
        public List<string> Eksik { get; }
        /// <summary>Unity'de kayıtlı olup web listesinde olmayan adlar (yazım hatası ya da Unity'ye özgü komut).</summary>
        public List<string> YalnizUnity { get; }

        public double Oran => WebToplam == 0 ? 0 : (double)Kayitli.Count / WebToplam;

        public override string ToString()
        {
            return string.Format(CultureInfo.InvariantCulture, "ACT kapsamı: {0}/{1} kayıtlı (%{2:0.0}), {3} eksik, {4} yalnız Unity'de",
                Kayitli.Count, WebToplam, Oran * 100, Eksik.Count, YalnizUnity.Count);
        }
    }
}
