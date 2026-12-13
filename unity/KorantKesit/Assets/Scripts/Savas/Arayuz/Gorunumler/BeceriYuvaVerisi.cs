// Alt HUD: beceri çubuğu (#skills: temel + 5 yuva + 2 iksir), bilgi satırı (#bwho), kontrol düğmeleri
// (#bctl çıkış, #bctl2 hız / Oto İksir / Otomatik). Işın hedefi yalnız düğmelerde (DokunmaAlani); geri kalan
// grafiklerde raycastTarget kapalı (üretici + TemaUygulayici).
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    /// <summary>Bir yuvanın gösterim verisi (oyuncu sırası gelince SavasArayuzu doldurur).</summary>
    public struct BeceriYuvaVerisi
    {
        public string Id, Ad;
        public int MpBedeli, Bekleme, KilitSeviye;
        public bool Bos, Kilitli, Kullanilabilir;
        public Sprite Ikon;
    }
}
