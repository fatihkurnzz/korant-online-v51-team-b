// Savaş birimlerinin görsel kimlik listesini oyunun tek kural kaynağından (oyun-son/shared) üretir.
// Kullanım (depo kökünden): node unity/tools/karakter_kimlikleri.mjs [--denetle]
// Çıktı: unity/KorantKesit/Assets/_Korant/Savas/karakter_kimlikleri.json
//   - siniflar:    content.js CLASSES (+ HERO_LOOKS: taraf başına renk paleti)  → battle.js birimindeki `cls`
//   - yollar:      paths.js PATHS (uzmanlık yolu)                               → birimdeki `specPath` (ileride yola özel görünüm)
//   - canavarlar:  zones.js MOBS (content.js'in yaratık tablosu; look: tür, ölçek, renk, silah) → birimdeki `mob`
//   - ozel:        anit.js monUnit (Sınır Anıtı; kurulumda bdw.mon, key 'anit', look.kind 'monument') → "ozel:anit"
// Editördeki "Korant/Savaş varlıklarını üret" menüsü bu dosyadan SinifGorselHaritasi'nı kurar. Liste elle tutulmaz: oyuna yeni
// sınıf/yaratık eklenince bu araç yeniden çalıştırılır. --denetle: dosyayı yazmaz, güncel değilse 1 ile çıkar (CI için).
// Yalnız OKUR: oyun-son/** dosyalarına yazmaz.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SH = n => import(pathToFileURL(resolve(ROOT, 'oyun-son', 'shared', n + '.js')).href);
const OUT = resolve(ROOT, 'unity', 'KorantKesit', 'Assets', '_Korant', 'Savas', 'karakter_kimlikleri.json');

const { CLASSES, CLASS_KEYS, HERO_LOOKS, FACTIONS } = await SH('content');
const { MOBS } = await SH('zones');
const { PATHS } = await SH('paths');
const { ENGINE_V } = await SH('battle');
const { ANIT, monUnit } = await SH('anit');

const hex = n => (typeof n === 'number' && Number.isFinite(n) ? '#' + (n >>> 0).toString(16).padStart(6, '0').slice(-6) : null);
const temiz = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined));

// Web'deki prosedürel 3B üreticinin yaratık türleri (look.kind). Türü olmayan yaratıklar insansıdır (silah, miğfer, zırh taşır).
const INSANSI = 'insansi';

const taraflar = Object.keys(HERO_LOOKS);
const siniflar = CLASS_KEYS.map(id => {
  const C = CLASSES[id];
  return {
    id,
    anahtar: `sinif:${id}`,
    ad: C.name,
    rol: C.role,
    zirh: C.armor,
    silahlar: [...(C.weapons || [])],
    gorunum: Object.fromEntries(taraflar.map(f => {
      const L = HERO_LOOKS[f][id] || {};
      return [f, temiz({ zirh: hex(L.armor), suslem: hex(L.trim), vurgu: hex(L.accent), ten: hex(L.skin), pelerin: hex(L.cape), sac: hex(L.hair), efekt: hex(L.fx), migfer: L.helmet ?? null })];
    })),
  };
});

const yollar = Object.keys(PATHS).sort().map(id => temiz({ id, anahtar: `yol:${id}`, ad: PATHS[id].name, sinif: PATHS[id].cls, silah: PATHS[id].weapon ?? null }));

const canavarlar = Object.keys(MOBS).sort().map(id => {
  const M = MOBS[id], L = M.look || {};
  const ana = L.armor ?? L.body ?? L.skin, ikinci = L.belly ?? L.trim ?? L.skin ?? L.body;
  return temiz({
    id,
    anahtar: `mob:${id}`,
    ad: M.name,
    bolge: M.zone ?? null,
    boss: !!M.boss,
    kaptan: !!M.captain,
    etkinlik: !!M.event,
    tur: L.kind || INSANSI,
    silah: L.weapon ?? null,
    olcek: typeof L.scale === 'number' ? L.scale : 1,
    renk: hex(ana),
    renk2: hex(ikinci),
    goz: hex(L.glowEyes ?? L.eyes),
    efekt: hex(L.fx),
  });
});

const turler = [...new Set(canavarlar.map(c => c.tur))].sort();
const anitBirimi = monUnit(1, [{ atk: 1, mag: 0, def: 1 }]); // yalnız key ve look okunur
const ozel = [temiz({ id: anitBirimi.key, anahtar: 'ozel:' + anitBirimi.key, ad: ANIT.mon, tur: anitBirimi.look?.kind ?? null, olcek: anitBirimi.look?.scale ?? 1 })];
const cikti = {
  aciklama: 'Üretildi: node unity/tools/karakter_kimlikleri.mjs — elle düzenlemeyin. Anahtarlar SinifGorselHaritasi ile eşleşir.',
  kaynak: ['oyun-son/shared/content.js (CLASSES, HERO_LOOKS)', 'oyun-son/shared/zones.js (MOBS)', 'oyun-son/shared/paths.js (PATHS)', 'oyun-son/shared/anit.js (monUnit)'],
  motor: ENGINE_V,
  taraflar: taraflar.map(f => ({ id: f, ad: FACTIONS?.[f]?.name ?? f })),
  siniflar,
  yollar,
  canavarTurleri: turler,
  canavarlar,
  ozel,
};

const metin = JSON.stringify(cikti, null, 1) + '\n';
if (process.argv.includes('--denetle')) {
  const eski = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (eski !== metin) { console.error('karakter_kimlikleri.json güncel değil: node unity/tools/karakter_kimlikleri.mjs'); process.exit(1); }
  console.log('karakter_kimlikleri.json güncel');
} else {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, metin);
  console.log(`sınıf ${siniflar.length} · yol ${yollar.length} · canavar ${canavarlar.length} · özel ${ozel.length} (türler: ${turler.join(', ')}) → ${OUT}`);
}
