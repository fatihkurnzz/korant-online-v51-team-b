// Savaş efekt ve kamera saf mantığı testi (F2: efektler ve kamera). UnityEngine yok; Unity'deki derlemelerin aynı kaynakları derlenir:
//   Korant.Savas.Efekt.Saf  (EfektAilesi, EfektCozumTablosu, EfektButcesi, HavuzBoyutu, EfektKademeleri, EfektSaati, MermiSuresi, EfektSozlugu)
//   Korant.Savas.Kamera.Saf (KadrajHesabi, OdakHesabi, ZaferYorungesi, SarsintiBirlestirici, KameraZamanlari)
//   Korant.Savas.Saf        (çekirdek; yalnız okunur: anahtar sözlüğü, olay ayrıştırıcı, çizelge → gerçek fx anahtarları)
// Kullanım (depo kökünden): dotnet run --project unity/tools/EfektTest -c Release
// Bölümler:
//   [1] efekt_eslemesi.json güncel mi (node efekt_eslemesi.mjs --denetle) ve yapısı geçerli mi
//   [2] katalog çözümü: tam → aile → üst aile → genel; eksik anahtar bir kez uyarılır ve sayılır
//   [3] gerçek savaşların (akislar.mjs + oto_oyna.mjs) ürettiği her fx anahtarının çözümü (kapsam raporu)
//   [4] kuramsal anahtar uzayı (bütün beceriler × hazırlık/vuruş, bütün durumlar × st/resist/ward …) kapsamı
//   [5] havuz boyutu ve overdraw bütçesi
//   [6] en-boy kadrajı (20:9 … 4:3): iki taraf da güvenli alanda
//   [7] hız ölçekleme (efekt saati, mermi süresi, kamera geçişleri)
//   [8] odak / zafer / sarsıntı
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using Korant.Savas;
using Korant.Savas.Efekt;
using Korant.Savas.Kamera;

static class Program
{
    static int Hata, Kontrol;
    static string Kok;

    static void Kaldi(string m) { Hata++; if (Hata <= 60) Console.WriteLine("  HATA: " + m); }
    static bool Dogru(bool k, string m) { Kontrol++; if (!k) Kaldi(m); return k; }
    static bool Yakin(float a, float b, float tol, string m) => Dogru(Math.Abs(a - b) <= tol, $"{m}: {a} ≠ {b} (±{tol})");

    static int Main()
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        Console.OutputEncoding = Encoding.UTF8;
        var sw = Stopwatch.StartNew();
        Kok = KokBul();
        try
        {
            var v = EslemeSina();
            var (tablo, girdiTanim) = TabloKur(v);
            CozumSina(v);
            GercekKapsam(v, tablo, girdiTanim);
            KuramsalKapsam(v, tablo, girdiTanim);
            HavuzVeButce(v);
            KadrajSina();
            HizSina(v);
            HareketSina();
        }
        catch (Exception e)
        {
            Kaldi("beklenmeyen istisna: " + e);
        }
        Console.WriteLine($"\n{Kontrol} denetim, {Hata} hata ({sw.Elapsed.TotalSeconds:F1} sn)");
        Console.WriteLine(Hata == 0 ? "SONUÇ: GEÇTİ" : "SONUÇ: KALDI");
        return Hata == 0 ? 0 : 1;
    }

    // ---------------------------------------------------------------- yardımcılar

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

    static (int kod, string cikti, string hata) NodeCalistir(params string[] arg)
    {
        var psi = new ProcessStartInfo("node") { WorkingDirectory = Kok, RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false };
        foreach (var a in arg) psi.ArgumentList.Add(a);
        psi.StandardOutputEncoding = Encoding.UTF8;
        psi.StandardErrorEncoding = Encoding.UTF8;
        using var p = Process.Start(psi);
        var hata = new StringBuilder();
        p.ErrorDataReceived += (_, e) => { if (e.Data != null) hata.AppendLine(e.Data); };
        p.BeginErrorReadLine();
        string cikti = p.StandardOutput.ReadToEnd();
        p.WaitForExit();
        return (p.ExitCode, cikti, hata.ToString());
    }

    static string Node(params string[] arg)
    {
        var (kod, cikti, hata) = NodeCalistir(arg);
        if (kod != 0) throw new Exception("node " + string.Join(" ", arg) + " başarısız (" + kod + "):\n" + hata);
        return cikti;
    }

    static string JsonYolu => Path.Combine(Kok, "unity", "KorantKesit", "Assets", "_Korant", "Savas", "Efekt", "efekt_eslemesi.json");

    // ---------------------------------------------------------------- [1]

    static EfektEslemeVerisi EslemeSina()
    {
        Console.WriteLine("[1] efekt_eslemesi.json (web eşlemesinden üretilmiş) güncel ve geçerli");
        var (kod, cikti, hata) = NodeCalistir("unity/tools/EfektTest/efekt_eslemesi.mjs", "--denetle");
        Dogru(kod == 0, "efekt_eslemesi.json güncel değil ya da şeritler eksik: " + (hata + cikti).Trim());
        Console.WriteLine("  " + cikti.Trim());
        var v = JsonSerializer.Deserialize<EfektEslemeVerisi>(File.ReadAllText(JsonYolu), new JsonSerializerOptions { IncludeFields = true });
        Dogru(v != null && v.surum == 1, "surum 1 değil");
        Dogru(v.seritler.Length == 22, $"22 şerit beklenirdi: {v.seritler.Length}");
        var seritler = new HashSet<string>(v.seritler.Select(s => s.ad));
        string seritKlasoru = Path.Combine(Path.GetDirectoryName(JsonYolu), "Seritler");
        foreach (var s in v.seritler)
        {
            Dogru(File.Exists(Path.Combine(seritKlasoru, s.dosya)), "şerit PNG yok: " + s.dosya);
            Dogru(s.kare >= 1 && s.kareMs > 0 && s.genislik > 0 && s.yukseklik > 0, "şerit ölçüsü: " + s.ad);
        }
        var tanimlar = new HashSet<string>();
        foreach (var t in v.tanimlar)
        {
            Dogru(tanimlar.Add(t.ad), "tanım iki kez: " + t.ad);
            Dogru(t.sure > 0f && t.eszamanli >= 1, "süre/eşzamanlılık: " + t.ad);
            Dogru((t.seritler?.Length ?? 0) + (t.parcaciklar?.Length ?? 0) + (t.mermi != null && t.mermi.tur != "yok" ? 1 : 0) > 0, "boş tanım: " + t.ad);
            foreach (var k in t.seritler ?? Array.Empty<SeritKatmanVerisi>())
            {
                Dogru(seritler.Contains(k.serit), $"{t.ad}: bilinmeyen şerit {k.serit}");
                Dogru(k.boyut > 0f, $"{t.ad}: şerit boyu");
                Sozluk(t.ad, k.an, k.yer, k.nokta, k.renk);
            }
            foreach (var k in t.parcaciklar ?? Array.Empty<ParcacikKatmanVerisi>())
            {
                Dogru(EfektSozlugu.Sira(EfektSozlugu.Bicimler, k.bicim) >= 0, $"{t.ad}: bilinmeyen biçim {k.bicim}");
                Dogru(k.sayi >= 1 && k.omur > 0f && k.boyut > 0f, $"{t.ad}: parçacık sayı/ömür/boy");
                Sozluk(t.ad, k.an, k.yer, k.nokta, k.renk);
            }
            if (t.mermi != null)
            {
                Dogru(EfektSozlugu.Sira(EfektSozlugu.Mermiler, t.mermi.tur) >= 0, $"{t.ad}: bilinmeyen mermi {t.mermi.tur}");
                if (t.mermi.tur != "yok") Dogru(t.mermi.sabitSure > 0f || t.mermi.hiz > 0f, $"{t.ad}: mermi süresi/hızı yok");
                if (!string.IsNullOrEmpty(t.mermi.serit)) Dogru(seritler.Contains(t.mermi.serit), $"{t.ad}: mermi şeridi");
            }
            if (t.isik != null && t.isik.yogunluk > 0f) Dogru(RenkKodu.Coz(t.isik.renk, out _, out _, out _, out _), $"{t.ad}: ışık rengi");
        }
        var anahtarlar = new HashSet<string>();
        foreach (var a in v.anahtarlar)
        {
            Dogru(anahtarlar.Add(a.anahtar), "anahtar iki kez: " + a.anahtar);
            Dogru(a.tanim == "bos" || tanimlar.Contains(a.tanim), $"{a.anahtar}: tanım yok {a.tanim}");
            if (!string.IsNullOrEmpty(a.renk)) Dogru(RenkKodu.Coz(a.renk, out _, out _, out _, out _), $"{a.anahtar}: renk {a.renk}");
            Dogru(!string.IsNullOrEmpty(a.kaynak), $"{a.anahtar}: web kaynağı yazılmamış");
        }
        var turler = new HashSet<string>(v.turVarsayilanlari.Select(t => t.tur));
        foreach (var t in EfektAilesi.Tumu) Dogru(turler.Contains(t), "tür varsayılanı yok: " + t);
        foreach (var t in v.turVarsayilanlari) Dogru(tanimlar.Contains(t.tanim), $"tür {t.tur}: tanım yok {t.tanim}");
        Dogru(tanimlar.Contains(v.genelVarsayilan), "genel varsayılan tanım yok");
        // çekirdeğin sabit (öneksiz) anahtarlarının hepsi tam tanımlı
        foreach (var k in new[] { EfektAnahtarlari.Hasar, EfektAnahtarlari.HasarKritik, EfektAnahtarlari.HasarZayiflik, EfektAnahtarlari.Himaye, EfektAnahtarlari.Sifa,
                     EfektAnahtarlari.Dirilis, EfektAnahtarlari.Sokme, EfektAnahtarlari.Arindirma, EfektAnahtarlari.Patlatma, EfektAnahtarlari.ManaYakma, EfektAnahtarlari.SiraItme,
                     EfektAnahtarlari.Evre, EfektAnahtarlari.Olum, EfektAnahtarlari.Giris, EfektAnahtarlari.Sira, EfektAnahtarlari.Ofke, EfektAnahtarlari.SonKarsilik,
                     EfektAnahtarlari.AnitDirilis, EfektAnahtarlari.AnitOnarim, EfektAnahtarlari.AnitRaunt, EfektAnahtarlari.Sancak, EfektAnahtarlari.Zafer })
            Dogru(anahtarlar.Contains(k), "çekirdek anahtarı katalogda yok: " + k);
        Dogru(anahtarlar.Contains("giris.boss"), "boss girişi (giris.boss) yok");
        var km = v.kamera;
        Dogru(km != null && km.acilis > 0 && km.saldiri > 0 && km.donus > 0, "kamera süreleri çıkarılmamış");
        Console.WriteLine($"  {v.anahtarlar.Length} anahtar, {v.tanimlar.Length} tanım, {v.turVarsayilanlari.Length} tür varsayılanı; web kamera: açılış {km.acilis}s, saldırı {km.saldiri}s, beceri {km.beceri}s, dönüş {km.donus}s");
        return v;
    }

    static void Sozluk(string tanim, string an, string yer, string nokta, string renk)
    {
        Dogru(EfektSozlugu.Sira(EfektSozlugu.Anlar, an) >= 0, $"{tanim}: bilinmeyen an {an}");
        Dogru(EfektSozlugu.Sira(EfektSozlugu.Yerler, yer) >= 0, $"{tanim}: bilinmeyen yer {yer}");
        Dogru(EfektSozlugu.Sira(EfektSozlugu.Noktalar, nokta) >= 0, $"{tanim}: bilinmeyen nokta {nokta}");
        if (!string.IsNullOrEmpty(renk)) Dogru(RenkKodu.Coz(renk, out _, out _, out _, out _), $"{tanim}: renk {renk}");
    }

    /// <summary>EfektKatalogu.TabloKur'un JSON karşılığı: girdi sırası → tanım adı (null: bilerek boş).</summary>
    static (EfektCozumTablosu, List<string>) TabloKur(EfektEslemeVerisi v)
    {
        var t = new EfektCozumTablosu();
        var g = new List<string>();
        foreach (var a in v.anahtarlar)
        {
            if (a.tanim == "bos") { t.Ekle(a.anahtar, EfektCozumTablosu.Bos); continue; }
            t.Ekle(a.anahtar, g.Count);
            g.Add(a.tanim);
        }
        foreach (var tv in v.turVarsayilanlari) { t.TurVarsayilaniEkle(tv.tur, g.Count); g.Add(tv.tanim); }
        t.GenelVarsayilanAta(g.Count);
        g.Add(v.genelVarsayilan);
        return (t, g);
    }

    // ---------------------------------------------------------------- [2]

    static void CozumSina(EfektEslemeVerisi v)
    {
        Console.WriteLine("\n[2] katalog çözümü (tam → aile → üst aile → genel; eksikler bir kez uyarılır, sayılır)");
        // Aile tanıma
        Dogru(EfektAilesi.Tur("st:burn") == "st" && EfektAilesi.Tur("dmg.efx:flame") == "dmg.efx" && EfektAilesi.Tur("dmg.kritik") == "dmg"
              && EfektAilesi.Tur("vurus:ates9") == "vurus" && EfektAilesi.Tur("anit:rise") == "anit" && EfektAilesi.Tur("heal") == "heal"
              && EfektAilesi.Tur("dmg.yeni") == "dmg" && EfektAilesi.Tur("giris.boss") == "giris" && EfektAilesi.Tur("bilinmeyen") == null && EfektAilesi.Tur(null) == null, "EfektAilesi.Tur");
        Dogru(EfektAilesi.UstTur("dmg.efx") == "dmg" && EfektAilesi.UstTur("yoldas") == "hazirlik" && EfektAilesi.UstTur("pet") == "st" && EfektAilesi.UstTur("st") == null, "EfektAilesi.UstTur");

        // Küçük el yapımı tablo: sıra garantileri
        var t = new EfektCozumTablosu();
        var uyarilar = new List<string>();
        t.EksikUyarisi = (k, kaynak, tur) => uyarilar.Add($"{k}|{kaynak}|{tur}");
        t.Ekle("dmg", 0);
        t.Ekle("sancak", EfektCozumTablosu.Bos);
        t.TurVarsayilaniEkle("dmg", 1);
        t.TurVarsayilaniEkle("st", 2);
        var c = t.Coz("dmg");
        Dogru(c.Kaynak == CozumKaynagi.Tam && c.Indeks == 0, "tam anahtar");
        c = t.Coz("sancak");
        Dogru(c.Kaynak == CozumKaynagi.Tam && !c.Oynar, "bilerek boş anahtar tam sayılır, oynamaz");
        c = t.Coz("dmg.efx:yeni");
        Dogru(c.Kaynak == CozumKaynagi.TurVarsayilani && c.Indeks == 1, "dmg.efx ailesi yoksa üst aile (dmg)");
        c = t.Coz("st:yeni");
        Dogru(c.Kaynak == CozumKaynagi.TurVarsayilani && c.Indeks == 2, "aile varsayılanı");
        c = t.Coz("bilinmeyen");
        Dogru(c.Kaynak == CozumKaynagi.Yok && !c.Oynar, "genel varsayılan yokken Yok");
        t.GenelVarsayilanAta(3);
        c = t.Coz("baska");
        Dogru(c.Kaynak == CozumKaynagi.GenelVarsayilan && c.Indeks == 3, "genel varsayılan");
        for (int i = 0; i < 5; i++) t.Coz("st:yeni");
        Dogru(uyarilar.Count(u => u.StartsWith("st:yeni|")) == 1, "eksik anahtar bir kez uyarılmalı");
        // eksik: dmg.efx:yeni, st:yeni, bilinmeyen, baska · düşme: 4 + 5 (st:yeni tekrarları; tablo değişince önbellek temizlenir ama uyarı tekrarlanmaz)
        Dogru(t.EksikAnahtarSayisi == 4 && t.VarsayilanaDusmeSayisi == 9, $"sayaçlar: eksik {t.EksikAnahtarSayisi}, düşme {t.VarsayilanaDusmeSayisi}");
        c = t.Coz(null);
        Dogru(c.Kaynak == CozumKaynagi.GenelVarsayilan, "null anahtar genel varsayılana düşer (sessiz değil)");
        Dogru(uyarilar.Any(u => u.StartsWith("|")), "null anahtar da uyarılır");
        Dogru(t.Dene("st:hic").Kaynak == CozumKaynagi.TurVarsayilani && t.EksikAnahtarSayisi == 5, "Dene sayaçlara dokunmaz");
        t.SayaclariSifirla();
        Dogru(t.EksikAnahtarSayisi == 0 && t.VarsayilanaDusmeSayisi == 0, "sayaç sıfırlama");

        // Ayırmasızlık: önbellekteki anahtar tekrar çözülürken bellek ayrılmaz (Unity'de her vuruşta çağrılır)
        var (gt, _) = TabloKur(v);
        gt.Coz("dmg");
        gt.Coz("st:yeni_durum");
        long once = GC.GetAllocatedBytesForCurrentThread();
        for (int i = 0; i < 10000; i++)
        {
            gt.Coz("dmg");
            gt.Coz("st:yeni_durum");
            gt.Coz(EfektAnahtarlari.HasarKritik);
        }
        long fark = GC.GetAllocatedBytesForCurrentThread() - once;
        Dogru(fark == 0, $"çözüm ayırma yaptı: {fark} bayt / 30000 çağrı");
        Console.WriteLine($"  sıra, tek uyarı, sayaçlar, ayırmasız çözüm ({fark} bayt / 30000 çağrı)");
    }

    // ---------------------------------------------------------------- [3]

    static void GercekKapsam(EfektEslemeVerisi v, EfektCozumTablosu tabloSablon, List<string> girdiTanim)
    {
        Console.WriteLine("\n[3] gerçek savaşların fx anahtarları (akislar.mjs + oto_oyna.mjs → çekirdek ayrıştırıcı + çizelge)");
        var metinler = new List<(string ad, string kurulum, List<List<Dictionary<string, object>>> adimlar)>();
        foreach (Dictionary<string, object> s in SavasJson.Dizi(Node("unity/tools/SavasTest/akislar.mjs")))
        {
            var ad = new List<List<Dictionary<string, object>>>();
            foreach (Dictionary<string, object> a in SavasJson.Liste(s, "adimlar")) ad.Add(HamListe(a["olaylar"]));
            metinler.Add((SavasJson.Metin(s, "ad"), SavasJson.Metin(s, "kurulum"), ad));
        }
        const string T16 = "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16";
        foreach (var (kip, tohum) in new[] { ("", T16), ("zor", T16), ("duello", "1,2,3,4,5,6,7,8,9") })
            foreach (Dictionary<string, object> s in SavasJson.Dizi(Node("unity/tools/oto_oyna.mjs", "", tohum, kip)))
            {
                var ad = new List<List<Dictionary<string, object>>>();
                foreach (var j in SavasJson.Liste(s, "olaylar")) ad.Add(HamListe(SavasJson.Coz((string)j)));
                metinler.Add(("oto" + kip, SavasJson.Metin(s, "kurulum"), ad));
            }

        var sayac = new SortedDictionary<string, int>(StringComparer.Ordinal);
        int cagri = 0, girisBoss = 0;
        foreach (var (ad, kurulum, adimlar) in metinler)
        {
            var kat = BirimKatalogu.KurulumdanOlustur(kurulum);
            var ol = new CizelgeOlusturucu(new BirimZamanlamasi(), kat, new SavasZamanlamasi());
            var ayr = new OlayAyristirici(false);
            for (int ai = 0; ai < adimlar.Count; ai++)
            {
                var l = new List<SavasOlayi>();
                ayr.Ayristir(adimlar[ai], ai, l);
                l.Add(new AdimSonuOlayi(null, null, null) { AdimNo = ai, Sira = l.Count });
                foreach (var o in l)
                    if (o is DalgaOlayi d)
                    {
                        kat.DalgaKimlikleriniUygula(d);
                        // IpucuUygulayici.DalgaGirisi: her doğan birim için Oynat("giris"); oynatıcı boss/kaptanda "giris.boss" seçer
                        foreach (var b in kat.Tum)
                            if (b.Dalga == d.No && b.Taraf == 'B')
                            {
                                Say(sayac, b.Boss || b.Kaptan ? "giris.boss" : EfektAnahtarlari.Giris);
                                if (b.Boss || b.Kaptan) girisBoss++;
                                cagri++;
                            }
                    }
                var c = new List<Ipucu>();
                ol.Olustur(l, c);
                foreach (var ip in c)
                    if (!string.IsNullOrEmpty(ip.EfektAnahtari)) { Say(sayac, ip.EfektAnahtari); cagri++; }
            }
        }

        var (tablo, _) = TabloKur(v);
        int tam = 0, bos = 0, tur = 0, genel = 0, tamCagri = 0, bosCagri = 0;
        var dusenler = new List<string>();
        var aileTam = new SortedDictionary<string, int[]>(StringComparer.Ordinal);
        foreach (var kv in sayac)
        {
            var c = tablo.Dene(kv.Key);
            string aile = EfektAilesi.Tur(kv.Key) ?? "?";
            if (!aileTam.TryGetValue(aile, out var a)) aileTam[aile] = a = new int[3];
            if (c.Kaynak == CozumKaynagi.Tam && c.Oynar) { tam++; tamCagri += kv.Value; a[0]++; }
            else if (c.Kaynak == CozumKaynagi.Tam) { bos++; bosCagri += kv.Value; a[1]++; }
            else
            {
                a[2]++;
                if (c.Kaynak == CozumKaynagi.TurVarsayilani) tur++; else genel++;
                dusenler.Add($"{kv.Key}({c.Kaynak})");
            }
        }
        Console.WriteLine($"  {metinler.Count} savaş, {cagri} Oynat çağrısı, {sayac.Count} farklı anahtar (boss/kaptan girişi {girisBoss})");
        Console.WriteLine($"  tam tanımlı (görselli) {tam} anahtar / {tamCagri} çağrı · bilerek görselsiz {bos} anahtar / {bosCagri} çağrı · aile varsayılanı {tur} · genel varsayılan {genel}");
        Console.WriteLine("  aile: tam görselli / bilerek boş / varsayılana düşen");
        foreach (var kv in aileTam) Console.WriteLine($"    {kv.Key,-12} {kv.Value[0],4} {kv.Value[1],4} {kv.Value[2],4}");
        if (dusenler.Count > 0) Console.WriteLine("  varsayılana düşenler: " + string.Join(", ", dusenler));
        Dogru(tur + genel == 0, $"gerçek savaşlarda {tur + genel} anahtar katalogda yok (varsayılana düşüyor): {string.Join(", ", dusenler.Take(12))}");
        Dogru(sayac.Count >= 50, "çok az anahtar toplandı (akış okunamadı mı?)");
        var bilerekBos = sayac.Keys.Where(k => tablo.Dene(k).Kaynak == CozumKaynagi.Tam && !tablo.Dene(k).Oynar).ToList();
        foreach (var k in bilerekBos)
            Dogru(k.StartsWith(EfektAnahtarlari.OnekHazirlik) || k.StartsWith(EfektAnahtarlari.OnekVurus) || k == EfektAnahtarlari.Sancak || k == EfektAnahtarlari.AnitRaunt,
                "beklenmeyen görselsiz anahtar: " + k);
    }

    static void Say(IDictionary<string, int> d, string k) => d[k] = d.TryGetValue(k, out var n) ? n + 1 : 1;

    static List<Dictionary<string, object>> HamListe(object o)
    {
        var l = (List<object>)o;
        var r = new List<Dictionary<string, object>>(l.Count);
        foreach (var x in l) r.Add((Dictionary<string, object>)x);
        return r;
    }

    // ---------------------------------------------------------------- [4]

    static void KuramsalKapsam(EfektEslemeVerisi v, EfektCozumTablosu _, List<string> __)
    {
        Console.WriteLine("\n[4] kuramsal anahtar uzayı (oyunun bütün becerileri, durumları, yoldaşları, silah etkileri)");
        const string betik = @"
import { pathToFileURL } from 'node:url';
const R = process.cwd() + '/oyun-son/';
const { SKILLS } = await import(pathToFileURL(R + 'shared/skills.js').href);
const { STATUS } = await import(pathToFileURL(R + 'shared/content.js').href);
const { COMPANIONS } = await import(pathToFileURL(R + 'shared/ahir.js').href);
const { WEAPON_FX } = await import(pathToFileURL(R + 'shared/items.js').href);
const beceri = Object.keys(SKILLS).filter(i => SKILLS[i].type !== 'passive');
process.stdout.write(JSON.stringify({ beceri, durum: Object.keys(STATUS), cc: Object.keys(STATUS).filter(s => STATUS[s].cc), yoldas: [...new Set(Object.values(COMPANIONS).map(c => c.skill.kind))], silah: Object.keys(WEAPON_FX) }));";
        var j = JsonDocument.Parse(Node("--input-type=module", "-e", betik)).RootElement;
        string[] Al(string k) => j.GetProperty(k).EnumerateArray().Select(x => x.GetString()).ToArray();
        var aileler = new (string ad, IEnumerable<string> anahtar)[]
        {
            ("hazirlik:<beceri>", Al("beceri").Select(b => EfektAnahtarlari.OnekHazirlik + b)),
            ("vurus:<beceri>", Al("beceri").Select(b => EfektAnahtarlari.OnekVurus + b)),
            ("st:<durum>", Al("durum").Select(s => EfektAnahtarlari.OnekDurum + s)),
            ("resist:<durum>", Al("durum").Select(s => EfektAnahtarlari.OnekDirenc + s)),
            ("ward:<durum>", Al("durum").Select(s => EfektAnahtarlari.OnekSakinma + s)),
            ("tick:<durum>", Al("durum").Select(s => EfektAnahtarlari.OnekTik + s)),
            ("skip:<cc>", Al("cc").Select(s => EfektAnahtarlari.OnekAtlama + s)),
            ("pet:<durum>", Al("durum").Select(s => EfektAnahtarlari.OnekYoldasEtkisi + s)),
            ("yoldas:<tür>", Al("yoldas").Select(s => EfektAnahtarlari.OnekYoldas + s)),
            ("dmg.efx:<silah>", Al("silah").Select(s => EfektAnahtarlari.OnekSilahEtkisi + s)),
        };
        var (tablo, _) = TabloKur(v);
        int topTam = 0, topBos = 0, topTur = 0, topGenel = 0;
        Console.WriteLine("  aile                tam(görselli)  tam(boş)  aile-vars.  genel");
        foreach (var (ad, anahtar) in aileler)
        {
            int tam = 0, bos = 0, tur = 0, genel = 0;
            foreach (var k in anahtar)
            {
                var c = tablo.Dene(k);
                if (c.Kaynak == CozumKaynagi.Tam) { if (c.Oynar) tam++; else bos++; }
                else if (c.Kaynak == CozumKaynagi.TurVarsayilani) tur++;
                else genel++;
            }
            topTam += tam; topBos += bos; topTur += tur; topGenel += genel;
            Console.WriteLine($"  {ad,-20}{tam,8}{bos,10}{tur,12}{genel,7}");
            Dogru(genel == 0, ad + ": genel varsayılana düşen anahtar var (aile varsayılanı eksik)");
        }
        Console.WriteLine($"  toplam: tam görselli {topTam}, bilerek boş {topBos}, aile varsayılanı {topTur}, genel {topGenel}");
        Console.WriteLine("  (aile varsayılanına düşenler: tamponlar için direnç/sakınma, tik üretmeyen durumlar, pet:<diğer> — motor bunları bugün üretmez)");
    }

    // ---------------------------------------------------------------- [5]

    static void HavuzVeButce(EfektEslemeVerisi v)
    {
        Console.WriteLine("\n[5] havuz boyutu ve overdraw bütçesi");
        Dogru(HavuzBoyutu.Hesapla(6, 4) == 4 && HavuzBoyutu.Hesapla(2, 8) == 2 && HavuzBoyutu.Hesapla(0, 8) == 1 && HavuzBoyutu.Hesapla(50, 64) == HavuzBoyutu.EnCok, "HavuzBoyutu.Hesapla");
        var es = v.tanimlar.Select(t => t.eszamanli).ToArray();
        int katman = v.tanimlar.Sum(t => (t.seritler?.Length ?? 0) + (t.parcaciklar?.Length ?? 0) + (t.mermi != null && t.mermi.tur != "yok" ? (t.mermi.iz > 0 ? 2 : 1) : 0));
        foreach (EfektKademesi k in Enum.GetValues(typeof(EfektKademesi)))
        {
            var a = EfektKademeleri.Varsayilan(k);
            int ornek = HavuzBoyutu.Toplam(es, a.eszamanliEfekt);
            int sistem = v.tanimlar.Sum(t => HavuzBoyutu.Hesapla(t.eszamanli, a.eszamanliEfekt) * ((t.seritler?.Length ?? 0) + (t.parcaciklar?.Length ?? 0) + (t.mermi != null && t.mermi.tur != "yok" ? (t.mermi.iz > 0 ? 2 : 1) : 0)));
            Console.WriteLine($"  {k,-6}: bütçe {a.eszamanliEfekt} eşzamanlı, parçacık ×{a.parcacikCarpani}, ışık {a.isikSayisi} → ısıtılan {ornek} örnek / {sistem} ParticleSystem");
            Dogru(ornek <= 260 && sistem <= 700, $"{k}: havuz çok büyük ({ornek} örnek, {sistem} sistem)");
        }
        Dogru(EfektKademeleri.Varsayilan(EfektKademesi.Dusuk).parcacikCarpani == 0.5f, "düşük kademe parçacık çarpanı 0,5");
        Dogru(EfektKademeleri.ParcacikSayisi(10, 0.5f) == 5 && EfektKademeleri.ParcacikSayisi(1, 0.5f) == 1 && EfektKademeleri.ParcacikSayisi(0, 1f) == 0 && EfektKademeleri.ParcacikSayisi(7, 0.75f) == 5, "ParcacikSayisi");
        Dogru(EfektKademeleri.Cozumle("Dusuk", 2, 3) == EfektKademesi.Dusuk && EfektKademeleri.Cozumle("Yuksek", 0, 3) == EfektKademesi.Yuksek
              && EfektKademeleri.Cozumle("Orta", 0, 3) == EfektKademesi.Orta && EfektKademeleri.Cozumle("X", 0, 3) == EfektKademesi.Dusuk
              && EfektKademeleri.Cozumle("X", 2, 3) == EfektKademesi.Yuksek && EfektKademeleri.Cozumle("Very Low", 0, 6) == EfektKademesi.Dusuk
              && EfektKademeleri.Cozumle(null, 9, 3) == EfektKademesi.Orta && EfektKademeleri.Cozumle("Ultra", 5, 6) == EfektKademesi.Yuksek, "kademe çözümü (KaliteYonetici adları + sıra)");

        // Bütçe: sınır 4, 6 efekt → en eski ikisi erken biter (sırayla)
        var b = new EfektButcesi(16, 4);
        var biten = new List<int>();
        for (int i = 0; i < 6; i++)
        {
            int e;
            while ((e = b.YerAc()) >= 0) { biten.Add(e); b.Birak(e); }
            b.Ekle(i);
        }
        Dogru(biten.SequenceEqual(new[] { 0, 1 }) && b.Etkin == 4, $"bütçe en eskiyi bitirmeli: [{string.Join(",", biten)}], etkin {b.Etkin}");
        b.Birak(3);
        Dogru(b.YerAc() == -1 && b.Etkin == 3, "yer açılınca bitirme yok");
        b.Ekle(7);
        b.Ekle(2);   // yeniden başlatılan kimlik en yeni sayılır
        Dogru(b.EnEski() == 4, "yeniden başlatılan örnek en yeni olmalı: en eski " + b.EnEski());
        b.Sinir = 2;   // kademe düştü
        Dogru(b.Fazlalik == 2, "kademe düşünce fazlalık");
        int say = 0;
        while (b.Fazlalik > 0) { b.Birak(b.EnEski()); say++; }
        Dogru(say == 2 && b.Etkin == 2 && !b.EtkinMi(4) && !b.EtkinMi(5), "fazlalık en eskilerden kapanır");
        b.Sinir = 0;
        Dogru(b.Sinir == 1, "sınır en az 1");
        Console.WriteLine($"  bütçe: en eski erken biter, kademe düşüşünde fazlalık kapanır · {katman} katman tanımı");
    }

    // ---------------------------------------------------------------- [6]

    static readonly Vek3 TabanKonum = new Vek3(0f, 5.2f, -11.5f), TabanBakis = new Vek3(0f, 1.1f, 0.6f);

    /// <summary>Dolu dizilim (DizilimHesabi varsayılanları): iki tarafta 3 ön + 3 arka, B'de boss (boy 3,6).</summary>
    static Vek3[] DoluDizilim(out int n)
    {
        var p = new Vek3[256];
        n = 0;
        foreach (int yon in new[] { 1, -1 })   // A: x = -yön·…  (yön 1 → A solda)
        {
            for (int i = 0; i < 3; i++) n += KadrajNoktalari.BirimEkle(p, n, new Vek3(-yon * 3.2f, 0f, (i - 1) * 2f), 1.8f, 0.45f);
            for (int i = 0; i < 3; i++) n += KadrajNoktalari.BirimEkle(p, n, new Vek3(-yon * 4.8f, 0f, (i - 1) * 2f + 1f), 1.8f, 0.45f);
        }
        n += KadrajNoktalari.BirimEkle(p, n, new Vek3(3.2f + 2.4f, 0f, 0f), 3.6f, 0.9f);
        return p;
    }

    static void SavasKadrajiniSina(float oran)
    {
        var ayar=KadrajAyari.Varsayilan;
        ayar.ustPay=.155f;
        ayar.altPay=.29f;
        ayar.fovEnAz=17;
        var kaynak=new DizilimAyarlari();
        var d=kaynak.SavasKopyasi();
        Dogru(kaynak.CepheMesafesi==3.2f && d.CepheMesafesi<kaynak.CepheMesafesi,"Dizilim yalnız görünümde değişir");
        var p=new Vek3[64];
        foreach(var (oyuncu,dusman,boss) in new[]{(1,1,false),(1,2,false),(1,3,false),(4,3,false),(3,4,false),(4,4,false),(5,6,true),(1,0,true)})
        {
            int n=0;
            void Ekle(DizilimKonumu k,float boy)
            {
                n+=KadrajNoktalari.BirimEkle(p,n,new Vek3(k.X,0,k.Z),boy,.45f);
            }
            for(int i=0;i<oyuncu;i++) Ekle(DizilimHesabi.Yuva('A',i,oyuncu,d),1.8f);
            for(int i=0;i<dusman;i++) Ekle(DizilimHesabi.Yuva('B',i,dusman,d),1.01f);
            if(boss) Ekle(DizilimHesabi.Boss('B',0,1,d),3.6f);
            var bak=new Vek3(0,1.1f,0);
            var kamera=KadrajHesabi.Savas(bak+new Vek3(-10.5f,6.3f,-6),bak,oran,p,n,ayar);
            KadrajHesabi.Eksenler(kamera.Konum,kamera.Bakis,out var yon,out _,out _);
            Dogru(yon.X>Math.Abs(yon.Z) && yon.Y<-.4f,"Takımın arkasından yüksek görüş");
            if(dusman==4 && oran>=1.3f)
            {
                // 1-12, ikinci dalga. Ölücü öndeki Öcü ile aynı yatay hedefe düşmemeli.
                KadrajHesabi.Eksenler(kamera.Konum,kamera.Bakis,out _,out var sag,out _);
                var ekran=new float[dusman];
                for(int i=0;i<dusman;i++)
                {
                    var k=DizilimHesabi.Yuva('B',i,dusman,d);
                    var v=new Vek3(k.X,.9f,k.Z)-kamera.Konum;
                    ekran[i]=Vek3.Nokta(v,sag)/(2f*Vek3.Nokta(v,yon)*oran*KadrajHesabi.TanYari(kamera.Fov));
                    for(int j=0;j<i;j++)
                        Dogru(Math.Abs(ekran[i]-ekran[j])>.05f,$"Dört düşman hedef ayrımı {i}/{j}, oran {oran}");
                }
            }
            for(int i=0;i<n;i++)
                Dogru(KadrajHesabi.GuvenliAlanda(kamera.Konum,kamera.Bakis,kamera.Fov,oran,p[i],ayar),
                    $"Yeni kadraj {oyuncu} / {dusman} boss={boss} oran={oran} nokta={i}");
        }
    }

    static void KadrajSina()
    {
        Console.WriteLine("\n[6] en-boy kadrajı: iki taraf (yuvalar + boss) güvenli alanda (üst %12 HUD, alt %18 beceri çubuğu, yan %3)");
        var a = KadrajAyari.Varsayilan;
        var p = DoluDizilim(out int n);
        var oranlar = new (string ad, float o)[] { ("21:9", 21f / 9f), ("20:9", 20f / 9f), ("19.5:9", 19.5f / 9f), ("18:9", 2f), ("16:9", 16f / 9f), ("16:10", 1.6f), ("3:2", 1.5f), ("4:3", 4f / 3f), ("1:1", 1f), ("9:16 (dikey)", 9f / 16f) };
        // Önceki yandan çekimin regresyonlarını da koru.
        var arka = new Vek3(-10.5f, 8.6f, -6f);
        var merkezBakis = new Vek3(0f, 1.1f, 0f);
        foreach (var (ad, o) in oranlar)
        {
            SavasKadrajiniSina(o);
            var aci = KadrajHesabi.Hesapla(arka, merkezBakis, o, p, n, a);
            KadrajHesabi.Eksenler(aci.Konum, aci.Bakis, out var bak, out _, out var ust);
            Dogru(bak.X > 0.65f && bak.Y < -0.5f && ust.X > 0f, ad + " oyuncu arkasından bakış");
            for (int i = 0; i < n; i++)
                Dogru(KadrajHesabi.GuvenliAlanda(aci.Konum, aci.Bakis, aci.Fov, o, p[i], a), ad + " takım kadrajı " + i);
        }
        foreach (var (ad, o) in oranlar)
        {
            var s = KadrajHesabi.Hesapla(TabanKonum, TabanBakis, o, p, n, a);
            int disari = 0;
            for (int i = 0; i < n; i++) if (!KadrajHesabi.GuvenliAlanda(s.Konum, s.Bakis, s.Fov, o, p[i], a)) disari++;
            Console.WriteLine($"  {ad,-13} FOV {s.Fov,5:F1}° (gereken {s.GerekenFov,5:F1}°) geri çekilme {s.GeriCekilme,4:F2} m, yan kayma {s.YanKayma,5:F2} m, dışarıda {disari}/{n}");
            Dogru(disari == 0, $"{ad}: {disari} nokta güvenli alan dışında");
            Dogru(s.Fov >= a.fovEnAz - 1e-3f && s.Fov <= a.fovEnCok + 1e-3f, $"{ad}: FOV sınır dışı");
        }
        // geniş ekranda geri çekilme yok, FOV ~ sahnenin el ile seçtiği 40°'ye yakın
        var g = KadrajHesabi.Hesapla(TabanKonum, TabanBakis, 16f / 9f, p, n, a);
        Dogru(g.GeriCekilme == 0f && g.Fov > 30f && g.Fov < 50f, $"16:9 FOV makul değil: {g.Fov}");
        // en-boy daraldıkça FOV artar (ya da geri çekilir); hiçbir zaman azalmaz
        float onceki = 0f;
        foreach (var o in new[] { 21f / 9f, 2f, 16f / 9f, 1.5f, 4f / 3f })
        {
            var s = KadrajHesabi.Hesapla(TabanKonum, TabanBakis, o, p, n, a);
            float etkin = s.GerekenFov;
            Dogru(etkin >= onceki - 1e-3f, "dar ekranda gereken FOV azalmamalı");
            onceki = etkin;
        }
        // Boş sahne (birim yok): en az kutu yine de iki tarafı kapsar
        var kutu = new Vek3[8];
        int kn = 0;
        foreach (var x in new[] { -4.8f, 4.8f }) foreach (var z in new[] { -2.2f, 2.2f }) kutu[kn++] = new Vek3(x, 0f, z);
        var bs = KadrajHesabi.Hesapla(TabanKonum, TabanBakis, 4f / 3f, kutu, kn, a);
        Dogru(Enumerable.Range(0, kn).All(i => KadrajHesabi.GuvenliAlanda(bs.Konum, bs.Bakis, bs.Fov, 4f / 3f, kutu[i], a)), "boş sahne kutusu 4:3'te sığmalı");
        // Asimetrik (tek A birimine karşı 6 düşman): yan ortalama iki tarafı da tutar
        var asim = new Vek3[64];
        int an = KadrajNoktalari.BirimEkle(asim, 0, new Vek3(-3.2f, 0f, 0f), 1.8f, 0.45f);
        for (int i = 0; i < 6; i++) an += KadrajNoktalari.BirimEkle(asim, an, new Vek3(3.2f + (i / 3) * 1.6f + (i == 5 ? 2.4f : 0f), 0f, (i % 3 - 1) * 2f), 1.8f, 0.45f);
        var asd = KadrajHesabi.Hesapla(TabanKonum, TabanBakis, 4f / 3f, asim, an, a);
        Dogru(Enumerable.Range(0, an).All(i => KadrajHesabi.GuvenliAlanda(asd.Konum, asd.Bakis, asd.Fov, 4f / 3f, asim[i], a)), "asimetrik dizilim 4:3'te sığmalı");
        // FOV tavanı aşılınca geri çekilme sığdırır (çok geniş dizilim)
        var genis = new Vek3[8];
        int gn = 0;
        foreach (var x in new[] { -14f, 14f }) foreach (var z in new[] { -2f, 2f }) genis[gn++] = new Vek3(x, 0f, z);
        var gs = KadrajHesabi.Hesapla(TabanKonum, TabanBakis, 4f / 3f, genis, gn, a);
        Dogru(gs.GeriCekilme > 0f && Math.Abs(gs.Fov - a.fovEnCok) < 1e-3f, "FOV tavanında geri çekilmeli");
        Dogru(Enumerable.Range(0, gn).All(i => KadrajHesabi.GuvenliAlanda(gs.Konum, gs.Bakis, gs.Fov, 4f / 3f, genis[i], a)), "geri çekilme sonrası sığmalı");
        // Eksenler Unity ile aynı yönde: +X sağda
        KadrajHesabi.Eksenler(TabanKonum, TabanBakis, out _, out var sag, out var yukari);
        Dogru(sag.X > 0.99f && yukari.Y > 0.9f, "kamera ekseni (sağ +X, yukarı +Y)");
    }

    // ---------------------------------------------------------------- [7]

    static void HizSina(EfektEslemeVerisi v)
    {
        Console.WriteLine("\n[7] hız ölçekleme (çizelge saniyesi; 1x/2x/3x)");
        Yakin(EfektSaati.Ilerle(0f, 0.1f, 3f), 0.3f, 1e-5f, "efekt saati 3x");
        Yakin(EfektSaati.GercekSure(0.6f, 2f), 0.3f, 1e-5f, "gerçek süre 2x");
        Yakin(EfektSaati.SimulasyonHizi(3f), 3f, 1e-6f, "simulationSpeed = hız");
        Yakin(EfektSaati.Sinirla(0f), EfektSaati.EnAzHiz, 1e-6f, "hız alt sınırı");
        Dogru(EfektSaati.Sinirla(float.NaN) == 1f, "NaN hız → 1");
        // Mermi: web sabit süreleri; mesafe/hız; EnUzunMermi sınırı
        var buyu = v.tanimlar.First(t => t.ad == "vurus.buyu.fire").mermi;
        var ok = v.tanimlar.First(t => t.ad == "vurus.ok").mermi;
        var okb = v.tanimlar.First(t => t.ad == "vurus.ok.buyuk").mermi;
        var gok = v.tanimlar.First(t => t.ad == "vurus.meteor.fire").mermi;
        Yakin(MermiSuresi.Hesapla(7f, buyu.hiz, buyu.enAz, buyu.enCok, buyu.sabitSure), 0.34f, 1e-6f, "büyü mermisi 0,34 s (combat.js)");
        Yakin(MermiSuresi.Hesapla(7f, ok.hiz, ok.enAz, ok.enCok, ok.sabitSure), 0.26f, 1e-6f, "ok 0,26 s");
        Yakin(MermiSuresi.Hesapla(7f, okb.hiz, okb.enAz, okb.enCok, okb.sabitSure), 0.18f, 1e-6f, "büyük ok 0,18 s");
        Yakin(MermiSuresi.Hesapla(9f, gok.hiz, gok.enAz, gok.enCok, gok.sabitSure), 0.4f, 1e-6f, "gökten 0,4 s (fx.js skyStrike)");
        Yakin(MermiSuresi.Hesapla(7f, 14f, 0.1f, 1.2f, 0f), 0.5f, 1e-6f, "mesafe / hız");
        Yakin(MermiSuresi.Hesapla(100f, 14f, 0.1f, 5f, 0f), 1.2f, 1e-6f, "EnUzunMermi (1,2) sınırı");
        Yakin(MermiSuresi.Hesapla(0.1f, 14f, 0.1f, 1.2f, 0f), 0.1f, 1e-6f, "en az süre");
        Yakin(MermiSuresi.YayYuksekligi(0.5f, 0.6f), 0.6f, 1e-6f, "yayın tepesi = yay");
        Dogru(MermiSuresi.YayYuksekligi(0f, 0.6f) == 0f && MermiSuresi.YayYuksekligi(1f, 0.6f) == 0f, "yay uçlarda 0");
        foreach (var t in v.tanimlar.Where(t => t.mermi != null && t.mermi.tur != "yok"))
            Dogru(MermiSuresi.Hesapla(20f, t.mermi.hiz, t.mermi.enAz, t.mermi.enCok, t.mermi.sabitSure) <= 1.2f, t.ad + ": mermi süresi EnUzunMermi'yi aşıyor");
        // Kamera geçişleri: web DUR → gerçek süre / hız, en az sınırı
        var z = KameraZamanlari.Varsayilan;
        Yakin(z.acilis, v.kamera.acilis, 1e-6f, "açılış geçişi = web establish");
        Yakin(z.genel, v.kamera.donus, 1e-6f, "genel dönüş = web recover");
        Dogru(z.odak >= v.kamera.saldiri && z.odak <= v.kamera.beceri, $"odak geçişi web saldırı ({v.kamera.saldiri}) ile beceri ({v.kamera.beceri}) arasında olmalı: {z.odak}");
        Yakin(KameraZamanlari.Olcekle(0.45f, 3f, z.enAz), 0.15f, 1e-5f, "3x'te odak geçişi");
        Yakin(KameraZamanlari.Olcekle(0.1f, 3f, z.enAz), z.enAz, 1e-6f, "geçiş en az süresi");
        Yakin(KameraZamanlari.Olcekle(1.6f, 0f, z.enAz), 1.6f, 1e-6f, "hız 0 → 1x");
        Console.WriteLine($"  mermi: büyü {buyu.sabitSure}s, ok {ok.sabitSure}s, büyük ok {okb.sabitSure}s, gökten {gok.sabitSure}s · kamera: açılış {z.acilis}s, odak {z.odak}s (3x: {KameraZamanlari.Olcekle(z.odak, 3f, z.enAz):F2}s), dönüş {z.genel}s");
    }

    // ---------------------------------------------------------------- [8]

    static void HareketSina()
    {
        Console.WriteLine("\n[8] odak / zafer / sarsıntı");
        var a = KadrajAyari.Varsayilan;
        var p = DoluDizilim(out int n);
        var g = KadrajHesabi.Hesapla(TabanKonum, TabanBakis, 16f / 9f, p, n, a);
        var saldiran = new Vek3(-3.2f, 1.1f, 0f);
        OdakHesabi.Hesapla(g.Konum, g.Bakis, saldiran, -1, OdakAyari.Varsayilan, out var k, out var b);
        float d0 = (g.Konum - g.Bakis).Uzunluk, d1 = (k - b).Uzunluk;
        Yakin(d1 / d0, 1f - OdakAyari.Varsayilan.zoom, 1e-4f, "odak yaklaşma oranı");
        Dogru(b.X < g.Bakis.X && k.X < g.Konum.X, "odak A (sol) saldırana doğru kaymalı");
        // Odakta iki ön sıra da ekranda (güvenli alan şartı aranmaz, görünür alan)
        var tam = new KadrajAyari { ustPay = 0f, altPay = 0f, yanPay = 0f, fovEnAz = 1f, fovEnCok = 179f, bosluk = 1f };
        int gorunmez = 0;
        for (int i = 0; i < n; i++)
            if (Math.Abs(p[i].X) <= 3.7f && !KadrajHesabi.GuvenliAlanda(k, b, g.Fov, 16f / 9f, p[i], tam)) gorunmez++;
        Dogru(gorunmez == 0, $"odakta ön sıralardan {gorunmez} nokta ekran dışında");
        OdakHesabi.Hesapla(g.Konum, g.Bakis, new Vek3(3.2f, 1.1f, 0f), 1, OdakAyari.Varsayilan, out var kb, out _);
        Dogru(kb.X > g.Konum.X, "odak B (sağ) saldırana doğru kaymalı");

        var tampon = new Vek3[32];
        foreach (float oran in new[] { 4f/3f, 16f/9f, 20f/9f })
        foreach (int yon in new[] { -1, 1 })
        foreach (float x in new[] { 4.8f, 0f, -3.2f })
        {
            var takim = KadrajHesabi.Hesapla(new Vek3(-10.5f, 8.6f, -6f), new Vek3(0f, 1.1f, 0f), oran, p, n, a);
            var cift = OdakHesabi.Ikili(takim, oran, a, OdakAyari.Varsayilan, yon,
                new Vek3(yon*x, 0f, -2f), 1.8f, new Vek3(-yon*5.6f, 0f, 2f), 3.6f, tampon);
            Yakin(cift.Fov, takim.Fov, 0.001f, "ikili odakta sabit açı");
            Dogru(cift.NoktaSayisi > 0, "ikili kadraj boş");
            for (int i = 0; i < cift.NoktaSayisi; i++)
                Dogru(KadrajHesabi.GuvenliAlanda(cift.Konum, cift.Bakis, cift.Fov, oran, tampon[i], a),
                    $"ikili kadraj dışında {oran} {yon} {x} {i}");
        }

        // 1-1 küçük bandikut. Son iki sırada silah tam temas ederken
        // gövdelerin merkezi 800x480'de yalnız 4 piksel ayrılıyordu.
        foreach(float oran in new[]{4f/3f,667f/375f,800f/480f,16f/9f,20f/9f})
        foreach(int yon in new[]{-1,1})
        foreach(float yol in new[]{1f,.65f,.38f})
        foreach(float zHedef in new[]{-2f,-1f,0f,1f,2f})
        {
            var genel = new KadrajSonucu { Konum=new Vek3(-10.5f,7.4f,-6f), Bakis=new Vek3(0f,1.1f,0f), Fov=23.38614f };
            var canavar = new Vek3(2.05f,0,zHedef);
            var oyuncu = Vek3.Ara(canavar,new Vek3(-2.05f,0,0),yol);
            var od = OdakHesabi.Ikili(genel,oran,a,OdakAyari.Varsayilan,yon,
                yon<0?oyuncu:canavar,yon<0?1.8f:1.0075f,yon<0?canavar:oyuncu,yon<0?1.0075f:1.8f,tampon);
            var sag = Vek3.Capraz(Vek3.Yukari,od.Bakis-od.Konum).Birim;
            float ayrim=Vek3.Nokta((canavar-oyuncu).Birim,sag);
            Dogru(ayrim>.34f,$"örtülen hedef {oran} {yon} {yol} {zHedef} ayrım {ayrim}");
            Yakin(od.Fov,genel.Fov,.001f,"temasta sabit açı");
            for(int i=0;i<od.NoktaSayisi;i++)
                Dogru(KadrajHesabi.GuvenliAlanda(od.Konum,od.Bakis,od.Fov,oran,tampon[i],a),"yakın temas HUD");
        }

        // Zafer: t=0'da genel uzaklık, yaklaşma süresi sonunda oran
        var z = ZaferAyari.Varsayilan;
        var merkez = new Vek3(-4f, 0f, 0f);
        var ofset = g.Konum - g.Bakis;
        ZaferYorungesi.Hesapla(merkez, ofset, 0f, z, out var zk0, out var zb0);
        Yakin((zk0 - zb0).Uzunluk, ofset.Uzunluk, 1e-3f, "zafer başlangıç uzaklığı");
        Yakin(zb0.X, merkez.X, 1e-5f, "zafer bakışı kazananların ortasında");
        ZaferYorungesi.Hesapla(merkez, ofset, z.yaklasmaSuresi + 0.01f, z, out var zk1, out var zb1);
        Yakin((zk1 - zb1).Uzunluk, ofset.Uzunluk * z.yaklasma, 1e-2f, "zafer yaklaşma oranı");
        float enBuyukAci = 0f;
        for (float t = 0f; t < 30f; t += 0.25f)
        {
            ZaferYorungesi.Hesapla(merkez, ofset, t, z, out var kk, out var bb);
            var o = kk - bb;
            double aci = Math.Abs(Math.Atan2(o.X, -o.Z) * 180.0 / Math.PI);
            enBuyukAci = Math.Max(enBuyukAci, (float)aci);
        }
        Dogru(enBuyukAci <= z.aci + 0.5f, $"zafer yörüngesi sınırı aştı: {enBuyukAci:F1}° > {z.aci}°");

        // Sarsıntı birleştirme
        var s = new SarsintiBirlestirici();
        Yakin(s.Ekle(0.6f, 1f), 0.6f, 1e-6f, "ilk sarsıntı");
        Yakin(s.Ekle(0.6f, 1.02f), 0f, 1e-6f, "aynı pencerede eşit sarsıntı birleşir");
        Yakin(s.Ekle(1f, 1.05f), 0.4f, 1e-6f, "daha güçlüsü farkı ekler");
        Yakin(s.Ekle(0.5f, 2f), 0.5f, 1e-6f, "pencere dışında yeni sarsıntı");
        Yakin(s.Ekle(5f, 3f), s.EnCok, 1e-6f, "üst sınır");
        Yakin(s.Ekle(0f, 4f), 0f, 1e-6f, "0 sarsıntı yok");
        // Vek3.YDondur Unity Quaternion.Euler(0, a, 0) ile aynı yön
        var r = new Vek3(0f, 0f, 1f).YDondur(90f);
        Dogru(Math.Abs(r.X - 1f) < 1e-5f && Math.Abs(r.Z) < 1e-5f, "YDondur(+90): ileri → sağ");
        Console.WriteLine($"  odak uzaklık ×{d1 / d0:F2}, zafer yaklaşma ×{z.yaklasma}, yörünge en çok {enBuyukAci:F1}°; sarsıntı pencere {s.Pencere}s");
    }
}
