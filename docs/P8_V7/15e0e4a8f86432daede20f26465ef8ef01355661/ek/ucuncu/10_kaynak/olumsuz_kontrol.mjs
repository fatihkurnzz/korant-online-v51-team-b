// İş 10 olumsuz kontrol: bozulmuş KOPYA kökler kurar (gerçek dosyalara sembolik bağ, yalnız bozulan dosya kopya), aracı koşar.
import { mkdirSync, rmSync, symlinkSync, readdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
const GERCEK = process.argv[2], CALISMA = process.argv[3], ARAC = join(GERCEK, 'unity/tools/kaynak_esleme_denetle.mjs');
const sha = b => createHash('sha256').update(b).digest('hex');
function kok(ad, bozulan) { // bozulan: {göreli yol: (içerik)=>yeni içerik}
  const k = join(CALISMA, ad); rmSync(k, { recursive: true, force: true });
  const bagla = (rel) => { // rel dizinini kur: bozulan yolun atası ise dizin, değilse bağ
    mkdirSync(join(k, rel), { recursive: true });
    for (const e of readdirSync(join(GERCEK, rel))) {
      const r = rel ? rel + '/' + e : e;
      if (Object.keys(bozulan).some(b => b === r)) { const f = bozulan[r]; if (f === null) bagla(r); else writeFileSync(join(k, r), f(readFileSync(join(GERCEK, r)))); }
      else if (Object.keys(bozulan).some(b => b.startsWith(r + '/'))) bagla(r);
      else symlinkSync(join(GERCEK, r), join(k, r));
    }
  };
  for (const ust of ['oyun-son', 'unity']) bagla(ust);
  return k;
}
function kos(ad, k) {
  let cikis = 0, out = '';
  try { out = execFileSync('node', [ARAC, '--kok', k], { encoding: 'utf8' }); } catch (e) { cikis = e.status; out = e.stdout; }
  const satir = out.split('\n').filter(s => /^(HATA|UYARI)/.test(s));
  console.log(`== ${ad}: çıkış ${cikis}`); for (const s of satir.slice(0, 4)) console.log('   ' + s.slice(0, 200));
  if (satir.length > 4) console.log(`   … ${satir.length - 4} satır daha`);
  return { cikis, satir };
}
const sonuc = [];
// N1: iki komşu REV04 parçasının sınırını 16 bayt kaydır (bitişik, dosya sonu ve paket SHA'sı değişmez)
const n1 = t => { const s = t.toString(); const m = /\["esya:w:sword:1",(\d+),(\d+)\],\["([^"]+)",(\d+),(\d+)\]/.exec(s);
  if (!m) throw Error('N1 desen yok'); return s.replace(m[0], `["esya:w:sword:1",${m[1]},${+m[2] + 16}],["${m[3]}",${+m[4] + 16},${+m[5] - 16}]`); };
const k1 = kok('N1_ofset', { 'oyun-son/js/rev04-dizin.js': n1 });
// Var olan paket_dogrula bu kaymayı yakalıyor mu?
const { paketDogrula } = await import(join(GERCEK, 'unity/tools/paket_dogrula.mjs'));
const R4 = JSON.parse(readFileSync(join(k1, 'oyun-son/js/rev04-dizin.js'), 'utf8').split('export const R4 = ')[1].split(';')[0]).p.esya;
let pd = 'GEÇTİ (kaymayı görmedi)'; try { paketDogrula(R4.u.split('?')[0], readFileSync(join(GERCEK, 'oyun-son', R4.u.split('?')[0])), R4.h, R4.v.map(([anahtar, ofs, len, hash]) => ({ anahtar, ofs, len, hash }))); } catch (e) { pd = 'YAKALADI: ' + e.message; }
console.log('N1 · var olan paket_dogrula.mjs aynı bozuk dizinde: ' + pd);
sonuc.push(['N1 REV04 parça sınırı +16 bayt kaydı', kos('N1_ofset', k1), pd]);
// N2: korunan W046 base64'ünün bir harfini değiştir
const n2 = t => t.toString().split('\n').map(s => s.startsWith('"w:staff:0":') ? s.replace(/("w:staff:0":"UklGR.{40})(.)/, (a, b, c) => b + (c === 'A' ? 'B' : 'A')) : s).join('\n');
sonuc.push(['N2 korunan W046 baytı değişti', kos('N2_korunan', kok('N2_korunan', { 'oyun-son/js/esya2.js': n2 }))]);
// N3: bir REV04 anahtarının harf büyüklüğü değişti (Resources adı yalnız harf duyarsız eşleşir)
sonuc.push(['N3 REV04 anahtarında harf büyüklüğü', kos('N3_harf', kok('N3_harf', { 'oyun-son/js/rev04-dizin.js': t => t.toString().replace('"esya:w:sword:2"', '"esya:w:Sword:2"') }))]);
// N4: paket adresindeki ?v= eki eski SHA önekinde kaldı
sonuc.push(['N4 eski ?v= önbellek eki', kos('N4_surum', kok('N4_surum', { 'oyun-son/js/rev04-dizin.js': t => t.toString().replace(/esya\.bin\?v=[0-9a-f]{10}/, 'esya.bin?v=0123456789') }))]);
// N5: ZaferDoku'ya üretilmeyen bir ad eklendi
sonuc.push(['N5 ZaferDoku üretilmeyen ad', kos('N5_zafer', kok('N5_zafer', { 'unity/KorantKesit/Assets/Scripts/Sahne/YerelGiris.Zafer.cs': t => t.toString().replace('"anit_sancak","anit_ocak","gear"', '"anit_sancak","anit_ocak","gear","anit_kayip"') }))]);
// N6: sahte üretilmiş çıktı: 1 doğru PNG girdisi + 1 CRC'si bozuk + 1 kaynak SHA'sı yanlış girdi
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const parca = (tur, veri) => { const b = Buffer.alloc(12 + veri.length); b.writeUInt32BE(veri.length, 0); b.write(tur, 4, 'latin1'); veri.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + veri.length)), 8 + veri.length); return b; };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(1, 0); ihdr.writeUInt32BE(1, 4); ihdr[8] = 8; ihdr[9] = 6;
const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), parca('IHDR', ihdr), parca('IDAT', deflateSync(Buffer.from([0, 0, 0, 0, 255]))), parca('IEND', Buffer.alloc(0))]);
const bozukPng = Buffer.from(png); bozukPng[30] ^= 0xff; // IHDR içi bayt → CRC bozuk
const k6 = kok('N6_cikti', { 'unity/KorantKesit/Assets/_Korant': null });
const kd = join(k6, 'unity/KorantKesit/Assets/_Korant/Karakter/Resources/KorantEsya'); mkdirSync(kd, { recursive: true });
const esya = JSON.parse(readFileSync(join(GERCEK, 'oyun-son/js/rev04-dizin.js'), 'utf8').split('export const R4 = ')[1].split(';')[0]).p.esya;
const paket = readFileSync(join(GERCEK, 'oyun-son', esya.u.split('?')[0]));
const dogru = (k) => { const [, o, n] = esya.v.find(([x]) => x === k); return sha(paket.subarray(o, o + n)); };
writeFileSync(join(kd, 'a_mage_0_boots.png'), png); writeFileSync(join(kd, 'a_mage_0_gloves.png'), bozukPng); writeFileSync(join(kd, 'a_mage_0_helm.png'), png);
const g = (ad, b, kaynak) => ({ ad: 'Resources/KorantEsya/' + ad, k: 'esya:' + ad.replace(/_/g, ':').replace('a:mage:0:', 'a:mage:0:'), kaynak, png: sha(b), en: 1, boy: 1 });
const liste = [{ ...g('a_mage_0_boots', png, dogru('esya:a:mage:0:boots')), k: 'esya:a:mage:0:boots' },
  { ...g('a_mage_0_gloves', png, dogru('esya:a:mage:0:gloves')), k: 'esya:a:mage:0:gloves' },
  { ...g('a_mage_0_helm', png, sha(Buffer.from('eski'))), k: 'esya:a:mage:0:helm' }];
writeFileSync(join(k6, 'unity/KorantKesit/Assets/_Korant/Karakter/liste.json'), JSON.stringify(liste));
const r6 = kos('N6_cikti', k6);
console.log('   N6 D1 satırları: ' + r6.satir.filter(s => /D1/.test(s) && !/listede yok/.test(s)).map(s => s.slice(0, 120)).join(' | '));
sonuc.push(['N6 üretilmiş çıktıda CRC bozuk PNG + eski kaynak SHA', r6]);
console.log('\nÖZET');
for (const [ad, r, ek] of sonuc) console.log(`${ad}: çıkış ${r.cikis}, ${r.satir.filter(s => s.startsWith('HATA')).length} hata, ${r.satir.filter(s => s.startsWith('UYARI')).length} uyarı${ek ? ' · paket_dogrula: ' + ek.slice(0, 60) : ''}`);
