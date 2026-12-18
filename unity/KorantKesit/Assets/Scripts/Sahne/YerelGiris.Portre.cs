using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] sealed class Paye { public string title; }
        string kentPayesi;
        PortreCercevesi kentCercevesi;
        GameObject portreAlani;
        readonly GameObject[] portreTus=new GameObject[ProfilPortresi.EnCok];
        readonly Text[] portreEtiket=new Text[ProfilPortresi.EnCok];
        readonly RawImage[] portreResim=new RawImage[ProfilPortresi.EnCok];
        readonly PortreCercevesi[] portreKenar=new PortreCercevesi[ProfilPortresi.EnCok];
        readonly HashSet<Texture2D> portreDokulari=new HashSet<Texture2D>();
        Texture2D kentYaratigi;
        string kentPortreKodu;
        Rect kahramanKesimi;
        long kenarSon;

        async Task PayeOku()
        {
            // Aynı yerel dünya sorgusu web istemcisinde de oyuncunun geçerli payesini verir.
            var r=await dunya.Gonder(ekran,oyuncu,"{\"type\":\"chat.peek\"}",Simdi,Tohum);
            if(!kapandi && dunya.Guncel(r)) kentPayesi=r.Tamam?JsonUtility.FromJson<Paye>(r.SonucJson)?.title:null;
        }

        PortreCercevesi KenarKur(Transform p)
        {
            var kenar=Alan(p,"Çerçeve",0,0,1,1).gameObject.AddComponent<PortreCercevesi>();
            kenar.raycastTarget=false;
            return kenar;
        }

        void PortreKur(Transform p)
        {
            portreAlani=Alan(p,"Portreler",0,0,1,1).gameObject;
            for(int i=0;i<portreTus.Length;i++)
            {
                int n=i;
                var a=ProfilPortresi.Kutu(i,ProfilPortresi.EnCok);
                var tus=portreTus[i]=Tus(portreAlani.transform,"Profil "+i,a.x,a.y,a.w,a.h,
                    ()=>Calistir(()=>SatirSec(n)),punto:23);
                var etiket=portreEtiket[i]=tus.GetComponentInChildren<Text>();
                etiket.rectTransform.anchorMax=new Vector2(.94f,.92f);
                var kutu=Alan(tus.transform,"Portre",.045f,.07f,.245f,.86f);
                var kare=Alan(kutu,"Kare",0,0,1,1);
                var oran=kare.gameObject.AddComponent<AspectRatioFitter>();
                oran.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
                oran.aspectRatio=1;
                var arka=kare.gameObject.AddComponent<Image>();
                arka.color=new Color(.045f,.038f,.046f);
                arka.raycastTarget=false;
                var resim=portreResim[i]=Alan(kare,"Yüz",.06f,.06f,.88f,.88f).gameObject.AddComponent<RawImage>();
                resim.raycastTarget=false;
                portreKenar[i]=KenarKur(kare);
            }
            portreAlani.SetActive(false);
        }

        Texture2D PortreYukle(string id)
        {
            var anahtar=ProfilPortresi.Yaratik(id);
            if(anahtar==null) return null;
            var doku=Resources.Load<Texture2D>("KorantSefer/"+anahtar);
            if(doku) portreDokulari.Add(doku);
            return doku;
        }

        void PortreBosalt(bool tumu=false)
        {
            KitapKapat();
            if(!portreAlani) return;
            portreAlani.SetActive(false);
            foreach(var resim in portreResim) if(resim) resim.texture=null;
            if(tumu)
            {
                if(portre) portre.texture=null;
                kentYaratigi=null;
                kentPortreKodu=null;
                bilgiKutusu=null;
                kentPayesi=null;
                kenarSon=0;
            }
            foreach(var doku in portreDokulari)
                if(doku && doku!=kentYaratigi) Resources.UnloadAsset(doku);
            portreDokulari.Clear();
            if(kentYaratigi) portreDokulari.Add(kentYaratigi);
        }

        string KentKaplamasi(long an)
        {
            var b=bilgiKutusu;
            return ProfilPortresi.Sec(b.kaplama,kentPayesi,b.sezon,b.sezonSon,b.kademe,b.uyelikSon,an);
        }

        void KenarYenile(long an)
        {
            var b=bilgiKutusu;
            kenarSon=b.sezonSon>an?b.sezonSon:0;
            if(b.uyelikSon>an && (kenarSon==0 || b.uyelikSon<kenarSon)) kenarSon=b.uyelikSon;
            var kaplama=KentKaplamasi(an);
            kentCercevesi.Goster(kaplama);
            if(portreAlani.activeSelf && bolum=="profil") ProfilNotu(kaplama);
            if(portreAlani.activeSelf && (bolum=="profil" || bolum=="portre"))
                foreach(var kenar in portreKenar) kenar.Goster(kaplama);
        }

        void ProfilNotu(string kod)
        {
            dip.text=kod switch {
                "champ"=>"Meydan şampiyonu çerçevesi",
                "ruler"=>"Kral çerçevesi",
                "clan"=>"Lider klan çerçevesi",
                "sz1" or "sz2" or "sz3" or "szb"=>"Sezon unvanının çerçevesi etkin.",
                "pr1" or "pr2" or "pr3"=>"Üyelik çerçevesi etkin.",
                null=>"Portre veya çerçeve seçebilirsin.",
                _=>"Seçtiğin çerçeve etkin."
            };
        }

        void KentPortresi(SehirBilgisi b,Rect kesim)
        {
            kahramanKesimi=kesim;
            if(kentPortreKodu!=b.portre)
            {
                kentYaratigi=PortreYukle(b.portre);
                kentPortreKodu=b.portre;
            }
            portre.texture=kentYaratigi?kentYaratigi:onizleme;
            portre.uvRect=kentYaratigi?new Rect(0,0,1,1):kesim;
            KenarYenile(Simdi);
        }

        void PortreDoldur()
        {
            string etkin=KentKaplamasi(Simdi);
            int adet=ProfilPortresi.Adet(bolum);
            for(int i=0;i<portreTus.Length;i++)
            {
                int sira=sayfa*adet+i;
                var tus=portreTus[i];
                tus.SetActive(i<adet && sira<icerik.rows.Length);
                if(!tus.activeSelf) continue;
                var a=ProfilPortresi.Kutu(i,adet);
                var rt=(RectTransform)tus.transform;
                rt.anchorMin=new Vector2(a.x,a.y);
                rt.anchorMax=new Vector2(a.x+a.w,a.y+a.h);
                var s=icerik.rows[sira];
                var yazi=portreEtiket[i];
                bool kitap=Ansiklopedi.Kartlar(bolum) || ProfilPortresi.IzTakasi(bolum);
                bool ilerlemeli=ProfilPortresi.Basarim(bolum) || bolum=="gorevOzet";
                bool resimli=(kitap || ilerlemeli)?(!string.IsNullOrEmpty(s.ikon) || !string.IsNullOrEmpty(s.yuz)):bolum switch {
                    "profil"=>s.hedef=="portre" || s.hedef=="cerceve",
                    "kariyer"=>false,
                    "ekipman"=>s.esyaId>0,
                    _=>true
                };
                var resim=portreResim[i];
                resim.transform.parent.parent.gameObject.SetActive(resimli);
                var oran=koleksiyonOran[i];
                bool sayac=ilerlemeli || bolum=="kitapKoleksiyon";
                oran.transform.parent.gameObject.SetActive(sayac);
                if(sayac)
                {
                    var bar=(RectTransform)oran.transform.parent;
                    bar.anchorMin=new Vector2(resimli?.31f:.06f,.047f);
                    oran.rectTransform.anchorMax=new Vector2(Mathf.Clamp01(s.ilerleme),1);
                }
                yazi.rectTransform.anchorMin=new Vector2(resimli?.31f:.06f,sayac?.12f:.08f);
                yazi.alignment=resimli?TextAnchor.MiddleLeft:TextAnchor.MiddleCenter;
                yazi.text=bolum=="profil"?s.ad:s.ad+"\n"+s.etiket;
                var dugme=tus.GetComponent<Button>();
                dugme.interactable=!string.IsNullOrEmpty(s.hedef)||!string.IsNullOrEmpty(s.komut);
                yazi.color=dugme.interactable || s.etiket=="Seçili"?Altin:new Color(.79f,.77f,.72f);
                if(!resimli) continue;
                if(bolum=="monument")
                {
                    var simge=ProfilPortresi.Yemin(s.hedef);
                    var alan=DiyarSimgeAlani(simge.simge);
                    // Geniş hücreyi merkezden kareye kes. Armayı yatay sıkıştırma.
                    float kare=alan.height*328f/624;
                    resim.texture=diyarSimgeleri;
                    resim.uvRect=new Rect(alan.center.x-kare/2,alan.y,kare,alan.height);
                    resim.enabled=true;
                    portreKenar[i].Goster(simge.kenar);
                    continue;
                }
                if(bolum=="ekipman" || (kitap && !string.IsNullOrEmpty(s.ikon)))
                {
                    var ikon=Resources.Load<Texture2D>("KorantEsya/"+s.ikon);
                    if(ikon) portreDokulari.Add(ikon);
                    resim.texture=ikon;
                    resim.enabled=ikon!=null;
                    resim.uvRect=new Rect(0,0,1,1);
                    portreKenar[i].Goster(null);
                    continue;
                }
                var doku=bolum=="portre" || kitap?PortreYukle(s.yuz):kentYaratigi;
                resim.enabled=!kitap || doku!=null;
                resim.texture=doku?doku:onizleme;
                resim.uvRect=doku?new Rect(0,0,1,1):kahramanKesimi;
                portreKenar[i].Goster(kitap?null:bolum=="cerceve"?s.kenar:etkin);
            }
            portreAlani.SetActive(true);
            if(Ansiklopedi.Kartlar(bolum)) dip.text=bolum.StartsWith("kitapIz:")?
                "Önizleme · İz harcanmaz.":"Ayrıntılar için karta dokun.";
            KoleksiyonAltligi();
            if(bolum=="monument") dip.text="Haftalık zafer hakkı pazartesi 00.00 TSİ yenilenir.";
            if(bolum=="gorevOzet") dip.text="Görevi açmak için karta dokun.";
            if(ProfilPortresi.Basarim(bolum))
                dip.text=bolum=="basarimBonus"?"Sınıra ulaşınca da kademe ve unvan kazanabilirsin.":
                    bolum=="basarim"?"İlerlemeyi görmek için bir gruba dokun.":"Unvan ve kademe hedefleri için karta dokun.";
            if(ProfilPortresi.IzTakasi(bolum) && icerik.rows.Length>0 && !string.IsNullOrEmpty(icerik.rows[0].komut))
                dip.text="Bir eşya seç. İzler yalnızca onayladığında harcanır.";
            if(bolum=="profil") ProfilNotu(etkin);
            if(bolum=="ekipman") dip.text="Ayrıntılar için kuşandığın eşyaya dokun.";
            if(bolum=="kariyer") dip.text="Rütben, bugüne kadar kazandığın Şan ile belirlenir.";
            if(bolum=="portre") dip.text="Ansiklopedide keşfettiğin yaratıkları seçebilirsin.";
            if(bolum=="cerceve") dip.text="Arşivdeki çerçeveler artık dağıtılmıyor.";
        }
    }
}
