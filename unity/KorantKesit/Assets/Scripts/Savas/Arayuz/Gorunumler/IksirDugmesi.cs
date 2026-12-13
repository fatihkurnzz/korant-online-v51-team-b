// Alt HUD: beceri çubuğu (#skills: temel + 5 yuva + 2 iksir), bilgi satırı (#bwho), kontrol düğmeleri
// (#bctl çıkış, #bctl2 hız / Oto İksir / Otomatik). Işın hedefi yalnız düğmelerde (DokunmaAlani); geri kalan
// grafiklerde raycastTarget kapalı (üretici + TemaUygulayici).
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    public sealed class IksirDugmesi : HudBileseni
    {
        [SerializeField] Button _dugme;
        [SerializeField] bool _mana;
        HudParcasi _sayi;
        readonly KarakterYazici _y = new KarakterYazici(8);
        int _son = -1;
        public bool Mana => _mana;
        public event Action<bool> Tiklandi;

        public void Tanim(Button b, bool mana)
        {
            _dugme = b;
            _mana = mana;
        }

        protected override void Hazirla()
        {
            _sayi = P("sayi");
            if (_dugme != null) _dugme.onClick.AddListener(() => Tiklandi?.Invoke(_mana));
            Durum = _mana ? "mana" : "can";
        }

        /// <summary>kalan &lt; 0: bilinmiyor (web '–').</summary>
        public void Ayarla(int kalan, bool izin)
        {
            Durum = BeceriDurumlari.Iksir(_mana, kalan < 0 ? 1 : kalan, izin);
            if (_dugme != null) _dugme.interactable = Durum != "devre_disi";
            if (_sayi == null || kalan == _son) return;
            _son = kalan;
            if (kalan < 0) _sayi.Yaz("–");
            else _sayi.Yaz(_y.Sifirla().Sayi(kalan));
        }

        public void Etkilesim(bool acik)
        {
            if (_dugme != null) _dugme.interactable = acik && Durum != "devre_disi";
        }
    }
}
