using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class ZindanTest
{
    static void Bekle(bool ok,string ad)
    {
        if(!ok) throw new Exception("Zindan · "+ad);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }

    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        const long gun=86400000;
        long cumartesi=new DateTimeOffset(2027,1,30,0,0,0,TimeSpan.FromHours(3)).ToUnixTimeMilliseconds();
        var an=new DunyaOrtami{Simdi=cumartesi-60000,Tohum=51,Botlar=false};
        string isim=halk=="sancak"?"Elara":"Doruk";
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name=isim,race=halk,cls="warrior"}),an).Tamam,"Karakter");
        JsonNode Yap(string komut,string ret=null)
        {
            var once=ret==null?null:m.DepoJson();
            an.Tohum++;
            var r=m.Gonder(1,komut,an);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && once==m.DepoJson(),komut+" "+r.Kod);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        void Kur(Action<JsonNode> f)
        {
            var depo=JsonNode.Parse(m.DepoJson());
            f(depo["players"][0]["state"]);
            m.DepoYukle(depo.ToJsonString());
        }
        JsonNode Menu(string k)
        {
            string q=ToplulukSorgusu.Oku(k);
            var veri=q==null?"{}":Yap(q).ToJsonString();
            var json=m.Menu(m.OyuncuJson(1),k,an.Simdi,veri);
            Bekle(!json.Contains("undefined") && !json.Contains("NaN"),k+" metin");
            return JsonNode.Parse(json);
        }
        JsonArray Satir(string k)=>Menu(k)["rows"].AsArray();
        string Yol(JsonNode x)=>(string)x["hedef"];
        string Ad(JsonNode x)=>(string)x["ad"];
        string Tus(JsonNode x)=>(string)x["etiket"];
        string Komut(JsonNode x)=>(string)x["komut"];
        JsonNode P()=>JsonNode.Parse(m.OyuncuJson(1));
        Yap("{\"type\":\"tut.skip\"}");

        const string yarik="{\"type\":\"battle.start\",\"mode\":\"rift\"}";
        const string kule="{\"type\":\"battle.start\",\"mode\":\"kule\"}";
        string Tus1(string k)=>Tus(Satir(k)[0]);
        string Gir(string k)=>Komut(Satir(k)[0]);
        int hamleSayisi=0;
        JsonNode Oyna(string kip)
        {
            var ekran=Menu(kip);
            var satir=ekran["rows"][0];
            string gir=Komut(satir);
            Bekle(gir==(kip=="rift"?yarik:kule) && ((string)satir["uyari"]).Contains("Savaşa") &&
                (long)satir["son"]==(long)ekran["yenile"],"Giriş "+kip);
            var once=m.DepoJson();
            var onay=new TekOnay<string>();
            onay.Ac(gir);onay.Vazgec();
            Bekle(onay.Al()==null && m.DepoJson()==once,"Vazgeç");
            onay.Ac(gir);
            Yap(onay.Al());
            var b=m.SavasOku(1);
            Bekle(onay.Al()==null && b.Kip==kip && Gir("rift")=="" && Gir("kule")=="","Çift giriş");
            var motor=SavasMotoru.Olustur(mod,b.Kurulum);
            var a=motor.Baslat();
            int i=0;
            while(a.Bitti==null && i<320)
            {
                an.Simdi+=1500;
                var h=motor.OtoSecim();
                var r=Yap(m.Hamle(b.Id,i++,h.BeceriId,h.HedefId));
                a=motor.Ilerle(h.BeceriId,h.HedefId,(uint)r["nz"]);
                if(i!=1) continue;
                m=DunyaMotoru.Olustur(mod,m.DepoJson());
                var geri=m.SavasOku(1);
                Bekle(geri.Id==b.Id && geri.Gecmis.Count==1 && geri.Kip==kip,"Yarım savaş");
                var ilk=geri.Gecmis[0];
                motor=SavasMotoru.Olustur(mod,geri.Kurulum);
                motor.Baslat();
                var devam=motor.Ilerle(ilk.Beceri,ilk.Hedef,ilk.Nonce);
                Bekle(devam.OlaylarJson==a.OlaylarJson,"Kayıt dönüşü");
                a=devam;
            }
            Bekle(a.Bitti!=null && i>0,"Savaş sonu");
            hamleSayisi+=i;
            an.Simdi+=6000;
            var bitir=JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()});
            var sonuc=Yap(bitir);
            var rapor=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"savasOdulu",an.Simdi,sonuc.ToJsonString()));
            Bekle(((string)rapor["puan"]).StartsWith(kip=="rift"?"Gök Yarığı":"Kül Kulesi") &&
                !string.IsNullOrEmpty((string)rapor["ayrinti"]),"Sonuç "+kip);
            if(kip=="rift")
            {
                int adet=0;
                foreach(var x in sonuc["loot"].AsArray().Where(x=>(string)x["t"]=="shard"))
                {
                    int n=(int)x["n"];adet+=n;
                    string ad=(string)x["k"] switch {"kor"=>"Kor","ayaz"=>"Ayaz","simsek"=>"Şimşek",_=>throw new Exception()};
                    Bekle(rapor["satirlar"].AsArray().Any(t=>(string)t==ad+" Parçası ×"+n),"Parça satırı");
                }
                Bekle((string)rapor["puan"]=="Gök Yarığı · "+adet+" parça","Toplam parça");
            }
            else Bekle(((string)rapor["puan"]).Contains(sonuc["floor"]+". kat"),"Kat numarası");
            Yap(bitir,"no-battle");
            return sonuc;
        }

        foreach(string k in new[]{"rift","kule"})
        {
            var kart=Menu(k);
            Bekle(Satir("zindan").Any(x=>Yol(x)==k) && Gir(k)=="" && Sefer.ZindanDonusu(k)==k &&
                kart["rows"].AsArray().Count==4 && Yol(kart["rows"][1])=="karakter" &&
                Yol(kart["rows"][2])==k+"Kurallar" && Satir(k+"Kurallar").Count>=4,"Kart "+k);
        }
        Bekle(Sefer.ZindanDonusu("depth")=="yerAlti" && Sefer.ZindanDonusu("stage")==null &&
            Tus1("rift").Contains("35") && Tus1("kule").Contains("65"),"Kilitler");
        Kur(p=>p["lvl"]=35);
        an.Simdi=cumartesi-1;
        Bekle(Tus1("rift")=="Hafta sonu" && (long)Menu("rift")["yenile"]==cumartesi,"Cuma");
        Yap(yarik,"closed");
        an.Simdi++;
        Yap("{\"type\":\"ping\"}");
        Bekle((long)Menu("rift")["yenile"]==cumartesi+gun && Gir("rift")==yarik &&
            Yol(Satir("rift")[3])=="wheel" && Satir("riftKurallar").Any(x=>Ad(x).Contains("Ayaz Parçası")),"Cumartesi");
        Kur(p=>{p["lvl"]=65;p["kule"]=129;p["energy"]=120;});
        int ilkEnerji=(int)P()["energy"];
        var ilkYarik=Oyna("rift");
        Bekle(!(bool)ilkYarik["win"],"İlk yarık yenilgisi");
        Bekle((int)P()["energy"]==ilkEnerji && (int)P()["daily"]["rift"]==1,"Ücretsiz ilk giriş");
        var gucsuz=m.DepoJson();
        bool donusum=mod["kule.js"].Contains("kuleStones");
        foreach(int f in new[]{1,9,10,49,50,80,99,100,110,129,130})
        {
            Kur(p=>p["kule"]=f-1);
            var once=m.DepoJson();
            var kart=Menu("kule");
            var oduller=Satir("kuleOdul");
            bool boss=f%10==0;
            Bekle((string)kart["vs"]["kimlik"]==(boss?"bozdag":"black_guard") &&
                ((string)kart["vs"]["rakip"]).Contains("Adsız")==boss &&
                oduller.Any(x=>Ad(x)=="Nadir eşya")==boss && oduller.Any(x=>Ad(x)=="Yakut ×15")==boss &&
                oduller.Any(x=>Ad(x)=="Akçe ×"+(2400+180*f)),"Kat "+f);
            if(f==110) Bekle(((string)kart["vs"]["rakip"]).Contains("Kül Dilli II"),"İkinci sıra");
            int deger=0;
            foreach(var ad in oduller.Select(Ad).Where(x=>x.Contains("Bileği Taşı ×")))
                deger+=int.Parse(ad.Split('×')[1])*(ad.StartsWith("Kaba")?1:ad.StartsWith("İnce")?4:15);
            Bekle(deger==2+f/10 && m.DepoJson()==once,"Ödül değeri "+f+" "+oduller.ToJsonString());
            if(f==50||f==100||f==130)
            {
                string beklenen=donusum?f==130?"Usta Bileği Taşı ×1":
                    f==100?"İnce Bileği Taşı ×3":"İnce Bileği Taşı ×1":"Kaba Bileği Taşı ×"+(2+f/10);
                Bekle(oduller.Any(x=>Ad(x)==beklenen) && ((string)kart["vs"]["odul"]).Contains(
                    beklenen.Replace(" Bileği Taşı"," taş")),"Kart ve ayrıntı "+f);
                if(halk=="sancak") Console.WriteLine("Kule "+f+" · "+kart["vs"]["odul"]);
            }
        }
        m.DepoYukle(gucsuz);
        var kayip=Oyna("kule");
        Bekle(!(bool)kayip["win"] && (int)P()["kule"]==129 && (int)P()["energy"]==112,"Yenilgide kat sabit");
        Kur(p=>{p["kule"]=9;p["energy"]=120;});
        Yap("{\"type\":\"stat.add\",\"stat\":\"str\",\"n\":142}");
        Yap("{\"type\":\"stat.add\",\"stat\":\"vit\",\"n\":50}");
        var esya=new[]{"w:axe2:3","a:warrior:3:helm","a:warrior:3:chest","a:warrior:3:legs",
            "a:warrior:3:gloves","a:warrior:3:boots","j:neck:3","j:ring:3","j:ring:3","j:belt:3","j:ear:3","j:ear:3"};
        int ilk=(int)P()["nextItem"];
        Kur(p=>{
            for(int j=0;j<esya.Length;j++)
                p["items"].AsArray().Add(new JsonObject{["id"]=ilk+j,["b"]=esya[j],["g"]=1,["p"]=10});
            p["nextItem"]=ilk+esya.Length;
        });
        for(int j=0;j<esya.Length;j++)
            Yap(JsonSerializer.Serialize(new{type="item.equip",id=ilk+j}));


        var temel=m.DepoJson();
        Kur(p=>{p["energy"]=0;p["energyAt"]=an.Simdi;p["daily"]["farmRuns"]=100;});
        Bekle(Tus1("kule")=="Hak bitti" && Gir("rift")==yarik,"Ortak sınır");
        Yap(kule,"farm-daily-cap");
        m.DepoYukle(temel);
        Kur(p=>{p["energy"]=7;p["energyAt"]=an.Simdi;});
        Bekle(Tus1("kule")=="Enerji eksik" && (long)Menu("kule")["yenile"]==an.Simdi+205714,"Yenilenme");
        Yap(kule,"no-energy");
        m.DepoYukle(temel);
        Kur(p=>{
            var liste=p["items"].AsArray();
            int id=(int)p["nextItem"];
            while(liste.Count<120) liste.Add(new JsonObject{["id"]=id++,["b"]="j:ring:3",["g"]=1,["p"]=0});
            p["nextItem"]=id;
        });
        Bekle(Tus1("kule")=="Çanta dolu" && Gir("rift")==yarik &&
            Satir("kuleOdul").Any(x=>Yol(x)=="canta"),"Dolu çanta");
        Yap(kule,"bag-full");
        m.DepoYukle(temel);
        Kur(p=>p["kesif"]=new JsonObject{["end"]=an.Simdi+12000});
        Bekle(Gir("kule")=="" && Gir("rift")=="" && (long)Menu("rift")["yenile"]==an.Simdi+12000,"Keşif");
        m.DepoYukle(temel);
        Kur(p=>p["nobet"]=new JsonObject{["start"]=an.Simdi,["br"]="low"});
        Bekle(Gir("kule")=="" && Gir("rift")=="" && Tus1("kule").Contains("Nöbet"),"Nöbet");
        m.DepoYukle(temel);
        var zafer=Oyna("kule");
        Bekle((bool)zafer["win"] && (int)P()["kule"]==10 && (int)P()["energy"]==112 &&
            zafer["loot"].AsArray().Any(x=>(string)x["t"]=="yakut" && (int)x["n"]>=15),"Adsız zaferi");
        int Parca()=>P()["shards"].AsObject().Sum(x=>(int)x.Value);
        int onceki=Parca();
        var kazanc=Oyna("rift");
        int odul=kazanc["loot"].AsArray().Where(x=>(string)x["t"]=="shard").Sum(x=>(int)x["n"]);
        Bekle((bool)kazanc["win"] && odul>=3 && Parca()==onceki+odul && (int)P()["daily"]["rift"]==2,"Parçalar");
        Oyna("rift");
        Bekle((int)P()["daily"]["rift"]==3 && Tus1("rift")=="Hak bitti","Üçüncü hak");
        Yap(yarik,"daily-limit");
        an.Simdi=cumartesi+gun;
        Yap("{\"type\":\"ping\"}");
        var pazar=Menu("rift");
        Bekle((string)pazar["vs"]["hak"]=="Günlük hak 3/3" && (string)pazar["sayac"]=="Kapanış","Pazar");
        Bekle((long)pazar["yenile"]==cumartesi+2*gun,"Pazartesi sınırı");
        an.Simdi+=gun-1;
        Bekle(Gir("rift")==yarik && !DonemSaati.Doldu((long)pazar["yenile"],an.Simdi),"Kapanıştan önce");
        an.Simdi++;
        Bekle(DonemSaati.Doldu((long)pazar["yenile"],an.Simdi),"Süre dolumu");
        Yap("{\"type\":\"ping\"}");
        Bekle(Gir("rift")=="" && (long)Menu("rift")["yenile"]==cumartesi+7*gun,"Pazartesi");
        Yap(yarik,"closed");
        an.Simdi+=28*gun;
        Yap("{\"type\":\"ping\"}");
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        Bekle((int)P()["kule"]==10 && ((string)Menu("kule")["baslik"]).Contains("11. kat"),"Kalıcı kat");
        Console.WriteLine("Gök Yarığı ve Kül Kulesi · "+halk+" · "+hamleSayisi+" hamle, ilk yarık "+((bool)ilkYarik["win"]?"zafer":"yenilgi")+", hafta sonu, üç giriş, ödül, kayıt, tekrar reddi ve sezon geçti.");
    }
}
