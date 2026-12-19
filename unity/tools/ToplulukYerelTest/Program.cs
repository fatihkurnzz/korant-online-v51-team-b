// Üçüncü tur iş 7 · sosyal ve klan, yerel kip sınırı.
// Geçersiz oturum, bayat komut ve eski yanıt hak ya da yetki değiştirmemeli. Reddedilen her komutta bütün depo
// (oyuncular, klanlar, sohbet, arkadaşlık, posta) bayt bayt aynı kalmalı.
// Yalnız sentetik geçici dünya kullanılır; gerçek oyuncu kaydı okunmaz, yazılmaz, kimseye ileti gitmez.
// Kullanım (depo kökünden): dotnet run --project unity/tools/ToplulukYerelTest -c Release [-- --kimlik|--yetki|--gitti|--arkadas|--ekran|--engel]
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class Program
{
    static string Kok;
    static int Hata, Gecen, Red, BosKova;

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
        foreach(var halk in new[]{"sancak","ocak"})
        {
            if(Hepsi("--kimlik")) Kos("U7-1 Var olmayan oyuncu kimliği · "+halk,()=>Kimlik(mod,halk));
            if(Hepsi("--yetki")) Kos("U7-2 Yetki kaybı, çıkarılma ve dağılma sonrası bayat klan komutları · "+halk,()=>Yetki(mod,halk));
            if(Hepsi("--gitti")) Kos("U7-3 Başka klana girmiş başvurana bayat kabul · "+halk,()=>Gitti(mod,halk));
            if(Hepsi("--cift")) Kos("U7-3b İki kapalı klana başvuru, iki lider eşitlemeden önce kabul eder · "+halk,()=>CiftKabul(mod,halk));
            if(Hepsi("--cift")) Kos("U7-3c Eşitlenmemiş çift üyeye reislik devri · "+halk,()=>CiftKabulDevir(mod,halk));
            if(Hepsi("--arkadas")) Kos("U7-4 Geri çekilen istek, engel ve bayat arkadaşlık · "+halk,()=>Arkadas(mod,halk));
            if(Hepsi("--ekran")) Kos("U7-5 Karakter değişince kuyruktaki sosyal komutlar (arkadaşlık, sohbet, engel) · "+halk,()=>Ekran(mod,halk).GetAwaiter().GetResult());
            if(Hepsi("--engel")) Kos("U7-6 Engelleyen oyuncuya klan daveti (gözlem) · "+halk,()=>Engel(mod,halk));
        }
        Console.WriteLine($"ToplulukYerelTest · {Gecen} geçti · {Hata} düştü · {Red} reddedilen komutta depo değişmedi (boş kova yok sayımı {BosKova})");
        return Hata==0?0:1;
    }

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

    static string J(object o)=>JsonSerializer.Serialize(o);

    sealed class Dunya
    {
        public DunyaMotoru M;
        public readonly DunyaOrtami Z=new DunyaOrtami { Botlar=false,Simdi=1800000000000,Tohum=71 };
        public Dunya(Dictionary<string,string> mod,string halk,params string[] adlar)
        {
            M=DunyaMotoru.Olustur(mod);
            foreach(var ad in adlar)
            {
                Z.Simdi+=60000;
                var r=M.HesapIslemi("local","char.create",J(new{name=ad,race=halk,cls="warrior",gender="m"}),Z);
                Bekle(r.Tamam,"Karakter "+ad+" "+r.Kod);
            }
            for(int i=1;i<=adlar.Length;i++) Yap(i,"{\"type\":\"tut.skip\"}");
            // Seviye ve Akçe yalnız geçici test kopyasında; üyelik ve haklar komut yolundan değişir.
            var depo=JsonNode.Parse(M.DepoJson());
            foreach(var x in depo["players"].AsArray()) { x["state"]["lvl"]=25; x["state"]["akce"]=15000; }
            M.DepoYukle(depo.ToJsonString());
        }
        // Bellek deposu bir okumada boş belge kovası açabilir (social.js chatGate store.get('mute') → ["mute",[]]).
        // Boş kova hak, yetki veya içerik taşımaz; karşılaştırmadan çıkarılır, sayısı ayrıca raporlanır.
        public static string Norm(string depo)
        {
            var n=JsonNode.Parse(depo);
            if(n?["docs"] is JsonArray a)
                foreach(var x in a.ToList())
                    if(x is JsonArray c && c.Count==2 && c[1] is JsonArray bos && bos.Count==0) { a.Remove(x); BosKova++; }
            return n.ToJsonString();
        }
        public JsonNode Durum(int id)=>JsonNode.Parse(M.OyuncuJson(id));
        public string Klan(int id)=>(string)Durum(id)["clan"];
        public DunyaSonucu Ham(int id,string k)
        {
            Z.Simdi+=6100;
            Z.Tohum++;
            return M.Gonder(id,k,Z);
        }
        public JsonNode Yap(int id,string k)
        {
            var r=Ham(id,k);
            Bekle(r.Tamam,id+" "+k+" "+r.Kod+" "+r.Mesaj);
            return JsonNode.Parse(r.SonucJson);
        }
        // Reddedilmeli ve bütün depo değişmemeli. kod null ise yalnız ret beklenir.
        public string Degismez(int id,string k,string kod=null)
        {
            string once=M.DepoJson();
            DunyaSonucu r;
            try { r=Ham(id,k); }
            catch(Exception e) { Bekle(Norm(M.DepoJson())==Norm(once),"İstisnadan sonra depo değişti "+id+" "+k); Red++; return "istisna:"+e.GetType().Name; }
            Bekle(!r.Tamam,"Bayat veya geçersiz komut kabul edildi · "+id+" "+k);
            Bekle(kod==null || r.Kod==kod,id+" "+k+" beklenen "+kod+" gelen "+r.Kod);
            Bekle(Norm(M.DepoJson())==Norm(once),"Reddedilen komut depoyu değiştirdi · "+id+" "+k+" "+r.Kod);
            Red++;
            return r.Kod;
        }
    }

    static string Kova(JsonNode depo,string ad)=>depo["docs"].AsArray().FirstOrDefault(x=>(string)x[0]==ad)?[1]?.ToJsonString()??"[]";
    static string Oyuncu(JsonNode depo,int id)=>depo["players"].AsArray().First(x=>(int)x["id"]==id).ToJsonString();

    // Klansız oyuncunun clan.leave komutu hata vermeden döner (clanrules.js clan.leave, C yoksa return).
    // Bu kabul hak değiştirmemeli: klan kovaları, diğer oyuncular, kendi Akçe ve nişanı aynı kalır.
    static void Zararsiz(Dunya d,int id,string k)
    {
        var once=JsonNode.Parse(d.M.DepoJson());
        d.Ham(id,k);
        var sonra=JsonNode.Parse(d.M.DepoJson());
        foreach(var kova in new[]{"clan","clanname","clanidx","inv"}) Bekle(Kova(once,kova)==Kova(sonra,kova),"Klansız ayrılma "+kova+" kovasını değiştirdi");
        foreach(var x in once["players"].AsArray())
        {
            int pid=(int)x["id"];
            var y=sonra["players"].AsArray().First(z=>(int)z["id"]==pid);
            if(pid!=id) Bekle(x.ToJsonString()==y.ToJsonString(),"Klansız ayrılma başka oyuncuyu değiştirdi");
            else foreach(var alan in new[]{"akce","nisan","clan","lvl"})
                Bekle(x["state"][alan]?.ToJsonString()==y["state"][alan]?.ToJsonString(),"Klansız ayrılma "+alan+" değiştirdi");
        }
    }

    static string ClanAdi(string halk,int n)=>(halk=="sancak"?new[]{"Ay Işığı","Gün Sancağı"}:new[]{"Kızıl Dağ","Kara Ocak"})[n];

    // ---------- U7-1 ----------
    static void Kimlik(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk,"Elara","Doruk");
        d.Yap(1,J(new{type="clan.create",name=ClanAdi(halk,0)}));
        string klan=d.Klan(1);
        var komutlar=new[]{"{\"type\":\"ping\"}",J(new{type="clan.apply",id=klan}),J(new{type="clan.donate",n=1000}),
            J(new{type="friend.add",id=1}),J(new{type="chat.send",ch="g",text="selam"}),J(new{type="social.block",id=1}),
            J(new{type="clan.kick",id=1}),J(new{type="clan.transfer",id=99})};
        var kodlar=new SortedSet<string>();
        foreach(int pid in new[]{99,0,-1,int.MaxValue})
        foreach(var k in komutlar) kodlar.Add(d.Degismez(pid,k));
        // Var olan oyuncu, var olmayan alıcı ve hedef.
        d.Degismez(2,J(new{type="chat.send",ch="p",to=99,text="selam"}),"no-player");
        d.Degismez(1,J(new{type="clan.invite",id=99}),"no-player");
        d.Degismez(1,J(new{type="clan.invite",id=1}),"bad-target");
        d.Degismez(1,J(new{type="clan.transfer",id=99}));
        d.Degismez(1,J(new{type="clan.kick",id=99}));
        Bekle(d.Klan(1)==klan && d.Klan(2)==null,"Üyelik");
        Console.WriteLine("  ret kodları: "+string.Join(", ",kodlar));
    }

    // ---------- U7-2 ----------
    static void Yetki(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk,"Elara","Doruk","Asena");
        d.Yap(1,J(new{type="clan.create",name=ClanAdi(halk,0)}));
        string klan=d.Klan(1);
        d.Yap(1,J(new{type="clan.settings",open=false}));
        d.Yap(2,J(new{type="clan.apply",id=klan}));
        d.Yap(1,J(new{type="clan.accept",id=2}));
        // Üyelik oyuncu belgesine ping sırasında eşitlenir (clanrules.js after); sahne her okumadan önce ping atar.
        d.Yap(2,"{\"type\":\"ping\"}");
        Bekle(d.Klan(2)==klan,"Kabul sonrası üyelik");
        d.Yap(3,J(new{type="clan.apply",id=klan}));
        d.Yap(1,J(new{type="clan.rank",id=2,rank="yardimci"}));
        // Yardımcıyken hazırlanmış ama gönderilmemiş işlemler (eski menü yanıtı).
        var bayat=new[]{J(new{type="clan.accept",id=3}),J(new{type="clan.reject",id=3}),J(new{type="clan.invite",id=3}),
            J(new{type="clan.settings",notice="Bayat duyuru"}),J(new{type="clan.settings",open=true})};
        d.Yap(1,J(new{type="clan.rank",id=2,rank="uye"}));
        foreach(var k in bayat) d.Degismez(2,k,"no-perm");
        Bekle(d.Klan(3)==null,"Düşen yetkiyle başvuru kabul edilmedi");
        d.Yap(1,J(new{type="clan.accept",id=3}));
        d.Yap(3,"{\"type\":\"ping\"}");
        Bekle(d.Klan(3)==klan,"Asena üye");
        d.Yap(2,J(new{type="clan.donate",n=1000}));
        d.Yap(1,J(new{type="clan.kick",id=2}));
        // Çıkarılan üyenin eski oturumu: bağış, dükkân, görev, posta, sohbet, ayrılma ve yönetim.
        var uye=new[]{J(new{type="clan.donate",n=1000}),J(new{type="clan.buy",id="tas0"}),J(new{type="clan.quest",id="av"}),
            J(new{type="clan.mail",text="Bayat posta"}),J(new{type="chat.send",ch="c",text="Bayat klan iletisi"}),
            J(new{type="clan.leave"}),J(new{type="clan.kick",id=3}),J(new{type="clan.rank",id=3,rank="kidemli"}),
            J(new{type="clan.transfer",id=3}),J(new{type="clan.hqup",id="demirhane"})};
        // Eşitleme ping'inden önce çıkarılan üyenin kendi ayrılma komutu yalnız kendi klan alanını temizler
        // (clanrules.js clan.leave: üye listede yoksa klan belgesine dokunmadan döner). Klan ve diğer oyuncular aynı kalmalı.
        var ayril=uye.Single(x=>x.Contains("clan.leave"));
        foreach(var k in uye.Where(x=>x!=ayril)) d.Degismez(2,k);
        var onceAyril=JsonNode.Parse(d.M.DepoJson());
        var ra=d.Ham(2,ayril);
        var sonraAyril=JsonNode.Parse(d.M.DepoJson());
        Bekle(Kova(onceAyril,"clan")==Kova(sonraAyril,"clan") && Kova(onceAyril,"clanname")==Kova(sonraAyril,"clanname"),"Çıkarılan üyenin ayrılması klan belgesini değiştirdi");
        Bekle(Oyuncu(onceAyril,1)==Oyuncu(sonraAyril,1) && Oyuncu(onceAyril,3)==Oyuncu(sonraAyril,3),"Çıkarılan üyenin ayrılması başka oyuncuyu değiştirdi");
        Console.WriteLine("  çıkarılan üyenin eşitleme öncesi ayrılması: "+(ra.Tamam?"kabul (yalnız kendi alanı)":"ret "+ra.Kod));
        d.Yap(2,"{\"type\":\"ping\"}");
        foreach(var k in uye.Where(x=>x!=ayril)) d.Degismez(2,k);
        Zararsiz(d,2,ayril);
        Bekle(d.Klan(2)==null && (int)d.Durum(2)["akce"]==14000 && (int)d.Durum(2)["nisan"]==(int)onceAyril["players"].AsArray().First(x=>(int)x["id"]==2)["state"]["nisan"],
            "Çıkarılan üyenin Akçesi yalnız ilk bağışla azaldı, nişanı korundu");
        // Dağılma: üye ayrılır, reis son üye olarak ayrılır. Eski reis oturumundan hiçbir klan işlemi geçmez.
        d.Yap(3,J(new{type="clan.leave"}));
        d.Yap(1,J(new{type="clan.leave"}));
        Bekle(d.Klan(1)==null && Kova(JsonNode.Parse(d.M.DepoJson()),"clan")=="[]","Son üyeyle dağılma");
        var reis=uye.Concat(new[]{J(new{type="clan.accept",id=2}),J(new{type="clan.invite",id=2}),
            J(new{type="clan.settings",notice="Bayat"}),J(new{type="clan.transfer",id=2})});
        foreach(var k in reis.Where(x=>x!=ayril)) d.Degismez(1,k);
        Zararsiz(d,1,ayril);
        // Dağılan klana başvuru ve katılım.
        d.Degismez(2,J(new{type="clan.apply",id=klan}));
        d.Degismez(2,J(new{type="clan.join",id=klan}));
    }

    // ---------- U7-3 ----------
    static void Gitti(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk,"Elara","Doruk","Kaan");
        d.Yap(1,J(new{type="clan.create",name=ClanAdi(halk,0)}));
        d.Yap(3,J(new{type="clan.create",name=ClanAdi(halk,1)}));
        string a=d.Klan(1),b=d.Klan(3);
        d.Yap(1,J(new{type="clan.settings",open=false}));
        d.Yap(3,J(new{type="clan.settings",open=false}));
        d.Yap(2,J(new{type="clan.apply",id=a}));
        d.Yap(3,J(new{type="clan.invite",id=2}));
        d.Yap(2,J(new{type="clan.join",id=b}));
        Bekle(d.Klan(2)==b,"B klanına katılım");
        var kabul=J(new{type="clan.accept",id=2});
        // İki kabul edilebilir sonuç: katılım başvuruyu zaten düşürdüyse ret (no-apply, depo aynı);
        // başvuru kaldıysa clanrules.js 'gone' yolu başvuruyu siler, üyelik vermez.
        string once=Dunya.Norm(d.M.DepoJson());
        var r=d.Ham(1,kabul);
        if(r.Tamam) Bekle(JsonNode.Parse(r.SonucJson)?["gone"]?.GetValue<bool>()==true,"Bayat kabul 'gone' dönmeli · "+r.SonucJson);
        else Bekle(r.Kod=="no-apply" && Dunya.Norm(d.M.DepoJson())==once,"Bayat kabul reddi · "+r.Kod);
        Console.WriteLine("  bayat kabul sonucu: "+(r.Tamam?"gone":r.Kod));
        Bekle(d.Klan(2)==b,"Bayat kabul başvuranı A klanına taşımadı");
        d.Degismez(1,kabul,"no-apply");
        // B klanından da çıkarılırsa A'nın düşmüş başvurusu dirilmez.
        d.Yap(3,J(new{type="clan.kick",id=2}));
        d.Yap(2,"{\"type\":\"ping\"}");
        d.Degismez(1,kabul,"no-apply");
        Bekle(d.Klan(2)==null,"Çıkarılan oyuncu A klanına geçmedi");
    }

    // Başvuran iki klana başvurur; iki lider, başvuranın üyeliği oyuncu belgesine eşitlenmeden kabul eder.
    // Beklenen: başvuran eşitlemeden sonra tek bir klanın üye listesinde bulunur.
    static void CiftKabul(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk,"Elara","Doruk","Kaan");
        d.Yap(1,J(new{type="clan.create",name=ClanAdi(halk,0)}));
        d.Yap(3,J(new{type="clan.create",name=ClanAdi(halk,1)}));
        string a=d.Klan(1),b=d.Klan(3);
        d.Yap(1,J(new{type="clan.settings",open=false}));
        d.Yap(3,J(new{type="clan.settings",open=false}));
        d.Yap(2,J(new{type="clan.apply",id=a}));
        var ikinci=d.Ham(2,J(new{type="clan.apply",id=b}));
        if(!ikinci.Tamam) { Console.WriteLine("  ikinci başvuru reddedildi: "+ikinci.Kod); return; }
        d.Yap(1,J(new{type="clan.accept",id=2}));
        var r=d.Ham(3,J(new{type="clan.accept",id=2}));
        Console.WriteLine("  ikinci kabul: "+(r.Tamam?(r.SonucJson??"tamam"):r.Kod));
        int Uyelik()
        {
            int n=0;
            foreach(var c in JsonNode.Parse(Kova(JsonNode.Parse(d.M.DepoJson()),"clan")).AsArray())
                if(JsonNode.Parse((string)c["json"])["members"].AsArray().Any(m=>m["id"]?.ToString()=="2")) n++;
            return n;
        }
        int once=Uyelik();
        Console.WriteLine($"  eşitleme öncesi üye listesinde bulunduğu klan sayısı {once}");
        d.Yap(2,"{\"type\":\"ping\"}");
        int uyelik=Uyelik();
        Console.WriteLine($"  eşitleme sonrası Doruk'un klanı {(d.Klan(2)==a?"A":d.Klan(2)==b?"B":"yok")} · üye listesinde bulunduğu klan sayısı {uyelik}");
        Bekle(uyelik==1,"Başvuran "+uyelik+" klanın üye listesinde");
        Bekle(d.Klan(2)==a || d.Klan(2)==b,"Oyuncu belgesinde klan");
        Bekle(once<=2,"Eşitleme öncesi");
    }

    // Aynı durumda B lideri, eşitlenmemiş başvuranı reis yapar. Eşitlemede başvuran B'den düşerse
    // B'nin reisi üye listesinde kalmalı (lidersiz klan olmamalı). Yerel kipte karakter değiştirerek ulaşılır.
    static void CiftKabulDevir(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk,"Elara","Doruk","Kaan");
        d.Yap(1,J(new{type="clan.create",name=ClanAdi(halk,0)}));
        d.Yap(3,J(new{type="clan.create",name=ClanAdi(halk,1)}));
        string a=d.Klan(1),b=d.Klan(3);
        d.Yap(1,J(new{type="clan.settings",open=false}));
        d.Yap(3,J(new{type="clan.settings",open=false}));
        d.Yap(2,J(new{type="clan.apply",id=a}));
        d.Yap(2,J(new{type="clan.apply",id=b}));
        d.Yap(1,J(new{type="clan.accept",id=2}));
        d.Yap(3,J(new{type="clan.accept",id=2}));
        var devir=d.Ham(3,J(new{type="clan.transfer",id=2}));
        Console.WriteLine("  eşitlenmemiş başvurana devir: "+(devir.Tamam?"kabul":devir.Kod));
        if(!devir.Tamam) return;
        foreach(int id in new[]{2,3}) d.Yap(id,"{\"type\":\"ping\"}");
        var depo=JsonNode.Parse(d.M.DepoJson());
        foreach(var c in JsonNode.Parse(Kova(depo,"clan")).AsArray())
        {
            var belge=JsonNode.Parse((string)c["json"]);
            string reis=belge["leader"]?.ToString();
            var uyeler=belge["members"].AsArray().Select(m=>m["id"]?.ToString()).ToList();
            var rutbe=string.Join(",",belge["members"].AsArray().Select(m=>m["id"]+":"+m["rank"]));
            Console.WriteLine($"  {belge["name"]} · reis {reis} · üyeler {rutbe}");
            Bekle(belge["members"].AsArray().Count(m=>(string)m["rank"]=="reis")<=1,"Birden çok reis");
            Bekle(uyeler.Contains(reis),"Klanın reisi üye listesinde değil · "+belge["name"]+" reis "+reis);
        }
        Bekle(d.Klan(2)==a || d.Klan(2)==b,"Oyuncu belgesinde klan");
    }

    // ---------- U7-4 ----------
    static void Arkadas(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk,"Elara","Doruk");
        d.Yap(1,J(new{type="friend.add",id=2}));
        d.Yap(1,J(new{type="friend.cancel",id=2}));
        d.Degismez(2,J(new{type="friend.accept",id=1}),"no-request");
        d.Degismez(2,J(new{type="friend.decline",id=1}),"no-request");
        d.Yap(1,J(new{type="friend.add",id=2}));
        d.Yap(2,J(new{type="friend.accept",id=1}));
        d.Degismez(2,J(new{type="friend.accept",id=1}),"no-request");
        d.Yap(2,J(new{type="friend.remove",id=1}));
        d.Degismez(1,J(new{type="friend.remove",id=2}),"not-friend");
        d.Yap(2,J(new{type="social.block",id=1}));
        d.Degismez(1,J(new{type="friend.add",id=2}),"blocked");
        d.Degismez(2,J(new{type="friend.add",id=1}),"you-blocked");
        string kod=d.Degismez(1,J(new{type="chat.send",ch="p",to=2,text="Bayat özel ileti"}));
        Console.WriteLine("  engelli özel ileti reddi: "+kod);
    }

    // ---------- U7-5 ----------
    static async Task Ekran(Dictionary<string,string> mod,string halk)
    {
        string dizin=Path.Combine(Path.GetTempPath(),"topluluk-ekran-"+Guid.NewGuid().ToString("N"));
        var d=await YerelDunya.Ac(dizin,mod);
        try
        {
            long t=1800000000000;
            long e=d.YeniEkran();
            foreach(var ad in new[]{"Elara","Doruk"})
                Bekle((await d.Hesap(e,"char.create",J(new{name=ad,race=halk,cls="warrior",gender="m"}),t+=60000,1)).Tamam,"Karakter");
            for(int i=1;i<=2;i++) Bekle((await d.Gonder(e,i,"{\"type\":\"tut.skip\"}",t+=6000,2)).Tamam,"Öğretici");
            var kuyruk=new List<Task<DunyaSonucu>>();
            for(int i=0;i<16;i++) kuyruk.Add(d.Gonder(e,1,"{\"type\":\"ping\"}",t+=100,(uint)(10+i)));
            var sosyal=new[]{J(new{type="friend.add",id=2}),J(new{type="chat.send",ch="g",text="Eski ekran iletisi"}),
                J(new{type="chat.send",ch="p",to=2,text="Eski ekran özel"}),J(new{type="social.block",id=2})};
            var arka=sosyal.Select((k,i)=>d.Gonder(e,1,k,t+=100,(uint)(40+i))).ToList();
            long yeni=d.YeniEkran();
            int iptal=0;
            foreach(var k in kuyruk) { try { var r=await k; Bekle(!d.Guncel(r),"Eski yanıt güncel"); } catch(OperationCanceledException) { iptal++; } }
            Bekle(iptal>0,"Kuyrukta hiçbir eski okuma iptal edilmedi");
            foreach(var k in arka)
            {
                bool calisti=true;
                try { await k; } catch(OperationCanceledException) { calisti=false; }
                Bekle(!calisti,"Ekran değiştikten sonra eski sosyal komut çalıştı");
            }
            var liste=JsonNode.Parse((await d.Gonder(yeni,1,"{\"type\":\"friend.list\"}",t+=6000,60)).SonucJson);
            Bekle(!liste.ToJsonString().Contains("Doruk"),"Arkadaşlık isteği oluşmadı · "+liste.ToJsonString());
            var ozel=await d.Gonder(yeni,1,J(new{type="chat.send",ch="p",to=2,text="Yeni ekran"}),t+=6000,61);
            Bekle(ozel.Tamam,"Engel oluşmadı, özel ileti gider · "+ozel.Kod);
            var durum=await d.Gonder(yeni,2,"{\"type\":\"ping\"}",t+=6000,62);
            var genel=(await d.Gonder(yeni,2,ToplulukSorgusu.Oku("sohbet:g"),t+=6000,63)).SonucJson;
            Bekle(!genel.Contains("Eski ekran iletisi"),"Genel kanala eski ileti düşmedi");
            Console.WriteLine($"  iptal edilen okuma {iptal}/16 · 4 sosyal komut iptal");
        }
        finally
        {
            await d.Kapat();
            if(Directory.Exists(dizin)) Directory.Delete(dizin,true);
        }
    }

    // ---------- U7-6 ----------
    // Gözlem testi: kural değişikliği yasak olduğundan sonuç yalnız raporlanır. Arkadaşlık ve özel ileti engeli
    // denetler (social.js friend.add blocksMe, chatGate); clanrules.js clan.invite engeli denetlemez.
    static void Engel(Dictionary<string,string> mod,string halk)
    {
        var d=new Dunya(mod,halk,"Elara","Doruk");
        d.Yap(1,J(new{type="clan.create",name=ClanAdi(halk,0)}));
        d.Yap(2,J(new{type="social.block",id=1}));
        d.Degismez(1,J(new{type="friend.add",id=2}),"blocked");
        var r=d.Ham(1,J(new{type="clan.invite",id=2}));
        Console.WriteLine("  GÖZLEM · engelleyen oyuncuya klan daveti: "+(r.Tamam?"KABUL EDİLDİ (engel denetlenmiyor)":"reddedildi "+r.Kod));
        Bekle(d.Klan(2)==null,"Davet kendiliğinden üyelik vermez");
    }
}
