// Button'a komut adı bağlar: web'deki <button data-a="ad" data-id="arg"> karşılığı. Tıklanınca KomutTablosu.Calistir(ad, arg).
// Tablo verilmemişse ilk tıklamada üstteki ArayuzKoku'nun tablosu bulunur ve saklanır.
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    [RequireComponent(typeof(Button))]
    public sealed class DugmeKomutu : MonoBehaviour
    {
        [Tooltip("Web ACT adı (ör. closeModal, satinal).")]
        [SerializeField] string _komut;
        [Tooltip("Komut argümanı (web data-id).")]
        [SerializeField] string _arg;

        Button _dugme;
        UnityAction _tiklandi;
        KomutTablosu _tablo;

        public string Komut
        {
            get => _komut;
            set => _komut = value;
        }

        public string Arg
        {
            get => _arg;
            set => _arg = value;
        }

        /// <summary>Tabloyu dışarıdan verir; boşsa üstteki ArayuzKoku'nunki kullanılır.</summary>
        public KomutTablosu Tablo
        {
            get => _tablo;
            set => _tablo = value;
        }

        public Button Dugme => _dugme != null ? _dugme : _dugme = GetComponent<Button>();

        void Awake()
        {
            _tiklandi = TiklamaGeldi;
        }

        void OnEnable()
        {
            Dugme.onClick.AddListener(_tiklandi);
        }

        void OnDisable()
        {
            Dugme.onClick.RemoveListener(_tiklandi);
        }

        void TiklamaGeldi() => Tiklandi();

        /// <summary>Komutu çalıştırır (tıklamayla aynı; testler ve klavye kısayolu için).</summary>
        public bool Tiklandi()
        {
            if (_tablo == null)
            {
                var koku = GetComponentInParent<ArayuzKoku>();
                if (koku != null) _tablo = koku.Komutlar;
            }

            if (_tablo == null)
            {
                Debug.LogWarning("DugmeKomutu: KomutTablosu bulunamadı ('" + _komut + "')", this);
                return false;
            }

            return _tablo.Calistir(_komut, string.IsNullOrEmpty(_arg) ? null : _arg, this);
        }
    }
}
