// SAV denetimi: determinizm koşusu. Her kurulum için:
//  A) "istemci" yolu: canlı Battle, karışık oyuncu politikası (oto / rastgele yasal / iksir), hamle başına rastgele nonce (v91 kör tohum)
//  B) "sunucu" yolu: kurulum + hamleler + nonce'lar JSON gidiş-dönüşünden (PG metin saklama benzeri) sonra replay()
//  C) savaş ortası saklama: ilk k hamle JSON'a yazılıp okunur, kalan hamleler JSON'dan okunan listeye eklenip replay()
// A, B ve C'nin olay akışı sha'sı ve özeti eşit olmalı. Çıktı: her kurulum için tek satır + toplam sha (süreçler arası karşılaştırma).
// Kullanım: node [bayraklar] determinizm.mjs <oyun-son> <kurulumlar.json> <cikti.txt> [nonce:1|0]
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import { createHash } from 'node:crypto';
const [kokArg, kurArg, cikti, nzArg] = process.argv.slice(2);
const kok = resolve(kokArg), NZ = nzArg !== '0';
const B = await import(pathToFileURL(resolve(kok, 'shared', 'battle.js')));
const { rng } = await import(pathToFileURL(resolve(kok, 'shared', 'rng.js')));
const { kanon, sha } = await import(pathToFileURL(resolve(kok, '..', 'test', 'uyum', 'kayit_ortak.mjs')));
const kur = JSON.parse(fs.readFileSync(kurArg, 'utf8'));
const satir = [], hata = []; let maxMs = 0, maxAct = 0, toplamAct = 0; const t0 = Date.now();
for (let k = 0; k < kur.length; k++) {
  const K = kur[k], pol = rng((K.seed ^ 0xabcdef) >>> 0);
  const tA = Date.now();
  // A) istemci
  const hA = createHash('sha256'); let nA = 0;
  const bt = new B.Battle(structuredClone(K.setup)); let r = bt.advance(); hA.update(kanon(r.events) + '\n'); nA += r.events.length;
  const acts = [], nzs = []; let guard = 0;
  while (!r.over && guard++ < 200000) {
    const u = bt.pending; let c;
    const x = pol();
    if (x < 0.1 && bt.canDrink(u, 'hp')) c = ['@hp', 0];
    else if (x < 0.15 && bt.canDrink(u, 'mp')) c = ['@mp', 0];
    else if (x < 0.55) { const us = bt.usable(u); if (us.length) { const id = us[Math.floor(pol() * us.length)], ts = bt.targetsFor(u, id); c = [id, ts[Math.floor(pol() * ts.length)]]; } }
    if (!c) c = bt.autoChoice();
    const nz = NZ ? Math.floor(pol() * 4294967296) >>> 0 : undefined;
    acts.push(c); nzs.push(nz);
    r = bt.advance(c, nz); hA.update(kanon(r.events) + '\n'); nA += r.events.length;
  }
  const sumA = kanon(bt.summary()), shaA = hA.digest('hex');
  // B) sunucu: JSON gidiş-dönüşü
  const J = JSON.parse(JSON.stringify({ setup: K.setup, acts, nz: NZ ? nzs : null }));
  const hB = createHash('sha256'); let nB = 0;
  const rB = B.replay(J.setup, J.acts, (bb, ev) => { hB.update(kanon(ev) + '\n'); nB += ev.length; }, J.nz || undefined);
  const shaB = hB.digest('hex');
  // C) savaş ortası: ilk yarı saklanır, sonra devam
  const m = Math.floor(acts.length / 2);
  const kayit = JSON.stringify({ battle: { ...K.battle, acts: acts.slice(0, m), nz: NZ ? nzs.slice(0, m) : [] } });
  const geri = JSON.parse(kayit).battle; for (let q = m; q < acts.length; q++) { geri.acts.push(JSON.parse(JSON.stringify(acts[q]))); if (NZ) geri.nz.push(nzs[q]); }
  const hC = createHash('sha256');
  const setupC = { party: geri.party, waves: geri.waves, seed: geri.seed, enrageTurn: geri.enrageTurn, turnCap: geri.turnCap, restoreOnWave: !!geri.opts.restoreOnWave, lead: !!geri.lead, v: geri.eng || 1, bdw: geri.opts.bdw || null, drawOnCap: geri.opts.drawOnCap === true, bannerRounds: geri.opts.bannerRounds === true, ...(geri.opts.race === true ? { race: true } : {}), ...(geri.opts.kz === 1 ? { kz: true } : {}), ...(Array.isArray(geri.opts.damp) ? { damp: geri.opts.damp } : {}) };
  const rC = B.replay(setupC, geri.acts, (bb, ev) => hC.update(kanon(ev) + '\n'), NZ ? geri.nz : undefined);
  const shaC = hC.digest('hex');
  const ms = Date.now() - tA; maxMs = Math.max(maxMs, ms); maxAct = Math.max(maxAct, acts.length); toplamAct += acts.length;
  const okB = rB.ok && shaB === shaA && kanon(rB.summary) === sumA && nB === nA;
  const okC = rC.ok && shaC === shaA && kanon(rC.summary) === sumA;
  if (!okB || !okC) hata.push({ k, kip: K.kip, lvl: K.lvl, seed: K.seed, okB, okC, rB: rB.reason, rC: rC.reason, nA, nB });
  satir.push(`${k} ${K.kip} L${K.lvl} ${K.fac} ${K.seed} v${K.setup.v} acts=${acts.length} ev=${nA} win=${bt.over} ${shaA} ${sha(sumA).slice(0, 16)}`);
}
const govde = satir.join('\n') + '\n';
fs.writeFileSync(cikti, govde);
console.log(JSON.stringify({ node: process.version, execArgv: process.execArgv, nonce: NZ, kurulum: kur.length, toplam_hamle: toplamAct, en_cok_hamle: maxAct, en_uzun_ms: maxMs, sure_ms: Date.now() - t0, toplam_sha: sha(govde), uyusmazlik: hata.length, ilk_hatalar: hata.slice(0, 10) }));
process.exit(hata.length ? 1 : 0);
