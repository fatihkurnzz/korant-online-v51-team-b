// Etkin halk teması. ArayuzKoku (ya da vitrin kökü) üzerinde durur; bileşenler GetComponentInParent ile bulur
// (statik tekil yok). Taraf değişince Degisti olayı tüm TemaliBilesen'lere yeni temayı yayar.
using System;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    [DisallowMultipleComponent]
    public sealed class TemaYoneticisi : MonoBehaviour
    {
        [SerializeField] TemaVarligi _elentha;
        [SerializeField] TemaVarligi _kragmir;
        [SerializeField] Taraf _taraf = Taraf.Elentha;

        public event Action<TemaVarligi> Degisti;

        public Taraf Taraf => _taraf;
        public TemaVarligi Etkin => _taraf == Taraf.Kragmir ? _kragmir : _elentha;

        public void Ayarla(TemaVarligi elentha, TemaVarligi kragmir)
        {
            _elentha = elentha;
            _kragmir = kragmir;
            Degisti?.Invoke(Etkin);
        }

        /// <summary>Halk seçimi (web: html[data-faction]). Aynı tarafsa bir şey yapmaz.</summary>
        public void TarafSec(Taraf taraf)
        {
            if (taraf == _taraf) return;
            _taraf = taraf;
            Degisti?.Invoke(Etkin);
        }

        public static TemaYoneticisi Bul(Component c) => c == null ? null : c.GetComponentInParent<TemaYoneticisi>(true);

#if UNITY_EDITOR
        Taraf _sonTaraf;

        void OnValidate()
        {
            if (_sonTaraf == _taraf) return;
            _sonTaraf = _taraf;
            if (isActiveAndEnabled) Degisti?.Invoke(Etkin);
        }
#endif
    }
}
