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
            Bekle(plan.DenemeUyumlu(prova)==!plan.dogrudan &&
                plan.yuvalar.All(y=>y.yuva==Yuva(y)),"Deneme ve komut aynı yuvada "+id);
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
            int n=Array.IndexOf(zirh,id);
            var ters=cikar.secimler.Single();
            if(n>=0 && n<5)
            {
                var ek=tercih.setler.Single();
                var sil=ters.setler.Single();
                Bekle(ek.ad=="Meşin Savaşçı" && sil.ad==ek.ad && ek.once==n && ek.sonra==n+1 &&
                    sil.once==ek.sonra && sil.sonra==ek.once,"Kuşanma ve çıkarmada set sayısı");
                Bekle(ek.etkiler.Select(e=>e.esik).SequenceEqual(new[]{2,4,5}) &&
                    ek.etkiler.All(e=>e.once==(n>=e.esik) && e.sonra==(n+1>=e.esik)) &&
                    sil.etkiler.All(e=>e.once==(n+1>=e.esik) && e.sonra==(n>=e.esik)),"Set eşikleri");
                bool degisti=n==1 || n==3 || n==4;
                Bekle(tercih.SetOzeti==(degisti?" · 1 set bonusu açılır":"") &&
                    ters.SetOzeti==(degisti?" · 1 set bonusu kapanır":""),"Set bildirimi");
                if(n==1) Bekle(ek.etkiler[0].Metin=="2 parça · Açılır · Saldırı +%4" &&
                    sil.etkiler[0].Durum=="Kapanır","Bonus yönü");
            }
            else Bekle(!tercih.SetVar && !ters.SetVar,"Etkilenmeyen set gösterildi");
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
            var deneme=Dene(ids[2]);
            Bekle(plan.DenemeUyumlu(deneme) && !plan.DenemeUyumlu(Dene(ids[0])) &&
                !plan.DenemeUyumlu(null),"Aynı simgeli başka takı");
            var parca=deneme.secimler[1].parcalar.Single(x=>x.id==ids[2]);
            parca.yuva=kok+"1";
            Bekle(!plan.DenemeUyumlu(deneme),"Yanlış ikinci yuva");
            parca.yuva=kok+"2";
            parca.id=ids[0];
            Bekle(!plan.DenemeUyumlu(deneme),"Doğru yuvada yanlış örnek");
            deneme.secimler[1]=null;
            Bekle(!plan.DenemeUyumlu(deneme),"Eksik deneme");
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
            if(zirh.Take(5).Contains(id))
            {
                var yuvalar=detay["setYuvalari"].Deserialize<SetYuvasi[]>(Alanlar);
                Bekle(SetYuvasi.Sayac(yuvalar)=="Set 5/5" && yuvalar.Single(y=>y.secili).id==id,
                    "Profilde kuşanılı set "+id);
            }
            else Bekle(detay["setYuvalari"]==null,"Profilde setsiz eşya "+id);
            Bekle((int)detay["id"]==id && (string)detay["ad"]==(string)x["etiket"],"Ayrıntı "+id);
        }
        Bekle(tekrar.DepoJson()==sabit && kartlar.Select(x=>(int)x["esyaId"]).Distinct().Count()==13,"Salt okunur ekipman");
        // Yalnız önizleme girdisi. Aynı başlık yuvasında iki farklı kademeyi karşılaştır.
        p=p.DeepClone();
        p["lvl"]=65;
        esyalar=p["items"].AsArray();
        int bas=Ekle("a:warrior:1:helm"),el=Ekle("a:warrior:1:gloves");
        int ayni=Ekle("a:warrior:0:helm"),eskiBas=Ekle("u:chitin_w_helm");
        p["nextItem"]=esyalar.Count+1;
        p["heroes"]["h0"]["eq"]=new JsonObject {["helm"]=zirh[0],["chest"]=zirh[1],["gloves"]=el};
        var degisim=Dene(bas).secimler.Single();
        Bekle(degisim.SetOzeti==" · 1 bonus açılır, 1 kapanır" && degisim.setler.Length==2 &&
            degisim.setler[0].ad=="Çırak Demir" && degisim.setler[0].once==1 && degisim.setler[0].sonra==2 &&
            degisim.setler[1].ad=="Meşin Savaşçı" && degisim.setler[1].once==2 && degisim.setler[1].sonra==1,
            "Kademe değişiminde iki ayrı set");
        var sabitSet=Dene(ayni).secimler.Single();
        Bekle(sabitSet.SetOzeti=="" && sabitSet.setler.Single().etkiler.Select(e=>e.Durum)
            .SequenceEqual(new[]{"Etkin","Kapalı","Kapalı"}),"Aynı yuvada iki kez sayılmadı");
        Bekle(Dene(eskiBas).Onerilen<0,"Nitelik şartı eksik başlık");
        Eq()["helm"]=eskiBas;
        var eksikBas=Dene(eskiBas).secimler.Single();
        Bekle(!eksikBas.SetVar && eksikBas.farklar.SequenceEqual(new[]{
            "#"+eskiBas+" zaten etkisiz.","Gösterilen nitelikler aynı."}) &&
            Dene(ayni).secimler.Single().setler.Single().once==1,"Eski kayıtta şartı eksik zırh sayılmadı");
        // Aynı simgeli iki kargı. +3 yuvada kalsa da 188 Güç olmadan katkısı yok.
        int yedek=Ekle("w:lance:0");
        esyalar[yedek-1]["p"]=2;
        esyalar[guc-1]["p"]=3;
        esyalar[guc-1]["nt"]=1;
        p["nextItem"]=esyalar.Count+1;
        p["heroes"]["h0"]["eq"]=new JsonObject {["wr"]=guc};
        foreach(int str in new[]{186,187,188})
        {
            p["heroes"]["h0"]["pts"]["str"]=str-65;
            bool eksik=str<188;
            var takili=Satir(guc);
            var ors=JsonNode.Parse(m.Menu(p.ToJsonString(),"anvil",env.Simdi))["rows"].AsArray()
                .Single(x=>(int)x["esyaId"]==guc);
            Bekle((bool)takili["takili"] && (bool)takili["etkisiz"]==eksik && (bool)ors["etkisiz"]==eksik &&
                (bool)takili["bagli"] && takili["sat"]==null && takili["parcala"]==null && takili["ilan"]==null &&
                !(bool)Satir(yedek)["etkisiz"],"Kargı durumu ve hakları "+str);
            var cikar=Dene(guc).secimler.Single();
            var degistir=Dene(yedek).secimler.Single();
            string uyari="#"+guc+" zaten etkisiz.";
            Bekle(cikar.parcalar.Length==0 && cikar.farklar.SequenceEqual(eksik
                ?new[]{uyari,"Gösterilen nitelikler aynı."}:new[]{"Saldırı  -105","Element hasarı  -15"}),
                "Kargıyı çıkarma "+str);
            Bekle(degistir.parcalar.Single().id==yedek && degistir.farklar.SequenceEqual(eksik
                ?new[]{uyari,"Saldırı  +99","Element hasarı  +10"}:new[]{"Saldırı  -6","Element hasarı  -5"}),
                "Aynı simgeli kargıya geçiş "+str);
        }
        Console.WriteLine($"T19/T20 · {halk} · etkisiz başlık, 186/187/188 Güç ve iki kargının etkin katkısı GEÇTİ");
        Console.WriteLine($"T20 · {halk} · 2/4/5 set eşikleri, aynı yuva, kademe değişimi ve eksik şart GEÇTİ");
        Console.WriteLine($"T20 · {halk} · boş el, iki kılıç, kalkan, yüzde, yan özellik ve takı farkları GEÇTİ");
        Console.WriteLine($"T20 · {halk} · 21 kuşanma ve çıkarma önizlemesi, örnekler ve kayıt bütünlüğü GEÇTİ");
        Console.WriteLine($"T21 · {halk} 13 ekipman yuvası, iki sayfa, örnek ayrımı ve ayrıntı GEÇTİ");
        Console.WriteLine($"T19/T52 · {halk} · 13 yuva, 21 kuşanma, çift el, kalkan, yüzük, küpe, deneme ve onay eşleşmesi, vazgeçme ve tekrar yükleme GEÇTİ");
    }
}
