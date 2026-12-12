namespace Korant.Savas
{
    /// <summary>
    /// IEfektOynatici.Oynat'a giden fx türü sözlüğü (tam liste ve anlamları: unity/tools/SAVAS_CEKIRDEK.md). Önekli olanlar
    /// "önek + motor adı" biçimindedir: "st:burn", "hazirlik:ates9". Anahtarlar adım başına bir kez üretilir ve önbelleğe alınır.
    /// </summary>
    public static class EfektAnahtarlari
    {
        public const string Hasar = "dmg";
        public const string HasarKritik = "dmg.kritik";
        public const string HasarZayiflik = "dmg.zayif";
        public const string Himaye = "guard";
        public const string Sifa = "heal";
        public const string Dirilis = "revive";
        public const string Sokme = "strip";
        public const string Arindirma = "cleanse";
        public const string Patlatma = "det";
        public const string ManaYakma = "mpBurn";
        public const string SiraItme = "tm";
        public const string Evre = "phase";
        public const string Olum = "olum";
        public const string Giris = "giris";
        public const string Sira = "sira";
        public const string Ofke = "ofke";
        public const string SonKarsilik = "sonkarsilik";
        public const string AnitDirilis = "anit:rise";
        public const string AnitOnarim = "anit:mend";
        public const string AnitRaunt = "anit:round";
        public const string Sancak = "sancak";
        public const string Zafer = "zafer";

        /// <summary>Beceri hazırlığı (saldıranın elinde): "hazirlik:&lt;beceriId&gt;".</summary>
        public const string OnekHazirlik = "hazirlik:";
        /// <summary>Vuruş anı (saldırandan hedefe; mermi/çarpma): "vurus:&lt;beceriId&gt;". Dönen süre etkileri geciktirir.</summary>
        public const string OnekVurus = "vurus:";
        /// <summary>Yoldaş hamlesi: "yoldas:&lt;kind&gt;".</summary>
        public const string OnekYoldas = "yoldas:";
        /// <summary>Silah efekti ek vuruşu: "dmg.efx:&lt;el&gt;".</summary>
        public const string OnekSilahEtkisi = "dmg.efx:";
        public const string OnekDurum = "st:";
        public const string OnekDirenc = "resist:";
        public const string OnekSakinma = "ward:";
        public const string OnekYoldasEtkisi = "pet:";
        public const string OnekTik = "tick:";
        public const string OnekAtlama = "skip:";
        public const string OnekIksir = "pot:";
    }
}
