using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        GameObject tekAlan,topluAlan;
        Button topluSat,topluParcala,ilanTus;
        Text topluAd;
        TopluSecim toplu;
        Sayfa tekCanta;
        int tekSayfa;
        string topluKayit;
        GameObject secilenlerTus,topluListe,listeGeri,listeIleri;
        readonly Text[] secilenSatir=new Text[TopluSecim.SatirSayisi];
        readonly GameObject[] secimdenCikar=new GameObject[TopluSecim.SatirSayisi];
        int topluSayfa;
        bool topluSatis;

        void CantadanIlan()
        {
            if(bolum!="canta" || toplu!=null || !cantaAlan.activeSelf || seciliYuva<0) return;
            var s=icerik.rows[sayfa*YuvaSayisi+seciliYuva];
            if(s.esyaId!=seciliEsya || s.takili) return;
            if(!string.IsNullOrEmpty(s.ilanEngeli)) { bildirim.text=s.ilanEngeli; return; }
            if(string.IsNullOrEmpty(s.ilan)) return;
            cantaAlan.SetActive(false);
            YazAc(new Secenek {hedef="fiyat:"+s.esyaId,uyari=s.ilan});
            dip.text=s.ad+" · #"+s.esyaId;
        }

        void TopluKur(Transform p)
        {
            var kok=Alan(p,"Toplu sat veya parçala",0,0,.44f,1);
            topluAlan=kok.gameObject;
            topluAd=Yazi(kok,"",0,.815f,1,.185f,22,true);
            EsyaTusu(kok,"Standartları seç",0,.55f,.485f,Canta.IslemBoy,()=>TopluGrup(1));
            EsyaTusu(kok,"Nadirleri de seç",.515f,.55f,.485f,Canta.IslemBoy,()=>TopluGrup(2));
            EsyaTusu(kok,"Temizle",0,.28f,.485f,Canta.IslemBoy,()=>TopluGrup(0));
            EsyaTusu(kok,"Çantaya dön",.515f,.28f,.485f,Canta.IslemBoy,DefterGeri);
            topluSat=EsyaTusu(kok,"Sat",0,.01f,.485f,Canta.IslemBoy,()=>TopluOnay(true)).GetComponent<Button>();
            topluParcala=EsyaTusu(kok,"Parçala",.515f,.01f,.485f,Canta.IslemBoy,()=>TopluOnay(false)).GetComponent<Button>();
            topluAlan.SetActive(false);
        }

        async Task TopluAc()
        {
            if(!cantaAlan.activeSelf || bolum!="canta" || toplu!=null) return;
            long istek=ekran;
            string kaynak=kayitDurumu;
            var json=await dunya.Menu(istek,kaynak,"canta",Simdi,"{\"toplu\":true}");
            if(kapandi || !dunya.Guncel(istek) || !defter.activeSelf || !cantaAlan.activeSelf ||
                bolum!="canta" || kaynak!=kayitDurumu) return;
            var liste=JsonUtility.FromJson<Sayfa>(json);
            if(liste?.rows==null || liste.rows.Length==0)
            {
                bildirim.text="Toplu işlem için boşta eşya yok.";
                return;
            }
            var parcalar=new TopluParca[liste.rows.Length];
            for(int i=0;i<parcalar.Length;i++)
            {
                var x=liste.rows[i];
                if(x.takili || x.coklu==null || x.coklu.id!=x.esyaId) return;
                x.coklu.ad=x.ad;
                parcalar[i]=x.coklu;
            }
            toplu=new TopluSecim(parcalar);
            topluKayit=kaynak;
            tekCanta=icerik;
            tekSayfa=sayfa;
            icerik=liste;
            sayfa=0;
            Doldur();
        }

        void TopluKapat()
        {
            if(toplu==null) return;
            icerik=tekCanta;
            sayfa=tekSayfa;
            tekCanta=null;
            toplu=null;
            topluKayit=null;
        }

        void TopluGrup(int grup)
        {
            if(toplu==null) return;
            toplu.Grup(grup);
            TopluGoster();
        }

        void TopluIsaretle(int i)
        {
            int j=sayfa*YuvaSayisi+i;
            if(toplu==null || j>=icerik.rows.Length) return;
            var s=icerik.rows[j];
            toplu.Degistir(s.esyaId);
            TopluGoster(s);
        }

        void TopluGoster(Secenek son=null)
        {
            ust.SetActive(true);
            esyaDokunusu.Iptal();
            int adet=toplu.Adet;
            konu.text="Toplu · "+adet+" / "+icerik.rows.Length+" seçili    "+(sayfa+1)+"/"+(Canta.SonSayfa(icerik.rows.Length)+1);
            topluAd.text=son==null?"Boştaki tüm eşyalar":son.ad+" · #"+son.esyaId;
            topluSat.interactable=topluParcala.interactable=adet>0;
            bildirim.text=adet==0?"Tüm sayfalardan eşya seçebilirsin.":"Sat · "+toplu.Teklif(true).Onizleme();
            dip.text=adet==0?"Hızlı seçim işlenmiş ve eşsiz eşyaları atlar.":"Parçala · "+toplu.Teklif(false).Onizleme();
            for(int i=0;i<YuvaSayisi;i++)
            {
                int j=sayfa*YuvaSayisi+i;
                var x=j<icerik.rows.Length?icerik.rows[j]:null;
                bool sec=x!=null && toplu.Secili(x.esyaId);
                yuvaTus[i].targetGraphic.color=sec?new Color(.56f,.39f,.13f):new Color(.04f,.05f,.075f);
                HucreIsareti(i,x,sec);
                esyaDurum[i].text=x==null?"":sec?"Seçili":esyaResim[i].texture?"":x.ad;
            }
        }

        void TopluOnay(bool sat)
        {
            if(toplu==null || !cantaAlan.activeSelf || toplu.Adet==0) return;
            topluSatis=sat;
            topluSayfa=0;
            TopluTeklifGoster();
        }

        void TopluTeklifGoster()
        {
            bool sat=topluSatis;
            var fiyat=toplu.Teklif(sat);
            string ozel=fiyat.Ozel>0?" · "+fiyat.Ozel+" işlenmiş veya eşsiz":"";
            string eylem=sat?" satılacak":" parçalanacak";
            OnayIste(new Secenek {
                komut=JsonUtility.ToJson(fiyat.Komut),topluBedel=fiyat,
                uyari=toplu.Adet+" eşya"+eylem+ozel+"\n"+fiyat.Onizleme()+"\nBu işlem geri alınamaz."
            });
            bildirim.text="Tüm sayfalardaki seçili eşyalar";
            dip.text="";
            secilenlerTus.SetActive(true);
        }

        void TopluListeKur(Transform p)
        {
            secilenlerTus=EsyaTusu(p,"Seçilenler",.36f,.28f,.28f,Canta.GezintiBoy,TopluListeAc);
            var kok=Alan(p,"Seçilen eşyalar",0,0,1,1);
            topluListe=kok.gameObject;
            for(int i=0;i<secilenSatir.Length;i++)
            {
                int n=i;
                float y=.665f-i*.158f;
                secilenSatir[i]=Yazi(kok,"",.055f,y,.60f,Canta.GezintiBoy,22);
                secilenSatir[i].alignment=TextAnchor.MiddleLeft;
                secimdenCikar[i]=EsyaTusu(kok,"Seçimden çıkar",.67f,y,.28f,Canta.GezintiBoy,()=>TopluCikar(n));
            }
            listeGeri=EsyaTusu(kok,"‹",.045f,.025f,.11f,Canta.GezintiBoy,()=>TopluListeGoster(topluSayfa-1));
            listeIleri=EsyaTusu(kok,"›",.845f,.025f,.11f,Canta.GezintiBoy,()=>TopluListeGoster(topluSayfa+1));
            EsyaTusu(kok,"Onaya dön",.67f,.025f,.165f,Canta.GezintiBoy,TopluOnayaDon);
            topluToplam=Yazi(kok,"",.16f,.025f,.50f,Canta.GezintiBoy,21,true);
        }

        Text topluToplam;

        void TopluListeAc()
        {
            if(toplu==null || toplu.Adet==0 || !bekleyen.Bekliyor || !secilenlerTus.activeSelf) return;
            // Gezinirken veya seçimi değiştirirken eski harcama komutu geçersizdir.
            OnayiGizle();
            secilenlerTus.SetActive(false);
            bildirim.text=dip.text="";
            topluListe.SetActive(true);
            TopluListeGoster(topluSayfa);
        }

        void TopluListeGoster(int no)
        {
            if(!topluListe.activeSelf || toplu==null || toplu.Adet==0) return;
            esyaDokunusu.Iptal();
            topluSayfa=Mathf.Clamp(no,0,toplu.SonSayfa);
            konu.text=(topluSatis?"Satış":"Parçalama")+" · "+toplu.Adet+" eşya    "+(topluSayfa+1)+"/"+(toplu.SonSayfa+1);
            topluToplam.text="Toplam · "+toplu.Teklif(topluSatis).Onizleme();
            listeGeri.SetActive(topluSayfa>0);
            listeIleri.SetActive(topluSayfa<toplu.SonSayfa);
            for(int i=0;i<secilenSatir.Length;i++)
            {
                var x=toplu.Satir(topluSayfa,i);
                secilenSatir[i].text=x?.Ozet(topluSatis)??"";
                secilenSatir[i].color=x?.grup==0?Altin:Color.white;
                secimdenCikar[i].SetActive(x!=null);
            }
        }

        void TopluCikar(int n)
        {
            if(!topluListe.activeSelf || toplu==null) return;
            var x=toplu.Satir(topluSayfa,n);
            if(x==null || !toplu.SecimdenCikar(x.id)) return;
            if(toplu.Adet==0) { Doldur(); return; }
            TopluListeGoster(topluSayfa);
        }

        void TopluOnayaDon()
        {
            if(!topluListe.activeSelf || toplu==null) return;
            topluListe.SetActive(false);
            if(topluKayit!=kayitDurumu || bolum!="canta")
            {
                TopluKapat();
                Calistir(()=>Getir("canta",true,sayfa));
                return;
            }
            TopluTeklifGoster();
        }
    }
}
