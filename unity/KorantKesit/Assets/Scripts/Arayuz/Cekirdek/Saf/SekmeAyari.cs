namespace Korant.Arayuz
{
    /// <summary>Pencere sekmesi; web openWin cfg.tabs öğesi {id, label, small, icon, off, dot}.</summary>
    public sealed class SekmeAyari
    {
        public SekmeAyari(string id, string etiket)
        {
            Id = id;
            Etiket = etiket;
        }

        /// <summary>web id</summary>
        public string Id { get; set; }
        /// <summary>web label (yerelleştirme anahtarı olarak Türkçe metin)</summary>
        public string Etiket { get; set; }
        /// <summary>web small: etiketin altındaki küçük yazı</summary>
        public string Kucuk { get; set; }
        /// <summary>web icon: simge türü (atlas sprite adı)</summary>
        public string Ikon { get; set; }
        /// <summary>web off: devre dışı sekme</summary>
        public bool Kapali { get; set; }
        /// <summary>web dot: bekleyen iş noktası</summary>
        public bool Nokta { get; set; }
    }
}
