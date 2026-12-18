using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class PazarTest
{
    static void Bekle(bool ok,string mesaj)
    {
        if(!ok) throw new Exception("T22 · "+mesaj);
    }
    static string Ad(JsonNode x)=>(string)x["ad"];
    static string Komut(JsonNode x)=>(string)x["komut"];
    static bool Yol(JsonArray rows,string hedef)=>rows.Any(x=>(string)x["hedef"]==hedef);
    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }

    static readonly JsonSerializerOptions Alanlar=new JsonSerializerOptions{IncludeFields=true};
    static JsonArray Ilanlar(DunyaMotoru m,int id,long an,PazarArama arama)
    {
        string json=m.Menu(m.OyuncuJson(id),"ilan",an,JsonSerializer.Serialize(arama.Veri,Alanlar));
        Bekle(!json.Contains("undefined") && !json.Contains("NaN"),"İlan verisi");
        return JsonNode.Parse(json)["rows"].AsArray();
    }

    static void Suzgec(DunyaMotoru m,long an)
    {
        var once=m.DepoJson();
        object Ilan(string id,string b,int g,int x,int price,int s)=>new {
            id,item=new{b,g,p=1,x},price,name="Doruk",mine=false,exp=an+s
        };
        var listings=new[]{
            Ilan("a","w:sword:0",1,222,150,7000),Ilan("b","w:sword:0",1,4444444,150,6000),
            Ilan("c","w:shield:0",0,1,90,5000),Ilan("d","a:warrior:0:helm",0,1,120,4000),
            Ilan("e","j:ear:0",0,1,500,3000),Ilan("f","w:staff:0",0,1,100,2000),
            Ilan("g","u:kurtcekici",0,1,7200,1000)
        };
        var arama=new PazarArama();
        arama.Yenile(JsonSerializer.Serialize(new{listings}));
        JsonArray Oku()=>Ilanlar(m,1,an,arama);
        string Hedef(JsonNode x)=>(string)x["hedef"];
        void Sira(string beklenen)
        {
            var ids=string.Concat(Oku().Select(Hedef).Where(h=>h.StartsWith("pazar:sec:")).Select(h=>h.Split(':')[2]));
            Bekle(ids==beklenen,"İlan sırası "+ids+" beklenti "+beklenen);
        }
        void Sec(string hedef)
        {
            Bekle(Yol(Oku(),hedef),"Eksik süzgeç "+hedef);
            arama.Sec(hedef);
        }
        Sira("abcdefg");
        Sec("pazar:sec:a");
        var ilk=Oku();
        Sec("pazar:liste");
        Sec("pazar:sec:b");
        var ikinci=Oku();
        Bekle(Ad(ilk[0])==Ad(ikinci[0]) && !ilk.Select(Ad).SequenceEqual(ikinci.Select(Ad)),"Tohuma özel nitelikler");
        Bekle((string)JsonNode.Parse(Komut(ikinci[0]))["id"]=="b" && (long)ikinci[0]["son"]==an+6000,"İkinci örnek");
        Bekle(Ilanlar(m,1,an+6000,arama).All(x=>Komut(x)==""),"Tam süre sonunda işlem yok");
        Sec("pazar:liste");
        Sec("pazar:suz");
        Sec("pazar:sira:lo");
        Sec("pazar:liste");
        Sira("cfdabeg");
        var sirali=Oku();
        foreach(int kapasite in new[]{4,5})
        {
            int no=arama.Sayfa(sirali.Count,kapasite,0,i=>Hedef(sirali[i]));
            Bekle(no==6/kapasite && Hedef(sirali[6])=="pazar:sec:b" && (string)sirali[6]["etiket"]=="Seçili","Seçim sayfası");
        }
        Sec("pazar:sec:b");
        Bekle(Komut(Oku()[0])==Komut(ikinci[0]),"Sıralama komutu değiştirdi");
        Sec("pazar:liste");
        Sec("pazar:suz");
        Sec("pazar:sira:hi");
        Sec("pazar:liste");
        Sira("geabdfc");
        Sec("pazar:suz");
        Sec("pazar:tur:weapon");
        Sec("pazar:liste");
        Sira("gabfc");
        Sec("pazar:suz");
        Sec("pazar:nadir:0");
        Sec("pazar:liste");
        Sira("fc");
        Sec("pazar:suz");
        Sec("pazar:nadir:1");
        Sec("pazar:sinif:warrior");
        Sec("pazar:liste");
        Sira("ab");
        arama.Sec("yaz:pazarAra","  KISA KILIC\u0327 +1 ");
        Sira("ab");
        arama.Sec("yaz:pazarAra","KİLİÇ");
        Sira("");
        Sec("pazar:sifirla");
        Sec("pazar:suz");
        Sec("pazar:tur:weapon");
        Sec("pazar:tur:armor");
        Sec("pazar:liste");
        Sira("d");
        Sec("pazar:suz");
        Sec("pazar:tur:jewel");
        Sec("pazar:sinif:warrior");
        Sec("pazar:liste");
        Sira("e");
        Sec("pazar:suz");
        Sec("pazar:sifirla");
        Sec("pazar:suz");
        Sec("pazar:nadir:0");
        Sec("pazar:nadir:1");
        Sec("pazar:nadir:2");
        Sec("pazar:liste");
        Sira("g");
        arama.Yenile(JsonSerializer.Serialize(new{listings=listings.Skip(2)}));
        var kalan=Oku();
        Bekle(arama.Sayfa(kalan.Count,4,1,i=>Hedef(kalan[i]))==0 && arama.Veri.secili=="","Kapanan ilan başka örneğe taşınmadı");
        arama.Kapat();
        Bekle(arama.Veri.liste==null && arama.Veri.nadir=="" && m.DepoJson()==once,"Pencere ve kayıt ayrımı");
        Console.WriteLine("Pazar · Türkçe arama, tür, sınıf, nadirlik, üç sıralama, iki tohum, seçim, süre ve kayıt geçti");
    }

    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=409,Botlar=false};
        void Yukle()=>m=DunyaMotoru.Olustur(mod,m.DepoJson());
        JsonNode Durum(int id)=>JsonNode.Parse(m.OyuncuJson(id));
        int Para(int id)=>(int)Durum(id)["akce"];
        int Adet(int id)=>Durum(id)["items"].AsArray().Count(x=>(int?)x["x"]==9876543 && (string)x["b"]=="w:sword:0" && (int)x["p"]==1);
        JsonNode Yap(int id,string komut,string ret=null)
        {
            var once=ret==null?null:m.DepoJson();
            saat.Tohum++;
            var r=m.Gonder(id,komut,saat);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && m.DepoJson()==once,komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        JsonArray Ac(int id,string k)
        {
            var sorgu=ToplulukSorgusu.Oku(k);
            var veri=sorgu==null?"{}":Yap(id,sorgu).ToJsonString();
            var menu=m.Menu(m.OyuncuJson(id),k,saat.Simdi,veri);
            Bekle(!menu.Contains("undefined") && !menu.Contains("NaN"),k+" eksik alan");
            return JsonNode.Parse(menu)["rows"].AsArray();
        }
        JsonNode Teklif(int id,int price)=>JsonNode.Parse(m.Menu(m.OyuncuJson(1),"pazarTeklif",saat.Simdi,JsonSerializer.Serialize(new{id,price})));
        void Kur(int id,Action<JsonNode> degistir)
        {
            var d=JsonNode.Parse(m.DepoJson());
            degistir(d["players"][id-1]["state"]);
            m.DepoYukle(d.ToJsonString());
        }
        void Doldur(int id)=>Kur(id,p=>{
            var canta=p["items"].AsArray();
            int siradaki=(int)p["nextItem"];
            while(canta.Count<120)
                canta.Add(new JsonObject{["b"]="w:sword:0",["g"]=0,["p"]=0,["id"]=siradaki++});
            p["nextItem"]=siradaki;
        });
        for(int id=1;id<=2;id++)
        {
            var yeni=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name=id==1?"Elara":"Doruk",
                race=id==1?halk:halk=="ocak"?"sancak":"ocak",cls="warrior"}),saat);
            Bekle(yeni.Tamam,"Karakter "+yeni.Kod);
            Yap(id,"{\"type\":\"tut.skip\"}");
            Kur(id,p=>p["akce"]=1000);
        }
        // Yalnız başlangıç çantasını hazırla. İlan, satış, iade ve tahsilat ortak motordan geçer.
        Kur(1,p=>{
            p["items"]=JsonNode.Parse("[{\"id\":1,\"b\":\"w:sword:0\",\"g\":0,\"p\":1,\"x\":9876543},"+
                "{\"id\":2,\"b\":\"w:sword:0\",\"g\":0,\"p\":1,\"nt\":1},{\"id\":3,\"b\":\"w:sword:0\",\"g\":0,\"p\":1}]");
            p["nextItem"]=4;
            p["heroes"].AsObject().First().Value["eq"]["wr"]=3;
        });
        saat.Simdi=(long)Durum(1)["createdAt"]+3*86400000L-1;
        Bekle(!Yol(Ac(1,"pazar"),"ilan") && Yol(Ac(1,"pazar"),"balik"),"3 gün öncesi iskele");
        Bekle((long)JsonNode.Parse(m.Menu(m.OyuncuJson(1),"pazar",saat.Simdi))["yenile"]==saat.Simdi+1,"Açılış sayacı");
        Bekle(((string)Ac(1,"canta").Single(x=>(int)x["esyaId"]==1)["ilanEngeli"]).Contains("henüz"),
            "Çantadan erken pazar");
        Yap(1,ToplulukSorgusu.Oku("ilan"),"too-new");
        saat.Simdi++;
        Yap(1,"{\"type\":\"ping\"}");
        Bekle(Yol(Ac(1,"pazar"),"ilan") && Yol(Ac(1,"benim"),"sat"),"Tam 3 gün");
        var esya=Ac(1,"sat").Single();
        var canta=Ac(1,"canta");
        Bekle(canta.Where(x=>x["ilan"]!=null).Select(x=>(int)x["esyaId"]).SequenceEqual(new[]{1}) &&
            (string)canta[0]["ilan"]==(string)esya["uyari"] && (string)canta[0]["ilanEngeli"]=="",
            "Çanta → Pazar, aynı tabandan yalnız boşta ve bağlı olmayan örnek");
        Bekle((string)esya["hedef"]=="fiyat:1" && (string)esya["uyari"]=="30–180 Akçe","Fiyat bandı, bağlı ve kuşanılmış");
        Bekle(Komut(Teklif(2,151))==null && Komut(Teklif(3,151))==null,"Geçersiz seçim");
        Bekle(Komut(Teklif(1,29))==null && Komut(Teklif(1,181))==null &&
            Komut(Teklif(1,30))!=null && Komut(Teklif(1,180))!=null,"Bant sınırları");
        var taban=m.DepoJson();
        var bagli=canta.Single(x=>(int)x["esyaId"]==2);
        Bekle((bool)bagli["bagli"] && ((string)bagli["ilanEngeli"]).Contains("pazara konamaz") &&
            canta.Where(x=>(int)x["esyaId"]!=2).All(x=>!(bool)x["bagli"]),"Aynı simgede bağlı eşya");
        var toplu=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"canta",saat.Simdi,"{\"toplu\":true}"))["rows"].AsArray();
        Bekle(toplu.Count==2 && (bool)toplu.Single(x=>(int)x["esyaId"]==2)["bagli"],"Toplu seçimde kilit");
        foreach(string alan in new[]{"sat","parcala"})
        {
            Yap(1,(string)bagli[alan]);
            Bekle(Durum(1)["items"].AsArray().Select(x=>(int)x["id"]).SequenceEqual(new[]{1,3}),
                "Bağlı eşyanın doğrudan işlemi "+alan);
            m.DepoYukle(taban);
        }
        Console.WriteLine("Çanta · "+halk+" · Bağlı örnek pazara kapalı, doğrudan sat ve parçala geçti");
        Kur(1,p=>{
            p["items"].AsArray().Add(new JsonObject{["id"]=4,["b"]="j:belt:2:1",["g"]=2,["p"]=3,["x"]=478});
            p["nextItem"]=5;
        });
        var eski=m.DepoJson();
        var bilgi=Ac(1,"sat").Single(x=>(string)x["hedef"]=="oku:");
        Bekle(((string)Ac(1,"canta").Single(x=>(int)x["esyaId"]==4)["ilanEngeli"]).Contains("korunur"),
            "Çantada geçersiz eski fiyat bandı");
        Bekle(Ad(bilgi).Contains("+3") && Ad(bilgi).Contains("korunur") && !Ad(bilgi).Contains("Infinity") &&
            Komut(Teklif(4,10000))==null && !Yol(Ac(1,"sat"),"fiyat:4"),"Eski +3 için geçersiz bant");
        Yap(1,"{\"type\":\"market.sell\",\"id\":4,\"price\":10000}","bad-price");
        Bekle(m.DepoJson()==eski,"Eski eşyayı satış veya düşürme yok");
        Yukle();
        var kemer=Durum(1)["items"].AsArray().Single(x=>(int)x["id"]==4);
        Bekle((int)kemer["p"]==3 && (int)kemer["x"]==478,"+3 ve nitelik tohumu");
        m.DepoYukle(taban);
        int net=halk=="ocak"?143:145;
        var teklif=Teklif(1,151);
        var uyari=(string)teklif["uyari"];
        Bekle(uyari.Contains("2 Akçe ilan ücreti") && uyari.Contains(net+" Akçe postana") && uyari.Contains("48 saat"),"Satıcı önizlemesi "+uyari);
        var onay=new TekOnay<string>();
        onay.Ac(Komut(teklif));
        onay.Vazgec();
        Bekle(onay.Al()==null && m.DepoJson()==taban,"Teklif ve iptal salt okunur");
        Kur(1,p=>p["akce"]=1);
        Bekle(Komut(Teklif(1,151))==null,"Yetersiz ücret");
        m.DepoYukle(taban);
        Kur(1,p=>p["daily"]["tx"]=20);
        Bekle(Komut(Teklif(1,151))==null && !Yol(Ac(1,"benim"),"sat"),"Günlük satış sınırı");
        Yap(1,Komut(teklif),"daily-limit");
        m.DepoYukle(taban);
        onay.Ac(Komut(teklif));
        var sonuc=Yap(1,onay.Al());
        Bekle(onay.Al()==null && Para(1)==998 && (int)sonuc["fee"]==2 && Adet(1)==0,"Tek ücret ve çantadan düşme");
        var ilanli=m.DepoJson();
        Suzgec(m,saat.Simdi);
        var benim=Ac(1,"benim").Single(x=>Komut(x)?.Contains("market.cancel")==true);
        long son=(long)benim["son"];
        Bekle(son==saat.Simdi+48*3600000L,"48 saat geçerlilik");
        Yap(1,Komut(benim));
        Yap(1,Komut(benim),"no-listing");
        Bekle(Para(1)==998 && Adet(1)==1,"Geri çekme ve tek eşya");
        m.DepoYukle(ilanli);
        Yukle();
        JsonNode TekIlan()
        {
            var arama=new PazarArama();
            arama.Yenile(Yap(2,ToplulukSorgusu.Oku("ilan")).ToJsonString());
            JsonArray Oku()=>Ilanlar(m,2,saat.Simdi,arama);
            var sec=Oku().Single(x=>((string)x["hedef"]).StartsWith("pazar:sec:"));
            Bekle(Komut(sec)=="" && (long)sec["son"]==son,"İncelemeden doğrudan satın alma yok");
            arama.Sec((string)sec["hedef"]);
            var islem=Oku()[0];
            Bekle((long)islem["son"]==son && Ad(sec)==Ad(islem),"İlan süresi ve kimliği");
            return islem;
        }
        var satir=TekIlan();
        string al=Komut(satir);
        Bekle(((string)satir["uyari"]).Contains("Satıcı · Elara") && ((string)satir["uyari"]).Contains("849 Akçe"),"Alıcı önizlemesi");
        Yap(1,al,"own-listing");
        Kur(2,p=>p["akce"]=150);
        Bekle(Komut(TekIlan())=="","Alıcı bakiye engeli");
        m.DepoYukle(ilanli);
        Doldur(2);
        Bekle(Komut(TekIlan())=="","Tam çantada alım engeli");
        Yap(2,al,"bag-full");
        m.DepoYukle(ilanli);
        Yap(2,al);
        Yukle();
        Yap(2,al,"no-listing");
        Bekle(Para(2)==849 && Adet(2)==1 && Adet(1)==0 && Para(1)==998,"Çift satın alma engeli");
        Bekle(Ad(Ac(1,"benim")[0]).Contains("1/8"),"Ödeme postası yuvayı tutar");
        var posta=Komut(Ac(1,"posta").Single(x=>Ad(x).Contains("Satıldı")));
        Yap(1,posta);
        Yukle();
        Yap(1,posta,"no-mail");
        Bekle(Para(1)==998+net && Ad(Ac(1,"benim")[0]).Contains("0/8"),"Tahsilat ve yuva");
        m.DepoYukle(ilanli);
        saat.Simdi=son-1;
        Bekle(Komut(TekIlan())==al && Adet(1)==0,"Son milisaniye");
        saat.Simdi=son;
        Yap(2,al,"no-listing");
        Ac(1,"benim");
        Yukle();
        Ac(1,"benim");
        Bekle(Adet(1)==1 && Adet(2)==0 && Para(1)==998,"Süre dolumunda tek iade");
        m.DepoYukle(ilanli);
        Doldur(1);
        var dolu=Ac(1,"benim");
        Bekle(Yol(dolu,"canta") && Ad(dolu[0]).Contains("1/8") && Adet(1)==0 &&
            dolu.Any(x=>(string)x["etiket"]=="Çanta dolu" && Komut(x)==""),"İade çantada yer bekler");
        Yap(1,Komut(benim),"bag-full");
        Yukle();
        var bosalt=Ac(1,"canta").Single(x=>(int)x["esyaId"]==4);
        Yap(1,(string)bosalt["sat"]);
        Bekle(Ad(Ac(1,"benim")[0]).Contains("0/8") && Adet(1)==1,"119 eşyada bekleyen iade");
        Yukle();
        Ac(1,"benim");
        Bekle(Adet(1)==1 && Durum(1)["items"].AsArray().Count==120,"Tek dönüş ve dolu çanta");
        Console.WriteLine("Pazar · "+halk+" · 3 gün, eski +3, 2 ücret, 151 satış, "+net+" net, tek ödeme, 48 saat ve tam çantada iade geçti");
    }
}
