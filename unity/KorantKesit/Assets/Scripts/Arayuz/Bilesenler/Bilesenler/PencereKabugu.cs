// Web drawWin() kabuğu (#win.win.full > .scrim + .frame > header(h2, .wres, .x) + .wbody > nav.tabs + section.page).
// Pencere alt sınıfı: KabukCiz başlık + sekme şeridi + kaynak hapı; Ciz(sekme) sayfa içeriğini oyun koduna bırakır
// (SayfaCizildi olayı, Sayfa kökü). Kapat düğmesi DugmeKomutu "closeWin". Parçaların temaları kendi bileşenlerinde
// (Panel, Dugme, SekmeSeridi) uygulanır; yerleşim BilesenUretici'de vitrin_duzeni.json ölçümünden kurulur.
using System;
using UnityEngine;

namespace Korant.Arayuz.Bilesenler
{
    [AddComponentMenu("Korant/UI/Pencere Kabuğu")]
    public class PencereKabugu : Pencere
    {
        [SerializeField] Panel _cerceve;
        [SerializeField] Panel _baslik;
        [SerializeField] Panel _kaynakHapi;
        [SerializeField] Dugme _kapat;
        [SerializeField] SekmeSeridi _serit;
        [SerializeField] Panel _sayfa;
        [SerializeField] RectTransform _sayfaIcerik;
        [Tooltip("Sayfanın yerleşimi: sekme şeridi varken / yokken (vitrin_duzeni.json 'pencere' ve 'dugmeler' sahnelerinden).")]
        [SerializeField] CapaDortgeni _sayfaSeritli, _sayfaSeritsiz;

        /// <summary>Sekme çizimi: (sekme id, sayfa içerik kökü). Ekranlar burada sayfayı doldurur.</summary>
        public event Action<string, RectTransform> SayfaCizildi;

        public RectTransform SayfaIcerik => _sayfaIcerik;
        public SekmeSeridi Serit => _serit;
        public Dugme KapatDugmesi => _kapat;

        public void Bagla(Panel cerceve, Panel baslik, Panel kaynakHapi, Dugme kapat, SekmeSeridi serit, Panel sayfa, RectTransform sayfaIcerik)
        {
            _cerceve = cerceve;
            _baslik = baslik;
            _kaynakHapi = kaynakHapi;
            _kapat = kapat;
            _serit = serit;
            _sayfa = sayfa;
            _sayfaIcerik = sayfaIcerik;
        }

        public void SayfaYerlesimi(CapaDortgeni seritli, CapaDortgeni seritsiz)
        {
            _sayfaSeritli = seritli;
            _sayfaSeritsiz = seritsiz;
        }

        /// <summary>Şerit görünürlüğüne göre sayfa dikdörtgeni (web: nav.tabs yokken section.page wbody'yi doldurur).</summary>
        public void SeritGoster(bool goster)
        {
            if (_serit != null) _serit.gameObject.SetActive(goster);
            if (_sayfa != null) (goster ? _sayfaSeritli : _sayfaSeritsiz).Uygula((RectTransform)_sayfa.transform);
        }

        /// <summary>Başlıktaki kaynak hapı (web .wres > .wg: akçe). null/boş → gizli.</summary>
        public void KaynakAyarla(string metin)
        {
            if (_kaynakHapi == null) return;
            _kaynakHapi.gameObject.SetActive(!string.IsNullOrEmpty(metin));
            _kaynakHapi.Metni = metin;
        }

        protected override void KabukCiz(PencereAyari ayar)
        {
            if (_baslik != null) _baslik.Metni = ayar.Baslik;
            if (_serit != null)
            {
                bool goster = ayar.Sekmeler != null && ayar.Sekmeler.Count > 0;
                SeritGoster(goster);
                if (goster) _serit.Kur(ayar.Sekmeler, ayar.Sekme);
            }
        }

        protected override void Ciz(string sekme) => SayfaCizildi?.Invoke(sekme, _sayfaIcerik);
    }
}
