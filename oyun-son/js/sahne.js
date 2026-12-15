// 23 Kas: GPT görsel teslimlerinin yükleyicisi (yayın 511 dosya sınırı yüzünden tek dosyada).
//  · js/amblem-png.js (160 KB, G8): hemen iner → kök öğeye --amb-sancak, --amb-ocak, --logo-korant; html.amblemli
//  · js/gorsel-png.js (≈4 MB KAYNAK): G4 NPC portreleri (ad, ad-yuz), G5 sahneler ve Mini Dizi kapakları, G6 yetenek simgeleri (kimlik).
//    2. tur: yayında ikili dosyalar (aşağıda); sahneler kök öğeye --sc-<anahtar> olarak yazılır, html.sahneli eklenir.
//    Yetenek simgesi ailesi inene dek skillIcon siluet çizer.
// Sahne anahtarları: koru-sancak, koru-ocak, maden, dipsiz-kuyu, yeralti-ocagi, balik-tut, kristal-nobeti, dunya-baskini, minidizi-01…10
import { r4Url, r4Yukle, r4Var, r4Hazir } from './rev04.js'; // REV04 `kisi` paketi: NPC portreleri, yoldaşlar, uzmanlık rozetleri (img/r4/kisi.bin)
import { GORSEL } from './ikili-dizin.js'; // 2. tur: G4–G6 ikili dosyalarının dizini (paketle.mjs üretir)
const root = document.documentElement;
// 2. tur (docs/fable/PERFORMANS.md): gorsel-png.js (≈4,3 MB base64) yayında ikili dosyalardır (paketle.mjs; baytlar AYNI, dizin
// ikili-dizin.js GORSEL): NPC portreleri ve sahneler/Mini Dizi kapakları ayrı .webp — adres hemen hazırdır, tarayıcı yalnız ekranda
// gösterileni indirir; yetenek simgeleri aile paketleri (img/ik/gorsel-y-<aile>.bin) — bir simge istenince o aile iner, inince
// 'dd-gorsel' yayılır (açık pencere yeniden çizilir). Eski API (gorsel(), gorselYukle(), sahneUrl, npcYuz; m.url/m.has/m.KEYS) aynı.
const tam = u => { try { return new URL(u, document.baseURI).href; } catch { return u; } };
const GD = GORSEL.dosya || {}, GZ = GORSEL.dizin || {}, BLOB = {}, PK = {};
const yay = () => { try { window.dispatchEvent(new Event('dd-gorsel')); } catch { /* pencere yok */ } };
const aileYukle = g => (PK[g] ||= fetch(GORSEL.paket[g]).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status + ' ' + GORSEL.paket[g])))).then(ab => {
  for (const [k, [gg, o, l]] of Object.entries(GZ)) if (gg === g) BLOB[k] = URL.createObjectURL(new Blob([new Uint8Array(ab, o, l)], { type: 'image/webp' }));
  yay(); return true;
}).catch(e => { PK[g] = null; console.warn('[görsel] yetenek simgeleri yüklenemedi', g, e); return false; }));
const M = {
  KEYS: [...Object.keys(GD), ...Object.keys(GZ)],
  /** Görsel şimdi gösterilebilir mi (yetenek simgesi ailesi inmediyse indirmeyi başlatır ve false döner). */
  has: k => !!GD[k] || (!!GZ[k] && (!!BLOB[k] || (aileYukle(GZ[k][0]), false))),
  /** Adres (yoksa ya da ailesi inmediyse null; inmediyse indirmeyi başlatır). */
  url: k => (k === 'yashka' && r4Url('vahran:yashka')) || (GD[k] ? tam(GD[k]) : BLOB[k] || (GZ[k] ? (aileYukle(GZ[k][0]), null) : null)),
};
// Orman ve pazar aynı P031 çizimini kullanır. Tüm kişi ve simge paketlerini
// yalnız yeni kaynak kapalıysa burada başlat. M.url her çağrıda canlı adresi çözer.
export async function yashkaGorseli() {
  return await r4Hazir('vahran:yashka') ? M : gorselYukle();
}
/** Verilen yetenek simgelerinin ailelerini indirir (ör. VS ekranı açılırken kahramanın yetenekleri). */
export const simgeOnYukle = ids => Promise.all([...new Set((ids || []).map(k => GZ[k]?.[0]).filter(Boolean))].map(aileYukle));
let L = null;
// REV04 `kisi` paketi ilk pencere açılırken (gorselYukle) iner; inince html.r4c-npc / r4c-yoldas / r4c-rozet (kategori açıksa) eklenir ve
// 'dd-gorsel' ile açık pencere yeniden çizilir. Paket yok / kategori kapalı / geri alındı → sınıf yok, eski görseller aynen.
const R4K = { npc: 'npc:halvor', yoldas: 'yoldas:elentha_at', rozet: 'rozet:sur' };
const r4Sinif = ok => { for (const [kat, k] of Object.entries(R4K)) root.classList.toggle('r4c-' + kat, !!ok && r4Var(k)); };
let R4P = null;
export const kisiYukle = () => (R4P ||= r4Yukle('kisi').catch(() => false).then(ok => { r4Sinif(ok); if (ok) yay(); return ok; }));
try { window.addEventListener('dd-r4-geri', () => { r4Sinif(false); yay(); }); } catch { /* pencere yok */ }
/** REV04 kişi görseli (npc:<ad>[-yuz] · yoldas:<kimlik> · rozet:<yol>); hazır değilse/kapalıysa ''. */
export const kisiUrl = k => r4Url(k);
// REV04 sahneleri (şimdilik yalnız koru-ocak; `simge` paketinde): paket hazır ve kategori açıksa --sc-<anahtar> yeni görsele döner; geri almada eskiye.
const R4_SAHNE = ['koru-ocak','koru-sancak','dipsiz-kuyu','yeralti-ocagi'];
const r4Sahne = () => r4Yukle('simge').catch(() => false).then(() => { for (const k of R4_SAHNE) { const u = r4Url('sahne:' + k); if (u) root.style.setProperty('--sc-' + k, `url(${u})`); } });
try { window.addEventListener('dd-r4-geri', () => { for (const k of R4_SAHNE) if (GD[k]) root.style.setProperty('--sc-' + k, `url(${tam(GD[k])})`); }); } catch { /* pencere yok */ }
/** G4–G6 görselleri (eski adıyla gorsel-png paketi) — artık her zaman hazır; simgeler ilk istenince iner. */
export const gorsel = () => (gorselYukle(), M);
/**
 * Sahneleri --sc-* değişkenlerine (dosya adresleri; tarayıcı yalnız görünen sahneyi indirir) yazar, html.sahneli ekler ve
 * `dd-gorsel` olayı yayar (bir kez). @returns {Promise<object>}
 */
export const gorselYukle = () => (L ||= Promise.resolve().then(() => {
  for (const k of M.KEYS) if (/^(koru-|maden$|dipsiz-|yeralti-|balik-|kristal-|dunya-|minidizi-)/.test(k) && GD[k]) root.style.setProperty('--sc-' + k, `url(${tam(GD[k])})`);
  root.classList.add('sahneli');
  r4Sahne();
  kisiYukle();
  yay();
  return M;
}));
/** Sahne görseli URL'si (yoksa null). */
export const sahneUrl = k => M.url(k);
/** NPC yüz portresi URL'si (yoksa null). */
export const npcYuz = k => r4Url('npc:' + k + '-yuz') || M.url(k + '-yuz');
// P26 O15'te gorsel-png ilk pencere açılınca inerdi (4 MB); artık adresler hemen yazılabilir — ilk pencere açılınca kurulur (eski sıra).
try {
  const acik = () => ['win'].some(id => { const e = document.getElementById(id); return e && !e.hidden && e.childElementCount; });
  const mo = new MutationObserver(() => { if (acik()) { mo.disconnect(); gorselYukle(); } });
  mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden'] });
} catch { setTimeout(gorselYukle, 3500); }
// Dosya sınırı (docs/fable/DOSYA_SINIRI.md): amblem ve glif paketleri birlikte istendiğinden tek modülde (amblem-glif-png.js; gövdeler aynen)
const AMBLEM_GLIF = import('./amblem-glif-png.js');
AMBLEM_GLIF.then(({ amblem: m }) => {
  root.style.setProperty('--amb-sancak', 'none'); /* kullanıcı kararı 10.12.2026: Elentha kuş+güneş arması paketten ve her ekrandan kaldırıldı */ root.style.setProperty('--amb-ocak', `url(${m.url('amblem-ocak')})`); root.style.setProperty('--logo-korant', `url(${m.url('logo')})`);
  root.classList.add('amblemli');
}).catch(() => {});
// 23 Kas (C9/M3): Gemini C sınıfı arayüz glifleri (js/glif-png.js, 91 KB) → --gl-<ad>; html.glifli. Ana ekran rayları,
// alt menü ve Savaş düğmesi bunları CSS maskesiyle halk rengine boyar (v27-duzen.css "M3 glifleri"). Kapatmak: dd_glif='0' ya da ?glif=0.
const glifKapali = (() => { try { return localStorage.getItem('dd_glif') === '0' || /[?&]glif=0/.test(location.search); } catch { return false; } })();
if (!glifKapali) AMBLEM_GLIF.then(({ glif: m }) => {
  for (const k of m.KEYS) root.style.setProperty('--gl-' + k, `url(${m.url(k)})`);
  root.classList.add('glifli');
}).catch(() => {});
// 23 Kas (C11): sanat kitabı düğme rolleri (duzen.css "Düğme rolleri"): birincil / ikincil / tehlike / satın alma.
// Kapatmak (eski görünüş): dd_rol='0' ya da ?rol=0.
try { if (!(localStorage.getItem('dd_rol') === '0' || /[?&]rol=0/.test(location.search))) root.classList.add('roller'); } catch { root.classList.add('roller'); }
// V51 P35: onaylı v2 UI parça kiti (css/p35-kit.css). Kapatma: dd_p35='0' / ?p35=0
try { if (!(localStorage.getItem('dd_p35') === '0' || /[?&]p35=0/.test(location.search))) root.classList.add('p35'); } catch { root.classList.add('p35'); }
// V51 B3: P35 V13 kiti (img/p35/v13-*.bin → --v13-*; css/p35-v13.css). html.p35 atandıktan SONRA yüklenir. Kapatma: dd_v13='0' / ?v13=0
import('./p35-v13.js').catch(() => {});
// V51 B6: V15 grafik paketi (img/p35/v15-*.bin → --v15-*; html.v15…; css/p35-v15.css). Halk + ortak boşta; diğerleri v15Yukle(). Kapatma: dd_v15='0' / ?v15=0
import('./p35-v15.js').catch(() => {});
// V51 Aşama II: V16 REV02 grafik paketi (img/p35/v16-*.bin → --v16-*; html.v16…; css/p35-v16.css). Kapatma: dd_v16='0' / ?v16=0
import('./p35-v16.js').catch(() => {});
// 23 Kas (C8): pencere başlıklarındaki küçük NPC başı — G4 yüzü hazırsa <img>, değilse eski SVG çizimi
export const npcBas = (k, yedek = '') => { const u = npcYuz(k); return u ? `<img class="npc-yuz${r4Url('npc:' + k + '-yuz') ? ' r4n' : ''}" src="${u}" alt="" draggable="false">` : yedek; };
