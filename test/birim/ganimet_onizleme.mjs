// O-3 (B3 isteği, B2 uyguladı): stageLootPreview salt okunur, olasılık içermez, en çok 4 kayıt, tablodaki gerçek satırlardan türer.
//   node --experimental-default-type=module test/birim/ganimet_onizleme.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const [D, Z] = await Promise.all(['drops', 'zones'].map(n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')))));
let n = 0;
for (const zone of Z.ZONES.filter(x => x.open)) for (let s = 1; s <= 25; s++) {
  const id = `${zone.id}-${s}`, S = Z.stageDef(id);
  if (!S) continue;
  const a = D.stageLootPreview(id), b = D.stageLootPreview(id);
  assert.deepEqual(a, b, 'belirlenimci');
  assert.ok(a.length >= 1 && a.length <= 4, `${id}: 1–4 kayıt`);
  for (const x of a) {
    assert.deepEqual(Object.keys(x).sort(), ['derece', 'id', 'tip'], 'olasılık alanı yok');
    assert.ok([0, 1, 2].includes(x.derece));
    const satir = S.waves.flat().some(u => D.dropRows(u.mob, u.rank).some(([k, r]) => k === x.id && r > 0));
    assert.ok(satir, `${id}: ${x.id} tabloda olmalı`);
  }
  n++;
}
assert.deepEqual(D.stageLootPreview('99-1'), []);
console.log(`ganimet_onizleme: ${n} aşama GECTI`);
