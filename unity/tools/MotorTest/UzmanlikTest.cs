using System;
using System.Collections.Generic;
using System.Linq;
using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class UzmanlikTest
{
    static void Bekle(bool sonuc,string konu)
    {
        if(!sonuc) throw new Exception("T21 · "+konu);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        // Web istemcisinin Türkçe kataloğunu ve yol başına açık becerileri bağımsız oku.
        var baslat=new ProcessStartInfo("node") {
            WorkingDirectory=kok, RedirectStandardOutput=true, UseShellExecute=false,
            ArgumentList={"--input-type=module","-e",
                "import {SKILLS,describe,mpBase} from './oyun-son/shared/skills.js';"+
                "import {mpCost} from './oyun-son/shared/mana.js';"+
                "import {PATHS,COMMON_TREE} from './oyun-son/shared/paths.js';"+
                "import {unlockedSkills} from './oyun-son/shared/hero.js';"+
                "import './oyun-son/js/adlar-tr.js';"+
                "const yollar={}; for(const [path,{cls,tree}] of Object.entries(PATHS)) {"+
                "const h0={cls,path,tree:{[tree]:60,[COMMON_TREE[cls]]:60}};"+
                "yollar[path]=unlockedSkills({lvl:70,heroes:{h0}},'h0').map(id=>{const s=SKILLS[id];"+
                "return {...s,aciklama:describe(s),mana:mpCost(mpBase(s),70)};});}"+
                "console.log(JSON.stringify(yollar));"}
        };
        using var kaynak=Process.Start(baslat);
        string veri=kaynak.StandardOutput.ReadToEnd();
        kaynak.WaitForExit();
        Bekle(kaynak.ExitCode==0,"Web beceri adları");
        var ornek=JsonNode.Parse(veri);
        foreach(var halk in new[]{"sancak","ocak"})
        foreach(var sinif in new[]{"warrior","rogue","mage","priest"}) Dene(mod,halk,sinif,ornek);
    }

    static void Dene(Dictionary<string,string> mod,string halk,string sinif,JsonNode ornek)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami {Simdi=1800000000000,Tohum=91,Botlar=false};
        var girdi=new {race=halk,cls=sinif,name="Elara",gender="f"};
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(girdi),saat).Tamam,"Karakter");
        JsonNode Durum()=>JsonNode.Parse(m.OyuncuJson(1));
        JsonNode Hero()=>Durum()["heroes"]["h0"];
        int Akce()=>(int)Durum()["akce"];
        JsonArray Menu(string k)=>JsonNode.Parse(m.Menu(m.OyuncuJson(1),k,saat.Simdi))["rows"].AsArray();
        JsonNode[] Ad(string k,string etiket)=>Menu(k).Where(x=>(string)x["etiket"]==etiket).ToArray();
        string Komut(JsonNode x)=>(string)x["komut"];
        string Alan(JsonNode x,string key)=>(string)JsonNode.Parse(Komut(x))[key];
        void Yap(string komut)
        {
            var r=m.Gonder(1,komut,saat);
            Bekle(r.Tamam,sinif+" "+komut+" "+r.Kod);
        }
        void Kur(Action<JsonNode> f)
        {
            var d=JsonNode.Parse(m.DepoJson());
            f(d["players"][0]["state"]);
            m.DepoYukle(d.ToJsonString());
        }
        const string giris="{\"type\":\"ping\"}";
        Yap(giris);
        Bekle(Ad("uzman","Seç").Length==0 && Ad("uzman","Sv. 10").Length==2,"Seviye kilidi");
        Kur(p=>{p["lvl"]=10;p["akce"]=100000;p["tut"]["end"]="done";p["freeReset"]["skill"]=1;});
        var yollar=Ad("uzman","Seç");
        Bekle(yollar.Length==2,"Yol sayısı");
        Yap(Komut(yollar[0]));
        Bekle(Ad("uzman","+5").All(x=>Komut(x)=="") && Akce()==100000,"İlk seçim, iki puan");
        var ortak=Ad("uzman","+1")[0];
        string kok=Alan(ortak,"tree");
        Yap(Komut(ortak));
        Kur(p=>p["lvl"]=42);
        // Geçici donanım kopyalarında gerçek savaşa gir. Düzen menüsü ve savaş çubuğu aynı silahı görmeli.
        var silahlar=sinif switch {
            "warrior"=>new[]{("sword","Kılıç Darbesi"),("axe2","Balta Darbesi"),("spear","Mızrak Darbesi"),("mace2","Topuz Darbesi")},
            "rogue"=>new[]{("dagger","Hançer Darbesi"),("bow","Ok Atışı")},
            "priest"=>new[]{("mace","Topuz Darbesi")},
            _=>new[]{("staff","Kıvılcım")}
        };
        var sakli=m.DepoJson();
        foreach(var (tur,ad) in silahlar)
        {
            Kur(p=>{
                p["items"]=new JsonArray(new JsonObject{["id"]=1,["b"]="w:"+tur+":0",["p"]=0,["g"]=0});
                p["nextItem"]=2;
                p["heroes"]["h0"]["eq"]=new JsonObject{["wr"]=1};
            });
            var kayit=m.DepoJson();
            var temel=Ad("skills","Temel").Single();
            Bekle(m.DepoJson()==kayit && Komut(temel)=="" && (string)temel["ad"]==ad &&
                ((string)temel["metin"]).StartsWith(ad+" · Temel saldırı"),"Kuşanılmış silah "+tur);
            Yap("{\"type\":\"battle.start\",\"stage\":\"1-1\"}");
            var savas=SavasMotoru.Olustur(mod,m.SavasOku(1).Kurulum);
            var birim=savas.Birimler().First(x=>x.Taraf=="A");
            var vurus=savas.Beceriler(birim.Id).Single(x=>x.Temel);
            Bekle(vurus.Ad==ad && ((string)temel["metin"]).Contains(vurus.Aciklama),"Savaşta silah adı "+tur);
            m.DepoYukle(sakli);
        }
        int bilgiSayisi=0;
        string onceki=null;
        foreach(var yol in yollar)
        {
            string id=Alan(yol,"path");
            if(onceki!=null)
            {
                Yap(Komut(Ad("uzman","Seç").Single()));
                Bekle(Hero()["tree"][onceki]==null && Akce()==100000,"Ücretsiz yol değişimi ve iade");
            }
            var dal=Ad("uzman","+5")[1];
            string agac=Alan(dal,"tree");
            Bekle((string)Hero()["path"]==id && agac!=kok && (int)Hero()["tree"][kok]==1,"Ortak puan");
            // Son beş puanı menüden ver. Açılan pasifleri ve tam düzeni denetle.
            Kur(p=>p["heroes"]["h0"]["tree"][agac]=55);
            var ek=Ad("uzman","+5")[1];
            Bekle(((string)ek["uyari"]).Contains("55 › 60"),"Beş puan onayı");
            Yap(Komut(ek));
            Bekle((int)Hero()["tree"][agac]==60 && Komut(Ad("uzman","+5")[1])=="" &&
                Komut(Ad("uzman","+1")[1])=="","Ağaç üst sınırı");
            // İki ağacın açık adlarını ayrı bir görünüm kopyasında kontrol et. Oyun akışı 42. seviyede sürer.
            var tam=Durum();
            tam["lvl"]=70;
            tam["heroes"]["h0"]["tree"][kok]=60;
            var mevcut=m.DepoJson();
            var gorunen=JsonNode.Parse(m.Menu(tam.ToJsonString(),"skills",saat.Simdi))["rows"].AsArray().Skip(3).ToArray();
            Bekle(mevcut==m.DepoJson(),"Bilgi okuma düzeni değiştirmez");
            var beklenen=ornek[id].AsArray();
            Bekle(gorunen.Length==beklenen.Count,"Açık beceriler "+id);
            for(int i=0;i<gorunen.Length;i++)
            {
                var s=gorunen[i];
                string ad=(string)beklenen[i]["name"];
                Bekle(((string)s["ad"]).Split(" · ")[0]==ad,"Türkçe ad "+ad);
                string metin=(string)s["metin"];
                Bekle(metin.StartsWith(ad+" · ") && metin.Contains((string)beklenen[i]["aciklama"]) &&
                    !metin.Contains("undefined") && !metin.Contains("NaN"),"Yetenek açıklaması "+ad);
                if((string)beklenen[i]["type"]=="active")
                {
                    int cd=(int)beklenen[i]["cd"];
                    Bekle(metin.Contains("Hedef · ") && metin.Contains("\n"+beklenen[i]["mana"]+" mana") &&
                        (cd==0 || metin.Contains(" · "+cd+" tur bekleme")),"Hedef, mana ve tur "+ad);
                }
                if(beklenen[i]["tree"]!=null || beklenen[i]["path"]!=null)
                    Bekle(metin.Contains(" puan gerekli · Sende 60"),"Ağaç puanı "+ad);
                bilgiSayisi++;
                if((string)beklenen[i]["type"]=="passive")
                    Bekle((string)s["etiket"]=="Etkin" && Komut(s)=="" && (string)s["ad"]==ad+" · Pasif","Pasif "+ad);
            }
            var dolu=Ad("skills","Dolu");
            var secili=Ad("skills","Çıkar");
            Bekle(dolu.Length>0 && dolu.All(x=>Komut(x)=="") && secili.Length==5,"Beş aktif");
            var eskiDizi=Hero()["act"].AsArray();
            var once=eskiDizi.ToJsonString();
            Yap(Komut(secili[0]));
            Bekle(Hero()["act"].AsArray().Count==4 && (bool)Hero()["mact"],"Elle çıkarma");
            var yeni=Ad("skills","Tak").First(x=>{
                var son=JsonNode.Parse(Komut(x))["act"][4];
                return !eskiDizi.Any(y=>(string)y==(string)son);
            });
            Yap(Komut(yeni));
            string duzen=Hero()["act"].ToJsonString();
            m.DepoYukle(m.DepoJson());
            Yap(giris);
            Bekle(Hero()["act"].ToJsonString()==duzen && Hero()["act"].AsArray().Count==5,"Elle düzeni yükleme");
            Yap(Komut(Ad("skills","Uygula").Single()));
            Bekle(!(bool)Hero()["mact"] && Hero()["act"].ToJsonString()==once,"Önerilen düzene dönüş");
            onceki=agac;
        }
        var degis=Ad("uzman","Seç").Single();
        Bekle(((string)degis["uyari"]).Contains("21000 Akçe"),"Bedelli yol onayı");
        var yedek=m.DepoJson();
        Kur(p=>p["akce"]=20999);
        var kahraman=Hero();
        var ret=m.Gonder(1,Komut(degis),saat);
        Bekle(!ret.Tamam && ret.Kod=="no-akce" && Akce()==20999 && JsonNode.DeepEquals(kahraman,Hero()),"Yetersiz Akçe");
        m.DepoYukle(yedek);
        Yap(Komut(degis));
        Bekle(Akce()==79000 && Hero()["tree"][onceki]==null && (int)Hero()["tree"][kok]==1,"Yol bedeli");
        var sifirla=Ad("uzman","Sıfırla").Single();
        Bekle(((string)sifirla["uyari"]).Contains("Kalan hak 1"),"Ücretsiz hak bilgisi");
        Yap(Komut(sifirla));
        Bekle(Hero()["tree"].AsObject().Count==0 && Akce()==79000 && (int)Durum()["freeReset"]["skill"]==0,"Tek hak");
        Yap(Komut(Ad("uzman","+1")[0]));
        Yap(Komut(Ad("uzman","Sıfırla").Single()));
        Bekle(Akce()==70600 && Hero()["tree"].AsObject().Count==0,"Ücretli sıfırlama");
        Console.WriteLine($"T21 · {halk} {sinif} iki yol, {bilgiSayisi} açıklama, {silahlar.Length} silah, Türkçe adlar, puan, pasifler, beş aktif, düzen, hak ve iade GEÇTİ");
    }
}
