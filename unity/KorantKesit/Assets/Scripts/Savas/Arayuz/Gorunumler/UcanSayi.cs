// Sahne üstü HUD: baş üstü göstergeleri (.hud 88×22 px, sabit px) ve uçan sayılar (#overlay .float). İkisi de havuzlu,
// kendi alt tuvallerinde; her kare yalnız konum/ölçek/alfa yazılır (ayırma yok). Konum: BirimGorunumu.CanCubuguCapasi
// (yoksa birim kökü) → kamera izdüşümü → tuval birimi. Kabul çekiminde konum doğrudan CSS px verilir (SabitKonum).
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    public sealed class UcanSayi : HudBileseni
    {
        public HudParcasi Yazi { get; private set; }
        public Vector3 Dunya;
        public Transform Capa;
        public Vector2 SabitCss;
        public bool SabitVar;
        public float Dx, Kalan, Yas;
        public int Satir;
        internal Vector2 MetinBoyu;

        protected override void Hazirla()
        {
            Yazi = P("yazi");
            Durum = "hasar";
        }
    }
}
