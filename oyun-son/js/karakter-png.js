import { KUTU } from './astra-dizin.js';
// Karakter çizimleri API'si. GPT "VAHRAN Claude Devir" paketi: 16 tam boy 2B seçim görseli (512×768; anahtar ırk.sınıf.cinsiyet)
// + 20 yüz portresi (yuz.ırk.cinsiyet.yüz). Görsel verisi (base64 KAYNAK) js/karakter-png-veri.js'tedir (P26 O15'te ayrıldı;
// _tasarim/araclar/karakter-gom.py hâlâ eski tek dosya biçimini yazar — çalıştırılırsa veri karakter-png-veri.js'e taşınmalı).
// BOX: görünür alfa sınırı [x0, y0, x1, y1] (512×768 tuvalde) — ayak hizası y1.
import { KAR } from './ikili-dizin.js';
import { r4Url, r4Yukle, r4Var, r4Hazir } from './rev04.js'; // REV04: 12 kahraman tam boyu + büstü, 20 yüz (img/r4/kahraman.bin)
export const BOX = {"sancak.mage.m":[22,254,491,745],"sancak.mage.f":[22,222,491,745],"sancak.priest.m":[21,181,491,745],"sancak.priest.f":[23,151,491,745],"sancak.warrior.m":[93,241,419,738],"sancak.warrior.f":[60,145,452,737],"sancak.rogue.m":[21,166,491,745],"sancak.rogue.f":[21,134,489,745],"ocak.mage.m":[5,215,508,763],"ocak.mage.f":[6,5,506,764],"ocak.priest.m":[4,206,507,763],"ocak.priest.f":[5,180,508,763],"ocak.warrior.m":[26,125,486,738],"ocak.warrior.f":[114,238,398,738],"ocak.rogue.m":[4,211,507,764],"ocak.rogue.f":[4,195,508,763]};
// REV04 (tools/rev04/kanon_karakter.py çıktısı): yeni tam boyların 512×768 tuvaldeki görünür kutusu. B savaşçıları için ASTRA ölçüleri önceliklidir.
// sprBox yalnız yeni görsel ETKİNKEN bu kutuyu verir (paket inmemiş / ?r4_kahraman=0 / geri alınmış → eski BOX).
const BOX4 = {"sancak.rogue.m":[6,107,507,755],"sancak.rogue.f":[6,53,506,755],"sancak.mage.m":[54,44,458,754],"sancak.mage.f":[63,39,449,754],"sancak.priest.m":[13,48,499,754],"sancak.priest.f":[6,50,506,755],"ocak.rogue.m":[5,107,507,755],"ocak.rogue.f":[26,39,486,754],"ocak.mage.m":[38,39,474,754],"ocak.mage.f":[31,39,482,754],"ocak.priest.m":[6,98,507,755],"ocak.priest.f":[12,39,501,754]};
// 2. tur (docs/fable/PERFORMANS.md): yayında her görsel ayrı .webp (img/ik/kar/, baytlar karakter-png-veri.js'tekiyle AYNI; paketle.mjs
// üretir, dizin ikili-dizin.js). URL'ler hemen hazırdır; tarayıcı yalnız ekranda gösterilen çizimi indirir (karakter ekranı 1 tam boy +
// birkaç yüz; eskiden 36 görselin hepsi, ~1,3 MB). karakterYukle() uyumluluk için kalır: hemen çözülür, 'dd-karakter' yayar.
let KP = null;
const tam = r => { try { return new URL(r, document.baseURI).href; } catch { return r; } };
/**
 * Uyumluluk: görseller artık tek tek ve ilk kullanımda iner; bu çağrı yalnız 'dd-karakter' olayını (bir kez) yayar.
 * @returns {Promise<boolean>} her zaman true
 */
// html.r4c-kahraman / html.r4c-yuz: yeni görsel ETKİN (paket indi + kategori açık) → eski görsele özgü CSS düzeltmeleri atlanır (css/rev04-kisi kuralları duzen.css sonunda)
const r4Sinif = ok => { try { const c = document.documentElement.classList; c.toggle('r4c-kahraman', !!ok && r4Var('kahraman:sancak.rogue.m')); c.toggle('r4c-yuz', !!ok && r4Var('yuz:yuz.sancak.m.0')); } catch { /* belge yok */ } };
try { window.addEventListener('dd-r4-geri', () => r4Sinif(false)); } catch { /* pencere yok */ }
const r4Kah = () => r4Yukle('kahraman').catch(() => false).then(ok => { r4Sinif(ok); return ok; });
export const karakterYukle = () => (KP ||= r4Kah().then(() => { // REV04 paketi karakter ekranından ÖNCE beklenir (ilk karede eski çizim görünüp değişmesin)
  try { window.dispatchEvent(new Event('dd-karakter')); } catch { /* pencere yok */ }
  return true;
}));
/** Veri hazır mı (eşzamanlı) — ikili dizin paketle geldiği için her zaman. */
export const karakterHazir = () => KEYS.length > 0;
const U = {};
const url = k => r4Url((k.startsWith('yuz.') ? 'yuz:' : 'kahraman:') + k) || (U[k] ||= KAR[k] ? tam(KAR[k]) : null);
/** Tam boy çizim REV04 görseli mi (CSS'in eski görsele özgü düzeltmeleri atlaması için: img.r4k). */
export const sprYeni = (race, cls, g) => !!r4Url('kahraman:' + sprKey(race, cls, g));
/** Yüz REV04 görseli mi. */
export const yuzYeni = (race, g, face) => !!r4Url(`yuz:yuz.${r_(race)}.${g_(g)}.${Math.max(0, Math.min(4, face | 0))}`);
/** Oyuncu büstü (V15 portre yuvası; 3:4). Yalnız REV04 tam boyu olan 12 kahramanda; yoksa ''. */
export const bustUrl = (race, cls, g) => r4Url(`kahraman:bust.${r_(race)}.${cls}.${g_(g)}`);
/**
 * Verilen anahtarların görsellerini indirip çözer (ekran açılmadan; aynı adres <img>'de bellek önbelleğinden gelir).
 * @param {string[]} keys
 * @returns {Promise<void>} hepsi indi ya da hata verdi
 */
export const karakterOnYukle = keys => r4Kah().then(() => gorselOnYukle(keys.map(url).filter(Boolean)));
const TUT = new Set();
/** Adresleri Image ile indirip decode() eder; nesneler tutulur (bellek önbelleği düşmesin). cors: THREE.TextureLoader gibi
 *  crossOrigin='anonymous' isteyen yükleyicilerle aynı önbellek girdisini kullanmak için. */
export const gorselOnYukle = (urls, { cors = false } = {}) => Promise.all(urls.map(u => new Promise(r => { const im = new Image(); im.decoding = 'async'; if (cors) im.crossOrigin = 'anonymous'; TUT.add(im); im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(r); im.onerror = () => r(); im.src = u; })));
const r_ = r => (r === 'ocak' ? 'ocak' : 'sancak'), g_ = g => (g === 'f' ? 'f' : 'm');
// Tam boy: ırk (sancak|ocak), sınıf (warrior|rogue|mage|priest), cinsiyet (m|f)
export const sprKey = (race, cls, g) => `${r_(race)}.${BOX[`${r_(race)}.${cls}.m`] ? cls : 'warrior'}.${g_(g)}`;
export const sprUrl = (race, cls, g) => url(sprKey(race, cls, g));
Object.assign(BOX4,KUTU);
export const sprBox = (race, cls, g) => { const k = sprKey(race, cls, g); return (BOX4[k] && r4Url('kahraman:' + k) && BOX4[k]) || BOX[k]; };
// Yüz portresi: oyundaki yüz seçeneği (shared/gorunus.js FACES, 0-4) ile birebir
export const yuzUrl = (race, g, face) => url(`yuz.${r_(race)}.${g_(g)}.${Math.max(0, Math.min(4, face | 0))}`);
/** Yüklü anahtarlar (veri gelene dek boş; yüklenince doldurulur). */
export const KEYS = Object.keys(KAR);

// Aynı kahramanı Profil ve Karakter'de, şeffaf kenarlar hariç aynı oranla çerçevele.
// Profil açılırken paket gecikirse eski gövdeyi veya başka halkın resmini gösterme.
export function tamBoyFigur(race, cls, gender, label, paint) {
  const k = sprKey(race, cls, gender);
  const key = 'kahraman:' + k;
  const src = r4Url(key);
  const [x,y,right,bottom] = BOX4[k] || [0,0,512,768];
  const style = `--sw:${right-x};--sh:${bottom-y};--sx:${-100*x/512}%;--sy:${-100*y/768}%`;
  if (!src || paint) queueMicrotask(async () => {
    const views = document.querySelectorAll(`figure[data-sprite-key="${k}"]`);
    if (!views.length) return;
    const url = src || await r4Hazir(key).catch(() => '');
    for (const view of views) {
      if (!view.isConnected) continue;
      if (url && url === r4Url(key)) {
        const im = view.querySelector('img');
        if (im.getAttribute('src') !== url) im.src = url;
        paint?.(im);
      }
      else view.querySelector('[role=status]').textContent = 'Görsel yüklenemedi';
    }
  });
  return `<figure data-sprite-key="${k}" style="${style}"><img${src ? ` src="${src}"` : ''} alt="${label}" draggable="false" decoding="async"><span role="status">Görsel yükleniyor…</span></figure>`;
}
