using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class KusanmaTest
{
    static readonly JsonSerializerOptions Alanlar=new JsonSerializerOptions { IncludeFields=true };
    static void Bekle(bool uygun,string konu)
    {
        if(!uygun) throw new Exception("T19 / Kuşanma / "+konu);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        Kamera();
        foreach(var halk in new[]{"sancak","ocak"}) Oyna(mod,halk);
    }

    static void Kamera()
    {
        var a=new DonanimDonusu();
        var b=new DonanimDonusu();
        a.Surukle(30,300,.05f);
        b.Surukle(60,600,.05f);
        Bekle(a.Aci==b.Aci && Math.Abs(a.Aci-345.6)<.001,"Fiziksel dönüş");
        for(int i=0;i<15;i++) a.Ilerle(1f/30,false);
        for(int i=0;i<60;i++) b.Ilerle(1f/120,false);
        Bekle(Math.Abs(a.Aci-b.Aci)<.001 && b.Aci<310,"Kare hızından bağımsız yavaşlama");
        float once=a.Aci;
        Bekle(!a.Ilerle(.02f,true) && !a.Ilerle(.02f,false) && once==a.Aci,"Hareket azaltma");
        for(int i=0;i<120;i++) b.Ilerle(1f/60,false);
        Bekle(!b.Ilerle(.02f,false),"Dönüş durmadı");
        a.Sifirla();
        a.Surukle(-900,0,0);
        Bekle(a.Aci==90 && !a.Ilerle(.1f,false),"DPI yok");
        a.Sifirla();
        Bekle(a.Aci==0,"Ön yüz");
        Bekle(DonanimKamerasi.Boyut(0,500,false)==(0,0) &&
            DonanimKamerasi.Boyut(320,520,false)==(320,520) &&
            DonanimKamerasi.Boyut(3000,1500,true)==(512,256),"Kamera boyutu");
        foreach(int en in new[]{1,317,1024,2560,16384,int.MaxValue})
        foreach(int boy in new[]{1,480,1024,4096,int.MaxValue})
        {
            var n=DonanimKamerasi.Boyut(en,boy,false);
            var d=DonanimKamerasi.Boyut(en,boy,true);
            Bekle(n.en<=1024 && n.boy<=1024 && n.en*n.boy*8<=8388608 &&
                d.en==Math.Max(1,n.en/2) && d.boy==Math.Max(1,n.boy/2) && d.en*d.boy*8<=2097152,
                "RenderTexture sınırı");
        }
        Console.WriteLine("T20 · DPI, 30/120 kare, hareket azaltma ve 30 hedef boyutu GEÇTİ");
    }

    static void Oyna(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var env=new DunyaOrtami {Simdi=1800000000000,Tohum=78,Botlar=false};
        var girdi=new {name="Elara",cls="warrior",race=halk,gender="f"};
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(girdi),env).Tamam,"Karakter");
        Bekle(m.Gonder(1,"{\"type\":\"ping\"}",env).Tamam,"Giriş");
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        p["tut"]["end"]=env.Simdi;
        var esyalar=p["items"].AsArray();
        int Ekle(string b)
        {
            int id=esyalar.Count+1;
            esyalar.Add(new JsonObject {["id"]=id,["b"]=b,["p"]=1,["g"]=0,["x"]=954+id});
            return id;
        }
        int sag=Ekle("w:sword:0"),sol=Ekle("w:sword:0"),cift=Ekle("w:sword2:0"),kalkan=Ekle("w:shield:0");
        int uyumsuz=Ekle("w:dagger:0"), guc=Ekle("w:lance:0");
        var tek=new[]{"helm","chest","gloves","boots","legs","neck","belt"};
        var zirh=tek.Select(k=>Ekle(k=="neck"||k=="belt"?"j:"+k+":0":"a:warrior:0:"+k)).ToArray();
        int[] yuzuk=Enumerable.Range(0,3).Select(i=>Ekle("j:ring:0")).ToArray();
        int[] kupe=Enumerable.Range(0,3).Select(i=>Ekle("j:ear:0")).ToArray();
        p["nextItem"]=esyalar.Count+1;
        m.DepoYukle(depo.ToJsonString());
        KusanmaPlani Plan(int id) => JsonSerializer.Deserialize<KusanmaPlani>(
            m.Menu(p.ToJsonString(),"kusanma",env.Simdi,JsonSerializer.Serialize(new {id})),Alanlar);
        JsonNode Satir(int id) => JsonNode.Parse(m.Menu(p.ToJsonString(),"canta",env.Simdi))["rows"]
            .AsArray().Single(x=>(int)x["esyaId"]==id);
        JsonNode Eq()=>p["heroes"]["h0"]["eq"];
        string Yuva(EkipmanYuvasi y)=>(string)JsonNode.Parse(y.komut)["slot"];
        DonanimPlani Dene(object id)
        {
            string once=m.DepoJson();
            string veri=m.Menu(p.ToJsonString(),"donanim",env.Simdi,JsonSerializer.Serialize(new {id}));
            Bekle(!veri.Contains("komut") && m.DepoJson()==once,"Deneme kaydı veya komutu değiştirdi");
            return JsonSerializer.Deserialize<DonanimPlani>(veri,Alanlar);
        }
        void Ayni(DonanimParcasi[] parcalar,int cikar=0)
        {
            var eq=Eq().AsObject().Where(x=>(int)x.Value!=cikar).ToArray();
            Bekle(eq.Length==parcalar.Length && eq.All(x=>parcalar.Any(y=>y.yuva==x.Key &&
                y.id==(int)x.Value && y.taban==(string)esyalar[y.id-1]["b"] && y.arti==(int)esyalar[y.id-1]["p"] &&
                y.ad.EndsWith("#"+y.id,StringComparison.Ordinal))),"Görünen örnekler kuşanılanlardan farklı");
        }
        void Tak(int id,string slot,params int[] cikan)
        {
            var plan=Plan(id);
            Bekle(plan.id==id && plan.Onerilen>=0 && plan.yuvalar.Count(x=>x.secili)==1,"Öneri "+id);
            var prova=Dene(id);
            Bekle(prova.id==id && !prova.takili && prova.halk==halk && prova.sinif=="warrior" &&
                prova.cins=="f" && prova.Onerilen==plan.Onerilen && prova.secimler.Length==plan.yuvalar.Length,
                "Seçili deneme "+id);
            Ayni(prova.mevcut);
            var tercih=prova.secimler[Array.FindIndex(plan.yuvalar,x=>Yuva(x)==slot)];
            Bekle(cikan.All(i=>tercih.once.Split('\n').Any(x=>x.EndsWith("#"+i,StringComparison.Ordinal))) &&
                tercih.sonra==prova.ad,"Önce ve sonra");
            var hedef=plan.yuvalar.Single(y=>Yuva(y)==slot);
            Bekle(hedef.bos==(cikan.Length==0) && plan.dogrudan==(plan.yuvalar.Length==1&&hedef.bos),"Boşluk "+slot);
            Bekle(cikan.All(i=>hedef.ozet.Split('\n').Any(x=>x.EndsWith("#"+i,StringComparison.Ordinal))) &&
                hedef.ozet.Count(c=>c=='#')==cikan.Length,"Çıkacak eşyalar "+hedef.ozet);
            var once=m.DepoJson();
            var satir=Satir(id);
            Bekle((bool)satir["kusan"],"Kuşanma bağlantısı");
            // Varsayılan öneriyi, oyunun yuva belirtilmeden verdiği gerçek kararla karşılaştır.
            env.Simdi+=5000;
            var varsayilan=m.Gonder(1,(string)satir["komut"],env);
            Bekle(varsayilan.Tamam && (string)JsonNode.Parse(varsayilan.SonucJson)["slot"]==Yuva(plan.yuvalar[plan.Onerilen]),
                "Motorun varsayılan yuvası "+id);
            m.DepoYukle(once);
            var onay=new TekOnay<string>();
            onay.Ac(hedef.komut);
            onay.Vazgec();
            Bekle(onay.Al()==null && m.DepoJson()==once,"Vazgeçme");
            var eski=Eq().AsObject().Select(x=>(int)x.Value).ToArray();
            onay.Ac(plan.yuvalar[plan.Onerilen].komut);
            onay.Ac(hedef.komut);
            var r=m.Gonder(1,onay.Al(),env);
            Bekle(r.Tamam && onay.Al()==null,"Tek komut "+r.Kod);
            p=JsonNode.Parse(r.DurumJson);
            Ayni(tercih.parcalar);
            var cikar=Dene(id);
            Bekle(cikar.takili && cikar.Onerilen==0 && cikar.secimler.Length==1,"Çıkarma");
            Ayni(cikar.mevcut);
            Ayni(cikar.secimler[0].parcalar,id);
            var takili=Eq().AsObject().Select(x=>(int)x.Value).ToArray();
            Bekle((int)Eq()[slot]==id && eski.Except(takili).OrderBy(i=>i).SequenceEqual(cikan.OrderBy(i=>i)),
                "Değişen yuva "+slot);
            var sonuc=Satir(id);
            Bekle(sonuc["sat"]==null && sonuc["parcala"]==null && (bool)sonuc["takili"] &&
                (string)JsonNode.Parse((string)sonuc["komut"])["slot"]==slot,"Donanım koruması "+id);
        }
        Bekle(Plan(999).Onerilen<0 && Plan(uyumsuz).engel.Contains("Sınıf") &&
            Plan(guc).engel.Contains("nitelik"),"Eksik eşya, sınıf ve nitelik");
        Bekle(Dene(999).id==0 && Dene("1").id==0 && Dene(uyumsuz).engel.Contains("Sınıf") &&
            Dene(guc).engel.Contains("nitelik") && Dene(guc).Onerilen<0,"Hatalı deneme");
        var ilk=Dene(sag).secimler;
        Bekle(ilk.All(x=>x.farklar.SequenceEqual(new[]{"Saldırı  +7"})),"Boş el farkı");
        esyalar[sag-1]["g"]=1;
        var nadir=Dene(sag).secimler[0];
        Bekle(nadir.farklar.Contains("Saldırı  +10") && nadir.farklar.Count(x=>x.StartsWith("Yeni yan özellik"))==2 &&
            nadir.farklar.Any(x=>x.Contains("+%")) && nadir.SonSayfa==1,"Yan özellik ve ikinci sayfa");
        esyalar[sag-1]["g"]=0;
        Tak(sol,"wl");
        Tak(sag,"wr");
        var ikiEl=Dene(cift).secimler.Single();
        Bekle(ikiEl.farklar.SequenceEqual(new[]{"Saldırı  -2","Kritik  +%2"}),"İki kılıcı birlikte çıkar");
        Tak(cift,"wr",sag,sol);
        Bekle(Dene(cift).secimler.Single().farklar.SequenceEqual(new[]{"Saldırı  -12","Kritik  -%2"}),
            "Çift el çıkarma");
        Tak(sol,"wl",cift);
        Tak(kalkan,"wl",sol);
        Tak(cift,"wr",kalkan);
        Tak(kalkan,"wl",cift);
        Tak(sag,"wr");
        var kalkanli=Dene(cift).secimler.Single();
        Bekle(kalkanli.farklar.SequenceEqual(new[]{"Saldırı  +5","Kritik  +%2","Savunma  -6","Can  -32"}) &&
            kalkanli.SonSayfa==0,"Kalkan ve kılıç birlikte değişir");
        for(int i=0;i<tek.Length;i++) Tak(zirh[i],tek[i]);
        void CiftTak(int[] ids,string kok,string etiket)
        {
            Tak(ids[0],kok+"1");
            Tak(ids[1],kok+"2");
            var plan=Plan(ids[2]);
            Bekle(plan.yuvalar.Select(y=>y.ad).SequenceEqual(new[]{etiket+" 1",etiket+" 2"}),"Yuva adları");
            Bekle(Dene(ids[2]).secimler.All(x=>x.farklar.SequenceEqual(new[]{"Gösterilen nitelikler aynı."})),
                "Aynı taban farklı kimlik");
            Tak(ids[2],kok+"2",ids[1]);
            Bekle((int)Eq()[kok+"1"]==ids[0] && ((string)Satir(ids[2])["ad"]).EndsWith(etiket+" 2"),
                "Birinci örnek korundu");
        }
        CiftTak(yuzuk,"ring","Yüzük");
        CiftTak(kupe,"ear","Küpe");
        var tekrar=DunyaMotoru.Olustur(mod,m.DepoJson());
        var kayit=JsonNode.Parse(tekrar.OyuncuJson(1));
        Bekle(Eq().AsObject().Count==13 && JsonNode.DeepEquals(Eq(),kayit["heroes"]["h0"]["eq"]) &&
            JsonNode.DeepEquals(esyalar,kayit["items"]),"13 yuva ve çanta dönüşü");
        var sabit=tekrar.DepoJson();
        var kartlar=JsonNode.Parse(tekrar.Menu(kayit.ToJsonString(),"ekipman",env.Simdi))["rows"].AsArray();
        Bekle(kartlar.Count==13 && ProfilPortresi.Adet("ekipman")==8,"Ekipman sayfaları");
        foreach(var x in kartlar)
        {
            int id=(int)x["esyaId"];
            var s=Satir(id);
            Bekle((string)x["hedef"]=="profilEsya" && (string)x["komut"]=="" && (string)x["ikon"]==(string)s["ikon"] &&
                ((string)s["ad"]).EndsWith((string)x["ad"],StringComparison.Ordinal),"Profil bağlantısı "+id);
            var detay=JsonNode.Parse(tekrar.Menu(kayit.ToJsonString(),"esyaAyrinti",env.Simdi,JsonSerializer.Serialize(new {id})));
            Bekle((int)detay["id"]==id && (string)detay["ad"]==(string)x["etiket"],"Ayrıntı "+id);
        }
        Bekle(tekrar.DepoJson()==sabit && kartlar.Select(x=>(int)x["esyaId"]).Distinct().Count()==13,"Salt okunur ekipman");
        Console.WriteLine($"T20 · {halk} · boş el, iki kılıç, kalkan, yüzde, yan özellik ve takı farkları GEÇTİ");
        Console.WriteLine($"T20 · {halk} · 21 kuşanma ve çıkarma önizlemesi, örnekler ve kayıt bütünlüğü GEÇTİ");
        Console.WriteLine($"T21 · {halk} 13 ekipman yuvası, iki sayfa, örnek ayrımı ve ayrıntı GEÇTİ");
        Console.WriteLine($"T19/T52 · {halk} · 13 yuva, 21 kuşanma, çift el, kalkan, yüzük, küpe, vazgeçme ve tekrar yükleme GEÇTİ");
    }
}
