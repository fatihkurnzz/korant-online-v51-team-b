// V15 grafik paketi → ikili paketler (yayın dosya sınırı için 200 WebP yerine 9 dosya; v13_paketle.mjs kalıbı).
//   node tools/p35/v15_paketle.mjs
// Girdi : oyun-son/_tasarim/p35-v15/kit/*.webp (yayın dışı; KORANT_V15_GEMINI_NIHAI_TESLIM_11 webp/ dosyaları, BAYT AYNI)
//         oyun-son/_tasarim/p35-v15/V15_MANIFEST.csv (teslim manifesti; her girdinin SHA-256'sı bununla denetlenir)
// Çıktı : oyun-son/img/p35/v15-<paket>.bin + oyun-son/js/p35-v15-dizin.js + oyun-son/js/p35-v15-giris-dizin.js (ÜRETİLMİŞ, elle düzenleme)
// Anahtar: halk öneki, _vNN ve _9slice atılır, _ → -  (Elentha_halk_tepelik_cerceve_v15 → halk-tepelik-cerceve).
//          Madenci kareleri: madenci-kragmir_kaz_01_v15 → madenci-kaz-01 (yalnız Kragmir teslim edildi).
// Halka özgü parça halk paketinde (sancak/ocak, portre-<halk>) ek almadan; ortak pakete düşen halka özgü parça `anahtar@halk` olur
// (yükleyici etkin halkınkini --v15-<anahtar> olarak bağlar). Aynı CSS değişkenine iki kaynak düşerse araç HATA verir.
// Teslimde olup kullanılmayanlar (entegratör kararı) kit/ klasörüne hiç kopyalanmaz; yine de burada da reddedilir.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../oyun-son');
const GIR = path.join(KOK, '_tasarim/p35-v15/kit'), MAN = path.join(KOK, '_tasarim/p35-v15/V15_MANIFEST.csv');
const KULLANMA = /^(Elentha_taht_salonu_aydinlik_aday|Elentha_klan_komutani|Kragmir_klan_komutani|Kragmir_portre_buyucu_erkek|Kragmir_portre_sifaci_kadin|Ortak_menu_takvim)_v15/;
// Kit'te kalan ama yayına girmeyen parçalar: metinsiz sunucu paneli yalnız sunucu seçimi panelinde (.sv-panel) kullanılıyordu; panel kaldırıldı
// (05da583), parça açılış paketinde boşuna iniyordu (~44 KB; ön denetim CLEAN-16 / B13). Teslim baytı kit/ içinde korunur.
const YAYIN_DISI = /^Ortak_sunucu_paneli_metinsiz_v15/;
// Paket kuralları (ilk uyan). h: halk paketi (değişkenler yalnız o halkta yazılır)
const GIRIS = /^Ortak_yukleme_/;                                        // açılış ekranı (p35-v15-giris.js; ilk boyamadan sonra)
const OLUSTUR = /^(Elentha|Kragmir)_(olusturma_paneli|karakter_secme_isik_aday)_/; // yalnız yeni hesap / karakter seçme
const PORTRE = /^(Elentha|Kragmir)_portre_/;                             // ekran açılınca (v15Yukle('portre'))
const MEKAN = /^(Elentha_ahir_sicak_isik|Elentha_han_hanci|Kragmir_han_hanci|Kragmir_han_kizil_sancak|Ortak_maelis_dukkan_arkaplan)_/; // Ahır, Han, İksirci
const PVE = /^(Ortak_(bolge_|zindan_|dunya_baskini_|kristal_nobeti_|asama_rozeti_)|madenci-kragmir_)/; // Kapı penceresi + Maden (Kragmir)

// --- manifest (SHA-256 denetimi) ---
const csvSatir = s => { const o = []; let c = '', q = false; for (let i = 0; i < s.length; i++) { const ch = s[i];
  if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
  else if (ch === '"') q = true; else if (ch === ',') { o.push(c); c = ''; } else c += ch; } o.push(c); return o; };
const satirlar = fs.readFileSync(MAN, 'utf8').replace(/^﻿/, '').split(/\r?\n/).filter(Boolean).map(csvSatir);
const bas = satirlar.shift(), iD = bas.indexOf('dosya'), iS = bas.indexOf('sha256');
if (iD < 0 || iS < 0) throw new Error('manifest başlığı beklenmedik: ' + bas.join(','));
const SHA = new Map(satirlar.map(r => [path.basename(r[iD]), r[iS].trim().toLowerCase()]));

const P = {}; const ekle = (p, x) => (P[p] ||= []).push(x);
const dosyalar = fs.readdirSync(GIR).filter(f => f.endsWith('.webp')).sort();
if (!dosyalar.length) throw new Error('girdi yok: ' + GIR);
for (const f of dosyalar) {
  if (KULLANMA.test(f)) throw new Error('kullanılmayacak parça kit/ içinde: ' + f);
  if (YAYIN_DISI.test(f)) { console.log('yayın dışı (pakete girmez):', f); continue; }
  const b = fs.readFileSync(path.join(GIR, f)), sha = crypto.createHash('sha256').update(b).digest('hex');
  if (!SHA.has(f)) throw new Error('manifestte yok: ' + f);
  if (SHA.get(f) !== sha) throw new Error('SHA uyuşmuyor (teslimle bayt aynı değil): ' + f);
  let h = null, k;
  const mm = /^madenci-kragmir_([a-z]+)_(\d+)_v15\.webp$/.exec(f);
  if (mm) { h = 'ocak'; k = `madenci-${mm[1]}-${mm[2]}`; }
  else {
    const m = /^(Elentha|Kragmir|Ortak)_(.+?)\.webp$/.exec(f); if (!m) throw new Error('ad: ' + f);
    k = m[2].replace(/_v\d+/g, '').replace(/_9slice/g, '').replace(/_/g, '-');
    h = m[1] === 'Elentha' ? 'sancak' : m[1] === 'Kragmir' ? 'ocak' : null;
  }
  // paket: halk paketlerinde (sancak, ocak, portre-<halk>) anahtar eksiz; karışık paketlerde halka özgü parça anahtar@halk
  const p = GIRIS.test(f) ? 'giris' : OLUSTUR.test(f) ? 'olustur' : PORTRE.test(f) ? 'portre-' + h : MEKAN.test(f) ? 'mekan' : PVE.test(f) ? 'pve' : h || 'ortak';
  const halkPaketi = p === 'sancak' || p === 'ocak' || p.startsWith('portre-');
  ekle(p, { k: h && !halkPaketi ? k + '@' + h : k, ad: k, h, b, f });
}
// Çakışma: aynı --v15-<ad> değişkenini iki parça besleyemez (aynı halk kapsamında). Ortak (h=null) her iki halkı kapsar.
const kapsam = new Map();
for (const [p, l] of Object.entries(P)) for (const x of l) for (const hh of x.h ? [x.h] : ['sancak', 'ocak']) {
  const z = x.ad + '|' + hh; if (kapsam.has(z)) throw new Error(`çakışan anahtar: ${x.ad} (${hh}) — ${kapsam.get(z)} ve ${x.f}`); kapsam.set(z, x.f);
}
const SIRA = ['giris', 'sancak', 'ocak', 'ortak', 'olustur', 'portre-sancak', 'portre-ocak', 'mekan', 'pve'];
for (const p of Object.keys(P)) if (!SIRA.includes(p)) throw new Error('beklenmeyen paket: ' + p);
// eski v15-*.bin çıktıları (adı değişen paket kalmasın)
for (const f of fs.readdirSync(path.join(KOK, 'img/p35'))) if (/^v15-.*\.bin$/.test(f) && !P[f.slice(4, -4)]) fs.unlinkSync(path.join(KOK, 'img/p35', f));
const D = {}; let top = 0;
for (const p of SIRA) { const l = P[p]; if (!l) continue;
  const buf = Buffer.concat(l.map(x => x.b)), v = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(KOK, `img/p35/v15-${p}.bin`), buf); top += buf.length;
  let o = 0; D[p] = { u: `img/p35/v15-${p}.bin?v=${v}`, ...(p === 'sancak' || p === 'ocak' ? { h: p } : p.startsWith('portre-') ? { h: p.slice(7) } : {}),
    v: l.map(x => { const r = [x.k, o, x.b.length]; o += x.b.length; return r; }) };
  console.log(('v15-' + p).padEnd(18), String(l.length).padStart(3), 'parça', String(buf.length).padStart(9), 'bayt');
}
console.log('toplam', dosyalar.length, 'parça', top, 'bayt,', Object.keys(D).length, 'paket');
const BAS = '// OTOMATİK ÜRETİLİR (tools/p35/v15_paketle.mjs) — elle düzenleme. [anahtar, ofset, uzunluk]; adresler sayfaya göredir.\n';
const { giris, ...digeri } = D;
fs.writeFileSync(path.join(KOK, 'js/p35-v15-dizin.js'), BAS + '// h: halk paketi (değişkenler yalnız o halkta yazılır); anahtar@halk: karışık pakette halka özgü parça.\nexport const V15 = ' + JSON.stringify(digeri) + ';\n');
fs.writeFileSync(path.join(KOK, 'js/p35-v15-giris-dizin.js'), BAS + '// Yalnız açılış ekranı paketi (1. aşama paketine girer; küçük tutulur).\nexport const V15_GIRIS = ' + JSON.stringify(giris) + ';\n');
