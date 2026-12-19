namespace Korant.Savas
{
    /// <summary>Kurulumdaki (setup) bir birim şablonu: görsel seçim ve önceden yükleme için. Kimlik, motorun addUnit sırasından.</summary>
    public sealed class BirimSablonu
    {
        public int Id { get; internal set; }
        /// <summary>'A' parti, 'B' dalga, 'N' anıt.</summary>
        public char Taraf { get; internal set; }
        /// <summary>-1: parti; 0..: dalga.</summary>
        public int Dalga { get; internal set; }
        public int Yuva { get; internal set; }
        public string Ad { get; internal set; }
        public bool KulKurdu { get; internal set; }
        /// <summary>Kahraman sınıfı (cls); yaratıkta null.</summary>
        public string Sinif { get; internal set; }
        /// <summary>Yaratık kimliği (mob); kahramanda null.</summary>
        public string Mob { get; internal set; }
        /// <summary>Şablon anahtarı (key; anıtta 'anit').</summary>
        public string Anahtar { get; internal set; }
        /// <summary>Uzmanlık yolu (specPath).</summary>
        public string Yol { get; internal set; }
        public bool Yashka { get; internal set; }
        public string Cinsiyet { get; internal set; }
        public string SilahTuru { get; internal set; }
        // wt savaş sınıfıdır. wty tek ve çift el ayrımını, wm görsel modeli taşır.
        public string SilahTipi { get; internal set; }
        public string SilahModeli { get; internal set; }
        public string SolSilahModeli { get; internal set; }
        public bool Kalkan { get; internal set; }
        public bool KendiKahramani(string halk, string sinif) =>
            Taraf == 'A' && !YapayZeka && Anahtar == "h0" && Kahraman &&
            !string.IsNullOrEmpty(halk) && Hizip == halk && Sinif == sinif;
        /// <summary>Kahramanın hizbi (faction: ocak / sancak); görünüm renkleri için. Yoksa null.</summary>
        public string Hizip { get; internal set; }
        /// <summary>Seviye (lvl); HUD için. Yoksa 0.</summary>
        public int Seviye { get; internal set; }
        public bool Boss { get; internal set; }
        public bool Kaptan { get; internal set; }
        public double CanMax { get; internal set; }
        public double MpMax { get; internal set; }
        /// <summary>skills[0]: temel saldırı.</summary>
        public string IlkBeceri { get; internal set; }
        public bool YapayZeka { get; internal set; }
        public string YoldasId { get; internal set; }

        // Salt okunur görünüş önizlemesi. Bir savaş veya motor hamlesi oluşturmaz.
        public static BirimSablonu Onizleme(string halk, string sinif, string cins, bool kalkan) =>
            new BirimSablonu
            {
                Taraf='A', Anahtar="h0", Hizip=halk, Sinif=sinif, Cinsiyet=cins, Kalkan=kalkan
            };

        public bool Kahraman => Sinif != null;
    }
}
