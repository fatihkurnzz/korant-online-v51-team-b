using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class KlanYetkiTest
{
    static void Bekle(bool ok,string konu)
    {
        if(!ok) throw new Exception("T24 · "+konu);
    }
    static string Ad(JsonNode x)=>(string)x["ad"];
    static string Komut(JsonNode x)=>(string)x["komut"];
    static string Hedef(JsonNode x)=>(string)x["hedef"];
    static JsonNode Islem(JsonArray rows,string tip,string rutbe=null)=>
        rows.Single(x=>Komut(x)!="" && (string)JsonNode.Parse(Komut(x))["type"]==tip &&
            (rutbe==null || (string)JsonNode.Parse(Komut(x))["rank"]==rutbe));
    static bool Var(JsonArray rows,string s)=>rows.Any(x=>Ad(x).Contains(s));
    static bool Yol(JsonArray rows,string s)=>rows.Any(x=>Hedef(x)==s);
    static string Onay(JsonNode satir)
    {
        string k=Komut(satir);
        Bekle(k.Length>0 && !string.IsNullOrEmpty((string)satir["uyari"]),"Onay metni "+k);
        var bekle=new TekOnay<string>();
        bekle.Ac(k);
        bekle.Vazgec();
        Bekle(bekle.Al()==null,"Vazgeçme");
        bekle.Ac(k);
        Bekle(bekle.Al()==k && bekle.Al()==null,"Tek onay");
        return k;
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(var k in new[]{"k_uye:","k_uye:1:3","k_uye:b2\"","k_uye:bot:123:4:5\n","klanKart:a\"","klanKart:../x"})
        {
            try { ToplulukSorgusu.Oku(k); throw new Exception("Geçersiz üye yolu "+k); }
            catch(ArgumentException) {}
        }
        foreach(var (yol,metin) in new[]{("yaz:klanDuyuru","1\n2\n3\n4\n5\n6\n7"),("yaz:klanTanitim",new string('a',401)),
            ("yaz:klanGuc","-1"),("yaz:klanGuc","100000000"),("yaz:klanGuc","10.5")})
        {
            try { ToplulukSorgusu.KlanAyari(yol,metin); throw new Exception("Geçersiz ayar "+yol); }
            catch(ArgumentException) {}
        }
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }

    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var zaman=new DunyaOrtami { Botlar=false,Simdi=1800000000000,Tohum=75 };
        var adlar=new[]{"Elara","Doruk","Asena"};
        JsonNode Durum(int id)=>JsonNode.Parse(m.OyuncuJson(id));
        JsonNode Yap(int id,string k,string ret=null)
        {
            zaman.Simdi+=6100;
            zaman.Tohum++;
            var r=m.Gonder(id,k,zaman);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret,id+" "+k+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        void Yukle()=>m=DunyaMotoru.Olustur(mod,m.DepoJson());
        string Ping(int id,string k)
        {
            Yap(id,"{\"type\":\"ping\"}");
            return ToplulukSorgusu.KlanYolu(k,Durum(id)["clan"]!=null);
        }
        JsonArray Ac(int id,string k)
        {
            string yol=Ping(id,k);
            var sorgu=ToplulukSorgusu.Oku(yol);
            var veri=sorgu==null?null:Yap(id,sorgu);
            var menu=m.Menu(m.OyuncuJson(id),yol,zaman.Simdi,veri?.ToJsonString()??"{}");
            Bekle(!menu.Contains("undefined") && !menu.Contains("NaN"),yol+" eksik alan");
            var pano=JsonNode.Parse(menu);
            if(yol is "k_avSec" or "k_avSira" or "k_avSon")
                Bekle((long)pano["yenile"]==(zaman.Simdi+10800000)/86400000*86400000+75600000,"Av gün sınırı");
            return pano["rows"].AsArray();
        }
        string Al(int id,string k,string tip,string rutbe=null)=>Onay(Islem(Ac(id,k),tip,rutbe));
        string Rutbe(int id,int hedef,string ad)=>Al(id,"k_uye:"+hedef,"clan.rank",ad);
        string Ayar(int id,string sayfa,string hedef,string metin)
        {
            var yol=Hedef(Ac(id,sayfa).Single(x=>Hedef(x)==hedef));
            var ayar=ToplulukSorgusu.KlanAyari(yol,metin);
            var json=JsonSerializer.Serialize(ayar.veri,new JsonSerializerOptions {IncludeFields=true});
            Bekle(JsonNode.Parse(json).AsObject().Count==2 && ayar.onay.Length>0,"Tek alan ve açık onay");
            return json;
        }
        for(int i=1;i<=3;i++)
        {
            zaman.Simdi+=60000;
            var yeni=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name=adlar[i-1],race=halk,cls=i==2?"mage":"warrior"}),zaman);
            Bekle(yeni.Tamam,"Karakter "+yeni.Kod);
            Yap(i,"{\"type\":\"tut.skip\"}");
        }
        // Seviye ve Akçe test kopyasında hazırlanır. Üyelik ve tüm yetkiler dispatch üzerinden değişir.
        var depo=JsonNode.Parse(m.DepoJson());
        foreach(var x in depo["players"].AsArray())
        {
            x["state"]["lvl"]=25;
            x["state"]["akce"]=15000;
        }
        m.DepoYukle(depo.ToJsonString());
        var kur=Yap(1,"{\"type\":\"clan.create\",\"name\":\"Ay Işığı\"}");
        string klan=(string)kur["id"];
        var kurulusAni=zaman.Simdi;
        string acikKlan=m.DepoJson();
        var hq=Ac(1,"k_hq");
        Bekle(Yol(hq,"k_yonetim") && Yol(hq,"k_basvuru"),"Reis yolları");
        foreach(string k in new[]{"k_bagis","k_gunluk","k_seviye"})
            Bekle(Yol(hq,k) && Ping(2,k)=="klan","Klan içi yol "+k);
        Bekle(Var(Ac(1,"k_bagis"),"Henüz bağış yok") && Yol(Ac(1,"k_hazine"),"k_bagis"),"Boş bağış sırası");
        var kurulus=Ac(1,"k_gunluk").Single();
        var saat=DateTimeOffset.FromUnixTimeMilliseconds(kurulusAni).ToOffset(TimeSpan.FromHours(3));
        Bekle(Ad(kurulus)=="Elara klanı kurdu." && (string)kurulus["etiket"]==saat.ToString("dd.MM · HH:mm"),"Günlük saati");
        var haklar=Ac(1,"k_seviye");
        Bekle(haklar.Count(x=>(string)x["etiket"]=="Şu an")==1 && haklar.Count(x=>(string)x["etiket"]=="Kilitli")==9 &&
            Var(haklar,"Sv. 4 · Azgın Av") && Var(haklar,"Sv. 8 · Kudurmuş Av") &&
            Var(haklar,"Sv. 5 · Dükkân · Uğur Muskası") && Var(haklar,"Sv. 10 · Yer süpüren pelerin"),"Ayrıcalıklar");
        string kart="klanKart:"+klan;
        Bekle(Yol(Ac(2,"klan"),kart) && Var(Ac(2,kart),"Elara"),"Klan kartı");
        var arama=new KlanArama();
        void Liste(int id)=>arama.Liste=Yap(id,ToplulukSorgusu.Oku("klan")).ToJsonString();
        JsonArray Suz(int id)
        {
            string veri=JsonSerializer.Serialize(arama.Veri(),new JsonSerializerOptions{IncludeFields=true});
            var menu=m.Menu(m.OyuncuJson(id),"klan",zaman.Simdi,veri);
            return JsonNode.Parse(menu)["rows"].AsArray();
        }
        Liste(2);
        var filtreOncesi=m.DepoJson();
        arama.Ara("  AY IŞIĞI  ");
        Bekle(Yol(Suz(2),kart) && Yol(Suz(2),"klanTemizle") && Var(Suz(2),"1 sonuç"),"Türkçe büyük harf");
        arama.Ara("ışığı");
        Bekle(Yol(Suz(2),kart),"Noktasız ı");
        arama.Ara("IS\u0327IG\u0306I");
        Bekle(Yol(Suz(2),kart),"Ayrı Unicode işaretleriyle Ş ve Ğ");
        arama.Ara("İŞİĞİ");
        Bekle(!Yol(Suz(2),kart) && Var(Suz(2),"0 sonuç"),"İ ile I ayrımı");
        arama.Ara("ış");
        arama.Degistir();
        Bekle(!Yol(Suz(2),kart) && Var(Suz(2),"Bekleyen başvurun"),"Başvurular görünümü");
        arama.Ara("clan.join");
        Bekle(Suz(2).All(x=>Komut(x)==""),"Arama komut üretmez");
        arama.Degistir();
        Bekle(arama.Veri().ara=="ış" && Yol(Suz(2),kart) && filtreOncesi==m.DepoJson(),"Görünüm dönüşü ve salt okuma");
        arama.Kapat();
        Bekle(arama.Liste==null && arama.Veri().ara=="" && !arama.Veri().basvuru,"Arama kapanışı");
        var duyuru=Ayar(1,"k_duyuru","yaz:klanDuyuru","Oba Avı\r\nİkinci satır");
        Yap(1,duyuru);
        Yap(1,Ayar(1,"k_tanitim","yaz:klanTanitim","Ay ışığında buluşalım"));
        Yap(1,Ayar(1,"k_yonetim","yaz:klanGuc","99999999"));
        Yukle();
        var dis=Ac(2,kart);
        Bekle(Var(dis,"Ay ışığında") && !Var(dis,"Oba Avı") && !Var(dis,"İkinci satır") &&
            dis.All(x=>Komut(x)=="") && Var(dis,"99999999"),"Duyuru gizliliği ve asgari güç");
        Bekle((string)Ac(1,"k_duyuru").First()["uyari"]=="Oba Avı\nİkinci satır","Mevcut metin korunur");
        Yap(1,Ayar(1,"k_yonetim","yaz:klanGuc","0"));
        Yap(1,Al(1,"k_yonetim","clan.settings"));
        var basvur=Al(2,"klan","clan.apply");
        Bekle(Al(2,kart,"clan.apply")==basvur,"Karttan başvuru");
        Yap(2,basvur);
        Yap(2,basvur,"applied");
        Liste(2);
        arama.Degistir();
        arama.Ara("ış");
        Bekle(Yol(Suz(2),kart) && Komut(Islem(Suz(2),"clan.unapply"))==Al(2,"klan","clan.unapply"),"Bekleyen başvuru filtresi");
        Yap(2,Al(2,"klan","clan.unapply"));
        Bekle(Var(Ac(1,"k_basvuru"),"Bekleyen başvuru yok"),"Başvuruyu geri çek");
        Yap(2,basvur);
        Yap(1,Al(1,"k_basvuru","clan.reject"));
        Bekle(Al(2,"klan","clan.apply")==basvur,"Ret sonrası yeni başvuru");
        Yap(2,basvur);
        var kabul=Al(1,"k_basvuru","clan.accept");
        Yap(1,kabul);
        Yap(1,kabul,"no-apply");
        Yukle();
        Bekle(Ping(2,"klan")=="k_hq" && (string)Durum(2)["clan"]==klan,"Kabul sonrası karargâh");
        var notlar=Ac(2,"k_duyuru");
        Bekle(Var(notlar,"Oba Avı") && !Yol(notlar,"yaz:klanDuyuru"),"Üye yalnız okur");
        Yap(2,duyuru,"no-perm");
        Bekle(!Yol(Ac(2,"k_hq"),"k_basvuru") && Var(Ac(2,"k_basvuru"),"yetkin yok"),"Üye kısıtı");
        Bekle(Yol(Ac(1,"uyeler"),"k_uye:2") && Ac(2,"k_uye:1").All(x=>Komut(x)==""),"Reise işlem yok");
        var kidem=Rutbe(1,2,"kidemli");
        Yap(2,kidem,"no-perm");
        Yap(1,kidem);
        var davet=Al(2,"kart:3","clan.invite");
        Yap(2,davet);
        long davetAni=zaman.Simdi;
        string davetKopyasi=m.DepoJson();
        Yap(2,davet,"invited");
        Liste(3);
        arama.Ara("yok");
        Bekle(!Yol(Suz(3),kart) && Suz(3).All(x=>Komut(x)==""),"Davet filtrelendi");
        arama.Ara("");
        var gelen=Suz(3);
        Bekle(gelen.Count(x=>Hedef(x)==kart)==1 && Var(gelen,"1 sonuç") && !Yol(gelen,"klanTemizle") &&
            Islem(gelen,"clan.decline")!=null && Islem(gelen,"clan.join")!=null,"Temizleme ve tek davet kartı");
        arama.Kapat();
        Yap(3,Al(3,"klan","clan.decline"));
        Yap(3,Al(3,"klan","clan.apply"));
        var onay=Al(2,"k_basvuru","clan.accept");
        Yap(1,Rutbe(1,2,"uye"));
        Yap(2,onay,"no-perm");
        Bekle(Var(Ac(1,"k_basvuru"),"Asena") && Durum(3)["clan"]==null,"Düşen yetki eski onayı geçersiz kıldı");
        Yap(3,Al(3,"klan","clan.unapply"));
        Yap(1,Al(1,"kart:3","clan.invite"));
        var katil=Al(3,"klan","clan.join");
        Yap(3,katil);
        Yap(3,katil,"in-clan");
        foreach(int id in new[]{2,3})
        {
            Yap(id,Onay(Ac(id,"k_hazine").Single(x=>Ad(x).StartsWith("1000 Akçe ·"))));
            Bekle((int)Durum(id)["nisan"]==10,"Bağış nişanı");
        }
        var siralama=Ac(3,"k_bagis");
        Bekle(siralama.Count==2 && Ad(siralama[0])=="1. Doruk · 1000 Akçe" && (string)siralama[1]["etiket"]=="Sen","Eşit bağış sırası");
        // Büyük liste yalnız menü girdisidir. Klan belgesindeki üyelikler değişmez.
        var uzunListe=JsonSerializer.Serialize(new{clan=new{members=Enumerable.Range(0,13)
            .Select(i=>new{name="Bağışçı "+i,don=i*1000,me=i==11})}});
        var ilkOn=JsonNode.Parse(m.Menu(m.OyuncuJson(3),"k_bagis",zaman.Simdi,uzunListe))["rows"].AsArray();
        Bekle(ilkOn.Count==10 && Ad(ilkOn[0])=="1. Bağışçı 12 · 12000 Akçe" &&
            (string)ilkOn[1]["etiket"]=="Sen" && Ad(ilkOn[9])=="10. Bağışçı 3 · 3000 Akçe","İlk on bağışçı");
        var gunluk=Ac(1,"k_gunluk");
        Bekle(Ad(gunluk[0])=="Asena 1000 Akçe bağışladı." && Var(gunluk,"rütbesini değiştirdi") &&
            Var(gunluk,"Onaylayan · Elara"),"Klan günlüğü olay sırası");
        Console.WriteLine("Klan listesi · "+halk+" · Türkçe arama, temizleme, davet, başvuru, günlük, ayrıcalıklar ve bağış sırası geçti");
        Yap(1,Rutbe(1,2,"yardimci"));
        Yap(2,Ayar(2,"k_tanitim","yaz:klanTanitim",""));
        Bekle(Var(Ac(1,"k_tanitim"),"Henüz metin yok") && Var(Ac(1,"k_duyuru"),"İkinci satır"),"Yalnız tanıtım silindi");
        string uzun=new string('W',200)+new string('ş',200);
        Yap(2,Ayar(2,"k_duyuru","yaz:klanDuyuru",uzun));
        var satirlar=Ac(3,"k_duyuru");
        Bekle(satirlar.All(x=>Ad(x).Length<=26) && string.Concat(satirlar.Select(Ad))==uzun,"400 karakter kayıpsız okuma");
        Bekle(Yol(Ac(3,"k_sancak"),"k_duyuru"),"Sancakta uzun duyuru bağlantısı");
        Console.WriteLine("Klan · "+halk+" · üye duyurusu, tanıtım, 400 karakter ve güç eşiği geçti");
        Bekle(Var(Ac(2,"k_yetki"),"Üye çıkarma"),"Yardımcı yetki özeti");
        Yap(2,Rutbe(2,3,"kidemli"));
        Yap(2,"{\"type\":\"clan.rank\",\"id\":3,\"rank\":\"yardimci\"}","no-perm");
        var cikar=Al(2,"k_uye:3","clan.kick");
        var devir=Al(1,"k_uye:2","clan.transfer");
        Yap(2,devir,"no-perm");
        Yap(1,devir);
        Yukle();
        Yap(1,devir,"no-perm");
        Bekle(Var(Ac(2,"k_hq"),"yönetimi · Reis") && Var(Ac(1,"k_hq"),"yönetimi · Yardımcı"),"Reis devri");
        Yap(2,cikar);
        Yap(2,cikar,"no-member");
        Bekle(Ping(3,"k_hq")=="klan" && !Yol(Ac(2,"uyeler"),"k_uye:3"),"Üye çıkarma");
        Yap(2,Al(2,"k_yonetim","clan.leave"));
        Yukle();
        foreach(int id in new[]{2,3})
        {
            var ayrilan=Durum(id);
            Bekle(ayrilan["clan"]==null && ayrilan["clanTag"]==null &&
                (int)ayrilan["nisan"]==10 && (int)ayrilan["akce"]==14000,"Ayrılan üyenin hakları");
        }
        Bekle(Var(Ac(1,"k_hq"),"yönetimi · Reis"),"Otomatik devir");
        var son=Islem(Ac(1,"k_yonetim"),"clan.leave");
        Bekle(((string)son["uyari"]).Contains("Klan dağılır") && ((string)son["uyari"]).Contains("Nişanların sende kalır"),"Son üye uyarısı");
        Yap(1,Onay(son));
        Yukle();
        Bekle(!Var(Ac(1,"klan"),"Ay Işığı") && (int)Durum(1)["akce"]==10000,"Dağılma ve kuruluş ücreti");
        Console.WriteLine("Klan · "+halk+" · başvuru, davet, yetki kaybı, devir, çıkarma ve son üye geçti");

        m.DepoYukle(davetKopyasi);
        long bitis=davetAni+3*86400000L;
        // Ac, birer ping ve arama komutu gönderiyor.
        zaman.Simdi=bitis-12201;
        var eskiDavet=Al(3,"klan","clan.join");
        Bekle(zaman.Simdi==bitis-1,"Davetin son milisaniyesi");
        zaman.Simdi=bitis;
        var red=m.Gonder(3,eskiDavet,zaman);
        Bekle(!red.Tamam && red.Kod=="clan-closed" && Durum(3)["clan"]==null,"Süresi biten davet");
        Bekle(Al(3,"klan","clan.apply")==basvur,"Süre sonrası başvuru");

        m.DepoYukle(acikKlan);
        Yap(2,Al(2,"klan","clan.join"));
        Bekle(Yol(Ac(1,"k_hq"),"k_tesis") && Var(Ac(1,"k_tesis"),"Hazine · 0 Akçe"),"Tesis yolu");
        var yetersiz=Ac(1,"k_tesis");
        Bekle(yetersiz.Count(x=>(string)x["etiket"]=="Akçe eksik" && Komut(x)=="")==5,"Beş tesisin hazine sınırı");
        Yap(1,"{\"type\":\"clan.hqup\",\"id\":\"demirhane\"}","no-treasury");
        foreach(int id in new[]{1,2,1,2})
            Yap(id,Onay(Ac(id,"k_hazine").Single(x=>Ad(x).StartsWith("5000 Akçe ·"))));
        var kasa=m.DepoJson();
        var an=zaman.Simdi;
        int Ucret()
        {
            var satir=JsonNode.Parse(m.Menu(m.OyuncuJson(2),"anvil",zaman.Simdi))["rows"][0];
            return int.Parse(((string)satir["ors"]["ozet"]).Split('\n')[1].Split(' ')[0]);
        }
        var fiyat=Ucret();
        foreach(var (tesis,bedel) in new[]{("talim",15000),("demirhane",12000),("ambar",12000),("gozcu",15000),("sancak",20000)})
        {
            m.DepoYukle(kasa);
            zaman.Simdi=an;
            var sec=Ac(1,"k_tesis").Single(x=>Komut(x)!="" && (string)JsonNode.Parse(Komut(x))["id"]==tesis);
            var baslat=Onay(sec);
            Bekle(((string)sec["uyari"]).Contains(bedel+" Akçe") && Ad(sec).Contains("10 dk"),"Tutar ve süre "+tesis);
            Bekle(Ac(2,"k_tesis").All(x=>Komut(x)==""),"Üye tesis yükseltemez");
            Yap(2,baslat,"no-perm");
            var sonuc=Yap(1,baslat);
            long bitti=(long)sonuc["end"];
            Bekle(bitti==zaman.Simdi+600000 && (int)sonuc["tre"]==20000-bedel,"Hazine ve yapım süresi");
            Yap(1,baslat,"hq-busy");
            Yukle();
            zaman.Simdi=bitti-6101;
            var veri=Yap(2,ToplulukSorgusu.Oku("k_tesis"));
            var pano=JsonNode.Parse(m.Menu(m.OyuncuJson(2),"k_tesis",zaman.Simdi,veri.ToJsonString()));
            Bekle(zaman.Simdi==bitti-1 && (long)pano["yenile"]==bitti && (string)pano["sayac"]=="Yapım" &&
                (int)veri["clan"]["hq"]["tre"]==20000-bedel && Ucret()==fiyat,"Süre dolmadan bonus yok");
            zaman.Simdi=bitti;
            var tamam=m.Gonder(2,"{\"type\":\"ping\"}",zaman);
            Bekle(tamam.Tamam && (int)Durum(2)["clanTag"]["f"][tesis]==1,"Üyeye zamanında yansıdı "+tesis);
            var yeniFiyat=Ucret();
            Bekle(tesis=="demirhane"?yeniFiyat<fiyat:yeniFiyat==fiyat,"Demirhane etkisi "+tesis+" "+fiyat+" / "+yeniFiyat);
            if(tesis=="demirhane"){
                var satir=JsonNode.Parse(m.Menu(m.OyuncuJson(2),"anvil",zaman.Simdi))["rows"][0];
                int para=(int)Durum(2)["akce"];
                Yap(2,Komut(satir));
                Bekle((int)Durum(2)["akce"]==para-yeniFiyat,"Örs gerçek bedeli");
            }
            Yap(1,baslat,"hq-cap");
            Bekle(Var(Ac(1,"k_tesis"),"Hazine · "+(20000-bedel)+" Akçe"),"Tek ödeme "+tesis);
        }
        Console.WriteLine($"Karargâh · {halk} · 5 tesis, 599999/600000 ms, tek hazine ödemesi ve Örs indirimi geçti");

        m.DepoYukle(acikKlan);
        zaman.Botlar=true;
        var botYol=Hedef(Ac(1,"uyeler").First(x=>Hedef(x).StartsWith("k_uye:b")));
        var bot=Ac(1,botYol);
        Bekle(!bot.Any(x=>Komut(x).Contains("clan.transfer")) && !bot.Any(x=>Hedef(x).StartsWith("kart:")),"Yapay üyeye devir yolu yok");
        Yap(1,JsonSerializer.Serialize(new{type="clan.transfer",id=botYol.Substring(6)}),"bad-target");
        Yap(1,Onay(Islem(bot,"clan.rank","yardimci")));
        var diger=Hedef(Ac(1,"uyeler").First(x=>Hedef(x).StartsWith("k_uye:b") && Hedef(x)!=botYol));
        Yap(1,Al(1,diger,"clan.rank","yardimci"));
        var ucuncu=Hedef(Ac(1,"uyeler").First(x=>Hedef(x).StartsWith("k_uye:b") && Hedef(x)!=botYol && Hedef(x)!=diger));
        Bekle(Ac(1,ucuncu).Any(x=>Ad(x).Contains("Yardımcı") && (string)x["etiket"]=="Dolu" && Komut(x)==""),"Rütbe kotası");
        Yap(1,JsonSerializer.Serialize(new{type="clan.rank",id=ucuncu.Substring(6),rank="yardimci"}),"rank-full");
        Console.WriteLine("Klan · "+halk+" · 3 gün sınırı, yapay üye, devir yasağı ve yardımcı kotası geçti");

        long Avlan(JsonArray av,int kademe,int id=2)
        {
            Yap(id,Onay(av.Single(x=>Komut(x).Contains("clanboss"))));
            Bekle((int)Durum(id)["battle"]["opts"]["diff"]==kademe,"Savaşa taşınan av kademesi");
            var b=m.SavasOku(id);
            var motor=SavasMotoru.Olustur(mod,b.Kurulum);
            var adim=motor.Baslat();
            for(int i=0;adim.Bitti==null && i<200;i++)
            {
                var sec=motor.OtoSecim();
                var yanit=Yap(id,m.Hamle(b.Id,i,sec.BeceriId,sec.HedefId));
                adim=motor.Ilerle(sec.BeceriId,sec.HedefId,m.Nonce(yanit.ToJsonString()));
            }
            Bekle(adim.Bitti!=null,"Tepegöz savaşı");
            var rapor=Yap(id,JsonSerializer.Serialize(new{type="battle.finish",id=b.Id,actions=Array.Empty<int>()}));
            Bekle((long)rapor["damage"]>0,"Av hasarı");
            return (long)rapor["damage"];
        }
        // Sandık eşiğini klanın kendi yapay üyeleri geçsin. Oyuncu hasarını gerçek av yazar.
        foreach(int gun in new[]{0,1})
        {
            m.DepoYukle(acikKlan);
            zaman.Simdi=1800000000000L+gun*86400000L+9*3600000L;
            for(int i=0;i<6;i++) Ac(1,"k_av");
            Yap(2,Onay(Ac(2,"klan").Single(x=>Ad(x).Contains("Ay Işığı") && Komut(x).Contains("clan.join"))));
            var av=Ac(2,"k_av");
            const string al="{\"type\":\"clan.claim\"}";
            Bekle(Var(av,"1. sandık") && Var(av,"4. sandık"),"Av sandık listesi");
            if(gun==1)
            {
                Bekle(Var(av,"bugün hasar") && av.Any(x=>(string)x["etiket"]=="Hasar ver") &&
                    av.All(x=>Komut(x)!=al),"Eşiğe ulaşmış sandıkta yeni üye kilidi");
                Yap(2,al,"too-new");
                Avlan(av,0);
                Yukle();
                av=Ac(2,"k_av");
                Bekle(!Var(av,"bugün hasar") && av.All(x=>!Komut(x).Contains("clanboss")),"Av hakkı ve katkı");
            }
            var sandik=Yap(2,Komut(Islem(av,"clan.claim")));
            int alinan=(int)sandik["tier"];
            Bekle(alinan>0 && sandik["loot"].AsArray().Count>0,"Sandık ve ganimet");
            Yukle();
            av=Ac(2,"k_av");
            Bekle(av.Count(x=>(string)x["etiket"]=="Alındı")==alinan && av.All(x=>Komut(x)!=al),"Sandık kayıt dönüşü");
            Yap(2,al,"not-done");
        }
        Console.WriteLine("Oba Avı · "+halk+" · kuruluş günü, yeni üye, hasar, sandık ve ikinci ödeme engeli geçti");

        // Yalnız klan seviyesi hazırlanır. Hasar, rütbe, sıralama ve posta ortak motorla ilerler.
        zaman.Botlar=false;
        zaman.Simdi=an;
        m.DepoYukle(acikKlan);
        Yap(2,Al(2,"klan","clan.join"));
        var ikiUye=m.DepoJson();
        void Seviye(int n)
        {
            var d=JsonNode.Parse(ikiUye);
            var belge=d["docs"].AsArray().Single(x=>(string)x[0]=="clan")[1].AsArray().Single(x=>(string)x["id"]==klan);
            var kayit=JsonNode.Parse((string)belge["json"]);
            kayit["lvl"]=n;
            belge["json"]=kayit.ToJsonString();
            m.DepoYukle(d.ToJsonString());
            zaman.Simdi=an;
        }
        string AvSec(int id,int zorluk)=>Onay(Ac(id,"k_avSec").Single(x=>Komut(x)!="" && (int)JsonNode.Parse(Komut(x))["diff"]==zorluk));
        Seviye(3);
        Bekle(Ac(1,"k_avSec").All(x=>Komut(x)==""),"Av seviye sınırı");
        Yap(1,"{\"type\":\"clan.hunt\",\"diff\":1}","locked");
        Seviye(4);
        Bekle(Ac(1,"k_avSec").Count(x=>Komut(x)!="")==1,"Azgın Av eşiği");
        var azgin=AvSec(1,1);
        Yap(2,azgin,"no-perm");
        Yap(1,Rutbe(1,2,"kidemli"));
        Bekle(Yol(Ac(2,"sosyal"),"k_avSec"),"Kıdemli hızlı yolu");
        Yap(2,AvSec(2,1));
        Yap(1,azgin,"hunt-started");
        Yukle();
        Bekle(Var(Ac(1,"k_avSec"),"Başlatan Doruk"),"Başlatan ve kayıt");
        var ilkAv=Ac(2,"k_av");
        Bekle(Yol(ilkAv,"k_avSira") && Yol(ilkAv,"k_avSec") && Var(ilkAv,"Azgın Av"),"Av yolları");
        long hasar=Avlan(ilkAv,1);
        var sira=Ac(2,"k_avSira");
        Bekle(Var(sira,"1. Doruk · "+hasar+" hasar") && Var(sira,"10 nişan") && Yol(sira,"posta"),"Tek katılımcı ödülü");
        bool AvPostasi(JsonNode x)=>Ad(x).Contains("Oba Avı sıralaması");
        long gece=(zaman.Simdi+10800000)/86400000*86400000+75600000;
        zaman.Simdi=gece-12201;
        Bekle(!Ac(2,"posta").Any(AvPostasi) && zaman.Simdi==gece-1,"Erken sıralama postası");
        zaman.Simdi=gece;
        Bekle(m.Gonder(2,"{\"type\":\"ping\"}",zaman).Tamam,"Gün dönüşü");
        Yukle();
        sira=Ac(2,"k_avSira");
        Bekle(Var(sira,"Bugün · 0 katılımcı") && Yol(sira,"k_avSon"),"Av gün değişimi");
        var oncekiAv=Ac(2,"k_avSon");
        Bekle(Var(oncekiAv,"Önceki av · "+hasar) && Var(oncekiAv,"1. Doruk"),"Önceki av");
        Bekle(Var(Ac(1,"k_av"),"Olağan Av") && !Ac(1,"posta").Any(AvPostasi),"Günlük kademe ve katılmayan üye");
        var mektup=Komut(Ac(2,"posta").Single(AvPostasi));
        int nisan=(int)Durum(2)["nisan"];
        Yap(2,mektup);
        Yukle();
        Yap(2,mektup,"no-mail");
        Bekle((int)Durum(2)["nisan"]==nisan+10 && !Ac(2,"posta").Any(AvPostasi),"Ödül bir kez");
        Seviye(8);
        zaman.Botlar=true;
        Bekle(Yol(Ac(1,"sosyal"),"k_avSec") && !Yol(Ac(2,"sosyal"),"k_avSec"),"Yapay üyeler açıkken ilk seçim");
        var kudurmus=AvSec(1,2);
        Yap(1,kudurmus);
        Yukle();
        Avlan(Ac(2,"k_av"),2);
        // Reis her sorguda bir yapay üye daha alır. 5 ve 8 saldıran sınırlarında ödül değişir.
        for(int kisi=2;kisi<=7;kisi++)
        {
            sira=Ac(1,"k_avSira");
            Bekle(Var(sira,"Bugün · "+kisi+" katılımcı"),"Hasar sırası "+kisi);
            Bekle(sira.Count(x=>Ad(x).StartsWith("10 nişan ·"))==(kisi<5?kisi:kisi-3),"Katılım ödülü "+kisi);
            Bekle(sira.Count(x=>Ad(x).StartsWith("60 nişan ·"))==(kisi<5?0:1) &&
                sira.Count(x=>Ad(x).StartsWith("40 nişan ·"))==(kisi<5?0:2),"Kürsü ödülü "+kisi);
        }
        Avlan(Ac(1,"k_av"),2,1);
        sira=Ac(2,"k_avSira");
        Bekle(Var(sira,"Bugün · 8 katılımcı") && sira.Count(x=>Ad(x).StartsWith("25 nişan ·"))==5,"Sekiz kişi");
        int Tahmin(string ad)
        {
            int i=Array.FindIndex(sira.ToArray(),x=>Ad(x).Contains(". "+ad+" ·"));
            Bekle(i>=0,"Katılımcı "+ad);
            return int.Parse(Ad(sira[i+1]).Split(' ')[0]);
        }
        var tutar=new[]{Tahmin(adlar[0]),Tahmin(adlar[1])};
        zaman.Simdi=gece;
        Yukle();
        foreach(int id in new[]{1,2})
        {
            var posta=Ac(id,"posta").Single(AvPostasi);
            int once=(int)Durum(id)["nisan"];
            Yap(id,Komut(posta));
            Bekle((int)Durum(id)["nisan"]==once+tutar[id-1],"Tahmin ile posta eşleşmesi");
        }
        Bekle(Ac(2,"k_avSon").Count(x=>Ad(x).Contains(". ") && Ad(x).EndsWith(" hasar"))==5,"Önceki av ilk beş");
        Seviye(8);
        Ac(1,"k_av");
        Bekle(Ac(1,"k_avSec").All(x=>Komut(x)==""),"İlk hasar kilidi");
        Yap(1,kudurmus,"hunt-started");
        Console.WriteLine("Av sırası · "+halk+" · 3 kademe, yetki, ilk hasar, 1–8 katılımcı, gece sınırı, önceki av ve tek posta geçti");

        zaman.Botlar=false;
        var alanlar=new JsonSerializerOptions {IncludeFields=true};
        KlanArmasi Arma(int id)
        {
            Ping(id,"k_arma");
            var veri=Yap(id,ToplulukSorgusu.Oku("k_arma"));
            string menu=m.Menu(m.OyuncuJson(id),"k_arma",zaman.Simdi,veri.ToJsonString());
            var t=JsonNode.Parse(menu)["arma"].Deserialize<ArmaVerisi>(alanlar);
            return new KlanArmasi(t);
        }
        foreach(var (sv,boy) in new[]{(1,0),(2,0),(3,1),(4,1),(5,2),(6,2),(7,3),(8,3),(9,4),(10,5)})
        {
            Seviye(sv);
            var t=Arma(1);
            Bekle(t.Veri.boy==boy && t.Veri.madalya>=24 && t.Veri.madalya<=36 &&
                (sv==10?t.Veri.sonrakiSeviye==0:t.Veri.sonrakiSeviye>sv),"Pelerin boyu "+sv);
        }
        Bekle(Yol(Ac(1,"k_sancak"),"k_arma") && Var(Ac(1,"k_armaKaynak"),"CC BY 3.0"),"Sancak ve atıf");
        var uye=Arma(2);
        Bekle(!uye.Veri.duzenle && !uye.Sec(1) && uye.Komut()==null,"Üye yalnız görüntüler");
        var taslak=Arma(1);
        var ilkOzet=taslak.Ozet;
        void Degistir(KlanArmasi t)
        {
            for(int j=0;j<3;j++)
            {
                t.Ac(j);
                int hedef=(t.Secili+t.Adet-1)%t.Adet;
                t.Cevir(hedef/8-t.Sayfa);
                Bekle(t.Sec(hedef%8) && t.Secili==hedef,"Taslak alanı "+j);
            }
        }
        Bekle(!taslak.Degisti && taslak.Komut()==null,"Boş değişiklik");
        var oncekiDepo=m.DepoJson();
        for(int j=0;j<3;j++)
        {
            taslak.Ac(j);
            taslak.Cevir(-20);
            for(int i=0;i<taslak.Adet;i++)
            {
                if(i>0 && i%8==0) taslak.Cevir(1);
                Bekle(taslak.Sec(i%8) && taslak.Secili==i && taslak.Ozet.Length>0,"Tüm arma seçenekleri");
            }
            taslak.Cevir(1);
            Bekle(taslak.Sayfa==taslak.Son && !taslak.Sec(8) && !taslak.Sec(-1) && (j!=2 || !taslak.Sec(4)),"Sınır");
        }
        taslak.GeriAl();
        Bekle(taslak.Ozet==ilkOzet && !taslak.Degisti && m.DepoJson()==oncekiDepo,"Önizleme kayda dokunmaz");
        Degistir(taslak);
        string gonder=JsonSerializer.Serialize(taslak.Komut(),alanlar);
        var bekleyen=new TekOnay<string>();
        bekleyen.Ac(gonder);
        bekleyen.Vazgec();
        Bekle(bekleyen.Al()==null && m.DepoJson()==oncekiDepo,"İptal");
        Yap(2,gonder,"no-perm");
        Yap(1,"{\"type\":\"clan.banner\",\"a\":16,\"s\":\"kurt\",\"c\":0}","bad-banner");
        bekleyen.Ac(gonder);
        Yap(1,bekleyen.Al());
        Bekle(bekleyen.Al()==null,"Tek onay");
        Yukle();
        Bekle(Arma(1).Ozet==taslak.Ozet && Arma(2).Ozet==taslak.Ozet,"Üyenin sonraki girişinde arma");
        var armali=m.DepoJson();
        var avSatiri=Ac(2,"k_av").Single(x=>Komut(x).Contains("clanboss"));
        Yap(2,Onay(avSatiri));
        var pelerin=JsonNode.Parse(m.SavasOku(2).Kurulum)["party"][0]["cape"];
        Bekle((int)pelerin["a"]==taslak.Cift && (string)pelerin["s"]==taslak.Komut().s &&
            (int)pelerin["c"]==taslak.Pelerin && (int)pelerin["l"]==5,"Savaşın pelerin kaydı");
        m.DepoYukle(armali);
        var eski=Arma(1);
        Degistir(eski);
        Yap(1,Al(1,"k_uye:2","clan.transfer"));
        Yap(1,JsonSerializer.Serialize(eski.Komut(),alanlar),"no-perm");
        Bekle(!Arma(1).Veri.duzenle && Arma(2).Veri.duzenle && Arma(2).Ozet==taslak.Ozet,"Eski reis onayı");
        Yap(1,Al(1,"k_yonetim","clan.leave"));
        Bekle(Ping(1,"k_arma")=="klan" && Durum(1)["clanTag"]==null,"Ayrılınca pelerin kalkar");
        Console.WriteLine("Sancak · "+halk+" · 32 amblem, 16 çift, 12 renk, 6 boy, iptal, devir, savaş kaydı ve ayrılma geçti");
    }
}
