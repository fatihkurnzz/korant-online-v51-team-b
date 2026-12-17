using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.UI;
using Korant.Motor;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        Dictionary<string,string> js;
        public Texture2D[] taslar;
        public Texture2D mahzen;
        GameObject oda;
        Text kendi, rakip, odaDurum;
        RawImage kahraman;
        readonly RawImage[] tas=new RawImage[49], hucre=new RawImage[49];
        YerelSavas odaKaydi;
        SavasMotoru muhur;
        AdimSonucu adim;
        int seciliTas, tur;
        bool teslim;

        void MuhurKur()
        {
            oda=Alan(tuslar.transform,"Mühürlü Oda",0,0,1,1).gameObject;
            var p=oda.transform;
            var tahta=Alan(p,"Rünler",.23f,.025f,.54f,.95f);
            var oran=tahta.gameObject.AddComponent<AspectRatioFitter>();
            oran.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            oran.aspectRatio=1;
            // FitInParent kökünün sınırları güvenli alandan gelir.
            var sinir=Alan(p,"Tahta alanı",.23f,.025f,.54f,.95f);
            tahta.SetParent(sinir,false);
            tahta.gameObject.AddComponent<RawImage>().texture=taslar[6];
            for(int i=0;i<49;i++)
            {
                int n=i;
                const float w=.92f/7;
                var r=Alan(tahta,"Taş "+n,.04f+(n%7)*w,.04f+(6-n/7)*w,w,w);
                hucre[n]=r.gameObject.AddComponent<RawImage>();
                hucre[n].texture=taslar[5];
                var b=r.gameObject.AddComponent<Button>();
                b.targetGraphic=hucre[n];
                b.onClick.AddListener(()=>Calistir(()=>TasSec(n)));
                tas[n]=Alan(r,"Rün",.06f,.06f,.88f,.88f).gameObject.AddComponent<RawImage>();
                tas[n].raycastTarget=false;
            }
            Tus(p,"Geri",.02f,.84f,.18f,.12f,()=>Calistir(OdaCik));
            kahraman=Alan(p,"Kahraman",.01f,.37f,.21f,.46f).gameObject.AddComponent<RawImage>();
            kahraman.raycastTarget=false;
            kendi=Yazi(p,"",.01f,.08f,.21f,.29f,24);
            Yazi(p,"Mühürlü Oda",.78f,.82f,.21f,.14f,27,true);
            rakip=Yazi(p,"",.78f,.50f,.21f,.30f,23);
            odaDurum=Yazi(p,"",.78f,.23f,.21f,.26f,22);
            Tus(p,"İpucu",.8f,.075f,.18f,.12f,Ipucu);
            oda.SetActive(false);
        }
        void OdaAc(YerelSavas k)
        {
            ses.SavasaGec();
            ses.Muzik("m06_zindan");
            ses.Ortam("amb_zindan_zmuhur");
            odaKaydi=k;
            teslim=false;
            muhur=SavasMotoru.Olustur(js,k.Kurulum);
            adim=muhur.Baslat();
            foreach(var h in k.Gecmis) adim=muhur.Ilerle(h.Beceri,h.Hedef,h.Nonce);
            tur=k.Gecmis.Count;
            diyar.SetActive(false);
            oda.SetActive(true);
            isim.text=durum.text="";
            ortam=mahzen;
            Fon();
            kahraman.texture=onizleme;
            OdaCiz();
        }
        void OdaCiz()
        {
            seciliTas=-1;
            var d=muhur.Taslar();
            for(int i=0;i<49;i++)
            {
                tas[i].texture=taslar[d[i]];
                tas[i].color=Color.white;
                hucre[i].color=Color.white;
            }
            kendi.text=rakip.text="";
            foreach(var b in muhur.Birimler())
            {
                string s=b.Ad+" · "+b.Can+"/"+b.CanMax+"\n";
                if(b.Taraf=="A") kendi.text+=s; else rakip.text+=s;
            }
            odaDurum.text="Hamle "+(tur+1)+"\nKomşu iki taşı seç.";
        }
        void Vurgula(int n)
        {
            hucre[n].color=new Color(1,.76f,.21f);
            tas[n].color=Altin;
        }
        void Ipucu()
        {
            if(adim.Bitti!=null) return;
            OdaCiz();
            int kod=muhur.OtoSecim().HedefId;
            Vurgula(kod/49); Vurgula(kod%49);
        }
        async Task TasSec(int n)
        {
            if(adim.Bitti!=null) return;
            if(seciliTas<0) { OdaCiz(); seciliTas=n; Vurgula(n); return; }
            int a=seciliTas;
            if(!muhur.Eslesir(a,n)) { OdaCiz(); odaDurum.text="Eşleşme yok. Üç taşı yan yana getir."; return; }
            int kod=a*49+n;
            long istek=ekran;
            uint nz=await dunya.Hamle(istek,oyuncu,odaKaydi.Id,tur,"@rune",kod,Simdi,Tohum);
            if(kapandi || !dunya.Guncel(istek)) return;
            adim=muhur.Ilerle("@rune",kod,nz);
            tur++;
            OdaCiz();
            if(adim.Bitti!=null) await OdaBitir();
        }
        async Task OdaBitir()
        {
            if(teslim) return;
            var r=await dunya.Gonder(ekran,oyuncu,"{\"type\":\"battle.finish\",\"id\":"+odaKaydi.Id+",\"actions\":[]}",Simdi,Tohum);
            if(kapandi || !dunya.Guncel(r)) return;
            if(!r.Tamam) { odaDurum.text=r.Mesaj??"Sonuç alınamadı."; return; }
            teslim=true;
            ses.Oynat(Korant.Savas.SavasSesi.Sonuc(adim.Bitti));
            var o=JsonUtility.FromJson<Odul>(r.SonucJson);
            odaDurum.text=(adim.Bitti=="A"?"Zafer":"Yenilgi")+"\n+"+o.xp+" XP · +"+o.akce+" Akçe";
        }
        async Task OdaCik()
        {
            if(adim.Bitti!=null && !teslim) { await OdaBitir(); if(!teslim) return; }
            await Gir(oyuncu.ToString());
            if(!kapandi && diyar.activeSelf) { oda.SetActive(false); muhur=null; odaKaydi=null; }
        }
    }
}
