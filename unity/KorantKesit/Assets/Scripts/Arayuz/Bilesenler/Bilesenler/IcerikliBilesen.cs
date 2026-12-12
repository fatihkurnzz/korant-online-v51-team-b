// Ortak taban: Gorsel (ParcaGorseli, ebeveyni doldurur, yerleşime katılmaz) + Icerik (yerleşim grubu; CSS padding + kenarlık).
// Tercih boyutu içerikten (LayoutUtility) gelir; en az boyut jetondan (min-width / min-height).
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    public abstract class IcerikliBilesen : TemaliBilesen, ILayoutElement
    {
        [SerializeField] protected ParcaGorseli _gorsel;
        [SerializeField] protected RectTransform _icerik;

        protected ParcaStili KokStili { get; private set; }

        public ParcaGorseli Gorsel => _gorsel;
        public RectTransform Icerik => _icerik;

        public void Bagla(ParcaGorseli gorsel, RectTransform icerik)
        {
            _gorsel = gorsel;
            _icerik = icerik;
        }

        /// <summary>Kök parçayı çizer, içerik boşluğunu (padding + kenarlık) uygular.</summary>
        protected ParcaStili KokCiz(TemaVarligi tema, string bilesen, string durum, string parca)
        {
            var s = tema.Bul(bilesen, durum, parca);
            KokStili = s;
            if (_gorsel != null) _gorsel.Uygula(tema, s);
            if (s != null && _icerik != null && _icerik.TryGetComponent<HorizontalOrVerticalLayoutGroup>(out var grup))
                grup.padding = IcBosluk(s);
            return s;
        }

        /// <summary>CSS padding + border-width (border-image alanı içerikten düşülür).</summary>
        public static RectOffset IcBosluk(ParcaStili s)
        {
            int K(int i) => Mathf.RoundToInt(ParcaStili.Ya(s.kenarlikGenisligi[i], 0f) + ParcaStili.Ya(s.dolgu[i], 0f));
            return new RectOffset(K(3), K(1), K(0), K(2));
        }

        protected static void Metin(TMP_Text t, string metin)
        {
            if (t == null) return;
            t.text = metin;
            t.gameObject.SetActive(!string.IsNullOrEmpty(metin));
        }

        protected void SonDuzen()
        {
            if (_gorsel != null) _gorsel.SonrayiEnUsteAl();
            LayoutRebuilder.MarkLayoutForRebuild((RectTransform)transform);
        }

        public virtual void CalculateLayoutInputHorizontal() { }

        public virtual void CalculateLayoutInputVertical() { }

        public virtual float minWidth => KokStili == null ? -1f : ParcaStili.Ya(KokStili.enAz.x, -1f);
        public virtual float minHeight => KokStili == null ? -1f : ParcaStili.Ya(KokStili.enAz.y, -1f);

        public virtual float preferredWidth =>
            KokStili != null && !float.IsNaN(KokStili.sabit.x) ? KokStili.sabit.x : _icerik != null ? LayoutUtility.GetPreferredWidth(_icerik) : -1f;

        public virtual float preferredHeight =>
            KokStili != null && !float.IsNaN(KokStili.sabit.y) ? KokStili.sabit.y : _icerik != null ? LayoutUtility.GetPreferredHeight(_icerik) : -1f;

        public virtual float flexibleWidth => -1f;
        public virtual float flexibleHeight => -1f;
        public virtual int layoutPriority => 1;
    }
}
