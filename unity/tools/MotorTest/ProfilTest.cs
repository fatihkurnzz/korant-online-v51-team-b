using System;
using System.Collections.Generic;
using System.Linq;
using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class ProfilTest
{
    const long Baslangic=1800000000000, SezonSonu=1802034000000;

    static void Bekle(bool dogru,string mesaj)
    {
        if(!dogru) throw new Exception("T21/T42 · "+mesaj);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        var baslat=new ProcessStartInfo("node") {
            WorkingDirectory=kok, RedirectStandardOutput=true, UseShellExecute=false,
            ArgumentList={"--input-type=module","-e",
                "import {MOBS} from './oyun-son/shared/zones.js';console.log(JSON.stringify(Object.keys(MOBS)));"}
        };
        using var kaynak=Process.Start(baslat);
        string veri=kaynak.StandardOutput.ReadToEnd();
        kaynak.WaitForExit();
        Bekle(kaynak.ExitCode==0,"Ansiklopedi listesi");
        var idler=JsonSerializer.Deserialize<string[]>(veri);
        Bekle(idler.Length==146 && idler.All(x=>ProfilPortresi.Yaratik("m:"+x)==x),"Yaratık yolları");
        foreach(string id in new[]{null,"h:mage","m:","m:../rabbit","m:rabbit:1","m:Rabbit"})
            Bekle(ProfilPortresi.Yaratik(id)==null,"Portre anahtarı "+id);
        var kaplamalar=new[]{"pr1","pr2","pr3","champ","ruler","clan","sz1","sz2","sz3","szb","pd","pw","pm","cd","cw","cm","ty"};
        Bekle(kaplamalar.Select(ProfilPortresi.Renk).Distinct().Count()==17 &&
            kaplamalar.All(x=>ProfilPortresi.Renk(x).tas>0),"17 çerçeve");
        foreach(string s in new[]{"champ","ruler","clan"})
        {
            Bekle(ProfilPortresi.Sec("ty",s,"szb",20,3,30,10)=="ty","Kazanılmış seçim");
            Bekle(ProfilPortresi.Sec("eski",s,"szb",20,3,30,10)==s,"Paye");
        }
        Bekle(ProfilPortresi.Sec(null,null,"szb",20,3,30,19)=="szb" &&
            ProfilPortresi.Sec(null,null,"szb",20,3,30,20)=="pr3" &&
            ProfilPortresi.Sec(null,null,"szb",20,3,30,30)==null,"Sezon ve üyelik sınırları");
        foreach(int adet in new[]{ProfilPortresi.Adet("portre"),ProfilPortresi.Adet("ekipman")})
        for(int i=0;i<adet;i++)
        {
            var a=ProfilPortresi.Kutu(i,adet);
            Bekle(a.w*500>=44 && a.h*300>=44 && a.x>=.035f && a.y>=.223f &&
                a.x+a.w<=.965f && a.y+a.h<=.83f,"Profil düğmesi");
            for(int j=0;j<i;j++)
            {
                var b=ProfilPortresi.Kutu(j,adet);
                Bekle(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y,"Kart çakışması");
            }
        }
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk,idler);
    }

    static void Dene(Dictionary<string,string> mod,string halk,string[] idler)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami {Simdi=Baslangic,Tohum=92,Botlar=false};
        var ayar=new {name="Alara",race=halk,cls="mage",gender="f"};
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(ayar),saat).Tamam,"Karakter oluşturma");
        void Yap(string komut)
        {
            var r=m.Gonder(1,komut,saat);
            Bekle(r.Tamam,komut+" "+r.Kod+" "+r.Mesaj);
        }
        void Gir() => Yap("{\"type\":\"ping\"}");
        void Ac()
        {
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            Gir();
        }
        JsonNode Durum()=>JsonNode.Parse(m.OyuncuJson(1));
        JsonNode Menu(string k)=>JsonNode.Parse(m.Menu(m.OyuncuJson(1),k,saat.Simdi));
        JsonArray Liste(string k)=>Menu(k)["rows"].AsArray();
        JsonNode Bul(string k,string ad)=>Liste(k).Single(x=>((string)x["ad"]).StartsWith(ad,StringComparison.Ordinal));
        string Komut(string k,string ad)=>(string)Bul(k,ad)["komut"];
        void Ret(string komut,string kod)
        {
            var once=Durum();
            var r=m.Gonder(1,komut,saat);
            Bekle(!r.Tamam && r.Kod==kod,komut+" için beklenmeyen sonuç "+r.Kod);
            var sonra=Durum();
            foreach(string key in new[]{"ach","rk","akce","yakut","items","avatar","codex"})
                Bekle(JsonNode.DeepEquals(once[key],sonra[key]),"Ret sonrası "+key);
        }
        Gir();
        Bekle(Liste("karakter").Any(x=>(string)x["hedef"]=="profil"),"Karakterden profil");
        Bekle(Liste("cerceve").All(x=>(string)x["komut"]=="") && Komut("unvan","Çekiç Ustası")=="","Yeni hesap");
        Ret("{\"type\":\"rank.frame\",\"id\":\"ty\"}","bad-frame");
        Ret("{\"type\":\"title.set\",\"id\":\"upok\"}","title-locked");

        Bekle(Liste("profil").Count==8 && Liste("profil").Any(x=>(string)x["hedef"]=="portre"),"Profil kartları");
        Bekle(Liste("portre").Count==1 && (string)Liste("portre")[0]["yuz"]=="h:mage","Kendi sınıfı");
        Bekle(Liste("cerceve").Count(x=>(string)x["etiket"]=="Arşiv")==6 &&
            (string)Bul("cerceve","Taş Yemini")["etiket"]=="Kilitli","Arşiv hak vermez");
        Ret("{\"type\":\"profile.avatar\",\"id\":\"m:rabbit\"}","bad-avatar");
        var paye=m.Gonder(1,"{\"type\":\"chat.peek\"}",saat);
        Bekle(paye.Tamam && JsonNode.Parse(paye.SonucJson).AsObject().ContainsKey("title"),"Yerel paye");
        var once=m.DepoJson();
        Bekle(Liste("ekipman").Count==13 && Liste("ekipman").Where(x=>(string)x["etiket"]=="Boş").All(x=>(string)x["hedef"]==""),"Boş yuvalar");
        var ornek=JsonNode.Parse(once);
        var gecmis=ornek["players"][0]["state"];
        gecmis["san"]=20;
        gecmis["sanTop"]=46000;
        gecmis["stats"]["battles"]=10;
        gecmis["stats"]["wins"]=7;
        gecmis["stats"]["upOk"]=2;
        gecmis["stats"]["upFail"]=1;
        m.DepoYukle(ornek.ToJsonString());
        var kariyer=Liste("kariyer");
        Bekle(kariyer.Count==8 && (string)kariyer[0]["ad"]=="Beylerbeyi" &&
            (string)kariyer[0]["etiket"]=="46000 Şan" && (string)kariyer[1]["etiket"]=="34000 Şan kaldı" &&
            (string)kariyer[3]["etiket"]=="%70" && (string)kariyer[5]["etiket"]=="%67","Ömür boyu Şan ve oranlar");
        gecmis["sanTop"]=null;
        gecmis["san"]=80000;
        m.DepoYukle(ornek.ToJsonString());
        Bekle((string)Liste("kariyer")[0]["ad"]=="Han" && (string)Liste("kariyer")[1]["ad"]=="En yüksek rütbe","Eski kayıt ve üst rütbe");
        m.DepoYukle(once);
        var tam=JsonNode.Parse(once);
        var durum=tam["players"][0]["state"];
        foreach(var id in idler) durum["codex"][id]=new JsonObject {["k"]=0,["d"]=new JsonObject()};
        durum["codex"]["eski"]=new JsonObject {["k"]=1};
        durum["avatar"]="m:eski";
        durum["premium"]=new JsonObject {["tier"]=2,["until"]=saat.Simdi+1000};
        m.DepoYukle(tam.ToJsonString());
        Bekle((string)Menu("hud")["hud"]["portre"]=="h:mage" && (string)Durum()["avatar"]=="m:eski","Kayıtlı kimliği koru");
        var portreler=Liste("portre");
        Bekle(portreler.Count==147 && (int)Menu("hud")["hud"]["kademe"]==2,"Tüm keşifler");
        foreach(var x in portreler.Skip(1))
        {
            var k=JsonNode.Parse((string)x["komut"]);
            Bekle((string)k["type"]=="profile.avatar" && (string)k["id"]==(string)x["yuz"] &&
                idler.Contains(ProfilPortresi.Yaratik((string)x["yuz"])),"Portre komutu");
        }
        foreach(int n in new[]{5,6,146})
        {
            var kart=Liste("portre")[n];
            Yap((string)kart["komut"]);
            var hud=Menu("hud")["hud"];
            Bekle((string)hud["portre"]==(string)kart["yuz"] && (string)hud["portreAdi"]==(string)kart["ad"],"Seçim "+n);
        }
        Ac();
        Bekle((string)Liste("portre")[146]["etiket"]=="Seçili" && (string)Liste("portre")[146]["komut"]=="","Son sayfayı yükle");
        Yap((string)Liste("portre")[0]["komut"]);
        Bekle((string)Menu("hud")["hud"]["portre"]=="h:mage" &&
            JsonNode.DeepEquals(durum["codex"],Durum()["codex"]),"Kahramana dönüş ve keşifler");
        m.DepoYukle(once);
        Console.WriteLine($"T21 · {halk} 146 yaratık, 25 sayfa, 17 kaplama, öncelik, süre, ret ve portre dönüşü GEÇTİ");

        // Yalnız geçici depoda eski oyuncu hakları. Tüm seçimler menüden ve gerçek dispatch üzerinden.
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        p["tut"]["end"]="done";
        p["rk"]=JsonNode.Parse("{\"fr\":[\"pd\",\"pw\",\"pm\",\"cd\",\"cw\",\"cm\",\"ty\"],\"sel\":\"pd\"}");
        p["ach"]["t"]["upok"]=2;
        p["arena"]["mark"]=JsonNode.Parse("{\"sn\":744,\"l\":3,\"r\":1}");
        m.DepoYukle(depo.ToJsonString());
        Gir();
        var ilk=Durum();
        var yedek=m.DepoJson();
        var eski=JsonNode.Parse(yedek);
        eski["players"][0]["state"]["rk"]=JsonNode.Parse("{\"fr\":[\"eski\"],\"sel\":\"eski\"}");
        m.DepoYukle(eski.ToJsonString());
        Yap(Komut("cerceve","Kayıtlı çerçeve"));
        var eskiHak=Durum()["rk"];
        Bekle(eskiHak["sel"]==null && (string)eskiHak["fr"][0]=="eski" &&
            (string)Liste("cerceve")[0]["komut"]=="","Bilinmeyen hakkı silmeden seçimi kaldır");
        m.DepoYukle(yedek);
        var cerceveler=Liste("cerceve");
        Bekle(cerceveler.Count==7 && (string)Bul("cerceve","Günün Şampiyonu")["etiket"]=="Kaldır","Eski çerçeveler");
        foreach(var c in cerceveler)
        {
            string ad=(string)c["ad"];
            Yap(Komut("cerceve",ad));
            Bekle((string)Menu("hud")["hud"]["kaplama"]==(ad=="Günün Şampiyonu"?"":(string)c["kenar"]),"Şehir çerçevesi");
            Bekle((string)Bul("profil","Çerçeve")["ad"]=="Çerçeve · "+(ad=="Günün Şampiyonu"?"Otomatik":ad),ad);
        }
        Yap(Komut("unvan","Çekiç Ustası"));
        Ac();
        Bekle((string)Bul("profil","Çerçeve")["ad"]=="Çerçeve · Taş Yemini" &&
            (string)Bul("profil","Unvan")["ad"]=="Unvan · Çekiç Ustası","İlk yükleme");
        Yap(Komut("unvan","Çekiç Ustası"));
        Bekle(Durum()["ach"]["title"]==null,"Unvan kaldırma");
        Bekle((long)Menu("unvan")["yenile"]==SezonSonu && (long)Menu("profil")["yenile"]==SezonSonu,"Sezon sonu");
        string birinci=Komut("unvan","Sezon Fatihi"),lig=Komut("unvan","Şampiyon Yiğit");
        Yap(lig);
        Yap(birinci);
        Ac();
        Bekle((string)Bul("profil","Unvan")["ad"]=="Unvan · Sezon Fatihi" &&
            (string)Menu("hud")["hud"]["sezon"]=="szb" && (long)Menu("hud")["hud"]["sezonSon"]==SezonSonu,"İkinci yükleme");
        var son=Durum();
        foreach(string key in new[]{"akce","yakut","items"})
            Bekle(JsonNode.DeepEquals(ilk[key],son[key]),"Seçim sonrası "+key);
        saat.Simdi=SezonSonu;
        Gir();
        Bekle((long)Menu("unvan")["yenile"]==0 && !Liste("unvan").Any(x=>((string)x["ad"]).Contains("Bu sezon")) &&
            (string)Bul("profil","Unvan")["ad"]=="Unvan · Yok","Sezon kapanışı");
        Ret(birinci,"title-locked");
        Ret(lig,"title-locked");
        Yap(Komut("unvan","Çekiç Ustası"));
        Yap(Komut("cerceve","Taş Yemini"));
        Ac();
        son=Durum();
        Bekle((int)son["ach"]["t"]["upok"]==2 && (string)son["ach"]["title"]=="upok" &&
            son["rk"]["sel"]==null && JsonNode.DeepEquals(ilk["rk"]["fr"],son["rk"]["fr"]),"Üçüncü yükleme ve kalıcı haklar");
        Console.WriteLine($"T21/T42 · {halk}, 7 çerçeve, kalıcı ve iki sezon unvanı, ret, dönem sonu ve üç yükleme GEÇTİ");
    }
}
