#!/usr/bin/env node
// Varlık çıkarma aracı: web oyununun (oyun-son/) görsel ve seslerini Unity'nin içe aktarabileceği
// PNG/WAV/MP3 dosyalarına çevirir. Ayrıntı: unity/tools/VARLIK_ARACI.md
//
//   node unity/tools/varlik_cikar.mjs                 # hepsi
//   node unity/tools/varlik_cikar.mjs --yalniz=gorsel # yalnız görseller (ses | dilim)
//   node unity/tools/varlik_cikar.mjs --kuru          # hiçbir şey yazmadan listele
//
// Çıktı: unity/cikti/ (depoya girmez), liste: unity/tools/varlik_listesi.json, dokuz dilim: unity/tools/dokuz_dilim.json
// oyun-son/ altındaki hiçbir dosya değiştirilmez; JS dosyaları ÇALIŞTIRILMAZ, metin olarak okunur.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync, renameSync, copyFileSync } from 'node:fs';
import { join, dirname, relative, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { paketDogrula } from './paket_dogrula.mjs';
import { strict as assert } from 'node:assert';
import { cpus } from 'node:os';

const ARAC_DIZINI = dirname(fileURLToPath(import.meta.url));
const KOK = join(ARAC_DIZINI, '..', '..');
const OYUN = join(KOK, 'oyun-son');
const UNITY_SES = process.argv.slice(2).includes('--unity-ses');
const CIKTI = UNITY_SES ? join(KOK,'unity','KorantKesit','Assets','_Korant','Ses','Resources') : join(KOK, 'unity', 'cikti');
const LISTE = join(ARAC_DIZINI, 'varlik_listesi.json');
const DILIM_JSON = join(ARAC_DIZINI, 'dokuz_dilim.json');
const DILIM_KAYNAK = join(OYUN, '_tasarim', 'p35-v16', 'KORANT_V16_DOKUZ_DILIM_OLCULERI.json');
const FFMPEG = process.env.FFMPEG || '/usr/bin/ffmpeg';
const ES_ZAMANLI = Math.max(2, Math.min(8, cpus().length * 2));
const SES_HZ = 44100;

// ---------- bayraklar ----------
const argv = process.argv.slice(2);
if (UNITY_SES && argv.length !== 1) throw new Error('--unity-ses tek başına kullanılır');
const bilinen = new Set(['--unity-ses', '--kuru', '--paket-sina', '--yardim', '-h']);
for (const a of argv) if (!bilinen.has(a) && !a.startsWith('--yalniz=')) { console.error('Bilinmeyen bayrak: ' + a); process.exit(64); }
if (argv.includes('--yardim') || argv.includes('-h')) {
  console.log('Kullanım: node unity/tools/varlik_cikar.mjs [--unity-ses] [--yalniz=gorsel|ses|dilim] [--kuru] [--paket-sina]');
  process.exit(0);
}
const PAKET_SINA = argv.includes('--paket-sina');
const KURU = PAKET_SINA || argv.includes('--kuru');
const yalnizArg = argv.find(a => a.startsWith('--yalniz='));
const YALNIZ = UNITY_SES ? 'ses' : yalnizArg ? yalnizArg.slice(9) : null;
if (YALNIZ && !['gorsel', 'ses', 'dilim'].includes(YALNIZ)) { console.error('--yalniz= gorsel | ses | dilim olmalı'); process.exit(64); }
const calis = k => !YALNIZ || YALNIZ === k;

// ---------- ortak yardımcılar ----------
const hatalar = []; // { bolum, kaynak, anahtar, neden }
const uyarilar = [];
const hata = (bolum, kaynak, anahtar, neden) => hatalar.push({ bolum, kaynak, anahtar, neden: String(neden).trim().slice(0, 400) });
const goreli = p => relative(KOK, p).split('\\').join('/');
const sha256 = b => createHash('sha256').update(b).digest('hex');
const guvenliAd = s => String(s).replace(/[^A-Za-z0-9._@-]/g, '_');

function dosyaGez(dizin, uzanti) {
  const out = [];
  const gez = d => {
    for (const ad of readdirSync(d).sort()) {
      const p = join(d, ad);
      const s = statSync(p);
      if (s.isDirectory()) gez(p);
      else if (!uzanti || uzanti.includes(extname(ad).toLowerCase())) out.push(p);
    }
  };
  gez(dizin);
  return out;
}

// JS nesne değişmezi ayrıştırıcısı (eval YOK). Yalnız veri: {}, [], dizgi, sayı, true/false/null.
function jsDegismez(src, i) {
  const bosluk = () => {
    for (;;) {
      while (i < src.length && /\s/.test(src[i])) i++;
      if (src.startsWith('//', i)) { const n = src.indexOf('\n', i); i = n < 0 ? src.length : n + 1; continue; }
      if (src.startsWith('/*', i)) { const n = src.indexOf('*/', i + 2); i = n < 0 ? src.length : n + 2; continue; }
      break;
    }
  };
  const bekle = c => { bosluk(); if (src[i] !== c) throw new Error(`'${c}' bekleniyordu, '${src[i]}' bulundu (konum ${i})`); i++; };
  const dizgi = () => {
    const q = src[i++]; let s = '';
    for (;;) {
      let j = i;
      while (j < src.length && src[j] !== q && src[j] !== '\\' && src[j] !== '\n') j++;
      s += src.slice(i, j); i = j;
      const c = src[i++];
      if (c === undefined || c === '\n') throw new Error('kapanmamış dizgi');
      if (c === q) return s;
      if (c === '\\') {
        const e = src[i++];
        if (e === 'n') s += '\n'; else if (e === 't') s += '\t'; else if (e === 'r') s += '\r';
        else if (e === 'u') { s += String.fromCharCode(parseInt(src.slice(i, i + 4), 16)); i += 4; }
        else s += e;
      } else s += c;
    }
  };
  const deger = () => {
    bosluk();
    const c = src[i];
    if (c === '{') {
      i++; const o = {};
      for (;;) {
        bosluk();
        if (src[i] === '}') { i++; return o; }
        let k;
        if (src[i] === '"' || src[i] === "'") k = dizgi();
        else { const m = /^[A-Za-z0-9_$][\w$]*/.exec(src.slice(i, i + 200)); if (!m) throw new Error('anahtar okunamadı (konum ' + i + ')'); k = m[0]; i += k.length; }
        bekle(':'); o[k] = deger(); bosluk();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === '}') { i++; return o; }
        throw new Error('nesnede beklenmeyen karakter (konum ' + i + ')');
      }
    }
    if (c === '[') {
      i++; const a = [];
      for (;;) {
        bosluk();
        if (src[i] === ']') { i++; return a; }
        a.push(deger()); bosluk();
        if (src[i] === ',') { i++; continue; }
        if (src[i] === ']') { i++; return a; }
        throw new Error('dizide beklenmeyen karakter (konum ' + i + ')');
      }
    }
    if (c === '"' || c === "'") return dizgi();
    const m = /^(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/.exec(src.slice(i, i + 40));
    if (!m) throw new Error('desteklenmeyen ifade (konum ' + i + '): ' + src.slice(i, i + 30));
    i += m[0].length;
    return m[0] === 'true' ? true : m[0] === 'false' ? false : m[0] === 'null' ? null : Number(m[0]);
  };
  const v = deger();
  return v;
}

function disaAktarim(dosya, ad) {
  const src = readFileSync(dosya, 'utf8');
  const m = new RegExp(`(?:^|\\n)\\s*(?:export\\s+)?const\\s+${ad}\\s*=\\s*`).exec(src);
  if (!m) throw new Error(`${goreli(dosya)}: 'export const ${ad}' bulunamadı`);
  return jsDegismez(src, m.index + m[0].length);
}

// Görsel başlığından boyut (dosyayı çözmeden).
function gorselBoyut(b) {
  if (b.length >= 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const t = b.toString('latin1', 12, 16);
    if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >>> 14) & 0x3fff) + 1]; }
  }
  if (b.length >= 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length >= 10 && b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)];
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    let o = 2;
    while (o + 9 < b.length) {
      if (b[o] !== 0xff) return null;
      const t = b[o + 1], n = b.readUInt16BE(o + 2);
      if (t >= 0xc0 && t <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(t)) return [b.readUInt16BE(o + 7), b.readUInt16BE(o + 5)];
      o += 2 + n;
    }
  }
  return null;
}

function gorselTuru(b) {
  if (b.length >= 12 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (b.length >= 8 && b.readUInt32BE(0) === 0x89504e47) return 'png';
  if (b.length >= 3 && b.toString('latin1', 0, 3) === 'GIF') return 'gif';
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  return null;
}

// WebP bütünlüğü: RIFF boyutu bloğun uzunluğuyla tutmalı; canlandırmalı WebP desteklenmez.
function webpDenetle(b) {
  if (gorselTuru(b) !== 'webp') return 'RIFF/WEBP başlığı yok';
  const n = b.readUInt32LE(4) + 8;
  if (n !== b.length) return `RIFF boyutu ${n}, blok uzunluğu ${b.length} (kesik ya da bitişik blok)`;
  if (b.toString('latin1', 12, 16) === 'VP8X' && (b[20] & 0x02)) return 'canlandırmalı WebP (ANIM) — desteklenmiyor';
  return null;
}

function calistir(komut, args, girdi) {
  return new Promise((coz, reddet) => {
    const p = spawn(komut, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [], err = [];
    p.stdout.on('data', d => out.push(d));
    p.stderr.on('data', d => err.push(d));
    p.on('error', reddet);
    p.stdin.on('error', () => {}); // ffmpeg erken çıkarsa EPIPE; asıl hata çıkış kodunda
    p.on('close', kod => {
      const e = Buffer.concat(err).toString();
      if (kod !== 0) reddet(new Error(`${basename(komut)} çıkış ${kod}: ${e.split('\n').filter(Boolean).slice(-2).join(' | ')}`));
      else coz({ out: Buffer.concat(out), err: e });
    });
    if (girdi) p.stdin.end(girdi); else p.stdin.end();
  });
}

async function havuz(isler, n, fn) {
  let i = 0, biten = 0;
  const t0 = Date.now();
  const isci = async () => {
    while (i < isler.length) {
      const is = isler[i++];
      await fn(is);
      if (++biten % 250 === 0) process.stdout.write(`  … ${biten}/${isler.length} (${((Date.now() - t0) / 1000).toFixed(0)} sn)\n`);
    }
  };
  await Promise.all(Array.from({ length: n }, isci));
}

// YUV→RGB: tam kroma + doğru yuvarlama + çift doğrusal kroma büyütme. Varsayılan ayar libwebp'ye göre ~1/255 koyu
// kayıyordu; bu ayarla 40 örnekte opak piksel ortalama farkı 0,73/255, sapma ~0 (PIL/libwebp ile karşılaştırıldı).
const SWS = 'bilinear+accurate_rnd+full_chroma_int+full_chroma_inp';
const BITEXACT = ['-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact', '-map_metadata', '-1'];

// Görsel baytlarını PNG'ye çevirip yazar; [genişlik, yükseklik, bayt, sha] döner.
async function pngYaz(girdi, hedef) {
  mkdirSync(dirname(hedef), { recursive: true });
  const tur = gorselTuru(girdi);
  let png;
  if (tur === 'png') png = girdi; // zaten PNG: yeniden kodlamadan kopyala
  else {
    const fmt = { webp: 'webp_pipe', jpeg: 'jpeg_pipe', gif: 'gif' }[tur];
    if (!fmt) throw new Error('tanınmayan görsel biçimi');
    const gecici = hedef + '.yaziliyor.png';
    await calistir(FFMPEG, ['-hide_banner', '-v', 'error', '-f', fmt, '-i', 'pipe:0', '-frames:v', '1', ...BITEXACT, '-sws_flags', SWS, '-c:v', 'png', '-f', 'image2', '-update', '1', '-y', gecici], girdi);
    png = readFileSync(gecici);
    renameSync(gecici, hedef);
  }
  if (png === girdi) writeFileSync(hedef, png);
  if (png.length < 24 || png.readUInt32BE(0) !== 0x89504e47) throw new Error('çıktı PNG değil');
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  const bek = gorselBoyut(girdi);
  if (bek && (bek[0] !== w || bek[1] !== h)) throw new Error(`boyut tutmuyor: kaynak ${bek.join('x')}, PNG ${w}x${h}`);
  return { genislik: w, yukseklik: h, bayt: png.length, sha256: sha256(png) };
}

// ---------- 1-3. görsel işleri ----------
const ciktiAdlari = new Map(); // çıktı yolu (küçük harf) → anahtar; çakışma denetimi
function ciktiYolu(klasor, ad, anahtar) {
  let yol = `${klasor}/${guvenliAd(ad)}`;
  let k = yol.toLowerCase(), n = 2;
  while (ciktiAdlari.has(k + '.png')) { yol = `${klasor}/${guvenliAd(ad)}__${n++}`; k = yol.toLowerCase(); }
  if (n > 2) uyarilar.push(`ad çakışması: '${anahtar}' → ${yol}.png`);
  ciktiAdlari.set(k + '.png', anahtar);
  return yol + '.png';
}

function binIsleri() {
  const isler = [];
  const js = f => join(OYUN, 'js', f);
  const kapsanan = new Map(); // bin yolu → [[ofs,len],...]
  const paketler = []; // { binUrl, kayitlar: [[anahtar, ofs, len, ek]] , grup }

  const urlYol = u => join(OYUN, u.split('?')[0]);
  const uvPaket = (dosya, ad) => {
    let v;
    try { v = disaAktarim(js(dosya), ad); } catch (e) { hata('gorsel', 'oyun-son/js/' + dosya, ad, e.message); return; }
    const gez = o => {
      if (o && typeof o === 'object' && typeof o.u === 'string' && Array.isArray(o.v)) {
        paketler.push({ dizin: 'oyun-son/js/' + dosya, bin: urlYol(o.u), hash: o.u.startsWith('img/r4/') ? o.h : null, kayitlar: o.v.map(r => ({ anahtar: r[0], ofs: r[1], len: r[2], ek: r.length >= 7 ? { kare: r[3], kare_ms: r[4], kare_genislik: r[5], kare_yukseklik: r[6] } : null })) });
      } else if (o && typeof o === 'object') for (const x of Object.values(o)) gez(x);
    };
    gez(v);
  };
  uvPaket('p35-v13-dizin.js', 'V13');
  uvPaket('p35-v15-dizin.js', 'V15');
  uvPaket('p35-v15-giris-dizin.js', 'V15_GIRIS');
  uvPaket('p35-v16-dizin.js', 'V16');
  uvPaket('p35-fx-dizin.js', 'FXP');

  // REV04 arayüz, karakterler, savaş ve sahne paketleri.
  for (const [dosya, ad] of [
    ['rev04-dizin.js', 'R4'], ['astra-dizin.js', 'ASTRA'],
    ['ahir-dizin.js', 'AHIR'], ['iskele-dizin.js', 'ISKELE'],
    ['destan-dizin.js', 'DESTAN_RESIM'], ['sunum-dizin.js', 'SUNUM'],
    ['rev04.js', 'vahran'], ['rev04.js', 'nb6'], ['rev04.js', 'sonuc'],
  ]) uvPaket(dosya, ad);
  try {
    const kit = disaAktarim(js('kit-dizin.js'), 'KIT');
    paketler.push({
      dizin: 'oyun-son/js/kit-dizin.js', bin: urlYol('img/r4/kit.bin'), hash: kit.h,
      kayitlar: kit.parts.map(([ad, ofs, len, hash]) => ({ anahtar: 'kit:' + ad, ofs, len, hash })),
    });
  } catch (e) { hata('gorsel', 'oyun-son/js/kit-dizin.js', 'KIT', e.message); }

  // ikili-dizin.js: KD ve GORSEL → { paket: {ad: url}, dizin: {anahtar: [paket, ofs, len]} }
  for (const ad of ['KD', 'GORSEL', 'P24']) {
    let v;
    try { v = disaAktarim(js('ikili-dizin.js'), ad); } catch (e) { hata('gorsel', 'oyun-son/js/ikili-dizin.js', ad, e.message); continue; }
    const gruplar = new Map();
    for (const [k, r] of Object.entries(v.dizin || {})) {
      const url = v.paket?.[r[0]];
      if (!url) { hata('gorsel', 'oyun-son/js/ikili-dizin.js', `${ad}.${k}`, `paket '${r[0]}' tanımsız`); continue; }
      if (!gruplar.has(url)) gruplar.set(url, []);
      gruplar.get(url).push({ anahtar: k, ofs: r[1], len: r[2], ek: null });
    }
    for (const [url, kayitlar] of gruplar) paketler.push({ dizin: 'oyun-son/js/ikili-dizin.js', bin: urlYol(url), hash: ad === 'P24' ? url.split('?v=')[1] : null, kayitlar });
  }

  // v51k-kit-dizin.js: KIT {anahtar: [ofs, len]} + ATLAS (atlas bloğunun alt parçaları)
  try {
    const kit = disaAktarim(js('v51k-kit-dizin.js'), 'KIT');
    const atlas = disaAktarim(js('v51k-kit-dizin.js'), 'ATLAS');
    paketler.push({
      dizin: 'oyun-son/js/v51k-kit-dizin.js', bin: join(OYUN, 'img/v51k/kit.bin'),
      kayitlar: Object.entries(kit).map(([k, r]) => ({ anahtar: k, ofs: r[0], len: r[1], ek: k === 'atlas' ? { atlas: { genislik: atlas.w, yukseklik: atlas.h, not: '[x, y, genislik, yukseklik] sol üst köşeden; Unity Sprite rect için y_unity = atlas yuksekligi - y - yukseklik', parcalar: atlas.s } } : null })),
    });
  } catch (e) { hata('gorsel', 'oyun-son/js/v51k-kit-dizin.js', 'KIT', e.message); }

  // Ardışık girdiler için yalnız son okunan paketi bellekte tut.
  let sonYol, sonVeri;
  function oku(p, r) {
    if (p.bin !== sonYol) {
      sonVeri = readFileSync(p.bin);
      sonYol = p.bin;
    }
    return sonVeri.subarray(r.ofs, r.ofs + r.len);
  }
  let sinanan=0, parca=0;
  for (const p of paketler) {
    const binRel = goreli(p.bin);
    if (!existsSync(p.bin)) { hata('gorsel', p.dizin, binRel, '.bin dosyası yok'); continue; }
    const ozetli = binRel.startsWith('oyun-son/img/r4/') || binRel.startsWith('oyun-son/img/ik/p24-');
    if (ozetli || p.hash) {
      const veri=readFileSync(p.bin);
      try { paketDogrula(binRel,veri,p.hash,p.kayitlar); }
      catch (e) { hata('gorsel',p.dizin,binRel,e.message); continue; }
      if (PAKET_SINA) {
        // Yalnız bellek kopyasını değiştir. Hata ilgili paketi ve bozuk anahtarı göstermeli.
        const bozuk=Buffer.from(veri);
        bozuk[bozuk.length-1]^=1;
        assert.throws(()=>paketDogrula(binRel,bozuk,p.hash,p.kayitlar),
          e=>e.message.includes(binRel+' paket SHA256'));
        const [ilk,...kalan]=p.kayitlar;
        for (const fark of [{ofs:-1},{ofs:ilk.ofs+1},{len:0},{len:veri.length+1},{len:1.5},{hash:'0'.repeat(64)}]) {
          assert.throws(()=>paketDogrula(binRel,veri,p.hash,[{...ilk,...fark},...kalan]),
            e=>e.message.includes(binRel+' / '+ilk.anahtar+' '));
        }
        sinanan++;
        parca+=p.kayitlar.length;
      }
    }
    const klasor = 'gorsel/bin/' + relative(join(OYUN, 'img'), p.bin).replace(/\.bin$/, '').split('\\').join('/');
    const boy=statSync(p.bin).size;
    if (!kapsanan.has(p.bin)) kapsanan.set(p.bin, []);
    for (const r of p.kayitlar) {
      const anahtar = `${binRel.replace(/^oyun-son\/img\//, '').replace(/\.bin$/, '')}/${r.anahtar}`;
      kapsanan.get(p.bin).push([r.ofs, r.len, anahtar]);
      if (!Number.isSafeInteger(r.ofs) || !Number.isSafeInteger(r.len) || r.ofs<0 || r.len<=0 ||
          r.len>boy-r.ofs) {
        hata('gorsel', p.dizin, anahtar, 'Geçersiz ofset veya uzunluk');
        continue;
      }
      if (!ozetli && r.hash && sha256(oku(p, r)) !== r.hash) {
        hata('gorsel', p.dizin, anahtar, 'Parça SHA256 uyuşmuyor');
        continue;
      }
      isler.push({ tur: 'bin-paket', anahtar, kaynak: `${binRel}@${r.ofs}+${r.len}`, dizin: p.dizin, cikti: ciktiYolu(klasor, r.anahtar, anahtar), ek: r.ek, oku: () => oku(p, r) });
    }
  }

  if (PAKET_SINA && !hatalar.length) {
    assert.equal(sinanan,26,'T05 paket kapsamı');
    assert.equal(parca,1852,'T05 parça kapsamı');
    console.log('T05 · '+sinanan+' paket, '+parca+' parça ve '+(sinanan*7)+' bozuk girdi doğrulandı');
  }

  // Kapsam denetimi: her .bin bir dizince tanınmalı; bloklar dosyayı boşluksuz/örtüşmesiz doldurmalı.
  for (const bin of dosyaGez(join(OYUN, 'img'), ['.bin'])) {
    const k = kapsanan.get(bin);
    if (!k) { hata('gorsel', goreli(bin), '-', 'hiçbir dizin dosyası bu paketi tanımlamıyor; atlandı'); continue; }
    const boy = statSync(bin).size;
    const s = [...k].sort((a, b) => a[0] - b[0]);
    let uc = 0;
    for (const [o, n, a] of s) {
      if (o < uc) uyarilar.push(`${goreli(bin)}: '${a}' önceki blokla örtüşüyor (${o} < ${uc})`);
      else if (o > uc) uyarilar.push(`${goreli(bin)}: ${uc}..${o} arası ${o - uc} bayt hiçbir anahtara ait değil`);
      uc = Math.max(uc, o + n);
      if (o + n > boy) hata('gorsel', goreli(bin), a, `blok dosya sonunu aşıyor (${o}+${n} > ${boy})`);
    }
    if (uc < boy) uyarilar.push(`${goreli(bin)}: sondaki ${boy - uc} bayt hiçbir anahtara ait değil`);
  }
  return isler;
}

function webpDosyaIsleri() {
  const isler = [];
  for (const p of dosyaGez(join(OYUN, 'img'), ['.webp'])) {
    const rel = relative(join(OYUN, 'img'), p).split('\\').join('/');
    const ad = rel.replace(/\.webp$/i, '');
    const anahtar = 'img/' + ad;
    isler.push({ tur: 'webp-dosya', anahtar, kaynak: goreli(p), cikti: ciktiYolu('gorsel/webp/' + dirname(ad).replace(/^\.$/, ''), basename(ad), anahtar).replace('//', '/'), ek: null, oku: () => readFileSync(p) });
  }
  return isler;
}

// JS içine gömülü base64 görseller (b2d-*.js hariç). Dosya ÇALIŞTIRILMAZ:
//  1) dosyadaki nesne/dizi değişmezleri (const X = {...}) veri olarak ayrıştırılır, görsel dizgileri anahtar yoluyla adlandırılır;
//  2) ayrıştırılamayan yerlerdeki (kod içindeki) görseller tırnak içi base64 taramasıyla bulunur, öndeki "anahtar:" alınır.
const B64_RE = /(["'`])(?:data:image\/[a-z+]+;base64,)?((?:UklGR|iVBORw0KGgo|R0lGOD|\/9j\/)[A-Za-z0-9+/]*={0,2})\1/g;
const B64_TAM = /^(?:data:image\/[a-z+]+;base64,)?((?:UklGR|iVBORw0KGgo|R0lGOD|\/9j\/)[A-Za-z0-9+/]*={0,2})$/;
const ANAHTAR_RE = /(?:^|[{,\s(\[])(?:(["'])((?:(?!\1)[^\\\n])*)\1|([A-Za-z_$0-9][\w$]*))\s*:\s*$/;
const ID_ALANLARI = ['id', 'ad', 'anahtar', 'key', 'name'];

function degismezGorselleri(src) {
  const bulunan = new Map(); // base64 → [{ ad, ek }]
  for (const m of src.matchAll(/(?:export\s+const\s+[\w$]+\s*=|export\s+default|(?:const|let|var)\s+[\w$]+\s*=)\s*(?=[{\[])/g)) {
    let v;
    try { v = jsDegismez(src, m.index + m[0].length); } catch { continue; } // veri değil (kod) → 2. yol
    const gez = (x, yol) => {
      if (Array.isArray(x)) {
        const gorselSay = x.filter(e => typeof e === 'string' && B64_TAM.test(e)).length;
        x.forEach((e, i) => {
          if (typeof e === 'string' && B64_TAM.test(e)) {
            const ilkel = x.filter(y => y !== e && (typeof y === 'number' || (typeof y === 'string' && y.length < 64)));
            ekle(e, gorselSay === 1 && yol.length ? yol : [...yol, i], ilkel.length ? { js_ek: ilkel } : null);
          } else if (e && typeof e === 'object') {
            const id = !Array.isArray(e) && ID_ALANLARI.map(k => e[k]).find(z => typeof z === 'string' && z.length < 80);
            gez(e, [...yol, id || i]);
          }
        });
      } else if (x && typeof x === 'object') {
        const girdiler = Object.entries(x);
        const gorselSay = girdiler.filter(([, e]) => typeof e === 'string' && B64_TAM.test(e)).length;
        for (const [k, e] of girdiler) {
          if (typeof e === 'string' && B64_TAM.test(e)) {
            const ilkel = Object.fromEntries(girdiler.filter(([k2, y]) => k2 !== k && (typeof y === 'number' || typeof y === 'boolean' || (typeof y === 'string' && y.length < 64) || (Array.isArray(y) && y.length <= 8 && y.every(z => typeof z === 'number')))));
            const tek = gorselSay === 1 && yol.length && Object.keys(ilkel).length;
            ekle(e, tek ? yol : [...yol, k], Object.keys(ilkel).length ? { js_ek: ilkel } : null);
          } else if (e && typeof e === 'object') gez(e, [...yol, k]);
        }
      }
    };
    const ekle = (dizgi, yol, ek) => {
      const b64 = B64_TAM.exec(dizgi)[1];
      if (!bulunan.has(b64)) bulunan.set(b64, []);
      bulunan.get(b64).push({ ad: yol.join('.'), ek });
    };
    gez(v, []);
  }
  return bulunan;
}

function jsGomuluIsleri() {
  // Kaynak modüller önce gelir. Paketleyicinin eklediği benzersiz görseller korunur.
  const kaynaklar = new Set();
  const isler = [];
  const dosyalar = readdirSync(join(OYUN, 'js')).filter(f => f.endsWith('.js') && !f.startsWith('b2d-')).sort((a, b) => Number(a.startsWith('pk-')) - Number(b.startsWith('pk-')) || (a < b ? -1 : a > b ? 1 : 0));
  for (const f of dosyalar) {
    const p = join(OYUN, 'js', f);
    const src = readFileSync(p, 'utf8');
    if (!/UklGR|iVBORw0KGgo|R0lGOD|\/9j\//.test(src)) continue;
    const yapisal = degismezGorselleri(src);
    const disa = [...src.matchAll(/^export\s+(?:const\s+([\w$]+)|default)/gm)].map(m => [m.index, m[1] || 'default']);
    const eslesmeler = [];
    for (const m of src.matchAll(B64_RE)) {
      let anahtar = null, ek = null;
      const y = yapisal.get(m[2]);
      if (y && y.length) ({ ad: anahtar, ek } = y.shift());
      if (anahtar == null || anahtar === '') {
        const am = ANAHTAR_RE.exec(src.slice(Math.max(0, m.index - 300), m.index));
        anahtar = am ? (am[2] ?? am[3]) : null;
      }
      if (anahtar == null) {
        const sabit = /(?:^|\s)const\s+([a-zA-Z_$][\w$]*)\s*=\s*$/.exec(src.slice(Math.max(0, m.index - 128), m.index));
        if (sabit) anahtar = sabit[1];
      }
      let alan = null;
      for (const [i, ad] of disa) if (i < m.index) alan = ad;
      eslesmeler.push({ b64: m[2], konum: m.index, anahtar, alan, ek });
    }
    const alanlar = new Set(eslesmeler.map(e => e.alan));
    const kok = f.replace(/\.js$/, '');
    const kullanilan = new Map();
    eslesmeler.forEach((e, sira) => {
      const ozet = sha256(Buffer.from(e.b64, 'base64'));
      if (f.startsWith('pk-')) {
        if (kaynaklar.has(ozet)) return;
        if (!e.anahtar) e.anahtar = 'gomulu_' + ozet.slice(0, 16);
      } else kaynaklar.add(ozet);
      let ad = e.anahtar != null ? (alanlar.size > 1 && e.alan ? `${e.alan}.${e.anahtar}` : e.anahtar) : `${kok}_${String(sira + 1).padStart(4, '0')}`;
      if (e.anahtar == null) uyarilar.push(`${f}: ${sira + 1}. görselin anahtarı bulunamadı → '${ad}'`);
      const n = (kullanilan.get(ad) || 0) + 1; kullanilan.set(ad, n);
      if (n > 1) { uyarilar.push(`${f}: '${ad}' anahtarı dosyada tekrar ediyor → '${ad}__${n}'`); ad = `${ad}__${n}`; }
      const anahtar = `js/${kok}/${ad}`;
      const satir = src.slice(0, e.konum).split('\n').length;
      isler.push({ tur: 'js-base64', anahtar, kaynak: `oyun-son/js/${f}#${sira + 1}:satir${satir}`, cikti: ciktiYolu('gorsel/js/' + kok, ad, anahtar), ek: e.ek, oku: () => Buffer.from(e.b64, 'base64') });
    });
  }
  return isler;
}

async function gorselleriIsle() {
  const isler = [...binIsleri(), ...webpDosyaIsleri(), ...jsGomuluIsleri()];
  const say = {};
  for (const i of isler) say[i.tur] = (say[i.tur] || 0) + 1;
  console.log(`Görsel: ${isler.length} girdi (${Object.entries(say).map(([k, v]) => `${k} ${v}`).join(', ')})`);
  const kayitlar = [];
  if (KURU) {
    for (const is of isler) {
      let b; try { b = is.oku(); } catch (e) { hata('gorsel', is.kaynak, is.anahtar, e.message); continue; }
      const tur = gorselTuru(b);
      const d = tur === 'webp' ? webpDenetle(b) : tur ? null : 'tanınmayan görsel biçimi';
      if (d) { hata('gorsel', is.kaynak, is.anahtar, d); continue; }
      const boy = gorselBoyut(b) || [null, null];
      console.log(`  [kuru] ${is.tur}\t${is.anahtar}\t${tur} ${boy.join('x')}\t→ cikti/${is.cikti}`);
      kayitlar.push({ anahtar: is.anahtar, tur: is.tur, cikti: is.cikti, genislik: boy[0], yukseklik: boy[1], bayt: 0 });
    }
    return kayitlar;
  }
  await havuz(isler, ES_ZAMANLI, async is => {
    try {
      const b = is.oku();
      const tur = gorselTuru(b);
      if (!tur) throw new Error('tanınmayan görsel biçimi (ilk baytlar ' + b.subarray(0, 8).toString('hex') + ')');
      if (tur === 'webp') { const d = webpDenetle(b); if (d) throw new Error(d); }
      const s = await pngYaz(b, join(CIKTI, is.cikti));
      kayitlar.push({ anahtar: is.anahtar, tur: is.tur, kaynak_bicim: tur, kaynak: is.kaynak, ...(is.dizin ? { dizin: is.dizin } : {}), cikti: is.cikti, ...s, ...(is.ek || {}) });
    } catch (e) { hata('gorsel', is.kaynak, is.anahtar, e.message); }
  });
  return kayitlar;
}

// ---------- 4. sesler ----------
function wavBilgi(b) {
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') throw new Error('WAV değil');
  let o = 12, fmt = null, veri = 0;
  while (o + 8 <= b.length) {
    const id = b.toString('latin1', o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === 'fmt ') fmt = { kanal: b.readUInt16LE(o + 10), hz: b.readUInt32LE(o + 12), bit: b.readUInt16LE(o + 22) };
    if (id === 'data') veri = n;
    o += 8 + n + (n & 1);
  }
  if (!fmt) throw new Error('WAV fmt bloğu yok');
  return { kanal: fmt.kanal, ornek_hizi: fmt.hz, sure_sn: +(veri / (fmt.kanal * fmt.hz * fmt.bit / 8)).toFixed(3) };
}

function wavOlustur(pcm, kanal, hz) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0, 'latin1'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8, 'latin1');
  h.write('fmt ', 12, 'latin1'); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(kanal, 22);
  h.writeUInt32LE(hz, 24); h.writeUInt32LE(hz * kanal * 2, 28); h.writeUInt16LE(kanal * 2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36, 'latin1'); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

async function sesleriIsle() {
  const kayitlar = [];
  const harita = join(OYUN, 'js', 'ses-v51-harita.js');
  let SFX = {}, NPC = {}, MUZIK = {}, AMB = {};
  try { SFX = disaAktarim(harita, 'SFX'); NPC = disaAktarim(harita, 'NPC'); MUZIK = disaAktarim(harita, 'MUZIK'); AMB = disaAktarim(harita, 'AMB'); }
  catch (e) { hata('ses', goreli(harita), '-', e.message); }

  const ses = join(OYUN, 'audio');
  const spritelar = [
    { dosya: join(ses, 'v51', 'sfx.ogg'), harita: SFX, klasor: 'ses/sfx', tur: 'sfx-klip' },
    ...Object.entries(NPC).map(([halk, h]) => ({ dosya: join(ses, 'v51', `npc-${halk}.ogg`), harita: h, klasor: `ses/npc/${halk}`, tur: 'npc-klip' })),
  ];
  const spriteYollari = new Set(spritelar.map(s => s.dosya));
  for (const p of dosyaGez(ses, ['.ogg'])) if (/npc-|sfx/.test(basename(p)) && !spriteYollari.has(p)) hata('ses', goreli(p), '-', 'ses haritasında karşılığı olmayan sprite dosyası; atlandı');

  // Müzik / ambiyans / diğer tekil .ogg dosyaları: mp3 yedeği → kopya; m4a yedeği → WAV (AAC'den); yedek yoksa Opus → WAV.
  const tekiller = dosyaGez(ses, ['.ogg']).filter(p => !spriteYollari.has(p) && !/npc-|sfx/.test(basename(p)));
  const isler = [];
  for (const ogg of tekiller) {
    const kok = ogg.slice(0, -4);
    const rel = relative(ses, kok).split('\\').join('/');
    const ad = basename(kok);
    const tur = MUZIK[ad] != null ? 'muzik' : AMB[ad] != null ? 'ambiyans' : 'ses-dosya';
    const beklenenSure = MUZIK[ad] ?? AMB[ad] ?? null;
    if (existsSync(kok + '.mp3')) isler.push({ tur, anahtar: 'ses/' + rel, kaynak: goreli(kok + '.mp3'), kaynak_bicim: 'mp3', cikti: `ses/${rel}.mp3`, beklenenSure, yap: async h => { copyFileSync(kok + '.mp3', h); } });
    else {
      const src = existsSync(kok + '.m4a') ? kok + '.m4a' : ogg;
      isler.push({ tur, anahtar: 'ses/' + rel, kaynak: goreli(src), kaynak_bicim: extname(src).slice(1) === 'm4a' ? 'aac-m4a' : 'opus-ogg', cikti: `ses/${rel}.wav`, beklenenSure,
        yap: async h => { const g = h + '.yaziliyor.wav'; await calistir(FFMPEG, ['-hide_banner', '-v', 'error', '-i', src, '-vn', ...BITEXACT, '-ar', String(SES_HZ), '-c:a', 'pcm_s16le', '-f', 'wav', '-y', g]); renameSync(g, h); } });
    }
  }
  for (const m of [...Object.keys(MUZIK).map(k => ['muzik', k]), ...Object.keys(AMB).map(k => ['amb', k])]) {
    if (!isler.some(i => basename(i.anahtar) === m[1])) hata('ses', 'oyun-son/js/ses-v51-harita.js', m[1], 'haritada var, audio/ altında dosyası yok');
  }

  const spriteSay = spritelar.reduce((t, s) => t + Object.keys(s.harita).length, 0);
  console.log(`Ses: ${isler.length} tekil dosya (müzik ${isler.filter(i => i.tur === 'muzik').length}, ambiyans ${isler.filter(i => i.tur === 'ambiyans').length}, diğer ${isler.filter(i => i.tur === 'ses-dosya').length}), ${spritelar.length} sprite → ${spriteSay} klip`);
  if (KURU) {
    for (const i of isler) console.log(`  [kuru] ${i.tur}\t${i.anahtar}\t${i.kaynak} → cikti/${i.cikti}`);
    for (const s of spritelar) for (const [k, [bas, sure]] of Object.entries(s.harita)) console.log(`  [kuru] ${s.tur}\t${k}\t${goreli(s.dosya)} ${bas}+${sure} sn → cikti/${s.klasor}/${guvenliAd(k)}.wav`);
    return kayitlar;
  }

  await havuz(isler, Math.min(4, ES_ZAMANLI), async i => {
    try {
      const h = join(CIKTI, i.cikti);
      mkdirSync(dirname(h), { recursive: true });
      await i.yap(h);
      const b = readFileSync(h);
      const bilgi = i.cikti.endsWith('.wav') ? wavBilgi(b) : {};
      if (bilgi.sure_sn != null && i.beklenenSure != null && Math.abs(bilgi.sure_sn - i.beklenenSure) > 1) uyarilar.push(`${i.anahtar}: süre ${bilgi.sure_sn} sn, harita ${i.beklenenSure} sn`);
      kayitlar.push({ anahtar: i.anahtar, tur: i.tur, kaynak_bicim: i.kaynak_bicim, kaynak: i.kaynak, cikti: i.cikti, genislik: null, yukseklik: null, bayt: b.length, sha256: sha256(b), ...bilgi });
    } catch (e) { hata('ses', i.kaynak, i.anahtar, e.message); }
  });

  // Sprite: bir kez mono 44.1 kHz PCM'e çöz, haritadaki [başlangıç, süre] ile örnek düzeyinde kes.
  for (const s of spritelar) {
    if (!existsSync(s.dosya)) { hata('ses', goreli(s.dosya), '-', 'sprite dosyası yok'); continue; }
    let pcm;
    try { pcm = (await calistir(FFMPEG, ['-hide_banner', '-v', 'error', '-i', s.dosya, '-vn', '-ac', '1', '-ar', String(SES_HZ), '-f', 's16le', '-c:a', 'pcm_s16le', 'pipe:1'])).out; }
    catch (e) { hata('ses', goreli(s.dosya), '-', e.message); continue; }
    const toplam = pcm.length / 2;
    for (const [k, r] of Object.entries(s.harita)) {
      try {
        if (!Array.isArray(r) || r.length < 2 || !(r[1] > 0)) throw new Error('geçersiz konum: ' + JSON.stringify(r));
        const a = Math.round(r[0] * SES_HZ), n = Math.round(r[1] * SES_HZ);
        if (a + n > toplam) throw new Error(`klip dosya sonunu aşıyor (${r[0]}+${r[1]} sn > ${(toplam / SES_HZ).toFixed(2)} sn)`);
        const wav = wavOlustur(pcm.subarray(a * 2, (a + n) * 2), 1, SES_HZ);
        const cikti = `${s.klasor}/${guvenliAd(k)}.wav`;
        mkdirSync(join(CIKTI, s.klasor), { recursive: true });
        writeFileSync(join(CIKTI, cikti), wav);
        kayitlar.push({ anahtar: `${s.klasor}/${k}`, tur: s.tur, kaynak_bicim: 'opus-ogg', kaynak: `${goreli(s.dosya)}@${r[0]}+${r[1]}sn`, cikti, genislik: null, yukseklik: null, bayt: wav.length, sha256: sha256(wav), kanal: 1, ornek_hizi: SES_HZ, sure_sn: +(n / SES_HZ).toFixed(3) });
      } catch (e) { hata('ses', goreli(s.dosya), k, e.message); }
    }
  }
  return kayitlar;
}

// ---------- 5. dokuz dilim ----------
async function dilimleriIsle(gorselKayitlari) {
  const kayitlar = [];
  let j;
  try { j = JSON.parse(readFileSync(DILIM_KAYNAK, 'utf8')); } catch (e) { hata('dilim', goreli(DILIM_KAYNAK), '-', e.message); return { kayitlar, dilim: null }; }
  const kitDizini = join(dirname(DILIM_KAYNAK), 'kit');
  const v16 = gorselKayitlari.filter(k => k.anahtar.startsWith('p35/v16-'));
  const sonuc = {};
  for (const [ad, v] of Object.entries(j)) {
    if (!v || typeof v !== 'object' || !v.border_image_slice) continue; // üst bilgi alanları (surum vb.)
    const b = v.border_image_slice;
    if (![b.left, b.bottom, b.right, b.top].every(Number.isFinite)) { hata('dilim', goreli(DILIM_KAYNAK), ad, 'border_image_slice eksik'); continue; }
    const [w, h] = v.piksel_olcu || [];
    if (b.left + b.right >= w || b.top + b.bottom >= h) uyarilar.push(`dilim ${ad}: kenarlar toplamı görsel boyutunu aşıyor`);
    const kayit = { kaynak_boyut: [w, h], border: [b.left, b.bottom, b.right, b.top] };
    // Asıl kaynak (_tasarim/p35-v16/kit) → PNG; sınır bu dosyanın piksellerine göredir.
    const kaynak = join(kitDizini, basename(v.dosya_webp || ''));
    if (v.dosya_webp && existsSync(kaynak)) {
      const cikti = `dilim/${guvenliAd(ad)}.png`;
      kayit.cikti = cikti;
      if (!KURU) {
        try {
          const s = await pngYaz(readFileSync(kaynak), join(CIKTI, cikti));
          if (s.genislik !== w || s.yukseklik !== h) hata('dilim', goreli(kaynak), ad, `ölçü dosyasında ${w}x${h}, görsel ${s.genislik}x${s.yukseklik}`);
          kayitlar.push({ anahtar: 'dilim/' + ad, tur: 'dilim-kaynak', kaynak_bicim: 'webp', kaynak: goreli(kaynak), cikti, ...s, border: kayit.border });
        } catch (e) { hata('dilim', goreli(kaynak), ad, e.message); delete kayit.cikti; }
      }
    } else uyarilar.push(`dilim ${ad}: kaynak görsel ${v.dosya_webp} _tasarim/p35-v16/kit altında yok`);
    // Oyundaki v16 paketinde aynı parça (anahtar adından tahmin): boyutu farklıysa sınır ölçeklenir.
    const m = /^(Ortak|Elentha|Kragmir)_(.+?)_v16_9slice$/.exec(ad);
    if (m) {
      const govde = m[2].replace(/_/g, '-');
      const ek = m[1] === 'Elentha' ? '@sancak' : m[1] === 'Kragmir' ? '@ocak' : '';
      const es = v16.find(k => k.anahtar.endsWith('/' + govde + ek));
      if (es) {
        const sx = es.genislik / w, sy = es.yukseklik / h;
        kayit.oyun_paketi = { anahtar: es.anahtar, cikti: es.cikti, boyut: [es.genislik, es.yukseklik], border: [Math.round(b.left * sx), Math.round(b.bottom * sy), Math.round(b.right * sx), Math.round(b.top * sy)] };
      }
    }
    sonuc[ad] = kayit;
  }
  const dilim = {
    _aciklama: 'Unity Sprite Editor border değerleri: [sol, alt, sağ, üst] piksel (Vector4 x=sol, y=alt, z=sağ, w=üst). Kaynak: oyun-son/_tasarim/p35-v16/KORANT_V16_DOKUZ_DILIM_OLCULERI.json (CSS border-image-slice üst/sağ/alt/sol). "border" kaynak_boyut içindir; oyun_paketi.border aynı parçanın oyundaki (v16 .bin) boyutuna ölçeklenmiştir. Üretici: unity/tools/varlik_cikar.mjs',
    parcalar: sonuc,
  };
  console.log(`Dokuz dilim: ${Object.keys(sonuc).length} parça (${Object.values(sonuc).filter(x => x.oyun_paketi).length} tanesi oyundaki v16 paketiyle eşleşti)`);
  return { kayitlar, dilim };
}

// ---------- ana akış ----------
const t0 = Date.now();
if (PAKET_SINA) {
  binIsleri();
  for (const h of hatalar) console.error(h.kaynak,h.anahtar,h.neden);
  process.exit(hatalar.length ? 2 : 0);
}
if (!existsSync(FFMPEG)) { console.error('ffmpeg bulunamadı: ' + FFMPEG); process.exit(1); }
if (!KURU) mkdirSync(CIKTI, { recursive: true });

let eski = { varliklar: [] };
if (existsSync(LISTE)) { try { eski = JSON.parse(readFileSync(LISTE, 'utf8')); } catch (e) { uyarilar.push('eski liste okunamadı, baştan yazılacak: ' + e.message); } }
const bolumOf = t => t === 'dilim-kaynak' ? 'dilim' : ['muzik', 'ambiyans', 'ses-dosya', 'sfx-klip', 'npc-klip'].includes(t) ? 'ses' : 'gorsel';

let gorsel = [], sesK = [], dilimK = [], dilim = null;
if (calis('gorsel')) gorsel = await gorselleriIsle();
if (calis('ses')) sesK = await sesleriIsle();
if (calis('dilim')) {
  const v16 = gorsel.length ? gorsel : (eski.varliklar || []).filter(k => bolumOf(k.tur) === 'gorsel');
  if (!gorsel.length && !v16.length) uyarilar.push('dilim: görsel listesi yok; oyun paketi eşleştirmesi yapılamadı (önce --yalniz=gorsel çalıştırın)');
  ({ kayitlar: dilimK, dilim } = await dilimleriIsle(v16));
}

if (UNITY_SES) {
  for (const h of hatalar) console.error(h);
  for (const u of uyarilar) console.warn(u);
  if (hatalar.length || uyarilar.length) throw new Error('Ses çıkarımı eksik');
  const { sesleriDogrula } = await import('./ses_dogrula.mjs');
  const sfx = join(OYUN,'js','sfx.js');
  await sesleriDogrula({
    kok:CIKTI, ffmpeg:FFMPEG, calistir,
    beklenen:eski.varliklar.filter(x=>bolumOf(x.tur)==='ses'),
    esleme:disaAktarim(sfx,'V51_SFX_ESLEME'),
    ezgi:disaAktarim(sfx,'V51_TEK_MUZIK'),
    duzelt:disaAktarim(sfx,'V51_FG_DUZELT'),
    replik:disaAktarim(join(OYUN,'js','ses-v51-harita.js'),'NPC_METIN'),
    lisans:join(OYUN,'audio','v51','LICENSE-ACE-STEP-MIT.txt')
  });
  process.exit(0);
}
const yeni = [...gorsel, ...sesK, ...dilimK];
const tutulan = (eski.varliklar || []).filter(k => !calis(bolumOf(k.tur)));
const varliklar = [...tutulan, ...yeni].sort((a, b) => a.cikti < b.cikti ? -1 : a.cikti > b.cikti ? 1 : 0);

const ozet = {};
for (const k of varliklar) { const o = ozet[k.tur] ||= { adet: 0, bayt: 0 }; o.adet++; o.bayt += k.bayt; }
const toplamBayt = varliklar.reduce((t, k) => t + k.bayt, 0);

if (!KURU) {
  const hataKaydi = hatalar.map(h => ({ ...h }));
  const liste = {
    _aciklama: 'unity/tools/varlik_cikar.mjs üretir; elle düzenlemeyin. cikti yolları unity/cikti/ köküne göredir (o klasör depoda yoktur, araçla yeniden üretilir). sha256 çıktı dosyasınındır.',
    ozet: { toplam: varliklar.length, toplam_bayt: toplamBayt, turler: ozet, hata_sayisi: hatalar.length },
    hatalar: hataKaydi,
    varliklar,
  };
  // Her varlık tek satır: farklar okunaklı kalsın.
  const satirlar = JSON.stringify({ ...liste, varliklar: [] }, null, 2).replace(/"varliklar": \[\]\n\}$/, '"varliklar": [\n' + varliklar.map(v => '    ' + JSON.stringify(v)).join(',\n') + '\n  ]\n}');
  writeFileSync(LISTE, satirlar + '\n');
  if (dilim) writeFileSync(DILIM_JSON, JSON.stringify(dilim, null, 2).replace(/\[\s+([\d,\s]+?)\s+\]/g, (m, a) => '[' + a.trim().split(/\s*,\s*/).join(', ') + ']') + '\n');
  writeFileSync(join(CIKTI, 'hatalar.json'), JSON.stringify({ hatalar, uyarilar }, null, 2) + '\n');
}

const mb = n => (n / 1048576).toFixed(1) + ' MB';
console.log('\n=== Özet' + (KURU ? ' (kuru: hiçbir dosya yazılmadı)' : '') + ' ===');
if (!KURU) {
  for (const [t, o] of Object.entries(ozet).sort()) console.log(`  ${t.padEnd(14)} ${String(o.adet).padStart(5)} dosya  ${mb(o.bayt)}`);
  console.log(`  ${'TOPLAM'.padEnd(14)} ${String(varliklar.length).padStart(5)} dosya  ${mb(toplamBayt)}${tutulan.length ? `  (${tutulan.length} tanesi önceki listeden korundu)` : ''}`);
}
console.log(`  Uyarı: ${uyarilar.length}`);
for (const u of uyarilar.slice(0, 40)) console.log('    - ' + u);
if (uyarilar.length > 40) console.log(`    … ${uyarilar.length - 40} uyarı daha (unity/cikti/hatalar.json)`);
console.log(`  Hata (atlanan girdi): ${hatalar.length}`);
const nedenler = {};
for (const h of hatalar) nedenler[h.neden] = (nedenler[h.neden] || 0) + 1;
for (const h of hatalar.slice(0, 40)) console.log(`    - [${h.bolum}] ${h.kaynak} ${h.anahtar}: ${h.neden}`);
if (hatalar.length > 40) console.log(`    … ${hatalar.length - 40} hata daha (unity/cikti/hatalar.json)`);
console.log(`  Süre: ${((Date.now() - t0) / 1000).toFixed(1)} sn`);
process.exit(hatalar.length ? 2 : 0);
