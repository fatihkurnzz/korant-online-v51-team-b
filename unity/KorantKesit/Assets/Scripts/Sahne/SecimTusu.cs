using Korant.Motor;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Korant.Sahne
{
    // Aynı düğme başka bir eşyayı veya teklifi gösterebilir. Bırakma anında
    // yalnız aynı seçimin son basışını geçir. Klavye OnSubmit yolunu korur.
    public sealed class SecimTusu : Button
    {
        internal SecimDokunusu Dokunus { get; set; }

        public override void OnPointerDown(PointerEventData veri)
        {
            if(veri.button==PointerEventData.InputButton.Left)
                Dokunus?.Bas(this,veri.pointerId,IsActive() && IsInteractable());
            base.OnPointerDown(veri);
        }

        public override void OnPointerClick(PointerEventData veri)
        {
            if(veri.button==PointerEventData.InputButton.Left &&
                Dokunus?.Birak(this,veri.pointerId)==true)
                base.OnPointerClick(veri);
        }

        public override void OnSubmit(BaseEventData veri)
        {
            Dokunus?.Iptal();
            base.OnSubmit(veri);
        }

        protected override void OnDisable()
        {
            Dokunus?.Gizle(this);
            base.OnDisable();
        }
    }
}
