using System;
using UnityEngine;

namespace Korant.Arayuz
{
    /// <summary>Bir geçişin türü, süresi ve eğrisi (Inspector'da ayarlanır).</summary>
    [Serializable]
    public struct GecisAyari
    {
        [SerializeField] GecisTuru _tur;
        [SerializeField] float _sure;
        [SerializeField] Yumusatma _egri;
        [Tooltip("SolmaOlcek: başlangıç ölçeği; SolmaKayma: kayma mesafesi (birim).")]
        [SerializeField] float _miktar;

        public GecisAyari(GecisTuru tur, float sure, Yumusatma egri, float miktar)
        {
            _tur = tur;
            _sure = sure;
            _egri = egri;
            _miktar = miktar;
        }

        public GecisTuru Tur => _tur;
        public float Sure => _sure;
        public Yumusatma Egri => _egri;
        public float Miktar => _miktar;
        public bool Anlik => _tur == GecisTuru.Yok || _sure <= 0f;

        /// <summary>web modal/pencere açılışı: 200 ms, .97 → 1 ölçek, cubic-bezier(.2,.8,.2,1).</summary>
        public static GecisAyari WebAcilis => new GecisAyari(GecisTuru.SolmaOlcek, 0.2f, Yumusatma.HizliCikis, 0.97f);

        /// <summary>web kapanışı: anında (hidden = true).</summary>
        public static GecisAyari WebKapanis => new GecisAyari(GecisTuru.Yok, 0f, Yumusatma.Dogrusal, 0f);
    }
}
