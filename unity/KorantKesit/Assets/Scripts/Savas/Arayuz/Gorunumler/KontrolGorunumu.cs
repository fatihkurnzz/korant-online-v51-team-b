// Alt HUD: beceri çubuğu (#skills: temel + 5 yuva + 2 iksir), bilgi satırı (#bwho), kontrol düğmeleri
// (#bctl çıkış, #bctl2 hız / Oto İksir / Otomatik). Işın hedefi yalnız düğmelerde (DokunmaAlani); geri kalan
// grafiklerde raycastTarget kapalı (üretici + TemaUygulayici).
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    public sealed class KontrolGorunumu : HudBileseni
    {
        [SerializeField] Button _cikis, _hiz, _otoIksir, _otomatik;
        HudParcasi _hizP, _otoIksirP, _otomatikP;
        MetinKalibi _hizKalip;
        readonly KarakterYazici _y = new KarakterYazici(8);
        float _sonHiz = -1f;

        public event Action CikisTiklandi, HizTiklandi, OtoIksirTiklandi, OtomatikTiklandi;

        public void DugmeleriAta(Button cikis, Button hiz, Button otoIksir, Button otomatik)
        {
            _cikis = cikis;
            _hiz = hiz;
            _otoIksir = otoIksir;
            _otomatik = otomatik;
        }

        protected override void Hazirla()
        {
            _hizP = P("hiz");
            _otoIksirP = P("oto_iksir");
            _otomatikP = P("otomatik");
            _hizKalip = Ayarlar.jeton.Kalip(bilesen, "normal", "hiz");
            Durum = "normal";
            if (_cikis != null) _cikis.onClick.AddListener(() => CikisTiklandi?.Invoke());
            if (_hiz != null) _hiz.onClick.AddListener(() => HizTiklandi?.Invoke());
            if (_otoIksir != null) _otoIksir.onClick.AddListener(() => OtoIksirTiklandi?.Invoke());
            if (_otomatik != null) _otomatik.onClick.AddListener(() => OtomatikTiklandi?.Invoke());
        }

        long _sonSaniye=-1;

        // Ortak savaş ve süreli düello aynı sabit hız alanını kullanır.
        public void HamleSayaci(long saniye)
        {
            if(_hizP==null || saniye==_sonSaniye) return;
            _sonSaniye=saniye;
            _hizP.Yaz(saniye<0?"1×":saniye+" sn");
        }

        public void Ayarla(bool otomatik, bool otoIksir, float hiz, bool hizIzinli)
        {
            if (_otomatikP != null) _otomatikP.Durum = otomatik ? "otomatik_acik" : "normal";
            if (_hizP != null)
            {
                _hizP.Durum = hizIzinli ? "normal" : "hiz_kapali";
                if (_hizKalip != null && hiz != _sonHiz)
                {
                    _sonHiz = hiz;
                    if(hiz<1f) _hizP.Yaz("0,7×");
                    else
                    {
                        _hizKalip.Yaz(_y.Sifirla(), (int)hiz);
                        _hizP.Yaz(_y);
                    }
                }
            }

            if (_hiz != null) _hiz.interactable = hizIzinli;
            // Oto İksir: jetonda yalnız açık (.on) görünüm ölçüldü; kapalı görünüm SavasHudAyarlari'ndaki tasarım kararı
            if (_otoIksirP != null)
            {
                var g = _otoIksirP.GetComponent<CanvasGroup>();
                if (g != null) g.alpha = otoIksir ? 1f : Ayarlar.otoIksirKapaliOpaklik;
            }
        }
    }
}
