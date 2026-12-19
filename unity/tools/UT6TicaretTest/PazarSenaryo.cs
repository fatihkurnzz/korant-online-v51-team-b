using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static partial class TicaretTest
{
    public static int Sayac;
    const long Gun=86400000L;
    static string Komut(JsonNode x)=>(string)x?["komut"]??"";
    static string Ad(JsonNode x)=>(string)x["ad"];

    // Satıcının çantasına aynı tabandan, ayrı tohumlu iki Nadir +3 kılıç (biri su verilmiş) koy.
    static void Hazirla(Dunya d,int id,int x1,int x2)
    {
        d.Kur(id,p=>{
            var c=p["items"].AsArray();
            c.Add(new JsonObject{["id"]=50,["b"]="w:sword:0",["g"]=1,["p"]=3,["x"]=x1,["sv"]=2});
            c.Add(new JsonObject{["id"]=51,["b"]="w:sword:0",["g"]=1,["p"]=3,["x"]=x2,["sv"]=2,["r"]=1});
            p["nextItem"]=52;
            p["akce"]=1000000;
        });
    }
    static (int min,int max) Bant(Dunya d,int id,int esya)
    {
        var satir=d.Ac(id,"sat").Single(x=>(string)x["hedef"]=="fiyat:"+esya);
        var parca=((string)satir["uyari"]).Replace(" Akçe","").Split('–');
        return (int.Parse(parca[0]),int.Parse(parca[1]));
    }
    static JsonNode Teklif(Dunya d,int id,int esya,int fiyat)=>
        JsonNode.Parse(d.M.Menu(d.M.OyuncuJson(id),"pazarTeklif",d.Saat.Simdi,JsonSerializer.Serialize(new{id=esya,price=fiyat})));
    static int Sayi(string metin,string once,string sonra)
    {
        int a=metin.IndexOf(once,StringComparison.Ordinal);
        Bekle(a>=0,"Metinde '"+once+"' yok: "+metin);
        a+=once.Length;
        int b=metin.IndexOf(sonra,a,StringComparison.Ordinal);
        return int.Parse(metin.Substring(a,b-a).Trim());
    }
    static JsonObject IlanBul(Dunya d,int id,int x)
    {
        var liste=d.Yap(id,ToplulukSorgusu.Oku("ilan"));
        return liste["listings"].AsArray().Select(a=>a.AsObject()).SingleOrDefault(a=>(int?)a["item"]["x"]==x);
    }
    // UI'daki gibi: ilan listesi → ilanı seç → ayrıntı satırının komutu (market.buy / market.cancel).
    static JsonNode IlanSatiri(Dunya d,int id,string ilanId)
    {
        var arama=new PazarArama();
        arama.Yenile(d.Yap(id,ToplulukSorgusu.Oku("ilan")).ToJsonString());
        arama.Sec("pazar:sec:"+ilanId);
        var rows=d.Menu(id,"ilan",JsonSerializer.Serialize(arama.Veri,new JsonSerializerOptions{IncludeFields=true}))["rows"].AsArray();
        return rows[0];
    }

    public static void Pazar(Dictionary<string,string> mod)
    {
        foreach(var (satici,alici) in new[]{("sancak","ocak"),("ocak","sancak")})
        {
            CaprazSatis(mod,satici,alici);
            YapayAlici(mod,satici,alici);
            YapayIlan(mod,alici,satici);
            GeriCekme(mod,satici);
        }
    }

    // UT6-P1 · İki başkent arasında oyuncu satışı: ücret, vergi, posta, tek ödeme ve eşya kimliği.
    static void CaprazSatis(Dictionary<string,string> mod,string satici,string alici)
    {
        var d=new Dunya(mod,satici,alici);
        Hazirla(d,1,111,222);
        d.Kur(2,p=>p["akce"]=1000000);
        d.Saat.Simdi=(long)d.P(1)["createdAt"]+3*Gun;
        long defter0=d.Defter(), hs0=d.Hazine(satici), ha0=d.Hazine(alici);
        var (min,max)=Bant(d,1,51);
        int fiyat=max;
        var teklif=Teklif(d,1,51,fiyat);
        string uyari=(string)teklif["uyari"];
        Bekle(Komut(teklif)!="","Teklif komutu yok: "+uyari);
        var komut=JsonNode.Parse(Komut(teklif));
        int ucret=Sayi(uyari,"Şimdi "," Akçe ilan ücreti"), net=Sayi(uyari,"Vergi sonrası "," Akçe postana");
        Bekle((int)komut["id"]==51 && (int)komut["price"]==fiyat && uyari.Contains("#51"),"Aynı tabanda ikinci örneğin teklifi");
        long akce0=(long)d.P(1)["akce"];
        var sonuc=d.Yap(1,Komut(teklif));
        Bekle((int)sonuc["fee"]==ucret && (long)d.P(1)["akce"]==akce0-ucret,"Tek ilan ücreti "+satici);
        Bekle(d.Hazine(satici)==hs0+ucret && d.Defter()==defter0,"İlan ücreti satıcının ırk hazinesine, defter korunur");
        Bekle(d.Kopya(222)==(0,1,0) && d.Kopya(111)==(1,0,0),"İlan doğru örneği çantadan aldı");
        string ilanId=(string)sonuc["id"];
        // Alıcı (öbür başkent) ilanı ayrıntıdan satın alır.
        var satir=IlanSatiri(d,2,ilanId);
        Bekle(Komut(satir).Contains("market.buy") && Komut(satir).Contains(ilanId),"Ayrıntıdan satın alma komutu "+satir.ToJsonString());
        long b0=(long)d.P(2)["akce"]; int sira=(int)d.P(2)["nextItem"];
        var al=d.Yap(2,Komut(satir));
        var yeni=d.P(2)["items"].AsArray().Single(x=>(int?)x["x"]==222);
        Bekle((long)d.P(2)["akce"]==b0-fiyat && (int)al["price"]==fiyat,"Alıcıdan tek ödeme");
        Bekle((string)yeni["b"]=="w:sword:0" && (int)yeni["g"]==1 && (int)yeni["p"]==3 && (int?)yeni["r"]==1 &&
            (int)yeni["sv"]==2 && (int)yeni["id"]==sira && (int)d.P(2)["nextItem"]==sira+1,"Eşya niteliği ve yeni kimlik");
        Bekle(d.P(2)["items"].AsArray().Select(x=>(int)x["id"]).Distinct().Count()==d.P(2)["items"].AsArray().Count,"Alıcı çantasında tekil kimlik");
        Bekle(d.Kopya(222)==(1,0,0),"Satılan eşyanın tek kopyası");
        Bekle(d.Hazine(satici)==hs0+ucret+(fiyat-net) && d.Hazine(alici)==ha0,"Vergi satıcının ırkına, alıcı ırkına değil");
        Bekle(d.PostaAkce(1)==net && d.Defter()==defter0,"Satıcının postasında net, defter korunur");
        // Tekrarlar: ikinci satın alma, bayat geri çekme, posta iki kez.
        d.Yukle();
        d.Yap(2,Komut(satir),"no-listing");
        d.Yap(1,JsonSerializer.Serialize(new{type="market.cancel",id=ilanId}),"no-listing");
        Bekle(d.Kopya(222)==(1,0,0),"Satılmış ilanı geri çekme eşya üretmez");
        Bekle(Ad(d.Ac(1,"benim")[0]).Contains("1/8"),"Ödeme alınana kadar yuva dolu");
        var posta=d.Ac(1,"posta").Single(x=>Ad(x).Contains("Satıldı"));
        long s0=(long)d.P(1)["akce"];
        d.Yap(1,Komut(posta));
        d.Yukle();
        d.Yap(1,Komut(posta),"no-mail");
        Bekle((long)d.P(1)["akce"]==s0+net && d.PostaAkce(1)==0 && d.Defter()==defter0,"Satış bedeli bir kez");
        Bekle(Ad(d.Ac(1,"benim")[0]).Contains("0/8"),"Tahsilattan sonra yuva boş");
        Console.WriteLine($"UT6-P1 · {satici}→{alici} · {fiyat} Akçe, {ucret} ücret ve {fiyat-net} vergi {satici} hazinesine, {net} net tek posta, ikinci örnek, tek kopya GEÇTİ");
    }

    // UT6-P2 · Yapay alıcı (botlar açık, yerel kip): tek satış postası, tek tahsilat, bayat geri çekme eşya döndürmez.
    static void YapayAlici(Dictionary<string,string> mod,string satici,string alici)
    {
        var d=new Dunya(mod,satici,alici);
        Hazirla(d,1,333,444);
        d.Saat.Simdi=(long)d.P(1)["createdAt"]+3*Gun;
        var (min,_)=Bant(d,1,50);
        var teklif=Teklif(d,1,50,min);
        int net=Sayi((string)teklif["uyari"],"Vergi sonrası "," Akçe postana");
        var sonuc=d.Yap(1,Komut(teklif));
        string ilanId=(string)sonuc["id"];
        var komutIptal=JsonSerializer.Serialize(new{type="market.cancel",id=ilanId});
        long defter0=d.Defter(), h0=d.Hazine(satici);
        // 45 sn dolmadan yapay alıcı almaz.
        for(int i=0;i<6;i++) d.Ac(1,"benim");
        Bekle(d.Kopya(333)==(0,1,0) && d.PostaAkce(1)==0,"45 saniyeden önce yapay satış yok");
        d.Saat.Simdi+=46000;
        int deneme=0;
        while(d.Kopya(333).ilan==1 && deneme<64) { d.Ac(1,"benim"); deneme++; }
        Bekle(d.Kopya(333)==(0,0,0) && d.PostaAkce(1)==net,"Yapay alıcı "+deneme+" açılışta tek posta ile aldı");
        Bekle(d.Hazine(satici)==h0+(min-net) && d.Defter()==defter0+min,"Yapay alıcının ödediği "+min+" = net + vergi");
        for(int i=0;i<5;i++) { d.Ac(1,"benim"); if(i==2) d.Yukle(); }
        Bekle(d.Belgeler("mail").Count(m=>(string)m.doc["listing"]==ilanId)==1 && d.Defter()==defter0+min,"Tekrar açılışta ikinci posta yok");
        d.Yap(1,komutIptal,"no-listing");
        Bekle(d.Kopya(333)==(0,0,0),"Satılmış ilan geri çekilemez, eşya dönmez");
        var posta=d.Ac(1,"posta").Single(x=>Ad(x).Contains("Satıldı"));
        long s0=(long)d.P(1)["akce"];
        d.Yap(1,Komut(posta));
        d.Yap(1,Komut(posta),"no-mail");
        Bekle((long)d.P(1)["akce"]==s0+net && Ad(d.Ac(1,"benim")[0]).Contains("0/8"),"Tek tahsilat ve yuva");
        Console.WriteLine($"UT6-P2 · {satici} · yapay alıcı {deneme}. açılışta, {min} fiyat, {net} net tek posta, iptal reddi GEÇTİ");
    }

    // UT6-P3 · Yapay satıcı ilanları: fiyat bandı, sonlu fiyat, satıcı postası yok, vergi ilanın ırkına.
    static void YapayIlan(Dictionary<string,string> mod,string alici,string diger)
    {
        var d=new Dunya(mod,alici,diger);
        d.Kur(1,p=>{p["akce"]=5000000;p["lvl"]=30;});
        d.Saat.Simdi=(long)d.P(1)["createdAt"]+3*Gun;
        var liste=d.Yap(1,ToplulukSorgusu.Oku("ilan"))["listings"].AsArray();
        var botlar=liste.Where(x=>!(bool)x["mine"]).ToArray();
        Bekle(botlar.Length>=24,"Yapay ilan sayısı "+botlar.Length);
        Bekle(botlar.All(x=>x["price"].GetValueKind()==JsonValueKind.Number && (double)x["price"]>=1 &&
            (double)x["price"]==Math.Floor((double)x["price"]) && (double)x["exp"]>d.Saat.Simdi),"Yapay fiyat tam ve sonlu");
        // Görünüm her ilanı bant içinde görmeli (aksi 'Kapalı').
        var arama=new PazarArama();
        foreach(var x in botlar)
        {
            arama.Yenile(new JsonObject{["listings"]=liste.DeepClone(),["tx"]=0}.ToJsonString());
            arama.Sec("pazar:sec:"+(string)x["id"]);
            var satir=d.Menu(1,"ilan",JsonSerializer.Serialize(arama.Veri,new JsonSerializerOptions{IncludeFields=true}))["rows"][0];
            Bekle((string)satir["etiket"]=="Satın al","Yapay ilan "+(string)x["id"]+" · "+(string)satir["etiket"]);
        }
        var ozet=new List<string>();
        var irk=d.Belgeler("market").ToDictionary(m=>m.id,m=>(string)m.doc["fac"]);
        foreach(string fac in new[]{"sancak","ocak"})
        {
            var secilen=botlar.Where(x=>irk[(string)x["id"]]==fac)
                .OrderBy(x=>(long)x["price"]).FirstOrDefault();
            Bekle(secilen!=null,"Yapay ilanlarda "+fac+" satıcısı yok");
            string id=(string)secilen["id"]; long fiyat=(long)secilen["price"];
            string obur=fac=="sancak"?"ocak":"sancak";
            long defter0=d.Defter(), hf0=d.Hazine(fac), ho0=d.Hazine(obur), a0=(long)d.P(1)["akce"];
            int posta0=d.Belgeler("mail").Count();
            d.Yap(1,JsonSerializer.Serialize(new{type="market.buy",id}));
            long vergi=d.Hazine(fac)-hf0;
            Bekle((long)d.P(1)["akce"]==a0-fiyat && vergi>0 && vergi<=(long)Math.Ceiling(fiyat*0.05) && d.Hazine(obur)==ho0,
                "Ödeme ve vergi "+vergi+" yalnız "+fac+" hazinesine");
            Bekle(d.Belgeler("mail").Count()==posta0 && d.Defter()==defter0-(fiyat-vergi),"Yapay satıcıya posta yok, yalnız vergi kalır");
            var item=secilen["item"];
            Bekle(d.P(1)["items"].AsArray().Count(x=>(int?)x["x"]==(int)item["x"] && (string)x["b"]==(string)item["b"] &&
                (int)x["p"]==(int)item["p"] && (int)x["g"]==(int)item["g"])==1,"Yapay ilandan tek eşya");
            d.Yap(1,JsonSerializer.Serialize(new{type="market.buy",id}),"no-listing");
            ozet.Add(fiyat+" Akçe → "+vergi+" vergi "+fac);
        }
        Console.WriteLine($"UT6-P3 · {alici} alıcı · {botlar.Length} yapay ilan bant içinde, iki ırktan satıcı: {string.Join("; ",ozet)}, öbür hazine değişmez, posta yok GEÇTİ");
    }

    // UT6-P4 · İlan geri çekme: süre dolmuş ilanda bayat geri çekme, dolu çanta, tek iade ve postaya düşmeme.
    static void GeriCekme(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk);
        Hazirla(d,1,555,666);
        d.Saat.Simdi=(long)d.P(1)["createdAt"]+3*Gun;
        var (_,max)=Bant(d,1,50);
        var taban=d.M.DepoJson();
        long t0=d.Saat.Simdi;
        string Ilan()
        {
            var r=d.Yap(1,Komut(Teklif(d,1,50,max)));
            return (string)r["id"];
        }
        string Iptal(string id)=>JsonSerializer.Serialize(new{type="market.cancel",id});
        // a) Geri çek, tekrar geri çek.
        string a=Ilan();
        long akce=(long)d.P(1)["akce"];
        var benim=d.Ac(1,"benim").Single(x=>Komut(x).Contains("market.cancel"));
        Bekle(((string)benim["uyari"]).Contains("ücreti iade edilmez"),"Geri çekme uyarısı");
        d.Yap(1,Komut(benim));
        d.Yap(1,Komut(benim),"no-listing");
        Bekle(d.Kopya(555)==(1,0,0) && (long)d.P(1)["akce"]==akce,"Geri çekmede tek eşya, ücret iadesi yok");
        // b) Süre dolunca, liste açılmadan bayat geri çekme.
        d.M.DepoYukle(taban); d.Saat.Simdi=t0;
        string b=Ilan();
        d.Saat.Simdi=t0+48*3600000L;
        d.Yap(1,Iptal(b));
        d.Ac(1,"benim"); d.Yukle(); d.Ac(1,"benim");
        Bekle(d.Kopya(555)==(1,0,0),"Süre dolmuş ilanı geri çekme ve liste: tek eşya");
        // c) Süre dolunca önce liste (iade), sonra bayat geri çekme.
        d.M.DepoYukle(taban); d.Saat.Simdi=t0;
        string c=Ilan();
        d.Saat.Simdi=t0+48*3600000L;
        d.Ac(1,"benim");
        d.Yap(1,Iptal(c),"no-listing");
        Bekle(d.Kopya(555)==(1,0,0),"İadeden sonra bayat geri çekme eşya üretmez");
        // d) Dolu çanta: eşya ilanda bekler, postaya düşmez, kaybolmaz.
        d.M.DepoYukle(taban); d.Saat.Simdi=t0;
        string e=Ilan();
        d.Kur(1,p=>{
            var canta=p["items"].AsArray(); int n=(int)p["nextItem"];
            while(canta.Count<120) canta.Add(new JsonObject{["id"]=n++,["b"]="w:sword:0",["g"]=0,["p"]=0,["x"]=900000+n});
            p["nextItem"]=n;
        });
        var dolu=d.Ac(1,"benim").Single(x=>Ad(x).Contains("Akçe") && (string)x["etiket"]=="Çanta dolu");
        Bekle(Komut(dolu)=="","Dolu çantada geri çekme düğmesi kapalı");
        d.Yap(1,Iptal(e),"bag-full");
        d.Saat.Simdi=t0+48*3600000L;
        for(int i=0;i<3;i++) { d.Ac(1,"benim"); d.Yukle(); }
        Bekle(d.Kopya(555)==(0,1,0) && d.Belgeler("mail").All(m=>m.doc["item"]==null),"Dolu çantada süre dolumu: ilanda bekler, postaya düşmez");
        var bos=d.P(1)["items"].AsArray().Last();
        d.Yap(1,JsonSerializer.Serialize(new{type="item.sell",ids=new[]{(int)bos["id"]}}));
        d.Ac(1,"benim"); d.Ac(1,"benim"); d.Yukle(); d.Ac(1,"benim");
        Bekle(d.Kopya(555)==(1,0,0) && d.P(1)["items"].AsArray().Count==120,"Yer açılınca tek iade");
        Console.WriteLine($"UT6-P4 · {halk} · iki kez geri çekme, süre dolumunda bayat geri çekme (iki sıra), dolu çantada bekleme ve tek iade GEÇTİ");
    }
}
