using System;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        GorunusKatalogu gorunusler;
        GorunusSecenekleri ayarlar;
        KarakterGorunusu gorunus;
        GameObject kimlikAlan, stilAlan, sakalSatiri;
        Text rahipAdi, stilSekmesi, sac, sakal, sacRenk, gozRenk, ten;
        readonly Image[] tonlar=new Image[3];

        KahramanResmi ressam;
        Texture2D onizleme;

        int adSurumu;
        async void AdDegisti(string metin)
        {
            int surum=++adSurumu;
            if(kapandi || !form.activeSelf) return;
            durum.text="";
            if(metin.Length==0) return;
            long id=ekran;
            bool Gecerli() => !kapandi && surum==adSurumu && dunya.Guncel(id) && form.activeSelf;
            try
            {
                await Task.Delay(250);
                if(!Gecerli() || mesgul) return;
                var sorun=await dunya.AdSorun(id,metin);
                if(Gecerli() && !mesgul)
                    durum.text=sorun.Length>0?sorun:"Ad uygun ("+metin.Trim().Length+"/12)";
            }
            catch(Exception e)
            {
                if(!Gecerli()) return;
                Debug.LogWarning("Ad denetimi "+e.GetType().Name);
                durum.text="Ad kontrol edilemedi.";
            }
        }

        async Task AdOner()
        {
            int surum=++adSurumu;
            long id=ekran;
            var onerilen=await dunya.AdOner(id,gorunus.race,gorunus.gender,ad.text,Tohum);
            if(kapandi || surum!=adSurumu || !dunya.Guncel(id) || !form.activeSelf) return;
            if(onerilen.Length==0) durum.text="Uygun ad bulunamadı. Yeniden dene.";
            else { ad.text=onerilen; adYazimi.Degisti(ad.text,false); }
        }

        static byte[] KatmanOku(string id)
        {
            var kaynak=Resources.Load<TextAsset>("KorantFigur/"+id);
            if(!kaynak) throw new InvalidOperationException("Eksik karakter katmanı "+id);
            try { return kaynak.bytes; }
            finally { Resources.UnloadAsset(kaynak); }
        }

        Texture2D Onizleme()
        {
            ressam??=new KahramanResmi(KatmanOku);
            var ilk=gorunusler.Bul(gorunus.race,gorunus.cls,gorunus.gender).ilk;
            var pikseller=ressam.Ciz(gorunus,ilk);
            if(!onizleme)
            {
                onizleme=new Texture2D(KahramanResmi.En,KahramanResmi.Boy,TextureFormat.RGBA32,false);
                onizleme.wrapMode=TextureWrapMode.Clamp;
            }
            onizleme.LoadRawTextureData(pikseller);
            onizleme.Apply(false,false);
            return onizleme;
        }

        void GorunusKur()
        {
            kimlikAlan=Alan(form.transform,"Kimlik",0,0,1,1).gameObject;
            stilAlan=Alan(form.transform,"Görünüş",0,0,1,1).gameObject;
            // Üstteki ayarlar ve alttaki görünüş seçimi arasında dört ayrı dokunma sırası.
            float Sira(int no)=>.694f-.154f*no;
            for(int i=0;i<2;i++)
            {
                int n=i;
                Tus(kimlikAlan.transform,n==0?"Elentha":"Kragmir",.025f,Sira(n),.23f,.15f,
                    ()=>{ if(n!=halk) KimlikSec(n,0,n==0?1:0); },()=>halk==n);
                Tus(kimlikAlan.transform,n==0?"Erkek":"Kadın",.025f,Sira(n+2),.23f,.15f,
                    ()=>KimlikSec(halk,sinif,n),()=>cins==n);
            }
            for(int i=0;i<Ad.Length;i++)
            {
                int n=i;
                var dugme=Tus(kimlikAlan.transform,Ad[n],.745f,Sira(n),.23f,.15f,
                    ()=>KimlikSec(halk,n,cins),()=>sinif==n);
                if(Sinif[n]=="priest") rahipAdi=dugme.GetComponentInChildren<Text>(true);
            }
            stilSekmesi=Tus(form.transform,"Görünüş",.025f,.075f,.23f,.15f,
                ()=>Sekme(!stilAlan.activeSelf)).GetComponentInChildren<Text>(true);

            Text Bicim(string ad,float y,Action<int> degistir,out GameObject satir)
            {
                var kutu=Alan(stilAlan.transform,ad,.02f,y,.30f,.28f);
                satir=kutu.gameObject;
                Yazi(kutu,ad,0,.62f,1,.37f,24,true);
                Tus(kutu,"‹",0,.01f,.30f,.57f,()=>degistir(-1));
                Tus(kutu,"›",.70f,.01f,.30f,.57f,()=>degistir(1));
                return Yazi(kutu,"",.29f,0,.42f,.60f,24);
            }
            sac=Bicim("Saç stili",.56f,yon=>{
                gorunus.hair=GorunusSecenekleri.Cevir(ayarlar.hair,gorunus.hair,yon);
                Ciz();
            },out _);
            sakal=Bicim("Sakal",.25f,yon=>{
                gorunus.beard=GorunusSecenekleri.Cevir(ayarlar.beard,gorunus.beard,yon);
                Ciz();
            },out sakalSatiri);

            Text Renk(string ad,int no,Action degistir)
            {
                var tus=Tus(stilAlan.transform,ad,.72f,.66f-.20f*no,.26f,.18f,()=>{degistir(); Ciz();});
                tonlar[no]=Alan(tus.transform,ad,.08f,.27f,.15f,.46f).gameObject.AddComponent<Image>();
                tonlar[no].raycastTarget=false;
                var yazi=tus.GetComponentInChildren<Text>(true);
                yazi.rectTransform.anchorMin=new Vector2(.23f,.06f);
                return yazi;
            }
            sacRenk=Renk("Saç rengi",0,()=>gorunus.hairColor=GorunusSecenekleri.Cevir(ayarlar.hairColor,gorunus.hairColor,1));
            gozRenk=Renk("Göz rengi",1,()=>gorunus.eyeColor=GorunusSecenekleri.Cevir(ayarlar.eyeColor,gorunus.eyeColor,1));
            ten=Renk("Ten rengi",2,()=>gorunus.skin=GorunusSecenekleri.Cevir(ayarlar.skin,gorunus.skin,1));
        }

        void Sekme(bool stil)
        {
            kimlikAlan.SetActive(!stil);
            stilAlan.SetActive(stil);
            formGeriYazisi.text=AktarAcik()?"Kayıt yükle":"Geri";
            stilSekmesi.text=stil?"Halk ve sınıf":"Görünüş";
        }

        void KimlikSec(int taraf,int meslek,int cinsiyet)
        {
            halk=taraf;
            if(rahipAdi)
            {
                rahipAdi.text=halk==1?"Şaman":"Şifacı";
                rahipAdi.transform.parent.name=rahipAdi.text;
            }
            sinif=meslek;
            cins=cinsiyet;
            ayarlar=gorunusler.Bul(Halk[halk],Sinif[sinif],cins==0?"m":"f");
            gorunus=ayarlar.Taslak(gorunus);
            Ciz();
        }

        void FormGeri()
        {
            if(stilAlan.activeSelf) Sekme(false);
            else if(liste.chars.Length>0) Goster(false);
            else durum.text="Oyuna başlamak için önce bir karakter oluştur.";
        }

        void SecimleriGoster()
        {
            sakalSatiri.SetActive(cins==0);
            sac.text=ayarlar.sacAdi[Array.IndexOf(ayarlar.hair,gorunus.hair)];
            sakal.text=ayarlar.sakalAdi[Array.IndexOf(ayarlar.beard,gorunus.beard)];
            void Ton(int i,Text yazi,string ad,string kod,string[] palet,string[] adlar)
            {
                yazi.text=ad+"\n"+adlar[Array.IndexOf(palet,kod)];
                if(ColorUtility.TryParseHtmlString(kod,out var renk)) tonlar[i].color=renk;
            }
            Ton(0,sacRenk,"Saç rengi",gorunus.hairColor,ayarlar.hairColor,ayarlar.sacRengi);
            Ton(1,gozRenk,"Göz rengi",gorunus.eyeColor,ayarlar.eyeColor,ayarlar.gozRengi);
            Ton(2,ten,"Ten rengi",gorunus.skin,ayarlar.skin,ayarlar.tenRengi);
        }
    }
}
