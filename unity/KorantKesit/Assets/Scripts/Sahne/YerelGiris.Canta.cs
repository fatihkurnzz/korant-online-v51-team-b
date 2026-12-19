using Korant.Motor;
using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        const int YuvaSayisi=Canta.Kapasite;
        readonly SecimDokunusu esyaDokunusu=new SecimDokunusu();

        SecimTusu SecimTusuEkle(GameObject nesne)
        {
            var tus=nesne.AddComponent<SecimTusu>();
            tus.Dokunus=esyaDokunusu;
            return tus;
        }

        GameObject EsyaTusu(Transform p,string ad,float x,float y,float w,float h,System.Action islem) =>
            Tus(p,ad,x,y,w,h,islem,secimiKoru:true);

        GameObject cantaAlan, esyaIslem, satTus, parcalaTus, orsTus, deneTus;
        Text esyaAd, esyaBilgi;
        readonly CantaSirasi cantaSirasi=new CantaSirasi();
        GameObject cantaSeridi, silahYolu, filtreyiAc;
        Text cantaBaslik,siraAdi,cantaPara,kartNitelik;
        RectTransform izgara,cantaKart;
        readonly Button[] turTuslari=new Button[CantaSirasi.FiltreSayisi];
        readonly Text[] artiEtiketi=new Text[YuvaSayisi];
        RawImage cantaKahraman;
        int seciliEsya, seciliYuva;
        readonly Dictionary<string,Texture2D> simgeler=new Dictionary<string,Texture2D>();
        readonly Button[] yuvaTus=new Button[YuvaSayisi];
        readonly RawImage[] esyaResim=new RawImage[YuvaSayisi];
        readonly Text[] esyaDurum=new Text[YuvaSayisi];
        readonly EsyaIsareti[] esyaIsaret=new EsyaIsareti[YuvaSayisi];
        void DefterBoyutu()
        {
            if(!zemin) return;
            var boyut=Canta.Panel(guvenli.width,guvenli.height);
            if(bolum=="canta" || bolum=="anvil")
                boyut=Canta.DonanimPaneli(guvenli.width,guvenli.height);
            var pay=new Vector2((1-boyut.en)/2,(1-boyut.boy)/2);
            zemin.rectTransform.anchorMin=pay;
            zemin.rectTransform.anchorMax=Vector2.one-pay;
        }

        void CantaKur(Transform p)
        {
            var kok=Alan(p,"Donanım",.04f,.22f,Canta.AlanEn,Canta.AlanBoy);
            cantaAlan=kok.gameObject;
            var tum=kok;
            kok=Alan(tum,"Tek eşya",0,0,1,1);
            tekAlan=kok.gameObject;
            TopluKur(tum);
            // Şerit çantayla birlikte gizlenir. Örste, onayda ve ayrıntıda normal başlık kalır.
            var serit=Alan(kok,"Çanta sırası",0,0,1,1);
            cantaSeridi=serit.gameObject;
            cantaBaslik=Yazi(serit,"",.102f,1.03f,.155f,.24f,25,true);
            cantaPara=Yazi(serit,"",.259f,1.04f,.233f,.23f,21);
            siraAdi=EsyaTusu(serit,"Sırala",.50f,1.03f,.16f,.245f,()=>CantaSirala(false)).GetComponentInChildren<Text>(true);
            EsyaTusu(serit,"Toplu",.663f,1.03f,.109f,.245f,()=>Calistir(TopluAc));
            ilanTus=EsyaTusu(serit,"Pazar",.775f,1.03f,.109f,.245f,CantadanIlan).GetComponent<Button>();
            for(int i=0;i<turTuslari.Length;i++)
            {
                int tur=i;
                var tus=Tus(serit,CantaSirasi.TurAdi(i),Canta.SekmeEn*i,.75f,Canta.SekmeEn,.25f,
                    ()=>TurSec(tur),()=>cantaSirasi.SeciliFiltre==tur,21,true);
                turTuslari[i]=tus.GetComponent<Button>();
            }
            cantaKart=Alan(kok,"Eşya kartı",0,0,1,1);
            kok=cantaKart;
            var kartFon=Alan(kok,"Kart zemini",0,0,.444f,1).gameObject.AddComponent<Image>();
            kartFon.color=new Color(.065f,.083f,.107f,.95f);
            kartFon.raycastTarget=false;
            var cizgi=Alan(kok,"Kart kenarı",0,0,.444f,1).gameObject.AddComponent<Image>();
            cizgi.type=Image.Type.Sliced;
            cizgi.fillCenter=false;
            cizgi.pixelsPerUnitMultiplier=5;
            cizgi.raycastTarget=false;
            cizgi.sprite=kabuk[halk];
            yenile.Add(()=>cizgi.sprite=kabuk[halk]);
            var portre=Alan(kok,"Önizleme",.012f,.683f,.096f,.295f);
            cantaKahraman=Alan(portre,"Seçilen eşya",0,0,1,1).gameObject.AddComponent<RawImage>();
            cantaKahraman.raycastTarget=false;
            cantaKahraman.gameObject.AddComponent<AspectRatioFitter>().aspectMode=AspectRatioFitter.AspectMode.FitInParent;
            esyaAd=Yazi(kok,"",.12f,.825f,.31f,.16f,24,true);
            esyaAd.alignment=TextAnchor.MiddleLeft;
            esyaBilgi=Yazi(kok,"",.12f,.668f,.31f,.157f,20);
            esyaBilgi.alignment=TextAnchor.MiddleLeft;
            kartNitelik=Yazi(kok,"",.015f,.557f,.412f,.112f,19);
            kartNitelik.alignment=TextAnchor.MiddleLeft;
            ayrintiTus=EsyaTusu(kok,"Ayrıntı",.003f,.29f,.162f,Canta.IslemBoy,()=>Calistir(AyrintiAc));
            deneTus=EsyaTusu(kok,"Dene",.173f,.29f,.135f,Canta.IslemBoy,()=>Calistir(DonanimAc));
            orsTus=EsyaTusu(kok,"Örs",.316f,.29f,.123f,Canta.IslemBoy,()=>Calistir(async ()=>{
                if(bolum!="canta" || toplu!=null || !cantaAlan.activeSelf) return;
                var parca=SeciliParca();
                if(parca==null || icerik.esyaKaydi!=kayitDurumu)
                {
                    if(await Getir("canta",true,sayfa)) bildirim.text="Çanta değişti. Eşyayı yeniden seç.";
                    return;
                }
                await Getir("anvil",true,sayfa,hedefEsya:parca.esyaId);
            }));
            esyaIslem=EsyaTusu(kok,"",.035f,.018f,.37f,Canta.IslemBoy,()=>Calistir(()=>SatirSec(seciliYuva)));
            satTus=EsyaTusu(kok,"Sat",.15f,.018f,.125f,Canta.IslemBoy,()=>Kaldir(true));
            parcalaTus=EsyaTusu(kok,"Parçala",.28f,.018f,.16f,Canta.IslemBoy,()=>Kaldir(false));
            silahYolu=EsyaTusu(kok,"Öğreticiye dön",.018f,.12f,.405f,Canta.IslemBoy,()=>Ac("rehber"));
            filtreyiAc=EsyaTusu(kok,"Tümünü göster",.018f,.12f,.405f,Canta.IslemBoy,()=>{
                cantaSirasi.Hepsi();
                Calistir(()=>Getir("canta",true));
            });
            izgara=Alan(tum,"Eşya ızgarası",0,0,1,1);
            kok=izgara;
            for(int i=0;i<YuvaSayisi;i++)
            {
                int n=i;
                var alanYuva=Alan(kok,"Yuva "+(i+1),.455f+i%5*.11f,.675f-i/5*.335f,Canta.YuvaEn,Canta.YuvaBoy);
                var kare=alanYuva.gameObject.AddComponent<AspectRatioFitter>();
                kare.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
                kare.aspectRatio=1;
                var kutu=Alan(kok,"Hücre",.455f+i%5*.11f,.675f-i/5*.335f,Canta.YuvaEn,Canta.YuvaBoy);
                alanYuva.SetParent(kutu,false);
                var fon=alanYuva.gameObject.AddComponent<Image>();
                yuvaTus[i]=SecimTusuEkle(alanYuva.gameObject);
                yuvaTus[i].targetGraphic=fon;
                yuvaTus[i].onClick.AddListener(()=>{ if(!mesgul && !kapandi) { if(toplu==null) EsyaSec(n); else TopluIsaretle(n); } });
                var kenar=Alan(alanYuva,"Çerçeve",0,0,1,1).gameObject.AddComponent<Image>();
                kenar.type=Image.Type.Sliced;
                kenar.pixelsPerUnitMultiplier=9;
                kenar.fillCenter=false;
                kenar.raycastTarget=false;
                void Boya() => kenar.sprite=kabuk[halk];
                Boya();
                yenile.Add(Boya);
                esyaResim[i]=Alan(alanYuva,"Eşya",.09f,.09f,.82f,.82f).gameObject.AddComponent<RawImage>();
                esyaResim[i].raycastTarget=false;
                esyaDurum[i]=Yazi(alanYuva,"",.07f,.07f,.86f,.85f,18,true);
                esyaDurum[i].alignment=TextAnchor.LowerRight;
                esyaIsaret[i]=IsaretKur(alanYuva);
                artiEtiketi[i]=Yazi(alanYuva,"",.33f,.6f,.60f,.35f,20,true);
                artiEtiketi[i].alignment=TextAnchor.UpperRight;
            }
            cantaAlan.SetActive(false);
        }

        KusanmaPlani kusanma;
        int kusanmaYuvasi;
        string kusanmaKaydi;
        OrsTeklifi orsTeklifi;
        EsyaAyrintisi orsBilgisi;
        string orsKaydi;
        GameObject esyaOnizle;
        OrsDenemesi deneme;
        GameObject ilkTercih, ikinciTercih;
        Text esyaOnayOzet;

        void EsyaOnayKur(Transform p)
        {
            TopluListeKur(p);
            esyaOnayOzet=Yazi(p,"",.055f,.606f,.89f,.216f,24);
            ilkTercih=EsyaTusu(p,"İlk tercih",.055f,.445f,.43f,Canta.GezintiBoy,
                ()=>TercihSec(0));
            ikinciTercih=EsyaTusu(p,"İkinci tercih",.515f,.445f,.43f,Canta.GezintiBoy,
                ()=>TercihSec(1));
            esyaOnizle=EsyaTusu(p,"Önizle",.36f,.28f,.28f,Canta.GezintiBoy,()=>{
                if(kusanma!=null) Calistir(DonanimAc);
                else OrsOnizle();
            });
            EsyaOnayKapat();
        }

        void EsyaOnayKapat()
        {
            topluListe.SetActive(false);
            secilenlerTus.SetActive(false);
            kusanma=null;
            kusanmaYuvasi=-1;
            kusanmaKaydi=null;
            orsTeklifi=null;
            orsBilgisi=null;
            orsKaydi=null;
            esyaOnizle.SetActive(false);
            deneme=null;
            esyaOnayOzet.text="";
            ilkTercih.SetActive(false);
            ikinciTercih.SetActive(false);
            onay.GetComponent<Button>().interactable=true;
        }

        async Task OrsOnayiAc(Secenek s)
        {
            if(s.ors?.Bul(false,false)==null) return;
            // Yalnız seçilen örneği hesapla. Geç kalan yanıt yeni bir seçime uygulanamaz.
            long istek=ekran;
            var liste=icerik;
            var kayit=kayitDurumu;
            var ek=JsonUtility.ToJson(new EsyaIstegi {id=s.esyaId});
            var json=await dunya.Menu(istek,kayit,"esyaAyrinti",Simdi,ek);
            if(kapandi || !dunya.Guncel(istek) || !defter.activeSelf || !cantaAlan.activeSelf ||
                bolum!="anvil" || icerik!=liste || seciliEsya!=s.esyaId) return;
            if(DonemBitti(Simdi)) { await DonemYenile(); return; }
            if(kayitDurumu!=kayit)
            {
                if(await Getir("anvil",true,sayfa)) bildirim.text="Çanta değişti. Teklifi yeniden kontrol et.";
                return;
            }
            var bilgi=JsonUtility.FromJson<EsyaAyrintisi>(json);
            if(bilgi==null || bilgi.id!=s.esyaId || bilgi.satirlar==null)
            {
                bildirim.text="Bu eşyanın ayrıntıları alınamadı.";
                return;
            }
            orsBilgisi=bilgi;
            orsKaydi=kayit;
            OnayIste(s);
        }

        void OnayiGizle()
        {
            esyaDokunusu.Iptal();
            bekleyen.Vazgec();
            onay.SetActive(false);
            vazgec.SetActive(false);
            esyaOnizle.SetActive(false);
            ilkTercih.SetActive(false);
            ikinciTercih.SetActive(false);
            esyaOnayOzet.text="";
            uyari.text="";
        }

        // Tam tabloyu teklif ile aynı yanıttan aç. Ayrıntıda harcama komutu tutulmaz.
        void OrsOnizle()
        {
            if(deneme==null || !bekleyen.Bekliyor || orsBilgisi?.id!=seciliEsya ||
                seciliYuva<0 || seciliYuva>=esyaResim.Length || bolum!="anvil") return;
            OnayiGizle();
            AyrintiYerlestir(orsBilgisi,esyaResim[seciliYuva].texture as Texture2D);
            bildirim.text=deneme.Onizleme;
        }

        void OrsSecimineDon()
        {
            esyaDokunusu.Iptal();
            if(bolum!="anvil" || deneme==null || orsBilgisi.id!=seciliEsya) { Doldur(); return; }
            if(DonemBitti(Simdi)) { Calistir(DonemYenile); return; }
            if(kayitDurumu!=orsKaydi) { Calistir(()=>Getir("anvil",true,sayfa)); return; }
            AyrintiKapat();
            GizleSatir();
            konu.text=icerik.yenile>0 ? donemBasligi : "Büyük Örs";
            gosterilenSaniye=-1;
            if(icerik.yenile>0) DonemSayaci(Simdi);
            dip.text=icerik.ozet;
            vazgec.SetActive(true);
            onay.SetActive(true);
            OrsSec(deneme.muska,deneme.koz);
        }

        async Task KusanmaAc(Secenek s)
        {
            long istek=ekran;
            var liste=icerik;
            string kayit=kayitDurumu;
            var ek=JsonUtility.ToJson(new EsyaIstegi {id=s.esyaId});
            var json=await dunya.Menu(istek,kayit,"kusanma",Simdi,ek);
            if(kapandi || !dunya.Guncel(istek) || !defter.activeSelf || !cantaAlan.activeSelf ||
                bolum!="canta" || icerik!=liste || seciliEsya!=s.esyaId) return;
            if(kayit!=kayitDurumu) { await KusanmaYenile(); return; }
            var plan=JsonUtility.FromJson<KusanmaPlani>(json);
            if(plan==null || plan.id!=s.esyaId || plan.Onerilen<0 || plan.yuvalar.Length>2)
            {
                bildirim.text=string.IsNullOrEmpty(plan?.engel)?"Bu eşya kuşanılamıyor.":plan.engel;
                return;
            }
            if(plan.dogrudan)
            {
                await Uygula(KusanmaKomutu(plan,0));
                return;
            }
            kusanma=plan;
            kusanmaKaydi=kayit;
            konu.text=s.ad+" · #"+s.esyaId;
            OnayIste(s);
        }

        static Secenek KusanmaKomutu(KusanmaPlani plan,int i) =>
            new Secenek {esyaId=plan.id,etiket=plan.yuvalar[i].ad,komut=plan.yuvalar[i].komut};

        void TercihSec(int i)
        {
            if(kusanma==null)
            {
                if(deneme==null || ayrinti!=null) return;
                if(i==0) OrsSec(!deneme.muska,deneme.koz);
                else OrsSec(deneme.muska,!deneme.koz);
                return;
            }
            if(donanim!=null || kusanma.id!=seciliEsya || i<0 || i>=kusanma.yuvalar.Length) return;
            esyaDokunusu.Iptal();
            kusanmaYuvasi=i;
            esyaOnizle.SetActive(true);
            esyaOnizle.GetComponentInChildren<Text>(true).text="Dene";
            var y=kusanma.yuvalar[i];
            if(kusanma.yuvalar.Length==2)
            {
                for(int j=0;j<2;j++)
                {
                    var sec=kusanma.yuvalar[j];
                    TercihGoster(j==0?ilkTercih:ikinciTercih,
                        sec.ad+(j==i?" · Seçili":"")+"\n"+(sec.bos?"Boş":"Dolu"),j==i,true);
                }
                esyaOnayOzet.text=y.ozet;
            }
            else uyari.text=y.ad+"\n"+y.ozet;
            bekleyen.Ac(KusanmaKomutu(kusanma,i));
        }

        void TercihGoster(GameObject tus,string yazi,bool secili,bool uygun)
        {
            tus.SetActive(true);
            tus.GetComponent<Button>().interactable=uygun;
            var etiket=tus.GetComponentInChildren<Text>(true);
            etiket.text=yazi;
            etiket.color=secili?Altin:Color.white;
            tus.GetComponent<RawImage>().texture=secili?dugme[halk]:satir[halk];
        }

        void OrsSec(bool muska,bool koz)
        {
            var secim=orsTeklifi.Bul(muska,koz);
            if(secim==null) return;
            esyaDokunusu.Iptal();
            deneme=secim;
            void Malzeme(GameObject tus,string ad,string etki,int adet,bool secili,bool uygun)
            {
                string yazi=ad+" · "+adet+"\n"+(secili?"1 adet kullanılacak":
                    uygun?etki:adet==0?"Elinde yok":"Gerekmiyor");
                TercihGoster(tus,yazi,secili,uygun);
            }
            Malzeme(ilkTercih,"Uğur Muskası","Kaybı önle",orsTeklifi.muska,muska,orsTeklifi.Bul(!muska,koz)!=null);
            Malzeme(ikinciTercih,"Tav Közü","Şansı artır",orsTeklifi.koz,koz,orsTeklifi.Bul(muska,!koz)!=null);
            esyaOnizle.SetActive(true);
            esyaOnizle.GetComponentInChildren<Text>(true).text="Önizle";
            esyaOnayOzet.text=orsTeklifi.OnayOzeti(deneme,orsBilgisi.orsFarki);
            bool yeterli=orsTeklifi.Onaylanabilir;
            bildirim.text=yeterli?deneme.bilgi:
                orsTeklifi.Uyari(icerik.rows.Length,i=>icerik.rows[i].esyaId,i=>icerik.rows[i].ors);
            onay.GetComponent<Button>().interactable=yeterli;
            // Seçenekleri asıl satıra yazma. Vazgeçip tekrar açıldığında sarf seçilmemiş olur.
            bekleyen.Ac(new Secenek {esyaId=seciliEsya, uyari=esyaOnayOzet.text, komut=yeterli?deneme.komut:""});
        }

        Secenek SeciliParca()
        {
            if(seciliYuva<0 || seciliYuva>=YuvaSayisi || seciliEsya<=0) return null;
            int i=sayfa*YuvaSayisi+seciliYuva;
            if(i<0 || i>=icerik.rows.Length) return null;
            var satir=icerik.rows[i];
            return satir?.esyaId==seciliEsya?satir:null;
        }

        bool EsyaSecimiGuncel(Secenek s)
        {
            if(string.IsNullOrEmpty(icerik.esyaKaydi) || icerik.esyaKaydi!=kayitDurumu) return false;
            if(s.topluBedel!=null) return bolum=="canta" && toplu!=null && !topluListe.activeSelf &&
                toplu.AyniSecim(s.topluBedel) && s.komut==JsonUtility.ToJson(s.topluBedel.Komut);
            if(toplu!=null) return false;
            if(bolum=="sat") return s.ilanEsyaId>0 &&
                System.Array.Exists(icerik.rows,x=>x.hedef=="fiyat:"+s.ilanEsyaId);
            var satir=SeciliParca();
            if(satir==null) return false;
            if(bolum=="anvil")
                return s.esyaId==seciliEsya && orsKaydi==kayitDurumu && orsBilgisi?.id==seciliEsya &&
                    satir.ors==orsTeklifi && orsTeklifi?.Onaylanabilir==true && deneme!=null &&
                    orsTeklifi.Bul(deneme.muska,deneme.koz)==deneme && s.komut==deneme.komut;
            if(s.kaldirma!=Kaldirma.Yok)
                return s.esyaId==seciliEsya && !satir.takili &&
                    s.komut==(s.kaldirma==Kaldirma.Sat?satir.sat:satir.parcala);
            if(s.ilanEsyaId>0) return s.ilanEsyaId==seciliEsya && !string.IsNullOrEmpty(satir.ilan);
            return s.esyaId==seciliEsya && (satir.kusan || s.komut==satir.komut);
        }

        async Task<DunyaSonucu> EsyaIslemi(Secenek s,long an)
        {
            if(EsyaSecimiGuncel(s))
            {
                long id=ekran;
                var (yanit,guncel)=await dunya.EsyaGonder(id,oyuncu,icerik.esyaKaydi,s.komut,an,Tohum);
                if(kapandi || !dunya.Guncel(id)) return null;
                if(yanit!=null) return yanit;
                if(guncel==null) { KapatDefter(); await Listele(); return null; }
                kayitDurumu=guncel;
            }
            TopluKapat();
            if(await Getir(bolum,true,sayfa))
                bildirim.text="Kayıt veya seçim değişti. İşlem yapılmadı. Eşyayı yeniden kontrol et.";
            return null;
        }

        void Kaldir(bool sat)
        {
            if(!cantaAlan.activeSelf || bolum!="canta" || toplu!=null) return;
            var s=SeciliParca();
            if(s==null || s.takili) return;
            string komut=sat?s.sat:s.parcala;
            if(string.IsNullOrEmpty(komut)) return;
            if(!sat && s.parcalaBedeli==null) return;
            string islem=sat?"Sat":"Parçala";
            string bedel=sat?s.akce+" Akçe":s.parcalaBedeli.Onizleme();
            OnayIste(new Secenek { esyaId=s.esyaId, komut=komut, parcalaBedeli=s.parcalaBedeli, kaldirma=sat?Kaldirma.Sat:Kaldirma.Parcala,
                uyari=s.ad+" · #"+s.esyaId+"\n"+islem+" · +"+bedel+"\nBu işlem geri alınamaz." });
        }

        void TurSec(int tur)
        {
            if(!cantaAlan.activeSelf || bolum!="canta" || toplu!=null || tur==cantaSirasi.SeciliFiltre) return;
            esyaDokunusu.Iptal();
            cantaSirasi.FiltreSec(tur);
            Calistir(()=>Getir("canta",true,0));
        }

        void CantaSirala(bool filtre)
        {
            if(!cantaAlan.activeSelf || bolum!="canta") return;
            cantaSirasi.Degistir(filtre);
            Calistir(()=>Getir("canta",true,filtre?0:sayfa));
        }

        void CantaBosalt()
        {
            cantaAlan.SetActive(false);
            TopluKapat();
            cantaSirasi.Sifirla();
            cantaKahraman.texture=null;
            foreach(var r in esyaResim) r.texture=null;
            foreach(var d in simgeler.Values) if(d) Resources.UnloadAsset(d);
            simgeler.Clear();
        }

        void CantaDoldur()
        {
            cantaAlan.SetActive(true);
            tekAlan.SetActive(toplu==null);
            topluAlan.SetActive(toplu!=null);
            bool tekCanta=bolum=="canta" && toplu==null;
            cantaSeridi.SetActive(tekCanta);
            // Toplu seçim aynı 15 düğmeyi sağda kullanıyor. Tek eşya görünümünde
            // yalnız kapsayıcıları taşı, kimlikleri ve dokunma sırasını değiştirme.
            float kayma=tekCanta?.556f:0f;
            cantaKart.anchorMin=new Vector2(kayma,0);
            cantaKart.anchorMax=new Vector2(1+ kayma,1);
            izgara.anchorMin=new Vector2(tekCanta?-.455f:0,0);
            izgara.anchorMax=new Vector2(tekCanta?.545f:1,tekCanta?.75f:1);
            bool yonlendir=tekCanta && cantaSirasi.SilahYolu(icerik.rows.Length,icerik.step);
            silahYolu.SetActive(yonlendir);
            filtreyiAc.SetActive(tekCanta && !cantaSirasi.TumTurler && icerik.rows.Length==0);
            if(bolum=="canta" && toplu==null)
            {
                konu.text="";
                int son=Canta.SonSayfa(icerik.rows.Length);
                cantaBaslik.text="Çanta"+(son>0?" "+(sayfa+1)+"/"+(son+1):"")+"\n"+icerik.cantaYer;
                cantaPara.text=icerik.cantaBakiye;
                for(int i=0;i<turTuslari.Length;i++)
                {
                    bool secili=i==cantaSirasi.SeciliFiltre;
                    turTuslari[i].GetComponent<RawImage>().texture=secili?dugme[halk]:satir[halk];
                    turTuslari[i].GetComponentInChildren<Text>(true).color=secili?Altin:Color.white;
                }
                siraAdi.text="Sırala · "+cantaSirasi.SiraAdi;
                dip.text="";
                bildirim.text=yonlendir ? "İlk silahını Yemin Pazarı’nda Halvor’dan al." : icerik.cantaBilgi;
            }
            cantaKahraman.texture=null;
            int ilk=sayfa*YuvaSayisi;
            var kullanilan=new HashSet<string>();
            for(int i=0;i<YuvaSayisi;i++)
            {
                var s=ilk+i<icerik.rows.Length?icerik.rows[ilk+i]:null;
                yuvaTus[i].interactable=s!=null;
                Texture2D resim=null;
                if(s!=null && !string.IsNullOrEmpty(s.ikon))
                {
                    kullanilan.Add(s.ikon);
                    if(!simgeler.TryGetValue(s.ikon,out resim))
                        simgeler[s.ikon]=resim=Resources.Load<Texture2D>("KorantEsya/"+s.ikon);
                }
                artiEtiketi[i].text=tekCanta && s!=null && s.arti>0?"+"+s.arti:"";
                esyaResim[i].texture=resim;
                esyaResim[i].enabled=resim!=null;
                esyaDurum[i].text=s==null?"":resim==null?s.ad:s.takili?"Takılı":"";
            }
            foreach(var k in new List<string>(simgeler.Keys))
                if(!kullanilan.Contains(k))
                {
                    if(simgeler[k]) Resources.UnloadAsset(simgeler[k]);
                    simgeler.Remove(k);
                }
            if(toplu!=null) { TopluGoster(); return; }
            EsyaSec(Canta.Secim(icerik.rows.Length,sayfa,seciliEsya,i=>icerik.rows[i].esyaId));
        }

        void HucreIsareti(int i,Secenek esya,bool secili) =>
            esyaIsaret[i].Goster(okunurluk.Cizgi(esya?.derece??-1),secili,
                esya?.bagli==true,esya?.setParcasi==true,esya?.yanAdet??0);

        void EsyaSec(int n)
        {
            int ilk=sayfa*YuvaSayisi;
            var s=n>=0 && ilk+n<icerik.rows.Length?icerik.rows[ilk+n]:null;
            esyaDokunusu.Iptal();
            seciliYuva=n;
            seciliEsya=s?.esyaId??0;
            ilanTus.interactable=!string.IsNullOrEmpty(s?.ilan) || !string.IsNullOrEmpty(s?.ilanEngeli);
            esyaAd.text=s==null?(bolum=="canta"?"Eşya yok":"Çanta boş"):s.ad+" · #"+s.esyaId;
            var simge=s==null?null:esyaResim[n].texture;
            cantaKahraman.texture=simge;
            cantaKahraman.enabled=simge!=null;
            if(simge) cantaKahraman.GetComponent<AspectRatioFitter>().aspectRatio=(float)simge.width/simge.height;
            esyaBilgi.text=s==null?"":s.nadirlik+" · "+(s.etkisiz?"Etkisiz":s.takili?"Kuşanıldı":"Boşta")+
                (s.gerek>0?" · Sv. "+s.gerek:"")+(s.bagli?" · Bağlı":"");
            kartNitelik.text=s==null?"":!string.IsNullOrEmpty(s.ozetYan)?s.ozetYan:
                !string.IsNullOrEmpty(s.setAdi)?s.setAdi+" seti":s.akce>0?s.akce+" Akçe":"";
            bool sat=bolum=="canta" && !string.IsNullOrEmpty(s?.sat);
            bool parcala=bolum=="canta" && !string.IsNullOrEmpty(s?.parcala);
            ayrintiTus.SetActive(s!=null);
            ayrintiTus.GetComponentInChildren<Text>(true).text=bolum=="anvil"?"Önizle":"Ayrıntı";
            deneTus.SetActive(bolum=="canta" && s!=null);
            ((RectTransform)ayrintiTus.transform).anchorMax=new Vector2(bolum=="canta" ? .165f:.435f,.29f+Canta.IslemBoy);
            orsTus.SetActive(bolum=="canta" && s!=null);
            satTus.SetActive(sat);
            parcalaTus.SetActive(parcala);
            var rect=(RectTransform)esyaIslem.transform;
            rect.anchorMin=new Vector2(sat||parcala?0:.035f,.018f);
            rect.anchorMax=new Vector2(sat||parcala ? .145f : .405f,.018f+Canta.IslemBoy);
            esyaIslem.SetActive(s!=null);
            esyaIslem.GetComponentInChildren<Text>(true).text=s?.etiket??"";
            esyaIslem.GetComponent<Button>().interactable=!string.IsNullOrEmpty(s?.komut);
            for(int i=0;i<YuvaSayisi;i++)
            {
                var hucre=ilk+i<icerik.rows.Length?icerik.rows[ilk+i]:null;
                bool secili=s!=null && n==i;
                yuvaTus[i].targetGraphic.color=secili?new Color(.56f,.39f,.13f):
                    hucre?.takili==true?new Color(.08f,.28f,.22f):new Color(.04f,.05f,.075f);
                HucreIsareti(i,hucre,secili);
            }
        }
    }
}
