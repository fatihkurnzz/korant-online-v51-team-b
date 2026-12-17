using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Yalnız geçici kayıtlar. Bakiye, seviye ve sınır durumları test için hazırlanır.
static class DukkanTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Dükkân · "+neden);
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
        void Gir()=>Yap("{\"type\":\"ping\"}");
        string Al(string key,string type,string id)=>Komut(Satir(key).First(x=>Komut(x).Contains(type) && (string)JsonNode.Parse(Komut(x))["id"]==id));
        Bekle(Tus(Sec("iksir","Meydan Parşömeni"))=="Sv. 12","Meydan kilidi");
        Yap("{\"type\":\"npc.scroll\",\"id\":\"s:arena\"}","locked");
        Kur(p=>{p["akce"]=1000000;p["lvl"]=12;p["energy"]=120;});
        foreach(var k in new[]{"hp","mp"})
        foreach(var n in new[]{1,5,10})
        {
            var s=Sec("iksir",(k=="hp"?"Can":"Mana")+" İksiri ×"+n+" ·");
            var x=JsonNode.Parse(Komut(s));
            Bekle((string)x["k"]==k && (int)x["n"]==n && (long)s["son"]==Son("iksir"),"İksir paketi "+n);
            int once=Say("akce"), adet=(int)P()["pots"][k];
            var r=Yap(Komut(s));
            Bekle((int)r["have"]==adet+n && Say("akce")==once-(int)r["price"] &&
                  Ad(s).EndsWith(r["price"]+" Akçe"),"İksir miktarı ve fiyatı");
        }
        Yap("{\"type\":\"npc.pot\",\"k\":\"hp\",\"n\":2}","bad-item");
        Kur(p=>p["pots"]["hp"]=94);
        Bekle(Tus(Sec("iksir","Can İksiri ×10"))=="Sığmıyor","Kapasite");
        Yap(Komut(Sec("iksir","Can İksiri ×5")));
        Yap("{\"type\":\"npc.pot\",\"k\":\"hp\",\"n\":1}","pot-full");
        Bekle(Komut(Sec("iksir","Can İksiri ×1 ·"))=="","Doluyken satış kapalı");
        string enerji=Al("iksir","npc.scroll","s:energy"), meydan=Al("iksir","npc.scroll","s:arena");
        Yap(enerji); Yap(enerji); Yap(meydan);
        Yap(enerji,"daily-limit"); Yap(meydan,"daily-limit");
        Yukle();
        Bekle(Say("energy")==160 && (int)P()["daily"]["arenaBonus"]==1 &&
              Tus(Sec("iksir","Enerji Parşömeni"))=="Tükendi","Sınır üzeri enerji, meydan ve kayıt");
        const string zirh="tezgah:zirh",silah="tezgah:silah";
        Bekle(Satir("c_silah").Count==4 && Satir(zirh).Count>=14 && Yol(Satir("tezgah:taki")[0])=="pazar","Tezgâhlar ve ilan yaşı");
        Bekle(Satir(zirh+":bogus").Count==0 && Satir("tezgah:__proto__").Count==0,"Geçersiz sınıf ve raf");
        var onceki=m.DepoJson();
        Kur(p=>p["akce"]=0);
        Bekle(Tus(Sec("iksir","Mana İksiri ×1 ·"))=="Akçe yetersiz" && Satir(silah).All(x=>Komut(x)==""),"Yetersiz akçe");
        Yap("{\"type\":\"npc.pot\",\"k\":\"mp\",\"n\":1}","no-akce");
        m.DepoYukle(onceki);
        Kur(p=>{
            var a=p["items"].AsArray();
            while(a.Count<120) a.Add(new JsonObject{["id"]=1200+a.Count,["b"]="j:ring:0",["g"]=0,["p"]=0});
        });
        Bekle(Satir(zirh).Skip(2).All(x=>Tus(x)=="Çanta dolu"),"Dolu çantada ekipman kapalı");
        Yap("{\"type\":\"npc.buy\",\"id\":\"warrior\"}","bag-full");
        Yap(Al("merchant","npc.buy","m:stone0"));
        Yap(Komut(Sec("iksir","Mana İksiri ×1 ·")));
        m.DepoYukle(onceki);
        string yol=silah;
        for(int i=0;i<5;i++)
        {
            var raf=Satir(yol);
            Bekle(raf.Any(x=>Komut(x).Contains("npc.buy")),"Sınıf silahı "+yol);
            yol=Yol(raf[0]);
        }
        Bekle(yol==silah,"Sınıf filtresi döngüsü");
        var mal=Al("merchant","npc.buy","m:stone0");
        var stok=Al(silah,"npc.buy","warrior");
        var zirhlar=Satir(zirh).Select(Komut).Where(x=>x.Contains("a:")).ToArray();
        Bekle(zirhlar.Length==12,"Dönen zırh rafı");
        for(int i=0;i<5;i++) Yap(mal);
        Yap(mal,"daily-limit");
        for(int i=0;i<3;i++)
        {
            int once=Say("akce");
            var r=Yap(stok);
            Bekle(Say("akce")==once-(int)r["price"],"Silah fiyatı");
        }
        Yap(stok,"daily-limit");
        long gece=Son(zirh);
        an.Simdi=gece-1;
        Bekle(!DonemSaati.Doldu(gece,an.Simdi) && Satir(silah).Any(x=>Tus(x)=="Tükendi"),"Gece öncesi");
        an.Simdi++; Gir();
        Bekle(DonemSaati.Doldu(gece,an.Simdi) && Al("merchant","npc.buy","m:stone0")==mal &&
              Al(silah,"npc.buy","warrior")==stok && Al("iksir","npc.scroll","s:arena")==meydan,"Yeni gün");
        var yeni=Satir(zirh).Select(Komut).ToArray();
        string eski=zirhlar.First(x=>!yeni.Contains(x));
        Yap(eski,"bad-item");
        Yap(yeni.First(x=>x.Contains("a:")));
        Kur(p=>{
            var a=p["items"].AsArray();
            foreach(var (id,g,plus,r) in new[]{(701,0,0,0),(702,1,0,0),(703,0,2,0),(704,0,0,1),(705,0,0,0)})
                a.Add(new JsonObject{["id"]=id,["b"]="j:ring:0",["g"]=g,["p"]=plus,["r"]=r});
            p["nextItem"]=706;
        });
        Yap("{\"type\":\"item.equip\",\"id\":705}");
        const string sat="tuccarSat:taki:";
        Bekle(!Satir(sat).Any(x=>Ad(x).Contains("#705")) && !Satir("tuccarSat:silah:").Any(x=>Ad(x).Contains("#701")),"Kuşanılmış ve tür dışı");
        foreach(string key in new[]{sat+"705",sat+"701,701",sat+"0","tuccarSat:__proto__:701"})
            Bekle(Satir(key).All(x=>Komut(x)==""),"Geçersiz satış");
        var tek=Yol(Sec(sat,"Standart, artısız"));
        Bekle(Satir(sat).Select(Ad).Skip(2).SequenceEqual(Satir(tek).Select(Ad).Skip(2)),"Seçimle satırlar kaymıyor");
        Bekle(tek==sat+"701","Otomatik seçim nadir, artılı, su verilmiş ve takılıyı korur");
        var iki=Yol(Sec(tek,"#702"));
        Bekle(Yol(Sec(iki,"#702"))==tek && ((string)Satir(iki)[0]["uyari"]).Contains("değerli"),"Çoklu seçim ve uyarı");
        string satKomut=Komut(Satir(iki)[0]);
        var onay=new TekOnay<string>();
        int bakiye=Say("akce");
        onay.Ac(satKomut);onay.Vazgec();
        Bekle(onay.Al()==null && Say("akce")==bakiye,"Satıştan vazgeçme");
        Yap("{\"type\":\"npc.sell\",\"ids\":[701,705]}","item-equipped");
        onay.Ac(satKomut);
        var sonuc=Yap(onay.Al());
        Bekle((int)sonuc["n"]==2 && (int)sonuc["akce"]+bakiye==Say("akce") && onay.Al()==null,"Tek ödeme");
        Yap(satKomut,"no-item");
        Yukle();
        Bekle(Satir(iki).All(x=>Komut(x)=="") && P()["items"].AsArray().Count(x=>(int)x["id"]>=701)==3,"Kayıt dönüşü");
        Kur(p=>{p["ore"]=0;p["mine"]["at"]=an.Simdi;p["mine"]["lvl"]=1;});
        var ilk=Son("mine");
        Bekle(ilk>an.Simdi && (string)Menu("mine")["sayac"]=="İlk cevher","İlk cevher saati");
        an.Simdi=ilk-1;
        Yap("{\"type\":\"mine.collect\"}","empty");
        Bekle(Komut(Satir("mine")[0])=="","Boş maden");
        an.Simdi++;
        Bekle((int)Yap(Komut(Satir("mine")[0]))["ore"]==1,"Tam ilk cevher");
        int ucret=Say("akce");
        Yap(Komut(Satir("mine")[2]));
        Bekle(Say("akce")==ucret-650 && (int)P()["mine"]["lvl"]==2,"Maden yükseltme");
        Kur(p=>p["lvl"]=11);
        Bekle(Tus(Satir("mine")[2])=="Kilitli","Yükseltme seviye koşulu");
        Yap("{\"type\":\"mine.upgrade\"}","locked");
        an.Simdi+=8*3600000;
        var dolu=Ad(Satir("mine")[0]).Split('\n')[0];
        an.Simdi+=2*3600000;
        Bekle(Ad(Satir("mine")[0]).StartsWith(dolu) && Satir("mine").Any(x=>Ad(x).Contains("Dolu")),"8 saat sınırı");
        int cevher=(int)Yap(Komut(Satir("mine")[0]))["ore"];
        Bekle(Say("ore")==cevher+1 && dolu.Contains("· "+cevher+" cevher"),"Hava dahil kesin ödeme");
        Yap("{\"type\":\"mine.collect\"}","empty");
        Kur(p=>{p["ore"]=725;p["mine"]["lvl"]=10;p["lvl"]=65;p["createdAt"]=an.Simdi-4*86400000;});
        Bekle(Satir("mine").All(x=>!Komut(x).Contains("upgrade")) && Yol(Satir("tezgah:taki")[0])=="takiIlan","En yüksek seviye ve takı ilanı");
        Yap("{\"type\":\"mine.upgrade\"}","max");
        int tas=(int)P()["stones"][1];
        Yap(Komut(Sec("madenTakas","600 cevher karşılığı")));
        Bekle((int)P()["stones"][1]==tas+3 && Say("ore")==125,"Taş takası");
        bakiye=Say("akce");
        Yap(Komut(Sec("madenTakas","100 cevher karşılığı")));
        Yap(Komut(Sec("madenTakas","25 cevher karşılığı")));
        Yukle();
        Bekle(Say("ore")==0 && Say("akce")==bakiye+375,"Tüm cevher ve yeniden giriş");
        Yap("{\"type\":\"mine.trade\",\"k\":\"akce\",\"n\":1}","no-ore");
        Console.WriteLine("Dükkân · "+halk+" · iksir paketleri, parşömen, günlük stok, çoklu satış, maden, takas ve kayıt geçti");
    }
}
