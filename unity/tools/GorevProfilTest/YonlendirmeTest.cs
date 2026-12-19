using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using System.Text.Json.Nodes;
using Korant.Motor;
using static Oyun;

// UT5-A/B/C/E: 64 ana görevin oyuncuya gösterilen yönlendirmesi, seviye ve Destan kilitleri, isteğe bağlı dallar.
// Beklenen değerler menü kodundan değil, ortak ağaçtan (anagorev.js) ve görevin gerçek ilerleme kuralından türetilir.
static class YonlendirmeTest
{
    static readonly string[] Gecersiz={"Geçersiz görev","Geçersiz sefer","Geçersiz zorluk","Kilitli bölüm","Sefer kapalı"};
    // Onaylı ortak kural: go alanı → oyuncunun açacağı menü (web ui-anagorev.js GO ile aynı hedefler; m02 ve m06/m35 çantaya).
    static readonly Dictionary<string,string> GoMenu=new Dictionary<string,string>{
        ["party"]="karakter",["anvil"]="anvil",["mine"]="mine",["quests"]="quests",["market"]="pazar",["wheel"]="wheel",
        ["hall"]="sanDukkan",["meydan"]="arena",["clan"]="klan",["partyPath"]="uzman",["dungeons"]="zindan",["destan"]="destan"};

    public static int Sina(Dictionary<string,string> mod)
    {
        var (mq,unlock,destan)=Agac.Oku(mod);
        Graf(mq);
        int n=0;
        foreach(var halk in new[]{"sancak","ocak"}) n+=Dene(mod,halk,mq,destan);
        return n;
    }

    static void Graf(List<Dugum> mq)
    {
        var by=mq.ToDictionary(x=>x.id);
        Bekle(mq.Count==64 && by.Count==64,"64 tekil görev");
        var bagimli=mq.SelectMany(x=>x.pre.Select(p=>(p,x.id))).GroupBy(x=>x.p).ToDictionary(g=>g.Key,g=>g.Select(x=>x.id).ToArray());
        HashSet<string> Kapanis(IEnumerable<string> kok)
        {
            var s=new HashSet<string>();
            var yigin=new Stack<string>(kok);
            while(yigin.Count>0){ var id=yigin.Pop(); foreach(var p in by[id].pre) if(s.Add(p)) yigin.Push(p); }
            return s;
        }
        // Ana yol ve Destan bağlantıları yalnız ana yol görevlerine dayanır; isteğe bağlı ve rehber görevler hiçbir zorunlu adımı kilitlemez.
        var zorunlu=Kapanis(mq.Where(x=>x.grup=="sefer" || x.grup=="destan_baglantisi").Select(x=>x.id));
        Bekle(zorunlu.All(id=>by[id].grup=="sefer"),"Zorunlu kapanışta yan görev: "+string.Join(",",zorunlu.Where(id=>by[id].grup!="sefer")));
        var adsiz=Kapanis(new[]{"m56"});
        Bekle(!adsiz.Contains("m15") && !adsiz.Contains("m28") && adsiz.All(id=>by[id].grup=="sefer"),"Adsız kapanışı");
        foreach(var x in mq.Where(x=>x.grup=="istege_bagli"))
            Bekle(!bagimli.ContainsKey(x.id),"İsteğe bağlı görevin bağımlısı "+x.id);
        Bekle(!by["m24"].pre.Contains("m28") && !bagimli.ContainsKey("m15") && !bagimli.ContainsKey("m28"),"m15/m28 dalları");
        Bekle(mq.Where(x=>x.id.CompareTo("m57")>=0).All(x=>x.pre.All(p=>p=="m52" || p=="m56")),"m57–64 kapıları");
        // Metinde parantezle verilen açılış seviyesi, görevin gerçek seviye kapısıyla aynı olmalı.
        foreach(var x in mq)
            foreach(Match a in Regex.Matches(x.acik,@"\((\d+)\. seviye"))
                Bekle(int.Parse(a.Groups[1].Value)==x.min,x.id+" metin seviyesi "+a.Value+" ≠ "+x.min);
        Console.WriteLine($"UT5-C · ağaç · 64 görev, zorunlu kapanış {zorunlu.Count} ana yol görevi, Adsız {adsiz.Count} ön koşul, "+
            $"{mq.Count(x=>x.grup=="istege_bagli")} isteğe bağlı görevin bağımlısı yok, m15/m28 kimseyi kilitlemiyor GEÇTİ");
    }

    static int Dene(Dictionary<string,string> mod,string halk,List<Dugum> mq,JsonArray destan)
    {
        var o=new Oyun(mod,halk);
        o.Kur(p=>{p["akce"]=1000000;p["stages"]=new JsonObject();});
        var taban=o.M.DepoJson();
        var by=mq.ToDictionary(x=>x.id);
        int DestanNo(Dugum n)=>n.id=="m32"?4:6;
        void Hazirla(Dugum n,int lvl,int bolge,bool tumAnaYol,bool oncekiDestan=true)
        {
            o.M.DepoYukle(taban);
            o.Kur(p=>{
                p["lvl"]=lvl;
                var d=new JsonObject();
                foreach(var x in n.pre) d[x]=1;
                if(tumAnaYol) foreach(var x in mq) if(x.grup=="sefer" && x.id!=n.id) d[x.id]=1;
                p["mq"]=new JsonObject{["done"]=d};
                var st=new JsonObject();
                if(bolge>1) st[(bolge-1)+"-25"]=3;
                p["stages"]=st;
                if(n.go=="destan")
                {
                    if(p["destan"]==null) p["destan"]=new JsonObject();
                    var dd=new JsonObject();
                    if(oncekiDestan) for(int i=1;i<DestanNo(n);i++) dd[i.ToString()]=1;
                    p["destan"]["done"]=dd;
                }
            });
        }
        // Sefer görevinin gerçek bölgesi: yalnız o bölgenin bütün aşamaları yıldızlanınca biten görev o bölgeye aittir.
        int Bolge(Dugum n)
        {
            if(n.go!="gate") return 0;
            int bulunan=0;
            for(int z=1;z<=4;z++)
            {
                Hazirla(n,Math.Max(n.min,1),0,false);
                o.Kur(p=>{
                    var st=new JsonObject();
                    if(z>1) st[(z-1)+"-25"]=3;
                    for(int i=1;i<=25;i++) st[z+"-"+i]=3;
                    p["stages"]=st;
                });
                var r=o.Satir("anaAdim:"+n.id);
                if(Tus(r.Single(x=>Tus(x)=="Ödülü al" || Ad(x).StartsWith("Ödül · ")))=="Ödülü al")
                { bulunan=z; break; } // açılış için önceki bölgenin son aşaması da yıldızlıdır; en küçük bölge esas
            }
            return bulunan;
        }
        string Beklenen(Dugum n,int z)
        {
            if(n.id=="m02" || n.id=="m06" || n.id=="m35") return "canta";
            if(n.go=="gate") return z>0?"asama:0:"+z:"sefer";
            return GoMenu[n.go];
        }
        // Hedef sayfa, görevin istediği işi gerçekten sunmalı.
        void Ozellik(Dugum n,string h,JsonNode sayfa)
        {
            var rows=sayfa["rows"].AsArray();
            string b=(string)sayfa["baslik"];
            Bekle(rows.Count>0 && !Gecersiz.Contains(b),n.id+" → "+h+" boş sayfa '"+b+"'");
            bool Var(Func<JsonNode,bool> f)=>rows.Any(f);
            bool KomutTur(string tur)=>Var(x=>(Komut(x)??"").Contains("\"type\":\""+tur));
            switch(h)
            {
                case "zindan":
                    string yol=n.acik.Contains("Avcı Seferi")?"avci:000":n.acik.Contains("Mühürlü Oda")?"seal":"yerAlti";
                    Bekle(Var(x=>Yol(x)==yol),n.id+" zindan girişi "+yol);
                    break;
                case "arena": Bekle(Var(x=>(Komut(x)??"").Contains("\"opp\"")),n.id+" Meydan dövüşü"); break;
                // "Bir klana katıl ya da klan kur": açılan sayfa hem arama/katılma yolunu hem kurmayı sunmalı (web: Klan Bul ve Kur).
                case "klan": Bekle(Var(x=>Yol(x)=="yaz:klanAra") && Var(x=>Yol(x)=="yaz:klan" && ((string)x["uyari"]).Contains("kurulsun mu")),n.id+" Klan kur"); break;
                case "sanDukkan": Bekle(KomutTur("hall.up") || Var(x=>Tus(x)=="Şan eksik"),n.id+" Şan Divanı seviyesi"); break;
                case "uzman": Bekle(KomutTur("path.choose"),n.id+" yol seçimi"); break;
                case "destan": Bekle(Var(x=>Yol(x)=="bolum:"+DestanNo(n)),n.id+" Destan bölümü"); break;
                case "pazar": Bekle(Var(x=>Yol(x)=="ilan") || Var(x=>Tus(x)=="Kilitli"),n.id+" Pazar"); break;
                case "wheel": Bekle(KomutTur("wheel.spin"),n.id+" Çark"); break;
                case "karakter": Bekle(Var(x=>Yol(x)=="nitelik" || Yol(x)=="skills" || Yol(x)=="uzman"),n.id+" karakter"); break;
                case "canta": Bekle(Var(x=>x["esyaId"]!=null),n.id+" çanta eşyası"); break;
                default:
                    if(h.StartsWith("asama:0:")) Bekle(rows.Count==25 && Tus(rows[0])!="Kilitli",n.id+" bölge sayfası");
                    break;
            }
        }
        int git=0, kapi=0, tutarli=0;
        var hazirBaslangic=new List<string>();
        foreach(var n in mq)
        {
            int z=Bolge(n);
            int lvl=Math.Max(n.min,1);
            bool anaYol=n.grup=="sefer";
            Hazirla(n,lvl,z,anaYol);
            var d=o.Satir("anaAdim:"+n.id);
            string durum=Tus(d[0]);
            Bekle(durum!="Kilitli" && durum!="Alındı",n.id+" açık değil: "+durum);
            if(d.Any(x=>Tus(x)=="Ödülü al")) { hazirBaslangic.Add(n.id); continue; }
            var g=d.Where(x=>Tus(x)=="Git").ToArray();
            Bekle(g.Length==1 && Ad(g[0])=="Görev hedefine git" && Komut(g[0])=="",n.id+" Git satırı yok");
            string h=Yol(g[0]), beklenen=Beklenen(n,z);
            Bekle(h==beklenen,n.id+" ("+n.go+") → "+h+" beklenen "+beklenen);
            Ozellik(n,h,o.Ac(h));
            git++;
            if(anaYol)
            {
                // Aynı görev ve aynı hedef: Defter takibi, şehir izleyicisi ve birleşik defter.
                Bekle(Yol(o.Satir("gunluk")[0])==h && Yol(o.Menu("hud")["hud"]["takip"]["ana"])==h &&
                    Yol(o.Satir("gorevOzet")[0])==h,n.id+" üç yüzeyde farklı hedef");
                tutarli++;
            }
            if(z>1)
            {
                // Bölge henüz açılmadıysa sefer listesine yönlenir; kilitli bölgeye götürmez.
                o.Kur(p=>p["stages"]=new JsonObject());
                Bekle(Yol(o.Satir("anaAdim:"+n.id).Single(x=>Tus(x)=="Git"))=="sefer",n.id+" kapalı bölge");
            }
            if(n.min>1)
            {
                Hazirla(n,n.min-1,z,anaYol);
                d=o.Satir("anaAdim:"+n.id);
                Bekle(!d.Any(x=>Tus(x)=="Git") && d.Any(x=>Ad(x)=="Görev hedefi "+n.min+". seviyede açılır."),n.id+" seviye gerekçesi");
                if(anaYol)
                    Bekle(Yol(o.Satir("gunluk")[0])=="anaAdim:"+n.id && Yol(o.Menu("hud")["hud"]["takip"]["ana"])=="anaAdim:"+n.id,
                        n.id+" kilitli hedefe yönlenme");
                Kilit(o,n,h);
                kapi++;
            }
            if(n.go=="destan")
            {
                Hazirla(n,n.min,0,false,false);
                d=o.Satir("anaAdim:"+n.id);
                Bekle(!d.Any(x=>Tus(x)=="Git") && d.Any(x=>Ad(x)=="Önceki Destan bölümlerini bitir."),n.id+" Destan gerekçesi");
                var bolum=o.Satir("destan")[DestanNo(n)-1];
                Bekle(Yol(bolum)=="" && Tus(bolum).StartsWith("Önce "),n.id+" Destan sayfası kilidi");
                // Bölüm bitince görev hazır; ödeme tek kez.
                Hazirla(n,n.min,0,false);
                o.Kur(p=>p["destan"]["done"][DestanNo(n).ToString()]=1);
                var once=o.P();
                var odul=o.Satir("anaAdim:"+n.id).Single(x=>Tus(x)=="Ödülü al");
                o.Yap(Komut(odul));
                o.Yukle();
                o.Yap("{\"type\":\"mq.claim\",\"id\":\""+n.id+"\"}","claimed");
                Bekle(Tus(o.Satir("anaAdim:"+n.id)[0])=="Alındı" && !o.Satir("anaAdim:"+n.id).Any(x=>Komut(x)!=""),n.id+" tek teslim");
                var sonra=o.P();
                Bekle(n.id=="m32"?(int)sonra["yakut"]>(int)once["yakut"]:(long)sonra["akce"]>(long)once["akce"],n.id+" ödeme");
                // Ön koşul eksikse Destan bitmiş olsa da kilitli kalır.
                Hazirla(n,n.min,0,false);
                o.Kur(p=>{p["mq"]["done"]=new JsonObject();p["destan"]["done"][DestanNo(n).ToString()]=1;});
                o.Yap("{\"type\":\"mq.claim\",\"id\":\""+n.id+"\"}","locked");
                Bekle(o.Satir("anaAdim:"+n.id).Any(x=>Ad(x)=="Önce · "+by[n.pre[0]].ad && Yol(x)=="anaAdim:"+n.pre[0]),n.id+" ön koşul bağlantısı");
            }
        }
        Bekle(git==64,"Başlangıçta hazır görev: "+string.Join(",",hazirBaslangic));
        Console.WriteLine($"UT5-A/B · {halk} · {git} görevde Git hedefi ve sayfa içeriği, {tutarli} ana yol görevinde üç yüzey eşliği, "+
            $"{kapi} seviye kapısında gerekçe ve gerçek kilit, m32/m43 Destan kilidi ve tek teslim GEÇTİ"+
            (hazirBaslangic.Count>0?" (başlangıçta hazır: "+string.Join(",",hazirBaslangic)+")":""));
        o.M.DepoYukle(taban);
        Oba(o,by["m15"]);
        o.M.DepoYukle(taban);
        IsteğeBagli(o,mq,taban);
        return git;
    }

    // Seviye altındaki oyuncu için özelliğin kendisi de kilitli olmalı (gösterilen gerekçe ile kural aynı).
    static void Kilit(Oyun o,Dugum n,string h)
    {
        switch(h)
        {
            case "arena":
                var r=o.Gonder(ToplulukSorgusu.Oku("arena"));
                Bekle(!r.Tamam && r.Kod=="locked",n.id+" Meydan kilidi "+r.Kod);
                break;
            case "zindan":
                var z=o.Ac("zindan")["rows"].AsArray();
                if(n.acik.Contains("Avcı Seferi")) Bekle(z.Any(x=>Ad(x)=="Avcı Seferi" && Tus(x)=="Sv. "+n.min && Yol(x)==""),n.id+" Avcı kilidi");
                else if(n.acik.Contains("Mühürlü Oda")) Bekle(z.Any(x=>Ad(x)=="Mühürlü Oda" && Tus(x)=="Sv. "+n.min && Yol(x)==""),n.id+" Mühür kilidi");
                else
                {
                    var s=o.Ac("yerAlti").ToJsonString();
                    Bekle(s.Contains("Sv. "+n.min),n.id+" Yeraltı kilidi");
                }
                break;
            case "sanDukkan":
                Bekle(Ad(o.Ac("sanDukkan")["rows"][0])=="Sv. "+n.min+" gerekli",n.id+" Şan Dükkânı kilidi");
                break;
            case "uzman":
                Bekle(o.Satir("uzman").Count(x=>Tus(x)=="Sv. "+n.min)==2,n.id+" uzmanlık kilidi");
                break;
            case "klan":
                var k=o.Gonder(ToplulukSorgusu.Oku("klan"));
                Bekle(!k.Tamam && k.Kod=="locked" && k.Mesaj.Contains(n.min+". seviye") &&
                    !o.Satir("sosyal").Any(x=>Yol(x)=="yaz:klan"),n.id+" klan kilidi "+k.Kod);
                break;
            case "destan":
                var b=o.Satir("destan")[n.id=="m32"?3:5];
                Bekle(Tus(b)=="Sv. "+n.min+" · Kilitli" && Yol(b)=="",n.id+" Destan seviye kilidi");
                break;
        }
    }

    // m15: Git ile açılan sayfadan ad gir ve kur (arayüzdeki YeniKlan komutu); görev hazır, ödeme tek kez.
    static void Oba(Oyun o,Dugum n)
    {
        o.Kur(p=>{p["lvl"]=20;p["mq"]=new JsonObject{["done"]=new JsonObject{["m12"]=1,["m13"]=1}};});
        var git=Yol(o.Satir("anaAdim:m15").Single(x=>Tus(x)=="Git"));
        var kur=o.Ac(git)["rows"].AsArray().Single(x=>Yol(x)=="yaz:klan");
        long akce=(long)o.P()["akce"];
        o.Yap("{\"type\":\"clan.create\",\"name\":\"Deneme Obası\"}");
        Bekle(o.P()["clan"]!=null && (long)o.P()["akce"]<akce,"Klan kuruldu");
        var odul=o.Satir("anaAdim:m15").Single(x=>Tus(x)=="Ödülü al");
        o.Yap(Komut(odul));
        o.Yukle();
        o.Yap("{\"type\":\"mq.claim\",\"id\":\"m15\"}","claimed");
        Bekle(o.Ac(git)["rows"].AsArray().All(x=>Yol(x)!="yaz:klan"),"Klanlı oyuncuya kurma önerilmez");
        Console.WriteLine($"UT5-A · {o.Halk} · m15 Git → {git} → '{Ad(kur)}' → kur → ödül tek kez GEÇTİ");
    }

    // m15 (klan) ve m28 alınmadan ana yol sürer; Adsız ve m57–64 erişilebilir kalır.
    static void IsteğeBagli(Oyun o,List<Dugum> mq,string taban)
    {
        o.Kur(p=>{
            p["lvl"]=19; // klan henüz açılmamış oyuncu
            var d=new JsonObject();
            foreach(var x in mq) if(x.grup=="sefer" && x.id!="m28" && x.id!="m56" && x.id!="m24") d[x.id]=1;
            p["mq"]=new JsonObject{["done"]=d};
            var st=new JsonObject();
            for(int z=1;z<=4;z++) for(int i=1;i<=25;i++) if(!(z==2 && i>=15)) st[z+"-"+i]=3;
            p["stages"]=st;
        });
        // m28 bitmeden (2-15 yok) m24'ün kendisi kilitlenmez; bölge sonu da yokken yalnız açık kalır.
        Bekle(Tus(o.Satir("anaAdim:m24")[0])=="0/1" && Tus(o.Satir("anaAdim:m28")[0])=="0/1","m24 ve m28 açık");
        Bekle(Tus(o.Satir("anaAdim:m15")[0])=="0/1" && o.Satir("anaAdim:m15").Any(x=>Ad(x)=="Görev hedefi 20. seviyede açılır."),"m15 gerekçesi");
        o.Kur(p=>{p["stages"]["2-25"]=3;});
        o.Yap("{\"type\":\"mq.claim\",\"id\":\"m24\"}");
        Bekle(Tus(o.Satir("anaAdim:m32")[0])!="Kilitli" && Tus(o.Satir("anaAdim:m33")[0])!="Kilitli","m24 sonrası açılanlar");
        // Adsız: m15 ve m28 alınmamışken 4-25 geçilince teslim alınır.
        o.Kur(p=>{p["lvl"]=60;p["stages"]["4-25"]=3;});
        var hazir=o.Satir("anaAdim:m56");
        Bekle(hazir.Any(x=>Tus(x)=="Ödülü al") && !o.P()["mq"]["done"].AsObject().ContainsKey("m15") &&
            !o.P()["mq"]["done"].AsObject().ContainsKey("m28"),"m15/m28 olmadan Adsız teslimi");
        o.Yap(Komut(hazir.Single(x=>Tus(x)=="Ödülü al")));
        foreach(var x in mq.Where(x=>x.id.CompareTo("m57")>=0))
            Bekle(Tus(o.Satir("anaAdim:"+x.id)[0])!="Kilitli",x.id+" m56 sonrası kilitli");
        Bekle(Yol(o.Satir("gunluk")[0])!="" ,"Sıradaki görev");
        o.M.DepoYukle(taban);
        Console.WriteLine($"UT5-C · {o.Halk} · m15 (klan, Sv. 19) ve m28 alınmadan m24, m32, m33, m56 ve m57–64 açık GEÇTİ");
    }
}
