// Gerçek klibi olmayan standart animasyonları kodla benzetir (tween): gövde pivotunu (konum/eğim) ve varsa kol/omurga/baş
// kemiklerini LateUpdate'te, Animator/Animation değerlendirmesinden SONRA döndürür.
//   saldiri1/2: hamle (ileri atılma + kol savurma) ve geri dönüş     buyu   : iki kol kalkar, hafif geri eğilme ve süzülme
//   hazirlik  : çömelme                                              vurulma: geri sarsılma
//   olum      : geriye devrilme (sonda kalır)                        dirilme: devrik hâlden kalkma
//   zafer     : kollar havada zıplama                                giris  : yürüyüş sekmesi; bekleme: nefes
// Kemik katmanı: sürücü kemikleri her kare yazıyorsa (bekleme klibi oynuyor) eklemeli; yazmıyorsa dinlenme pozuna göre mutlak.
// Ayırma yapmaz; bileşen önbellekli; Update yok (yalnız LateUpdate, etkin değilken erken çıkar).
using UnityEngine;

namespace Korant.Savas
{
    // Nefes ve klip desteği, göğse uygulanan hamleden ve silah tutuşundan önce gelmeli.
    [DefaultExecutionOrder(-50)]
    public sealed class YerTutucuAnimasyon : MonoBehaviour
    {
        Transform _pivot, _omurga, _sagKol, _solKol, _bas;
        Quaternion _omurgaDinlenme, _sagKolDinlenme, _solKolDinlenme, _basDinlenme;
        float _boy = 1.8f;
        IAnimasyonSurucusu _surucu;

        AnimasyonAdi _ad;
        bool _aktif;
        float _t;      // 0..1
        float _sure = 1f;
        float _vurus = 0.5f;
        float _hiz = 1f;
        float _zaman;  // nefes/yürüyüş için sürekli saat
        float _yatma;  // 0: ayakta, 1: devrik (ölüm sonda kalır)
        float _yatmaBaslangic;

        public float Hiz { get => _hiz; set => _hiz = Mathf.Max(0.1f, value); }

        /// <summary>Şu an yer tutucu bir eylem oynuyor mu.</summary>
        public bool Oynuyor => _aktif;

        public bool Devrik => _yatma > 0.5f;

        /// <summary>Yükleme anında bir kez. Kemikler null olabilir (ilkel yaratık: yalnız pivot oynar).</summary>
        public void Kur(Transform pivot, Transform omurga, Transform sagKol, Transform solKol, Transform bas, float boy, IAnimasyonSurucusu surucu)
        {
            _pivot = pivot;
            _omurga = omurga;
            _sagKol = sagKol;
            _solKol = solKol;
            _bas = bas;
            _boy = boy > 0.1f ? boy : 1.8f;
            _surucu = surucu;
            if (_omurga != null) _omurgaDinlenme = _omurga.localRotation;
            if (_sagKol != null) _sagKolDinlenme = _sagKol.localRotation;
            if (_solKol != null) _solKolDinlenme = _solKol.localRotation;
            if (_bas != null) _basDinlenme = _bas.localRotation;
        }

        /// <summary>Yer tutucu eylemi başlatır. sure: 1x saniye (çizelgeyle aynı), vurusAni: 0..1.</summary>
        public void Oynat(AnimasyonAdi ad, float sure, float vurusAni)
        {
            _ad = ad;
            _sure = Mathf.Max(0.05f, sure);
            _vurus = Mathf.Clamp(vurusAni, 0.05f, 0.95f);
            _t = 0f;
            _aktif = ad != AnimasyonAdi.Bekleme;
            _yatmaBaslangic = _yatma;
            if (ad == AnimasyonAdi.Bekleme) _yatma = 0f;
        }

        /// <summary>Gerçek klip oynarken: yer tutucu katman susar (devriklik de sıfırlanır; ölüm klibi kendi pozunu verir).</summary>
        public void Sustur()
        {
            _aktif = false;
            _yatma = 0f;
            _ad = AnimasyonAdi.Bekleme;
        }

        /// <summary>Atlama/havuz: eylemi bitmiş hâliyle bırakır (ölümse devrik, değilse ayakta).</summary>
        public void Aninda(AnimasyonAdi ad)
        {
            _aktif = false;
            _ad = AnimasyonAdi.Bekleme;
            _yatma = ad == AnimasyonAdi.Olum ? 1f : 0f;
        }

        void LateUpdate()
        {
            if (_pivot == null) return;
            float dt = Time.deltaTime;
            _zaman += dt * _hiz;
            float h = _boy / 1.8f;

            float ileri = 0f, yukari = 0f, egim = 0f, burgu = 0f;  // pivot: m, m, derece (+ öne), derece (Y)
            float sagKol = 0f, solKol = 0f, omurga = 0f, bas = 0f; // derece; kol: + öne/yukarı kalkış

            if (_aktif)
            {
                _t += dt * _hiz / _sure;
                float t = Mathf.Clamp01(_t);
                switch (_ad)
                {
                    case AnimasyonAdi.Hazirlik:
                    {
                        float k = Mathf.Sin(t * Mathf.PI);
                        yukari = -0.08f * h * k;
                        egim = 8f * k;
                        sagKol = 35f * k;
                        break;
                    }
                    case AnimasyonAdi.Saldiri1:
                    case AnimasyonAdi.Saldiri2:
                    {
                        bool agir = _ad == AnimasyonAdi.Saldiri2;
                        float f = Atilma(t, _vurus);
                        ileri = (agir ? 0.55f : 0.35f) * h * f;
                        egim = (agir ? 18f : 12f) * f;
                        burgu = agir ? 25f * f : 0f;
                        // kol: vuruşa kadar kalkar (kurma), vuruşta aşağı savrulur
                        sagKol = t < _vurus ? Mathf.Lerp(0f, 140f, Yumusak(t / _vurus)) : Mathf.Lerp(140f, 10f, Yumusak((t - _vurus) / (1f - _vurus) * 2f));
                        if (agir) solKol = sagKol * 0.7f;
                        omurga = 10f * f;
                        break;
                    }
                    case AnimasyonAdi.Buyu:
                    {
                        float k = Zarf(t, _vurus);
                        sagKol = 150f * k;
                        solKol = 150f * k;
                        egim = -6f * k;
                        yukari = 0.08f * h * k;
                        bas = -10f * k;
                        break;
                    }
                    case AnimasyonAdi.Vurulma:
                    {
                        float k = t < 0.25f ? Yumusak(t / 0.25f) : 1f - Yumusak((t - 0.25f) / 0.75f);
                        ileri = -0.25f * h * k;
                        egim = -14f * k;
                        bas = -12f * k;
                        sagKol = 20f * k;
                        solKol = 20f * k;
                        break;
                    }
                    case AnimasyonAdi.Olum:
                        _yatma = Mathf.Lerp(_yatmaBaslangic, 1f, Dusme(t));
                        break;
                    case AnimasyonAdi.Dirilme:
                        _yatma = Mathf.Lerp(_yatmaBaslangic, 0f, Yumusak(t));
                        yukari = 0.1f * h * Mathf.Sin(t * Mathf.PI);
                        break;
                    case AnimasyonAdi.Zafer:
                    {
                        float k = Zarf(t, 0.2f);
                        sagKol = 165f * k;
                        solKol = 165f * k;
                        yukari = 0.15f * h * Mathf.Abs(Mathf.Sin(t * Mathf.PI * 4f)) * k;
                        break;
                    }
                    case AnimasyonAdi.Giris:
                        yukari = 0.04f * h * Mathf.Abs(Mathf.Sin(_zaman * Mathf.PI * 3f));
                        egim = 4f;
                        sagKol = 25f * Mathf.Sin(_zaman * Mathf.PI * 3f);
                        solKol = -sagKol;
                        break;
                }
                // döngülü giriş, çağıran Bekleme verene dek sürer; öteki eylemler sürede biter
                if (_t >= 1f && _ad != AnimasyonAdi.Giris) _aktif = false;
            }
            else if (_yatma < 0.01f)
            {
                omurga = 1.5f * Mathf.Sin(_zaman * Mathf.PI); // nefes
            }

            float yat = _yatma;
            egim -= 85f * yat;
            yukari += 0.05f * h * yat;
            _pivot.localPosition = new Vector3(0f, yukari, ileri);
            _pivot.localRotation = Quaternion.Euler(egim, burgu, 0f);

            bool eklemeli = _surucu != null && _surucu.KemikleriYazar;
            Vector3 sag = _pivot.right;
            // Unity'de AngleAxis(+a, sağ): yukarı → öne (omurga/baş öne eğilir); aşağı sarkan kol için −a: aşağı → öne/yukarı.
            Kemik(_sagKol, _sagKolDinlenme, -sagKol, sag, eklemeli);
            Kemik(_solKol, _solKolDinlenme, -solKol, sag, eklemeli);
            Kemik(_omurga, _omurgaDinlenme, omurga, sag, eklemeli);
            Kemik(_bas, _basDinlenme, bas, sag, eklemeli);
        }

        // Dünya uzayında, karakterin sağ ekseni çevresinde döndürür: kemiğin yerel eksenlerinden (rig) bağımsız.
        static void Kemik(Transform k, Quaternion dinlenme, float aci, Vector3 eksen, bool eklemeli)
        {
            if (k == null) return;
            if (!eklemeli) k.localRotation = dinlenme;
            if (aci == 0f) return;
            k.rotation = Quaternion.AngleAxis(aci, eksen) * k.rotation;
        }

        static float Yumusak(float x)
        {
            x = Mathf.Clamp01(x);
            return x * x * (3f - 2f * x);
        }

        /// <summary>0 → vuruşta 1 → sonda 0 (ileri atılıp dönme).</summary>
        static float Atilma(float t, float v) => t < v ? Yumusak(t / v) : 1f - Yumusak((t - v) / (1f - v));

        /// <summary>Hızlı yüksel, tut, sonda in.</summary>
        static float Zarf(float t, float v)
        {
            if (t < v) return Yumusak(t / v);
            if (t < 0.8f) return 1f;
            return 1f - Yumusak((t - 0.8f) / 0.2f);
        }

        /// <summary>Devrilme: yavaş başlar, hızlanır, yerde hafif seker.</summary>
        static float Dusme(float t)
        {
            if (t < 0.85f) { float x = t / 0.85f; return x * x; }
            float s = (t - 0.85f) / 0.15f;
            return 1f - 0.06f * Mathf.Sin(s * Mathf.PI);
        }
    }
}
