// Web .btn karşılığı: 5 tür (ikincil, birincil, onay, tehlike, küçük) × normal / basılı / devre dışı.
// Ayrıca aynı yapıdaki "liste.dugme", "liste.dugme_onay", "pencere.kapat", "modal.kapat" jeton bileşenleri (BilesenOzel).
// Hiyerarşi (BilesenUretici kurar):
//   Dugme (bu; Button alt sınıfı, DugmeKomutu, ILayoutElement)
//     DokunmaAlani (görünmez, ≥ 88 birim; targetGraphic)
//     Gorsel (ParcaGorseli; ebeveyni doldurur → basılı ötelemesi 2 birim aşağı burada)
//       _Dilim / _Sprite… (tema katmanları)
//       Etiket (TMP)
// Basılı: translateY(1px) = 2 birim + brightness(1.2); devre dışı: grayscale(.8) brightness(.7) — jetondan, ortak malzeme.
using System;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    public enum DugmeTuru
    {
        Ikincil,
        Birincil,
        Onay,
        Tehlike,
        Kucuk,
    }

    /// <summary>Vitrin/önizleme için durumu sabitler (web vitrinindeki forcePseudoState :active).</summary>
    public enum ZorlaDurum
    {
        Yok,
        Basili,
    }

    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Düğme")]
    public class Dugme : Button, ILayoutElement
    {
        [SerializeField] DugmeTuru _tur = DugmeTuru.Ikincil;
        [Tooltip("Boş değilse tür yerine bu jeton bileşeni (ör. liste.dugme, liste.dugme_onay, pencere.kapat, modal.kapat).")]
        [SerializeField] string _bilesenOzel;
        [SerializeField] ParcaGorseli _gorsel;
        [SerializeField] TMP_Text _etiket;
        [SerializeField] DokunmaAlani _dokunma;
        [SerializeField] ZorlaDurum _zorla;
        [Tooltip("Boşsa üst nesnelerdeki TemaYoneticisi'nin etkin teması.")]
        [SerializeField] TemaVarligi _sabitTema;

        TemaYoneticisi _yonetici;
        GorselDurum _durum = GorselDurum.Normal;

        public DugmeTuru Tur
        {
            get => _tur;
            set
            {
                _tur = value;
                Ciz();
            }
        }

        public string BilesenOzel
        {
            get => _bilesenOzel;
            set
            {
                _bilesenOzel = value;
                Ciz();
            }
        }

        public ZorlaDurum Zorla
        {
            get => _zorla;
            set
            {
                _zorla = value;
                Ciz();
            }
        }

        public TemaVarligi SabitTema
        {
            get => _sabitTema;
            set
            {
                _sabitTema = value;
                Ciz();
            }
        }

        public string Etiket
        {
            get => _etiket != null ? _etiket.text : null;
            set
            {
                if (_etiket == null) return;
                _etiket.text = value;
                _etiket.gameObject.SetActive(!string.IsNullOrEmpty(value));
                LayoutRebuilder.MarkLayoutForRebuild((RectTransform)transform);
            }
        }

        public GorselDurum GorselDurum => _durum;
        public TemaVarligi Tema => _sabitTema != null ? _sabitTema : _yonetici != null ? _yonetici.Etkin : null;

        /// <summary>Jeton bileşen adı: dugme.ikincil … ya da BilesenOzel.</summary>
        public string BilesenAdi => !string.IsNullOrEmpty(_bilesenOzel) ? _bilesenOzel : JetonAdi(_tur);

        public static string JetonAdi(DugmeTuru t)
        {
            switch (t)
            {
                case DugmeTuru.Birincil: return "dugme.birincil";
                case DugmeTuru.Onay: return "dugme.onay";
                case DugmeTuru.Tehlike: return "dugme.tehlike";
                case DugmeTuru.Kucuk: return "dugme.kucuk";
                default: return "dugme.ikincil";
            }
        }

        /// <summary>BilesenUretici kurulum bağlantıları.</summary>
        public void Bagla(ParcaGorseli gorsel, TMP_Text etiket, DokunmaAlani dokunma)
        {
            _gorsel = gorsel;
            _etiket = etiket;
            _dokunma = dokunma;
            targetGraphic = dokunma;
            transition = Transition.None;
        }

        protected override void OnEnable()
        {
            base.OnEnable();
            if (_sabitTema == null)
            {
                _yonetici = TemaYoneticisi.Bul(this);
                if (_yonetici != null) _yonetici.Degisti += TemaDegisti;
            }

            Ciz();
        }

        protected override void OnDisable()
        {
            if (_yonetici != null) _yonetici.Degisti -= TemaDegisti;
            _yonetici = null;
            base.OnDisable();
        }

        void TemaDegisti(TemaVarligi _) => Ciz();

        protected override void DoStateTransition(SelectionState state, bool instant)
        {
            // Transition.None: renk/sprite geçişi yok; durum CSS jetonundan çizilir
            GorselDurum d;
            if (state == SelectionState.Disabled) d = GorselDurum.DevreDisi;
            else if (state == SelectionState.Pressed || _zorla == ZorlaDurum.Basili) d = GorselDurum.Basili;
            else d = GorselDurum.Normal;
            if (d == _durum && TemaUygulandi) return;
            _durum = d;
            Ciz();
        }

        bool TemaUygulandi => _gorsel != null && _gorsel.Stil != null;

        /// <summary>Etkin tema + durumla yeniden çizer.</summary>
        public void Ciz()
        {
            var tema = Tema;
            if (tema == null || _gorsel == null) return;
            if (!interactable) _durum = GorselDurum.DevreDisi;
            else if (_zorla == ZorlaDurum.Basili) _durum = GorselDurum.Basili;
            var stil = tema.Bul(BilesenAdi, _durum, "kok");
            _gorsel.Uygula(tema, stil);
            if (stil == null) return;
            if (_etiket != null)
            {
                TemaUygulayici.Yazi(_etiket, stil.yazi, stil.griTon, stil.parlaklik);
                // etiket: kenarlık + dolgu içinde, dikeyde ortalı (CSS: border-image-width + padding)
                var rt = _etiket.rectTransform;
                TemaUygulayici.Doldur(rt, new Vector2(Ic(stil, 3), 0f), new Vector2(-Ic(stil, 1), 0f));
            }

            _gorsel.SonrayiEnUsteAl();
            if (_dokunma != null)
            {
                _dokunma.EnAz = tema.DokunmaEnAz;
                _dokunma.transform.SetAsFirstSibling();
            }

            LayoutRebuilder.MarkLayoutForRebuild((RectTransform)transform);
        }

        /// <summary>Yatay iç boşluk: kenarlık genişliği + padding (birim).</summary>
        static float Ic(ParcaStili s, int kenar)
        {
            float k = s.kenarlikGenisligi[kenar], d = s.dolgu[kenar];
            return (float.IsNaN(k) ? 0f : k) + (float.IsNaN(d) ? 0f : d);
        }

        protected override void OnRectTransformDimensionsChange()
        {
            base.OnRectTransformDimensionsChange();
            if (_dokunma != null) _dokunma.Ayarla();
        }

#if UNITY_EDITOR
        protected override void OnValidate()
        {
            base.OnValidate();
            if (isActiveAndEnabled) Ciz();
        }
#endif

        // ---------------- ILayoutElement: tercih boyutu = etiket + kenarlık + dolgu; en az jeton min-width/min-height

        ParcaStili NormalStil => Tema?.Bul(BilesenAdi, GorselDurum.Normal, "kok");

        public void CalculateLayoutInputHorizontal() { }

        public void CalculateLayoutInputVertical() { }

        public float minWidth => ParcaStili.Ya(NormalStil?.enAz.x ?? float.NaN, -1f);
        public float minHeight => ParcaStili.Ya(NormalStil?.enAz.y ?? float.NaN, -1f);

        public float preferredWidth
        {
            get
            {
                var s = NormalStil;
                if (s == null) return -1f;
                if (!float.IsNaN(s.sabit.x)) return s.sabit.x;
                float metin = _etiket != null && _etiket.gameObject.activeSelf ? _etiket.preferredWidth : 0f;
                return Mathf.Max(minWidth, metin + Ic(s, 1) + Ic(s, 3));
            }
        }

        public float preferredHeight
        {
            get
            {
                var s = NormalStil;
                if (s == null) return -1f;
                if (!float.IsNaN(s.sabit.y)) return s.sabit.y;
                return Mathf.Max(minHeight, s.boyut.y);
            }
        }

        public float flexibleWidth => -1f;
        public float flexibleHeight => -1f;
        public int layoutPriority => 1;
    }
}
