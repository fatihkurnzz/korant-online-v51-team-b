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
            _yuzdeKalip = Ayarlar.jeton.Kalip(bilesen, "evre2", "yuzde") ?? new MetinKalibi("{0}%");
            _can.Kur(P("cubuk_dolu"), P("cubuk_iz"), null, null);
            Durum = "evre2";
            Goster(false);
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
