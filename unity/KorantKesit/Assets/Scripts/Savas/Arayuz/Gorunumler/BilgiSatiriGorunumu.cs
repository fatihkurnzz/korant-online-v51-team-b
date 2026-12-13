// Alt HUD: beceri çubuğu (#skills: temel + 5 yuva + 2 iksir), bilgi satırı (#bwho), kontrol düğmeleri
// (#bctl çıkış, #bctl2 hız / Oto İksir / Otomatik). Işın hedefi yalnız düğmelerde (DokunmaAlani); geri kalan
// grafiklerde raycastTarget kapalı (üretici + TemaUygulayici).
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    /// <summary>
    /// #bwho: &lt;b&gt;ad — beceri&lt;/b&gt; · &lt;span&gt;açıklama&lt;/span&gt; satır içi akış. Başlık genişliği metinden, ayırıcı (satırın
    /// kendi metni "·") ile açıklama onun ardından; aradaki boşluk prefab'daki ölçülen yerleşimden (jeton 880×406).
    /// </summary>
    public sealed class BilgiSatiriGorunumu : HudBileseni
    {
        HudParcasi _baslik, _aciklama, _satir;
        float _bosluk = -1f;

        protected override void Hazirla()
        {
            _baslik = P("baslik");
            _aciklama = P("aciklama");
            _satir = P("satir");
            if (_baslik != null && _aciklama != null)
                _bosluk = Mathf.Max(0f, _aciklama.Rt.anchoredPosition.x - (_baslik.Rt.anchoredPosition.x + _baslik.Rt.sizeDelta.x));
            Durum = "normal";
            Goster(false);
        }

        public void Ayarla(string baslik, string aciklama)
        {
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
