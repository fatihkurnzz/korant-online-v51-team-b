// Anlık katmanlar: duyuru bandı, açılış / bitiş / boss kartları, usta vinyeti, Oto ipucu, vinyet ve sonuç paneli.
// Süreler ve animasyonlar jetondan (HudZamanlari + keyframes); açılış kartı süresi web'deki gibi savaş hızına bölünür.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    /// <summary>Duruma göre konum/boyut (web'de zafer ve yenilgi paneli farklı akar: kart ve düğme ızgarası, kutu yüksekliği).
    /// Üretici savas_duzeni.json'un iki anından yazar.</summary>
    [Serializable]
    public sealed class DurumYerlesimi
    {
        public string durum;
        public RectTransform rt;
        public Vector2 konum, boyut;
        [Tooltip("Yalnız yükseklik (kutu: konumu HudOlcekleyici verir)")]
        public bool yalnizYukseklik;
        public bool gizli;
    }

    public sealed class SonucPaneli : HudBileseni
    {
        [SerializeField] Button[] _dugmeler = new Button[0];
        [SerializeField] Button _kapat;
        [SerializeField] List<DurumYerlesimi> _yerlesimler = new List<DurumYerlesimi>();
        HudParcasi _altYazi, _akce, _akceNot, _xp, _ek;
        readonly List<HudParcasi> _yildizlar = new List<HudParcasi>();
        readonly List<HudParcasi> _odulSatirlari = new List<HudParcasi>();
        readonly KarakterYazici _y = new KarakterYazici(24);

        /// <summary>Düğme sırası (web): Tekrar, Devam, Savaş dökümü, Şehir — yenilgide Devam yok.</summary>
        public event Action<int> DugmeTiklandi;

        public void DugmeleriAta(Button[] dugmeler, Button kapat)
        {
            _dugmeler = dugmeler;
            _kapat = kapat;
        }

        public void YerlesimleriAta(List<DurumYerlesimi> l) => _yerlesimler = l;

        void YerlesimUygula(string durum)
        {
            for (int i = 0; i < _yerlesimler.Count; i++)
            {
                var y = _yerlesimler[i];
                if (y == null || y.rt == null || y.durum != durum) continue;
                if (y.rt.gameObject.activeSelf == y.gizli) y.rt.gameObject.SetActive(!y.gizli);
                if (y.gizli) continue;
                if (y.yalnizYukseklik)
                {
                    y.rt.sizeDelta = new Vector2(y.rt.sizeDelta.x, y.boyut.y);
                    continue;
                }

                y.rt.anchoredPosition = y.konum;
                y.rt.sizeDelta = y.boyut;
            }
        }

        protected override void Hazirla()
        {
            _altYazi = P("alt_yazi");
            _ek = P("ek_satir") ?? P("ek");
            foreach (var p in parcalar)
            {
                if (p == null) continue;
                if (p.Parca == "yildiz_dolu") _yildizlar.Add(p);
                else if (p.Parca == "odul_satiri") _odulSatirlari.Add(p);
                else if (p.Parca == "kart_deger" && _akce == null) _akce = p;
                else if (p.Parca == "kart_deger" && _xp == null) _xp = p;
                else if (p.Parca == "kart_not" && _akceNot == null) _akceNot = p;
            }

            for (int i = 0; i < _dugmeler.Length; i++)
            {
                int no = i;
                if (_dugmeler[i] != null) _dugmeler[i].onClick.AddListener(() => DugmeTiklandi?.Invoke(no));
            }

            if (_kapat != null) _kapat.onClick.AddListener(() => DugmeTiklandi?.Invoke(-1));
            Durum = "zafer";
            Goster(false);
        }

        public void Ac(SonucBilgisi s)
        {
            Durum = s.Zafer ? "zafer" : "yenilgi";
            YerlesimUygula(Durum);
            if (s.YalnizDonus)
                for (int i = 0; i + 1 < _dugmeler.Length; i++)
                    if (_dugmeler[i] != null) _dugmeler[i].gameObject.SetActive(false);
            for (int i = 0; i < _yildizlar.Count; i++) Goster(_yildizlar[i], s.Yildiz < 0 || i < s.Yildiz);
            if (s.AltYazi != null && _altYazi != null) _altYazi.Yaz(s.AltYazi);
            if (_akce != null && s.Akce >= 0)
            {
                _y.Sifirla().Ekle('+').Sayi(s.Akce);
                _akce.Yaz(_y);
            }

            if (_akceNot != null && s.AkceNot != null) _akceNot.Yaz(s.AkceNot);
            if (_xp != null && s.Deneyim != null) _xp.Yaz(s.Deneyim);
            // ek satır (bölge hâkimiyeti / yenilgi önerisi): metin varsa görünür (jetonda halka göre değişir)
            bool ekVar = !string.IsNullOrEmpty(s.Ek);
            Goster(P("ek"), ekVar);
            Goster(_ek, ekVar);
            if (_ek != null && ekVar) _ek.Yaz(s.Ek);
            if (s.SehirAdi != null && _dugmeler.Length > 0 && _dugmeler[_dugmeler.Length - 1] != null)
            {
                var p = _dugmeler[_dugmeler.Length - 1].GetComponent<HudParcasi>();
                if (p != null) p.Yaz(s.SehirAdi);
            }
            for (int i = 0; i < _odulSatirlari.Count; i++)
            {
                bool var = i < s.Esyalar.Count;
                Goster(_odulSatirlari[i], var || (s.Esyalar.Count == 0 && !s.YalnizDonus));
                if (var) _odulSatirlari[i].Yaz(s.Esyalar[i]);
            }

            Goster(true);
            AnimasyonlariBaslat();
        }
    }
}
