// Sahne üstü HUD: baş üstü göstergeleri (.hud 88×22 px, sabit px) ve uçan sayılar (#overlay .float). İkisi de havuzlu,
// kendi alt tuvallerinde; her kare yalnız konum/ölçek/alfa yazılır (ayırma yok). Konum: BirimGorunumu.CanCubuguCapasi
// (yoksa birim kökü) → kamera izdüşümü → tuval birimi. Kabul çekiminde konum doğrudan CSS px verilir (SabitKonum).
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    public sealed class BasUstuGostergesi : HudBileseni
    {
        [SerializeField] Button _dugme;
        HudParcasi _seviye;
        readonly CubukBaglantisi _can = new CubukBaglantisi(), _mana = new CubukBaglantisi(), _sira = new CubukBaglantisi();
        readonly KarakterYazici _y = new KarakterYazici(8);
        int _sonSeviye = -1;

        public int BirimId { get; set; } = -1;
        public Transform Capa { get; set; }
        public bool SabitKonumVar { get; private set; }
        public Vector2 SabitKonumCss { get; private set; }
        public event Action<int> Tiklandi;

        public void DugmeAta(Button b) => _dugme = b;

        protected override void Hazirla()
        {
            _seviye = P("seviye");
            _can.Kur(P("can_dolu"), P("can_iz"), null, null);
            _mana.Kur(P("mana_dolu"), null, null, null);
            _sira.Kur(P("sira_dolumu_dolu"), null, null, null);
            if (_dugme != null) _dugme.onClick.AddListener(() => Tiklandi?.Invoke(BirimId));
            Durum = "oyuncu_aktif";
        }

        public void SabitKonum(bool var, Vector2 css)
        {
            SabitKonumVar = var;
            SabitKonumCss = css;
        }

        public void Seviye(int sv)
        {
            if (_seviye == null || sv == _sonSeviye) return;
            _sonSeviye = sv;
            _seviye.Yaz(_y.Sifirla().Sayi(sv));
        }

        public void Degerler(double can, double canMax, double mp, double mpMax)
        {
            _can.Degerler(can, canMax, Ayarlar.jeton.zaman.parlamaSn);
            _mana.Degerler(mp, mpMax, 0f);
        }

        /// <summary>Sıra dolumu (tm): motor arayüzü göndermiyor (eksik); 0..1 verilirse çizilir.</summary>
        public void SiraDolumu(float oran) => _sira.Degerler(oran, 1, 0f);

        public void Hedeflenebilir(bool acik)
        {
            if (_dugme != null) _dugme.interactable = acik;
        }

        protected override void Update()
        {
            base.Update();
            _can.Ilerle(Time.unscaledDeltaTime);
        }
    }
}
