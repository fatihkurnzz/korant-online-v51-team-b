// Gerçek JS savaş motorunu (oyun-son/shared/battle.js + içe aktardıkları) Jint içinde çalıştıran köprü.
// Unity istemcisi ile web/Node sunucusu tek mantık kaynağını paylaşır: aynı kurulum + aynı seçimler = bit bit aynı olaylar.
// Saf C# (UnityEngine yok), netstandard2.1 / C# 9. Bir SavasMotoru örneği iş parçacığı güvenli DEĞİLDİR: çağrıları sıralı yapın
// (herhangi bir tek iş parçacığından; ana iş parçacığı şart değil). Olustur ilk modül derlemesini yapar (yavaş kısım).
using System;
using System.Collections.Generic;
using System.Globalization;
using Jint;
using Jint.Native;
using Jint.Native.Object;
using Jint.Runtime;
using Jint.Runtime.Descriptors;
using Jint.Runtime.Interop;

namespace Korant.Motor
{
    public sealed class Secim
    {
        public string BeceriId;
        public int HedefId;
        public override string ToString() => "[" + BeceriId + ", " + HedefId.ToString(CultureInfo.InvariantCulture) + "]";
    }

    /// <summary>Motorun BattleError'ı (e.code). Durum değişmemiştir; oyuncu yeniden seçebilir.</summary>
    public sealed class SavasHatasi : Exception
    {
        public string Kod;
        public SavasHatasi(string kod) : base("Savaş hatası: " + kod) { Kod = kod; }
    }

    public sealed class AdimSonucu
    {
        /// <summary>Bu advance() çağrısının olayları (JS alan adlarıyla; Dictionary/List/double/string/bool/null).</summary>
        public List<Dictionary<string, object>> Olaylar;
        /// <summary>Hamlesi beklenen A birimi id'si; null ise bekleyen yok.</summary>
        public int? Bekleyen;
        /// <summary>null (sürüyor), "A", "B" ya da "D".</summary>
        public string Bitti;
        /// <summary>Olayların JS JSON.stringify çıktısı (Node'daki ile bayt bayt aynı).</summary>
        public string OlaylarJson;
    }

    public sealed class BirimDurumu
    {
        public int Id;
        public string Taraf;
        public string Ad;
        public string Sinif;      // kahramanda cls, yaratıkta mob
        public bool Canavar;      // cls yoksa true
        public int Dalga;         // parti birimlerinde -1
        public int Yuva;
        public double Can, CanMax, Mp, MpMax;
        public bool Canli;
        public List<string> Durumlar; // st[].s
    }

    public sealed class BeceriSecenegi
    {
        public string Id;
        public string Ad;          // motor adı (skillName; temel saldırıda silaha göre). Türkçe görünen ad kurulum_meta.json'da.
        public double MpBedeli;
        public int Bekleme;        // kalan bekleme (tur)
        public bool Kullanilabilir;// battle.usable(u) içinde mi
        public string HedefTuru;   // enemy | ally | dead | enemies | allies | self | random
    }

    public sealed class SavasMotoru
    {
        const string KopruAnahtari = "__korant_kopru.js";

        // Önyükleme modülü: Battle'ı içe aktarır, tek savaşı tutar, C#'a düz nesneler döndüren yardımcıları global KorantKopru'ya koyar.
        const string KopruKaynagi = @"
import { Battle, BattleError, POT_IDS } from './battle.js';
import { SKILLS, skillName } from './skills.js';
let b = null;
const birim = id => { const u = b.get(id); if (!u) throw new Error('birim yok: ' + id); return u; };
const sonuc = r => ({ olaylar: r.events, json: JSON.stringify(r.events), pending: r.pending, over: r.over });
const K = Object.freeze({
  kur(json) { b = new Battle(JSON.parse(json)); },
  baslat() { return sonuc(b.advance()); },
  ilerle(id, hedef) {
    try { return sonuc(b.advance([id, hedef])); }
    catch (e) { if (e instanceof BattleError) return { hata: e.code }; throw e; }
  },
  oto() { const c = b.autoChoice(); return c ? [c[0], c[1] ?? 0] : null; },
  birimler() {
    return b.units.map(u => ({ id: u.id, side: u.side, name: u.name ?? '', sinif: u.cls ?? u.mob ?? '', canavar: !u.cls, wave: u.wave, slot: u.slot,
      hp: u.hp, maxHp: u.maxHp, mp: u.mp ?? 0, maxMp: u.maxMp ?? 0, alive: !!u.alive, st: u.st.map(x => x.s) }));
  },
  beceriler(id) {
    const u = birim(id), ok = new Set(b.over || !u.alive ? [] : b.usable(u));
    return u.skills.map(s => { const S = SKILLS[s.id]; return { id: s.id, ad: skillName(s.id, u.wt), mp: b.costOf(u, s.id), cd: s.cd, ok: ok.has(s.id), hedef: S.target ?? '' }; });
  },
  hedefler(id, sk) { const u = birim(id); if (!SKILLS[sk]) return []; const t = b.targetsFor(u, sk); return t.length === 1 && t[0] === 0 ? [] : t; },
  iksir(id, k) { const u = b.get(id); return !!u && b.canDrink(u, POT_IDS[k] ?? k); },
  ozet() { return b.summary(); },
});
globalThis.KorantKopru = K;
";

        readonly Engine _motor;
        readonly ObjectInstance _k;
        bool _basladi;

        SavasMotoru(Engine motor, ObjectInstance k) { _motor = motor; _k = k; }

        /// <summary>moduller: shared klasörüne göre göreli yol ("battle.js") → kaynak. kurulumJson: kurulum.json metni.</summary>
        public static SavasMotoru Olustur(IReadOnlyDictionary<string, string> moduller, string kurulumJson)
        {
            if (moduller == null) throw new ArgumentNullException(nameof(moduller));
            if (kurulumJson == null) throw new ArgumentNullException(nameof(kurulumJson));
            var kaynak = new Dictionary<string, string>(StringComparer.Ordinal);
            foreach (var kv in moduller) kaynak[kv.Key.Replace('\\', '/').TrimStart('.', '/')] = kv.Value;
            kaynak[KopruAnahtari] = KopruKaynagi;

            var motor = new Engine(o =>
            {
                o.Strict();
                o.EnableModules(new SozlukModulYukleyici(kaynak));
                o.DisableStringCompilation();          // eval / new Function yok
                o.TimeZone = TimeZoneInfo.Utc;          // belirlenimcilik (motor saat kullanmaz; content.js yalnız Date.UTC)
                o.Culture = CultureInfo.InvariantCulture;
                // Sınır YOK: uzun savaşlar (ve akıllı otonun kopya denemeleri) çok sayıda deyim çalıştırır; deyim/süre/özyineleme
                // sınırı geçerli bir savaşı yarıda kesebilir. Varsayılanlar zaten sınırsızdır; açıkça yazıyoruz.
                o.Constraints.MaxRecursionDepth = -1;
                o.Constraints.MaxExecutionStackCount = -1;
            });
            V8Uyumu(motor);
            motor.Modules.Import("./" + KopruAnahtari);
            var k = motor.GetValue("KorantKopru").AsObject();
            var m = new SavasMotoru(motor, k);
            m.Cagir("kur", new JsString(kurulumJson));
            return m;
        }

        /// <summary>liste.json (["battle.js", …]) metnini çözer; Unity JsonUtility çıplak diziyi çözemediği için.</summary>
        public static string[] ListeyiCoz(string listeJson)
        {
            var e = new Engine(o => o.Strict());
            var v = e.Evaluate("JSON.parse").AsObject();
            var arr = e.Invoke(v, new JsString(listeJson));
            var l = (List<object>)JsDonusturucu.Donustur(arr);
            var s = new string[l.Count];
            for (var i = 0; i < l.Count; i++) s[i] = (string)l[i];
            return s;
        }

        // Jint ile V8'in ayrıştığı yerleşikler: Math.exp/log son bitte (bkz. V8Matematik). Diğerleri (Math.imul, round, sayı→metin,
        // kararlı sort) sınandı ve V8 ile aynı.
        static void V8Uyumu(Engine motor)
        {
            var math = motor.GetValue("Math").AsObject();
            math.DefineOwnProperty("exp", new PropertyDescriptor(new ClrFunction(motor, "exp", (t, a) => JsNumber.Create(V8Matematik.Exp(Arg(a))), 1, PropertyFlag.Configurable), true, false, true));
            math.DefineOwnProperty("log", new PropertyDescriptor(new ClrFunction(motor, "log", (t, a) => JsNumber.Create(V8Matematik.Log(Arg(a))), 1, PropertyFlag.Configurable), true, false, true));
        }
        static double Arg(JsValue[] a) => a.Length > 0 ? TypeConverter.ToNumber(a[0]) : double.NaN;

        JsValue Cagir(string ad, params JsValue[] arg) => _motor.Invoke(_k.Get(ad), _k, arg);

        /// <summary>İlk advance() (seçimsiz): ilk dalga + ilk oyuncu sırasına kadar.</summary>
        public AdimSonucu Baslat()
        {
            if (_basladi) throw new InvalidOperationException("Savaş zaten başladı");
            _basladi = true;
            return Sonuc(Cagir("baslat").AsObject());
        }

        /// <summary>advance([beceriId, hedefId]). İksir: "@hp"/"@mp", hedef 0. Geçersizse SavasHatasi (durum değişmez).</summary>
        public AdimSonucu Ilerle(string beceriId, int hedefId)
        {
            if (!_basladi) throw new InvalidOperationException("Önce Baslat() çağrılmalı");
            var r = Cagir("ilerle", beceriId == null ? JsValue.Null : new JsString(beceriId), JsNumber.Create(hedefId)).AsObject();
            var h = r.Get("hata");
            if (!h.IsUndefined()) throw new SavasHatasi(h.ToString());
            return Sonuc(r);
        }

        /// <summary>battle.autoChoice(). DİKKAT: motorun oto zarını (autoRand) ve calm sayacını ilerletir; yalnız gerçekten oynanacak
        /// hamle için çağırın (ipucu için tekrar tekrar çağırmak sonraki oto kararlarını değiştirir).</summary>
        public Secim OtoSecim()
        {
            var c = Cagir("oto");
            if (c.IsNull() || c.IsUndefined()) return null;
            var a = c.AsArray();
            return new Secim { BeceriId = a.Get(0).ToString(), HedefId = (int)TypeConverter.ToNumber(a.Get(1)) };
        }

        public IReadOnlyList<BirimDurumu> Birimler()
        {
            var a = Cagir("birimler").AsArray();
            var n = (int)a.Length;
            var l = new List<BirimDurumu>(n);
            for (var i = 0; i < n; i++)
            {
                var o = a.Get((uint)i).AsObject();
                var st = o.Get("st").AsArray();
                var ds = new List<string>((int)st.Length);
                for (uint j = 0; j < st.Length; j++) ds.Add(st.Get(j).ToString());
                l.Add(new BirimDurumu
                {
                    Id = JsDonusturucu.Tam(o, "id"), Taraf = JsDonusturucu.Metin(o, "side"), Ad = JsDonusturucu.Metin(o, "name"),
                    Sinif = JsDonusturucu.Metin(o, "sinif"), Canavar = JsDonusturucu.Mantik(o, "canavar"), Dalga = JsDonusturucu.Tam(o, "wave"),
                    Yuva = JsDonusturucu.Tam(o, "slot"), Can = JsDonusturucu.Sayi(o, "hp"), CanMax = JsDonusturucu.Sayi(o, "maxHp"),
                    Mp = JsDonusturucu.Sayi(o, "mp"), MpMax = JsDonusturucu.Sayi(o, "maxMp"), Canli = JsDonusturucu.Mantik(o, "alive"), Durumlar = ds,
                });
            }
            return l;
        }

        public IReadOnlyList<BeceriSecenegi> Beceriler(int birimId)
        {
            var a = Cagir("beceriler", JsNumber.Create(birimId)).AsArray();
            var n = (int)a.Length;
            var l = new List<BeceriSecenegi>(n);
            for (var i = 0; i < n; i++)
            {
                var o = a.Get((uint)i).AsObject();
                l.Add(new BeceriSecenegi
                {
                    Id = JsDonusturucu.Metin(o, "id"), Ad = JsDonusturucu.Metin(o, "ad"), MpBedeli = JsDonusturucu.Sayi(o, "mp"),
                    Bekleme = JsDonusturucu.Tam(o, "cd"), Kullanilabilir = JsDonusturucu.Mantik(o, "ok"), HedefTuru = JsDonusturucu.Metin(o, "hedef"),
                });
            }
            return l;
        }

        /// <summary>battle.targetsFor; hedef gerektirmeyen (0 alan) yeteneklerde boş liste.</summary>
        public IReadOnlyList<int> Hedefler(int birimId, string beceriId)
        {
            var a = Cagir("hedefler", JsNumber.Create(birimId), new JsString(beceriId ?? "")).AsArray();
            var l = new List<int>((int)a.Length);
            for (uint i = 0; i < a.Length; i++) l.Add((int)TypeConverter.ToNumber(a.Get(i)));
            return l;
        }

        /// <summary>battle.canDrink; iksir "hp"/"mp" ya da "@hp"/"@mp".</summary>
        public bool IksirIcilebilir(int birimId, string iksir) => TypeConverter.ToBoolean(Cagir("iksir", JsNumber.Create(birimId), new JsString(iksir ?? "")));

        /// <summary>battle.summary() → Dictionary&lt;string,object&gt; (winner, turns, wave, deaths, kills, hpFrac, bossDamage, pots?).</summary>
        public object Ozet() => JsDonusturucu.Donustur(Cagir("ozet"));

        static AdimSonucu Sonuc(ObjectInstance r)
        {
            var ol = (List<object>)JsDonusturucu.Donustur(r.Get("olaylar"));
            var olaylar = new List<Dictionary<string, object>>(ol.Count);
            foreach (var x in ol) olaylar.Add((Dictionary<string, object>)x);
            var p = r.Get("pending");
            var over = r.Get("over");
            return new AdimSonucu
            {
                Olaylar = olaylar,
                OlaylarJson = r.Get("json").ToString(),
                Bekleyen = p.IsNumber() ? (int?)(int)p.AsNumber() : null,
                Bitti = over.IsNull() || over.IsUndefined() ? null : over.ToString(),
            };
        }
    }
}
