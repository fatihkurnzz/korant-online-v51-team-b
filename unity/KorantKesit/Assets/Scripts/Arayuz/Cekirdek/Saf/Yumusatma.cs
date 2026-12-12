namespace Korant.Arayuz
{
    /// <summary>
    /// Hazır geçiş eğrileri: CSS anahtar sözcükleri ve web CSS'inde (oyun-son/css) en çok kullanılan cubic-bezier değerleri.
    /// Değerler KubikBezier.Al içinde; sayılar CSS'teki yazımla aynıdır.
    /// </summary>
    public enum Yumusatma
    {
        /// <summary>linear</summary>
        Dogrusal,
        /// <summary>ease = cubic-bezier(.25,.1,.25,1)</summary>
        Ease,
        /// <summary>ease-in = cubic-bezier(.42,0,1,1)</summary>
        EaseIn,
        /// <summary>ease-out = cubic-bezier(0,0,.58,1)</summary>
        EaseOut,
        /// <summary>ease-in-out = cubic-bezier(.42,0,.58,1)</summary>
        EaseInOut,
        /// <summary>cubic-bezier(.2,.8,.2,1) — web'de en sık eğri (36 yer; modal açılışı p33-acil 200 ms).</summary>
        HizliCikis,
        /// <summary>cubic-bezier(.2,.7,.3,1)</summary>
        YumusakCikis,
        /// <summary>cubic-bezier(.2,1.2,.4,1) — hafif taşan (overshoot) çıkış.</summary>
        Firlama,
        /// <summary>cubic-bezier(.2,1.4,.4,1) — belirgin taşan çıkış (rozet, ödül).</summary>
        GucluFirlama,
        /// <summary>cubic-bezier(.2,.9,.3,1.2) — sona doğru taşıp geri dönen.</summary>
        Sekme,
        /// <summary>cubic-bezier(.55,0,.35,1) — simetrik yavaş başlayıp yavaş biten.</summary>
        GirisCikis,
    }
}
