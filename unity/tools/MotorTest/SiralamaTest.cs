using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class SiralamaTest
{
    static void Bekle(bool ok,string ad)
    {
        if(!ok) throw new Exception("Sıralama · "+ad);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string k in new[]{"siralama:p:now:2","siralama:x:m:1","siralama:c:y:0","siralama:c:d:1:0",
            "siraSec:c:__proto__:0","siraSec:p:d:1\n","siralama:p:\":1"})
        {
            try { ToplulukSorgusu.Oku(k); throw new Exception("Geçersiz filtre kabul edildi."); }
            catch(ArgumentException) { }
        }
        // Ay, hafta ve gün aynı UTC gece yarısında değişir. Büyük Sefer üç saat önce biter.
        long utc=new DateTimeOffset(2027,2,1,0,0,0,TimeSpan.Zero).ToUnixTimeMilliseconds();
        long tsi=utc-10800000;
        var an=new DunyaOrtami{Simdi=tsi-3600000,Tohum=51,Botlar=false};
        var m=DunyaMotoru.Olustur(mod);
        JsonNode Yap(int id,string k)
        {
            var r=m.Gonder(id,k,an);
            Bekle(r.Tamam,k+" "+r.Kod);
            return JsonNode.Parse(r.SonucJson);
        }
        JsonNode Ac(int id,string k)
        {
            var q=ToplulukSorgusu.Oku(k);
            var veri=q==null?"{}":Yap(id,q).ToJsonString();
            var json=m.Menu(m.OyuncuJson(id),k,an.Simdi,veri);
            Bekle(!json.Contains("undefined") && !json.Contains("NaN"),k+" metin");
            return JsonNode.Parse(json);
        }
        JsonArray Satir(JsonNode j)=>j["rows"].AsArray();
        string Ad(JsonNode x)=>(string)x["ad"];
        string Yol(JsonNode x)=>(string)x["hedef"];
        bool Ben(JsonNode x)=>(bool?)x["benimSiram"]==true;
        bool Var(JsonNode j,string s)=>Satir(j).Any(x=>Ad(x).Contains(s));
        string[] klan=new string[3];
        foreach(int id in new[]{1,2})
        {
            an.Simdi+=60000;
            var p=new{name=id==1?"Elara":"Doruk",race=id==1?"sancak":"ocak",cls="warrior"};
            Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(p),an).Tamam,"Karakter");
            Yap(id,"{\"type\":\"tut.skip\"}");
        }
        var depo=JsonNode.Parse(m.DepoJson());
        for(int id=1;id<=2;id++)
        {
            var p=depo["players"][id-1]["state"];
            p["lvl"]=25;p["akce"]=15000;p["arena"]["rating"]=1000+id*35;
            p["rk"]["fr"]=new JsonArray("pw");
        }
        m.DepoYukle(depo.ToJsonString());
        foreach(int id in new[]{1,2})
        {
            Yap(id,"{\"type\":\"arena.list\"}");
            klan[id]=(string)Yap(id,JsonSerializer.Serialize(new{type="clan.create",name=id==1?"Ay Işığı":"Gün Işığı"}))["id"];
            Yap(id,"{\"type\":\"clan.view\"}");
        }
        // Başlangıç gücünü yalnız geçici kopyada değiştir. Dönem satırlarını ortak motor oluşturur.
        depo=JsonNode.Parse(m.DepoJson());
        var belgeler=depo["docs"].AsArray().Single(x=>(string)x[0]=="clan")[1].AsArray();
        for(int id=1;id<=2;id++)
        {
            var belge=belgeler.Single(x=>(string)x["id"]==klan[id]);
            var kayit=JsonNode.Parse((string)belge["json"]);
            foreach(string per in new[]{"d","w","m"})
            {
                var a=kayit["rk"][per];
                a["b"]=(int)a["b"]-id*17;
            }
            belge["json"]=kayit.ToJsonString();
            depo["players"][id-1]["state"]["pend"]["war"]=id*3;
        }
        m.DepoYukle(depo.ToJsonString());
        foreach(int id in new[]{1,2}) Yap(id,"{\"type\":\"clan.view\"}");
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        an.Simdi=tsi-1;
        foreach(int id in new[]{1,2})
        {
            var genel=Satir(Ac(id,"siralama"));
            Bekle(Yol(genel[0])=="siraSec:p:now:0" && Yol(genel.Single(Ben))=="kart:"+id,"Genel sıram");
            foreach(var tur in new[]{"p","c"})
            foreach(var per in new[]{"now","d","w","m"})
            foreach(int fac in new[]{0,1})
            {
                var k=tur+":"+per+":"+fac;
                var ekran=Ac(id,"siralama:"+k);
                var liste=Satir(ekran);
                var sec=Satir(Ac(id,Yol(liste[0])));
                string hedef=tur=="p"?"kart:"+id:"klanKart:"+klan[id];
                Bekle(sec.Count==7 && sec.Any(x=>Yol(x)=="halkYarisi") &&
                    sec.Count(x=>Yol(x).StartsWith("siralama:"))==5,"Seçenekler "+k);
                Bekle((long)ekran["yenile"]==(per=="now"?0:utc),"UTC "+k);
                Bekle(liste.Count==4-fac && liste.All(x=>(string)x["komut"]=="") &&
                    Yol(liste[1])=="siramiBul" && Yol(liste.Single(Ben))==hedef,"Kendi satırı "+k);
                if(fac==1) Bekle(!Var(ekran,id==1?"Kragmir":"Elentha"),"Halk süzgeci "+k);
                if(per!="now") Bekle(Ad(liste[2]).Contains("+"+(fac==1?id:2)*(tur=="p"?35:17)+" "),"Kazanca göre sıra "+k);
                if(per=="now" && fac==0) Bekle(Satir(Ac(id,hedef)).Count>0,"Ayrıntı "+hedef);
            }
            var durum=m.DepoJson();
            var red=m.Gonder(id,"{\"type\":\"rank.claim\"}",an);
            Bekle(!red.Tamam && red.Kod=="closed" && durum==m.DepoJson(),"Kapalı ödül");
            Bekle((string)Yap(id,"{\"type\":\"rank.info\"}")["frames"][0]=="pw","Kazanılmış çerçeve");
        }
        // Uzun tabloda gerçek sıra, kaynak satırından farklıdır (filtre ve atlama düğmeleri).
        var yapayOncesi=m.DepoJson();
        an.Botlar=true;
        foreach(string tur in new[]{"p","c"})
        {
            var k="siralama:"+tur+":now:0";
            var liste=Satir(Ac(1,k));
            int indeks=liste.IndexOf(liste.Single(Ben));
            Bekle(liste.Count>7 && indeks>=2 && Ad(liste[indeks]).StartsWith("#"+(indeks-1)+" · "),"Uzun tablo "+k);
            foreach(int adet in new[]{4,5})
            {
                int sayfa=DefterDuzeni.Sayfa(k,indeks,adet);
                Bekle(liste.Skip(sayfa*adet).Take(adet).Any(Ben),"Sırama git "+k);
            }
            var bot=liste.First(x=>Yol(x).StartsWith(tur=="p"?"kart:bot:":"klanKart:bot-"));
            Bekle(Satir(Ac(1,Yol(bot))).Count>0,"Yapay kart "+k);
        }
        an.Botlar=false;
        m.DepoYukle(yapayOncesi);
        Ac(1,"halkYarisi");
        var savas=Ac(2,"halkYarisi");
        Bekle((long)savas["yenile"]==tsi && Var(savas,"Kragmir 3 puan önde") && Var(savas,"Katkın 6"),"Büyük Sefer");
        Bekle(Var(Ac(2,"halkYarisi"),"Katkın 6 puan"),"Çift katkı");
        an.Simdi=tsi;
        savas=Ac(1,"halkYarisi");
        Bekle(Var(savas,"Kragmir kazandı") && Var(savas,"İki halk eşit") && Var(savas,"Katkın 0") &&
            (long)savas["yenile"]==tsi+3*86400000,"TSİ hafta devri");
        an.Simdi=utc-1;
        foreach(string per in new[]{"d","w","m"})
            Bekle(Var(Ac(1,"siralama:p:"+per+":0"),"+70 puan"),"UTC öncesi "+per);
        an.Simdi=utc;
        foreach(string per in new[]{"d","w","m"})
        foreach(string tur in new[]{"p","c"})
        {
            var yeni=Ac(1,"siralama:"+tur+":"+per+":0");
            Bekle((long)yeni["yenile"]>utc && Satir(yeni).Count==2 && !Satir(yeni).Any(Ben) &&
                !Satir(yeni).Any(x=>Yol(x)=="siramiBul"),"Boş dönem "+per);
        }
        an.Simdi=tsi+3*86400000;
        savas=Ac(2,"halkYarisi");
        Bekle(Var(savas,"Etkin değil") && (long)savas["yenile"]==tsi+7*86400000,"Bonus sonu");
        Console.WriteLine("Sıralama · 32 görünüm, iki klan, iki halk, kendi satırı, üç UTC sınırı, TSİ haftası, tek katkı, çerçeve ve kapalı ödül geçti.");
    }
}
