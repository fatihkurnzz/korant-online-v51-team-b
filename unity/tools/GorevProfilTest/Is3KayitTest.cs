using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;
using static Oyun;

// UT5-G/E: İş 3'ün tek ilerleme koşusundaki sentetik web dışa aktarımları (yalnız okunur, depoya kopyalanmaz).
// KORANT_IS3_KAYIT: k_<halk>_<yol>/kayit_*.json dizinlerinin kökü · KORANT_IS3_EK: ek kayıt dosyaları (':' ile ayrılmış).
static class Is3KayitTest
{
    static readonly string[] Desen={"_once_meydan_m13.json","_once_m56_odul.json","_sefer_4-25.json","_destan_VIII.json","_son.json"};

    public static void Sina(Dictionary<string,string> mod)
    {
        var kok=Environment.GetEnvironmentVariable("KORANT_IS3_KAYIT");
        var ek=(Environment.GetEnvironmentVariable("KORANT_IS3_EK")??"").Split(':',StringSplitOptions.RemoveEmptyEntries);
        var dosyalar=new List<string>();
        if(!string.IsNullOrEmpty(kok) && Directory.Exists(kok))
            foreach(var d in Directory.GetDirectories(kok,"k_*").OrderBy(x=>x,StringComparer.Ordinal))
                dosyalar.AddRange(Directory.GetFiles(d,"kayit_*.json").Where(f=>Desen.Any(f.EndsWith)).OrderBy(x=>x,StringComparer.Ordinal));
        dosyalar.AddRange(ek.Where(File.Exists));
        if(dosyalar.Count==0) { Console.WriteLine("UT5-G · İş 3 kayıtları bulunamadı (KORANT_IS3_KAYIT/KORANT_IS3_EK) · ATLANDI"); return; }
        var (mq,_,_)=Agac.Oku(mod);
        int m56=0, son=0;
        foreach(var f in dosyalar)
        {
            var ham=File.ReadAllText(f);
            var st=JsonNode.Parse(ham)["dump"]["players"][0]["state"];
            long simdi=Math.Max((long)st["energyAt"],(long)st["createdAt"])+60000;
            WebKaydi k;
            using(var akis=File.OpenRead(f)) k=WebKaydi.Hazirla(akis,mod,simdi).GetAwaiter().GetResult();
            var o=new Oyun(mod,k.Json,simdi);
            o.Yap("{\"type\":\"ping\"}");
            string ad=Path.GetFileName(Path.GetDirectoryName(f))+"/"+Path.GetFileName(f);
            Tutarlilik(o,mq,ad);
            if(f.EndsWith("_once_m56_odul.json")) { Adsiz(o,mq,ad); m56++; }
            if(f.EndsWith("_son.json")) { Son(o,ad); son++; }
        }
        Console.WriteLine($"UT5-G · {dosyalar.Count} İş 3 kaydı web aktarımıyla açıldı · 64 görev durumu ağaçla tutarlı, hedefler açılıyor, menüler kaydı değiştirmiyor; "+
            $"{m56} kayıtta m56 tek ödeme, m57–64 ve Adsız önizlemesi; {son} son kayıtta takip GEÇTİ");
    }

    static void Tutarlilik(Oyun o,List<Dugum> mq,string ad)
    {
        var sabit=o.M.DepoJson();
        var p=o.P();
        var done=p["mq"]?["done"]?.AsObject();
        bool Bitti(string id)=>done!=null && done.ContainsKey(id) && done[id]!=null;
        foreach(var k in new[]{"ana","anaHazir","gunluk","gorevOzet","hud"}) o.Menu(k);
        for(int c=1;c<=16;c++) Bekle(o.Satir("anaBolum:"+c).Count==5,ad+" bölüm "+c);
        int acilan=0;
        foreach(var n in mq)
        {
            var d=o.Satir("anaAdim:"+n.id);
            string t=Tus(d[0]);
            if(Bitti(n.id)) { Bekle(t=="Alındı" && d.All(x=>Komut(x)==""),ad+" "+n.id+" alındı "+t); continue; }
            if(!n.pre.All(Bitti))
            {
                Bekle(t=="Kilitli" && d.All(x=>Komut(x)=="") &&
                    n.pre.Where(x=>!Bitti(x)).All(x=>d.Any(r=>Yol(r)=="anaAdim:"+x)),ad+" "+n.id+" kilit "+t);
                continue;
            }
            Bekle(t.EndsWith("/"+n.need),ad+" "+n.id+" ilerleme "+t);
            var git=d.Where(x=>Tus(x)=="Git").ToArray();
            bool hazir=d.Any(x=>Tus(x)=="Ödülü al");
            if(hazir) { Bekle(t==n.need+"/"+n.need,ad+" "+n.id+" hazır"); continue; } // web gibi: hazır görevde de "Göreve git" kalır
            if((int)p["lvl"]<n.min) { Bekle(git.Length==0 && d.Any(x=>Ad(x)=="Görev hedefi "+n.min+". seviyede açılır."),ad+" "+n.id+" seviye"); continue; }
            if(git.Length==1)
            {
                var sayfa=o.Ac(Yol(git[0]));
                Bekle(sayfa["rows"].AsArray().Count>0,ad+" "+n.id+" hedef "+Yol(git[0]));
                acilan++;
            }
            else Bekle(n.go=="destan" && d.Any(x=>Ad(x)=="Önceki Destan bölümlerini bitir."),ad+" "+n.id+" Git yok");
        }
        // Menü gezintisi kaydı değiştirmez (sorgular okuma sayılır; Meydan listesi gibi yazan sorgular bu kayıtta tekrar edilmez).
        var once=JsonNode.Parse(sabit)["players"][0]["state"];
        var sonra=o.P();
        foreach(var k in new[]{"mq","lvl","akce","yakut","items","stages","destan","ach","rk","heroes"})
            Bekle(JsonNode.DeepEquals(once[k],sonra[k]),ad+" gezinti "+k+" değişti");
        Console.WriteLine($"  {ad} · Sv. {p["lvl"]} · {done?.Count??0}/64 alınmış · {acilan} hedef açıldı");
    }

    static void Adsiz(Oyun o,List<Dugum> mq,string ad)
    {
        var odul=o.Satir("anaAdim:m56").Single(x=>Tus(x)=="Ödülü al");
        int yakut=(int)o.P()["yakut"];
        var r=o.Yap(Komut(odul));
        Bekle(r["loot"].AsArray().Any(x=>(string)x["t"]=="yakut" && (int)x["n"]==120) && (int)o.P()["yakut"]==yakut+120,ad+" m56 ödülü");
        o.Yukle();
        o.Yap("{\"type\":\"mq.claim\",\"id\":\"m56\"}","claimed");
        Bekle((int)o.P()["yakut"]==yakut+120 && Tus(o.Satir("anaAdim:m56")[0])=="Alındı","m56 tek ödeme");
        foreach(var n in mq.Where(x=>string.CompareOrdinal(x.id,"m57")>=0))
        {
            var d=o.Satir("anaAdim:"+n.id);
            Bekle(Tus(d[0])!="Kilitli",ad+" "+n.id+" m56 sonrası kilitli");
        }
        // Adsız'a yeniden erişim: Sisli Çukur sayfasında 25. aşama, ertesi gün Boss hakkıyla önizleme.
        o.An.Simdi+=86400000;
        o.Yap("{\"type\":\"ping\"}");
        var bolge=o.Ac("asama:0:4")["rows"].AsArray();
        var adsiz=bolge[24];
        Bekle(Ad(adsiz).StartsWith("25. Boss · ") && Yol(adsiz)=="vs:0:4-25" && Tus(adsiz)=="Karşılaş",ad+" Adsız satırı "+adsiz.ToJsonString());
        var onizleme=o.Ac("vs:0:4-25");
        var giris=JsonNode.Parse(Komut(onizleme["rows"][0]));
        Bekle((string)giris["type"]=="battle.start" && (string)giris["stage"]=="4-25" && (int)giris["tier"]==0,ad+" Adsız önizlemesi");
        Bekle(o.M.SavasOku(1)==null,"Önizleme savaş başlatmamalı");
    }

    static void Son(Oyun o,string ad)
    {
        var hud=o.Menu("hud")["hud"]["takip"];
        var ana=o.Menu("gorevOzet")["rows"][0];
        var gunluk=o.Satir("gunluk")[0];
        // Ana yol bitince şehir izleyicisi ve birleşik defter "Ana sefer tamam" gösterir; Defter takibi sıradaki yan görevi önerir (web ile aynı).
        bool anaBitti=(string)hud["ana"]["ad"]=="Ana sefer tamam";
        Bekle(!anaBitti || (Yol(hud["ana"])=="ana" && Yol(ana)=="ana" && Ad(ana)=="Ana sefer tamamlandı"),ad+" ana sefer sonu");
        Bekle(Yol(gunluk)!="" || Ad(gunluk)=="Tüm ana görevlerin ödülleri alındı.",ad+" Defter takibi");
        Console.WriteLine($"  {ad} · izleyici '{hud["ana"]["ad"]}' → {Yol(hud["ana"])} · Defter '{Ad(gunluk)}' → {Yol(gunluk)}");
    }
}
