using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Yalnız geçici kayıtlar. İlerlemeler, parçalar ve sınır durumları test için hazırlanır.
static class GorevTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Görev · "+neden);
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
        int Rozet()=>(int)Menu("hud")["hud"]["gorevHazir"];
        JsonNode Takip()=>Menu("hud")["hud"]["takip"];
        Bekle(Rozet()==0 && Takip()==null,"Öğreticide rozet ve izleyici");
        Yap("{\"type\":\"tut.skip\"}");
        string Ad(JsonNode x)=>(string)x["ad"];
        string Yol(JsonNode x)=>(string)x["hedef"];
        string Tus(JsonNode x)=>(string)x["etiket"];
        int Say(string k)=>(int)P()[k];
        string Odul(JsonNode sonuc)=>m.Menu(m.OyuncuJson(1),"donemOdulu",an.Simdi,sonuc.ToJsonString());
        void Git(string k,string ad,string hedef)
        {
            var x=Sec(k,ad);
            Bekle(Yol(x)==hedef && Komut(x)=="" && Tus(x)!="",ad+" → "+x);
        }
        string Bonus(string k)=>Komut(Satir(k)[0]);
        var acilis=m.DepoJson();
        string Kimlik(JsonNode x)=>(string)x["gorev"];
        JsonNode Izle(string pano,string id)=>Satir("gorevOzet").Single(x=>Yol(x)==pano && Kimlik(x)==id);
        Git("gunluk","Tüm görevler","gorevOzet");
        var ozet=Satir("gorevOzet");
        Bekle(ozet.Count==22 && Yol(ozet[0])=="sefer" && ozet.All(x=>Komut(x)=="" &&
            (double)x["ilerleme"]>=0 && (double)x["ilerleme"]<=1),"Birleşik defter");
        Bekle(DefterDuzeni.Kapasite("gorevOzet",4)==6 && DefterDuzeni.SonSayfa(ozet.Count,6)==3,"Defter sayfaları");
        foreach(var (k,adet) in new[]{("quests",10),("weekly",6),("monthly",5)})
        {
            var pano=Satir(k);
            var grup=ozet.Where(x=>Yol(x)==k).ToList();
            Bekle(grup.Count==adet && grup.Select(Kimlik).Distinct().Count()==adet &&
                !grup.Any(x=>Kimlik(x)=="daily"),k+" dönem");
            foreach(var x in grup)
            {
                var id=Kimlik(x);
                var secim=pano.Single(y=>Kimlik(y)==id);
                Bekle(Ad(secim).Contains(Ad(x)),k+" hedef "+id);
                foreach(int n in new[]{4,5})
                {
                    int sayfa=DefterDuzeni.GorevSayfasi(k,id,n,pano.Count,i=>Kimlik(pano[i]));
                    Bekle(sayfa>=0 && pano.Skip(sayfa*n).Take(n).Contains(secim),k+" odak "+id);
                }
            }
            Bekle(DefterDuzeni.GorevSayfasi(k,"yok",4,pano.Count,i=>Kimlik(pano[i]))==-1,"Eski görev");
        }
        Bekle(Rozet()==1 && m.DepoJson()==acilis,"Özet ödül almamalı");
        Kur(p=>{ p["stats"]["wins"]=1; p["daily"]["q"]["win"]=100; p["weekly"]["q"]["win"]=1000; });
        Bekle(Yol(Satir("gorevOzet")[0])=="anaAdim:m01" && Rozet()==3 &&
            Tus(Izle("weekly","win")).Contains("Ödül hazır") && Tus(Izle("quests","win")).Contains("Ödül hazır"),
            "Hazır ana görev ve günlük rozet");
        m.DepoYukle(acilis);
        Console.WriteLine("Defter · "+halk+" · 22 kart, 21 görev bağlantısı, dört ve beş satırda odak, ayrı dönemler ve rozet geçti");
        Git("quests","savaş kazan","vs:0:1-1");
        Git("quests","günlük Boss","sefer");
        Git("weekly","Örste","anvil");
        Git("monthly","parçala","canta");
        Git("quests","Maden kazancını","mine");
        Git("quests","Çarkı","wheel");
        Git("quests","sandık aç","sandik");
        Git("quests","balık tut","balik");
        Git("quests","Keşif ödülü","kesif");
        Bekle(Tus(Sec("quests","Meydanda"))=="Sv. 12" && Yol(Sec("quests","Meydanda"))=="","Meydan kilidi");
        Bekle(Tus(Sec("weekly","Günlük bonusu"))=="5 gün kaldı","Gün eşiği");
        Kur(p=>{p["lvl"]=12;p["stages"]["1-24"]=3;});
        Git("quests","Meydanda","arena");
        Git("weekly","Boss","vs:0:1-25");
        Kur(p=>{p["stages"]["1-25"]=3;p["daily"]["boss"]["1-25"]=true;});
        Git("weekly","Boss","sefer");
        m.DepoYukle(acilis);
        var devir=Son("wheel");
        string Sira(JsonNode t)=>string.Join(",",t["gunluk"].AsArray().Select(Kimlik));
        var iz=Takip();
        Bekle(Sira(iz)=="win,up,break,boss" && (int)iz["hazir"]==0 && (long)iz["son"]==devir &&
            Ad(iz["ana"])=="Bir savaş kazan" && Yol(iz["ana"])==Yol(Satir("gorevOzet")[0]) &&
            iz["gunluk"].AsArray().Select(Yol).SequenceEqual(new[]{"vs:0:1-1","anvil","canta","sefer"}) &&
            m.DepoJson()==acilis,"Başkent görevleri ve giriş ödülü");
        Kur(p=>{
            var q=p["daily"]["q"];
            q["win"]=3;q["up"]=2;q["arena"]=1;q["fish"]=1;
            p["daily"]["qdone"]=new JsonObject{["break"]=true};
        });
        iz=Takip();
        Bekle(Sira(iz)=="fish,up,win,arena" && (int)iz["hazir"]==1 && (bool)iz["gunluk"][0]["hazir"] &&
            Yol(iz["gunluk"][0])=="quests" && Yol(iz["gunluk"][3])=="quests" &&
            Tus(iz["gunluk"][2])=="3/5" && (double)iz["gunluk"][2]["ilerleme"]==.6 &&
            iz["gunluk"].AsArray().All(x=>Komut(x)==null),"Teslim, oran, kilit ve odak");
        Kur(p=>p["lvl"]=12);
        Bekle(Yol(Takip()["gunluk"][3])=="arena","Açılan hedef");
        var gunluk=Satir("gorevOzet").Where(x=>Yol(x)=="quests").Select(Kimlik).ToArray();
        Kur(p=>{foreach(string id in gunluk) p["daily"]["q"][id]=100;});
        iz=Takip();
        Bekle((int)iz["hazir"]==9 && Sira(iz)=="win,up,boss,arena","Dördün ötesindeki hazır görevler");
        Kur(p=>{foreach(string id in gunluk) p["daily"]["qdone"][id]=true;});
        Bekle(Sira(Takip())=="" && (int)Takip()["hazir"]==0,"Hepsi alınmış");
        an.Simdi=devir;
        Yap("{\"type\":\"ping\"}");
        Bekle(Sira(Takip())=="win,up,break,boss" && (int)Takip()["hazir"]==0 && (long)Takip()["son"]>devir,"İzleyicide yeni gün");
        an.Simdi=1800000000000;
        m.DepoYukle(acilis);
        Console.WriteLine("İzleyici · "+halk+" · öncelik, kilit, teslim, gün devri ve kayıt değişmezliği geçti");
        Bekle(devir==Son("quests") && devir==Son("gorevOzet") && devir==Son("gunluk") && devir>an.Simdi,"Ortak günlük devir");
        Git("wheel","Ücretsiz ödüller","carkGunluk");
        Git("wheel","Parça ödülleri","carkParca");
        foreach(var k in new[]{"carkGunluk","carkParca"})
        {
            var oran=Satir(k).Skip(1).ToArray();
            Bekle(oran.Length==(k=="carkGunluk"?8:6) && oran.All(x=>Komut(x)=="" && Yol(x)=="") &&
                oran.Sum(x=>int.Parse(Tus(x).TrimStart('%')))==100,"Oranlar "+k);
        }
        Bekle(m.DepoJson()==acilis,"Gezinti kaydı değiştirdi");
        string bedava=Komut(Satir("wheel")[0]);
        Bekle((string)JsonNode.Parse(bedava)["k"]=="free" && Satir("wheel").Count(x=>Komut(x)!="")==1,"Ücretsiz hak");
        Kur(p=>{p["shards"]["kor"]=10;p["shards"]["simsek"]=9;p["shards"]["ayaz"]=11;});
        var kor=Sec("wheel","Kor Parçası");
        Bekle(((string)kor["uyari"]).Contains("10 Kor Parçası") && Tus(Sec("wheel","Şimşek Parçası"))=="1 eksik","Parça onayı ve eşiği");
        Yap("{\"type\":\"wheel.spin\",\"k\":\"simsek\"}","no-shard");
        var parcalar=m.DepoJson();
        Kur(p=>{
            var a=p["items"].AsArray();
            while(a.Count<120) a.Add(new JsonObject{["id"]=1200+a.Count,["b"]="j:ring:0",["g"]=0,["p"]=0});
        });
        Bekle(Satir("wheel").All(x=>Komut(x)=="") && Tus(Satir("wheel")[0])=="Çanta dolu","Çanta sınırı");
        Git("wheel","Çantada bir yer aç","canta");
        Yap(bedava,"bag-full");
        Yap(Komut(kor),"bag-full");
        m.DepoYukle(parcalar);
        var hediye=Yap(bedava);
        Bekle((int)hediye["free"]==1 && (int)hediye["index"] is >=0 and <8 && (Odul(hediye).Contains("×") ||
            hediye["loot"][0]["t"].ToString()=="item" && Odul(hediye).Contains("Bağlı, pazara konamaz")),"Çark sonucu");
        Yukle();
        Yap(bedava,"free-used");
        Bekle(Komut(Satir("wheel")[0])=="" && (int)P()["shards"]["kor"]==10,"Ücretsiz çevirme parça tüketti");
        var al=Komut(Sec("quests","Çarkı"));
        var hazir=Rozet();
        Bekle(Tus(Izle("quests","spin")).Contains("Ödül hazır"),"Hazır çark kartı");
        int akce=Say("akce");
        Yap(al);
        Bekle(Say("akce")==akce+200 && Rozet()==hazir-1 && Tus(Izle("quests","spin")).Contains("Alındı"),"Çark görevi");
        Yap(Komut(kor));
        Yukle();
        Yap(Komut(kor),"no-shard");
        Bekle((int)P()["shards"]["kor"]==0 && (int)P()["shards"]["ayaz"]==11 && (int)P()["shards"]["simsek"]==9,"Parça ayrımı");
        Yap(al,"claimed");
        an.Simdi=devir-1;
        Yap("{\"type\":\"ping\"}");
        Bekle(Komut(Satir("wheel")[0])=="","Gece öncesi");
        an.Simdi=devir;
        Yap("{\"type\":\"ping\"}");
        Bekle(Komut(Satir("wheel")[0])==bedava && Tus(Sec("quests","Çarkı"))=="Git","Gün devri");
        Bekle((double)Izle("quests","spin")["ilerleme"]==0,"Yeni günde eski ödül");
        an.Simdi=1800000000000;
        m.DepoYukle(acilis);
        // Eski bir dönemde sadece üç hedef erişilebilir. Sonradan açılan Meydan da sayılır.
        Kur(p=>{
            p["daily"]["bonusRequired"]=new JsonArray("up","win","collect");
            p["daily"]["qdone"]=new JsonObject{["up"]=true,["collect"]=true};
            p["lvl"]=12;
            p["daily"]["q"]["arena"]=2;
            p["avTok"]=4;
        });
        Bekle(Ad(Satir("quests")[0]).Contains("2/3") && Bonus("quests")=="","Azaltılmış eşik");
        Yap("{\"type\":\"quest.bonus\"}","not-done");
        Yap(Komut(Sec("quests","Günlük giriş")));
        Bekle(Bonus("quests")=="","Giriş görev sayılmamalı");
        Yap(Komut(Sec("quests","Meydanda")));
        string odul=Bonus("quests");
        int yakut=Say("yakut");
        var toplu=Yap(odul);
        Bekle((int)toplu["avTok"]==1 && Say("avTok")==5 && Say("yakut")==yakut+15 &&
            Odul(toplu).Contains("Hızlı Av jetonu"),"Eşik, Yakut ve jeton");
        Yukle();
        Yap(odul,"claimed");
        Bekle((int)P()["weekly"]["q"]["dailyBonus"]==1 && (int)P()["monthly"]["q"]["dailyBonus"]==1,"Tek ilerleme");
        m.DepoYukle(acilis);
        Kur(p=>{
            p["daily"]["bonusRequired"]=new JsonArray("win","up","collect","boss","break","fish","spin","chest","arena","kesif");
            p["daily"]["qdone"]=new JsonObject{["win"]=true,["up"]=true,["collect"]=true,["boss"]=true,
                ["break"]=true,["fish"]=true,["spin"]=true,["chest"]=true};
            p["avTok"]=5;
        });
        Bekle(Ad(Satir("quests")[0]).Contains("7/7") && !Ad(Satir("quests")[0]).Contains("jetonu") &&
            Ad(Sec("quests","Jeton dolu")).Contains("5/5"),"Eşiğe sabitlenmiş gösterge");
        yakut=Say("yakut");
        toplu=Yap(Bonus("quests"));
        Bekle(Say("yakut")==yakut+15 && Say("avTok")==5 && (bool)toplu["avTokCap"] &&
            Odul(toplu).Contains("Jeton sınırı dolu"),"Jeton dolu olsa da Yakut verilmeli");
        foreach(var k in new[]{"weekly","monthly"})
        {
            m.DepoYukle(acilis);
            Kur(p=>{
                p[k]["bonusRequired"]=new JsonArray("collect","win");
                p[k]["done"]=new JsonObject{["win"]=true,["break"]=true};
                p[k]["q"]["collect"]=25;
            });
            Bekle(Ad(Satir(k)[0]).Contains("1/2") && Bonus(k)=="" &&
                Ad(Sec(k,"parçala")).StartsWith("Ek · "),"Ek görevin ayrılması "+k);
            Yap("{\"type\":\""+k+".bonus\"}","not-done");
            var maden=Komut(Sec(k,"Maden kazancını"));
            Yap(maden);
            Yap(maden,"claimed");
            var komut=Bonus(k);
            yakut=Say("yakut");
            var sonuc=Yap(komut);
            Yukle();
            Bekle(Tus(Satir(k)[0])=="Alındı" && Odul(sonuc).Contains("Mühür Taşı") &&
                Say("yakut")==yakut+(k=="weekly"?50:150),"Toplu ödül "+k);
            Yap(komut,"claimed");
        }
        Console.WriteLine($"Görev · {halk} · yollar, kilitler, iki çark havuzu, gün devri, üç dönem, jeton sınırı ve kayıt geçti");
    }
}
