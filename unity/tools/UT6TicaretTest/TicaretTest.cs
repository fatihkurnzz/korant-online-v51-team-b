using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

sealed class Dunya
{
    public DunyaMotoru M;
    public readonly DunyaOrtami Saat=new DunyaOrtami{Simdi=1800000000000,Tohum=6001};
    readonly Dictionary<string,string> mod;
    public Dunya(Dictionary<string,string> mod,params string[] halklar)
    {
        this.mod=mod;
        M=DunyaMotoru.Olustur(mod);
        int no=0;
        foreach(var h in halklar)
        {
            no++;
            var r=M.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Tacir"+(char)('A'+no-1)+"x",race=h,cls="warrior"}),Saat);
            TicaretTest.Bekle(r.Tamam,"Karakter "+r.Kod+" "+r.Mesaj);
            Yap(no,"{\"type\":\"tut.skip\"}");
        }
    }
    public void Yukle()=>M=DunyaMotoru.Olustur(mod,M.DepoJson());
    // Depodaki bir koleksiyonun belgeleri (MemoryStore.dump: docs = [[koleksiyon,[{id,json,...}]]]).
    public IEnumerable<(string id,JsonNode doc)> Belgeler(string koleksiyon)
    {
        var d=JsonNode.Parse(M.DepoJson());
        foreach(var x in d["docs"].AsArray())
            if((string)x[0]==koleksiyon)
                foreach(var r in x[1].AsArray()) yield return ((string)r["id"],JsonNode.Parse((string)r["json"]));
    }
    // Irk hazinesi: hazine altını + henüz süpürülmemiş vergi payları (realmops.js taxTo → 'tax').
    public long Hazine(string halk)=>
        Belgeler("realm").Where(x=>x.id==halk).Select(x=>(long)x.doc["gold"]).DefaultIfEmpty(0).Sum()+
        Belgeler("tax").Where(x=>(string)x.doc["f"]==halk).Sum(x=>(long)x.doc["n"]);
    // Postada bekleyen Akçe (ekli give dizisi).
    public long PostaAkce(int? alici=null)=>Belgeler("mail")
        .Where(x=>alici==null || x.doc["to"]?.ToJsonString().Trim('"')==alici.ToString())
        .Sum(x=>(x.doc["give"]?.AsArray()??new JsonArray()).Where(g=>(string)g["t"]=="akce").Sum(g=>(long)g["n"]));
    public int OyuncuSayisi=>JsonNode.Parse(M.DepoJson())["players"].AsArray().Count;
    // Akçe defteri: oyuncuların cüzdanı + iki ırk hazinesi + postadaki Akçe.
    public long Defter()
    {
        long t=Hazine("sancak")+Hazine("ocak")+PostaAkce();
        for(int i=1;i<=OyuncuSayisi;i++) t+=(long)P(i)["akce"];
        return t;
    }
    // Belirli tohumlu (x) eşyanın her yerdeki kopya sayısı: çantalar, pazar ilanları ve posta ekleri.
    public (int canta,int ilan,int posta) Kopya(int x)
    {
        int c=0;
        for(int i=1;i<=OyuncuSayisi;i++) c+=P(i)["items"].AsArray().Count(it=>(int?)it["x"]==x);
        int l=Belgeler("market").Count(m=>(int?)m.doc["item"]?["x"]==x);
        int m2=Belgeler("mail").Count(m=>(int?)m.doc["item"]?["x"]==x);
        return (c,l,m2);
    }
    public JsonNode P(int id)=>JsonNode.Parse(M.OyuncuJson(id));
    public DunyaSonucu Gonder(int id,string komut){ Saat.Tohum++; return M.Gonder(id,komut,Saat); }
    public JsonNode Yap(int id,string komut,string ret=null)
    {
        var once=ret==null?null:M.DepoJson();
        var r=Gonder(id,komut);
        if(ret==null) TicaretTest.Bekle(r.Tamam,komut+" → "+r.Kod+" "+r.Mesaj);
        else TicaretTest.Bekle(!r.Tamam && (ret=="*" || r.Kod==ret) && M.DepoJson()==once,komut+" beklenen ret "+ret+", gelen "+(r.Tamam?"başarı":r.Kod));
        return r.Tamam?JsonNode.Parse(r.SonucJson??"null"):null;
    }
    public void Kur(int id,Action<JsonNode> degistir)
    {
        var d=JsonNode.Parse(M.DepoJson());
        var p=d["players"].AsArray().Single(x=>(int)x["id"]==id)["state"];
        degistir(p);
        M.DepoYukle(d.ToJsonString());
    }
    public JsonNode Menu(int id,string k,string ek="{}")
    {
        var s=M.Menu(M.OyuncuJson(id),k,Saat.Simdi,ek);
        TicaretTest.Bekle(!s.Contains("undefined") && !s.Contains("NaN"),k+" görünümünde eksik alan");
        return JsonNode.Parse(s);
    }
    // Görünümü UI gibi aç: önce sorgu komutu (market.list/market.mine/mail.list), sonra menü.
    public JsonArray Ac(int id,string k)
    {
        var sorgu=ToplulukSorgusu.Oku(k);
        var veri=sorgu==null?"{}":Yap(id,sorgu).ToJsonString();
        return Menu(id,k,veri)["rows"].AsArray();
    }
}

static partial class TicaretTest
{
    public static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception(neden);
        Sayac++;
    }
}
