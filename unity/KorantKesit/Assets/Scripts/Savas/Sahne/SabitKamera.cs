// Kamera kancası boşken sahnede kullanılan varsayılan: sabit genel çekim (hareket yok), yalnız sarsıntı.
// Sinematik kamera ajanı kendi IKameraYonetmeni'ni SavasYonetmeni.kameraKancasi'na bağlayınca bu bileşen devre dışı kalır.
using UnityEngine;

namespace Korant.Savas
{
    [RequireComponent(typeof(Camera))]
    public sealed class SabitKamera : MonoBehaviour, IKameraYonetmeni
    {
        [SerializeField] private float sarsintiGenligi = 0.12f;
        [SerializeField] private float sarsintiSuresi = 0.25f;

        Vector3 _taban;
        float _kalan, _siddet;

        bool _sarsilsin=true;
        void Awake()
        {
            _taban=transform.localPosition;
            _sarsilsin=new Korant.Motor.ErisimAyarlari(PlayerPrefs.GetInt).SarsintiEtkin;
        }

        public void Genel() { }

        public void Odakla(BirimGorunumu birim) { }

        public void Sarsinti(float siddet)
        {
            if (!_sarsilsin) return;
            _siddet = Mathf.Max(_siddet * (_kalan / Mathf.Max(0.01f, sarsintiSuresi)), Mathf.Clamp01(siddet));
            _kalan = sarsintiSuresi;
        }

        public void Zafer() { }

        void LateUpdate()
        {
            if (_kalan <= 0f) return;
            _kalan -= Time.unscaledDeltaTime;
            if (_kalan <= 0f) { transform.localPosition = _taban; _siddet = 0f; return; }
            float k = _kalan / sarsintiSuresi * _siddet * sarsintiGenligi;
            float t = Time.unscaledTime * 47f;
            transform.localPosition = _taban + new Vector3(Mathf.Sin(t) * k, Mathf.Sin(t * 1.37f + 1f) * k, 0f);
        }
    }
}
