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
        [SerializeField] Image[] _simgeler;
        [SerializeField] TMPro.TMP_Text[] _isaretler;
        readonly EtkiSeridi _etkiler=new EtkiSeridi();
        HudParcasi _seviye;

        public bool EtkiVar => _etkiler.Adet>0;
        public bool EtkiHazir
        {
            get
            {
                if(_simgeler?.Length!=EtkiSeridi.Kapasite || _isaretler?.Length!=EtkiSeridi.Kapasite) return false;
                for(int i=0;i<EtkiSeridi.Kapasite;i++)
                    if(!_simgeler[i] || !_isaretler[i] || !_simgeler[i].preserveAspect || _simgeler[i].raycastTarget || _isaretler[i].raycastTarget) return false;
                return true;
            }
        }

        public void EtkiAta(Image[] simgeler,TMPro.TMP_Text[] isaretler)
        {
            _simgeler=simgeler;
            _isaretler=isaretler;
        }

        protected override void DurumDegisti()
        {
            // Jetonun sabit örnek çiftini savaşçının gerçek etkileriyle karıştırma.
            Goster(P("durum_iyi"),false);
            Goster(P("durum_kotu"),false);
            base.DurumDegisti();
        }

        public void EtkileriYaz(IReadOnlyList<string> kodlar)
        {
            if(!_etkiler.Guncelle(kodlar) || !EtkiHazir) return;
            float birim=Hud.Tema!=null ? Hud.Tema.Birim : 2f;
            Rt.sizeDelta=new Vector2(Rt.sizeDelta.x,_etkiler.Boy*birim);
            for(int i=0;i<EtkiSeridi.Kapasite;i++)
            {
                var resim=_simgeler[i];
                var yazi=_isaretler[i];
                bool fazla=i==_etkiler.Simge && _etkiler.Fazla>0;
                bool gorunur=i<_etkiler.Simge || fazla;
                resim.sprite=i<_etkiler.Simge ? Ayarlar.DurumIkonu(_etkiler.Kod(i)) : null;
                resim.gameObject.SetActive(gorunur);
                yazi.text=fazla ? "+"+_etkiler.Fazla : gorunur && !resim.sprite ? "?" : "";
                if(!gorunur) continue;
                resim.color=resim.sprite ? Color.white : (Color)new Color32(31,25,22,244);
                SolUst(resim.rectTransform,_etkiler.Sol(i)*birim,EtkiSeridi.CubukBoyu*birim,
                    EtkiSeridi.Kenar*birim,EtkiSeridi.Kenar*birim);
            }
        }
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

        public bool Canli { get; private set; } = true;
        bool _hedef;

        public void Hedeflenebilir(bool acik,bool canli)
        {
            Canli=canli;
            _hedef=acik && canli;
            if(_dugme!=null) _dugme.interactable=_hedef;
            if(!canli) Kadrajda(false);
            else if(Grup!=null) Grup.blocksRaycasts=_hedef && Gorunur;
        }

        // Devre dışı Button da ışını kesebilir. Arkadaki seçilebilir birime dokunmayı engelleme.
        public void Kadrajda(bool gorunur)
        {
            if(Grup==null) return;
            gorunur &= Canli;
            if(Gorunur!=gorunur) Grup.alpha=gorunur?1f:0f;
            bool engel=gorunur && _hedef;
            if(Grup.blocksRaycasts!=engel) Grup.blocksRaycasts=engel;
        }

        protected override void Update()
        {
            base.Update();
            _can.Ilerle(Time.unscaledDeltaTime);
        }
    }
}
