// Genel tema paneli: tek bir jeton parçası (dokuz dilim çerçeve, CSS kutusu, sprite katmanları, sözde öğeler) +
// isteğe bağlı metin (aynı parçanın yazı stili). Örn. "pencere@normal.cerceve", "pencere.sayfa@normal.kok",
// "modal@normal.kutu", "pencere.baslik@normal.yazi", "pencere.kaynak@normal.hap".
using TMPro;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Panel")]
    public class Panel : IcerikliBilesen
    {
        [Tooltip("bilesen@durum.parca")]
        [SerializeField] string _anahtar;
        [SerializeField] TMP_Text _metin;

        public string Anahtar
        {
            get => _anahtar;
            set
            {
                _anahtar = value;
                Yenile();
            }
        }

        public TMP_Text MetinAlani
        {
            get => _metin;
            set => _metin = value;
        }

        public string Metni
        {
            get => _metin != null ? _metin.text : null;
            set => Metin(_metin, value);
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            var (b, d, p) = Coz(_anahtar);
            var s = KokCiz(tema, b, d, p);
            if (s != null && _metin != null) TemaUygulayici.Yazi(_metin, s.yazi, s.griTon, s.parlaklik);
            SonDuzen();
        }

        /// <summary>"bilesen@durum.parca" → parçalar (bileşen adında nokta olabilir: ilk '@' ve ondan sonraki ilk '.').</summary>
        public static (string bilesen, string durum, string parca) Coz(string anahtar)
        {
            if (string.IsNullOrEmpty(anahtar)) return (null, null, null);
            int at = anahtar.IndexOf('@');
            int nokta = at < 0 ? -1 : anahtar.IndexOf('.', at);
            if (at < 0 || nokta < 0) return (anahtar, "normal", "kok");
            return (anahtar.Substring(0, at), anahtar.Substring(at + 1, nokta - at - 1), anahtar.Substring(nokta + 1));
        }
    }
}
