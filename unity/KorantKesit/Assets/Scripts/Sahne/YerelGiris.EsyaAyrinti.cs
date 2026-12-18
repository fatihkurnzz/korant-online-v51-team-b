using System;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class EsyaIstegi { public int id; }
        [Serializable] class NitelikSatiri
        {
            public string ad,once,sonra;
            public bool eksik,sonraEksik;
        }
        [Serializable] class EsyaAyrintisi
        {
            public int id,satisDegeri;
            public ParcalaTeklifi parcalaBedeli;
            public string ad,derece,siniflar,yuva,durum,hedef,isaret,orsFarki;
            public NitelikSatiri[] satirlar;
            public SetYuvasi[] setYuvalari;
            public YanNitelikListesi yanNitelikler;
        }

        const int AyrintiSatir=Canta.AyrintiSatir;
        GameObject ayrintiAlan,ayrintiTus;
        RawImage ayrintiResim;
        RectTransform ayrintiSimge;
        GameObject ayrintiSetTus;
        Text ayrintiSetEtiket,ayrintiBaslik,ayrintiSimdi;
        bool ayrintiSetAcik;
        string ayrintiSayac;
        Text ayrintiDerece,ayrintiSinif,ayrintiYuva,ayrintiHedef;
        Text yanIpucu;
        readonly GameObject[] ayrintiFon=new GameObject[AyrintiSatir];
        readonly Text[] nitelikAdi=new Text[AyrintiSatir];
        readonly Text[] mevcutDeger=new Text[AyrintiSatir];
        readonly Text[] sonrakiDeger=new Text[AyrintiSatir];
        EsyaAyrintisi ayrinti;
        int ayrintiSayfa;

        void AyrintiKur(Transform p)
        {
            var kok=Alan(p,"Eşya ayrıntıları",.05f,.225f,.90f,.59f);
            ayrintiAlan=kok.gameObject;
            var kart=Alan(kok,"Eşya kartı",0,0,.305f,1);
            kart.gameObject.AddComponent<Image>().color=new Color(.045f,.035f,.03f,.72f);
            var cerceve=kart.gameObject.AddComponent<Outline>();
            cerceve.effectColor=new Color(.76f,.57f,.29f,.8f);
            ayrintiSimge=Alan(kart,"Simge",.1f,.46f,.8f,.50f);
            ayrintiSetTus=EsyaTusu(kart,"Set",.46f,.53f,.51f,.36f,()=>{
                if(ayrinti==null || !ayrintiSetTus.activeSelf) return;
                ayrintiSetAcik=!ayrintiSetAcik;
                AyrintiDoldur();
            });
            ayrintiSetEtiket=ayrintiSetTus.GetComponentInChildren<Text>(true);
            ayrintiResim=Alan(ayrintiSimge,"Eşya",0,0,1,1).gameObject.AddComponent<RawImage>();
            ayrintiResim.gameObject.AddComponent<AspectRatioFitter>().aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            ayrintiDerece=Yazi(kart,"",.04f,.31f,.92f,.15f,23,true);
            ayrintiSinif=Yazi(kart,"",.04f,.16f,.92f,.15f,21);
            ayrintiYuva=Yazi(kart,"",.04f,.01f,.92f,.15f,20);

            ayrintiBaslik=Yazi(kok,"Nitelik",.34f,.85f,.32f,.14f,23,true);
            ayrintiBaslik.alignment=TextAnchor.MiddleLeft;
            ayrintiSimdi=Yazi(kok,"Şimdi",.66f,.85f,.15f,.14f,22,true);
            ayrintiHedef=Yazi(kok,"",.81f,.85f,.19f,.14f,22,true);
            for(int i=0;i<AyrintiSatir;i++)
            {
                float y=.682f-i*.167f;
                ayrintiFon[i]=Alan(kok,"Değerler",.325f,y,.675f,.154f).gameObject;
                var fon=ayrintiFon[i].AddComponent<Image>();
                fon.color=new Color(.04f,.035f,.03f,i%2==0?.74f:.50f);
                fon.raycastTarget=false;
                nitelikAdi[i]=Yazi(kok,"",.34f,y,.32f,.154f,22);
                nitelikAdi[i].alignment=TextAnchor.MiddleLeft;
                mevcutDeger[i]=Yazi(kok,"",.66f,y,.15f,.154f,23);
                sonrakiDeger[i]=Yazi(kok,"",.81f,y,.19f,.154f,23);
            }
            yanIpucu=Yazi(kok,"",.34f,.019f,.66f,.31f,22);
            yanIpucu.color=Altin;
            ayrintiAlan.SetActive(false);
        }

        async Task AyrintiAc()
        {
            if(!cantaAlan.activeSelf || seciliYuva<0 || seciliEsya<=0) return;
            await AyrintiGoster(seciliEsya,esyaResim[seciliYuva].texture as Texture2D,true);
        }

        async Task AyrintiGoster(int id,Texture2D doku,bool cantadan)
        {
            long istek=ekran;
            var ek=JsonUtility.ToJson(new EsyaIstegi {id=id});
            var json=await dunya.Menu(istek,kayitDurumu,"esyaAyrinti",Simdi,ek);
            if(kapandi || !dunya.Guncel(istek) || !defter.activeSelf || (cantadan?id!=seciliEsya:bolum!="ekipman")) return;
            var bilgi=JsonUtility.FromJson<EsyaAyrintisi>(json);
            if(bilgi==null || bilgi.id!=id || bilgi.satirlar==null)
            {
                bildirim.text="Bu eşyanın ayrıntıları alınamadı.";
                return;
            }
            AyrintiYerlestir(bilgi,doku);
        }

        void AyrintiYerlestir(EsyaAyrintisi bilgi,Texture2D doku)
        {
            ayrinti=bilgi;
            ayrintiSayfa=0;
            GizleSatir();
            cantaAlan.SetActive(false);
            ayrintiAlan.SetActive(true);
            // Çanta veya profil açık sayfanın dokusunu ayrıntı kapanana kadar tutar.
            portreAlani.SetActive(false);
            DokuAta(ayrintiResim,doku);
            konu.text=bilgi.ad+" · #"+bilgi.id;
            ayrintiDerece.text=bilgi.derece;
            ayrintiSinif.text=bilgi.siniflar;
            ayrintiYuva.text=bilgi.yuva;
            ayrintiSetAcik=false;
            ayrintiSayac=SetYuvasi.Sayac(bilgi.setYuvalari);
            bool setVar=ayrintiSayac!=null;
            ayrintiSetTus.SetActive(setVar);
            ayrintiSimge.anchorMin=new Vector2(setVar ? .025f : .1f,.46f);
            ayrintiSimge.anchorMax=new Vector2(setVar ? .435f : .9f,.96f);
            bildirim.text=bilgi.durum+(string.IsNullOrEmpty(bilgi.isaret)?"":"\n"+bilgi.isaret);
            AyrintiDoldur();
        }

        void AyrintiKapat()
        {
            if(ayrinti==null) return;
            ayrintiResim.texture=null;
            ayrintiAlan.SetActive(false);
            ayrinti=null;
        }

        void SayfaCevir(int fark)
        {
            if(donanim!=null) { FarklariGoster(farkSayfa+fark); return; }
            if(ayrinti!=null)
            {
                if(ayrintiSetAcik) return;
                ayrintiSayfa+=fark;
                AyrintiDoldur();
                return;
            }
            sayfa+=fark;
            Doldur();
        }

        void SetYuvalariniGoster(SetYuvasi[] yuvalar)
        {
            ayrintiBaslik.text=ayrintiSayac;
            ayrintiSimdi.text="Durum";
            ayrintiHedef.text="Güçlendirme";
            dip.text="";
            for(int i=0;i<yuvalar.Length;i++)
            {
                var y=yuvalar[i];
                nitelikAdi[i].text=y.Etiket;
                nitelikAdi[i].color=y.secili?Altin:Color.white;
                mevcutDeger[i].text=y.Durum;
                mevcutDeger[i].color=y.Takili?Altin:Color.white;
                sonrakiDeger[i].text=y.Seviye;
                sonrakiDeger[i].color=Color.white;
                if(y.secili) dip.text=y.Aciklama(ayrinti.id);
            }
        }

        void YanNitelikleriGoster(YanNitelikListesi liste,int son)
        {
            ayrintiBaslik.text="Yan nitelik";
            ayrintiSimdi.text="Değer";
            ayrintiHedef.text="Güçlendi";
            dip.text="Yan nitelikler "+(son+1)+" / "+(son+1)+" · Güçlendirme sınırı +"+liste.tavan;
            yanIpucu.text=liste.Ipucu;
            for(int i=0;i<AyrintiSatir;i++)
            {
                var y=i<liste.satirlar.Length?liste.satirlar[i]:null;
                ayrintiFon[i].SetActive(y!=null);
                nitelikAdi[i].text=y?.ad??"";
                nitelikAdi[i].color=Color.white;
                mevcutDeger[i].text=y?.deger??"";
                mevcutDeger[i].color=Color.white;
                sonrakiDeger[i].text=y?.Gecmis??"";
                sonrakiDeger[i].color=y?.Guclendi==true?Altin:Color.white;
            }
        }

        void AyrintiDoldur()
        {
            bool yanVar=ayrinti.yanNitelikler?.Var==true;
            int son=Canta.SonAyrintiSayfasi(ayrinti.satirlar.Length)+(yanVar?1:0);
            ayrintiSayfa=Mathf.Clamp(ayrintiSayfa,0,son);
            geriTus.SetActive(!ayrintiSetAcik && ayrintiSayfa>0);
            sonrakiTus.SetActive(!ayrintiSetAcik && ayrintiSayfa<son);
            ayrintiSetEtiket.text=ayrintiSetAcik?"Nitelikler":ayrintiSayac;
            if(!ayrintiSetAcik && yanVar && ayrintiSayfa==son)
            {
                YanNitelikleriGoster(ayrinti.yanNitelikler,son);
                return;
            }
            yanIpucu.text="";
            foreach(var fon in ayrintiFon) fon.SetActive(true);
            if(ayrintiSetAcik)
            {
                SetYuvalariniGoster(ayrinti.setYuvalari);
                return;
            }
            ayrintiBaslik.text="Nitelik";
            ayrintiSimdi.text="Şimdi";
            ayrintiHedef.text=ayrinti.hedef;
            dip.text=son==0?"":"Nitelikler "+(ayrintiSayfa+1)+" / "+(son+1);
            if(yanVar) dip.text+=" · Yan nitelikler "+(son+1)+". sayfada";
            if(okunurluk.RenkIsaretleri)
                dip.text=(son>0?dip.text+" · ":"")+"! Eksik   * Değişen değer";
            if(ayrinti.parcalaBedeli!=null)
                dip.text=ayrinti.parcalaBedeli.Kart(ayrinti.satisDegeri)+(dip.text.Length==0?"":"\n"+dip.text);
            var uyumsuz=new Color(1f,.57f,.45f);
            for(int i=0;i<AyrintiSatir;i++)
            {
                int j=ayrintiSayfa*AyrintiSatir+i;
                var s=j<ayrinti.satirlar.Length?ayrinti.satirlar[j]:null;
                nitelikAdi[i].text=s?.ad??"";
                nitelikAdi[i].color=Color.white;
                mevcutDeger[i].text=okunurluk.Deger(s?.once,s?.eksik==true,false);
                sonrakiDeger[i].text=okunurluk.Deger(s?.sonra,s?.sonraEksik==true,s?.once!=s?.sonra);
                mevcutDeger[i].color=s?.eksik==true?uyumsuz:Color.white;
                sonrakiDeger[i].color=s?.sonraEksik==true?uyumsuz:s?.once!=s?.sonra?Altin:Color.white;
            }
        }
    }
}
