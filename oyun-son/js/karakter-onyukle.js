// İpucunda yalnızca görünüm anahtarları saklanır. Blob adresleri oturuma özgüdür.
import { sprKey, gorselOnYukle } from './karakter-png.js';
import { r4Url, r4Yukle } from './rev04.js';
import { heroBust, formYukle } from './astra.js';
import { karakterZemini } from './karakter-sahne.js';

const IPUCU = 'dd_kar_onyukle';
const key = c => sprKey(c.race,c.cls,c.look?.gender ?? c.gender);
const valid = k => typeof k === 'string' && /^(sancak|ocak)\.(warrior|mage|priest|rogue)\.[fm]$/.test(k);

export function karakterEkraniGerekleri(acc) {
  const cards = acc?.chars || [];
  const active = cards.find(c => c.id === acc.cur) || cards[0];
  return { hero: active ? key(active) : 'sancak.warrior.f', cards: cards.map(key) };
}

// Aynı sahne ve oyuncu çizimlerini hazırlama ve seçimde kullan. Kaldırılan yüz
// galerisi ile eski dosya yollarını içeren önceki ipuçları burada okunmaz.
export async function karakterEkraniOnYukle(acc) {
  let hint = karakterEkraniGerekleri(acc);
  try {
    if (acc) localStorage.setItem(IPUCU, JSON.stringify(hint));
    else {
      const saved = JSON.parse(localStorage.getItem(IPUCU) || 'null');
      if (valid(saved?.hero) && Array.isArray(saved.cards) && saved.cards.length <= 3 && saved.cards.every(valid)) hint = saved;
    }
  } catch { /* Depolama kapalıysa başlangıç görünümü yeterli. */ }
  const form = !hint.cards.length;
  await Promise.all([r4Yukle('kahraman'), form && formYukle()]);
  const urls = [r4Url('kahraman:' + hint.hero), karakterZemini(hint.hero.split('.')[0], form)];
  for (const k of hint.cards) urls.push(heroBust(...k.split('.')));
  await gorselOnYukle([...new Set(urls.filter(Boolean))]);
}
