// V51 Aşama II — V16 REV02 grafik paketi yükleyicisi (p35-v15.js kalıbı, yalın). Parçalar img/p35/v16-*.bin içinde
// (tools/p35/v16_paketle.mjs; dizin js/p35-v16-dizin.js). Blob URL'ye çevrilip kök öğeye --v16-<anahtar> olarak yazılır.
// Bütün V16 kuralları `html.v16…` önekiyle ve `var(--v16-x, <eski>)` yedeğiyle yazılır (css/p35-v16.css): paket inmezse eski görünüş kalır.
//   ortak  ikon, rozet, harita pini, arma/sancak/kaide (halka göre; ayrıca --v16-<ad>-<halk> ikisi de)  data-faction oluşunca BOŞTA ya da v16Yukle('ortak') → html.v16
//   kit    9-dilim paneller, VS, maden, sancak, nöbet başlığı   v16Yukle('kit')  (ekran açılınca) → html.v16-kit
//   sahne  Kragmir boş taht salonu                              v16Yukle('sahne')                → html.v16-sahne
// `anahtar@halk` parçalarından yalnız etkin halkınki yazılır; halk değişince yeniden yazılır. Kapatma: dd_v16='0' / ?v16=0 (V15 kapalıysa da kapalı).
import { V16 } from './p35-v16-dizin.js';
import { v15Kapali } from './p35-v15-giris.js';
const root = document.documentElement, URLS = new Map(), bekleyen = new Map(), yazilan = new Map();
let kapali = v15Kapali();
try { if (localStorage.getItem('dd_v16') === '0' || new URLSearchParams(location.search).get('v16') === '0') kapali = true; } catch { /* depolama yok */ }
const halk = () => root.dataset.faction === 'sancak' ? 'sancak' : root.dataset.faction === 'ocak' ? 'ocak' : null;
const sinif = p => p === 'ortak' ? 'v16' : 'v16-' + p;
function indir(p) {
  if (!bekleyen.has(p)) bekleyen.set(p, fetch(V16[p].u).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer(); }).then(b => {
    for (const [k, o, n] of V16[p].v) URLS.set(p + ':' + k, URL.createObjectURL(new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' })));
  }).catch(e => { bekleyen.delete(p); throw e; }));
  return bekleyen.get(p);
}
function yaz(p) {
  const h = halk(), eski = yazilan.get(p) || [], yeni = [];
  for (const [k] of V16[p].v) { const [ad, hh] = k.split('@'); if (hh) root.style.setProperty('--v16-' + ad + '-' + hh, `url(${URLS.get(p + ':' + k)})`); if (!hh || hh === h) { root.style.setProperty('--v16-' + ad, `url(${URLS.get(p + ':' + k)})`); yeni.push(ad); } }
  yazilan.set(p, yeni);
  for (const a of eski) if (!yeni.includes(a)) root.style.removeProperty('--v16-' + a);
  root.classList.add(sinif(p));
}
/** Bir V16 paketini indirir ve değişkenlerini yazar (bir kez). İndiyse true; kapalıysa ya da inemediyse false (eski görünüş kalır). */
export function v16Yukle(p) {
  if (kapali || !V16[p]) return Promise.resolve(false);
  if (yazilan.has(p)) return Promise.resolve(true);
  return indir(p).then(() => { if (!yazilan.has(p)) { yaz(p); try { window.dispatchEvent(new CustomEvent('dd-v16', { detail: { paket: p } })); } catch { /* pencere yok */ } } return true; }).catch(() => false);
}
/** Parçanın Blob adresi (JS ile <img> kullanımı için); hazır değilse ''. Halk verilmezse etkin halk. */
export function v16Url(k, h = halk()) {
  for (const p of Object.keys(V16)) { const u = URLS.get(p + ':' + k) || URLS.get(p + ':' + k + '@' + h); if (u) return u; }
  return '';
}
let sonH = null;
function kur() {
  const h = halk(); if (!h || h === sonH) return; sonH = h;
  for (const p of yazilan.keys()) yaz(p); // halk değişti: halka özgü parçalar yeniden yazılır
  (window.requestIdleCallback || (f => setTimeout(f, 900)))(() => { v16Yukle('ortak'); }, { timeout: 4000 });
}
if (!kapali) { kur(); try { new MutationObserver(kur).observe(root, { attributes: true, attributeFilter: ['data-faction'] }); } catch { /* eski tarayıcı */ } }
