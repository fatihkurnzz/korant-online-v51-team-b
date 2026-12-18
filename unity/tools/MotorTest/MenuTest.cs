using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Threading.Tasks;
using System.IO;
using System.Linq;
using Korant.Motor;

static class MenuTest
{
    public static async Task Sina(Dictionary<string,string> mod,bool sadeceRehber=false)
    {
        await OyuncuTuru(mod,"sancak","warrior","f",true,0);
        await OyuncuTuru(mod,"ocak","mage","m",true,1);
        await OyuncuTuru(mod,"sancak","warrior","f",sadeceRehber);
        await OyuncuTuru(mod,"ocak","mage","m",true);
    }

    // Tam seçim kümesi ayrı çalışır. Olağan motor koşusu iki örnekle sınırlı kalır.
    public static async Task IlkSefer(Dictionary<string,string> mod)
    {
        foreach(var halk in new[]{"sancak","ocak"})
        foreach(var sinif in new[]{"warrior","rogue","priest","mage"})
        foreach(var cins in new[]{"f","m"})
        {
            Console.WriteLine($"İlk sefer · {halk} · {sinif} · {cins}");
            await OyuncuTuru(mod,halk,sinif,cins,true);
        }
    }

    static void Bekle(bool ok,string hata)
    {
        if(!ok) throw new Exception("T12 "+hata);
    }

    static async Task OyuncuTuru(Dictionary<string,string> mod,string halk,string sinif,string cins,bool sadeceRehber,int atla=-1)
    {
        string klasor=Path.Combine(Path.GetTempPath(),"menu-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(klasor,mod);
        long e=d.YeniEkran(),t=1800000000000;
        string durum=null,sonuc=null;
        JsonElement Durum() => JsonSerializer.Deserialize<JsonElement>(durum);
        JsonElement Sonuc() => JsonSerializer.Deserialize<JsonElement>(sonuc);
        int Adim() => Durum().GetProperty("tut").GetProperty("s").GetInt32();
        async Task Yap(string json)
        {
            string tur=JsonSerializer.Deserialize<JsonElement>(json).GetProperty("type").GetString();
            DunyaSonucu r;
            if(tur is "item.equip" or "item.unequip" or "anvil.upgrade")
            {
                var kontrol=await d.EsyaGonder(e,1,durum,json,t+=5000,(uint)t);
                r=kontrol.yanit;
                Bekle(r!=null && d.Guncel(r) && kontrol.yeniKayit==null,"Geçerli eşya kaydı reddedildi "+tur);
            }
            else r=await d.Gonder(e,1,json,t+=5000,(uint)t);
            if(!r.Tamam) throw new Exception(json+" "+r.Kod+" "+r.Mesaj);
            durum=r.DurumJson;
            sonuc=r.SonucJson;
        }
        async Task YenidenAc()
        {
            int adim=Adim();
            await d.Kapat();
            d=await YerelDunya.Ac(klasor,mod);
            e=d.YeniEkran();
            await Yap("{\"type\":\"ping\"}");
            Bekle(Adim()==adim && Durum().GetProperty("faction").GetString()==halk,"Kayıttan devam");
        }
        async Task<JsonElement> Menu(string key,string ek="{}")
        {
            using var j=JsonDocument.Parse(await d.Menu(e,durum,key,t,ek));
            return j.RootElement.Clone();
        }
        async Task Tik(string k,string ad)
        {
            var j=await Menu(k);
            foreach(var x in j.GetProperty("rows").EnumerateArray())
                if(x.GetProperty("etiket").GetString()==ad)
                {
                    await Yap(x.GetProperty("komut").GetString());
                    return;
                }
            throw new Exception(k+" "+ad+" "+j);
        }
        int alinan=0;
        DonanimParcasi silah=null;
        var alanlar=new JsonSerializerOptions { IncludeFields=true };
        var sira=new CantaSirasi();
        async Task<DonanimPlani> Donanim()
        {
            var kart=await Menu("donanim",JsonSerializer.Serialize(new {id=alinan}));
            var plan=kart.Deserialize<DonanimPlani>(alanlar);
            Bekle(plan.id==alinan && plan.halk==halk && plan.sinif==sinif && plan.cins==cins,"Silah önizlemesi");
            return plan;
        }
        async Task TakiliSilah(string adim)
        {
            var plan=await Donanim();
            var takili=plan.mevcut.Single(x=>x.id==alinan);
            var yuvalar=Durum().GetProperty("heroes").GetProperty("h0").GetProperty("eq");
            Bekle(plan.takili && takili.yuva==silah.yuva && takili.taban==silah.taban &&
                takili.arti==silah.arti && yuvalar.GetProperty(silah.yuva).GetInt32()==alinan,
                "Öğretici silahı değişti · "+adim);
        }
        async Task SilahiKusan(int hedef=0)
        {
            // Öğretici alışverişi veya atlama kartından gelen örneği bul.
            var canta=await Menu("canta",sira.Sorgu());
            var liste=canta.GetProperty("rows");
            int adet=liste.GetArrayLength(),id=hedef>0?hedef:canta.GetProperty("ogreticiEsya").GetInt32();
            int Kimlik(int i)=>liste[i].GetProperty("esyaId").GetInt32();
            int sayfa=hedef>0?Canta.TekilEsyaSayfasi(adet,id,Kimlik):Canta.EsyaSayfasi(adet,0,id,Kimlik);
            Bekle(sayfa>=0,"Tekil başlangıç silahı");
            int hucre=Canta.Secim(adet,sayfa,id,Kimlik);
            Bekle(id==alinan && hucre>=0,"Öğretici silahı seçimi");
            var satir=liste[sayfa*Canta.Kapasite+hucre];
            Bekle(satir.GetProperty("esyaId").GetInt32()==id && satir.GetProperty("kusan").GetBoolean() &&
                satir.GetProperty("etiket").GetString()=="Kuşan","Satın alınan silah");
            var prova=await Donanim();
            var plan=(await Menu("kusanma",JsonSerializer.Serialize(new {id}))).Deserialize<KusanmaPlani>(alanlar);
            int secim=plan.Onerilen;
            Bekle(plan.id==id && !prova.takili && secim>=0 && secim==prova.Onerilen,"Önerilen yuva");
            Bekle(plan.DenemeUyumlu(prova)==!plan.dogrudan,"Öğretici silahı için deneme ve onay");
            silah=prova.secimler[secim].parcalar.Single(x=>x.id==id);
            var komut=plan.yuvalar[secim].komut;
            var veri=JsonSerializer.Deserialize<JsonElement>(komut);
            Bekle(veri.GetProperty("id").GetInt32()==id && veri.GetProperty("slot").GetString()==silah.yuva,
                "Önizleme ve kuşanma yuvası");
            await Yap(komut);
            Bekle(Sonuc().GetProperty("slot").GetString()==silah.yuva,"Kuşanılan yuva");
            var sonra=(await Menu("canta",sira.Sorgu())).GetProperty("rows").EnumerateArray()
                .Single(x=>x.GetProperty("esyaId").GetInt32()==id);
            Bekle(sonra.GetProperty("takili").GetBoolean() && sonra.GetProperty("etiket").GetString()=="Çıkar","Kuşanma");
            await TakiliSilah("Çanta");
        }
        async Task SeferdenDevam()
        {
            await TakiliSilah("Başkent");
            // Gerçek menü komutuyla gir, uygulama yeniden açıldığında ikinci giriş bedeli düşmesin.
            var bolge=(await Menu("sefer")).GetProperty("rows")[0].GetProperty("hedef").GetString();
            var asama=(await Menu(bolge)).GetProperty("rows")[0].GetProperty("hedef").GetString();
            var hedef=(await Menu(asama)).GetProperty("rows").EnumerateArray().First(x=>x.GetProperty("etiket").GetString()=="Karşılaş").GetProperty("hedef").GetString();
            await Yap(Sefer.Sorgu(hedef));
            var onizleme=await Menu(hedef,sonuc);
            var satir=onizleme.GetProperty("rows")[0];
            Bekle(onizleme.GetProperty("vs").GetProperty("kimlik").GetString()=="small_bandicoot" &&
                onizleme.GetProperty("vs").GetProperty("ganimet").GetArrayLength()==4 && await d.SavasOku(e,1)==null,"İlk normal sefer önizlemesi");
            int Enerji()=>Durum().GetProperty("energy").GetInt32();
            int enerji=Enerji();
            await Yap(satir.GetProperty("komut").GetString());
            int kalan=Enerji(), bedel=enerji-kalan;
            Bekle(bedel>0 && satir.GetProperty("uyari").GetString().EndsWith(" · "+bedel+" enerji"),"Sefer giriş bedeli");
            var kayit=await d.SavasOku(e,1);
            await YenidenAc();
            var devam=await d.SavasOku(e,1);
            await TakiliSilah("Seferden devam");
            Bekle(!string.IsNullOrEmpty(devam.DonanimJson) && devam.DonanimJson==kayit.DonanimJson,
                "Kapanıştan sonra savaş görünüşü");
            var savasPlani=JsonSerializer.Deserialize<DonanimPlani>(devam.DonanimJson,alanlar);
            var cantaPlani=await Donanim();
            Bekle(savasPlani.halk==halk && savasPlani.sinif==sinif && savasPlani.cins==cins &&
                savasPlani.gorunus?.gender==cins && savasPlani.gorunus.race==halk && savasPlani.gorunus.cls==sinif &&
                JsonSerializer.Serialize(savasPlani.gorunus,alanlar)==JsonSerializer.Serialize(cantaPlani.gorunus,alanlar) &&
                JsonSerializer.Serialize(savasPlani.mevcut,alanlar)==JsonSerializer.Serialize(cantaPlani.mevcut,alanlar) &&
                savasPlani.mevcut.Any(x=>x.id==alinan && x.taban==silah.taban && x.yuva==silah.yuva),
                "Çanta ve savaş görünüşü, silah örneği ve donanım eşliği");
            Bekle(!devam.KulKurdu && devam.SeferKarti?.Baslik=="Sefer · 1-1 · Olağan" && devam.SeferKarti.Simge=="small_bandicoot" &&
                devam.SeferKarti.Ilerleme=="Henüz hamle yapılmadı","İlk normal sefer kartı");
            Bekle(Enerji()==kalan && devam.Id==kayit.Id && devam.Kurulum==kayit.Kurulum &&
                devam.Gecmis.Count==0,"Sefere dönüş");
            await Savas(kalan);
            Bekle(Sonuc().GetProperty("win").GetBoolean(),"İlk normal sefer");
            var odeme=Durum();
            var kart=await Menu("savasOdulu",sonuc);
            var baglar=kart.GetProperty("cantaKimlikleri");
            var oduller=Sonuc().GetProperty("loot");
            Bekle(baglar.GetArrayLength()==oduller.GetArrayLength(),"Ganimet satır sayısı");
            for(int i=0;i<oduller.GetArrayLength();i++)
            {
                int id=oduller[i].GetProperty("t").GetString()=="item" && oduller[i].TryGetProperty("id",out var kimlik)
                    ?kimlik.GetInt32():0;
                Bekle(baglar[i].GetInt32()==id,"Kazanılan eşya numarası");
                if(id<=0) continue;
                var rows=(await Menu("canta",new CantaSirasi().Sorgu())).GetProperty("rows");
                int Kimlik(int j)=>rows[j].GetProperty("esyaId").GetInt32();
                int sayfa=Canta.TekilEsyaSayfasi(rows.GetArrayLength(),id,Kimlik);
                int yuva=Canta.Secim(rows.GetArrayLength(),sayfa,id,Kimlik);
                Bekle(sayfa>=0 && yuva>=0 && Kimlik(sayfa*Canta.Kapasite+yuva)==id,"Ganimeti çantada aç");
                var orste=(await Menu("anvil")).GetProperty("rows");
                int OrsId(int j)=>orste[j].GetProperty("esyaId").GetInt32();
                int orsSayfa=Canta.TekilEsyaSayfasi(orste.GetArrayLength(),id,OrsId);
                int orsSira=Canta.Secim(orste.GetArrayLength(),orsSayfa,id,OrsId);
                Bekle(orsSayfa>=0 && orsSira>=0 && OrsId(orsSayfa*Canta.Kapasite+orsSira)==id,"Örste aynı ganimet");
                Console.WriteLine($"T39 · {halk} {sinif} {cins} · çanta sayfası {sayfa+1} · Örs {orsSayfa+1} · #{id}");
            }
            var dokum=kart.GetProperty("dokum");
            Bekle(!dokum.GetProperty("turlar").EnumerateArray().Any(x=>x.GetString().Contains("(Sprint)") ||
                x.GetString().Contains("(Stroke)")),"İlk sefer Türkçe hamle adları");
            Bekle(dokum.GetProperty("birimler").EnumerateArray().Any(x=>x.GetString().StartsWith("Rakip ·")) &&
                dokum.GetProperty("turlar").EnumerateArray().Any(x=>x.GetString().Contains("Tur 1")),"İlk seferin dökümü");
            foreach(var (secenek,no) in new[]{("tekrar",1),("devam",2)})
            {
                string yol=kart.GetProperty(secenek).GetString();
                Bekle(yol=="vs:0:1-"+no && Sefer.SonucGecmisi(yol).Last()==("asama:0:1",no-1),"Sonuç yolu "+secenek);
                await Yap(Sefer.Sorgu(yol));
                var giris=(await Menu(yol,sonuc)).GetProperty("rows")[0];
                var komut=JsonSerializer.Deserialize<JsonElement>(giris.GetProperty("komut").GetString());
                Bekle(giris.GetProperty("uyari").GetString().Contains("enerji") &&
                    komut.GetProperty("type").GetString()=="battle.start" && komut.GetProperty("tier").GetInt32()==0 &&
                    komut.GetProperty("stage").GetString()=="1-"+no &&
                    await d.SavasOku(e,1)==null && Enerji()==odeme.GetProperty("energy").GetInt32(),"Bedelsiz önizleme "+secenek);
            }
            await YenidenAc();
            var red=await d.Gonder(e,1,JsonSerializer.Serialize(new {type="battle.finish",id=kayit.Id,actions=Array.Empty<int>()}),t+=5000,77);
            Bekle(!red.Tamam && red.Kod=="no-battle" && await d.SavasOku(e,1)==null,"Tek sefer sonucu");
            await YenidenAc();
            foreach(var alan in new[]{"energy","lvl","akce","yakut","xp","items","heroes","stages","stats"})
                Bekle(Durum().GetProperty(alan).GetRawText()==odeme.GetProperty(alan).GetRawText(),"Sefer kaydı "+alan);
            await TakiliSilah("Sonuçtan dönüş");
            Console.WriteLine($"T17/T40 · {halk} · {sinif} · {cins} · {silah.yuva} · öğretici silahı, normal sefer, {bedel} enerji, dört yeniden açılış, tek sonuç, bedelsiz Tekrar ve Devam önizlemesi GEÇTİ");
        }
        async Task Savas(int? seferEnerjisi=null)
        {
            var b=await d.SavasOku(e,1);
            var m=SavasMotoru.Olustur(mod,b.Kurulum);
            var r=m.Baslat();
            for(int i=0;r.Bitti==null && i<200;i++)
            {
                var c=m.OtoSecim();
                var nz=await d.Hamle(e,1,b.Id,i,c.BeceriId,c.HedefId,t+=5000,(uint)t);
                r=m.Ilerle(c.BeceriId,c.HedefId,nz);
                if(i==0 && seferEnerjisi.HasValue)
                {
                    // Ödenmiş seferin ilk hamlesini yeni dünya ve motorla geri yükle.
                    await YenidenAc();
                    var devam=await d.SavasOku(e,1);
                    Bekle(devam!=null && devam.Id==b.Id && devam.Kurulum==b.Kurulum &&
                        devam.Gecmis.Count==1 && devam.SessizGecis(0) && !devam.SessizGecis(1),
                        "İlk seferin kaldığı adım");
                    Bekle(Durum().GetProperty("energy").GetInt32()==seferEnerjisi.Value,"Yinelenen enerji bedeli");
                    Bekle(devam.SeferKarti?.Ilerleme=="1 hamle kaydedildi" &&
                        devam.SeferKarti.Baslik==b.SeferKarti.Baslik,"Sefer kartında kayıtlı hamle");
                    await TakiliSilah("İlk hamle");
                    var h=devam.Gecmis[0];
                    Bekle(h.Beceri==c.BeceriId && h.Hedef==c.HedefId && h.Nonce==nz,"Kayıtlı seçim");
                    m=SavasMotoru.Olustur(mod,devam.Kurulum);
                    m.Baslat();
                    var tekrar=m.Ilerle(h.Beceri,h.Hedef,h.Nonce);
                    Bekle(tekrar.OlaylarJson==r.OlaylarJson && tekrar.Bekleyen==r.Bekleyen &&
                        tekrar.Bitti==r.Bitti,"İlk hamlenin sonucu ve sıra");
                    r=tekrar;
                }
            }
            await Yap("{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}");
        }
        try
        {
            var arg=JsonSerializer.Serialize(new {name="Elara",race=halk,cls=sinif,gender=cins});
            var yeni=await d.Hesap(e,"char.create",arg,t,1);
            if(!yeni.Tamam) throw new Exception(yeni.Kod);
            await Yap("{\"type\":\"ping\"}");
            if(atla>=0)
            {
                if(atla==1) await Yap("{\"type\":\"tut.next\",\"s\":1}");
                const string atlamaKomutu="{\"type\":\"tut.skip\"}";
                await Yap(atlamaKomutu);
                Bekle(Sonuc().GetProperty("loot").GetArrayLength()>0,"Atlama hediyesi");
                var kart=(await Menu("kutlama",sonuc)).GetProperty("rows");
                var atlamaOdulu=Sonuc().GetProperty("loot").EnumerateArray().Single(x=>x.GetProperty("t").GetString()=="yakut");
                Bekle(kart.GetArrayLength()==4 && kart[1].GetProperty("ad").GetString().Contains("Yakut ×"+atlamaOdulu.GetProperty("n").GetInt32()) &&
                    kart[3].GetProperty("komut").GetString()=="","Atlama kartı ve komutsuz geçiş");
                if(sinif=="warrior")
                {
                    alinan=Sonuc().GetProperty("starter").GetProperty("id").GetInt32();
                    Bekle(kart[3].GetProperty("hedef").GetString()=="canta" && kart[3].GetProperty("esyaId").GetInt32()==alinan,
                        "Atlamada savaşçının çanta kısayolu");
                    var bozuk=System.Text.Json.Nodes.JsonNode.Parse(sonuc);
                    bozuk["starter"]["id"]=Sonuc().GetProperty("loot")[0].GetProperty("id").GetInt32();
                    Bekle(!(await Menu("kutlama",bozuk.ToJsonString())).GetProperty("rows")[3].TryGetProperty("esyaId",out _),
                        "Miğferi silah diye seçme");
                    bozuk["starter"]["id"]=alinan;
                    bozuk["loot"]=new System.Text.Json.Nodes.JsonArray();
                    Bekle((await Menu("kutlama",bozuk.ToJsonString())).GetProperty("rows").GetArrayLength()==0,"Boş hediye kartı");
                    await SilahiKusan(kart[3].GetProperty("esyaId").GetInt32());
                }
                else Bekle(kart[3].GetProperty("hedef").GetString()=="kapat","Takılı silahı değiştirme");
                var yakutAtlama=Durum().GetProperty("yakut").GetInt32();
                var adet=Durum().GetProperty("items").GetArrayLength();
                await YenidenAc();
                Bekle(Durum().GetProperty("tut").GetProperty("end").GetString()=="skip" &&
                    (await Menu("rehber")).GetProperty("step").GetString()=="" &&
                    await d.SavasOku(e,1)==null,"Atlama sonrası başkent");
                var tekrar=await d.Gonder(e,1,atlamaKomutu,t+=5000,(uint)t);
                await YenidenAc();
                Bekle(!tekrar.Tamam && Durum().GetProperty("yakut").GetInt32()==yakutAtlama &&
                    Durum().GetProperty("items").GetArrayLength()==adet,"Atlama hediyesi tekrarlanamaz");
                Bekle((await Menu("kutlama")).GetProperty("rows").GetArrayLength()==0,"Atlama kartı bir defalık");
                if(sinif=="warrior") await SeferdenDevam();
                Console.WriteLine($"T12 · {halk} {sinif} · öğreticiyi atlama, ödül ve kayıt GEÇTİ");
                return;
            }
            await Yap("{\"type\":\"tut.next\",\"s\":1}");
            await Yap("{\"type\":\"battle.start\",\"stage\":\"1-1\",\"tut\":1}");
            Bekle((await d.SavasOku(e,1)).SeferKarti==null,"Öğretici ayrı tutulmalı");
            await Savas();
            var ogretici=await Menu("savasOdulu",sonuc);
            Bekle(!ogretici.TryGetProperty("tekrar",out _) && !ogretici.TryGetProperty("devam",out _),"Öğretici sonucu");
            await Yap("{\"type\":\"tut.next\",\"s\":2}");
            foreach(var key in new[]{"canta","merchant","c_silah","anvil","mine","wheel","skills","quests","iksir","rehber"}) await Menu(key);
            string[] adimlar={"story","battle","bar","hunt","carsi","merchant","equip","child","worm","rescue","skills","quests","chat"};
            var gorulen=new HashSet<string>{"story","battle"};
            for(int i=0;i<30;i++)
            {
                var j=await Menu("rehber");
                string adim=j.GetProperty("step").GetString();
                if(adim=="") break;
                Bekle(adimlar[Adim()]==adim,"Adım sırası");
                gorulen.Add(adim);
                var rows=j.GetProperty("rows").EnumerateArray().ToArray();
                bool Hedef(string k)=>rows.Any(x=>x.GetProperty("hedef").GetString()==k);
                var harita=new SehirHaritasi(halk=="ocak",null,Adim());
                if(SehirHaritasi.OgreticiYeri(Adim())==1) harita.Git(1);
                var levha=harita.Noktalar.Take(harita.Adet).Select(x=>x.Id).ToArray();
                Bekle(levha.Contains("child")== (adim=="child" || adim=="worm" || adim=="rescue"),"Bran konumu");
                if(adim=="bar") Bekle(levha.Contains("king") && harita.Adet==12,"Başkent");
                if(j.GetProperty("rows")[0].GetProperty("etiket").GetString()=="Savaşa gir")
                {
                    await Tik("rehber","Savaşa gir"); await Savas(); continue;
                }
                if(adim is "bar" or "hunt" or "worm")
                    Bekle(rows.Length>=2 && rows[0].GetProperty("ad").GetString().Length>12 &&
                        rows[^1].GetProperty("etiket").GetString()=="İlerle","Tamamlanan savaşın sonucu · "+adim);
                switch(adim)
                {
                    case "carsi":
                        await Tik("rehber","Pazara git");
                        await YenidenAc();
                        continue;
                    case "merchant":
                        Bekle(Hedef("merchant") && levha.Contains("merchant"),"Halvor konumu");
                        var urun=(await Menu("merchant")).GetProperty("rows").EnumerateArray()
                            .Single(x=>x.GetProperty("etiket").GetString()=="Satın al");
                        var al=urun.GetProperty("komut").GetString();
                        Bekle(JsonSerializer.Deserialize<JsonElement>(al).GetProperty("id").GetString()==sinif &&
                            urun.GetProperty("uyari").GetString().Length>0,"Sınıf silahı ve onay");
                        int akce=Durum().GetProperty("akce").GetInt32();
                        await Yap(al);
                        alinan=Sonuc().GetProperty("item").GetInt32();
                        Bekle(Durum().GetProperty("akce").GetInt32()==akce-Sonuc().GetProperty("price").GetInt32(),
                            "Silah bedeli");
                        await YenidenAc();
                        break;
                    case "equip":
                        Bekle(Hedef("canta"),"Çantaya yönlendirme");
                        await SilahiKusan();
                        break;
                    case "child": await Tik("rehber","Yardım et"); continue;
                    case "rescue":
                        Bekle(j.GetProperty("baslik").GetString()=="Kurtarma günlüğü" &&
                            rows[2].GetProperty("ad").GetString().Contains("Nessa"),"Kurtarma günlüğü");
                        await YenidenAc();
                        break;
                    case "skills": Bekle(Hedef("skills"),"Yetenekler"); await Tik("skills","Uygula"); break;
                    case "quests": Bekle(Hedef("quests"),"Görevler"); await Tik("quests","Al"); break;
                    case "chat":
                        Bekle(Hedef("kanal"),"Sohbet");
                        var kanal=(await Menu("kanal")).GetProperty("rows")[0].GetProperty("hedef").GetString();
                        Bekle(kanal=="sohbet:g","Genel kanal");
                        await Yap("{\"type\":\"chat.list\",\"ch\":\"g\"}");
                        Bekle((await Menu(kanal,sonuc)).GetProperty("baslik").GetString().Contains("Genel"),"Sohbet penceresi");
                        string bitir=rows.Single(x=>x.GetProperty("etiket").GetString()=="Bitir").GetProperty("komut").GetString();
                        int yakut=Durum().GetProperty("yakut").GetInt32();
                        await Yap(bitir);
                        var kutlama=await Menu("kutlama",sonuc);
                        int hediye=Sonuc().GetProperty("loot").EnumerateArray().Single(x=>x.GetProperty("t").GetString()=="yakut")
                            .GetProperty("n").GetInt32();
                        Bekle(kutlama.GetProperty("rows")[1].GetProperty("ad").GetString().Contains(hediye+" Yakut") &&
                            kutlama.GetProperty("rows")[3].GetProperty("hedef").GetString()=="kapat","Kapanış kartı");
                        var tekrar=await d.Gonder(e,1,bitir,t+=5000,7);
                        Bekle(!tekrar.Tamam && tekrar.Kod=="tut-ended","Bitiş tekrarı");
                        await YenidenAc();
                        Bekle(Durum().GetProperty("yakut").GetInt32()==yakut+hediye &&
                            (await Menu("kutlama")).GetProperty("rows").GetArrayLength()==0,"Tek ödül ve kapanış");
                        continue;
                }
                await Tik("rehber","İlerle");
            }
            Bekle(gorulen.SetEquals(adimlar) && Durum().GetProperty("tut").GetProperty("end").GetString()=="done",
                "Öğretici bitmedi");
            Bekle((await Menu("yol")).GetProperty("rows")[0].GetProperty("hedef").GetString()=="sefer","Sonraki pencere");
            var hud=(await Menu("hud")).GetProperty("hud");
            var kayit=Durum();
            foreach(var (gosterge,alan) in new[]{("ad","name"),("seviye","lvl"),("xp","xp"),("akce","akce"),("enerji","energy"),("yakut","yakut")})
                Bekle(hud.GetProperty(gosterge).ToString()==kayit.GetProperty(alan).ToString(),"Şehir · "+gosterge);
            Bekle(hud.GetProperty("hedef").GetInt32()>0 && hud.GetProperty("guc").GetInt32()>0,"Deneyim ve güç");
            foreach(var k in new[]{"sehirMenu","karakter","ansiklopedi","yaratiklar:1","gunluk","sosyal","kervan","kanal","yol"})
            {
                var sayfa=await Menu(k);
                Bekle(sayfa.GetProperty("rows").GetArrayLength()>0 && sayfa.GetProperty("baslik").GetString()!="",k);
            }
            var sehir=(await Menu("sehirMenu")).GetProperty("rows").EnumerateArray().ToArray();
            var siralar=new int[SehirMenusu.Adet];
            Bekle(SehirMenusu.Sirala(sehir.Length,i=>sehir[i].GetProperty("hedef").GetString(),siralar),"Şehir menüsü");
            var kentHedefleri=new[]{"posta","unvan","sesAyarlari","skills","sosyal","karakterSec"};
            for(int i=0;i<kentHedefleri.Length;i++)
            {
                var secim=sehir[siralar[i]];
                Bekle(secim.GetProperty("hedef").GetString()==kentHedefleri[i] &&
                    !string.IsNullOrWhiteSpace(secim.GetProperty("ad").GetString()),"Şehir düğmesi "+kentHedefleri[i]);
            }
            var erzak=(await Menu("kervan")).GetProperty("rows")[0];
            string komut=erzak.GetProperty("komut").GetString();
            Bekle(komut.Contains("shop.buy") && erzak.GetProperty("uyari").GetString().Contains("Yakut"),"Kervan onayı");
            // Yalnız geçici oyun dünyasında, kazanılan Yakut ile günlük sayacı denetle.
            if(sadeceRehber)
            {
                await Yap(komut);
                var sonra=(await Menu("kervan")).GetProperty("rows")[0];
                Bekle(sonra.GetProperty("ad").GetString().Contains("Bugün 1/") &&
                    Durum().GetProperty("yakut").GetInt32()==kayit.GetProperty("yakut").GetInt32()-30,"Yerel erzak");
            }
            Console.WriteLine($"T37 · {halk} karakter, cüzdan, ilk bölge ve şehir bağlantıları GEÇTİ");
            Console.WriteLine($"T12 · {halk} {sinif}, 13 adım, dört yeniden açılış, Halvor, Bran, yerel sohbet ve tek ödül GEÇTİ");
            if(sadeceRehber) { await SeferdenDevam(); return; }
            foreach(string k in new[]{"nitelik","uzman","yol","sefer","bolge:0","kesif","zindan","monument","destan","bolum:1","han","ahir","karaborsa","gunluk","ana","weekly","monthly","takvim","unvan"})
            {
                var q=await Menu(k);
                if(q.GetProperty("rows").GetArrayLength()==0 || q.GetProperty("rows").EnumerateArray().Any(x=>x.GetProperty("ad").GetString().Contains("undefined"))) throw new Exception(k+" satır eksik");
            }
            var yollar=(await Menu("yol")).GetProperty("rows").EnumerateArray().ToArray();
            if(!yollar.Select(x=>x.GetProperty("hedef").GetString()).SequenceEqual(new[]{"sefer","kesif","zindan","arena"}) ||
               yollar.Any(x=>x.GetProperty("komut").GetString()!="")) throw new Exception("Savaş kartları hedef veya komut hatası");
            Console.WriteLine("Savaş girişinde dört ayrı yönlendirme GEÇTİ");
            int toplam=0;
            for(int a=0;a<3;a++) for(int b=1;b<=4;b++)
            {
                var q=await Menu("asama:"+a+":"+b);
                foreach(var x in q.GetProperty("rows").EnumerateArray())
                {
                    if(a>0 && (x.GetProperty("komut").GetString()!="" || x.GetProperty("hedef").GetString()!="")) throw new Exception("Zorluk kilidi");
                    toplam++;
                }
            }
            if(toplam!=300) throw new Exception("Aşama sayısı değişti: "+toplam);
            await Tik("nitelik","+1");
            await Tik("skills","Çıkar");
            await Tik("skills","Tak");
            await SeferdenDevam();
            await Tik("kesif","Keşfe çık");
            var engel=await d.Gonder(e,1,"{\"type\":\"battle.start\",\"stage\":\"1-1\"}",t+=5000,7);
            if(engel.Tamam || engel.Kod!="kesif") throw new Exception("Keşif kilidi");
            await Tik("kesif","Erken dön");
            await Tik("kesif","Keşfe çık");
            t+=901000;
            await Tik("kesif","Ödülü al");
            await Tik("takvim","Al");
            await Tik("takvim","Al");
            foreach(var k in new[]{"sosyal","kanal","pazar","balik","sat"}) await Menu(k);
            foreach(var (k,cmd) in new[]{("posta","mail.list"),("arkadas","friend.list"),("sohbet:g","chat.list"),("sohbet:f","chat.list")})
            {
                var r=await d.Gonder(e,1,"{\"type\":\""+cmd+"\""+(cmd=="chat.list"?",\"ch\":\""+k.Substring(7)+"\"":"")+"}",t+=5100,126);
                if(!r.Tamam) throw new Exception(k+" "+r.Kod);
                using var menu=JsonDocument.Parse(await d.Menu(e,r.DurumJson,k,t,r.SonucJson));
                if(k=="posta") await Yap(menu.RootElement.GetProperty("rows").EnumerateArray().First(x=>x.GetProperty("etiket").GetString()=="Teslim al").GetProperty("komut").GetString());
            }
            var cast=await d.Gonder(e,1,"{\"type\":\"fish.cast\"}",t+=5000,919);
            if(!cast.Tamam) throw new Exception(cast.Kod);
            using var olta=JsonDocument.Parse(cast.SonucJson);
            t+=olta.RootElement.GetProperty("wait").GetInt32()+800;
            var reel=await d.Gonder(e,1,"{\"type\":\"fish.reel\",\"ok\":true}",t,920);
            if(!reel.Tamam || !reel.SonucJson.Contains("\"ok\":true")) throw new Exception("Olta");
            durum=reel.DurumJson;
            await Tik("balik","Sat");
            foreach(var tip in new[]{"arena.list","clan.search","market.list"}){
                var r=await d.Gonder(e,1,"{\"type\":\""+tip+"\"}",t+=5000,127);
                if(r.Tamam || (r.Kod!="locked" && r.Kod!="too-new")) throw new Exception(tip+" "+r.Kod);
            }
            Console.WriteLine("Posta, arkadaşlar, yerel sohbet, olta, satış ve erişim kilitleri GEÇTİ");
            Console.WriteLine("Sefer / 300 aşama / keşif / takvim / şehir menüleri GEÇTİ");
            var once=(await Menu("canta")).GetProperty("rows").EnumerateArray().First(x=>x.GetProperty("takili").GetBoolean());
            var id=once.GetProperty("esyaId").GetInt32();
            string ikon=once.GetProperty("ikon").GetString();
            if(string.IsNullOrEmpty(ikon) || ikon.Contains(':')) throw new Exception("Çanta simgesi");
            await Tik("canta","Çıkar");
            foreach(var menu in new[]{"canta","anvil"}) {
                var ayni=(await Menu(menu)).GetProperty("rows").EnumerateArray().Single(x=>x.GetProperty("esyaId").GetInt32()==id);
                if(ayni.GetProperty("takili").GetBoolean() || ayni.GetProperty("ikon").GetString()!=ikon) throw new Exception("Çanta ve örs eşleşmiyor");
            }
            Console.WriteLine("Çanta ve örs / simge ve donanım durumu GEÇTİ");
            await Tik("canta","Kuşan");
            await Tik("wheel","Çevir");
            await Tik("iksir","Satın al");
            await Tik("anvil","Güçlendir");
            Console.WriteLine("13 öğretici adımı / 10 panel / yeniden açma / kuşanma / çark / iksir / örs GEÇTİ");
        }
        finally { await d.Kapat(); Directory.Delete(klasor,true); }
    }
}
