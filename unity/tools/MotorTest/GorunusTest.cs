using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using Korant.Motor;

static class GorunusTest
{
    // Unity JsonUtility gibi yalnız alanları gönder. Türetilen gösterim değerleri kayıt değildir.
    static readonly JsonSerializerOptions Alanlar=new JsonSerializerOptions {
        IncludeFields=true, IgnoreReadOnlyProperties=true
    };

    static void Bekle(bool kosul,string neden)
    {
        if(!kosul) throw new Exception("T11 "+neden);
    }

    static void Karsilastir(KarakterGorunusu beklenen,JsonElement kayit)
    {
        var okunan=kayit.Deserialize<KarakterGorunusu>(Alanlar);
        Bekle(JsonSerializer.Serialize(beklenen,Alanlar)==JsonSerializer.Serialize(okunan,Alanlar),
            "Kayıtlı görünüş farklı "+beklenen.name);
    }

    public static async Task Sina(Dictionary<string,string> mod)
    {
        var kok=Path.Combine(Path.GetTempPath(),"gorunus-"+Guid.NewGuid().ToString("N"));
        var dunya=await YerelDunya.Ac(kok,mod);
        long ekran=dunya.YeniEkran(), zaman=1800000000000;
        async Task<JsonElement> Hesap(string tur,object veri,string hata=null)
        {
            var r=await dunya.Hesap(ekran,tur,JsonSerializer.Serialize(veri,veri is KarakterGorunusu ? Alanlar : JsonSerializerOptions.Default),zaman+=60000,(uint)zaman);
            Bekle(r.Tamam==(hata==null) && r.Kod==hata,tur+" "+r.Kod+" "+r.Mesaj);
            return r.Tamam?JsonSerializer.Deserialize<JsonElement>(r.SonucJson):default;
        }
        try
        {
            var katalog=JsonSerializer.Deserialize<GorunusKatalogu>(await dunya.GorunusJson(ekran),Alanlar);
            Bekle(katalog.secimler.Length==16,"Görünüş sayısı");
            foreach(var s in katalog.secimler)
            {
                var g=s.Taslak();
                string[] silahlar=g.cls switch {
                    "warrior"=>Array.Empty<string>(), "rogue"=>new[]{"w:dagger:0","w:dagger:0"},
                    "priest"=>new[]{"w:mace:0","w:shield:0"}, "mage"=>new[]{"w:staff:0"},
                    _=>throw new Exception(g.cls)};
                Bekle(s.baslangic.Select(x=>x.taban).SequenceEqual(silahlar),"Başlangıç "+g.cls);
                Bekle(s.hair.Contains(g.hair) && s.beard.Contains(g.beard) && s.skin.Contains(g.skin)
                    && s.hairColor.Contains(g.hairColor) && s.eyeColor.Contains(g.eyeColor),"Varsayılan");
                Bekle(s.sacAdi.Length==s.hair.Length && s.sakalAdi.Length==s.beard.Length &&
                    s.tenRengi.Length==s.skin.Length && s.sacRengi.Length==s.hairColor.Length &&
                    s.gozRengi.Length==s.eyeColor.Length,"Etiketler");
                Bekle(GorunusSecenekleri.Cevir(s.hair,s.hair[0],-1)==s.hair[^1] &&
                    GorunusSecenekleri.Cevir(s.skin,s.skin[^1],1)==s.skin[0],"Seçim döngüsü");
                var eski=new KarakterGorunusu {hair=999,beard=999,skin=s.skin.Last().ToUpperInvariant()};
                var resim=s.KartResmi(eski);
                Bekle(resim.skin==s.skin.Last() && resim.hairColor==g.hairColor && resim.eyeColor==g.eyeColor
                    && resim.hair==g.hair && resim.beard==g.beard && eski.hair==999 && eski.hairColor==null,
                    "Eski görünüşü kayda yazmadan göster");
                foreach(var hedef in katalog.secimler)
                {
                    var taslak=hedef.Taslak(g);
                    Bekle(hedef.hair.Contains(taslak.hair) && hedef.beard.Contains(taslak.beard)
                        && hedef.skin.Contains(taslak.skin) && hedef.hairColor.Contains(taslak.hairColor)
                        && hedef.eyeColor.Contains(taslak.eyeColor) && taslak.face==hedef.ilk.face
                        && (taslak.gender!="f" || taslak.beard==0),"Halk, cinsiyet veya sınıf geçişi");
                }
            }
            // oyun-son/js/ad-zar.js + shared/rng.js ile Node üzerinde 4151 tohumu.
            foreach(var (h,c,ilk,sonraki) in new[]{
                ("sancak","m","Göktay","Sunuyar"),("sancak","f","Narlay","Sereren"),
                ("ocak","m","Mokmoz","Zuluhun"),("ocak","f","Mazha","Yazagul")})
            {
                Bekle(await dunya.AdOner(ekran,h,c,"",4151)==ilk,"Ad zarı "+h+c);
                Bekle(await dunya.AdOner(ekran,h,c," "+ilk+" ",4151)==sonraki,"Adı atla");
                Bekle(await dunya.AdSorun(ekran,ilk)=="","Geçerli ad");
            }
            foreach(string ad in new[]{"","1Ab","Ça","A B","ÇağrıŞimşek12","A!B"})
                Bekle((await dunya.AdSorun(ekran,ad)).Length>0,"Ad kuralı "+ad);
            var kartlar=new Dictionary<string,KarakterGorunusu>();
            foreach(var (halk,sinif,cins,ad) in new[]{
                ("sancak","rogue","m","ÇağrıŞimşek1"),
                ("ocak","warrior","m","Kragordu"),
                ("sancak","mage","f","İlkışık")})
            {
                var s=katalog.Bul(halk,sinif,cins);
                var g=s.Taslak();
                g.name=ad;
                g.hair=s.hair.Last(x=>x!=0);
                g.beard=s.beard.Last();
                g.hairColor=s.hairColor.Last();
                g.skin=s.skin.Last();
                g.eyeColor=s.eyeColor.Last();
                if(sinif=="rogue") Bekle(g.GorunenSac==0 && g.hair>0,"Kapüşon");
                if(cins=="f")
                {
                    var bozuk=g.Kopya();
                    bozuk.beard=1;
                    await Hesap("char.create",bozuk,"bad-look");
                    bozuk=g.Kopya();
                    bozuk.skin="#ffffff";
                    await Hesap("char.create",bozuk,"bad-look");
                }
                var yeni=await Hesap("char.create",g);
                kartlar.Add(yeni.GetProperty("id").ToString(),g);
                if(kartlar.Count==1)
                {
                    Bekle(await dunya.AdSorun(ekran,"çağrışimşek1")=="Bu ad alınmış.","Kayıtlı ad");
                    var hatali=g.Kopya();
                    hatali.name="çağrışimşek1";
                    await Hesap("char.create",hatali,"name-taken");
                    hatali.name="A B";
                    await Hesap("char.create",hatali,"bad-name");
                }
            }
            await Hesap("char.create",new {name="Dorduncu",race="ocak",cls="mage"},"slots-full");
            foreach(var id in kartlar.Keys)
            {
                await Hesap("char.select",new {id});
                await dunya.Kapat();
                dunya=await YerelDunya.Ac(kok,mod);
                ekran=dunya.YeniEkran();
                var beklenen=kartlar[id];
                var donanim=JsonSerializer.Deserialize<DonanimPlani>(await dunya.KaideJson(ekran,int.Parse(id)),Alanlar);
                Bekle(donanim.halk==beklenen.race && donanim.sinif==beklenen.cls && donanim.cins==beklenen.gender,"Kaide kimliği");
                var acilis=katalog.Bul(beklenen.race,beklenen.cls,beklenen.gender).baslangic;
                Bekle(acilis.Length==donanim.mevcut.Length && acilis.All(a=>donanim.mevcut.Any(x=>x.taban==a.taban &&
                    x.yuva==a.yuva && x.arti==a.arti && x.id>0)),"Kaide gerçek donanımı "+id);
                var liste=await Hesap("char.list",new {});
                Bekle(liste.GetProperty("cur").GetString()==id && liste.GetProperty("chars").GetArrayLength()==3,
                    "Seçili yuva");
                foreach(var k in liste.GetProperty("chars").EnumerateArray())
                    Karsilastir(kartlar[k.GetProperty("id").ToString()],k.GetProperty("look"));
                var giris=await dunya.Gonder(ekran,int.Parse(id),"{\"type\":\"ping\"}",zaman+=5000,5);
                Bekle(giris.Tamam,"Giriş");
                Karsilastir(kartlar[id],JsonSerializer.Deserialize<JsonElement>(giris.DurumJson).GetProperty("char"));
            }
            Console.WriteLine("T11 · 16 kimlik, 256 geçiş, Türkçe ad, dört ad zarı, üç yuva ve görünüşle yeniden açma GEÇTİ");
        }
        finally { await dunya.Kapat(); Directory.Delete(kok,true); }
    }
}
