// IEkranYukleyici'nin doğrudan prefab referanslı uygulaması: adres → prefab tablosu Inspector'da doldurulur ya da Ekle ile koddan.
// Eşzamanlıdır (tamam hemen çağrılır). Addressables'a geçince bu bileşenin yerine Addressables uygulaması konur; adresler aynı kalır.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Arayuz
{
    [DisallowMultipleComponent]
    public sealed class DogrudanEkranYukleyici : MonoBehaviour, IEkranYukleyici
    {
        [SerializeField] List<EkranKaydi> _kayitlar = new List<EkranKaydi>();

        Dictionary<string, Ekran> _tablo;

        public void Ekle(string adres, Ekran prefab)
        {
            if (string.IsNullOrEmpty(adres)) throw new ArgumentException("adres boş", nameof(adres));
            TabloKur();
            _tablo[adres] = prefab;
        }

        public bool Var(string adres)
        {
            TabloKur();
            return adres != null && _tablo.ContainsKey(adres);
        }

        public void Yukle(string adres, Action<Ekran> tamam)
        {
            if (tamam == null) throw new ArgumentNullException(nameof(tamam));
            TabloKur();
            if (adres == null || !_tablo.TryGetValue(adres, out var prefab) || prefab == null)
            {
                Debug.LogError("DogrudanEkranYukleyici: adres bulunamadı: '" + adres + "'", this);
                tamam(null);
                return;
            }

            tamam(prefab);
        }

        public void Birak(string adres)
        {
            // doğrudan referans: bırakılacak bir şey yok
        }

        void TabloKur()
        {
            if (_tablo != null) return;
            _tablo = new Dictionary<string, Ekran>(_kayitlar.Count, StringComparer.Ordinal);
            for (int i = 0; i < _kayitlar.Count; i++)
            {
                var k = _kayitlar[i];
                if (string.IsNullOrEmpty(k.Adres)) continue;
                if (_tablo.ContainsKey(k.Adres)) Debug.LogWarning("DogrudanEkranYukleyici: yinelenen adres '" + k.Adres + "'", this);
                _tablo[k.Adres] = k.Prefab;
            }
        }
    }
}
