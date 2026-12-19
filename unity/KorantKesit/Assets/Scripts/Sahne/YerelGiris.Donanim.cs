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
        GameObject farkAlan,farkDugme,setDugme;
        Text farkTus,setTus,farkBaslik;
        bool setAcik;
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
            farkDugme=Tus(kok,"Farklar",0,.01f,.31f,.26f,()=>GorunumDegistir(false));
            setDugme=Tus(kok,"Setler",.16f,.01f,.15f,.26f,()=>GorunumDegistir(true));
            farkTus=farkDugme.GetComponentInChildren<Text>(true);
            setTus=setDugme.GetComponentInChildren<Text>(true);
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

        async Task KusanmaYenile()
        {
            OnayiGizle();
            if(await Getir("canta",true,sayfa)) bildirim.text="Çanta değişti. Yuvayı yeniden seç.";
        }

        async Task DonanimAc()
        {
            int id=seciliEsya;
            var teklif=kusanma;
            int tercih=kusanmaYuvasi;
            if(donanim!=null || bolum!="canta" || seciliYuva<0 || seciliYuva>=esyaResim.Length || id<=0) return;
            if(teklif==null && !cantaAlan.activeSelf) return;
            if(teklif!=null && (!bekleyen.Bekliyor || teklif.id!=id ||
                tercih<0 || tercih>=teklif.yuvalar.Length)) return;
            long istek=ekran;
            var liste=icerik;
            string kayit=teklif==null?kayitDurumu:kusanmaKaydi;
            if(kayit!=kayitDurumu) { await KusanmaYenile(); return; }
            var ek=JsonUtility.ToJson(new EsyaIstegi {id=id});
            var json=await dunya.Menu(istek,kayit,"donanim",Simdi,ek);
            if(kapandi || !dunya.Guncel(istek) || !defter.activeSelf || icerik!=liste ||
                bolum!="canta" || id!=seciliEsya || teklif!=kusanma || tercih!=kusanmaYuvasi ||
                (teklif==null ? !cantaAlan.activeSelf : !bekleyen.Bekliyor)) return;
            if(kayit!=kayitDurumu) { await KusanmaYenile(); return; }
            var plan=JsonUtility.FromJson<DonanimPlani>(json);
            if(teklif!=null && !teklif.DenemeUyumlu(plan)) { await KusanmaYenile(); return; }
            if(plan==null || plan.id!=id || plan.mevcut==null || plan.Onerilen<0)
            {
                bildirim.text=string.IsNullOrEmpty(plan?.engel)?"Bu eşya denenemiyor.":plan.engel;
                return;
            }
            if(teklif!=null) OnayiGizle();
            donanim=plan;
            GizleSatir();
            cantaAlan.SetActive(false);
            donanimAlan.SetActive(true);
            konu.text=plan.ad;
            setAcik=false;
            farkAlan.SetActive(false);
            DokuAta(provaSimge,esyaResim[seciliYuva].texture as Texture2D);
            vitrin.Ac(savasGorselleri,plan,erisim,PortreyeDon,this,ModelHazir);
            DonanimGoster(teklif==null?plan.Onerilen:tercih);
        }

        // Uzun bir denemede oyun süresi kaydı ilerleyebilir. Dönüşte güncel
        // listeyi oku. Önceki bir onay bu yoldan taşınmaz veya tekrarlanmaz.
        async Task DenemedenCantaya()
        {
            long istek=ekran;
            int pid=oyuncu, id=seciliEsya;
            var plan=donanim;
            var liste=icerik;
            string guncel=await dunya.EsyaKaydiniOku(istek,pid);
            if(kapandi || !dunya.Guncel(istek) || oyuncu!=pid || !defter.activeSelf ||
                bolum!="canta" || donanim!=plan || liste!=icerik || seciliEsya!=id || kusanma!=null) return;
            if(guncel==null) { KapatDefter(); await Listele(); return; }
            if(guncel==kayitDurumu && guncel==liste.esyaKaydi) { Doldur(); return; }
            kayitDurumu=guncel;
            if(await Getir("canta",true,sayfa,hedefEsya:id)) return;
            if(kapandi || !dunya.Guncel(istek) || oyuncu!=pid || !defter.activeSelf ||
                bolum!="canta" || donanim!=plan || liste!=icerik) return;
            seciliEsya=0;
            if(await Getir("canta",true))
                bildirim.text="Çanta değişti. Eşyayı yeniden seç.";
        }

        void KusanmaSecimineDon()
        {
            if(bolum!="canta" || kusanma.id!=seciliEsya || !kusanma.DenemeUyumlu(donanim))
            { Doldur(); return; }
            if(kayitDurumu!=kusanmaKaydi) { Calistir(KusanmaYenile); return; }
            konu.text=donanim.ad;
            DonanimKapat();
            GizleSatir();
            dip.text=icerik.cantaBakiye;
            vazgec.SetActive(true);
            onay.SetActive(true);
            TercihSec(denenenYuva);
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
            string bilgi=kusanma!=null
                ? (simdi?"Şimdi":"Deneme")+" · Geri ile "+y.ad+" onayına dön"
                : (simdi?"Takılı hâli":donanim.takili?"Çıkarma denemesi":"Deneme · "+y.ad)+" · Eşyaların değişmez.";
            bildirim.text=bilgi+y.SetOzeti;
            if(vitrin.Goster(simdi?donanim.mevcut:y.parcalar))
                ModelHazir();
            else PortreyeDon();
        }

        void ModelHazir()
        {
            DokuAta(provaPortre,null);
            dip.text="Döndürmek için sürükle · Öne dönmek için iki kez dokun";
        }

        void GorunumDegistir(bool set)
        {
            bool kapat=farkAlan.activeSelf && setAcik==set;
            setAcik=set && !kapat;
            farkAlan.SetActive(!kapat);
            FarklariGoster(0);
        }

        void FarklariGoster(int no)
        {
            var y=donanim.secimler[denenenYuva];
            bool acik=farkAlan.activeSelf;
            setDugme.SetActive(y.SetVar);
            ((RectTransform)farkDugme.transform).anchorMax=new Vector2(y.SetVar ? .15f : .31f,.27f);
            if(!y.SetVar) setAcik=false;
            farkTus.text=acik && !setAcik?"Eşyalar":"Farklar";
            setTus.text=setAcik?"Eşyalar":"Setler";
            onceEtiket.enabled=sonraEtiket.enabled=onceEsya.enabled=sonraEsya.enabled=!acik;
            provaSimge.enabled=!acik && provaSimge.texture!=null;
            int son=setAcik?y.setler.Length-1:y.SonSayfa;
            farkSayfa=Mathf.Clamp(no,0,son);
            geriTus.SetActive(acik && farkSayfa>0);
            sonrakiTus.SetActive(acik && farkSayfa<son);
            if(!acik) return;
            string islem=donanim.takili?"Çıkarırsan":"Kuşanırsan";
            string sayac=son>0?"   "+(farkSayfa+1)+"/"+(son+1):"";
            if(setAcik)
            {
                var grup=y.setler[farkSayfa];
                farkBaslik.text=grup.ad+" seti"+sayac;
                farkMetin[0].text="Şimdi "+grup.once+"/5 · "+islem+" "+grup.sonra+"/5";
                farkMetin[0].color=Color.white;
                for(int i=1;i<farkMetin.Length;i++)
                {
                    var e=grup.etkiler[i-1];
                    farkMetin[i].text=e.Metin;
                    farkMetin[i].color=e.askida || e.once==e.sonra?Color.white:
                        e.sonra?new Color(.64f,1f,.72f):new Color(1f,.69f,.58f);
                }
                return;
            }
            farkBaslik.text="Eşya farkı · "+islem+" · "+y.ad+sayac;
            for(int i=0;i<farkMetin.Length;i++)
            {
                farkMetin[i].color=Color.white;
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
