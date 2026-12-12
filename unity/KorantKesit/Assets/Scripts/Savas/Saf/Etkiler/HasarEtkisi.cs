namespace Korant.Savas
{
    /// <summary>{ k:'dmg', u, amt, abs, crit, killed, hp, weak, cut?, combo?, mit?, el?, efx? }</summary>
    public sealed class HasarEtkisi : SavasEtkisi, ICanDegistiren
    {
        public HasarEtkisi() : base(EtkiTuru.Hasar) { }

        /// <summary>Kalkandan önceki hasar (amt).</summary>
        public double Miktar { get; internal set; }

        /// <summary>Kalkanın emdiği (abs).</summary>
        public double Emilen { get; internal set; }

        public bool Kritik { get; internal set; }
        public bool Oldu { get; internal set; }
        public double Can { get; internal set; }

        /// <summary>Hedefin zayıflığına isabet etti (weak).</summary>
        public bool Zayiflik { get; internal set; }

        /// <summary>cut: dirençle kesilen pay (yoksa 0).</summary>
        public double Kesinti { get; internal set; }

        public bool Kombo { get; internal set; }

        /// <summary>mit: savunma etkilerinin önlediği hasar (katkı kaydı; yoksa 0).</summary>
        public double Onlenen { get; internal set; }

        /// <summary>el: silah efektinin unsuru (ör. fire); yoksa null.</summary>
        public string Unsur { get; internal set; }

        /// <summary>efx: silah efektinin ek vuruşu.</summary>
        public bool SilahEtkisi { get; internal set; }
    }
}
