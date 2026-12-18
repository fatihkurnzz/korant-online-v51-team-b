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

    // Bir sonraki advance() aynı JS nesnesini değiştirir. Animasyona sadece bu adımın sayıları gider.
    public sealed class AnitDurumu
    {
        public int Kimlik, Raunt, Toplam, Biz, Rakip;
        public double Hasarimiz, Hasarlari;
        public double Pay => Hasarimiz+Hasarlari>0 ? Math.Floor(Hasarimiz/(Hasarimiz+Hasarlari)*1000+.5)/10 : 0;
    }

    public sealed class AdimSonucu
    {
        public AnitDurumu Anit;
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
        public int CanIksiri, ManaIksiri;
        public List<string> Durumlar; // st[].s
    }

    public sealed class BeceriSecenegi
    {
        public string Id;
        public string Aciklama;
        public string Ad;          // Türkçe ad, temel saldırıda silaha göre.
        public double MpBedeli;
        public int Bekleme;        // kalan bekleme (tur)
        public bool Temel;
        public bool Kullanilabilir;// battle.usable(u) içinde mi
        public string HedefTuru;   // enemy | ally | dead | enemies | allies | self | random
    }

    public sealed class SavasMotoru
    {
        const string KopruAnahtari = "__korant_kopru.js";

        // Önyükleme modülü: Battle'ı içe aktarır, tek savaşı tutar, C#'a düz nesneler döndüren yardımcıları global KorantKopru'ya koyar.
        const string KopruKaynagi = @"
import { Battle, BattleError, POT_IDS } from './battle.js';
import { SKILLS, skillName, baseActives, describe } from './skills.js';
import { options } from './muhur.js';
let b = null;
const metinler = new Map();
function aciklama(s) {
  if (!metinler.has(s.id)) metinler.set(s.id, describe(s));
  return metinler.get(s.id);
}
const birim = id => { const u = b.get(id); if (!u) throw new Error('birim yok: ' + id); return u; };
const sonuc = r => ({ olaylar: r.events, json: JSON.stringify(r.events), pending: r.pending, over: r.over, anit: b.bdw });
const K = Object.freeze({
  kur(json) { b = new Battle(JSON.parse(json)); },
  taslar() { return b.board; },
  eslesir(a,c) { return options(b.board).some(([i,j])=>(i===a && j===c)||(i===c && j===a)); },
  baslat() { return sonuc(b.advance()); },
  ilerle(id, hedef, nz) {
    try { return sonuc(b.advance([id, hedef], nz)); }
    catch (e) { if (e instanceof BattleError) return { hata: e.code }; throw e; }
  },
  oto(iksir) { b.noAutoPot = !iksir; const c = b.autoChoice(); return c ? [c[0], c[1] ?? 0] : null; },
  birimler() {
    return b.units.map(u => ({ id: u.id, side: u.side, name: u.name ?? '', sinif: u.cls ?? u.mob ?? '', canavar: !u.cls, wave: u.wave, slot: u.slot,
      potHp:u.potHp??0, potMp:u.potMp??0, hp: u.hp, maxHp: u.maxHp, mp: u.mp ?? 0, maxMp: u.maxMp ?? 0, alive: !!u.alive, st: u.st.map(x => x.s) }));
  },
  beceriler(id) {
    const u = birim(id), ok = new Set(b.over || !u.alive ? [] : b.usable(u));
    return u.skills.map(s => { const S = SKILLS[s.id]; return { id: s.id, temel:S.type==='basic', ad: skillName(s.id, u.wt), mp: b.costOf(u, s.id), cd: s.cd, ok: ok.has(s.id), hedef: S.target ?? '', aciklama: aciklama(S) }; });
  },
  kilitli(id) {
    const u = birim(id);
    return !u.cls || u.ai || u.side !== 'A' ? [] : baseActives(u.cls)
      .filter(s => s.lvl > (u.lvl || 1) && !u.skills.some(k => k.id === s.id));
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
            var motor = MotorKurulumu.Olustur(moduller, new Dictionary<string, string> { [KopruAnahtari] = KopruKaynagi });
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

        JsValue Cagir(string ad, params JsValue[] arg) => _motor.Invoke(_k.Get(ad), _k, arg);

        /// <summary>İlk advance() (seçimsiz): ilk dalga + ilk oyuncu sırasına kadar.</summary>
        public AdimSonucu Baslat()
        {
            if (_basladi) throw new InvalidOperationException("Savaş zaten başladı");
            _basladi = true;
            return Sonuc(Cagir("baslat").AsObject());
        }

        /// <summary>advance([beceriId, hedefId]). İksir: "@hp"/"@mp", hedef 0. Geçersizse SavasHatasi (durum değişmez).</summary>
        public AdimSonucu Ilerle(string beceriId, int hedefId) => Ilerle(beceriId, hedefId, null);

        public AdimSonucu Ilerle(string beceriId, int hedefId, uint? nonce)
        {
            if (!_basladi) throw new InvalidOperationException("Önce Baslat() çağrılmalı");
            var r = Cagir("ilerle", beceriId == null ? JsValue.Null : new JsString(beceriId), JsNumber.Create(hedefId), nonce.HasValue ? JsNumber.Create((double)nonce.Value) : JsValue.Undefined).AsObject();
            var h = r.Get("hata");
            if (!h.IsUndefined()) throw new SavasHatasi(h.ToString());
            return Sonuc(r);
        }

        /// <summary>battle.autoChoice(). DİKKAT: motorun oto zarını (autoRand) ve calm sayacını ilerletir; yalnız gerçekten oynanacak
        /// hamle için çağırın (ipucu için tekrar tekrar çağırmak sonraki oto kararlarını değiştirir).</summary>
        public Secim OtoSecim() => OtoSecim(true);

        public Secim OtoSecim(bool otoIksir)
        {
            var c = Cagir("oto",otoIksir?JsBoolean.True:JsBoolean.False);
            if (c.IsNull() || c.IsUndefined()) return null;
            var a = c.AsArray();
            return new Secim { BeceriId = a.Get(0).ToString(), HedefId = (int)TypeConverter.ToNumber(a.Get(1)) };
        }

        public int[] Taslar()
        {
            var d=Cagir("taslar").AsArray();
            var t=new int[d.Length];
            for(uint i=0;i<d.Length;i++) t[i]=(int)d.Get(i).AsNumber();
            return t;
        }
        public bool Eslesir(int a,int b) => Cagir("eslesir",JsNumber.Create(a),JsNumber.Create(b)).AsBoolean();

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
                    CanIksiri=JsDonusturucu.Tam(o,"potHp"), ManaIksiri=JsDonusturucu.Tam(o,"potMp"),
                    Yuva = JsDonusturucu.Tam(o, "slot"), Can = JsDonusturucu.Sayi(o, "hp"), CanMax = JsDonusturucu.Sayi(o, "maxHp"),
                    Mp = JsDonusturucu.Sayi(o, "mp"), MpMax = JsDonusturucu.Sayi(o, "maxMp"), Canli = JsDonusturucu.Mantik(o, "alive"), Durumlar = ds,
                });
            }
            return l;
        }

        public IReadOnlyList<(string ad, int seviye)> KilitliBeceriler(int birimId)
        {
            var a = Cagir("kilitli", JsNumber.Create(birimId)).AsArray();
            var liste = new (string ad, int seviye)[(int)a.Length];
            for (int i = 0; i < liste.Length; i++)
            {
                var o = a.Get((uint)i).AsObject();
                liste[i] = (BeceriAdlari.Turkce(JsDonusturucu.Metin(o, "id"), JsDonusturucu.Metin(o, "name")),
                    JsDonusturucu.Tam(o, "lvl"));
            }
            return liste;
        }

        public IReadOnlyList<BeceriSecenegi> Beceriler(int birimId)
        {
            var a = Cagir("beceriler", JsNumber.Create(birimId)).AsArray();
            var n = (int)a.Length;
            var l = new List<BeceriSecenegi>(n);
            for (var i = 0; i < n; i++)
            {
                var o = a.Get((uint)i).AsObject();
                string id = JsDonusturucu.Metin(o, "id"), ad = JsDonusturucu.Metin(o, "ad");
                bool temel = JsDonusturucu.Mantik(o, "temel");
                l.Add(new BeceriSecenegi
                {
                    Id = id, Ad = temel ? ad : BeceriAdlari.Turkce(id, ad), MpBedeli = JsDonusturucu.Sayi(o, "mp"),
                    Temel = temel, Aciklama = JsDonusturucu.Metin(o, "aciklama"),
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
            AnitDurumu anit = null;
            var a = r.Get("anit");
            if (a.IsObject())
            {
                var b = a.AsObject();
                var pts = b.Get("pts").AsObject();
                var dmg = b.Get("dmg").AsObject();
                int toplam = (int)b.Get("rounds").AsNumber();
                anit = new AnitDurumu {
                    Kimlik = (int)b.Get("mon").AsNumber(),
                    Raunt = Math.Min(toplam, (int)b.Get("round").AsNumber()+1), Toplam = toplam,
                    Biz = (int)pts.Get("A").AsNumber(), Rakip = (int)pts.Get("B").AsNumber(),
                    Hasarimiz = dmg.Get("A").AsNumber(), Hasarlari = dmg.Get("B").AsNumber()
                };
            }
            return new AdimSonucu
            {
                Anit = anit,
                Olaylar = olaylar,
                OlaylarJson = r.Get("json").ToString(),
                Bekleyen = p.IsNumber() ? (int?)(int)p.AsNumber() : null,
                Bitti = over.IsNull() || over.IsUndefined() ? null : over.ToString(),
            };
        }
    }
}
