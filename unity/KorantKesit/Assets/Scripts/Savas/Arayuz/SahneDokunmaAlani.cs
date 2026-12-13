// Sahnenin önündeki görünmez dokunma alanı (HUD'un en arkasında): hedef seçimi için ekran noktasını SavasArayuzu'na iletir.
using UnityEngine;
using UnityEngine.EventSystems;

namespace Korant.Savas.Arayuz
{
    /// <summary>Sahnenin önündeki görünmez dokunma alanı (en arkadaki HUD öğesi): hedef seçimi için ekran noktasını iletir.</summary>
    public sealed class SahneDokunmaAlani : MonoBehaviour, IPointerClickHandler
    {
        [SerializeField] SavasArayuzu _hud;

        public void Ata(SavasArayuzu hud) => _hud = hud;

        public void OnPointerClick(PointerEventData e)
        {
            if (_hud != null && _hud.SecimBekliyor) _hud.SahneyeDokunuldu(e.position);
        }
    }
}
