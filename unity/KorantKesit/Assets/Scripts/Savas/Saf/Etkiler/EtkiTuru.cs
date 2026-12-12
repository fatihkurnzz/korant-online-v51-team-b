namespace Korant.Savas
{
    /// <summary>fx[] öğelerinin `k` alanı (unity/tools/SAVAS_API.md §5).</summary>
    public enum EtkiTuru
    {
        /// <summary>k:'dmg'</summary>
        Hasar,
        /// <summary>k:'guard' — himaye eden, korunan adına hasar aldı.</summary>
        Himaye,
        /// <summary>k:'heal'</summary>
        Sifa,
        /// <summary>k:'revive'</summary>
        Dirilis,
        /// <summary>k:'st' — durum eklendi/yenilendi.</summary>
        Durum,
        /// <summary>k:'resist' — durum tutmadı.</summary>
        Direnc,
        /// <summary>k:'ward' — Sakınma zararlı etkiyi savuşturdu.</summary>
        Sakinma,
        /// <summary>k:'strip' — güçlendirmeler söküldü.</summary>
        Sokme,
        /// <summary>k:'cleanse' — zararlılar temizlendi.</summary>
        Arindirma,
        /// <summary>k:'det' — süren hasar patlatıldı.</summary>
        Patlatma,
        /// <summary>k:'mpBurn'</summary>
        ManaYakma,
        /// <summary>k:'tm' — sıra çubuğu itildi.</summary>
        SiraItme,
        /// <summary>k:'phase' — boss evresi.</summary>
        Evre,
        /// <summary>k:'pet' — yoldaşın saldırı artışı/azalışı.</summary>
        Yoldas,
        /// <summary>Katı olmayan ayrıştırmada tanınmayan etki.</summary>
        Bilinmeyen,
    }
}
