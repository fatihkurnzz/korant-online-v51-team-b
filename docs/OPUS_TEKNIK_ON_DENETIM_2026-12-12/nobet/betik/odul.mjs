// NBT ödül: nöbet GERÇEKTEN kazanılır (18 oda × 3 dalga = pay 54, ardından Lav Yürek odası) ya da kaybedilir (süre sonu);
// sonra her oyuncudan paralel nobet.claim + coop.done (iki sunucu örneği) + eşzamanlı sweepCoop (üçlü yarış).
// node _opus_denetim/betik/odul.mjs <mem|pg> <kazan|kaybet> [paralel=10] [yaris=ici|sonra]
//   ici  : yarış nöbet süresi içinde (boss kesildikten hemen sonra; süpürme ödül ödemez)
//   sonra: yarış nöbet bittikten sonra (+16 dk; süpürme bitmiş odaların payını da öder)
import { ortam, saat, oyuncular, kaydol, oynat, oda, nobetDoc, START, paralel } from './nb.mjs';
import { sweepCoop } from '../../oyun-son/shared/world.js';
import { rng } from '../../oyun-son/shared/rng.js';
const [tur = 'mem', kip = 'kazan', PAR = '10', yaris = 'sonra'] = process.argv.slice(2); const NP = +PAR;
const E = await ortam(tur); const out = { tur, kip, NP, yaris }; const kod = r => r.j.ok ? 'ok' : r.j.code;
const ozet = s => ({ akce: s.akce, yakut: s.yakut || 0, embers: s.embers || 0, seals: s.seals || 0, stones: JSON.stringify(s.stones), items: s.items.length, got: s.nobet?.got || 0, nobetW: s.nobetW || null, wins: s.stats?.wins });
try {
  // 4 katılan + 1 kayıtlı ama hiç odaya girmeyen (X); D = son odada kopan
  const P = await oyuncular(E, [['priest'], ['warrior'], ['mage'], ['rogue'], ['warrior']].map(([c], i) => ({ ad: 'Od' + i + tur + kip, cls: c })));
  const X = P[4], D = P[3], A = P.slice(0, 4); out.kayit = await kaydol(E, P);
  saat.T = START + 1000; const odalar = []; let key;
  const odaOyna = async (oyuncular, skip = new Set()) => {
    let id; for (const Y of oyuncular) { const r = await Y.act('coop.join', {}, Y.k); if (!r.j.ok) return { join: r.j.code }; id ??= r.j.result.id; }
    saat.T += 8100; await oyuncular[0].act('coop.view', { id, from: 0 }); // X yok: lobi süresi dolunca başlar
    const R = await oynat(E, oyuncular, id, { skip }); key = R.room.key;
    return { id, winner: R.room.over?.winner, boss: R.room.flags?.boss, guard: R.room.flags?.guard, auto: R.room.acts.filter(a => a.by === 'auto').length, acts: R.room.acts.length, room: R.room };
  };
  const t0 = Date.now();
  if (kip === 'kazan') {
    for (let k = 0; k < 30; k++) {
      const N0 = key ? await nobetDoc(E, key) : null;
      const sonOda = N0 && (N0.pw?.[0] || 0) >= 54; // pay bitti → sıradaki oda Lav Yürek
      const o = await odaOyna(A, sonOda ? new Set([String(D.pid)]) : new Set());
      const bekleyen = sonOda ? A.slice(0, 3) : A; // boss odasında D kopuk: coop.done'u yarışa kalır
      if (!sonOda) for (const Y of bekleyen) await Y.act('coop.done', { id: o.id }, Y.k);
      const N = await nobetDoc(E, key); odalar.push({ k, id: o.id, winner: o.winner, boss: o.boss, guard: o.guard, pw: N.pw?.[0], pl: N.pl?.[0] || 0, dakika: +((saat.T - START) / 60000).toFixed(2), bossDoc: N.boss, end: N.end ? 1 : 0 });
      if (sonOda) { out.bossOdasi = o.id; if (!sonOda) break; break; }
      if (o.winner !== 'A') { /* kayıp oda: devam */ }
      saat.T += 1000;
    }
  } else {
    for (let k = 0; k < 2; k++) { const o = await odaOyna(A); for (const Y of A) await Y.act('coop.done', { id: o.id }, Y.k); const N = await nobetDoc(E, key); odalar.push({ k, id: o.id, winner: o.winner, pw: N.pw?.[0], pl: N.pl?.[0] || 0 }); saat.T += 1000; }
    // son oda: başlar, D kopuk ve öbürleri de bir süre oynar sonra süre biter (oda koşarken kapanır)
    let id; for (const Y of A) { const r = await Y.act('coop.join', {}, Y.k); id ??= r.j.result?.id; }
    saat.T += 8100; await A[0].act('coop.view', { id, from: 0 }); await oynat(E, A, id, { max: 4 }); out.bossOdasi = id;
  }
  out.kurulum_ms = Date.now() - t0; out.odalar = odalar;
  let N = await nobetDoc(E, key); out.nobetOnce = { pw: N.pw, pl: N.pl, boss: N.boss, end: N.end, by: N.by };
  // yarış anı
  if (yaris === 'sonra') saat.T = START + 16 * 60000; else saat.T += 2000;
  const once = {}; for (const Y of P) once[Y.pid] = ozet(await Y.kayit());
  const isler = [], etiket = [];
  for (const Y of P) for (let j = 0; j < NP; j++) {
    isler.push(Y.act('nobet.claim', {}, j)); etiket.push([Y.pid, 'claim']);
    isler.push(Y.act('coop.done', { id: out.bossOdasi }, j + 1)); etiket.push([Y.pid, 'done']);
  }
  for (let j = 0; j < 4; j++) { isler.push(sweepCoop(j % 2 ? E.stB : E.st, { now: saat.T, rand: rng(70 + j), bots: false, dev: false }, 20).then(r => ({ sweep: r }), e => ({ sweepErr: e.message }))); etiket.push([0, 'sweep']); }
  const rs = await Promise.all(isler);
  const sonra = {}; for (const Y of P) sonra[Y.pid] = ozet(await Y.kayit());
  const tablo = {};
  for (const [i, [pid, t]] of etiket.entries()) { if (t === 'sweep') continue; const r = rs[i]; const T = (tablo[pid] ||= { claim: {}, done: {} }); const k = kod(r); T[t][k] = (T[t][k] || 0) + 1; if (r.j.ok && t === 'claim') T.sandik = r.j.result?.chest + (r.j.result?.capped ? '(capped)' : ''); if (r.j.ok && t === 'done') T.doneAkce = r.j.result?.akce; if (!r.j.ok && t === 'claim') T.claimWhy = r.j.message; }
  out.sweep = rs.filter(r => r.sweep || r.sweepErr).map(r => r.sweep ? { scanned: r.sweep.scanned, settled: r.sweep.settled, awarded: r.sweep.awarded, err: r.sweep.rewardErrors, conf: r.sweep.conflicts } : r);
  out.oyuncu = P.map(Y => ({ pid: Y.pid, rol: Y === X ? 'hic-katilmadi' : Y === D ? 'son-odada-kopan' : 'katilan', istek: tablo[Y.pid], once: once[Y.pid], sonra: sonra[Y.pid], fark: { akce: sonra[Y.pid].akce - once[Y.pid].akce, yakut: sonra[Y.pid].yakut - once[Y.pid].yakut, items: sonra[Y.pid].items - once[Y.pid].items } }));
  // ikinci tur: aynı istekler tekrar (yarıştan sonra) → hepsi ret olmalı
  const ikinci = await Promise.all(P.flatMap(Y => [Y.act('nobet.claim'), Y.act('coop.done', { id: out.bossOdasi })]));
  out.ikinciTur = ikinci.map(kod).reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {});
  N = await nobetDoc(E, key); const R = await oda(E, out.bossOdasi);
  out.nobetSon = { pw: N.pw, pl: N.pl, boss: N.boss, end: N.end ? N.end - START : 0, byD: N.by[String(D.pid)], byX: N.by[String(X.pid)] || null };
  out.bossOdaSon = { status: R.status, winner: R.over?.winner, credited: R.credited, done: R.done, forfeited: R.forfeited || null };
  // sonraki süpürmeler bir şey ödememeli
  const s2 = await sweepCoop(E.st, { now: saat.T + 3600000, rand: rng(99), bots: false, dev: false }, 20); out.sonSupurme = { awarded: s2.awarded, settled: s2.settled, err: s2.rewardErrors };
  out.hatalar = E.hatalar.slice(0, 8);
} catch (e) { out.HATA = e.stack; } finally { await E.kapat(); }
console.log(JSON.stringify(out, null, 1));
