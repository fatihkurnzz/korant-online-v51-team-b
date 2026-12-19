// Sahne üstü HUD: baş üstü göstergeleri (.hud 88×22 px, sabit px) ve uçan sayılar (#overlay .float). İkisi de havuzlu,
// kendi alt tuvallerinde; her kare yalnız konum/ölçek/alfa yazılır (ayırma yok). Konum: BirimGorunumu.CanCubuguCapasi
// (yoksa birim kökü) → kamera izdüşümü → tuval birimi. Kabul çekiminde konum doğrudan CSS px verilir (SabitKonum).
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    // Kamera ve baş üstü çubukları yerleşince dövüş yazılarını konumla.
    [DefaultExecutionOrder(380)]
    public sealed class UcanSayiKatmani : MonoBehaviour, IEtkinSayilar
    {
        [SerializeField] UcanSayi _sablon;
        readonly List<Dikdortgen> _korunan = new List<Dikdortgen>(48);
        readonly List<UcanSayi> _bos = new List<UcanSayi>();
        readonly List<UcanSayi> _etkin = new List<UcanSayi>();
        SavasArayuzu _hud;
        SavasHudAyarlari _ayarlar;
        System.Random _rastgele = new System.Random(1);

        public void SablonAta(UcanSayi s) => _sablon = s;

        /// <summary>Kabul çekimi için yatay kaymanın tohumu.</summary>
        public void Tohum(int t) => _rastgele = new System.Random(t);

        public void Kur(SavasArayuzu hud, SavasHudAyarlari ayarlar)
        {
            _hud = hud;
            _ayarlar = ayarlar;
            if (_sablon == null) return;
            _sablon.gameObject.SetActive(false);
            for (int i = 0; i < ayarlar.ucanSayiHavuzu; i++) _bos.Add(Yeni());
        }

        UcanSayi Yeni()
        {
            var u = Instantiate(_sablon, transform, false);
            u.Kur(_hud, _ayarlar);
            u.gameObject.SetActive(false);
            return u;
        }

        public int Sayi => _etkin.Count;

        public void Al(int i, out float x, out float y, out float z, out float yas, out int satir)
        {
            var u = _etkin[i];
            x = u.Dunya.x;
            y = u.Dunya.y;
            z = u.Dunya.z;
            yas = u.Yas;
            satir = u.Satir;
        }

        /// <summary>Yeni sayı; metin kalıpla yazılmış karakter tamponu. capa null ise dunya noktası sabit.</summary>
        public UcanSayi Goster(Transform capa, Vector3 dunya, string durum, KarakterYazici metin, bool renkZorla, Color renk)
        {
            if (_sablon == null) return null;
            UcanSayi u;
            if (_bos.Count > 0)
            {
                u = _bos[_bos.Count - 1];
                _bos.RemoveAt(_bos.Count - 1);
            }
            else if (_etkin.Count > 0)
            {
                // havuz doluysa en eski sayı yeniden kullanılır
                u = _etkin[0];
                _etkin.RemoveAt(0);
            }
            else u = Yeni();

            var a = _ayarlar.jeton.ucanSayi;
            u.Capa = capa;
            u.Dunya = capa != null ? capa.position : dunya;
            u.SabitVar = false;
            u.Satir = UcanSayiEgrisi.Satir(u.Dunya.x, u.Dunya.y, u.Dunya.z, this, a);
            u.Dx = UcanSayiEgrisi.Kayma((float)_rastgele.NextDouble(), a);
            u.Kalan = a.omur;
            u.Yas = 0f;
            u.Durum = durum;
            if (u.Yazi != null)
            {
                u.Yazi.Durum = durum;
                u.Yazi.RenkZorla(renkZorla, renk);
                u.Yazi.Yaz(metin);
            }

            u.gameObject.SetActive(true);
            var yazi=u.Yazi?.Yazi;
            u.MetinBoyu=yazi ? new Vector2(yazi.preferredWidth,yazi.preferredHeight) : Vector2.zero;
            _etkin.Add(u);
            Konumla(u, a);
            return u;
        }

        /// <summary>Kabul çekimi: CSS px konumda, verilen ömür anında dondurulmuş sayı.</summary>
        public void SabitGoster(Vector2 css, string durum, string metin, float kalan)
        {
            var y = new KarakterYazici(48).Ekle(metin);
            var u = Goster(null, Vector3.zero, durum, y, false, Color.white);
            if (u == null) return;
            u.SabitVar = true;
            u.SabitCss = css;
            u.Dx = 0f;
            u.Satir = 0;
            u.Kalan = kalan;
            Konumla(u, _ayarlar.jeton.ucanSayi);
        }

        public bool Dondur { get; set; }

        void Update()
        {
            if (_etkin.Count == 0 || _hud == null || Dondur) return;
            var a = _ayarlar.jeton.ucanSayi;
            float dt = Time.unscaledDeltaTime; // web: gerçek zaman (realDt), savaş hızından bağımsız
            for (int i = _etkin.Count - 1; i >= 0; i--)
            {
                var u = _etkin[i];
                u.Kalan -= dt;
                u.Yas += dt;
                if (u.Kalan <= 0f)
                {
                    u.gameObject.SetActive(false);
                    _etkin.RemoveAt(i);
                    _bos.Add(u);
                    continue;
                }

            }
        }

        void LateUpdate()
        {
            if (_etkin.Count==0 || !_hud || Dondur)return;
            _korunan.Clear();
            _hud.BasUstu?.AyrilanAlanlar(_korunan);
            // Yeni darbenin rakamı düşmana yakın kalsın, öncekiler yükselsin.
            for(int i=_etkin.Count-1;i>=0;i--)Konumla(_etkin[i],_ayarlar.jeton.ucanSayi,true);
        }

        void Konumla(UcanSayi u, UcanSayiAyari a,bool ayir=false)
        {
            var o = _hud.Olcekleyici;
            float basX, basY;
            if (u.SabitVar)
            {
                basX = u.SabitCss.x;
                basY = u.SabitCss.y;
            }
            else
            {
                var kam = _hud.Kamera;
                if (kam == null) return;
                var ekran = kam.WorldToScreenPoint(u.Capa != null ? u.Capa.position : u.Dunya);
                var t = o.EkrandanTuvale(ekran);
                basX = t.x / o.BirimPx;
                basY = -t.y / o.BirimPx;
            }

            float k = UcanSayiEgrisi.K(u.Kalan, a);
            UcanSayiEgrisi.Konum(basX, basY, u.Dx, k, u.Satir, o.CssYuk, a, out var x, out var y);
            float oran=u.SabitVar?1f:_hud.SayiOlcegi;
            y+=u.Satir*a.satir*(oran-1f);
            // Can çubuğunun üzerinden başla. Üstte yer kalmazsa yana açıl.
            if(!u.SabitVar && u.Capa!=null)
            {
                float aralik=28f+16f*oran;
                float ust=o.Mobil.Alan.y+16f*oran;
                if(basY-aralik>=ust) y-=aralik;
                else x=basX+(basX<o.Mobil.Alan.OrtaX?1:-1)*(54f+18f*oran);
                x=Mathf.Clamp(x,o.Mobil.Alan.x+30f*oran,o.Mobil.Alan.Sag-30f*oran);
                y=Mathf.Max(y,ust);
            }
            var rt = u.Rt;
            rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(0.5f, 0.5f);
            rt.anchoredPosition = o.CssdenTuvale(x, y);
            float s = UcanSayiEgrisi.Olcek(k, a) * o.SabitOlcek * oran;
            rt.localScale = new Vector3(s, s, 1f);
            if(ayir && !u.SabitVar && u.MetinBoyu.x>0 && u.MetinBoyu.y>0)
            {
                var alan=o.Mobil.Alan;
                float px=o.BirimPx;
                float en=Mathf.Min(alan.g*px,u.MetinBoyu.x*s+4*px);
                float boy=Mathf.Min(alan.yuk*.4f*px,u.MetinBoyu.y*s+2*px);
                var sinir=new Dikdortgen(alan.x*px,alan.y*px,alan.g*px,alan.yuk*.74f*px);
                var istek=new Dikdortgen(x*px-en*.5f,y*px-boy*.5f,en,boy);
                var yer=BasUstuDuzeni.Yerlestir(sinir,istek,px,_korunan);
                rt.anchoredPosition=new Vector2(yer.OrtaX,-yer.OrtaY);
            }
            if (u.Grup != null) u.Grup.alpha = UcanSayiEgrisi.Alfa(u.Kalan, a);
        }
    }
}
