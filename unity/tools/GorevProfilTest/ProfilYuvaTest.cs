using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;
using static Oyun;

// UT5-F: kazanılmamış unvan/çerçeve kayıtta dursa da oyuncuya etkin gösterilmez, seçilemez; kayıt ve web aktarımı ham veriyi ve
// gerçek hakları korur. Dört sınıf × iki uzmanlıkta adım adım beceri öğrenme ve dolu beş yuva.
static class ProfilYuvaTest
{
    const long Simdi=1800000000000;
    static int Red, Dolu;

    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(var halk in new[]{"sancak","ocak"}) Profil(mod,halk);
        var beceri=new Agac.Beceri(mod);
        int adim=0;
        foreach(var halk in new[]{"sancak","ocak"})
            foreach(var sinif in new[]{"warrior","rogue","mage","priest"})
                for(int yol=0;yol<2;yol++) adim+=Yuva(mod,beceri,halk,sinif,yol);
        Console.WriteLine($"UT5-F · 2 halk × 4 sınıf × 2 uzmanlık · {adim} öğrenme adımı, açık beceri listesi, {Dolu} dolu yuva görünümü, elle düzen ve {Red} geçersiz düzen reddi GEÇTİ");
    }

    static void Gorunmez(Oyun o,string konu)
    {
        var profil=o.Satir("profil");
        var hud=o.Menu("hud")["hud"];
        Bekle(profil.Any(x=>Ad(x)=="Unvan · Yok") && profil.Any(x=>Ad(x)=="Çerçeve · Otomatik") &&
            (string)hud["kaplama"]=="" && (string)hud["sezon"]=="",konu+" · profil ve şehir");
        var unvan=o.Satir("unvan");
        Bekle(unvan.Any(x=>Ad(x)=="Çekiç Ustası · Kilitli" && Komut(x)=="" && Yol(x)=="basarimHedef:upok") &&
            !unvan.Any(x=>Ad(x).StartsWith("Çekiç Ustası ·") && Tus(x)=="Kaldır"),konu+" · unvan listesi");
        var basarim=o.Satir("basarimHedef:upok");
        Bekle(basarim.Any(x=>Ad(x)=="Unvan · Çekiç Ustası" && Tus(x)=="Kilitli" && Komut(x)==""),konu+" · başarım kartı");
        var cerceve=o.Satir("cerceve");
        Bekle(cerceve.Single(x=>Ad(x)=="Taş Yemini")["komut"].ToString()=="" &&
            cerceve.All(x=>Tus(x)!="Kaldır"),konu+" · çerçeve listesi");
        o.Yap("{\"type\":\"title.set\",\"id\":\"upok\"}","title-locked");
        o.Yap("{\"type\":\"rank.frame\",\"id\":\"ty\"}","bad-frame");
    }

    static void Profil(Dictionary<string,string> mod,string halk)
    {
        var o=new Oyun(mod,halk,"mage",Simdi,92);
        // Elle bozulmuş ya da eski kayıt: seçili alanlar hak listesinde yok.
        o.Kur(p=>{
            p["ach"]["title"]="upok";
            p["ach"]["t"]=new JsonObject{["wins"]=1};
            p["rk"]=JsonNode.Parse("{\"fr\":[\"pd\"],\"sel\":\"ty\"}");
        });
        Gorunmez(o,halk+" ilk açılış");
        SiralamadaUnvan(o,halk,false);
        o.Yukle();
        Gorunmez(o,halk+" kayıt yükleme");
        var p0=o.P();
        Bekle((string)p0["ach"]["title"]=="upok" && (string)p0["rk"]["sel"]=="ty" && (string)p0["rk"]["fr"][0]=="pd" &&
            (int)p0["ach"]["t"]["wins"]==1,"Ham veri yüklemede korunur");
        // Web dışa aktarımıyla aynı biçim ({v, dump}) içe aktarılınca da görünmez kalır.
        var aktarilan=Aktar(mod,o.M.DepoJson());
        var w=new Oyun(mod,aktarilan,Simdi);
        w.Yap("{\"type\":\"ping\"}");
        Gorunmez(w,halk+" web aktarımı");
        // Kazanılmış haklar ise seçilir, kaydet-yükle ve aktarım sonrası aynen görünür.
        o.Yap("{\"type\":\"title.set\",\"id\":\"wins\"}");
        o.Yap("{\"type\":\"rank.frame\",\"id\":\"pd\"}");
        void Etkin(Oyun x,string konu)
        {
            var pr=x.Satir("profil");
            Bekle(pr.Any(r=>Ad(r)=="Unvan · Cenk Eri") && pr.Any(r=>Ad(r)=="Çerçeve · Günün Şampiyonu") &&
                (string)x.Menu("hud")["hud"]["kaplama"]=="pd" &&
                x.Satir("unvan").Any(r=>Ad(r).StartsWith("Cenk Eri ·") && Tus(r)=="Kaldır"),konu);
        }
        Etkin(o,halk+" kazanılmış seçim");
        SiralamadaUnvan(o,halk,true);
        o.Yukle();
        Etkin(o,halk+" kazanılmış seçim yükleme");
        var w2=new Oyun(mod,Aktar(mod,o.M.DepoJson()),Simdi);
        w2.Yap("{\"type\":\"ping\"}");
        Etkin(w2,halk+" kazanılmış seçim aktarım");
        Bekle(JsonNode.DeepEquals(w2.P()["rk"],o.P()["rk"]) && JsonNode.DeepEquals(w2.P()["ach"],o.P()["ach"]),"Aktarımda hak kaybı");
        Console.WriteLine($"UT5-F · {halk} · kazanılmamış unvan/çerçeve kayıtta, yüklemede ve web aktarımında görünmez ve seçilemez; kazanılmış seçimler korunur GEÇTİ");
    }

    // Meydan kaydındaki ti eski veya henüz kazanılmamış olabilir.
    // Kendi sıralama satırı profille aynı hak kontrolünü uygulamalı.
    static void SiralamadaUnvan(Oyun o,string halk,bool hak)
    {
        var yedek=o.M.DepoJson();
        try
        {
            o.Kur(p=>p["lvl"]=12);
            o.Yap("{\"type\":\"arena.list\"}");
            var satir=o.Ac("siralama:p:now:0")["rows"].AsArray().Select(Ad).Single(x=>x.Contains(" · Sen"));
            Bekle(!satir.Contains("Çekiç Ustası"),halk+" sıralamada kilitli unvan");
            Bekle(satir.Contains("[Cenk Eri]")==hak,halk+" sıralamada kazanılmış unvan");
            Console.WriteLine($"UT5-F · {halk} · sıralamada unvan hakkı {hak} GEÇTİ");
        }
        finally { o.M.DepoYukle(yedek); }
    }

    static string Aktar(Dictionary<string,string> mod,string depo)
    {
        string metin="{\"v\":2,\"dump\":"+depo+"}";
        using var akis=new MemoryStream(Encoding.UTF8.GetBytes(metin));
        var k=WebKaydi.Hazirla(akis,mod,Simdi).GetAwaiter().GetResult();
        Bekle(k.KarakterSayisi==1,"Aktarılan karakter");
        return k.Json;
    }

    static int Yuva(Dictionary<string,string> mod,Agac.Beceri b,string halk,string sinif,int yol)
    {
        var o=new Oyun(mod,halk,sinif,Simdi,91);
        o.Kur(p=>{p["lvl"]=65;p["akce"]=1000000;p["freeReset"]["skill"]=3;});
        string[] Act()=>o.P()["heroes"]["h0"]["act"].AsArray().Select(x=>(string)x).ToArray();
        var katalog=b.Katalog["skills"].AsArray().ToDictionary(x=>(string)x["id"],x=>x);
        string Tur(string id)=>(string)katalog[id]["type"];
        string[] AcikAktif()=>b.Acik(o.M.OyuncuJson(1)).Where(id=>Tur(id)=="active").ToArray();
        JsonNode[] AktifSatir()=>o.Satir("skills").Where(x=>Tus(x)=="Tak" || Tus(x)=="Çıkar" || Tus(x)=="Dolu").ToArray();
        string[] Duzen(JsonNode x)=>JsonNode.Parse(Komut(x))["act"].AsArray().Select(y=>(string)y).ToArray();
        var secim=o.Satir("uzman").Where(x=>Tus(x)=="Seç").ToArray();
        Bekle(secim.Length==2,"İki uzmanlık");
        string pathId=(string)JsonNode.Parse(Komut(secim[yol]))["path"];
        o.Yap(Komut(secim[yol]));
        Bekle((string)o.P()["heroes"]["h0"]["path"]==pathId,"Yol");
        // Elle düzen: önerilen beşten birini çıkar ve geri tak.
        void Kontrol(string konu)
        {
            var acik=AcikAktif();
            var satir=AktifSatir();
            var act=Act();
            Bekle(satir.Length==acik.Length && act.Length<=5 && act.All(acik.Contains),konu+" açık aktif sayısı "+satir.Length+"/"+acik.Length);
            if(act.Length==5 && satir.Any(x=>Tus(x)=="Dolu")) Dolu++;
            if(act.Length==5)
                Bekle(satir.Count(x=>Tus(x)=="Çıkar")==5 && satir.Where(x=>Tus(x)=="Dolu").All(x=>Komut(x)=="" &&
                    Ad(x).EndsWith(" · Önce bir yetenek çıkar")),konu+" dolu yuva");
            else
            {
                var tak=satir.Where(x=>Tus(x)=="Tak").Select(x=>Duzen(x).Last()).ToArray();
                Bekle(satir.All(x=>Tus(x)!="Dolu") && tak.Concat(act).OrderBy(x=>x).SequenceEqual(acik.OrderBy(x=>x)),konu+" boş yuva seçenekleri");
            }
        }
        Kontrol("ilk");
        int adim=0;
        var agacSatiri=o.Satir("uzman").Where(x=>Tus(x)=="+5").ToArray();
        // Yol ağacı (ikinci +5 satırı) beş beş öğrenilir; her adımda elle seçilmiş beş yuva korunur.
        // Önerilen düzenden elle düzene geç: bir beceriyi çıkar, aynı ya da yeni bir beceriyi tak.
        {
            var once=Act();
            Bekle(once.Length>0,"Başlangıç becerisi");
            o.Yap(Komut(AktifSatir().First(x=>Tus(x)=="Çıkar")));
            var tak=AktifSatir().Where(x=>Tus(x)=="Tak").ToArray();
            o.Yap(Komut(tak.FirstOrDefault(x=>!once.Contains(Duzen(x).Last()))??tak[0]));
        }
        Bekle((bool?)o.P()["heroes"]["h0"]["mact"]==true,"Elle düzen bayrağı");
        for(int i=0;i<12;i++)
        {
            var arti=o.Satir("uzman").Where(x=>Tus(x)=="+5").ToArray();
            var k=Komut(arti[arti.Length-1]);
            if(k=="") break;
            var once=Act();
            o.Yap(k);
            adim++;
            var sonra=Act();
            if(once.Length==5) Bekle(sonra.SequenceEqual(once),"Dolu yuvada yeni beceri düzeni bozdu "+sinif+" "+pathId);
            else Bekle(sonra.Take(once.Length).SequenceEqual(once),"Boş yuva dolarken elle seçim korunmalı");
            Kontrol(sinif+" "+pathId+" adım "+adim);
        }
        // Dört yuvada yeni açılan beceri boş yuvaya girer, elle seçilenler yerinde kalır.
        if(Act().Length==5)
        {
            var dort=Act().Take(4).ToArray();
            o.Yap(Komut(AktifSatir().Single(x=>Tus(x)=="Çıkar" && !Duzen(x).Contains(Act()[4]))));
            Bekle(Act().SequenceEqual(dort),"Elle çıkarma");
            o.Yukle();
            o.Yap("{\"type\":\"ping\"}");
            Bekle(Act().SequenceEqual(dort) && (bool)o.P()["heroes"]["h0"]["mact"],"Dört yuva yükleme");
            Kontrol("dört yuva");
        }
        // Geçersiz düzenler reddedilir; kayıt değişmez.
        var acikAll=b.Acik(o.M.OyuncuJson(1));
        var aktifler=acikAll.Where(id=>Tur(id)=="active").ToArray();
        var simdi=Act();
        string Set(IEnumerable<string> act){ Red++; return JsonSerializer.Serialize(new{type="loadout.set",act=act.ToArray(),pas=(string)null,ppas=(string)null}); }
        if(aktifler.Length>=6) o.Yap(Set(aktifler.Take(6)),"bad-loadout");
        o.Yap(Set(new[]{simdi[0],simdi[0]}),"bad-loadout");
        var pasif=acikAll.FirstOrDefault(id=>Tur(id)=="passive");
        if(pasif!=null) o.Yap(Set(simdi.Take(3).Append(pasif)),"bad-loadout");
        var baskaSinif=katalog.Values.First(x=>(string)x["cls"]!=sinif && (string)x["type"]=="active");
        o.Yap(Set(simdi.Take(3).Append((string)baskaSinif["id"])),"bad-loadout");
        var digerYol=b.Katalog["paths"].AsObject().First(x=>(string)x.Value["cls"]==sinif && x.Key!=pathId).Key;
        var yabanci=katalog.Values.FirstOrDefault(x=>(string)x["path"]==digerYol && (string)x["type"]=="active");
        if(yabanci!=null) o.Yap(Set(simdi.Take(3).Append((string)yabanci["id"])),"bad-loadout");
        Bekle(Act().SequenceEqual(simdi),"Ret sonrası düzen");
        return adim;
    }
}
