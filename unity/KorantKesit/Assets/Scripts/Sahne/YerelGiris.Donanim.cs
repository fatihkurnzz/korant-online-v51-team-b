using System.Threading.Tasks;
using Korant.Motor;
using Korant.Savas;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        public SinifGorselHaritasi savasGorselleri;
        DonanimPlani donanim;
        GameObject donanimAlan,simdiTus;
        readonly GameObject[] provaTus=new GameObject[2];
        Text onceEtiket,sonraEtiket,onceEsya,sonraEsya;
        RawImage provaPortre,provaSimge;
        DonanimVitrini vitrin;
        int denenenYuva,farkSayfa;
        GameObject farkAlan;
        Text farkTus,farkBaslik;
        readonly Text[] farkMetin=new Text[DonanimSecimi.Satir];

        void DonanimKur(Transform p)
        {
            var kok=Alan(p,"Ekipman denemesi",.05f,.225f,.90f,.59f);
            donanimAlan=kok.gameObject;
            RawImage Resim(Transform yer)
            {
                var r=Alan(yer,"Resim",0,0,1,1).gameObject.AddComponent<RawImage>();
                r.raycastTarget=false;
                r.gameObject.AddComponent<AspectRatioFitter>().aspectMode=AspectRatioFitter.AspectMode.FitInParent;
                return r;
            }
            var kart=Alan(kok,"Karakter",0,.285f,.31f,.715f);
            farkTus=Tus(kok,"Farklar",0,.01f,.31f,.26f,()=>{
                farkAlan.SetActive(!farkAlan.activeSelf);
                FarklariGoster(0);
            }).GetComponentInChildren<Text>(true);
            kart.gameObject.AddComponent<Image>().color=new Color(.04f,.03f,.025f,.7f);
            kart.gameObject.AddComponent<Outline>().effectColor=new Color(.76f,.57f,.29f,.8f);
            provaPortre=Resim(kart);
            var ekran3B=Alan(kart,"Model",0,0,1,1);
            ekran3B.gameObject.AddComponent<RawImage>().enabled=false;
            vitrin=ekran3B.gameObject.AddComponent<DonanimVitrini>();
            provaSimge=Resim(Alan(kok,"Seçilen eşya",.33f,.305f,.115f,.30f));
            onceEtiket=Yazi(kok,"",.33f,.85f,.67f,.15f,22,true);
            onceEsya=Yazi(kok,"",.33f,.605f,.67f,.245f,22);
            sonraEtiket=Yazi(kok,"",.45f,.465f,.55f,.14f,22,true);
            sonraEsya=Yazi(kok,"",.45f,.295f,.55f,.17f,22);
            var fark=Alan(kok,"Eşya farkları",.33f,.295f,.67f,.705f);
            farkAlan=fark.gameObject;
            farkBaslik=Yazi(fark,"",0,.8f,1,.2f,22,true);
            for(int i=0;i<farkMetin.Length;i++)
                farkMetin[i]=Yazi(fark,"",0,.6f-.2f*i,1,.2f,22);
            simdiTus=Tus(kok,"Şimdi",.33f,.01f,.20f,.26f,()=>DonanimGoster(-1));
            for(int i=0;i<2;i++)
            {
                int n=i;
                provaTus[i]=Tus(kok,"Dene",.54f+.235f*i,.01f,.225f,.26f,()=>DonanimGoster(n));
            }
            donanimAlan.SetActive(false);
        }

        async Task DonanimAc()
        {
            int id=seciliEsya;
            if(!cantaAlan.activeSelf || bolum!="canta" || seciliYuva<0 || id<=0) return;
            long istek=ekran;
            var ek=JsonUtility.ToJson(new EsyaIstegi {id=id});
            var json=await dunya.Menu(istek,kayitDurumu,"donanim",Simdi,ek);
            if(kapandi || !dunya.Guncel(istek) || !defter.activeSelf || !cantaAlan.activeSelf ||
                bolum!="canta" || id!=seciliEsya) return;
            var plan=JsonUtility.FromJson<DonanimPlani>(json);
            if(plan==null || plan.id!=id || plan.mevcut==null || plan.Onerilen<0)
            {
                bildirim.text=string.IsNullOrEmpty(plan?.engel)?"Bu eşya denenemiyor.":plan.engel;
                return;
            }
            donanim=plan;
            GizleSatir();
            cantaAlan.SetActive(false);
            donanimAlan.SetActive(true);
            konu.text=plan.ad;
            farkAlan.SetActive(false);
            DokuAta(provaSimge,esyaResim[seciliYuva].texture as Texture2D);
            vitrin.Ac(savasGorselleri,plan,erisim,PortreyeDon);
            DonanimGoster(plan.Onerilen);
        }

        void PortreyeDon()
        {
            DokuAta(provaPortre,onizleme);
            dip.text="Sabit portre · Değişiklikler listede";
        }

        void DonanimGoster(int secim)
        {
            if(donanim==null) return;
            bool simdi=secim<0;
            if(!simdi) denenenYuva=secim;
            var y=donanim.secimler[denenenYuva];
            onceEtiket.text="Şimdi · "+y.ad;
            onceEsya.text=y.once;
            sonraEtiket.text=donanim.takili?"Çıkarırsan":"Kuşanırsan";
            sonraEsya.text=y.sonra;
            onceEsya.color=simdi?Altin:Color.white;
            sonraEsya.color=simdi?Color.white:Altin;
            FarklariGoster(0);
            TercihGoster(simdiTus,"Şimdi",simdi,true);
            for(int i=0;i<2;i++)
            {
                if(i>=donanim.secimler.Length) { provaTus[i].SetActive(false); continue; }
                var ad=donanim.takili?"Çıkarmayı dene":donanim.secimler[i].ad;
                TercihGoster(provaTus[i],ad,i==secim,true);
            }
            ((RectTransform)provaTus[0].transform).anchorMax=new Vector2(donanim.secimler.Length==1?1f:.765f,.27f);
            bildirim.text=(simdi?"Takılı hâli":donanim.takili?"Çıkarma denemesi":"Deneme · "+y.ad)+" · Eşyaların değişmez.";
            if(vitrin.Goster(simdi?donanim.mevcut:y.parcalar))
            {
                DokuAta(provaPortre,null);
                dip.text="Döndürmek için sürükle · Öne dönmek için iki kez dokun";
            }
            else PortreyeDon();
        }

        void FarklariGoster(int no)
        {
            var y=donanim.secimler[denenenYuva];
            bool acik=farkAlan.activeSelf;
            farkTus.text=acik?"Eşyalar":"Farklar";
            onceEtiket.enabled=sonraEtiket.enabled=onceEsya.enabled=sonraEsya.enabled=!acik;
            provaSimge.enabled=!acik && provaSimge.texture!=null;
            farkSayfa=Mathf.Clamp(no,0,y.SonSayfa);
            geriTus.SetActive(acik && farkSayfa>0);
            sonrakiTus.SetActive(acik && farkSayfa<y.SonSayfa);
            if(!acik) return;
            farkBaslik.text="Eşya farkı · "+(donanim.takili?"Çıkarırsan":"Kuşanırsan")+" · "+y.ad+
                (y.SonSayfa>0?"   "+(farkSayfa+1)+"/"+(y.SonSayfa+1):"");
            for(int i=0;i<farkMetin.Length;i++)
            {
                int n=farkSayfa*farkMetin.Length+i;
                farkMetin[i].text=y.farklar!=null && n<y.farklar.Length?y.farklar[n]:"";
            }
        }

        void DonanimKapat()
        {
            if(donanim==null) return;
            donanimAlan.SetActive(false);
            DokuAta(provaSimge,null);
            DokuAta(provaPortre,null);
            donanim=null;
        }
    }
}
