using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Yalnız geçici kayıtlar. Seviye, üyelik ve haklar test için hazırlanır.
static class HizliAvTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Keşif ve Hızlı Av · "+neden);
    }
    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }
    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=51,Botlar=false};
        var gir=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),an);
        Bekle(gir.Tamam,gir.Kod);
        JsonNode Yap(string komut,string ret=null)
        {
            var once=ret==null?null:m.DepoJson();
            var r=m.Gonder(1,komut,an);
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
        JsonNode Menu(string k)
        {
            string s=m.Menu(m.OyuncuJson(1),k,an.Simdi);
            Bekle(!s.Contains("undefined") && !s.Contains("NaN"),k+" metni");
            return JsonNode.Parse(s);
        }
        JsonArray Satir(string k)=>Menu(k)["rows"].AsArray();
        string Komut(JsonNode s)=>(string)s["komut"];
        JsonNode Sec(string k,string ad)=>Satir(k).Single(s=>((string)s["ad"]).Contains(ad));
        long Son(string k)=>(long)Menu(k)["yenile"];
        Yap("{\"type\":\"tut.skip\"}");
        string Ad(JsonNode x)=>(string)x["ad"];
        string Yol(JsonNode x)=>(string)x["hedef"];
        string Tus(JsonNode x)=>(string)x["etiket"];
        int Say(string k)=>(int)P()[k];
        JsonNode Av()
        {
            var bilgi=Yap(Sefer.Sorgu("hizliAv"));
            var json=m.Menu(m.OyuncuJson(1),"hizliAv",an.Simdi,bilgi.ToJsonString());
            Bekle(!json.Contains("undefined")&&!json.Contains("NaN"),"Av panosu");
            return JsonNode.Parse(json);
        }
        JsonArray Liste()=>Av()["rows"].AsArray();
        string Islem(string ad)=>Komut(Liste().Single(x=>Tus(x)==ad));
        void Gir()=>Yap("{\"type\":\"ping\"}");
        var bas=an.Simdi;
        string basla=Komut(Sec("kesif","15 dakika"));
        Bekle(Satir("kesif").Count(x=>Komut(x)!="")==4 && Tus(Sec("kesif","24 saat"))=="Premium","Süreler");
        Bekle(Satir("sefer").Any(x=>Yol(x)=="hizliAv") && Yol(Sec("quests","jetonu ·"))=="hizliAv","Av bağlantıları");
        Yap("{\"type\":\"kesif.start\",\"dur\":\"k24\"}","no-premium");
        var ilan=Ad(Sec("kesif","15 dakika"));
        var kesif=Yap(basla)["kesif"];
        long bitis=bas+900000;
        Bekle(Son("kesif")==bitis && ilan.Contains(kesif["akce"]+" Akçe · "+kesif["xp"]+" XP"),"Süre ve öngörü");
        Bekle(!Liste().Any(x=>Komut(x).Contains("quick.run")),"Keşifte av");
        Yap("{\"type\":\"battle.start\",\"stage\":\"1-1\"}","kesif");
        Yap(basla,"kesif-active");
        var don=Komut(Sec("kesif","sonlandır"));
        int ilk=Say("akce");
        Yap(don);
        Bekle(Say("akce")==ilk && P()["kesif"]==null,"Erken dönüş");
        var ikinci=Yap(basla)["kesif"];
        Yukle();
        an.Simdi=bitis-1;
        Gir();
        Bekle(Son("kesif")==bitis && Satir("kesif").All(x=>Tus(x)!="Ödülü al"),"Erken ödül");
        Yap("{\"type\":\"kesif.claim\"}","kesif-active");
        an.Simdi++;
        Gir();
        Yap("{\"type\":\"kesif.cancel\",\"id\":"+(int)ikinci["id"]+"}","kesif-done");
        var al=Komut(Sec("kesif","tamamlandı"));
        var odul=Yap(al);
        Yukle();
        var tekrar=Yap(al);
        Bekle((bool)tekrar["done"] && (int)odul["id"]==(int)ikinci["id"] &&
            Say("akce")==ilk+(int)ikinci["akce"] && (int)P()["daily"]["q"]["kesif"]==1,"Tek teslim");
        Bekle(Tus(Sec("quests","Keşif ödülü"))=="Al","Günlük keşif");
        var normal=m.DepoJson();
        Kur(p=>{p["premium"]["tier"]=1;p["premium"]["until"]=an.Simdi+1000;});
        var uzun=Sec("kesif","24 saat");
        Bekle(Son("kesif")==an.Simdi+1000 && Tus(uzun)=="Keşfe çık","Üyelik süresi");
        var sabit=Yap(Komut(uzun))["kesif"];
        Bekle((int)sabit["mult"]==2 && Ad(uzun).Contains(sabit["akce"]+" Akçe"),"Üyelik öngörüsü");
        an.Simdi+=1001;
        Gir();
        Bekle(Son("kesif")==bitis+86400000 && Ad(Satir("kesif")[0]).Contains("×2"),"Üyelik sonrası");
        an.Simdi=Son("kesif");
        Gir();
        var teslim=Yap(Komut(Sec("kesif","tamamlandı")));
        Bekle((int)teslim["akce"]==(int)sabit["akce"] && (int)teslim["mult"]==2,"24 saatlik kazanç");
        an.Simdi=bitis;
        m.DepoYukle(normal);
        Kur(p=>{p["lvl"]=65;p["energy"]=120;p["avTok"]=1;});
        var once=m.DepoJson();
        Kur(p=>{
            var a=p["items"].AsArray();
            while(a.Count<120) a.Add(new JsonObject{["id"]=1200+a.Count,["b"]="j:ring:0",["g"]=0,["p"]=0});
        });
        Bekle(Liste().Any(x=>Yol(x)=="canta") && Komut(Liste()[0])=="","Dolu çanta");
        m.DepoYukle(once);
        var ilkAv=Av();
        Bekle(m.DepoJson()==once,"Önizlemede kayıt değişti");
        var savas=ilkAv["rows"][0];
        string av=Komut(savas);
        Bekle(av.Contains("quick.run") && av.Contains("1-1") && (string)savas["uyari"]!="","Av başlatma "+savas);
        Yap("{\"type\":\"quick.run\",\"stage\":\"1-2\"}","hav-stage");
        Yap("{\"type\":\"quick.skip\",\"via\":\"tok\"}","hav-nocd");
        var zafer=Yap(av);
        Bekle((bool)zafer["win"] && Say("energy")==114 && (int)P()["stages"]["1-1"]>0 && P()["battle"]==null,"Savaş ve enerji");
        var rapor=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"avSonucu",an.Simdi,zafer.ToJsonString()));
        Bekle(((string)rapor["baslik"]).Contains("Zafer") && (int)P()["daily"]["q"]["win"]==1,"Sonuç ve görev");
        Yukle();
        var son=an.Simdi+300000;
        Bekle((long)Av()["yenile"]==son && Son("vs:0:1-1")==son,"Ortak bekleme");
        Yap("{\"type\":\"battle.start\",\"stage\":\"1-1\"}","hav-cd");
        Yap(av,"hav-stage");
        Bekle(Yol(Satir("vs:0:1-1")[0])=="hizliAv" && Komut(Satir("vs:0:1-1")[0])=="","Beklemeden av panosuna geçiş");
        var bekleme=m.DepoJson();
        var kullan=Islem("Jeton kullan");
        Kur(p=>p["avTok"]=0);
        Yap(kullan,"no-token");
        Bekle(!Liste().Any(x=>Komut(x).Contains("quick.skip")),"Jetonsuz geçiş");
        m.DepoYukle(bekleme);
        Yap(kullan);
        Yukle();
        Bekle(Say("avTok")==0 && (long)P()["hav"]["until"]==0 &&
            Komut(Liste()[0]).Contains("1-2"),"Atla ve yeni hedef");
        Yap(kullan,"hav-nocd");
        m.DepoYukle(bekleme);
        Kur(p=>{p["premium"]["tier"]=1;p["premium"]["until"]=an.Simdi+200000;});
        Bekle((long)Av()["yenile"]==an.Simdi+200000,"Beklerken üyelik sonu");
        var hak=Islem("Hakkı kullan");
        var uye=m.DepoJson();
        Kur(p=>p["daily"]["havFree"]=3);
        Bekle(Liste().Any(x=>Tus(x)=="Hak bitti" && Komut(x)=="") && Islem("Jeton kullan")==kullan,"Üyelik sınırı");
        m.DepoYukle(uye);
        Yap(hak);
        Bekle(Say("avTok")==1 && (int)P()["daily"]["havFree"]==1,"Üyelik hakkı");
        m.DepoYukle(bekleme);
        an.Simdi=son-1;
        Gir();
        Bekle(Islem("Jeton kullan")==kullan,"Son milisaniye");
        an.Simdi++;
        Gir();
        Yap(kullan,"hav-nocd");
        Bekle(Say("avTok")==1 && Komut(Liste()[0]).Contains("quick.run"),"Süre dolduktan sonra jeton");
        Kur(p=>{p["energy"]=0;p["energyAt"]=an.Simdi;});
        var yetersiz=Av();
        Bekle(Komut(yetersiz["rows"][0])=="" && (string)yetersiz["sayac"]=="Enerji","Enerji sınırı");
        an.Simdi=(long)yetersiz["yenile"];
        Gir();
        Bekle(Komut(Liste()[0]).Contains("quick.run"),"Enerji dönüşü");
        Console.WriteLine($"Keşif ve Hızlı Av · {halk} · erken dönüş, 15 dk, 24 saat, kayıt, savaş, ortak süre, jeton, üyelik ve enerji geçti");
    }
}
