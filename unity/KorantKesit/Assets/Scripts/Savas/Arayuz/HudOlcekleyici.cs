// HUD'un üç ölçek kuralını tuvale uygular (hesap HudDuzenVerisi'nde, saf ve sınanmış):
//   tuval: ArayuzKoku ile aynı CanvasScaler (1760×812, Match=1) — 1 CSS px = TuvalYük / cssYük birim
//   G öğeleri   : yerel ölçek = GDuzeltme (min(1, oran/2,1667) × …), konum/boyut --g ile
//   sabit px    : yerel ölçek = SabitDuzeltme (406 / cssYük) → web'deki px boyunu korur
//   dar basamak : cssGen < 760 → öğenin 667×375 düzeni; görünümler Dar bayrağıyla iç yerleşimi değiştirir
// Öğeler 880×406'da 2 birim/px ile yazılır (tasarım boyutu sabit; ölçek yerel ölçekle verilir).
// Ekran boyutu/dpi değişmedikçe bir şey yapmaz (LateUpdate'te iki tamsayı karşılaştırması).
using System;
using System.Collections.Generic;
using Korant.Arayuz;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    [Serializable]
    public sealed class HudYerlesimi
    {
        public string id;
        public RectTransform rt;
    }

    [DisallowMultipleComponent]
    public sealed class HudOlcekleyici : MonoBehaviour
    {
        [SerializeField] SavasHudAyarlari _ayarlar;
        [SerializeField] List<HudYerlesimi> _ogeler = new List<HudYerlesimi>();
        [Tooltip(">0 ise CSS piksel oranı (dpr) bu değer; 0 → Screen.dpi / ayarlar.dpiTabani")]
        [SerializeField] float _elleDpr;

        int _w = -1, _h = -1;
        float _dpi = -1;
        bool _elle;
        Rect _guvenli;
        public MobilSavasDuzeni Mobil { get; private set; }

        public float CssGen { get; private set; } = 880f;
        public float CssYuk { get; private set; } = 406f;
        /// <summary>Tuval birimi / CSS px.</summary>
        public float BirimPx { get; private set; } = 2f;
        public bool Dar { get; private set; }
        public float GOlcek { get; private set; } = 1f;
        public float SabitOlcek { get; private set; } = 1f;
        public float Dpr { get; private set; } = 1f;
        /// <summary>Ekran pikseli → tuval birimi (Match=1: TuvalYük / Screen.height).</summary>
        public float EkranBirim { get; private set; } = 1f;

        public event Action Degisti;

        public void Tanimla(SavasHudAyarlari ayarlar, List<HudYerlesimi> ogeler)
        {
            _ayarlar = ayarlar;
            _ogeler = ogeler;
        }

        public void Ekle(string id, RectTransform rt) => _ogeler.Add(new HudYerlesimi { id = id, rt = rt });

        void LateUpdate()
        {
            if (_elle) return;
            if (Screen.width == _w && Screen.height == _h && Mathf.Approximately(Screen.dpi, _dpi) && Screen.safeArea==_guvenli) return;
            _dpi = Screen.dpi;
            float dpr = _elleDpr > 0f ? _elleDpr : _ayarlar != null && _dpi > 0f ? Mathf.Max(1f, _dpi / _ayarlar.dpiTabani) : 1f;
            Uygula(Screen.width, Screen.height, dpr, Screen.safeArea);
        }

        /// <summary>Kabul çekimi gibi sabit boyut: LateUpdate artık ekranı izlemez.</summary>
        public void ElleUygula(int pxGen, int pxYuk, float dpr)
        {
            _elle = true;
            Uygula(pxGen, pxYuk, dpr);
        }

        public void Uygula(int pxGen, int pxYuk, float dpr)
        {
            Uygula(pxGen,pxYuk,dpr,new Rect(0,0,pxGen,pxYuk));
        }

        void Uygula(int pxGen,int pxYuk,float dpr,Rect guvenli)
        {
            _guvenli=guvenli;
            _w = pxGen;
            _h = pxYuk;
            if (_ayarlar == null || pxYuk <= 0 || pxGen <= 0) return;
            var d = _ayarlar.duzen;
            Mobil=new MobilSavasDuzeni(d,pxGen,pxYuk,dpr,
                new Dikdortgen(guvenli.x,guvenli.y,guvenli.width,guvenli.height));
            dpr=Dpr=Mobil.Dpr;
            CssGen = pxGen / dpr;
            CssYuk = pxYuk / dpr;
            BirimPx = ArayuzKoku.ReferansYukseklik / CssYuk;
            EkranBirim = ArayuzKoku.ReferansYukseklik / pxYuk;
            Dar = Mobil.Dar;
            GOlcek = d.GDuzeltme(Mobil.Alan.g,Mobil.Alan.yuk)*Mobil.Alan.yuk/CssYuk;
            SabitOlcek = d.SabitDuzeltme(CssYuk);
            for (int i = 0; i < _ogeler.Count; i++)
            {
                var y = _ogeler[i];
                if (y?.rt == null) continue;
                var o = d.Bul(y.id);
                if (o == null) continue;
                // Sonuç kutusu içerikle birlikte SonucPaneli tarafından yerleştirilir.
                if(o.id!="sonuc.kutu") Yerlestir(y.rt, o, Mobil.Oge(o.id));
            }

            Degisti?.Invoke();
        }

        void Yerlestir(RectTransform rt, OgeDuzeni o, Dikdortgen r)
        {
            if (o.yatay == YatayCapa.TamEkran)
            {
                rt.anchorMin = Vector2.zero;
                rt.anchorMax = Vector2.one;
                rt.offsetMin = rt.offsetMax = Vector2.zero;
                rt.localScale = Vector3.one;
                return;
            }

            float s = o.rejim == OlcekRejimi.G ? GOlcek : SabitOlcek;
            s*=Mobil.DugmeOlcegi(o);
            bool icerik = HudDuzenVerisi.IcerikGenisligi(o.id);
            // içerik genişlikli öğe ortasından, diğerleri sol üstten yerleşir
            float pivotX = icerik ? 0.5f : 0f;
            rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(pivotX, 1f);
            rt.localScale = new Vector3(s, s, 1f);
            rt.anchoredPosition = new Vector2((icerik ? r.OrtaX : r.x) * BirimPx, -r.y * BirimPx);
            var boyut = new Vector2(r.g * BirimPx / s, r.yuk * BirimPx / s);
            if (HudDuzenVerisi.IcerikYuksekligi(o.id))
            {
                rt.pivot = new Vector2(0f, 0.5f);
                rt.anchoredPosition = new Vector2(r.x * BirimPx, -r.OrtaY * BirimPx);
                boyut.y = rt.sizeDelta.y;
            }

            rt.sizeDelta = boyut;
        }

        /// <summary>CSS px (sol üst köken) → tuvalin sol üst köşesine göre birim (anchoredPosition, y aşağı negatif).</summary>
        public Vector2 CssdenTuvale(float x, float y) => new Vector2(x * BirimPx, -y * BirimPx);

        /// <summary>Ekran pikseli (sol alt köken) → tuval birimi (sol üst köken, y negatif).</summary>
        public Vector2 EkrandanTuvale(Vector3 ekran) => new Vector2(ekran.x * EkranBirim, -(_h - ekran.y) * EkranBirim);
    }
}
