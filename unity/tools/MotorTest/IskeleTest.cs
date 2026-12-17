using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class IskeleTest
{
    static void Bekle(bool ok,string mesaj)
    {
        if(!ok) throw new Exception("İskele · "+mesaj);
    }
    public static void Sina(Dictionary<string,string> mod)
    {
        OltaZamani At()=>new OltaZamani(10,4000,1400,1f,.25f,.25f);
        Bekle(At().Dokun(13.999)==false && At().Dokun(15.401)==false,"Erken ve geç çekiş");
        Bekle(At().Dokun(15.4)==null,"Son anda çekiş");
        foreach(double sn in new[]{.249,.25,.5,.501,1.5,1.75,1.751,6.001})
        {
            var o=At();
            Bekle(o.Dokun(14)==null && o.Dokun(14+sn)==(sn==.25 || sn==.5 || sn==1.5 || sn==1.75),"Çubuk "+sn);
        }
        var son=At();
        son.Dokun(14);
        Bekle(son.Durum(20)==OltaZamani.Asama.Tut && son.Durum(20.001)==OltaZamani.Asama.Kacti,"Altı saniye");
        foreach(var halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }
    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=81,Botlar=false};
        var gir=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),saat);
        Bekle(gir.Tamam,gir.Kod);
        JsonNode Yap(string komut,uint tohum=11,string ret=null)
        {
            saat.Tohum=tohum;
            var once=ret==null?null:m.DepoJson();
            var r=m.Gonder(1,komut,saat);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && m.DepoJson()==once,komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        void Kur(Action<JsonNode> f)
        {
            var d=JsonNode.Parse(m.DepoJson());
            f(d["players"][0]["state"]);
            m.DepoYukle(d.ToJsonString());
        }
        void Yukle()=>m=DunyaMotoru.Olustur(mod,m.DepoJson());
        JsonNode P()=>JsonNode.Parse(m.OyuncuJson(1));
        JsonNode Menu(string k="balik",JsonNode r=null)
        {
            var s=m.Menu(m.OyuncuJson(1),k,saat.Simdi,r?.ToJsonString()??"{}");
            Bekle(!s.Contains("NaN") && !s.Contains("undefined"),k+" eksik alan");
            return JsonNode.Parse(s);
        }
        JsonArray Satir(JsonNode r=null)=>Menu("balik",r)["rows"].AsArray();
        string Ad(JsonNode s)=>(string)s["ad"];
        string Komut(string etiket)=>(string)Satir().First(s=>(string)s["etiket"]==etiket)["komut"];
        string Defter()=>string.Join("|",Menu("balikDefteri")["rows"].AsArray().Select(Ad));
        Yap("{\"type\":\"tut.skip\"}");
        Kur(p=>p["akce"]=12800);
        Bekle((int)Menu()["vurusMs"]==1400 && Defter().Split('|').Length==10 && !Defter().Contains("Turna"),"Keşfedilmemiş türler");
        const string cek="{\"type\":\"fish.reel\",\"ok\":true}";
        var olta=Komut("Olta at");
        JsonNode Tut(uint tohum,bool yukle=false)
        {
            var at=Yap(olta,tohum);
            Bekle(at["id"]==null && (int)at["wait"]>0,"Atış türü gizli");
            var bekle=(int)at["wait"];
            var zaman=new OltaZamani(0,bekle,(int)Menu()["vurusMs"],(float)at["speed"],.2f,(float)at["zone"]);
            double sn=bekle/1000d;
            Bekle(zaman.Dokun(sn)==null && zaman.Dokun(sn+.25/(float)at["speed"])==true,"Yeşil alanda dokunma");
            saat.Simdi+=bekle+(long)(250/(float)at["speed"]);
            if(yukle) Yukle();
            var r=Yap(cek,7);
            Bekle((bool)r["ok"],"Zamanında çekiş");
            Yap(cek,ret:"no-cast");
            return r;
        }
        Yap(olta);
        var erken=Yap(cek);
        Bekle(!(bool)erken["ok"] && Ad(Satir(erken)[0]).Contains("kaçtı"),"Erken çekiş ödülsüz");
        Yap(olta);
        saat.Simdi+=45001;
        Bekle(!(bool)Yap(cek)["ok"],"Geç çekiş ödülsüz");
        var ilk=Tut(2,true);
        Bekle(!(bool)ilk["rec"] && Ad(Satir(ilk)[0]).Contains("1,67 kg"),"İlk yakalama");
        var agir=Tut(1);
        Bekle((bool)agir["rec"] && Ad(Satir(agir)[0]).Contains("Yeni rekor") && Defter().Contains("2,80 kg"),"Kişisel rekor");
        var nadir=Tut(4);
        string ek=Ad(Satir(nadir)[1]);
        Bekle(ek.StartsWith("Ek ödül") && (ek.Contains("Toz ×15") || ek.Contains("Bileği Taşı ×2")),"Nadir ödül "+ek);
        Bekle(Ad(Satir().Single(x=>(string)x["etiket"]=="Tümünü sat")).Contains("3 balık · 91 Akçe"),"Sepet değeri");
        var kayit=m.DepoJson();
        var tek=Satir().Single(x=>(string)x["etiket"]=="Sat" && Ad(x).Contains("Turna"));
        Bekle((int)Yap((string)tek["komut"])["akce"]==36 && (int)P()["fish"]["c"]["alabalik"]==1,"Tek tür satışı");
        m.DepoYukle(kayit);
        var hepsi=Komut("Tümünü sat");
        var satis=Yap(hepsi);
        Bekle(Ad(Satir(satis)[0]).Contains("+91 Akçe"),"Satış özeti");
        Yap(hepsi,ret:"no-fish");
        Yukle();
        Bekle((int)P()["akce"]==12891 && Defter().Contains("2 yakalama") && Defter().Contains("2,80 kg") && !Defter().Contains("Kovada 1"),"Kova ve defter ayrımı");
        for(int i=1;i<=3;i++) Bekle((int)Yap(Komut("Yükselt"))["rod"]==i,"Olta "+i);
        Yap("{\"type\":\"fish.rod\"}",ret:"max");
        Yukle();
        Bekle((int)P()["akce"]==91 && (int)P()["fish"]["rod"]==3,"Üç yükseltme kalıcı");
        Kur(p=>{p["daily"]["fish"]=30;p["premium"]=new JsonObject{["tier"]=1,["until"]=saat.Simdi+10000};});
        Bekle(Ad(Satir()[0]).Contains("10/40") && (long)Menu()["yenile"]==saat.Simdi+10000,"Ek atışlar");
        saat.Simdi+=10000;
        Bekle(Komut("Hak bitti")=="" && Ad(Satir()[0]).Contains("0/30"),"Üyelik bitişi");
        Yap(olta,ret:"daily-limit");
        Kur(p=>p["daily"]["fish"]=29);
        saat.Simdi=(long)Menu()["yenile"]-1;
        Tut(2,true);
        Bekle(Ad(Satir()[0]).Contains("30/30") && (int)P()["fish"]["n"]["turna"]==3,"Gün dönümünde tek sonuç");
        Console.WriteLine("İskele · "+halk+" · 10 tür, zamanlama, iki kayıtlı atış, rekor, "+ek+", 36/91 Akçe, 3 olta, 30/40 hak ve gün dönümü geçti");
    }
}
