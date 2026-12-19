using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Sefer seçimlerini gerçek dispatch ile aynı geçici kaydın ayrı kopyalarında dene.
// İlerleme verisi sentetiktir. Oyuncunun 300 savaşı oynayıp kazandığı anlamına gelmez.
static class SeferTest
{
    static void Bekle(bool uygun,string soru)
    {
        if(!uygun) throw new Exception("T25 · "+soru);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=517,Botlar=false};
        Bekle(m.HesapIslemi("local","char.create","{\"name\":\"Elara\",\"race\":\"sancak\",\"cls\":\"warrior\"}",saat).Tamam,"Karakter");
        Bekle(m.Gonder(1,"{\"type\":\"ping\"}",saat).Tamam,"Şehir");
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        p["tut"]["end"]="done";
        p["energy"]=120;
        p["lvl"]=65;
        JsonNode Yildizlar(int t)=>t==0?p["stages"]:p["tstages"][t.ToString()];
        JsonNode Menu(string key,JsonNode oyuncu=null)=>JsonNode.Parse(m.Menu((oyuncu??p).ToJsonString(),key,saat.Simdi));
        JsonArray Satirlar(string key)=>Menu(key)["rows"].AsArray();
        string Basla(string stage,int tier)=>JsonSerializer.Serialize(new{type="battle.start",stage,tier});
        JsonNode Sonuc(string stage,int tier,bool win,JsonNode oyuncu=null) =>
            JsonNode.Parse(m.Menu((oyuncu??p).ToJsonString(),"savasOdulu",saat.Simdi,
                JsonSerializer.Serialize(new{mode="stage",stage,tier,win,loot=Array.Empty<int>()})));
        Bekle((string)Sonuc("1-1",0,true)["devam"]=="","Kilitli aşamaya geçiş");
        var odulCantasi=p.DeepClone();
        var yuzukler=odulCantasi["items"].AsArray();
        yuzukler.Clear();
        for(int i=1;i<=120;i++) yuzukler.Add(new JsonObject{
            ["id"]=i,["b"]="j:ring:0",["p"]=0,["g"]=0,["nt"]=i==120?1:0});
        odulCantasi["nextItem"]=121;
        var oduller=new object[]{
            new {t="item",b="j:ring:0",g=0,id=1},new {t="stone",g=1,n=1},
            new {t="item",b="j:ring:0",g=0,id=120,nt=1},new {t="item",b="j:ring:0",id=2,g=0,dusted=4},
            new {t="item",b="j:ring:0",id=3,g=0,donustu=new {g=0,tas=1,akce=20}},
            new {t="item",b="j:ring:0",g=1,id=4},new {t="item",b="w:sword:0",g=0,id=5},
            new {t="item",b="j:ring:0",g=0,id=120},new {t="item",b="j:ring:0",g=0,id=121}};
        JsonNode GanimetKarti(bool win)=>JsonNode.Parse(m.Menu(odulCantasi.ToJsonString(),"savasOdulu",saat.Simdi,
            JsonSerializer.Serialize(new {mode="stage",tier=0,stage="1-1",win,loot=oduller})));
        int[] Baglar(bool win)=>GanimetKarti(win)["cantaKimlikleri"].Deserialize<int[]>();
        string[] Simgeler(bool win)=>GanimetKarti(win)["cantaSimgeleri"].Deserialize<string[]>();
        string oncekiDepo=m.DepoJson();
        Bekle(Baglar(true).SequenceEqual(new[]{1,0,120,0,0,0,0,0,0}) &&
            Baglar(false).All(id=>id==0),"Ödül sırası, taş, dönüşen ve bağlı eşya kimliği");
        Bekle(Simgeler(true).SequenceEqual(new[]{"j_ring_0","","j_ring_0","","","","","",""}) &&
            Simgeler(false).All(string.IsNullOrEmpty),"Ödül simgesi geçerli çanta bağlantısını izler");
        yuzukler[1]["id"]=1;
        Bekle(Baglar(true)[0]==0,"Çift kimliğe çanta bağlantısı");
        yuzukler[1]["id"]=2;
        var liste=JsonNode.Parse(m.Menu(odulCantasi.ToJsonString(),"canta",saat.Simdi,new CantaSirasi().Sorgu()))["rows"].AsArray();
        var orsSatirlari=Menu("anvil",odulCantasi)["rows"].AsArray();
        int OrsId(int i)=>(int)orsSatirlari[i]["esyaId"];
        int CantaId(int i)=>(int)liste[i]["esyaId"];
        for(int i=0;i<120;i++)
        {
            int id=CantaId(i),odulSayfasi=Canta.TekilEsyaSayfasi(liste.Count,id,CantaId);
            int hedefOrs=Canta.TekilEsyaSayfasi(orsSatirlari.Count,id,OrsId);
            int yuvaOrs=Canta.Secim(orsSatirlari.Count,hedefOrs,id,OrsId);
            Bekle(hedefOrs>=0 && yuvaOrs>=0 && OrsId(hedefOrs*Canta.Kapasite+yuvaOrs)==id &&
                Canta.EsyaSayfasi(liste.Count,hedefOrs,id,CantaId)==odulSayfasi,"Ganimet, Örs ve dönüş "+id);
            Bekle(odulSayfasi==i/15 && Canta.Secim(liste.Count,odulSayfasi,id,CantaId)==i%15,"Ganimet sayfası "+id);
        }
        Bekle(Canta.TekilEsyaSayfasi(120,121,CantaId)==-1 && Canta.TekilEsyaSayfasi(2,7,i=>7)==-1 &&
            Canta.TekilEsyaSayfasi(0,1,CantaId)==-1 && m.DepoJson()==oncekiDepo,"Eksik veya çift kimlik");
        Console.WriteLine("T39 · 120 aynı adlı yüzük, çanta ve Örs arasında 8 sayfa, 9 ganimet satırı ve iki taşma biçimi GEÇTİ");
        foreach(var (id,tier) in new[]{("1-01",0),("1-1",3),("1-2",0),("1-1:x",0)})
        {
            var yanlis=Sonuc(id,tier,true);
            Bekle(yanlis["tekrar"]==null && yanlis["devam"]==null,"Geçersiz sonuç yolu "+id);
        }
        void Red(string komut,string kod)
        {
            m.DepoYukle(depo.ToJsonString());
            var r=m.Gonder(1,komut,saat);
            Bekle(!r.Tamam && r.Kod==kod,komut+" "+kod+" yerine "+r.Kod);
            var sonra=JsonNode.Parse(m.OyuncuJson(1));
            Bekle(sonra["battle"]==null && (int)sonra["energy"]==(int)p["energy"] &&
                JsonNode.DeepEquals(sonra["daily"]["boss"],p["daily"]["boss"]),"Reddedilen girişte hak değişti");
        }
        foreach(string k in new[]{"asama:0:0","asama:0:5","asama:-1:1","asama:3:1","asama::1","asama:1:2:3","bolge:3","bolge:-1","bolge:","vs:0:1-2","vs:3:1-1","dalgalar:0:1-2","dalgalar:0:1-01","dalgalar:1:1-1:2","izTakas:0:1-1","izTakas:0:1-25","izTakas:0:1-25:werewolf","izTakas:3:1-25"})
            Bekle(Satirlar(k).Count==0,"Geçersiz yol "+k);
        Red(Basla("1-2",0),"stage-locked");
        foreach(int t in new[]{-1,3}) Red(Basla("1-1",t),"bad-tier");
        for(int t=0;t<3;t++)
        for(int z=1;z<=4;z++)
        {
            foreach(int n in new[]{0,26}) Red(Basla(z+"-"+n,t),"bad-stage");
            for(int n=1;n<=25;n++) Yildizlar(t)[z+"-"+n]=t+1;
        }
        p["stages"]["1-26"]=1;
        p["stages"]["1-9"]=0;
        Bekle(((string)Satirlar("bolge:0")[0]["ad"]).EndsWith("24/25"),"Geçersiz ve yıldızsız kayıt sayılmaz");
        Bekle(((string)Satirlar("sefer")[0]["ad"]).EndsWith("99/300 yıldız"),"Yalnız geçerli aşamaların yıldızları");
        p["stages"].AsObject().Remove("1-26");
        p["stages"]["1-9"]=1;
        string Tercih()=> (string)JsonNode.Parse(m.Menu(p.ToJsonString(),"sefer",saat.Simdi,"{\"kademe\":2}"))["rows"].AsArray()
            .Single(r=>(string)r["etiket"]=="Devam et")["hedef"];
        var tercihAnahtari=Sefer.Anahtar("sancak",123,"Elara");
        Bekle(tercihAnahtari==Sefer.Anahtar("sancak",123,"Elif") && tercihAnahtari!=Sefer.Anahtar("sancak",456,"Elara") &&
            tercihAnahtari!=Sefer.Anahtar("ocak",123,"Elara") && Sefer.Anahtar("sancak",0,"Elara").EndsWith("_Elara"),"Kişisel zorluk");
        Bekle(Tercih()=="bolge:2","Son zorluk");
        p["lvl"]=64;
        Bekle(Tercih()=="bolge:0","Tercih kilidi açamaz");
        for(int t=1;t<=2;t++)
        {
            Bekle(((string)Satirlar("sefer")[t]["ad"]).Contains("65") &&
                (string)Satirlar("sefer")[t]["hedef"]=="","Seviye kilidi");
            Red(Basla("1-1",t),"stage-locked");
            p["p35TierLegacy"][t-1]=true;
            Bekle((string)Satirlar("sefer")[t]["hedef"]=="bolge:"+t,"Eski kademe hakkı");
            m.DepoYukle(depo.ToJsonString());
            Bekle(m.Gonder(1,Basla("1-1",t),saat).Tamam,"Eski hakla giriş");
            p["p35TierLegacy"][t-1]=false;
        }
        p["lvl"]=65;
        p["energy"]=0;
        Red(Basla("1-1",0),"no-energy");
        p["energy"]=120;
        int say=0,bossSay=0,kapiSay=0;
        var ozet=new JsonArray();
        JsonNode veri=null;
        JsonNode Onizle(string hedef)
        {
            var sorgu=Sefer.Sorgu(hedef);
            Bekle(sorgu!=null,"Salt okunur sefer yolu "+hedef);
            var bilgi=m.Gonder(1,sorgu,saat);
            Bekle(bilgi.Tamam && !string.IsNullOrEmpty(bilgi.DurumJson),"Ganimet sorgusu "+bilgi.Kod);
            veri=JsonNode.Parse(bilgi.SonucJson);
            return JsonNode.Parse(m.Menu(bilgi.DurumJson,hedef,saat.Simdi,bilgi.SonucJson));
        }
        string taban=depo.ToJsonString();
        for(int t=0;t<3;t++)
        {
            var bolgeler=Satirlar("bolge:"+t);
            Bekle(bolgeler.Count==4,"Bölge sayısı");
            for(int z=1;z<=4;z++)
            {
                string yol="asama:"+t+":"+z;
                Bekle((string)bolgeler[z-1]["hedef"]==yol,"Aşama yolu");
                var rows=Satirlar(yol);
                Bekle(rows.Count==25,"Aşama sayısı");
                for(int n=1;n<=25;n++)
                {
                    string id=z+"-"+n;
                    var x=rows[n-1];
                    string hedef=(string)x["hedef"];
                    Bekle(hedef=="vs:"+t+":"+id && (string)x["komut"]=="","Aşama seçimi bedelsiz");
                    m.DepoYukle(taban);
                    var incele=Onizle(hedef);
                    var vs=incele["vs"];
                    var secim=incele["rows"][0];
                    string komut=(string)secim["komut"], onay=(string)secim["uyari"];
                    var giris=JsonNode.Parse(komut);
                    Bekle((string)giris["stage"]==id && (int)giris["tier"]==t &&
                        ((string)x["ad"]).Contains((t+1)+" yıldız"),"Aşama ve yıldız "+yol+" "+id);
                    var once=JsonNode.Parse(m.OyuncuJson(1));
                    Bekle(once["battle"]==null && (int)once["energy"]==120 && once["daily"]["boss"].AsObject().Count==0 &&
                        JsonNode.DeepEquals(p["items"],once["items"]),"Önizleme bedelsiz");
                    var r=m.Gonder(1,komut,saat);
                    Bekle(r.Tamam,id+" "+r.Kod+" "+r.Mesaj);
                    var durum=JsonNode.Parse(r.DurumJson);
                    var b=durum["battle"];
                    string kayit=m.DepoJson();
                    var kart=m.SavasOku(1)?.SeferKarti;
                    Bekle(kart!=null && kart.Baslik=="Sefer · "+id+" · "+new[]{"Olağan","Çetin","Yaman"}[t] &&
                        kart.Rakip==(string)vs["rakip"] && kart.Simge==(string)vs["kimlik"] &&
                        ((string)b["title"]).StartsWith(kart.Bolge+" ",StringComparison.Ordinal) &&
                        kart.Ilerleme=="Henüz hamle yapılmadı" && m.DepoJson()==kayit,"Sefer dönüş kartı "+hedef);
                    bool boss=(int)b["enrageTurn"]>0;
                    Bekle(kart.BolgeNo==z && kart.BolgeBossu==boss,"Savaş alanı "+hedef);
                    // Bu bölümde sonuçlar sentetiktir. Gerçek bitirme komutu MenuTest'te sınanır.
                    var zafer=Sonuc(id,t,true);
                    var kayip=Sonuc(id,t,false);
                    string tekrar=boss?"":hedef, devam=n==25?"":"vs:"+t+":"+z+"-"+(n+1);
                    Bekle((string)zafer["tekrar"]==tekrar && (string)kayip["tekrar"]==tekrar &&
                        (string)zafer["devam"]==devam && (string)kayip["devam"]=="" &&
                        zafer["komut"]==null && kayip["komut"]==null,"Sefer sonucu "+hedef);
                    Bekle(Sefer.SonucGecmisi(hedef).SequenceEqual(new[]{("sefer",t),("bolge:"+t,z-1),(yol,n-1)}) &&
                        m.DepoJson()==kayit,"Sonuçtan geri dönüş "+hedef);
                    if(n==1) Bekle(Sonuc(id,t,true,durum)["tekrar"]==null,"Sürmekte olan sefer");
                    int bedel=120-(int)durum["energy"];
                    Bekle((string)b["ref"]==id && ((int?)b["opts"]["tier"]??0)==t &&
                        onay.StartsWith((string)b["title"]) && onay.Contains(" · "+bedel+" enerji") &&
                        onay.Contains(" · "+b["waves"].AsArray().Count+" dalga"),"Savaş ön izlemesi "+yol+" "+id);
                    Bekle(((bool?)b["opts"]["race"]??false)==(boss && t>0),"Boss kipi");
                    var dalga=b["waves"].AsArray().Select(w=>string.Join(" · ",w.AsArray().Select(u=>(string)u["name"])));
                    Bekle(dalga.SequenceEqual(vs["dalgalar"].AsArray().Select(u=>(string)u)),"Dalga içeriği "+hedef);
                    Bekle(vs["ganimet"].AsArray().Count==4 && vs["ganimet"].AsArray().All(g=>!string.IsNullOrEmpty((string)g["ad"])),"Ganimet "+hedef);
                    Bekle(incele["rows"].AsArray().Count==(boss?3:t==2?4:2),"Seri erişimi "+hedef);
                    var dalgaSayfasi=Satirlar("dalgalar:"+t+":"+id);
                    Bekle(dalgaSayfasi.Select(x=>(string)x["ad"]).SequenceEqual(dalga.Select((a,i)=>(i+1)+". dalga · "+a))
                        && dalgaSayfasi.All(x=>(string)x["komut"]=="" && (string)x["hedef"]==""),"Dalga sayfası "+hedef);
                    string Ikon(JsonNode g)=>(string)g["tip"]=="essiz"?"KorantEsya/"+((string)g["id"]).Replace(':','_'):"KorantSefer/"+g["id"];
                    Bekle(vs["ganimet"].AsArray().Select(g=>(string)g["ikon"]).SequenceEqual(veri["loot"].AsArray().Select(Ikon)),"Ganimet simgeleri");
                    ozet.Add(new JsonObject { ["id"]=id, ["tier"]=t, ["kind"]=boss?"boss":n%5==0?"gate":"mob",
                        ["energy"]=bedel, ["waves"]=b["waves"].AsArray().Count, ["loot"]=veri["loot"].DeepClone() });
                    if(boss)
                    {
                        string anahtar=t>0?id+"@"+t:id;
                        var hak=durum["daily"]["boss"].AsObject();
                        Bekle(hak.Count==1 && (bool)hak[anahtar] && bedel==0 && onay.Contains("Günlük tek hak"),"Boss hakkı "+anahtar);
                        Bekle((string)incele["rows"][2]["hedef"]=="" && (string)incele["rows"][2]["komut"]=="","İzsiz takas");
                        var izli=p.DeepClone();
                        string bossId=(string)vs["kimlik"];
                        izli["marks"][bossId]=60;
                        string takas=(string)Menu(hedef,izli)["rows"][2]["hedef"];
                        Bekle(takas=="izTakas:"+t+":"+id && ProfilPortresi.IzTakasi(takas),"Aşamanın iz takası "+anahtar);
                        var teklifler=Menu(takas,izli)["rows"].AsArray();
                        Bekle(teklifler.Count>0 && teklifler.All(x=>{
                            var al=JsonNode.Parse((string)x["komut"]);
                            return (string)al["boss"]==bossId && (string)al["type"]=="boss.exchange" &&
                                ((string)al["b"]).Replace(':','_')==(string)x["ikon"] &&
                                ((string)x["uyari"]).Contains((string)x["ad"]) && ((string)x["uyari"]).Contains("60 iz");
                        }),"Takas seçenekleri "+anahtar);
                        bossSay++;
                    }
                    else if(n%5==0)
                    {
                        Bekle(((string)x["ad"]).Contains("Kapı"),"Kapı "+id);
                        kapiSay++;
                    }
                    say++;
                }
            }
        }
        Bekle(say==300 && bossSay==42 && kapiSay==18,"Dağılım");
        // Webin stageLootPreview çıktısı. Sıra zorluk → bölge → aşama, her satırda kimlik, tür, enerji, dalga ve dört olası ödül.
        string hash=Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(ozet.ToJsonString()))).ToLowerInvariant();
        Bekle(hash=="a0c9bd38ed60f39d949e11ffb62c2a09a0e7ea59862f8576e6cb5ba2a883b969","Web ganimet eşliği "+hash);
        Console.WriteLine("T25 · 300 karşılaşma, savaş dalgaları ve 1200 olası ganimet kaydı web ile eşleşti");
        Console.WriteLine($"T25 · {say} ayrı sefer girişi, {bossSay} boss, {kapiSay} kapı, yıldız, bedel, dalga, dönüş kartı, Tekrar ve Devam yolları GEÇTİ");
        const string hedefSeri="vs:0:1-1";
        Bekle(JsonNode.Parse(m.Menu(p.ToJsonString(),hedefSeri,saat.Simdi,veri.ToJsonString()))["vs"]["ganimet"].AsArray().Count==0,"Önceki rakibin ganimeti");
        const string seriKomut="{\"type\":\"battle.sweep\",\"stage\":\"1-1\",\"tier\":0,\"n\":5}";
        Red(seriKomut,"not-3star");
        p["stages"]["1-1"]=3;
        p["lvl"]=14;
        Red(seriKomut,"locked");
        Bekle(Satirlar(hedefSeri).Count==2,"Seviye 14 seri savaş");
        p["lvl"]=65;
        p["hav"]=new JsonObject{["until"]=saat.Simdi+30000};
        Bekle((long)Menu(hedefSeri)["yenile"]==saat.Simdi+30000 && (string)Satirlar(hedefSeri)[0]["komut"]=="","Hızlı Av kilidi");
        p["hav"]=null;
        foreach(var (n,enerji,kullanilan,adet,neden) in new[]{(5,120,0,5,""),(10,120,0,10,""),(5,12,0,2,"enerjin yetmedi"),(10,120,99,1,"hakkın bitti")})
        {
            p["energy"]=enerji;
            p["daily"]["farmRuns"]=kullanilan;
            m.DepoYukle(depo.ToJsonString());
            var sec=Onizle(hedefSeri)["rows"][n==5?2:3];
            string istek=(string)sec["komut"];
            Bekle((int)JsonNode.Parse(istek)["n"]==n && ((string)sec["uyari"]).Contains("En çok "+n+" savaş"),"Seri onayı");
            var onay=new TekOnay<string>();
            var once=m.DepoJson();
            onay.Ac(istek);
            onay.Vazgec();
            Bekle(onay.Al()==null && m.DepoJson()==once,"Seri iptali");
            onay.Ac(istek);
            var r=m.Gonder(1,onay.Al(),saat);
            Bekle(onay.Al()==null && r.Tamam && m.SavasOku(1)==null,"Seri sonuç "+r.Kod+" "+r.Mesaj);
            var durum=JsonNode.Parse(r.DurumJson);
            var sonuc=JsonNode.Parse(r.SonucJson);
            Bekle((int)sonuc["runs"]==adet && (int)durum["energy"]==enerji-adet*6 &&
                (int)durum["daily"]["farmRuns"]==kullanilan+adet && (int)durum["akce"]==(int)p["akce"]+(int)sonuc["akce"],"Seri bedel ve ödülü");
            var kayit=m.DepoJson();
            string Rapor()=>m.Menu(r.DurumJson,"seriSonuc:"+n,saat.Simdi,r.SonucJson);
            var rapor=JsonNode.Parse(Rapor());
            var satir=rapor["rows"].AsArray();
            Bekle(((string)rapor["baslik"]).EndsWith(adet+"/"+n) && satir.All(x=>(string)x["komut"]=="" && (string)x["hedef"]=="")
                && ((string)satir[0]["ad"]).StartsWith(sonuc["wins"]+" zafer") && ((string)satir[1]["ad"]).StartsWith("+"+sonuc["akce"]+" Akçe")
                && satir.Any(x=>((string)x["ad"]).Contains(neden)),"Seri raporu "+n+" / "+adet);
            m.DepoYukle(kayit);
            Bekle(JsonNode.DeepEquals(rapor,JsonNode.Parse(Rapor())) && kayit==m.DepoJson(),"Seri dönüşünde tek ödeme");
        }
        p["daily"]["farmRuns"]=100;
        Red(seriKomut,"farm-daily-cap");
        Bekle(Satirlar(hedefSeri).Count==2 && (string)Satirlar(hedefSeri)[0]["etiket"]=="Günlük sınır","Seri sınır");
        p["daily"]["farmRuns"]=0;
        var canta=p["items"].AsArray();
        while(canta.Count<120) canta.Add(new JsonObject { ["id"]=canta.Count+1, ["b"]="w:sword:0", ["g"]=0, ["p"]=0 });
        p["nextItem"]=121;
        Red(seriKomut,"bag-full");
        Bekle(Satirlar(hedefSeri).Count==2 && (string)Satirlar(hedefSeri)[0]["etiket"]=="Çanta dolu","Dolu çanta");
        depo=JsonNode.Parse(taban);
        p=depo["players"][0]["state"];
        Console.WriteLine("T25 · Zorluk hafızası, dalga listesi, seri 5/5, 10/10, 2/5 enerji ve 1/10 günlük sınır, iptal, çanta ve tek ödeme GEÇTİ");
        const string ilk="1-25", sayfa="asama:0:1";
        p["stages"].AsObject().Remove(ilk);
        m.DepoYukle(depo.ToJsonString());
        Bekle(((string)Onizle((string)Satirlar(sayfa)[24]["hedef"])["rows"][0]["uyari"]).Contains("İlk zafere"),"İlk deneme");
        var baslangic=m.Gonder(1,Basla(ilk,0),saat);
        Bekle(baslangic.Tamam && JsonNode.Parse(baslangic.DurumJson)["daily"]["boss"][ilk]==null,"İlk girişte hak");
        p["stages"][ilk]=1;
        p["daily"]["boss"][ilk]=true;
        var bugun=Menu(sayfa);
        Bekle((string)bugun["rows"][24]["komut"]=="" && (string)bugun["rows"][24]["etiket"]=="Hak bitti" &&
            (string)Satirlar("asama:1:1")[24]["etiket"]=="Karşılaş","Kademe hakları ayrı");
        Red(Basla(ilk,0),"boss-done");
        const string takasYolu="izTakas:0:1-25";
        p["marks"]["werewolf"]=59;
        Bekle(Satirlar(takasYolu).All(x=>(string)x["komut"]=="" && (string)x["etiket"]=="1 iz eksik"),"Eksik iz");
        p["marks"]["werewolf"]=121;
        var hakBitti=Satirlar(sayfa)[24];
        var ekran=Satirlar((string)hakBitti["hedef"]);
        Bekle((string)hakBitti["etiket"]=="İz Takası" && (string)ekran[0]["komut"]=="" &&
            (string)ekran[2]["hedef"]==takasYolu,"Hak bittiğinde yalnız takas");
        var esyalar=Satirlar(takasYolu);
        Bekle(esyalar.Count==2 && (string)esyalar[0]["komut"]!=(string)esyalar[1]["komut"],"İki farklı eşsiz");
        var takasOnayi=new TekOnay<JsonNode>();
        takasOnayi.Ac(esyalar[0]);
        takasOnayi.Vazgec();
        Bekle(takasOnayi.Al()==null,"İptalde harcama");
        takasOnayi.Ac(esyalar[1]);
        string alKomut=(string)takasOnayi.Al()["komut"], alinan=(string)JsonNode.Parse(alKomut)["b"];
        Bekle(takasOnayi.Al()==null,"Çift dokunma");
        m.DepoYukle(depo.ToJsonString());
        var alis=m.Gonder(1,alKomut,saat);
        Bekle(alis.Tamam,"Takas "+alis.Kod);
        var sakla=m.DepoJson();
        m.DepoYukle(sakla);
        var son=JsonNode.Parse(m.OyuncuJson(1));
        var kazanilan=son["items"].AsArray().Last();
        Bekle((int)son["marks"]["werewolf"]==61 && son["items"].AsArray().Count==p["items"].AsArray().Count+1 &&
            (string)kazanilan["b"]==alinan && (int)kazanilan["g"]==2 && (int)son["energy"]==(int)p["energy"] &&
            JsonNode.DeepEquals(son["daily"]["boss"],p["daily"]["boss"]) && son["battle"]==null,
            "Yeniden açıldığında tam bir eşsiz, tek ödeme ve korunmuş günlük hak");
        void TakasRet(string komut,string neden)
        {
            m.DepoYukle(depo.ToJsonString());
            var ret=m.Gonder(1,komut,saat);
            var sonra=JsonNode.Parse(m.OyuncuJson(1));
            Bekle(!ret.Tamam && ret.Kod==neden && JsonNode.DeepEquals(sonra["marks"],p["marks"]) &&
                JsonNode.DeepEquals(sonra["items"],p["items"]),"Reddedilen takas · "+neden+" / "+ret.Kod);
        }
        TakasRet(alKomut.Replace(alinan,"u:korasa"),"bad-exchange");
        p["marks"]["werewolf"]=59;
        TakasRet(alKomut,"no-marks");
        p["marks"]["werewolf"]=60;
        var onceki=p.DeepClone();
        var dolu=p["items"].AsArray();
        while(dolu.Count<120) dolu.Add(new JsonObject { ["id"]=dolu.Count+1, ["b"]="w:sword:0", ["g"]=0, ["p"]=1 });
        p["nextItem"]=121;
        Bekle(Satirlar(takasYolu).All(x=>(string)x["komut"]=="" && (string)x["etiket"]=="Çanta dolu"),"Dolu çantada seçim");
        TakasRet(alKomut,"bag-full");
        depo["players"][0]["state"]=p=onceki;
        m.DepoYukle(depo.ToJsonString());
        Console.WriteLine("T25 · 42 boss aşaması, İz Takası, vazgeçme, çift onay, kayıt, yanlış eşya, eksik iz ve dolu çanta GEÇTİ");
        long yenile=(long)bugun["yenile"];
        Bekle(yenile>saat.Simdi && yenile<=saat.Simdi+86400000,"Gün sınırı");
        saat.Simdi=yenile;
        var yeni=m.Gonder(1,"{\"type\":\"ping\"}",saat);
        Bekle(yeni.Tamam && (string)Menu(sayfa,JsonNode.Parse(yeni.DurumJson))["rows"][24]["etiket"]=="Karşılaş","Gece yarısı");
        Bekle(m.Gonder(1,Basla(ilk,0),saat).Tamam,"Yenilenen hak");
        Console.WriteLine("T25 · İlk zafer öncesi deneme, kademeye özel günlük hak, gün değişimi ve eski kayıt hakkı GEÇTİ");
    }
}
