// Sıradaki ekranın gereklerini boşta önden indirme (2. tur, docs/fable/PERFORMANS.md). Bekleme başka ekrana kaydırılmaz: her ekran
// yine kendi gerektiğini ister; bu modül yalnız oyuncu bir önceki ekrandayken (boşta) aynı dosyaları ÖNCEDEN istetir, böylece geçişte
// bellek/HTTP önbelleğinden gelir. Veri modülleri yan etkisizdir (yalnız dışa aktarım); import() ile alınır (önbellek başlıklarından
// bağımsız: modül haritası sayfa ömrü boyunca tutar).
import { S2_BG, k11On } from './hub2d.js';
import { gorselOnYukle } from './karakter-png.js';
import { PORTRE } from './ikili-dizin.js';
/** Başkent (karakter ekranındayken): halkın şehir paketi ve etkin HUD'un parçaları (v11; ?k11=0 ise V2.1 — ui-hub.js ikisini birlikte bekler), şehir zemini
 *  (--s2-bg), katman paketi (p34-katman.js), HUD portresi. 1. turda yalnız ilk ikisi önden iniyordu (ölçüm: kalanlar başkente girince). */
export function baskentOnYukle(c) {
  if (!c) return Promise.resolve();
  const h = c.race === 'ocak' ? 'ocak' : 'sancak', pr = PORTRE[`${c.cls}.${h}`];
  return Promise.all([(h === 'ocak' ? import('./p23-sehir2-ocak.js') : import('./p23-sehir2-sancak.js')).catch(() => null), (k11On() ? (h === 'ocak' ? import('./v51-hud11-ocak.js') : import('./v51-hud11-sancak.js')) : (h === 'ocak' ? import('./v51-hud21-ocak.js') : import('./v51-hud21-sancak.js'))).catch(() => null), // etkin HUD'un paketi (v11; kapalıysa V2.1)
    gorselOnYukle([S2_BG[h], ...(pr ? [pr] : [])]), import('./p34-katman-png.js').catch(() => null)]);
}
const SINIF = { warrior: 'savasci', rogue: 'suikastci', mage: 'buyucu', priest: 'sifaci' };
let savasBir = false;
/**
 * Savaş (başkentte boşta): kahramanın 2B çizim parçası + halkın yaratıkları, P26 savaş paketi (boyalı VFX), VS ekranı görselleri,
 * savaş HUD'unun ertelenmiş görselleri. Bir kez. c: { faction, cls, gender }.
 */
export async function savasOnYukleBosta(c) {
  if (savasBir || !c) return; savasBir = true;
  const halk = c.faction === 'ocak' ? 'ocak' : 'sancak', k = SINIF[c.cls] && `${SINIF[c.cls]}-${c.gender === 'f' ? 'kadin' : 'erkek'}`;
  const [{ paket, p26Paket }, { gorselOnYukle }] = await Promise.all([import('./yaratik2d.js'), import('./karakter-png.js')]);
  await Promise.all([paket(halk, k), p26Paket(), gorselOnYukle(['img/p27/vs_bg_ally.webp', 'img/p27/vs_bg_enemy.webp', 'img/p27/vs_amblem.webp'])]).catch(() => null);
}
/** Başkent ilk kez göründükten sonra (main.js) boşta: oynanan karakterin savaş gerekleri. */
export const savasOnYukleKarakter = () => import('./api.js').then(({ S }) => S && savasOnYukleBosta({ faction: S.char?.race || S.faction, cls: S.char?.cls, gender: S.char?.gender })).catch(() => null);
