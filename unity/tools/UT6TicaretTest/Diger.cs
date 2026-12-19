using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static partial class TicaretTest
{
    static void AyniTaban(Dunya d,int adet,int arti)
    {
        d.Kur(1,p=>{
            var c=p["items"].AsArray();
            for(int i=0;i<adet;i++) c.Add(new JsonObject{["id"]=200+i,["b"]="w:sword:0",["g"]=0,["p"]=arti,["x"]=70000+i,["sv"]=2});
            p["nextItem"]=200+adet;
            p["akce"]=100000;
        });
    }

    // UT6-S · 15. ve 16. eşya (sayfa sınırı), son sayfa, aynı tabandan örnekler: doğru eşya ilana/tüccara gider.
    public static void Sayfa(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"})
        foreach(int n in new[]{15,16})
        {
            var d=new Dunya(mod,halk);
            AyniTaban(d,n,1);
            d.Saat.Simdi=(long)d.P(1)["createdAt"]+3*Gun;
            var taban=d.M.DepoJson();
            // Satışa çıkar listesi: her örnek kendi satırında, son örnek son sayfada.
            var sat=d.Ac(1,"sat");
            var ilanlik=sat.Where(x=>((string)x["hedef"]).StartsWith("fiyat:")).Select(x=>int.Parse(((string)x["hedef"]).Substring(6))).ToArray();
            Bekle(ilanlik.Where(i=>i>=200).SequenceEqual(Enumerable.Range(200,n)),"Satış listesinde "+n+" örnek sırası");
            int sonId=200+n-1, sonSatir=Array.FindIndex(sat.ToArray(),x=>(string)x["hedef"]=="fiyat:"+sonId);
            foreach(int adet in new[]{4,5})
            {
                int sayfa=DefterDuzeni.Sayfa("sat",sonSatir,adet), i=sonSatir-sayfa*adet;
                Bekle(sayfa==DefterDuzeni.SonSayfa(sat.Count,adet) && (string)sat[sayfa*adet+i]["hedef"]=="fiyat:"+sonId,
                    "Son örnek son sayfada · "+n+" eşya, "+adet+" satır");
            }
            var (min,max)=Bant(d,1,sonId);
            var teklif=Teklif(d,1,sonId,min);
            Bekle(Komut(teklif)!="","Son örnek teklif komutu yok");
            Bekle((int)JsonNode.Parse(Komut(teklif))["id"]==sonId && ((string)teklif["uyari"]).Contains("#"+sonId),"Son örneğin teklifi");
            d.Yap(1,Komut(teklif));
            for(int k=0;k<n;k++)
                Bekle(d.Kopya(70000+k)==(k==n-1?(0,1,0):(1,0,0)),"İlana yalnız #"+sonId+" gitti, #"+(200+k)+" yerinde");
            // Tüccara sat: seçim satırları kaymaz, sayfa korunur, seçilen iki örnek satılır.
            d.M.DepoYukle(taban);
            const string K0="tuccarSat:silah:";
            var r0=d.Menu(1,K0)["rows"].AsArray();
            int Satir(JsonArray rows,int id)=>Array.FindIndex(rows.ToArray(),x=>Ad(x).Contains("#"+id+"\n"));
            int s0=Satir(r0,sonId);
            Bekle(s0==r0.Count-1,"Son örnek son satırda");
            var k1=(string)r0[s0]["hedef"];
            var r1=d.Menu(1,k1)["rows"].AsArray();
            Bekle(r1.Count==r0.Count && Satir(r1,sonId)==s0 && ((string)r1[s0]["etiket"]).StartsWith("Seçildi"),"Seçimden sonra satır ve sayfa sabit");
            foreach(int adet in new[]{4,5})
                Bekle(DefterDuzeni.Sayfa(K0,s0,adet)==DefterDuzeni.Sayfa(k1,Satir(r1,sonId),adet),"Seçimde sayfa değişmedi");
            int ilk=Satir(r1,200);
            var k2=(string)r1[ilk]["hedef"];
            var r2=d.Menu(1,k2)["rows"].AsArray();
            var satKomut=JsonNode.Parse(Komut(r2[0]));
            Bekle((string)satKomut["type"]=="npc.sell" && satKomut["ids"].AsArray().Select(x=>(int)x).SequenceEqual(new[]{sonId,200}),"Satış komutu seçilen iki örnek");
            int Fiyat(JsonArray rows,int id)=>int.Parse(Ad(rows[Satir(rows,id)]).Split('·').Last().Replace("Akçe","").Trim());
            int tutar=Fiyat(r2,sonId)+Fiyat(r2,200);
            Bekle(Ad(r2[0])=="2 eşya · "+tutar+" Akçe","Satış özeti "+Ad(r2[0]));
            long a0=(long)d.P(1)["akce"];
            var sonuc=d.Yap(1,Komut(r2[0]));
            Bekle((int)sonuc["n"]==2 && (int)sonuc["akce"]==tutar && (long)d.P(1)["akce"]==a0+tutar,"Tüccar tek ödeme "+tutar);
            for(int k=0;k<n;k++)
                Bekle(d.Kopya(70000+k)==(k==0||k==n-1?(0,0,0):(1,0,0)),"Tüccara yalnız seçilenler gitti #"+(200+k));
            d.Yap(1,Komut(r2[0]),"*");
            Bekle((long)d.P(1)["akce"]==a0+tutar,"Aynı satış ikinci kez ödenmez");
            var eski=d.Menu(1,k2)["rows"].AsArray();
            Bekle(eski.All(x=>Komut(x)==""),"Bayat seçimde satış komutu yok");
            Console.WriteLine($"UT6-S · {halk} · {n} aynı taban: ilan ve tüccar son sayfada doğru örnek, 4/5 satır, tek ödeme GEÇTİ");
        }
    }

    // UT6-K · Kervan: her ürün günlük sınıra kadar, tek Yakut kesintisi, sınır ve yetersiz Yakut reddi, gün dönümü.
    public static void Kervan(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"})
        {
            var d=new Dunya(mod,halk);
            d.Kur(1,p=>{p["yakut"]=1000;p["lvl"]=12;});
            var urunler=d.Menu(1,"kervan")["rows"].AsArray().Where(x=>Komut(x).Contains("shop.buy")).Select(x=>(string)JsonNode.Parse(Komut(x))["id"]).ToArray();
            Bekle(urunler.Length==5,"Kervan ürünleri "+urunler.Length);
            foreach(var id in urunler)
            {
                var ilkSatir=d.Menu(1,"kervan")["rows"].AsArray().First(x=>Komut(x).Contains("\""+id+"\""));
                string urunAdi=Ad(ilkSatir).Split('·')[0];
                JsonNode Satir()=>d.Menu(1,"kervan")["rows"].AsArray().First(x=>Ad(x).StartsWith(urunAdi));
                int bedel=int.Parse(Ad(ilkSatir).Split('·')[1].Replace("Yakut","").Trim());
                int sinir=int.Parse(Ad(ilkSatir).Split('/').Last());
                for(int i=0;i<sinir;i++)
                {
                    long y0=(long)d.P(1)["yakut"]; int bonus=(int?)d.P(1)["daily"]?["arenaBonus"]??0;
                    d.Yap(1,Komut(ilkSatir));
                    Bekle((long)d.P(1)["yakut"]==y0-bedel,"Kervan tek Yakut kesintisi "+id);
                    if(id=="ticket") Bekle((int)d.P(1)["daily"]["arenaBonus"]==bonus+5,"Meydan bileti +5");
                    if(i==0) d.Yukle();
                }
                var son=Satir();
                Bekle((string)son["etiket"]=="Tükendi" && Komut(son)=="" && Ad(son).Contains("Bugün "+sinir+"/"+sinir),"Günlük sınır görünümü "+id);
                d.Yap(1,Komut(ilkSatir),"daily-limit");
            }
            d.Saat.Simdi+=Gun;
            d.Kur(1,p=>p["yakut"]=10);
            d.Yap(1,"{\"type\":\"ping\"}"); // UI, menüden önce aynı saatle ping gönderir (YerelGiris.Defter Getir)
            var yetersiz=d.Menu(1,"kervan")["rows"].AsArray().Where(x=>Ad(x).Contains("Yakut · Bugün 0/")).ToArray();
            Bekle(yetersiz.Length==5 && yetersiz.All(x=>(string)x["etiket"]=="Yakut yetersiz" && Komut(x)==""),"Yeni gün ve yetersiz Yakut "+d.Menu(1,"kervan")["rows"].ToJsonString());
            d.Yap(1,"{\"type\":\"shop.buy\",\"id\":\"energy\"}","*");
            Console.WriteLine($"UT6-K · {halk} · Kervan 5 ürün sınıra kadar tek kesinti, sınır reddi, yeni gün ve yetersiz Yakut GEÇTİ");
        }
    }

    // UT6-O · Örs: eksik taş/Akçe reddi bedel almaz; kaynak tamamlanınca aynı teklif bir kez ücretlenir.
    public static void Ors(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"})
        {
            var d=new Dunya(mod,halk);
            AyniTaban(d,2,1); // w:sword:0 en düşük +1 (minPlus); +0 sentetik kayıt göçte +1 olur
            d.Kur(1,p=>{p["stones"][0]=0;p["akce"]=0;});
            JsonNode Teklifi(int id)=>d.Menu(1,"anvil")["rows"].AsArray().Single(x=>(int?)x["esyaId"]==id);
            var satir=Teklifi(201);
            var ors=satir["ors"];
            Bekle(((string)ors["eksik"]).Contains("eksik") && Komut(satir).Contains("\"id\":201"),"Eksik kaynak görünümü");
            string komut=Komut(satir);
            d.Yap(1,komut,"no-stone");
            d.Kur(1,p=>p["stones"][0]=50);
            d.Yap(1,komut,"no-akce");
            d.Kur(1,p=>p["akce"]=100000);
            d.Yukle();
            var yeni=Teklifi(201);
            Bekle(Komut(yeni)==komut && (string)yeni["ors"]["eksik"]=="","Kaynak tamamlanınca aynı teklif");
            long a0=(long)d.P(1)["akce"]; int t0=(int)d.P(1)["stones"][0];
            int p200=(int)d.P(1)["items"].AsArray().Single(x=>(int)x["id"]==200)["p"];
            var r=d.Yap(1,komut);
            Bekle((long)d.P(1)["akce"]==a0-(int)r["fee"] && (int)d.P(1)["stones"][0]==t0-(int)r["stones"] &&
                (int)d.P(1)["items"].AsArray().Single(x=>(int)x["id"]==201)["p"]==(int)r["plus"] &&
                (int)d.P(1)["items"].AsArray().Single(x=>(int)x["id"]==200)["p"]==p200 && (int)r["from"]==p200,"Tek ücret ve doğru örnek "+a0+"/"+d.P(1)["akce"]+" "+t0+"/"+d.P(1)["stones"]);
            Console.WriteLine($"UT6-O · {halk} · Örs taş ve Akçe reddi bedelsiz, yeniden denemede tek ücret, aynı tabanda doğru örnek GEÇTİ");
        }
    }
}
