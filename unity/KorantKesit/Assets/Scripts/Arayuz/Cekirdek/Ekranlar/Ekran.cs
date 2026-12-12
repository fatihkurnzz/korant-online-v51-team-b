// Ekran temel sınıfı: her ekran bir prefab + bu sınıftan türeyen bir görünüm. Görünüm yalnız çizer ve girdi alır; gösterdiği
// veri görünüm modelinden gelir (ModeliBagla). Yaşam döngüsü EkranYoneticisi'ndedir:
//   Acildi       yığına (ya da modal olarak) girdi        Kapandi       çıktı (gizleme de bunun parçası)
//   GeriIstendi  geri tuşu: true dönerse ekran isteği kendisi karşıladı (ör. açık alt paneli kapattı), yönetici kapatmaz
//   GorunurlukDegisti  üstüne tam ekran açıldı/kapandı
// Gizleme SetActive ile DEĞİL: Canvas.enabled + CanvasGroup (+ GraphicRaycaster) ile yapılır; yeniden kurulum maliyeti olmaz.
// Prefab kökünde Canvas (iç tuval), CanvasGroup ve GraphicRaycaster bulunur (RequireComponent kendisi ekler).
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    [RequireComponent(typeof(Canvas), typeof(CanvasGroup), typeof(GraphicRaycaster))]
    public class Ekran : MonoBehaviour
    {
        [SerializeField] ArayuzKatmani _katman = ArayuzKatmani.Ekran;
        [Tooltip("Tam ekran: altındaki ekranları gizler. Kapalıysa (derli pencere) altındaki görünür kalır.")]
        [SerializeField] bool _tamEkran = true;
        [Tooltip("Kapanınca yok edilsin (seyrek açılan büyük ekranlar). Kapalıysa gizlenip saklanır.")]
        [SerializeField] bool _kapanincaYokEt;
        [SerializeField] GecisAyari _acilis = GecisAyari.WebAcilis;
        [SerializeField] GecisAyari _kapanis = GecisAyari.WebKapanis;

        Canvas _tuval;
        CanvasGroup _grup;
        GraphicRaycaster _isinci;
        RectTransform _rt;
        System.Action _gizlemeBitti;
        bool _hazir;
        bool _gorunur;
        bool _yokEtBekliyor;

        public ArayuzKatmani Katman => _katman;
        public bool TamEkran => _tamEkran;
        public bool KapanincaYokEt => _kapanincaYokEt;
        public GecisAyari Acilis => _acilis;
        public GecisAyari Kapanis => _kapanis;

        /// <summary>Yüklendiği adres (sahneden verilen ekranlarda null).</summary>
        public string Adres { get; internal set; }
        public EkranYoneticisi Yonetici { get; internal set; }
        /// <summary>Yığında ya da açık modal mı.</summary>
        public bool Acik { get; internal set; }
        public bool Gorunur => _gorunur;
        public object Model { get; private set; }
        public Canvas Tuval
        {
            get
            {
                Hazirla();
                return _tuval;
            }
        }

        public CanvasGroup Grup
        {
            get
            {
                Hazirla();
                return _grup;
            }
        }

        public RectTransform Kok
        {
            get
            {
                Hazirla();
                return _rt;
            }
        }

        protected virtual void Awake()
        {
            Hazirla();
            if (!Acik) AnindaGizle();
        }

        /// <summary>Görünüm modelini bağlar. Alt sınıf ModelBaglandi'da çizer.</summary>
        public virtual void ModeliBagla(object model)
        {
            Model = model;
            ModelBaglandi();
        }

        /// <summary>Kendini kapatır (yöneticiye iletir).</summary>
        public void Kapat()
        {
            if (Yonetici != null) Yonetici.Kapat(this);
        }

        protected virtual void ModelBaglandi() { }

        protected internal virtual void Acildi() { }

        protected internal virtual void Kapandi() { }

        protected internal virtual bool GeriIstendi() => false;

        protected virtual void GorunurlukDegisti(bool gorunur) { }

        void Hazirla()
        {
            if (_hazir) return;
            _hazir = true;
            _tuval = GetComponent<Canvas>();
            _grup = GetComponent<CanvasGroup>();
            _isinci = GetComponent<GraphicRaycaster>();
            _rt = (RectTransform)transform;
            _gizlemeBitti = GizlemeBitti;
        }

        /// <summary>Geçişsiz gizler (ilk örneklemede).</summary>
        internal void AnindaGizle()
        {
            Hazirla();
            _gorunur = false;
            _grup.alpha = 0f;
            _grup.interactable = false;
            _grup.blocksRaycasts = false;
            _isinci.enabled = false;
            _tuval.enabled = false;
        }

        internal void YokEtmeyiIsaretle() => _yokEtBekliyor = true;

        internal void GorunurlukUygula(bool gorunur, bool animasyonlu, TweenCalistirici tween)
        {
            Hazirla();
            if (!gorunur && !_gorunur)
            {
                if (_yokEtBekliyor) GizlemeBitti(); // zaten gizli: beklemeden yok et
                return;
            }

            if (gorunur && _gorunur) return;
            if (gorunur) _yokEtBekliyor = false;
            _gorunur = gorunur;
            var gecis = gorunur ? _acilis : _kapanis;
            bool anlik = !animasyonlu || tween == null || gecis.Anlik;
            if (tween != null)
            {
                tween.HedefiDurdur(_grup);
                tween.HedefiDurdur(_rt);
            }

            if (gorunur)
            {
                _tuval.enabled = true;
                _isinci.enabled = true;
                _grup.interactable = true;
                _grup.blocksRaycasts = true;
                _rt.localScale = Vector3.one;
                if (anlik)
                {
                    _grup.alpha = 1f;
                }
                else
                {
                    _grup.alpha = 0f;
                    tween.Alfa(_grup, 1f, gecis.Sure, gecis.Egri);
                    if (gecis.Tur == GecisTuru.SolmaOlcek)
                    {
                        _rt.localScale = new Vector3(gecis.Miktar, gecis.Miktar, 1f);
                        tween.Olcek(_rt, Vector3.one, gecis.Sure, gecis.Egri);
                    }
                    else if (gecis.Tur == GecisTuru.SolmaKayma)
                    {
                        var hedef = _rt.anchoredPosition;
                        _rt.anchoredPosition = hedef - new Vector2(0f, gecis.Miktar);
                        tween.Konum(_rt, hedef, gecis.Sure, gecis.Egri);
                    }
                }
            }
            else
            {
                _grup.interactable = false;
                _grup.blocksRaycasts = false;
                _isinci.enabled = false;
                if (anlik) GizlemeBitti();
                else if (gecis.Tur == GecisTuru.SolmaOlcek)
                {
                    tween.Alfa(_grup, 0f, gecis.Sure, gecis.Egri, 0f, _gizlemeBitti);
                    tween.Olcek(_rt, new Vector3(gecis.Miktar, gecis.Miktar, 1f), gecis.Sure, gecis.Egri);
                }
                else tween.Alfa(_grup, 0f, gecis.Sure, gecis.Egri, 0f, _gizlemeBitti);
            }

            GorunurlukDegisti(gorunur);
        }

        void GizlemeBitti()
        {
            _grup.alpha = 0f;
            _tuval.enabled = false;
            _rt.localScale = Vector3.one;
            if (!_yokEtBekliyor) return;
            _yokEtBekliyor = false;
            if (Yonetici != null) Yonetici.OrnegiYokEt(this);
            else Destroy(gameObject);
        }
    }
}
