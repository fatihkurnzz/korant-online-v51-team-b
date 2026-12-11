// V16 REV02 grafik paketi → ikili paketler (yayın dosya sınırı için 48 WebP yerine 3 dosya; v15_paketle.mjs kalıbı).
//   node tools/p35/v16_paketle.mjs
// Girdi : oyun-son/_tasarim/p35-v16/kit/*.webp (yayın dışı; KORANT_V16_REV02_GEMINI_NIHAI_GRAFIK_TESLIM webp/ dosyaları, BAYT AYNI)
//         oyun-son/_tasarim/p35-v16/V16_MANIFEST.csv (teslim manifesti; her girdinin SHA-256'sı bununla denetlenir)
// Çıktı : oyun-son/img/p35/v16-<paket>.bin + oyun-son/js/p35-v16-dizin.js (ÜRETİLMİŞ, elle düzenleme)
// Anahtar: halk öneki, _v16 ve _9slice atılır, _ → -. Halka özgü eş parçalar ortak ada bağlanır (AD): iki halkın arması `arma`,
//          sancağı `sancak` olur; pakette `anahtar@halk` durur, yükleyici etkin halkınkini --v16-<anahtar> olarak yazar.
// Paketler: ortak (ikon/rozet/arma/sancak/kaide; boşta iner) · kit (9-dilim çerçeveler, VS panelleri, nöbet dekoru; ortak paketin ardından arkada iner).
// Teslimde olup pakete girmeyenler: V16-41 (arşivde yok; açılış korunur), V16-42 (isteğe bağlı Elentha maden sahnesi; mevcut sahneler korunur).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../oyun-son');
const GIR = path.join(KOK, '_tasarim/p35-v16/kit'), MAN = path.join(KOK, '_tasarim/p35-v16/V16_MANIFEST.csv');
const KULLANMA = /^Ortak_(maden_sahne_arka_plan|acilis_arka_plan_temiz)_v16/;
const AD = { 'arma-cift-basli-kartal': 'arma', 'arma-alevli-goz': 'arma', 'han-lacivert-sancak': 'sancak', 'sancak-alevli-goz': 'sancak' };
const SAHNE = /_taht_salonu_bos_/;
// Entegrasyonda RET edilen (pakete girmeyen) parçalar; gerekçeler docs/B_KOORDINASYON/kanit_fable/v51k/asama2/V16_KARAR.md
const RET = /^(Ortak_(ahsap_parsomen_panel|koyu_demir_savas_panel|koleksiyon_kart_cerceve|gorev_satir_karti|harita_bilgi_karti|harita_pin_(boss|maden|sehir|zindan)|harita_secim_halkasi|maden_vagon_dolu|maden_kristal_kumesi|durum_tamamlandi)|Kragmir_taht_salonu_bos)_v16/;
const KIT = /(_9slice|_vs_|_maden_vagon|_maden_kristal|_kristal_nobeti_baslik)/;

const csvSatir = s => { const o = []; let c = '', q = false; for (let i = 0; i < s.length; i++) { const ch = s[i];
  if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
  else if (ch === '"') q = true; else if (ch === ',') { o.push(c); c = ''; } else c += ch; } o.push(c); return o; };
const satirlar = fs.readFileSync(MAN, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean).map(csvSatir);
const bas = satirlar.shift(), iD = bas.indexOf('dosya_adi_webp'), iS = bas.indexOf('sha256_webp');
if (iD < 0 || iS < 0) throw new Error('manifest başlığı beklenmedik: ' + bas.join(','));
const SHA = new Map(satirlar.map(r => [path.basename(r[iD]), (r[iS] || '').trim().toLowerCase()]));

const P = {}; const ekle = (p, x) => (P[p] ||= []).push(x);
const dosyalar = fs.readdirSync(GIR).filter(f => f.endsWith('.webp')).sort();
if (!dosyalar.length) throw new Error('girdi yok: ' + GIR);
for (const f of dosyalar) {
  if (KULLANMA.test(f)) throw new Error('kullanılmayacak parça kit/ içinde: ' + f);
  const b = fs.readFileSync(path.join(GIR, f)), sha = crypto.createHash('sha256').update(b).digest('hex');
  if (!SHA.has(f)) throw new Error('manifestte yok: ' + f);
  if (SHA.get(f) !== sha) throw new Error('SHA uyuşmuyor (teslimle bayt aynı değil): ' + f);
  if (RET.test(f)) continue; // SHA yine denetlendi; pakete alınmaz
  const m = /^(Elentha|Kragmir|Ortak)_(.+?)\.webp$/.exec(f); if (!m) throw new Error('ad: ' + f);
  let k = m[2].replace(/_v\d+/g, '').replace(/_9slice/g, '').replace(/_/g, '-'); k = AD[k] || k;
  const h = m[1] === 'Elentha' ? 'sancak' : m[1] === 'Kragmir' ? 'ocak' : null;
  ekle(SAHNE.test(f) ? 'sahne' : KIT.test(f) ? 'kit' : 'ortak', { k: h ? k + '@' + h : k, ad: k, h, b, f });
}
const kapsam = new Map();
for (const l of Object.values(P)) for (const x of l) for (const hh of x.h ? [x.h] : ['sancak', 'ocak']) {
  const z = x.ad + '|' + hh; if (kapsam.has(z)) throw new Error(`çakışan anahtar: ${x.ad} (${hh}) — ${kapsam.get(z)} ve ${x.f}`); kapsam.set(z, x.f);
}
const SIRA = ['ortak', 'kit', 'sahne'];
for (const f of fs.readdirSync(path.join(KOK, 'img/p35'))) if (/^v16-.*\.bin$/.test(f) && !P[f.slice(4, -4)]) fs.unlinkSync(path.join(KOK, 'img/p35', f));
const D = {}; let top = 0;
for (const p of SIRA) { const l = P[p]; if (!l) continue;
  const buf = Buffer.concat(l.map(x => x.b)), v = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(KOK, `img/p35/v16-${p}.bin`), buf); top += buf.length;
  let o = 0; D[p] = { u: `img/p35/v16-${p}.bin?v=${v}`, v: l.map(x => { const r = [x.k, o, x.b.length]; o += x.b.length; return r; }) };
  console.log(('v16-' + p).padEnd(12), String(l.length).padStart(3), 'parça', String(buf.length).padStart(9), 'bayt');
}
console.log('toplam', dosyalar.length, 'parça', top, 'bayt,', Object.keys(D).length, 'paket');
fs.writeFileSync(path.join(KOK, 'js/p35-v16-dizin.js'), '// OTOMATİK ÜRETİLİR (tools/p35/v16_paketle.mjs) — elle düzenleme. [anahtar, ofset, uzunluk]; adresler sayfaya göredir.\n'
  + '// anahtar@halk: halka özgü parça (etkin halkınki --v16-<anahtar> olur).\nexport const V16 = ' + JSON.stringify(D) + ';\n');
