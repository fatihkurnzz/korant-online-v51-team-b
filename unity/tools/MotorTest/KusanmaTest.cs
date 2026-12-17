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
        foreach(var halk in new[]{"sancak","ocak"}) Oyna(mod,halk);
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
        void Tak(int id,string slot,params int[] cikan)
        {
            var plan=Plan(id);
            Bekle(plan.id==id && plan.Onerilen>=0 && plan.yuvalar.Count(x=>x.secili)==1,"Öneri "+id);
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
            var takili=Eq().AsObject().Select(x=>(int)x.Value).ToArray();
            Bekle((int)Eq()[slot]==id && eski.Except(takili).OrderBy(i=>i).SequenceEqual(cikan.OrderBy(i=>i)),
                "Değişen yuva "+slot);
            var sonuc=Satir(id);
            Bekle(sonuc["sat"]==null && sonuc["parcala"]==null && (bool)sonuc["takili"] &&
                (string)JsonNode.Parse((string)sonuc["komut"])["slot"]==slot,"Donanım koruması "+id);
        }
        Bekle(Plan(999).Onerilen<0 && Plan(uyumsuz).engel.Contains("Sınıf") &&
            Plan(guc).engel.Contains("nitelik"),"Eksik eşya, sınıf ve nitelik");
        Tak(sol,"wl");
        Tak(sag,"wr");
        Tak(cift,"wr",sag,sol);
        Tak(sol,"wl",cift);
        Tak(kalkan,"wl",sol);
        Tak(cift,"wr",kalkan);
        Tak(kalkan,"wl",cift);
        Tak(sag,"wr");
        for(int i=0;i<tek.Length;i++) Tak(zirh[i],tek[i]);
        void CiftTak(int[] ids,string kok,string etiket)
        {
            Tak(ids[0],kok+"1");
            Tak(ids[1],kok+"2");
            var plan=Plan(ids[2]);
            Bekle(plan.yuvalar.Select(y=>y.ad).SequenceEqual(new[]{etiket+" 1",etiket+" 2"}),"Yuva adları");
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
        Console.WriteLine($"T21 · {halk} 13 ekipman yuvası, iki sayfa, örnek ayrımı ve ayrıntı GEÇTİ");
        Console.WriteLine($"T19/T52 · {halk} · 13 yuva, 21 kuşanma, çift el, kalkan, yüzük, küpe, vazgeçme ve tekrar yükleme GEÇTİ");
    }
}
