// Üst HUD: oyuncu kartı (#ystat), hedef kartı (#btgt), dalga (#bwave), boss çubuğu (#bboss), sıra şeridi (#border),
// parti rayı (#bparty). Değerler SavasArayuzu'ndan (olay değerleri) gelir; yalnız değişen alan yazılır, sayılar ayırmasız.
using Korant.Arayuz.Bilesenler;
using UnityEngine;

namespace Korant.Savas.Arayuz
{
    /// <summary>Sıra şeridi / parti rayı: web HUD11'de display:none (b3-g2.css); bileşen kurulu ama gizli başlar.</summary>
    public sealed class SiraSeridiGorunumu : HudBileseni
    {
        [SerializeField] bool _goster;

        protected override void Hazirla()
        {
            Durum = "normal";
            Goster(_goster);
        }

        public void Aktif(bool boss) => Durum = boss ? "boss" : "normal";
    }
}
