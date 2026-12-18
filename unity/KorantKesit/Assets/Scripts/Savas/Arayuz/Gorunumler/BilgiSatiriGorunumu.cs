// Alt HUD: beceri çubuğu (#skills: temel + 5 yuva + 2 iksir), bilgi satırı (#bwho), kontrol düğmeleri
// (#bctl çıkış, #bctl2 hız / Oto İksir / Otomatik). Işın hedefi yalnız düğmelerde (DokunmaAlani); geri kalan
// grafiklerde raycastTarget kapalı (üretici + TemaUygulayici).
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    /// <summary>
    /// Oyuncu seçiminde kısa yönerge ve dokunarak açılan açıklama.
    /// Referans görüntüleri için Ayarla, jetonun satır içi akışını korur.
    /// </summary>
    public sealed class BilgiSatiriGorunumu : HudBileseni
    {
        HudParcasi _baslik, _aciklama, _satir;
        float _bosluk = -1f;
        [SerializeField] Button _ayrinti, _satirDugmesi;
        HudParcasi _etiket;
        string _yonerge, _detay;
        bool _acik;

        public void AyrintiAta(Button ayrinti,Button satir)
        {
            _ayrinti=ayrinti;
            _satirDugmesi=satir;
        }

        public bool AyrintiHazir => _ayrinti && _ayrinti.targetGraphic && _satirDugmesi &&
            _satirDugmesi.targetGraphic && _ayrinti.TryGetComponent<HudParcasi>(out var p) && p.Yazi!=null;

        protected override void Hazirla()
        {
            _baslik = P("baslik");
            _aciklama = P("aciklama");
            _satir = P("satir");
            if (_baslik != null && _aciklama != null)
                _bosluk = Mathf.Max(0f, _aciklama.Rt.anchoredPosition.x - (_baslik.Rt.anchoredPosition.x + _baslik.Rt.sizeDelta.x));
            if(AyrintiHazir)
            {
                _etiket=_ayrinti.GetComponent<HudParcasi>();
                _ayrinti.onClick.AddListener(AyrintiDegistir);
                _satirDugmesi.onClick.AddListener(AyrintiDegistir);
            }
            Durum = "normal";
            Goster(false);
        }

        public void Secim(string baslik,string yonerge,string detay)
        {
            _acik=false;
            _yonerge=yonerge;
            _detay=detay;
            _baslik.Yaz(baslik);
            if(_etiket) _etiket.gameObject.SetActive(!string.IsNullOrWhiteSpace(detay));
            if(_satir.Yazi) _satir.Yazi.enabled=false;
            Goster(true);
            Yerlesim(Hud.Olcekleyici);
        }

        void AyrintiDegistir()
        {
            if(_yonerge==null || string.IsNullOrWhiteSpace(_detay)) return;
            _acik=!_acik;
            Yerlesim(Hud.Olcekleyici);
        }

        public void Yerlesim(HudOlcekleyici o)
        {
            if(_yonerge==null || !o || o.Mobil.Dpr<=0) return;
            float birim=Hud.Tema!=null ? Hud.Tema.Birim : 2f;
            var r=o.Mobil.BeceriBilgisi(_acik);
            SolUst(_satir.Rt,r.x*o.BirimPx,r.y*o.BirimPx,r.g*birim,r.yuk*birim);
            _satir.Rt.localScale=Vector3.one*o.SabitOlcek;
            if(_etiket)
            {
                var d=o.Mobil.Ayrinti();
                SolUst(_etiket.Rt,d.x*o.BirimPx,d.y*o.BirimPx,d.g*birim,d.yuk*birim);
                _etiket.Rt.localScale=Vector3.one*o.SabitOlcek;
                _etiket.Yaz(_acik ? "Kapat" : "Ayrıntı");
            }

            void Satir(HudParcasi p,float y,float boy,float punto,bool sar)
            {
                SolUst(p.Rt,6*birim,y*birim,(r.g-12)*birim,boy*birim);
                var t=p.Yazi;
                t.richText=false;
                t.alignment=TMPro.TextAlignmentOptions.Center;
                t.textWrappingMode=sar ? TMPro.TextWrappingModes.Normal : TMPro.TextWrappingModes.NoWrap;
                t.overflowMode=TMPro.TextOverflowModes.Ellipsis;
                t.enableAutoSizing=true;
                t.fontSizeMin=10*birim;
                t.fontSizeMax=punto*birim*Hud.SayiOlcegi;
            }
            Satir(_baslik,1,21,15,false);
            Satir(_aciklama,22,r.yuk-24,14,_acik);
            _aciklama.Yaz(_acik ? _yonerge+"\n"+_detay : _yonerge);
        }

        public void Ayarla(string baslik, string aciklama)
        {
            _yonerge=_detay=null;
            _acik=false;
            if(_etiket) _etiket.gameObject.SetActive(false);
            if (_baslik != null) _baslik.Yaz(baslik);
            if (_aciklama != null) _aciklama.Yaz(aciklama);
            bool var = !string.IsNullOrEmpty(baslik);
            if (var) Akit(!string.IsNullOrEmpty(aciklama));
            Goster(var);
        }

        /// <summary>Olay anında (seçim değişince) bir kez: başlık metin genişliği → ayırıcı → açıklama.</summary>
        void Akit(bool aciklamaVar)
        {
            if (_baslik == null || _baslik.Yazi == null || _aciklama == null || _bosluk < 0f) return;
            var b = _baslik.Rt;
            float bg = _baslik.Yazi.preferredWidth;
            b.sizeDelta = new Vector2(bg, b.sizeDelta.y);
            float x = b.anchoredPosition.x + bg;
            if (_satir != null && _satir.Yazi != null)
            {
                var a = _satir.Yazi.rectTransform;
                a.anchorMin = a.anchorMax = new Vector2(0f, 1f);
                a.pivot = new Vector2(0f, 1f);
                a.anchoredPosition = new Vector2(x, b.anchoredPosition.y);
                a.sizeDelta = new Vector2(_bosluk, b.sizeDelta.y);
                _satir.Yazi.alignment = TMPro.TextAlignmentOptions.Center;
                _satir.Yazi.enabled = aciklamaVar;
            }

            var r = _aciklama.Rt;
            r.anchoredPosition = new Vector2(x + _bosluk, r.anchoredPosition.y);
        }
    }
}
