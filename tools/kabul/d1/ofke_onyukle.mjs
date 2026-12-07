// D-1 / S1 aday taraması: Dünya Baskını kurulumuna motorun mevcut kademeli öfkesini (enrageTurn) YALNIZ ölçüm sürecinde ekler.
// Ürün kaynağına yazmaz: S1_KOK/shared/modes.js modül örneğindeki MODES.baskin.build sarılır (aynı URL → ölçüm araçlarının
// yüklediği modülle aynı nesne); savaş kaydı enrageTurn'ü taşır, battle.finish tekrarı aynı değeri kullanır.
//   node --import ./tools/kabul/d1/ofke_onyukle.mjs <araç> …     (ortam: ENRAGE, S1_KOK)
// Ön kayıt: docs/B_KOORDINASYON/kanit_fable/b6/D1_S1_ON_KAYIT.md.
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export async function ofkeUygula(kok, E) {
  if (!Number.isInteger(E) || E < 0 || E >= 60) throw Error('ENRAGE 0..59 tam sayı olmalı');
  const { MODES } = await import(pathToFileURL(resolve(kok, 'shared', 'modes.js')));
  const asil = MODES.baskin.build;
  if (asil.s1Sarili) { if (asil.s1E === E) return E; throw Error('baskin.build başka bir öfke değeriyle sarılı'); }
  const sar = function (...a) {
    const s = asil.apply(this, a);
    if (s.enrageTurn) throw Error('ürün kurulumunda enrageTurn zaten var; ölçüm aracı güncellenmeli');
    return E ? { ...s, enrageTurn: E } : s;
  };
  sar.s1Sarili = true;
  sar.s1E = E;
  sar.s1Asil = asil;
  MODES.baskin.build = sar;
  return E;
}
// Yalnız birim testi için: sarmayı kaldırır (ürün kurulum işlevine döner).
export async function ofkeGeriAl(kok) {
  const { MODES } = await import(pathToFileURL(resolve(kok, 'shared', 'modes.js')));
  if (MODES.baskin.build.s1Sarili) MODES.baskin.build = MODES.baskin.build.s1Asil;
}

if (process.env.ENRAGE !== undefined && process.env.ENRAGE !== '') {
  const E = await ofkeUygula(process.env.S1_KOK || 'oyun-son', Number(process.env.ENRAGE));
  process.stderr.write(`ofke_onyukle: baskin enrageTurn=${E}\n`);
}
