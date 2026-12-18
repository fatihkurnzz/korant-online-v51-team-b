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
                esyaIsaret[i].Goster(okunurluk.Cizgi(x?.derece??-1),sec);
                esyaDurum[i].text=x==null?"":sec?"Seçili":esyaResim[i].texture?"":x.ad;
            }
        }

        void TopluOnay(bool sat)
        {
            if(toplu==null || !cantaAlan.activeSelf || toplu.Adet==0) return;
            var fiyat=toplu.Teklif(sat);
            string ozel=fiyat.Ozel>0?" · "+fiyat.Ozel+" işlenmiş veya eşsiz":"";
            string eylem=sat?" satılacak":" parçalanacak";
            OnayIste(new Secenek {
                komut=JsonUtility.ToJson(fiyat.Komut),topluBedel=fiyat,
                uyari=toplu.Adet+" eşya"+eylem+ozel+"\n"+fiyat.Onizleme()+"\nBu işlem geri alınamaz."
            });
            bildirim.text="Tüm sayfalardaki seçili eşyalar";
            dip.text="";
        }
    }
}
