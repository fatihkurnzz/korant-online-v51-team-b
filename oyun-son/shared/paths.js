// Uzmanlık yolları: her sınıfın iki yolu, yolun seçildiği seviye ve yol değiştirme bedeli. Saf tablolar ve hesaplar;
// istemciye sunulur (yetenek ekranı aynı sayıları gösterir). Yolların yetenekleri skills.js'tedir (path alanı),
// kuralları game.js ('path.choose', 'loadout.set') ve hero.js (unlockedSkills, heroStats) uygular.
//
// Kayıt biçimi (state.js, sürüm 5): p.heroes[kimlik] = { …, path: yol anahtarı | null, pn: yapılan yol seçimi sayısı,
//   ppas: düzene alınan yol pasifi | null }. Yol kahramana aittir: aynı sınıftan iki kahraman ayrı yollarda olabilir.
// Adların hepsi bu oyuna özgüdür.

// level: yolun seçilebildiği seviye · actives / passives: yol yeteneklerinin açıldığı seviyeler (skills.js bunları okur)
// fee: yol değiştirme bedelinin seviye başına akçesi · feeSteps: bedelin katlandığı en yüksek basamak
// free: bedelsiz yol değişikliği sayısı (ilk seçim her zaman bedelsizdir)
// actives / passives: uzmanlık PUANLARI (yolun ağacına verilen yetenek puanı), seviye değil. Usta yeteneği ustalık ağacındadır.
export const PATH = { level: 10, actives: [1, 20, 40, 60], passives: [10, 30, 50], fee: 500, feeSteps: 4, free: 1 };

// cls: sınıf · weapon: yolun vuruşlarını güçlendiren silah sınıfı (items.js: WEAPON_CLASS) · uses: yolun yeteneklerinin GERÇEKTEN verdiği etkiler (desc ve uses, skills.js'teki yol/ağaç yetenekleriyle birebir tutmalı: test/birim/yol_vaat.mjs)
export const PATHS = {
  sur:     { cls: 'warrior', name: 'Sur Bekçisi', role: 'Tank', tree: 'siper', weapon: 'sword', desc: 'Savunmasını katlar, düşmanı üstüne çeker; kendine kalkan kurar, yaralı yoldaşına şifa verir.', uses: ['Savunma', 'Meydan Okuma', 'Kalkan', 'Şifa'] },
  yaran:   { cls: 'warrior', name: 'Zırh Yaran',  role: 'Saldırgan', tree: 'hucum', weapon: 'axe',   desc: 'Teberle zırhı yarar: savunmayı deler, kanatır, ağır vuruşlarla ezer.', uses: ['Savunma delme', 'Kanama', 'Balta'] },
  agu:     { cls: 'rogue',   name: 'Ağu Ustası',  role: 'Suikastçı', tree: 'hancer', weapon: 'dagger', desc: 'Hançerle yakından vurur: kanatır, sersemletir, vururken kendini onarır; keskinleşip ağır darbeyle bitirir.', uses: ['Kanama', 'Sersemleme', 'Kritik', 'Hançer'] },
  nisanci: { cls: 'rogue',   name: 'Keskin Nişancı', role: 'Okçu', tree: 'yay', weapon: 'bow',   desc: 'Uzaktan vurur: ok yağdırır, ateş, zehir ve buz oku atar, savunmayı delen ağır atışla bitirir.', uses: ['Ok', 'Yanık', 'Zehir', 'Savunma delme'] },
  otaci:   { cls: 'priest',  name: 'Otacı',       role: 'Güçlendirici', tree: 'kutsama', weapon: 'mace',  desc: 'Yoldaşlarını güçlendirir: zırh, can ve güç artışı verir, kalkan kurar, zararlı etkiyi savuşturur.', uses: ['Zırh', 'Can Artışı', 'Kalkan', 'Sakınma'] },
  bozan:   { cls: 'priest',  name: 'Büyübozan',   role: 'Zayıflatıcı', tree: 'lanet', weapon: 'mace',  desc: 'Düşmanın güçlendirmelerini söker, zırhını kırar, zayıflatır, yıldırımla çarpar.', uses: ['Sökme', 'Kırık Zırh', 'Zayıflık', 'Yıldırım'] },
  alaz:    { cls: 'mage',    name: 'Alazcı',      role: 'Alev', tree: 'ates', weapon: 'staff', desc: 'Ateşi körükler: tek hedefi kavurur, yanığı bütün düşmanlara yayar, alev yağmuruyla bitirir.', uses: ['Ateş', 'Yanık', 'Kritik'] },
  boran:   { cls: 'mage',    name: 'Boran Bilgesi', role: 'Yıldırım', tree: 'yildirim', weapon: 'staff', desc: 'Yıldırımla çarpar ve sersemletir; kendini güçlendirir, kalkan kurar, düşmanın güçlendirmesini söker.', uses: ['Yıldırım', 'Sersemleme', 'Kalkan', 'Sökme'] },
};
export const PATH_KEYS = Object.keys(PATHS);
export const pathsOf = cls => PATH_KEYS.filter(k => PATHS[k].cls === cls);
// İstemciden gelen yol anahtarı: metin olmalı, tabloda kendi anahtarı olarak bulunmalı ve o sınıfa ait olmalı
export const validPath = (cls, key) => typeof key === 'string' && Object.hasOwn(PATHS, key) && PATHS[key].cls === cls;
// Kahramanın yolu (kayıtta geçersiz bir değer varsa yok sayılır)
export const pathOf = h => (h && typeof h.path === 'string' && Object.hasOwn(PATHS, h.path) ? h.path : null);
export const pathOpen = lvl => lvl >= PATH.level;
// Sıradaki yol seçiminin bedeli (akçe). İlk seçim ve ilk değişiklik bedelsizdir; sonraki her değişiklik
// fee × seviye × basamak (1, 2, … feeSteps) öder. Sunucu ve yetenek ekranı aynı işlevi kullanır.
export function pathFee(lvl, h) {
  const n = Number.isInteger(h?.pn) && h.pn > 0 ? h.pn : 0;
  if (n <= PATH.free) return 0;
  return PATH.fee * lvl * Math.min(PATH.feeSteps, n - PATH.free);
}

// Yetenek ağaçları ve uzmanlık: 10. seviyede seçilen yolun ağacı (PATHS[yol].tree) + sınıfın ortak ağacı açıktır;
// öbür yolun ağacına puan verilemez. Yolun aktif/pasif yetenekleri kendi ağacındaki puanla (PATH.actives/passives) açılır.
export const COMMON_TREE = { warrior: 'ofke', rogue: 'iz', priest: 'sifa', mage: 'buz' };
export const specTrees = (cls, path) => [COMMON_TREE[cls], ...(path && PATHS[path]?.cls === cls ? [PATHS[path].tree] : [])];
export const specPoints = h => { const k = pathOf(h); return k ? (h.tree?.[PATHS[k].tree] || 0) : 0; };
