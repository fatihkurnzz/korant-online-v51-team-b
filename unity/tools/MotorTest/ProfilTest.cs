using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

static class ProfilTest
{
    const long Baslangic=1800000000000, SezonSonu=1802034000000;

    static void Bekle(bool dogru,string mesaj)
    {
        if(!dogru) throw new Exception("T21/T42 · "+mesaj);
    }

    public static void Sina(Dictionary<string,string> mod)
    {
        foreach(string halk in new[]{"sancak","ocak"}) Dene(mod,halk);
    }

    static void Dene(Dictionary<string,string> mod,string halk)
    {
        var m=DunyaMotoru.Olustur(mod);
        var saat=new DunyaOrtami {Simdi=Baslangic,Tohum=92,Botlar=false};
        var ayar=new {name="Alara",race=halk,cls="mage",gender="f"};
        Bekle(m.HesapIslemi("local","char.create",JsonSerializer.Serialize(ayar),saat).Tamam,"Karakter oluşturma");
        void Yap(string komut)
        {
            var r=m.Gonder(1,komut,saat);
            Bekle(r.Tamam,komut+" "+r.Kod+" "+r.Mesaj);
        }
        void Gir() => Yap("{\"type\":\"ping\"}");
        void Ac()
        {
            m=DunyaMotoru.Olustur(mod,m.DepoJson());
            Gir();
        }
        JsonNode Durum()=>JsonNode.Parse(m.OyuncuJson(1));
        JsonNode Menu(string k)=>JsonNode.Parse(m.Menu(m.OyuncuJson(1),k,saat.Simdi));
        JsonArray Liste(string k)=>Menu(k)["rows"].AsArray();
        JsonNode Bul(string k,string ad)=>Liste(k).Single(x=>((string)x["ad"]).StartsWith(ad,StringComparison.Ordinal));
        string Komut(string k,string ad)=>(string)Bul(k,ad)["komut"];
        void Ret(string komut,string kod)
        {
            var once=Durum();
            var r=m.Gonder(1,komut,saat);
            Bekle(!r.Tamam && r.Kod==kod,komut+" için beklenmeyen sonuç "+r.Kod);
            var sonra=Durum();
            foreach(string key in new[]{"ach","rk","akce","yakut","items"})
                Bekle(JsonNode.DeepEquals(once[key],sonra[key]),"Ret sonrası "+key);
        }
        Gir();
        Bekle(Liste("karakter").Any(x=>(string)x["hedef"]=="profil"),"Karakterden profil");
        Bekle(Liste("cerceve").All(x=>(string)x["komut"]=="") && Komut("unvan","Çekiç Ustası")=="","Yeni hesap");
        Ret("{\"type\":\"rank.frame\",\"id\":\"ty\"}","bad-frame");
        Ret("{\"type\":\"title.set\",\"id\":\"upok\"}","title-locked");

        // Yalnız geçici depoda eski oyuncu hakları. Tüm seçimler menüden ve gerçek dispatch üzerinden.
        var depo=JsonNode.Parse(m.DepoJson());
        var p=depo["players"][0]["state"];
        p["tut"]["end"]="done";
        p["rk"]=JsonNode.Parse("{\"fr\":[\"pd\",\"pw\",\"pm\",\"cd\",\"cw\",\"cm\",\"ty\"],\"sel\":\"pd\"}");
        p["ach"]["t"]["upok"]=2;
        p["arena"]["mark"]=JsonNode.Parse("{\"sn\":744,\"l\":3,\"r\":1}");
        m.DepoYukle(depo.ToJsonString());
        Gir();
        var ilk=Durum();
        var yedek=m.DepoJson();
        var eski=JsonNode.Parse(yedek);
        eski["players"][0]["state"]["rk"]=JsonNode.Parse("{\"fr\":[\"eski\"],\"sel\":\"eski\"}");
        m.DepoYukle(eski.ToJsonString());
        Yap(Komut("cerceve","Kayıtlı çerçeve"));
        var eskiHak=Durum()["rk"];
        Bekle(eskiHak["sel"]==null && (string)eskiHak["fr"][0]=="eski" &&
            (string)Liste("cerceve")[0]["komut"]=="","Bilinmeyen hakkı silmeden seçimi kaldır");
        m.DepoYukle(yedek);
        var cerceveler=Liste("cerceve");
        Bekle(cerceveler.Count==7 && (string)Bul("cerceve","Günün Şampiyonu")["etiket"]=="Kaldır","Eski çerçeveler");
        foreach(var c in cerceveler)
        {
            string ad=(string)c["ad"];
            Yap(Komut("cerceve",ad));
            Bekle((string)Bul("profil","Çerçeve")["ad"]=="Çerçeve · "+(ad=="Günün Şampiyonu"?"Yok":ad),ad);
        }
        Yap(Komut("unvan","Çekiç Ustası"));
        Ac();
        Bekle((string)Bul("profil","Çerçeve")["ad"]=="Çerçeve · Taş Yemini" &&
            (string)Bul("profil","Unvan")["ad"]=="Unvan · Çekiç Ustası","İlk yükleme");
        Yap(Komut("unvan","Çekiç Ustası"));
        Bekle(Durum()["ach"]["title"]==null,"Unvan kaldırma");
        Bekle((long)Menu("unvan")["yenile"]==SezonSonu && (long)Menu("profil")["yenile"]==SezonSonu,"Sezon sonu");
        string birinci=Komut("unvan","Sezon Fatihi"),lig=Komut("unvan","Şampiyon Yiğit");
        Yap(lig);
        Yap(birinci);
        Ac();
        Bekle((string)Bul("profil","Unvan")["ad"]=="Unvan · Sezon Fatihi","İkinci yükleme");
        var son=Durum();
        foreach(string key in new[]{"akce","yakut","items"})
            Bekle(JsonNode.DeepEquals(ilk[key],son[key]),"Seçim sonrası "+key);
        saat.Simdi=SezonSonu;
        Gir();
        Bekle((long)Menu("unvan")["yenile"]==0 && !Liste("unvan").Any(x=>((string)x["ad"]).Contains("Bu sezon")) &&
            (string)Bul("profil","Unvan")["ad"]=="Unvan · Yok","Sezon kapanışı");
        Ret(birinci,"title-locked");
        Ret(lig,"title-locked");
        Yap(Komut("unvan","Çekiç Ustası"));
        Yap(Komut("cerceve","Taş Yemini"));
        Ac();
        son=Durum();
        Bekle((int)son["ach"]["t"]["upok"]==2 && (string)son["ach"]["title"]=="upok" &&
            son["rk"]["sel"]==null && JsonNode.DeepEquals(ilk["rk"]["fr"],son["rk"]["fr"]),"Üçüncü yükleme ve kalıcı haklar");
        Console.WriteLine($"T21/T42 · {halk}, 7 çerçeve, kalıcı ve iki sezon unvanı, ret, dönem sonu ve üç yükleme GEÇTİ");
    }
}
