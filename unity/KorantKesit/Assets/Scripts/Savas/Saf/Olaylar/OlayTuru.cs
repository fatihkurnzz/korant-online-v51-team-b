namespace Korant.Savas
{
    /// <summary>battle.js olaylarının `t` alanı (unity/tools/SAVAS_API.md §5) + oynatıcının kendi adım sonu kaydı.</summary>
    public enum OlayTuru
    {
        /// <summary>t:'wave' — dalga doğdu.</summary>
        Dalga,
        /// <summary>t:'turn' — birimin turu başladı (süren hasar tıkları, mana, öfke, sersemleme).</summary>
        Tur,
        /// <summary>t:'skill' — yetenek kullanıldı.</summary>
        Beceri,
        /// <summary>t:'pet' — Ahır yoldaşının destek hamlesi.</summary>
        Yoldas,
        /// <summary>t:'pot' — iksir içildi.</summary>
        Iksir,
        /// <summary>t:'lastStand' — son karşılık (tekli PvP).</summary>
        SonKarsilik,
        /// <summary>t:'bdw' — Sınır Anıtı kipi (k: rise | mend | round).</summary>
        Anit,
        /// <summary>t:'bannerPoint' — Sancak kipinde bir turun sonucu.</summary>
        SancakPuani,
        /// <summary>t:'end' — savaş bitti.</summary>
        Bitis,
        /// <summary>Motordan gelmez: her advance() sonundaki birim anlık görüntüsü (oynatıcı ekler).</summary>
        AdimSonu,
        /// <summary>Katı olmayan ayrıştırmada tanınmayan olay (katı kipte istisna).</summary>
        Bilinmeyen,
    }
}
