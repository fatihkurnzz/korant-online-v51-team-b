// V51 B6 — V15 açılış ekranı paketi (img/p35/v15-giris.bin: yükleme iki krallık sahnesi, amblem dış ışıması; metinsiz sunucu paneli 10.12.2026 çıktı).
// 1. aşama paketine (pk-giris) girer; bu yüzden yalnız bu küçük dizini içe aktarır (tam dizin js/p35-v15-dizin.js 2. aşamadadır).
// İlk boyamayı BEKLETMEZ: ui-acilis.js ilk kareden sonra v15GirisYukle() çağırır; inince --v15-<anahtar> + html.v15-giris
// (css/p35-v15.css yumuşak geçişle gösterir) ve 'dd-v15' olayı. İnmezse eski açılış görünüşü kalır.
// Kapatma (bütün V15): localStorage dd_v15='0' ya da ?v15=0 (dd_p35='0' / ?p35=0 da kapatır).
import { V15_GIRIS } from './p35-v15-giris-dizin.js';
const root = document.documentElement, URLS = new Map();
/** V15 kapalı mı (dd_v15='0' / ?v15=0; P35 kiti kapalıyken de). */
export const v15Kapali = () => { try { return localStorage.getItem('dd_v15') === '0' || localStorage.getItem('dd_p35') === '0' || /[?&](v15|p35)=0(&|$)/.test(location.search); } catch { return false; } };
let bek = null;
/** Açılış paketini indirir (bir kez); Promise<boolean>. */
export function v15GirisYukle() {
  if (v15Kapali()) return Promise.resolve(false);
  return (bek ||= fetch(V15_GIRIS.u, { priority: 'low' }).then(r => { if (!r.ok) throw new Error('v15-giris ' + r.status); return r.arrayBuffer(); }).then(b => {
    for (const [k, o, n] of V15_GIRIS.v) { const u = URL.createObjectURL(new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' })); URLS.set(k, u); root.style.setProperty('--v15-' + k, `url(${u})`); }
    root.classList.add('v15-giris');
    try { window.dispatchEvent(new CustomEvent('dd-v15', { detail: { paket: 'giris' } })); } catch { /* pencere yok */ }
    return true;
  }).catch(() => { bek = null; return false; }));
}
/** Açılış paketindeki parçanın Blob adresi; inmediyse ''. */
export const v15GirisUrl = k => URLS.get(k) || '';
