using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Yalnız geçici kayıtlar. İlerleme ve ön koşullar test için hazırlanır.
static class AnaGorevTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Ana görev · "+neden);
    }
    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }
    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var an=new DunyaOrtami{Simdi=1800000000000,Tohum=51,Botlar=false};
        var gir=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),an);
        Bekle(gir.Tamam,gir.Kod);
        JsonNode Yap(string komut,string ret=null)
        {
            var once=ret==null?null:m.DepoJson();
            var r=m.Gonder(1,komut,an);
            Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && m.DepoJson()==once,komut+" "+r.Kod+" "+r.Mesaj);
            return ret==null?JsonNode.Parse(r.SonucJson):null;
        }
        void Kur(Action<JsonNode> f)
        {
            var d=JsonNode.Parse(m.DepoJson());
            f(d["players"][0]["state"]);
            m.DepoYukle(d.ToJsonString());
        }
        void Yukle()=>m=DunyaMotoru.Olustur(mod,m.DepoJson());
        JsonNode P()=>JsonNode.Parse(m.OyuncuJson(1));
        JsonNode Menu(string k)
        {
            string s=m.Menu(m.OyuncuJson(1),k,an.Simdi);
            Bekle(!s.Contains("undefined") && !s.Contains("NaN"),k+" metni");
            return JsonNode.Parse(s);
        }
        JsonArray Satir(string k)=>Menu(k)["rows"].AsArray();
        string Komut(JsonNode s)=>(string)s["komut"];
        Yap("{\"type\":\"tut.skip\"}");
        string Ad(JsonNode x)=>(string)x["ad"];
        string Yol(JsonNode x)=>(string)x["hedef"];
        string Tus(JsonNode x)=>(string)x["etiket"];
        int Say(string k)=>(int)P()[k];
        string Adim(int n)=>"anaAdim:m"+n.ToString("00");
        string Al(int n)=>JsonSerializer.Serialize(new{type="mq.claim",id="m"+n.ToString("00")});
        string Git(int n)=>Yol(Satir(Adim(n)).Single(x=>Tus(x)=="Git"));
        string Odul(int n)=>Komut(Satir(Adim(n)).Single(x=>Tus(x)=="Ödülü al"));
        var ilk=m.DepoJson();
        var liste=Satir("ana");
        Bekle(liste.Count==18 && Yol(liste[0])==Adim(1) && Yol(liste[1])=="","İlk görev");
        Bekle(Yol(Satir("gunluk")[0])=="sefer","Takipten sefer");
        var tum=new HashSet<string>();
        for(int i=1;i<=16;i++)
        {
            string hedef=Yol(liste[i+1]);
            Bekle(hedef=="anaBolum:"+i,"Bölüm sırası");
            var bolum=Satir(hedef);
            Bekle(bolum.Count==5,"Bölüm boyutu "+hedef);
            foreach(var x in bolum.Skip(1))
            {
                var adim=Yol(x);
                var detay=Satir(adim);
                Bekle(tum.Add(adim) && detay.Count>=3 && detay.All(s=>Komut(s)=="") &&
                    detay.Any(s=>Ad(s).StartsWith("Ödül · ")),"Tekil adım ve ödül "+adim);
                if(adim!=Adim(1))
                    Bekle(Tus(x)=="Kilitli" && detay.Any(s=>Ad(s).StartsWith("Önce · ")),"Ön koşul "+adim);
            }
        }
        Bekle(tum.SetEquals(Enumerable.Range(1,64).Select(Adim)),"Tüm görev kimlikleri");
        foreach(var yol in new[]{"anaBolum:0","anaBolum:01","anaBolum:17","anaAdim:m00","anaAdim:m1",
                "anaAdim:m01:2","anaAdim:__proto__","anaAdim:constructor","anaAdim:m65","anaHazir:1"})
            Bekle(Satir(yol).Count==0,"Sahte yol "+yol);
        Bekle(m.DepoJson()==ilk,"Gezinti kayıt değiştirdi");
        Yap(Al(1),"not-done");
        Yap(Al(2),"locked");
        Yap("{\"type\":\"mq.claim\",\"id\":\"__proto__\"}","bad-quest");
        Kur(p=>p["stats"]["wins"]=1);
        Bekle(Yol(Satir("gunluk")[0])==Adim(1) && Yol(Satir("ana")[1])=="anaHazir" &&
            Yol(Satir("anaHazir").Single())==Adim(1),"Hazır ödül sırası");
        int akce=Say("akce");
        var cevap=Yap(Odul(1));
        Bekle((int)cevap["loot"][0]["n"]==300 && Say("akce")==akce+300,"İlk Kan");
        Yukle();
        Yap(Al(1),"claimed");
        Bekle(Tus(Satir(Adim(1))[0])=="Alındı" && Yol(Satir("ana")[0])==Adim(4) &&
              Git(2)=="canta" && Git(3)=="karakter" && Git(4)=="asama:0:1","Ödül sonrası öncelik");
        var iz=Menu("hud")["hud"]["takip"]["ana"];
        Bekle(Ad(iz).Contains("5. aşamasında kaptanı yen") && Yol(iz)=="asama:0:1","Ana görev isteği");
        Kur(p=>{p["stages"]["1-5"]=3;p["stats"]["upFail"]=1;});
        Yap(Odul(4));
        Bekle(Git(6)=="canta" && Git(7)=="mine","Çanta ve maden");
        Yap(Odul(5));
        Kur(p=>p["lvl"]=10);
        Yap(Odul(9));
        Bekle(Satir(Adim(13)).Any(x=>Ad(x).Contains("12. seviyede")) &&
            Satir(Adim(13)).All(x=>Yol(x)=="") && Git(21)=="uzman","Seviye sınırı");
        Kur(p=>p["lvl"]=12);
        Bekle(Git(13)=="arena","Meydan açılışı");

        // Son bölümün altı koşulunu tek tek çıkar. Son savaşı önceden bitirmek tek başına yetmez.
        int[] gerekli={52,5,13,17,26,46};
        Kur(p=>{p["stages"]["4-25"]=3;p["stages"]["3-25"]=3;p["lvl"]=65;});
        foreach(int eksik in gerekli)
        {
            Kur(p=>{
                var a=new JsonObject();
                foreach(int n in gerekli.Where(k=>k!=eksik)) a["m"+n.ToString("00")]=1;
                p["mq"]["done"]=a;
            });
            var detay=Satir(Adim(56));
            Bekle(Yol(detay.Single(x=>Yol(x)!=""))==Adim(eksik) && detay.All(x=>Komut(x)==""),"Adsız ön koşulu "+eksik);
            Yap(Al(56),"locked");
        }
        Kur(p=>p["mq"]["done"]["m46"]=1);
        Bekle(Git(56)=="asama:0:4","Sisli Çukur");
        int once=Say("yakut");
        Yap(Odul(56));
        Yukle();
        Yap(Al(56),"claimed");
        Bekle(Say("yakut")==once+120 && Tus(Satir(Adim(56))[0])=="Alındı","Son görevde tek ödeme");
        Kur(p=>{for(int n=1;n<=64;n++) p["mq"]["done"]["m"+n.ToString("00")]=1;});
        Yukle();
        Bekle(((string)Menu("ana")["baslik"]).Contains("64/64") && Satir("anaHazir").All(x=>Komut(x)=="" && Yol(x)=="") &&
            Yol(Menu("hud")["hud"]["takip"]["ana"])=="ana" &&
            Satir("gunluk")[0]["hedef"].ToString()=="" && Yol(Satir("gorevOzet")[0])=="ana" &&
            Satir("gorevOzet").All(x=>Komut(x)=="") && Satir(Adim(64)).All(x=>Komut(x)==""),
            "Tamamlanan kayıtta yeniden teklif");
        // Her isteğe bağlı görevi tek başına bırak. Günlük takip ve ayrıntı aynı çantaya gitmeli.
        bool tasli=mod["items.js"].Contains("parcalaBeklenen");
        foreach(int n in new[]{6,35})
        {
            int hedef=n==6?5:20;
            Kur(p=>{
                p["mq"]["done"].AsObject().Remove("m"+n.ToString("00"));
                p["ach"]["c"]["break"]=hedef-2;
                for(int i=0;i<2;i++)
                {
                    int id=(int)p["nextItem"];
                    p["items"].AsArray().Add(new JsonObject { ["id"]=id,["b"]="w:sword:0",["p"]=0,["g"]=0 });
                    p["nextItem"]=id+1;
                }
            });
            Yukle();
            var sabit=m.DepoJson();
            var bilgi=Satir(Adim(n));
            Bekle(Git(n)=="canta" && Yol(Satir("gunluk")[0])=="canta" &&
                  bilgi.Any(x=>Ad(x).Contains("toplam "+hedef+" eşya")) &&
                  bilgi.Any(x=>Ad(x).Contains("Sat ile akçe")) &&
                  bilgi.Any(x=>Ad(x).Contains("taşı da çıkabilir"))==tasli &&
                  bilgi.Any(x=>Ad(x).Contains("Örs Tozu"))==!tasli,"Parçala ve Sat yolu "+n);
            var serbest=Satir(Git(n)).Where(x=>x["sat"]!=null && x["parcala"]!=null).TakeLast(2).ToArray();
            Bekle(serbest.Length==2 && m.DepoJson()==sabit,"Çantaya geçiş ve kayıt "+n);
            Yap((string)serbest[0]["sat"]);
            Bekle(Tus(Satir(Adim(n))[0])==(hedef-1)+"/"+hedef,"Sat sayacı "+n);
            Yap((string)serbest[1]["parcala"]);
            Yukle();
            Bekle(Yol(Satir("gunluk")[0])==Adim(n),"Parçala sonrası teslim "+n);
            Yap(Odul(n));
            Yap(Al(n),"claimed");
        }
        Console.WriteLine($"Ana görev · {halk} · 16 bölüm, 64 görev, seviye kapısı, Adsız için 6 koşul, iki çanta görevi ve tek teslim geçti");
    }
}
