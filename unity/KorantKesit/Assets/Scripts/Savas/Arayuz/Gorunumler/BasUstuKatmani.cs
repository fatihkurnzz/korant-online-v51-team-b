// Sahne üstü HUD: baş üstü göstergeleri (.hud 88×22 px, sabit px) ve uçan sayılar (#overlay .float). İkisi de havuzlu,
// kendi alt tuvallerinde; her kare yalnız konum/ölçek/alfa yazılır (ayırma yok). Konum: BirimGorunumu.CanCubuguCapasi
// (yoksa birim kökü) → kamera izdüşümü → tuval birimi. Kabul çekiminde konum doğrudan CSS px verilir (SabitKonum).
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Savas.Arayuz
{
    // Karede son kamera ve iskelet konumu belli olunca, uçan sayılardan önce.
    [DefaultExecutionOrder(360)]
    public sealed class BasUstuKatmani : MonoBehaviour
    {
        [SerializeField] BasUstuGostergesi _sablon;
        readonly List<BasUstuGostergesi> _bos = new List<BasUstuGostergesi>();
        readonly List<BasUstuGostergesi> _etkin = new List<BasUstuGostergesi>();
        readonly List<BasUstuGostergesi> _yerlesim = new List<BasUstuGostergesi>(12);
        SavasArayuzu _hud;
        SavasHudAyarlari _ayarlar;
        float _cubukOrani=1f;
        readonly List<Dikdortgen> _dolu=new List<Dikdortgen>(24);
        readonly List<Dikdortgen> _baslar=new List<Dikdortgen>(12);
        readonly List<Dikdortgen> _govdeler=new List<Dikdortgen>(12);

        public IReadOnlyList<BasUstuGostergesi> Etkin => _etkin;
        public event Action<int> Tiklandi;

        public void SablonAta(BasUstuGostergesi s) => _sablon = s;

        public void Kur(SavasArayuzu hud, SavasHudAyarlari ayarlar)
        {
            _hud = hud;
            _ayarlar = ayarlar;
            if (_sablon == null) return;
            _sablon.gameObject.SetActive(false);
            if(Application.isPlaying) _cubukOrani=new Korant.Motor.ErisimAyarlari(PlayerPrefs.GetInt).CubukOrani;
            for (int i = 0; i < ayarlar.basUstuHavuzu; i++) _bos.Add(Yeni());
        }

        BasUstuGostergesi Yeni()
        {
            var g = Instantiate(_sablon, transform, false);
            g.Kur(_hud, _ayarlar);
            g.Tiklandi += id => Tiklandi?.Invoke(id);
            g.gameObject.SetActive(false);
            return g;
        }

        public BasUstuGostergesi Al(int birimId)
        {
            for (int i = 0; i < _etkin.Count; i++)
                if (_etkin[i].BirimId == birimId)
                    return _etkin[i];
            if (_sablon == null) return null;
            BasUstuGostergesi g;
            if (_bos.Count > 0)
            {
                g = _bos[_bos.Count - 1];
                _bos.RemoveAt(_bos.Count - 1);
            }
            else g = Yeni();

            g.BirimId = birimId;
            g.Hedeflenebilir(false,true);
            g.SabitKonum(false, default);
            g.gameObject.SetActive(true);
            _etkin.Add(g);
            return g;
        }

        public BasUstuGostergesi Bul(int birimId)
        {
            for (int i = 0; i < _etkin.Count; i++)
                if (_etkin[i].BirimId == birimId)
                    return _etkin[i];
            return null;
        }

        public void Birak(int birimId)
        {
            for (int i = 0; i < _etkin.Count; i++)
            {
                if (_etkin[i].BirimId != birimId) continue;
                var g = _etkin[i];
                _etkin.RemoveAt(i);
                g.gameObject.SetActive(false);
                g.EtkileriYaz(null);
                g.Capa = null;
                g.BirimId = -1;
                _bos.Add(g);
                return;
            }
        }

        internal void AyrilanAlanlar(List<Dikdortgen> hedef)
        {
            if(_etkin.Count==0)return;
            hedef.AddRange(_dolu);
            hedef.AddRange(_baslar);
        }

        void LateUpdate() => Konumla();

        /// <summary>Her kare (LateUpdate); edit modunda (kabul çekimi) doğrudan çağrılır.</summary>
        public void Konumla()
        {
            if (_hud == null || _etkin.Count == 0) return;
            var o = _hud.Olcekleyici;
            var kam = _hud.Kamera;
            float kenar = _ayarlar.jeton.zaman.basUstuKenar;
            float olcek = o.SabitOlcek * _cubukOrani;
            float bosluk=o.BirimPx*_ayarlar.jeton.zaman.basUstuBosluk;
            var alan=o.Mobil.Alan;
            // Çubuklar hedef de seçer. Bir becerinin veya iksirin
            // dokunma alanının arkasına sürüklenmelerine izin verme.
            float alt=alan.Alt;
            if(Application.isPlaying)
                alt=Mathf.Min(alt,Mathf.Min(o.Mobil.Oge("beceri_cubugu").y,o.Mobil.Oge("hiz").y));
            var sinirlar=new Dikdortgen((alan.x+kenar)*o.BirimPx,(alan.y+kenar)*o.BirimPx,
                (alan.g-2*kenar)*o.BirimPx,(alt-alan.y-2*kenar)*o.BirimPx);
            bool sinirla=Application.isPlaying || _cubukOrani>1f;
            for(int i=0;!sinirla && i<_etkin.Count;i++)
                sinirla=_etkin[i].Canli && _etkin[i].EtkiVar;
            _dolu.Clear();
            _baslar.Clear();
            _govdeler.Clear();
            // Kayarak gelen açılış yazısı kısa süreliğine bütün orta alanı kullanır.
            // Kart kapanana kadar hareketli etiketler dokunma da yakalamamalı.
            if(Application.isPlaying && _hud.AcilisKarti && _hud.AcilisKarti.Gorunur)
            {
                foreach(var g in _etkin)
                    if(g.Canli && !g.SabitKonumVar)g.Kadrajda(false);
                return;
            }
            if(sinirla && kam && Application.isPlaying)
            {
                foreach(var g in _etkin)
                {
                    if(!g.Canli || g.SabitKonumVar)continue;
                    var b=_hud.Savasci(g.BirimId);
                    if(!b || !b.BasKemigi || !b.Sahnede)continue;
                    var merkez=b.BasKemigi.position+Vector3.up*(b.Boy*.042f);
                    var ekran=kam.WorldToScreenPoint(merkez);
                    if(ekran.z<kam.nearClipPlane || ekran.z>kam.farClipPlane)continue;
                    var kenarNoktasi=kam.WorldToScreenPoint(merkez+kam.transform.right*(b.Boy*.091f));
                    var r=Mathf.Abs(kenarNoktasi.x-ekran.x)*o.EkranBirim;
                    var c=o.EkrandanTuvale(ekran);
                    // Baş kemiği çene hizasında olabilir. Hem kemiği hem yüzü koru.
                    _baslar.Add(new Dikdortgen(c.x-r,-c.y-r,2*r,2.4f*r));
                    // Gövde saldırı sırasında başın hizasından çıkar. Yüz ve
                    // ayakların arasındaki üst bölümün izdüşümünü koru.
                    var altNokta=Vector3.Lerp(b.BasKemigi.position,b.transform.position,.46f);
                    var uc=kam.WorldToScreenPoint(altNokta);
                    if(uc.z<kam.nearClipPlane || uc.z>kam.farClipPlane)continue;
                    var t=o.EkrandanTuvale(uc);
                    float omuz=r*1.5f;
                    _govdeler.Add(new Dikdortgen(Mathf.Min(c.x,t.x)-omuz,Mathf.Min(-c.y,-t.y),
                        Mathf.Abs(c.x-t.x)+omuz*2,Mathf.Abs(c.y-t.y)+r*.35f));
                }
            }
            if(sinirla)BasUstuDuzeni.UstSeridiKoru(o.Mobil,o.BirimPx,_dolu,_hud.OrtakCanAlani);
            // Uzak sıranın üstünde daha az alan var. Önce bu hedefleri,
            // sabit yuva sırasıyla içten dışa koy. Can ve tıklama kimlikleri
            // korunsun diye bağlama listesini ve çizim sırasını değiştirme.
            _yerlesim.Clear();
            if(sinirla && kam && Application.isPlaying && _baslar.Count>=4)
            {
                foreach(var g in _etkin)
                {
                    if(!g.Canli || g.SabitKonumVar)continue;
                    var birim=_hud.Savasci(g.BirimId);
                    if(!birim || birim.Taraf!='B' || !birim.Sahnede)continue;
                    float mesafe=Mathf.Abs(birim.YuvaKonumu.z);
                    int j=_yerlesim.Count;
                    while(j>0 && Mathf.Abs(_hud.Savasci(_yerlesim[j-1].BirimId).YuvaKonumu.z)>mesafe)j--;
                    _yerlesim.Insert(j,g);
                }
            }
            if(_yerlesim.Count>=4)
            {
                foreach(var g in _etkin)if(!_yerlesim.Contains(g))_yerlesim.Add(g);
            }
            else _yerlesim.Clear();
            var sirali=_yerlesim.Count>0?_yerlesim:_etkin;
            for (int i = 0; i < sirali.Count; i++)
            {
                var g = sirali[i];
                if(!g.Canli) continue;
                var rt = g.Rt;
                rt.localScale = new Vector3(olcek, olcek, 1f);
                Vector2 konum;
                if (g.SabitKonumVar) konum = o.CssdenTuvale(g.SabitKonumCss.x, g.SabitKonumCss.y);
                else
                {
                    // Girişte henüz kadraja koşanların etiketini yüzlerine indirme.
                    if(g.Capa==null || !g.Capa.gameObject.activeInHierarchy || kam==null || _hud.Giriste(g.BirimId))
                    {
                        g.Kadrajda(false);
                        continue;
                    }
                    var ekran = kam.WorldToScreenPoint(g.Capa.position);
                    if(ekran.z<kam.nearClipPlane || ekran.z>kam.farClipPlane)
                    {
                        g.Kadrajda(false);
                        continue;
                    }
                    konum = o.EkrandanTuvale(ekran);
                }

                g.Kadrajda(true);
                // translate(−50%, −100%): pivot alt orta; x ekran içinde [hw/2 + kenar, W − hw/2 − kenar]
                float yarim = rt.sizeDelta.x * olcek * 0.5f, sinir = kenar * o.BirimPx;
                if(sinirla)
                {
                    float h=rt.sizeDelta.y*olcek;
                    var istek=new Dikdortgen(konum.x-yarim,-konum.y-h,2*yarim,h);
                    var yer=BasUstuDuzeni.Yerlestir(sinirlar,istek,bosluk,_dolu,_baslar,_govdeler);
                    konum=new Vector2(yer.OrtaX,-yer.Alt);
                }
                else
                {
                    float sol = o.Mobil.Alan.x * o.BirimPx + yarim + sinir;
                    konum.x = Mathf.Clamp(konum.x, sol, Mathf.Max(sol, o.Mobil.Alan.Sag * o.BirimPx - yarim - sinir));
                }
                rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
                rt.pivot = new Vector2(0.5f, 0f);
                rt.anchoredPosition = konum;
            }

            if(!sinirla) Ayir(bosluk,olcek);
        }

        /// <summary>hudAyir (combat.js:198-247) yaklaşığı: üst üste binen göstergelerden üstteki yukarı itilir.</summary>
        void Ayir(float bosluk, float olcek)
        {
            for (int i = 0; i < _etkin.Count; i++)
            for (int j = 0; j < _etkin.Count; j++)
            {
                if(i==j || !_etkin[i].Gorunur || !_etkin[j].Gorunur) continue;
                var a = _etkin[i].Rt;
                var b = _etkin[j].Rt;
                var pa = a.anchoredPosition;
                var pb = b.anchoredPosition;
                float ga = a.sizeDelta.x * olcek, ya = a.sizeDelta.y * olcek, gb = b.sizeDelta.x * olcek, yb = b.sizeDelta.y * olcek;
                if (Mathf.Abs(pa.x - pb.x) * 2f >= ga + gb) continue;
                // a alttaki (y daha negatif) kalır, b yukarıdaysa ve çakışıyorsa itilir
                if (pb.y < pa.y) continue;
                float cakisma = pa.y + ya + bosluk - pb.y;
                if (cakisma > 0f && pb.y - pa.y < ya + bosluk) b.anchoredPosition = new Vector2(pb.x, pa.y + ya + bosluk);
            }
        }
    }
}
