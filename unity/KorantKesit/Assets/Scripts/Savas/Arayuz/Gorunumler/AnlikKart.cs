// Anlık katmanlar: duyuru bandı, açılış / bitiş / boss kartları, usta vinyeti, Oto ipucu, vinyet ve sonuç paneli.
// Süreler ve animasyonlar jetondan (HudZamanlari + keyframes); açılış kartı süresi web'deki gibi savaş hızına bölünür.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    /// <summary>Belirli süre görünen, gösterilirken jeton animasyonlarını baştan oynatan kart.</summary>
    public sealed class AnlikKart : HudBileseni
    {
        [Tooltip("Gösterilince bu durum kullanılır (boşsa jeton temel durumu)")]
        [SerializeField] string _varsayilanDurum;
        [SerializeField] bool _baslangictaGizli = true;
        float _kalan = -1f;

        public event Action Kapandi;

        protected override void Hazirla()
        {
            if (!string.IsNullOrEmpty(_varsayilanDurum)) Durum = _varsayilanDurum;
            if (_baslangictaGizli) Goster(false);
        }

        public void Metin(string parca, string metin)
        {
            var p = P(parca);
            if (p != null) p.Yaz(metin);
        }

        public void Metin(string parca, KarakterYazici y)
        {
            var p = P(parca);
            if (p != null) p.Yaz(y);
        }

        /// <summary>sure &lt;= 0: kapanmaz. hizBoleni: animasyon süresi bölümü (açılış kartı: savaş hızı).</summary>
        public void Ac(string durum, float sure, float hizBoleni = 1f, float ekranCssGen = 0f)
        {
            if (!string.IsNullOrEmpty(durum)) Durum = durum;
            Goster(true);
            AnimasyonlariBaslat(hizBoleni, false, ekranCssGen);
            _kalan = sure > 0f ? sure / Mathf.Max(1e-3f, hizBoleni) : -1f;
        }

        public void DuyuruYerlesimi(HudOlcekleyici o,float bossAlt)
        {
            var bant=P("bant")?.Rt;
            if(!bant) return;
            YerlesimOncesi();
            float birim=Hud.Tema!=null ? Hud.Tema.Birim : 2f;
            var r=o.Mobil.Duyuru(bossAlt,bant.sizeDelta.y/birim);
            SolUst(bant,r.x*o.BirimPx,r.y*o.BirimPx,r.g*birim,r.yuk*birim);
            bant.localScale=Vector3.one*o.SabitOlcek;
            foreach(var parca in parcalar)
            {
                if(parca==null || parca.Rt.parent!=bant || parca.Yazi==null) continue;
                var rt=parca.Rt;
                SolUst(rt,12*birim,-rt.anchoredPosition.y,(r.g-24)*birim,rt.sizeDelta.y);
                parca.Yazi.alignment=TMPro.TextAlignmentOptions.Center;
            }
            if(Gorunur) AnimasyonlariBaslat(1f,false,r.g);
        }

        public void Kapat()
        {
            _kalan = -1f;
            Goster(false);
            Kapandi?.Invoke();
        }

        protected override void Update()
        {
            base.Update();
            if (_kalan < 0f) return;
            _kalan -= Time.unscaledDeltaTime;
            if (_kalan <= 0f) Kapat();
        }
    }
}
