// EN kaynak dizgi taraması (İÇERİK KAPANIŞI, 1 Ara 2026): oyun-son/js ve oyun-son/shared içindeki Türkçe harfli dizgi
// sabitlerini (şablonlarda ${…} → {0},{1}…; HTML etiketleri arasındaki parçalar ve title/aria-label/placeholder değerleri)
// EN sözlüğünden (i18n/en-ui.js + en-content.js + adlar-tr.js'in geç eklediği eşya/yetenek adları) geçirir.
// Korunan adlar (KORUNAN) çıkarıldıktan sonra hâlâ Türkçe harf taşıyan parça "kalan"dır.
// Kalan parça, test/dil/EN_KAPSAM_DISI.json'daki dosya ya da dizgi gerekçelerinden birine uymuyorsa test başarısız olur.
// Kullanım: node test/dil/en_kaynak.mjs [oyun-son] [--json çıktı.json] [--hepsi] [--yarim]
// --yarim (yalnız rapor, sonucu değiştirmez): Türkçe harfsiz kalıntı arar: EN çıktısında kaynakla ortak olup EN sözlüğün hiçbir
//   değerinde geçmeyen sözcük ("Liste, requests and online" gibi yarım çeviriler; 2 Ara 2026 İngilizce tamamlama).
// Sınır: kaba bir statik taramadır (ekranın kendisi değildir); koşullu HTML parçaları ayrı metin düğümüne düşebilir.
// Ekran doğrulaması test/tarayici/dil.js ve dil_gec.js ile yapılır.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const arg = process.argv.slice(2), R = resolve(arg.find(a => !a.startsWith('--') && arg[arg.indexOf(a) - 1] !== '--json') || 'oyun-son');
const JSON_OUT = arg.includes('--json') ? arg[arg.indexOf('--json') + 1] : null, HEPSI = arg.includes('--hepsi'), YARIM = arg.includes('--yarim');
const BURADA = dirname(fileURLToPath(import.meta.url));

// Korunan terimler (docs/fable/ICERIK_KAPANIS.md §2; test/dil/suz.py ile aynı kural): EN'de de Türkçe yazılır.
export const KORUNAN = ['Akçe', 'Yakut', 'Başbuğu', 'Başbuğ', 'Otağı', 'Otağ', 'Elentha', 'Kragmir', 'Vahran', 'Demirdiş', 'Tepegöz', 'Türkçe',
  'Dağ Salonları', 'Ak Kuleleri', 'Ak Kuleler', 'Yerkıran', 'Ovası', 'Kül Geçidi', 'Kızıl Bahar Meydanı', 'Sisli Çukur', 'Yalın', 'Onbaşı',
  'Çavuş', 'Yüzbaşı', 'Binbaşı', 'Şaman Yashka', 'Ugrath', 'Volgar', 'Edran', 'Marven', 'Yashka', 'Korant', 'Ares', 'Kağan', 'Hatun'];
const AD = new RegExp(KORUNAN.sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gu');
const TRH = /[çğıöşüÇĞİÖŞÜ]/;
// Türkçe harfi olmayan Türkçe sözcükler de kalıntıdır ("Seviye ve Statlar", "Pazara koy"): sık bağlaç/terim listesi
const TRS = /(^|[^\p{L}_-])(ve|ile|bir|daha|veya|gibi|kadar|sonra|yok|olur|yani|ama|en çok|seviye|seviyede|akçe|savaş|tur|dalga|hak|puan|dakika|dakikada|saat|saatte|kez|kat|raunt|kademe|pazar|pazara|koy)(?=$|[^\p{L}_-])/iu;

const KACIS = { n: '\n', t: '\t', r: '' };
// ---------- küçük JS sözcük çözümleyici: dizgi, şablon (iç içe), yorum, düzenli ifade ----------
function dizgiler(src) {
  const out = []; let i = 0, prev = '';
  const regexOnce = () => !prev || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /\b(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(prev);
  const line = p => src.slice(0, p).split('\n').length;
  function sablon(start) { // src[start] === '`'
    let j = start + 1, txt = '', n = 0; const parcalar = [];
    while (j < src.length && src[j] !== '`') {
      if (src[j] === '\\') { txt += KACIS[src[j + 1]] ?? src[j + 1]; j += 2; continue; }
      if (src[j] === '$' && src[j + 1] === '{') {
        let d = 1, k = j + 2; const ic0 = k;
        while (k < src.length && d > 0) {
          const c = src[k];
          if (c === '`') { k = sablon(k); continue; }
          if (c === "'" || c === '"') { k = duz(k); continue; }
          if (c === '{') d++; else if (c === '}') d--;
          k++;
        }
        tara(src.slice(ic0, k - 1), ic0); // ifadenin içindeki dizgiler ayrıca
        txt += `{${n++}}`; j = k; continue;
      }
      txt += src[j]; j++;
    }
    out.push({ t: txt, sablon: true, satir: line(start) });
    return j + 1;
  }
  function duz(start) { const q = src[start]; let j = start + 1, txt = ''; while (j < src.length && src[j] !== q && src[j] !== '\n') { if (src[j] === '\\') { txt += KACIS[src[j + 1]] ?? src[j + 1]; j += 2; continue; } txt += src[j++]; } out.push({ t: txt, satir: line(start) }); return j + 1; }
  function tara(s, base) { // iç ifadeler için özyineli çağrı: ayrı bir çözümleyici
    const alt = dizgiler(s); for (const x of alt) out.push({ ...x, satir: line(base) + x.satir - 1 });
  }
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); i = i < 0 ? src.length : i + 2; continue; }
    if (c === "'" || c === '"') { i = duz(i); prev = 'x'; continue; }
    if (c === '`') { i = sablon(i); prev = 'x'; continue; }
    if (c === '/' && regexOnce()) { let j = i + 1, sinif = false; while (j < src.length && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') sinif = true; else if (src[j] === ']') sinif = false; else if (src[j] === '/' && !sinif) break; j++; } i = j + 1; while (/[a-z]/.test(src[i] || '')) i++; prev = 'x'; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (/[\w$]/.test(c)) { let j = i; while (j < src.length && /[\w$]/.test(src[j])) j++; prev = src.slice(i, j); i = j; continue; }
    prev = c; i++;
  }
  return out;
}

// Parça: HTML etiketleri arası metin + title/aria-label/placeholder değerleri
// Rehber ara başlıkları sözlükte '# ' önekiyle anahtardır (ui-rehber.js tr('# …') çevirir): bu parçalar önekle de denenir.
const BASLIK = new Set();
function parcala(d) {
  const t = d.t, P = [];
  const ek = s => { s = s.replace(/\s+/g, ' ').trim(); const b = /^# /.test(s); s = s.replace(/^# /, ''); // Rehber: '# ' ara başlık öneki ekrana yazılmaz
    if (s && (TRH.test(s) || TRS.test(s)) && s.length < 400) { P.push(s); if (b) BASLIK.add(s); } };
  if (d.sablon || /<[a-z/][^>]*>/i.test(t)) {
    for (const m of t.matchAll(/\b(?:title|aria-label|placeholder|alt)="([^"]*)"/g)) ek(m[1]);
    for (const p of t.split(/<[^>]*>/)) ek(p);
  } else ek(t);
  return P;
}

// Kod gürültüsü: dizgi değil program parçası (çözümleyicinin yanıldığı yerler) ya da veri anahtarı
const KOD = /=>|===|!==|\?\.|\)\s*\?|\bfunction\b|\breturn\b|\bconst\b|\.join\(|\.map\(|&&|\|\||^[\w$.]+\($|^[\w-]+\.(js|css|webp|png|mp3|ogg)$/u;

// Yalnız KAYNAK modüller: js/pk-*.js tarayıcı paketleri tools/paket/paketle.mjs ile kaynaktan üretilir (aynı dizgiler ikinci kez,
// kaynak dosya yolu olmadan sayılır ve dosya gerekçesi eşlemesini bozar); tazelikleri test/statik/paket_taze.mjs ile denetlenir.
const dosyalar = d => readdirSync(join(R, d)).filter(f => f.endsWith('.js') && !/^pk-/.test(f) && !f.endsWith('-png.js') && !/-veri\.js$/.test(f)).map(f => `${d}/${f}`);
const KD = JSON.parse(readFileSync(join(BURADA, 'EN_KAPSAM_DISI.json'), 'utf8'));
const I = await import(pathToFileURL(join(R, 'js/i18n.js')).href);
await I.loadDict('en');
try { await import(pathToFileURL(join(R, 'js/adlar-tr.js')).href); } catch (e) { console.error('adlar-tr yüklenemedi:', e.message); }
I.forceLang('en');
const ornek = s => s.replace(/\{\d+\}/g, '5');
// Sözlük anahtarları: şablon parametresi kaynakta sabit bir değerle yazılmış olabilir ("65. seviyeye" ↔ "{1}. seviyeye") ya da
// anahtar sondaki simgeyi de taşıyabilir ("Bölgelere git ›"): parça, parametreleri joker sayılarak anahtarlarla da eşlenir.
// Joker yalnız {n} ya da sayı/işaret benzeri kısa bir değerle eşleşir (ad gibi serbest metin eşleşmez; aksi hâlde '{0} X' her 'Y X' anahtarını tutar).
const SOZ = [];
// EN_CODES sözlük DEĞİLDİR (yalnız sunucu hata kodu → ileti; i18n.js D.codes): anahtarları çeviri anahtarı sayılmaz. Oraya yanlışlıkla
// yazılmış arayüz dizgesi (kod biçiminde olmayan anahtar) hiç çevrilmez; eskiden burada sözlük anahtarı sayılıp sahte yeşil veriyordu.
const KOD_DISI = [];
for (const f of ['en-ui.js', 'en-content.js']) { const M = await import(pathToFileURL(join(R, 'js/i18n', f)).href); for (const [ad, T] of Object.entries(M)) if (T && typeof T === 'object') {
  if (ad === 'EN_CODES') { for (const k of Object.keys(T)) if (!/^[a-z0-9*-]+$/.test(k)) KOD_DISI.push(k); continue; }
  for (const k of Object.keys(T)) SOZ.push(k.replace(/\s+/g, ' ').trim()); } }
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const anahtarVar = p => { const re = new RegExp('^[·•›»\\s]*' + p.split(/\{\d+\}/).map(esc).join('(?:\\{\\d+\\}|[\\d.,%+×/:\\s−-]{0,12})') + '\\s?[›‹»«→…:!?.·]*$'); return SOZ.some(k => re.test(k)); };
const kalanMi = s => { let o = I.tr(ornek(s)); if (BASLIK.has(s) && o === ornek(s)) o = String(I.tr('# ' + ornek(s))).replace(/^# /, ''); const g = String(o).replace(AD, ''); if (!TRH.test(g) && !TRS.test(g)) return null; return anahtarVar(s) ? null : o; };

const kayit = new Map(); // parça → { yer: [], o }
const TUM = []; // --yarim için: [parça, yer]
let toplam = 0;
for (const f of [...dosyalar('js'), ...dosyalar('shared')]) {
  if (f.startsWith('js/i18n')) continue;
  const src = readFileSync(join(R, f), 'utf8');
  for (const d of dizgiler(src)) for (const p of parcala(d)) {
    toplam++;
    if (KOD.test(p)) continue;
    if (YARIM) TUM.push([p, `${f}:${d.satir}`]);
    const o = kalanMi(p); if (o === null) continue;
    const k = kayit.get(p) || kayit.set(p, { yer: [], o }).get(p); k.yer.push(`${f}:${d.satir}`);
  }
}
// Sınıflama: dizgi gerekçesi > dosya gerekçesi > kalan
const dosyaNeden = f => KD.dosya[f] || null;
const sonuc = { toplamParca: toplam, kalanParca: kayit.size, kapsamDisi: {}, cevrilmemis: [] };
for (const [p, k] of kayit) {
  const n = KD.dizgi[p] || (k.yer.every(y => dosyaNeden(y.split(':')[0])) ? dosyaNeden(k.yer[0].split(':')[0]) : null);
  if (n) { (sonuc.kapsamDisi[n] ||= []).push(p); continue; }
  sonuc.cevrilmemis.push({ p, yer: k.yer.slice(0, 3), en: k.o });
}
// O1: Türkçe sayı eki dizilerinin (DAT/LOC: "+6'ya", "+5'te") dil denetimi olmadan doğrudan şablonlara gömülmesi EN'de Türkçe ek sızdırır
for (const f of dosyalar('js')) {
  if (f.startsWith('js/i18n')) continue;
  const src = readFileSync(join(R, f), 'utf8');
  for (const m of src.matchAll(/\$\{\s*(DAT|LOC)\s*\[[^\]]+\]\s*\}/g)) {
    const satir = src.slice(0, m.index).split('\n').length;
    sonuc.cevrilmemis.push({ p: m[0], yer: [`${f}:${satir}`], en: 'Türkçe ek dizisi (DAT/LOC) dil koruması olmadan şablonda kullanılmış' });
  }
}
for (const k of KOD_DISI) sonuc.cevrilmemis.push({ p: k, yer: ['js/i18n/en-ui.js:EN_CODES'], en: 'arayüz dizgesi EN_CODES (hata kodları) içinde: sözlüğe girmez, EN_UI/EN_EXTRA içine taşınmalı' });
const ozet = { toplamParca: toplam, turkceKalan: kayit.size, kapsamDisi: Object.values(sonuc.kapsamDisi).reduce((a, b) => a + b.length, 0),
  kapsamDisiGerekce: Object.fromEntries(Object.entries(sonuc.kapsamDisi).map(([k, v]) => [k, v.length])), cevrilmemis: sonuc.cevrilmemis.length };
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify({ ozet, ...sonuc }, null, 1));
if (HEPSI) for (const x of sonuc.cevrilmemis) console.log(x.yer[0], '\t', x.p);
console.log(JSON.stringify(ozet));
if (YARIM) {
  const voc = new Set(); for (const f of ['en-ui.js', 'en-content.js']) { const M = await import(pathToFileURL(join(R, 'js/i18n', f)).href); for (const T of Object.values(M)) if (T && typeof T === 'object') for (const v of Object.values(T)) if (typeof v === 'string') for (const w of v.match(/\p{L}+/gu) || []) voc.add(w.toLowerCase()); }
  const kor = new Set(KORUNAN.flatMap(k => k.split(' ')).map(x => x.toLowerCase())), gor = new Set(); let n = 0;
  for (const [p, yer] of TUM) { if (gor.has(p) || KOD.test(p)) continue; gor.add(p); const o = String(I.tr(ornek(p))); if (o === ornek(p)) continue;
    const src = new Set((p.match(/\p{L}{3,}/gu) || []).map(x => x.toLowerCase()));
    const sup = (o.match(/\p{L}{3,}/gu) || []).filter(w => src.has(w.toLowerCase()) && !voc.has(w.toLowerCase()) && !kor.has(w.toLowerCase()));
    if (sup.length) { n++; console.log('YARIM?', yer, '\t', p, '\t=>', o, '\t[' + sup.join(',') + ']'); } }
  console.log('yarım çeviri adayı (rapor):', n);
}
// --bekleyen <dosya> (P8, 18.12.2026): 8 Ara sonrası biriken çevrilmemiş parçaların kayıtlı listesi (test/dil/EN_BEKLEYEN.json).
// Susturma değildir: liste dışındaki her yeni parça KALDI (çıkış 1); yalnız bekleyenler kaldıysa çıkış 3 = AÇIK (koşucu geçti saymaz).
// Liste yalnız azalabilir: çevrilen parça listeden çıkarılmalı (--bekleyen-yaz ile yeniden yazılır, büyümesi KALDI).
const BEK = arg.includes('--bekleyen') ? arg[arg.indexOf('--bekleyen') + 1] : null;
if (BEK) {
  const anahtar = x => `${x.yer[0].replace(/:\d+$/, '')}\u0000${x.p}`;
  const kayitli = new Set(JSON.parse(readFileSync(BEK, 'utf8')).parcalar.map(x => `${x.dosya}\u0000${x.p}`));
  const simdi = new Set(sonuc.cevrilmemis.map(anahtar));
  const yeni = sonuc.cevrilmemis.filter(x => !kayitli.has(anahtar(x)));
  const cevrilen = [...kayitli].filter(k => !simdi.has(k)).length;
  if (arg.includes('--bekleyen-yaz')) {
    if (yeni.length) { console.log(`BEKLEYEN listesi büyütülemez: ${yeni.length} yeni parça`); process.exit(1); }
    const parcalar = sonuc.cevrilmemis.map(x => ({ dosya: x.yer[0].replace(/:\d+$/, ''), p: x.p })).sort((a, b) => a.dosya.localeCompare(b.dosya) || a.p.localeCompare(b.p));
    writeFileSync(BEK, JSON.stringify({ not: 'EN çevrilmemiş arayüz parçaları (8 Ara 2026 sonrası). Yalnız azalır; yeni parça KALDI.', sayi: parcalar.length, parcalar }, null, 1) + '\n');
  }
  console.log(JSON.stringify({ bekleyen: simdi.size - yeni.length, yeni: yeni.length, cevrilen }));
  for (const x of yeni.slice(0, 40)) console.log('YENİ', x.yer[0], '\t', x.p);
  process.exit(yeni.length ? 1 : simdi.size ? 3 : 0);
}
process.exit(sonuc.cevrilmemis.length ? 1 : 0);
