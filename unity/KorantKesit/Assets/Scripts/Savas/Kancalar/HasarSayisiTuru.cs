namespace Korant.Savas
{
    /// <summary>ISavasArayuzu.HasarSayisi'nin türü: arayüz rengi/boyutu seçer.</summary>
    public enum HasarSayisiTuru
    {
        Hasar,
        Kritik,
        /// <summary>Zayıflığa (unsur) isabet.</summary>
        Zayiflik,
        /// <summary>Silah efektinin ek vuruşu (dmg.efx).</summary>
        SilahEtkisi,
        /// <summary>Kalkanın emdiği miktar (dmg.abs).</summary>
        Emilen,
        /// <summary>Süren hasar (burn/bleed/poison tiki).</summary>
        Sureli,
        Sifa,
        Iksir,
        ManaYakma,
        /// <summary>Anıt onarımı.</summary>
        Onarim,
    }
}
