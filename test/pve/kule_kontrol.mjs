// pve4 A3: Kül Kulesi'nde denetim (sersemletme/dondurma) payının kanıtı. İki ölçüm:
//  1) kaybettirilen düşman hamlesi oranı (katki.js sink: tur olayındaki skip / düşman hamlesi) yol başına, sabit katlarda;
//  2) NOCC ablasyonu: yetenek tablosundan (bellekte) denetim etkileri çıkarılarak %50 katı (merdiven.mjs ile aynı ölçüt).
//   node --experimental-default-type=module test/pve/kule_kontrol.mjs <oyun-son> <oran|merdiven> [çıktı.json]
//   ortam: NOCC=boran (yıldırım ağacı + Boran yolu sersemletmesi) | buz (ortak buz ağacının dondurması) | hepsi; FLOORS, GEAR, PATHS, N, OFF
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [root, what, outPath] = process.argv.slice(2);
const SK = await import(pathToFileURL(resolve(root, 'shared', 'skills.js')).href);
const NOCC = process.env.NOCC || '';
if (NOCC) {
  let n = 0;
  for (const S of Object.values(SK.SKILLS)) {
    const boran = S.tree === 'yildirim' || S.path === 'boran', buz = S.tree === 'buz';
    if (!((NOCC === 'boran' || NOCC === 'hepsi') && boran) && !((NOCC === 'buz' || NOCC === 'hepsi') && buz)) continue;
    const before = S.fx.length; S.fx = S.fx.filter(f => !(f.k === 'st' && (f.s === 'stun' || f.s === 'freeze'))); n += before - S.fx.length;
  }
  console.error(`NOCC=${NOCC}: ${n} denetim etkisi çıkarıldı`);
}
if (what === 'merdiven') { process.argv = [process.argv[0], resolve('test/pve/merdiven.mjs'), root, outPath || '']; await import(pathToFileURL(resolve('test/pve/merdiven.mjs')).href); }
else {
  const { yukle, oyuncu, savas, T0, PATHS8, arg, list } = await import(pathToFileURL(resolve('test/pve/ortak.mjs')).href);
  const { katkiSink } = await import(pathToFileURL(resolve(root, 'shared', 'katki.js')).href);
  const M = await yukle(root), N = +arg('N', 16), OFF = +arg('OFF', 7700000), out = [];
  for (const gear of list('GEAR', 'rare5')) for (const f of list('FLOORS', '60,80,100').map(Number)) for (const path of list('PATHS', PATHS8.join(','))) {
    let w = 0;
    for (let k = 0; k < N; k++) {
      const p = oyuncu(M, path, 65, gear, (OFF + k * 7919 + f) % 100000, k % 2 ? 'ocak' : 'sancak'); p.kule = f - 1;
      const r = savas(M, p, { mode: 'kule' }, T0, (OFF * 31 + f * 1009 + k * 104729 + PATHS8.indexOf(path)) >>> 0);
      const rr = M.autoPlay(r.s), sk = katkiSink(); M.replay(r.s, rr.actions, sk.feed); const d = sk.done();
      w += r.sum.winner === 'A';
      out.push({ gear, f, path, k, Cn: d.Cn, foeActs: d.foeActs, win: r.sum.winner === 'A' ? 1 : 0, turns: r.sum.turns });
    }
    const rows = out.filter(x => x.gear === gear && x.f === f && x.path === path), C = rows.reduce((a, x) => a + x.Cn, 0), F = rows.reduce((a, x) => a + x.foeActs, 0);
    console.log(`kule ${gear} kat ${f} ${path.padEnd(8)} kaybettirilen hamle ${(100 * C / Math.max(1, C + F)).toFixed(1)}% (${(C / N).toFixed(1)}/savaş)  zafer ${(100 * w / N).toFixed(0)}%`);
  }
  if (outPath) writeFileSync(outPath, JSON.stringify(out));
}
