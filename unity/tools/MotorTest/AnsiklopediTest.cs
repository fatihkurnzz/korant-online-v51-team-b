using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class AnsiklopediTest
{
    static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception("Ansiklopedi · "+neden);
    }

    public static void Sina(Dictionary<string,string> mod,bool tumu)
    {
        foreach(var k in new[]{"kitapCanli:../a","kitapCanli:abc\n","kitapCanli:","kitapEsya:3:x",
            "kitapEsya:1:x\"","kitapEsya:1:ş","kitapEsya:2:"})
        {
            try { Ansiklopedi.Sorgu(k); throw new Exception("Yanlış kimlik kabul edildi "+k); }
            catch(ArgumentException) { }
        }
        foreach(string halk in new[]{"sancak","ocak"}) Oyna(mod,halk,tumu);
    }

    static void Oyna(Dictionary<string,string> mod,string halk,bool tam)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami{Simdi=1800000000000,Tohum=23,Botlar=false};
        var yeni=m.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Elara",race=halk,cls="warrior"}),saat);
        Bekle(yeni.Tamam,"Karakter");
        Bekle(m.Gonder(1,"{\"type\":\"tut.skip\"}",saat).Tamam,"Öğretici");
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        p["codex"]["small_bandicoot"]=JsonNode.Parse("{\"k\":37,\"d\":{\"gear\":5}}");
        p["marks"]["werewolf"]=61;
        m.DepoYukle(depo.ToJsonString());
        var once=m.DepoJson();
        string durum=m.OyuncuJson(1);
        int kaynak=0;
        var turler=new HashSet<string>();
        JsonArray Ac(string k,string ara="")
        {
            var sorgu=Ansiklopedi.Sorgu(k);
            string ek=JsonSerializer.Serialize(new{ara});
            if(sorgu!=null)
            {
                var sonuc=m.Gonder(1,sorgu,saat);
                Bekle(sonuc.Tamam,k+" "+sonuc.Kod);
                ek=sonuc.SonucJson;
                if(k.StartsWith("kitapEsya:"))
                    foreach(var x in JsonNode.Parse(ek)["rows"].AsArray()) { kaynak++; turler.Add((string)x["t"]); }
            }
            string ham=m.Menu(durum,k,saat.Simdi,ek);
            Bekle(!ham.Contains("undefined") && !ham.Contains("NaN") && !ham.Contains("Kaynak bilgisi alınamadı") &&
                !ham.Contains("Bilinmeyen ganimet"),k+" · "+ham.Substring(0,Math.Min(300,ham.Length)));
            var menu=JsonNode.Parse(ham);
            var rows=menu["rows"].AsArray();
            Bekle(!string.IsNullOrEmpty((string)menu["baslik"]) && rows.All(x=>string.IsNullOrEmpty((string)x["komut"])),k);
            if(Ansiklopedi.Kartlar(k)) Bekle(DefterDuzeni.Kapasite(k,4)==8 && DefterDuzeni.Sayfa(k,16,5)==2,k+" sayfa");
            return rows;
        }
        string Yol(JsonNode x)=>(string)x["hedef"];
        void YanlisYanit(string yol,string yanit)
        {
            var sayfa=JsonNode.Parse(m.Menu(durum,yol,saat.Simdi,yanit));
            Bekle(sayfa["rows"].AsArray().Count==0,"Başka kaydın ayrıntısı gösterildi · "+yol);
        }
        YanlisYanit("kitapEsya:1:w:sword:0","{\"b\":\"w:sword:0\",\"g\":0,\"rows\":[]}");
        YanlisYanit("kitapCanli:werewolf","{\"mob\":\"small_bandicoot\",\"rows\":[]}");
        var ana=Ac("ansiklopedi");
        Bekle(ana.Count==5 && Yol(ana[0])=="kitapTur","Bölge ve tür bağlantıları");
        var arama=Ac("yaratiklar:1"," KucUK BANDIKUT ");
        Bekle(arama.Count==3 && Yol(arama[2])=="kitapCanli:small_bandicoot" &&
            (string)arama[2]["etiket"]=="37 kesim","Türkçe arama "+arama.ToJsonString().Substring(0,Math.Min(320,arama.ToJsonString().Length)));
        Bekle(Yol(Ac("yaratiklar:1","Bandikut")[2])=="kitapCanli:bandicoot" &&
            Ac("yaratiklar:1","eşleşmez").All(x=>!Yol(x).StartsWith("kitapCanli:")),"Tam ve boş eşleşme");
        var canlilar=new HashSet<string>();
        int iz=0;
        foreach(var yer in ana.Skip(1))
        foreach(var x in Ac(Yol(yer)).Where(x=>Yol(x).StartsWith("kitapCanli:")))
        {
            string k=Yol(x);
            Bekle(canlilar.Add(k) && ProfilPortresi.Yaratik((string)x["yuz"])==k.Substring("kitapCanli:".Length),k+" portre");
            if(!tam && k!="kitapCanli:small_bandicoot" && k!="kitapCanli:werewolf") continue;
            var kart=Ac(k);
            Bekle(kart.Count>=2 && ((string)kart[0]["metin"]).Contains("Zayıflık") &&
                ((string)kart[1]["metin"]).Contains("Kesim başına"),k+" bilgiler");
            if(k=="kitapCanli:small_bandicoot") Bekle(((string)kart[1]["metin"]).Contains("5 kez düştü"),"Kişisel ganimet sayacı");
            foreach(var g in kart.Where(x=>Yol(x).StartsWith("kitapIz:")))
            {
                var secim=Ac(Yol(g));
                Bekle(secim.Count>0 && secim.All(y=>Yol(y).StartsWith("kitapEsya:2:")),"İz önizlemesi");
                iz++;
            }
        }
        Bekle(canlilar.Count==144 && iz==(tam?20:1),"Yaratıklar ve izler "+canlilar.Count+" / "+iz);
        Console.WriteLine($"Kitap · {halk} · {canlilar.Count} yaratık, {iz} iz önizlemesi, arama ve kesim sayacı geçti");
        var kayitlar=new HashSet<string>();
        var ikonlar=new HashSet<string>();
        int okunan=0;
        var tur=Ac("kitapTur");
        foreach(var t in tur)
        {
            var k=Yol(t);
            var liste=Ac(k);
            if(k.StartsWith("kitapSinif:"))
            {
                Bekle(liste.Count==5,k);
                var siniflar=liste.Skip(1).SelectMany(x=>Ac(Yol(x))).Select(Yol).ToArray();
                liste=Ac(Yol(liste[0]));
                Bekle(siniflar.Length==liste.Count && liste.All(x=>siniflar.Contains(Yol(x))),"Zırh sınıfları");
            }
            int son=3;
            foreach(var x in liste)
            {
                var hedef=Yol(x);
                var veri=JsonNode.Parse(Ansiklopedi.Sorgu(hedef));
                string b=(string)veri["b"];
                int g=(int)veri["g"];
                Bekle(kayitlar.Add(hedef) && g<=son && b.Replace(':','_')==(string)x["ikon"],hedef);
                ikonlar.Add(b);
                son=g;
                if(!tam && hedef!="kitapEsya:0:w:sword:0" && hedef!="kitapEsya:1:w:sword:0" &&
                    hedef!="kitapEsya:2:u:kurtcekici" && hedef!="kitapEsya:0:a:warrior:0:helm") continue;
                var detay=Ac(hedef);
                Bekle(detay.Count==2 && (string)detay[0]["ad"]==(string)x["ad"] &&
                    ((string)detay[0]["metin"]).Contains("nitelikleri") && ((string)detay[1]["metin"]).Contains("Yemin Pazarı"),hedef);
                if(hedef=="kitapEsya:0:a:warrior:0:helm")
                    Bekle(((string)detay[0]["metin"]).Contains("Meşin Savaşçı seti"),"Türkçe set adı");
                okunan++;
            }
        }
        Bekle(tur.Count==35 && kayitlar.Count==1247 && ikonlar.Count==698 && okunan==(tam?1247:4),"Eşya kapsamı "+okunan);
        if(tam) Bekle(kaynak==33532 && turler.SetEquals(new[]{"mob","boss","pity","tier","tieru","sealmob","depth","wheel","cal","npc"}),"Kaynak türü");
        Bekle(once==m.DepoJson(),"Kayıt değişti");
        Console.WriteLine($"Kitap · {halk} · {tur.Count} tür, {kayitlar.Count} kayıt, {okunan} ayrıntı, {kaynak} kaynak ve kayıt bütünlüğü geçti");
    }
}
