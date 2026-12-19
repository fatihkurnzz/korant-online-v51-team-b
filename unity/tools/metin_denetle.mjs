// İş 9 · Türkçe glif, bozuk karakter (mojibake) ve düğme taşması denetimi. SALT OKUNUR: hiçbir dosyaya yazmaz
// (--json <yol> verilirse yalnız o rapor dosyasına yazar).
//
// Kapsam (yazi_dogrula.py'nin taramadıkları):
//   1. Oyuncuya ulaşabilen metin kaynakları: Assets/Scripts/**/*.cs dizgileri (yorumlar hariç), DunyaMotoru*.cs içine
//      gömülü JS'in dizgileri, StreamingAssets/js/shared/**/*.js dizgileri (yorum ve düzenli ifade hariç).
//   2. Yazı tipleri: eski uGUI Text (YerelKurulum: SourceSerif4-Bold başlık, Roboto-Medium metin) bütün karakterleri;
//      TextMeshPro statik atlası için karakter_kumesi.txt, altı TTF'nin ve TMP genel yedeği KorantSembol.ttf'nin cmap tablosu
//      (fontTools gerekmez). Not: statik atlas BMP dışını (🔥 🛡) almaz (YaziTipiUretici.KarakterKumesi).
//   3. Türkçe harfler (ÇçĞğİıÖöŞşÜü) her TTF'de ve kümede zorunludur: eksikse çıkış 1.
//   4. Mojibake (UTF-8'in Latin-1 sanılması: "Ã§", "Ä±", "Å", "â€", U+FFFD, "i"+U+0307): bulunursa çıkış 1.
//   5. Tus(...) çağrılarındaki sabit düğme adları için kaba taşma adayı (Play Mode'da doğrulanmalı, geçti sayılmaz).
// Kullanım: node unity/tools/metin_denetle.mjs [--kok <unity dizini>] [--json <rapor.json>] [--ayrinti]
// Çıkış: 0 temiz · 1 kritik (Türkçe glif eksik, mojibake) · 2 yalnız uyarı (sembol glifi eksik, taşma adayı).
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (ad, vars) => { const i = process.argv.indexOf(ad); return i > 0 ? process.argv[i + 1] : vars; };
const UNITY = resolve(arg('--kok', join(dirname(fileURLToPath(import.meta.url)), '..')));
const ASSETS = join(UNITY, 'KorantKesit', 'Assets');
const AYRINTI = process.argv.includes('--ayrinti');
const TURKCE = 'ÇçĞğİıÖöŞşÜü';

// ---------- TTF cmap okuyucu (biçim 4 ve 12) + hmtx ilerlemeleri ----------
function ttf(yol) {
  const b = readFileSync(yol);
  const n = b.readUInt16BE(4), tablo = {};
  for (let i = 0; i < n; i++) {
    const o = 12 + i * 16;
    tablo[b.toString('latin1', o, o + 4)] = { ofs: b.readUInt32BE(o + 8), len: b.readUInt32BE(o + 12) };
  }
  if (!tablo.cmap) throw Error(yol + ': cmap yok');
  const harita = new Map(), c = tablo.cmap.ofs, alt = b.readUInt16BE(c + 2);
  let secilen = null;
  for (let i = 0; i < alt; i++) {
    const p = b.readUInt16BE(c + 4 + i * 8), e = b.readUInt16BE(c + 6 + i * 8), o = c + b.readUInt32BE(c + 8 + i * 8);
    const bicim = b.readUInt16BE(o);
    if ((p === 3 && (e === 10 || e === 1)) || p === 0) {
      if (bicim === 12 && (!secilen || secilen.bicim !== 12)) secilen = { o, bicim };
      else if (bicim === 4 && !secilen) secilen = { o, bicim };
    }
  }
  if (!secilen) throw Error(yol + ': Unicode cmap yok');
  const o = secilen.o;
  if (secilen.bicim === 4) {
    const seg = b.readUInt16BE(o + 6) / 2, son = o + 14, bas = son + seg * 2 + 2, del = bas + seg * 2, ro = del + seg * 2;
    for (let i = 0; i < seg; i++) {
      const e = b.readUInt16BE(son + i * 2), s = b.readUInt16BE(bas + i * 2), d = b.readInt16BE(del + i * 2), r = b.readUInt16BE(ro + i * 2);
      for (let k = s; k <= e && k !== 0xffff; k++) {
        let g;
        if (r === 0) g = (k + d) & 0xffff;
        else { g = b.readUInt16BE(ro + i * 2 + r + (k - s) * 2); if (g) g = (g + d) & 0xffff; }
        if (g) harita.set(k, g);
      }
    }
  } else {
    const grup = b.readUInt32BE(o + 12);
    for (let i = 0; i < grup; i++) {
      const s = b.readUInt32BE(o + 16 + i * 12), e = b.readUInt32BE(o + 20 + i * 12), g = b.readUInt32BE(o + 24 + i * 12);
      for (let k = s; k <= e; k++) if (g + k - s) harita.set(k, g + k - s);
    }
  }
  const upm = b.readUInt16BE(tablo.head.ofs + 18);
  const hh = tablo.hhea.ofs, asc = b.readInt16BE(hh + 4), desc = b.readInt16BE(hh + 6), nH = b.readUInt16BE(hh + 34);
  const ilerle = g => b.readUInt16BE(tablo.hmtx.ofs + Math.min(g, nH - 1) * 4);
  return { harita, upm, satir: (asc - desc) / upm, en: s => [...s].reduce((t, ch) => t + ilerle(harita.get(ch.codePointAt(0)) || 0), 0) / upm };
}

// ---------- Kaynak tarayıcılar ----------
// C#: dizgi içeriklerini (normal, @verbatim, $interpolated) satır numarasıyla döndürür; yorumları atlar.
function csDizgileri(k) {
  const out = []; let i = 0, satir = 1;
  const ilerle = n => { for (let j = 0; j < n; j++) if (k[i + j] === '\n') satir++; i += n; };
  while (i < k.length) {
    const c = k[i], n = k[i + 1];
    if (c === '/' && n === '/') { while (i < k.length && k[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { const s = k.indexOf('*/', i + 2); ilerle((s < 0 ? k.length : s + 2) - i); continue; }
    if (c === "'") { const m = /^'(\\.|[^'\\])'/.exec(k.slice(i, i + 12)); if (m) { out.push({ s: m[1], satir }); ilerle(m[0].length); continue; } }
    let v = false, d = false, j = i;
    while (k[j] === '@' || k[j] === '$') { if (k[j] === '@') v = true; else d = true; j++; }
    if (k[j] === '"' && (j === i || /[^\w]/.test(k[i - 1] || ' '))) {
      const bas = satir; ilerle(j - i + 1); let s = '';
      while (i < k.length) {
        const ch = k[i];
        if (v && ch === '"' && k[i + 1] === '"') { s += '"'; ilerle(2); continue; }
        if (!v && ch === '\\') { s += k[i + 1]; ilerle(2); continue; }
        if (d && ch === '{' && k[i + 1] !== '{') { let derin = 1; ilerle(1); while (i < k.length && derin) { if (k[i] === '{') derin++; if (k[i] === '}') derin--; ilerle(1); } s += ' '; continue; }
        if (ch === '"') { ilerle(1); break; }
        s += ch; ilerle(1);
      }
      out.push({ s, satir: bas, verbatim: v });
      continue;
    }
    ilerle(1);
  }
  return out;
}
// JS: dizgi ve şablon parçaları; yorumlar ve düzenli ifade değişmezleri atlanır.
function jsDizgileri(k, satir0 = 1) {
  const out = []; let i = 0, satir = satir0, onceki = '';
  const ilerle = n => { for (let j = 0; j < n; j++) if (k[i + j] === '\n') satir++; i += n; };
  while (i < k.length) {
    const c = k[i], n = k[i + 1];
    if (c === '/' && n === '/') { while (i < k.length && k[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { const s = k.indexOf('*/', i + 2); ilerle((s < 0 ? k.length : s + 2) - i); continue; }
    if (c === '/' && (onceki === '' || /[(,=:[!&|?{};+\-*%<>~^]$/.test(onceki) || /\b(return|typeof|case|in|of)$/.test(onceki))) {
      ilerle(1); let sinif = false;
      while (i < k.length && k[i] !== '\n') { const ch = k[i]; if (ch === '\\') { ilerle(2); continue; } if (ch === '[') sinif = true; else if (ch === ']') sinif = false; else if (ch === '/' && !sinif) { ilerle(1); break; } ilerle(1); }
      while (/[a-z]/.test(k[i] || '')) ilerle(1);
      onceki = 'x'; continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      const bas = satir; ilerle(1); let s = '', derin = 0;
      while (i < k.length) {
        const ch = k[i];
        if (ch === '\\') { s += k[i + 1]; ilerle(2); continue; }
        if (c === '`' && ch === '$' && k[i + 1] === '{') { s += ' '; ilerle(2); derin = 1; while (i < k.length && derin) { if (k[i] === '{') derin++; else if (k[i] === '}') derin--; else if (k[i] === '`') { const ic = jsDizgileri(k.slice(i, k.indexOf('`', i + 1) + 1), satir); out.push(...ic); ilerle(k.indexOf('`', i + 1) + 1 - i); continue; } else if (k[i] === "'" || k[i] === '"') { const q = k[i]; let j = i + 1; while (j < k.length && k[j] !== q && k[j] !== '\n') j += k[j] === '\\' ? 2 : 1; out.push({ s: k.slice(i + 1, j), satir }); ilerle(j + 1 - i); continue; } ilerle(1); } continue; }
        if (ch === c) { ilerle(1); break; }
        if (c !== '`' && ch === '\n') break;
        s += ch; ilerle(1);
      }
      out.push({ s, satir: bas }); onceki = 'x'; continue;
    }
    if (!/\s/.test(c)) onceki = (onceki + c).slice(-8);
    ilerle(1);
  }
  return out;
}
const tara = (d, uzanti) => readdirSync(d).flatMap(a => { const y = join(d, a); return statSync(y).isDirectory() ? tara(y, uzanti) : uzanti.test(a) ? [y] : []; });

// ---------- 1. Metin derlemi ----------
const kullanim = new Map(); // karakter → [{dosya, satir, ornek}]
const ekle = (dosya, satir, s) => {
  for (const ch of s) {
    const kod = ch.codePointAt(0);
    if (kod < 0x20 || (kod >= 0x7f && kod < 0xa0)) continue;
    if (!kullanim.has(ch)) kullanim.set(ch, []);
    const l = kullanim.get(ch); if (l.length < 6) l.push({ dosya, satir, ornek: s.slice(0, 70) });
  }
};
const csDosyalari = tara(join(ASSETS, 'Scripts'), /\.cs$/);
let jsGomulu = 0;
for (const y of csDosyalari) {
  const k = readFileSync(y, 'utf8'), ad = relative(UNITY, y);
  for (const d of csDizgileri(k)) {
    // DunyaMotoru*.cs içindeki büyük verbatim dizgiler JS kaynağıdır: önce JS dizgilerine ayrılır.
    if (d.verbatim && d.s.length > 200 && /DunyaMotoru|YerelAyar/.test(ad)) { jsGomulu++; for (const j of jsDizgileri(d.s, d.satir)) ekle(ad, j.satir, j.s); }
    else ekle(ad, d.satir, d.s);
  }
}
const jsDosyalari = tara(join(ASSETS, 'StreamingAssets', 'js'), /\.js$/);
for (const y of jsDosyalari) for (const j of jsDizgileri(readFileSync(y, 'utf8'))) ekle(relative(UNITY, y), j.satir, j.s);

// ---------- 2. Yazı tipleri ----------
const FONT = join(ASSETS, '_Korant', 'Fonts');
const fontlar = Object.fromEntries(['Roboto-Medium', 'SourceSerif4-Bold', 'SourceSerif4-SemiBold', 'SourceSerif4-Regular', 'Cinzel-Bold', 'Cinzel-Black']
  .map(a => [a, ttf(join(FONT, a + '.ttf'))]));
// TMP genel yedeği: SembolYedegi.cs KorantSembol SDF'yi altı yazı tipinin ve TMP_Settings'in yedek listesine ekler.
const sembol = ttf(join(ASSETS, '_Korant', 'Ayarlar', 'Tema', 'Sembol', 'KorantSembol.ttf'));
const kume = new Set([...readFileSync(join(UNITY, 'tools', 'karakter_kumesi.txt'), 'utf8').split(/\r?\n/).filter(s => !s.startsWith('#')).join('')]);
const ESKI = ['Roboto-Medium', 'SourceSerif4-Bold']; // YerelKurulum.cs: uGUI Text (Yazi(..., buyuk) → başlık)
const kritik = [], uyari = [];
for (const [ad, f] of Object.entries(fontlar)) {
  const eksik = [...TURKCE].filter(c => !f.harita.has(c.codePointAt(0)));
  if (eksik.length) kritik.push(`${ad}.ttf Türkçe harf eksik: ${eksik.join(' ')}`);
}
const kumeTr = [...TURKCE].filter(c => !kume.has(c));
if (kumeTr.length) kritik.push('karakter_kumesi.txt Türkçe harf eksik: ' + kumeTr.join(' '));
const yalnizSembol = ch => !/[\p{L}\p{N}]/u.test(ch);
const glifEksik = {};
for (const [ch, yer] of [...kullanim].sort()) {
  if (ch.codePointAt(0) < 0x80) continue;
  const eskiEksik = ESKI.filter(a => !fontlar[a].harita.has(ch.codePointAt(0)));
  const tmpEksik = Object.keys(fontlar).filter(a => !fontlar[a].harita.has(ch.codePointAt(0)));
  const kumede = kume.has(ch), sembolde = sembol.harita.has(ch.codePointAt(0));
  if (!eskiEksik.length && kumede) continue;
  const kayit = { kod: 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'), eskiEksik, tmpEksik, kumede, sembolde, yer };
  glifEksik[ch] = kayit;
  const satir = `${ch} ${kayit.kod}: uGUI eksik [${eskiEksik.join(', ') || '-'}], TMP kümede ${kumede ? 'var' : 'YOK'}, TTF eksik [${tmpEksik.join(', ') || '-'}], KorantSembol ${sembolde ? 'var' : 'yok'} · ${yer[0].dosya}:${yer[0].satir}`;
  // Harf/rakam eksikse okunamaz ad oluşur: kritik. Sembol (ok, yıldız) eksikse sistem yedeğine kalır: uyarı.
  (yalnizSembol(ch) || ch.codePointAt(0) > 0xffff ? uyari : kritik).push('Glif ' + satir);
}

// ---------- 3. Mojibake ----------
const MOJI = [[/Ã[\u0080-\u00bf§¶¼‡–œŸ]/u, 'UTF-8→Latin-1 (Ã·)'], [/Ä[±°Ÿž\u009f\u00b1]/u, 'UTF-8→Latin-1 (Ä·)'], [/Å[Ÿž\u009f\u009e]/u, 'UTF-8→Latin-1 (Å·)'],
  [/â€[™œ\u009d“”¦˜]/u, 'UTF-8→CP1252 (â€·)'], [/\uFFFD/u, 'U+FFFD yerine konan karakter'], [/i\u0307/u, 'i + birleşik nokta (U+0307)'], [/[\u0080-\u009f]/u, 'C1 denetim karakteri']];
const mojibake = [];
const metinDosyalari = [...csDosyalari, ...jsDosyalari, ...tara(join(UNITY, 'tools'), /\.(json|txt|md)$/),
  ...tara(ASSETS, /\.(json|txt)$/), ...tara(UNITY, /^[^/]*\.md$/).filter(y => dirname(y) === UNITY)];
for (const y of [...new Set(metinDosyalari)]) {
  const satirlar = readFileSync(y, 'utf8').split('\n');
  satirlar.forEach((s, n) => { for (const [re, ad] of MOJI) { const m = re.exec(s); if (m) mojibake.push(`${relative(UNITY, y)}:${n + 1} ${ad}: …${s.slice(Math.max(0, m.index - 20), m.index + 20)}…`); } });
}
kritik.push(...mojibake.map(m => 'Mojibake ' + m));

// ---------- 4. Düğme taşma adayları (Tus(parent,"ad",x,y,w,h,...)) ----------
// Varsayım: üst dikdörtgen en fazla tuval kadar (1440×720 başvuru, eşleme .7; 667×375'te ≈1327×746 mantıksal piksel).
// Metin alanı .93w × .88h; uGUI en iyi sığdırma en az 15 punto. 15 puntoda kaç satır gerektiği ve sığan satır sayısı.
const TUVAL = { en: 1327, boy: 746 }, taşma = [], tumTuslar = [];
const tusRe = /\bTus\(\s*([^,()]+(?:\([^()]*\))?)\s*,\s*"((?:[^"\\]|\\.)*)"\s*,\s*([\d.]+)f?\s*,\s*([\d.]+)f?\s*,\s*([\d.]+)f?\s*,\s*([\d.]+)f?([^;]*)/g;
for (const y of csDosyalari.filter(y => /YerelGiris/.test(y))) {
  const k = readFileSync(y, 'utf8');
  // Üst dikdörtgeni aynı dosyadaki son "ad = Alan(ust,\"..\",x,y,w,h)" atamasından en çok 4 düzey çöz (bilinmeyen: tam tuval).
  const olcek = (ad, son, derin = 0) => {
    const ad0 = ad.replace(/\.transform$|\.gameObject$/, '').trim();
    if (derin > 4 || !/^\w+$/.test(ad0)) return { w: 1, h: 1, cozulen: 0 };
    const re = new RegExp('\\b' + ad0 + '\\s*=\\s*Alan\\(\\s*([^,]+?)\\s*,\\s*(?:"[^"]*"|[^,]+)\\s*,\\s*[-\\d.]+f?\\s*,\\s*[-\\d.]+f?\\s*,\\s*([\\d.]+)f?\\s*,\\s*([\\d.]+)f?', 'g');
    let bul = null; for (const a of k.slice(0, son).matchAll(re)) bul = a;
    if (!bul) return { w: 1, h: 1, cozulen: 0 };
    const u = olcek(bul[1], bul.index, derin + 1);
    return { w: u.w * +bul[2], h: u.h * +bul[3], cozulen: u.cozulen + 1 };
  };
  for (const m of k.matchAll(tusRe)) {
    const [, ust, ad, , , w0, h0, kalan] = m;
    const o = olcek(ust, m.index), w = +w0 * o.w, h = +h0 * o.h;
    const punto = +(/punto\s*:\s*(\d+)/.exec(kalan)?.[1] || /,\s*(\d{2})\s*\)?\s*$/.exec(kalan.split(')')[0])?.[1] || 25);
    const f = fontlar['Roboto-Medium'], genis = +w * .93 * TUVAL.en, yuk = +h * .88 * TUVAL.boy;
    const satir15 = Math.ceil(f.en(ad) * 15 / genis - 1e-9), sigan = Math.max(1, Math.floor(yuk / (15 * f.satir)));
    const tamPunto = Math.min(punto, Math.floor(genis / Math.max(1e-6, f.en(ad))));
    // Okuma boyutu (OkumaAyarlari.Punto: %112/%125) en çok puntoyu büyütür, en az 15 kalır (OkumaGolgesi.cs:26-28).
    const p125 = Math.floor((punto * 125 + 50) / 100), siniri = Math.floor(genis / Math.max(1e-6, f.en(ad))), kucultulur125 = siniri < p125;
    const kayit = { kucultulur125, p125, siniri, dosya: relative(UNITY, y), satir: k.slice(0, m.index).split('\n').length, ad, ust: ust.trim(), cozulenUst: o.cozulen, w: +w.toFixed(4), h: +h.toFixed(4), punto, gerekliSatir15: satir15, siganSatir: sigan, tekSatirPunto: tamPunto };
    tumTuslar.push(kayit);
    if (satir15 > sigan || tamPunto < 15) taşma.push(kayit);
  }
}
tumTuslar.sort((a, b) => a.tekSatirPunto / a.punto - b.tekSatirPunto / b.punto);
const tusOzet = { sabit: tumTuslar.length, ustCozulen: tumTuslar.filter(t => t.cozulenUst > 0).length, ustTamTuval: tumTuslar.filter(t => t.cozulenUst === 0).length,
  cokBuyukteKuculen: tumTuslar.filter(t => t.kucultulur125).map(t => `${t.ad} (${t.siniri}<${t.p125})`) };
taşma.sort((a, b) => a.tekSatirPunto - b.tekSatirPunto);
for (const t of taşma) uyari.push(`Taşma adayı "${t.ad}" ${t.dosya}:${t.satir} (w=${t.w}, h=${t.h}, punto ${t.punto}; tek satır için ${t.tekSatirPunto} punto, 15 puntoda ${t.gerekliSatir15} satır/${t.siganSatir} sığar; üst=${t.ust})`);

// ---------- Rapor ----------
const ozet = { unity: UNITY, csDosya: csDosyalari.length, gomuluJs: jsGomulu, jsDosya: jsDosyalari.length, ayriKarakter: kullanim.size,
  asciiDisi: [...kullanim.keys()].filter(c => c.codePointAt(0) >= 0x80).length, fontlar: Object.keys(fontlar), kume: kume.size,
  turkceHarf: TURKCE, kritik: kritik.length, uyari: uyari.length, tasmaAdayi: taşma.length, sabitTus: tumTuslar.length, mojibake: mojibake.length };
const js = arg('--json');
if (js) writeFileSync(js, JSON.stringify({ ozet, kritik, uyari, glifEksik, tasma: taşma, enSikiTuslar: tumTuslar.slice(0, 15), tusOzet }, null, 1) + '\n');
console.log(`Metin derlemi: ${ozet.csDosya} C# (${jsGomulu} gömülü JS), ${ozet.jsDosya} JS · ${ozet.ayriKarakter} ayrı karakter (${ozet.asciiDisi} ASCII dışı)`);
console.log(`Türkçe harfler (${TURKCE}) ${Object.keys(fontlar).length} TTF ve TMP kümesinde: ${kritik.some(k => /Türkçe harf/.test(k)) ? 'EKSİK' : 'tam'}`);
for (const k of kritik) console.log('KRİTİK ' + k);
for (const u of (AYRINTI ? uyari : uyari.slice(0, 40))) console.log('UYARI ' + u);
if (!AYRINTI && uyari.length > 40) console.log(`… ${uyari.length - 40} uyarı daha (--ayrinti)`);
console.log(`Düğme: ${tusOzet.sabit} sabit ad (${tusOzet.ustCozulen} üstü Alan zincirinden çözüldü, ${tusOzet.ustTamTuval} tam tuval varsayımı); "Çok büyük" (%125) okumada küçülen: ${tusOzet.cokBuyukteKuculen.length ? tusOzet.cokBuyukteKuculen.join(', ') : 'yok'}. Motor satır/etiket yazıları (dinamik) ölçülmez.`);
console.log(`Sonuç: ${kritik.length} kritik, ${uyari.length} uyarı (${taşma.length} taşma adayı, ${mojibake.length} mojibake)`);
process.exit(kritik.length ? 1 : uyari.length ? 2 : 0);
