// Yerleşim profiline göre ekranın Genis / Dar / CokDar prefab varyantını açar (web .narrow/.tiny + @media karşılığı).
// Kaynak bir prefab varlığıysa ilk gerektiğinde bu nesnenin altına örneklenir ve saklanır; sahnedeki bir alt nesneyse doğrudan
// kullanılır. Eksik varyant yedeğe düşer: CokDar → Dar → Genis, Dar → Genis → CokDar, Genis → Dar → CokDar.
// Varyant değişimi seyrek bir olaydır (döndürme, pencere boyutu); bu yüzden burada SetActive kullanılır.
using System;
using UnityEngine;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    public sealed class ProfilVaryanti : MonoBehaviour
    {
        [Tooltip("Boşsa üst nesnelerde aranır (ArayuzKoku kök tuvale ekler).")]
        [SerializeField] YerlesimProfili _yerlesim;
        [SerializeField] GameObject _genis;
        [SerializeField] GameObject _dar;
        [SerializeField] GameObject _cokDar;
        [Tooltip("Prefab örneklerinin ebeveyni; boşsa bu nesne.")]
        [SerializeField] Transform _ebeveyn;

        readonly GameObject[] _ornekler = new GameObject[3];
        Action<YerlesimDurumu> _degisti;
        GameObject _etkin;
        ProfilTuru _etkinProfil;

        /// <summary>Yeni varyant açıldı (nesne, istenen profil). Görünüm modelini yeni varyanta yeniden bağlamak için.</summary>
        public event Action<GameObject, ProfilTuru> VaryantDegisti;

        public GameObject Etkin => _etkin;
        public ProfilTuru EtkinProfil => _etkinProfil;

        /// <summary>Profil kaynağını koddan verir (ör. testte).</summary>
        public void YerlesimAyarla(YerlesimProfili yerlesim)
        {
            if (_yerlesim != null && _degisti != null) _yerlesim.Degisti -= _degisti;
            _yerlesim = yerlesim;
            if (isActiveAndEnabled) Bagla();
        }

        void Awake()
        {
            _degisti = d => Uygula(d.Profil);
        }

        void OnEnable()
        {
            Bagla();
        }

        void OnDisable()
        {
            if (_yerlesim != null) _yerlesim.Degisti -= _degisti;
        }

        void Bagla()
        {
            if (_yerlesim == null) _yerlesim = GetComponentInParent<YerlesimProfili>();
            if (_yerlesim == null)
            {
                Uygula(ProfilTuru.Genis);
                return;
            }

            _yerlesim.Degisti -= _degisti;
            _yerlesim.Degisti += _degisti;
            Uygula(_yerlesim.Profil);
        }

        /// <summary>Verilen profilin varyantını açar (profil kaynağı olmadan elle de çağrılabilir).</summary>
        public void Uygula(ProfilTuru profil)
        {
            int kaynakIndeks = KaynakSec(profil);
            if (kaynakIndeks < 0) return;
            var hedef = OrnekAl(kaynakIndeks);
            _etkinProfil = profil;
            if (hedef == _etkin) return;
            if (_etkin != null) _etkin.SetActive(false);
            _etkin = hedef;
            _etkin.SetActive(true);
            VaryantDegisti?.Invoke(_etkin, profil);
        }

        GameObject Kaynak(int i) => i == 0 ? _genis : i == 1 ? _dar : _cokDar;

        int KaynakSec(ProfilTuru p)
        {
            switch (p)
            {
                case ProfilTuru.CokDar: return Ilk(2, 1, 0);
                case ProfilTuru.Dar: return Ilk(1, 0, 2);
                default: return Ilk(0, 1, 2);
            }
        }

        int Ilk(int a, int b, int c)
        {
            if (Kaynak(a) != null) return a;
            if (Kaynak(b) != null) return b;
            if (Kaynak(c) != null) return c;
            return -1;
        }

        GameObject OrnekAl(int i)
        {
            if (_ornekler[i] != null) return _ornekler[i];
            var k = Kaynak(i);
            if (k.scene.IsValid())
            {
                _ornekler[i] = k; // sahnedeki (ya da bu prefabın içindeki) alt nesne
                return k;
            }

            var o = Instantiate(k, _ebeveyn != null ? _ebeveyn : transform, false);
            o.SetActive(false);
            _ornekler[i] = o;
            return o;
        }
    }
}
