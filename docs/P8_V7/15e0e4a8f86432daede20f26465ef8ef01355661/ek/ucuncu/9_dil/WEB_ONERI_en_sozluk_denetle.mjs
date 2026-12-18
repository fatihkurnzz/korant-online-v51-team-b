// WEB ÖNERİ ARACI (uygulanmaz, web deposuna eklenmez): oyun-son/js/i18n/en-ui.js ve en-content.js sözlüklerinin
// biçim bütünlüğü. SALT OKUNUR. Var olan web taramalarının (test/dil/en_kaynak.mjs: kaynakta çevrilmemiş parça,
// test/icerik/en_anahtar.mjs: bayat anahtar) kapsamadığı yalnız şunları denetler:
//   1. Yer tutucu kümesi: anahtardaki {ad}/{0} kümesi = değerdeki küme (her "|" çoğul parçasında ayrı ayrı); %s/%d.
//   2. Çoğul: değerde "|" varsa tam 2 parça; anahtarda "|" varsa değerde de aynı sayıda parça.
//   3. HTML etiketleri ve &varlık; çokluk kümesi anahtar = değer.
//   4. Aynı nesnede yinelenen anahtar (import bunu gizler: son değer kazanır).
//   5. Boş değer, baş/son boşluk farkı, değerde "${" kalıntısı, mojibake (Ã· Ä· Å· â€ U+FFFD).
//   6. Değerde Türkçe harf (korunan adlar çıkarıldıktan sonra): çevrilmemiş/yarım değer adayı (rapor).
// Kullanım: node WEB_ONERI_en_sozluk_denetle.mjs <oyun-son> [--json rapor.json]
// Çıkış: 0 temiz · 1 biçim hatası (1–5) · 2 yalnız rapor adayları (6).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const arg = process.argv.slice(2), R = resolve(arg.find(a => !a.startsWith('--') && arg[arg.indexOf(a) - 1] !== '--json') || 'oyun-son');
const JSON_OUT = arg.includes('--json') ? arg[arg.indexOf('--json') + 1] : null;
const KORUNAN = ['Akçe', 'Yakut', 'Başbuğu', 'Başbuğ', 'Otağı', 'Otağ', 'Elentha', 'Kragmir', 'Vahran', 'Demirdiş', 'Tepegöz', 'Türkçe',
  'Dağ Salonları', 'Ak Kuleleri', 'Ak Kuleler', 'Yerkıran', 'Ovası', 'Kül Geçidi', 'Kızıl Bahar Meydanı', 'Sisli Çukur', 'Yalın', 'Onbaşı',
  'Çavuş', 'Yüzbaşı', 'Binbaşı', 'Şaman Yashka', 'Ugrath', 'Volgar', 'Edran', 'Marven', 'Yashka', 'Korant', 'Ares', 'Kağan', 'Hatun']; // test/dil/en_kaynak.mjs ile aynı
const AD = new RegExp(KORUNAN.sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gu');
const yt = s => [...s.matchAll(/\{(\w+)\}|%[sd]/g)].map(m => m[0]).sort().join(',');
const etiket = s => [...s.matchAll(/<\/?[a-zA-Z][^>]*>|&[a-z]+;|&#\d+;/g)].map(m => m[0].replace(/\s.*>$/, '>')).sort().join('');
const MOJI = /Ã[\u0080-\u00bf§¶¼]|Ä[±°Ÿ\u009f]|Å[Ÿž\u009f]|â€|\uFFFD/u;
const hata = [], rapor = [], ozet = {};

// Yinelenen anahtar: dosya metni karakter karakter taranır (dizgi/yorum/iç içe nesne derinliği izlenir); bir satırdaki
// birden çok 'anahtar': çifti ve iç içe nesneler (EN_CTX) ayrı kapsamlarda sayılır.
function yinelenen(dosya) {
  const t = readFileSync(dosya, 'utf8'), ad = dosya.split('/').slice(-1)[0];
  const satir = p => { let n = 1; for (let i = 0; i < p; i++) if (t.charCodeAt(i) === 10) n++; return n; };
  const yigin = []; let nesne = null, i = 0;
  while (i < t.length) {
    const c = t[i];
    if (c === '/' && t[i + 1] === '/') { while (i < t.length && t[i] !== '\n') i++; continue; }
    if (c === '/' && t[i + 1] === '*') { i = t.indexOf('*/', i + 2) + 2; continue; }
    if (c === "'" || c === '"' || c === '`') {
      const bas = i; i++; let deger = '';
      while (i < t.length && t[i] !== c) { if (t[i] === '\\') { deger += t[i + 1]; i += 2; } else deger += t[i++]; }
      i++;
      let j = i; while (/\s/.test(t[j] || '')) j++;
      if (t[j] === ':' && yigin.length && c !== '`') {
        const gor = yigin[yigin.length - 1];
        if (gor.has(deger)) hata.push(`${ad}:${satir(bas)} ${nesne} yinelenen anahtar (ilk ${gor.get(deger)}): ${deger.slice(0, 80)}`);
        else gor.set(deger, satir(bas));
      }
      continue;
    }
    if (c === '{') { if (!yigin.length) { const m = /export const (\w+)\s*=\s*$/.exec(t.slice(Math.max(0, i - 80), i)); nesne = m ? m[1] : '?'; } yigin.push(new Map()); }
    else if (c === '}') yigin.pop();
    i++;
  }
}
for (const f of ['en-ui.js', 'en-content.js']) {
  const yol = join(R, 'js', 'i18n', f);
  yinelenen(yol);
  const M = await import(pathToFileURL(yol).href);
  for (const [ad, T] of Object.entries(M)) {
    if (!T || typeof T !== 'object') continue;
    let n = 0;
    const gez = (k, v, yolAd) => {
      if (v && typeof v === 'object') { for (const [a, b] of Object.entries(v)) gez(a, b, yolAd + '.' + k); return; }
      if (typeof v !== 'string') return;
      n++;
      const yer = `${f} ${yolAd}["${k.slice(0, 70)}"]`;
      if (ad === 'EN_CODES') { if (!v.trim()) hata.push(yer + ' boş değer'); return; } // anahtar hata kodudur
      if (!v.trim()) { hata.push(yer + ' boş değer'); return; }
      if (v.includes('${')) hata.push(yer + ' değerde ${ kalıntısı: ' + v.slice(0, 80));
      if (MOJI.test(v) || MOJI.test(k)) hata.push(yer + ' mojibake: ' + v.slice(0, 80));
      const kp = k.split('|'), vp = v.split('|');
      if (vp.length > 2) hata.push(yer + ` değerde ${vp.length} çoğul parçası: ${v.slice(0, 80)}`);
      if (kp.length > 1 && kp.length !== vp.length) hata.push(yer + ` anahtar ${kp.length} / değer ${vp.length} çoğul parçası`);
      // Çoğul değer ("bir|birçok") anahtarda çoğulsuzsa: her parça anahtar kümesinin alt kümesi, birleşimi anahtar kümesi.
      const kume = x => new Set(yt(x).split(',').filter(Boolean));
      if (kp.length === 1 && vp.length === 2) {
        const K = kume(k), A = kume(vp[0]), B = kume(vp[1]), U = new Set([...A, ...B]);
        if ([...A, ...B].some(x => !K.has(x)) || U.size !== K.size) hata.push(yer + ` yer tutucu farkı (çoğul): anahtar [${yt(k)}] değer [${yt(vp[0])} | ${yt(vp[1])}] → ${v.slice(0, 80)}`);
      } else vp.forEach((x, i) => { const kk = kp[Math.min(i, kp.length - 1)]; if (yt(x) !== yt(kk)) hata.push(yer + ` yer tutucu farkı: anahtar [${yt(kk)}] değer [${yt(x)}] → ${x.slice(0, 80)}`); });
      if (etiket(k) !== etiket(v)) hata.push(yer + ` HTML etiketi/varlık farkı: [${etiket(k)}] ≠ [${etiket(v)}]`);
      if (/^\s|\s$/.test(k) !== /^\s|\s$/.test(v) && (/^\s/.test(k) !== /^\s/.test(v) || /\s$/.test(k) !== /\s$/.test(v)))
        rapor.push(yer + ' baş/son boşluk farkı (parça birleşiminde bitişme olabilir)');
      if (/[çğıöşüÇĞİÖŞÜ]/.test(v.replace(AD, '')) && v !== k) rapor.push(yer + ' değerde Türkçe harf (korunan ad dışı): ' + v.slice(0, 90));
      if (v === k && /[çğıöşüÇĞİÖŞÜ]/.test(k.replace(AD, ''))) rapor.push(yer + ' değer = Türkçe anahtar (çevrilmemiş): ' + k.slice(0, 90));
    };
    for (const [k, v] of Object.entries(T)) gez(k, v, ad);
    ozet[f + ' ' + ad] = n;
  }
}
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ kok: R, ozet, hata, rapor }, null, 1) + '\n');
for (const h of hata) console.log('HATA', h);
for (const r of rapor.slice(0, 60)) console.log('RAPOR', r);
if (rapor.length > 60) console.log(`… ${rapor.length - 60} rapor satırı daha (--json)`);
console.log(JSON.stringify({ ozet, hata: hata.length, rapor: rapor.length }));
process.exit(hata.length ? 1 : rapor.length ? 2 : 0);
