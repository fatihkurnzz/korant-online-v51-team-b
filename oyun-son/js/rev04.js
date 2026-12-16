// REV04 grafik katmanı yükleyicisi. Parçalar img/r4/<paket>.bin içinde (tools/rev04/paketle.py; dizin js/rev04-dizin.js ÜRETİLMİŞ).
// Anahtar: `<kategori>:<oyun kimliği>[@halk]`. Her kullanım noktası `r4Url(anahtar) || <eski görsel>` biçiminde yazılır: paket
// inmemişse, kategori kapalıysa ya da REV04 geri alınmışsa eski (izinli) görsel kalır.
// Fail-closed: inen paketin boyu ve SHA-256'sı dizindeki değerle karşılaştırılır; uyuşmazlıkta (bozuk/bayat/eksik paket, geçersiz
// aralık, WebP olmayan parça) o paketten HİÇBİR parça kullanılmaz ve REV04 bu oturumda TÜMÜYLE geri alınır (karışık görünüm yok).
// Geri alma: dd_r4='0' / ?r4=0 (tamamı) · dd_r4_<kategori>='0' / ?r4_<kategori>=0 (tek kategori). Kayıtlara dokunulmaz.
// Olaylar: 'dd-r4' { paket } (paket hazır) · 'dd-r4-geri' { neden } (oturumda geri alındı).
import { R4 } from './rev04-dizin.js';
import { KIT } from './kit-dizin.js';
import { AHIR } from './ahir-dizin.js';
import { ISKELE } from './iskele-dizin.js';
import { DESTAN_RESIM } from './destan-dizin.js';
import { SUNUM } from './sunum-dizin.js';
import { ASTRA } from './astra-dizin.js';
// Yeni kaynakların sahipliği tek pakette. Geç tamamlanan eski istek aynı adresi ezemez.
const yeni = new Set(ASTRA.v.map(([k])=>k));
for (const d of Object.values(R4.p)) d.v = d.v.filter(([k])=>!yeni.has(k));
R4.p.astra = ASTRA;
// R027 · Sahnede büyük gösterilen Yashka ve izci için kırpılmamış REV04 kaynakları.
const vahran = {"u": "img/r4/vahran.bin?v=9f0787c5cb", "n": 668314, "h": "9f0787c5cb5726505eaf5d69a7323dfd5c4863504254f53ce6bf1d41cc143e0b", "v": [["vahran:vadi", 0, 509666], ["vahran:yashka", 509666, 80180], ["vahran:izci", 589846, 78468]]};
// NB6 ayrı yüklenir. Mevcut görsel anahtarları korunur.
const nb6 = {"u": "img/r4/nb6.bin?v=9628501548", "n": 4208642, "h": "962850154835e3e2928423674be7a2a0cb1dfe1bb3dfba706f341ae887ee4454", "v": [["vahran:nb6_s01", 0, 781292], ["vahran:nb6_s02", 781292, 662786], ["vahran:nb6_s03", 1444078, 753388], ["vahran:nb6_s04", 2197466, 883654], ["vahran:nb6_k01", 3081120, 357108], ["vahran:nb6_k02", 3438228, 372274], ["vahran:nb6_k03", 3810502, 398140]]};
// Sefer zaferi · REV04 avlu ve P35 kanatlı arma ile başlık plakası.
const sonuc = {"u": "img/r4/sonuc.bin?v=36859db642", "n": 527454, "h": "36859db642d7dd79a8114503b107a202feda8d9655cf571448018b9d409e27d7", "v": [["sonuc:avlu", 0, 438562], ["sonuc:arma", 438562, 71840], ["sonuc:taht", 510402, 17052]]};
const istegeBagli = { sonuc, vahran, nb6, ...SUNUM, ...DESTAN_RESIM, iskele: ISKELE, ahir: AHIR };
Object.assign(R4.p, istegeBagli);
// Kit, ayrı bir kaynak sınıfı. Aynı boyut, bütünlük ve geri alma kuralları.
R4.p.kit = {
  u:'img/r4/kit.bin?v='+KIT.h.slice(0,10), h:KIT.h,
  n:KIT.parts.reduce((total,[,,length])=>total+length,0),
  v:KIT.parts.map(([name,start,length])=>['kit:'+name,start,length])
};
const DOM = typeof document !== 'undefined';
const root = DOM ? document.documentElement : { dataset: {}, classList: { add() { }, remove() { } } }, URLS = new Map(), bekleyen = new Map(), hazir = new Set(), PAKET = new Map(), hatalar = [];
let geri = !DOM; // tarayıcı dışı (node testleri): REV04 yok, eski yol
const ayar = a => { try { return localStorage.getItem('dd_' + a) === '0' || new URLSearchParams(location.search).get(a) === '0'; } catch { return false; } };
if (ayar('r4')) geri = true;
const katKapali = new Map(), kapaliMi = kat => { if (!katKapali.has(kat)) katKapali.set(kat, ayar('r4_' + kat)); return katKapali.get(kat); };
for (const [p, d] of Object.entries(R4.p)) for (const [k] of d.v) PAKET.set(k, p);
const halk = () => root.dataset.faction === 'sancak' ? 'sancak' : root.dataset.faction === 'ocak' ? 'ocak' : null;
const olay = (ad, detail) => { try { window.dispatchEvent(new CustomEvent(ad, { detail })); } catch { /* pencere yok */ } };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

function geriAl(neden) {
  hatalar.push(neden); if (geri) return; geri = true;
  for (const u of URLS.values()) { try { URL.revokeObjectURL(u); } catch { /* yok */ } }
  URLS.clear(); hazir.clear(); root.classList.remove('r4');
  for (const p of Object.keys(R4.p)) root.classList.remove('r4-' + p);
  try { console.error('[REV04] rollback:', neden); } catch { /* konsol yok */ }
  olay('dd-r4-geri', { neden });
}
async function dogrula(p, b) {
  const d = R4.p[p];
  if (b.byteLength !== d.n) throw new Error(`len ${b.byteLength} != ${d.n}`);
  if (globalThis.crypto?.subtle) { const h = hex(await crypto.subtle.digest('SHA-256', b)); if (h !== d.h) throw new Error('sha256'); }
  const u8 = new Uint8Array(b);
  for (const [k, o, n] of d.v) {
    if (!(o >= 0 && n > 12 && o + n <= u8.length)) throw new Error('range: ' + k);
    if (!(u8[o] === 0x52 && u8[o + 1] === 0x49 && u8[o + 2] === 0x46 && u8[o + 3] === 0x46 && u8[o + 8] === 0x57 && u8[o + 9] === 0x45 && u8[o + 10] === 0x42 && u8[o + 11] === 0x50)) throw new Error('webp: ' + k);
  }
}
/** Paketi indirir, doğrular, parçalarını Blob adresine çevirir. true: hazır; false: kapalı/yok/geri alındı. */
export function r4Yukle(p) {
  if (geri || !R4.p[p]) return Promise.resolve(false);
  if (hazir.has(p)) return Promise.resolve(true);
  if (!bekleyen.has(p)) bekleyen.set(p, fetch(R4.p[p].u).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
    .then(async b => { await dogrula(p, b); if (geri) return false;
      for (const [k, o, n] of R4.p[p].v) URLS.set(k, URL.createObjectURL(new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' })));
      hazir.add(p); root.classList.add('r4', 'r4-' + p); olay('dd-r4', { paket: p }); return true; })
    .catch(e => { bekleyen.delete(p);
      // İsteğe bağlı bir sahne/poz paketi kaybolursa çalışan ana karakteri geri alma.
      if (Object.hasOwn(istegeBagli, p)) {
        hatalar.push(p + ': ' + e.message);
        return false;
      }
      geriAl(`${p}: ${e && e.message || e}`); return false; }));
  return bekleyen.get(p);
}
const coz = (k, h) => PAKET.has(k) ? k : (h && PAKET.has(k + '@' + h)) ? k + '@' + h : null;
/** Parçanın Blob adresi; hazır değilse/kapalıysa ''. Halka özgü parçalarda (`…@halk`) halk verilmezse etkin halk. */
export function r4Url(k, h = halk()) {
  if (geri) return ''; const a = coz(k, h); if (!a || kapaliMi(a.split(':', 1)[0])) return '';
  return URLS.get(a) || '';
}
/** Parça dizinde var mı ve kategorisi açık mı (paket henüz inmemiş olabilir). */
export function r4Var(k, h = halk()) { if (geri) return false; const a = coz(k, h); return !!a && !kapaliMi(a.split(':', 1)[0]); }
/** Parçanın paketini (gerekirse) indirip adresini verir; yoksa/kapalıysa ''. */
export function r4Hazir(k, h = halk()) {
  if (!r4Var(k, h)) return Promise.resolve('');
  return r4Yukle(PAKET.get(coz(k, h))).then(ok => ok ? r4Url(k, h) : '');
}
/** Bir paketin anahtarları (kategori açıkken); CSS değişkeni yazan katmanlar için. */
export function r4Anahtarlar(p) { return geri || !R4.p[p] ? [] : R4.p[p].v.map(x => x[0]).filter(k => !kapaliMi(k.split(':', 1)[0])); }
export const r4Durum = () => ({ surum: R4.s, geri, hazir: [...hazir], hatalar: [...hatalar], paketler: Object.keys(R4.p) });
/** Ölçüm için: Blob adresi → REV04 anahtarı ('' = REV04 parçası değil). */
export const r4Anahtar = u => { for (const [k, v] of URLS) if (v === u) return k; return ''; };
/** Oturumda tam geri alma (test ve acil durum): bütün REV04 parçaları bırakılır, eski görseller kalır. */
export function r4GeriAl(neden = 'istek') { geriAl(neden); }
try { window.DD_R4 = { yukle: r4Yukle, url: r4Url, var: r4Var, hazir: r4Hazir, durum: r4Durum, geriAl: r4GeriAl, anahtar: r4Anahtar }; } catch { /* pencere yok */ }
