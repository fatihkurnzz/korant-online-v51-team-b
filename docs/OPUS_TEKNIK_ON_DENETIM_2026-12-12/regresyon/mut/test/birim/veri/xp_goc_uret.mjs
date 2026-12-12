// XP eğrisi göçü için ESKİ sürüm kayıt örnekleri üretir (bir kez; çıktı depoda: test/birim/veri/xp_eski_kayitlar.json.gz).
// Eski kök = R21 öncesi kaynak (git archive <R21 öncesi commit> oyun-son/shared). Kayıtlar eski kodun kendi yollarıyla kurulur:
// newPlayer → (öğretici atla) → gerçek savaşlar (battle.start → autoPlay → battle.finish) ya da addXp; sonra seviye/çubuk
// konumu ve eğri etiketi (null = 50L+8L², p35-r7, p35-r16, p35-r20) yazılır.
//   node --experimental-default-type=module test/birim/veri/xp_goc_uret.mjs <eski oyun-son> <çıktı.json>
import { writeFileSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2]), out = process.argv[3];
const M = Object.assign({}, ...await Promise.all(['state', 'game', 'content', 'modes', 'battle', 'rng'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))));
const now = Date.parse('2026-11-20T12:00:00+03:00'), env = s => ({ now, rand: M.rng(s), dev: false });
const NEED = { legacy: M.legacyXpNeed, 'p35-r7': M.r7XpNeed, 'p35-r16': M.r16XpNeed, 'p35-r20': M.xpNeed };
const kayitlar = [];
let k = 0;
for (const [tag, need] of Object.entries(NEED)) for (const lvl of [1, 2, 10, 19, 20, 21, 22, 30, 40, 41, 50, 55, 60, 63, 64, 65]) for (const f of [0, 0.37, 0.999]) {
  const cls = M.CLASS_KEYS[k % 4], fac = k % 2 ? 'ocak' : 'sancak';
  const p = M.newPlayer({ name: 'Goc ' + (k++), faction: fac, cls }, now);
  p.lvl = lvl; p.xp = lvl < 65 ? Math.floor(need(lvl) * f) : Math.min(need(65), Math.floor(need(65) * f));
  if (tag === 'legacy') delete p.xpCurve; else p.xpCurve = tag;
  kayitlar.push({ ad: `${tag}-sv${lvl}-${f}`, tur: 'yapay', etiket: tag, state: JSON.parse(JSON.stringify(p)) });
}
// Oynanmış kayıtlar (eski kod, gerçek dispatch): öğretici atla, 1-1… ilk aşamaları geç, eski eğriyle seviye atla
for (const [cls, fac, n] of [['warrior', 'sancak', 12], ['priest', 'ocak', 18], ['mage', 'sancak', 25], ['rogue', 'ocak', 30]]) {
  const p = M.newPlayer({ name: 'Oynanmis ' + cls, faction: fac, cls }, now);
  M.apply(p, { type: 'tut.skip' }, env(1));
  for (let i = 0; i < n; i++) {
    const st = `1-${(i % 25) + 1}`; if (!M.stageOpen?.(p, st) && i >= 25) break;
    p.energy = 500;
    try {
      const b = M.apply(p, { type: 'battle.start', mode: 'stage', stage: st }, env(1000 + i)).battle, s = M.setupOf(b), sim = M.autoPlay(s);
      M.apply(p, { type: 'battle.finish', id: b.id, actions: sim.actions }, env(5000 + i));
    } catch (e) { if (p.battle) p.battle = null; }
  }
  const o = {}; M.addXp(p, 40000 * (n / 10) | 0, o); // eski eğriyle seviye atlama (addXp: eski xpNeed)
  kayitlar.push({ ad: `oynanmis-${cls}`, tur: 'oynanmis', etiket: p.xpCurve, state: JSON.parse(JSON.stringify(p)) });
}
// Bozuk/geçersiz eski XP (göç bilerek dokunmaz; kurtarma/doğrulama ayrı) ve bilinmeyen etiket
for (const [ad, fn] of [['eksi-xp', p => { p.xp = -5; p.xpCurve = 'p35-r20'; }], ['tasan-xp', p => { p.lvl = 30; p.xp = 10 ** 7; p.xpCurve = 'p35-r20'; }],
  ['nan-seviye', p => { p.lvl = 'x'; p.xp = 5; p.xpCurve = 'p35-r20'; }], ['bilinmeyen-etiket', p => { p.lvl = 40; p.xp = 1000; p.xpCurve = 'zz-9'; }], ['proto-etiket', p => { p.lvl = 40; p.xp = 1000; p.xpCurve = '__proto__'; }]]) {
  const p = M.newPlayer({ name: 'Bozuk ' + ad.slice(0, 8), faction: 'sancak', cls: 'warrior' }, now); fn(p);
  kayitlar.push({ ad, tur: 'gecersiz', etiket: p.xpCurve, state: JSON.parse(JSON.stringify(p)) });
}
writeFileSync(out, gzipSync(JSON.stringify({ uretim: 'test/birim/veri/xp_goc_uret.mjs', eskiEgri: 'p35-r20 (XP_CURVE_R20)', not: 'eski kodla üretildi; değiştirme', kayitlar })));
console.log(kayitlar.length, 'kayıt');
