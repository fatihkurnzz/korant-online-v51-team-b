using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;
using System.Threading.Tasks;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class BildirimMerkeziTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Bildirim merkezi · "+neden);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=51,Botlar=false};
        JsonNode Yap(int kim,string komut,string ret=null)
        {
            var once=ret==null?null:m.DepoJson();
            var r=m.Gonder(kim,komut,an);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && once==m.DepoJson(),komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        JsonNode Ac(int kim,string yer)
        {
            string komut=ToplulukSorgusu.Oku(yer);
            string sonuc=komut==null?"{}":Yap(kim,komut).ToJsonString();
            return JsonNode.Parse(m.Menu(m.OyuncuJson(kim),yer,an.Simdi,sonuc));
        }
        int Say(int kim)
        {
            var once=m.DepoJson();
            int n=m.MerkezSayilari(kim,an).bildirim;
            Bekle(n>=0 && once==m.DepoJson(),"Sayaç depoyu değiştirdi");
            return n;
        }
        string Tur(int kim,string tur)
        {
            var satir=Ac(kim,"bildirimTurleri")["rows"].AsArray();
            Bekle(satir.Count==12 && (string)satir[0]["hedef"]=="cihazBildirim","Kategori sayısı ve cihaz bağlantısı");
            return satir.Select(x=>(string)x["komut"]).Single(x=>x.Contains("\"cat\":\""+tur+"\""));
        }
        foreach(var x in new[]{new{name="Elara",race="sancak"},new{name="Işıkhan",race="ocak"}})
        {
            var r=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{x.name,x.race,cls="warrior",gender="m"}),an);
            Bekle(r.Tamam,"Oluştur "+r.Kod);
            an.Simdi+=60000;
        }
        const string oku="{\"type\":\"notif.read\"}";
        foreach(int kim in new[]{1,2})
        {
            Yap(kim,"{\"type\":\"tut.skip\"}");
            var sayi=Say(kim);
            var liste=Ac(kim,"bildirimler");
            Bekle((int)liste["okunmamis"]==sayi && Say(kim)==sayi,"Gösterim öncesi okundu");
            Yap(kim,oku);
            Bekle(Say(kim)==0,"Okuma");
        }
        an.Simdi+=10000;
        Yap(2,"{\"type\":\"friend.add\",\"id\":\"1\"}");
        Bekle(Say(1)==1 && Say(2)==0,"Karakterler karıştı");
        Dosya(mod,m.DepoJson(),an.Simdi).GetAwaiter().GetResult();
        var bildirim=Ac(1,"bildirimler");
        var kart=bildirim["rows"].AsArray().Single(x=>(string)x["hedef"]=="oku:arkadas");
        Bekle(((string)kart["ad"]).Contains("Işıkhan") && ((string)kart["ad"]).StartsWith("Yeni"),"Arkadaşlık");
        Yap(1,Tur(1,"social"));
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        Bekle(Say(1)==0 && Ac(1,"bildirimler")["rows"].AsArray().Any(x=>((string)x["ad"]).StartsWith("Sessiz")),"Sessiz kayıt");
        Yap(1,Tur(1,"social"));
        Bekle(Say(1)==1,"Yeniden aç");
        Yap(1,oku);
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        Bekle(Say(1)==0 && (int)bildirim["okunmamis"]==1,"İlk liste ve saklanan bilgi");
        Bekle(Ac(1,"arkadas")["rows"].AsArray().Any(x=>(string)x["etiket"]=="Kabul et"),"Okuma isteği tüketti");

        // Var olan günlük hak ve süresi dolmuş bakım, yalnız geçici test kaydında.
        an.Simdi+=10000;
        var d=JsonNode.Parse(m.DepoJson());
        var p=d["players"][0]["state"];
        bool f01=p["f01"]!=null;
        p["lvl"]=35;
        p["akce"]=100000;
        p["upkeep"]=new JsonObject{["t"]=0,["until"]=an.Simdi-1000};
        p["pay"]=new JsonObject{["first"]=new JsonObject(),["card"]=new JsonObject{
            ["day"]=0,["n"]=0,["end"]=(an.Simdi+10800000)/86400000+5}};
        m.DepoYukle(d.ToJsonString());
        var sat=Ac(1,"bildirimler")["rows"].AsArray();
        Bekle(sat.Any(x=>(string)x["hedef"]=="oku:bakim")==!f01 && sat.Any(x=>(string)x["hedef"]=="oku:yakutKarti"),"Bakım ve kart");
        var kartSayfa=Ac(1,"yakutKarti");
        var hak=(string)kartSayfa["rows"][1]["komut"];
        Bekle(hak=="{\"type\":\"pay.card\"}" && (long)kartSayfa["yenile"]>an.Simdi,"Yalnız kazanılmış kart hakkı");
        int yakut=(int)JsonNode.Parse(m.OyuncuJson(1))["yakut"];
        int odul=(int)Yap(1,hak)["loot"][0]["n"];
        Yap(1,hak,"claimed");
        Bekle((int)JsonNode.Parse(m.OyuncuJson(1))["yakut"]==yakut+odul,"Tek teslim");
        // Yarım günü kalan eski kayıt. Sayaç göçü kaydetmemeli, asıl giriş bir kez uygulamalı.
        d=JsonNode.Parse(m.DepoJson());
        p=d["players"][0]["state"];
        p.AsObject().Remove("f01");
        p["akce"]=100000;
        p["toz"]=11;
        p["upkeep"]=new JsonObject{["t"]=0,["until"]=an.Simdi+43200000};
        m.DepoYukle(d.ToJsonString());
        Say(1);
        for(int i=0;i<2;i++)
        {
            Yap(1,"{\"type\":\"ping\"}");
            var z=JsonNode.Parse(m.OyuncuJson(1));
            var bilgi=Ac(1,"bakim")["rows"].AsArray();
            Bekle(bilgi.Any(x=>((string)x["ad"]).Contains("11 Örs Tozu, 2 Kaba Bileği Taşı"))==f01,"Dönüşüm ve bakım birlikte");
            Bekle(!bilgi.Any(x=>!string.IsNullOrEmpty((string)x["komut"])),"Bakımda harcama");
            if(f01)
                Bekle(z["upkeep"]==null && (int)z["akce"]==101750 && (int)z["f01"]["bakim"]["iade"]==1750 &&
                    ((string)bilgi[0]["ad"]).Contains("1750 Akçe"),"V7 tek iade");
            else Bekle((long)z["upkeep"]["until"]==an.Simdi+43200000 && (int)z["akce"]==100000,"Eski hak");
            Bekle(Ac(1,"kervan")["rows"].AsArray().Any(x=>(string)x["hedef"]=="bakim"),"Bakım bilgisi");
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
        }
        Console.WriteLine(f01?"V7 · 12 saat için 1750 Akçe bir kez iade edildi.":"Önceki kayıt · 12 saatlik bakım ve Akçe korundu.");
        var kayit=m.DepoJson();
        var goc=JsonNode.Parse(m.OyuncuJson(1));
        goc["upkeep"]=null;
        goc["stones"][0]=73;
        JsonArray Satirlar(string key)=>JsonNode.Parse(m.Menu(goc.ToJsonString(),key,an.Simdi))["rows"].AsArray();
        foreach(var tas in new int?[]{2,0,null,-1})
        {
            goc["f01"]=new JsonObject{["v"]=1,["toz"]=11,["tas"]=tas};
            var bag=Satirlar("kervan").Where(x=>(string)x["hedef"]=="bakim").ToArray();
            Bekle(bag.Length==(tas==2?1:0),"Eksik veya geçersiz dönüşüm");
            if(tas!=2) continue;
            var satir=Satirlar("bakim");
            Bekle((string)bag.Single()["ad"]=="Örs dönüşümü" && satir.Count==2 &&
                ((string)satir[0]["ad"]).Contains("11 Örs Tozu, 2 Kaba Bileği Taşı") &&
                (string)satir[1]["hedef"]=="anvil" && satir.All(x=>string.IsNullOrEmpty((string)x["komut"])),
                "Yalnız toz dönüşümü, güncel bakiyeden bağımsız");
        }
        Bekle(kayit==m.DepoJson(),"Dönüşüm ekranı kayıt yazdı");
        Console.WriteLine("Örs dönüşümü · ayrı kayıt, değişen stok, üç geçersiz miktar ve salt okuma GEÇTİ");
        var yollar=new[]{
            ("energy","gate","sefer"),("mine","mine","mine"),("sale","mail","posta"),("mail","mail","posta"),
            ("arena","deflog","savunmalar"),("clan","clan","klan"),("week","weekly","weekly"),
            ("cal","calendar","takvim"),("daily","quests","quests"),("ach","ach","unvan"),
            ("friend","friends","arkadas"),("card","paycard","yakutKarti"),("ruler","otag","otag"),
            ("ferman","irk","sohbet:f"),("grant","mail","posta"),("terr","map","diyarHarita"),
            ("upkeep","bakim","bakim"),("kesif","kesif","kesif"),("season","arena","arena"),
            ("rift","rift","rift"),("path","yol","uzman")
        };
        var listeVerisi=JsonSerializer.Serialize(new{list=yollar.Select(x=>new{k=x.Item1,go=x.Item2,at=an.Simdi,text="Örnek"}),unread=0});
        var satirlar=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"bildirimler",an.Simdi,listeVerisi))["rows"].AsArray();
        for(int i=0;i<yollar.Length;i++) Bekle((string)satirlar[i+1]["hedef"]=="oku:"+yollar[i].Item3,yollar[i].Item1);
        var gecersiz="{\"list\":[{\"k\":\"friend\",\"go\":\"mail\",\"at\":1,\"text\":\"yaz:klan\"}],\"unread\":0}";
        var hedef=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"bildirimler",an.Simdi,gecersiz))["rows"][1];
        Bekle((string)hedef["hedef"]=="oku:" && (string)hedef["komut"]=="","Yanlış hedef");
        Console.WriteLine("Bildirim merkezi · iki halk, 21 yön, sayaç, okuma, sessiz tür, kalıcılık, arkadaşlık, kart hakkı ve bakım geçti.");
    }

    static async Task Dosya(Dictionary<string,string> mod,string kayit,long an)
    {
        var kok=Directory.CreateTempSubdirectory("korant-bildirim-");
        try
        {
            using(var depo=new YerelDepo(kok.FullName)) depo.Yaz(kayit);
            for(int i=0;i<2;i++)
            {
                var d=await YerelDunya.Ac(kok.FullName,mod);
                try
                {
                    long ilk=d.YeniEkran(),e=d.YeniEkran();
                    bool ret=false;
                    try { await d.MerkezSayilari(ilk,1,an,51); }
                    catch(InvalidOperationException) { ret=true; }
                    Bekle(ret,"Eski ekran");
                    Bekle((await d.MerkezSayilari(e,1,an,51)).bildirim==1-i,"Dosyadan okuma");
                    Bekle((await d.MerkezSayilari(e,2,an,51)).bildirim==0,"Başka karakter");
                    if(i==0)
                    {
                        var liste=await d.Gonder(e,1,ToplulukSorgusu.Oku("bildirimler"),an,51);
                        var sayfa=await d.Menu(e,liste.DurumJson,"bildirimler",an,liste.SonucJson);
                        Bekle((int)JsonNode.Parse(sayfa)["okunmamis"]==1,"Yeni işareti");
                        var sonuc=await d.Gonder(e,1,"{\"type\":\"notif.read\"}",an,51);
                        Bekle(sonuc.Tamam && d.Guncel(sonuc),"Disk yazımı");
                    }
                }
                finally { await d.Kapat(); }
            }
        }
        finally { kok.Delete(true); }
    }
}
