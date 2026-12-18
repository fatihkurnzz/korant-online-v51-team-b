// Sahnenin önündeki görünmez dokunma alanı (HUD'un en arkasında): hedef seçimi için ekran noktasını SavasArayuzu'na iletir.
using UnityEngine;
using UnityEngine.EventSystems;

namespace Korant.Savas.Arayuz
{
    /// <summary>Sahnenin önündeki görünmez dokunma alanı (en arkadaki HUD öğesi): hedef seçimi için ekran noktasını iletir.</summary>
    public sealed class SahneDokunmaAlani : MonoBehaviour, IPointerDownHandler, IPointerClickHandler
    {
        [SerializeField] SavasArayuzu _hud;

        public void Ata(SavasArayuzu hud) => _hud = hud;

        int parmak,surum;
        bool basildi;
        void OnDisable() => basildi=false;

        public void OnPointerDown(PointerEventData e)
        {
            basildi=e.button==PointerEventData.InputButton.Left && _hud!=null && _hud.SecimBekliyor;
            if(!basildi) return;
            parmak=e.pointerId;
            surum=_hud.SecimSurumu;
        }

        public void OnPointerClick(PointerEventData e)
        {
            if(!basildi || e.pointerId!=parmak || e.button!=PointerEventData.InputButton.Left) return;
            basildi=false;
            if(!_hud || !_hud.SecimBekliyor || surum!=_hud.SecimSurumu || !_hud.Olcekleyici) return;
            var fark=e.position-e.pressPosition;
            if(SavasDokunusu.Tiklama(fark.x,fark.y,_hud.Olcekleyici.Dpr)) _hud.SahneyeDokunuldu(e.position);
        }
    }
}
