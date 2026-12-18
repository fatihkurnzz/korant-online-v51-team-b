using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class OcakTest
{
    static void Bekle(bool ok,string ad)
    {
        if(!ok) throw new Exception("Yeraltı Ocağı · "+ad);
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
        JsonNode Menu(string k="yerAlti")
        {
            string q=ToplulukSorgusu.Oku(k);
            var veri=q==null?"{}":Yap(q).ToJsonString();
            var json=m.Menu(m.OyuncuJson(1),k,an.Simdi,veri);
            Bekle(!json.Contains("undefined") && !json.Contains("NaN"),k+" metin");
            return JsonNode.Parse(json);
        }
        JsonArray Satir(string k="yerAlti")=>Menu(k)["rows"].AsArray();
        string Yol(JsonNode x)=>(string)x["hedef"];
        string Ad(JsonNode x)=>(string)x["ad"];
        string Tus(JsonNode x)=>(string)x["etiket"];
        string Komut(JsonNode x)=>(string)x["komut"];
        JsonNode P()=>JsonNode.Parse(m.OyuncuJson(1));
        Yap("{\"type\":\"tut.skip\"}");

        const string seri="{\"type\":\"depth.sweep\",\"n\":10}";
        Bekle(Satir("zindan").Any(x=>Yol(x)=="yerAlti") && Tus(Satir()[0])=="Sv. 30 gerekli" &&
            Komut(Satir()[0])=="" && Satir("ocakDuzen").Count>=4,"Giriş ve kilit");
        Yap(seri,"locked");
        long sinir=(long)Menu("ocakKatlar")["yenile"];
        Bekle(sinir>an.Simdi,"Sezon sonu");
        int say=0;
        string degismeden=m.DepoJson();
        foreach(var aralik in Satir("ocakKatlar"))
        foreach(var kat in Satir(Yol(aralik)))
        {
            say++;
            var detay=Satir(Yol(kat));
            string ad=Ad(detay[0]);
            Bekle(Yol(kat)=="ocakKat:"+say && ad.Contains(say+". kat") &&
                ad.Contains("Boss")== (say%5==0) && ad.Contains("Kor")== (say>50) &&
                detay.All(x=>Komut(x)=="") && detay.Any(x=>Ad(x).Contains("Nadir")) &&
                detay.Any(x=>Ad(x).Contains("Parçası"))==(say>50) &&
                detay.Any(x=>Ad(x).Contains("Yakut"))==(say%5==0),"Kat "+say);
        }
        var son=Satir("ocakKat:60");
        Bekle(say==60 && son.Any(x=>Ad(x)=="Yakut ×35") && son.Any(x=>Ad(x)=="Köz ×1") &&
            son.Any(x=>Ad(x)=="Muska ×1") && m.DepoJson()==degismeden,"Son kat ve salt okuma");

        Kur(p=>{p["lvl"]=30;p["depth"]=59;p["depthPrev"]=60;});
        int oncekiEnerji=(int)P()["energy"];
        var kayip=Yap(seri);
        string Sonuc(JsonNode r)=>m.Menu(m.OyuncuJson(1),"inisSonucu",an.Simdi,r.ToJsonString());
        bool Neden(JsonNode r,string s)=>JsonNode.Parse(Sonuc(r))["rows"].AsArray().Any(x=>Ad(x).Contains(s));
        Bekle((int)kayip["runs"]==1 && (int)kayip["wins"]==0 && Neden(kayip,"yenildin") &&
            (int)P()["depth"]==59 && (int)P()["energy"]==oncekiEnerji-8,"İlk yenilgide dur");
        Kur(p=>{p["lvl"]=65;p["depth"]=60;p["depthBest"]=60;p["energy"]=120;});
        Bekle(Tus(Satir()[0])=="Tamamlandı" && Satir().All(x=>Komut(x)==""),"61. kat açılmamalı");
        Yap(seri,"no-sweep");
        // Sezon değişimi gerçekten tick tarafından işlensin. Test envanteri yalnız geçici kayıttadır.
        Kur(p=>{p["depth"]=12;p["depthPrev"]=0;});
        an.Simdi=sinir-1;
        Yap("{\"type\":\"ping\"}");
        var eski=Menu();
        Bekle((long)eski["yenile"]==sinir && !DonemSaati.Doldu(sinir,an.Simdi),"Son milisaniye");
        an.Simdi++;
        Bekle(DonemSaati.Doldu((long)eski["yenile"],an.Simdi),"Eski onay kapalı");
        Yap("{\"type\":\"ping\"}");
        Bekle((int)P()["depth"]==0 && (int)P()["depthPrev"]==12 && (int)P()["depthBest"]==60 &&
            (int)P()["energy"]==120,"Sezon değişimi");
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

        string temel=m.DepoJson();
        Kur(p=>{p["energy"]=7;p["energyAt"]=an.Simdi;});
        Bekle(Satir().All(x=>Komut(x)=="") && (long)Menu()["yenile"]==an.Simdi+205714,"Enerji beklemesi");
        m.DepoYukle(temel);
        Kur(p=>p["kesif"]=new JsonObject{["end"]=an.Simdi+10000});
        Bekle((long)Menu()["yenile"]==an.Simdi+10000 && Satir().All(x=>Komut(x)=="") &&
            Satir().Any(x=>Yol(x)=="kesif"),"Keşif");
        m.DepoYukle(temel);
        Kur(p=>p["nobet"]=new JsonObject{["start"]=an.Simdi,["br"]="low"});
        Bekle(Tus(Satir()[0]).Contains("Nöbet") && Satir().All(x=>Komut(x)==""),"Nöbet");
        m.DepoYukle(temel);
        var giris=Satir()[0];
        Bekle(Komut(giris).Contains("battle.start") && ((string)giris["uyari"]).Contains("2 dalga"),"Kat onayı");
        Yap(Komut(giris));
        var b=m.SavasOku(1);
        Bekle(b.Kip=="depth" && (int)P()["energy"]==112 && Satir().All(x=>Komut(x)==""),"Tekli giriş");
        var motor=SavasMotoru.Olustur(mod,b.Kurulum);
        var a=motor.Baslat();
        int i=0;
        while(a.Bitti==null && i<210)
        {
            an.Simdi+=1500;
            var h=motor.OtoSecim();
            var r=Yap(m.Hamle(b.Id,i++,h.BeceriId,h.HedefId));
            a=motor.Ilerle(h.BeceriId,h.HedefId,(uint)r["nz"]);
        }
        Bekle(a.Bitti!=null,"Tekli bitiş");
        an.Simdi+=6000;
        var zafer=Yap(JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()}));
        var rapor=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"savasOdulu",an.Simdi,zafer.ToJsonString()));
        Bekle((bool)zafer["win"] && (int)P()["depth"]==1 && ((string)rapor["puan"]).Contains("1. kat") &&
            ((string)rapor["ayrinti"]).Contains("2"),"Tekli sonuç "+rapor.ToJsonString());

        foreach(var (enerji,hak,hedef,deneme,sebep) in new[]{
            (120,0,12,10,""),(16,0,12,2,"enerjin yetmedi"),(120,99,12,1,"hakkın bitti"),
            (120,0,2,2,"Önceki sezon"),(120,0,12,1,"Çantan doldu")})
        {
            m.DepoYukle(temel);
            Kur(p=>{
                p["energy"]=enerji;p["energyAt"]=an.Simdi;p["daily"]["farmRuns"]=hak;p["depthPrev"]=hedef;
                if(sebep=="Çantan doldu")
                {
                    int id=(int)p["nextItem"];
                    while(p["items"].AsArray().Count<119)
                        p["items"].AsArray().Add(new JsonObject{["id"]=id++,["b"]="j:ring:3",["g"]=1,["p"]=0});
                    p["nextItem"]=id;
                }
            });
            var teklif=Satir()[1];
            Bekle(Komut(teklif)==seri && ((string)teklif["uyari"]).Contains("8 enerji"),"Seri onayı");
            var onay=new TekOnay<string>();
            onay.Ac(Komut(teklif));onay.Vazgec();
            Bekle(onay.Al()==null,"İptal");
            onay.Ac(Komut(teklif));
            var sonuc=Yap(onay.Al());
            Bekle(onay.Al()==null && (int)sonuc["wins"]==deneme && (int)sonuc["runs"]==deneme &&
                (sebep=="" || Neden(sonuc,sebep)),"Seri "+sebep+" "+Sonuc(sonuc));
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            var kayit=P();
            Bekle((int)kayit["energy"]==enerji-8*deneme && (int)kayit["depth"]==deneme &&
                (int)kayit["daily"]["farmRuns"]==hak+deneme && m.SavasOku(1)==null,"Kayıt "+sebep);
            if(sebep!="")
            {
                Bekle(Satir().All(x=>Komut(x)!=seri),"Tekrar kilit "+sebep);
                Yap(seri,hedef==2?"no-sweep":hak==99?"farm-daily-cap":enerji==16?"no-energy":"bag-full");
            }
        }
        Console.WriteLine("Yeraltı Ocağı · "+halk+" · 60 kat, 12 boss, 10 kor katı, sezon, tekli savaş, seri zafer ve yenilgi, önceki kat, enerji, çanta, günlük sınır ve kayıt geçti.");
    }
}
