using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static partial class TicaretTest
{
    // Sentetik posta kalabalığı: 'mail' koleksiyonuna eki olmayan, satıştan YENİ n posta ekle (yalnız test kaydı).
    static void PostaYigini(Dunya d,int alici,int n,long an)
    {
        var dump=JsonNode.Parse(d.M.DepoJson());
        var mail=dump["docs"].AsArray().First(x=>(string)x[0]=="mail")[1].AsArray();
        for(int i=0;i<n;i++)
        {
            var doc=new JsonObject{["to"]=alici,["text"]="Gürültü "+i,["give"]=new JsonArray(),["at"]=an+i};
            mail.Add(new JsonObject{["id"]="gurultu"+i.ToString("D4"),["json"]=doc.ToJsonString(),["ver"]=1,["k1"]=alici.ToString(),["n1"]=an+i,["n2"]=0});
        }
        d.M.DepoYukle(dump.ToJsonString());
    }

    // UT6-G · Kalabalık posta kutusunda satış postası: para kaybolmaz; görünürlük ve yuva davranışı kayda geçer.
    public static void Gozlem(Dictionary<string,string> mod)
    {
        var d=new Dunya(mod,"sancak","ocak");
        Hazirla(d,1,777,888);
        d.Kur(2,p=>p["akce"]=1000000);
        d.Saat.Simdi=(long)d.P(1)["createdAt"]+3*Gun;
        var (_,max)=Bant(d,1,50);
        var teklif=Teklif(d,1,50,max);
        int net=Sayi((string)teklif["uyari"],"Vergi sonrası "," Akçe postana");
        string ilanId=(string)d.Yap(1,Komut(teklif))["id"];
        d.Yap(2,JsonSerializer.Serialize(new{type="market.buy",id=ilanId}));
        PostaYigini(d,1,70,d.Saat.Simdi+1);
        d.Saat.Simdi+=1000;
        var benim=d.Ac(1,"benim");
        var posta=d.Ac(1,"posta");
        bool gorunur=posta.Any(x=>Ad(x).Contains("Satıldı"));
        string yuva=Ad(benim[0]);
        Console.WriteLine($"UT6-G · 70 yeni posta sonrası: satış postası listede {(gorunur?"görünür":"GÖRÜNMEZ")}, İlanlarım '{yuva.Split('·')[1].Trim()}'");
        long defter=d.Defter();
        // Gürültüyü sil (mail.delete) → satış postası görünür, bir kez tahsil edilir.
        foreach(var g in d.Belgeler("mail").Where(m=>m.id.StartsWith("gurultu")).Select(m=>m.id).ToArray())
            d.Yap(1,JsonSerializer.Serialize(new{type="mail.delete",id=g}));
        var sat=d.Ac(1,"posta").Single(x=>Ad(x).Contains("Satıldı"));
        long a0=(long)d.P(1)["akce"];
        d.Yap(1,Komut(sat));
        d.Yap(1,Komut(sat),"no-mail");
        Bekle((long)d.P(1)["akce"]==a0+net && d.Defter()==defter,"Kalabalık postada satış bedeli kaybolmaz, bir kez alınır");
        Console.WriteLine("UT6-G · Gürültü silinince satış postası görünür, "+net+" Akçe bir kez tahsil GEÇTİ");
    }
}
