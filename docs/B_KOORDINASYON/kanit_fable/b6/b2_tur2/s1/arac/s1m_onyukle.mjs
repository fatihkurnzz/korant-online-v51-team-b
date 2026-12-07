// D-1 / S1 ikinci deneme (ön kayıt ../../../D1_S1_ON_KAYIT_2.md) — aday mekanikleri YALNIZ ölçüm sürecinde etkinleştirir.
// Ürün kaynağına yazmaz. S1_KOK = scratch kök (oyun-son kopyası; scratch farkı ../scratch_fark_tur2.diff). Ortam S1M:
//   taban : hiçbir şey yapılmaz (scratch kök ürünle aynı davranmalı; bütünlük denetimi)
//   C1    : Kül Yarası — baskın kurulumunda boss yetenekleri x_* → x_*_ky (her isabet 2 tur Çürüme/rot: alınan şifa ×0,5)
//   C2    : Aşınan Can — globalThis.__S1M = { asinma: { oran: 0.25, taban: 0.5 } } (battle.js hurt: boss'un kahramana verdiği
//           her net can hasarının %25'i kadar azami can kalıcı düşer; başlangıç azami canının %50'si altına inmez)
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const kip = process.env.S1M || 'taban';
const kok = resolve(process.env.S1_KOK || 'oyun-son');
const KY = { x_hit: 'x_hit_ky', x_fire: 'x_fire_ky', x_firestorm: 'x_firestorm_ky', x_smash: 'x_smash_ky', x_roar: 'x_roar_ky' };
if (!['taban', 'C1', 'C2'].includes(kip)) throw Error('S1M taban|C1|C2');
if (kip === 'C2') globalThis.__S1M = { asinma: { oran: 0.25, taban: 0.5 } };
if (kip === 'C1') {
  const { MODES } = await import(pathToFileURL(resolve(kok, 'shared', 'modes.js')));
  const asil = MODES.baskin.build;
  MODES.baskin.build = function (...a) {
    const s = asil.apply(this, a);
    const boss = s.waves[0][0];
    const yeni = boss.skills.map(id => { if (!KY[id]) throw Error('beklenmeyen boss yeteneği ' + id); return KY[id]; });
    return { ...s, waves: [[{ ...boss, skills: yeni }], ...s.waves.slice(1)] };
  };
}
process.stderr.write(`s1m_onyukle: S1M=${kip} kok=${kok}\n`);
