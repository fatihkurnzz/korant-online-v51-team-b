using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// İki yerel karakter aynı dünyada. Raporu, savunma kaydını ve postayı ortak kurallar üretiyor.
static class RaporTest
{
    const long Kapanis=1802034000000;
    static void Bekle(bool ok,string ad)
    {
        if(!ok) throw new Exception("Rapor · "+ad);
    }
    static string Ad(JsonNode satir)=>(string)satir["ad"];
    static string Hedef(JsonNode satir)=>(string)satir["hedef"];
    static string Komut(JsonNode satir)=>(string)satir["komut"];
    static JsonArray Satirlar(JsonNode ekran)=>ekran["rows"].AsArray();
    static JsonNode Bul(JsonNode ekran,string yol)=>Satirlar(ekran).Single(x=>Hedef(x).StartsWith(yol,StringComparison.Ordinal));
    static bool Var(JsonNode ekran,string metin)=>Satirlar(ekran).Any(x=>Ad(x).Contains(metin));

    public static void Sina(Dictionary<string,string> mod)
    {
        var motor=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami { Simdi=Kapanis-3600000,Tohum=429,Botlar=false };
        JsonNode Oyuncu(int id)=>JsonNode.Parse(motor.OyuncuJson(id));
        void Yukle()=>motor=DunyaMotoru.Olustur(mod,motor.DepoJson());
        DunyaSonucu Yap(int id,string k)
        {
            saat.Tohum++;
            var r=motor.Gonder(id,k,saat);
            Bekle(r.Tamam,k+" "+r.Kod+" "+r.Mesaj);
            return r;
        }
        JsonNode Menu(int id,string k)
        {
            var sorgu=ToplulukSorgusu.Oku(k);
            string veri=sorgu==null?"{}":Yap(id,sorgu).SonucJson;
            return JsonNode.Parse(motor.Menu(motor.OyuncuJson(id),k,saat.Simdi,veri));
        }
        void Ping(int id)=>Yap(id,"{\"type\":\"ping\"}");
        foreach(var k in new[]{"rapor:123:1:5\"","rapor:123:d:2:xyz","raporTur:-2:5:9","raporBirim:12:3:18","kanDavasi:2x"})
        {
            try { ToplulukSorgusu.Oku(k); throw new Exception("Geçersiz yol "+k); }
            catch(ArgumentException) {}
        }
        foreach(var x in new[]{new{name="Elara",race="sancak",cls="mage"},new{name="Işıkhan",race="ocak",cls="warrior"}})
        {
            var r=motor.HesapIslemi("local","char.create",JsonSerializer.Serialize(x),saat);
            Bekle(r.Tamam,"Karakter "+r.Kod);
            saat.Simdi+=60000;
        }
        for(int i=1;i<=2;i++) Yap(i,"{\"type\":\"tut.skip\"}");
        var depo=JsonNode.Parse(motor.DepoJson());
        depo["players"][0]["state"]["lvl"]=55;
        depo["players"][1]["state"]["lvl"]=12;
        motor.DepoYukle(depo.ToJsonString());
        for(int i=1;i<=2;i++){
            Bekle(Hedef(Bul(Menu(i,"posta"),"raporlar"))=="raporlar" && Var(Menu(i,"savunmalar"),"Henüz"),"Boş liste ve posta");
            Bekle(Hedef(Bul(Menu(i,"kariyer"),"raporlar"))=="raporlar" && Hedef(Bul(Menu(i,"kariyer"),"sezon"))=="sezon","Kariyer yolları");
            var meydan=Menu(i,"arena");
            Bekle(Hedef(Bul(meydan,"savunmalar"))=="savunmalar" && Var(meydan,"Henüz puan yok") &&
                Var(meydan,"Dün puan yazılmadı"),"İlk savunma ve günlük yarış");
            var savunma=Menu(i,Hedef(Bul(meydan,"savunmaBilgi")));
            Bekle(Var(savunma,"Savunma gücü "+meydan["hud"]["guc"]) && Var(savunma,i==1?"Elara":"Işıkhan") &&
                Var(savunma,"Can ") && Var(savunma,"Hız ") && !Var(savunma,"undefined") &&
                Hedef(Bul(savunma,"canta"))=="canta" && Hedef(Bul(savunma,"savunmalar"))=="savunmalar","Savunma özellikleri");
            var oduller=Menu(i,Hedef(Bul(meydan,"yarisOdul")));
            Bekle(Var(oduller,"Zafer · Yakut ×15 · Şan ×60") && Var(oduller,"Beraberlik · Yakut ×10 · Şan ×40") &&
                Var(oduller,"Yenilgi · Yakut ×5 · Şan ×20") && Hedef(Bul(oduller,"posta"))=="posta","Katılım ödülleri");
        }
        var dokum=new Dictionary<int,JsonNode>();
        bool Oyna(int id,string komut)
        {
            saat.Simdi+=1000;
            Yap(id,komut);
            var b=motor.SavasOku(id);
            var s=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=s.Baslat();
            int n=0;
            while(r.Bitti==null && n<120)
            {
                saat.Simdi+=2000;
                var h=s.OtoSecim();
                var cevap=Yap(id,motor.Hamle(b.Id,n++,h.BeceriId,h.HedefId));
                r=s.Ilerle(h.BeceriId,h.HedefId,motor.Nonce(cevap.SonucJson));
            }
            var son=Yap(id,JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()}));
            var sonuc=JsonNode.Parse(son.SonucJson);
            string kayit=motor.DepoJson();
            JsonNode Kart(string ek)=>JsonNode.Parse(motor.Menu(son.DurumJson,"savasOdulu",saat.Simdi,ek));
            var kart=Kart(son.SonucJson);
            dokum[id]=kart["dokum"];
            Bekle(dokum[id]!=null && dokum[id]["komut"]==null && kayit==motor.DepoJson(),"Döküm salt okunur");
            if(dokum.Count==1)
            {
                var ornek=sonuc.DeepClone();
                var rep=ornek["report"];
                var hamle=rep["log"].AsArray().First(e=>(string)e[0]=="s");
                rep["units"].AsArray().Single(u=>JsonNode.DeepEquals(u["id"],hamle[2]))["n"]="Sprint";
                foreach(var (kod,ad) in new[]{("w_k1","Vuruş"),("w_k2","Atılma"),("r_k2","Hızlı Koşu"),
                    ("p_k2","Çabukluk"),("m_k2","Atik Adım"),("w_basic","Temel saldırı"),
                    ("r_basic","Temel saldırı"),("p_basic","Temel saldırı"),("m_basic","Kıvılcım"),("x_hit","Saldırı")})
                {
                    hamle[3]=kod;
                    var satirlar=Kart(ornek.ToJsonString())["dokum"]["turlar"].AsArray();
                    Bekle(satirlar.Any(x=>((string)x).Contains("Sprint ("+ad+")")),"Oyuncu adı ve hamle "+kod);
                }
                Console.WriteLine("Döküm · oyuncu adı, beş aktif ve beş temel saldırı kimliği eşleşti");
            }
            foreach(string bozuk in new[]{"{}","{\"units\":[],\"log\":[]}","{\"units\":[null],\"log\":[]}"})
            {
                var eksik=sonuc.DeepClone();
                eksik["report"]=JsonNode.Parse(bozuk);
                var eksikKart=Kart(eksik.ToJsonString());
                Bekle(eksikKart["dokum"]==null && JsonNode.DeepEquals(eksikKart["satirlar"],kart["satirlar"]) &&
                    JsonNode.DeepEquals(eksikKart["puan"],kart["puan"]),"Eksik dökümde ödül ve puan");
            }
            Bekle(sonuc["vs"].ToString()==(3-id).ToString() && sonuc["report"]!=null && (bool?)sonuc["draw"]!=true,"İki karakter");
            Console.WriteLine($"Meydan · {id} saldırdı · {n} hamle · {r.Bitti}");
            return (bool)sonuc["win"];
        }
        // Karakterler farklı seviyelerde. İlk eşleşmeyi aynı dünyadaki yayınlanmış kayıttan seç.
        var sec=Yap(1,"{\"type\":\"feud.revenge\",\"id\":\"2\"}");
        var ilk=JsonNode.Parse(motor.Menu(sec.DurumJson,"arena",saat.Simdi,sec.SonucJson));
        Bekle(Oyna(1,Komut(ilk["rows"][1])),"İlk saldırı");
        Yukle();
        string Rapor(int id,bool sav,bool zafer)
        {
            var liste=Menu(id,sav?"savunmalar":"raporlar");
            string sonuc=sav?(zafer?"Savunman tuttu":"Savunman düştü"):zafer?"Zafer":"Yenilgi";
            Bekle(Var(liste,sonuc),"Başlık "+sonuc);
            var yol=Hedef(Bul(liste,"rapor:"));
            var oz=Menu(id,yol);
            Bekle(Var(oz,sonuc),"Taraf "+sonuc);
            var tur=Menu(id,Hedef(Bul(oz,"raporTur:")));
            Bekle(Var(tur,"Tur 1") && !Var(tur,"→") && Var(tur,sav?sonuc:zafer?"Zafer":"Savaş bitti"),"Tur kaydı "+sonuc);
            var birim=Menu(id,Hedef(Bul(oz,"raporBirim:")));
            Bekle(Satirlar(birim).Any(x=>Ad(x).StartsWith("Kalkan ") && Ad(x).Contains(" · Alt edilen ")),"Kalkan değeri");
            if(!sav)
            {
                Bekle(Satirlar(tur).Select(Ad).SequenceEqual(dokum[id]["turlar"].AsArray().Select(x=>(string)x)) &&
                    Satirlar(birim).Select(Ad).SequenceEqual(dokum[id]["birimler"].AsArray().Select(x=>(string)x)),
                    "Anlık döküm ve arşiv "+sonuc);
                Console.WriteLine("Savaş dökümü · "+sonuc+" · birimler ve tur metinleri arşivle eşleşti");
            }
            Bekle(Var(birim,"Sen ·") && Var(birim,"Rakip ·") && Var(birim,"Alınan"),"İki taraf");
            var yanlis=motor.Gonder(3-id,ToplulukSorgusu.Oku(yol),saat);
            Bekle(!yanlis.Tamam && yanlis.Kod=="no-report","Başkasının raporu");
            var parca=yol.Split(':');
            parca[1]=(long.Parse(parca[1])-1).ToString();
            Bekle(Var(Menu(id,string.Join(":",parca)),"kayıt değişti"),"Eski yuva");
            return yol;
        }
        string kendi=Rapor(1,false,true);
        string kayip=Rapor(2,true,false);
        var hedef=Hedef(Bul(Menu(2,kayip),"kanDavasi:"));
        Bekle(hedef=="kanDavasi:1" && Var(Menu(2,"kanDavasi:3"),"listesinde yok"),"Doğru saldıran");
        var davet=Komut(Satirlar(Menu(2,hedef))[1]);
        var ilkSaldiri=motor.DepoJson();
        var ilkAn=saat.Simdi;
        var hazir=Yap(2,davet);
        var rakip=JsonNode.Parse(motor.Menu(hazir.DurumJson,"arena",saat.Simdi,hazir.SonucJson));
        Bekle((int?)Oyuncu(2)["daily"]["arena"]==null || (int)Oyuncu(2)["daily"]["arena"]==0,"Başlamadan hak düşmedi");
        Bekle(!Oyna(2,Komut(rakip["rows"][1])),"Rövanş savunması");
        int Puan(int id)=>(int)Oyuncu(id)["arena"]["rating"];
        int once=Puan(1);
        Rapor(2,false,false);
        Rapor(1,true,true);
        Bekle(Puan(1)==once && Var(Menu(1,"arena"),"Savunma +3") && Puan(1)==once+3,"Savunma puanı");
        Yukle();
        Bekle(!Var(Menu(1,"arena"),"Savunma +") && Puan(1)==once+3 && !Var(Menu(2,"arena"),"Savunma +"),"Tek savunma puanı");
        Console.WriteLine("Rapor · iki bakış açısı, rövanş, yalıtım, eski yuva ve tek savunma puanı geçti");

        // Aynı kapanışta 9 ve 10 maç. Yüksek puan tek başına sezon ödülü sağlamaz.
        var sonGun=JsonNode.Parse(motor.DepoJson());
        for(int i=0;i<2;i++)
        {
            var a=sonGun["players"][i]["state"]["arena"];
            a["sw"]=7;
            a["sl"]=i==0?3:2;
            a["rating"]=i==0?1200:1350;
        }
        motor.DepoYukle(sonGun.ToJsonString());
        saat.Simdi=Kapanis-1;
        for(int i=1;i<=2;i++)
        {
            var giris=Menu(i,"arena");
            Bekle(Var(giris,"Bugün · Elentha 6 · Kragmir 0") && Var(giris,"Elentha önde") &&
                Var(giris,"Bugün 1 savaş") && !Var(Menu(i,"posta"),"Meydan günü"),"Saldırı ve savunma halk puanı");
            var sezon=Menu(i,Hedef(Bul(giris,"sezon")));
            Bekle((long)sezon["yenile"]==Kapanis && Var(sezon,i==1?"Ödül hakkı var":"1 maç kaldı"),"Kapanış öncesi");
            Bekle(Var(sezon,i==1?"başlangıç · 1080":"başlangıç · 1140") && Var(sezon,"00:00 TSİ"),"Puan tahmini ve saat");
            Bekle(!Var(Menu(i,"posta"),"Sezon 14 bitti"),"Erken ödeme");
        }
        var sira=Menu(1,"sezonSira");
        Bekle(Var(sira,"Elara (sen)") && !Var(sira,"Işıkhan"),"Sıralama koşulu");
        Bekle(Var(Menu(1,"sezonOdul"),"Altın · 150 Yakut") && Var(Menu(1,"sezonOdul"),"1. sıra · 500 Yakut"),"Ödül tablosu");
        saat.Simdi=Kapanis;
        Ping(2);
        Yukle();
        Ping(1);
        var gecmis=Menu(1,"sezonGecmis");
        Bekle(Var(gecmis,"Ödül postalandı") && Var(gecmis,"1200 puan · 1. sıra") && Puan(1)==1080,"Geçmiş ve puan");
        Bekle(Var(Menu(2,"sezonGecmis"),"Maç sayısı yetersiz") && !Var(Menu(2,"posta"),"Sezon 14 bitti"),"Dokuz maç");
        Bekle(Var(Menu(1,"sezonSon"),"Elara (sen)") && Var(Menu(1,"sezonSira"),"Sıralama kaydı yok"),"Yeni ve eski sıralama");
        var yeni=Menu(1,"sezon");
        Bekle(Var(yeni,"Pazartesi · 1064 puan") && Var(yeni,"Sezon sonunda 1041 puan") &&
            (long)yeni["yenile"]==Kapanis+7*86400000L && Puan(1)==1080,"Tahmin kayıt değiştirmedi");
        Bekle(Hedef(Bul(Menu(1,"sezon"),"unvan"))=="unvan" && Var(Menu(1,"unvan"),"Sezon Fatihi"),"Sezon unvanı");
        string al=Komut(Satirlar(Menu(1,Hedef(Bul(gecmis,"posta")))).Single(x=>Ad(x).StartsWith("Sezon 14 bitti")));
        var evvel=Oyuncu(1);
        Yap(1,al);
        Yukle();
        Ping(1);
        var sonra=Oyuncu(1);
        Bekle((int)sonra["yakut"]==(int)evvel["yakut"]+650 &&
            (int)sonra["stones"][2]==(int)evvel["stones"][2]+2,"Lig ve sıra toplamı");
        foreach(string tur in new[]{"kor","simsek","ayaz"})
            Bekle((int)sonra["shards"][tur]==((int?)evvel["shards"][tur]??0)+28,"Parça "+tur);
        var tekrar=motor.Gonder(1,al,saat);
        Bekle(!tekrar.Tamam && tekrar.Kod=="no-mail" && !Var(Menu(1,"posta"),"Sezon 14 bitti") &&
            (int)Oyuncu(1)["yakut"]==(int)sonra["yakut"] && Oyuncu(1)["arena"]["hist"].AsArray().Count==1,"Tek teslim");
        Console.WriteLine("Sezon · 9/10 maç, ilk sıra, tek posta, 650 Yakut, 3 × 28 parça, 2 taş ve unvan geçti");
        for(int i=1;i<=2;i++)
        {
            var gun=Menu(i,"arena");
            Bekle(Var(gun,"Dün · Elentha 6 · Kragmir 0") && Var(gun,"Elentha kazandı") &&
                Var(gun,"Bugün · Elentha 0 · Kragmir 0") && Var(gun,"Katılmak için"),"Dünkü yarış ve bugün");
            var posta=Menu(i,"posta");
            var hak=Komut(Satirlar(posta).Single(x=>Ad(x).StartsWith("Meydan günü")));
            var bakiye=Oyuncu(i);
            Yap(i,hak);
            Yukle();
            Ping(i);
            var ret=motor.Gonder(i,hak,saat);
            var guncel=Oyuncu(i);
            Bekle(!ret.Tamam && ret.Kod=="no-mail" && !Var(Menu(i,"posta"),"Meydan günü") &&
                (int)guncel["yakut"]==(int)bakiye["yakut"]+(i==1?15:5) &&
                (int)guncel["san"]==(int)bakiye["san"]+(i==1?60:20),"Tek yarış postası "+i);
        }
        Console.WriteLine("Halk yarışı · Elentha 6, Kragmir 0, iki ayrı katılım postası, gece devri ve tek teslim geçti");
        saat.Simdi=long.Parse(kendi.Split(':')[1])+7*86400000L;
        Bekle(Var(Menu(1,"raporlar"),"Zafer") && Var(Menu(1,kendi),"Zafer"),"Yedi gün sınırı");
        saat.Simdi++;
        Bekle(Var(Menu(1,"raporlar"),"Henüz") && Var(Menu(1,kendi),"kayıt değişti"),"Süresi geçen rapor");
        Console.WriteLine("Rapor · 7 gün ve 1 ms sonrası geçti");

        // İlk saldırıdan sonraki geçici kopyada güç dengesini tersine çevir.
        // Puan ve postalar yine savaş sonuçları ve gün devriyle üretilir.
        var denge=JsonNode.Parse(ilkSaldiri);
        denge["players"][0]["state"]["lvl"]=12;
        denge["players"][1]["state"]["lvl"]=55;
        motor.DepoYukle(denge.ToJsonString());
        saat.Simdi=ilkAn+1000;
        Menu(1,"arena");
        Menu(2,"arena");
        var secilen=Yap(2,davet);
        var mac=JsonNode.Parse(motor.Menu(secilen.DurumJson,"arena",saat.Simdi,secilen.SonucJson));
        Bekle(Oyna(2,Komut(mac["rows"][1])),"Kragmir rövanşı");
        var esit=Menu(2,"arena");
        Bekle(Var(esit,"Bugün · Elentha 3 · Kragmir 3") && Var(esit,"Puanlar eşit"),"Eşit puan");
        saat.Simdi=Kapanis;
        for(int i=1;i<=2;i++)
        {
            Ping(i);
            Bekle(Var(Menu(i,"arena"),"Dün berabere bitti"),"Dünkü beraberlik");
            var hak=Komut(Satirlar(Menu(i,"posta")).Single(x=>Ad(x).StartsWith("Meydan günü berabere")));
            var bas=Oyuncu(i);
            Yap(i,hak);
            var bit=Oyuncu(i);
            Bekle((int)bit["yakut"]==(int)bas["yakut"]+10 && (int)bit["san"]==(int)bas["san"]+40,"Berabere ödemesi");
        }
        Console.WriteLine("Halk yarışı · 3–3, iki halkta 10 Yakut ve 40 Şan geçti");
    }
}
