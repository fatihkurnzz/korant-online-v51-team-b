using System;
using Korant.Motor;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    public sealed partial class YerelGiris
    {
        [Serializable] class KisaMesaj { public string type="chat.send",ch,text,to; }
        [Serializable] class MesajSonucu { public bool sent; }
        [Serializable] class YeniKlan { public string type="clan.create",name; }
        [Serializable] class OtagIstegi { public string liste,alan,metin; }
        [Serializable] class UlufeSonucu { public string to; public long n; }
        string otagVerisi;
        [Serializable] class Ilan { public int id,price; }
        [Serializable] class Atis { public int wait; public float zone,speed; }
        InputField girdi;
        Text yaziIslemi;
        readonly KlanArama klanArama=new KlanArama();

        readonly PazarArama pazarArama=new PazarArama();

        async Task PazarSuz(string yol,string metin=null)
        {
            if(bolum!="ilan" || string.IsNullOrEmpty(pazarArama.Veri.liste)) return;
            if(DonemBitti(Simdi)) { await DonemYenile(); return; }
            int no=pazarArama.Veri.suzgec?sayfa:0;
            pazarArama.Sec(yol,metin);
            long istek=ekran;
            var json=await dunya.Menu(istek,kayitDurumu,"ilan",Simdi,JsonUtility.ToJson(pazarArama.Veri));
            if(kapandi || !dunya.Guncel(istek) || bolum!="ilan" || !defter.activeSelf) return;
            icerik=JsonUtility.FromJson<Sayfa>(json);
            sayfa=pazarArama.Sayfa(icerik.rows.Length,listeAdedi,no,i=>icerik.rows[i].hedef);
            Doldur();
        }

        async Task KlanSuz(string arama)
        {
            if(bolum!="klan" || string.IsNullOrEmpty(klanArama.Liste)) return;
            if(arama==null) klanArama.Degistir();
            else klanArama.Ara(arama);
            long istek=ekran;
            var json=await dunya.Menu(istek,kayitDurumu,"klan",Simdi,JsonUtility.ToJson(klanArama.Veri()));
            if(kapandi || !dunya.Guncel(istek) || bolum!="klan" || !defter.activeSelf) return;
            icerik=JsonUtility.FromJson<Sayfa>(json);
            sayfa=0;
            Doldur();
        }
        [Serializable] class BagisSonucu { public int xp,nisan,lvl; public bool up; }
        string alanTuru,kurulusOnayi,yaziBasligi;
        GameObject yaz, olta, okuma, kartAc;
        Text mesajMetni;
        ScrollRect mesajKaydir;
        string kartHedefi;
        Text oltaBilgi;
        RectTransform alanYesil, imlec;
        OltaZamani atis;

        ScrollRect KaydirilanMetin(Transform p,float alt,float boy,out Text yazi)
        {
            var gorunum=Alan(p,"Okuma alanı",0,alt,1,boy);
            gorunum.gameObject.AddComponent<Image>().color=new Color(.06f,.04f,.025f,.45f);
            gorunum.gameObject.AddComponent<RectMask2D>();
            var kaydir=gorunum.gameObject.AddComponent<ScrollRect>();
            kaydir.viewport=gorunum;
            kaydir.horizontal=false;
            kaydir.movementType=ScrollRect.MovementType.Clamped;
            kaydir.scrollSensitivity=32;
            yazi=Yazi(gorunum,"",.025f,1,.95f,0,25);
            yazi.alignment=TextAnchor.UpperLeft;
            yazi.resizeTextForBestFit=false;
            yazi.verticalOverflow=VerticalWrapMode.Overflow;
            yazi.rectTransform.pivot=new Vector2(.5f,1);
            yazi.gameObject.AddComponent<ContentSizeFitter>().verticalFit=ContentSizeFitter.FitMode.PreferredSize;
            kaydir.content=yazi.rectTransform;
            // Kenar çizgisi yalnız taşan metinde görünür. Sürüklemeyi bütün okuma alanı alır.
            var yol=Alan(p,"Okuma konumu",.986f,alt+.005f,.008f,boy-.01f);
            var cizgi=Alan(yol,"Konum",0,0,1,1).gameObject.AddComponent<Image>();
            cizgi.color=Altin;
            cizgi.raycastTarget=false;
            var konum=yol.gameObject.AddComponent<Scrollbar>();
            konum.handleRect=cizgi.rectTransform;
            konum.direction=Scrollbar.Direction.BottomToTop;
            konum.navigation=new Navigation{mode=Navigation.Mode.None};
            kaydir.verticalScrollbar=konum;
            kaydir.verticalScrollbarVisibility=ScrollRect.ScrollbarVisibility.AutoHide;
            return kaydir;
        }

        void Ekler(Transform p)
        {
            okuma=Alan(p,"Mesaj",.055f,.18f,.89f,.63f).gameObject;
            mesajKaydir=KaydirilanMetin(okuma.transform,.27f,.73f,out mesajMetni);
            Tus(okuma.transform,"Geri",0,0,.34f,.24f,Doldur);
            kartAc=Tus(okuma.transform,"Oyuncu kartı",.58f,0,.42f,.24f,()=>Calistir(()=>HedefAc(kartHedefi)));
            okuma.SetActive(false);
            yaz=Alan(p,"Yaz",.04f,.42f,.92f,.37f).gameObject;
            var alanGirdi=Alan(yaz.transform,"Metin girişi",0,.5f,1,.48f);
            var bg=alanGirdi.gameObject.AddComponent<Image>();
            bg.color=new Color(.04f,.06f,.09f);
            girdi=alanGirdi.gameObject.AddComponent<InputField>();
            girdi.targetGraphic=bg;
            girdi.textComponent=Yazi(alanGirdi,"",.02f,0,.96f,1,24);
            girdi.textComponent.alignment=TextAnchor.MiddleLeft;
            girdi.textComponent.resizeTextForBestFit=false;
            girdi.lineType=InputField.LineType.SingleLine;
            yaziIslemi=Tus(yaz.transform,"Devam",.65f,.02f,.35f,.42f,()=>Calistir(YaziyiIsle)).GetComponentInChildren<Text>(true);
            yaz.SetActive(false);
            olta=Alan(p,"Olta",.07f,.25f,.86f,.53f).gameObject;
            oltaBilgi=Yazi(olta.transform,"",0,.66f,1,.31f,28,true);
            var bar=Alan(olta.transform,"Misina",0,.42f,1,.16f);
            bar.gameObject.AddComponent<Image>().color=new Color(.13f,.08f,.05f);
            alanYesil=Alan(bar,"Hedef",0,0,1,1);
            alanYesil.gameObject.AddComponent<Image>().color=new Color(.16f,.62f,.33f);
            imlec=Alan(bar,"Şamandıra",0,0,.015f,1);
            imlec.gameObject.AddComponent<Image>().color=Altin;
            Tus(olta.transform,"Çek / Tut",.26f,0,.48f,.32f,()=>Calistir(Cek));
            olta.SetActive(false);
        }
        void GizleSatir()
        {
            BeceriTuslariniKapat();
            foreach(var b in satirTus) b.SetActive(false);
            foreach(var t in satirMetin) t.text="";
            geriTus.SetActive(false);
            sonrakiTus.SetActive(false);
            bildirim.text="";
            ust.SetActive(true);
        }
        void MesajOku(Secenek s)
        {
            GizleSatir();
            mesajMetni.text=s.ad;
            kartHedefi=s.hedef.Substring(4);
            kartAc.GetComponentInChildren<Text>(true).text=bolum=="bildirimler"?"İlgili ekrana git":"Oyuncu kartı";
            kartAc.SetActive(kartHedefi.Length!=0);
            okuma.SetActive(true);
            mesajKaydir.StopMovement();
            mesajMetni.rectTransform.anchoredPosition=Vector2.zero;
        }
        void YazAc(Secenek secim)
        {
            string s=secim.hedef;
            kurulusOnayi=secim.uyari;
            GizleSatir();
            alanTuru=s;
            yaz.SetActive(true);
            bool kitap=s=="yaz:kitapAra";
            if(kitap) { portreAlani.SetActive(false); dip.text="Boş arama bütün bölgeyi listeler."; }
            bool arama=kitap || s=="yaz:klanAra" || s=="yaz:pazarAra";
            yaziIslemi.text=arama?"Ara":"Devam";
            girdi.text="";
            bool fiyat=s.StartsWith("fiyat:"),ulufe=s.StartsWith("yaz:ulufe:",StringComparison.Ordinal);
            if(ulufe) bildirim.text=secim.uyari;
            if(fiyat) bildirim.text="Fiyat aralığı · "+secim.uyari;
            bool guc=s=="yaz:klanGuc", cokSatir=ToplulukSorgusu.KlanMetni(s);
            girdi.contentType=fiyat||guc||ulufe?InputField.ContentType.IntegerNumber:InputField.ContentType.Standard;
            girdi.lineType=cokSatir?InputField.LineType.MultiLineNewline:InputField.LineType.SingleLine;
            girdi.characterLimit=cokSatir?400:guc?8:s=="yaz:aday"?60:s=="yaz:ferman"?120:ulufe?13:fiyat?10:s=="yaz:klan"?16:140;
            if(arama) girdi.characterLimit=32;
            if(kitap) girdi.text=kitapAra.ara;
            else if(cokSatir || guc || arama) girdi.text=secim.uyari??"";
            konu.text=kitap?"Bölgede yaratık ara":s=="yaz:aday"?"Adaylık sözü · İsteğe bağlı":s=="yaz:ferman"?"Halkına ferman yaz":ulufe?"Ulufe tutarı · Akçe":s=="yaz:pazarAra"?"Eşya adı ara":s=="yaz:klanAra"?"Klan adı ara":guc?"En düşük başvuru gücü":fiyat?"Satış fiyatı · Akçe":s=="yaz:klan"?"Klan adı":icerik.baslik;
            yaziBasligi=konu.text;
            // Calistir, işlem bitene kadar CanvasGroup girişini kilitler.
            odakBekliyor=true;
        }
        async Task YaziyiIsle()
        {
            string s=girdi.text.Trim();
            if(alanTuru=="yaz:kitapAra" && bolum.StartsWith("yaratiklar:",StringComparison.Ordinal))
            {
                kitapAra.ara=s;
                await Getir(bolum,true);
                return;
            }
            if(alanTuru=="yaz:pazarAra") { await PazarSuz(alanTuru,s); return; }
            if(alanTuru=="yaz:klanAra") { await KlanSuz(s); return; }
            if(s.Length==0 && alanTuru!="yaz:aday" && !ToplulukSorgusu.KlanMetni(alanTuru)) return;
            var x=new Secenek();
            if(alanTuru=="yaz:klan")
            {
                x.komut=JsonUtility.ToJson(new YeniKlan{name=s});
                x.uyari=s+" · "+kurulusOnayi;
            }
            else if(ToplulukSorgusu.KlanMetni(alanTuru) || alanTuru=="yaz:klanGuc")
            {
                try
                {
                    var ayar=ToplulukSorgusu.KlanAyari(alanTuru,s);
                    x.komut=JsonUtility.ToJson(ayar.veri);
                    x.uyari=ayar.onay;
                }
                catch(ArgumentException hata) { bildirim.text=hata.Message; return; }
            }
            else if(alanTuru is "yaz:aday" or "yaz:ferman" || alanTuru.StartsWith("yaz:ulufe:",StringComparison.Ordinal))
            {
                if(otagVerisi==null || !ToplulukSorgusu.OtagSayfasi(bolum)) return;
                if(DonemBitti(Simdi)) { await DonemYenile(); return; }
                long istek=ekran;
                string kaynak=otagVerisi;
                var d=new OtagIstegi{liste=kaynak,alan=alanTuru,metin=s};
                var teklif=await dunya.Menu(istek,kayitDurumu,"otagTeklif",Simdi,JsonUtility.ToJson(d));
                if(kapandi || !dunya.Guncel(istek) || otagVerisi!=kaynak || !yaz.activeSelf) return;
                x=JsonUtility.FromJson<Secenek>(teklif);
                if(string.IsNullOrEmpty(x.komut)) { bildirim.text=x.uyari; return; }
            }
            else if(alanTuru.StartsWith("fiyat:"))
            {
                if(!int.TryParse(s,out int n)||n<1) { bildirim.text="Geçerli bir fiyat gir."; return; }
                long istek=ekran;
                int ilanId=int.Parse(alanTuru.Substring(6));
                var fiyat=JsonUtility.ToJson(new Ilan{id=ilanId,price=n});
                var teklif=await dunya.Menu(istek,kayitDurumu,"pazarTeklif",Simdi,fiyat);
                if(kapandi || !dunya.Guncel(istek) || (bolum!="sat" && bolum!="canta") || !yaz.activeSelf) return;
                x=JsonUtility.FromJson<Secenek>(teklif);
                if(string.IsNullOrEmpty(x.komut)) { bildirim.text=x.uyari; return; }
                x.ilanEsyaId=ilanId;
            }
            else
            {
                var h=ToplulukSorgusu.Hedef(alanTuru.Substring(4));
                x.komut=JsonUtility.ToJson(new KisaMesaj{ch=h.kanal,to=h.alici,text=s});
            }
            x.taslak=true;
            yaz.SetActive(false);
            if(string.IsNullOrEmpty(x.uyari)) await Uygula(x);
            else OnayIste(x);
        }
        void At(string json)
        {
            var sonuc=JsonUtility.FromJson<Atis>(json);
            atis=new OltaZamani(Time.realtimeSinceStartupAsDouble,sonuc.wait,icerik.vurusMs,sonuc.speed,
                UnityEngine.Random.Range(.12f,.88f-sonuc.zone),sonuc.zone);
            GizleSatir();
            ust.SetActive(false);
            olta.SetActive(true);
            alanYesil.gameObject.SetActive(false);
            imlec.gameObject.SetActive(false);
            oltaBilgi.text="Şamandırayı izle…";
        }
        void OltaGuncelle()
        {
            if(atis==null || mesgul || kapandi) return;
            double an=Time.realtimeSinceStartupAsDouble;
            switch(atis.Durum(an))
            {
                case OltaZamani.Asama.Kacti: Calistir(()=>Topla(false)); break;
                case OltaZamani.Asama.Cek: oltaBilgi.text="Balık vurdu! Çek!"; break;
                case OltaZamani.Asama.Tut:
                    float x=atis.Konum(an);
                    imlec.anchorMin=new Vector2(x-.007f,0);
                    imlec.anchorMax=new Vector2(x+.007f,1);
                    break;
            }
        }
        async Task Cek()
        {
            if(atis==null) return;
            bool? sonuc=atis.Dokun(Time.realtimeSinceStartupAsDouble);
            if(sonuc.HasValue) { await Topla(sonuc.Value); return; }
            oltaBilgi.text="İşaretçi yeşil alandayken Tut!";
            alanYesil.anchorMin=new Vector2(atis.Sol,0);
            alanYesil.anchorMax=new Vector2(atis.Sag,1);
            imlec.anchorMin=new Vector2(0,0);
            imlec.anchorMax=new Vector2(.007f,1);
            alanYesil.gameObject.SetActive(true);
            imlec.gameObject.SetActive(true);
        }
        async Task Topla(bool ok)
        {
            if(atis==null) return;
            olta.SetActive(false);
            // Gün dönümünde de önce bekleyen atışı kapat, sonra hakları yenile.
            try { await Uygula(new Secenek{komut="{\"type\":\"fish.reel\",\"ok\":"+(ok?"true":"false")+"}"}); }
            finally { atis=null; }
        }
    }
}
