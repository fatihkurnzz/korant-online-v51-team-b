// V51 B3 — P35 V13 arayüz kiti yükleyicisi. Parçalar img/p35/v13-*.bin içinde (tools/p35/v13_paketle.mjs);
// burada Blob URL'ye çevrilip --v13-<anahtar> CSS değişkeni olarak yazılır (css/p35-v13.css bunları kullanır).
// Sıra: etkin halk + ortak (html.v13) → boşta "ek" (html.v13ek). Yüklenemezse eski P35 kiti görünür kalır.
// Kapatma: dd_v13='0' / ?v13=0, dd_p35='0' / ?p35=0.
import { V13 } from './p35-v13-dizin.js';
const root = document.documentElement, URLS = new Map(), bekleyen = new Map();
// Bayraklar doğrudan okunur (html.p35 sınıfının bu modülden önce/sonra atanmasına bağlı değildir): V13 ya da P35 kapalıysa eski kit kalır
const kapali = (() => { try { return localStorage.getItem('dd_v13') === '0' || localStorage.getItem('dd_p35') === '0' || /[?&](v13|p35)=0(&|$)/.test(location.search); } catch { return false; } })();
function paket(p) {
  if (!bekleyen.has(p)) bekleyen.set(p, fetch(V13[p].u).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer(); }).then(b => {
    for (const [k, o, n] of V13[p].v) URLS.set(p + ':' + k, URL.createObjectURL(new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' })));
  }).catch(e => { bekleyen.delete(p); throw e; }));
  return bekleyen.get(p);
}
const yaz = (p, sec) => { for (const [k] of V13[p].v) { const [ad, h] = k.split('@'); if (!h || h === sec) root.style.setProperty('--v13-' + ad, `url(${URLS.get(p + ':' + k)})`); } };
const halk = () => root.dataset.faction === 'sancak' ? 'sancak' : root.dataset.faction === 'ocak' ? 'ocak' : null;
/** Etkin halkın parça adresi (JS ile <img>/tuval kullanımı için); hazır değilse ''. */
export function v13Url(k) { const h = halk(); return URLS.get(h + ':' + k) || URLS.get('ortak:' + k) || URLS.get('ek:' + k) || URLS.get('ek:' + k + '@' + h) || ''; }
let sira = 0;
async function kur() {
  const h = halk(); if (!h) return; const no = ++sira;
  try {
    await Promise.all([paket(h), paket('ortak')]); if (no !== sira) return;
    yaz('ortak'); yaz(h, h); root.dataset.v13 = h; root.classList.add('v13');
    const ek = () => paket('ek').then(() => { if (no === sira) { yaz('ek', h); root.classList.add('v13ek'); import('./p35-fx.js').then(m => m.fxUiKur()).catch(() => {}); } }).catch(() => {});
    (window.requestIdleCallback || (f => setTimeout(f, 600)))(ek, { timeout: 4000 });
  } catch { /* eski kit kalır */ }
}
if (!kapali) { kur(); try { new MutationObserver(kur).observe(root, { attributes: true, attributeFilter: ['data-faction'] }); } catch {} }
