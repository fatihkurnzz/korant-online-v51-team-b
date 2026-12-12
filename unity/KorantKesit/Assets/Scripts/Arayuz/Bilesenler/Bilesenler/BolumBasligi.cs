// Web h3 bölüm başlığı: Cinzel metin, alt çizgi sprite'ı (background 100% 5px) ve sağda esnek süs çizgisi (::after,
// flex öğesi: metnin sağından içerik sonuna, 5px yükseklik, dikeyde ortalı; jeton yalnız yükseklik/en az genişlik ölçtü —
// "flex: 1" varsayımı web görüntüsünde (unity/kabul/web/pencere_*.png) gözle kontrol edildi).
using TMPro;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Bölüm Başlığı")]
    public sealed class BolumBasligi : IcerikliBilesen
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

        protected override void OnEnable()
        {
            if (_gorsel != null) _gorsel.SozdeYerlestirici = SozdeYerlestir;
            base.OnEnable();
        }

        protected override void TemaUygula(TemaVarligi tema)
        {
            if (_gorsel != null) _gorsel.SozdeYerlestirici = SozdeYerlestir;
            var s = KokCiz(tema, "baslik.bolum", "normal", "kok");
            if (s == null) return;
            TemaUygulayici.Yazi(_metin, s.yazi, 0f, 1f);
            SonDuzen();
        }

        bool SozdeYerlestir(RectTransform rt, ParcaStili sozde)
        {
            if (_metin == null || KokStili == null || rt.name != "_Sonra") return false;
            var kap = ((RectTransform)rt.parent).rect;
            float sol = ParcaStili.Ya(KokStili.dolgu.w, 0f) + _metin.preferredWidth;
            float sag = ParcaStili.Ya(KokStili.dolgu.y, 0f);
            float ust = ParcaStili.Ya(KokStili.dolgu.x, 0f), alt = ParcaStili.Ya(KokStili.dolgu.z, 0f);
            float yuk = ParcaStili.Ya(sozde.sabit.y, sozde.boyut.y);
            float g = Mathf.Max(ParcaStili.Ya(sozde.enAz.x, 0f), kap.width - sol - sag);
            rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(0f, 1f);
            rt.anchoredPosition = new Vector2(sol, -(ust + (kap.height - ust - alt - yuk) / 2f));
            rt.sizeDelta = new Vector2(g, yuk);
            return true;
        }
    }
}
