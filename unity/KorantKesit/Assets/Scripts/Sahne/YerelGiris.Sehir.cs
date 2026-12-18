using System;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class HavaDilimi
        {
            public string ad;
            public long ilk,son;
        }
        [Serializable] class SehirBilgisi
        {
            public string ad,portre,kaplama,sezon;
            public long sezonSon,uyelikSon,zaferSon;
            public int kademe;
            public int seviye,guc,enerji,azami,gorevHazir;
            public long akce,yakut,xp,hedef;
            public bool klan;
            public TakipBilgisi takip;
            public HavaDilimi[] hava;
        }

        public Texture2D[] sehirParcalari;
        public Texture2D diyarSimgeleri;
        readonly RawImage[] seritler=new RawImage[6];
        readonly RawImage[] ikonlar=new RawImage[12];
        readonly Text[] paralar=new Text[3];
        Text kentAdi,kentOyuncu,kentGuc,gorevRozeti,kentHavasi;
        RectTransform kentBaslik,havaTus;
        long havaDakika=-1;
        GameObject gorevDamgasi;
        RawImage portre;
        RectTransform deneyim;
        SehirBilgisi bilgiKutusu;

        void Simge(Transform p,int i,float x,float y,float w,float h) =>
            ikonlar[i]=DiyarSimgesi(p,i,x,y,w,h);

        RawImage DiyarSimgesi(Transform p,int i,float x,float y,float w,float h)
        {
            var kutu=Alan(p,"Simge",x,y,w,h);
            var r=Alan(kutu,"Arma",0,0,1,1);
            var im=r.gameObject.AddComponent<RawImage>();
            im.texture=diyarSimgeleri;
            im.raycastTarget=false;
            var fit=r.gameObject.AddComponent<AspectRatioFitter>();
            fit.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            fit.aspectRatio=i<6?104f/82:1;
            return im;
        }
        GameObject sehirMenusu;
        readonly int[] sehirSatirlari=new int[SehirMenusu.Adet];
        readonly Text[] sehirEtiketleri=new Text[SehirMenusu.Adet];

        void SehirMenusuKur(Transform p)
        {
            sehirMenusu=Alan(p,"Şehir menüsü",0,0,1,1).gameObject;
            for(int i=0;i<SehirMenusu.Adet;i++)
            {
                int n=i;
                var a=SehirMenusu.Tus(i);
                var tus=Tus(sehirMenusu.transform,"Şehir yolu "+i,a.x,a.y,a.w,a.h,
                    ()=>Calistir(()=>SatirSec(sehirSatirlari[n])));
                var etiket=sehirEtiketleri[i]=tus.GetComponentInChildren<Text>();
                if(i>=3) continue;
                Simge(tus.transform,9+i,.055f,.18f,.16f,.64f);
                etiket.rectTransform.anchorMin=new Vector2(.24f,.06f);
                etiket.rectTransform.anchorMax=new Vector2(.95f,.94f);
                etiket.alignment=TextAnchor.MiddleLeft;
            }
            sehirMenusu.SetActive(false);
        }

        bool SehirMenusuDoldur()
        {
            if(!SehirMenusu.Sirala(icerik.rows.Length,i=>icerik.rows[i].hedef,sehirSatirlari)) return false;
            for(int i=0;i<sehirSatirlari.Length;i++)
                sehirEtiketleri[i].text=icerik.rows[sehirSatirlari[i]].ad;
            sehirMenusu.SetActive(true);
            return true;
        }

        void SehirKur(Transform kok)
        {
            var adlar=new[]{"Karakter kartı","Şehir başlığı","Kaynaklar","Yerel sohbet","Kısayollar","Savaş"};
            for(int i=0;i<adlar.Length;i++)
            {
                var r=Alan(kok,adlar[i],0,0,1,1);
                seritler[i]=r.gameObject.AddComponent<RawImage>();
            }
            Button Bas(GameObject g,Action tik)
            {
                var b=g.AddComponent<Button>();
                b.targetGraphic=g.GetComponent<Graphic>();
                b.onClick.AddListener(()=>{ if(!mesgul && !kapandi) tik(); });
                return b;
            }
            RectTransform Bol(Transform p,string ad,float x,float y,float w,float h,Action tik)
            {
                var r=Alan(p,ad,x,y,w,h);
                r.gameObject.AddComponent<Image>().color=Color.clear;
                Bas(r.gameObject,tik);
                return r;
            }
            var profil=seritler[0].transform;
            Bas(profil.gameObject,()=>Ac("karakter"));
            var yuva=Alan(profil,"Portre",.045f,.20f,.26f,.69f);
            var yuz=Alan(yuva,"Kahraman",0,0,1,1);
            portre=yuz.gameObject.AddComponent<RawImage>();
            portre.raycastTarget=false;
            kentCercevesi=KenarKur(yuz);
            var oran=yuz.gameObject.AddComponent<AspectRatioFitter>();
            oran.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            oran.aspectRatio=1;
            kentOyuncu=Yazi(profil,"",.34f,.55f,.61f,.32f,23,true);
            kentGuc=Yazi(profil,"",.34f,.26f,.61f,.25f,19);
            var xp=Alan(profil,"Deneyim",.36f,.16f,.56f,.046f);
            xp.gameObject.AddComponent<Image>().color=new Color(.08f,.08f,.11f);
            deneyim=Alan(xp,"İlerleme",0,0,1,1);
            deneyim.gameObject.AddComponent<Image>().color=Altin;
            var baslik=seritler[1].transform;
            kentBaslik=Bol(baslik,"Şehir menüsü",0,0,1,1,()=>Ac("sehirMenu"));
            kentAdi=Yazi(kentBaslik,"",.20f,.16f,.60f,.72f,24,true);
            havaTus=Bol(baslik,"Saat ve hava",SehirMenusu.HavaX,0,1-SehirMenusu.HavaX,1,()=>Ac("hava"));
            var cizgi=Alan(havaTus,"Ayraç",0,.29f,.009f,.46f).gameObject.AddComponent<Image>();
            cizgi.color=Altin;
            cizgi.raycastTarget=false;
            kentHavasi=Yazi(havaTus,"",.012f,.16f,.56f,.72f,20);
            havaTus.gameObject.SetActive(false);
            Bas(seritler[2].gameObject,()=>Ac("kervan"));
            for(int i=0;i<3;i++)
            {
                var r=Alan(seritler[2].transform,"Kaynak",.04f+i*.31f,.13f,.31f,.74f);
                Simge(r,i+6,0,.08f,.25f,.84f);
                paralar[i]=Yazi(r,"",.25f,0,.74f,1,20);
            }

            var sohbet=seritler[3].transform;
            void Kanal(string ad,string k,float x,float y)
            {
                var r=Bol(sohbet,ad,x,y,.5f,.5f,()=>Ac(k));
                Yazi(r,ad,.06f,.01f,.88f,.95f,21,y>0);
            }
            Kanal("Genel","sohbet:g",0,.5f);
            Kanal("Halk","sohbet:f",.5f,.5f);
            Kanal("Sohbet","kanal",0,0);
            Kanal("Posta","posta",.5f,0);

            var tusAd=new[]{"Karakter","Çanta","Ansiklopedi","Görevler","Klan","Kervan"};
            var hedefler=new[]{"karakter","canta","ansiklopedi","gunluk","klan","kervan"};
            for(int i=0;i<tusAd.Length;i++)
            {
                int n=i;
                var r=Bol(seritler[4].transform,tusAd[i],i/6f,0,1f/6,1,
                    ()=>Ac(n==4 && bilgiKutusu?.klan==true?"k_hq":hedefler[n]));
                Simge(r,i,.075f,.34f,.85f,.57f);
                var etiket=Yazi(r,tusAd[i],.01f,.024f,.98f,.33f,19);
                if(i==2) etiket.gameObject.AddComponent<AnsiklopediEtiketi>();
                if(i==3)
                {
                    var damga=Alan(r,"Hazır görevler",.61f,.60f,.36f,.35f);
                    gorevDamgasi=damga.gameObject;
                    var damgaRengi=gorevDamgasi.AddComponent<Image>();
                    damgaRengi.raycastTarget=false;
                    damgaRengi.color=new Color(.46f,.075f,.04f,.98f);
                    gorevDamgasi.AddComponent<Outline>().effectColor=Altin;
                    gorevRozeti=Yazi(damga,"",0,0,1,1,20);
                    gorevDamgasi.SetActive(false);
                }
            }
            savasYolu=seritler[5].gameObject;
            var savasTusu=savasYolu.AddComponent<SehirSavasTusu>();
            savasTusu.targetGraphic=seritler[5];
            savasTusu.onClick.AddListener(()=>Ac("yol"));
            Yazi(savasYolu.transform,"Savaş",.11f,.12f,.78f,.76f,29,true);
            TakipKur(kok);
            rehberTus=Tus(kok,"Öğretici",0,0,1,1,()=>Ac("rehber"));
        }

        SehirHaritasi.Serit SehirBoyutu()
        {
            if(hatirlatTus && hatirlatTus.activeSelf) HatirlatBoyutu();
            if(merkezTus && merkezTus.activeSelf) MerkezBoyutu();
            var s=TakipBoyutu();
            seritler[3].gameObject.SetActive(!yerlesim.SohbetGizli);
            for(int i=0;i<7;i++)
            {
                var a=s.Alan(i);
                var r=i==6?(RectTransform)rehberTus.transform:seritler[i].rectTransform;
                r.anchorMin=new Vector2(a.x,a.y);
                r.anchorMax=new Vector2(a.x+a.w,a.y+a.h);
            }
            kentAdi.text=rota.Yer==0?(halk==0?"Elentha":"Kragmir"):rota.Yer==1?"Yemin Pazarı":"Klan Obası";
            return s;
        }

        async Task SehirOku()
        {
            long istek=ekran;
            string json=await dunya.Menu(istek,kayitDurumu,"hud",Simdi);
            if(!kapandi && dunya.Guncel(istek)) SehirGuncelle(JsonUtility.FromJson<Sayfa>(json).hud);
        }

        Rect DiyarSimgeAlani(int i)
        {
            var kesim=SehirMenusu.Kesim(halk,i);
            return new Rect(kesim.x/624f,kesim.y/328f,kesim.w/624f,kesim.h/328f);
        }

        void HavaGuncelle(long an)
        {
            if(havaDakika==an/60000 || bilgiKutusu?.hava==null || !harita || !harita.activeInHierarchy ||
                !havaTus.gameObject.activeSelf) return;
            havaDakika=an/60000;
            // Altı saatlik geçişte ve arka plandan dönüşte eski etkiyi gösterme.
            string ad="Tahmin";
            foreach(var d in bilgiKutusu.hava)
                if(an>=d.ilk && an<d.son) { ad=d.ad; break; }
            kentHavasi.text=DonemSaati.OyunSaati(an)+"\n"+ad;
        }

        void SehirGuncelle(SehirBilgisi b)
        {
            if(rota==null || b==null) return;
            bilgiKutusu=b;
            if(zaferSon!=b.zaferSon) { zaferSon=b.zaferSon; ZaferLevha(); }
            bool hava=b.hava?.Length>0;
            float baslikEn=hava?SehirMenusu.BaslikEn:1;
            kentBaslik.anchorMax=new Vector2(baslikEn,1);
            kentAdi.rectTransform.anchorMin=new Vector2(.20f/baslikEn,.16f);
            kentAdi.rectTransform.anchorMax=new Vector2((hava?.58f:.80f)/baslikEn,.88f);
            havaTus.gameObject.SetActive(hava);
            havaDakika=-1;
            HavaGuncelle(Simdi);
            TakipYaz(b.takip);
            gorevDamgasi.SetActive(b.gorevHazir>0);
            gorevRozeti.text=b.gorevHazir.ToString();
            for(int i=0;i<5;i++) seritler[i].texture=sehirParcalari[2*i+halk];
            savasYolu.GetComponent<SehirSavasTusu>().Gorseller(sehirParcalari,halk);
            for(int i=0;i<ikonlar.Length;i++) ikonlar[i].uvRect=DiyarSimgeAlani(i);
            const float kare=216f, w=KahramanResmi.En, h=KahramanResmi.Boy;
            float x=Mathf.Clamp(ressam.GozX-kare*.5f,0,w-kare);
            float y=Mathf.Clamp(ressam.GozY-kare*.46f,0,h-kare);
            KentPortresi(b,new Rect(x/w,1-(y+kare)/h,kare/w,kare/h));
            kentOyuncu.text=b.ad+" · Sv. "+b.seviye;
            kentGuc.text="Güç "+b.guc+" · "+b.xp+" / "+b.hedef+" XP";
            deneyim.anchorMax=new Vector2(b.hedef<=0?0:Mathf.Clamp01((float)b.xp/b.hedef),1);
            paralar[0].text=b.akce.ToString("N0",System.Globalization.CultureInfo.InvariantCulture).Replace(',','.');
            paralar[1].text=b.enerji+" / "+b.azami;
            paralar[2].text=b.yakut.ToString();
            durum.text="";
        }
    }
}
