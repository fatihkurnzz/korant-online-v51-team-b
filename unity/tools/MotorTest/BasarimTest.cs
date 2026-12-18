using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class BasarimTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Başarımlar · "+neden);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        using var kaynak=Process.Start(new ProcessStartInfo("node"){
            WorkingDirectory=kok,RedirectStandardOutput=true,UseShellExecute=false,
            ArgumentList={"--input-type=module","-e",
                "import {ACH} from './oyun-son/shared/meta.js';"+
                "console.log(JSON.stringify(ACH.map(a=>({...a,metin:a.tiers.map(n=>a.text(n))}))));"}
        });
        string veri=kaynak.StandardOutput.ReadToEnd();
        kaynak.WaitForExit();
        Bekle(kaynak.ExitCode==0,"Web listesi");
        var liste=JsonNode.Parse(veri).AsArray();
        Bekle(liste.Count==41 && liste.Sum(a=>a["tiers"].AsArray().Count)==119,"Kapsam");
        foreach(var halk in new[]{"sancak","ocak"}) Oyna(mod,liste,halk);
    }

    static void Oyna(Dictionary<string,string> mod,JsonArray liste,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=23,Botlar=false};
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Ekin",race=halk,cls="warrior"}),saat).Tamam,"Karakter");
        Bekle(m.Gonder(1,"{\"type\":\"tut.skip\"}",saat).Tamam,"Öğretici");
        var once=m.DepoJson();
        var depo=JsonNode.Parse(once);
        var p=depo["players"][0]["state"];
        string Yol(JsonNode r)=>(string)r["hedef"];
        string Komut(JsonNode r)=>(string)r["komut"];
        string Etiket(JsonNode r)=>(string)r["etiket"];
        string Ad(JsonNode r)=>(string)r["ad"];
        JsonArray Ac(string k)
        {
            string ham=m.Menu(p.ToJsonString(),k,saat.Simdi);
            Bekle(!ham.Contains("undefined") && !ham.Contains("NaN"),k);
            var satir=JsonNode.Parse(ham)["rows"].AsArray();
            if(ProfilPortresi.Basarim(k))
                Bekle(DefterDuzeni.Kapasite(k,4)==6 && satir.All(x=>Komut(x)=="" &&
                    (double)x["ilerleme"]>=0 && (double)x["ilerleme"]<=1),"İlerleme "+k);
            return satir;
        }
        p["ach"]["t"]=new JsonObject();
        p["stats"]["upOk"]=9;
        var kilit=Ac("unvan");
        var bolum=Ac("basarim");
        Bekle(kilit.Any(x=>Yol(x)=="basarim") && kilit.Any(x=>Yol(x)=="basarimBonus") &&
            bolum.Count==12 && Yol(bolum[0])=="basarimlar:all" && Yol(bolum[1])=="basarimBonus","Giriş");
        foreach(string k in new[]{"basarimlar:","basarimlar:constructor","basarimlar:mine:x","basarimHedef:upok:0","basarimHedef:yok"})
            Bekle(Ac(k).Count==0,"Geçersiz yol "+k);
        var tum=Ac(Yol(bolum[0]));
        Bekle(tum.Count==liste.Count && tum.Select(x=>(double)x["ilerleme"]).SequenceEqual(
            tum.Select(x=>(double)x["ilerleme"]).OrderByDescending(x=>x)),"Yakınlık sıralaması");
        var gruplar=new HashSet<string>();
        foreach(var grup in bolum.Skip(2))
        {
            string k=Yol(grup);
            var kayitlar=Ac(k);
            var beklenen=liste.Where(a=>"basarimlar:"+(string)a["cat"]==k);
            Bekle(kayitlar.Select(Ad).SequenceEqual(beklenen.Select(a=>(string)a["name"])),"Grup "+k);
            foreach(var x in kayitlar)
            {
                string hedef=Yol(x);
                Bekle(gruplar.Add(hedef),hedef);
                var a=liste.Single(y=>"basarimHedef:"+(string)y["id"]==hedef);
                var detay=Ac(hedef);
                Bekle(kilit.Any(y=>Yol(y)==hedef && Komut(y)=="" && Ad(y).StartsWith((string)a["title"])) &&
                    Etiket(detay[0])=="Kilitli" && Yol(detay.Last())=="basarimBonus" && detay.All(y=>Komut(y)==""),
                    "Kilitli kart "+hedef);
                var metin=a["metin"].AsArray();
                Bekle(detay.Count==metin.Count+2,hedef);
                for(int i=0;i<metin.Count;i++)
                    Bekle(Ad(detay[i+1])==(i+1)+". "+(string)metin[i],hedef+" · "+Ad(detay[i+1])+" / "+(string)metin[i]);
            }
        }
        Bekle(gruplar.SetEquals(tum.Select(Yol)) && Etiket(Ac("basarimHedef:upok")[1])=="9 / 10","Dokuz başarılı basma");
        Bekle(once==m.DepoJson(),"İnceleme sırasında yazım");
        p["stats"]["upOk"]=1;
        p["ach"]["t"]["upok"]=2;
        var kazanilan=Ac("basarimHedef:upok");
        Bekle(Etiket(kazanilan[1])=="Tamamlandı" && Etiket(kazanilan[2])=="Tamamlandı" &&
            Etiket(kazanilan[3])=="1 / 500" && Etiket(kazanilan[0])=="Seç","Düşen sayaç kazanılmış hakkı silemez");
        m.DepoYukle(depo.ToJsonString());
        var g=m.Gonder(1,Komut(kazanilan[0]),saat);
        Bekle(g.Tamam,"Unvan seçimi");
        m.DepoYukle(m.DepoJson());
        p=JsonNode.Parse(m.OyuncuJson(1));
        var takili=Ac("basarimHedef:upok")[0];
        Bekle((string)p["ach"]["title"]=="upok" && Etiket(takili)=="Kaldır","Yeniden açılış");
        var kaldir=m.Gonder(1,Komut(takili),saat);
        Bekle(kaldir.Tamam && JsonNode.Parse(kaldir.DurumJson)["ach"]["title"]==null &&
            (int)JsonNode.Parse(kaldir.DurumJson)["ach"]["t"]["upok"]==2,"Unvan kaldırma");
        foreach(var a in liste) p["ach"]["t"][(string)a["id"]]=a["tiers"].AsArray().Count;
        var bonus=Ac("basarimBonus");
        Bekle(bonus.Count==3 && bonus.All(x=>Ad(x).EndsWith("+%5") && Etiket(x).EndsWith("10 etkin") &&
            (double)x["ilerleme"]==1),"Kalıcı sınır");
        Bekle(Ac("basarimlar:all").All(x=>Etiket(x).StartsWith("Tamamlandı")),"Son hedef");
        p["ach"]["t"]["upok"]=0;
        Bekle(Yol(Ac("basarimlar:all")[0])=="basarimHedef:upok","Tamamlananlar sonda");
        Console.WriteLine("Başarımlar · "+halk+" · 10 grup, 41 unvan, 119 hedef, sıralama, kalıcı hak, üç bonus sınırı ve kayıt dönüşü geçti");
    }
}
