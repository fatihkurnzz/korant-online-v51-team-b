using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;
using static Oyun;

// UT5-D: gerçek Örs başarısızlığı ve gerçek Meydan yenilgisi ana görevleri yanlış ilerletmemeli, geriletmemeli, kilitlememeli.
static class BasarisizlikTest
{
    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(var halk in new[]{"sancak","ocak"})
        {
            Ors(mod,halk);
            Meydan(mod,halk);
        }
    }

    static Dictionary<string,string> Durumlar(Oyun o)
    {
        var d=new Dictionary<string,string>();
        for(int i=1;i<=64;i++) { string id="m"+i.ToString("00"); d[id]=Tus(o.Satir("anaAdim:"+id)[0]); }
        return d;
    }
    static void Fark(Dictionary<string,string> once,Dictionary<string,string> sonra,string[] izinli,string konu)
    {
        var degisen=once.Keys.Where(k=>once[k]!=sonra[k]).ToArray();
        Bekle(degisen.All(izinli.Contains),konu+" beklenmeyen görev değişimi: "+string.Join(", ",degisen.Select(k=>k+" "+once[k]+"→"+sonra[k])));
    }
    static JsonObject Bitti(params string[] ids)
    {
        var d=new JsonObject();
        foreach(var id in ids) d[id]=1;
        return d;
    }

    static void Ors(Dictionary<string,string> mod,string halk)
    {
        var o=new Oyun(mod,halk);
        o.Kur(p=>{
            p["lvl"]=45; p["akce"]=10000000; p["stones"]=new JsonArray(999,999,999);
            p["stats"]["upOk"]=0; p["stats"]["upFail"]=0;
            p["ach"]["c"]["plus"]=6;
            p["mq"]=new JsonObject{["done"]=Bitti("m01","m04","m09","m12","m13","m25","m41")};
            int id=(int)p["nextItem"];
            p["items"].AsArray().Add(new JsonObject{["id"]=id,["b"]="w:sword:0",["p"]=4,["g"]=0});
            p["items"].AsArray().Add(new JsonObject{["id"]=id+1,["b"]="w:sword:0",["p"]=6,["g"]=0});
            p["nextItem"]=id+2;
        });
        int dort=(int)o.P()["nextItem"]-2, alti=dort+1;
        var taban=o.M.DepoJson();
        var once=Durumlar(o);
        Bekle(once["m05"]=="0/1" && once["m42"]=="6/7","Örs başlangıcı");
        string bulunan=null;
        JsonNode Dene(int id,string hedef)
        {
            for(uint t=1;t<=400;t++)
            {
                o.M.DepoYukle(taban);
                o.An.Tohum=t;
                var r=o.Gonder(JsonSerializer.Serialize(new{type="anvil.upgrade",id}));
                Bekle(r.Tamam,"Örs "+r.Kod+" "+r.Mesaj);
                var s=JsonNode.Parse(r.SonucJson);
                if((string)s["out"]==hedef) { bulunan=hedef+"@"+t; return s; }
            }
            throw new Exception("Örs "+hedef+" sonucu 400 tohumda bulunamadı");
        }
        foreach(var (id,hedef,arti) in new[]{(dort,"fail",4),(alti,"drop",5)})
        {
            var s=Dene(id,hedef);
            Bekle(!(bool)s["ok"] && (int)s["plus"]==arti && (int)o.P()["stats"]["upFail"]==1 && (int)o.P()["stats"]["upOk"]==0 &&
                (int)o.P()["ach"]["c"]["plus"]==6,"Gerçek başarısızlık "+hedef);
            o.Yukle();
            var sonra=Durumlar(o);
            Bekle(sonra["m05"]=="1/1" && o.Satir("anaAdim:m05").Any(x=>Tus(x)=="Ödülü al"),"Örs başarısızlığı m05'i tamamlamalı ("+hedef+")");
            Bekle(sonra["m16"]==once["m16"] && sonra["m27"]==once["m27"] && sonra["m42"]==once["m42"] && once["m42"]=="6/7",
                "Artı görevleri ilerlemedi ve gerilemedi ("+hedef+")");
            Fark(once,sonra,new[]{"m05"},"Örs "+hedef);
            int tas=(int)o.P()["stones"][0];
            o.Yap(Komut(o.Satir("anaAdim:m05").Single(x=>Tus(x)=="Ödülü al")));
            o.Yukle();
            o.Yap("{\"type\":\"mq.claim\",\"id\":\"m05\"}","claimed");
            Bekle((int)o.P()["stones"][0]==tas+2 && Tus(o.Satir("anaAdim:m05")[0])=="Alındı","m05 tek ödeme");
            Bekle(Tus(o.Satir("anaAdim:m09")[0])=="Alındı" && Tus(o.Satir("anaAdim:m42")[0])=="6/7","Sonraki görevler kilitlenmedi");
            Console.WriteLine($"UT5-D · {halk} · Örs '{hedef}' ({bulunan}, +{arti}): m05 hazır ve tek ödeme, m16/m27/m42 değişmedi, başka görev değişmedi GEÇTİ");
        }
    }

    static void Meydan(Dictionary<string,string> mod,string halk)
    {
        var o=new Oyun(mod,halk,"mage");
        o.Kur(p=>{
            p["lvl"]=12; p["akce"]=100000;
            p["heroes"]["h0"]["eq"]=new JsonObject();
            p["mq"]=new JsonObject{["done"]=Bitti("m01","m04","m09","m12","m24","m33","m41","m45","m46","m48","m50","m52")};
        });
        var taban=o.M.DepoJson();
        var once=Durumlar(o);
        Bekle(once["m13"]=="0/1" && once["m17"]=="Kilitli" && once["m34"]=="0/10" && once["m55"]=="0/50","Meydan başlangıcı");
        JsonNode sonuc=null; int deneme=0;
        for(uint t=1;t<=30 && sonuc==null;t++)
        {
            deneme++;
            o.M.DepoYukle(taban);
            o.An.Tohum=1000+t*7;
            var liste=o.Ac("arena")["rows"].AsArray().Where(x=>(Komut(x)??"").Contains("\"opp\"")).ToArray();
            Bekle(liste.Length>0,"Meydan rakibi yok");
            // En güçlü görünen rakibi seç: menü sırası değil, onay metni yeterli; burada son satır.
            o.Yap(Komut(liste[(int)(t%(uint)liste.Length)]));
            var b=o.M.SavasOku(1);
            Bekle(b!=null && b.Kip=="arena","Meydan savaşı başlamadı");
            var savas=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=savas.Baslat();
            int i=0;
            while(r.Bitti==null && i<400)
            {
                o.An.Simdi+=1000; o.An.Tohum++;
                var h=savas.OtoSecim();
                var hamle=o.M.Gonder(1,o.M.Hamle(b.Id,i++,h.BeceriId,h.HedefId),o.An);
                Bekle(hamle.Tamam,"Hamle "+hamle.Kod);
                r=savas.Ilerle(h.BeceriId,h.HedefId,o.M.Nonce(hamle.SonucJson));
            }
            var s=o.Yap(JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()}));
            if(!(bool)s["win"] && s["draw"]==null && r.Bitti=="B") sonuc=s;
        }
        Bekle(sonuc!=null,"30 denemede gerçek Meydan yenilgisi bulunamadı");
        var a=o.P()["arena"];
        Bekle((int)a["losses"]==1 && (int)(a["wins"]??0)==0 && (int)sonuc["rating"]<=0,"Yenilgi kaydı");
        o.Yukle();
        var sonra=Durumlar(o);
        Bekle(sonra["m13"]=="1/1" && o.Satir("anaAdim:m13").Any(x=>Tus(x)=="Ödülü al") && sonra["m34"]=="0/10" && sonra["m55"]=="0/50" && sonra["m17"]=="Kilitli","Yenilgi m13'ü tamamlar, zafer görevlerini ilerletmez");
        Fark(once,sonra,new[]{"m13"},"Meydan yenilgisi");
        o.Yap(Komut(o.Satir("anaAdim:m13").Single(x=>Tus(x)=="Ödülü al")));
        o.Yukle();
        Bekle(Tus(o.Satir("anaAdim:m13")[0])=="Alındı" && Tus(o.Satir("anaAdim:m17")[0])=="1/3" &&
            Yol(o.Satir("anaAdim:m17").Single(x=>Tus(x)=="Git"))=="arena","Yenilgi m17'de sayılır, Meydan'a yönlendirir");
        o.Yap("{\"type\":\"mq.claim\",\"id\":\"m13\"}","claimed");
        o.Yap("{\"type\":\"mq.claim\",\"id\":\"m17\"}","not-done");
        o.Yap("{\"type\":\"mq.claim\",\"id\":\"m34\"}","not-done");
        Console.WriteLine($"UT5-D · {halk} · gerçek Meydan yenilgisi ({deneme}. deneme, puan {sonuc["rating"]}): m13 hazır ve tek ödeme, m17 1/3, m34/m55 0, başka görev değişmedi GEÇTİ");
    }
}
