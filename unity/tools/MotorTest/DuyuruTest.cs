using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Duyurular yalnız örnek deponun belgeleridir. Yönetim komutu veya bağlantı gerekmez.
static class DuyuruTest
{
    static void Bekle(bool ok,string aciklama)
    {
        if(!ok) throw new Exception("Duyurular · "+aciklama);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(var (w,h) in new[]{(500,300),(568,320),(780,330),(1024,768),(2200,990)})
        {
            var s=new SehirHaritasi.Serit(w,h);
            var b=s.Merkez(false);
            var n=s.Merkez(true);
            Bekle(b.x>s.Profil && n.x+n.w<1-s.Kaynak && b.x+b.w<n.x &&
                b.w*w>=44 && n.w*w>=44 && n.h*h>=43.99 && b.h*h>=43.99,"Sayaç alanı");
        }
        const long t=1800000000000;
        var env=new DunyaOrtami{Simdi=t-900000,Tohum=51,Botlar=false};
        var m=DunyaMotoru.Olustur(mod);
        foreach(var x in new[]{new{name="Meral",race="sancak"},new{name="Yalın",race="ocak"}})
        {
            var r=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{x.name,x.race,cls="warrior",gender="m"}),env);
            Bekle(r.Tamam,"Karakter "+r.Kod);
            env.Simdi+=60000;
        }
        DunyaSonucu Yap(int id,string komut)
        {
            var r=m.Gonder(id,komut,env);
            Bekle(r.Tamam,komut+" "+r.Kod);
            return r;
        }
        JsonNode Ac(int id,string k)
        {
            var r=Yap(id,ToplulukSorgusu.Oku(k));
            return JsonNode.Parse(m.Menu(r.DurumJson,k,env.Simdi,r.SonucJson));
        }
        for(int id=1;id<=2;id++) Yap(id,"{\"type\":\"tut.skip\"}");
        Bekle(Ac(1,"haberler")["rows"].AsArray().Any(x=>((string)x["ad"]).Contains("Henüz")),"Boş durum");
        Bekle(ToplulukSorgusu.Okundu("haberler",0)==null && ToplulukSorgusu.Okundu("diyarAkisi",12)==null,"İstenmeyen okuma");
        var d=JsonNode.Parse(m.DepoJson());
        JsonArray Belgeler(string ad)
        {
            var docs=d["docs"].AsArray();
            var kayit=docs.FirstOrDefault(q=>(string)q[0]==ad);
            if(kayit==null) { kayit=new JsonArray(ad,new JsonArray()); docs.Add(kayit); }
            return kayit[1].AsArray();
        }
        void Ekle(string ad,string id,long at,object belge)
        {
            Belgeler(ad).Add(new JsonObject{["id"]=id,["json"]=JsonSerializer.Serialize(belge),["ver"]=1,
                ["k1"]=ad=="ann"?"all":"n",["n1"]=at,["n2"]=0});
        }
        var govde=new string('ş',1980)+"\n<kral>🜂 Son";
        for(int i=0;i<32;i++)
        {
            long at=t-32000+i*1000;
            Ekle("news","d"+i,at,new{title=i==31?"BAKIM saati":"Haber "+i,body=i==31?govde:"Açıklama",at,edited=i==31?at+100:0});
        }
        foreach(int i in new[]{0,1,2})
        {
            long at=t+i*60000;
            Ekle("ann","x"+i,at,new{k="plus",text="Kalkan "+i,f="ocak",plus=i+8,at});
        }
        env.Simdi=t+120000;
        m.DepoYukle(d.ToJsonString());
        var once=m.DepoJson();
        var sayi=m.MerkezSayilari(1,env);
        Bekle(sayi.haber==30 && once==m.DepoJson(),"Rozet yazdı veya son 30 hatalı");
        var sayfa=Ac(1,"haberler");
        var liste=sayfa["rows"].AsArray();
        string bas=(string)liste[1]["ad"];
        Bekle((int)sayfa["okunmamis"]==30 && liste.Count==31 && bas.StartsWith("Yeni · BAKIM saati\nBakım") &&
            bas.Contains("Güncellendi") && bas.EndsWith(govde) && ((string)liste[30]["ad"]).StartsWith("Yeni · Haber 2\n"),"Sıra veya gövde");
        Bekle(m.MerkezSayilari(1,env)==sayi,"Açma öncesi okundu");
        var akis=Ac(1,"diyarAkisi")["rows"].AsArray();
        Bekle(((string)akis[1]["ad"]).Contains("+10 basma") && ((string)akis[1]["ad"]).Contains("Kalkan 2") &&
            ((string)akis[3]["ad"]).StartsWith("Sabit · +8"),"Yeni olay ve sabit");
        Bekle(m.MerkezSayilari(1,env).haber==30,"Akış haberleri okudu");
        Yap(1,ToplulukSorgusu.Okundu("haberler",(int)sayfa["okunmamis"]));
        m=DunyaMotoru.Olustur(mod,m.DepoJson());
        var yeni=m.MerkezSayilari(1,env);
        Bekle(yeni.haber==0 && yeni.bildirim==sayi.bildirim && m.MerkezSayilari(2,env).haber==30,"Kişi ya da sayaç karıştı");
        Bekle(!((string)Ac(1,"haberler")["rows"][1]["ad"]).StartsWith("Yeni · ") && bas.StartsWith("Yeni · "),"İlk gösterim");
        env.Simdi=t+299999;
        Bekle(((string)Ac(1,"sohbet:g")["rows"][0]["ad"]).Contains("Kalkan 0"),"Sabit erken değişti");
        env.Simdi++;
        Bekle(((string)Ac(1,"sohbet:g")["rows"][0]["ad"]).Contains("Kalkan 2"),"Bekleyen en yeni sabit");
        Bekle(!Ac(1,"sohbet:f")["rows"].AsArray().Any(x=>((string)x["ad"]).Contains("Kalkan 2")),"Halk kanalı");
        string halk=JsonSerializer.Serialize(new{pin=new{k="ann",text="Ferman örneği",at=t,by="Meral"},msgs=Array.Empty<string>()});
        var sabit=JsonNode.Parse(m.Menu(m.OyuncuJson(1),"sohbet:f",env.Simdi,halk))["rows"][0];
        Bekle(((string)sabit["ad"]).Contains("Ferman örneği") && (string)sabit["hedef"]=="oku:","Ferman hedefi");
        d=JsonNode.Parse(m.DepoJson());
        for(int i=0;i<23;i++)
        {
            var at=env.Simdi-100+i;
            Ekle("ann","son"+i,at,new{k="unique",text="Eşsiz "+i,f="sancak",at});
        }
        Ekle("news","son",env.Simdi,new{title="Hediye",body="Son haber",at=env.Simdi});
        m.DepoYukle(d.ToJsonString());
        akis=Ac(1,"diyarAkisi")["rows"].AsArray();
        Bekle(akis.Count==21 && ((string)akis[1]["ad"]).Contains("Eşsiz 22") &&
            ((string)akis[20]["ad"]).Contains("Eşsiz 3") && m.MerkezSayilari(1,env).haber==1,"Son 20 olay ve yeni haber");
        Console.WriteLine("Duyurular · iki halk, 30 haber, 20 olay, 5 dakika, ferman, ayrı sayaçlar ve uzun metin geçti.");
    }
}
