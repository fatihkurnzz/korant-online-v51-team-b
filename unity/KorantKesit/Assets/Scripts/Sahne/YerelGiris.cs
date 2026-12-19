using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;
using Korant.Motor;
using Korant.Savas;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris : MonoBehaviour
    {
        [Serializable] public class Kart { public string id, name, race, cls; public int lvl; public KarakterGorunusu look; }
        [Serializable] public class Liste { public Kart[] chars; public int max; public string cur; }
        [Serializable] public class Kimlik { public string id; }
        public Texture2D[] secim, olusturma, dugme, satir;
        public Font baslik, metin;
        static readonly string[] Halk = { "sancak", "ocak" }, Sinif = { "warrior", "rogue", "mage", "priest" };
        static readonly string[] Ad = { "Savaşçı", "Suikastçı", "Büyücü", "Şifacı" };
        static readonly Color Altin = new Color(1f, .86f, .57f);
        YerelSes ses;
        YerelDunya dunya;
        long ekran;
        RectTransform alan;
        RawImage fon, kisi;
        DonanimVitrini kaide;
        int kaideSurumu;
        Text durum, isim;
        InputField ad;
        GameObject form, yuvalar;
        CanvasGroup tuslar;
        Liste liste;
        int halk, sinif, cins;
        Rect guvenli;
        int en, boy;
        bool mesgul, kapandi;
        readonly List<Action> yenile = new List<Action>();
        readonly List<GameObject> satirlar = new List<GameObject>();


        RectTransform Alan(Transform kok, string ad, float x, float y, float w, float h)
        {
            var r = new GameObject(ad, typeof(RectTransform)).GetComponent<RectTransform>();
            r.SetParent(kok, false);
            r.anchorMin = new Vector2(x,y);
            r.anchorMax = new Vector2(x+w,y+h);
            r.offsetMin = r.offsetMax = Vector2.zero;
            return r;
        }

        readonly OkumaAyarlari okunurluk=new OkumaAyarlari();

        Text Yazi(Transform p, string s, float x, float y, float w, float h, int punto, bool buyuk=false)
        {
            var t = Alan(p,"Metin",x,y,w,h).gameObject.AddComponent<Text>();
            t.font = buyuk ? baslik : metin;
            t.text = s;
            t.supportRichText = false;
            t.fontSize = punto;
            t.resizeTextForBestFit = true;
            t.resizeTextMinSize = 15;
            t.resizeTextMaxSize = punto;
            t.alignment = TextAnchor.MiddleCenter;
            t.color = buyuk ? Altin : Color.white;
            t.raycastTarget = false;
            t.gameObject.AddComponent<OkumaGolgesi>().Kur(t,punto,okunurluk);
            return t;
        }

        GameObject Tus(Transform p, string s, float x,float y,float w,float h,Action islem,Func<bool> secili=null,int punto=25,bool secimiKoru=false)
        {
            var r = Alan(p,s,x,y,w,h);
            var im = r.gameObject.AddComponent<RawImage>();
            Button b = secimiKoru ? SecimTusuEkle(r.gameObject) : r.gameObject.AddComponent<Button>();
            b.targetGraphic = im;
            b.onClick.AddListener(() => { if (!mesgul && !kapandi) islem(); });
            var t = Yazi(r,s,.035f,.06f,.93f,.88f,punto);
            void Guncelle()
            {
                bool aktif = secili == null || secili();
                im.texture = aktif ? dugme[halk] : satir[halk];
                t.color = aktif ? Altin : Color.white;
            }
            Guncelle();
            if (p != yuvalar.transform) yenile.Add(Guncelle);
            return r.gameObject;
        }

        void Kur()
        {
            Korant.Savas.Arayuz.OlaySistemi.Garanti(null);
            var c = new GameObject("Yerel",typeof(RectTransform),typeof(Canvas),typeof(CanvasScaler),typeof(GraphicRaycaster));
            c.transform.SetParent(transform,false);
            c.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            var scaler = c.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1440,720);
            scaler.matchWidthOrHeight = .7f;
            fon = Alan(c.transform,"Sahne",0,0,1,1).gameObject.AddComponent<RawImage>();
            fon.raycastTarget = false;
            alan = Alan(c.transform,"Güvenli alan",0,0,1,1);
            kisi = Alan(alan,"Kahraman",.265f,.145f,.47f,.74f).gameObject.AddComponent<RawImage>();
            kisi.raycastTarget = false;
            var oran = kisi.gameObject.AddComponent<AspectRatioFitter>();
            oran.aspectMode = AspectRatioFitter.AspectMode.FitInParent;
            // Sığdırma yalnız kahramana ayrılmış kutunun içinde yapılır.
            var kutu = Alan(alan,"Kaide",.265f,.145f,.47f,.74f);
            kisi.transform.SetParent(kutu,false);
            // Kemer, duvar ve ışıklar eski fonda kalır. Yalnız kaideyi çiz.
            var model=Alan(kutu,"Kaide modeli",0,.065f,1,.935f).gameObject;
            var resim=model.AddComponent<RawImage>();
            resim.enabled=false;
            resim.raycastTarget=false;
            kaide=model.AddComponent<DonanimVitrini>();
            model.SetActive(false);
            isim = Yazi(alan,"Korant Online",.15f,.89f,.7f,.1f,38,true);
            durum = Yazi(alan,"Dünya yükleniyor…",.05f,.005f,.9f,.067f,22);
            tuslar = Alan(alan,"İşlemler",0,0,1,1).gameObject.AddComponent<CanvasGroup>();
            yuvalar = Alan(tuslar.transform,"Karakterler",0,0,1,1).gameObject;
            form = Alan(tuslar.transform,"Oluştur",0,0,1,1).gameObject;
            GorunusKur();
            var gir = Alan(form.transform,"Ad",.316f,.075f,.368f,.15f);
            var zemin = gir.gameObject.AddComponent<Image>();
            zemin.color = new Color(.035f,.04f,.06f,.95f);
            ad = gir.gameObject.AddComponent<InputField>();
            ad.targetGraphic = zemin;
            ad.textComponent = Yazi(gir,"",.04f,0,.92f,1,26);
            ad.textComponent.resizeTextForBestFit = false;
            ad.placeholder = Yazi(gir,"Karakter adı (3–12)",.04f,0,.92f,1,23);
            ad.placeholder.color = Altin;
            ad.characterLimit = 12;
            ad.onValueChanged.AddListener(AdDegisti);
            Tus(form.transform,"Ad öner",.785f,.848f,.19f,.15f,()=>Calistir(AdOner));
            Tus(form.transform,"Oluştur",.745f,.075f,.23f,.15f,()=>Calistir(Yarat));
            formGeriYazisi=Tus(form.transform,"Geri",.025f,.848f,.19f,.15f,()=>
            {
                if(AktarAcik()) Calistir(KayitSec);
                else FormGeri();
            }).GetComponentInChildren<Text>(true);
            AktarKur();
            form.SetActive(false);
            kisi.enabled = false;
            Update();
        }

        static bool Geri()
        {
#if ENABLE_INPUT_SYSTEM
            var k=UnityEngine.InputSystem.Keyboard.current;
            return k!=null && k.escapeKey.wasPressedThisFrame;
#else
            return Input.GetKeyDown(KeyCode.Escape);
#endif
        }

        void Update()
        {
            if (alan == null) return;
            KentIsigi();
            OltaGuncelle();
            if(kenarSon>0 && Simdi>=kenarSon) KenarYenile(Simdi);
            if (guvenli != Screen.safeArea || en != Screen.width || boy != Screen.height)
            {
                guvenli = Screen.safeArea;
                en = Math.Max(1,Screen.width); boy = Math.Max(1,Screen.height);
                alan.anchorMin = new Vector2(guvenli.xMin/en,guvenli.yMin/boy);
                alan.anchorMax = new Vector2(guvenli.xMax/en,guvenli.yMax/boy);
                DefterBoyutu();
                MuhurBoyutu();
                if(yerlesimIcerik && yerlesimIcerik.activeInHierarchy) YerlesimYaz();
                // Açık onaya, yazı taslağına veya ayrıntıya dokunma. Listeye dönünce yeniden ölçülür.
                if(defter && defter.activeSelf && icerik!=null && (bolum=="diyarHarita" || listeAdedi!=DefterDuzeni.Adet(guvenli.height)) &&
                    !toren.Acik && !bekleyen.Bekliyor && !onay.activeSelf && !topluListe.activeSelf && !yaz.activeSelf && !okuma.activeSelf &&
                    atis==null && donanim==null && ayrinti==null && !cantaAlan.activeSelf && !portreAlani.activeSelf && !kitapAlan.activeSelf && !vsAlan.activeSelf)
                {
                    var ileti=bildirim.text;
                    Doldur();
                    bildirim.text=ileti;
                }
                Fon();
            }
#if UNITY_ANDROID && !UNITY_EDITOR
            if(!kapandi && belgeIstegi!=null && Geri()) { BelgeIptal(); return; }
#endif
            if (!mesgul && !kapandi && Geri() && !GeriYazida())
            {
                if(sesPaneli!=null && sesPaneli.activeSelf) { SesKapat(); return; }
                if(atlamaOnayi && atlamaOnayi.activeInHierarchy) { AtlamaSor(false); return; }
                if (oda!=null && oda.activeSelf) { Calistir(OdaCik); return; }
                if (aktarKutu.activeSelf) { AktarVazgec(); return; }
                if (form.activeSelf) FormGeri();
                else if (diyar.activeSelf && !HaritaGeri()) Calistir(Listele);
            }
            else if(toren.Acik) YeminIlerle(false);
            else if(!mesgul && !kapandi && defter && defter.activeInHierarchy &&
                icerik!=null && icerik.yenile>0)
            {
                long an=Simdi;
                if(DonemBitti(an)) Calistir(DonemYenile);
                else DonemSayaci(an);
            }
            if(zaferSon>0 && Simdi>=zaferSon && rota!=null) { zaferSon=0; ZaferLevha(); }
            HavaGuncelle(Simdi);
            if(izlenen!=null && Simdi>=takipDene && MerkezUygun()) Calistir(TakipYenile);
            SureGuncelle();
            BildirimGuncelle();
            CihazGuncelle();
        }

        void Fon()
        {
            var t = ortam != null ? ortam : form.activeSelf ? olusturma[halk] : secim[halk];
            fon.texture = t;
            if (ortam!=null && harita!=null && harita.activeSelf) { HaritaCiz(); return; }
            float oran = (float)en*t.height/(boy*t.width);
            float w = Mathf.Min(1,oran), h = Mathf.Min(1,1/oran);
            fon.uvRect = new Rect((1-w)/2,(1-h)/2,w,h);
        }

        void KaideKapat()
        {
            kaideSurumu++;
            if(kaide)kaide.gameObject.SetActive(false);
        }

        async Task KaideGoster(string kart)
        {
            int s=kaideSurumu;
            long id=ekran;
            bool Guncel()=>!kapandi && s==kaideSurumu && id==ekran && dunya.Guncel(id) && kaide;
            if(gorunus==null || !savasGorselleri || !Guncel())return;
            var g=gorunus.Kopya();
            try
            {
                // Hızlı tuş geçişlerinde yalnız son seçimi yükle.
                await Task.Yield();
                if(!Guncel())return;
                DonanimPlani plan;
                if(form.activeSelf)
                {
                    plan=new DonanimPlani{halk=g.race,sinif=g.cls,cins=g.gender,
                        gorunus=g,mevcut=ayarlar.baslangic??Array.Empty<DonanimParcasi>(),secimler=Array.Empty<DonanimSecimi>()};
                }
                else
                {
                    if(!int.TryParse(kart,out int pid))return;
                    string json=await dunya.KaideJson(id,pid);
                    if(!Guncel() || string.IsNullOrEmpty(json))return;
                    plan=JsonUtility.FromJson<DonanimPlani>(json);
                    if(plan==null || plan.halk!=g.race || plan.sinif!=g.cls || plan.cins!=g.gender)return;
                }
                kaide.gameObject.SetActive(true);
                kaide.Ac(savasGorselleri,plan,erisim,
                    ()=>{ if(Guncel())kisi.enabled=true; },this,
                    ()=>{ if(Guncel())kisi.enabled=false; },true);
                kaide.Goster(plan.mevcut);
            }
            catch(Exception e)
            {
                if(!Guncel())return;
                KaideKapat();
                kisi.enabled=true;
                Debug.LogWarning("Kaide önizlemesi "+e.GetType().Name);
            }
        }

        void Ciz(string kart=null)
        {
            KaideKapat();
            Fon();
            kisi.enabled = form.activeSelf || liste.chars.Length > 0;
            if(form.activeSelf) SecimleriGoster();
            if(!kisi.enabled) return;
            var t = Onizleme();
            kisi.texture = t;
            kisi.GetComponent<AspectRatioFitter>().aspectRatio = (float)t.width/t.height;
            foreach (var f in yenile) f();
            _=KaideGoster(kart);
        }

        void Goster(bool yeni)
        {
            ses.Kes();
            ses.Ortam(null);
            ses.Muzik("intro");
            ortam = null;
            oyunSuresi.Ayril();
            CihazAyril();
            PortreBosalt(true);
            SeferDonusuKapat();
            if (diyar != null) diyar.SetActive(false);
            adSurumu++;
            ekran = dunya.YeniEkran();
            form.SetActive(yeni);
            yuvalar.SetActive(!yeni);
            // UC-03: hangi kopyanın daha yeni olduğu kanıtlanamaz; kesin konuşma.
            durum.text = !dunya.YedektenAcildi ? "" : dunya.BozukKorundu
                ? "Bir kayıt kopyası okunamadı; sağlam kopya açıldı. Okunamayan kopya daha yeni ilerleme içerebilir. Ham hâli cihazda saklandı."
                : "Bir kayıt kopyası okunamadı ve henüz saklanamadı. Boş alanı kontrol et; kayıt yazılmadan dosyalar korunur.";
            isim.rectTransform.anchorMin=new Vector2(yeni ? .225f : .15f,.89f);
            isim.rectTransform.anchorMax=new Vector2(yeni ? .61f : .85f,.99f);
            isim.text = yeni ? "Karakter oluştur" : "Karakter seç";
            if (yeni)
            {
                ad.SetTextWithoutNotify("");
                adYazimi.Degisti("",false);
                gorunus=null;
                Sekme(false);
                KimlikSec(halk,0,halk==0?1:0);
                return;
            }
            foreach (var g in satirlar) Destroy(g);
            satirlar.Clear();
            var aktif = Array.Find(liste.chars,k=>k.id==liste.cur);
            if (aktif==null && liste.chars.Length>0) aktif=liste.chars[0];
            if (aktif!=null)
            {
                halk=Array.IndexOf(Halk,aktif.race);
                sinif=Array.IndexOf(Sinif,aktif.cls);
                cins=aktif.look?.gender=="f"?1:0;
                if (halk<0 || sinif<0) throw new InvalidDataException("Bilinmeyen kahraman");
                gorunus=gorunusler.Bul(aktif.race,aktif.cls,cins==1?"f":"m").KartResmi(aktif.look);
            }
            Ciz(aktif?.id);
            int i=0;
            foreach(var kart in liste.chars)
                satirlar.Add(Tus(yuvalar.transform,kart.name+" · Sv. "+kart.lvl,.72f,.67f-.16f*i++,.25f,.15f,
                    ()=>Calistir(()=>Sec(kart.id)),()=>kart==aktif));
            if(i<liste.max) satirlar.Add(Tus(yuvalar.transform,"Yeni karakter",.72f,.67f-.16f*i,.25f,.15f,()=>Goster(true)));
            if(aktif!=null) satirlar.Add(Tus(yuvalar.transform,"Devam",.72f,.08f,.25f,.15f,()=>Calistir(()=>Gir(aktif.id))));
        }

        IEnumerator Start()
        {
            okunurluk.Oku(PlayerPrefs.GetInt);
            yerlesim.Oku(PlayerPrefs.GetInt);
            ses=gameObject.AddComponent<YerelSes>();
            Kur();
            DiyarKur();
            MuhurKur();
            SesKur();
            KlavyeKur();
            js = new Dictionary<string,string>();
            var bilgi = new Korant.Savas.IndirmeSonucu();
            yield return AkisYukleyici.Moduller("js/liste.json", js, bilgi);
            if (!bilgi.Tamam) { durum.text="Dünya dosyaları okunamadı."; yield break; }
            Calistir(async () =>
            {
                var d = await YerelDunya.Ac(Path.Combine(Application.persistentDataPath,"KorantV51"),js);
                if (kapandi) { await d.Kapat(); return; }
                dunya=d;
                ekran=dunya.YeniEkran();
                string katalog=await dunya.GorunusJson(ekran);
                if(kapandi) return;
                gorunusler=JsonUtility.FromJson<GorunusKatalogu>(katalog);
                await Listele();
            });
        }

        static long Simdi => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        static uint Tohum => BitConverter.ToUInt32(Guid.NewGuid().ToByteArray(),0);

        async void Calistir(Func<Task> islem)
        {
            if (mesgul || kapandi) return;
            mesgul=true;
            tuslar.interactable=false;
            long baslangic=ekran;
            try { await islem(); }
            catch (OperationCanceledException) when (kapandi || baslangic!=ekran) { }
            catch (Exception e) { await DunyaHatasi(e); }
            finally { if (!kapandi) { mesgul=false; tuslar.interactable=true; } }
        }

        async Task DunyaHatasi(Exception e)
        {
            if(kapandi) return;
            Debug.LogError("Yerel dünya: "+e.GetType().Name);
            if(dunya==null && e is KurtarmaGerekli k)
            {
                // UC-02: çıkmaz yerine kurtarma seçenekleri; ekran kapanmaz.
                try { KurtarmaGoster(k); return; }
                catch(Exception x) { Debug.LogError("Kayıt kurtarma: "+x.GetType().Name); }
            }
            if(aktarKutu && aktarKutu.activeSelf)
            {
                adayKayit=null;
                tuslar.gameObject.SetActive(false);
                isim.text="Aktarım doğrulanamadı";
                isim.rectTransform.anchorMin=new Vector2(.15f,.89f);
                isim.rectTransform.anchorMax=new Vector2(.85f,.99f);
                durum.rectTransform.anchorMin=new Vector2(.08f,.28f);
                durum.rectTransform.anchorMax=new Vector2(.92f,.72f);
                durum.text="Kaynak dosyan korundu. Uygulama verilerini silme.\n"+
                    "Boş alanı kontrol et. Oyunu yeniden açıp karakterlerine bak.";
            }
            else if(dunya==null && (e is InvalidDataException || e is NotSupportedException))
            {
                tuslar.gameObject.SetActive(false);
                isim.text="Kayıt açılamadı";
                durum.rectTransform.anchorMin=new Vector2(.08f,.28f);
                durum.rectTransform.anchorMax=new Vector2(.92f,.72f);
                durum.text=(e is NotSupportedException?"Bu kayıt sürümü desteklenmiyor.":"Kayıt doğrulanamadı.")+
                    "\nDosyaların korundu. Yeni dünya oluşturulmadı.\nUygulama verilerini silme.";
            }
            else durum.text="Dünya açılamadı. Kayıtları korumak için yeniden başlat.";
            kapandi=true;
            tuslar.interactable=false;
            if (dunya!=null) await dunya.Kapat();
        }

        bool Basarili(DunyaSonucu r)
        {
            if (kapandi || !dunya.Guncel(r)) return false;
            if (r.Tamam) return true;
            durum.text = r.Mesaj ?? "İşlem yapılamadı.";
            return false;
        }
        async Task Listele()
        {
            var r=await dunya.Hesap(ekran,"char.list","{}",Simdi,Tohum);
            if (!Basarili(r)) return;
            liste=JsonUtility.FromJson<Liste>(r.SonucJson);
            Goster(liste.chars.Length==0);
        }
        async Task Yarat()
        {
            adSurumu++;
            var arg=gorunus.Kopya();
            arg.name=ad.text.Trim();
            var r=await dunya.Hesap(ekran,"char.create",JsonUtility.ToJson(arg),Simdi,Tohum);
            if (Basarili(r)) await Listele();
        }
        async Task Sec(string id)
        {
            var r=await dunya.Hesap(ekran,"char.select",JsonUtility.ToJson(new Kimlik{id=id}),Simdi,Tohum);
            if (Basarili(r)) await Listele();
        }
        async Task Gir(string id,bool nobeteDon=false)
        {
            int pid=int.Parse(id);
            var r=await dunya.Gonder(ekran,pid,"{\"type\":\"ping\"}",Simdi,Tohum);
            if (!Basarili(r)) return;
            oyuncu = pid;
            CihazGir();
            await Diyar(r.DurumJson);
            if(kapandi || !harita.activeSelf || defter.activeSelf) return;
            long istek=ekran;
            if((nobeteDon || await dunya.OrtakVar(istek,pid)) && !kapandi && dunya.Guncel(istek))
                await Getir("nobet",true);
        }
        void OnApplicationPause(bool durdu)
        {
            if(durdu) { esyaDokunusu.Iptal(); YeminIptal(); }
            oyunSuresi.Duraklat(durdu);
            if(!durdu && cihazEtkin) CihazSifirla();
            if(durdu && hatirlatTus)
            {
                HatirlatGizle();
                sehirde=false;
                MerkezGoster(false);
            }
            if (durdu && !kapandi && ad) YazimiBitir();
            if(durdu && !kapandi && dunya!=null && !dunya.YazimiBekle(250))
                Debug.LogWarning("Bekleyen yerel işlemin yazımı henüz doğrulanamadı.");
        }

        void OnDestroy()
        {
            kapandi=true;
            if(kentMalzeme)Destroy(kentMalzeme);
#if UNITY_ANDROID && !UNITY_EDITOR
            BelgeIptal();
#endif
            toren.Vazgec();
            ZaferKapat();
            KarsilasmaKapat();
            SeferDonusuKapat();
            PortreBosalt(true);
            if(onizleme) Destroy(onizleme);
            if (dunya!=null) _=dunya.Kapat();
        }
    }
}
