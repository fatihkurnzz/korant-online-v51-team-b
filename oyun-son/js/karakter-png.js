// Karakter çizimleri API'si. GPT "VAHRAN Claude Devir" paketi: 16 tam boy 2B seçim görseli (512×768; anahtar ırk.sınıf.cinsiyet)
// + 20 yüz portresi (yuz.ırk.cinsiyet.yüz). Görsel verisi (base64 KAYNAK) js/karakter-png-veri.js'tedir (P26 O15'te ayrıldı;
// _tasarim/araclar/karakter-gom.py hâlâ eski tek dosya biçimini yazar — çalıştırılırsa veri karakter-png-veri.js'e taşınmalı).
// BOX: görünür alfa sınırı [x0, y0, x1, y1] (512×768 tuvalde) — ayak hizası y1.
import { KAR } from './ikili-dizin.js';
export const BOX = {"sancak.mage.m":[22,254,491,745],"sancak.mage.f":[22,222,491,745],"sancak.priest.m":[21,181,491,745],"sancak.priest.f":[23,151,491,745],"sancak.warrior.m":[93,241,419,738],"sancak.warrior.f":[60,145,452,737],"sancak.rogue.m":[21,166,491,745],"sancak.rogue.f":[21,134,489,745],"ocak.mage.m":[5,215,508,763],"ocak.mage.f":[6,5,506,764],"ocak.priest.m":[4,206,507,763],"ocak.priest.f":[5,180,508,763],"ocak.warrior.m":[26,125,486,738],"ocak.warrior.f":[114,238,398,738],"ocak.rogue.m":[4,211,507,764],"ocak.rogue.f":[4,195,508,763]};
// 2. tur (docs/fable/PERFORMANS.md): yayında her görsel ayrı .webp (img/ik/kar/, baytlar karakter-png-veri.js'tekiyle AYNI; paketle.mjs
// üretir, dizin ikili-dizin.js). URL'ler hemen hazırdır; tarayıcı yalnız ekranda gösterilen çizimi indirir (karakter ekranı 1 tam boy +
// birkaç yüz; eskiden 36 görselin hepsi, ~1,3 MB). karakterYukle() uyumluluk için kalır: hemen çözülür, 'dd-karakter' yayar.
let KP = null;
const tam = r => { try { return new URL(r, document.baseURI).href; } catch { return r; } };
/**
 * Uyumluluk: görseller artık tek tek ve ilk kullanımda iner; bu çağrı yalnız 'dd-karakter' olayını (bir kez) yayar.
 * @returns {Promise<boolean>} her zaman true
 */
export const karakterYukle = () => (KP ||= Promise.resolve().then(() => {
  try { window.dispatchEvent(new Event('dd-karakter')); } catch { /* pencere yok */ }
  return true;
}));
/** Veri hazır mı (eşzamanlı) — ikili dizin paketle geldiği için her zaman. */
export const karakterHazir = () => KEYS.length > 0;
const U = {};
const url = k => (U[k] ||= KAR[k] ? tam(KAR[k]) : null);
/**
 * Verilen anahtarların görsellerini indirip çözer (ekran açılmadan; aynı adres <img>'de bellek önbelleğinden gelir).
 * @param {string[]} keys
 * @returns {Promise<void>} hepsi indi ya da hata verdi
 */
export const karakterOnYukle = keys => gorselOnYukle(keys.map(url).filter(Boolean));
const TUT = new Set();
/** Adresleri Image ile indirip decode() eder; nesneler tutulur (bellek önbelleği düşmesin). cors: THREE.TextureLoader gibi
 *  crossOrigin='anonymous' isteyen yükleyicilerle aynı önbellek girdisini kullanmak için. */
export const gorselOnYukle = (urls, { cors = false } = {}) => Promise.all(urls.map(u => new Promise(r => { const im = new Image(); im.decoding = 'async'; if (cors) im.crossOrigin = 'anonymous'; TUT.add(im); im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(r); im.onerror = () => r(); im.src = u; })));
const r_ = r => (r === 'ocak' ? 'ocak' : 'sancak'), g_ = g => (g === 'f' ? 'f' : 'm');
// Tam boy: ırk (sancak|ocak), sınıf (warrior|rogue|mage|priest), cinsiyet (m|f)
export const sprKey = (race, cls, g) => `${r_(race)}.${BOX[`${r_(race)}.${cls}.m`] ? cls : 'warrior'}.${g_(g)}`;
export const sprUrl = (race, cls, g) => url(sprKey(race, cls, g));
export const sprBox = (race, cls, g) => BOX[sprKey(race, cls, g)];
// Yüz portresi: oyundaki yüz seçeneği (shared/gorunus.js FACES, 0-4) ile birebir
export const yuzUrl = (race, g, face) => url(`yuz.${r_(race)}.${g_(g)}.${Math.max(0, Math.min(4, face | 0))}`);
/** Yüklü anahtarlar (veri gelene dek boş; yüklenince doldurulur). */
export const KEYS = Object.keys(KAR);
