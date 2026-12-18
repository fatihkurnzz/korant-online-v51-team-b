using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class YeminTest
{
    static void Bekle(bool ok,string ad)
    {
        if(!ok) throw new Exception("Taş Yemini · "+ad);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }

    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=51,Botlar=false};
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
        JsonNode Menu(string k="monument")
        {
            string q=ToplulukSorgusu.Oku(k);
            var veri=q==null?"{}":Yap(q).ToJsonString();
            var json=m.Menu(m.OyuncuJson(1),k,an.Simdi,veri);
            Bekle(!json.Contains("undefined") && !json.Contains("NaN"),k+" metin");
            return JsonNode.Parse(json);
        }
        JsonArray Satir(string k="monument")=>Menu(k)["rows"].AsArray();
        string Yol(JsonNode x)=>(string)x["hedef"];
        string Ad(JsonNode x)=>(string)x["ad"];
        string Tus(JsonNode x)=>(string)x["etiket"];
        string Komut(JsonNode x)=>(string)x["komut"];
        JsonNode P()=>JsonNode.Parse(m.OyuncuJson(1));
        Yap("{\"type\":\"tut.skip\"}");
        var pano=Menu();
        long son=(long)pano["yenile"];
        var kart=pano["rows"].AsArray();
        Bekle(son==an.Simdi+600000 && kart.Count==6 && ProfilPortresi.Kartlar("monument") &&
            DefterDuzeni.Kapasite("monument",4)==6 && kart.Select(x=>ProfilPortresi.Yemin(Yol(x)).simge).Distinct().Count()==6,
            "Altı kart ve unvan zamanı");
        Bekle(kart.All(x=>Komut(x)=="") && Tus(kart[0])=="Sv. 30 gerekli" &&
            kart.Skip(1).Select(Yol).SequenceEqual(new[]{"yeminBilgi","anitSampiyon","anitLider","anitKrallar","halkYarisi"}) &&
            Satir("zindan").Any(x=>Yol(x)=="monument"),"Girişler");
        Bekle(Ad(Satir("anitSampiyon")[0]).Contains("Henüz") && Ad(Satir("anitLider")[0]).Contains("Henüz") &&
            Satir("anitKrallar").Count(x=>Ad(x).Contains("Taht boş"))==2,"Boş anıt");
        Kur(p=>{p["lvl"]=30;p["akce"]=25000;});
        Yap("{\"type\":\"arena.list\"}");
        string klan=(string)Yap("{\"type\":\"clan.create\",\"name\":\"Ay Işığı\"}")["id"];
        an.Simdi=son-1;
        Bekle(Tus(Satir()[2])=="Henüz yok","Erken paye");
        an.Simdi++;
        kart=Satir();
        Bekle(Tus(kart[2])==isim && Tus(kart[3])=="Ay Işığı","Önbellek yenilenmesi");
        var sampiyon=Satir("anitSampiyon");
        var lider=Satir("anitLider");
        Bekle(Yol(sampiyon[0])=="kart:1" && Yol(sampiyon.Last())=="siralama" &&
            Yol(lider[0])=="klanKart:"+klan && Yol(lider[2])=="kart:1" && Yol(lider.Last())=="siralama:c:now:0",
            "Paye bağlantıları");
        Bekle(Satir("yeminBilgi").Any(x=>Ad(x).Contains("6600 Akçe")) &&
            kart.Skip(1).All(x=>Komut(x)=="") && ((string)kart[0]["uyari"]).Contains("3 dalga"),"Ödül ve onay");
        var once=m.DepoJson();
        Kur(p=>p["kesif"]=new JsonObject{["end"]=an.Simdi+10000});
        Bekle((long)Menu()["yenile"]==an.Simdi+10000 && Komut(Satir()[0])=="","Keşif kilidi");
        m.DepoYukle(once);
        Kur(p=>p["nobet"]=new JsonObject{["start"]=an.Simdi,["br"]="low"});
        Bekle(Tus(Satir()[0]).Contains("Nöbet") && Komut(Satir()[0])=="","Nöbet kilidi");
        m.DepoYukle(once);

        // Nitelikleri ve kuşanmayı oyun komutlarıyla doğrula. Eşyalar yalnız geçici test dünyasında.
        Yap("{\"type\":\"stat.add\",\"stat\":\"str\",\"n\":65}");
        Yap("{\"type\":\"stat.add\",\"stat\":\"vit\",\"n\":22}");
        var gir=Komut(Satir()[0]);
        // Törenin iptalinde ve ikinci dokunuşta savaş komutu çıkmamalı.
        var toren=new YeminToreni<string>();
        Bekle(!toren.Basla(null,1,1,10) && !toren.Acik,"Onaysız tören");
        Bekle(toren.Basla(gir,1,1,10) && !toren.Basla(gir,1,1,11),"Çift onay");
        Bekle(toren.Gecen(10,true)==2.6f && toren.Gecen(10,false)==0 && toren.Al(1,1,12.599,false)==null,
            "Az hareket ve süre");
        toren.Vazgec();
        Bekle(toren.Al(1,1,13,true)==null && !toren.Acik,"Geri veya kesinti");
        toren.Basla(gir,1,1,13);
        Bekle(toren.Al(2,1,13,true)==null && !toren.Acik,"Eski ekran");
        toren.Basla(gir,1,1,16);
        Bekle(toren.Al(1,2,19,false)==null && !toren.Acik,"Eski oyuncu");
        int hamleSayisi=0;
        (JsonNode sonuc,JsonNode rapor,string bitir) Oyna(bool atla=false)
        {
            Bekle(toren.Basla(gir,2,1,20),"Giriş onayı");
            double bitis=atla?20.25:22.6;
            var istek=toren.Al(2,1,bitis,atla);
            Bekle(istek==gir && !toren.Acik && toren.Al(2,1,bitis,!atla)==null &&
                toren.Al(2,1,23,false)==null,"Tek giriş");
            Yap(istek);
            var b=m.SavasOku(1);
            Bekle(b.Kip=="yemin" && Komut(Satir()[0])=="","Savaşta ikinci giriş");
            var savas=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=savas.Baslat();
            int i=0;
            while(r.Bitti==null && i<310)
            {
                an.Simdi+=1500;
                var h=savas.OtoSecim();
                var cevap=Yap(m.Hamle(b.Id,i++,h.BeceriId,h.HedefId));
                r=savas.Ilerle(h.BeceriId,h.HedefId,(uint)cevap["nz"]);
                if(i!=1) continue;
                m=DunyaMotoru.Olustur(mod,m.DepoJson());
                var geri=m.SavasOku(1);
                Bekle(geri.Id==b.Id && geri.Gecmis.Count==1 && geri.Kip=="yemin","Savaş kaydı");
                var hamle=geri.Gecmis[0];
                savas=SavasMotoru.Olustur(mod,geri.Kurulum);
                savas.Baslat();
                var devam=savas.Ilerle(hamle.Beceri,hamle.Hedef,hamle.Nonce);
                Bekle(devam.OlaylarJson==r.OlaylarJson,"İlk hamle aynı");
                r=devam;
            }
            Bekle(r.Bitti!=null && i>0,"Baskın sonu");
            an.Simdi+=6000;
            var bitir=JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()});
            var sonuc=Yap(bitir);
            hamleSayisi+=i;
            var rapor=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"savasOdulu",an.Simdi,sonuc.ToJsonString()));
            return (sonuc,rapor,bitir);
        }
        var kayip=Oyna();
        Bekle(!(bool)kayip.sonuc["win"] && kayip.sonuc["frame"]==null && Komut(Satir()[0])==gir &&
            ((string)kayip.rapor["ayrinti"]).Contains("Tekrar"),"Yenilgi hakkı tüketti");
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
        var (sonuc,rapor,bitir)=Oyna(true);
        Bekle(((string)rapor["puan"]).Contains("çerçeve") && ((string)rapor["ayrinti"]).Contains("zafer") &&
            rapor["satirlar"].AsArray().Count>=2,"İlk zafer kartı "+sonuc["win"]+" "+rapor.ToJsonString());
        Bekle((bool)sonuc["win"] && (string)sonuc["frame"]=="ty" &&
            sonuc["loot"].AsArray().Any(x=>(string)x["t"]=="akce" && (int)x["n"]==6600) &&
            sonuc["loot"].AsArray().Any(x=>(string)x["t"]=="stone" && (int)x["n"]==4),"Zafer ödülleri");
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        Yap(bitir,"no-battle");
        Yap(gir,"yemin-done");
        Bekle((int)P()["yemin"]["n"]==1 && P()["rk"]["fr"].AsArray().Count(x=>(string)x=="ty")==1 &&
            Tus(Satir()[0]).Contains("zafer") && Komut(Satir()[0])=="" && Satir("yeminBilgi").Any(x=>Ad(x).Contains("çerçeven var")),"Kayıtlı tek hak");
        long pazartesi=(long)Menu("yeminBilgi")["yenile"];
        an.Simdi=pazartesi-1;
        Bekle(Komut(Satir()[0])=="" && (long)Menu()["yenile"]==pazartesi,"Haftanın son anı");
        an.Simdi++;
        Bekle(Komut(Satir()[0])==gir,"Yeni hafta");
        var yeni=Oyna();
        Bekle((bool)yeni.sonuc["win"] && yeni.sonuc["frame"]==null && (int)P()["yemin"]["n"]==2 &&
            P()["rk"]["fr"].AsArray().Count(x=>(string)x=="ty")==1 && (string)yeni.rapor["puan"]=="Taş Yemini",
            "Yeni haftada çerçeve tekrarı");
        Yap(gir,"yemin-done");
        an.Simdi+=600001;
        an.Botlar=true;
        var yapay=Satir("anitSampiyon");
        Bekle(Yol(yapay[0]).StartsWith("kart:bot:") && Satir(Yol(yapay[0])).Count>0,"Yapay şampiyon kartı");
        var oncu=Satir("anitLider");
        Bekle(Satir(Yol(oncu[0])).Count>0 && (Yol(oncu[2])=="" || Satir(Yol(oncu[2])).Count>0),"Lider ve klan kartı");
        Console.WriteLine("Taş Yemini · "+halk+" · altı kart, 10 dakika, tören, iptal, atlama, tek giriş, yenilgi, iki hafta, "+hamleSayisi+" hamle, kayıt dönüşü, haftada bir zafer ve tek çerçeve geçti.");
    }
}
