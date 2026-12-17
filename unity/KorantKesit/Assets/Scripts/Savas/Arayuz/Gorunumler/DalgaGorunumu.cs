// Üst HUD: oyuncu kartı (#ystat), hedef kartı (#btgt), dalga (#bwave), boss çubuğu (#bboss), sıra şeridi (#border),
// parti rayı (#bparty). Değerler SavasArayuzu'ndan (olay değerleri) gelir; yalnız değişen alan yazılır, sayılar ayırmasız.
using Korant.Arayuz.Bilesenler;
using UnityEngine;

namespace Korant.Savas.Arayuz
{
    public sealed class DalgaGorunumu : HudBileseni
    {
        HudParcasi _buyuk;
        MetinKalibi _kalip;
        readonly KarakterYazici _y = new KarakterYazici(24);

        protected override void Hazirla()
        {
            _buyuk = P("buyuk");
            _kalip = Ayarlar.jeton.Kalip(bilesen, "normal", "buyuk");
            Durum = "normal";
        }

        /// <summary>dalga: 0 tabanlı (battle.js wave); web: n &gt; 1 ? "Dalga w+1 / n" : "Savaş".</summary>
        public void Ayarla(int dalga, int toplam, bool anit=false)
        {
            if (_buyuk == null) return;
            if (toplam > 1 && _kalip != null)
            {
                _kalip.Yaz(_y.Sifirla(), dalga + 1, toplam);
                _buyuk.Yaz(_y);
            }
            else _buyuk.Yaz(anit?"Anıt":Ayarlar.tekDalgaMetni);
        }

        public void Sancak(int dalga, int toplam, int biz, int rakip)
        {
            _buyuk?.Yaz("R"+(dalga+1)+"/"+toplam+" · "+biz+"–"+rakip);
        }

        /// <summary>İçerik genişliği (dalga kabı max-content): çıkış düğmesi bunun sağına yerleşir.</summary>
        public float IcerikGenisligi => _buyuk != null && _buyuk.Yazi != null ? _buyuk.Yazi.preferredWidth : 0f;
    }
}
