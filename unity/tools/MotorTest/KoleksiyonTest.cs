using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class KoleksiyonTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Koleksiyon · "+neden);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        var baslat=new ProcessStartInfo("node") {
            WorkingDirectory=kok,RedirectStandardOutput=true,UseShellExecute=false,
            ArgumentList={"--input-type=module","-e",
                "import {collectionView} from './oyun-son/shared/collection.js';"+
                "import './oyun-son/js/adlar-tr.js';console.log(JSON.stringify(collectionView({}).items))"}
        };
        using var kaynak=Process.Start(baslat);
        var veri=kaynak.StandardOutput.ReadToEnd();
        kaynak.WaitForExit();
        Bekle(kaynak.ExitCode==0,"Web kataloğu");
        var taban=JsonNode.Parse(veri).AsArray();
        foreach(var halk in new[]{"sancak","ocak"}) Oyna(mod,taban,halk);
    }

    static void Oyna(Dictionary<string,string> mod,JsonArray taban,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=23,Botlar=false};
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),saat).Tamam,"Karakter");
        Bekle(m.Gonder(1,"{\"type\":\"tut.skip\"}",saat).Tamam,"Öğretici");
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        var once=m.DepoJson();
        string Yol(JsonNode r)=>(string)r["hedef"];
        string Komut(JsonNode r)=>(string)r["komut"];
        JsonArray Ac(string k)
        {
            var ham=m.Menu(p.ToJsonString(),k,saat.Simdi);
            Bekle(!ham.Contains("undefined") && !ham.Contains("NaN"),k);
            return JsonNode.Parse(ham)["rows"].AsArray();
        }
        const string ana="kitapKoleksiyon", odul="koleksiyonOdul", tum="kitapGrup:all:0";
        var giris=Ac("unvan");
        Bekle(giris.Any(x=>Yol(x)==ana) && giris.Any(x=>Yol(x)==odul),"Başarımlardan erişim");
        foreach(var k in new[]{"kitapGrup:x:0","kitapGrup:all:2","kitapGrup:all:1:0","kitapRozet:bilinmez"})
            Bekle(Ac(k).Count==0,"Yanlış adres "+k);
        var anaSayfa=Ac(ana);
        var hepsi=Ac(tum);
        Bekle(anaSayfa.Count==8 && hepsi.Count==698 && taban.Count==698,"Dizin");
        Bekle(DefterDuzeni.Kapasite(tum,4)==8 && DefterDuzeni.SonSayfa(hepsi.Count,8)==87,"Sayfalama");
        foreach(var i in Enumerable.Range(0,taban.Count))
        {
            var t=taban[i];
            var b=(string)t["b"];
            Bekle((string)hepsi[i]["ad"]==(string)t["name"] && (string)hepsi[i]["ikon"]==b.Replace(':','_') &&
                Yol(hepsi[i])==((bool)t["unique"]?"kitapEsya:2:":"kitapRozet:")+b && Komut(hepsi[i])=="",b);
        }
        var turler=new HashSet<string>();
        foreach(var t in new[]{"weapon","armor","shield","jewel"})
        {
            var grup=Ac("kitapGrup:"+t+":0");
            Bekle(grup.Count==taban.Count(x=>(string)x["kind"]==t) && grup.All(x=>turler.Add(Yol(x))),t);
        }
        Bekle(turler.SetEquals(hepsi.Select(Yol)),"Çeşit kümeleri");
        p["codex"]["small_bandicoot"]=JsonNode.Parse("{\"k\":1,\"d\":{}}");
        p["codex"]["werewolf"]=JsonNode.Parse("{\"k\":5,\"d\":{}}");
        int mob=0;
        foreach(string k in new[]{"mob","boss"})
        {
            string bolum="kitapGrup:"+k+":";
            var liste=Ac(bolum+"0");
            var eksik=Ac(bolum+"1");
            var fark=liste.Select(Yol).Except(eksik.Select(Yol)).Single();
            Bekle(fark=="kitapCanli:"+(k=="boss"?"werewolf":"small_bandicoot") && Ansiklopedi.Sorgu(fark)!=null,k);
            mob+=liste.Count;
        }
        Bekle(mob==144,"Yaratıklar");
        p["destan"]=JsonNode.Parse("{\"done\":{\"1\":1}}");
        var hikaye=Ac("kitapGrup:story:0");
        Bekle(hikaye.Count==8 && Yol(hikaye[0])=="bolum:1" && Yol(hikaye.Last())=="" && Ac("kitapGrup:story:1").Count==7,"Bölümler");
        p["items"]=new JsonArray();
        p["collection"]=JsonNode.Parse("{\"v\":1,\"items\":[\"w:sword:0|0\",\"w:sword:0|1\",\"w:sword:0|0\",\"yok|1\",\"u:kurtcekici|2\"]}");
        var rozet=Ac("kitapRozet:w:sword:0");
        Bekle(rozet.Count==2 && rozet.All(x=>((string)x["etiket"]).StartsWith("Toplandı")) &&
            Yol(rozet[0])=="kitapEsya:0:w:sword:0" && Yol(rozet[1])=="kitapEsya:1:w:sword:0","Eski rozetler");
        Bekle(Ac("kitapGrup:all:1").Count==696 && Ac(odul).Count(x=>Komut(x)!="")==1,"Çift rozet tek çeşit");
        Bekle(once==m.DepoJson(),"Görüntüleme depoyu değiştirdi");
        Console.WriteLine("Koleksiyon · "+halk+" · 698 çeşit, dört eşya grubu, 144 yaratık, 8 bölüm, eksikler ve eski rozetler geçti");

        depo=JsonNode.Parse(once);
        p=depo["players"][0]["state"];
        var baslangic=p.DeepClone();
        string Talep(string id)=>JsonSerializer.Serialize(new{type="collection.claim",id});
        foreach(var (id,kod) in new[]{("a10","not-done"),("yok","bad-reward")})
        {
            var ret=m.Gonder(1,Talep(id),saat);
            Bekle(!ret.Tamam && ret.Kod==kod,kod+" / "+ret.Kod);
        }
        // Her eşikte bir eksiği, tam eşiği ve geçmişten gelen çeşitleri ayrı ayrı dene.
        var ornek=p.DeepClone();
        p["items"]=new JsonArray();
        foreach(var (id,esik,essiz) in new[]{("a10",10,false),("a30",30,false),("a75",75,false),
            ("a150",150,false),("a250",250,false),("a400",400,false),("u1",1,true),("u5",5,true),("u15",15,true)})
        {
            var tur=taban.Where(t=>(bool)t["unique"]==essiz).Take(esik).ToArray();
            var eski=new JsonArray();
            foreach(var t in tur.Take(esik-1)) eski.Add((string)t["b"]+(essiz?"|2":"|0"));
            p["collection"]=new JsonObject {["v"]=1,["items"]=eski};
            bool Hazir()=>Ac(odul).Any(x=>Komut(x)==Talep(id));
            Bekle(!Hazir(),id+" erken açıldı");
            eski.Add((string)tur.Last()["b"]+(essiz?"|2":"|1"));
            Bekle(Hazir(),id+" eşikte açılmadı");
        }
        depo["players"][0]["state"]=p=ornek;
        var kayit=new JsonArray();
        foreach(var t in taban) kayit.Add(new JsonArray((string)t["b"],(bool)t["unique"]?4:3));
        p["collection"]=new JsonObject {["v"]=2,["items"]=kayit};
        Bekle(Ac("kitapGrup:all:1").Count==0 && (double)Ac(ana)[0]["ilerleme"]==1,"Tam koleksiyon");
        m.DepoYukle(depo.ToJsonString());
        var haklar=Ac(odul);
        Bekle(haklar.Count==9 && haklar.All(x=>Komut(x)!=""),"Geçmiş ödüller");
        int n=0;
        foreach(var hak in haklar)
        {
            var komut=Komut(hak);
            var al=m.Gonder(1,komut,saat);
            Bekle(al.Tamam,komut+" "+al.Kod);
            var metin=JsonNode.Parse(m.Menu(al.DurumJson,"donemOdulu",saat.Simdi,al.SonucJson))["satirlar"].AsArray();
            Bekle(metin.Count>0 && metin.All(y=>((string)hak["ad"]).Contains((string)y)),"Ödül metni");
            m.DepoYukle(m.DepoJson());
            p=JsonNode.Parse(m.OyuncuJson(1));
            var tekrar=m.Gonder(1,komut,saat);
            Bekle(!tekrar.Tamam && tekrar.Kod=="claimed" && JsonNode.DeepEquals(p,JsonNode.Parse(m.OyuncuJson(1))),"İkinci ödeme");
            Bekle(Ac(odul).Count(x=>Komut(x)=="")==++n,"Alınan ödül");
        }
        int Fark(string ad)=>(int)p[ad]-(int)baslangic[ad];
        // F01 kuralında 75 çeşidin eski 100 Toz karşılığı 10 Kaba Bileği Taşıdır.
        bool tasli=mod["items.js"].Contains("parcalaBeklenen");
        Bekle(Fark("akce")==500 && Fark("yakut")==255 && Fark("toz")== (tasli?0:100) && Fark("charms")==3 && Fark("seals")==1 &&
            Fark("energy")==0 && Fark("xp")==0 && Fark("lvl")==0 && JsonNode.DeepEquals(baslangic["items"],p["items"]),"Net ödül");
        for(int g=0;g<3;g++) Bekle((int)p["stones"][g]-(int)baslangic["stones"][g]==(tasli && g==0?12:2),"Bileği taşı "+g);
        Console.WriteLine("Koleksiyon · "+halk+" · 9 eşik, 9 ödül, yeniden yükleme, 9 tekrar reddi, net bakiye ve eski haklar geçti");
    }
}
