// Üçüncü tur iş 4 · şehir, harita, menü, taslak ve güvenli alan.
// Yalnız sentetik geçici dünya kullanılır. Gerçek oyuncu kaydı okunmaz, yazılmaz.
// Kullanım (depo kökünden): dotnet run --project unity/tools/SehirDokunmaTest -c Release [-- --harita|--alan|--taslak|--gecikme]
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Korant.Motor;

static partial class Program
{
    static string Kok;
    static int Hata, Gecen;

    static void Bekle(bool ok,string konu)
    {
        if(!ok) throw new Exception(konu);
    }

    static void Kos(string ad,Action is_)
    {
        try { is_(); Gecen++; Console.WriteLine("GEÇTİ · "+ad); }
        catch(Exception e) { Hata++; Console.WriteLine("DÜŞTÜ · "+ad+" · "+(e.InnerException??e).Message); }
    }

    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture=CultureInfo.InvariantCulture;
        Kok=KokBul();
        var mod=Moduller();
        bool Hepsi(string s)=>args.Length==0 || Array.IndexOf(args,s)>=0;
        if(Hepsi("--harita")) Kos("U4-1 Harita levhası → menü eşleşmesi, iki halk, üç yer, klansız ve klanlı",()=>HaritaMenusu(mod));
        if(Hepsi("--alan")) Kos("U4-2 Asimetrik çentik ve jest çubuğu, telefon ve tablet oranları, 44 px levha",GuvenliAlan);
        // U4-3 ayrı dosyada (TaslakTest.cs) ve ayrı yamadadır; ürün yaması UT4_taslak olmadan derlenmez.
        if(Hepsi("--taslak")) TaslakKos(mod);
        if(Hepsi("--gecikme")) Kos("U4-4 Karakter değişince kuyruktaki eski komut ve eski şehir yanıtı",()=>Gecikme(mod).GetAwaiter().GetResult());
        Console.WriteLine($"SehirDokunmaTest · {Gecen} geçti · {Hata} düştü");
        return Hata==0?0:1;
    }

    static partial void TaslakKos(Dictionary<string,string> mod);

    static string KokBul()
    {
        var d=new DirectoryInfo(AppContext.BaseDirectory);
        while(d!=null && !Directory.Exists(Path.Combine(d.FullName,"unity","KorantKesit","Assets"))) d=d.Parent;
        if(d==null) throw new Exception("depo kökü bulunamadı");
        return d.FullName;
    }

    static Dictionary<string,string> Moduller()
    {
        var js=Path.Combine(Kok,"unity","KorantKesit","Assets","StreamingAssets","js");
        var d=new Dictionary<string,string>();
        foreach(var f in SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(js,"liste.json"))))
            d[f]=File.ReadAllText(Path.Combine(js,"shared",f));
        return d;
    }

    // ---------- Sentetik dünya: DunyaMotoru ile aynı komut yolu ----------
    sealed class Dunya
    {
        public DunyaMotoru M;
        public readonly DunyaOrtami Z=new DunyaOrtami { Botlar=false,Simdi=1800000000000,Tohum=41 };
        public Dunya(Dictionary<string,string> mod) { M=DunyaMotoru.Olustur(mod); }
        public JsonNode Durum(int id)=>JsonNode.Parse(M.OyuncuJson(id));
        public DunyaSonucu Ham(int id,string k)
        {
            Z.Simdi+=6100;
            Z.Tohum++;
            return M.Gonder(id,k,Z);
        }
        public JsonNode Yap(int id,string k,string ret=null)
        {
            var r=Ham(id,k);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret,id+" "+k+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        public void Karakter(string ad,string halk,string sinif)
        {
            Z.Simdi+=60000;
            var r=M.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name=ad,race=halk,cls=sinif,gender="m"}),Z);
            Bekle(r.Tamam,"Karakter "+ad+" "+r.Kod);
        }
        // Seviye ve Akçe yalnız geçici test kopyasında hazırlanır. Üyelik dispatch üzerinden değişir.
        public void Hazirla(int lvl,int akce)
        {
            var depo=JsonNode.Parse(M.DepoJson());
            foreach(var x in depo["players"].AsArray()) { x["state"]["lvl"]=lvl; x["state"]["akce"]=akce; }
            M.DepoYukle(depo.ToJsonString());
        }

        // YerelGiris.Getir ile aynı sıra: ping → klan yolu → okuma komutu → menü.
        public (string yol,JsonNode sayfa) Ac(int id,string k)
        {
            Yap(id,"{\"type\":\"ping\"}");
            bool uye=Durum(id)["clan"]!=null;
            if(k=="klan" || k=="uyeler" || k.StartsWith("k_",StringComparison.Ordinal)) k=ToplulukSorgusu.KlanYolu(k,uye);
            string ek="{}";
            if(ToplulukSorgusu.Otag(k))
            {
                Z.Simdi+=6100;
                var o=M.OtagOku(id,k,Z);
                Bekle(o.Tamam,k+" "+o.Kod);
                ek=o.SonucJson;
            }
            else
            {
                string komut=Ansiklopedi.Sorgu(k)??Sefer.Sorgu(k)??ToplulukSorgusu.Oku(k);
                if(komut!=null) ek=Yap(id,komut).ToJsonString();
            }
            if(k=="klan")
            {
                var arama=new KlanArama { Liste=ek };
                ek=JsonSerializer.Serialize(arama.Veri(),new JsonSerializerOptions{IncludeFields=true});
            }
            var json=M.Menu(M.OyuncuJson(id),k,Z.Simdi,ek);
            Bekle(!json.Contains("undefined") && !json.Contains("NaN"),k+" eksik alan");
            return (k,JsonNode.Parse(json));
        }
    }

    // ---------- U4-1 ----------
    // Kaynak: unity/KorantKesit/Assets/Scripts/Sahne/YerelGiris.Harita.cs · YerSec. Switch kaynak dosyadan okunur,
    // eşleşme kayarsa test düşer. Pencere açan dört levha: kral, iki geçit ve Yashka.
    static readonly HashSet<string> Pencere=new HashSet<string>{"king","portal","gate","yashka"};

    static Dictionary<string,string> YerSecHedefleri()
    {
        string kaynak=File.ReadAllText(Path.Combine(Kok,"unity","KorantKesit","Assets","Scripts","Sahne","YerelGiris.Harita.cs"));
        int bas=kaynak.IndexOf("void YerSec(int i)",StringComparison.Ordinal);
        Bekle(bas>0,"YerSec bulunamadı");
        int son=kaynak.IndexOf("bool gecit",bas,StringComparison.Ordinal);
        string govde=kaynak.Substring(bas,son-bas);
        var hedef=new Dictionary<string,string>();
        foreach(Match m in Regex.Matches(govde,@"((?:case ""[^""]+"":\s*)+)Ac\((n\.Id|""([^""]+)"")\);\s*return;"))
            foreach(Match c in Regex.Matches(m.Groups[1].Value,@"case ""([^""]+)"":"))
                hedef[c.Groups[1].Value]=m.Groups[3].Success?m.Groups[3].Value:c.Groups[1].Value;
        Bekle(hedef.Count>=20,"YerSec ayrıştırılamadı · "+hedef.Count);
        return hedef;
    }

    // Unity kaynağından bağımsız beklenen tablo. Kaynak: web tabanı 15e0e4a8 oyun-son/js/ui-hub.js
    // (BUILDINGS2 :51-61, CARSI2 :78-79, npcs :83, kingNpc :93, KLAN :103-105) ve docs/fable/HUD_V21.md:89
    // "Kral Otağı levhası | building#clanhq | pencere Otağ". Web act → Unity menü anahtarı.
    static readonly Dictionary<string,string> WebBeklenen=new Dictionary<string,string>{
        ["clanhq"]="otag",["anvil"]="anvil",["mine"]="mine",["iksir"]="iksir",["wheel"]="wheel",["monument"]="monument",
        ["han"]="han",["ahir"]="ahir",["zaferAniti"]="zaferAniti",["karaborsa"]="karaborsa",["c_silah"]="c_silah",
        ["pazar"]="pazar",["merchant"]="merchant",["child"]="rehber",["k_hq"]="k_hq",["k_hazine"]="k_hazine",
        ["k_gorev"]="k_gorev",["k_av"]="k_av",["k_sancak"]="k_sancak",["k_dukkan"]="k_dukkan"};

    // Web kral diyaloğu son düğmeleri Destan (gateDestan) ve Emrindeyim. Unity kral penceresinde Destan
    // düğmesi bulunmalı ve yalnız kral açıkken görünmeli.
    static void KralDestani()
    {
        string kaynak=File.ReadAllText(Path.Combine(Kok,"unity","KorantKesit","Assets","Scripts","Sahne","YerelGiris.Harita.cs"));
        var m=Regex.Match(kaynak,@"(\w+)=Tus\(p,""[^""]*"",[^;]*\(\)=>Ac\(""destan""\)\);");
        Bekle(m.Success,"Kral penceresinde Destan düğmesi yok");
        Bekle(kaynak.Contains(m.Groups[1].Value+".SetActive(kralMi);"),"Destan düğmesi kral penceresine bağlı değil");
    }

    static void HaritaMenusu(Dictionary<string,string> mod)
    {
        var hedef=YerSecHedefleri();
        foreach(var (id,bek) in WebBeklenen)
            Bekle(hedef.TryGetValue(id,out var gel) && gel==bek,"Web eşliği "+id+" beklenen "+bek+" gelen "+(gel??"yok"));
        foreach(var id in hedef.Keys) Bekle(WebBeklenen.ContainsKey(id),"Web tablosunda olmayan YerSec kimliği "+id);
        KralDestani();
        // Destan girişi her durumda erişilebilir kalmalı: kral levhası başkentte koşulsuz (iki halk, öğretici
        // öncesi/sonrası, klansız/klanlı) ve ana görev izleyicisi Destan adımlarını doğrudan 'destan' sayfasına yollar.
        foreach(bool kragmir in new[]{false,true})
        foreach(int adim in new[]{-1,0,5,8,12})
        foreach(string uyelik in new[]{null,"klan"})
        {
            var h=new SehirHaritasi(kragmir,uyelik,adim);
            Bekle(Enumerable.Range(0,h.Adet).Count(i=>h.Noktalar[i].Id=="king")==1,"Başkentte kral levhası yok · "+kragmir+" "+adim+" "+uyelik);
        }
        string diyar=File.ReadAllText(Path.Combine(Kok,"unity","KorantKesit","Assets","Scripts","Motor","DunyaMotoru.Diyar.cs"));
        Bekle(diyar.Contains("destan:'destan'"),"Görev izleyicisinden Destan yolu");
        var tum=new HashSet<string>();
        int levha=0;
        foreach(bool kragmir in new[]{false,true})
        foreach(int yer in new[]{0,1,2})
        foreach(int adim in new[]{-1,8})
        {
            var h=new SehirHaritasi(kragmir,"klan",adim);
            if(yer>0) Bekle(h.Git(yer),"Yer "+yer);
            for(int i=0;i<h.Adet;i++)
            {
                string id=h.Noktalar[i].Id;
                Bekle(hedef.ContainsKey(id) || Pencere.Contains(id),"Eşlenmeyen levha "+id+" · yer "+yer);
                Bekle(!string.IsNullOrWhiteSpace(h.Noktalar[i].Ad),"Levha adı "+id);
                tum.Add(id);
                levha++;
            }
        }
        // Switch'te olup haritada hiç görünmeyen kimlik yok: eski levhaya bağlı ölü yol kalmamalı.
        foreach(var k in hedef.Keys) Bekle(tum.Contains(k),"Haritada olmayan YerSec kimliği "+k);
        int sayfa=0;
        foreach(string halk in new[]{"sancak","ocak"})
        {
            var d=new Dunya(mod);
            d.Karakter(halk=="sancak"?"Elara":"Işıkhan",halk,"warrior");
            d.Yap(1,"{\"type\":\"tut.skip\"}");
            d.Hazirla(25,15000);
            var hedefler=hedef.Values.Concat(new[]{"yashka","otag"}).Distinct().ToArray();
            // Klansız: Oba levhaları Klan bul sayfasına iner, boş veya hatalı pencere açılmaz.
            foreach(var k in hedefler)
            {
                var (yol,s)=d.Ac(1,k);
                if(k.StartsWith("k_",StringComparison.Ordinal)) Bekle(yol=="klan","Klansız Oba yolu "+k+" → "+yol);
                Bekle(s["rows"]!=null && (s["rows"].AsArray().Count>0 || !string.IsNullOrEmpty((string)s["baslik"])),"Boş pencere "+k);
                sayfa++;
            }
            d.Yap(1,"{\"type\":\"clan.create\",\"name\":\""+(halk=="sancak"?"Ay Işığı":"Kızıl Dağ")+"\"}");
            foreach(var k in hedefler.Where(x=>x.StartsWith("k_",StringComparison.Ordinal)))
            {
                var (yol,s)=d.Ac(1,k);
                Bekle(yol==k && s["rows"].AsArray().Count>0 && (string)s["baslik"]!="Klan Obası","Klanlı Oba yolu "+k);
                sayfa++;
            }
            // Geçit hedefleri: klanlı oyuncu üç yere de gider, bulunduğu yere ikinci kez gitmez.
            var r=new SehirHaritasi(halk=="ocak",(string)d.Durum(1)["clan"],-1);
            Bekle(!r.Gidilir(0) && r.Gidilir(1) && r.Gidilir(2) && r.Git(2) && !r.Gidilir(2) && r.Gidilir(0),"Klanlı geçit");
        }
        Console.WriteLine($"  {hedef.Count} YerSec kimliği, {levha} levha, {sayfa} gerçek menü açılışı");
    }

    // ---------- U4-2 ----------
    static void GuvenliAlan()
    {
        var ekran=new (int en,int boy)[]{(568,320),(667,375),(736,414),(812,375),(844,390),(880,406),(915,412),
            (960,600),(1024,768),(1180,820),(1280,800),(1366,1024),(1600,720),(1920,1200),(2048,1536),(2340,1080),
            (2400,1080),(2732,2048),(3200,1440)};
        // sol, sağ, alt, üst · Android çentiği tek yanda, jest çubuğu altta, tablet sistem çubuğu altta.
        var paylar=new Func<int,int,(int,int,int,int)>[]{
            (w,h)=>(0,0,0,0),(w,h)=>(w*6/100,0,0,0),(w,h)=>(0,w*6/100,0,0),(w,h)=>(w*5/100,w*5/100,0,0),
            (w,h)=>(w*6/100,0,h*5/100,0),(w,h)=>(0,0,h*6/100,h*3/100),(w,h)=>(w*3/100,w*3/100,h*4/100,0)};
        int say=0,alt=0;
        foreach(var (en,boy) in ekran)
        foreach(var pay in paylar)
        {
            var (l,r,b,t)=pay(en,boy);
            float gw=en-l-r,gh=boy-b-t;
            bool olcek=gw>=500 && gh>=300;
            if(!olcek) { alt++; continue; }
            foreach(bool kragmir in new[]{false,true})
            foreach(int yer in new[]{0,1,2})
            foreach(MenuYonu yon in Enum.GetValues<MenuYonu>())
            foreach(bool gizli in new[]{false,true})
            foreach(int takip in yer==0?new[]{-2,-1,0,2,4}:new[]{-2})
            foreach(float resim in new[]{16f/9,2340f/1080,4f/3})
            foreach(float kay in new[]{-1f,0f,.6f})
            {
                var h=new SehirHaritasi(kragmir,"klan",8);
                if(yer>0) h.Git(yer);
                h.Boyut((float)en/boy,resim);
                h.Kaydir(kay,-kay);
                var s=new SehirHaritasi.Serit(gw,gh,yon,gizli,takip!=-2,takip==-2?-1:takip);
                h.Yerlestir(l/(float)en,b/(float)boy,gw/en,gh/boy,s);
                for(int i=0;i<h.Adet;i++)
                {
                    var a=h.Kutu[i];
                    string yerTanimi=$"{en}×{boy} pay {l}/{r}/{b}/{t} yer {yer} {yon} sohbet {(gizli?"gizli":"açık")} takip {takip} levha {i}";
                    Bekle(s.Bos(a.x,a.y,a.w,a.h),"Şeride taşma "+yerTanimi);
                    Bekle(a.x>=0 && a.y>=0 && a.x+a.w<=1.00001f && a.y+a.h<=1.00001f,"Güvenli alan dışı "+yerTanimi);
                    Bekle(a.w*gw>=43.999f && a.h*gh>=43.999f,"44 px altı "+yerTanimi);
                    for(int j=0;j<i;j++)
                    {
                        var c=h.Kutu[j];
                        Bekle(a.x+a.w<=c.x || c.x+c.w<=a.x || a.y+a.h<=c.y || c.y+c.h<=a.y,"Çakışan levha "+yerTanimi);
                    }
                    for(int j=0;j<s.TakipAdet;j++)
                    {
                        var c=s.TakipAlani(j);
                        Bekle(a.x+a.w<=c.x || c.x+c.w<=a.x || a.y+a.h<=c.y || c.y+c.h<=a.y,"İzleyiciyle çakışma "+yerTanimi);
                    }
                }
                say++;
            }
        }
        // Gözlem: Serit en az 500×300 güvenli alan varsayar (SehirHaritasi.cs Serit, en=Math.Max(500,en), boy=Math.Max(300,boy)).
        // 568×320 gibi çok küçük çözünürlükte jest çubuğu güvenli yüksekliği 300 altına indirirse 44 px garantisi oransal düşer.
        var kucuk=new SehirHaritasi.Serit(568,292);
        Console.WriteLine($"  {say} yerleşim · 500×300 altı güvenli alan {alt} durum ölçek dışı; 568×292'de levha yüksekliği {kucuk.Tus*292:F1} px (gözlem)");
    }

    // ---------- U4-4 ----------
    static async Task Gecikme(Dictionary<string,string> mod)
    {
        string dizin=Path.Combine(Path.GetTempPath(),"sehir-gecikme-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(dizin,mod);
        try
        {
            long t=1800000000000;
            long e=d.YeniEkran();
            foreach(var p in new[]{new{name="Elara",race="sancak",cls="mage",gender="f"},new{name="Işıkhan",race="ocak",cls="warrior",gender="m"}})
                Bekle((await d.Hesap(e,"char.create",JsonSerializer.Serialize(p),t+=60000,1)).Tamam,"Karakter");
            var giris=await d.Gonder(e,1,"{\"type\":\"ping\"}",t+=6000,2);
            // Elentha karakteri şehirde. Kuyrukta okuma ve öğretici atlama dururken karakter seçimine dönülür.
            var kuyruk=new List<Task<DunyaSonucu>>();
            for(int i=0;i<24;i++) kuyruk.Add(d.Gonder(e,1,"{\"type\":\"ping\"}",t+=100,(uint)(10+i)));
            var atla=d.Gonder(e,1,"{\"type\":\"tut.skip\"}",t+=100,40);
            var hud=d.Menu(e,giris.DurumJson,"hud",t);
            long yeni=d.YeniEkran();
            int iptal=0;
            foreach(var k in kuyruk)
            {
                try { var r=await k; Bekle(!d.Guncel(r),"Eski yanıt güncel sayıldı"); }
                catch(OperationCanceledException) { iptal++; }
            }
            // Sıra FIFO'dur: kuyrukta öndeki bir okuma çalışma anında iptal edildiyse arkadaki atlama ve şehir
            // yanıtı da ekran değişiminden sonra başlamıştır ve çalışmamalıdır. Hiçbir okuma iptal edilmediyse
            // ekran denetimi işlememiş demektir (ya da kuyruk ekran değişmeden boşalmıştır); iki durumda da test düşer.
            Bekle(iptal>0,"Kuyrukta hiçbir eski okuma iptal edilmedi");
            bool atlandi=true;
            try { var r=await atla; Bekle(!d.Guncel(r),"Eski atlama güncel sayıldı"); }
            catch(OperationCanceledException) { atlandi=false; }
            bool cizildi=true;
            try { await hud; } catch(OperationCanceledException) { cizildi=false; }
            Bekle(!atlandi && !cizildi,"Ekran değiştikten sonra eski atlama veya eski şehir yanıtı çalıştı");
            Bekle(!d.Guncel(giris) && !d.Guncel(e),"Eski oturum");
            try { await d.Gonder(e,1,"{\"type\":\"tut.skip\"}",t,41); throw new Exception("Eski ekrandan yeni komut kabul edildi"); }
            catch(InvalidOperationException) { }
            var ikinci=await d.Gonder(yeni,2,"{\"type\":\"ping\"}",t+=6000,42);
            Bekle(ikinci.Tamam && d.Guncel(ikinci) && ikinci.DurumJson.Contains("Işıkhan"),"Yeni karakter");
            var ilk=await d.Gonder(yeni,1,"{\"type\":\"ping\"}",t+=6000,43);
            bool ayni=JsonNode.Parse(ilk.DurumJson)["tut"].ToJsonString()==JsonNode.Parse(giris.DurumJson)["tut"].ToJsonString();
            Bekle(ayni!=atlandi,atlandi?"Atlama çalıştı ama durum değişmedi":"İptal edilen atlama durumu değiştirdi");
            var sehir=JsonNode.Parse(await d.Menu(yeni,ikinci.DurumJson,"hud",t))["hud"];
            Bekle((string)sehir["ad"]=="Işıkhan","Şehir başlığı yeni karakterin");
            Console.WriteLine($"  kuyrukta iptal edilen okuma {iptal}/24 · eski atlama {(atlandi?"çalıştı (eski ekrana ait)":"iptal")} · eski şehir yanıtı {(cizildi?"döndü":"iptal")}");
        }
        finally
        {
            await d.Kapat();
            if(Directory.Exists(dizin)) Directory.Delete(dizin,true);
        }
    }
}
