// UC-01 · Güncel web dışa aktarım yolundan üretilen sentetik kayıtla uçtan uca içe aktarım.
// Beklenen değerler web_guncel.mjs ile bu dalın oyun-son kopyasındaki kurallardan (Node) hesaplanır; Unity kopyasından türetilmez.
// Sınanan: Motor 94 açık savaş, F01 Örs Tozu dönüşümü ve bakım iadesi (bir kez), sv:2 ve eski yan statlı eşya, Avcı Seferi,
// Türkçe adlar (tr küçük harfle ad tekliği: İ/ı, Ş, Ç, Ö; kart sırası oluşturma sırasıdır), yeniden açılışta aynı haklar ve tek ödül.
// Türkçe metinde localeCompare eşliği bu testte değil, MotorTest [6] (uyum_sina.js) içinde sınanır. Her adımda sonuç ve tam depo
// JSON'u Node ile bayt bayt karşılaştırılır; savaşlarda OtoSecim (Jint) ile Node autoChoice ve hamle tohumları ayrıca karşılaştırılır.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Korant.Motor;

static class WebGuncelTest
{
    static void Kontrol(bool ok,string bilgi)
    {
        if(!ok) throw new Exception("UC-01 "+bilgi);
    }

    public static async Task Sina(string kok,Dictionary<string,string> mod)
    {
        var psi=new ProcessStartInfo("node","unity/tools/MotorTest/web_guncel.mjs")
        {
            WorkingDirectory=kok, UseShellExecute=false,
            RedirectStandardOutput=true, StandardOutputEncoding=Encoding.UTF8
        };
        using var p=Process.Start(psi);
        string veri=await p.StandardOutput.ReadToEndAsync();
        await p.WaitForExitAsync();
        Kontrol(p.ExitCode==0,"Node referansı (çıkış "+p.ExitCode+")");
        using var belge=JsonDocument.Parse(veri);
        var o=belge.RootElement;
        string raw=o.GetProperty("raw").GetString();
        long t0=o.GetProperty("t").GetInt64();
        int engineV=o.GetProperty("engineV").GetInt32();
        Kontrol(o.GetProperty("saveV").GetInt32()==2 && o.GetProperty("p1eng").GetInt32()==engineV && engineV==94,
            "Zarf v2 ve Motor 94 açık savaş");
        Kontrol(o.GetProperty("p3mod").GetString()=="well" && o.GetProperty("sv2").GetInt32()>0 && o.GetProperty("eskiEsya").GetInt32()==1,
            "Avcı, sv:2 ve eski eşya örnekleri");

        WebKaydi aday;
        using(var oku=new MemoryStream(Encoding.UTF8.GetBytes(raw),false)) aday=await WebKaydi.Hazirla(oku,mod,t0);
        Kontrol(aday.Surum==2 && aday.KarakterSayisi==3,"Aday v"+aday.Surum+" "+aday.KarakterSayisi+" karakter");

        string yol=Path.Combine(Path.GetTempPath(),"korant-uc01-"+Guid.NewGuid().ToString("N"));
        string Oku()
        {
            using var depo=new YerelDepo(yol);
            return depo.Oku();
        }
        var d=await YerelDunya.Ac(yol,mod);
        try
        {
            long e=d.YeniEkran();
            var ilk=await d.Aktar(e,aday);
            var tekrar=await d.Aktar(e,aday);
            await d.Kapat();
            Kontrol(ilk==AktarimSonucu.Aktarildi && tekrar==AktarimSonucu.AyniKayit,"Çift aktarım "+ilk+"/"+tekrar);
            Kontrol(Oku()==aday.Json,"Aktarılan dünya");

            var savaslar=o.GetProperty("savas").EnumerateArray().ToArray();
            var oynanan=new HashSet<int>();
            int adimNo=0, hamle=0;
            string p2Ilk=null;
            var ilkOdul=new Dictionary<int,string>();
            foreach(var a in o.GetProperty("adimlar").EnumerateArray())
            {
                adimNo++;
                string tur=a.GetProperty("tur").GetString(), govde=a.GetProperty("govde").GetString();
                int id=a.GetProperty("id").GetInt32();
                long t=a.GetProperty("t").GetInt64();
                if(tur=="dunya" && govde.Contains("\"battle.finish\"") && oynanan.Add(id))
                    hamle+=await Savas(yol,mod,savaslar.Single(x=>x.GetProperty("oyuncu").GetInt32()==id),Oku);
                // Her adım ayrı açılış: kayıttan yeniden yükleme (oyunu kapatıp açma) her adımda sınanır.
                d=await YerelDunya.Ac(yol,mod);
                e=d.YeniEkran();
                DunyaSonucu r;
                if(tur=="hesap")
                {
                    using var h=JsonDocument.Parse(govde);
                    r=await d.Hesap(e,h.RootElement.GetProperty("tip").GetString(),h.RootElement.GetProperty("arg").GetRawText(),t,123);
                }
                else r=await d.Gonder(e,id,govde,t,123);
                await d.Kapat();
                string beklenenKod=a.GetProperty("kod").ValueKind==JsonValueKind.Null?null:a.GetProperty("kod").GetString();
                string beklenenSonuc=a.GetProperty("sonuc").ValueKind==JsonValueKind.Null?null:a.GetProperty("sonuc").GetString();
                Kontrol(beklenenKod==null?r.Tamam && r.SonucJson==beklenenSonuc:!r.Tamam && r.Kod==beklenenKod,
                    $"Adım {adimNo} {tur} {govde} sonucu: {r.Kod} {Kisa(r.SonucJson)} / beklenen {beklenenKod} {Kisa(beklenenSonuc)}");
                string depo=Oku();
                Kontrol(depo==a.GetProperty("depo").GetString(),$"Adım {adimNo} {govde} depo eşliği");
                using var dj=JsonDocument.Parse(depo);
                JsonElement Oyuncu(int n)=>dj.RootElement.GetProperty("players").EnumerateArray().Single(x=>x.GetProperty("id").GetInt32()==n).GetProperty("state");
                if(tur=="dunya" && id==2 && govde.Contains("ping"))
                {
                    var s=Oyuncu(2);
                    var f=s.GetProperty("f01");
                    Kontrol(s.GetProperty("toz").GetInt32()==0 && s.GetProperty("upkeep").ValueKind==JsonValueKind.Null &&
                        f.GetProperty("toz").GetInt32()==57 && f.GetProperty("bakim").GetProperty("iade").GetInt32()>0,"F01 Örs Tozu ve bakım iadesi");
                    string f01Alanlari=string.Join("|",new[]{"f01","toz","upkeep","stones","akce"}.Select(k=>s.GetProperty(k).GetRawText()));
                    if(p2Ilk==null) p2Ilk=f01Alanlari;
                    else Kontrol(f01Alanlari==p2Ilk,"F01 ikinci açılışta yeniden dönüştü");
                }
                if(tur=="dunya" && govde.Contains("\"battle.finish\""))
                {
                    string odul=Ozet(Oyuncu(id));
                    if(r.Tamam) ilkOdul[id]=odul;
                    else Kontrol(r.Kod=="no-battle" && ilkOdul.TryGetValue(id,out var once) && once==odul,$"Oyuncu {id} çift sonuçta ödül değişti");
                }
                if(tur=="hesap" && govde.Contains("char.nameFree"))
                {
                    using var sj=JsonDocument.Parse(r.SonucJson);
                    var bos=sj.RootElement.GetProperty("free").EnumerateArray().Select(x=>x.GetString()).ToArray();
                    Kontrol(!bos.Intersect(new[]{"ŞULE","şule","ÇAĞAN","ilkayışıl","İLKAYIŞIL"}).Any() && bos.Contains("Ömer"),
                        "Türkçe ad tekliği: "+string.Join(",",bos));
                }
                if(tur=="hesap" && govde.Contains("char.list"))
                {
                    using var sj=JsonDocument.Parse(r.SonucJson);
                    var adlar=sj.RootElement.GetProperty("chars").EnumerateArray().Select(x=>x.GetProperty("name").GetString()).ToArray();
                    Kontrol(adlar.SequenceEqual(o.GetProperty("kisiler").EnumerateArray().Select(x=>x.GetString())),"Karakter kartları sırası "+string.Join(",",adlar));
                }
            }
            Kontrol(oynanan.Count==2,"İki savaş oynanmadı");

            // Yan statlar: Jint'teki eşya ayrıntısı Node subsOf/fmtSub ile aynı; eski eşyada Hız askıda gösterilir.
            using var son=JsonDocument.Parse(Oku());
            var m=DunyaMotoru.Olustur(mod);
            int yanli=0, eskiHiz=0, sv2Dolu=0;
            foreach(var es in o.GetProperty("esyalar").EnumerateArray())
            {
                var durum=son.RootElement.GetProperty("players").EnumerateArray().Single(x=>x.GetProperty("id").GetInt32()==es.GetProperty("oyuncu").GetInt32()).GetProperty("state");
                var ay=JsonNode.Parse(m.Menu(durum.GetRawText(),"esyaAyrinti",t0,new JsonObject{["id"]=es.GetProperty("id").GetInt32()}.ToJsonString()));
                var beklenen=JsonNode.Parse(es.GetProperty("yan").GetString()).AsArray();
                var satir=ay?["yanNitelikler"]?["satirlar"];
                Kontrol(beklenen.Count==0?satir==null||satir.AsArray().Count==0:JsonNode.DeepEquals(satir,beklenen),
                    "Yan stat "+es.GetProperty("oyuncu").GetInt32()+"/"+es.GetProperty("id").GetInt32()+": "+satir?.ToJsonString()+" / "+beklenen.ToJsonString());
                if(beklenen.Count>0) yanli++;
                if(es.GetProperty("sv").GetInt32()==2 && beklenen.Count>0 && !beklenen.Any(x=>(string)x["ad"]=="Hız")) sv2Dolu++;
                if(es.GetProperty("sv").GetInt32()==0 && beklenen.Any(x=>(string)x["ad"]=="Hız" && ((string)x["deger"]).Contains("askıda"))) eskiHiz++;
            }
            Kontrol(yanli>0 && eskiHiz==1 && sv2Dolu>0,"Eski ve sv:2 yan statlı eşya ("+yanli+"/"+eskiHiz+"/"+sv2Dolu+")");

            // Haklar: Node'un hesapladığı son akçe/XP/seviye/taş ve Avcı günlük hakkı; hak içe aktarılan kayıttakiyle aynı (yeniden açılışta tüketilmedi).
            var hk=o.GetProperty("haklar");
            foreach(var (ad,no) in new[]{("p1",1),("p3",3)})
            {
                var b=hk.GetProperty(ad);
                var s=son.RootElement.GetProperty("players").EnumerateArray().Single(x=>x.GetProperty("id").GetInt32()==no).GetProperty("state");
                string beklenen=string.Join("|",new[]{"akce","xp","lvl","stones"}.Select(k=>b.GetProperty(k).GetRawText()))+"|"+b.GetProperty("wellGun").GetRawText();
                Kontrol(Ozet(s)==beklenen,$"Oyuncu {no} hak ve ödül {Ozet(s)} / {beklenen}");
            }
            Kontrol(hk.GetProperty("p3").GetProperty("wellGun").GetInt32()==hk.GetProperty("p3Ice").GetProperty("wellGun").GetInt32() &&
                hk.GetProperty("p3Ice").GetProperty("wellGun").GetInt32()==1,"Avcı günlük hakkı bir kez");

            // Son açılış: dolu dünyaya aynı kayıt yeniden aktarılmaz; savaşlar kapalı kalır (tek ödül).
            d=await YerelDunya.Ac(yol,mod);
            e=d.YeniEkran();
            Kontrol(await d.Aktar(e,aday)==AktarimSonucu.Dolu,"İlerleme üzerine yazıldı");
            await d.Kapat();
            Kontrol(Oku()==o.GetProperty("adimlar").EnumerateArray().Last().GetProperty("depo").GetString(),"Son açılışta depo değişti");
            Console.WriteLine($"UC-01 · Web v2 · Motor {engineV} açık savaşa devam, Avcı Seferi, F01 tek dönüşüm, eski/sv:2 yan stat, Türkçe ad tekliği ve kartlar, haklar ve tek ödül, " +
                $"{adimNo} adım ve {hamle} hamlede Node–Jint sonuç/depo/OtoSecim eşliği, çift sonuçta no-battle GEÇTİ");
        }
        finally { await d.Kapat(); if(Directory.Exists(yol)) Directory.Delete(yol,true); }
    }

    // Ödül ve hak alanları: akçe, XP, seviye, taşlar, Avcı günlük hakkı.
    static string Ozet(JsonElement s) =>
        string.Join("|",new[]{"akce","xp","lvl","stones"}.Select(k=>s.TryGetProperty(k,out var v)?v.GetRawText():"null"))+"|"+
        (s.TryGetProperty("daily",out var g) && g.ValueKind==JsonValueKind.Object && g.TryGetProperty("well",out var w)?w.GetRawText():"0");

    static string Kisa(string s) => s==null?"null":s.Length>160?s.Substring(0,160)+"…":s;

    // Kayıttaki açık savaşı Unity'de oku, geçmişi Jint motorunda yeniden oyna ve Node'un otomatik seçimleriyle bitir.
    static async Task<int> Savas(string yol,Dictionary<string,string> mod,JsonElement s,Func<string> oku)
    {
        int oyuncu=s.GetProperty("oyuncu").GetInt32(), bas=s.GetProperty("bas").GetInt32();
        var d=await YerelDunya.Ac(yol,mod);
        int n=0;
        try
        {
            long e=d.YeniEkran();
            var b=await d.SavasOku(e,oyuncu);
            using var kurulum=JsonDocument.Parse(b.Kurulum);
            Kontrol(b.Id==s.GetProperty("id").GetInt32() && b.Gecmis.Count==bas &&
                kurulum.RootElement.GetProperty("v").GetInt32()==s.GetProperty("eng").GetInt32(),
                $"Oyuncu {oyuncu} açık savaş (geçmiş {b.Gecmis.Count}/{bas})");
            var motor=SavasMotoru.Olustur(mod,b.Kurulum);
            motor.Baslat();
            foreach(var h in b.Gecmis) motor.Ilerle(h.Beceri,h.Hedef,h.Nonce);
            string bitti=null;
            foreach(var x in s.GetProperty("secim").EnumerateArray())
            {
                string k=x[0].GetString();
                int hedef=x[1].GetInt32();
                uint nz=x[2].GetUInt32();
                long t=x[3].GetInt64();
                var sec=motor.OtoSecim();
                Kontrol(sec!=null && sec.BeceriId==k && sec.HedefId==hedef,$"Oyuncu {oyuncu} hamle {bas+n} OtoSecim {sec} / Node [{k}, {hedef}]");
                uint gelen=await d.Hamle(e,oyuncu,b.Id,bas+n,k,hedef,t,123);
                Kontrol(gelen==nz,$"Oyuncu {oyuncu} hamle {bas+n} tohum {gelen} / {nz}");
                bitti=motor.Ilerle(k,hedef,gelen).Bitti;
                n++;
            }
            Kontrol(bitti==s.GetProperty("kazanan").GetString(),$"Oyuncu {oyuncu} savaş sonu {bitti}");
        }
        finally { await d.Kapat(); }
        Kontrol(oku()==s.GetProperty("once").GetString(),$"Oyuncu {oyuncu} savaş sonrası depo eşliği");
        return n;
    }
}
