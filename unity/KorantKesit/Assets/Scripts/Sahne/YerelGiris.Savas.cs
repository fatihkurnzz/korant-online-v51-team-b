using System;
using System.Threading.Tasks;
using Korant.Motor;
using Korant.Arayuz.Bilesenler;
using Korant.Savas;
using Korant.Savas.Arayuz;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class Odul { public int stars, xp, chapter; public long akce; public bool first, win; }
        [Serializable] class Ganimet { public string[] satirlar,cantaSimgeleri; public int[] cantaKimlikleri; public string puan,ayrinti,kazanan,tekrar,devam; public bool berabere,kismi; public SavasDokumu dokum; }
        static Sprite SavasPortresi(Texture2D doku,float x,float y,float boy)
        {
            var alan=new Rect(Mathf.Clamp(x-boy/2,0,doku.width-boy),Mathf.Clamp(y-boy/2,0,doku.height-boy),boy,boy);
            return Sprite.Create(doku,alan,new Vector2(.5f,.5f),100f,0,SpriteMeshType.FullRect);
        }

        async Task SavasAc(YerelSavas kayit)
        {
            if(kayit.Muhurlu) { OdaAc(kayit); if(adim.Bitti!=null) await OdaBitir(); return; }
            var ev=EventSystem.current;
            var kamera=Camera.main;
            var tuval=alan.GetComponentInParent<Canvas>();
            var ana=SceneManager.GetActiveScene();
            if (ev) ev.gameObject.SetActive(false);
            // Yükleme birkaç kare sürebilir. Şehir kamerası çizimi durdurur ama
            // savaşın dinleyicisi hazır olana kadar ses kesilmez.
            if (kamera) kamera.enabled=false;
            AudioListener savasKulagi=null;
            void SesDevret(Scene yeni, LoadSceneMode kip)
            {
                if (kapandi || !kamera || kip!=LoadSceneMode.Additive || yeni.path!=Yol) return;
                foreach(var kok in yeni.GetRootGameObjects())
                {
                    var dinleyici=kok.GetComponentInChildren<AudioListener>();
                    if(!dinleyici || !dinleyici.isActiveAndEnabled) continue;
                    savasKulagi=dinleyici;
                    kamera.gameObject.SetActive(false);
                    break;
                }
            }
            tuval.gameObject.SetActive(false);
            long id=ekran;
            int pid=oyuncu;
            bool bitti=false;
            string seferYolu=null;
            int ganimetId=0;
            int destanBolum=0;
            bool destanZafer=false;
            bool halkSavasi=kayit.Kip=="anit" || kayit.Kip=="banner";
            bool baskin=kayit.Kip=="baskin";
            string zindanYolu=Sefer.ZindanDonusu(kayit.Kip);
            string baskinSonucu=null;
            bool ortak=kayit.Oda!=null;
            Sprite oyuncuPortresi=null, kurtPortresi=null;
            var rakipPortreleri=new System.Collections.Generic.Dictionary<string,Sprite>();
            string hata=null;
            try
            {
                SceneManager.sceneLoaded+=SesDevret;
#if UNITY_EDITOR
                var yukle=UnityEditor.SceneManagement.EditorSceneManager.LoadSceneAsyncInPlayMode(
                    Yol,new LoadSceneParameters(LoadSceneMode.Additive));
#else
                var yukle=SceneManager.LoadSceneAsync(Yol,LoadSceneMode.Additive);
#endif
                while (!yukle.isDone && !kapandi) await Task.Yield();
                if (kapandi || !dunya.Guncel(id)) return;
                var sahne=SceneManager.GetSceneByPath(Yol);
                if (!sahne.IsValid() || !SceneManager.SetActiveScene(sahne))
                    throw new InvalidOperationException("Savaş yüklenemedi.");
                var yon=FindFirstObjectByType<SavasYonetmeni>();
                var hud=FindFirstObjectByType<SavasArayuzu>();
                if (!yon || !hud) throw new InvalidOperationException("Savaş bileşenleri eksik.");
                var arena=FindFirstObjectByType<SavasArenasi>();
                if (arena) arena.Karsilasma(kayit);
                bool cik=false;
                SavasSonucu sonuc=null;
                ses.SavasaGec();
                ses.Ortam(null);
                var kart=kayit.SeferKarti;
                int bolge=kart?.BolgeNo ?? 0;
                long saat=(Simdi/3600000+3)%24;
                bool gece=saat>=18 || saat<5;
                ses.Muzik(SavasSesi.Muzik(kayit.Kip,bolge,gece,kart?.BolgeBossu==true));
                if(kayit.Kip=="siege" && kayit.Gecmis.Count==0) ses.Oynat("id.siege");
                yon.DalgaMuzigi=boss=>ses.Muzik(SavasSesi.Muzik(kayit.Kip,bolge,gece,boss));
                yon.Ses=ses.Oynat;
                yon.SesKes=ses.Kes;
                yon.YerelSonuc=s=>sonuc=s;
                yon.AnitGuncelle=hud.AnitGuncelle;
                hud.cikisIstendi.AddListener(()=>cik=true);
                hud.TarafSec(halk==1 ? Taraf.Kragmir : Taraf.Elentha);
                hud.PortreSaglayici=birim=>
                {
                    var sb=birim.Sablon;
                    if(sb==null) return null;
                    if(sb.KulKurdu && kulKurduPortresi)
                        return kurtPortresi ??= SavasPortresi(kulKurduPortresi,kulKurduPortresi.width*.234375f, kulKurduPortresi.height*.5f, kulKurduPortresi.height*.390625f);
                    if(sb.Taraf=='B' && !sb.KulKurdu && !string.IsNullOrEmpty(sb.Mob))
                    {
                        if(!rakipPortreleri.TryGetValue(sb.Mob,out var portre))
                        {
                            var doku=Resources.Load<Texture2D>("KorantSefer/"+sb.Mob);
                            if(doku) portre=SavasPortresi(doku,doku.width*.5f,doku.height*.5f,Mathf.Min(doku.width,doku.height));
                            rakipPortreleri.Add(sb.Mob,portre);
                        }
                        return portre;
                    }
                    if(sb.Taraf=='A' && sb.Anahtar=="h0" && onizleme && ressam!=null)
                        return oyuncuPortresi ??= SavasPortresi(onizleme,ressam.GozX,onizleme.height-ressam.GozY-216f*.04f,216f);
                    return null;
                };
                hud.YerelKontrol(kayit);
                yon.YerelBaslat(kayit,(i,k,h)=>ortak
                    ? dunya.OrtakHamle(id,pid,kayit,i,k,h,Simdi,Tohum)
                    : dunya.Hamle(id,pid,kayit.Id,i,k,h,Simdi,Tohum));
                while (!kapandi && dunya.Guncel(id) && yon && !cik && yon.Asama!=SavasAsamasi.Hata)
                {
                    if(ortak && !bitti && sonuc==null)
                    {
                        long son=kayit.HamleSonu;
                        if(son<0 || (son>0 && Simdi>=son)) break;
                    }
                    if (!bitti && sonuc!=null)
                    {
                        var r=await dunya.Gonder(id,pid,kayit.Bitir??"{\"type\":\"battle.finish\",\"id\":"+kayit.Id+",\"actions\":[]}",Simdi,Tohum);
                        if (kapandi || !dunya.Guncel(r) || !hud) return;
                        if (!r.Tamam) { hata=r.Mesaj ?? "Sonuç doğrulanamadı."; break; }
                        var odul=JsonUtility.FromJson<Odul>(r.SonucJson);
                        if(kayit.Kip=="destan") { destanBolum=odul.chapter; destanZafer=odul.win; }
                        var metin=await dunya.Menu(id,r.DurumJson,"savasOdulu",Simdi,r.SonucJson);
                        if(kapandi || !dunya.Guncel(id) || !hud) return;
                        var ganimet=JsonUtility.FromJson<Ganimet>(metin);
                        string kazanan=string.IsNullOrEmpty(ganimet.kazanan)?sonuc.Kazanan:ganimet.kazanan;
                        if(baskin) baskinSonucu=r.SonucJson;
                        bool tekrar=kayit.SeferKarti!=null && !string.IsNullOrEmpty(ganimet.tekrar);
                        bool devam=kayit.SeferKarti!=null && odul.win && kazanan=="A" && !string.IsNullOrEmpty(ganimet.devam);
                        hud.sonucDugmesi.AddListener(no=>{
                            if(cik) return;
                            seferYolu=no==0 && tekrar?ganimet.tekrar:no==1 && devam?ganimet.devam:null;
                            if(no==3 && hud.Sonuc) ganimetId=hud.Sonuc.SeciliGanimet;
                            cik=true;
                        });
                        var bilgi=new SonucBilgisi {
                            Baslik=baskin?"BASKIN BİTTİ":ganimet.kismi?"KISMİ TAMAMLAMA":null,
                            Berabere=ganimet.berabere, Ek=ganimet.puan,
                            Yerel=true, Tekrar=tekrar, Devam=devam, Dokum=ganimet.dokum,
                            CantaSimgeleri=ganimet.cantaSimgeleri,
                            CantaKimlikleri=kayit.SeferKarti!=null && odul.win?ganimet.cantaKimlikleri:null,
                            Zafer=baskin || kazanan=="A", Yildiz=odul.stars, Akce=odul.akce,
                            AkceNot=destanBolum>0 && !odul.first?"Tekrar · Ödül yok":
                                odul.first && (destanBolum==0 || destanZafer)?"İlk geçiş ödülü dahil":null,
                            Deneyim="+"+odul.xp+" XP", SehirAdi=destanBolum>0?"Destana dön":baskin?"Katkı dökümü":"Geri dön",
                            AltYazi=!string.IsNullOrEmpty(ganimet.ayrinti)?ganimet.ayrinti:
                                kayit.SeferKarti?.Baslik ?? (gezgin==null && ortam==koru[halk]?"Kemikli Koru":"Savaş sonucu")
                        };
                        bilgi.Esyalar.AddRange(ganimet.satirlar ?? Array.Empty<string>());
                        hud.SonucSaglayici=_=>bilgi;
                        if(!baskin && !ganimet.kismi) ses.Oynat(SavasSesi.Sonuc(kazanan));
                        hud.Bitti(sonuc);
                        bitti=true;
                    }
                    if (Geri() && (!hud.Sonuc || !hud.Sonuc.DokumGeri())) cik=true;
                    await Task.Yield();
                }
                if (yon && yon.Asama==SavasAsamasi.Hata) hata="Savaş durduruldu. Kayıt korundu.";
            }
            finally
            {
                SceneManager.sceneLoaded-=SesDevret;
                if(oyuncuPortresi) Destroy(oyuncuPortresi);
                if(kurtPortresi) Destroy(kurtPortresi);
                foreach(var portre in rakipPortreleri.Values) if(portre) Destroy(portre);
                if (!kapandi)
                {
                    ses.Kes();
                    ses.Muzik(null);
                    if (kamera)
                    {
                        if (savasKulagi) savasKulagi.enabled=false;
                        kamera.gameObject.SetActive(true);
                    }
                    SceneManager.SetActiveScene(ana);
                    var s=SceneManager.GetSceneByPath(Yol);
                    if (s.IsValid() && s.isLoaded)
                    {
                        var bosalt=SceneManager.UnloadSceneAsync(s);
                        while (bosalt!=null && !bosalt.isDone) await Task.Yield();
                    }
                    if (kamera) kamera.enabled=true;
                    if (ev) ev.gameObject.SetActive(true);
                    if (tuval) tuval.gameObject.SetActive(true);
                }
            }
            if (kapandi || !dunya.Guncel(id)) return;
            await Gir(pid.ToString(),ortak || (kayit.Kip=="nobet" && bitti));
            if(!kapandi && bitti && oyuncu==pid && !defter.activeSelf && harita.activeSelf)
            {
                if(ganimetId>0)
                {
                    gecmis.Clear();
                    cantaSirasi.Sifirla();
                    await Getir("canta",true,hedefEsya:ganimetId);
                }
                else if(seferYolu!=null)
                {
                    gecmis.Clear();
                    foreach(var sayfa in Sefer.SonucGecmisi(seferYolu)) gecmis.Push(sayfa);
                    if(!await Getir(seferYolu,true)) gecmis.Clear();
                }
                else if(baskin)
                {
                    gecmis.Clear();
                    gecmis.Push(("baskin",0));
                    await Getir("baskinSonuc",true,0,baskinSonucu);
                }
                else if(destanBolum>0)
                {
                    gecmis.Clear();
                    gecmis.Push(("destan",destanBolum-1));
                    await Getir((destanZafer?"destanSon:":"bolum:")+destanBolum,true);
                }
                else if(zindanYolu!=null)
                {
                    gecmis.Clear();
                    gecmis.Push(("zindan",0));
                    if(!await Getir(zindanYolu,true)) gecmis.Clear();
                }
                else if(kayit.Kip=="live") await Getir("canli",true);
                else if(halkSavasi || kayit.Kip=="akin") await Getir(kayit.Kip,true);
            }
            if(!kapandi && oyuncu==pid && hata!=null)
                (defter.activeSelf?bildirim:durum).text=hata;
        }
    }
}
