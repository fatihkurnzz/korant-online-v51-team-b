using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        public Texture2D[] oba, kral;
        public Texture2D pazar;
        public string[] edran, volgar;
        SehirHaritasi rota;
        GameObject al, harita, pencere, kart, suret, sonraki, otagTus;
        readonly GameObject[] levha=new GameObject[12], hedef=new GameObject[3];
        readonly Text[] levhaAdi=new Text[12];
        Text yerAdi, bilgi;
        string[] replik;
        int replikNo;
        Oyuncu gezgin;

        void HaritaKur()
        {
            harita=Alan(diyar.transform,"Yerleşim",0,0,1,1).gameObject;
            harita.transform.SetAsFirstSibling();
            harita.AddComponent<HaritaSurukle>().Kaydir=d=>{
                if (mesgul || pencere.activeSelf || rota==null) return;
                rota.Kaydir(d.x/en,d.y/boy);
                HaritaCiz();
            };
            BosTus(harita.transform,()=>{});
            for(int i=0;i<levha.Length;i++)
            {
                int n=i;
                levha[i]=Tus(harita.transform,"Levha",0,0,1,1,()=>YerSec(n),()=>false);
                levhaAdi[i]=levha[i].GetComponentInChildren<Text>();
                levhaAdi[i].resizeTextMaxSize=21;
            }
            pencere=Alan(diyar.transform,"Yer",0,0,1,1).gameObject;
            BosTus(pencere.transform,YerKapat);
            suret=Figür(kral[0],.07f,.25f,.4f,.70f);
            suret.transform.SetParent(pencere.transform,false);
            kart=Alan(pencere.transform,"Bilgi",.24f,.21f,.52f,.58f).gameObject;
            kart.AddComponent<RawImage>().texture=panel;
            var p=kart.transform;
            yerAdi=Yazi(p,"",.05f,.74f,.76f,.2f,29,true);
            yerAdi.alignment=TextAnchor.MiddleLeft;
            Tus(p,"×",.84f,.735f,.12f,.21f,YerKapat);
            bilgi=Yazi(p,"",.065f,.29f,.87f,.41f,25);
            bilgi.alignment=TextAnchor.MiddleLeft;
            for(int i=0;i<3;i++)
            {
                int n=i;
                hedef[i]=Tus(p,"Konum",.065f,.50f-i*.21f,.87f,.20f,()=>Git(n),()=>rota!=null && rota.Gidilir(n));
            }
            al=Tus(p,"Topla",.41f,.06f,.53f,.21f,()=>Calistir(()=>Islem(komut)));
            otagTus=Tus(p,"Otağ ve Hazine",.06f,.02f,.49f,.26f,()=>Ac("otag"));
            sonraki=Tus(p,"İleri",.59f,.02f,.35f,.26f,Replik);
            pencere.SetActive(false);
            harita.SetActive(false);
        }

        void BosTus(Transform kok,UnityEngine.Events.UnityAction tik)
        {
            var bos=Alan(kok,"Boşluk",0,0,1,1).gameObject;
            bos.AddComponent<Image>().color=Color.clear;
            var b=bos.AddComponent<Button>();
            b.transition=Selectable.Transition.None;
            b.navigation=new Navigation{mode=Navigation.Mode.None};
            b.onClick.AddListener(tik);
        }
        void HaritaAc(Oyuncu p)
        {
            gezgin=p;
            rehberTus.SetActive(p?.tut!=null && string.IsNullOrEmpty(p.tut.end));
            pencere.SetActive(false);
            harita.SetActive(p!=null);
            if(p==null) { rota=null; return; }
            rota=new SehirHaritasi(halk==1,p.clan,p.tut!=null && string.IsNullOrEmpty(p.tut.end)?p.tut.s:-1);
            Levhalar();
        }
        void Levhalar()
        {
            foreach(var f in yenile) f();
            for(int i=0;i<levha.Length;i++)
            {
                levha[i].SetActive(i<rota.Adet);
                if(i<rota.Adet) levhaAdi[i].text=rota.Noktalar[i].Ad;
            }
        }
        void HaritaCiz()
        {
            if(rota==null || guvenli.width<=0 || guvenli.height<=0) return;
            SehirBoyutu();
            rota.Boyut((float)en/boy,(float)ortam.width/ortam.height);
            fon.uvRect=new Rect(rota.X,rota.Y,rota.W,rota.H);
            rota.Yerlestir(guvenli.xMin/en,guvenli.yMin/boy,guvenli.width/en,guvenli.height/boy,guvenli.width,guvenli.height);
            for(int i=0;i<rota.Adet;i++)
            {
                var q=rota.Kutu[i];
                var r=(RectTransform)levha[i].transform;
                r.anchorMin=new Vector2(q.x,q.y);
                r.anchorMax=new Vector2(q.x+q.w,q.y+q.h);
            }
        }
        bool HaritaGeri()
        {
            if(defter.activeSelf) { DefterGeri(); return true; }
            if(pencere.activeSelf) { YerKapat(); return true; }
            if(!harita.activeSelf || rota.Yer==0) return false;
            Git(0);
            return true;
        }
        void YerKapat()
        {
            if(!pencere.activeSelf) return;
            ses.Ziyaret.Cik(YerelSes.An);
            pencere.SetActive(false);
            KentSesi();
        }

        void Git(int yer)
        {
            if(!rota.Git(yer)) return;
            if(pencere.activeSelf) YerKapat();
            else if(!defter.activeSelf) KentSesi();
            ortam=yer==0?sehir[halk]:yer==1?pazar:oba[halk];
            Levhalar();
            Fon();
        }

        void YerSec(int i)
        {
            var n=rota.Noktalar[i];
            switch(n.Id) { case "pazar": case "k_hq": case "k_hazine": case "k_gorev": case "k_av": case "k_sancak": case "k_dukkan": Ac(n.Id); return; case "clanhq": Ac("destan"); return; case "han": case "ahir": case "monument": case "karaborsa": case "merchant": case "c_silah": case "mine": case "anvil": case "iksir": case "wheel": Ac(n.Id); return; case "child": Ac("rehber"); return; }
            bool gecit=n.Id=="portal" || n.Id=="gate";
            bool kralMi=n.Id=="king";
            pencere.SetActive(true);
            ses.Ziyaret.Gir(halk==1,n.Id,YerelSes.An);
            KentSesi(n.Id);
            var r=(RectTransform)kart.transform;
            r.anchorMin=kralMi?new Vector2(.34f,.08f):new Vector2(.24f,.21f);
            r.anchorMax=kralMi?new Vector2(.96f,.66f):new Vector2(.76f,.79f);
            kart.GetComponent<RawImage>().color=halk==0?new Color(.56f,.68f,.92f):new Color(.86f,.55f,.60f);
            yerAdi.text=kralMi && halk==1?"Kral Volgar Demirdiş":n.Ad;
            bilgi.gameObject.SetActive(!gecit);
            suret.SetActive(kralMi);
            sonraki.SetActive(kralMi);
            otagTus.SetActive(kralMi);
            for(int j=0;j<3;j++)
            {
                hedef[j].SetActive(gecit);
                if(!gecit) continue;
                string ad=j==0?(halk==0?"Elentha":"Kragmir"):j==1?"Yemin Pazarı":"Klan Obası";
                hedef[j].GetComponent<Button>().interactable=rota.Gidilir(j);
                hedef[j].GetComponentInChildren<Text>().text=ad+(j==rota.Yer?" · Buradasın":!rota.Gidilir(j)?" · Klan üyeliği gerekli":"");
            }
            al.SetActive(false);
            if(gecit) return;
            if(n.Id=="yashka") { AlTus("yashka","Etkinlik seç"); bilgi.text=Aciklama(n.Id); return; }
            if(n.Id=="zaferAniti") { Calistir(()=>Islem("zafer.view")); return; }
            if(kralMi)
            {
                var portre=suret.GetComponentInChildren<RawImage>();
                portre.texture=kral[halk];
                portre.GetComponent<AspectRatioFitter>().aspectRatio=(float)portre.texture.width/portre.texture.height;
                replik=halk==0?edran:volgar;
                replikNo=0;
                Replik();
                return;
            }
            bilgi.text=Aciklama(n.Id);
        }
        [System.Serializable] class ZaferDurum { public bool claimedToday, won, buffActive; }
        [System.Serializable] class BinaSonuc { public ZaferDurum zafer; public int akce, energy, ore; }
        string komut;
        void AlTus(string yeni,string ad)
        {
            komut=yeni;
            al.SetActive(true);
            al.GetComponentInChildren<Text>().text=ad;
        }
        async System.Threading.Tasks.Task Islem(string eylem)
        {
            al.SetActive(false);
            bilgi.text="…";
            if(eylem=="yashka")
            {
                gecmis.Clear();
                if(!await Getir("yashka") && !kapandi)
                {
                    bilgi.text="Etkinlikler açılamadı.";
                    AlTus("yashka","Tekrar dene");
                }
                return;
            }
            var r=await dunya.Gonder(ekran,oyuncu,"{\"type\":\""+eylem+"\"}",Simdi,Tohum);
            if(kapandi || !dunya.Guncel(r)) return;
            if(!r.Tamam) { bilgi.text=r.Mesaj??"İşlem yapılamadı."; return; }
            kayitDurumu=r.DurumJson;
            await SehirOku();
            if(kapandi || !dunya.Guncel(r)) return;
            var b=JsonUtility.FromJson<BinaSonuc>(r.SonucJson);
            if(eylem=="zafer.claim") { bilgi.text="+"+b.akce+" Akçe   ·   +"+b.energy+" Enerji"; return; }
            bilgi.text=(b.zafer.claimedToday?"Bugünkü ödülünü aldın.":"Günlük ödülün hazır.")+
                (b.zafer.buffActive?"  Zafer güçlendirmesi etkin.":"");
            if(!b.zafer.claimedToday) AlTus("zafer.claim","Günlük ödülü al");
        }
        void Replik()
        {
            if(replikNo>=replik.Length) { YerKapat(); return; }
            bilgi.text=replik[replikNo++];
            sonraki.GetComponentInChildren<Text>().text=replikNo==replik.Length?"Emrindeyim":"İleri  "+replikNo+" / "+replik.Length;
        }
        string Aciklama(string id)
        {
            switch(id)
            {
                case "mine": return "Madenden çıkarılan cevherler örste işlenir.";
                case "anvil": return "Ekipmanlarını güçlendirebileceğin demirci ocağı.";
                case "han": return "Yolcuların konakladığı han.";
                case "ahir": return "Bineklerin bakımı burada yapılır.";
                case "iksir": return "İksirler ve parşömenler için dükkân.";
                case "wheel": return "Kader Çarkı'nı burada bulabilirsin.";
                case "zaferAniti": return "Günlük zafer ödülünün bulunduğu anıt.";
                case "monument": return "Taş Yemini'nin başkentteki anıtı.";
                case "clanhq": return halk==0?"Kral Edran’ın otağı.":"Kral Volgar Demirdiş’in otağı.";
                case "karaborsa": return "Karaborsaya hem başkentten hem Yemin Pazarı’ndan ulaşabilirsin.";
                case "yashka": return "Kristal Nöbeti ve Anıt Savaşı için Şaman Yashka ile görüş.";
                case "merchant": return "Tüccar Halvor’un tezgâhı.";
                case "c_silah": return "Silah ve kalkan, zırh, takı, sarf ve malzeme tezgâhları.";
                case "pazar": return "Pazar ve balık tutma iskelesi.";
                case "child": return "Küçük Bran yardım bekliyor.";
                default: return gezgin.clanName+" · Klan Obası";
            }
        }
    }
}
