// Alt HUD: beceri çubuğu (#skills: temel + 5 yuva + 2 iksir), bilgi satırı (#bwho), kontrol düğmeleri
// (#bctl çıkış, #bctl2 hız / Oto İksir / Otomatik). Işın hedefi yalnız düğmelerde (DokunmaAlani); geri kalan
// grafiklerde raycastTarget kapalı (üretici + TemaUygulayici).
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    public sealed class BeceriYuvasi : HudBileseni
    {
        [SerializeField] Button _dugme;
        HudParcasi _mana, _kilit, _bekleme, _ad, _ikon;
        MetinKalibi _kilitKalip;
        readonly KarakterYazici _y = new KarakterYazici(16);
        int _sonMp = -1, _sonBekleme = -1, _sonKilit = -1;
        public int Sira { get; set; }
        public event Action<int> Tiklandi;

        public void DugmeAta(Button b) => _dugme = b;

        protected override void Hazirla()
        {
            _mana = P("mana");
            _kilit = P("kilit_seviye");
            _bekleme = P("bekleme");
            _ad = P("ad");
            _ikon = P("ikon_resim");
            _kilitKalip = Ayarlar.jeton.Kalip(bilesen, BeceriDurumlari.Kilitli, "kilit_seviye");
            if (_dugme != null) _dugme.onClick.AddListener(() => Tiklandi?.Invoke(Sira));
            Durum = BeceriDurumlari.Bos;
        }

        public void Ayarla(in BeceriYuvaVerisi v, double mp, bool secili)
        {
            Durum = BeceriDurumlari.Hesapla(v.Bos, v.Kilitli, v.Bekleme, v.MpBedeli, mp, v.Kullanilabilir, secili);
            if (_dugme != null) _dugme.interactable = BeceriDurumlari.Tiklanir(Durum);
            if (_ad != null) _ad.Yaz(v.Ad);
            if (_ikon != null && _ikon.Resim != null)
            {
                _ikon.Resim.enabled = v.Ikon != null;
                if (v.Ikon != null) _ikon.Resim.sprite = v.Ikon;
            }

            if (_mana != null && v.MpBedeli != _sonMp)
            {
                _sonMp = v.MpBedeli;
                _mana.Yaz(_y.Sifirla().Sayi(v.MpBedeli));
            }

            if (_bekleme != null && v.Bekleme != _sonBekleme)
            {
                _sonBekleme = v.Bekleme;
                _bekleme.Yaz(_y.Sifirla().Sayi(v.Bekleme));
            }

            if (_kilit != null && _kilitKalip != null && v.KilitSeviye != _sonKilit)
            {
                _sonKilit = v.KilitSeviye;
                _kilitKalip.Yaz(_y.Sifirla(), v.KilitSeviye);
                _kilit.Yaz(_y);
            }
        }

        public void Etkilesim(bool acik)
        {
            if (_dugme != null) _dugme.interactable = acik && BeceriDurumlari.Tiklanir(Durum);
        }
    }
}
