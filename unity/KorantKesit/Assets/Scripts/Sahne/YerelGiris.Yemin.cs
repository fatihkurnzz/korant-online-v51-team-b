using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        readonly YeminToreni<Secenek> toren=new YeminToreni<Secenek>();
        GameObject yeminPerdesi;
        YeminTasi yeminTasi;
        Text yeminSozu;
        Image yeminKenar;

        void YeminKur()
        {
            var kok=Alan(defter.transform,"Yemin töreni",0,0,1,1);
            yeminPerdesi=kok.gameObject;
            yeminPerdesi.AddComponent<Image>().color=new Color(.015f,.018f,.036f,.87f);
            var tas=Alan(kok,"Taş",.16f,.055f,.68f,.89f);
            var fon=tas.gameObject.AddComponent<RawImage>();
            fon.texture=panel;
            fon.color=new Color(.48f,.47f,.54f);
            yeminKenar=Alan(tas,"Kenar",0,0,1,1).gameObject.AddComponent<Image>();
            yeminKenar.type=Image.Type.Sliced;
            yeminKenar.fillCenter=false;
            yeminKenar.pixelsPerUnitMultiplier=2.5f;
            Yazi(tas,"Taş Yemini",.08f,.82f,.84f,.122f,40,true);
            yeminTasi=Alan(tas,"İki el",.12f,.404f,.76f,.408f).gameObject.AddComponent<YeminTasi>();
            yeminSozu=Yazi(tas,"",.07f,.297f,.86f,.10f,27);
            Yazi(tas,"“Kül de olsak, yemin taşta kalır.”",.07f,.19f,.86f,.10f,26).color=Altin;
            Yazi(tas,"Geçmek için dokun",.12f,.059f,.76f,.09f,22);
            BosTus(kok,()=>YeminIlerle(true));
            yeminPerdesi.SetActive(false);
        }

        Task OnayUygula()
        {
            var s=bekleyen.Al();
            if(s==null || bolum!="monument" || DonemBitti(Simdi)) return Uygula(s);
            var islem=JsonUtility.FromJson<KomutAdi>(s.komut);
            if(islem.type!="battle.start" || islem.mode!="yemin") return Uygula(s);
            if(!toren.Basla(s,ekran,oyuncu,Time.realtimeSinceStartupAsDouble)) return Task.CompletedTask;
            yeminSozu.text=(halk==0?"Elentha ile Kragmir":"Kragmir ile Elentha")+" aynı taşa el basar.";
            yeminKenar.sprite=kabuk[halk];
            yeminTasi.Goster(halk==1,toren.Gecen(Time.realtimeSinceStartupAsDouble,erisim.HareketAz));
            zemin.gameObject.SetActive(false);
            yeminPerdesi.SetActive(true);
            ses.Oynat(halk==1?"id.ocak":"id.sancak");
            return Task.CompletedTask;
        }

        void YeminKapat()
        {
            toren.Vazgec();
            if(!yeminPerdesi || !yeminPerdesi.activeSelf) return;
            yeminPerdesi.SetActive(false);
            zemin.gameObject.SetActive(true);
        }

        void YeminIptal()
        {
            if(!toren.Acik) return;
            YeminKapat();
            if(!kapandi && defter.activeSelf && bolum=="monument") Doldur();
        }

        void YeminIlerle(bool atla)
        {
            if(!toren.Acik || mesgul || kapandi) return;
            if(!defter.activeInHierarchy || bolum!="monument") { YeminKapat(); return; }
            if(DonemBitti(Simdi)) { YeminKapat(); Calistir(DonemYenile); return; }
            double an=Time.realtimeSinceStartupAsDouble;
            var s=toren.Al(ekran,oyuncu,an,atla);
            if(toren.Acik) { yeminTasi.Goster(halk==1,toren.Gecen(an,erisim.HareketAz)); return; }
            YeminKapat();
            if(s!=null) Calistir(()=>Uygula(s));
            else Doldur();
        }

        void OnApplicationFocus(bool odak)
        {
            if(!odak) { esyaDokunusu.Iptal(); YeminIptal(); }
        }
    }
}
