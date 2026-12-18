using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class OtagTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Otağ · "+neden);
    }
    static string Komut(JsonNode x)=>(string)x["komut"];
    static string Ad(JsonNode x)=>(string)x["ad"];
    static JsonArray Satir(JsonNode sayfa)=>sayfa["rows"].AsArray();
    static bool Yol(JsonNode sayfa,string hedef)=>Satir(sayfa).Any(x=>(string)x["hedef"]==hedef);
    public static async Task Sina(Dictionary<string,string> mod)
    {
        foreach(string k in new[]{"ulufe:","ulufe:2\"","ulufe:2:3","ulufe:bot:1:2:3"})
            try { ToplulukSorgusu.Oku(k); throw new Exception("Geçersiz yol "+k); } catch(ArgumentException) {}
        foreach(string halk in new[]{"sancak","ocak"}) await Dene(mod,halk);
    }
    static async Task Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=31,Botlar=false};
        JsonNode Yap(int id,string komut,string ret=null)
        {
            an.Tohum++;
            var r=m.Gonder(id,komut,an);
            Bekle(ret==null?r.Tamam:!r.Tamam&&r.Kod==ret,komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        int Para(int id)=>(int)JsonNode.Parse(m.OyuncuJson(id))["akce"];
        string liste=null;
        JsonNode Ac(int id,string yol)
        {
            an.Tohum++;
            var r=m.OtagOku(id,yol,an);
            Bekle(r.Tamam,yol+" "+r.Kod+" "+r.Mesaj);
            liste=r.SonucJson;
            var menu=m.Menu(r.DurumJson,yol,an.Simdi,liste);
            Bekle(!menu.Contains("undefined") && !menu.Contains("NaN"),yol+" eksik alan");
            return JsonNode.Parse(menu);
        }
        JsonNode Teklif(string alan,string metin)
        {
            var ek=JsonSerializer.Serialize(new{liste,alan,metin});
            return JsonNode.Parse(m.Menu(m.OyuncuJson(1),"otagTeklif",an.Simdi,ek));
        }
        const string ulufe="yaz:ulufe:2";
        const string ping="{\"type\":\"ping\"}";
        for(int i=1;i<=3;i++)
        {
            var race=i==3?(halk=="ocak"?"sancak":"ocak"):halk;
            var isim=new[]{"Elara","Doruk","Ekin"}[i-1];
            var r=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name=isim,race,cls="warrior"}),an);
            Bekle(r.Tamam,"Karakter "+r.Kod);
            Yap(i,"{\"type\":\"tut.skip\"}");
        }
        // Yalnız başlangıç bakiyeleri, seviye, yaş ve hazine hazırlanır. Tahtı seçim belirler.
        an.Simdi+=8*86400000L;
        var d=JsonNode.Parse(m.DepoJson());
        foreach(var x in d["players"].AsArray())
        {
            x["state"]["lvl"]=40;
            x["state"]["san"]=500;
            x["state"]["akce"]=25000;
        }
        m.DepoYukle(d.ToJsonString());
        for(int i=1;i<=3;i++) Yap(i,ping);
        var ana=Ac(1,"otag");
        Bekle(Yol(ana,"otagSecim") && Yol(ana,"hazine") && !Yol(ana,"ulufe") && Yol(ana,"posta"),"Otağ yolları");
        var secim=Ac(1,"otagSecim");
        long pazartesi=(long)secim["yenile"];
        d=JsonNode.Parse(m.DepoJson());
        var belge=d["docs"].AsArray().Single(x=>(string)x[0]=="realm")[1].AsArray().Single(x=>(string)x["id"]==halk);
        var h=JsonNode.Parse((string)belge["json"]);
        h["gold"]=1000000;
        h["tin"]=1000000;
        belge["json"]=h.ToJsonString();
        belge["n1"]=1000000;
        m.DepoYukle(d.ToJsonString());
        Bekle(Yol(secim,"yaz:aday") && Komut(Teklif("yaz:aday",new string('a',61)))==null,"Adaylık sınırı");
        var aday=Teklif("yaz:aday","Ortak söz");
        Bekle(((string)aday["uyari"]).Contains("20000") && Para(1)==25000,"Onay öncesi depozito");
        Yap(1,Komut(aday));
        Yap(1,Komut(aday),"already-running");
        Bekle(Para(1)==5000 && !Yol(Ac(1,"otagSecim"),"yaz:aday"),"Tek depozito");
        var oy=Satir(Ac(2,"otagSecim")).Single(x=>(string)x["etiket"]=="Oy ver");
        Bekle((long)oy["son"]==pazartesi && Ad(oy).Contains("Elara"),"Oy alıcısı");
        Yap(2,Komut(oy));
        Yap(2,Komut(oy),"voted");
        Bekle(Satir(Ac(2,"otagSecim")).Any(x=>(string)x["etiket"]=="Seçtin" && Komut(x)==""),"İkinci oy kapalı");
        an.Simdi=pazartesi-1;
        Bekle(!Yol(Ac(1,"otag"),"ulufe"),"Seçim sonuçlanmadan yetki yok");
        an.Simdi++;
        var taht=Ac(1,"otag");
        var anit=Yap(2,ToplulukSorgusu.Oku("anitKrallar"));
        var krallar=JsonNode.Parse(m.Menu(m.OyuncuJson(2),"anitKrallar",an.Simdi,anit.ToJsonString()));
        Bekle(Yol(krallar,"kart:1") && Yol(krallar,"otagSecim") && Yol(krallar,"otag") &&
            Satir(krallar).Any(x=>Ad(x).Contains("Elara") && Ad(x).Contains("1/1 oy")) &&
            Satir(krallar).Any(x=>Ad(x).Contains("Taht boş")),"Anıtta seçilmiş kral ve boş taht");
        Bekle(Yol(taht,"ulufe") && Yol(taht,"yaz:ferman") && Ad(Satir(taht)[0]).Contains("Elara"),"Seçimle kral");
        long bitis=(long)JsonNode.Parse(liste)["endsAt"];
        Bekle(Komut(Teklif("yaz:ferman",new string('a',121)))==null,"Ferman sınırı");
        var ferman=Teklif("yaz:ferman","Birlikte\n  güçlüyüz");
        Yap(1,Komut(ferman));
        Yap(1,Komut(ferman),"decree-wait");
        Bekle(!Yol(Ac(1,"otag"),"yaz:ferman") && Satir(Ac(2,"otag")).Any(x=>Ad(x).Contains("Birlikte güçlüyüz")),"Ferman ve bekleme");
        Bekle(!Yol(Ac(2,"ulufe"),ulufe) && JsonNode.Parse(liste)["alicilar"]==null,"Yetkisiz liste yok");
        Bekle(Yol(Ac(1,"kart:2"),"ulufe:2") && !Yol(Ac(2,"kart:1"),"ulufe:1") && !Yol(Ac(1,"kart:3"),"ulufe:3"),"Kral ve halk kartı");
        Bekle(Yol(Ac(1,"ulufe:2"),ulufe) && !Yol(Ac(1,"ulufe:3"),"yaz:ulufe:3"),"Alıcı kartı");
        // Alıcı listesinde görülen seviye ile güncel hesabın uygunluğu farklı olabilir.
        string ilkKayit=m.DepoJson();
        var gecici=JsonNode.Parse(ilkKayit);
        var alici=gecici["players"][1]["state"];
        alici["lvl"]=19;
        m.DepoYukle(gecici.ToJsonString());
        Bekle(!Yol(Ac(1,"ulufe"),ulufe) && Komut(Teklif(ulufe,"100"))==null,"Güncel seviye dikkate alındı");
        alici["lvl"]=20;
        alici["createdAt"]=an.Simdi-3*86400000L+1;
        m.DepoYukle(gecici.ToJsonString());
        var erken=Ac(1,"ulufe");
        Bekle(!Yol(erken,ulufe) && (long)erken["yenile"]==an.Simdi+1,"Yaş sınırına son ms");
        alici["createdAt"]=an.Simdi-3*86400000L;
        m.DepoYukle(gecici.ToJsonString());
        Bekle(Yol(Ac(1,"ulufe"),ulufe),"Tam üç gün ve seviye yirmi");
        alici["guard"]=new JsonObject{["perm"]=true};
        m.DepoYukle(gecici.ToJsonString());
        Bekle(!Yol(Ac(1,"ulufe"),ulufe) && !liste.Contains("perm"),"Uygunsuz hesap ve gizli neden");
        m.DepoYukle(ilkKayit);
        an.Botlar=true;
        var yapay=Satir(Ac(1,"ulufe")).First(x=>((string)x["hedef"]).StartsWith("yaz:ulufe:bot:"));
        var uyari=Teklif((string)yapay["hedef"],"100");
        Bekle(((string)uyari["uyari"]).Contains("Posta oluşmaz"),"Yapay alıcı önizlemesi");
        an.Botlar=false;
        m.DepoYukle(ilkKayit);
        var dagit=Ac(1,"ulufe");
        Bekle(Yol(dagit,ulufe) && !Yol(dagit,"yaz:ulufe:1") && !Yol(dagit,"yaz:ulufe:3"),"Yalnız halktan başka alıcı");
        foreach(var s in new[]{"","99","3001","1e3","-200","10.0","100\"","99999999999999"})
            Bekle(Komut(Teklif(ulufe,s))==null,"Tutar reddi "+s);
        Bekle(Komut(Teklif("yaz:ulufe:3","100"))==null && Komut(Teklif(ulufe,"100"))!=null,"Kimlik ve alt sınır");
        var onay=Teklif(ulufe,"3000");
        string ver=Komut(onay);
        Bekle(((string)onay["uyari"]).Contains("Doruk") && ((string)onay["uyari"]).Contains("997000") &&
            (long)onay["son"]==bitis && (string)JsonNode.Parse(ver)["to"]=="2","Ulufe önizleme");
        Yap(2,ver,"not-ruler");
        Yap(1,"{\"type\":\"realm.grant\",\"to\":\"1\",\"n\":100}","self-grant");
        Yap(1,"{\"type\":\"realm.grant\",\"to\":\"3\",\"n\":100}","other-faction");
        Yap(1,"{\"type\":\"realm.grant\",\"to\":\"2\",\"n\":3001}","grant-cap");
        var kasa=Yap(1,ver)["treasury"];
        Bekle((int)kasa["gold"]==997000 && (int)kasa["given"]==3000 && Para(2)==25000,"Hazineden postaya tek ödeme");
        an.Simdi+=59999;
        Yap(1,ver,"grant-wait");
        an.Simdi++;
        Yap(1,ver,"grant-cap");
        Yap(1,"{\"type\":\"realm.grant\",\"to\":\"2\",\"n\":100}","recipient-wait");
        Bekle(!Yol(Ac(1,"ulufe"),ulufe) && Komut(Teklif(ulufe,"100"))==null,"Alıcı bekliyor");
        Bekle(Satir(Ac(2,"hazine")).Count(x=>Ad(x).Contains("Doruk"))==1 &&
            !Satir(Ac(3,"hazine")).Any(x=>Ad(x).Contains("Doruk")),"Halk defteri ayrımı");
        await Posta(mod,m.DepoJson(),an.Simdi);
        an.Simdi=pazartesi+86400000L;
        Bekle(Yol(Ac(1,"ulufe"),ulufe) && Komut(Teklif(ulufe,"2991"))!=null && Komut(Teklif(ulufe,"2992"))==null,"24 saat ve yeni üst sınır");
        an.Simdi=bitis;
        Bekle(Komut(Teklif(ulufe,"100"))==null,"Hafta geçince açık teklif geçersiz");
        Yap(1,ver,"not-ruler");
        Bekle(!Yol(Ac(1,"otag"),"ulufe"),"Eski kral yetkisiz");
        Console.WriteLine("Otağ · "+halk+" · aday, oy, depozito, hafta, ferman, kart, hazine, ulufe, defter ve tek posta geçti");
    }
    static async Task Posta(Dictionary<string,string> mod,string kayit,long an)
    {
        string yol=Path.Combine(Path.GetTempPath(),"otag-"+Guid.NewGuid().ToString("N"));
        YerelDunya d=null;
        try
        {
            using(var depo=new YerelDepo(yol)) depo.Yaz(kayit);
            d=await YerelDunya.Ac(yol,mod);
            var e=d.YeniEkran();
            var h=await d.OtagOku(e,2,"hazine",an,8);
            Bekle(d.Guncel(h) && h.Tamam && h.SonucJson.Contains("Doruk"),"Kayıtlı hazine");
            async Task<string> PostaAl(int id,string metin)
            {
                var r=await d.Gonder(e,id,ToplulukSorgusu.Oku("posta"),an,9);
                var sayfa=JsonNode.Parse(await d.Menu(e,r.DurumJson,"posta",an,r.SonucJson));
                return Komut(Satir(sayfa).Single(x=>Ad(x).Contains(metin)));
            }
            var iade=await PostaAl(1,"Depoziton");
            var z=await d.Gonder(e,1,iade,an,10);
            Bekle(z.Tamam && (int)JsonNode.Parse(z.DurumJson)["akce"]==25000,"Seçim iadesi");
            var al=await PostaAl(2,"ulufe");
            var ilk=await d.Gonder(e,2,al,an,11);
            Bekle(ilk.Tamam && (int)JsonNode.Parse(ilk.DurumJson)["akce"]==28000,"Ulufe tahsilatı");
            await d.Kapat();
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
            var tekrar=await d.Gonder(e,2,al,an,12);
            var g=await d.OtagOku(e,2,"otag",an,13);
            Bekle(!tekrar.Tamam && tekrar.Kod=="no-mail" && (int)JsonNode.Parse(g.DurumJson)["akce"]==28000,"Yeniden açılış tek ödeme");
        }
        finally
        {
            if(d!=null) await d.Kapat();
            if(Directory.Exists(yol)) Directory.Delete(yol,true);
        }
    }
}
