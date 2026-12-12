// Temaya bağlı her bileşenin tabanı: etkinleşince TemaYoneticisi'ni bulur, Degisti'ye abone olur, temayı uygular.
// _sabitTema doluysa yönetici aranmaz (prefab önizlemesi, vitrin, testler).
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    public abstract class TemaliBilesen : MonoBehaviour
    {
        [Tooltip("Boşsa üst nesnelerdeki TemaYoneticisi'nin etkin teması kullanılır.")]
        [SerializeField] TemaVarligi _sabitTema;

        TemaYoneticisi _yonetici;
        TemaVarligi _uygulanan;

        public TemaVarligi Tema => _sabitTema != null ? _sabitTema : _yonetici != null ? _yonetici.Etkin : null;

        public TemaVarligi SabitTema
        {
            get => _sabitTema;
            set
            {
                _sabitTema = value;
                Yenile();
            }
        }

        protected virtual void OnEnable()
        {
            if (_sabitTema == null)
            {
                _yonetici = TemaYoneticisi.Bul(this);
                if (_yonetici != null) _yonetici.Degisti += TemaDegisti;
            }

            Yenile();
        }

        protected virtual void OnDisable()
        {
            if (_yonetici != null) _yonetici.Degisti -= TemaDegisti;
            _yonetici = null;
        }

        void TemaDegisti(TemaVarligi t) => Yenile();

        /// <summary>Temayı (yeniden) uygular; durum değişikliklerinde de çağrılır.</summary>
        public void Yenile()
        {
            var t = Tema;
            if (t == null) return;
            _uygulanan = t;
            TemaUygula(t);
        }

        protected bool TemaVar => _uygulanan != null;

        protected abstract void TemaUygula(TemaVarligi tema);
    }
}
