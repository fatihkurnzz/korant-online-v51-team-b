using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class EsyaAyrintiTest
{
    static void Kontrol(bool ok,string neden)
    {
        if(!ok) throw new Exception("Eşya ayrıntısı / "+neden);
    }

    public static void Sina(string kok,Dictionary<string,string> mod)
    {
        using var kaynak=Process.Start(new ProcessStartInfo("node","unity/tools/MotorTest/esya_ayrinti.mjs")
            {WorkingDirectory=kok,RedirectStandardOutput=true,UseShellExecute=false});
        string metin=kaynak.StandardOutput.ReadToEnd();
        kaynak.WaitForExit();
        Kontrol(kaynak.ExitCode==0,"Web referansı");
        var ornekler=JsonNode.Parse(metin).AsArray();
        var m=DunyaMotoru.Olustur(mod);
        var ortam=new DunyaOrtami {Simdi=1800000000000,Tohum=12,Botlar=false};
        Kontrol(m.HesapIslemi("local","char.create",
            "{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"warrior\",\"gender\":\"f\"}",ortam).Tamam,"Karakter");
        var p=JsonNode.Parse(m.Gonder(1,"{\"type\":\"ping\"}",ortam).DurumJson);
        var ilk=m.DepoJson();
        JsonNode Detay(int id) => JsonNode.Parse(m.Menu(p.ToJsonString(),"esyaAyrinti",ortam.Simdi,
            new JsonObject {["id"]=id}.ToJsonString()));
        var isaret=new OkumaAyarlari();
        isaret.IsaretDegistir();
        var adlar=new[]{"Standart","Nadir","Eşsiz"};
        var adet=new int[3];
        for(int ilkYuva=0;ilkYuva<ornekler.Count;ilkYuva+=Canta.Kapasite)
        {
            var grup=ornekler.Skip(ilkYuva).Take(Canta.Kapasite).ToArray();
            p["items"]=new JsonArray(grup.Select(x=>x["it"].DeepClone()).ToArray());
            foreach(string yol in new[]{"canta","anvil"})
            {
                var satir=JsonNode.Parse(m.Menu(p.ToJsonString(),yol,ortam.Simdi))["rows"].AsArray();
                Kontrol(satir.Count==grup.Length,yol+" satır sayısı");
                foreach(var s in satir)
                {
                    var ornek=grup.Single(x=>(int)x["it"]["id"]==(int)s["esyaId"]);
                    int g=(int)s["derece"];
                    Kontrol(g>=0 && g<3 && adlar[g]==(string)ornek["derece"] && (string)s["nadirlik"]==adlar[g]
                        && isaret.Cizgi(g)==g+1,yol+" eşya derecesi");
                    Kontrol((bool)s["bagli"]==(ornek["it"]["nt"]!=null) &&
                        (bool)s["setParcasi"]==!string.IsNullOrEmpty((string)ornek["setAdi"]) &&
                        (int)s["yanAdet"]==(int)ornek["yan"],yol+" eşya işaretleri "+s["esyaId"]);
                    if(yol=="canta") adet[g]++;
                }
            }
        }
        Kontrol(adet.All(n=>n>0),"Eksik nadirlik");
        Console.WriteLine("Çanta ve Büyük Örs · derece işareti ve adı · "+string.Join(" / ",adet)+" GEÇTİ");
        var alanlar=new JsonSerializerOptions { IncludeFields=true };
        SetYuvasi[] Set(JsonNode d)=>d["setYuvalari"]?.Deserialize<SetYuvasi[]>(alanlar);
        string Bedel(JsonNode d)
        {
            Kontrol(d["sat"]==null && d["parcala"]==null && d["komut"]==null,"Ayrıntıya işlem eklendi");
            return d["parcalaBedeli"].Deserialize<ParcalaTeklifi>(alanlar).Kart((int)d["satisDegeri"]);
        }
        int yanli=0,tekrar=0,sinir=0;
        void YanKontrol(JsonNode detay,JsonNode ornek,string alan)
        {
            var beklenen=ornek[alan].AsArray();
            var liste=detay["yanNitelikler"]?.Deserialize<YanNitelikListesi>(alanlar);
            string b=(string)ornek["it"]["b"];
            if(beklenen.Count==0)
            {
                Kontrol(liste==null,b+" fazladan yan nitelik sayfası");
                return;
            }
            yanli++;
            Kontrol(liste?.Var==true && liste.satirlar.Length==beklenen.Count &&
                liste.tavan==(int)ornek["tavan"] && liste.siradaki==(int)ornek["sonraki"],b+" yan nitelik eşiği");
            if(liste.siradaki==0)
            {
                Kontrol(!liste.Ipucu.Contains("+"),b+" ulaşılamayan artış");
                if(liste.tavan<9) sinir++;
            }
            else Kontrol(liste.Ipucu.Contains("+"+liste.siradaki+" "),b+" sonraki artış");
            for(int i=0;i<beklenen.Count;i++)
            {
                var y=liste.satirlar[i];
                var at=beklenen[i][1].AsArray().Select(x=>(int)x).ToArray();
                Kontrol(y.ad+" "+y.deger==(string)beklenen[i][0] && y.esikler.SequenceEqual(at) &&
                    y.Gecmis==(at.Length==0?"—":string.Join(" ",at.Select(x=>"+"+x))),b+" yan nitelik geçmişi");
                if(at.Length>1) tekrar++;
            }
        }
        int tavan=0, uzun=0, satirSayisi=0, setAdedi=0;
        int ozetAdedi=0, farkAdedi=0, degismeyen=0, ekFark=0;
        foreach(var ornek in ornekler)
        {
            var it=ornek["it"];
            p["items"]=new JsonArray(it.DeepClone());
            int id=(int)it["id"];
            string b=(string)it["b"];
            var d=Detay(id);
            var farklar=ornek["farklar"].AsArray();
            var fark=string.Join(" · ",farklar.Take(2).Select(x=>x[0]+" "+x[1]+" › "+x[2]));
            Kontrol((string)d["orsFarki"]==fark,b+" Örs özeti");
            if(ornek["sonra"]!=null)
            {
                if(farklar.Count==0) degismeyen++;
                else ozetAdedi++;
                farkAdedi+=Math.Min(2,farklar.Count);
                if(farklar.Count>2) ekFark++;
            }
            Kontrol(Bedel(d)==(string)ornek["bedel"],b+" satış ve parçalama karşılığı");
            Kontrol((int)d["id"]==id && (string)d["ad"]==(string)ornek["ad"]+" +"+(int)it["p"] &&
                (string)d["derece"]==(string)ornek["derece"]+(it["r"]==null?"":" · Su verilmiş"),b+" kimlik");
            string bilgi=(string)d["isaret"], setAdi=(string)ornek["setAdi"];
            int yan=(int)ornek["yan"];
            Kontrol(bilgi.Contains("Bağlı, pazara konamaz")==(it["nt"]!=null) &&
                (setAdi.Length>0?bilgi.Contains(setAdi+" seti"):!bilgi.Contains(" seti")) &&
                (yan>0?bilgi.Contains(yan+" yan nitelik"):!bilgi.Contains("yan nitelik")),b+" işaret açıklaması");
            YanKontrol(d,ornek,"gecmis");
            if(yan>0)
            {
                p["items"][0]["sv"]=2;
                YanKontrol(Detay(id),ornek,"gecmisV2");
            }
            var yuvalar=Set(d);
            if(setAdi.Length>0)
            {
                setAdedi++;
                Kontrol(SetYuvasi.Sayac(yuvalar)=="Set 0/5" && yuvalar.Single(x=>x.secili).ad==
                    ((string)d["yuva"]).Split(" · ")[0] && yuvalar.All(y=>y.Durum=="Eksik" && y.Seviye=="—"),
                    b+" boş set ve seçili yuva");
            }
            else Kontrol(yuvalar==null && SetYuvasi.Sayac(yuvalar)==null,b+" gereksiz set");
            var satirlar=d["satirlar"].AsArray();
            var degerler=satirlar.Where(x=>!((string)x["ad"]).StartsWith("Gerekli ")).ToArray();
            Kontrol(satirlar.Count-degerler.Length==(int)ornek["sart"],b+" kuşanma şartları");
            foreach(string sutun in new[]{"once","sonra"})
            {
                if(ornek[sutun]==null)
                {
                    tavan++;
                    Kontrol((string)d["hedef"]=="En yüksek" && satirlar.All(x=>(string)x["sonra"]==""),b+" tavan");
                    continue;
                }
                var beklenen=ornek[sutun].AsArray().Select(x=>((string)x[0],(string)x[1])).ToArray();
                var gorunen=degerler.Select(x=>((string)x["ad"],(string)x[sutun])).ToArray();
                Kontrol(gorunen.SequenceEqual(beklenen),b+" "+sutun+" "+d);
            }
            satirSayisi+=satirlar.Count;
            int son=Canta.SonAyrintiSayfasi(satirlar.Count);
            Kontrol(son*Canta.AyrintiSatir<satirlar.Count && satirlar.Count<=(son+1)*Canta.AyrintiSatir,
                b+" boş veya eksik nitelik sayfası");
            if(son>0) uzun++;
        }
        Kontrol(ornekler.Count==702 && setAdedi==220 && tavan>0 && uzun>0,"Katalog kapsamı");
        Kontrol(ozetAdedi>0 && degismeyen>0 && ekFark>0 && ozetAdedi+degismeyen+tavan==ornekler.Count,
            "Örs önizleme kapsamı");
        Console.WriteLine($"T19/T41 · {ozetAdedi} Örs özeti, {farkAdedi} değişim, {degismeyen} sabit, {ekFark} ikiden fazla değişim GEÇTİ");
        Kontrol(yanli>0 && tekrar>0 && sinir>0,"Yan nitelik kapsamı");
        Console.WriteLine($"T19/T41 · {yanli} yan nitelikli örnek, {tekrar} çoklu güçlenme, {sinir} düşük tavan GEÇTİ");
        JsonObject Ornek(int id,string b,int plus)=>new JsonObject {["id"]=id,["b"]=b,["p"]=plus,["g"]=0};
        p["items"]=new JsonArray(Ornek(52,"w:lance:0",2),Ornek(53,"w:lance:0",3),
            Ornek(54,"a:priest:0:chest",1),Ornek(55,"j:belt:2:1",3));
        var sart=Detay(52)["satirlar"][0];
        Kontrol((string)sart["once"]=="186" && (string)sart["sonra"]=="188" &&
            (bool)sart["eksik"] && (bool)sart["sonraEksik"] && (string)Detay(53)["satirlar"][0]["once"]=="188",
            "Aynı simgedeki iki örnek ve artan Güç şartı");
        p["lvl"]=65;
        p["heroes"]["h0"]["pts"]["str"]=121;
        var esik=Detay(52);
        Kontrol(!(bool)esik["satirlar"][0]["eksik"] && (bool)esik["satirlar"][0]["sonraEksik"] &&
            ((string)esik["durum"]).Contains("Güçlendirmeden sonra"),"Başarıyla artan şart uyarısı");
        // +2 kargı geçerli, +3 olursa takılı kalsa bile savaş katkısını kaybeder.
        JsonNode Ors(int id)=>JsonNode.Parse(m.Menu(p.ToJsonString(),"anvil",ortam.Simdi))["rows"].AsArray()
            .Single(x=>(int)x["esyaId"]==id);
        string Ozet(int id)=>(string)Ors(id)["ors"]["ozet"];
        p["heroes"]["h0"]["eq"]=new JsonObject();
        var serbest=Ors(52);
        Kontrol(((string)serbest["uyari"]).Contains("+3 için Güç 188 (sende 186) · Kuşanamazsın."),"Boştaki kargı");
        p["heroes"]["h0"]["eq"]=new JsonObject {["wr"]=52};
        var takili=Ors(52);
        Kontrol(((string)takili["ors"]["ozet"]).Contains("+3 için Güç 188 (sende 186) · Takılı eşya etkisiz olur.") &&
            (string)takili["komut"]==(string)serbest["komut"],"Takılı kargı ve aynı komut");
        p["heroes"]["h0"]["pts"]["str"]=123;
        Kontrol(!Ozet(52).Contains("sende"),"Tam sınırda gereksiz uyarı");
        p["heroes"]["h0"]["pts"]["str"]=119;
        Kontrol(Ozet(52).Contains("etkisiz kalır."),"Zaten etkisiz eşya");
        p["heroes"]["h0"]["pts"]["str"]=121;
        p["heroes"]["h0"]["eq"]=new JsonObject();
        p["items"].AsArray().Add(Ornek(56,"w:staff:7",2));
        string asa=Ozet(56);
        Kontrol(asa.Contains("Zekâ 142") && asa.Contains("Büyü Gücü 112"),"Çift nitelik şartı");
        Console.WriteLine("T19/T41 · Örs onayında nitelik eşiği, takılı, boşta, etkisiz ve çift şart GEÇTİ");
        Kontrol((string)Detay(54)["siniflar"]=="Şifacı","Elentha sınıfı");
        p["faction"]="ocak";
        Kontrol((string)Detay(54)["siniflar"]=="Şaman","Kragmir sınıfı");
        Kontrol(((string)Detay(55)["ad"]).EndsWith("+3") && (string)Detay(55)["hedef"]=="En yüksek",
            "Eski tavan üstü eşya");
        // Düşük seviyede dahi ayrıntı okunur. Başka sınıf/kademe ve setsiz zırh katkı sağlamaz.
        p["lvl"]=1;
        p["items"]=new JsonArray(Ornek(60,"a:warrior:7:helm",1),Ornek(61,"a:warrior:7:helm:1",4),
            Ornek(62,"a:warrior:7:chest",2),Ornek(63,"a:warrior:6:legs",3),
            Ornek(64,"a:mage:7:gloves",1),Ornek(65,"u:chitin_w_boots",1));
        p["heroes"]["h0"]["eq"]=new JsonObject
            {["helm"]=61,["chest"]=62,["legs"]=63,["gloves"]=64,["boots"]=65};
        var detay=Detay(60);
        var set=Set(detay);
        Kontrol(((string)detay["durum"]).StartsWith("Gerekli seviye") && SetYuvasi.Sayac(set)=="Set 2/5" &&
            set.Select(y=>y.ad).SequenceEqual(new[]{"Baş","Gövde","Bacak","El","Ayak"}) &&
            set.Select(y=>y.id).SequenceEqual(new[]{61,62,0,0,0}),"Aynı grup ve farklı adlar");
        Kontrol(set[0].Etiket=="Baş · Seçili" && set[0].Durum=="Takılı" && set[0].Seviye=="+4" &&
            set[0].Aciklama(60)=="Bu yuvada aynı setten başka bir parça takılı." &&
            Set(Detay(61))[0].Aciklama(61)=="Bu eşya takılı." && set[1].Seviye=="+2","Aynı yuva farklı örnek");
        string takiliBedel=Bedel(Detay(61));
        p["heroes"]["h0"]["eq"]=new JsonObject {["chest"]=62};
        Kontrol(Bedel(Detay(61))==takiliBedel,"Takılı parça değeri");
        Console.WriteLine($"T19/T41 · {ornekler.Count} satış ve parçalama değeri, takılı eşya ve salt okunur kart GEÇTİ");
        var eksik=Set(Detay(60));
        Kontrol(SetYuvasi.Sayac(eksik)=="Set 1/5" && eksik[0].Aciklama(60)=="Bu yuvada set parçası eksik." &&
            ((string)Detay(64)["durum"]).StartsWith("Sınıfın") && SetYuvasi.Sayac(Set(Detay(64)))=="Set 0/5",
            "Yuva boşaldı ve sınıf engeli korundu");
        Console.WriteLine($"T19/T41 · {setAdedi} set zırhı, beş yuva, sınıf ve seviye uyarısı, takılı ve başka örnek GEÇTİ");
        Kontrol(Detay(0).AsObject().Count==0 && Detay(999).AsObject().Count==0 && m.DepoJson()==ilk,
            "Eksik eşya ve salt okunur önizleme");
        Console.WriteLine($"T19/T41 · 702 eşya, {satirSayisi} nitelik ve şart satırı, {uzun} çok sayfalı, {tavan} tavanda, iki halk ve eski örnek GEÇTİ");
    }
}
