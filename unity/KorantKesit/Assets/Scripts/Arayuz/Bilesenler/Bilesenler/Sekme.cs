// Web nav.tabs > button karşılığı: normal / seçili (.on, ayrı sprite) / basılı (translateX(1px) = 2 birim) /
// kilitli (disabled + opacity .5, grayscale(.7) brightness(.8)). Tıklama DugmeKomutu "tab" (arg = sekme id) ile
// EkranYoneticisi.SekmeSec → Pencere.SekmeSec yoluna gider.
// Hiyerarşi: Sekme (bu) → DokunmaAlani, Gorsel (ParcaGorseli "sekme@durum.dugme") → Icerik (yatay yerleşim) →
//   Ikon (ParcaGorseli "sekme@durum.ikon" + Simge), Metinler (Etiket, AltYazi).
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz.Bilesenler
{
    [ExecuteAlways]
    [AddComponentMenu("Korant/UI/Sekme")]
    public class Sekme : Button, ILayoutElement
    {
        public const string BilesenAdi = "sekme";

        [SerializeField] ParcaGorseli _gorsel;
        [SerializeField] RectTransform _icerik;
        [SerializeField] ParcaGorseli _ikon;
        [SerializeField] Image _simge;
        [SerializeField] TMP_Text _etiket;
        [SerializeField] TMP_Text _altYazi;
        [SerializeField] DokunmaAlani _dokunma;
        [SerializeField] DugmeKomutu _komut;
        [SerializeField] bool _secili;
        [SerializeField] bool _kilitli;
        [SerializeField] ZorlaDurum _zorla;
        [SerializeField] TemaVarligi _sabitTema;

        TemaYoneticisi _yonetici;
        GorselDurum _durum = GorselDurum.Normal;
        bool _cizildi;

        public string Id => _komut != null ? _komut.Arg : null;
        public GorselDurum GorselDurum => _durum;
        public TemaVarligi Tema => _sabitTema != null ? _sabitTema : _yonetici != null ? _yonetici.Etkin : null;

        public TemaVarligi SabitTema
        {
            get => _sabitTema;
            set
            {
                _sabitTema = value;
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

        public void Bagla(ParcaGorseli gorsel, RectTransform icerik, ParcaGorseli ikon, Image simge, TMP_Text etiket, TMP_Text altYazi,
            DokunmaAlani dokunma, DugmeKomutu komut)
        {
            _gorsel = gorsel;
            _icerik = icerik;
            _ikon = ikon;
            _simge = simge;
            _etiket = etiket;
            _altYazi = altYazi;
            _dokunma = dokunma;
            _komut = komut;
            targetGraphic = dokunma;
            transition = Transition.None;
        }

        /// <summary>PencereAyari.Sekmeler öğesinden doldurur. Simge (SekmeAyari.Ikon) SVG kaynağı aktarılmadı: yer tutucu.</summary>
        public void Ayarla(SekmeAyari s, bool secili)
        {
            if (_komut != null)
            {
                _komut.Komut = CekirdekKomutlari.Sekme;
                _komut.Arg = s.Id;
            }

            if (_etiket != null) _etiket.text = s.Etiket;
            if (_altYazi != null)
            {
                _altYazi.text = s.Kucuk;
                _altYazi.gameObject.SetActive(!string.IsNullOrEmpty(s.Kucuk));
            }

            if (_ikon != null) _ikon.gameObject.SetActive(!string.IsNullOrEmpty(s.Ikon));
            _secili = secili;
            _kilitli = s.Kapali;
            interactable = !s.Kapali;
            Ciz();
        }

        public bool Secili
        {
            get => _secili;
            set
            {
                _secili = value;
                Ciz();
            }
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
            var d = DurumHesapla(state == SelectionState.Pressed);
            if (d == _durum && _cizildi) return;
            Ciz();
        }

        GorselDurum DurumHesapla(bool basili)
        {
            if (_kilitli || !interactable) return GorselDurum.Kilitli;
            if (_secili) return GorselDurum.Secili;
            return basili || _zorla == ZorlaDurum.Basili ? GorselDurum.Basili : GorselDurum.Normal;
        }

        public void Ciz()
        {
            var tema = Tema;
            if (tema == null || _gorsel == null) return;
            _durum = DurumHesapla(currentSelectionState == SelectionState.Pressed);
            var stil = tema.Bul(BilesenAdi, _durum, "dugme");
            _gorsel.Uygula(tema, stil);
            _cizildi = stil != null;
            if (stil == null) return;
            if (_icerik != null)
            {
                // içerik: kenarlık içi + dolgu; öteleme Gorsel'de olduğundan içerik de birlikte kayar
                var le = _icerik.GetComponent<HorizontalOrVerticalLayoutGroup>();
                if (le != null) le.padding = IcBosluk(stil);
            }

            if (_ikon != null)
            {
                var ikon = tema.Bul(BilesenAdi, _durum, "ikon");
                _ikon.Uygula(tema, ikon, stil);
                var le = _ikon.GetComponent<LayoutElement>();
                if (le != null && ikon != null)
                {
                    le.preferredWidth = le.minWidth = ParcaStili.Ya(ikon.sabit.x, ikon.boyut.x);
                    le.preferredHeight = le.minHeight = ParcaStili.Ya(ikon.sabit.y, ikon.boyut.y);
                }

                if (_simge != null && ikon != null)
                {
                    _simge.color = Donustur.Filtrele(ikon.yazi.renk, stil.griTon, stil.parlaklik); // SVG currentColor
                    TemaUygulayici.Malzeme(_simge, tema.DurumMalzemesi(stil.griTon, stil.parlaklik));
                }
            }

            var etiket = tema.Bul(BilesenAdi, _durum, "etiket");
            TemaUygulayici.Yazi(_etiket, etiket?.yazi ?? stil.yazi, stil.griTon, stil.parlaklik);
            var alt = tema.Bul(BilesenAdi, _durum, "alt_yazi");
            TemaUygulayici.Yazi(_altYazi, alt?.yazi ?? etiket?.yazi ?? stil.yazi, stil.griTon, stil.parlaklik);
            _gorsel.SonrayiEnUsteAl();
            if (_dokunma != null)
            {
                _dokunma.EnAz = tema.DokunmaEnAz;
                _dokunma.transform.SetAsFirstSibling();
            }
        }

        static RectOffset IcBosluk(ParcaStili s)
        {
            int K(int i) => Mathf.RoundToInt(ParcaStili.Ya(s.kenarlikGenisligi[i], 0f) + ParcaStili.Ya(s.dolgu[i], 0f));
            return new RectOffset(K(3), K(1), K(0), K(2));
        }

        protected override void OnRectTransformDimensionsChange()
        {
            base.OnRectTransformDimensionsChange();
            if (_dokunma != null) _dokunma.Ayarla();
        }

        // ---------------- ILayoutElement: şerit genişliği × ölçülen sekme yüksekliği (jeton)

        ParcaStili NormalStil => Tema?.Bul(BilesenAdi, GorselDurum.Normal, "dugme");

        public void CalculateLayoutInputHorizontal() { }

        public void CalculateLayoutInputVertical() { }

        public float minWidth => ParcaStili.Ya(NormalStil?.enAz.x ?? float.NaN, -1f);
        public float minHeight => ParcaStili.Ya(NormalStil?.enAz.y ?? float.NaN, -1f);
        public float preferredWidth => NormalStil?.boyut.x ?? -1f;
        public float preferredHeight => Mathf.Max(minHeight, NormalStil?.boyut.y ?? -1f);
        public float flexibleWidth => 1f;
        public float flexibleHeight => -1f;
        public int layoutPriority => 1;
    }
}
