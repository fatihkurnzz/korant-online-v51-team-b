// Ödüllü reklam: sürüm 13'ten beri kapalıdır ve bu oyunda reklam SDK'sı yoktur. Eski ödül tabloları (günlük sandık, enerji,
// çark, maden, savaş ×2) ve sayaç hesapları ulaşılamadığı için silindi; yalnız eski istemciden gelebilecek 'ad.claim'
// isteğinin ödülsüz reddi durur. Eski kayıttaki p.adAt ve p.daily.ad_* alanları okunmaz. Reklam yeniden açılacaksa ayrı ürün kararı gerekir.
import { fail } from './util.js';

export const AD_HANDLERS = {
  'ad.claim'() { fail('ads-off', 'Reklam ödülleri şu an kapalı.'); },
};
