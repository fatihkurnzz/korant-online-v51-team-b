// Alt HUD: beceri çubuğu (#skills: temel + 5 yuva + 2 iksir), bilgi satırı (#bwho), kontrol düğmeleri
// (#bctl çıkış, #bctl2 hız / Oto İksir / Otomatik). Işın hedefi yalnız düğmelerde (DokunmaAlani); geri kalan
// grafiklerde raycastTarget kapalı (üretici + TemaUygulayici).
using System;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    public sealed class BeceriCubuguGorunumu : HudBileseni
    {
        [SerializeField] BeceriYuvasi[] _yuvalar = new BeceriYuvasi[0];
        [SerializeField] IksirDugmesi[] _iksirler = new IksirDugmesi[0];
        int _seciliYuva = -1;
        bool _dar;

        public BeceriYuvasi[] Yuvalar => _yuvalar;
        public IksirDugmesi[] Iksirler => _iksirler;

        public void YuvalariAta(BeceriYuvasi[] yuvalar, IksirDugmesi[] iksirler)
        {
            _yuvalar = yuvalar;
            _iksirler = iksirler;
        }

        protected override void Hazirla()
        {
            Durum = "normal";
            for (int i = 0; i < _yuvalar.Length; i++)
            {
                _yuvalar[i].Sira = i;
                _yuvalar[i].Kur(Hud, Ayarlar);
            }

            for (int i = 0; i < _iksirler.Length; i++) _iksirler[i].Kur(Hud, Ayarlar);
        }

        public void Etkilesim(bool acik)
        {
            for (int i = 0; i < _yuvalar.Length; i++) _yuvalar[i].Etkilesim(acik);
            for (int i = 0; i < _iksirler.Length; i++) _iksirler[i].Etkilesim(acik);
        }

        public void Secili(int yuva)
        {
            _seciliYuva = yuva;
            Yerlesim(_dar);
        }

        /// <summary>Yuva konumları HudDuzenVerisi'nden (geniş: 50/7/11/8 px, dar: 44/5/8/6 px — ölçümden). Boş yuva
        /// (jetonda beceri@bos.dugme display:none) ızgarada yer kaplamaz: web'deki gibi kalanlar sola kayar.</summary>
        public void Yerlesim(bool dar)
        {
            _dar = dar;
            var d = Ayarlar.duzen;
            var s = dar ? d.beceriDar : d.beceriGenis;
            float birim = Hud != null && Hud.Tema != null ? Hud.Tema.Birim : 2f;
            float olcek = d.beceriGenis.yuva > 0 ? s.yuva / d.beceriGenis.yuva : 1f;
            var kap = P("kap");
            var kapRt = kap != null ? kap.Rt : Rt; // yuvalar kap parçasının çocukları (üretici)
            int toplam = _yuvalar.Length + _iksirler.Length, n = 0;
            for (int i = 0; i < toplam; i++)
            {
                RectTransform rt;
                if (i < _yuvalar.Length)
                {
                    var y = _yuvalar[i];
                    bool bos = y.Durum == BeceriDurumlari.Bos;
                    if (y.gameObject.activeSelf == bos) y.gameObject.SetActive(!bos);
                    if (bos) continue;
                    rt = y.Rt;
                }
                else rt = _iksirler[i - _yuvalar.Length].Rt;

                float x = s.dolguX + n * (s.yuva + s.aralik) + (i == _seciliYuva ? d.seciliOteleme : 0f);
                rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
                rt.pivot = new Vector2(0f, 1f);
                rt.anchoredPosition = new Vector2(x * birim, -s.dolguY * birim);
                rt.localScale = new Vector3(olcek, olcek, 1f);
                n++;
            }

            if (n == 0) return;
            float siraGen = n * s.yuva + (n - 1) * s.aralik;
            kapRt.sizeDelta = new Vector2((2f * s.dolguX + siraGen) * birim, (2f * s.dolguY + s.yuva) * birim);
            var sira = P("sira");
            if (sira != null)
            {
                var srt = sira.Rt;
                srt.anchorMin = srt.anchorMax = new Vector2(0f, 1f);
                srt.pivot = new Vector2(0f, 1f);
                srt.anchoredPosition = new Vector2(s.dolguX * birim, -s.dolguY * birim);
                srt.sizeDelta = new Vector2(siraGen * birim, s.yuva * birim);
            }
        }
    }
}
