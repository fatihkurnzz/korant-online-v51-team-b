using System;
using System.Globalization;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class Dusus { public string ad,ikon; public int derece; }
        [Serializable] class Karsilasma
        {
            public string rakip,kimlik,bilgi,hak,dost,ordu,odul,ek;
            public int yildiz,kalan;
            public Dusus[] ganimet;
            public string[] dalgalar;
        }

        [Serializable] class AvciIz { public string hedef,kimlik,ad; public bool secili; }
        [Serializable] class Avci { public AvciIz[] izler; public string[] aralik; public string hak,etki,bilgi; }
        GameObject avciAlan,avciBasla;
        readonly GameObject[] avciTus=new GameObject[6];
        readonly RawImage[] avciResim=new RawImage[6];
        readonly Text[] avciBaslik=new Text[3];
        Text avciHak,avciBilgi;

        public Texture2D vsAmblem,vsDost,vsDusman;
        GameObject vsAlan;
        RawImage vsKisi,vsRakip;
        Text vsSol,vsSag,vsBilgi,vsGanimet,vsOdul;
        bool sancakAcik;
        readonly RawImage[] vsResim=new RawImage[4];
        readonly EsyaIsareti[] vsIsaret=new EsyaIsareti[4];
        readonly Text[] vsAd=new Text[4];
        readonly GameObject[] vsTus=new GameObject[3];

        GameObject seferDonus;
        Image seferCerceve,seferKemer;
        RawImage seferPortre;
        Text seferBaslik,seferBolge,seferRakip,seferIlerleme;

        void SeferDonusuKur()
        {
            var kart=Alan(diyar.transform,"Kayıtlı sefer",.17f,.27f,.66f,.54f);
            seferDonus=kart.gameObject;
            var zemin=seferDonus.AddComponent<Image>();
            zemin.color=new Color(.035f,.045f,.07f,.94f);
            zemin.raycastTarget=false;
            seferCerceve=Alan(kart,"Çerçeve",0,0,1,1).gameObject.AddComponent<Image>();
            seferKemer=Alan(kart,"Başlık",.018f,.75f,.964f,.22f).gameObject.AddComponent<Image>();
            seferKemer.type=seferCerceve.type=Image.Type.Sliced;
            seferCerceve.fillCenter=false;
            seferCerceve.pixelsPerUnitMultiplier=seferKemer.pixelsPerUnitMultiplier=2f;
            seferCerceve.raycastTarget=seferKemer.raycastTarget=false;
            seferBaslik=Yazi(kart,"",.08f,.765f,.84f,.18f,31,true);
            var kutu=Alan(kart,"Rakip",.05f,.09f,.31f,.62f);
            seferPortre=Alan(kutu,"Portre",0,0,1,1).gameObject.AddComponent<RawImage>();
            seferPortre.raycastTarget=false;
            seferPortre.gameObject.AddComponent<AspectRatioFitter>().aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            seferBolge=Yazi(kart,"",.38f,.555f,.56f,.13f,24);
            seferRakip=Yazi(kart,"",.38f,.37f,.56f,.18f,32,true);
            seferIlerleme=Yazi(kart,"",.38f,.22f,.56f,.14f,24);
            Yazi(kart,"Devam etmek enerji harcamaz.",.38f,.075f,.56f,.13f,21);
            seferDonus.SetActive(false);
        }

        void SeferDonusuKapat()
        {
            if(!seferDonus || !seferDonus.activeSelf) return;
            seferDonus.SetActive(false);
            var doku=seferPortre.texture;
            seferPortre.texture=null;
            if(doku && doku!=kentYaratigi) Resources.UnloadAsset(doku);
        }

        void SeferDonusuGoster(SeferDonusu kart)
        {
            SeferDonusuKapat();
            if(kart==null) return;
            seferCerceve.sprite=kabuk[halk];
            seferKemer.sprite=kabuk[halk+2];
            seferBaslik.text=kart.Baslik;
            seferBolge.text=kart.Bolge;
            seferRakip.text=kart.Rakip;
            seferIlerleme.text=kart.Ilerleme;
            DokuAta(seferPortre,Resources.Load<Texture2D>("KorantSefer/"+kart.Simge));
            seferDonus.SetActive(true);
        }

        string ZorlukAnahtari()
        {
            var p=JsonUtility.FromJson<Oyuncu>(kayitDurumu);
            return Sefer.Anahtar(p.faction,p.createdAt,p.name);
        }

        void ZorlukSakla(string yol)
        {
            if(!yol.StartsWith("bolge:",StringComparison.Ordinal) || icerik.rows.Length==0 ||
               !int.TryParse(yol.Substring(6),NumberStyles.None,CultureInfo.InvariantCulture,out int n)) return;
            string anahtar=ZorlukAnahtari();
            if(PlayerPrefs.GetInt(anahtar,-1)==n) return;
            PlayerPrefs.SetInt(anahtar,n);
            PlayerPrefs.Save();
        }

        void KarsilasmaKur(Transform p)
        {
            var kok=Alan(p,"Karşılaşma",.043f,.223f,.914f,.59f);
            vsAlan=kok.gameObject;
            RawImage Resim(Transform ust,float x,float y,float en,float boy,Texture2D doku=null)
            {
                var kutu=Alan(ust,"Çizim",x,y,en,boy);
                var resim=Alan(kutu,"Görsel",0,0,1,1).gameObject.AddComponent<RawImage>();
                resim.raycastTarget=false;
                var fit=resim.gameObject.AddComponent<AspectRatioFitter>();
                fit.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
                fit.aspectRatio=1f;
                if(doku) DokuAta(resim,doku);
                return resim;
            }
            RectTransform Taraf(float x,Texture2D fon,Action sec)
            {
                var kart=Alan(kok,"Taraf",x,.52f,.5f,.48f);
                var renk=kart.gameObject.AddComponent<RawImage>();
                renk.texture=fon;
                var tus=kart.gameObject.AddComponent<Button>();
                tus.targetGraphic=renk;
                tus.onClick.AddListener(()=>{ if(!mesgul&&!kapandi) sec(); });
                return kart;
            }
            var sol=Taraf(0,vsDost,()=>Calistir(()=>SatirSec(1)));
            var sag=Taraf(.5f,vsDusman,()=>Calistir(()=>HedefAc(sancakAcik || bolum=="baskin" || Sefer.ZindanKarti(bolum)?bolum+"Kurallar":"dalgalar:"+bolum.Substring(3))));
            vsKisi=Resim(sol,0,.01f,.36f,.98f);
            vsRakip=Resim(sag,.64f,.01f,.36f,.98f);
            vsSol=Yazi(sol,"",.355f,.06f,.49f,.88f,25,true);
            vsSag=Yazi(sag,"",.155f,.06f,.49f,.88f,25,true);
            Resim(kok,.425f,.59f,.15f,.34f,vsAmblem);

            vsBilgi=Yazi(kok,"",.01f,.402f,.98f,.112f,21);
            vsOdul=Yazi(kok,"",.01f,.26f,.98f,.135f,20);
            vsGanimet=Yazi(kok,"Olası ganimet",0,.27f,.145f,.13f,21,true);
            for(int i=0;i<vsResim.Length;i++)
            {
                float x=.15f+i*.214f;
                vsResim[i]=Resim(kok,x,.268f,.056f,.13f);
                vsIsaret[i]=IsaretKur(vsResim[i].transform);
                vsAd[i]=Yazi(kok,"",x+.058f,.268f,.148f,.13f,18);
                vsAd[i].alignment=TextAnchor.MiddleLeft;
            }
            for(int i=0;i<vsTus.Length;i++)
            {
                int satir=i==0?0:i+1;
                vsTus[i]=Tus(kok,"Savaş",.01f+i*.33f,0,.32f,.25f,()=>Calistir(()=>SatirSec(satir)));
            }
            vsAlan.SetActive(false);

            var av=Alan(p,"Av rotası",.043f,.223f,.914f,.59f);
            avciAlan=av.gameObject;
            for(int i=0;i<3;i++)
            {
                float x=i*.337f;
                avciBaslik[i]=Yazi(av,"",x,.88f,.326f,.12f,22,true);
                for(int j=0;j<2;j++)
                {
                    int n=i*2+j;
                    var tus=Tus(av,"İz",x,.622f-j*.263f,.326f,.252f,()=>Calistir(()=>AvciSec(n)));
                    avciTus[n]=tus;
                    var yazi=tus.GetComponentInChildren<Text>().rectTransform;
                    yazi.anchorMin=new Vector2(.258f,.055f);
                    avciResim[n]=Resim(tus.transform,.015f,.065f,.236f,.87f);
                }
            }
            avciBilgi=Yazi(av,"",.01f,.253f,.98f,.104f,19);
            avciHak=Yazi(av,"",0,0,.326f,.25f,20,true);
            Tus(av,"Ayrıntılar",.337f,0,.326f,.25f,()=>Calistir(()=>SatirSec(1)));
            avciBasla=Tus(av,"Avı başlat",.674f,0,.326f,.25f,()=>Calistir(()=>SatirSec(0)));
            avciAlan.SetActive(false);
        }

        async System.Threading.Tasks.Task AvciSec(int i)
        {
            if(DonemBitti(Simdi)) { await DonemYenile(); return; }
            var iz=icerik.avci.izler[i];
            if(!iz.secili) await Getir(iz.hedef,true);
        }

        void AvciGoster(Avci a)
        {
            GizleSatir();
            avciAlan.SetActive(true);
            for(int i=0;i<3;i++) avciBaslik[i].text=a.aralik[i]+". dalga";
            for(int i=0;i<avciTus.Length;i++)
            {
                var iz=a.izler[i];
                var t=avciTus[i];
                t.GetComponent<RawImage>().texture=iz.secili?dugme[halk]:satir[halk];
                var yazi=t.GetComponentInChildren<Text>();
                yazi.text=(iz.secili?"Seçili · ":"")+iz.ad;
                yazi.color=iz.secili?Altin:Color.white;
                DokuAta(avciResim[i],Resources.Load<Texture2D>("KorantSefer/"+iz.kimlik));
            }
            avciBilgi.text=a.bilgi;
            avciHak.text=a.hak+"\n"+a.etki;
            avciBasla.GetComponentInChildren<Text>().text=icerik.rows[0].etiket;
            avciBasla.GetComponent<Button>().interactable=!string.IsNullOrEmpty(icerik.rows[0].komut);
        }

        static void DokuAta(RawImage alan,Texture2D doku)
        {
            alan.texture=doku;
            alan.enabled=doku!=null;
            if(doku) alan.GetComponent<AspectRatioFitter>().aspectRatio=(float)doku.width/doku.height;
        }

        void KarsilasmaKapat(bool izleriKoru=false)
        {
            if(!izleriKoru && avciAlan && avciAlan.activeSelf)
            {
                avciAlan.SetActive(false);
                foreach(var resim in avciResim) Birak(resim);
            }
            if(!vsAlan || !vsAlan.activeSelf) return;
            vsAlan.SetActive(false);
            if(sancakAcik) Birak(vsKisi);
            else vsKisi.texture=null; // karakter önizlemesinin sahibi görünüş ekranı
            void Birak(RawImage resim)
            {
                var doku=resim.texture;
                resim.texture=null;
                if(doku && doku!=kentYaratigi) Resources.UnloadAsset(doku);
            }
            Birak(vsRakip);
            foreach(var resim in vsResim) Birak(resim);
        }

        void KarsilasmaGoster(Karsilasma v)
        {
            GizleSatir();
            vsAlan.SetActive(true);
            sancakAcik=!string.IsNullOrEmpty(v.dost);
            DokuAta(vsKisi,sancakAcik?Resources.Load<Texture2D>("KorantSefer/"+v.dost):onizleme);
            DokuAta(vsRakip,Resources.Load<Texture2D>("KorantSefer/"+v.kimlik));
            var h=icerik.hud;
            vsSol.text=sancakAcik?v.ordu+"\nSen · Sv. "+h.seviye+"\nKarakter ›":h.ad+" · Sv. "+h.seviye+"\nGüç "+h.guc+"\nKarakter ›";
            bool zindan=Sefer.ZindanKarti(bolum);
            bool etkinlik=sancakAcik || bolum=="baskin" || zindan;
            string aciklama=bolum=="baskin"?"Ortak baskın":sancakAcik?"Rakip":v.bilgi;
            vsSag.text=v.rakip+"\n"+aciklama+"\n"+(etkinlik?"Kurallar ›":v.dalgalar.Length+" dalga ›");
            vsBilgi.text=etkinlik?v.hak+" · "+v.ek:v.yildiz+"/3 yıldız · "+v.kalan+" sefer hakkı"+(string.IsNullOrEmpty(v.hak)?"":" · "+v.hak);
            vsOdul.text=v.odul??"";
            vsGanimet.enabled=!etkinlik && v.ganimet.Length>0;
            for(int i=0;i<vsResim.Length;i++)
            {
                var d=!etkinlik && i<v.ganimet.Length?v.ganimet[i]:null;
                DokuAta(vsResim[i],d==null?null:Resources.Load<Texture2D>(d.ikon));
                vsAd[i].text=d?.ad??"";
                vsIsaret[i].Goster(okunurluk.Cizgi(d?.derece??-1),false);
                vsAd[i].color=d?.derece==2?Altin:d?.derece==1?new Color(.56f,.81f,1):Color.white;
            }
            for(int i=0;i<vsTus.Length;i++)
            {
                int n=i==0?0:i+1;
                vsTus[i].SetActive(n<icerik.rows.Length);
                if(!vsTus[i].activeSelf) continue;
                var sec=icerik.rows[n];
                vsTus[i].GetComponentInChildren<Text>().text=sec.etiket;
                vsTus[i].GetComponent<Button>().interactable=!string.IsNullOrEmpty(sec.komut)||!string.IsNullOrEmpty(sec.hedef);
                var rt=(RectTransform)vsTus[i].transform;
                bool ikiTus=sancakAcik || icerik.rows.Length==3;
                float x=icerik.rows.Length==2?.34f:ikiTus?.17f+i*.34f:.01f+i*.33f;
                rt.anchorMin=new Vector2(x,0);
                rt.anchorMax=new Vector2(x+.32f,.25f);
            }
        }
    }
}
