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
        string alanTuru,kurulusOnayi;
        GameObject yaz, olta, okuma, kartAc;
        Text mesajMetni;
        string kartHedefi;
        Text oltaBilgi;
        RectTransform alanYesil, imlec;
        Atis atis;
        double vurus, baslama;
        float hedefSol;
        bool cekildi;

        void Ekler(Transform p)
        {
            okuma=Alan(p,"Mesaj",.055f,.18f,.89f,.63f).gameObject;
            mesajMetni=Yazi(okuma.transform,"",0,.27f,1,.73f,28);
            mesajMetni.alignment=TextAnchor.MiddleLeft;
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
            kartAc.SetActive(kartHedefi.Length!=0);
            okuma.SetActive(true);
        }
        void YazAc(Secenek secim)
        {
            string s=secim.hedef;
            kurulusOnayi=secim.uyari;
            GizleSatir();
            alanTuru=s;
            yaz.SetActive(true);
            bool arama=s=="yaz:klanAra" || s=="yaz:pazarAra";
            yaziIslemi.text=arama?"Ara":"Devam";
            girdi.text="";
            bool fiyat=s.StartsWith("fiyat:");
            if(fiyat) bildirim.text="Fiyat aralığı · "+secim.uyari;
            bool guc=s=="yaz:klanGuc", cokSatir=ToplulukSorgusu.KlanMetni(s);
            girdi.contentType=fiyat||guc?InputField.ContentType.IntegerNumber:InputField.ContentType.Standard;
            girdi.lineType=cokSatir?InputField.LineType.MultiLineNewline:InputField.LineType.SingleLine;
            girdi.characterLimit=cokSatir?400:guc?8:fiyat?10:s=="yaz:klan"?16:140;
            if(arama) girdi.characterLimit=32;
            if(cokSatir || guc || arama) girdi.text=secim.uyari??"";
            konu.text=s=="yaz:pazarAra"?"Eşya adı ara":s=="yaz:klanAra"?"Klan adı ara":guc?"En düşük başvuru gücü":fiyat?"Satış fiyatı · Akçe":s=="yaz:klan"?"Klan adı":icerik.baslik;
            // Calistir, işlem bitene kadar CanvasGroup girişini kilitler.
            odakBekliyor=true;
        }
        async Task YaziyiIsle()
        {
            string s=girdi.text.Trim();
            if(alanTuru=="yaz:pazarAra") { await PazarSuz(alanTuru,s); return; }
            if(alanTuru=="yaz:klanAra") { await KlanSuz(s); return; }
            if(s.Length==0 && !ToplulukSorgusu.KlanMetni(alanTuru)) return;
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
            else if(alanTuru.StartsWith("fiyat:"))
            {
                if(!int.TryParse(s,out int n)||n<1) { bildirim.text="Geçerli bir fiyat gir."; return; }
                long istek=ekran;
                var fiyat=JsonUtility.ToJson(new Ilan{id=int.Parse(alanTuru.Substring(6)),price=n});
                var teklif=await dunya.Menu(istek,kayitDurumu,"pazarTeklif",Simdi,fiyat);
                if(kapandi || !dunya.Guncel(istek) || bolum!="sat" || !yaz.activeSelf) return;
                x=JsonUtility.FromJson<Secenek>(teklif);
                if(string.IsNullOrEmpty(x.komut)) { bildirim.text=x.uyari; return; }
            }
            else
            {
                var h=ToplulukSorgusu.Hedef(alanTuru.Substring(4));
                x.komut=JsonUtility.ToJson(new KisaMesaj{ch=h.kanal,to=h.alici,text=s});
            }
            yaz.SetActive(false);
            if(string.IsNullOrEmpty(x.uyari)) await Uygula(x);
            else OnayIste(x);
        }
        void At(string json)
        {
            atis=JsonUtility.FromJson<Atis>(json);
            vurus=Time.realtimeSinceStartupAsDouble+atis.wait/1000d;
            hedefSol=UnityEngine.Random.Range(.12f,.88f-atis.zone);
            cekildi=false;
            GizleSatir();
            ust.SetActive(false);
            olta.SetActive(true);
            alanYesil.gameObject.SetActive(false);
            imlec.gameObject.SetActive(false);
            oltaBilgi.text="Şamandırayı izle…";
        }
        float Konum(double an) => Mathf.PingPong((float)(an-baslama)*atis.speed,1f);
        void OltaGuncelle()
        {
            if(atis==null || mesgul || kapandi) return;
            double an=Time.realtimeSinceStartupAsDouble;
            if(cekildi)
            {
                if(an-baslama>6) { Calistir(()=>Topla(false)); return; }
                float x=Konum(an);
                imlec.anchorMin=new Vector2(x-.007f,0);
                imlec.anchorMax=new Vector2(x+.007f,1);
            }
            else if(an>vurus+1.4) Calistir(()=>Topla(false));
            else if(an>=vurus) oltaBilgi.text="Balık vurdu! Çek!";
        }
        async Task Cek()
        {
            double an=Time.realtimeSinceStartupAsDouble;
            if(cekildi)
            {
                float x=Konum(an);
                await Topla(an-baslama<=6 && x>=hedefSol && x<=hedefSol+atis.zone);
            }
            else if(an<vurus || an>vurus+1.4) await Topla(false);
            else
            {
                baslama=an; cekildi=true;
                oltaBilgi.text="Yeşil alanda tut!";
                alanYesil.anchorMin=new Vector2(hedefSol,0);
                alanYesil.anchorMax=new Vector2(hedefSol+atis.zone,1);
                alanYesil.gameObject.SetActive(true);
                imlec.gameObject.SetActive(true);
            }
        }
        async Task Topla(bool ok)
        {
            atis=null;
            olta.SetActive(false);
            await Uygula(new Secenek{komut="{\"type\":\"fish.reel\",\"ok\":"+(ok?"true":"false")+"}"});
        }
    }
}
