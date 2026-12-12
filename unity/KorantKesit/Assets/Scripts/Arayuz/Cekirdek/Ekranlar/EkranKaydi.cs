using System;
using UnityEngine;

namespace Korant.Arayuz
{
    /// <summary>DogrudanEkranYukleyici listesindeki bir satır: adres → prefab.</summary>
    [Serializable]
    public struct EkranKaydi
    {
        [SerializeField] string _adres;
        [SerializeField] Ekran _prefab;

        public EkranKaydi(string adres, Ekran prefab)
        {
            _adres = adres;
            _prefab = prefab;
        }

        public string Adres => _adres;
        public Ekran Prefab => _prefab;
    }
}
