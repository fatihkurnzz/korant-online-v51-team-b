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
        Image[] _kenarlar;
        static readonly Color Pirinc = new Color(.52f,.43f,.32f);
        static Image Zemin(Transform kok,string ad,Color renk,float pay)
        {
            var r = new GameObject(ad,typeof(RectTransform)).GetComponent<RectTransform>();
            r.SetParent(kok,false);
            r.anchorMin=Vector2.zero;
            r.anchorMax=Vector2.one;
            r.offsetMin=Vector2.one*pay;
            r.offsetMax=-Vector2.one*pay;
            var im=r.gameObject.AddComponent<Image>();
            im.raycastTarget=false;
            im.color=renk;
            return im;
        }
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
            if (_kenarlar!=null)
                for(int i=0;i<_kenarlar.Length;i++)
                    _kenarlar[i].color=i==yuva?new Color(1f,.76f,.26f):Pirinc;
            Yerlesim(_dar);
        }

        // Pasif yuva boş bir metal çerçeve bırakır. Seçim konumu değiştirmez.
        public void Yerlesim(bool dar)
        {
            _dar = dar;
            var d = Ayarlar.duzen;
            var s = dar ? d.beceriDar : d.beceriGenis;
            var mobil=Hud?.Olcekleyici?.Mobil ?? default;
            float dolgu=mobil.DolguX(s);
            float birim = Hud != null && Hud.Tema != null ? Hud.Tema.Birim : 2f;
            float olcek = d.beceriGenis.yuva > 0 ? s.yuva / d.beceriGenis.yuva : 1f;
            var kap = P("kap");
            var kapRt = kap != null ? kap.Rt : Rt; // yuvalar kap parçasının çocukları (üretici)
            int toplam = _yuvalar.Length + _iksirler.Length, n = 0;
            if (_kenarlar==null)
            {
                _kenarlar=new Image[toplam];
                for(int i=0;i<toplam;i++)
                {
                    var im=Zemin(kapRt,"Yuva kenarı "+i,Pirinc,0);
                    im.transform.SetAsFirstSibling();
                    Zemin(im.transform,"Yuva içi",new Color(.055f,.045f,.045f),2f);
                    _kenarlar[i]=im;
                }
            }
            for (int i = 0; i < toplam; i++)
            {
                RectTransform rt;
                if (i < _yuvalar.Length)
                {
                    var y = _yuvalar[i];
                    bool bos = y.Durum == BeceriDurumlari.Bos;
                    if (y.gameObject.activeSelf == bos) y.gameObject.SetActive(!bos);

                    rt = y.Rt;
                }
                else rt = _iksirler[i - _yuvalar.Length].Rt;

                float x = mobil.YuvaX(i,s);
                var cerceve=_kenarlar[i].rectTransform;
                cerceve.anchorMin=cerceve.anchorMax=cerceve.pivot=new Vector2(0,1);
                cerceve.anchoredPosition=new Vector2(x*birim-1,-s.dolguY*birim+1);
                cerceve.sizeDelta=Vector2.one*(s.yuva*birim+2);
                rt.anchorMin = rt.anchorMax = new Vector2(0f, 1f);
                rt.pivot = new Vector2(0f, 1f);
                rt.anchoredPosition = new Vector2(x * birim, -s.dolguY * birim);
                rt.localScale = new Vector3(olcek, olcek, 1f);
                n++;
            }

            if (n == 0) return;
            float siraGen = mobil.YuvaX(n-1,s)-dolgu+s.yuva;
            kapRt.sizeDelta = new Vector2((2f * dolgu + siraGen) * birim, (2f * s.dolguY + s.yuva) * birim);
            var sira = P("sira");
            if (sira != null)
            {
                var srt = sira.Rt;
                srt.anchorMin = srt.anchorMax = new Vector2(0f, 1f);
                srt.pivot = new Vector2(0f, 1f);
                srt.anchoredPosition = new Vector2(dolgu * birim, -s.dolguY * birim);
                srt.sizeDelta = new Vector2(siraGen * birim, s.yuva * birim);
            }
        }
    }
}
