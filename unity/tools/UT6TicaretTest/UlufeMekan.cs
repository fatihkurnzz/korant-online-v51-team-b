using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static partial class TicaretTest
{
    // Sentetik kral: aynı haftanın hazine belgesinde 1 numaralı oyuncu taht sahibi (seçim akışı OtagTest'te ayrıca denetli).
    static void KralYap(Dunya d,string halk,long altin)
    {
        d.Yap(1,"{\"type\":\"realm.view\"}");
        var dump=JsonNode.Parse(d.M.DepoJson());
        var satir=dump["docs"].AsArray().First(x=>(string)x[0]=="realm")[1].AsArray().First(r=>(string)r["id"]==halk);
        var R=JsonNode.Parse((string)satir["json"]);
        R["gold"]=altin; R["base"]=altin; R["given"]=0; R["rec"]=new JsonObject(); R["lastGrant"]=0;
        R["botAt"]=d.Saat.Simdi;
        R["ruler"]=new JsonObject{["id"]="1",["name"]=(string)d.P(1)["name"],["lvl"]=30,["at"]=d.Saat.Simdi};
        satir["json"]=R.ToJsonString();
        d.M.DepoYukle(dump.ToJsonString());
    }
    static JsonNode OtagSayfa(Dunya d,int id,string k)
    {
        var r=d.M.OtagOku(id,k,d.Saat);
        Bekle(r.Tamam,"Otağ "+k+" "+r.Kod);
        return d.Menu(id,k,r.SonucJson).AsObject().Also(x=>x["__veri"]=r.SonucJson);
    }
    static JsonNode Also(this JsonObject o,Action<JsonObject> a){ a(o); return o; }
    static JsonNode UlufeTeklif(Dunya d,int id,string veri,string alan,string metin)=>
        JsonNode.Parse(d.M.Menu(d.M.OyuncuJson(id),"otagTeklif",d.Saat.Simdi,JsonSerializer.Serialize(new{liste=veri,alan,metin})));

    // UT6-U · Kral ve normal oyuncu ulufesi (botlar açık): oyuncuya tek posta, yapay alıcıya posta yok, hazineden tek düşüm.
    public static void Ulufe(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"})
        {
            var d=new Dunya(mod,halk,halk);
            d.Kur(2,p=>{p["lvl"]=25;});
            d.Kur(1,p=>{p["lvl"]=30;});
            d.Saat.Simdi=(long)d.P(2)["createdAt"]+3*Gun+3600000;
            d.Yap(2,"{\"type\":\"ping\"}"); // 'seen' kaydı: alıcı listesi
            KralYap(d,halk,1000000);
            // Normal oyuncu: dağıtım yok, komut reddi.
            var halkOtag=OtagSayfa(d,2,"otag")["rows"].AsArray();
            Bekle(!halkOtag.Any(x=>(string)x["hedef"]=="ulufe") && halkOtag.Any(x=>Ad(x).Contains("yalnızca seçilmiş kral")),"Normal oyuncuda ulufe yok");
            d.Yap(2,"{\"type\":\"realm.grant\",\"to\":\"1\",\"n\":100}","not-ruler");
            // Kral → oyuncu: hazine −n, posta +n, defter korunur, tek tahsilat.
            var sayfa=OtagSayfa(d,1,"ulufe");
            string veri=(string)sayfa["__veri"];
            var rows=sayfa["rows"].AsArray();
            Bekle(rows.Any(x=>(string)x["hedef"]=="yaz:ulufe:2"),"Oyuncu alıcı satırı "+string.Join(" | ",rows.Select(x=>(string)x["hedef"])));
            var teklif=UlufeTeklif(d,1,veri,"yaz:ulufe:2","500");
            Bekle(Komut(teklif)!="","Ulufe teklifi: "+(string)teklif["uyari"]);
            long defter0=d.Defter(), h0=d.Hazine(halk);
            d.Yap(1,Komut(teklif));
            Bekle(d.Hazine(halk)==h0-500 && d.PostaAkce(2)==500 && d.Defter()==defter0,"Hazineden oyuncuya tek ulufe");
            d.Yap(1,Komut(teklif),"grant-wait");
            var posta=d.Ac(2,"posta").Single(x=>Ad(x).Contains("ulufe"));
            long a0=(long)d.P(2)["akce"];
            d.Yap(2,Komut(posta)); d.Yukle(); d.Yap(2,Komut(posta),"no-mail");
            Bekle((long)d.P(2)["akce"]==a0+500 && d.Defter()==defter0,"Ulufe bir kez tahsil");
            // Kral → yapay alıcı (60 sn sonra): posta yok, hazineden tek düşüm.
            d.Saat.Simdi+=60000;
            sayfa=OtagSayfa(d,1,"ulufe");
            veri=(string)sayfa["__veri"];
            var yapay=sayfa["rows"].AsArray().Where(x=>((string)x["hedef"]).StartsWith("yaz:ulufe:bot:")).ToArray();
            Bekle(yapay.Length>=2,"Yapay alıcılar "+yapay.Length);
            string alan=(string)yapay[0]["hedef"];
            var t2=UlufeTeklif(d,1,veri,alan,"300");
            Bekle(((string)t2["uyari"]).Contains("Posta oluşmaz") && Komut(t2)!="","Yapay alıcı teklifi");
            int posta0=d.Belgeler("mail").Count(), defterSatir0=d.Belgeler("grant").Count();
            defter0=d.Defter(); h0=d.Hazine(halk);
            d.Yap(1,Komut(t2));
            Bekle(d.Hazine(halk)==h0-300 && d.Defter()==defter0-300 && d.Belgeler("mail").Count()==posta0 &&
                d.Belgeler("grant").Count()==defterSatir0+1,"Yapay alıcıya posta yok, tek düşüm ve tek defter satırı");
            d.Yap(1,Komut(t2),"grant-wait");
            d.Saat.Simdi+=60000;
            d.Yap(1,Komut(t2),"recipient-wait");
            Bekle(d.Hazine(halk)==h0-300,"Tekrarlarda ikinci düşüm yok");
            Console.WriteLine($"UT6-U · {halk} · normal oyuncu reddi, oyuncuya 500 tek posta, yapay alıcıya 300 postasız tek düşüm, bekleme ve tekrar reddi GEÇTİ");
        }
    }

    // UT6-M · Han ve Ahır: görünüm Akçe/Yakut yetmezken de düğme sunar; kural reddeder ve bedel almaz.
    public static void Mekan(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"})
        {
            var d=new Dunya(mod,halk);
            d.Kur(1,p=>{p["lvl"]=25;p["akce"]=0;p["yakut"]=0;p["energy"]=70;p["energyAt"]=d.Saat.Simdi;});
            var han=d.Menu(1,"han")["rows"].AsArray().Where(x=>Komut(x).Contains("han.drink")).ToArray();
            Bekle(han.Length>0,"Han teklifleri");
            foreach(var x in han) d.Yap(1,Komut(x),"*");
            var ahir=d.Menu(1,"ahir")["rows"].AsArray().Where(x=>((string)x["hedef"]??"").StartsWith("ahir:")).Select(x=>(string)x["hedef"]).First();
            var acma=d.Menu(1,ahir)["rows"].AsArray().Where(x=>Komut(x).Contains("ahir.unlock")).ToArray();
            Bekle(acma.Length>=1,"Açma seçeneği");
            foreach(var x in acma) d.Yap(1,Komut(x),"*");
            d.Kur(1,p=>{p["akce"]=1000000;});
            d.Yap(1,Komut(acma.First(x=>Komut(x).Contains("akce"))));
            d.Kur(1,p=>{p["akce"]=0;});
            var besle=d.Menu(1,ahir)["rows"].AsArray().Single(x=>Komut(x).Contains("ahir.feed"));
            d.Yap(1,Komut(besle),"*");
            Bekle((long)d.P(1)["akce"]==0 && (long)d.P(1)["yakut"]==0,"Yetersiz bakiyede bedel yok (her ret depo değişmeden döndü)");
            Console.WriteLine($"UT6-M · {halk} · Han {han.Length} içecek, Ahır açma ve besleme yetersiz bakiyede bedelsiz ret GEÇTİ");
        }
    }
}
