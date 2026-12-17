using System;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class Secenek { public string ad,etiket,komut,hedef,uyari; }
        [Serializable] class Sayfa { public string step,ozet; public Secenek[] rows; }
        GameObject defter, geriTus, sonrakiTus, onay, rehberTus;
        Text konu, dip, bildirim;
        readonly GameObject[] satirTus=new GameObject[5];
        readonly Text[] satirMetin=new Text[5];
        string kayitDurumu, bolum;
        int sayfa;
        Sayfa icerik;
        Secenek bekleyen;
        bool rehberden;

        void DefterKur()
        {
            var kok=harita.transform;
            Tus(kok,"Çanta",.785f,.89f,.105f,.105f,()=>Ac("canta"));
            Tus(kok,"Görev",.89f,.89f,.105f,.105f,()=>Ac("quests"));
            rehberTus=Tus(kok,"Öğretici",.006f,.008f,.15f,.105f,()=>Ac("rehber"));
            Tus(kok,"Yetenek",.844f,.008f,.15f,.105f,()=>Ac("skills"));
            defter=Alan(diyar.transform,"Defter",0,0,1,1).gameObject;
            BosTus(defter.transform,KapatDefter);
            var p=Alan(defter.transform,"İşlemler",.15f,.075f,.70f,.85f);
            p.gameObject.AddComponent<RawImage>().texture=panel;
            konu=Yazi(p,"",.045f,.84f,.77f,.13f,31,true);
            konu.alignment=TextAnchor.MiddleLeft;
            Tus(p,"×",.862f,.84f,.10f,.13f,KapatDefter);
            for(int j=0;j<satirTus.Length;j++)
            {
                int n=j;
                float y=.714f-.122f*n;
                satirMetin[j]=Yazi(p,"",.055f,y,.61f,.115f,24);
                satirMetin[j].alignment=TextAnchor.MiddleLeft;
                satirTus[j]=Tus(p,"İşlem",.681f,y,.268f,.115f,()=>Calistir(()=>SatirSec(n)));
            }
            geriTus=Tus(p,"‹",.045f,.045f,.11f,.12f,()=>{sayfa--; Doldur();});
            sonrakiTus=Tus(p,"›",.845f,.045f,.11f,.12f,()=>{sayfa++; Doldur();});
            dip=Yazi(p,"",.16f,.04f,.68f,.09f,20);
            bildirim=Yazi(p,"",.16f,.128f,.68f,.095f,21);
            onay=Tus(p,"Onayla",.67f,.28f,.28f,.135f,()=>Calistir(()=>Uygula(bekleyen)));
            defter.SetActive(false);
        }
        void KapatDefter()
        {
            if(bekleyen!=null) { Doldur(); return; }
            if(rehberden) { Ac("rehber"); return; }
            defter.SetActive(false);
        }
        void Ac(string k) => Calistir(()=>Getir(k));
        async Task Getir(string k,bool reh=false,bool tazele=false)
        {
            if(!tazele)
            {
                var g=await dunya.Gonder(ekran,oyuncu,"{\"type\":\"ping\"}",Simdi,Tohum);
                if(!Basarili(g)) return;
                kayitDurumu=g.DurumJson;
            }
            var json=await dunya.Menu(ekran,kayitDurumu,k,Simdi);
            if(kapandi) return;
            icerik=JsonUtility.FromJson<Sayfa>(json);
            bolum=k;
            rehberden=reh;
            if(!tazele) sayfa=0;
            pencere.SetActive(false);
            defter.SetActive(true);
            defter.transform.SetAsLastSibling();
            rehberTus.SetActive(!string.IsNullOrEmpty(icerik.step));
            defter.GetComponentsInChildren<RawImage>(true)[0].color=halk==0?new Color(.55f,.69f,.94f):new Color(.79f,.56f,.63f);
            Doldur();
        }
        void Doldur()
        {
            bekleyen=null;
            onay.SetActive(false);
            string bas=bolum switch {
                "canta"=>"Eşya Çantası","anvil"=>"Büyük Örs","iksir"=>"İksirci Maelis",
                "mine"=>"Maden","merchant"=>"Tüccar Halvor","c_silah"=>"Tezgâhlar",
                "quests"=>"Günlük Görevler","skills"=>"Yetenekler","wheel"=>"Kader Çarkı",_=>"Öğretici"
            };
            int son=Math.Max(0,(icerik.rows.Length-1)/satirTus.Length);
            sayfa=Mathf.Clamp(sayfa,0,son);
            konu.text=bas+(son>0?"   "+(sayfa+1)+" / "+(son+1):"");
            dip.text=icerik.ozet;
            bildirim.text=icerik.rows.Length==0?"Henüz eşya yok.":"";
            geriTus.SetActive(sayfa>0);
            sonrakiTus.SetActive(sayfa<son);
            for(int i=0;i<satirTus.Length;i++)
            {
                int index=sayfa*satirTus.Length+i;
                var s=index<icerik.rows.Length?icerik.rows[index]:null;
                satirMetin[i].text=s?.ad??"";
                satirTus[i].SetActive(!string.IsNullOrEmpty(s?.etiket));
                if(!satirTus[i].activeSelf) continue;
                satirTus[i].GetComponentInChildren<Text>().text=s.etiket;
                satirTus[i].GetComponent<Button>().interactable=!string.IsNullOrEmpty(s.komut)||!string.IsNullOrEmpty(s.hedef);
            }
        }
        async Task SatirSec(int i)
        {
            var s=icerik.rows[sayfa*satirTus.Length+i];
            if(s.hedef=="pazarYol")
            {
                if(rota.Yer!=1) Git(1);
                if(rota.Yer==1) await Uygula(new Secenek{komut="{\"type\":\"tut.next\",\"s\":5}"});
                return;
            }
            if(!string.IsNullOrEmpty(s.hedef)) { await Getir(s.hedef,true); return; }
            if(string.IsNullOrEmpty(s.uyari)) { await Uygula(s); return; }
            bekleyen=s;
            for(int j=0;j<satirTus.Length;j++) { satirTus[j].SetActive(false); satirMetin[j].text=""; }
            geriTus.SetActive(false);
            sonrakiTus.SetActive(false);
            bildirim.text="";
            satirMetin[1].text=s.uyari;
            onay.SetActive(true);
        }
        async Task Uygula(Secenek s)
        {
            if(s==null || string.IsNullOrEmpty(s.komut)) return;
            var r=await dunya.Gonder(ekran,oyuncu,s.komut,Simdi,Tohum);
            if(kapandi) return;
            if(!r.Tamam) { Doldur(); bildirim.text=r.Mesaj??"İşlem yapılamadı."; return; }
            kayitDurumu=r.DurumJson;
            if(s.komut.Contains("\"battle.start\""))
            {
                defter.SetActive(false);
                await Diyar(kayitDurumu);
                if(!kapandi) await Baslat();
                return;
            }
            var p=JsonUtility.FromJson<Oyuncu>(kayitDurumu);
            durum.text=p.name+"  ·  Sv. "+p.lvl;
            var yer=rota.Yer;
            HaritaAc(p);
            if(yer!=0) Git(yer);
            await Getir(rehberden?"rehber":bolum,false,true);
            if(kapandi) return;
            if(bolum=="anvil") bildirim.text=r.SonucJson.Contains("\"ok\":true")?"Güçlendirme başarılı.":"Güçlendirme başarısız.";
            else if(bolum=="rehber" && string.IsNullOrEmpty(icerik.step)) bildirim.text="Öğretici tamamlandı. Ödülün verildi.";
            else bildirim.text="İşlem tamamlandı.";
        }
    }
}
