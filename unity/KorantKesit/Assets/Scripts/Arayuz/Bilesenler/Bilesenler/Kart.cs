// Web .k-card / .k-card2: dokuz dilim kart + başlık (b) + açıklama (span.mut).
using TMPro;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    public enum KartTuru
    {
        Kart,
        Kart2,
    }

    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Kart")]
    public sealed class Kart : IcerikliBilesen
    {
        [SerializeField] KartTuru _tur;
        [SerializeField] TMP_Text _baslik;
        [SerializeField] TMP_Text _aciklama;

        public string BilesenAdi => _tur == KartTuru.Kart2 ? "kart2" : "kart";

        public KartTuru Tur
        {
            get => _tur;
            set
            {
                _tur = value;
                Yenile();
            }
        }

        public void Bagla(TMP_Text baslik, TMP_Text aciklama)
        {
            _baslik = baslik;
            _aciklama = aciklama;
        }

        public void Ayarla(string baslik, string aciklama)
        {
            Metin(_baslik, baslik);
            Metin(_aciklama, aciklama);
            SonDuzen();
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            var s = KokCiz(tema, BilesenAdi, "normal", "kart");
            if (s == null) return;
            TemaUygulayici.Yazi(_baslik, tema.Bul(BilesenAdi, "normal", "baslik")?.yazi ?? s.yazi, 0f, 1f);
            TemaUygulayici.Yazi(_aciklama, tema.Bul(BilesenAdi, "normal", "aciklama")?.yazi ?? s.yazi, 0f, 1f);
            SonDuzen();
        }
    }
}
