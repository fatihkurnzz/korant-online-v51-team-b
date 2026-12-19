// Oyun dünyası kurallarını (oyun-son/shared/world.js dispatch, account.js hesap işlemleri, calc.js görünüm hesapları) Jint
// içinde çalıştıran ince sarmalayıcı. Sunucu (sunucu/sunucu.mjs /api/act) ve web yerel kipi (oyun-son/js/api.js) aynı
// dispatch'i Node/tarayıcıda çalıştırır; bu sınıf Unity'de aynı sonucu verir. Durum JSON olarak girer ve çıkar:
//  - depo: shared/memstore.js MemoryStore; dump() JSON'u ile yüklenir (DepoYukle) ve okunur (DepoJson)
//  - eylem: { type, ... } JSON'u; sonuç Node'daki JSON.stringify ile bayt bayt aynı metin
// Ortam (env): sunucudaki envOf / yerel kipteki env() ile aynı alanlar. Rastgelelik ve zaman ENJEKTE edilir:
//  - rand  = rng(tohum)                         (shared/rng.js mulberry32; sunucuda crypto, burada tohumlu)
//  - nonce = floor(rng(tohum ^ 0x5bd1e995)() × 2^32)  (battle.act kör tohum)
//  - now   = Simdi; ayrıca çağrı süresince Date.now() da Simdi döner (account.js charList, npc.js yedeği Date.now okur)
// Node karşılığı: unity/tools/dunya_kayit.mjs (aynı formüller). MotorTest iki tarafı her adımda karşılaştırır.
// Yerel ayara bağlı yerleşikler (toLocaleLowerCase/UpperCase('tr-TR'), Number#toLocaleString('tr-TR'), localeCompare)
// Jint'te .NET kültür verisine gider; bu, .NET'in globalleşme kipine (ICU / değişmez / Unity-IL2CPP tabloları) göre değişir
// ve V8+ICU'dan farklıdır. Bu motor onları V8+ICU ile aynı sonucu veren belirlenimci JS eşdeğerleriyle değiştirir
// (YerelAyarEsdegeri; kapsam ve sınırlar orada). Array#sort / toSorted karşılaştırıcılı çağrıda V8'in TimSort'unun aktarımıyla
// değiştirilir (V8Siralama): pvpops.js rastgele karşılaştırıcıyla karıştırır, sonuç ve env.rand tüketimi algoritmaya bağlıdır.
// İkisi de SavasMotoru'na uygulanmaz (savaş kapanışı bunları kullanmaz; mevcut davranış korunur).
// Saf C# (UnityEngine yok), netstandard2.1 / C# 9. Örnek iş parçacığı güvenli DEĞİLDİR: çağrıları sıralı yapın.
using System;
using System.Collections.Generic;
using System.Globalization;
using Jint;
using Jint.Native;
using Jint.Native.Object;
using Jint.Runtime;
using Jint.Runtime.Interop;

namespace Korant.Motor
{
    /// <summary>dispatch / charOp ortamı (env). Alan adları JS'tekilerle aynı anlamda.</summary>
    public sealed class DunyaOrtami
    {
        /// <summary>env.now (ms, UTC). Sunucu saatine göre verilmeli.</summary>
        public long Simdi;
        /// <summary>env.rand ve env.nonce bu tohumdan türetilir (her çağrıda baştan).</summary>
        public uint Tohum;
        /// <summary>env.dev: geliştirici işlemleri (dev.*) ve pazar yaş kapısı.</summary>
        public bool Gelistirici;
        /// <summary>env.bots: yapay oyuncular (sıralama, pazar, sohbet doldurma). Yerel kipte açık.</summary>
        public bool Botlar = true;
        /// <summary>env.kor: sunucu otoriteli hamle kaydı (battle.act). Yerel kipte de açık.</summary>
        public bool Kor = true;
        /// <summary>env.guard: hile denetimi ve yasak kapısı (sunucuda açık, yerel kipte kapalı).</summary>
        public bool Bekci;
        /// <summary>env.acct: hesap anahtarı (promosyon kodu hesap başına). Yerel kipte "local".</summary>
        public string Hesap = "local";
    }

    /// <summary>Bir dispatch / hesap işleminin sonucu.</summary>
    public sealed class DunyaSonucu
    {
        // Yerel istek sahibidir. Web yanıtının ve kayıt JSON'unun parçası değildir.
        public long Ekran { get; internal set; }
        public bool Tamam;
        /// <summary>Hata kodu (GameError.code); Tamam ise null.</summary>
        public string Kod;
        public string Mesaj;
        /// <summary>Zarfın tamamı: {"ok":true,"result":…,"state":…} ya da {"ok":false,"code":…,"message":…,"info"?:…}.
        /// Node'daki JSON.stringify ile bayt bayt aynı.</summary>
        public string Json;
        /// <summary>result alanının JSON'u ("null" olabilir); hata ise null.</summary>
        public string SonucJson;
        /// <summary>Oyuncu kaydının (state) JSON'u; hesap işlemlerinde ve hatada null.</summary>
        public string DurumJson;
    }

    public sealed partial class DunyaMotoru
    {
        const string KopruAnahtari = "__korant_dunya.js";

        // Önyükleme modülü. GameError → {ok:false,…} zarfı; başka her hata (kural hatası değil, gerçek kusur) C#'a istisna olarak çıkar.
        const string KopruKaynagi = WebKaynagi + TakvimKaynagi + RaporKaynagi + KlanKaynagi + OtagKaynagi + PazarKaynagi + SiralamaKaynagi + YeminKaynagi + ZaferKaynagi + OcakKaynagi + ZindanKaynagi + ToplulukKaynagi + DiyarKaynagi + MekanKaynagi + DukkanKaynagi + SeferKaynagi + NobetKaynagi + EsyaAdlariKaynagi + KitapKaynagi + KoleksiyonKaynagi + BasarimKaynagi + MenuKaynagi + @"
import { dispatch } from './world.js';
import { STARTER_GEAR, STARTER_PLUS } from './state.js';
import { minPlus as kaideAltSinir } from './items.js';
import { charOp, nameIssue, charNameFree } from './account.js';
import { rollNames } from './ad-zar.js';
import { LOOK_RACES, LOOK_GENDERS, lookOptions, lookDefault, hairName, beardName, colorName } from './gorunus.js';
import { CLASS_KEYS } from './content.js';
import { MemoryStore } from './memstore.js';
import { GameError } from './util.js';
import { rng } from './rng.js';
import { setupOf } from './modes.js';
import * as CALC from './calc.js';
let store = new MemoryStore();
const ortam = o => { const r = rng(o.tohum >>> 0), z = rng((o.tohum ^ 0x5bd1e995) >>> 0); return { now: o.now, rand: r, nonce: () => Math.floor(z() * 4294967296), dev: o.dev, bots: o.bots, kor: o.kor, localRunes: true, guard: o.guard, acct: o.acct }; };
const zarf = o => ({ json: JSON.stringify(o), ok: o.ok, code: o.ok ? null : String(o.code), message: o.ok ? null : (o.message ?? null),
  sonuc: o.ok ? JSON.stringify(o.result) : null, durum: o.ok && o.state ? JSON.stringify(o.state) : null });
const hata = e => { if (e instanceof GameError) return zarf({ ok: false, code: e.code, message: e.message, ...(e.info ? { info: e.info } : {}) }); throw e; };
const K = Object.freeze({
  webDogrula, odaKimligi, nobetSorgu, ortakKayit, otagOku,
  ortakKomut(id,i,k,h) { return JSON.stringify({type:'coop.act',id,i,c:[k,h]}); },
  ortakSure(id,pid) {
    const r=odaOku(id);
    if(r.status==='over') return 0;
    return odaSirasi(r)===String(pid)?odaSiniri(r):-1;
  },
  bosDunya() {
    const d=store.dump();
    return d.nextId===1 && !d.players.length && d.docs.every(([,rows])=>!rows.length);
  },
  async adSorun(ad) {
    const sorun=nameIssue(ad);
    if(sorun) return sorun;
    return (await charNameFree(store,[ad])).free.length ? '' : 'Bu ad alınmış.';
  },
  async adOner(halk,cins,simdiki,tohum) {
    const zar=rng(tohum>>>0);
    for(let i=0;i<3;i++) {
      const aday=rollNames(halk,cins,6,zar,[simdiki.trim()]);
      const {free}=await charNameFree(store,aday);
      if(free.length) return free[0];
    }
    return '';
  },
  gorunus() {
    const secimler=[];
    for(const race of LOOK_RACES) for(const cls of CLASS_KEYS) for(const gender of LOOK_GENDERS) {
      const {hair,beard,hairColor,eyeColor,skin}=lookOptions(race,gender);
      // Sıra numaraları yalnız sunumdadır. Depoya örnek eşya yazılmaz.
      const baslangic=STARTER_GEAR[cls].map((taban,i)=>({yuva:i?'wl':'wr',id:i+1,taban,arti:Math.max(kaideAltSinir(taban),STARTER_PLUS[taban]||0)}));
      secimler.push({ilk:lookDefault(race,cls,gender),baslangic, hair,beard,hairColor,eyeColor,skin,
        sacAdi:hair.map(hairName), sakalAdi:beard.map(beardName),
        sacRengi:hairColor.map(colorName), gozRengi:eyeColor.map(colorName), tenRengi:skin.map(colorName)});
    }
    return JSON.stringify({secimler});
  },
  menu(json,k,now,ek) { return panel(JSON.parse(json),k,now,JSON.parse(ek)||{}); },
  async merkezSay(pid,env) {
    // dispatch, salt okunan işlemlerde de dönem değişimini ve ortak savaşı eşitleyebilir.
    // Arka plandaki sayaç bu yazıları asıl depoya taşımaz.
    const kopya=new MemoryStore().load(store.dump());
    try {
      const r=await dispatch(kopya,pid,{type:'notif.peek'},ortam(env));
      const h=await dispatch(kopya,pid,{type:'support.badge'},ortam(env));
      return {bildirim:r.result.unread,haber:h.result.news};
    } catch(e) { if(e instanceof GameError) return {bildirim:-1,haber:-1}; throw e; }
  },
  async gonder(pid, eylem, env) {
    try { const r = await dispatch(store, pid, JSON.parse(eylem), ortam(env)); return zarf({ ok: true, result: r.result ?? null, state: r.state }); }
    catch (e) { return hata(e); }
  },
  async hesap(anahtar, tur, arg, env) {
    try { const r = await charOp(store, anahtar, tur, JSON.parse(arg), ortam(env)); return zarf({ ok: true, result: r ?? null }); }
    catch (e) { return hata(e); }
  },
  async savas(pid) {
    const p = (await store.byId(pid))?.state, b=p?.battle;
    if (!b) return null;
    const kurulum = setupOf(b);
    if (!b.kor || b.acts.length !== b.nz.length) throw new Error('Desteklenmeyen savaş kaydı');
    return { id:b.id, mode:b.mode||'stage', sefer:kayitliSefer(p,b), donanim:savasDonanimi(p,b), kulKurdu:kulKurduGorunumu(p,b), timer:b.opts?.timer||0, runes:kurulum.runes===1, kurulum:JSON.stringify(kurulum), adimlar:b.acts.map(([k,h],i)=>[k,h??0,b.nz[i]]) };
  },
  hamle(id,i,k,h) { return JSON.stringify({type:'battle.act',id,i,c:[k,h]}); },
  nonce(json) { return JSON.parse(json).nz; },
  depo() { return JSON.stringify(store.dump()); },
  yukle(json) {
    let d;
    try { d=JSON.parse(json); } catch { return false; }
    if (!yerelBicim(d)) return false;
    const s = new MemoryStore();
    s.load(d);
    store = s;
    return true;
  },
  // Seçim ekranı yalnız görünümü okur. Ping, göç veya kuşanma yapmaz.
  async kaide(id) {
    const p=(await store.byId(id))?.state;
    if(!p?.char || !p.heroes?.h0?.eq || !Array.isArray(p.items)) return null;
    const g=yerelGorunus(p), eq=p.heroes.h0.eq;
    if(!g || SLOT_KEYS.some(k=>eq[k]!=null && !p.items.some(it=>it.id===eq[k]))) return null;
    return JSON.stringify({halk:g.race,sinif:g.cls,cins:g.gender,gorunus:g,mevcut:donanimDizisi(p,eq),secimler:[]});
  },
  async oyuncu(id) { const r = await store.byId(id); return r ? JSON.stringify(r.state) : null; },
  hesaplar() { return Object.keys(CALC).filter(k => typeof CALC[k] === 'function'); },
  hesapla(ad, arg) {
    if (!Object.hasOwn(CALC, ad) || typeof CALC[ad] !== 'function') throw new Error('calc.js içinde böyle bir hesap yok: ' + ad);
    const a = JSON.parse(arg); if (!Array.isArray(a)) throw new Error('argümanlar JSON dizisi olmalı');
    return JSON.stringify(CALC[ad](...a) ?? null);
  },
});
globalThis.KorantDunya = K;
";

        readonly Engine _motor;
        readonly ObjectInstance _k;
        readonly SabitSaat _saat;

        DunyaMotoru(Engine motor, ObjectInstance k, SabitSaat saat) { _motor = motor; _k = k; _saat = saat; }

        /// <summary>moduller: liste.json'daki dosyalar (shared'e göre göreli yol → kaynak). depoJson: MemoryStore.dump() JSON'u ya da
        /// null (boş dünya). Modüller süreç içinde ilk kez derleniyorsa yavaştır (arka planda çağırın).</summary>
        public static DunyaMotoru Olustur(IReadOnlyDictionary<string, string> moduller, string depoJson = null)
        {
            var saat = new SabitSaat();
            var motor = MotorKurulumu.Olustur(moduller, new Dictionary<string, string> { [KopruAnahtari] = KopruKaynagi }, saat);
            // Savaş ile aynı görünüm adını kullan. Ortak SKILLS ve kayıt kimlikleri değişmez.
            motor.SetValue("korantBeceriAdi",new ClrFunction(motor,"korantBeceriAdi",(_,a)=>
                new JsString(BeceriAdlari.Turkce(a[0].AsString(),a[1].AsString())),2));
            YerelAyarEsdegeri.Kur(motor); // modüller yüklenmeden ÖNCE: bots.js üst düzeyde toLocaleLowerCase('tr-TR') çağırır
            V8Siralama.Kur(motor);        // tutarsız karşılaştırıcılı sort (pvpops.js botInBand karıştırması) V8 ile aynı çağrı dizisi
            saat.Ms = 0; // modül üst düzeyi saat okumaz; okursa da belirlenimci olsun
            try { motor.Modules.Import("./" + KopruAnahtari); }
            finally { saat.Ms = null; }
            var m = new DunyaMotoru(motor, motor.GetValue("KorantDunya").AsObject(), saat);
            if (depoJson != null) m.DepoYukle(depoJson);
            return m;
        }

        /// <summary>world.js dispatch(store, pid, eylem, env). Kural reddi (GameError) Tamam=false döner; depo değişmez.</summary>
        public DunyaSonucu Gonder(int oyuncuId, string eylemJson, DunyaOrtami ortam)
        {
            if (eylemJson == null) throw new ArgumentNullException(nameof(eylemJson));
            return Sonuc(Bekle("gonder", ortam, JsNumber.Create(oyuncuId), new JsString(eylemJson), Ortam(ortam)));
        }

        /// <summary>account.js charOp(store, hesap, tur, arg, env): char.list / char.create / char.select / char.nameFree.</summary>
        public DunyaSonucu HesapIslemi(string hesap, string tur, string argJson, DunyaOrtami ortam)
        {
            return Sonuc(Bekle("hesap", ortam, new JsString(hesap ?? ""), new JsString(tur ?? ""), new JsString(argJson ?? "{}"), Ortam(ortam)));
        }

        public (int bildirim,int haber) MerkezSayilari(int oyuncu,DunyaOrtami ortam)
        {
            var sonuc=Bekle("merkezSay",ortam,JsNumber.Create(oyuncu),Ortam(ortam)).AsObject();
            return ((int)sonuc.Get("bildirim").AsNumber(),(int)sonuc.Get("haber").AsNumber());
        }

        internal bool BosDunya() => Cagir("bosDunya").AsBoolean();
        internal string AdSorun(string ad) => Bekle("adSorun",null,new JsString(ad)).AsString();
        internal string AdOner(string halk,string cins,string ad,uint tohum) =>
            Bekle("adOner",null,new JsString(halk),new JsString(cins),new JsString(ad),JsNumber.Create(tohum)).AsString();

        internal string KaideJson(int oyuncuId)
        {
            var v=Bekle("kaide",null,JsNumber.Create(oyuncuId));
            return v.IsString()?v.AsString():null;
        }

        public string GorunusJson() => Cagir("gorunus").AsString();

        /// <summary>Bütün depo (MemoryStore.dump()) JSON olarak: oyuncu kayıtları ve paylaşılan belgeler.</summary>
        public string DepoJson() => Cagir("depo").AsString();

        /// <summary>Depoyu bir dump JSON'undan baştan kurar.</summary>
        public void DepoYukle(string depoJson)
        {
            if (depoJson==null) throw new ArgumentNullException(nameof(depoJson));
            if (!Cagir("yukle",new JsString(depoJson)).AsBoolean())
                throw new System.IO.InvalidDataException("Kayıt içeriği okunamadı. Mevcut dünya korundu.");
        }

        /// <summary>Oyuncu kaydının JSON'u (yoksa null).</summary>
        public string OyuncuJson(int oyuncuId)
        {
            var v = Bekle("oyuncu", null, JsNumber.Create(oyuncuId));
            return v.IsNull() || v.IsUndefined() ? null : v.AsString();
        }

        /// <summary>calc.js'in dışa aktardığı hesap adları (stageOpen, mineStock, …).</summary>
        public IReadOnlyList<string> Hesaplar()
        {
            var a = Cagir("hesaplar").AsArray();
            var l = new List<string>((int)a.Length);
            for (uint i = 0; i < a.Length; i++) l.Add(a.Get(i).AsString());
            return l;
        }

        /// <summary>calc.js görünüm hesabı: ad(...argümanlar); argümanlar ve sonuç JSON (ör. Hesapla("mineStock", "[{oyuncu}, 1765000000000]")).
        /// Saf hesaplardır; depo değişmez. Zaman gereken hesaplar zamanı argüman olarak alır.</summary>
        public string Hesapla(string ad, string argumanlarJson) => Cagir("hesapla", new JsString(ad ?? ""), new JsString(argumanlarJson ?? "[]")).AsString();

        // ---- iç ----
        internal YerelSavas SavasOku(int oyuncu)
            => SavasCoz(Bekle("savas", null, JsNumber.Create(oyuncu)));

        static YerelSavas SavasCoz(JsValue v)
        {
            if (v.IsNull()) return null;
            var o = v.AsObject();
            var liste = o.Get("adimlar").AsArray();
            var gecmis = new KayitliHamle[checked((int)liste.Length)];
            for (int i = 0; i < gecmis.Length; i++)
            {
                var a = liste.Get((uint)i).AsArray();
                gecmis[i] = new KayitliHamle(a.Get(0).AsString(), checked((int)a.Get(1).AsNumber()), checked((uint)a.Get(2).AsNumber()));
            }
            var savas = new YerelSavas(checked((int)o.Get("id").AsNumber()), o.Get("kurulum").AsString(), gecmis, o.Get("runes").AsBoolean(), o.Get("mode").AsString());
            if (o.Get("donanim").IsString()) savas.DonanimJson = o.Get("donanim").AsString();
            savas.KulKurdu = o.Get("kulKurdu").IsBoolean() && o.Get("kulKurdu").AsBoolean();
            if(savas.Kip=="stage" && !savas.Muhurlu && o.Get("sefer").IsObject())
            {
                var kart=o.Get("sefer").AsObject();
                savas.SeferKarti=new SeferDonusu(kart.Get("baslik").AsString(),kart.Get("bolge").AsString(),
                    kart.Get("rakip").AsString(),kart.Get("simge").AsString(),gecmis.Length,
                    checked((int)kart.Get("bolgeNo").AsNumber()),kart.Get("bolgeBossu").AsBoolean());
            }
            if(savas.Kip=="live" && o.Get("timer").IsNumber())
                savas.HamleSaniyesi=checked((int)o.Get("timer").AsNumber());
            // Eski savaşlarda kip adı aynı olabilir. Yalnız oda belgesinin kendi komutlarını kullan.
            if(savas.Kip=="coop" && o.Get("oda").IsString())
            {
                savas.Oda=o.Get("oda").AsString();
                savas.EskiOrtak=o.Get("eski").AsBoolean();
                savas.Bitir=o.Get("bitir").AsString();
                savas.HamleSonu=checked((long)o.Get("son").AsNumber());
            }
            return savas;
        }

        internal string Hamle(int savas, int sira, string k, int h) =>
            Cagir("hamle", JsNumber.Create(savas), JsNumber.Create(sira), new JsString(k), JsNumber.Create(h)).AsString();
        internal uint Nonce(string json) => checked((uint)Cagir("nonce", new JsString(json)).AsNumber());

        JsValue Cagir(string ad, params JsValue[] arg) => _motor.Invoke(_k.Get(ad), _k, arg);

        // async köprü işlevini çağırır ve sözü (Promise) çözer: depo bellekte olduğundan iş kuyruğu boşalınca söz yerine gelmiş olur.
        JsValue Bekle(string ad, DunyaOrtami ortam, params JsValue[] arg)
        {
            _saat.Ms = ortam?.Simdi;
            try { return Cagir(ad, arg).UnwrapIfPromise(); }
            finally { _saat.Ms = null; }
        }

        JsValue Ortam(DunyaOrtami o)
        {
            if (o == null) throw new ArgumentNullException("ortam");
            var e = new JsObject(_motor);
            e.Set("now", JsNumber.Create(o.Simdi));
            e.Set("tohum", JsNumber.Create(o.Tohum));
            e.Set("dev", o.Gelistirici ? JsBoolean.True : JsBoolean.False);
            e.Set("bots", o.Botlar ? JsBoolean.True : JsBoolean.False);
            e.Set("kor", o.Kor ? JsBoolean.True : JsBoolean.False);
            e.Set("guard", o.Bekci ? JsBoolean.True : JsBoolean.False);
            e.Set("acct", o.Hesap == null ? JsValue.Undefined : new JsString(o.Hesap));
            return e;
        }

        static DunyaSonucu Sonuc(JsValue v)
        {
            var o = v.AsObject();
            return new DunyaSonucu
            {
                Tamam = TypeConverter.ToBoolean(o.Get("ok")),
                Kod = JsDonusturucu.Metin(o, "code"),
                Mesaj = JsDonusturucu.Metin(o, "message"),
                Json = o.Get("json").AsString(),
                SonucJson = JsDonusturucu.Metin(o, "sonuc"),
                DurumJson = JsDonusturucu.Metin(o, "durum"),
            };
        }

        // Date.now() / new Date(): çağrı süresince env.now; çağrı dışında gerçek saat (kurallar çağrı dışında çalışmaz).
        sealed class SabitSaat : DefaultTimeSystem
        {
            public long? Ms;
            public SabitSaat() : base(TimeZoneInfo.Utc, CultureInfo.InvariantCulture) { }
            public override DateTimeOffset GetUtcNow() => Ms.HasValue ? DateTimeOffset.FromUnixTimeMilliseconds(Ms.Value) : base.GetUtcNow();
        }
    }
}
