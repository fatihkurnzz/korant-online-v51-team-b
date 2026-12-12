// Screen.safeArea'yı bu RectTransform'un çapalarına uygular (çentik, yuvarlak köşe, ana ekran çizgisi). Web'deki
// env(safe-area-inset-*) kullanımlarının karşılığı. Arka plan görselleri tam ekran katmanda kalır; düğme ve metinler bu nesnenin
// altına konur. Nesne tam ekran bir ebeveynin (katman kökü ya da ekranın kökü) altında olmalıdır.
// Değişiklik her karede ucuz bir karşılaştırmayla izlenir (döndürme, bölünmüş ekran, Device Simulator); değişince yeniden uygulanır.
// Editörde simülasyon: "Simulasyon" açıkken Screen.safeArea yerine elle verilen normalize alan (0–1) kullanılır (yalnız editörde).
using System;
using UnityEngine;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    [RequireComponent(typeof(RectTransform))]
    public sealed class GuvenliAlan : MonoBehaviour
    {
        [SerializeField] bool _sol = true;
        [SerializeField] bool _sag = true;
        [SerializeField] bool _ust = true;
        [SerializeField] bool _alt = true;
        [Tooltip("Yalnız editörde: Screen.safeArea yerine aşağıdaki normalize alanı kullan.")]
        [SerializeField] bool _simulasyon;
        [Tooltip("Normalize (0–1) güvenli alan; ör. çentikli telefon yatay: x 0.05, genişlik 0.9.")]
        [SerializeField] Rect _simuleAlan = new Rect(0.05f, 0f, 0.9f, 1f);

        RectTransform _rt;
        Rect _sonAlan;
        int _sonGenislik;
        int _sonYukseklik;
        bool _uygulandi;

        /// <summary>Güvenli alan değişip uygulandığında (piksel cinsinden alan).</summary>
        public event Action<Rect> Degisti;

        /// <summary>Editör simülasyonu açık mı (oyuncu derlemesinde yok sayılır).</summary>
        public bool Simulasyon => _simulasyon;

        /// <summary>Son uygulanan güvenli alan (piksel).</summary>
        public Rect Alan => _sonAlan;

        /// <summary>Simülasyonu koddan açar/kapatır (editör araçları ve testler için).</summary>
        public void SimulasyonAyarla(bool acik, Rect normalizeAlan)
        {
            _simulasyon = acik;
            _simuleAlan = normalizeAlan;
            Uygula(true);
        }

        void Awake()
        {
            _rt = (RectTransform)transform;
        }

        void OnEnable()
        {
            Uygula(true);
        }

        void Update()
        {
            Uygula(false);
        }

#if UNITY_EDITOR
        void OnValidate()
        {
            if (isActiveAndEnabled && _rt != null) Uygula(true);
        }
#endif

        /// <summary>Ekrandaki güvenli alan (piksel); editör simülasyonu açıksa simüle alan.</summary>
        public Rect GecerliAlan()
        {
#if UNITY_EDITOR
            if (_simulasyon)
                return new Rect(_simuleAlan.x * Screen.width, _simuleAlan.y * Screen.height, _simuleAlan.width * Screen.width, _simuleAlan.height * Screen.height);
#endif
            return Screen.safeArea;
        }

        public void Uygula(bool zorla)
        {
            if (_rt == null) _rt = (RectTransform)transform;
            var alan = GecerliAlan();
            int g = Screen.width, y = Screen.height;
            if (!zorla && _uygulandi && alan == _sonAlan && g == _sonGenislik && y == _sonYukseklik) return;
            _sonAlan = alan;
            _sonGenislik = g;
            _sonYukseklik = y;
            _uygulandi = true;

            GuvenliAlanHesabi.Capalar(alan.x, alan.y, alan.width, alan.height, g, y, _sol, _sag, _ust, _alt,
                out float minX, out float minY, out float maxX, out float maxY);
            _rt.anchorMin = new Vector2(minX, minY);
            _rt.anchorMax = new Vector2(maxX, maxY);
            _rt.offsetMin = Vector2.zero;
            _rt.offsetMax = Vector2.zero;
            Degisti?.Invoke(alan);
        }
    }
}
