// V8/ICU uyum derlemi: yerel ayara bağlı yerleşikler ve karşılaştırıcılı sıralama. Aynı betik Node'da (V8 + ICU) ve Jint'te
// (DunyaMotoru'nun YerelAyarEsdegeri + V8Siralama eşdeğerleriyle) çalıştırılır, MotorTest [6] iki çıktıyı öğe öğe karşılaştırır.
// Yalnız dil düzeyi JS (Node'a özgü bir şey yok).
// Dönüş: { ad: [sonuç metinleri] } — her bölüm ayrı sayılır. 'bilgi_' ile başlayan bölümler kapsam dışıdır (yalnız bilgi).
// Jint'in varsayılan kural sırasını Node'un ortamdan bağımsız ICU karşılığıyla kıyasla.
// Oyuncuya görünen Türkçe metinler her iki motorda da açık tr-TR etiketiyle sınanır.
function uyumDerlemi(kok = (a,b) => a.localeCompare(b)) {
  const R = {};
  const rng = (a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20261214);
  // 1) Tek karakter: BMP'nin tamamı (vekil yarımlar hariç) — sohbet süzgeci rastgele kullanıcı metnini küçültür
  const L = /\p{L}/u, kar = [];
  for (let cp = 0; cp <= 0xFFFF; cp++) {
    if (cp >= 0xD800 && cp <= 0xDFFF) continue;
    const c = String.fromCharCode(cp);
    kar.push([c.toLowerCase(), c.toUpperCase(), c.toLocaleLowerCase('tr-TR'), c.toLocaleUpperCase('tr-TR'), c.toLocaleLowerCase('en-US'), L.test(c) ? 1 : 0].join('\u0001'));
  }
  R.karakter = kar;
  // 2) Bağlamlı metinler (Türkçe I/İ, birleşik nokta, son sigma, açılan harfler)
  const metinler = ['IŞIK', 'Işıkhan', 'İSTANBUL', 'ıi Iİ', 'İstanbul', 'i̇', 'İ̇', 'ΟΔΟΣ ΟΔΟΣ.', 'ΣΑΣ', 'Σ', 'aΣ b', 'Straße', 'ﬁne', 'ŉ', 'ǰ', 'ΐ', 'Ǆǅǆ', 'yiğit kodu', 'DEMİRTAŞ', 'Kurtuluş', 'ÇĞÖŞÜ çğöşü', 'Iİıi'.repeat(5), '', '𐐀𐐨'];
  R.metin = metinler.flatMap(s => [s.toLowerCase(), s.toUpperCase(), s.toLocaleLowerCase('tr-TR'), s.toLocaleUpperCase('tr-TR'), s.toLocaleLowerCase('tr'), s.toLocaleUpperCase('az'), s.toLocaleUpperCase('en-US')]);
  // 3) Sayılar: Number#toLocaleString('tr-TR' | 'tr' | 'en-US') — kenar değerler + rastgele
  const xs = [0, -0, 1, -1, 0.5, 0.0005, 0.0004999, 0.0015, 0.0025, 1.0005, 1.0015, 2.5, 999.9995, 999.9994, 1234.5, 1234.5678, 12345678.9,
    1e15, 1e16, 123456789012345680000, 1e21, 1.5e21, 1e-7, 1e-4, 5e-324, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER, -Number.MAX_SAFE_INTEGER,
    Number.MAX_VALUE, Number.MIN_VALUE, 0.1 + 0.2, 1 / 3, 2 / 3, -1234.5, -0.0001, 1e300, 9.995, 0.9995, 0.9994999];
  for (let i = 0; i < 4000; i++) {
    const u = rng(), k = Math.floor(rng() * 17), s = rng() < 0.3 ? -1 : 1;
    xs.push(s * Math.round(u * 10 ** k));
    xs.push(s * u * 10 ** (k - 4));
    xs.push(s * Math.round(u * 10 ** k) / 10 ** Math.floor(rng() * 6));
    xs.push(s * (Math.floor(u * 1e6) + 0.5) / 1000);
  }
  R.sayi = xs.flatMap(x => [x.toLocaleString('tr-TR'), x.toLocaleString('tr'), x.toLocaleString('en-US')]);
  // 4) localeCompare: yazdırılabilir ASCII (kurallarda karşılaştırılan kimlikler beceri/öğe/belge kimlikleri: ASCII)
  const A = ' _-,;:!?.\'"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', Az = 'aAbB_-1zZ.';
  const rs = (abc, n) => { let s = ''; for (let i = 0; i < n; i++) s += abc[Math.floor(rng() * abc.length)]; return s; };
  const cift = [];
  for (let i = 0; i < 20000; i++) { const abc = i % 2 ? A : Az, a = rs(abc, Math.floor(rng() * 7)); cift.push([a, rng() < 0.3 ? a : rng() < 0.5 ? a.slice(0, -1) + rs(abc, 1) : rs(abc, Math.floor(rng() * 7))]); }
  for (let i = 0; i < 0x5F; i++) for (let j = 0; j < 0x5F; j++) cift.push([String.fromCharCode(32 + i), String.fromCharCode(32 + j)]);
  R.karsilastir = cift.map(([a, b]) => String(Math.sign(kok(a,b))));
  R.trAscii = cift.map(([a,b]) => String(Math.sign(a.localeCompare(b,'tr-TR'))));
  const kimlik = ['ice_lance', 'icea', 'ice-x', 'Ice', 'ice', 'fire2', 'fire10', 'w:sword:1', 'w:sword_2', 'a:helm', 'A:helm', 'coop_12', 'coop12', '12', '2'];
  kimlik.push('I','i','I_1','i_1');
  R.kimlikSirasi = [kimlik.slice().sort(kok).join('|'), kimlik.slice().reverse().sort((a, b) => kok(b,a)).join('|')];
  // 5) structuredClone (world.js coop.join anlık görüntüsü): yapı, döngü, Date/Map/Set, işlev hatası
  const o = { a: 1, b: [1, { c: 'x' }, null], d: new Date(1765706400000), m: new Map([['k', { v: 1 }]]), s: new Set([1, 'iki']), u: undefined, n: -0 };
  o.kendi = o; o.b.push(o.b);
  const k = structuredClone(o);
  R.klon = [k !== o, k.kendi === k, k.b[3] === k.b, k.b[1] !== o.b[1], k.b[1].c, k.d instanceof Date && k.d.getTime(), k.m instanceof Map && k.m.get('k').v,
    k.m.get('k') !== o.m.get('k'), k.s instanceof Set && [...k.s].join(','), 'u' in k, Object.is(k.n, -0), JSON.stringify(structuredClone({ x: [1, 2, { y: 'z' }] })),
    (() => { try { structuredClone({ f() {} }); return 'atmadı'; } catch (e) { return 'attı'; } })()].map(String);
  // 6) Karşılaştırıcılı sıralama: karşılaştırıcının her çağrısı (argümanlarıyla) ve sonuç V8 ile aynı olmalı. Tutarsız
  //    (rastgele) karşılaştırıcı: pvpops.js botInBand. Uzunluklar TimSort'un bütün yollarını (ikili ekleme, koşular, dörtnala
  //    birleştirme, MergeLow/MergeHigh) çalıştırır.
  const iz = [];
  const sirala = (a, f, ad) => { const log = []; let r; try { r = a.sort((x, y) => { const v = f(x, y); log.push(x + '~' + y + '=' + v); return v; }); } catch (e) { r = ['hata', e.name]; }
    iz.push(ad + ' ' + log.length + ' ' + JSON.stringify(r) + ' ' + log.join(' ')); };
  for (const n of [0, 1, 2, 3, 9, 10, 31, 32, 33, 63, 64, 65, 100, 127, 128, 200, 257, 500, 1000, 2500]) {
    const sayilar = Array.from({ length: n }, () => Math.floor(rng() * n * 2));
    sirala(sayilar.slice(), (a, b) => a - b, 'artan' + n);
    sirala(sayilar.slice(), () => rng() - 0.5, 'rastgele' + n);
    sirala(sayilar.slice(), (a, b) => (a % 7) - (b % 7), 'kararli' + n);
    // kısmen sıralı (uzun koşular + ters koşular → dörtnala)
    const kosu = []; for (let i = 0; i < n; i++) kosu.push(i % 97 < 60 ? i : n - i);
    sirala(kosu, (a, b) => a - b, 'kosu' + n);
    sirala(Array.from({ length: n }, (_, i) => (i * 7919) % (n + 1)), (a, b) => (a < b ? -1 : a > b ? 1 : 0), 'karisik' + n);
    sirala(sayilar.slice(), (a, b) => (rng() < 0.1 ? NaN : b - a), 'nan' + n);
  }
  const bos = [3, , 1, undefined, 2, , 0]; sirala(bos, (a, b) => a - b, 'bosluk');
  iz.push(JSON.stringify(Object.keys(bos)) + ' ' + bos.length);
  const Q_GRID = [0.5, 0.3, 0.7, 0.15, 0.85, 0.05, 1, 0.42, 0.6];
  for (let i = 0; i < 50; i++) iz.push([...Q_GRID].sort(() => rng() - 0.5).join(','));
  iz.push(String([5, 1, 4].toSorted((a, b) => b - a)), String([5, 1, 4]), (() => { try { [1, 2].sort(1); return 'atmadı'; } catch (e) { return e.name; } })());
  R.siralama = iz;
  // Türkçe harflerle kök ve Türkçe sıralama
  const tr = 'aâbcçdefgğhıiîjklmnoöprsştuûüvyzAÂBCÇDEFGĞHIİÎJKLMNOÖPRSŞTUÛÜVYZ';
  R.trKarsilastir = [];
  R.trSozluk = [];
  const kelimeler=[...tr,'İzci','Işık','Irmak','ışık','İksir','İZCİ','Örs','çay','Çelik','Cenk','Üzüm','Usta','Kül','Kule','Şaman','Şövalye'];
  for(const x of kelimeler) for(const y of kelimeler) R.trSozluk.push(String(Math.sign(x.localeCompare(y,'tr-TR'))));
  for (let i = 0; i < 2000; i++) { const a = rs(tr, 1 + Math.floor(rng() * 4)), b = rs(tr, 1 + Math.floor(rng() * 4)); R.trKarsilastir.push(String(Math.sign(kok(a,b)))); }
  return R;
}
