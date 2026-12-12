// V51 B6 — V15 grafik paketi yükleyicisi (ortak katman). Parçalar img/p35/v15-*.bin içinde (tools/p35/v15_paketle.mjs; dizin
// js/p35-v15-dizin.js). Blob URL'ye çevrilip kök öğeye --v15-<anahtar> CSS değişkeni olarak yazılır. Bütün V15 kuralları
// `html.v15…` önekiyle ve `var(--v15-x, <eski>)` yedeğiyle yazılır (css/p35-v15.css, css/b3-g*.css): paket inmezse eski görünüş kalır.
//
// Paketler ve ne zaman indikleri (anahtar listesi: js/p35-v15-dizin.js; grup devri B6 ANAHTARLAR.md):
//   giris            açılış ekranı; js/p35-v15-giris.js (1. aşama) ilk boyamadan sonra indirir → html.v15-giris
//   sancak|ocak      etkin halkın UI parçaları (pencere arkası, tepelik, yetenek, lig, şan …) ┐ data-faction oluşunca, BOŞTA
//   ortak            HUD, menü, nadirlik yuvası, silüet, ödül ikonları, hava, premium, klan … ┘ ikisi inince html.v15
//   olustur          oluşturma paneli + karakter seçme ışığı (E/K)          v15Yukle('olustur')   → html.v15-olustur
//   portre-<halk>    8 + 6 portre (iki K portresi bilerek yok)               v15Yukle('portre'[, halk]) → html.v15-portre (etkin halk)
//   mekan            E ahır sıcak ışık, hancılar, K han sancağı, Maelis dükkânı  v15Yukle('mekan') → html.v15-mekan
//   pve              bölge/zindan/baskın/nöbet afişleri, aşama rozetleri + Kragmir madenci kareleri  v15Yukle('pve') → html.v15-pve
// Halk paketlerinin (sancak/ocak/portre-<halk>) değişkenleri yalnız o halk etkinken yazılır. Karışık paketlerde (olustur, mekan, pve)
// halka özgü parça `anahtar@halk` olarak durur; etkin halkınki --v15-<anahtar> olur. Halk değişirse değişkenler yeniden yazılır.
// Her paket inince window'a 'dd-v15' olayı ({detail:{paket}}) yayılır (ui-core açık pencereyi yeniden çizer).
// Kapatma: dd_v15='0' / ?v15=0 (dd_p35='0' / ?p35=0 da kapatır).
import { V15 } from './p35-v15-dizin.js';
import { v15Kapali, v15GirisUrl } from './p35-v15-giris.js';
import { r4Url } from './rev04.js';
// REV04: tam boyu yenilenen 12 kahramanın (Suikastçı/Büyücü/Şifacı) portresi AYNI yeni kişinin büstüdür (img/r4/kahraman.bin, anahtar
// kahraman:bust.<halk>.<sınıf>.<m|f>); Savaşçı portreleri ve paket hazır değilken/kapalıyken V15 portresi kalır. HUD, profil, VS, Meydan, listeler.
const R4_PORTRE = /^portre-(suikastci|buyucu|sifaci)-(erkek|kadin)$/, R4_SINIF = { suikastci: 'rogue', buyucu: 'mage', sifaci: 'priest' };
const r4Portre = (k, h) => { const m = h && R4_PORTRE.exec(k); return m ? r4Url(`kahraman:bust.${h}.${R4_SINIF[m[1]]}.${m[2] === 'kadin' ? 'f' : 'm'}`) : ''; };
const root = document.documentElement, URLS = new Map(), bekleyen = new Map(), yazilan = new Map();
const kapali = v15Kapali();
const halk = () => root.dataset.faction === 'sancak' ? 'sancak' : root.dataset.faction === 'ocak' ? 'ocak' : null;
const sinif = p => V15[p].h ? (p.startsWith('portre-') ? 'v15-portre' : 'v15-halk') : 'v15-' + p;
const yay = p => { try { window.dispatchEvent(new CustomEvent('dd-v15', { detail: { paket: p } })); } catch { /* pencere yok */ } };
function indir(p) {
  if (!bekleyen.has(p)) bekleyen.set(p, fetch(V15[p].u).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer(); }).then(b => {
    for (const [k, o, n] of V15[p].v) URLS.set(p + ':' + k, URL.createObjectURL(new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' })));
  }).catch(e => { bekleyen.delete(p); throw e; }));
  return bekleyen.get(p);
}
/** Paketin değişkenlerini etkin halka göre (yeniden) yazar; halk paketi başka halkınsa siler. */
function yaz(p) {
  const h = halk(), P = V15[p], eski = yazilan.get(p) || [], yeni = [];
  if (!P.h || P.h === h) for (const [k] of P.v) { const [ad, hh] = k.split('@'); if (!hh || hh === h) { root.style.setProperty('--v15-' + ad, `url(${URLS.get(p + ':' + k)})`); yeni.push(ad); } }
  yazilan.set(p, yeni);
  // artık bu paketin yazmadığı ad: başka bir paket (öbür halkın eşi) yazmıyorsa silinir → eski görünüş (var yedeği)
  for (const a of eski) if (!yeni.includes(a) && ![...yazilan.values()].some(l => l.includes(a))) root.style.removeProperty('--v15-' + a);
  const c = sinif(p);
  if (yeni.length) root.classList.add(c); else if (![...yazilan].some(([q, l]) => l.length && sinif(q) === c)) root.classList.remove(c);
}
/** Paket adı çözümü: 'halk' → etkin halk; 'portre' → 'portre-<halk>'. */
const ad = (p, h = halk()) => p === 'halk' ? h : p === 'portre' ? (h ? 'portre-' + h : null) : p;
/**
 * Bir V15 paketini indirir ve değişkenlerini yazar (bir kez; tekrar çağrı aynı Promise'i bekler). Ekran açılırken çağrılır.
 * @param {'ortak'|'halk'|'sancak'|'ocak'|'olustur'|'portre'|'portre-sancak'|'portre-ocak'|'mekan'|'pve'} paket
 * @param {'sancak'|'ocak'} [h] 'portre' için halk (verilmezse etkin halk). Etkin olmayan halkın portre paketi yalnız v15Url ile kullanılır.
 * @returns {Promise<boolean>} indiyse true; kapalıysa ya da inemediyse false (eski görünüş kalır).
 */
export function v15Yukle(paket, h) {
  if (kapali) return Promise.resolve(false);
  if (paket === 'giris') return import('./p35-v15-giris.js').then(m => m.v15GirisYukle());
  const p = ad(paket, h); if (!p || !V15[p]) return Promise.resolve(false);
  // olay yalnız İLK inişte yayılır (yeniden çizilen ekran v15Yukle'yi yine çağırır: döngü olmasın)
  if (yazilan.has(p)) return Promise.resolve(true);
  return indir(p).then(() => { if (!yazilan.has(p)) { yaz(p); yay(p); } return true; }).catch(() => false);
}
/**
 * Parçanın Blob adresi (JS ile <img>/tuval kullanımı için); hazır değilse ''. Halk verilmezse etkin halk.
 * Ör. v15Url('ikon-xp-kalkani'), v15Url('portre-savasci-erkek', 'ocak'), v15Url('madenci-kaz-01', 'ocak').
 */
export function v15Url(k, h = halk()) {
  const r4 = r4Portre(k, h); if (r4) return r4;
  const g = v15GirisUrl(k); if (g) return g;
  for (const p of Object.keys(V15)) {
    const P = V15[p];
    if (P.h) { if (P.h === h) { const u = URLS.get(p + ':' + k); if (u) return u; } continue; }
    const u = URLS.get(p + ':' + k) || URLS.get(p + ':' + k + '@' + h); if (u) return u;
  }
  return '';
}
/** Paket indi mi (etkin halka göre ad çözülür). */
export const v15Hazir = (paket, h) => { const p = ad(paket, h); return !!(p && yazilan.get(p)?.length); };
let sira = 0, sonH = null;
function kur() {
  const h = halk(); if (!h || h === sonH) return; sonH = h; const no = ++sira; // aynı değerle yeniden atama (her HUD çizimi) yok sayılır
  // halk değiştiyse önceden inmiş karışık/halk paketleri yeni halka göre yeniden yazılır
  for (const p of yazilan.keys()) yaz(p);
  const bosta = window.requestIdleCallback || (f => setTimeout(f, 700));
  bosta(() => {
    if (no !== sira) return;
    Promise.all([indir(h), indir('ortak')]).then(() => {
      if (no !== sira) return;
      yaz('ortak'); yaz(h); root.dataset.v15 = h; root.classList.add('v15'); yay(h);
    }).catch(() => { if (no === sira) sonH = null; /* eski görünüş kalır; sonraki data-faction atamasında yeniden denenir */ });
  }, { timeout: 3000 });
}
if (!kapali) { kur(); try { new MutationObserver(kur).observe(root, { attributes: true, attributeFilter: ['data-faction'] }); } catch { /* eski tarayıcı */ } }
