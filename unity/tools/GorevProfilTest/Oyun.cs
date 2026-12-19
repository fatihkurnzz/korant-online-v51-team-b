using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using Korant.Motor;

// Yalnız geçici, sentetik dünya. Menüler arayüzün kullandığı yolla açılır (YerelGiris.Defter: sorgu → Gonder → Menu).
sealed class Oyun
{
    public readonly Dictionary<string,string> Mod;
    public DunyaMotoru M;
    public readonly DunyaOrtami An;
    public readonly string Halk;
    public static readonly JsonSerializerOptions Alanlar=new JsonSerializerOptions{IncludeFields=true};

    public static void Bekle(bool ok,string neden)
    {
        if(!ok) throw new Exception(neden);
    }

    public Oyun(Dictionary<string,string> mod,string halk,string sinif="warrior",long simdi=1800000000000,uint tohum=51)
    {
        Mod=mod; Halk=halk;
        M=DunyaMotoru.Olustur(mod);
        An=new DunyaOrtami{Simdi=simdi,Tohum=tohum,Botlar=false};
        var r=M.HesapIslemi("local","char.create",JsonSerializer.Serialize(new{name="Deneme",race=halk,cls=sinif,gender="f"}),An);
        Bekle(r.Tamam,"Karakter "+r.Kod);
        Yap("{\"type\":\"tut.skip\"}");
    }

    public Oyun(Dictionary<string,string> mod,string depoJson,long simdi)
    {
        Mod=mod; Halk=null;
        M=DunyaMotoru.Olustur(mod,depoJson);
        An=new DunyaOrtami{Simdi=simdi,Tohum=51,Botlar=false};
    }

    public DunyaSonucu Gonder(string komut) => M.Gonder(1,komut,An);
    public JsonNode Yap(string komut,string ret=null)
    {
        var once=ret==null?null:M.DepoJson();
        var r=M.Gonder(1,komut,An);
        Bekle(ret==null?r.Tamam:!r.Tamam && r.Kod==ret && M.DepoJson()==once,komut+" → "+r.Kod+" "+r.Mesaj+(ret!=null?" (beklenen "+ret+")":""));
        return ret==null?JsonNode.Parse(r.SonucJson):null;
    }
    public void Kur(Action<JsonNode> f)
    {
        var d=JsonNode.Parse(M.DepoJson());
        f(d["players"][0]["state"]);
        M.DepoYukle(d.ToJsonString());
    }
    public void Yukle() => M=DunyaMotoru.Olustur(Mod,M.DepoJson());
    public JsonNode P() => JsonNode.Parse(M.OyuncuJson(1));
    public JsonNode Menu(string k,string ek="{}",string durum=null)
    {
        string s=M.Menu(durum??M.OyuncuJson(1),k,An.Simdi,ek);
        Bekle(!s.Contains("undefined") && !s.Contains("NaN") && !s.Contains("[object Object]"),k+" metni: "+s);
        return JsonNode.Parse(s);
    }
    public JsonArray Satir(string k) => Menu(k)["rows"].AsArray();
    public static string Ad(JsonNode x) => (string)x["ad"];
    public static string Yol(JsonNode x) => (string)x["hedef"];
    public static string Tus(JsonNode x) => (string)x["etiket"];
    public static string Komut(JsonNode x) => (string)x["komut"];

    // Arayüzün bir hedefi açması: Ansiklopedi/Sefer/Topluluk sorgusu varsa önce o gönderilir, sonra menü.
    public JsonNode Ac(string k)
    {
        string komut=Ansiklopedi.Sorgu(k)??Sefer.Sorgu(k)??ToplulukSorgusu.Oku(k);
        string ek="{}", durum=null;
        if(komut!=null)
        {
            var r=Gonder(komut);
            Bekle(r.Tamam,"Sorgu "+k+" → "+r.Kod+" "+r.Mesaj);
            durum=r.DurumJson; ek=r.SonucJson;
        }
        if(k=="sefer") ek="{\"kademe\":0,\"harita\":null}";
        if(k=="klan")
        {
            var a=new KlanArama{Liste=ek};
            ek=JsonSerializer.Serialize(a.Veri(),Alanlar);
        }
        if(k=="canta") ek=new CantaSirasi().Sorgu(0);
        return Menu(k,ek,durum);
    }
}
