using Korant.Motor;
using System;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        enum Kaldirma { Yok, Sat, Parcala }
        [Serializable] class KomutAdi { public string type,mode; public int n; public bool charm,ember; }
        [Serializable] class AvSonucu { public bool win,done; public int akce,xp,levels; public string via; }
        [Serializable] class DukkanSonucu { public int n,price,have,akce,ore,left; }
        [Serializable] class MekanSonucu { public int energy,up,lv,xp,cost,price; public string active; }
        [Serializable] class BasvuruSonucu { public bool gone; }
        [Serializable] class Secenek
        {
            public string ikon,sat,parcala,yuz,kenar,ilan,ilanEngeli;
            public TopluParca coklu;
            [NonSerialized] public TopluBedel topluBedel;
            public OrsTeklifi ors;
            public Hikaye hikaye;
            public int esyaId,gerek,akce,derece,yanAdet,arti;
            public string ozetYan,setAdi;
            public bool bagli,setParcasi;
            public string nadirlik;
            public ParcalaTeklifi parcalaBedeli;
            public bool takili,etkisiz,kusan,benimSiram;
            public float ilerleme;
            public long son;
            public string ad,etiket,komut,hedef,uyari,metin,gorev;
            [NonSerialized] public Kaldirma kaldirma;
            [NonSerialized] public int ilanEsyaId;
            [NonSerialized] public bool taslak;
        }
        [Serializable] class Sayfa
        {
            [NonSerialized] public string esyaKaydi;
            public ZaferPanosu zafer;
            public bool cantaHepsi;
            public int ogreticiEsya;
            public DiyarBolgesi[] bolgeler;
            public int vurusMs,okunmamis;
            public Avci avci;
            public Karsilasma vs;
            public ArmaVerisi arma;
            public long yenile;
            public SehirBilgisi hud;
            public string baslik,step,ozet,sayac,cantaYer,cantaBakiye,cantaBilgi;
            public Secenek[] rows;
        }
        GameObject savasYolu, defter, geriTus, sonrakiTus, onay, rehberTus;
        Text konu, dip, bildirim;
        readonly GameObject[] satirTus=new GameObject[DefterDuzeni.EnCok];
        readonly Text[] satirMetin=new Text[DefterDuzeni.EnCok];
        readonly Button[] beceriBilgiTus=new Button[DefterDuzeni.EnCok];
        Secenek okunanBeceri;
        string kayitDurumu, bolum, donemBasligi;
        long gosterilenSaniye;
        int sayfa;
        Sayfa icerik;
        string secilenGorev;
        readonly TekOnay<Secenek> bekleyen=new TekOnay<Secenek>();
        [Serializable] class EsyaSonucu { public int akce,toz; public int[] tas; }
        GameObject vazgec;
        readonly System.Collections.Generic.Stack<(string key,int ilk)> gecmis=new System.Collections.Generic.Stack<(string,int)>();
        RawImage zemin;
        GameObject ust;
        Text uyari;

        public Texture2D[] yolSimgeleri;
        public Sprite[] kabuk;
        Image dis, kemer;
        GameObject yollar;
        readonly Text[] yolAdlari = new Text[4];
        readonly RawImage[] yolResimleri = new RawImage[4];
        readonly string[] yolKodlari = {"sefer","kesif","zindan","arena"};

        void KabukKur(RectTransform p)
        {
            if(kabuk == null || kabuk.Length != 4 || Array.Exists(kabuk, parca => !parca))
                throw new InvalidOperationException("Yerel pencere atlası eksik. Yerel karakter sahnesini yeniden kurun.");
            dis=Alan(p,"Çerçeve",0,0,1,1).gameObject.AddComponent<Image>();
            kemer=Alan(p,"Başlık",.018f,.831f,.964f,.148f).gameObject.AddComponent<Image>();
            dis.type=kemer.type=Image.Type.Sliced;
            dis.pixelsPerUnitMultiplier=2.5f;
            kemer.pixelsPerUnitMultiplier=2f;
            dis.fillCenter=false;
            dis.raycastTarget=kemer.raycastTarget=false;
            // Üstteki arma ve iki uçtaki yaldızlar görünür kalsın, yazı düz bir zeminde okunsun.
            var levha=Alan(p,"Başlık levhası",.13f,.836f,.73f,.094f);
            var koyu=levha.gameObject.AddComponent<Image>();
            koyu.color=new Color(.035f,.047f,.085f,.97f);
            koyu.raycastTarget=false;
            foreach(float y in new[]{0f,.966f})
            {
                var cizgi=Alan(levha,"Pirinç",0,y,1,.034f).gameObject.AddComponent<Image>();
                cizgi.color=new Color(.64f,.45f,.21f,.9f);
                cizgi.raycastTarget=false;
            }
            yollar=Alan(p,"Yollar",.035f,.225f,.93f,.55f).gameObject;
            for(int i=0;i<4;i++)
            {
                int n=i;
                var kart=Alan(yollar.transform,yolKodlari[i],.252f*i,0,.244f,1);
                var fon=kart.gameObject.AddComponent<Image>();
                fon.color=new Color(.04f,.055f,.08f,.93f);
                var kenar=Alan(kart,"Kenar",0,0,1,1).gameObject.AddComponent<Image>();
                kenar.type=Image.Type.Sliced;
                kenar.pixelsPerUnitMultiplier=4f;
                kenar.fillCenter=false;
                kenar.raycastTarget=false;
                void Boya() => kenar.sprite=kabuk[halk];
                Boya();
                yenile.Add(Boya);
                var simge=Alan(kart,"Simge",.1f,.29f,.8f,.6f);
                var oran=simge.gameObject.AddComponent<AspectRatioFitter>();
                oran.aspectMode=AspectRatioFitter.AspectMode.FitInParent;
                oran.aspectRatio=1;
                var resim=Alan(simge,"Arma",.15f,.23f,.7f,.7f).gameObject.AddComponent<RawImage>();
                resim.raycastTarget=false;
                yolResimleri[i]=resim;
                yolAdlari[i]=Yazi(kart,"",.045f,.075f,.91f,.18f,28,true);
                var tus=kart.gameObject.AddComponent<Button>();
                tus.targetGraphic=fon;
                tus.onClick.AddListener(()=>Calistir(()=>SatirSec(n)));
            }
        }

        int listeAdedi=DefterDuzeni.EnCok;

        void DonusuSakla() => gecmis.Push((bolum,sayfa*DefterDuzeni.Kapasite(bolum,listeAdedi)));

        void SatirlariYerlestir()
        {
            int yeni=DefterDuzeni.Adet(guvenli.height);
            if(yeni==listeAdedi) return;
            int ilk=sayfa*DefterDuzeni.Kapasite(bolum,listeAdedi);
            if(bolum=="skills" && okunanBeceri!=null && icerik!=null)
            {
                int sira=Array.IndexOf(icerik.rows,okunanBeceri);
                if(sira>=ilk && sira<ilk+listeAdedi) ilk=sira;
            }
            if(icerik!=null && (secilenGorev!=null || ToplulukSorgusu.Siralama(bolum)))
            {
                int i=Array.FindIndex(icerik.rows,s=>secilenGorev==null?s.benimSiram:s.gorev==secilenGorev);
                if(i>=ilk && i<ilk+listeAdedi) ilk=i;
            }
            listeAdedi=yeni;
            sayfa=DefterDuzeni.Sayfa(bolum,ilk,yeni);
            for(int i=0;i<yeni;i++)
            {
                var (y,h)=DefterDuzeni.Satir(i,yeni);
                void Tasi(RectTransform t)
                {
                    t.anchorMin=new Vector2(t.anchorMin.x,y);
                    t.anchorMax=new Vector2(t.anchorMax.x,y+h);
                }
                Tasi(satirMetin[i].rectTransform);
                Tasi((RectTransform)satirTus[i].transform);
            }
        }

        void DefterKur()
        {
            SehirKur(harita.transform);
            defter=Alan(diyar.transform,"Defter",0,0,1,1).gameObject;
            BosTus(defter.transform,KapatDefter);
            var p=Alan(defter.transform,"İşlemler",.15f,.075f,.70f,.85f);
            zemin=p.gameObject.AddComponent<RawImage>();
            zemin.texture=panel;
            KabukKur(p);
            SehirMenusuKur(p);
            PortreKur(p);
            KitapKur(p);
            CantaKur(p);
            AyrintiKur(p);
            DonanimKur(p);
            KarsilasmaKur(p);
            ZaferKur(p);
            DestanKur(p);
            ArmaKur(p);
            ust=EsyaTusu(p,"‹",.035f,.83f,Canta.GeriEn,Canta.GezintiBoy,DefterGeri);
            uyari=Yazi(p,"",.085f,.48f,.83f,.29f,26);
            konu=Yazi(p,"",.14f,.837f,.71f,.092f,30,true);
            konu.alignment=TextAnchor.MiddleCenter;
            EsyaTusu(p,"×",.862f,.83f,.10f,Canta.GezintiBoy,KapatDefter);
            for(int j=0;j<satirTus.Length;j++)
            {
                int n=j;
                var (y,h)=DefterDuzeni.Satir(n,listeAdedi);
                satirMetin[j]=Yazi(p,"",.055f,y,.61f,h,24);
                satirMetin[j].alignment=TextAnchor.MiddleLeft;
                var bilgi=satirMetin[j].gameObject.AddComponent<Button>();
                bilgi.targetGraphic=satirMetin[j];
                bilgi.onClick.AddListener(()=>BeceriOku(n));
                bilgi.enabled=false;
                beceriBilgiTus[j]=bilgi;
                satirTus[j]=Tus(p,"İşlem",.681f,y,DefterDuzeni.TusEn,h,()=>Calistir(()=>SatirSec(n)));
            }
            geriTus=EsyaTusu(p,"‹",.045f,.03f,.11f,Canta.GezintiBoy,()=>SayfaCevir(-1));
            sonrakiTus=EsyaTusu(p,"›",.845f,.03f,.11f,Canta.GezintiBoy,()=>SayfaCevir(1));
            dip=Yazi(p,"",.16f,.04f,.68f,.09f,20);
            bildirim=Yazi(p,"",.16f,.128f,.68f,.095f,21);
            onay=EsyaTusu(p,"Onayla",.67f,.28f,.28f,Canta.GezintiBoy,()=>Calistir(OnayUygula));
            vazgec=EsyaTusu(p,"Vazgeç",.05f,.28f,.28f,Canta.GezintiBoy,DefterGeri);
            EsyaOnayKur(p);
            Ekler(p);
            DiyarHaritasiKur();
            YeminKur();
            defter.SetActive(false);
        }
        void KapatDefter()
        {
            okunanBeceri=null;
            YeminKapat();
            ZaferKapat();
            if(atis!=null) { Calistir(()=>Topla(false)); return; }
            DonanimKapat();
            klanArama.Kapat();
            pazarArama.Kapat();
            otagVerisi=null;
            if(defter.activeSelf)
            {
                ses.Ziyaret.Cik(YerelSes.An);
                ses.Oynat("ui.close");
                KentSesi();
                if(DefterDuzeni.Destan(bolum)) DestanMuzigi(false);
            }
            DestanKapat();
            KarsilasmaKapat();
            arma=null;
            armaAlan.SetActive(false);
            AyrintiKapat();
            PortreBosalt();
            CantaBosalt();
            EsyaOnayKapat();
            seciliEsya=0;
            gecmis.Clear();
            bekleyen.Vazgec();
            bool kutlama=defter.activeSelf && bolum=="kutlama";
            defter.SetActive(false);
            diyarPano.gameObject.SetActive(false);
            zemin.gameObject.SetActive(true);
            if(kutlama && savasYolu.activeInHierarchy) savasYolu.GetComponent<Button>().Select();
        }
        void DefterGeri()
        {
            if(toren.Acik) { YeminIptal(); return; }
            if(atis!=null) { Calistir(()=>Topla(false)); return; }
            if(ayrinti!=null && ayrinti==orsBilgisi) { OrsSecimineDon(); return; }
            if(donanim!=null && kusanma!=null) { KusanmaSecimineDon(); return; }
            if(donanim!=null && bolum=="canta") { Calistir(DenemedenCantaya); return; }
            if(topluListe.activeSelf) { TopluOnayaDon(); return; }
            if(donanim!=null || ayrinti!=null || bekleyen.Bekliyor || yaz.activeSelf || okuma.activeSelf) { Doldur(); return; }
            if(toplu!=null) { TopluKapat(); Doldur(); return; }
            if(bolum=="ilan" && pazarArama.AltSayfa) { Calistir(()=>PazarSuz("pazar:liste")); return; }
            if(gecmis.Count==0) { KapatDefter(); return; }
            Calistir(async ()=>{
                var once=gecmis.Peek();
                if(await Getir(once.key,false,DefterDuzeni.Sayfa(once.key,once.ilk,listeAdedi))) { gecmis.Pop(); ust.SetActive(gecmis.Count>0); }
            });
        }
        void Ac(string k) => Calistir(async ()=>{ gecmis.Clear(); await Getir(k); });
        async Task<bool> Getir(string k,bool tazele=false,int no=0,string ek="{}",long kaynakAni=0,bool rakiplerHazir=false,string gorev=null,int hedefEsya=0)
        {
            long sorguAni=kaynakAni>0?kaynakAni:Simdi;
            if(!tazele && !Ansiklopedi.Kartlar(k))
            {
                bool say=k=="sandik" && !oyunSuresi.Durdu;
                if(say) oyunSuresi.Bildirildi(oyuncu,sorguAni);
                var g=await dunya.Gonder(ekran,oyuncu,say?OyunSuresi.Komut:"{\"type\":\"ping\"}",sorguAni,Tohum);
                if(!Basarili(g)) return false;
                kayitDurumu=g.DurumJson;
            }
            if(k=="klan" || k=="uyeler" || k.StartsWith("k_",StringComparison.Ordinal))
            {
                // Giriş eşitlemesi başvuruyu kabul etmiş veya eski üyeliği temizlemiş olabilir.
                var yol=ToplulukSorgusu.KlanYolu(k,!string.IsNullOrEmpty(JsonUtility.FromJson<Oyuncu>(kayitDurumu).clan));
                if(yol!=k) { k=yol; no=0; }
            }
            string komut;
            try { komut=Ansiklopedi.Sorgu(k)??Sefer.Sorgu(k)??ToplulukSorgusu.Oku(k); }
            catch(ArgumentException hata) { bildirim.text=hata.Message; return false; }
            // Yenileme ve rövanş seçimi güncel rakipleri zaten döndürür.
            if(komut!=null && !(k=="arena" && rakiplerHazir))
            {
                sorguAni=Simdi;
                var veri=k=="nobet" ? await dunya.NobetOku(ekran,oyuncu,sorguAni,Tohum)
                    : ToplulukSorgusu.Otag(k) ? await dunya.OtagOku(ekran,oyuncu,k,sorguAni,Tohum)
                    : await dunya.Gonder(ekran,oyuncu,komut,sorguAni,Tohum);
                if(kapandi || !dunya.Guncel(veri)) return false;
                if(!veri.Tamam)
                {
                    string hata=veri.Mesaj??"Bu işlem şu anda kullanılamıyor.";
                    if(defter.activeSelf)
                    {
                        Doldur();
                        if(diyarPano.gameObject.activeSelf) diyarBaslik.text=hata;
                        else bildirim.text=hata;
                    }
                    else durum.text=hata;
                    return false;
                }
                kayitDurumu=veri.DurumJson;
                ek=veri.SonucJson;
            }
            if(k=="profil")
            {
                long once=ekran;
                await PayeOku();
                if(kapandi || !dunya.Guncel(once)) return false;
            }
            if(k=="ansiklopedi") kitapAra.ara="";
            if(k.StartsWith("yaratiklar:",StringComparison.Ordinal)) ek=JsonUtility.ToJson(kitapAra);
            if(k=="canta") ek=cantaSirasi.Sorgu(bolum=="anvil"?seciliEsya:0);
            if(k=="cihazBildirim") ek=CihazBilgisi();
            if(k=="canli")
                ek=PlayerPrefs.GetInt(YerelSavas.UzunSureAnahtari,0)==1?"{\"uzun\":true}":"{}";
            if(k=="sefer" || k=="diyarHarita")
                ek=JsonUtility.ToJson(new DiyarSorgu{kademe=PlayerPrefs.GetInt(ZorlukAnahtari(),0),harita=k=="diyarHarita"?ek:null});
            if(k=="klan")
            {
                klanArama.Liste=ek;
                ek=JsonUtility.ToJson(klanArama.Veri());
            }
            else if(!k.StartsWith("klanKart:",StringComparison.Ordinal)) klanArama.Kapat();
            if(k=="ilan")
            {
                pazarArama.Yenile(ek);
                ek=JsonUtility.ToJson(pazarArama.Veri);
            }
            else pazarArama.Kapat();
            long istek=ekran;
            string menuKaydi=kayitDurumu;
            var json=await dunya.Menu(istek,menuKaydi,k,sorguAni,ek);
            if(kapandi || !dunya.Guncel(istek)) return false;
            var yeniSayfa=JsonUtility.FromJson<Sayfa>(json);
            if(hedefEsya>0)
            {
                if(k=="anvil" && (bolum!="canta" || SeciliParca()?.esyaId!=hedefEsya ||
                    icerik.esyaKaydi!=menuKaydi || kayitDurumu!=menuKaydi))
                {
                    bildirim.text="Çanta değişti. Eşyayı yeniden seç.";
                    return false;
                }
                no=Canta.TekilEsyaSayfasi(yeniSayfa.rows.Length,hedefEsya,i=>yeniSayfa.rows[i].esyaId);
                if(no<0)
                {
                    if(k=="anvil") bildirim.text="Bu eşya Örs listesinde doğrulanamadı.";
                    else durum.text="Bu ganimet çantada doğrulanamadı.";
                    return false;
                }
                if(k=="anvil") DonusuSakla();
            }
            TopluKapat();
            icerik=yeniSayfa;
            if(k is "canta" or "anvil" or "sat") icerik.esyaKaydi=menuKaydi;
            secilenGorev=null;
            if(!string.IsNullOrEmpty(gorev))
            {
                int hedefSayfa=DefterDuzeni.GorevSayfasi(k,gorev,listeAdedi,icerik.rows.Length,i=>icerik.rows[i].gorev);
                if(hedefSayfa>=0) { secilenGorev=gorev; no=hedefSayfa; }
            }
            otagVerisi=ToplulukSorgusu.OtagSayfasi(k)?ek:null;
            SehirGuncelle(icerik.hud);
            if(k=="canta" && icerik.cantaHepsi) cantaSirasi.Hepsi();
            if(hedefEsya>0) seciliEsya=hedefEsya;
            else if(k=="anvil")
            {
                int secim=bolum=="canta" || bolum=="anvil"?seciliEsya:0;
                (seciliEsya,no)=Canta.OrsSecimi(icerik.rows.Length,secim,
                    i=>icerik.rows[i].esyaId,i=>icerik.rows[i].ors);
            }
            else if(k=="canta" && seciliEsya==0 && icerik.ogreticiEsya>0)
            {
                seciliEsya=icerik.ogreticiEsya;
                no=Canta.EsyaSayfasi(icerik.rows.Length,no,seciliEsya,i=>icerik.rows[i].esyaId);
            }
            else if(k=="canta" && (bolum=="canta" || bolum=="anvil"))
                no=Canta.EsyaSayfasi(icerik.rows.Length,no,seciliEsya,i=>icerik.rows[i].esyaId);
            else seciliEsya=0;
            if(k=="ilan") no=pazarArama.Sayfa(icerik.rows.Length,listeAdedi,no,i=>icerik.rows[i].hedef);
            if(DefterDuzeni.Destan(k)!=(defter.activeSelf && DefterDuzeni.Destan(bolum)))
                DestanMuzigi(DefterDuzeni.Destan(k));
            bolum=k;
            ZorlukSakla(k);
            sayfa=no;
            pencere.SetActive(false);
            if(!defter.activeSelf) ses.Oynat("ui.open");
            ses.Ziyaret.Gir(halk==1,k,YerelSes.An);
            KentSesi(k);
            defter.SetActive(true);
            defter.transform.SetAsLastSibling();
            rehberTus.SetActive(!string.IsNullOrEmpty(icerik.step));
            zemin.color=halk==0?new Color(.55f,.69f,.94f):new Color(.79f,.56f,.63f);
            Doldur();
            var okuKomutu=ToplulukSorgusu.Okundu(k,icerik.okunmamis);
            if(okuKomutu!=null)
            {
                // İlk açılıştaki Yeni işaretleri kalır. Liste alınırken kullanılan zamanın ötesine geçme.
                var okundu=await dunya.Gonder(istek,oyuncu,okuKomutu,sorguAni,Tohum);
                if(kapandi || !dunya.Guncel(okundu)) return false;
                if(okundu.Tamam) kayitDurumu=okundu.DurumJson;
                else bildirim.text="Okundu bilgisi kaydedilemedi.";
            }
            return true;
        }
        long IlanSonu => bolum=="ilan" && pazarArama.Veri.ayrinti && icerik?.rows?.Length>0 ? icerik.rows[0].son : 0;
        bool DonemBitti(long an) => (atis==null && DonemSaati.Doldu(icerik?.yenile??0,an)) ||
            DonemSaati.Doldu(IlanSonu,an);

        void DonemSayaci(long an)
        {
            if(donanim!=null || ayrinti!=null || yaz.activeSelf || olta.activeSelf) return;
            long bitis=IlanSonu;
            long sn=DonemSaati.Saniye(bitis>0?bitis:icerik.yenile,an);
            if(sn==gosterilenSaniye) return;
            gosterilenSaniye=sn;
            if(bolum=="zaferAniti") { ZaferSaati(an); return; }
            if(bolum=="diyarHarita") diyarSure.text="Hafta bitimi · "+DonemSaati.Kalan(sn);
            if(bolum=="sandik") SandikSuresi(an);
            konu.text=donemBasligi+" · "+(bitis>0?"Kalan":icerik.sayac)+" "+DonemSaati.Kalan(sn);
        }

        async Task DonemYenile()
        {
            // Eski onayı yeni dönemin harcamasına taşıma.
            bekleyen.Vazgec();
            long once=ekran;
            // Sezon kapanışında salt okunur sıralamadan önce oyuncunun haftasını ve ödül postasını işle.
            bool saltOku=!bolum.StartsWith("sezon",StringComparison.Ordinal) && ToplulukSorgusu.Oku(bolum)!=null;
            if(await Getir(bolum,saltOku,sayfa))
                bildirim.text=bolum switch {
                    "bakim"=>"Bakım süresi doldu.",
                    "yakutKarti"=>"Kartın ve günlük hakkın güncellendi.",
                    "mine"=>"Maden üretimi güncellendi.",
                    "hava" or "havaTakvim"=>"Yeni hava dilimi başladı.",
                    "halkYarisi"=>"Büyük Sefer durumu güncellendi.",
                    "zaferAniti"=>"Zafer Anıtı güncellendi.",
                    "rift" or "riftKurallar"=>"Gök Yarığı güncellendi.",
                    "kule"=>"Kül Kulesi güncellendi.",
                    "seal" or "sealKurallar"=>"Mühürlü Oda güncellendi.",
                    "yerAlti" or "ocakDuzen" or "ocakKatlar"=>"Yeraltı Ocağı güncellendi.",
                    "monument" or "anitSampiyon" or "anitLider" or "anitKrallar" or "yeminBilgi"=>"Taş Yemini güncellendi.",
                    string yol when ToplulukSorgusu.Siralama(yol)=>"Yeni sıralama dönemi başladı.",
                    "merchant" or "iksir"=>"Günlük stok yenilendi.",
                    string yol when yol.StartsWith("tezgah:",StringComparison.Ordinal)=>"Tezgâh yenilendi. Ürünleri ve fiyatları kontrol et.",
                    "han"=>"İçecek etkisini ve çorba hakkını kontrol et.",
                    "karaborsa"=>"Raf yenilendi. Yeni ürünleri ve fiyatları kontrol et.",
                    string yol when yol=="ahir" || yol.StartsWith("ahir:",StringComparison.Ordinal)=>"Günlük besleme hakkın yenilendi.",
                    "kesif"=>"Keşif bilgileri güncellendi.",
                    "hizliAv"=>"Av ve bekleme bilgileri güncellendi.",
                    "gunluk" or "gorevOzet" or "quests" or "weekly" or "monthly"=>"Görevler ve ödüller yenilendi.",
                    "wheel"=>"Günlük ücretsiz çevirme hakkın yenilendi.",
                    "anvil"=>"Hava güncellendi. Güçlendirme şansını yeniden kontrol et.",
                    "nobet"=>"Nöbet bilgileri güncellendi.",
                    "akin" or "akinSira"=>"Akın saati ve sıralaması güncellendi.",
                    "canli"=>"Canlı Meydan saati ve haklar güncellendi.",
                    "arena"=>"Liste bedelini ve haklarını kontrol et.",
                    "k_tesis"=>"Tesis bilgileri güncellendi.",
                    "pazar" or "ilan" or "benim"=>"Pazar bilgileri yenilendi.",
                    "otag" or "hazine" or "ulufe"=>"Hazine ve yetkiler yenilendi.",
                    "hisar"=>"Kuşatma bilgileri güncellendi.",
                    "k_av"=>"Av ve kuşatma hakları güncellendi.",
                    "k_avSec" or "k_avSira" or "k_avSon"=>"Yeni av günü başladı.",
                    _=>"Dönem yenilendi. Güncel haklarını kontrol et."
                };
            else if(!kapandi && dunya.Guncel(once))
            {
                durum.text=bildirim.text;
                KapatDefter();
            }
        }
        void BeceriTuslariniKapat()
        {
            for(int i=0;i<beceriBilgiTus.Length;i++)
            {
                beceriBilgiTus[i].enabled=false;
                satirMetin[i].raycastTarget=false;
            }
        }

        void BeceriOku(int i)
        {
            if(mesgul || kapandi || bolum!="skills" || !defter.activeSelf || okuma.activeSelf ||
                i<0 || i>=listeAdedi || !beceriBilgiTus[i].enabled) return;
            int no=sayfa*listeAdedi+i;
            if(no>=icerik.rows.Length || string.IsNullOrEmpty(icerik.rows[no].metin)) return;
            okunanBeceri=icerik.rows[no];
            MesajOku(new Secenek{ad=okunanBeceri.metin,hedef="oku:"});
        }

        void Doldur()
        {
            BeceriTuslariniKapat();
            YeminKapat();
            if(bolum!="zaferAniti") ZaferKapat();
            diyarPano.gameObject.SetActive(false);
            zemin.gameObject.SetActive(true);
            armaAlan.SetActive(false);
            if(bolum!="k_arma") arma=null;
            DonanimKapat();
            AyrintiKapat();
            KarsilasmaKapat(icerik.avci?.izler?.Length==6);
            PortreBosalt();
            sandikSayaci=null;
            sandikHedefi=0;
            DefterBoyutu();
            SatirlariYerlestir();
            okunanBeceri=null;
            dis.sprite=kabuk[halk];
            kemer.sprite=kabuk[halk+2];
            yollar.SetActive(false);
            sehirMenusu.SetActive(false);
            bekleyen.Vazgec();
            EsyaOnayKapat();
            onay.SetActive(false);
            vazgec.SetActive(false);
            yaz.SetActive(false);
            okuma.SetActive(false);
            mesajMetni.text="";
            uyari.text="";
            ust.SetActive(gecmis.Count>0);
            string bas=bolum switch {
                "canta"=>"Eşya Çantası","anvil"=>"Büyük Örs","iksir"=>"İksirci Maelis",
                "mine"=>"Maden","merchant"=>"Tüccar Halvor","c_silah"=>"Tezgâhlar",
                "quests"=>"Günlük Görevler","skills"=>"Yetenekler","wheel"=>"Kader Çarkı",_=>"Öğretici"
            };
            if(!string.IsNullOrEmpty(icerik.baslik)) bas=icerik.baslik;
            bool esyalar=bolum=="canta" || bolum=="anvil";
            if(!esyalar) CantaBosalt();
            bool kent=bolum=="sehirMenu" && SehirMenusuDoldur();
            bool profil=ProfilPortresi.Kartlar(bolum);
            int adet=DefterDuzeni.Kapasite(bolum,listeAdedi);
            int son=kent?0:DefterDuzeni.SonSayfa(icerik.rows.Length,adet);
            sayfa=Mathf.Clamp(sayfa,0,son);
            konu.text=bas+(son>0?"   "+(sayfa+1)+" / "+(son+1):"");
            if(icerik.yenile>0)
            {
                donemBasligi=konu.text;
                gosterilenSaniye=-1;
                DonemSayaci(Simdi);
            }
            dip.text=icerik.ozet;
            bildirim.text=icerik.rows.Length==0?"Gösterilecek kayıt yok.":"";
            if(bolum=="zaferAniti") { ZaferYaz(); return; }
            if(KitapGoster() || DestanGoster()) return;
            if(DiyarHaritasiGoster()) { zemin.gameObject.SetActive(false); return; }
            if(bolum=="k_arma" && icerik.arma!=null) { ArmaGoster(); return; }
            if(icerik.avci?.izler?.Length==6) { AvciGoster(icerik.avci); return; }
            if(icerik.vs!=null && !string.IsNullOrEmpty(icerik.vs.kimlik))
            {
                KarsilasmaGoster(icerik.vs);
                return;
            }
            if(bolum=="yol" && icerik.rows.Length==4)
            {
                bool uygun=true;
                for(int i=0;i<4;i++)
                {
                    var sec=icerik.rows[i];
                    int kod=Array.IndexOf(yolKodlari,sec.hedef);
                    if(kod<0) { uygun=false; break; }
                    yolResimleri[i].texture=yolSimgeleri[kod];
                    yolAdlari[i].text=sec.ad;
                }
                if(uygun)
                {
                    foreach(var t in satirMetin) t.text="";
                    foreach(var b in satirTus) b.SetActive(false);
                    geriTus.SetActive(false);
                    sonrakiTus.SetActive(false);
                    yollar.SetActive(true);
                    return;
                }
            }
            geriTus.SetActive(sayfa>0);
            sonrakiTus.SetActive(sayfa<son);
            if(esyalar || kent || profil)
            {
                foreach(var t in satirMetin) t.text="";
                foreach(var b in satirTus) b.SetActive(false);
                if(esyalar) CantaDoldur();
                if(profil) PortreDoldur();
                return;
            }
            for(int i=0;i<satirTus.Length;i++)
            {
                int index=sayfa*listeAdedi+i;
                var s=i<listeAdedi && index<icerik.rows.Length?icerik.rows[index]:null;
                string ad=s?.ad??"";
                if(s?.hedef?.StartsWith("oku:")==true)
                {
                    if(bolum=="haberler") ad=ad.Split('\n')[0];
                    if(ad.Length>32) ad=ad.Substring(0,char.IsHighSurrogate(ad[30])?30:31)+"…";
                }
                bool beceri=bolum=="skills" && !string.IsNullOrEmpty(s?.metin);
                if(beceri)
                {
                    satirMetin[i].raycastTarget=true;
                    beceriBilgiTus[i].enabled=true;
                    bildirim.text="Ayrıntı için yetenek adına dokun.";
                }
                bool odak=beceri || s?.benimSiram==true || (secilenGorev!=null && s?.gorev==secilenGorev);
                satirMetin[i].color=odak?Altin:Color.white;
                satirMetin[i].text=odak?"› "+ad:ad;
                satirTus[i].SetActive(!string.IsNullOrEmpty(s?.etiket));
                if(!satirTus[i].activeSelf) continue;
                var yazi=satirTus[i].GetComponentInChildren<Text>();
                yazi.text=s.etiket;
                if(bolum=="sandik" && s.son>0)
                {
                    sandikHedefi=s.son;
                    sandikSayaci=yazi;
                    SandikSuresi(Simdi);
                }
                satirTus[i].GetComponent<Button>().interactable=!string.IsNullOrEmpty(s.komut)||!string.IsNullOrEmpty(s.hedef);
            }
        }
        async Task SatirSec(int i)
        {
            int adet=DefterDuzeni.Kapasite(bolum,listeAdedi);
            if(i<0 || sayfa*adet+i>=icerik.rows.Length) return;
            var s=icerik.rows[sayfa*adet+i];
            if((Sefer.ZindanKarti(bolum) || bolum is "riftKurallar" or "sealKurallar" or "yerAlti" or "ocakDuzen" or "ocakKatlar" or "zaferAniti" or "monument" or "anitSampiyon" or "anitLider" or "anitKrallar" or "yeminBilgi" or "gunluk" or "gorevOzet" or "quests" or "weekly" or "monthly" or "han" or "karaborsa" or "ahir" or "mine" or "merchant" or "iksir" or "wheel" or "kesif" or "hizliAv" ||
                bolum.StartsWith("ocakDizi:",StringComparison.Ordinal) || bolum.StartsWith("ocakKat:",StringComparison.Ordinal) ||
                bolum.StartsWith("ahir:",StringComparison.Ordinal) || bolum.StartsWith("tezgah:",StringComparison.Ordinal)) &&
                DonemBitti(Simdi)) { await DonemYenile(); return; }
            if(ToplulukSorgusu.Siralama(bolum))
            {
                if(DonemBitti(Simdi)) { await DonemYenile(); return; }
                if(s.hedef=="siramiBul")
                {
                    int kendi=Array.FindIndex(icerik.rows,x=>x.benimSiram);
                    if(kendi>=0) { sayfa=DefterDuzeni.Sayfa(bolum,kendi,listeAdedi); Doldur(); }
                    return;
                }
            }
            if(bolum.StartsWith("siraSec:",StringComparison.Ordinal) && ToplulukSorgusu.Siralama(s.hedef))
            {
                // Aynı panonun filtrelerini değiştirirken eski listeleri geri yığınına ekleme.
                if(await Getir(s.hedef,true) && gecmis.Count>0 && ToplulukSorgusu.Siralama(gecmis.Peek().key))
                {
                    gecmis.Pop();
                    ust.SetActive(gecmis.Count>0);
                }
                return;
            }
            if(bolum=="tezgah:taki" && s.hedef=="takiIlan")
            {
                pazarArama.Kapat();
                pazarArama.Sec("pazar:tur:jewel");
                await HedefAc("ilan");
                return;
            }
            if(bolum.StartsWith("tuccarSat:",StringComparison.Ordinal) && s.hedef?.StartsWith("tuccarSat:",StringComparison.Ordinal)==true)
            {
                // Seçim, aynı ekranın durumudur. Her dokunuş geri yığınına yeni bir sayfa eklemez.
                await Getir(s.hedef,true,sayfa);
                return;
            }
            if(bolum.StartsWith("tezgah:",StringComparison.Ordinal) && s.hedef?.StartsWith("tezgah:",StringComparison.Ordinal)==true)
            {
                await Getir(s.hedef,true,0);
                return;
            }
            if(bolum=="ilan" && s.hedef?.StartsWith("pazar:",StringComparison.Ordinal)==true)
            {
                if(s.son>0 && Simdi>=s.son) { await DonemYenile(); return; }
                await PazarSuz(s.hedef);
                return;
            }
            if(s.hedef=="kitapTemizle")
            {
                kitapAra.ara="";
                await Getir(bolum,true);
                return;
            }
            if(s.hedef=="klanTemizle" || s.hedef=="klanGorunum")
            {
                await KlanSuz(s.hedef=="klanTemizle"?"":null);
                return;
            }
            if(s.hedef!=null && (s.hedef.StartsWith("yaz:") || s.hedef.StartsWith("fiyat:"))) { YazAc(s); return; }
            if(s.hedef?.StartsWith("oku:")==true) { MesajOku(s); return; }
            if(s.hedef=="profilEsya" && bolum=="ekipman")
            {
                await AyrintiGoster(s.esyaId,portreResim[i].texture as Texture2D,false);
                return;
            }
            if(s.hedef=="ortakSavas" && bolum=="nobet")
            {
                // Süre arka planda geçmiş olabilir. Sıra ve hamleleri aynı kayıt kuyruğundan tazele.
                if(!await Getir("nobet",true)) return;
                long istek=ekran;
                var ortak=await dunya.OrtakOku(istek,oyuncu);
                if(kapandi || !dunya.Guncel(istek) || ortak==null) return;
                if(ortak.HamleSonu<=Simdi) { await DonemYenile(); return; }
                await Baslat(ortak);
                return;
            }
            if(s.hedef=="canliSure" && bolum=="canli")
            {
                string anahtar=YerelSavas.UzunSureAnahtari;
                PlayerPrefs.SetInt(anahtar,PlayerPrefs.GetInt(anahtar,0)==1?0:1);
                PlayerPrefs.Save();
                await Getir(bolum);
                return;
            }
            if((bolum=="haberler" && s.hedef=="diyarAkisi") || (bolum=="diyarAkisi" && s.hedef=="haberler"))
            {
                // İki sekme arasında dolaşmak geri yığınını büyütmez.
                await Getir(s.hedef);
                return;
            }
            if(bolum=="cihazBildirim" && (s.hedef=="cihazAc" || s.hedef=="cihazKapat"))
            {
                await CihazTercihi(s.hedef=="cihazAc");
                return;
            }
            if(s.hedef=="sesAyarlari") { SesAc(); return; }
            if(s.hedef=="destanIleri") { SayfaCevir(1); return; }
            if(s.hedef=="izYanlis") { bildirim.text="Bir gözcü kıpırdadı. İşarete yeniden bak."; return; }
            if(s.hedef=="destanaDon")
            {
                while(gecmis.Count>0 && DefterDuzeni.Anlati(gecmis.Peek().key)) gecmis.Pop();
                if(gecmis.Count>0 && gecmis.Peek().key=="destan") gecmis.Pop();
                await Getir("destan",true,DefterDuzeni.Sayfa("destan",s.hikaye.resim-1,listeAdedi));
                return;
            }
            if(s.hedef=="karakterSec") { KapatDefter(); await Listele(); return; }
            if(s.hedef=="kapat") { KapatDefter(); return; }
            // Tek kullanımlık ödül kartı geri yığınından yeniden üretilmez.
            if(bolum=="kutlama" && s.hedef=="canta")
            {
                cantaSirasi.Sifirla();
                if(!await Getir("canta",true,hedefEsya:s.esyaId) && !kapandi && bolum=="kutlama")
                    bildirim.text="Başlangıç eşyası doğrulanamadı. Çantanı yeniden aç.";
                return;
            }
            if(!string.IsNullOrEmpty(s.hedef))
            {
                await HedefAc(s.hedef,bolum=="gorevOzet"?s.gorev:null);
                return;
            }
            if(cantaAlan.activeSelf && (s.esyaId<=0 || s.esyaId!=seciliEsya)) return;
            if(bolum=="canta" && s.kusan) { await KusanmaAc(s); return; }
            if(bolum=="anvil") { await OrsOnayiAc(s); return; }
            if(string.IsNullOrEmpty(s.uyari)) { await Uygula(s); return; }
            OnayIste(s);
        }
        async Task HedefAc(string hedef,string gorev=null)
        {
            bool yeni=hedef!=bolum;
            if(yeni) DonusuSakla();
            if(!await Getir(hedef,gorev:gorev) && yeni) gecmis.Pop();
        }
        void OnayIste(Secenek s)
        {
            esyaDokunusu.Iptal();
            if(bolum=="monument" || ProfilPortresi.IzTakasi(bolum)) { PortreBosalt(); dip.text=""; }
            cantaAlan.SetActive(false);
            KarsilasmaKapat();
            vazgec.SetActive(true);
            destanAlan.SetActive(false);
            GizleSatir();
            onay.SetActive(true);
            if(kusanma!=null)
            {
                TercihSec(kusanma.Onerilen);
                return;
            }
            if(bolum=="anvil")
            {
                orsTeklifi=s.ors;
                OrsSec(false,false);
                return;
            }
            if(bolum=="canta") konu.text=s.topluBedel!=null?"Toplu işlem":s.komut?.Contains("market.sell")==true?"Pazar ilanı":"Eşya Çantası";
            bekleyen.Ac(s);
            uyari.text=s.uyari;
        }
        async Task Uygula(Secenek s)
        {
            if(s==null || string.IsNullOrEmpty(s.komut)) return;
            long an=Simdi;
            if(DonemBitti(an)) { await DonemYenile(); return; }
            if(DonemSaati.Doldu(s.son,an))
            {
                if(await Getir(bolum)) bildirim.text=bolum is "ilan" or "benim"?
                    "İlan süresi doldu. Liste yenilendi.":"Raf değişti. Yeni bedeli kontrol et.";
                return;
            }
            if(kusanma!=null && (bolum!="canta" || kusanmaKaydi!=kayitDurumu || kusanma.id!=s.esyaId ||
                s.esyaId!=seciliEsya || donanim!=null || kusanmaYuvasi<0 || kusanmaYuvasi>=kusanma.yuvalar.Length ||
                s.komut!=kusanma.yuvalar[kusanmaYuvasi].komut))
            { await KusanmaYenile(); return; }
            DunyaSonucu r;
            if(bolum is "canta" or "anvil" or "sat")
            {
                r=await EsyaIslemi(s,an);
                if(r==null) return;
            }
            else
            {
                if(s.topluBedel!=null || s.kaldirma!=Kaldirma.Yok || s.ilanEsyaId>0 || s.esyaId>0) return;
                r=await dunya.Gonder(ekran,oyuncu,s.komut,an,Tohum);
            }
            if(kapandi || !dunya.Guncel(r)) return;
            var islem=JsonUtility.FromJson<KomutAdi>(s.komut);
            var tur=islem.type;
            if(!r.Tamam)
            {
                if(tur is "boss.exchange" or "collection.claim" or "zafer.claim" or "depth.sweep" || bolum=="yerAlti" || Sefer.ZindanKarti(bolum))
                {
                    if(await Getir(bolum,false,sayfa)) bildirim.text=r.Mesaj??"İşlem yapılamadı.";
                    return;
                }
                if(tur=="destan.solve" && r.Kod=="wrong" && bolum.StartsWith("bilmece:",StringComparison.Ordinal))
                {
                    BilmeceGecmisiniSil();
                    if(await Getir(bolum.Substring(0,bolum.LastIndexOf(':')+1),true)) bildirim.text=r.Mesaj;
                    return;
                }
                if(tur is "quick.run" or "quick.skip" or "kesif.start" or "kesif.cancel" or "kesif.claim")
                {
                    if(await Getir(bolum,false,sayfa)) bildirim.text=r.Mesaj;
                    return;
                }
                if(tur.StartsWith("realm.",StringComparison.Ordinal))
                {
                    if(await Getir(r.Kod=="not-ruler"?"otag":bolum,true,sayfa)) bildirim.text=r.Mesaj;
                    return;
                }
                if((tur is "market.buy" or "market.cancel") && r.Kod=="no-listing")
                {
                    if(await Getir(bolum,false,sayfa)) bildirim.text="İlan kapandı. Liste yenilendi.";
                    return;
                }
                if(tur.StartsWith("clan.",StringComparison.Ordinal) &&
                    r.Kod is "no-perm" or "no-member" or "no-clan" or "no-apply" or "no-invite" or "clan-full" or "rank-full"
                        or "hq-busy" or "hq-cap" or "no-treasury" or "clan-closed" or "clan-open" or "low-power"
                        or "too-new" or "not-done" or "hunt-started" or "locked")
                {
                    if(await Getir(bolum,false,sayfa)) bildirim.text=r.Mesaj;
                    return;
                }
                Doldur();
                // Ret sonrası aynı alanda düzeltmeye izin ver. Başka kanala veya alana taslak taşıma.
                if(DefterDuzeni.TaslakKorunur(tur,r.Kod,bolum,s.taslak && yaziBasligi!=null))
                {
                    GizleSatir();
                    yaz.SetActive(true);
                    konu.text=tur=="chat.send"?icerik.baslik:yaziBasligi;
                }
                bildirim.text=r.Mesaj??"İşlem yapılamadı.";
                return;
            }
            kayitDurumu=r.DurumJson;
            var orsSonucu=tur=="anvil.upgrade" ? JsonUtility.FromJson<OrsSonucu>(r.SonucJson) : null;
            string sonucKodu=orsSonucu?.@out;
            bool basarili=Korant.Arayuz.ZiyaretSesi.IslemBasarili(tur,sonucKodu);
            ses.Ziyaret.Islem(tur,basarili,YerelSes.An);
            if(tur is "item.equip" or "item.unequip" or "ahir.equip" or "profile.avatar" or "rank.frame" or "title.set" or "season.title") ses.Oynat("ui.equip");
            else if(tur is "item.sell" or "market.sell" or "market.buy" or "karaborsa.buy" or "npc.sell" or "fish.sell") ses.Oynat("ui.sale");
            else if(orsSonucu!=null) ses.Oynat(Korant.Arayuz.GorselSes.Ors(sonucKodu,orsSonucu.plus));
            else if(tur=="feud.revenge") ses.Oynat(halk==1?"id.ocak":"id.sancak");
            else if(tur is "clan.create" or "clan.join" or "realm.announce" or "clan.hunt" ||
                (tur=="clan.accept" && JsonUtility.FromJson<BasvuruSonucu>(r.SonucJson)?.gone==false))
                ses.Oynat("ui.horn");
            if(tur=="zafer.claim")
            {
                var pay=JsonUtility.FromJson<ZaferPayi>(r.SonucJson);
                ses.Oynat("ui.reward");
                if(await Getir("zaferAniti",true))
                    bildirim.text=pay.name+" · +"+pay.akce+" Akçe · +"+pay.energy+" Enerji";
                return;
            }
            if(tur=="collection.claim") ses.Oynat("ui.reward");
            if(tur=="boss.exchange")
            {
                ses.Oynat("rar.2");
                if(await Getir(bolum,true,0,kaynakAni:an)) bildirim.text=s.ad+" çantana eklendi.";
                return;
            }
            if(tur=="notif.set")
            {
                if(cihazEtkin)
                {
                    CihazSifirla();
                    await CihazPlanla();
                    if(kapandi) return;
                }
                await Getir(bolum,true,sayfa,kaynakAni:an);
                return;
            }
            if(tur=="live.find") { await Getir("canli",true,0,kaynakAni:an); return; }
            if(tur=="fish.cast") { At(r.SonucJson); return; }
            if(tur=="destan.solve") { await BulmacaBitti(r.SonucJson,an); return; }
            if(tur=="battle.start")
            {
                DestanKapat();
                defter.SetActive(false);
                await Diyar(kayitDurumu);
                if(!kapandi) await Baslat();
                return;
            }
            var p=JsonUtility.FromJson<Oyuncu>(kayitDurumu);
            durum.text=p.name+"  ·  Sv. "+p.lvl;
            bool ilerledi=bolum=="rehber" && tur=="tut.next";
            int yer=ilerledi && (icerik.step=="carsi" || icerik.step=="rescue") ? 1 : rota.Yer;
            HaritaAc(p);
            Git(yer);
            if(rota.Yer==0) { ortam=sehir[halk]; Fon(); }
            if(ilerledi && p.tut?.end=="done")
            {
                gecmis.Clear();
                await Getir("kutlama",true,0,r.SonucJson);
                return;
            }
            if(tur.StartsWith("coop.",StringComparison.Ordinal) || tur.StartsWith("nobet.",StringComparison.Ordinal))
            {
                if(!await Getir("nobet",true)) return;
                if(tur=="coop.done")
                {
                    var sonuc=JsonUtility.FromJson<Odul>(r.SonucJson);
                    bildirim.text="Parti savaşı · Payın "+sonuc.akce+" Akçe";
                }
                else if(tur=="nobet.claim")
                {
                    var metin=await dunya.Menu(ekran,kayitDurumu,"savasOdulu",an,r.SonucJson);
                    if(!kapandi && dunya.Guncel(r))
                        bildirim.text=string.Join(" · ",JsonUtility.FromJson<Ganimet>(metin).satirlar);
                }
                return;
            }
            if(tur=="arena.list" || tur=="feud.revenge")
            {
                if(tur=="feud.revenge" && gecmis.Count>0 && gecmis.Peek().key=="arena") gecmis.Pop();
                if(await Getir("arena",true,0,r.SonucJson,an,rakiplerHazir:true) && tur=="feud.revenge")
                    bildirim.text="Rövanş rakibin ilk sırada. Henüz hak kullanılmadı.";
                return;
            }
            if(tur=="quick.run")
            {
                var av=JsonUtility.FromJson<AvSonucu>(r.SonucJson);
                ses.Oynat(Korant.Savas.SavasSesi.Sonuc(av.win?"A":"B"));
                DonusuSakla();
                if(!await Getir("avSonucu",true,0,r.SonucJson,an)) gecmis.Pop();
                return;
            }
            if(tur is "quick.skip" or "kesif.start" or "kesif.cancel" or "kesif.claim")
            {
                if(!await Getir(bolum,true,0,kaynakAni:an)) return;
                var av=JsonUtility.FromJson<AvSonucu>(r.SonucJson);
                bildirim.text=tur switch {
                    "quick.skip"=>av.via=="tok"?"Bekleme 1 jetonla kaldırıldı.":"Bekleme üyelik hakkıyla kaldırıldı.",
                    "kesif.start"=>"Keşif başladı. Ödülün dönüşte hazır olacak.",
                    "kesif.cancel"=>"Erken döndün. Ödül verilmedi.",
                    _=>av.done?"Bu keşfin ödülünü aldın.":"+"+av.akce+" Akçe · +"+av.xp+" XP"+(av.levels>0?" · +"+av.levels+" seviye":"")
                };
                return;
            }
            if(tur is "battle.sweep" or "depth.sweep")
            {
                DonusuSakla();
                if(!await Getir(tur=="depth.sweep"?"inisSonucu":"seriSonuc:"+islem.n,true,0,r.SonucJson,an)) gecmis.Pop();
                return;
            }
            if(tur=="npc.sell" && bolum.StartsWith("tuccarSat:",StringComparison.Ordinal))
            {
                var satilan=JsonUtility.FromJson<DukkanSonucu>(r.SonucJson);
                if(await Getir(bolum.Substring(0,bolum.LastIndexOf(':')+1),true,0,kaynakAni:an))
                    bildirim.text=satilan.n+" eşya satıldı · +"+satilan.akce+" Akçe";
                return;
            }
            if(tur is "han.drink" or "ahir.unlock" or "ahir.equip" or "ahir.feed" or "karaborsa.buy")
            {
                var bilgi=JsonUtility.FromJson<MekanSonucu>(r.SonucJson);
                if(await Getir(bolum,true,sayfa,kaynakAni:an))
                    bildirim.text=tur switch {
                        "han.drink"=>bilgi.energy>0?"Çorba · +"+bilgi.energy+" Enerji":"İçecek etkisi başladı.",
                        "ahir.unlock"=>"Yoldaşın ahırına eklendi.",
                        "ahir.equip"=>string.IsNullOrEmpty(bilgi.active)?"Yoldaşın ahıra döndü.":"Yoldaşın artık yanında.",
                        "ahir.feed"=>bilgi.up>0?"Yoldaşın Sv. "+bilgi.lv+" oldu.":"Yoldaş deneyimi "+bilgi.xp+" · "+bilgi.cost+" Akçe harcandı.",
                        _=>"Satın alındı · "+bilgi.price+" Yakut harcandı."
                    };
                return;
            }
            if(tur=="realm.grant")
            {
                var verilen=JsonUtility.FromJson<UlufeSonucu>(r.SonucJson);
                if(await Getir(bolum,true,sayfa))
                    bildirim.text=verilen.to+" · "+verilen.n+" Akçe ulufe verildi.";
                return;
            }
            if(tur is "realm.run" or "realm.vote" or "realm.announce")
            {
                if(await Getir(bolum,true,sayfa))
                    bildirim.text=tur=="realm.run"?"Adaylığın kaydedildi.":tur=="realm.vote"?"Oyun kaydedildi.":"Ferman halk sohbetine sabitlendi.";
                return;
            }
            if(tur=="clan.leave")
            {
                gecmis.Clear();
                if(await Getir("sosyal",true)) bildirim.text="Klandan ayrıldın.";
                return;
            }
            if(tur=="clan.kick" || tur=="clan.transfer")
            {
                if(gecmis.Count>0 && gecmis.Peek().key=="uyeler") gecmis.Pop();
                if(await Getir("uyeler",true)) bildirim.text=tur=="clan.kick"?"Üye çıkarıldı.":"Reislik devredildi.";
                return;
            }
            if(s.topluBedel!=null)
            {
                var odul=JsonUtility.FromJson<EsyaSonucu>(r.SonucJson);
                TopluKapat();
                if(await Getir("canta",true,sayfa)) bildirim.text=s.topluBedel.Sonuc(odul.akce,odul.toz,odul.tas);
                return;
            }
            if((bolum=="klan"||bolum=="sosyal"||bolum.StartsWith("klanKart:",StringComparison.Ordinal)) && !string.IsNullOrEmpty(p.clan))
            { gecmis.Clear(); await Getir("k_hq",true); }
            else if(gecmis.Count>0 && gecmis.Peek().key=="rehber") { gecmis.Pop(); await Getir("rehber",true); }
            else if(tur is "fish.reel" or "fish.sell" or "fish.rod")
            {
                await Getir("balik",true,0,r.SonucJson,an);
                return;
            }
            else await Getir(bolum,true,sayfa,kaynakAni:an);
            if(kapandi) return;
            if(tur=="item.equip") bildirim.text="Kuşanıldı"+(string.IsNullOrEmpty(s.etiket)?"":" · "+s.etiket);
            else if(tur=="item.unequip") bildirim.text="Eşya çıkarıldı.";
            else if(orsSonucu!=null)
            {
                if(dunya.Guncel(r)) bildirim.text=orsSonucu.Bildirim(s.esyaId,islem.charm,islem.ember);
            }
            else if(s.esyaId>0 && !string.IsNullOrEmpty(s.uyari))
            {
                var sonuc=JsonUtility.FromJson<EsyaSonucu>(r.SonucJson);
                if(s.kaldirma==Kaldirma.Sat) bildirim.text="Satıldı · +"+sonuc.akce+" Akçe";
                else if(s.kaldirma==Kaldirma.Parcala) bildirim.text=s.parcalaBedeli.Sonuc(sonuc.toz,sonuc.akce,sonuc.tas);
            }
            else if(tur=="online.claim") bildirim.text="Sandık ödülünü aldın.";
            else if(tur=="clan.accept") bildirim.text=JsonUtility.FromJson<BasvuruSonucu>(r.SonucJson)?.gone==true?
                "Oyuncu artık katılamıyor. Başvuru kaldırıldı.":"Başvuru kabul edildi.";
            else if(tur=="clan.apply") bildirim.text=string.IsNullOrEmpty(p.clan)?"Başvuru gönderildi.":"Başvurun onaylandı.";
            else if(tur=="clan.invite") bildirim.text="Klan daveti gönderildi.";
            else if(tur=="clan.rank") bildirim.text="Üyenin rütbesi değişti.";
            else if(tur=="clan.hqup") bildirim.text="Tesis yükseltmesi başladı.";
            else if(tur=="clan.claim") bildirim.text="Oba Avı sandık ödüllerini aldın.";
            else if(tur=="clan.hunt") bildirim.text="Bugünkü av kademesi seçildi.";
            else if(tur=="clan.banner" && arma!=null) armaDurum.text="Kaydedildi · "+arma.Ozet;
            else if(tur is "npc.buy" or "npc.pot" or "npc.scroll" or "mine.collect")
            {
                var alinan=JsonUtility.FromJson<DukkanSonucu>(r.SonucJson);
                bildirim.text=tur switch {
                    "mine.collect"=>"+"+alinan.ore+" cevher topladın.",
                    "npc.pot"=>alinan.n+" iksir aldın · Elinde "+alinan.have+" adet var.",
                    "npc.scroll"=>"Parşömen kullanıldı · Kalan hak "+alinan.left,
                    _=>"Satın alındı · "+alinan.price+" Akçe harcandı."
                };
            }
            else if(tur=="pay.card") bildirim.text="Bugünkü kart yakutun eklendi.";
            else if(tur=="mine.upgrade") bildirim.text="Maden seviyesi yükseldi.";
            else if(tur=="mine.trade") bildirim.text="Takas tamamlandı · "+s.ad;
            else if(tur=="market.sell") bildirim.text="İlan açıldı. Satış bedelini postadan alabilirsin.";
            else if(tur=="market.buy") bildirim.text="Eşya çantana eklendi.";
            else if(tur=="market.cancel") bildirim.text="İlan geri çekildi. Eşya çantana döndü.";
            else if(tur=="hall.up") bildirim.text="Kalıcı bonus yükseldi.";
            else if(tur is "collection.claim" or "arena.shop" or "wheel.spin" or "daily.gift" or "mq.claim" or "quest.claim" or "quest.bonus"
                or "weekly.claim" or "weekly.bonus" or "monthly.claim" or "monthly.bonus")
            {
                var metin=await dunya.Menu(ekran,kayitDurumu,tur=="arena.shop"?"savasOdulu":"donemOdulu",an,r.SonucJson);
                if(kapandi || !dunya.Guncel(r)) return;
                var satirlar=JsonUtility.FromJson<Ganimet>(metin).satirlar;
                bildirim.text=satirlar?.Length>0?string.Join(" · ",satirlar):tur=="arena.shop"?"Meydan hakların arttı.":"Ödül alındı.";
            }
            else if(tur=="clan.donate")
            {
                var bagis=JsonUtility.FromJson<BagisSonucu>(r.SonucJson);
                bildirim.text="+"+bagis.nisan+" nişan · +"+bagis.xp+" klan XP"+(bagis.up?" · Klan Sv. "+bagis.lvl:"");
            }
            else if(tur=="chat.send")
                bildirim.text=JsonUtility.FromJson<MesajSonucu>(r.SonucJson).sent
                    ?"Mesaj gönderildi.":"Mesaj gönderilmedi. Susturma süresini kontrol et.";
            else bildirim.text="İşlem tamamlandı.";
        }
    }
}
