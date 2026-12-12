// Web eşikleri oyun-son/js/orient.js measure() içindedir ve CSS pikseliyle yazılmıştır:
//   .short  : view.h <= 480                (telefon yüksekliği: sıkı yerleşim)
//   .narrow : view.w <  760                (dar telefon, 667×375 sınıfı)
//   .tiny   : view.h - güvenli pay < 358   (çok basık ekran: güvenli alan düşüldükten sonra kalan yükseklik)
// Unity tuvalinde 1 CSS px = 2 birim (referans 1760×812 = web 880×406 × 2; GECIS_REHBERI "Tuval ve ölçek").
namespace Korant.Arayuz
{
    public readonly struct YerlesimEsikleri
    {
        public const float CssPikselBasinaBirim = 2f;

        /// <summary>Mantıksal genişlik bundan küçükse Dar (web .narrow: 760 px).</summary>
        public readonly float DarGenislik;
        /// <summary>Mantıksal yükseklik bu değer ya da altındaysa Kisa (web .short: 480 px).</summary>
        public readonly float KisaYukseklik;
        /// <summary>Güvenli alan payı düşülmüş yükseklik bundan küçükse CokDar (web .tiny: 358 px).</summary>
        public readonly float CokDarSerbestYukseklik;

        public YerlesimEsikleri(float darGenislik, float kisaYukseklik, float cokDarSerbestYukseklik)
        {
            DarGenislik = darGenislik;
            KisaYukseklik = kisaYukseklik;
            CokDarSerbestYukseklik = cokDarSerbestYukseklik;
        }

        /// <summary>Web eşiklerinin birebir çevirisi: 760 px → 1520, 480 px → 960, 358 px → 716 birim.</summary>
        public static YerlesimEsikleri Web => new YerlesimEsikleri(760 * CssPikselBasinaBirim, 480 * CssPikselBasinaBirim, 358 * CssPikselBasinaBirim);
    }
}
