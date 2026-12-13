// NBT çekilme senaryoları (ortak oda): coop.leave koşan odada, lobide, sekme kapatma (kopma), battle.abandon; kaybedilen odada ceza.
// node _opus_denetim/betik/cekilme.mjs [mem|pg]   (ön koşul: lvl 46, q 0 → oda kaybeder; kayip_prob.mjs)
import { ortam, saat, oyuncular, kaydol, odayaGir, oynat, oda, nobetDoc, replay, START } from './nb.mjs';
const tur = process.argv[2] || 'mem'; const out = { tur }; const ZAYIF = { lvl: 46, q: 0 };
const kod = r => r.j.ok ? 'ok' : r.j.code;
async function senaryo(ad, n, f) { const E = await ortam(tur); try { const P = await oyuncular(E, ['warrior', 'mage', 'rogue', 'warrior'].slice(0, n).map((c, i) => ({ ad: ad + i + tur, cls: c })), ZAYIF); await kaydol(E, P); out[ad] = await f(E, P); } catch (e) { out[ad] = { HATA: e.stack }; } finally { out[ad].hatalar = E.hatalar.slice(0, 5); await E.kapat(); } console.log(ad, JSON.stringify(out[ad])); }

// C1: koşan odada coop.leave → ne olur; çekilen başka savaşa girebiliyor mu; oda kaybedilince ceza kime/kaç kez yazılıyor
await senaryo('C1', 3, async (E, P) => {
  const J = await odayaGir(E, P); const L = P[2], sl = String(L.pid);
  await oynat(E, P, J.id, { max: 3 });
  const lv = await L.act('coop.leave', { id: J.id }); const r1 = await oda(E, J.id);
  const dene = { leave: kod(lv), humansHalaVar: !!r1.humans[sl], soloNobet: kod(await L.act('battle.start', { mode: 'nobet' })), stage: kod(await L.act('battle.start', { mode: 'stage', stage: '1-1' })), nobetLeave: kod(await L.act('nobet.leave')), abandon: kod(await L.act('battle.abandon', { id: 1 })), coopJoin: (await L.act('coop.join')).j.result?.status, plOnce: (await nobetDoc(E, r1.key))?.pl };
  const R = await oynat(E, P, J.id, { skip: new Set([sl]) });
  const N = await nobetDoc(E, R.room.key);
  const dn = await Promise.all(P.map(X => X.act('coop.done', { id: J.id })));
  return { dene, oda: { status: R.room.status, winner: R.room.over?.winner, auto: R.room.acts.filter(a => a.by === 'auto').length }, pl: N.pl, by: N.by, cekilenBy: N.by[sl], done: dn.map(r => ({ ok: r.j.ok, akce: r.j.result?.akce, battleLost: r.j.result?.nobet?.battleLost, partyLost: r.j.result?.nobet?.party?.lost, failed: r.j.result?.nobet?.party?.failed })), cekilenKayit: (({ nobet }) => nobet)(await L.kayit()) };
});

// C2: üst üste 3 kayıp oda, her odada bir oyuncu çekiliyor (leave + istek yok) → parti 3. kayıpta düşüyor mu (SRI-01'in ortak oda karşılığı)
await senaryo('C2', 3, async (E, P) => {
  const odalar = [];
  for (let k = 0; k < 4; k++) {
    saat.T = Math.max(saat.T, START + 1000) + 2000; const L = P[k % 3], sl = String(L.pid); let id = null; const jj = [];
    for (const X of P) { const r = await X.act('coop.join'); jj.push(kod(r)); id ??= r.j.result?.id; }
    if (!id) { odalar.push({ k, join: jj }); break; }
    await L.act('coop.leave', { id });
    const R = await oynat(E, P, id, { skip: new Set([sl]) }); const N = await nobetDoc(E, R.room.key);
    const dn = await Promise.all(P.map(X => X.act('coop.done', { id })));
    odalar.push({ k, id, join: jj, winner: R.room.over?.winner, pl: { ...N.pl }, cekilen: sl, done: dn.map(kod), failed: dn[0].j.result?.nobet?.party?.failed });
  }
  const son = []; for (const X of P) son.push(kod(await X.act('coop.join')));
  const solo = kod(await P[0].act('battle.start', { mode: 'nobet' }));
  return { odalar, dorduncuJoin: son, soloNobetSonra: solo, nobetKayit: (await P[0].kayit()).nobet };
});

// C3: lobide coop.leave → çekilen yapay müttefik olur, sonuç yazılmaz; çekilen ayrıca tekli nöbet savaşı açabiliyor mu
await senaryo('C3', 3, async (E, P) => {
  saat.T = START + 1000; const L = P[0], sl = String(L.pid);
  const j0 = await L.act('coop.join'); const id = j0.j.result.id; const lv = await L.act('coop.leave', { id });
  const r0 = await oda(E, id);
  const j1 = await P[1].act('coop.join'), j2 = await P[2].act('coop.join'); const r1 = await oda(E, id);
  saat.T += 9000; await P[1].act('coop.view', { id, from: 0 }); const r2 = await oda(E, id);
  const solo = await L.act('battle.start', { mode: 'nobet' });
  const R = await oynat(E, P.slice(1), id); const N = await nobetDoc(E, R.room.key);
  return { leave: kod(lv), humansSonra: Object.keys(r0.humans), status_iki_katildi: r1.status, status_lobi_sonu: r2.status, partiBirimleri: r2.setup?.party.map(u => ({ ctl: u.ctl || null, ai: !!u.ai })), cekilenSoloNobet: kod(solo), oda: R.room.over?.winner, by: N.by, cekilenBy: N.by[sl] || null, pl: N.pl };
});
console.log('OZET', JSON.stringify(out));
