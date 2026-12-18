// Üst HUD: oyuncu kartı (#ystat), hedef kartı (#btgt), dalga (#bwave), boss çubuğu (#bboss), sıra şeridi (#border),
// parti rayı (#bparty). Değerler SavasArayuzu'ndan (olay değerleri) gelir; yalnız değişen alan yazılır, sayılar ayırmasız.
using Korant.Arayuz.Bilesenler;
using UnityEngine;

namespace Korant.Savas.Arayuz
{
    public sealed class HedefKartiGorunumu : HudBileseni
    {
        HudParcasi _ad, _alt, _portre;
        readonly CubukBaglantisi _can = new CubukBaglantisi();
        MetinKalibi _altKalip;
        readonly KarakterYazici _y = new KarakterYazici(16);
        int _sonSeviye = -1;

        protected override void Hazirla()
        {
            _ad = P("ad");
            _alt = P("alt");
            _portre = P("portre_resim");
            _altKalip = Ayarlar.jeton.Kalip(bilesen, "normal", "alt");
            _can.Kur(P("cubuk_dolu"), P("cubuk_iz"), P("cubuk_yazi"), Ayarlar.jeton.Kalip(bilesen, "normal", "cubuk_yazi"));
            Durum = "normal";
        }

        public void Kimlik(string ad, int seviye, bool boss, Sprite portre)
        {
            Durum = boss ? "boss" : "normal";
            if (_ad != null) _ad.Yaz(ad);
            if (_alt != null && _altKalip != null && seviye != _sonSeviye)
            {
                _sonSeviye = seviye;
                _altKalip.Yaz(_y.Sifirla(), seviye);
                _alt.Yaz(_y);
            }

            if (_portre != null && _portre.Resim != null)
            {
                _portre.Resim.sprite = portre;
                _portre.Resim.enabled = portre != null;
            }
        }

        public void Degerler(double can, double canMax) => _can.Degerler(can, canMax, Ayarlar.jeton.zaman.parlamaSn);

        protected override void Update()
        {
            base.Update();
            _can.Ilerle(Time.unscaledDeltaTime);
        }
    }
}
