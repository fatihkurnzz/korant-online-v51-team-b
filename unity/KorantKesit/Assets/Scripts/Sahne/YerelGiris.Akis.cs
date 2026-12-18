using System;
using System.Threading.Tasks;
using Korant.Motor;
using Korant.Savas;
using UnityEngine;
using UnityEngine.UI;
using UnityEngine.SceneManagement;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class Egitim { public int s; public string end; }
        [Serializable] class Istatistik { public int wins; }
        [Serializable] class Oyuncu { public Egitim tut; public Istatistik stats; public string name, clan, clanName, faction; public long createdAt; public int lvl; }
        public Texture2D[] koru, sehir;
        public Texture2D yashka, izci, panel, kulKurduPortresi;
        Texture2D ortam;
        GameObject diyar, konusma, rehber, kurt, ileri, savas, don;
        GameObject atla, atlamaOnayi, oncekiSoz;
        Text soz, sayac;
        int oyuncu, satirNo;
        bool kazandi, atlamaAnlati;
        string[] metinler;
        const string Yol = "Assets/Scenes/YerelSavas.unity";
        static readonly string[] Giris = {
            "Sis çöktüğünde rün taşları uyanır. Başkente varmadan önce kılıcının ağırlığını burada tartmalısın.",
            "Kragmir'in ocakları ile Elentha'nın surları arasında eski yeminler yeniden sınanıyor.",
            "Şu ağaçların gölgesinde kıpırdayanı duyuyor musun? Kül kokusu taşıyan bir avcı yaklaşıyor.",
            "Silahını kavra. İlk darbeni burada indir ki başkentin kapıları sana açık kalsın."
        };

        GameObject Figür(Texture2D t,float x,float y,float w,float h)
        {
            var r = Alan(diyar.transform,"Koru",x,y,w,h);
            var g = Alan(r,"Görsel",0,0,1,1).gameObject;
            var im = g.AddComponent<RawImage>();
            im.texture=t;
            im.raycastTarget=false;
            var fit=g.AddComponent<AspectRatioFitter>();
            fit.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            fit.aspectRatio=(float)t.width/t.height;
            return r.gameObject;
        }
        void DiyarKur()
        {
            diyar=Alan(tuslar.transform,"Diyar",0,0,1,1).gameObject;
            rehber=Figür(yashka,.09f,.26f,.32f,.64f);
            kurt=Figür(izci,.63f,.31f,.28f,.41f);
            konusma=Alan(diyar.transform,"Diyalog",.06f,.075f,.88f,.305f).gameObject;
            var bg=konusma.AddComponent<RawImage>();
            bg.texture=panel;
            bg.color=new Color(.56f,.65f,.83f);
            var p=konusma.transform;
            Yazi(p,"Şaman Yashka  ·  Orman Kâhini",.035f,.68f,.566f,.23f,26,true).alignment=TextAnchor.MiddleLeft;
            soz=Yazi(p,"",.035f,.08f,.688f,.56f,23);
            soz.alignment=TextAnchor.UpperLeft;
            sayac=Yazi(p,"",.608f,.68f,.115f,.23f,21);
            ileri=Tus(p,"İleri",.745f,.19f,.22f,.62f,()=>Calistir(Ilerle));
            savas=Tus(diyar.transform,"Savaşa gir",.70f,.08f,.26f,.15f,()=>Calistir(Baslat));
            don=Tus(diyar.transform,"Karakterler",.02f,.844f,.20f,.15f,()=>Calistir(Listele));
            oncekiSoz=Tus(diyar.transform,"‹ Geri",.06f,.39f,.18f,.15f,()=>{
                if(satirNo>0) { satirNo--; Metin(); }
            });
            atla=Tus(diyar.transform,"Atla",.78f,.844f,.20f,.15f,()=>AtlamaSor(true));
            atlamaOnayi=Alan(diyar.transform,"Öğreticiyi atla",0,0,1,1).gameObject;
            atlamaOnayi.AddComponent<Image>().color=new Color(.015f,.018f,.036f,.91f);
            var soru=atlamaOnayi.transform;
            Yazi(soru,"Öğreticiyi atlarsan bir daha açamazsın. Bitirme hediyeni yine alırsın.",.15f,.49f,.70f,.26f,28,true);
            Tus(soru,"Devam et",.16f,.26f,.32f,.18f,()=>AtlamaSor(false));
            Tus(soru,"Evet, atla",.52f,.26f,.32f,.18f,()=>Calistir(OgreticiyiAtla));
            atlamaOnayi.SetActive(false);
            SeferDonusuKur();
            HaritaKur();
            DefterKur();
            diyar.SetActive(false);
        }

        async Task Diyar(string json,string atlamaSonucu=null)
        {
            ekran=dunya.YeniEkran();
            KapatDefter();
            kayitDurumu=json;
            var p=JsonUtility.FromJson<Oyuncu>(json);
            bool orman=p.tut!=null && string.IsNullOrEmpty(p.tut.end) && p.tut.s<2;
            kazandi=orman && p.tut.s==1 && p.stats!=null && p.stats.wins>0;
            long istek=ekran;
            var acik=await dunya.SavasOku(istek,oyuncu);
            if (kapandi || !dunya.Guncel(istek)) return;
            form.SetActive(false);
            yuvalar.SetActive(false);
            kisi.enabled=false;
            HaritaAc(orman || acik!=null ? null : p);
            ses.Muzik(orman?"m03_acik_dunya_kesif":halk==1?"m02_kragmir_baskent":"m01_elentha_baskent");
            if(orman) ses.Ortam("amb_acik_dunya_kesif");
            else if(rota!=null) KentSesi();
            else ses.Ortam(null);
            ortam=orman?koru[halk]:sehir[halk];
            Fon();
            diyar.SetActive(true);
            isim.rectTransform.anchorMin=new Vector2(.15f,.89f);
            isim.rectTransform.anchorMax=new Vector2(.85f,.99f);
            isim.text=orman?"Kemikli Koru":(halk==0?"Elentha":"Kragmir");
            durum.text=orman?"":p.name+"  ·  Sv. "+p.lvl;
            SeferDonusuGoster(orman ? null : acik?.SeferKarti);
            don.SetActive(!harita.activeSelf);
            if(harita.activeSelf) isim.text="";
            if(harita.activeSelf && rehberTus.activeSelf)
            {
                int yer=SehirHaritasi.OgreticiYeri(p.tut.s);
                if(yer!=rota.Yer) Git(yer);
                await Getir("rehber",true);
                if(kapandi) return;
            }
            else if(harita.activeSelf)
            {
                await PayeOku();
                if(kapandi || !dunya.Guncel(istek)) return;
                await SehirOku();
                if(kapandi || !dunya.Guncel(istek)) return;
                if(p.tut?.end=="skip" && !string.IsNullOrEmpty(atlamaSonucu))
                {
                    await Getir("kutlama",true,ek:atlamaSonucu);
                    if(kapandi || !dunya.Guncel(istek)) return;
                }
            }
            bool anlat=orman && acik==null && (p.tut.s==0 || kazandi);
            atlamaOnayi.SetActive(false);
            atla.SetActive(orman && acik==null);
            oncekiSoz.SetActive(false);
            atlamaAnlati=anlat;
            konusma.SetActive(anlat);
            rehber.SetActive(orman);
            kurt.SetActive(orman && !kazandi);
            savas.SetActive(acik!=null || (orman && !anlat));
            savas.GetComponentInChildren<Text>(true).text=acik!=null?"Savaşa dön":"Savaşa gir";
            if(anlat)
            {
                metinler=kazandi?new[]{
                    "Kül Kurdu yere serildi. Postundaki kor sönmeden ilk ganimetini al; bu orman sana borcunu ödedi.",
                    halk==1?"Ateşin sönmedi. Şimdi Kragmir'in ocaklarına in — demir seni çağırıyor.":"Yeminin sağlam. Şimdi Elentha'nın surlarına yürü — sancak seni bekliyor."
                }:Giris;
                satirNo=0;
                Metin();
            }
        }
        void AtlamaSor(bool ac)
        {
            if(ac && !atla.activeInHierarchy) return;
            atlamaOnayi.SetActive(ac);
            atla.SetActive(!ac);
            don.SetActive(!ac);
            konusma.SetActive(!ac && atlamaAnlati);
            oncekiSoz.SetActive(!ac && atlamaAnlati && satirNo>0);
            savas.SetActive(!ac && !atlamaAnlati);
        }

        async Task OgreticiyiAtla()
        {
            if(!atlamaOnayi.activeInHierarchy) return;
            var r=await dunya.Gonder(ekran,oyuncu,"{\"type\":\"tut.skip\"}",Simdi,Tohum);
            if(!Basarili(r))
            {
                if(!kapandi && dunya.Guncel(r)) AtlamaSor(false);
                return;
            }
            await Diyar(r.DurumJson,r.SonucJson);
        }

        void Metin()
        {
            oncekiSoz.SetActive(satirNo>0);
            soz.text=metinler[satirNo];
            sayac.text=(satirNo+1)+" / "+metinler.Length;
            ileri.GetComponentInChildren<Text>().text=satirNo+1<metinler.Length?"İleri":kazandi?"Başkente git":"Savaşa gir";
        }
        async Task Ilerle()
        {
            if (satirNo+1<metinler.Length) { satirNo++; Metin(); return; }
            bool bitis=kazandi;
            var r=await dunya.Gonder(ekran,oyuncu,bitis?"{\"type\":\"tut.next\",\"s\":2}":"{\"type\":\"tut.next\",\"s\":1}",Simdi,Tohum);
            if (!Basarili(r)) return;
            await Diyar(r.DurumJson);
            if (!bitis && !kapandi) await Baslat();
        }

        Task Baslat() => Baslat(null);

        async Task Baslat(YerelSavas ortak)
        {
            long istek=ekran;
            var kayit=ortak??await dunya.SavasOku(istek,oyuncu);
            if(kapandi || !dunya.Guncel(istek)) return;
            // Rünler yerel ekranda oynanır. Ek 3B sahne yalnız diğer savaşlarda gerekir.
            if(kayit!=null && kayit.Muhurlu) { await SavasAc(kayit); return; }
#if UNITY_EDITOR
            if (!System.IO.File.Exists(Yol)) { (ortak!=null?bildirim:durum).text="Önce yerel savaş sahnesini kur."; return; }
#else
            if (!Application.CanStreamedLevelBeLoaded(Yol)) { (ortak!=null?bildirim:durum).text="Savaş sahnesi bulunamadı."; return; }
#endif
            if (kayit==null)
            {
                var r=await dunya.Gonder(ekran,oyuncu,"{\"type\":\"battle.start\",\"stage\":\"1-1\",\"tut\":1}",Simdi,Tohum);
                if (!Basarili(r)) return;
                kayit=await dunya.SavasOku(ekran,oyuncu);
            }
            if (kapandi || !dunya.Guncel(istek) || kayit==null) return;
            await SavasAc(kayit);
        }
    }
}
