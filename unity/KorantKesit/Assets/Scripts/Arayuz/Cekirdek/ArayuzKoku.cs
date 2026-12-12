// Arayüzün kök tuvali ve hizmetleri (GECIS_REHBERI "Tuval ve ölçek", "Performans kuralları (UI)"):
//  - Kök Canvas + CanvasScaler: Scale With Screen Size, referans 1760×812 (web 880×406 × 2: 1 CSS px = 2 birim), Match = 1
//    (yükseklik), Pixel Perfect kapalı. Menülerde Screen Space Overlay; savaş arayüzü için Screen Space Camera seçilebilir.
//  - Katmanlar ayrı iç tuvallerdir (Arka, Ekran, Pencere, Modal, Bildirim, Ust): bir katmandaki değişiklik ötekileri yeniden
//    kurdurmaz; sıralama overrideSorting + sortingOrder ile. Arka katmanda GraphicRaycaster yoktur.
//  - Tek EventSystem: sahnede yoksa kurulur (Input System paketi ve etkinse InputSystemUIInputModule, değilse StandaloneInputModule).
//  - Hizmetler: Tween (TweenCalistirici, Update'te ölçeksiz zamanla ilerler), Komutlar (KomutTablosu), Yerlesim (YerlesimProfili).
// Statik tekil değildir: bileşenler GetComponentInParent<ArayuzKoku>() ile bulur ya da dışarıdan verilir.
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    [DefaultExecutionOrder(-1000)]
    public sealed class ArayuzKoku : MonoBehaviour
    {
        public const float ReferansGenislik = 1760f;
        public const float ReferansYukseklik = 812f;
        public const float EslesmeOrani = 1f;
        public const int KatmanSayisi = 6;

        [SerializeField] RenderMode _cizimKipi = RenderMode.ScreenSpaceOverlay;
        [Tooltip("Screen Space Camera kipinde arayüzü çizen kamera.")]
        [SerializeField] Camera _kamera;
        [SerializeField] float _duzlemUzakligi = 10f;
        [Tooltip("Kök tuvalin sıralama değeri; katmanlar bunun üstüne adım adım dizilir.")]
        [SerializeField] int _temelSira;
        [SerializeField] int _katmanAdimi = 10;
        [Tooltip("Sahnede EventSystem yoksa kurulsun.")]
        [SerializeField] bool _olaySistemiKur = true;
        [SerializeField] int _tweenKapasitesi = 128;

        readonly Canvas[] _katmanlar = new Canvas[KatmanSayisi];
        readonly GraphicRaycaster[] _isincilar = new GraphicRaycaster[KatmanSayisi];
        readonly bool[] _etkilesim = { true, true, true, true, true, true };
        Canvas _tuval;
        CanvasScaler _olcekleyici;
        YerlesimProfili _yerlesim;
        TweenCalistirici _tween;
        KomutTablosu _komutlar;
        bool _kuruldu;

        public Canvas Tuval
        {
            get
            {
                Kur();
                return _tuval;
            }
        }

        public CanvasScaler Olcekleyici
        {
            get
            {
                Kur();
                return _olcekleyici;
            }
        }

        public YerlesimProfili Yerlesim
        {
            get
            {
                Kur();
                return _yerlesim;
            }
        }

        public TweenCalistirici Tween
        {
            get
            {
                Kur();
                return _tween;
            }
        }

        public KomutTablosu Komutlar
        {
            get
            {
                Kur();
                return _komutlar;
            }
        }

        public Canvas Katman(ArayuzKatmani katman)
        {
            Kur();
            return _katmanlar[(int)katman];
        }

        public RectTransform KatmanKoku(ArayuzKatmani katman) => (RectTransform)Katman(katman).transform;

        /// <summary>Katmanın tıklama alması (GraphicRaycaster). Modal açıkken alt katmanlar böyle kilitlenir.</summary>
        public void KatmanEtkilesimi(ArayuzKatmani katman, bool acik)
        {
            Kur();
            int i = (int)katman;
            _etkilesim[i] = acik;
            if (_isincilar[i] != null) _isincilar[i].enabled = acik;
        }

        public bool KatmanEtkilesimde(ArayuzKatmani katman) => _etkilesim[(int)katman];

        void Awake()
        {
            Kur();
        }

        void Update()
        {
            _tween.Ilerlet(Time.unscaledDeltaTime);
        }

        /// <summary>Tuvali ve katmanları kurar. Tekrar çağrılması zararsızdır; sahnede hazır katman nesneleri varsa onları kullanır.</summary>
        public void Kur()
        {
            if (_kuruldu) return;
            _kuruldu = true;
            gameObject.layer = 5; // UI
            _tween = new TweenCalistirici(_tweenKapasitesi);
            _komutlar = new KomutTablosu { UyariGunlugu = m => Debug.LogWarning(m, this) };

            _tuval = BilesenAl<Canvas>(gameObject);
            _tuval.renderMode = _cizimKipi;
            if (_cizimKipi == RenderMode.ScreenSpaceCamera)
            {
                _tuval.worldCamera = _kamera;
                _tuval.planeDistance = _duzlemUzakligi;
            }

            _tuval.pixelPerfect = false;
            _tuval.sortingOrder = _temelSira;
            // TextMeshPro SDF gölgelendiricisinin istediği ek kanallar
            _tuval.additionalShaderChannels |= AdditionalCanvasShaderChannels.TexCoord1 | AdditionalCanvasShaderChannels.Normal | AdditionalCanvasShaderChannels.Tangent;

            _olcekleyici = BilesenAl<CanvasScaler>(gameObject);
            _olcekleyici.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            _olcekleyici.referenceResolution = new Vector2(ReferansGenislik, ReferansYukseklik);
            _olcekleyici.screenMatchMode = CanvasScaler.ScreenMatchMode.MatchWidthOrHeight;
            _olcekleyici.matchWidthOrHeight = EslesmeOrani;
            _olcekleyici.referencePixelsPerUnit = 100f;

            _yerlesim = BilesenAl<YerlesimProfili>(gameObject);

            for (int i = 0; i < KatmanSayisi; i++) KatmanKur((ArayuzKatmani)i);
            if (_olaySistemiKur) OlaySisteminiKur();
        }

        void KatmanKur(ArayuzKatmani katman)
        {
            int i = (int)katman;
            string ad = "Katman_" + katman;
            var t = transform.Find(ad);
            GameObject go;
            if (t != null) go = t.gameObject;
            else
            {
                go = new GameObject(ad, typeof(RectTransform));
                go.transform.SetParent(transform, false);
            }

            go.layer = 5;
            go.transform.SetSiblingIndex(i);
            var rt = (RectTransform)go.transform;
            rt.anchorMin = Vector2.zero;
            rt.anchorMax = Vector2.one;
            rt.offsetMin = Vector2.zero;
            rt.offsetMax = Vector2.zero;
            rt.localScale = Vector3.one;

            var c = BilesenAl<Canvas>(go);
            c.overrideSorting = true;
            c.sortingOrder = _temelSira + (i + 1) * _katmanAdimi;
            c.additionalShaderChannels = _tuval.additionalShaderChannels;
            _katmanlar[i] = c;
            if (katman != ArayuzKatmani.Arka) _isincilar[i] = BilesenAl<GraphicRaycaster>(go);
        }

        void OlaySisteminiKur()
        {
            if (EventSystem.current != null) return;
            var mevcut = GetComponentInChildren<EventSystem>(true);
            if (mevcut != null) return;
            var go = new GameObject("EventSystem", typeof(EventSystem));
            go.transform.SetParent(transform, false);
#if KORANT_INPUT_SYSTEM && ENABLE_INPUT_SYSTEM
            var modul = go.AddComponent<UnityEngine.InputSystem.UI.InputSystemUIInputModule>();
            modul.AssignDefaultActions();
#else
            go.AddComponent<StandaloneInputModule>();
#endif
        }

        static T BilesenAl<T>(GameObject go) where T : Component
        {
            var b = go.GetComponent<T>();
            return b != null ? b : go.AddComponent<T>();
        }
    }
}
