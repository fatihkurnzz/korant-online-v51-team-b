using System;

namespace Korant.Savas.Efekt
{
    /// <summary>
    /// efekt_eslemesi.json'daki metin değerleri → sıra. Sıralar EfektTanimi.cs'teki enum'larla (EfektAni, EfektYeri, EfektNoktasi,
    /// ParcacikBicimi, MermiTuru) aynıdır; editör sırayı enum'a çevirir, net8 testi her değerin tanındığını denetler.
    /// </summary>
    public static class EfektSozlugu
    {
        public static readonly string[] Anlar = { "baslangic", "varis" };
        public static readonly string[] Yerler = { "hedef", "kaynak", "merkez" };
        public static readonly string[] Noktalar = { "cagri", "ayak", "gogus", "bas", "sagel", "solel", "silah" };
        public static readonly string[] Bicimler = { "kivilcim", "patlama", "halka", "yukselen", "dusen", "toz", "aura", "icecekim", "yorunge" };
        public static readonly string[] Mermiler = { "yok", "top", "ok", "gokten" };

        /// <summary>Değerin sırası; boş ya da null → 0 (varsayılan), tanınmayan → -1.</summary>
        public static int Sira(string[] tablo, string deger)
        {
            if (string.IsNullOrEmpty(deger)) return 0;
            for (int i = 0; i < tablo.Length; i++)
                if (string.Equals(tablo[i], deger, StringComparison.Ordinal)) return i;
            return -1;
        }
    }
}
