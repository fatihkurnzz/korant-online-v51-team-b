using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        KlanArmasi arma;
        GameObject armaAlan,armaDuzen,armaKaydet,armaSifirla,armaGeri,armaIleri;
        Text armaBoy,armaDurum,armaSayfa,armaUye;
        Texture2D armaAtlas;
        readonly RawImage[] flama=new RawImage[5], pelerinKat=new RawImage[6];
        readonly GameObject[] armaSecim=new GameObject[8], armaSekme=new GameObject[3];
        readonly RawImage[] armaSimge=new RawImage[8], armaRenk=new RawImage[8];
        readonly GameObject[] armaIsaret=new GameObject[8];

        RawImage ArmaKat(Transform p,float x,float y,float w,float h)
        {
            var g=Alan(p,"Katman",x,y,w,h).gameObject.AddComponent<RawImage>();
            g.raycastTarget=false;
            return g;
        }
        RectTransform ArmaKutu(Transform p,float oran)
        {
            var r=Alan(p,"Önizleme",0,0,1,1);
            var fit=r.gameObject.AddComponent<AspectRatioFitter>();
            fit.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            fit.aspectRatio=oran;
            return r;
        }
        void ArmaKur(Transform p)
        {
            var kok=Alan(p,"Klan arması",0,0,1,1);
            armaAlan=kok.gameObject;
            var on=ArmaKutu(Alan(kok,"Sancak ve pelerin",.037f,.305f,.40f,.51f),380f/260f);
            for(int i=0;i<flama.Length;i++) flama[i]=ArmaKat(on,0,0,.5f,1);
            for(int i=0;i<pelerinKat.Length;i++) pelerinKat[i]=ArmaKat(on,.5f,0,.5f,1);
            armaBoy=Yazi(kok,"",.035f,.20f,.41f,.10f,21,true);
            armaUye=Yazi(kok,"",.47f,.27f,.47f,.49f,24);
            var duzen=Alan(kok,"Reis",0,0,1,1);
            armaDuzen=duzen.gameObject;
            var sekmeler=new[]{"Amblem","Sancak","Pelerin"};
            for(int i=0;i<3;i++)
            {
                int n=i;
                armaSekme[n]=Tus(duzen,sekmeler[n],.455f+n*.172f,.665f,.164f,.15f,
                    ()=>{arma.Ac(n);ArmaYenile();},()=>arma?.Sekme==n);
            }
            for(int i=0;i<8;i++)
            {
                int n=i;
                var b=armaSecim[n]=Tus(duzen,"",.455f+n%4*.129f,.505f-n/4*.16f,.121f,.15f,
                    ()=>{if(arma.Sec(n)) ArmaYenile();},()=>arma!=null && arma.Secili==arma.Sayfa*8+n);
                var simge=ArmaKutu(Alan(b.transform,"Renk",.13f,.12f,.74f,.76f),1);
                armaSimge[n]=ArmaKat(simge,0,0,1,1);
                armaRenk[n]=ArmaKat(simge,.22f,.22f,.56f,.56f);
                var im=ArmaKat(ArmaKutu(Alan(b.transform,"Seçili",.045f,.70f,.16f,.19f),1),0,0,1,1);
                im.color=Altin;
                im.rectTransform.localRotation=Quaternion.Euler(0,0,45);
                armaIsaret[n]=im.gameObject;
            }
            armaGeri=Tus(duzen,"‹",.455f,.18f,.098f,.15f,()=>{arma.Cevir(-1);ArmaYenile();});
            armaSayfa=Yazi(duzen,"",.553f,.18f,.109f,.15f,20);
            armaIleri=Tus(duzen,"›",.662f,.18f,.098f,.15f,()=>{arma.Cevir(1);ArmaYenile();});
            armaKaydet=Tus(duzen,"Kaydet",.77f,.18f,.193f,.15f,ArmaOnay);
            armaSifirla=Tus(duzen,"Geri al",.77f,.02f,.193f,.15f,()=>{arma.GeriAl();ArmaYenile();});
            armaDurum=Yazi(kok,"",.04f,.02f,.72f,.095f,20);
            armaAlan.SetActive(false);
        }
        static Color ArmaTon(string hex)=>ColorUtility.TryParseHtmlString(hex,out Color c)?c:Color.white;
        // klan_arma.mjs koordinatları sol üstten, Unity UV'leri sol alttan ölçülür.
        void ArmaDoku(RawImage resim,int i,Color ton,bool simge=false)
        {
            int x=simge?16+i%16*128:5+i%10*200;
            int y=simge?810+i/16*108:4+i/10*268;
            int w=simge?96:190,h=simge?96:260;
            resim.texture=armaAtlas;
            resim.uvRect=new Rect(x/2048f,1-(y+h)/1024f,w/2048f,h/1024f);
            resim.color=ton;
        }
        void ArmaGoster()
        {
            GizleSatir();
            ust.SetActive(gecmis.Count>0);
            if(arma?.Veri!=icerik.arma) arma=new KlanArmasi(icerik.arma);
            if(!armaAtlas) armaAtlas=Resources.Load<Texture2D>("KorantArma");
            if(!armaAtlas) {bildirim.text="Sancak dokusu yüklenemedi.";return;}
            armaAlan.SetActive(true);
            armaDuzen.SetActive(arma.Veri.duzenle);
            armaUye.gameObject.SetActive(!arma.Veri.duzenle);
            dip.text="";
            ArmaYenile();
        }
        void ArmaYenile()
        {
            var v=arma.Veri;
            Color taban=ArmaTon(v.zemin[arma.Cift]),desen=ArmaTon(v.iplik[arma.Cift]);
            void Isaret(RawImage r,float x,float y,float w)
            {
                r.rectTransform.anchorMin=new Vector2((x-w/2)/380f,1-(y+w/2)/260f);
                r.rectTransform.anchorMax=new Vector2((x+w/2)/380f,1-(y-w/2)/260f);
                ArmaDoku(r,arma.Amblem,desen,true);
            }
            ArmaDoku(flama[0],0,Color.white);
            ArmaDoku(flama[1],1,taban);
            ArmaDoku(flama[2],2,desen);
            Isaret(flama[3],99.08f,117.08f,92.16f);
            ArmaDoku(flama[4],3,Color.white);
            int k=5+4*v.boy;
            ArmaDoku(pelerinKat[0],4,Color.white);
            ArmaDoku(pelerinKat[1],k,ArmaTon(v.pelerin[arma.Pelerin]));
            ArmaDoku(pelerinKat[2],k+1,taban);
            ArmaDoku(pelerinKat[3],k+2,desen);
            Isaret(pelerinKat[4],276,94,v.madalya);
            ArmaDoku(pelerinKat[5],k+3,Color.white);
            armaBoy.text=arma.Boy;
            armaDurum.text=(arma.Degisti?"Taslak · ":"")+arma.Ozet;
            if(!v.duzenle)
            {
                armaUye.text="Sancağı ve pelerini yalnız Reis değiştirebilir.\n\nKlan seviyesi arttıkça pelerin uzar.";
                return;
            }
            for(int j=0;j<3;j++)
                armaSekme[j].GetComponent<RawImage>().texture=j==arma.Sekme?dugme[halk]:satir[halk];
            for(int j=0;j<8;j++)
            {
                int i=arma.Sayfa*8+j;
                var b=armaSecim[j];
                b.SetActive(i<arma.Adet);
                if(!b.activeSelf) continue;
                bool sec=i==arma.Secili;
                b.GetComponent<RawImage>().texture=sec?dugme[halk]:satir[halk];
                armaIsaret[j].SetActive(sec);
                armaRenk[j].gameObject.SetActive(arma.Sekme==1);
                if(arma.Sekme==0) ArmaDoku(armaSimge[j],i,sec?Altin:Color.white,true);
                else
                {
                    armaSimge[j].texture=Texture2D.whiteTexture;
                    armaSimge[j].uvRect=new Rect(0,0,1,1);
                    armaSimge[j].color=ArmaTon(arma.Sekme==1?v.zemin[i]:v.pelerin[i]);
                    if(arma.Sekme==1) armaRenk[j].color=ArmaTon(v.iplik[i]);
                }
            }
            armaSayfa.text=(arma.Sayfa+1)+" / "+(arma.Son+1);
            armaGeri.GetComponent<Button>().interactable=arma.Sayfa>0;
            armaIleri.GetComponent<Button>().interactable=arma.Sayfa<arma.Son;
            armaKaydet.GetComponent<Button>().interactable=arma.Degisti;
            armaSifirla.SetActive(arma.Degisti);
        }
        void ArmaOnay()
        {
            var k=arma.Komut();
            if(k==null) return;
            armaAlan.SetActive(false);
            OnayIste(new Secenek{komut=JsonUtility.ToJson(k),uyari=arma.Ozet+"\nKlanın sancağı ve pelerini değiştirilsin mi?"});
        }
    }
}
