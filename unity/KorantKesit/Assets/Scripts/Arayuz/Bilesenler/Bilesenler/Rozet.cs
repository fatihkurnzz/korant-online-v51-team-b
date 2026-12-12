// Rozetler: çip (.chip, durum normal/iyi), nadirlik (g0/g1/g2), sayı (.badge). Liste çipi için BilesenOzel = "liste.cip"
// (durum normal/kilitli). Kesik köşeler clip-path polygon → KutuGrafik çokgeni.
using TMPro;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    public enum RozetTuru
    {
        Cip,
        Nadirlik,
        Sayi,
    }

    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Rozet")]
    public sealed class Rozet : IcerikliBilesen
    {
        [SerializeField] RozetTuru _tur;
        [SerializeField] GorselDurum _durum = GorselDurum.Normal;
        [Tooltip("Boş değilse tür yerine bu jeton bileşeni (ör. liste.cip).")]
        [SerializeField] string _bilesenOzel;
        [SerializeField] TMP_Text _metin;

        public string BilesenAdi
        {
            get
            {
                if (!string.IsNullOrEmpty(_bilesenOzel)) return _bilesenOzel;
                switch (_tur)
                {
                    case RozetTuru.Nadirlik: return "rozet.nadirlik";
                    case RozetTuru.Sayi: return "rozet.sayi";
                    default: return "rozet.cip";
                }
            }
        }

        public void Bagla(TMP_Text metin) => _metin = metin;

        public void Ayarla(RozetTuru tur, GorselDurum durum, string metin, string bilesenOzel = null)
        {
            _tur = tur;
            _durum = durum;
            _bilesenOzel = bilesenOzel;
            Metin(_metin, metin);
            Yenile();
        }

        /// <summary>Nadirlik derecesi (0..2) → g0/g1/g2.</summary>
        public static GorselDurum NadirlikDurumu(int derece) => derece <= 0 ? GorselDurum.G0 : derece == 1 ? GorselDurum.G1 : GorselDurum.G2;

        public GorselDurum Durum
        {
            get => _durum;
            set
            {
                _durum = value;
                Yenile();
            }
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            var s = KokCiz(tema, BilesenAdi, GorselDurumAdlari.JetonAdi(_durum), "kok");
            if (s == null) return;
            TemaUygulayici.Yazi(_metin, s.yazi, s.griTon, s.parlaklik, false);
            if (_metin != null) _metin.alignment = TextAlignmentOptions.Center;
            SonDuzen();
        }

        public override float preferredHeight => KokStili != null && float.IsNaN(KokStili.sabit.y) ? KokStili.boyut.y : base.preferredHeight;
    }
}
