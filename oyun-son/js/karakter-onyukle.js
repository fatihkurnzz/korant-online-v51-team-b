// Karakter ekranı ön yüklemesi (2. tur, docs/fable/PERFORMANS.md). Karakter seçme/oluşturma ekranı açılmadan önce YALNIZ o ekranın
// göstereceği görseller indirilip çözülür: seçili karakterin tam boy çizimi, kartlardaki yüzler (oluşturmada varsayılan halk/cinsiyetin
// yüz seçenekleri), halkın sahne zemini. Bunlar ekran açılınca bellek önbelleğinden gelir (yarım çizilmiş ekran yok).
// Eskiden bunun yerine Kül ve Demir kabuğu, 24 portre ve 36 karakter çiziminin hepsi (≈3,1 MB) beklenirdi.
// İpucu: son açılışta gösterilenler localStorage'da (dd_kar_onyukle) tutulur; "Oyuna gir"e basılmadan, sunucu seçimi ekranında
// boşta önden indirmek için kullanılır (kayıt okunmadan önce). Depolama yoksa/hata verirse oluşturma ekranının varsayılanı kullanılır.
import { sprKey, karakterOnYukle, gorselOnYukle } from './karakter-png.js';
import { SECIM_BG } from './karakter-sahne.js';
import { lookOptions } from '../shared/gorunus.js';

const IPUCU = 'dd_kar_onyukle';
const g_ = c => (c?.look?.gender === 'f' ? 'f' : 'm');
const yuz = (race, g, f) => `yuz.${race === 'ocak' ? 'ocak' : 'sancak'}.${g === 'f' ? 'f' : 'm'}.${Math.max(0, Math.min(4, f | 0))}`;
/** Oluşturma ekranının ilk görünümü (ui-olustur.js CR varsayılanı: Elentha, kadın savaşçı). */
const OLUSTUR = { race: 'sancak', cls: 'warrior', gender: 'f' };
/**
 * Hesap durumundan (boot() sonucu: { chars, cur }) karakter ekranının göstereceği görseller.
 * @param {{chars?: object[], cur?: string|null}|null} acc
 * @returns {{kar: string[], url: string[]}} kar: karakter-png anahtarları, url: diğer görsel adresleri
 */
export function karakterEkraniGerekleri(acc) {
  const cs = acc?.chars || [];
  if (!cs.length) {
    const { race, cls, gender } = OLUSTUR;
    return { kar: [sprKey(race, cls, gender), ...lookOptions(race, gender).face.map(f => yuz(race, gender, f))], url: [SECIM_BG[race]] };
  }
  const c = cs.find(x => x.id === acc.cur) || cs[0];
  return { kar: [sprKey(c.race, c.cls, g_(c)), ...cs.map(x => yuz(x.race, g_(x), x.look?.face))], url: [SECIM_BG[c.race === 'ocak' ? 'ocak' : 'sancak']] };
}
const LS = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* yok */ } } };
/**
 * Karakter ekranının görsellerini indirir ve çözer. acc verilirse gerçek liste (ve ipucu kaydedilir); null ise ipucu ya da varsayılan.
 * @returns {Promise<void>}
 */
export function karakterEkraniOnYukle(acc) {
  let G = null;
  if (acc) { G = karakterEkraniGerekleri(acc); LS.set(IPUCU, JSON.stringify(G)); }
  else { try { const j = JSON.parse(LS.get(IPUCU) || 'null'); if (j && Array.isArray(j.kar) && Array.isArray(j.url)) G = { kar: j.kar.filter(x => typeof x === 'string').slice(0, 8), url: j.url.filter(x => typeof x === 'string' && /^sahneler\/[\w-]+\.webp$/.test(x)).slice(0, 2) }; } catch { /* bozuk ipucu */ } }
  G ||= karakterEkraniGerekleri(null);
  return Promise.all([karakterOnYukle(G.kar), gorselOnYukle(G.url, { cors: true })]).then(() => {}); // zemin THREE.TextureLoader ile (crossOrigin) çizilir
}
