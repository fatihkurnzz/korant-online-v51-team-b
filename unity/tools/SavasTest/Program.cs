// Korant.Savas saf çekirdek testi: gerçek Node akışlarıyla olay ayrıştırıcı + zaman çizelgesi + görsel durum + motor işçisi.
// Kullanım (depo kökünden): dotnet run --project unity/tools/SavasTest -c Release      (node PATH'te olmalı)
// Akış kaynakları (hepsi oyun-son/shared/battle.js'in gerçek çıktısı; Node salt okur):
//   a) node unity/tools/SavasTest/akislar.mjs        : 57 senaryo, her adım sonrası birim anlık görüntüsüyle
//   b) node unity/tools/oto_oyna.mjs "" <tohumlar> [zor|duello] : MotorTest'in kullandığı oto savaşlar
//   c) StreamingAssets/kesit/ornek_kayit.json        : kesit_kurulum.mjs'in yazdığı örnek kayıt
// Sınananlar:
//   [1] SavasJson ↔ System.Text.Json (aynı ağaç) ve bozuk JSON'da hata
//   [2] katı ayrıştırma: her ham olay/fx/tik tam bir kayıt (atlanan yok), alan değerleri ham ile aynı, tür kapsamı
//   [3] bilinmeyen olay türü / fx türü / alan / eksik alan → katı kipte OlayAyristirmaHatasi (sessiz yutma yok); gevşek kipte uyarı
//   [4] çizelge değişmezleri: her olay/fx/tik işaretlenir, ölüm hemen öldürenden sonra, ölü birim davranmaz, dalga sırası,
//       kimlik tahmini, anlık görüntü eşitleme farkları, kazanan
//   [5] hız 1x/2x/3x (+ rastgele dt, hız değişimi): uygulanan işaret dizisi aynı; süre 1/hız
//   [6] atla: yarıda atlanınca durum ve eşitleme farkları tam oynatmayla aynı
//   [7] MotorIscisi (Task.Run + gerçek Jint): olaylar Node ile bayt bayt aynı, oynatma hızı/atlama motor sonucunu değiştirmez,
//       seçenek listesi motorun oto seçimini içerir, geçersiz seçim durumu bozmaz
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading;
using Korant.Motor;
using Korant.Savas;

static class Program
{
    static string Kok, Sa;
    static int Hata, Kontrol;

    sealed class Adim
    {
        public List<Dictionary<string, object>> Ham;
        public string HamJson;
        public int? Bekleyen;
        public string Bitti;
        public List<BirimAnlikDurumu> Birimler; // null: kaynakta anlık görüntü yok (oto_oyna)
    }

    sealed class Senaryo
    {
        public string Ad, Kaynak, Kurulum;
        public readonly List<Adim> Adimlar = new List<Adim>();
        public Dictionary<string, object> Ozet;
        public List<List<SavasOlayi>> Olaylar; // [2]'de doldurulur
    }

    static int Main()
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        CiftElTest.Sina();
        const string destanVII = @"{""party"":[
          {""name"":""Şaman Yashka"",""key"":""h0"",""cls"":""priest"",""faction"":""ocak""},
          {""name"":""Şaman Yashka"",""key"":""h0"",""cls"":""priest"",""faction"":""ocak"",""ai"":true}],
          ""waves"":[[{""mob"":""wolfhound""}],[{""mob"":""erlik"",""name"":""Mareşal Marven""}]]}";
        var konuk = BirimKatalogu.KurulumdanOlustur(destanVII).Tum;
        Dogru(konuk[0].Cinsiyet == null && konuk[1].Cinsiyet == "f" && konuk[1].Yashka && !konuk[0].Yashka && konuk[1].Id == 2, "Destan VII yalnız konuk Yashka");
        foreach (var diger in new[] { destanVII.Replace("erlik", "wolfhound"), destanVII.Replace("true", "false"),
            destanVII.Replace("ocak","sancak"), destanVII.Replace("Şaman Yashka","Şaman"), destanVII.Replace("priest","mage") })
            Dogru(BirimKatalogu.KurulumdanOlustur(diger).Tum[1].Cinsiyet == null, "Yashka yalnız Destan VII konuğu");
        Dogru(BirimKatalogu.KurulumdanOlustur(destanVII.Replace("true","true,\"gender\":\"m\"")).Tum[1].Cinsiyet=="m",
            "Kurulumdaki açık görünüm korunur");
        const string kahraman = @"{""key"":""h0"",""cls"":""warrior"",""faction"":""ocak"",""wt"":""axe"",""wty"":""axe2"",""wm"":{""weapon"":""axe"",""shield"":false}}";
        var taraflar = BirimKatalogu.KurulumdanOlustur(@"{""party"":[" + kahraman + @"],""waves"":[[" + kahraman + "]]}").Tum;
        Dogru(taraflar[0].KendiKahramani("ocak","warrior") && !taraflar[1].KendiKahramani("ocak","warrior"), "Rakip h0 oyuncunun görünüşünü alamaz");
        Dogru(!taraflar[0].KendiKahramani("sancak","warrior") && !taraflar[0].KendiKahramani("ocak","mage"), "Halk ve sınıf ayrımı");
        Dogru(taraflar[0].SilahTipi=="axe2" && taraflar[0].SilahModeli=="axe" && !taraflar[0].Kalkan, "Çift el balta");
        var takim = BirimKatalogu.KurulumdanOlustur(@"{
            ""party"":[{""key"":""h0"",""cls"":""rogue"",""gender"":""f"",""faction"":""ocak"",""wty"":""bow"",""wm"":{""weapon"":""bow""}}],
            ""waves"":[[{""key"":""h0"",""cls"":""rogue"",""look"":{""gender"":""m""},""faction"":""sancak"",""wty"":""xbow"",""wm"":{""weapon"":""bow""}}]]}");
        var okcu=takim.Tum[0];
        var rakip=takim.Tum[1];
        Dogru(okcu.Cinsiyet=="f" && rakip.Cinsiyet=="m" && rakip.SilahTipi=="xbow" && rakip.SilahModeli=="bow","Kadroda yay ve arbalet ayrımı");
        Dogru(okcu.KendiKahramani("ocak","rogue") && !rakip.KendiKahramani("sancak","rogue"),"Rakibin ayrı görünüşü");
        var atis=new BeceriOlayi{Birim=okcu.Id,Hedef=rakip.Id,Beceri="x_shot"};
        atis._etkiler.Add(new HasarEtkisi{Birim=rakip.Id,Can=1});
        var zaman=new BirimZamanlamasi();
        zaman.Ata(okcu.Id,null,SaldiriTarzi.Uzaktan,"x_shot");
        var dizi=new List<Ipucu>();
        new CizelgeOlusturucu(zaman,takim,new SavasZamanlamasi()).Olustur(new List<SavasOlayi>{atis},dizi);
        int bas=dizi.FindIndex(i=>i.Tur==IpucuTuru.AnimasyonBasladi);
        Dogru(bas>=0 && dizi[bas].UcusAnahtari=="vurus:x_shot" && dizi[bas+1].Tur==IpucuTuru.VurusAni &&
            dizi[bas].UcusAnahtari==dizi[bas+1].EfektAnahtari && dizi[bas+1].Hedef==rakip.Id &&
            dizi[bas+2].Tur==IpucuTuru.EtkiUygulandi && !dizi.Exists(i=>i.Tur==IpucuTuru.Yaklasma),
            "Menzilli atışta tek hedef ve animasyon öncesi uçuş bilgisi");
        var eski = BirimKatalogu.KurulumdanOlustur(@"{""party"":[{""key"":""h0"",""cls"":""warrior""}],""waves"":[]}").Tum[0];
        Dogru(!eski.KendiKahramani("ocak","warrior") && eski.SilahModeli==null, "Eksik eski görünüşte yedek");
        const string birim = @"{""mob"":""small_bandicoot"",""name"":""Küçük Bandikut""}";
        string veri = @"{""party"":[" + birim + @"],""waves"":[[" + birim + "]]}";
        var ogretici = BirimKatalogu.KurulumdanOlustur(veri, true).Tum;
        var normal = BirimKatalogu.KurulumdanOlustur(veri).Tum;
        Dogru(!ogretici[0].KulKurdu && ogretici[1].KulKurdu && ogretici[1].Ad == "Kül Kurdu", "Öğretici görünümü");
        Dogru(!normal[1].KulKurdu && normal[1].Ad == "Küçük Bandikut" &&
            normal[1].Mob == ogretici[1].Mob && normal[1].Id == ogretici[1].Id, "Sefer kimliği");
        Dogru(!BirimKatalogu.KurulumdanOlustur(veri.Replace("]]", "," + birim + "]]"), true).Tum.Any(x => x.KulKurdu),
            "Kalabalık dalga öğretici olamaz");
        Kok = KokBul();
        Sa = Path.Combine(Kok, "unity", "KorantKesit", "Assets", "StreamingAssets");
        var sw = Stopwatch.StartNew();

        var metinler = new List<(string ad, string metin)>();
        var senaryolar = new List<Senaryo>();
        string akis = Node("unity/tools/SavasTest/akislar.mjs");
        metinler.Add(("akislar.mjs", akis));
        senaryolar.AddRange(AkislarOku(akis));
        const string T16 = "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16";
        var otoMetinleri = new Dictionary<string, string>();
        foreach (var (kip, tohum) in new[] { ("", T16), ("zor", T16), ("duello", "1,2,3,4,5,6,7,8,9") })
        {
            string m = Node("unity/tools/oto_oyna.mjs", "", tohum, kip);
            otoMetinleri[kip] = m;
            metinler.Add(("oto_oyna " + (kip == "" ? "kesit" : kip), m));
            senaryolar.AddRange(OtoOku(m, kip == "" ? "oto" : "oto_" + kip));
        }
        string kayit = File.ReadAllText(Path.Combine(Sa, "kesit", "ornek_kayit.json"));
        string kurulum = File.ReadAllText(Path.Combine(Sa, "kesit", "kurulum.json"));
        metinler.Add(("ornek_kayit.json", kayit));
        metinler.Add(("kurulum.json", kurulum));
        senaryolar.Add(KayitOku(kayit, kurulum));
        int adimSay = senaryolar.Sum(s => s.Adimlar.Count), olaySay = senaryolar.Sum(s => s.Adimlar.Sum(a => a.Ham.Count));
        Console.WriteLine($"akışlar: {senaryolar.Count} savaş, {adimSay} adım, {olaySay} olay ({sw.Elapsed.TotalSeconds:F1} sn)");

        JsonSina(metinler);
        AyristirmaSina(senaryolar);
        BilinmeyenSina();
        SentetikSina();
        CizelgeSina(senaryolar);
        HizSina(senaryolar);
        AtlaSina(senaryolar);
        KayittanDonusSina(senaryolar);
        IsciSina(otoMetinleri);

        Console.WriteLine($"\n{Kontrol} denetim, {sw.Elapsed.TotalSeconds:F1} sn");
        Console.WriteLine(Hata == 0 ? "SONUÇ: GEÇTİ" : $"SONUÇ: KALDI ({Hata} hata)");
        return Hata == 0 ? 0 : 1;
    }

    // ---------------------------------------------------------------- yardımcılar

    static void Kaldi(string m) { Hata++; if (Hata <= 40) Console.WriteLine("  HATA: " + m); }

    static bool Dogru(bool kosul, string m) { Kontrol++; if (!kosul) Kaldi(m); return kosul; }

    static string KokBul()
    {
        foreach (var bas in new[] { AppContext.BaseDirectory, Directory.GetCurrentDirectory() })
        {
            var d = new DirectoryInfo(bas);
            while (d != null && !Directory.Exists(Path.Combine(d.FullName, "oyun-son", "shared"))) d = d.Parent;
            if (d != null) return d.FullName;
        }
        throw new Exception("depo kökü bulunamadı (depo kökünden çalıştırın)");
    }

    static string Node(params string[] arg)
    {
        var psi = new ProcessStartInfo("node") { WorkingDirectory = Kok, RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false };
        foreach (var a in arg) psi.ArgumentList.Add(a);
        psi.StandardOutputEncoding = Encoding.UTF8;
        using var p = Process.Start(psi);
        var hata = new StringBuilder();
        p.ErrorDataReceived += (_, e) => { if (e.Data != null) hata.AppendLine(e.Data); };
        p.BeginErrorReadLine();
        string cikti = p.StandardOutput.ReadToEnd();
        p.WaitForExit();
        if (p.ExitCode != 0) throw new Exception("node " + string.Join(" ", arg) + " başarısız (" + p.ExitCode + "):\n" + hata);
        return cikti;
    }

    static List<Dictionary<string, object>> HamListe(object o)
    {
        var l = (List<object>)o;
        var r = new List<Dictionary<string, object>>(l.Count);
        foreach (var x in l) r.Add((Dictionary<string, object>)x);
        return r;
    }

    static List<BirimAnlikDurumu> Anlik(object o)
    {
        var r = new List<BirimAnlikDurumu>();
        foreach (Dictionary<string, object> b in (List<object>)o)
        {
            var st = new List<string>();
            foreach (Dictionary<string, object> s in SavasJson.Liste(b, "st")) st.Add(SavasJson.Metin(s, "s"));
            r.Add(new BirimAnlikDurumu(SavasJson.Tam(b, "id"), SavasJson.Metin(b, "side")[0], SavasJson.Sayi(b, "hp"), SavasJson.Sayi(b, "maxHp"),
                SavasJson.Sayi(b, "mp"), SavasJson.Sayi(b, "maxMp"), SavasJson.Mantik(b, "alive"), st));
        }
        return r;
    }

    static int? TamYoksaNull(Dictionary<string, object> d, string k) => SavasJson.Al(d, k) is double x ? (int)x : (int?)null;

    static IEnumerable<Senaryo> AkislarOku(string metin)
    {
        foreach (Dictionary<string, object> s in SavasJson.Dizi(metin))
        {
            var sn = new Senaryo { Ad = SavasJson.Metin(s, "ad") + "#" + SavasJson.Tam(s, "tohum"), Kaynak = "akislar", Kurulum = SavasJson.Metin(s, "kurulum"), Ozet = SavasJson.Sozluk(s, "ozet") };
            foreach (Dictionary<string, object> a in SavasJson.Liste(s, "adimlar"))
                sn.Adimlar.Add(new Adim { Ham = HamListe(a["olaylar"]), Bekleyen = TamYoksaNull(a, "pending"), Bitti = SavasJson.Metin(a, "over"), Birimler = Anlik(a["birimler"]) });
            yield return sn;
        }
    }

    static IEnumerable<Senaryo> OtoOku(string metin, string ad)
    {
        foreach (Dictionary<string, object> s in SavasJson.Dizi(metin))
        {
            var sn = new Senaryo { Ad = ad + "#" + SavasJson.Tam(s, "seed"), Kaynak = "oto_oyna", Kurulum = SavasJson.Metin(s, "kurulum"), Ozet = SavasJson.Sozluk(s, "summary") };
            var ol = SavasJson.Liste(s, "olaylar");
            for (int i = 0; i < ol.Count; i++)
            {
                var j = (string)ol[i];
                sn.Adimlar.Add(new Adim { Ham = HamListe(SavasJson.Coz(j)), HamJson = j, Bitti = i == ol.Count - 1 ? SavasJson.Metin(sn.Ozet, "winner") : null });
            }
            yield return sn;
        }
    }

    static Senaryo KayitOku(string metin, string kurulum)
    {
        var sn = new Senaryo { Ad = "ornek_kayit", Kaynak = "ornek_kayit", Kurulum = kurulum };
        foreach (Dictionary<string, object> a in SavasJson.Liste(SavasJson.Nesne(metin), "adimlar"))
        {
            var r = SavasJson.Sozluk(a, "sonuc");
            sn.Adimlar.Add(new Adim { Ham = HamListe(r["events"]), Bekleyen = TamYoksaNull(r, "pending"), Bitti = SavasJson.Metin(r, "over"), Birimler = Anlik(a["birimler"]) });
        }
        return sn;
    }

    // Düz ağaç (Dictionary/List/double/string/bool/null) derin eşitlik.
    static bool DerinEsit(object a, object b)
    {
        if (a == null || b == null) return a == null && b == null;
        if (a is Dictionary<string, object> da)
        {
            if (!(b is Dictionary<string, object> db) || da.Count != db.Count) return false;
            foreach (var kv in da) if (!db.TryGetValue(kv.Key, out var v) || !DerinEsit(kv.Value, v)) return false;
            return true;
        }
        if (a is List<object> la)
        {
            if (!(b is List<object> lb) || la.Count != lb.Count) return false;
            for (int i = 0; i < la.Count; i++) if (!DerinEsit(la[i], lb[i])) return false;
            return true;
        }
        if (a is double x) return b is double y && x.Equals(y);
        return a.Equals(b);
    }

    static bool AgacEsit(object a, JsonElement e)
    {
        switch (e.ValueKind)
        {
            case JsonValueKind.Object:
            {
                if (!(a is Dictionary<string, object> d)) return false;
                int n = 0;
                foreach (var p in e.EnumerateObject()) { n++; if (!d.TryGetValue(p.Name, out var v) || !AgacEsit(v, p.Value)) return false; }
                return n == d.Count;
            }
            case JsonValueKind.Array:
            {
                if (!(a is List<object> l) || l.Count != e.GetArrayLength()) return false;
                int i = 0;
                foreach (var x in e.EnumerateArray()) if (!AgacEsit(l[i++], x)) return false;
                return true;
            }
            case JsonValueKind.String: return a is string s && s == e.GetString();
            case JsonValueKind.Number: return a is double dd && dd.Equals(e.GetDouble());
            case JsonValueKind.True: return a is bool t && t;
            case JsonValueKind.False: return a is bool f && !f;
            default: return a == null;
        }
    }

    // ---------------------------------------------------------------- [1] JSON

    static void JsonSina(List<(string ad, string metin)> metinler)
    {
        Console.WriteLine("\n[1] SavasJson ↔ System.Text.Json");
        long bayt = 0;
        foreach (var (ad, metin) in metinler)
        {
            bayt += metin.Length;
            using var doc = JsonDocument.Parse(metin);
            Dogru(AgacEsit(SavasJson.Coz(metin), doc.RootElement), ad + ": ağaç farklı");
            // oto_oyna'da iç içe JSON metinleri (kurulum, her adımın olayları) de aynı olmalı
            if (doc.RootElement.ValueKind == JsonValueKind.Array)
                foreach (var s in doc.RootElement.EnumerateArray())
                    if (s.ValueKind == JsonValueKind.Object && s.TryGetProperty("olaylar", out var ol) && ol.ValueKind == JsonValueKind.Array)
                        foreach (var j in ol.EnumerateArray())
                            if (j.ValueKind == JsonValueKind.String)
                            {
                                var t = j.GetString();
                                using var d2 = JsonDocument.Parse(t);
                                Dogru(AgacEsit(SavasJson.Coz(t), d2.RootElement), ad + ": iç olay metni farklı");
                            }
        }
        string ozel = "{\"a\":\"\\u00e7\\n\\\"\\\\\\/\\t\",\"b\":[1e3,-0.5,1.25E-2,0,-0],\"c\":{},\"d\":[],\"e\":null,\"f\":true,\"g\":\"ğüşıöç İ\"}";
        using (var d = JsonDocument.Parse(ozel)) Dogru(AgacEsit(SavasJson.Coz(ozel), d.RootElement), "kaçış/sayı örneği farklı");
        foreach (var bozuk in new[] { "{\"a\":1}x", "{\"a\":\"\\q\"}", "{\"a\":1", "[1,]", "{a:1}", "", "\"abc", "[01x]", "{\"a\" 1}", "tru" })
        {
            bool atti = false;
            try { SavasJson.Coz(bozuk); } catch (FormatException) { atti = true; }
            Dogru(atti, "bozuk JSON kabul edildi: " + bozuk);
        }
        Console.WriteLine($"  {metinler.Count} metin, {bayt / 1024} KB");
    }

    // ---------------------------------------------------------------- [2] ayrıştırma

    static readonly string[] BeklenenOlaylar = { "wave", "turn", "skill", "pet", "pot", "lastStand", "bdw:rise", "bdw:mend", "bdw:round", "bannerPoint", "end" };

    // Motor içeriğinde (skills.js) bugün hiçbir yetenek 'guard' ve 'det' fx'i üretmez: yalnız sentetik olarak sınanır ([3b]).
    static readonly string[] UykudakiEtkiler = { "guard", "det" };

    static void AyristirmaSina(List<Senaryo> senaryolar)
    {
        Console.WriteLine("\n[2] katı ayrıştırma (atlanan yok, alanlar ham ile aynı, kapsam)");
        var olayKapsam = new SortedDictionary<string, int>(StringComparer.Ordinal);
        var etkiKapsam = new SortedDictionary<string, int>(StringComparer.Ordinal);
        var ekKapsam = new SortedDictionary<string, int>(StringComparer.Ordinal);
        foreach (var sn in senaryolar)
        {
            var ayr = new OlayAyristirici(kati: true);
            sn.Olaylar = new List<List<SavasOlayi>>();
            for (int ai = 0; ai < sn.Adimlar.Count; ai++)
            {
                var adim = sn.Adimlar[ai];
                var l = new List<SavasOlayi>();
                try { ayr.Ayristir(adim.Ham, ai, l); }
                catch (OlayAyristirmaHatasi e) { Kaldi(sn.Ad + " adım " + ai + ": " + e.Message); sn.Olaylar.Add(l); continue; }
                Dogru(l.Count == adim.Ham.Count, $"{sn.Ad}/{ai}: {adim.Ham.Count} olaydan {l.Count} kayıt");
                for (int i = 0; i < l.Count && i < adim.Ham.Count; i++)
                {
                    var o = l[i];
                    var h = adim.Ham[i];
                    Dogru(o.Sira == i && o.AdimNo == ai, $"{sn.Ad}/{ai}/{i}: sıra/adım no yanlış");
                    Dogru(!(o is BilinmeyenOlay), $"{sn.Ad}/{ai}/{i}: Bilinmeyen");
                    OlayKarsilastir(sn.Ad + "/" + ai + "/" + i, o, h, olayKapsam, etkiKapsam, ekKapsam);
                }
                l.Add(new AdimSonuOlayi(adim.Birimler, adim.Bekleyen, adim.Bitti) { AdimNo = ai, Sira = l.Count });
                sn.Olaylar.Add(l);
            }
            Dogru(ayr.UyariSayisi == 0, sn.Ad + ": uyarı " + ayr.UyariSayisi);
        }
        Console.WriteLine("  olaylar: " + string.Join(", ", olayKapsam.Select(k => k.Key + " " + k.Value)));
        Console.WriteLine("  fx     : " + string.Join(", ", etkiKapsam.Select(k => k.Key + " " + k.Value)));
        Console.WriteLine("  ayrıntı: " + string.Join(", ", ekKapsam.Select(k => k.Key + " " + k.Value)));
        foreach (var t in BeklenenOlaylar) Dogru(olayKapsam.ContainsKey(t), "akışlarda hiç '" + t + "' olayı yok (kapsam)");
        foreach (var t in OlayAyristirici.EtkiTurleri)
        {
            if (Array.IndexOf(UykudakiEtkiler, t) < 0) Dogru(etkiKapsam.ContainsKey(t), "akışlarda hiç '" + t + "' fx'i yok (kapsam)");
        }
        foreach (var t in UykudakiEtkiler)
            Console.WriteLine($"  NOT: '{t}' gerçek akışta {(etkiKapsam.ContainsKey(t) ? etkiKapsam[t] + " kez var" : "YOK (içerikte üreten yetenek yok) → yalnız sentetik sınandı")}");
        foreach (var t in new[] { "tick:burn", "tick:bleed", "tick:poison", "tick:regen", "tick.killed", "turn.skip", "turn.enrage", "wave.restore", "dmg.killed", "dmg.crit", "dmg.efx", "dmg.weak" })
            Dogru(ekKapsam.ContainsKey(t), "akışlarda hiç '" + t + "' yok (kapsam)");
    }

    static void OlayKarsilastir(string yer, SavasOlayi o, Dictionary<string, object> h, SortedDictionary<string, int> ok, SortedDictionary<string, int> ek, SortedDictionary<string, int> ay)
    {
        void Say(SortedDictionary<string, int> d, string k) { d.TryGetValue(k, out var n); d[k] = n + 1; }
        string t = SavasJson.Metin(h, "t");
        int Ti(string k) => SavasJson.Tam(h, k);
        switch (o)
        {
            case DalgaOlayi d:
                Say(ok, "wave");
                if (d.Yenilendi) Say(ay, "wave.restore");
                Dogru(t == "wave" && d.No == Ti("n") && d.Toplam == Ti("of") && d.Kimlikler.Count == SavasJson.Liste(h, "ids").Count, yer + " wave alanları");
                break;
            case TurOlayi tu:
            {
                Say(ok, "turn");
                var tk = SavasJson.Liste(h, "ticks");
                Dogru(t == "turn" && tu.Birim == Ti("u") && tu.Tikler.Count == tk.Count, yer + " turn alanları/tik sayısı");
                if (tu.Atlama != null) Say(ay, "turn.skip");
                if (tu.Ofke.HasValue) Say(ay, "turn.enrage");
                for (int i = 0; i < tu.Tikler.Count && i < tk.Count; i++)
                {
                    var hk = (Dictionary<string, object>)tk[i];
                    var k = tu.Tikler[i];
                    Say(ay, "tick:" + k.Durum);
                    if (k.Oldu) Say(ay, "tick.killed");
                    Dogru(k.Sira == i && k.Birim == tu.Birim && k.Durum == SavasJson.Metin(hk, "s") && k.Miktar == SavasJson.Sayi(hk, "amt") && k.Can == SavasJson.Sayi(hk, "hp") && k.Oldu == SavasJson.Mantik(hk, "killed"), yer + " tik " + i);
                }
                break;
            }
            case HamleOlayi hm:
            {
                Say(ok, t);
                if (hm is BeceriOlayi b) Dogru(t == "skill" && b.Beceri == SavasJson.Metin(h, "skill") && b.Hedef == Ti("target"), yer + " skill alanları");
                else if (hm is YoldasOlayi y) Dogru(t == "pet" && y.YoldasId == SavasJson.Metin(h, "pet") && y.Ad == SavasJson.Metin(h, "name"), yer + " pet alanları");
                Dogru(hm.Birim == Ti("u"), yer + " u");
                var fx = SavasJson.Liste(h, "fx");
                Dogru(hm.Etkiler.Count == fx.Count, $"{yer}: {fx.Count} fx'ten {hm.Etkiler.Count} etki");
                for (int i = 0; i < hm.Etkiler.Count && i < fx.Count; i++)
                {
                    var e = hm.Etkiler[i];
                    var hf = (Dictionary<string, object>)fx[i];
                    string k = SavasJson.Metin(hf, "k");
                    Say(ek, k);
                    Dogru(e.Sira == i && ReferenceEquals(e.Olay, hm) && e.Birim == SavasJson.Tam(hf, "u") && !(e is BilinmeyenEtki), yer + " fx " + i + " (" + k + ")");
                    EtkiKarsilastir(yer + " fx " + i, e, k, hf, ay);
                }
                break;
            }
            case IksirOlayi p:
                Say(ok, "pot");
                Dogru(t == "pot" && p.Birim == Ti("u") && p.Cesit == SavasJson.Metin(h, "k") && p.Can == SavasJson.Sayi(h, "hp") && p.Kalan == Ti("left"), yer + " pot alanları");
                break;
            case SonKarsilikOlayi s:
                Say(ok, "lastStand");
                Dogru(t == "lastStand" && s.Birim == Ti("u"), yer + " lastStand");
                break;
            case AnitOlayi a:
            {
                string k = SavasJson.Metin(h, "k");
                Say(ok, "bdw:" + k);
                bool uygun = a.Cesit == AnitOlayTuru.Dirilis ? k == "rise" && a.Birim == Ti("u") && a.Can == SavasJson.Sayi(h, "hp")
                    : a.Cesit == AnitOlayTuru.Onarim ? k == "mend" && a.Birim == Ti("u") && a.Miktar == SavasJson.Sayi(h, "amt") && a.Can == SavasJson.Sayi(h, "hp")
                    : k == "round" && a.Raunt == Ti("n") && a.Toplam == Ti("of");
                Dogru(t == "bdw" && uygun, yer + " bdw alanları");
                break;
            }
            case SancakPuaniOlayi sp:
                Say(ok, "bannerPoint");
                Dogru(sp.Duyuru==(Ti("n")+1)+". nokta · "+(sp.Kazanan=="A"?"Zafer":sp.Kazanan=="B"?"Yenilgi":"Berabere"), yer+" nokta duyurusu");
                Dogru(t == "bannerPoint" && sp.Dalga == Ti("n") && sp.Kazanan == SavasJson.Metin(h, "winner"), yer + " bannerPoint");
                break;
            case BitisOlayi bt:
                Say(ok, "end");
                Dogru(t == "end" && bt.Kazanan == SavasJson.Metin(h, "winner"), yer + " end");
                break;
            default:
                Kaldi(yer + ": beklenmeyen kayıt " + o.GetType().Name);
                break;
        }
    }

    static void EtkiKarsilastir(string yer, SavasEtkisi e, string k, Dictionary<string, object> h, SortedDictionary<string, int> ay)
    {
        void Say(string a) { ay.TryGetValue(a, out var n); ay[a] = n + 1; }
        double S(string a) => SavasJson.Sayi(h, a);
        bool M(string a) => SavasJson.Mantik(h, a);
        bool ok;
        switch (e)
        {
            case HasarEtkisi d:
                if (d.Oldu) Say("dmg.killed");
                if (d.Kritik) Say("dmg.crit");
                if (d.SilahEtkisi) Say("dmg.efx");
                if (d.Zayiflik) Say("dmg.weak");
                ok = k == "dmg" && d.Miktar == S("amt") && d.Emilen == S("abs") && d.Kritik == M("crit") && d.Oldu == M("killed") && d.Can == S("hp") && d.Zayiflik == M("weak")
                     && d.SilahEtkisi == M("efx") && d.Unsur == SavasJson.Metin(h, "el");
                break;
            case HimayeEtkisi g: ok = k == "guard" && g.Korunan == SavasJson.Tam(h, "for") && g.Miktar == S("amt") && g.Oldu == M("killed") && g.Can == S("hp"); break;
            case SifaEtkisi s: ok = k == "heal" && s.Miktar == S("amt") && s.Can == S("hp"); break;
            case DirilisEtkisi r: ok = k == "revive" && r.Can == S("hp"); break;
            case DurumEtkisi st:
                if (st.Kaynak != 0) Say("st.by");
                ok = k == "st" && st.Durum == SavasJson.Metin(h, "s") && st.Sure == SavasJson.Tam(h, "t") && st.Kaynak == SavasJson.Tam(h, "by")
                     && (st.Deger.HasValue ? SavasJson.Al(h, "v") is double v && v == st.Deger.Value : SavasJson.Al(h, "v") == null);
                break;
            case DirencEtkisi rs: ok = k == "resist" && rs.Durum == SavasJson.Metin(h, "s"); break;
            case SakinmaEtkisi w: ok = k == "ward" && w.Durum == SavasJson.Metin(h, "s"); break;
            case SokmeEtkisi sk: ok = k == "strip" && sk.Durumlar.Count == SavasJson.Liste(h, "s").Count; break;
            case ArindirmaEtkisi _: ok = k == "cleanse"; break;
            case PatlatmaEtkisi p: ok = k == "det" && p.Miktar == S("amt") && p.Oldu == M("killed") && p.Can == S("hp") && p.Durumlar.Count == SavasJson.Liste(h, "s").Count; break;
            case ManaYakmaEtkisi m: ok = k == "mpBurn" && m.Miktar == S("n"); break;
            case SiraItmeEtkisi tm: ok = k == "tm" && tm.Deger == S("v"); break;
            case EvreEtkisi ph: ok = k == "phase" && ph.Metin == SavasJson.Metin(h, "text"); break;
            case YoldasEtkisi pe: ok = k == "pet" && pe.Durum == SavasJson.Metin(h, "s") && pe.Deger == S("v") && pe.Sure == SavasJson.Tam(h, "t"); break;
            default: ok = false; break;
        }
        Dogru(ok, yer + " alanları (" + k + " → " + e.GetType().Name + ")");
    }

    // ---------------------------------------------------------------- [3] bilinmeyen / bozuk

    static bool KatiAtar(string json, out string mesaj)
    {
        mesaj = null;
        try { new OlayAyristirici(true).Ayristir(HamListe(SavasJson.Coz(json)), 0, new List<SavasOlayi>()); return false; }
        catch (OlayAyristirmaHatasi e) { mesaj = e.Message; return true; }
    }

    static void BilinmeyenSina()
    {
        Console.WriteLine("\n[3] bilinmeyen / bozuk olay → katı kipte hata (sessiz yutma yok)");
        var vakalar = new (string ad, string json)[]
        {
            ("bilinmeyen t", "[{\"t\":\"meteor\",\"u\":1}]"),
            ("t yok", "[{\"u\":1}]"),
            ("bilinmeyen fx k", "[{\"t\":\"skill\",\"u\":1,\"skill\":\"x\",\"target\":2,\"fx\":[{\"k\":\"gravity\",\"u\":2}]}]"),
            ("bilinmeyen olay alanı", "[{\"t\":\"turn\",\"u\":1,\"ticks\":[],\"yeniAlan\":3}]"),
            ("bilinmeyen fx alanı", "[{\"t\":\"skill\",\"u\":1,\"skill\":\"x\",\"target\":2,\"fx\":[{\"k\":\"heal\",\"u\":2,\"amt\":5,\"hp\":9,\"over\":1}]}]"),
            ("bilinmeyen tik alanı", "[{\"t\":\"turn\",\"u\":1,\"ticks\":[{\"s\":\"burn\",\"amt\":3,\"hp\":7,\"z\":1}]}]"),
            ("eksik zorunlu alan (dmg.hp)", "[{\"t\":\"skill\",\"u\":1,\"skill\":\"x\",\"target\":2,\"fx\":[{\"k\":\"dmg\",\"u\":2,\"amt\":5,\"abs\":0,\"crit\":false,\"killed\":false}]}]"),
            ("eksik u", "[{\"t\":\"turn\",\"ticks\":[]}]"),
            ("tamsayı olmayan kimlik", "[{\"t\":\"turn\",\"u\":1.5,\"ticks\":[]}]"),
            ("yanlış tür (u metin)", "[{\"t\":\"turn\",\"u\":\"1\",\"ticks\":[]}]"),
            ("bilinmeyen bdw k", "[{\"t\":\"bdw\",\"k\":\"explode\",\"u\":3}]"),
            ("fx dizi değil", "[{\"t\":\"skill\",\"u\":1,\"skill\":\"x\",\"target\":2,\"fx\":{}}]"),
        };
        foreach (var (ad, json) in vakalar)
        {
            bool atti = KatiAtar(json, out var m);
            Dogru(atti, "katı kip hata vermedi: " + ad);
        }
        KatiAtar(vakalar[0].json, out var ornek);
        Console.WriteLine("  örnek hata: " + ornek);

        // Gevşek kip (yayın): hata yerine uyarı + Bilinmeyen kayıt; olay DÜŞMEZ ve çizelgede Bilinmeyen işareti olur.
        var uyarilar = new List<string>();
        var g = new OlayAyristirici(false) { Uyari = uyarilar.Add };
        var l = new List<SavasOlayi>();
        g.Ayristir(HamListe(SavasJson.Coz("[{\"t\":\"turn\",\"u\":1,\"ticks\":[]},{\"t\":\"meteor\",\"u\":1},{\"t\":\"end\",\"winner\":\"A\"}]")), 0, l);
        Dogru(l.Count == 3 && l[1] is BilinmeyenOlay bo && bo.HamTur == "meteor" && l[2] is BitisOlayi, "gevşek kip: olay sayısı/sırası korunmadı");
        Dogru(uyarilar.Count == 1 && g.UyariSayisi == 1, "gevşek kip: uyarı yok");
        var kat = new BirimKatalogu();
        kat.Ekle(new BirimSablonu { Id = 1, Taraf = 'A', Dalga = -1, CanMax = 10 });
        var c = new List<Ipucu>();
        new CizelgeOlusturucu(new BirimZamanlamasi(), kat, new SavasZamanlamasi()).Olustur(l, c);
        Dogru(c.Any(i => i.Tur == IpucuTuru.Bilinmeyen && ReferenceEquals(i.Olay, l[1])), "Bilinmeyen olay çizelgede işaretlenmedi");
        Dogru(c.Any(i => i.Tur == IpucuTuru.Bilinmeyen) && IpucuTurleri.DurumDegistirir(IpucuTuru.Bilinmeyen), "Bilinmeyen işaret atlamada da uygulanmalı");
    }

    // ---------------------------------------------------------------- [3b] sentetik guard/det (içerikte üretici yok)

    static void SentetikSina()
    {
        Console.WriteLine("\n[3b] SENTETİK: guard ve det fx (battle.js'teki biçimden elle; gerçek akışta üretilmiyor)");
        string json = "[{\"t\":\"wave\",\"n\":0,\"of\":1,\"ids\":[3,4],\"restore\":false}," +
                      "{\"t\":\"skill\",\"u\":3,\"skill\":\"x\",\"target\":1,\"fx\":[{\"k\":\"guard\",\"u\":2,\"for\":1,\"amt\":40,\"abs\":5,\"killed\":true,\"hp\":0}]}," +
                      "{\"t\":\"skill\",\"u\":1,\"skill\":\"y\",\"target\":4,\"fx\":[{\"k\":\"det\",\"u\":4,\"s\":[\"burn\",\"poison\"],\"amt\":120,\"killed\":true,\"hp\":0}]}," +
                      "{\"t\":\"turn\",\"u\":3,\"ticks\":[]}]";
        var l = new List<SavasOlayi>();
        new OlayAyristirici(true).Ayristir(HamListe(SavasJson.Coz(json)), 0, l);
        var g = ((HamleOlayi)l[1]).Etkiler[0] as HimayeEtkisi;
        var d = ((HamleOlayi)l[2]).Etkiler[0] as PatlatmaEtkisi;
        Dogru(g != null && g.Birim == 2 && g.Korunan == 1 && g.Miktar == 40 && g.Emilen == 5 && g.Oldu && g.Can == 0, "guard ayrıştırma");
        Dogru(d != null && d.Birim == 4 && d.Durumlar.Count == 2 && d.Miktar == 120 && d.Oldu, "det ayrıştırma");
        var kat = new BirimKatalogu();
        kat.Ekle(new BirimSablonu { Id = 1, Taraf = 'A', Dalga = -1, CanMax = 100 });
        kat.Ekle(new BirimSablonu { Id = 2, Taraf = 'A', Dalga = -1, CanMax = 100 });
        kat.Ekle(new BirimSablonu { Id = 3, Taraf = 'B', Dalga = 0, CanMax = 100 });
        kat.Ekle(new BirimSablonu { Id = 4, Taraf = 'B', Dalga = 0, Yuva = 1, CanMax = 100 });
        l.Add(new AdimSonuOlayi(null, 3, null) { Sira = l.Count });
        var c = new List<Ipucu>();
        new CizelgeOlusturucu(new BirimZamanlamasi(), kat, new SavasZamanlamasi()).Olustur(l, c);
        int gi = c.FindIndex(i => i.Tur == IpucuTuru.EtkiUygulandi && ReferenceEquals(i.Etki, g));
        int di = c.FindIndex(i => i.Tur == IpucuTuru.EtkiUygulandi && ReferenceEquals(i.Etki, d));
        Dogru(gi >= 0 && c[gi + 1].Tur == IpucuTuru.Olum && c[gi + 1].Hedef == 2, "guard: killed → hemen ölüm (korunan değil koruyan ölür)");
        Dogru(di >= 0 && c[di + 1].Tur == IpucuTuru.Olum && c[di + 1].Hedef == 4, "det: killed → hemen ölüm");
        var durum = new GorselDurum(kat);
        foreach (var ip in c) durum.Uygula(ip);
        durum.Bul(2, out var b2); durum.Bul(4, out var b4); durum.Bul(1, out var b1);
        Dogru(!b2.Canli && !b4.Canli && b1.Canli && b1.Can == 100, "guard/det görsel durum");
    }

    // ---------------------------------------------------------------- [4] çizelge değişmezleri

    sealed class Ortam
    {
        public BirimKatalogu Katalog;
        public CizelgeOlusturucu Olusturucu;
        public GorselDurum Durum;
    }

    static Ortam OrtamKur(Senaryo sn)
    {
        var o = new Ortam { Katalog = BirimKatalogu.KurulumdanOlustur(sn.Kurulum) };
        o.Olusturucu = new CizelgeOlusturucu(new BirimZamanlamasi(), o.Katalog, new SavasZamanlamasi());
        o.Durum = new GorselDurum(o.Katalog);
        return o;
    }

    static List<Ipucu> Cizelge(Ortam o, List<SavasOlayi> olaylar, bool kimlikDenetle, string yer)
    {
        foreach (var ol in olaylar)
            if (ol is DalgaOlayi d)
            {
                bool tutti = o.Katalog.DalgaKimlikleriniUygula(d);
                if (kimlikDenetle) Dogru(tutti, yer + ": dalga " + d.No + " kimlik tahmini tutmadı");
            }
        var c = new List<Ipucu>();
        o.Olusturucu.Olustur(olaylar, c);
        return c;
    }

    static void CizelgeSina(List<Senaryo> senaryolar)
    {
        Console.WriteLine("\n[4] çizelge değişmezleri + görsel durum (her adım sonunda motor anlık görüntüsüyle eşitleme)");
        var farkSay = new SortedDictionary<string, int>(StringComparer.Ordinal);
        var farkOrnek = new Dictionary<string, string>();
        var sesler=new HashSet<string>();
        int sesSayisi=0,bossGirisi=0,normalGiris=0;
        long isaret = 0;
        double toplamSure = 0;
        int savas = 0, dogrulanamadi = 0;
        foreach (var sn in senaryolar)
        {
            if (sn.Olaylar == null) continue;
            savas++;
            var o = OrtamKur(sn);
            Dogru(o.Katalog.Tum.Count(s => s.Taraf == 'A') == o.Katalog.PartiSayisi, sn.Ad + ": parti sayısı");
            int bOlum = 0;
            var sonKarsilik = new HashSet<int>();
            var canMaxDegisen = new HashSet<int>(); // hpUp/hpDown (syncHp): can tavanı ve kırpılan can olaysız değişir
            bool anlikVar = sn.Adimlar[0].Birimler != null;
            bool anit = sn.Kurulum.Contains("\"bdw\"");
            for (int ai = 0; ai < sn.Olaylar.Count; ai++)
            {
                string yer = sn.Ad + "/" + ai;
                var olaylar = sn.Olaylar[ai];
                var c = Cizelge(o, olaylar, true, yer);
                isaret += c.Count;
                foreach(var ip in c)
                {
                    o.Katalog.Bul(ip.Kaynak,out var kaynak);
                    o.Katalog.Bul(ip.Hedef,out var hedef);
                    Dogru(SavasSesi.Sec(ip,kaynak,hedef,true)==null,"Atlanan işaret ses çıkardı");
                    if(ip.Tur==IpucuTuru.DalgaGirisi)
                    {
                        var giris=(DalgaOlayi)ip.Olay;
                        bool patron=giris.Kimlikler.Any(id=>o.Katalog.Bul(id,out var birim) && birim.Boss);
                        Dogru(SavasSesi.BossDalgasi(giris,o.Katalog)==patron,"Dalga müziği kayıt dönüşü");
                        Dogru(SavasSesi.Dalga(giris,o.Katalog,true)==null,"Atlanan dalga sesi");
                        Dogru(SavasSesi.Dalga(giris,o.Katalog,false)==(patron?"bt.boss":giris.No>0?"bt.wave":null),"Dalga uyarısı");
                        if(patron) bossGirisi++; else normalGiris++;
                    }
                    var ad=SavasSesi.Sec(ip,kaynak,hedef,false);
                    if(ip.Tur==IpucuTuru.EtkiUygulandi && ip.Etki is HasarEtkisi darbe && darbe.Emilen>0)
                        Dogru(ad=="bt.absorb","Kalkan sesi");
                    if(ad!=null) { sesSayisi++; sesler.Add(ad); }
                }
                Dogru(c.Count > 0 && c[c.Count - 1].Tur == IpucuTuru.AdimSonu && ReferenceEquals(c[c.Count - 1].Olay, olaylar[olaylar.Count - 1]), yer + ": son işaret AdimSonu değil");

                // her olay işaretlenir, ilk görünüş sırası motor sırası
                int onceki = -1;
                foreach (var ol in olaylar)
                {
                    int ilk = c.FindIndex(i => ReferenceEquals(i.Olay, ol));
                    if (!Dogru(ilk >= 0, $"{yer}: olay {ol.Sira} ({ol.Tur}) işaretsiz (atlandı)")) continue;
                    Dogru(ilk > onceki, $"{yer}: olay {ol.Sira} sırası bozuk");
                    onceki = ilk;
                    if (ol is HamleOlayi h)
                        foreach (var e in h.Etkiler)
                            Dogru(c.Count(i => i.Tur == IpucuTuru.EtkiUygulandi && ReferenceEquals(i.Etki, e)) == 1, $"{yer}: fx {ol.Sira}.{e.Sira} ({e.Tur}) tam bir kez uygulanmalı");
                    if (ol is TurOlayi t)
                        foreach (var k in t.Tikler)
                            Dogru(c.Count(i => i.Tur == IpucuTuru.SureliEtki && ReferenceEquals(i.Tik, k)) == 1, $"{yer}: tik {ol.Sira}.{k.Sira} tam bir kez");
                }
                // ölümler: killed taşıyan her kaydın hemen ardından, başka ölüm yok
                int oldu = 0;
                for (int i = 0; i < c.Count; i++)
                {
                    var ip = c[i];
                    Dogru(ip.Gecikme >= 0 && ip.Sure >= 0 && !float.IsNaN(ip.Gecikme) && !float.IsInfinity(ip.Gecikme) && !float.IsNaN(ip.Sure), $"{yer}: işaret {i} süresi geçersiz");
                    int olen = 0;
                    if (ip.Tur == IpucuTuru.EtkiUygulandi && ip.Etki is ICanDegistiren cd && cd.Oldu) olen = cd.Birim;
                    if (ip.Tur == IpucuTuru.SureliEtki && ip.Tik.Oldu) olen = ip.Tik.Birim;
                    if (olen != 0)
                    {
                        oldu++;
                        Dogru(i + 1 < c.Count && c[i + 1].Tur == IpucuTuru.Olum && c[i + 1].Hedef == olen && c[i + 1].Gecikme == 0f, $"{yer}: #{olen} ölümü hemen ardından gelmiyor");
                    }
                }
                Dogru(c.Count(i => i.Tur == IpucuTuru.Olum) == oldu, $"{yer}: killed bayrağı olmayan ölüm işareti");

                // durumu işaret işaret uygula; davranış/ölüm/dalga sırası
                for (int i = 0; i < c.Count; i++)
                {
                    var ip = c[i];
                    var d = o.Durum;
                    switch (ip.Tur)
                    {
                        case IpucuTuru.SiraBasladi:
                        case IpucuTuru.HamleBasladi:
                        {
                            int u = ip.Tur == IpucuTuru.SiraBasladi ? ((TurOlayi)ip.Olay).Birim : ((HamleOlayi)ip.Olay).Birim;
                            Dogru(d.Bul(u, out var b) && b.Canli && b.Sahnede, $"{yer}: #{u} ölü/sahnede değilken {ip.Tur}");
                            break;
                        }
                        case IpucuTuru.EtkiUygulandi:
                        {
                            bool var = d.Bul(ip.Etki.Birim, out var b);
                            Dogru(var, $"{yer}: fx hedefi #{ip.Etki.Birim} doğmamış");
                            if (var && ip.Etki is DirilisEtkisi) Dogru(!b.Canli, $"{yer}: diriltilen #{b.Id} zaten canlı");
                            break;
                        }
                        case IpucuTuru.Olum:
                        {
                            Dogru(d.Bul(ip.Hedef, out var b) && b.Canli, $"{yer}: #{ip.Hedef} iki kez ölüyor / yok");
                            if (b != null && b.Taraf == 'B') bOlum++;
                            break;
                        }
                        case IpucuTuru.DalgaGirisi:
                        {
                            var dw = (DalgaOlayi)ip.Olay;
                            if (dw.No > 0) Dogru(!d.Birimler.Any(b => b.Taraf == 'B' && b.Canli && b.Sahnede), $"{yer}: dalga {dw.No} önceki dalga ölmeden/kalkmadan geldi");
                            Dogru(dw.No == d.Dalga + 1, $"{yer}: dalga {dw.No} sırası (önceki {d.Dalga})");
                            break;
                        }
                    }
                    if (ip.Tur == IpucuTuru.SonKarsilik) sonKarsilik.Add(((SonKarsilikOlayi)ip.Olay).Birim);
                    if (ip.Tur == IpucuTuru.EtkiUygulandi && ip.Etki is DurumEtkisi hde && (hde.Durum == "hpUp" || hde.Durum == "hpDown")) canMaxDegisen.Add(hde.Birim);
                    d.Uygula(ip);
                    if (ip.Tur == IpucuTuru.DalgaGirisi)
                        foreach (var id in ((DalgaOlayi)ip.Olay).Kimlikler) Dogru(d.Bul(id, out var nb) && nb.Canli && nb.Sahnede, $"{yer}: dalga birimi #{id} doğmadı");
                    if (ip.Tur == IpucuTuru.AdimSonu)
                    {
                        var aso = (AdimSonuOlayi)ip.Olay;
                        if (aso.Birimler != null)
                        {
                            Dogru(aso.Birimler.Count == d.Birimler.Count, $"{yer}: görsel birim sayısı {d.Birimler.Count}, motor {aso.Birimler.Count}");
                            foreach (var f in d.SonFarklar) if (f.Alan == EsitlemeAlani.CanMax) canMaxDegisen.Add(f.Birim);
                            foreach (var f in d.SonFarklar)
                            {
                                // İzinli olaysız motor değişimleri: süre dolumu (endTurn → Durumlar), syncHp (CanMax ve onunla Can),
                                // son karşılığın olaysız sonu (resolveLastStandEnd → Canli 1→0, Can 0). Mana ve yeni birim asla.
                                bool izinli = f.Alan == EsitlemeAlani.Durumlar || f.Alan == EsitlemeAlani.CanMax
                                    || (f.Alan == EsitlemeAlani.Canli && sonKarsilik.Contains(f.Birim) && f.Yeni == 0)
                                    || (f.Alan == EsitlemeAlani.Can && (canMaxDegisen.Contains(f.Birim) || d.SonFarklar.Any(g => g.Birim == f.Birim && g.Alan == EsitlemeAlani.Canli)));
                                Dogru(izinli, $"{yer}: beklenmeyen eşitleme farkı {f}");
                                string anahtar = sn.Ad.Split('#')[0] + ":" + f.Alan;
                                farkSay.TryGetValue(anahtar, out var n);
                                farkSay[anahtar] = n + 1;
                                if (!farkOrnek.ContainsKey(anahtar)) farkOrnek[anahtar] = yer + " " + f;
                                Dogru(f.Alan != EsitlemeAlani.YeniBirim, $"{yer}: görselde olmayan birim #{f.Birim}");
                            }
                        }
                    }
                }
                toplamSure += c.Sum(i => (double)i.Gecikme);
            }
            // savaş sonu
            string kazanan = sn.Ozet != null ? SavasJson.Metin(sn.Ozet, "winner") : sn.Adimlar[sn.Adimlar.Count - 1].Bitti;
            Dogru(o.Durum.Kazanan == kazanan, $"{sn.Ad}: kazanan görselde {o.Durum.Kazanan}, motorda {kazanan}");
            if (sn.Ozet != null && !anit)
            {
                int kills = SavasJson.Liste(sn.Ozet, "kills").Count;
                Dogru(bOlum == kills, $"{sn.Ad}: B ölüm işareti {bOlum}, özet kills {kills}");
            }
            if (!anlikVar && sonKarsilik.Count > 0) dogrulanamadi++; // son karşılığın olaysız sonu ancak anlık görüntüyle görülür
            else if (sn.Ozet != null)
            {
                int deaths = SavasJson.Tam(sn.Ozet, "deaths");
                int aOlu = o.Durum.Birimler.Count(b => b.Taraf == 'A' && !b.Canli);
                Dogru(aOlu == deaths, $"{sn.Ad}: görselde ölü A {aOlu}, özet deaths {deaths}");
            }
        }
        Dogru(sesler.Contains("bt.absorb") && sesler.Contains("mob.death") && sesler.Contains("bt.crit"),"T15 kalkan, ölüm ve kritik kapsamı");
        Dogru(SavasSesi.Sonuc("A")=="bt.victory" && SavasSesi.Sonuc("B")=="bt.defeat" && SavasSesi.Sonuc("D")==null,"T15 sonuç sesi");
        var webSes=File.ReadAllText(Path.Combine(Kok,"oyun-son","js","sfx.js"));
        var vurus=Path.Combine(Kok,"unity","KorantKesit","Assets","Resources","KorantVurus");
        var yerelSes=new Dictionary<string,string> { ["swing.bow"]="yay", ["hit.spear"]="mizrak", ["hit.mace"]="gurz" };
        foreach(var kayit in yerelSes)
        {
            var veri=File.ReadAllBytes(Path.Combine(vurus,kayit.Value+".wav"));
            Dogru(veri.Length>44 && Encoding.ASCII.GetString(veri,0,4)=="RIFF" &&
                Encoding.ASCII.GetString(veri,8,4)=="WAVE" && veri.Skip(44).Any(b=>b!=0),"Vuruş kaydı "+kayit.Key);
        }
        foreach(var silah in new[]{"axe","bow","xbow","spear","mace","dagger","sword","staff"})
        {
            var beklenen=silah is "bow" or "xbow"?"swing.bow":silah=="staff"?"cast.arcane":"hit."+silah;
            Dogru(SavasSesi.Silah(silah,"warrior")==beklenen,"Silah sesi "+silah);
        }
        foreach(var kip in new[]{"arena","live","feud","duel","pk","banner","anit","siege","nobet","baskin",
            "clanboss","destan","yemin","worm","depth","rift","seal","kule","well","akin"})
        {
            var muzik=SavasSesi.Muzik(kip,1,false,false);
            Dogru(webSes.Contains(kip+": '"+muzik+"'"),"Web müziği "+kip+"/"+muzik);
            var genel=kip is "depth" or "rift" or "seal" or "kule" or "well" or "akin";
            Dogru(SavasSesi.Muzik(kip,4,true,true)==(genel?"m07_boss":muzik),"Boss müziği "+kip);
        }
        Dogru(SavasSesi.Muzik("stage",1,false,false)=="m05_pve_farm" &&
            SavasSesi.Muzik("stage",4,false,false)=="m04_acik_dunya_karanlik" &&
            SavasSesi.Muzik("stage",1,true,false)=="m04_acik_dunya_karanlik" &&
            SavasSesi.Muzik("stage",1,true,true)=="m07_boss","Sefer müziği");
        foreach(var kimlik in sesler.Concat(new[]{"bt.victory","bt.defeat","ui.equip","ui.sale","anvil.ok","anvil.fail"}))
            Dogru(yerelSes.ContainsKey(kimlik) || webSes.Contains("'"+kimlik+"': 'sfx_") || webSes.Contains("'"+kimlik+"': 's0"),"Web ses anahtarı yok "+kimlik);
        Dogru(bossGirisi>0 && normalGiris>0,"İki dalga türü de sınanmalı");
        Console.WriteLine($"  T15 · {bossGirisi} boss, {normalGiris} normal dalga");
        Console.WriteLine($"  T15 · {sesSayisi} ses işareti, {sesler.Count} farklı anahtar");
        Console.WriteLine($"  {savas} savaş, {isaret} işaret, 1x toplam oynatma {toplamSure / 60:F1} dk (savaş başına ort. {toplamSure / Math.Max(1, savas):F0} sn)");
        if (dogrulanamadi > 0) Console.WriteLine($"  NOT: anlık görüntüsüz {dogrulanamadi} düelloda (son karşılık) ölü A sayısı denetlenemedi (akislar.mjs düellolarında denetlendi)");
        Console.WriteLine("  adım sonu eşitleme farkları (olaysız motor değişimleri; ayrıntı SAVAS_CEKIRDEK.md):");
        foreach (var kv in farkSay) Console.WriteLine($"    {kv.Key,-24} {kv.Value,5}   örn. {farkOrnek[kv.Key]}");
    }

    // ---------------------------------------------------------------- [5] hız

    sealed class Kayitci : IIpucuAlici
    {
        public readonly List<string> Sira = new List<string>();
        public readonly List<string> DurumSirasi = new List<string>();
        public GorselDurum Durum;
        public bool EkBekleme;
        public int Atlama;

        public static string Anahtar(in Ipucu i) =>
            i.Tur + "|" + i.Kaynak + "|" + i.Hedef + "|" + (i.Olay?.AdimNo ?? -1) + "|" + (i.Olay?.Sira ?? -1) + "|" + (i.Etki?.Sira ?? -1) + "|" + (i.Tik?.Sira ?? -1);

        public float Uygula(in Ipucu ip, bool atlandi)
        {
            var a = Anahtar(ip);
            if (!atlandi) Sira.Add(a);
            if (ip.DurumDegistirir) DurumSirasi.Add(a);
            Durum?.Uygula(ip);
            // alıcı ek bekleme isteyebilir (mermi uçuşu): sıra değişmemeli
            return EkBekleme && !atlandi && ip.Tur == IpucuTuru.VurusAni ? 0.15f : 0f;
        }

        public void AtlamaBitti() => Atlama++;
    }

    static (List<string> sira, double sure) Oynat(Senaryo sn, float hiz, int tohum, bool hizDegistir)
    {
        var o = OrtamKur(sn);
        var k = new Kayitci { EkBekleme = true };
        var oy = new CizelgeOynatici(k);
        var r = new Random(tohum);
        double sure = 0;
        int adim = 0;
        foreach (var olaylar in sn.Olaylar)
        {
            oy.Ekle(Cizelge(o, olaylar, false, ""));
            int guvenlik = 0;
            while (!oy.Bos)
            {
                float dt = (float)(0.004 + r.NextDouble() * 0.046);
                if (hizDegistir) oy.Hiz = new[] { 1f, 3f, 2f, 1.5f, .7f }[(adim + guvenlik / 37) % 5];
                else oy.Hiz = hiz;
                oy.Ilerle(dt);
                sure += dt;
                if (++guvenlik > 2_000_000) throw new Exception("oynatıcı bitmedi");
            }
            adim++;
        }
        return (k.Sira, sure);
    }

    static void HizSina(List<Senaryo> senaryolar)
    {
        Console.WriteLine("\n[5] 0,7×, 1×, 2× ve 3× hızlarda işaret sırası ve süre");
        int n = 0;
        double en = 0;
        foreach (var sn in senaryolar.Where(s => s.Olaylar != null).Where((s, i) => i % 3 == 0))
        {
            var (sy, ty) = Oynat(sn, .7f, 5, false);
            var (s1, t1) = Oynat(sn, 1f, 1, false);
            var (s2, t2) = Oynat(sn, 2f, 2, false);
            var (s3, t3) = Oynat(sn, 3f, 3, false);
            var (sd, _) = Oynat(sn, 1f, 4, true);
            Dogru(s1.SequenceEqual(sy) && s1.SequenceEqual(s2) && s1.SequenceEqual(s3) && s1.SequenceEqual(sd), sn.Ad + ": hız işaret sırasını değiştirdi");
            int adim = sn.Olaylar.Count;
            // her adımın sonunda en çok bir dt (≤0,05 sn) taşar
            Dogru(Math.Abs(ty * .7 - t1) <= adim * 0.05 + 0.01, $"{sn.Ad} · 0,7× {ty:F2}, 1× {t1:F2}");
            Dogru(Math.Abs(t2 - t1 / 2) <= adim * 0.05 + 0.01 && Math.Abs(t3 - t1 / 3) <= adim * 0.05 + 0.01, $"{sn.Ad}: süre 1x {t1:F2}, 2x {t2:F2}, 3x {t3:F2}");
            en = Math.Max(en, t1);
            n++;
        }
        Console.WriteLine($"  {n} savaş × 5 oynatma (sabit 0,7/1/2/3× ve oynarken hız değişimi), en uzun 1x {en:F0} sn");
    }

    // ---------------------------------------------------------------- [6] atla

    static void AtlaSina(List<Senaryo> senaryolar)
    {
        Console.WriteLine("\n[6] atla: yarıda atlama = tam oynatma (durum + eşitleme farkları)");
        int n = 0, atlama = 0;
        foreach (var sn in senaryolar.Where(s => s.Olaylar != null && s.Adimlar[0].Birimler != null))
        {
            int biz=0, rakip=0;
            var tamO = OrtamKur(sn);
            var atO = OrtamKur(sn);
            var tamK = new Kayitci { Durum = tamO.Durum };
            var atK = new Kayitci { Durum = atO.Durum };
            var tam = new CizelgeOynatici(tamK);
            var at = new CizelgeOynatici(atK);
            var r = new Random(sn.Ad.Length * 7919 + sn.Adimlar.Count);
            for (int ai = 0; ai < sn.Olaylar.Count; ai++)
            {
                tam.Ekle(Cizelge(tamO, sn.Olaylar[ai], false, ""));
                while (!tam.Bos) tam.Ilerle(0.25f);
                at.Ekle(Cizelge(atO, sn.Olaylar[ai], false, ""));
                double kes = r.NextDouble() * 3; // 0..3 sn oynat, sonra atla (bazen hiç oynamadan)
                for (double t = 0; t < kes && !at.Bos; t += 0.02) at.Ilerle(0.02f);
                if (!at.Bos) { at.Atla(); atlama++; }
                foreach(var nokta in sn.Olaylar[ai].OfType<SancakPuaniOlayi>())
                {
                    if(nokta.Kazanan=="A") biz++;
                    if(nokta.Kazanan=="B") rakip++;
                }
                Dogru(tamO.Durum.Biz==biz && tamO.Durum.Rakip==rakip && atO.Durum.Biz==biz && atO.Durum.Rakip==rakip,
                    sn.Ad+" · Sancak puanı ve atlama");
                Dogru(at.Bos, sn.Ad + ": atladıktan sonra kuyruk boş değil");
                string yer = sn.Ad + "/" + ai;
                Dogru(DurumMetni(tamO.Durum) == DurumMetni(atO.Durum), yer + ": atlanan durum farklı");
                Dogru(string.Join(";", tamO.Durum.SonFarklar) == string.Join(";", atO.Durum.SonFarklar), yer + ": eşitleme farkları farklı");
            }
            Dogru(tamK.DurumSirasi.SequenceEqual(atK.DurumSirasi), sn.Ad + ": durum değiştiren işaret sırası farklı");
            Dogru(atK.Atlama > 0 || atlama == 0, sn.Ad + ": AtlamaBitti çağrılmadı");
            n++;
        }
        Console.WriteLine($"  {n} savaş, {atlama} yarıda atlama");
    }

    static void KayittanDonusSina(List<Senaryo> senaryolar)
    {
        var hamleler=new KayitliHamle[2];
        var oda=new YerelSavas(1,"{}",hamleler,false,"coop"){Oda="oda"};
        Dogru(oda.SessizGecis(0) && oda.SessizGecis(1) && !oda.SessizGecis(2),"Parti geçmişi sınırı");
        foreach(string kip in new[]{"live","arena","coop","destan","nobet"})
            Dogru(!new YerelSavas(1,"{}",hamleler,false,kip).SessizGecis(0),"Kip değişti "+kip);
        Dogru(!new YerelSavas(1,"{}",hamleler,true,"stage").SessizGecis(0),"Mühürlü oda");
        Dogru(!new YerelSavas(1,"{}",Array.Empty<KayitliHamle>(),false,"stage").SessizGecis(0),"İlk giriş");

        int savas=0,sessiz=0;
        foreach(var sn in senaryolar.Where(x=>x.Olaylar!=null && x.Olaylar.Count>1 && x.Adimlar[0].Birimler!=null))
        {
            int son=sn.Olaylar.Count-1;
            var kayit=new YerelSavas(1,"{}",new KayitliHamle[son],false,"stage");
            var normal=OrtamKur(sn);
            var donus=OrtamKur(sn);
            var a=new Kayitci {Durum=normal.Durum};
            var b=new Kayitci {Durum=donus.Durum};
            var tam=new CizelgeOynatici(a);
            var geri=new CizelgeOynatici(b);
            for(int i=0;i<=son;i++)
            {
                a.Sira.Clear();
                tam.Ekle(Cizelge(normal,sn.Olaylar[i],false,""));
                geri.Ekle(Cizelge(donus,sn.Olaylar[i],false,""));
                while(!tam.Bos) tam.Ilerle(.25f);
                if(kayit.SessizGecis(i)) { geri.Atla(); sessiz++; }
                else while(!geri.Bos) geri.Ilerle(.25f);
                Dogru(i<son ? b.Sira.Count==0 : b.Sira.Count>0 && b.Sira.SequenceEqual(a.Sira),
                    sn.Ad+" · geçmiş veya son hamle sunumu "+i);
                Dogru(DurumMetni(normal.Durum)==DurumMetni(donus.Durum),sn.Ad+" · dönüş durumu "+i);
            }
            Dogru(a.DurumSirasi.SequenceEqual(b.DurumSirasi) && b.Atlama==son,sn.Ad+" · kayıtlı olay sırası");
            savas++;
        }
        Dogru(savas>0 && sessiz>0,"Kayıttan dönüş örneği");
        Console.WriteLine($"  T14/T40 · {savas} savaş çizelgesi, {sessiz} sessiz adım, son hamle görünür");
    }

    static string DurumMetni(GorselDurum d)
    {
        var sb = new StringBuilder();
        sb.Append(d.Dalga).Append('/').Append(d.Raunt).Append('/').Append(d.Kazanan).Append('/').Append(d.AktifBirim).Append('|');
        foreach (var b in d.Birimler.OrderBy(b => b.Id))
            sb.Append(b.Id).Append(':').Append(b.Can).Append('/').Append(b.CanMax).Append(',').Append(b.Mp).Append('/').Append(b.MpMax).Append(',')
              .Append(b.Canli ? 1 : 0).Append(b.Sahnede ? 1 : 0).Append(',').Append(b.Ofke).Append(',').Append(string.Join("+", b.Durumlar.OrderBy(x => x, StringComparer.Ordinal))).Append(';');
        return sb.ToString();
    }

    // ---------------------------------------------------------------- [7] motor işçisi (gerçek Jint, Task.Run)

    static Dictionary<string, string> ModulleriYukle()
    {
        var js = Path.Combine(Sa, "js");
        var liste = SavasMotoru.ListeyiCoz(File.ReadAllText(Path.Combine(js, "liste.json")));
        var d = new Dictionary<string, string>();
        foreach (var f in liste) d[f] = File.ReadAllText(Path.Combine(js, "shared", f));
        return d;
    }

    static AdimPaketi Bekle(MotorIscisi m, int anaIs)
    {
        var sw = Stopwatch.StartNew();
        AdimPaketi p;
        while (!m.SonucAl(out p))
        {
            if (sw.Elapsed.TotalSeconds > 60) throw new TimeoutException("motor işçisi yanıt vermedi");
            Thread.Sleep(1);
        }
        Dogru(Environment.CurrentManagedThreadId == anaIs, "sonuç ana iş parçacığında alınmalı");
        if (p.Istisna != null) Kaldi("işçi istisnası: " + p.Istisna);
        return p;
    }

    static void YerelSavasSina(Dictionary<string,string> mod, int ana)
    {
        string kok = Path.Combine(Path.GetTempPath(), "savas-" + Guid.NewGuid().ToString("N"));
        var d = YerelDunya.Ac(kok, mod).GetAwaiter().GetResult();
        long t = 1800000000000;
        long ekran = d.YeniEkran();
        DunyaSonucu Gonder(string json) => d.Gonder(ekran,1,json,t+=6000,(uint)t).GetAwaiter().GetResult();
        try
        {
            var y = d.Hesap(ekran,"char.create",@"{""name"":""Korhan"",""race"":""ocak"",""cls"":""warrior"",""gender"":""m""}",t,3).GetAwaiter().GetResult();
            Dogru(y.Tamam, "Kragmir karakter");
            Dogru(Gonder(@"{""type"":""ping""}").Tamam, "Kragmir ping");
            Dogru(Gonder(@"{""type"":""tut.next"",""s"":1}").Tamam, "Koru hikâyesi");
            Dogru(Gonder(@"{""type"":""battle.start"",""stage"":""1-1"",""tut"":1}").Tamam, "Koru başlangıç");
            string ilk = null;
            for (int tur=0; tur<2; tur++)
            {
                var b = d.SavasOku(ekran,1).GetAwaiter().GetResult();
                using var m = new MotorIscisi(true) { Gecmis=b.Gecmis,
                    Kaydet=(i,k,h)=>d.Hamle(ekran,1,b.Id,i,k,h,t+=6000,(uint)t) };
                m.Baslat(mod,b.Kurulum);
                var p=Bekle(m,ana);
                Dogru(b.SessizGecis(p.AdimNo)==(tur==1),"Koru açılışının tekrar sınırı");
                if (tur==0)
                {
                    var istek=p.Secim;
                    Dogru(istek.Kilitli.SequenceEqual(new[]{("Vuruş",3),("Atılma",5),("Biçme",8),("Çarpma",10)}),
                        "T16 · yeni savaşçının kilitli becerileri ve açılış seviyeleri");
                    Dogru(istek.Beceriler.Count==1 && istek.Beceriler[0].Temel && istek.Hedefler.Count==1,
                        "T16 · kilitli beceri seçime girdi");
                    int j=0;
                    while (!istek.Beceriler[j].Kullanilabilir || istek.Hedefler[j].Count==0) j++;
                    m.Ilerle(new OyuncuSecimi(istek.Beceriler[j].Id,istek.Hedefler[j][0]));
                    ilk=Bekle(m,ana).Sonuc.OlaylarJson;
                    d.Kapat().GetAwaiter().GetResult();
                    d=YerelDunya.Ac(kok,mod).GetAwaiter().GetResult();
                    ekran=d.YeniEkran();
                    continue;
                }
                Dogru(b.Gecmis.Count==1,"Kaydedilen seçim");
                var h=b.Gecmis[0];
                m.Ilerle(new OyuncuSecimi(h.Beceri,h.Hedef));
                p=Bekle(m,ana);
                Dogru(!b.SessizGecis(p.AdimNo) && p.Sonuc.OlaylarJson==ilk,"Kaydedilen son seçimin sunumu");
                for(int j=0;j<60 && p.Sonuc.Bitti==null;j++) { m.OtoIlerle(); p=Bekle(m,ana); }
                Dogru(p.Sonuc.Bitti=="A","Koru zaferi");
                Dogru(Gonder("{\"type\":\"battle.finish\",\"id\":"+b.Id+",\"actions\":[]}").Tamam,"Koru ödül kaydı");
                Dogru(Gonder(@"{""type"":""tut.next"",""s"":2}").Tamam,"Kragmir başkent geçişi");
            }
        }
        finally { d.Kapat().GetAwaiter().GetResult(); Directory.Delete(kok,true); }
    }

    static void GrupSina(Dictionary<string,string> mod, int ana)
    {
        // Kristal Nöbeti kurulumundaki üç ayrı sınıf. Yalnız ilk üyeye iksir verilir.
        string kurulum=File.ReadAllText(Path.Combine(Sa,"kesit","kurulum.json"));
        using var m=new MotorIscisi(true);
        m.Baslat(mod,kurulum);
        var p=Bekle(m,ana);
        var gorulen=new HashSet<int>();
        for(int i=0;i<10 && p.Secim!=null && gorulen.Count<3;i++)
        {
            var s=p.Secim;
            int id=s.BirimId;
            gorulen.Add(id);
            Dogru(p.Birimler.Count(b=>b.Taraf=='A')==3,"T58 · grup büyüklüğü");
            Dogru(s.Beceriler.Single(b=>b.Temel).Id==new[]{"w_basic","m_basic","p_basic"}[id-1] &&
                s.Beceriler.Count==6 && s.Kilitli.Count==0,"T58 · bekleyen üyenin becerileri");
            int adet=id==1?2:0;
            Dogru(s.CanAdet==adet && s.ManaAdet==adet && s.IksirCan==(id==1) && s.IksirMana==(id==1),
                "T58 · iksir diğer üyeye taşındı");
            m.OtoIlerle();
            p=Bekle(m,ana);
        }
        Dogru(gorulen.SetEquals(new[]{1,2,3}),"T58 · grup sıraları");
    }

    static void IsciSina(Dictionary<string, string> otoMetinleri)
    {
        Console.WriteLine("\n[7] MotorIscisi (Task.Run + gerçek Jint) ↔ Node oto_oyna; oynatma hızı/atlama motor sonucunu değiştirmez");
        var mod = ModulleriYukle();
        int ana = Environment.CurrentManagedThreadId;
        YerelSavasSina(mod, ana);
        GrupSina(mod, ana);
        int savas = 0, adimToplam = 0;
        double ilkMs = 0, adimMs = 0;
        var r = new Random(42);
        foreach (var kv in otoMetinleri)
        {
            int say = 0;
            foreach (Dictionary<string, object> s in SavasJson.Dizi(kv.Value))
            {
                if (say++ >= 4) break; // kip başına 4 tohum (tam set MotorTest'te)
                string ad = (kv.Key == "" ? "kesit" : kv.Key) + "#" + SavasJson.Tam(s, "seed");
                var beklenen = SavasJson.Liste(s, "olaylar");
                var kurulum = SavasJson.Metin(s, "kurulum");
                var o = OrtamKur(new Senaryo { Kurulum = kurulum });
                var k = new Kayitci { Durum = o.Durum };
                var oy = new CizelgeOynatici(k) { Hiz = 1 + say % 3 };
                using var m = new MotorIscisi(katiAyristirma: true);
                m.Baslat(mod, kurulum);
                var p = Bekle(m, ana);
                ilkMs += p.MotorMs;
                int i = 0;
                bool hataSinandi = false;
                while (true)
                {
                    if (!p.Basarili) { Kaldi(ad + ": paket hatası " + p.HataKodu); break; }
                    Dogru(i < beklenen.Count && p.Sonuc.OlaylarJson == (string)beklenen[i], $"{ad}/{i}: olaylar Node'dan farklı");
                    Dogru(p.AdimNo == i && p.Olaylar.Count == p.Sonuc.Olaylar.Count + 1 && p.Olaylar[p.Olaylar.Count - 1] is AdimSonuOlayi, $"{ad}/{i}: paket olayları");
                    // oynat: rastgele kısmen, sonra atla (motor bu sırada sonraki adımı bilmiyor; sonuç etkilenmemeli)
                    oy.Ekle(Cizelge(o, p.Olaylar, true, ad + "/" + i));
                    int adimSay = r.Next(0, 40);
                    for (int t = 0; t < adimSay && !oy.Bos; t++) oy.Ilerle(0.05f);
                    if (!oy.Bos) oy.Atla();
                    if (p.Sonuc.Bitti != null)
                    {
                        Dogru(i == beklenen.Count - 1, $"{ad}: adım sayısı {i + 1}, Node {beklenen.Count}");
                        Dogru(DerinEsit(p.Ozet, SavasJson.Sozluk(s, "summary")), ad + ": özet Node'dan farklı");
                        Dogru(o.Durum.Kazanan == p.Sonuc.Bitti, ad + ": görsel kazanan");
                        Dogru(p.Secim == null, ad + ": bitmiş savaşta seçim isteği");
                        break;
                    }
                    var istek = p.Secim;
                    Dogru(istek != null && istek.BirimId == p.Sonuc.Bekleyen && istek.Beceriler.Count > 0 && istek.Hedefler.Count == istek.Beceriler.Count, $"{ad}/{i}: seçim isteği");
                    if (!hataSinandi && i == 1)
                    {
                        hataSinandi = true;
                        m.Ilerle(new OyuncuSecimi("boyle_bir_beceri_yok", 0));
                        var hp = Bekle(m, ana);
                        Dogru(hp.HataKodu != null && hp.Olaylar == null, ad + ": geçersiz seçim hata vermedi");
                    }
                    m.OtoIlerle();
                    var yeni = Bekle(m, ana);
                    adimMs += yeni.MotorMs;
                    adimToplam++;
                    var sec = yeni.Secilen;
                    if (istek != null && sec != null)
                    {
                        bool yasal;
                        if (sec.BeceriId == "@hp") yasal = istek.IksirCan;
                        else if (sec.BeceriId == "@mp") yasal = istek.IksirMana;
                        else
                        {
                            int bi = -1;
                            for (int j = 0; j < istek.Beceriler.Count; j++) if (istek.Beceriler[j].Id == sec.BeceriId) bi = j;
                            yasal = bi >= 0 && istek.Beceriler[bi].Kullanilabilir && (istek.Hedefler[bi].Count == 0 ? true : istek.Hedefler[bi].Contains(sec.HedefId));
                        }
                        Dogru(yasal, $"{ad}/{i}: oto seçim {sec} seçenek listesinde yasal değil");
                        var otoAksiyon = (List<object>)SavasJson.Liste(s, "actions")[i];
                        Dogru((string)otoAksiyon[0] == sec.BeceriId && (int)(double)otoAksiyon[1] == sec.HedefId, $"{ad}/{i}: oto seçim Node'dan farklı");
                    }
                    p = yeni;
                    i++;
                }
                savas++;
            }
        }
        Console.WriteLine($"  {savas} savaş, {adimToplam} adım; motor kurulumu ort. {ilkMs / Math.Max(1, savas):F0} ms, adım ort. {adimMs / Math.Max(1, adimToplam):F1} ms (iş parçacığı havuzunda)");
    }
}
