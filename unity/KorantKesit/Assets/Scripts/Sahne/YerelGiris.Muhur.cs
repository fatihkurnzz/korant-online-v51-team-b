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
        GameObject oda,odaTahtasi,odaOzet,odaIpucu,odaOnce,odaSonra;
        Text odaZafer,odaKazanc,odaListe,odaSayac;
        string[] odaEsya;
        int odaSayfa;
        Text kendi, rakip, odaDurum;
        RawImage kahraman;
        readonly RawImage[] tas=new RawImage[49], hucre=new RawImage[49];
        YerelSavas odaKaydi;
        SavasMotoru muhur;
        AdimSonucu adim;
        int seciliTas, tur;
        bool teslim;

        RectTransform odaSol,odaSag,odaKare;
        void MuhurBoyutu()
        {
            if(!odaKare || guvenli.width<=0 || guvenli.height<=0) return;
            var d=new MuhurDuzeni(guvenli.width,guvenli.height);
            odaKare.anchorMin=new Vector2(d.Kenar,d.Alt);
            odaKare.anchorMax=new Vector2(1-d.Kenar,1-d.Alt);
            odaSol.anchorMax=new Vector2(d.Kenar,1);
            odaSag.anchorMin=new Vector2(1-d.Kenar,0);
            for(int i=0;i<hucre.Length;i++)
            {
                var h=d.Hucre(i);
                var r=hucre[i].rectTransform;
                r.anchorMin=new Vector2(h.x,h.y);
                r.anchorMax=new Vector2(h.x+h.w,h.y+h.w);
            }
        }

        void MuhurKur()
        {
            oda=Alan(tuslar.transform,"Mühürlü Oda",0,0,1,1).gameObject;
            var p=oda.transform;
            odaKare=Alan(p,"Rünler",.23f,.025f,.54f,.95f);
            odaTahtasi=odaKare.gameObject;
            odaKare.gameObject.AddComponent<RawImage>().texture=taslar[6];
            for(int i=0;i<49;i++)
            {
                int n=i;
                var r=Alan(odaKare,"Taş "+n,0,0,0,0);
                hucre[n]=r.gameObject.AddComponent<RawImage>();
                hucre[n].texture=taslar[5];
                var b=r.gameObject.AddComponent<Button>();
                b.targetGraphic=hucre[n];
                b.onClick.AddListener(()=>Calistir(()=>TasSec(n)));
                tas[n]=Alan(r,"Rün",.06f,.06f,.88f,.88f).gameObject.AddComponent<RawImage>();
                tas[n].raycastTarget=false;
            }
            odaSol=Alan(p,"Kahraman bilgisi",0,0,.23f,1);
            odaSag=Alan(p,"Rakip bilgisi",.77f,0,.23f,1);
            Tus(odaSol,"Geri",.085f,.84f,.79f,MuhurDuzeni.GeriBoy,()=>Calistir(OdaCik));
            kahraman=Alan(odaSol,"Kahraman",.04f,.37f,.92f,.46f).gameObject.AddComponent<RawImage>();
            kahraman.raycastTarget=false;
            kendi=Yazi(odaSol,"",.04f,.08f,.92f,.29f,24);
            Yazi(odaSag,"Mühürlü Oda",.04f,.82f,.92f,.14f,27,true);
            rakip=Yazi(odaSag,"",.04f,.50f,.92f,.30f,23);
            odaDurum=Yazi(odaSag,"",.04f,.23f,.92f,.26f,22);
            odaIpucu=Tus(odaSag,"İpucu",.125f,.06f,.79f,MuhurDuzeni.IpucuBoy,Ipucu);
            var sonuc=Alan(p,"Oda sonucu",.23f,.075f,.54f,MuhurDuzeni.OzetBoy);
            odaOzet=sonuc.gameObject;
            sonuc.gameObject.AddComponent<RawImage>().texture=panel;
            odaZafer=Yazi(sonuc,"",.1f,.79f,.8f,.13f,34,true);
            odaKazanc=Yazi(sonuc,"",.08f,.66f,.84f,.11f,25);
            odaListe=Yazi(sonuc,"",.08f,.24f,.84f,.4f,23);
            odaOnce=Tus(sonuc,"‹",.09f,.05f,.2f,MuhurDuzeni.SayfaBoy,()=>OdaSayfasi(-1));
            odaSayac=Yazi(sonuc,"",.32f,.075f,.36f,.15f,21);
            odaSonra=Tus(sonuc,"›",.71f,.05f,.2f,MuhurDuzeni.SayfaBoy,()=>OdaSayfasi(1));
            oda.SetActive(false);
        }
        void OdaAc(YerelSavas k)
        {
            ses.SavasaGec();
            bool boss=false;
            foreach(var b in Korant.Savas.BirimKatalogu.KurulumdanOlustur(k.Kurulum).Tum)
                if(b.Taraf=='B' && b.Boss) { boss=true; break; }
            ses.Muzik(Korant.Savas.SavasSesi.Muzik("seal",0,false,boss));
            ses.Ortam("amb_zindan_zmuhur");
            MuhurBoyutu();
            odaKaydi=k;
            teslim=false;
            odaTahtasi.SetActive(true);
            odaIpucu.SetActive(true);
            odaOzet.SetActive(false);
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
            long istek=ekran;
            var r=await dunya.Gonder(istek,oyuncu,"{\"type\":\"battle.finish\",\"id\":"+odaKaydi.Id+",\"actions\":[]}",Simdi,Tohum);
            if(kapandi || !dunya.Guncel(r)) return;
            if(!r.Tamam) { odaDurum.text=r.Mesaj??"Sonuç alınamadı."; return; }
            teslim=true;
            ses.Oynat(Korant.Savas.SavasSesi.Sonuc(adim.Bitti));
            var o=JsonUtility.FromJson<Odul>(r.SonucJson);
            odaIpucu.SetActive(false);
            odaTahtasi.SetActive(false);
            odaOzet.SetActive(true);
            odaZafer.text=adim.Bitti=="A"?"Zafer":"Yenilgi";
            odaKazanc.text="+"+o.xp+" XP · +"+o.akce+" Akçe";
            odaDurum.text=tur+" hamle\nSonuç kaydedildi.";
            odaOnce.SetActive(false);
            odaSonra.SetActive(false);
            odaListe.text=odaSayac.text="";
            var metin=await dunya.Menu(istek,r.DurumJson,"savasOdulu",Simdi,r.SonucJson);
            if(kapandi || !dunya.Guncel(istek)) return;
            odaEsya=JsonUtility.FromJson<Ganimet>(metin).satirlar ?? System.Array.Empty<string>();
            odaSayfa=0;
            OdaSayfasi(0);
        }
        void OdaSayfasi(int fark)
        {
            const int adet=4;
            int son=Mathf.Max(0,(odaEsya.Length-1)/adet);
            odaSayfa=Mathf.Clamp(odaSayfa+fark,0,son);
            int ilk=odaSayfa*adet;
            odaListe.text=odaEsya.Length==0?"Eşya düşmedi.":
                string.Join("\n",odaEsya,ilk,Mathf.Min(adet,odaEsya.Length-ilk));
            odaSayac.text=son>0?(odaSayfa+1)+" / "+(son+1):"";
            odaOnce.SetActive(odaSayfa>0);
            odaSonra.SetActive(odaSayfa<son);
        }
        async Task OdaCik()
        {
            if(adim.Bitti!=null && !teslim) { await OdaBitir(); if(!teslim) return; }
            int pid=oyuncu;
            bool tamamlandi=teslim;
            await Gir(pid.ToString());
            if(kapandi || !diyar.activeSelf || oyuncu!=pid) return;
            oda.SetActive(false);
            muhur=null;
            odaKaydi=null;
            if(tamamlandi && harita.activeSelf && !defter.activeSelf)
            {
                gecmis.Clear();
                gecmis.Push(("zindan",0));
                if(!await Getir("seal",true)) gecmis.Clear();
            }
        }
    }
}
