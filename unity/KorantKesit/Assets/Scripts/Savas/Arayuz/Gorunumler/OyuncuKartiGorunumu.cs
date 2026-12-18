// Üst HUD: oyuncu kartı (#ystat), hedef kartı (#btgt), dalga (#bwave), boss çubuğu (#bboss), sıra şeridi (#border),
// parti rayı (#bparty). Değerler SavasArayuzu'ndan (olay değerleri) gelir; yalnız değişen alan yazılır, sayılar ayırmasız.
using Korant.Arayuz.Bilesenler;
using UnityEngine;

namespace Korant.Savas.Arayuz
{
    public sealed class OyuncuKartiGorunumu : HudBileseni
    {
        HudParcasi _ad, _sv, _portre;
        readonly CubukBaglantisi _can = new CubukBaglantisi(), _mana = new CubukBaglantisi();
        MetinKalibi _svKalip;
        readonly KarakterYazici _y = new KarakterYazici(16);

        protected override void Hazirla()
        {
            _ad = P("ad");
            _sv = P("sv");
            _portre = P("portre_resim");
            _svKalip = Ayarlar.jeton.Kalip(bilesen, "normal", "sv");
            _can.Kur(P("can_dolu"), P("can_iz"), P("can_yazi"), Ayarlar.jeton.Kalip(bilesen, "normal", "can_yazi"));
            _mana.Kur(P("mana_dolu"), null, P("mana_yazi"), Ayarlar.jeton.Kalip(bilesen, "normal", "mana_yazi"));
            Durum = "normal";
        }

        public void Kimlik(string ad, int seviye, Sprite portre)
        {
            if (_sv != null && _svKalip != null)
            {
                _svKalip.Yaz(_y.Sifirla(), seviye);
                _sv.Yaz(_y);
            }

            if (_ad != null)
            {
                _ad.Yaz(ad);
                // web: <b class="ynm"><i class="ysv">Sv.3</i> Ardanver</b> — ad, seviye etiketinin ardından başlar
                if (_sv != null && _sv.Yazi != null && _ad.Yazi != null)
                {
                    float sag = _sv.SonStil != null && !float.IsNaN(_sv.SonStil.kenarBoslugu.y) ? _sv.SonStil.kenarBoslugu.y : 0f;
                    var m = _ad.Yazi.margin;
                    m.x = _sv.Yazi.preferredWidth + Mathf.Max(sag, _sv.Yazi.fontSize * .42f);
                    _ad.Yazi.margin = m;
                    if (!_ad.Yazi.enableAutoSizing) _ad.Yazi.fontSizeMax = _ad.Yazi.fontSize;
                    _ad.Yazi.fontSizeMin = _ad.Yazi.fontSizeMax * .68f;
                    _ad.Yazi.enableAutoSizing = true;
                    _ad.Yazi.textWrappingMode = TMPro.TextWrappingModes.NoWrap;
                    _ad.Yazi.overflowMode = TMPro.TextOverflowModes.Ellipsis;
                }
            }

            if (_portre != null && _portre.Resim != null)
            {
                _portre.Resim.sprite = portre;
                _portre.Resim.enabled = portre != null;
            }
        }

        public void Degerler(double can, double canMax, double mp, double mpMax, bool dusuk)
        {
            Durum = dusuk ? "dusuk_can" : "normal";
            _can.Degerler(can, canMax, Ayarlar.jeton.zaman.parlamaSn);
            _mana.Degerler(mp, mpMax, Ayarlar.jeton.zaman.parlamaSn);
        }

        protected override void Update()
        {
            base.Update();
            _can.Ilerle(Time.unscaledDeltaTime);
        }
    }
}
