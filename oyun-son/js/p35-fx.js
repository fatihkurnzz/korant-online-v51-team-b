// V51 B3 — P35 V13/V14 efekt şeritleri (img/p35/fx-savas.bin, fx-ui.bin; tools/p35/fx_paketle.mjs).
// Savaş şeritleri fx.js'in tuval şerit sistemine 'v:<anahtar>' adıyla girer; arayüz şeritleri --fx-<anahtar> CSS değişkeni
// olur (css/p35-v13.css "Efektler"; html.fxui). Kapatma: dd_v13='0' / ?v13=0. Azaltılmış hareket: CSS'te tek kare.
import { FXP } from './p35-fx-dizin.js';
import { toLocal } from './orient.js'; // dik telefonda gövde 90° döner: istemci koordinatı → oyunun mantıksal koordinatı
const U = {}, M = {}, bek = {};
// Kapatma bayrakları: V13 (dd_v13 / ?v13=0) ve P35 geri alma (dd_p35 / ?p35=0) — ikisinde de eski efektler çalışır
export const p35Kapali = () => { try { const q = location.search; return localStorage.getItem('dd_v13') === '0' || localStorage.getItem('dd_p35') === '0' || /[?&](v13|p35)=0(&|$)/.test(q); } catch { return false; } };
const kapali = p35Kapali();
export function fxPaket(p) {
  if (kapali) return Promise.reject(new Error('kapalı'));
  return (bek[p] ||= fetch(FXP[p].u).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer(); }).then(b => {
    for (const [k, o, n, kare, ms, kg, ky] of FXP[p].v) { U[k] = URL.createObjectURL(new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' })); M[k] = { n: kare, ms, kg, ky }; }
    return true;
  }).catch(e => { delete bek[p]; throw e; }));
}
export const fxUrl = k => U[k] || '', fxMeta = k => M[k] || null;
/** Arayüz şeritlerini --fx-<k> olarak yazar (boşta çağrılır). */
export function fxUiKur() {
  return fxPaket('ui').then(() => { const r = document.documentElement; for (const [k] of FXP.ui.v) r.style.setProperty('--fx-' + k, `url(${U[k]})`); r.classList.add('fxui'); }).catch(() => {});
}
/** Tek seferlik DOM efekti: el'in ortasında (ya da üstünde) şeridi bir kez oynatır, biter bitmez kaldırır. Eşzamanlı en çok 4. */
let acik = 0;
export function fxOynat(el, k, { boyut = 160, dy = 0, karisim = 'screen' } = {}) {
  if (!el || kapali) return;
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('motion-less')) return;
  if (!M[k]) { if (arguments[3] !== 1) fxPaket('ui').then(() => fxOynat(el, k, { boyut, dy, karisim }, 1)).catch(() => {}); return; } // ilk kullanımda paket iner; efekt biraz geç başlar
  const m = M[k]; if (acik >= 4 || !el.isConnected) return;
  const r = el.getBoundingClientRect(), i = document.createElement('i'), w = boyut * m.kg / m.ky, c = toLocal(r.left + r.width / 2, r.top + r.height / 2); // gövde döndürülmüşse (html.rot) merkez mantıksal koordinata çevrilir; dy mantıksal düşeyde
  i.className = 'p35fx'; i.setAttribute('aria-hidden', 'true');
  i.style.cssText = `position:fixed;z-index:120;pointer-events:none;left:${c.x - w / 2}px;top:${c.y - boyut / 2 + dy}px;width:${w}px;height:${boyut}px;background:url(${U[k]}) 0 0 / ${m.n * 100}% 100% no-repeat;mix-blend-mode:${karisim};`;
  document.body.appendChild(i); acik++;
  const a = i.animate([{ backgroundPositionX: '0%' }, { backgroundPositionX: '100%' }], { duration: m.ms, easing: `steps(${m.n}, jump-none)`, fill: 'forwards' }); // son kareyi de gösterir
  const bitir = () => { if (i.isConnected) { i.remove(); acik--; } }; a.onfinish = bitir; a.oncancel = bitir; setTimeout(bitir, m.ms + 400);
}
