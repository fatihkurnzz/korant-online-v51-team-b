// Anlık katmanlar: duyuru bandı, açılış / bitiş / boss kartları, usta vinyeti, Oto ipucu, vinyet ve sonuç paneli.
// Süreler ve animasyonlar jetondan (HudZamanlari + keyframes); açılış kartı süresi web'deki gibi savaş hızına bölünür.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using Korant.Arayuz.Bilesenler;

namespace Korant.Savas.Arayuz
{
    /// <summary>Duruma göre konum/boyut (web'de zafer ve yenilgi paneli farklı akar: kart ve düğme ızgarası, kutu yüksekliği).
    /// Üretici savas_duzeni.json'un iki anından yazar.</summary>
    [Serializable]
    public sealed class DurumYerlesimi
    {
        public string durum;
        public Taraf taraf;
        public bool dar;
        public RectTransform rt;
        public Vector2 konum, boyut;
        [Tooltip("Sonuç kutusunu güvenli alanda ortala ve içeriğiyle ölçekle")]
        public bool sonucKutusu;
        public bool gizli;
    }

    public sealed class SonucPaneli : HudBileseni
    {
        [SerializeField] Button[] _dugmeler = new Button[0];
        [SerializeField] Button _kapat, _ganimet;
        int _odulNo;
        [SerializeField] List<DurumYerlesimi> _yerlesimler = new List<DurumYerlesimi>();
        SonucBilgisi _son;
        TMPro.TextMeshProUGUI _dokumBaslik, _dokumMetin;
        bool _dokumHazir;
        HudParcasi _altYazi, _akce, _akceNot, _xp, _ek;
        readonly List<HudParcasi> _yildizlar = new List<HudParcasi>();
        readonly List<HudParcasi> _odulSatirlari = new List<HudParcasi>();
        readonly KarakterYazici _y = new KarakterYazici(24);

        public int SeciliGanimet { get; private set; }

        /// <summary>Tekrar, Devam, Savaş dökümü, Şehir veya seçili ganimeti çantada aç.</summary>
        public event Action<int> DugmeTiklandi;

        public void DugmeleriAta(Button[] dugmeler, Button kapat, Button ganimet)
        {
            _dugmeler = dugmeler;
            _kapat = kapat;
            _ganimet = ganimet;
        }

        public void YerlesimleriAta(List<DurumYerlesimi> l) => _yerlesimler = l;

        void YerlesimUygula(string durum)
        {
            var olcek=Hud?.Olcekleyici;
            bool hazir=olcek!=null && olcek.Mobil.Dpr>0;
            bool dar=hazir && olcek.Mobil.DarSonuc;
            float birim=Hud!=null && Hud.Tema!=null ? Hud.Tema.Birim : 2f;
            var taraf=Hud?.Tema!=null ? Hud.Tema.Taraf : Taraf.Elentha;
            float oran=1f;
            for (int i = 0; i < _yerlesimler.Count; i++)
            {
                var y = _yerlesimler[i];
                if (y == null || y.rt == null || y.durum != durum || y.dar!=dar || y.taraf!=taraf) continue;
                if (y.rt.gameObject.activeSelf == y.gizli) y.rt.gameObject.SetActive(!y.gizli);
                if (y.gizli) continue;
                if (y.sonucKutusu)
                {
                    if(!hazir) { y.rt.sizeDelta=y.boyut; continue; }
                    var r=olcek.Mobil.Sonuc(y.boyut.x/birim,y.boyut.y/birim);
                    oran=r.g*birim/y.boyut.x;
                    y.rt.anchorMin=y.rt.anchorMax=new Vector2(0,1);
                    y.rt.pivot=new Vector2(.5f,.5f);
                    y.rt.anchoredPosition=olcek.CssdenTuvale(r.OrtaX,r.OrtaY);
                    y.rt.sizeDelta=y.boyut;
                    y.rt.localScale=Vector3.one*(r.g*olcek.BirimPx/y.boyut.x);
                    continue;
                }

                y.rt.anchoredPosition = y.konum;
                y.rt.sizeDelta = y.boyut;
            }

            float altSinir=MobilSavasDuzeni.DokunmaAltSiniri(birim,oran);
            void Dokunma(Button b)
            {
                if(b!=null && b.targetGraphic is DokunmaAlani alan) alan.EnAz=altSinir;
            }
            Dokunma(_kapat);
            Dokunma(_ganimet);
            foreach(var b in _dugmeler) Dokunma(b);
        }

        protected override void Hazirla()
        {
            _altYazi = P("alt_yazi");
            _ek = P("ek_satir") ?? P("ek");
            _dokumHazir=_dugmeler.Length==4 && Array.TrueForAll(_dugmeler,x=>x!=null) &&
                P("kutu")!=null && P("ust")!=null && P("kartlar")!=null &&
                P("kart_bos")?.Yazi!=null && P("baslik")?.Yazi!=null;
            foreach (var p in parcalar)
            {
                if (p == null) continue;
                if (p.Parca == "yildiz_dolu") _yildizlar.Add(p);
                else if (p.Parca == "odul_satiri") _odulSatirlari.Add(p);
                else if (p.Parca == "kart_deger" && _akce == null) _akce = p;
                else if (p.Parca == "kart_deger" && _xp == null) _xp = p;
                else if (p.Parca == "kart_not" && _akceNot == null) _akceNot = p;
            }

            for (int i = 0; i < _dugmeler.Length; i++)
            {
                int no = i;
                if (_dugmeler[i] != null) _dugmeler[i].onClick.AddListener(() => Sec(no));
            }

            if (_kapat != null) _kapat.onClick.AddListener(() => Sec(-1));
            if(_ganimet!=null) _ganimet.onClick.AddListener(()=>
            {
                if(_son==null || !_son.Yerel || _son.Dokum?.Acik==true || _son.Esyalar.Count<2) return;
                _odulNo=(_odulNo+1)%_son.Esyalar.Count;
                OduluYaz();
            });
            Durum = "zafer";
            Goster(false);
        }

        public void BoyutDegisti()
        {
            if(_son!=null && Gorunur) Ac(_son);
        }

        public bool DokumGeri()
        {
            if(_son?.Dokum?.Acik!=true) return false;
            Sec(-1);
            return true;
        }

        void Sec(int no)
        {
            if(_dokumHazir && _son?.Yerel==true && _son.Dokum?.Sec(no)==true)
            {
                if(_son.Dokum.Acik) DokumuGoster(_son.Dokum);
                else Ac(_son);
                return;
            }
            DugmeTiklandi?.Invoke(no);
        }

        // Aynı temalı kutu, kapatma düğmesi ve alt sıra kullanılır. Ganimet sırasına dokunma.
        void DokumuGoster(SavasDokumu d)
        {
            SeciliGanimet=0;
            Goster(P("ust"),false);
            Goster(P("kartlar"),false);
            Goster(P("ek"),false);
            var kutu=P("kutu").Rt;
            float b=Hud?.Tema!=null?Hud.Tema.Birim:2f;
            void Yaz(ref TMPro.TextMeshProUGUI yazi,bool baslik,string metin)
            {
                if(yazi==null)
                {
                    var go=new GameObject(baslik?"DokumBaslik":"DokumMetin",typeof(RectTransform));
                    go.transform.SetParent(kutu,false);
                    yazi=go.AddComponent<TMPro.TextMeshProUGUI>();
                    yazi.raycastTarget=false;
                    yazi.richText=false;
                    yazi.parseCtrlCharacters=false;
                    yazi.font=P("kart_bos").Yazi.font;
                    yazi.color=baslik?P("baslik").Yazi.color:P("kart_bos").Yazi.color;
                    yazi.alignment=baslik?TMPro.TextAlignmentOptions.Center:TMPro.TextAlignmentOptions.TopLeft;
                    yazi.enableAutoSizing=true;
                    yazi.textWrappingMode=TMPro.TextWrappingModes.NoWrap;
                }
                yazi.gameObject.SetActive(true);
                float pay=(baslik?66:32)*b;
                SolUst(yazi.rectTransform,pay,(baslik?22:70)*b,kutu.rect.width-2*pay,baslik?36*b:kutu.rect.height-152*b);
                yazi.fontSizeMin=11*b;
                yazi.fontSizeMax=(baslik?20:16)*b;
                yazi.text=metin;
            }
            Yaz(ref _dokumBaslik,true,d.Baslik);
            Yaz(ref _dokumMetin,false,d.Metin);
            for(int i=0;i<4;i++)
            {
                var tus=_dugmeler[i];
                var rt=(RectTransform)tus.transform;
                var satir=(RectTransform)rt.parent;
                var yer=MobilSavasDuzeni.SonucDugmesi(i,true,true,satir.rect.width,0,true);
                rt.gameObject.SetActive(true);
                SolUst(rt,yer.x,(satir.rect.height-44*b)/2,yer.genislik,44*b);
                tus.interactable=d.Etkin(i);
                tus.GetComponent<HudParcasi>()?.Yaz(i switch {
                    0=>"Önceki",1=>"Sonraki",2=>d.Tur?"Birimler":"Tur kaydı",_=>"Kapat"
                });
            }
        }

        RawImage _ganimetSimgesi;

        // Aynı adlı eşyalarda simgeyi yalnızca geçerli çanta bağlantısı belirler.
        void SimgeyiGoster(HudParcasi etiket)
        {
            if(_ganimetSimgesi)
            {
                _ganimetSimgesi.texture=null;
                _ganimetSimgesi.enabled=false;
            }
            KartAlani(etiket,48,10);
            var ad=_son.CantaSimgesi(_odulNo);
            if(ad==null || !(etiket.Rt.parent is RectTransform kart))return;
            var resim=Resources.Load<Texture2D>("KorantEsya/"+ad);
            if(!resim)return;
            if(!_ganimetSimgesi)
            {
                var go=new GameObject("GanimetSimgesi",typeof(RectTransform));
                go.layer=kart.gameObject.layer;
                go.transform.SetParent(kart,false);
                _ganimetSimgesi=go.AddComponent<RawImage>();
                _ganimetSimgesi.raycastTarget=false;
            }
            float boy=Mathf.Min(84f,kart.rect.height*.34f);
            SolUst(_ganimetSimgesi.rectTransform,(kart.rect.width-boy)*.5f,38,boy,boy);
            _ganimetSimgesi.texture=resim;
            _ganimetSimgesi.enabled=true;
            KartAlani(etiket,40+boy,16);
        }

        void OduluYaz()
        {
            SeciliGanimet=0;
            var p=P("kart_bos");
            if(p==null || p.Yazi==null) return;
            int n=_son.Esyalar.Count;
            string yazi=n>0 ? _son.Esyalar[_odulNo] : "—";
            if(_dugmeler.Length==4 && _dugmeler[3]!=null && _son.SehirAdi!=null)
            {
                var etiket=_dugmeler[3].GetComponent<HudParcasi>();
                if(etiket!=null && etiket.Yazi!=null)
                {
                    SeciliGanimet=_son.CantaKimligi(_odulNo);
                    etiket.Yaz(SeciliGanimet>0?"Çantada aç":_son.SehirAdi);
                    if(SeciliGanimet>0) yazi+=" · #"+SeciliGanimet;
                }
            }
            SimgeyiGoster(p);
            if(n>1) yazi+="\n"+(_odulNo+1)+"/"+n+" · Sonraki için dokun";
            p.Yazi.alignment=TMPro.TextAlignmentOptions.Center;
            p.Yazi.textWrappingMode=TMPro.TextWrappingModes.Normal;
            p.Yaz(yazi);
        }

        // Jetondaki sayı alanı örnek sayının genişliği kadardır. Gerçek tutarı karta sığdır.
        static void KartAlani(HudParcasi p,float ust,float alt)
        {
            if(p==null || !(p.Rt.parent is RectTransform kart)) return;
            SolUst(p.Rt,8,ust,kart.rect.width-16,kart.rect.height-ust-alt);
            if(p.Yazi!=null) p.Yazi.alignment=TMPro.TextAlignmentOptions.Center;
        }

        public void Ac(SonucBilgisi s)
        {
            if(_ganimetSimgesi)_ganimetSimgesi.enabled=false;
            SeciliGanimet=0;
            if(_son!=s || _odulNo>=s.Esyalar.Count) _odulNo=0;
            _son=s;
            Durum = s.Zafer ? "zafer" : "yenilgi";
            YerlesimOncesi();
            YerlesimUygula(Durum);
            Hud?.OrnekMetinleri(this);
            if(_dokumBaslik!=null) _dokumBaslik.gameObject.SetActive(false);
            if(_dokumMetin!=null) _dokumMetin.gameObject.SetActive(false);
            P("baslik")?.Yaz(s.Baslik ?? (s.Berabere?"BERABERE":s.Zafer?"ZAFER":"YENİLGİ"));
            int kart=0;
            foreach(var parca in parcalar)
                if(parca!=null && parca.Parca=="kart_etiket")
                    parca.Yaz(kart++ switch { 0=>"Akçe",1=>"Deneyim",_=>"Eşya" });
            for(int i=0;i<_dugmeler.Length;i++)
            {
                if(_dugmeler[i]==null) continue;
                _dugmeler[i].interactable=true;
                var etiket=_dugmeler[i].GetComponent<HudParcasi>();
                if(i<3) etiket?.Yaz(i==0?"Tekrar":i==1?"Devam":"Savaş dökümü");
                if(!s.Yerel) continue;
                var rt=(RectTransform)_dugmeler[i].transform;
                var satir=(RectTransform)rt.parent;
                var yer=MobilSavasDuzeni.SonucDugmesi(i,s.Tekrar,s.Zafer && s.Devam,satir.rect.width,rt.sizeDelta.x,_dokumHazir && s.Dokum?.Var==true);
                rt.gameObject.SetActive(yer.genislik>0);
                if(yer.genislik<=0) continue;
                rt.sizeDelta=new Vector2(yer.genislik,rt.sizeDelta.y);
                rt.anchoredPosition=new Vector2(yer.x,rt.anchoredPosition.y);
            }
            for (int i = 0; i < _yildizlar.Count; i++) Goster(_yildizlar[i], s.Zafer && (s.Yildiz < 0 || i < s.Yildiz));
            // Panel havuzdan geri geldiğinde bir önceki seferin satırlarını taşıma.
            if (s.Yerel || s.AltYazi != null) _altYazi?.Yaz(s.AltYazi ?? string.Empty);
            if (_akce != null && s.Akce >= 0)
            {
                _y.Sifirla().Ekle('+').Sayi(s.Akce);
                _akce.Yaz(_y);
            }

            else if(s.Yerel) _akce?.Yaz("—");
            Goster(_akceNot,!s.Yerel || !string.IsNullOrEmpty(s.AkceNot));
            if (_akceNot != null && s.AkceNot != null) _akceNot.Yaz(s.AkceNot);
            if (s.Yerel || s.Deneyim != null) _xp?.Yaz(s.Deneyim ?? "—");
            // ek satır (bölge hâkimiyeti / yenilgi önerisi): metin varsa görünür (jetonda halka göre değişir)
            bool ekVar = !string.IsNullOrEmpty(s.Ek);
            Goster(P("ek"), ekVar);
            Goster(_ek, ekVar);
            if (_ek != null && ekVar) _ek.Yaz(s.Ek);
            if (s.SehirAdi != null && _dugmeler.Length > 0 && _dugmeler[_dugmeler.Length - 1] != null)
            {
                var p = _dugmeler[_dugmeler.Length - 1].GetComponent<HudParcasi>();
                if (p != null) p.Yaz(s.SehirAdi);
            }
            for (int i = 0; i < _odulSatirlari.Count; i++)
            {
                bool var = i < s.Esyalar.Count;
                Goster(_odulSatirlari[i], var || (s.Esyalar.Count == 0 && !s.Yerel));
                if (var) _odulSatirlari[i].Yaz(s.Esyalar[i]);
            }

            if(_ganimet!=null) _ganimet.interactable=s.Yerel && s.Esyalar.Count>1;
            if(s.Yerel)
            {
                Goster(P("odul_listesi"),false);
                var bos=P("kart_bos");
                Goster(bos,true);
                KartAlani(bos,48,10);
                KartAlani(_akce,44,string.IsNullOrEmpty(s.AkceNot)?10:40);
                KartAlani(_xp,44,10);
                OduluYaz();
            }
            Goster(true);
            if(_dokumHazir && s.Yerel && s.Dokum?.Acik==true) { DokumuGoster(s.Dokum); return; }
            AnimasyonlariBaslat();
        }
    }
}
