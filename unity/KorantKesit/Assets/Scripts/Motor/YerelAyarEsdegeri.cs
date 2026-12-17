// V8 + ICU (Node 22, tarayıcılar) ile aynı sonucu veren, .NET kültür verisinden bağımsız JS eşdeğerleri (DunyaMotoru).
// Neden: Jint bu yerleşiklerde .NET CultureInfo'ya gider. Sonuç .NET'in globalleşme kipine bağlıdır (masaüstü ICU, değişmez kip,
// Unity/IL2CPP'nin kendi kültür tabloları) ve V8'den farklıdır. Ölçülen farklar (değişmez kipte Jint → V8):
//   'IŞIK'.toLocaleLowerCase('tr-TR')  → "işik"  / "ışık"     (bots.js ad dizini, chatfilter.js, memstore.js nameKey, roster.js)
//   'iyi'.toLocaleUpperCase('tr-TR')   → "IYI"   / "İYİ"      (promo.js kod anahtarı)
//   (1234.5).toLocaleString('tr-TR')    → "1,234.5" / "1.234,5" (oyuncuya giden ileti metinleri)
//   ['ice_x','icea'] localeCompare      → ordinal / ICU kök harmanlama ('_' harften önce; küçük harf büyükten önce)
//                                         (bots.js / kitsecici.js beceri sıralaması → yapay rakip kuşamı → savaş sonucu)
//   structuredClone                     → Jint'te yok (world.js coop.join anlık görüntüsü)
// Kapsam (MotorTest [6] bölümü bu kapsamı Node ile karşılaştırır):
//   - toLocaleLowerCase/UpperCase: 'tr'/'az' dilinde Türkçe I/İ kuralları + toLowerCase/toUpperCase; diğer dillerde yalnız
//     toLowerCase/toUpperCase (V8'de 'lt' ve 'el' için ek ICU kuralları var: kapsam dışı, kurallarda kullanılmıyor).
//   - Number#toLocaleString: seçeneksiz çağrıda 'tr' ve varsayılan/'en' için ICU biçimi (en kısa ondalık gösterimden yarımı
//     yukarı yuvarlama, en çok 3 kesir hanesi, 1 hanelik gruplama, NaN, ∞, -0). Başka dil ya da seçenek → Jint'in kendisi.
//   - localeCompare: seçeneksiz çağrıda iki taraf da yazdırılabilir ASCII ise (0x20–0x7E) ICU kök harmanlamanın birebiri
//     Türkçe harf içeren metinlerde kök ve tr için ayrı harf, aksan ve büyük harf ağırlıkları. Diğer yazılar Jint’e gider.
//   - structuredClone: düz veri (nesne, dizi, ilkel, Date, Map, Set, döngüsel başvuru); işlev → DataCloneError benzeri hata.
// Saf C# (UnityEngine yok), netstandard2.1 / C# 9.
using Jint;

namespace Korant.Motor
{
    internal static class YerelAyarEsdegeri
    {
        // ICU kök harmanlamada yazdırılabilir ASCII'nin birincil sırası (Node 22: karakterler localeCompare ile sıralandı).
        // Harflerde küçük ve büyük aynı birincil ağırlığı paylaşır (üçüncül düzeyde küçük önce).
        internal const string AsciiSirasi = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789aAbBcCdDeEfFgGhHiIjJkKlLmMnNoOpPqQrRsStTuUvVwWxXyYzZ";

        const string Kaynak = @"
(() => {
  'use strict';
  const SP = String.prototype, NP = Number.prototype;
  const asilAlt = SP.toLowerCase, asilUst = SP.toUpperCase, asilKarsi = SP.localeCompare, asilSayi = NP.toLocaleString;
  const koy = (o, ad, f) => Object.defineProperty(o, ad, { value: f, writable: true, enumerable: false, configurable: true });
  const dil = l => { if (Array.isArray(l)) l = l[0]; return l === undefined ? '' : String(l).toLowerCase().split(/[-_]/)[0]; };
  const metin = (t, ad) => { if (t === undefined || t === null) throw new TypeError('String.prototype.' + ad + ' called on null or undefined'); return String(t); };

  koy(SP, 'toLocaleLowerCase', function toLocaleLowerCase(locales) {
    let s = metin(this, 'toLocaleLowerCase'); const d = dil(locales);
    if (d === 'tr' || d === 'az') s = s.replace(/İ/g, 'i').replace(/İ/g, 'i').replace(/I/g, 'ı');
    return asilAlt.call(s);
  });
  koy(SP, 'toLocaleUpperCase', function toLocaleUpperCase(locales) {
    let s = metin(this, 'toLocaleUpperCase'); const d = dil(locales);
    if (d === 'tr' || d === 'az') s = s.replace(/i/g, 'İ');
    return asilUst.call(s);
  });

  const SIRA = __SIRA__, BIR = new Int32Array(128).fill(-1), UCUN = new Int32Array(128);
  { let w = 0; for (let i = 0; i < SIRA.length; i++) { const c = SIRA.charCodeAt(i), lo = c >= 97 && c <= 122, up = c >= 65 && c <= 90;
      if (up) { BIR[c] = BIR[c + 32]; UCUN[c] = 1; } else { BIR[c] = w++; UCUN[c] = 0; } } }
  const ascii = s => { for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c < 32 || c > 126) return false; } return true; };
  // Birleşik Türkçe harfler için üç geçiş: önce tüm sözcük, sonra aksan, en son harf boyu.
  function agirliklar(tr) {
    const m = Object.create(null);
    for (let i=32;i<127;i++) m[String.fromCharCode(i)]=[BIR[i]*4,0,UCUN[i]];
    function ek(h,temel,sira,aksan) {
      for(let i=0;i<h.length;i++) m[h[i]]=[BIR[temel.charCodeAt(0)]*4+sira,aksan,i];
    }
    ek('âÂ','a',0,1); ek('ûÛ','u',0,1);
    ek('çÇ','c',tr?1:0,1); ek('ğĞ','g',tr?1:0,1);
    ek('öÖ','o',tr?1:0,1); ek('şŞ','s',tr?1:0,1); ek('üÜ','u',tr?1:0,2);
    if(tr) {
      ek('ıI','i',-1,0); ek('iİ','i',0,0);
      m.Î=[BIR[105]*4-1,1,1]; m.î=[BIR[105]*4,1,0];
    } else {
      ek('ı','i',1,0); ek('îÎ','i',0,1); m.İ=[BIR[105]*4,2,1];
    }
    return m;
  }
  const kokAgirlik=agirliklar(false), trAgirlik=agirliklar(true);
  koy(SP, 'localeCompare', function localeCompare(that, locales, options) {
    const a = metin(this, 'localeCompare'), b = String(that);
    const tr=typeof locales==='string' && /^tr(-tr)?$/i.test(locales);
    if ((locales !== undefined && !tr) || options !== undefined) return asilKarsi.call(a,b,locales,options);
    if (tr || !ascii(a) || !ascii(b)) {
      const m=tr?trAgirlik:kokAgirlik;
      for(const s of [a,b]) for(let i=0;i<s.length;i++) if(!m[s[i]]) return asilKarsi.call(a,b,locales,options);
      for(let j=0;j<3;j++) {
        for(let i=0;i<Math.min(a.length,b.length);i++){
          const x=m[a[i]][j],y=m[b[i]][j];
          if(x!==y) return x<y?-1:1;
        }
        if(a.length!==b.length) return a.length<b.length?-1:1;
      }
      return 0;
    }
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) { const x = BIR[a.charCodeAt(i)], y = BIR[b.charCodeAt(i)]; if (x !== y) return x < y ? -1 : 1; }
    if (a.length !== b.length) return a.length < b.length ? -1 : 1;
    for (let i = 0; i < n; i++) { const x = UCUN[a.charCodeAt(i)], y = UCUN[b.charCodeAt(i)]; if (x !== y) return x < y ? -1 : 1; }
    return 0;
  });

  koy(NP, 'toLocaleString', function toLocaleString(locales, options) {
    const x = typeof this === 'number' ? this : (this instanceof Number ? this.valueOf() : NaN);
    if (typeof this !== 'number' && !(this instanceof Number)) return asilSayi.call(this, locales, options); // TypeError'ı Jint versin
    const d = dil(locales);
    let g, k;
    if (options !== undefined) return asilSayi.call(this, locales, options);
    if (d === 'tr') { g = '.'; k = ','; } else if (d === '' || d === 'en') { g = ','; k = '.'; } else return asilSayi.call(this, locales, options);
    if (x !== x) return 'NaN';
    const eksi = x < 0 || Object.is(x, -0) ? '-' : '';
    if (x === Infinity || x === -Infinity) return eksi + '∞';
    // ICU: sayı önce en kısa ondalık gösterime çevrilir (V8 ile aynı: String(x)), sonra 3 kesir hanesine yarımı yukarı yuvarlanır
    let s = String(Math.abs(x)), us = 0; const e = s.indexOf('e');
    if (e >= 0) { us = Number(s.slice(e + 1)); s = s.slice(0, e); }
    const nokta = s.indexOf('.'); let hane = nokta < 0 ? s : s.slice(0, nokta) + s.slice(nokta + 1);
    us += 3 - (nokta < 0 ? 0 : s.length - nokta - 1); // değer × 1000 = hane × 10^us
    let tam;
    if (us >= 0) tam = BigInt(hane + '0'.repeat(us));
    else { const kes = hane.length + us; tam = kes > 0 ? BigInt(hane.slice(0, kes)) : 0n; if (kes >= 0 && kes < hane.length && hane.charCodeAt(kes) >= 53) tam += 1n; }
    let t = tam.toString(); if (t.length < 4) t = '0'.repeat(4 - t.length) + t;
    const ip = t.slice(0, -3), kp = t.slice(-3).replace(/0+$/, '');
    let grup = ''; for (let i = ip.length; i > 0; i -= 3) grup = ip.slice(Math.max(0, i - 3), i) + (grup ? g + grup : '');
    return eksi + grup + (kp ? k + kp : '');
  });

  if (typeof globalThis.structuredClone !== 'function') {
    const kopya = (v, gor) => {
      if (v === null || typeof v !== 'object') { if (typeof v === 'function' || typeof v === 'symbol') throw new TypeError('DataCloneError: ' + String(v) + ' could not be cloned.'); return v; }
      if (gor.has(v)) return gor.get(v);
      let o;
      if (Array.isArray(v)) { o = new Array(v.length); gor.set(v, o); for (const k of Object.keys(v)) o[k] = kopya(v[k], gor); return o; }
      if (v instanceof Date) { o = new Date(v.getTime()); gor.set(v, o); return o; }
      if (v instanceof Map) { o = new Map(); gor.set(v, o); for (const [a, b] of v) o.set(kopya(a, gor), kopya(b, gor)); return o; }
      if (v instanceof Set) { o = new Set(); gor.set(v, o); for (const a of v) o.add(kopya(a, gor)); return o; }
      if (v instanceof Boolean || v instanceof Number || v instanceof String) return Object(v.valueOf());
      o = {}; gor.set(v, o); for (const k of Object.keys(v)) o[k] = kopya(v[k], gor); return o;
    };
    koy(globalThis, 'structuredClone', function structuredClone(v) { return kopya(v, new Map()); });
  }
})();
";

        public static void Kur(Engine motor)
        {
            motor.Execute(Kaynak.Replace("__SIRA__", JsDizgisi(AsciiSirasi)));
        }

        static string JsDizgisi(string s) => "'" + s.Replace("\\", "\\\\").Replace("'", "\\'") + "'";
    }
}
