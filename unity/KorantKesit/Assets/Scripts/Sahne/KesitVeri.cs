// kurulum_meta.json + ornek_kayit.json okuma: görünen adlar, sınıflar, yetenekler, durum adları, kayıtlı savaş.
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Sahne
{
    public sealed class YetenekBilgi
    {
        public string Id;
        public string Ad;
        public int Mp;
        public int Bekleme;
        public string Tur;    // basic | active | passive
        public string Hedef;  // enemy | ally | dead | enemies | allies | self | random
        public string Anim;   // melee | bolt | meteor | heal | buff | arrow | arrowBig | null
    }

    public sealed class BirimBilgi
    {
        public int Id;
        public string Taraf;      // "A" kahraman, "B" canavar
        public string Ad;
        public string Sinif;      // kahraman sınıfı (warrior/mage/priest/...) ya da canavar türü (centaur/...)
        public string SinifAd;
        public bool Canavar;
        public bool Boss;
        public int Dalga;         // kahramanda -1
        public int Yuva;
        public int Seviye;
        public double CanMax;
        public double MpMax;
        public string Zayiflik;
        public readonly Dictionary<string, YetenekBilgi> Yetenekler = new Dictionary<string, YetenekBilgi>();

        public bool Kahraman => Taraf == "A";
    }

    public sealed class DurumBilgi
    {
        public string Ad;
        public bool Iyi;
        public bool Cc;
    }

    /// <summary>Birimin anlık sayısal durumu (motor ya da kayıt anlık görüntüsünden).</summary>
    public sealed class BirimAnlik
    {
        public int Id;
        public double Can, CanMax, Mp, MpMax;
        public bool Canli;
        public List<string> Durumlar = new List<string>();
    }

    public sealed class KayitAdimi
    {
        public string SecimBeceri;   // null: ilk (seçimsiz) adım
        public int SecimHedef;
        public List<Dictionary<string, object>> Olaylar = new List<Dictionary<string, object>>();
        public int? Bekleyen;
        public string Bitti;
        public List<BirimAnlik> Birimler = new List<BirimAnlik>();
    }

    public sealed class KesitVeri
    {
        public readonly Dictionary<int, BirimBilgi> Birimler = new Dictionary<int, BirimBilgi>();
        public readonly Dictionary<string, DurumBilgi> Durumlar = new Dictionary<string, DurumBilgi>();
        public readonly Dictionary<string, YetenekBilgi> TumYetenekler = new Dictionary<string, YetenekBilgi>();
        public string Kaynak = "";
        public string IksirHpAd = "Can İksiri";
        public string IksirMpAd = "Mana İksiri";
        public int DalgaSayisi = 1;

        public static KesitVeri Coz(string metaJson)
        {
            var k = new KesitVeri();
            var kok = V.Sozluk(Json.Coz(metaJson));
            if (kok == null) return k;
            k.Kaynak = V.Str(kok, "kaynak", "");
            int enBuyukDalga = 0;
            foreach (var b in V.SozlukListesi(kok, "birimler"))
            {
                var bi = new BirimBilgi
                {
                    Id = V.Int(b, "id"),
                    Taraf = V.Str(b, "side", "A"),
                    Ad = V.Str(b, "ad", "?"),
                    Seviye = V.Int(b, "lvl", 1),
                    CanMax = V.Dbl(b, "maxHp", 1),
                    MpMax = V.Dbl(b, "maxMp", 0),
                    Yuva = V.Int(b, "slot", 0),
                    Dalga = V.Var(b, "wave") ? V.Int(b, "wave") : -1,
                    Zayiflik = V.Str(b, "zayif"),
                };
                if (V.Var(b, "sinif"))
                {
                    bi.Sinif = V.Str(b, "sinif");
                    bi.SinifAd = V.Str(b, "sinifAd", bi.Sinif);
                    bi.Canavar = false;
                }
                else
                {
                    bi.Sinif = V.Str(b, "tur", "canavar");
                    bi.SinifAd = V.Str(b, "turAd", bi.Ad);
                    bi.Canavar = true;
                    bi.Boss = V.Bool(b, "boss");
                }
                foreach (var y in V.SozlukListesi(b, "yetenekler"))
                {
                    var yb = new YetenekBilgi
                    {
                        Id = V.Str(y, "id", ""),
                        Ad = V.Str(y, "ad", ""),
                        Mp = V.Int(y, "mp"),
                        Bekleme = V.Int(y, "cd"),
                        Tur = V.Str(y, "tur", ""),
                        Hedef = V.Str(y, "hedef", ""),
                        Anim = V.Str(y, "anim"),
                    };
                    bi.Yetenekler[yb.Id] = yb;
                    if (!k.TumYetenekler.ContainsKey(yb.Id)) k.TumYetenekler[yb.Id] = yb;
                }
                if (bi.Dalga > enBuyukDalga) enBuyukDalga = bi.Dalga;
                k.Birimler[bi.Id] = bi;
            }
            k.DalgaSayisi = enBuyukDalga + 1;

            var dur = V.Sozluk(kok, "durumlar");
            if (dur != null)
                foreach (var kv in dur)
                {
                    var d = V.Sozluk(kv.Value);
                    if (d == null) continue;
                    k.Durumlar[kv.Key] = new DurumBilgi { Ad = V.Str(d, "ad", kv.Key), Iyi = V.Bool(d, "iyi"), Cc = V.Bool(d, "cc") };
                }

            var iks = V.Sozluk(kok, "iksir");
            if (iks != null)
            {
                k.IksirHpAd = V.Str(V.Sozluk(iks, "hp"), "ad", k.IksirHpAd);
                k.IksirMpAd = V.Str(V.Sozluk(iks, "mp"), "ad", k.IksirMpAd);
            }
            return k;
        }

        public YetenekBilgi Yetenek(int birimId, string yetenekId)
        {
            if (string.IsNullOrEmpty(yetenekId)) return null;
            BirimBilgi b;
            YetenekBilgi y;
            if (Birimler.TryGetValue(birimId, out b) && b.Yetenekler.TryGetValue(yetenekId, out y)) return y;
            return TumYetenekler.TryGetValue(yetenekId, out y) ? y : null;
        }

        public string YetenekAdi(int birimId, string yetenekId, string vars = null)
        {
            if (yetenekId == "@hp") return IksirHpAd;
            if (yetenekId == "@mp") return IksirMpAd;
            var y = Yetenek(birimId, yetenekId);
            if (y != null && !string.IsNullOrEmpty(y.Ad)) return y.Ad;
            return string.IsNullOrEmpty(vars) ? yetenekId : vars;
        }

        public string DurumAdi(string s)
        {
            DurumBilgi d;
            return s != null && Durumlar.TryGetValue(s, out d) ? d.Ad : s;
        }

        public bool DurumIyi(string s)
        {
            DurumBilgi d;
            return s != null && Durumlar.TryGetValue(s, out d) && d.Iyi;
        }

        // ---- Kayıtlı savaş (ornek_kayit.json) ----
        public static List<KayitAdimi> KayitCoz(string kayitJson)
        {
            var r = new List<KayitAdimi>();
            var kok = V.Sozluk(Json.Coz(kayitJson));
            if (kok == null) return r;
            foreach (var a in V.SozlukListesi(kok, "adimlar"))
            {
                var adim = new KayitAdimi();
                var secim = V.Liste(a, "secim");
                if (secim != null && secim.Count > 0)
                {
                    adim.SecimBeceri = secim[0] as string;
                    adim.SecimHedef = secim.Count > 1 ? V.Int(secim[1]) : 0;
                }
                var sonuc = V.Sozluk(a, "sonuc");
                if (sonuc != null)
                {
                    adim.Olaylar = V.SozlukListesi(sonuc, "events");
                    if (V.Var(sonuc, "pending")) adim.Bekleyen = V.Int(sonuc, "pending");
                    adim.Bitti = V.Str(sonuc, "over");
                }
                foreach (var b in V.SozlukListesi(a, "birimler")) adim.Birimler.Add(AnlikCoz(b));
                r.Add(adim);
            }
            return r;
        }

        static BirimAnlik AnlikCoz(Dictionary<string, object> b)
        {
            var an = new BirimAnlik
            {
                Id = V.Int(b, "id"),
                Can = V.Dbl(b, "hp"),
                CanMax = V.Dbl(b, "maxHp", 1),
                Mp = V.Dbl(b, "mp"),
                MpMax = V.Dbl(b, "maxMp"),
                Canli = V.Bool(b, "alive", true),
            };
            foreach (var st in V.SozlukListesi(b, "st"))
            {
                var s = V.Str(st, "s");
                if (!string.IsNullOrEmpty(s)) an.Durumlar.Add(s);
            }
            return an;
        }

        public static void Uyari(string m) => Debug.LogWarning("[Kesit] " + m);
    }
}
