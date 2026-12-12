// battle.js olay sözlüklerini (AdimSonucu.Olaylar: Dictionary/List/double/string/bool/null) tipli kayıtlara çevirir.
// Alan listeleri oyun-son/shared/battle.js'teki events.push / fx.push yerlerinden çıkarıldı (bkz. unity/tools/SAVAS_API.md §5).
// Katı kip (testler, geliştirme): bilinmeyen tür, bilinmeyen alan, eksik zorunlu alan ya da yanlış tip → OlayAyristirmaHatasi.
// Katı olmayan kip (oynatma): aynı sorunlar Uyari'ya yazılır, olay yine sıraya girer (BilinmeyenOlay / BilinmeyenEtki) — hiçbir
// olay sessizce yutulmaz. Ayrıştırma motor sonucunu DEĞİŞTİRMEZ; yalnız okur.
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Korant.Savas
{
    public sealed class OlayAyristirici
    {
        static readonly string[] DalgaAlanlari = { "t", "n", "of", "ids", "restore" };
        static readonly string[] TurAlanlari = { "t", "u", "ticks", "mp", "enrage", "skip" };
        static readonly string[] TikAlanlari = { "s", "amt", "killed", "hp" };
        static readonly string[] BeceriAlanlari = { "t", "u", "skill", "target", "fx", "mp" };
        static readonly string[] YoldasAlanlari = { "t", "u", "pet", "name", "tag", "kind", "fx" };
        static readonly string[] IksirAlanlari = { "t", "u", "k", "amt", "hp", "mp", "left" };
        static readonly string[] SonKarsilikAlanlari = { "t", "u", "overkill" };
        static readonly string[] AnitDirilisAlanlari = { "t", "k", "u", "hp" };
        static readonly string[] AnitOnarimAlanlari = { "t", "k", "u", "amt", "hp" };
        static readonly string[] AnitRauntAlanlari = { "t", "k", "n", "of" };
        static readonly string[] SancakAlanlari = { "t", "n", "winner" };
        static readonly string[] BitisAlanlari = { "t", "winner" };

        static readonly string[] HasarAlanlari = { "k", "u", "amt", "abs", "crit", "killed", "hp", "weak", "cut", "combo", "mit", "el", "efx" };
        static readonly string[] HimayeAlanlari = { "k", "u", "for", "amt", "abs", "killed", "hp" };
        static readonly string[] SifaAlanlari = { "k", "u", "amt", "hp" };
        static readonly string[] DirilisAlanlari = { "k", "u", "hp" };
        static readonly string[] DurumAlanlari = { "k", "u", "s", "t", "v", "by" };
        static readonly string[] TekDurumAlanlari = { "k", "u", "s" };
        static readonly string[] ArindirmaAlanlari = { "k", "u" };
        static readonly string[] PatlatmaAlanlari = { "k", "u", "s", "amt", "killed", "hp" };
        static readonly string[] ManaYakmaAlanlari = { "k", "u", "n" };
        static readonly string[] SiraItmeAlanlari = { "k", "u", "v" };
        static readonly string[] EvreAlanlari = { "k", "u", "text" };
        static readonly string[] YoldasEtkiAlanlari = { "k", "u", "s", "v", "t" };

        /// <summary>Tanınan olay türleri (t) — test kapsamı için.</summary>
        public static readonly string[] OlayTurleri = { "wave", "turn", "skill", "pet", "pot", "lastStand", "bdw", "bannerPoint", "end" };

        /// <summary>Tanınan etki türleri (fx[].k) — test kapsamı için.</summary>
        public static readonly string[] EtkiTurleri = { "dmg", "guard", "heal", "revive", "st", "resist", "ward", "strip", "cleanse", "det", "mpBurn", "tm", "phase", "pet" };

        int _adim, _sira, _fx = -1;

        public OlayAyristirici(bool kati = true) { Kati = kati; }

        public bool Kati { get; }

        /// <summary>Katı olmayan kipte sorunlar buraya yazılır (oynatıcı günlüğe bağlar).</summary>
        public Action<string> Uyari { get; set; }

        public int UyariSayisi { get; private set; }

        /// <summary>Bir advance() çağrısının olaylarını sırayla `cikti`ya ekler. Her ham olay tam olarak bir kayıt üretir.</summary>
        public void Ayristir(IReadOnlyList<Dictionary<string, object>> ham, int adimNo, List<SavasOlayi> cikti)
        {
            if (ham == null) throw new ArgumentNullException(nameof(ham));
            if (cikti == null) throw new ArgumentNullException(nameof(cikti));
            for (int i = 0; i < ham.Count; i++)
            {
                var o = Ayristir(ham[i], adimNo, i);
                cikti.Add(o);
            }
        }

        public SavasOlayi Ayristir(Dictionary<string, object> d, int adimNo, int sira)
        {
            _adim = adimNo;
            _sira = sira;
            _fx = -1;
            SavasOlayi o;
            if (d == null) { Sorun("olay null"); o = new BilinmeyenOlay { HamTur = null }; }
            else
            {
                var t = Metin(d, "t");
                switch (t)
                {
                    case "wave": o = Dalga(d); break;
                    case "turn": o = Tur(d); break;
                    case "skill": o = Beceri(d); break;
                    case "pet": o = Yoldas(d); break;
                    case "pot": o = Iksir(d); break;
                    case "lastStand": o = SonKarsilik(d); break;
                    case "bdw": o = Anit(d); break;
                    case "bannerPoint": o = Sancak(d); break;
                    case "end": o = Bitis(d); break;
                    default:
                        Sorun("bilinmeyen olay türü t='" + t + "'");
                        o = new BilinmeyenOlay { HamTur = t };
                        break;
                }
            }
            o.AdimNo = adimNo;
            o.Sira = sira;
            return o;
        }

        // ---------- Olaylar ----------

        DalgaOlayi Dalga(Dictionary<string, object> d)
        {
            Denetle(d, DalgaAlanlari);
            var o = new DalgaOlayi { No = Tam(d, "n"), Toplam = Tam(d, "of"), Yenilendi = Mantik(d, "restore") };
            var ids = Liste(d, "ids");
            if (ids != null) for (int i = 0; i < ids.Count; i++) o._kimlikler.Add(TamDeger(ids[i], "ids[]"));
            return o;
        }

        TurOlayi Tur(Dictionary<string, object> d)
        {
            Denetle(d, TurAlanlari);
            var o = new TurOlayi { Birim = Tam(d, "u"), Mp = SayiVarsa(d, "mp"), Atlama = MetinVarsa(d, "skip") };
            var ofke = SayiVarsa(d, "enrage");
            if (ofke.HasValue) o.Ofke = (int)ofke.Value;
            var tikler = Liste(d, "ticks");
            if (tikler != null)
            {
                for (int i = 0; i < tikler.Count; i++)
                {
                    var td = tikler[i] as Dictionary<string, object>;
                    if (td == null) { Sorun("ticks[" + i + "] nesne değil"); continue; }
                    Denetle(td, TikAlanlari);
                    o._tikler.Add(new TikEtkisi
                    {
                        Birim = o.Birim, Sira = i, Durum = Metin(td, "s"), Miktar = Sayi(td, "amt"), Can = Sayi(td, "hp"),
                        Oldu = MantikVarsa(td, "killed"),
                    });
                }
            }
            return o;
        }

        BeceriOlayi Beceri(Dictionary<string, object> d)
        {
            Denetle(d, BeceriAlanlari);
            var o = new BeceriOlayi { Birim = Tam(d, "u"), Beceri = Metin(d, "skill"), Hedef = Tam(d, "target"), Mp = SayiVarsa(d, "mp") };
            Etkiler(d, o);
            return o;
        }

        YoldasOlayi Yoldas(Dictionary<string, object> d)
        {
            Denetle(d, YoldasAlanlari);
            var o = new YoldasOlayi
            {
                Birim = Tam(d, "u"), YoldasId = Metin(d, "pet"), Ad = Metin(d, "name"), Etiket = Metin(d, "tag"), Cesit = Metin(d, "kind"),
            };
            Etkiler(d, o);
            return o;
        }

        IksirOlayi Iksir(Dictionary<string, object> d)
        {
            Denetle(d, IksirAlanlari);
            return new IksirOlayi
            {
                Birim = Tam(d, "u"), Cesit = Metin(d, "k"), Miktar = Sayi(d, "amt"), Can = Sayi(d, "hp"), Mp = SayiVarsa(d, "mp"), Kalan = Tam(d, "left"),
            };
        }

        SonKarsilikOlayi SonKarsilik(Dictionary<string, object> d)
        {
            Denetle(d, SonKarsilikAlanlari);
            return new SonKarsilikOlayi { Birim = Tam(d, "u"), AsiriHasar = Sayi(d, "overkill") };
        }

        SavasOlayi Anit(Dictionary<string, object> d)
        {
            var k = Metin(d, "k");
            switch (k)
            {
                case "rise":
                    Denetle(d, AnitDirilisAlanlari);
                    return new AnitOlayi { Cesit = AnitOlayTuru.Dirilis, Birim = Tam(d, "u"), Can = Sayi(d, "hp") };
                case "mend":
                    Denetle(d, AnitOnarimAlanlari);
                    return new AnitOlayi { Cesit = AnitOlayTuru.Onarim, Birim = Tam(d, "u"), Miktar = Sayi(d, "amt"), Can = Sayi(d, "hp") };
                case "round":
                    Denetle(d, AnitRauntAlanlari);
                    return new AnitOlayi { Cesit = AnitOlayTuru.Raunt, Raunt = Tam(d, "n"), Toplam = Tam(d, "of") };
                default:
                    Sorun("bilinmeyen bdw türü k='" + k + "'");
                    return new BilinmeyenOlay { HamTur = "bdw:" + k };
            }
        }

        SancakPuaniOlayi Sancak(Dictionary<string, object> d)
        {
            Denetle(d, SancakAlanlari);
            return new SancakPuaniOlayi { Dalga = Tam(d, "n"), Kazanan = Metin(d, "winner") };
        }

        BitisOlayi Bitis(Dictionary<string, object> d)
        {
            Denetle(d, BitisAlanlari);
            return new BitisOlayi { Kazanan = Metin(d, "winner") };
        }

        // ---------- Etkiler ----------

        void Etkiler(Dictionary<string, object> d, HamleOlayi o)
        {
            var fx = Liste(d, "fx");
            if (fx == null) return;
            for (int i = 0; i < fx.Count; i++)
            {
                _fx = i;
                var fd = fx[i] as Dictionary<string, object>;
                SavasEtkisi e = fd == null ? BilinmeyenEtki(null, "fx öğesi nesne değil") : Etki(fd);
                e.Sira = i;
                e.Olay = o;
                o._etkiler.Add(e);
            }
            _fx = -1;
        }

        SavasEtkisi Etki(Dictionary<string, object> d)
        {
            var k = Metin(d, "k");
            switch (k)
            {
                case "dmg":
                    Denetle(d, HasarAlanlari);
                    return new HasarEtkisi
                    {
                        Birim = Tam(d, "u"), Miktar = Sayi(d, "amt"), Emilen = Sayi(d, "abs"), Kritik = Mantik(d, "crit"), Oldu = Mantik(d, "killed"),
                        Can = Sayi(d, "hp"), Zayiflik = MantikVarsa(d, "weak"), Kesinti = SayiVarsa(d, "cut") ?? 0, Kombo = MantikVarsa(d, "combo"),
                        Onlenen = SayiVarsa(d, "mit") ?? 0, Unsur = MetinVarsa(d, "el"), SilahEtkisi = MantikVarsa(d, "efx"),
                    };
                case "guard":
                    Denetle(d, HimayeAlanlari);
                    return new HimayeEtkisi
                    {
                        Birim = Tam(d, "u"), Korunan = Tam(d, "for"), Miktar = Sayi(d, "amt"), Emilen = Sayi(d, "abs"), Oldu = Mantik(d, "killed"), Can = Sayi(d, "hp"),
                    };
                case "heal":
                    Denetle(d, SifaAlanlari);
                    return new SifaEtkisi { Birim = Tam(d, "u"), Miktar = Sayi(d, "amt"), Can = Sayi(d, "hp") };
                case "revive":
                    Denetle(d, DirilisAlanlari);
                    return new DirilisEtkisi { Birim = Tam(d, "u"), Can = Sayi(d, "hp") };
                case "st":
                {
                    Denetle(d, DurumAlanlari);
                    var by = SayiVarsa(d, "by");
                    return new DurumEtkisi { Birim = Tam(d, "u"), Durum = Metin(d, "s"), Sure = Tam(d, "t"), Deger = SayiVarsa(d, "v"), Kaynak = by.HasValue ? (int)by.Value : 0 };
                }
                case "resist":
                    Denetle(d, TekDurumAlanlari);
                    return new DirencEtkisi { Birim = Tam(d, "u"), Durum = Metin(d, "s") };
                case "ward":
                    Denetle(d, TekDurumAlanlari);
                    return new SakinmaEtkisi { Birim = Tam(d, "u"), Durum = Metin(d, "s") };
                case "strip":
                {
                    Denetle(d, TekDurumAlanlari);
                    var e = new SokmeEtkisi { Birim = Tam(d, "u") };
                    MetinListesi(d, "s", e._durumlar);
                    return e;
                }
                case "cleanse":
                    Denetle(d, ArindirmaAlanlari);
                    return new ArindirmaEtkisi { Birim = Tam(d, "u") };
                case "det":
                {
                    Denetle(d, PatlatmaAlanlari);
                    var e = new PatlatmaEtkisi { Birim = Tam(d, "u"), Miktar = Sayi(d, "amt"), Oldu = Mantik(d, "killed"), Can = Sayi(d, "hp") };
                    MetinListesi(d, "s", e._durumlar);
                    return e;
                }
                case "mpBurn":
                    Denetle(d, ManaYakmaAlanlari);
                    return new ManaYakmaEtkisi { Birim = Tam(d, "u"), Miktar = Sayi(d, "n") };
                case "tm":
                    Denetle(d, SiraItmeAlanlari);
                    return new SiraItmeEtkisi { Birim = Tam(d, "u"), Deger = Sayi(d, "v") };
                case "phase":
                    Denetle(d, EvreAlanlari);
                    return new EvreEtkisi { Birim = Tam(d, "u"), Metin = Metin(d, "text") };
                case "pet":
                    Denetle(d, YoldasEtkiAlanlari);
                    return new YoldasEtkisi { Birim = Tam(d, "u"), Durum = Metin(d, "s"), Deger = Sayi(d, "v"), Sure = Tam(d, "t") };
                default:
                    return BilinmeyenEtki(k, "bilinmeyen etki türü k='" + k + "'");
            }
        }

        BilinmeyenEtki BilinmeyenEtki(string k, string mesaj)
        {
            Sorun(mesaj);
            return new BilinmeyenEtki { HamTur = k };
        }

        // ---------- Denetimli okuma ----------

        void Sorun(string mesaj)
        {
            var m = "Savaş olayı (adım " + _adim.ToString(CultureInfo.InvariantCulture) + ", olay " + _sira.ToString(CultureInfo.InvariantCulture)
                + (_fx >= 0 ? ", fx " + _fx.ToString(CultureInfo.InvariantCulture) : "") + "): " + mesaj;
            if (Kati) throw new OlayAyristirmaHatasi(m);
            UyariSayisi++;
            Uyari?.Invoke(m);
        }

        void Denetle(Dictionary<string, object> d, string[] bilinen)
        {
            foreach (var k in d.Keys)
                if (Array.IndexOf(bilinen, k) < 0) Sorun("bilinmeyen alan '" + k + "' (" + bilinen[0] + "=" + (Metin(d, bilinen[0]) ?? "?") + ")");
        }

        object Zorunlu(Dictionary<string, object> d, string k)
        {
            if (!d.TryGetValue(k, out var v) || v == null) { Sorun("zorunlu alan yok: '" + k + "'"); return null; }
            return v;
        }

        double Sayi(Dictionary<string, object> d, string k)
        {
            var v = Zorunlu(d, k);
            if (v == null) return 0;
            if (v is double x) return x;
            Sorun("'" + k + "' sayı değil");
            return 0;
        }

        double? SayiVarsa(Dictionary<string, object> d, string k)
        {
            if (!d.TryGetValue(k, out var v) || v == null) return null;
            if (v is double x) return x;
            Sorun("'" + k + "' sayı değil");
            return null;
        }

        int Tam(Dictionary<string, object> d, string k)
        {
            var v = Zorunlu(d, k);
            return v == null ? 0 : TamDeger(v, k);
        }

        int TamDeger(object v, string k)
        {
            if (v is double x)
            {
                if (x == Math.Floor(x) && x >= int.MinValue && x <= int.MaxValue) return (int)x;
                Sorun("'" + k + "' tam sayı değil: " + x.ToString(CultureInfo.InvariantCulture));
                return (int)Math.Round(x);
            }
            Sorun("'" + k + "' sayı değil");
            return 0;
        }

        bool Mantik(Dictionary<string, object> d, string k)
        {
            var v = Zorunlu(d, k);
            if (v == null) return false;
            if (v is bool b) return b;
            Sorun("'" + k + "' mantıksal değil");
            return false;
        }

        bool MantikVarsa(Dictionary<string, object> d, string k)
        {
            if (!d.TryGetValue(k, out var v) || v == null) return false;
            if (v is bool b) return b;
            Sorun("'" + k + "' mantıksal değil");
            return false;
        }

        static string Metin(Dictionary<string, object> d, string k) => d.TryGetValue(k, out var v) ? v as string : null;

        string MetinVarsa(Dictionary<string, object> d, string k)
        {
            if (!d.TryGetValue(k, out var v) || v == null) return null;
            if (v is string s) return s;
            Sorun("'" + k + "' metin değil");
            return null;
        }

        List<object> Liste(Dictionary<string, object> d, string k)
        {
            var v = Zorunlu(d, k);
            if (v == null) return null;
            if (v is List<object> l) return l;
            Sorun("'" + k + "' dizi değil");
            return null;
        }

        void MetinListesi(Dictionary<string, object> d, string k, List<string> cikti)
        {
            var l = Liste(d, k);
            if (l == null) return;
            for (int i = 0; i < l.Count; i++)
            {
                if (l[i] is string s) cikti.Add(s);
                else Sorun("'" + k + "[" + i + "]' metin değil");
            }
        }
    }
}
