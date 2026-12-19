// Üst HUD: oyuncu kartı (#ystat), hedef kartı (#btgt), dalga (#bwave), boss çubuğu (#bboss), sıra şeridi (#border),
// parti rayı (#bparty). Değerler SavasArayuzu'ndan (olay değerleri) gelir; yalnız değişen alan yazılır, sayılar ayırmasız.
using Korant.Arayuz.Bilesenler;
using UnityEngine;

namespace Korant.Savas.Arayuz
{
    public sealed class BossCubuguGorunumu : HudBileseni
    {
        HudParcasi _ad, _yuzde, _evre;
        readonly CubukBaglantisi _can = new CubukBaglantisi();
        readonly KarakterYazici _y = new KarakterYazici(16);
        MetinKalibi _yuzdeKalip;
        long _sonYuzde = -1;

        protected override void Hazirla()
        {
            _ad = P("ad");
            _yuzde = P("yuzde");
            _evre = P("evre");
            _evre?.Yaz("");
            _yuzdeKalip = Ayarlar.jeton.Kalip(bilesen, "evre2", "yuzde") ?? new MetinKalibi("{0}%");
            _can.Kur(P("cubuk_dolu"), P("cubuk_iz"), null, null);
            Durum = "evre2";
            Goster(false);
        }

        internal Dikdortgen KorunanAlan { get; private set; }

        public float Yerlesim(HudOlcekleyici o)
        {
            var kap=P("kap")?.Rt;
            if(!kap) return o.Mobil.Alan.y;
            float birim=Hud.Tema!=null ? Hud.Tema.Birim : 2f;
            var r=o.Mobil.Boss(kap.sizeDelta.x/birim,kap.sizeDelta.y/birim);
            KorunanAlan=new Dikdortgen(r.x*o.BirimPx,r.y*o.BirimPx,r.g*o.BirimPx,r.yuk*o.BirimPx);
            SolUst(kap,r.x*o.BirimPx,r.y*o.BirimPx,kap.sizeDelta.x,kap.sizeDelta.y);
            kap.localScale=Vector3.one*o.SabitOlcek;
            if(_ad!=null && _evre!=null)
            {
                var ad=_ad.Rt;
                ad.sizeDelta=new Vector2(_evre.Rt.anchoredPosition.x-ad.anchoredPosition.x-6*birim,ad.sizeDelta.y);
            }
            return r.Alt;
        }

        public void Ayarla(string ad, double can, double canMax)
        {
            if (_ad != null) _ad.Yaz(ad);
            _can.Degerler(can, canMax, Ayarlar.jeton.zaman.parlamaSn);
            long y = (long)Mathf.Ceil(SavasHudModeli.Oran(can, canMax) * 100f);
            if (_yuzde == null || y == _sonYuzde) return;
            _sonYuzde = y;
            _yuzdeKalip.Yaz(_y.Sifirla(), y);
            _yuzde.Yaz(_y);
        }

        public void Evre(string metin)
        {
            if (_evre != null) _evre.Yaz(metin);
        }

        protected override void Update()
        {
            base.Update();
            _can.Ilerle(Time.unscaledDeltaTime);
        }
    }
}
