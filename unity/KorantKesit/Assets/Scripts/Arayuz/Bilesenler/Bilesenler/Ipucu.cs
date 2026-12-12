// Web .hint: kesik köşeli koyu zemin, iç gölgeler, metin (ör. "Meydan: Seviye 20 olunca açılır.").
using TMPro;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/İpucu")]
    public sealed class Ipucu : IcerikliBilesen
    {
        [SerializeField] TMP_Text _metin;

        public void Bagla(TMP_Text metin) => _metin = metin;

        public string Metni
        {
            get => _metin != null ? _metin.text : null;
            set
            {
                Metin(_metin, value);
                SonDuzen();
            }
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            var s = KokCiz(tema, "ipucu", "normal", "kok");
            if (s == null) return;
            TemaUygulayici.Yazi(_metin, s.yazi, 0f, 1f);
            SonDuzen();
        }
    }
}
