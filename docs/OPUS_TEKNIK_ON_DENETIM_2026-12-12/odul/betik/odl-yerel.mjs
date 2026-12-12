// ODL A: oyuncu kaydına bağlı ödül talepleri, iki sunucu + tek depo, gerçek HTTP, N paralel istek.
// node _opus_denetim/betik/odl-yerel.mjs <mem|pg> [senaryo,...]
import { ortam, paralel, oklar, kodlar, zengin, saat, defter, DAY } from './ortam.mjs';
import { dayKey } from '../../oyun-son/shared/content.js';
import { QUESTS } from '../../oyun-son/shared/content.js';
import { WEEKLY, MONTHLY } from '../../oyun-son/shared/meta.js';

const tur = process.argv[2] || 'mem';
const N = 24;
const D = defter(tur);
const ALAN = ['akce', 'yakut', 'energy', 'san', 'avTok', 'toz', 'dust', 'charm', 'seal', 'ember', 'ore'];
const foto = s => { const o = {}; for (const k of ALAN) if (typeof s[k] === 'number') o[k] = s[k]; o.st0 = s.stones?.[0]; o.st1 = s.stones?.[1]; o.st2 = s.stones?.[2]; o.items = s.items.length; return o; };
const fark = (a, b) => { const o = {}; for (const k in b) if (typeof b[k] === 'number' && b[k] !== (a[k] ?? 0)) o[k] = b[k] - (a[k] ?? 0); return o; };
const lootTop = rs => { const o = {}; for (const r of oklar(rs)) for (const l of (r.j.result?.loot || [])) { const k = l.t === 'stone' ? 'st' + (l.g ?? 0) : l.t; o[k] = (o[k] || 0) + (l.n || 1); } return o; };

async function kos(E, ad, hazirla, istek, o = {}) {
  const P = await E.oyuncu(ad, { yama: s => { zengin({ akce: 100000, ...(o.z || {}) })(s); if (o.yama0) o.yama0(s); } });
  await P.act('ping', {}, 0); // gün/hafta normalleşmesi önce olsun (yama sonra silinmesin)
  await P.yama(hazirla);
  const s0 = await P.kayit(), f0 = foto(s0);
  const rs = await paralel(o.n || N, k => istek(P, k));
  const s1 = await P.kayit(), f1 = foto(s1);
  const ok = oklar(rs).length, d = fark(f0, f1);
  return { P, rs, ok, d, s0, s1, kod: kodlar(rs), s500: rs.filter(r => r.status >= 500).length, loot: lootTop(rs) };
}
const sonuc = (id, R, kosul, ek = {}) => D.kayit(id, kosul ? 'PASS' : 'FAIL', { ok: R.ok, fark: R.d, okLootToplam: R.loot, kodlar: R.kod, s500: R.s500, ...ek });

const S = {
  async quest(E) {
    const R = await kos(E, 'oq1', s => { s.daily.q.boss = 1; }, (P, k) => P.act('quest.claim', { id: 'boss' }, k));
    sonuc('quest.claim boss x24', R, R.ok === 1 && R.d.yakut === 10 && R.s500 === 0);
  },
  async questBonus(E) {
    const ids = QUESTS.map(q => q.id).slice(0, 7);
    const R = await kos(E, 'oqb', s => { for (const id of ids) s.daily.qdone[id] = true; }, (P, k) => P.act('quest.bonus', {}, k));
    sonuc('quest.bonus x24', R, R.ok === 1 && R.d.yakut === 15 && R.s500 === 0, { avTok: [R.s0.avTok, R.s1.avTok] });
  },
  async weekly(E) {
    const R = await kos(E, 'ow1', s => { s.weekly.q ||= {}; s.weekly.q.boss = 7; }, (P, k) => P.act('weekly.claim', { id: 'boss' }, k));
    sonuc('weekly.claim boss x24', R, R.ok === 1 && R.d.yakut === 35 && R.s500 === 0);
  },
  async weeklyBonus(E) {
    const R = await kos(E, 'owb', s => { s.weekly.done ||= {}; for (const id of (s.weekly.bonusRequired || WEEKLY.map(q => q.id))) s.weekly.done[id] = true; }, (P, k) => P.act('weekly.bonus', {}, k));
    sonuc('weekly.bonus x24', R, R.ok === 1 && R.d.yakut === 50 && R.s500 === 0);
  },
  async monthly(E) {
    const R = await kos(E, 'om1', s => { s.monthly.q ||= {}; s.monthly.q.collect = 25; }, (P, k) => P.act('monthly.claim', { id: 'collect' }, k));
    sonuc('monthly.claim collect x24', R, R.ok === 1 && R.d.yakut === 80 && R.s500 === 0);
  },
  async monthlyBonus(E) {
    const R = await kos(E, 'omb', s => { s.monthly.done ||= {}; for (const id of (s.monthly.bonusRequired || MONTHLY.map(q => q.id))) s.monthly.done[id] = true; }, (P, k) => P.act('monthly.bonus', {}, k));
    sonuc('monthly.bonus x24', R, R.ok === 1 && R.d.yakut === 150 && R.s500 === 0);
  },
  async karisikDonem(E) { // aynı oyuncu: 7 günlük + bonus + haftalık + aylık talepler hepsi aynı anda, iki sunucu
    const R = await kos(E, 'okr', s => { for (const q of QUESTS) s.daily.q[q.key] = q.need; s.weekly.q ||= {}; s.weekly.q.boss = 7; s.monthly.q ||= {}; s.monthly.q.collect = 25; },
      (P, k) => { const ops = [...QUESTS.map(q => ['quest.claim', { id: q.id }]), ['quest.bonus', {}], ['weekly.claim', { id: 'boss' }], ['monthly.claim', { id: 'collect' }]]; const [t, a] = ops[k % ops.length]; return P.act(t, a, k); }, { n: 39 });
    const done = Object.keys(R.s1.daily.qdone).filter(k => R.s1.daily.qdone[k]);
    const okTip = {}; R.rs.forEach((r, k) => { if (r.j.ok) okTip[k % 13] = (okTip[k % 13] || 0) + 1; });
    sonuc('karışık dönem talepleri x39', R, Object.values(okTip).every(n => n === 1) && R.s500 === 0, { okTip, done });
  },
  async collection(E) {
    const R = await kos(E, 'ocol', s => { s.items.push({ id: s.nextItem++, b: 'u:sazkiran', g: 2, p: 0 }); }, (P, k) => P.act('collection.claim', { id: 'u1' }, k));
    sonuc('collection.claim u1 x24 (çantada 1 eşsiz)', R, R.ok === 1 && R.d.yakut === 15 && R.s500 === 0, { collRew: R.s1.collRew });
  },
  async online(E) {
    const R = await kos(E, 'oonl', s => { s.online = { day: dayKey(saat.T), ms: 6 * 60000, at: saat.T, got: [], v: 2 }; }, (P, k) => P.act('online.claim', { i: 0 }, k));
    sonuc('online.claim i=0 x24', R, R.ok === 1 && R.d.akce === 300 && R.s500 === 0, { got: R.s1.online?.got });
  },
  async online2(E) { // i=0 ve i=1 karışık: i=1 sayacı i=0 alınınca sıfırlanır → yalnız i=0
    const R = await kos(E, 'oon2', s => { s.online = { day: dayKey(saat.T), ms: 30 * 60000, at: saat.T, got: [], v: 2 }; }, (P, k) => P.act('online.claim', { i: k % 2 }, k));
    sonuc('online.claim i=0|1 karışık x24', R, R.ok === 1 && R.s500 === 0, { got: R.s1.online?.got });
  },
  async kesif(E) {
    const R = await kos(E, 'okes', s => { s.kesifN = 1; s.kesif = { id: 1, dur: '1h', start: saat.T - 2 * 3600000, end: saat.T - 1000, prem: 0, mult: 1, stage: '1-1', xp: 50, akce: 4321 }; },
      (P, k) => P.act(['kesif.claim', 'kesif.claim', 'kesif.cancel', 'kesif.start'][k % 4], k % 4 === 3 ? { dur: '1h' } : { id: 1 }, k));
    const claimOk = oklar(R.rs.filter((_, k) => k % 4 < 2)).filter(r => !r.j.result?.done).length;
    sonuc('kesif.claim/cancel/start x24', R, claimOk === 1 && R.d.akce === 4321 && R.s500 === 0, { claimGercek: claimOk, makbuz: oklar(R.rs.filter((_, k) => k % 4 < 2)).filter(r => r.j.result?.done).length, kesifSon: R.s1.kesif && { id: R.s1.kesif.id }, kesifGot: R.s1.kesifGot?.id });
  },
  async mq(E) {
    const R = await kos(E, 'omq1', s => { s.stats ||= {}; s.stats.wins = Math.max(1, s.stats.wins || 0); s.mq = { done: {} }; }, (P, k) => P.act('mq.claim', { id: 'm01' }, k));
    sonuc('mq.claim m01 x24', R, R.ok === 1 && R.d.akce === 300 && R.s500 === 0);
  },
  async quickSkip(E) {
    const R = await kos(E, 'oqs', s => { s.avTok = 1; s.hav = { until: saat.T + 3600000 }; if (s.tut) s.tut.end = 'old'; }, (P, k) => P.act('quick.skip', { via: 'tok' }, k));
    sonuc('quick.skip tok x24', R, R.ok === 1 && R.s1.avTok === 0 && R.s500 === 0, { avTok: [R.s0.avTok, R.s1.avTok] });
  },
  async quickRun(E) {
    const R = await kos(E, 'oqr', s => { s.lvl = 60; s.energy = 500; s.hav = { until: 0 }; if (s.tut) s.tut.end = 'old'; }, (P, k) => P.act('quick.run', {}, k), { z: { lvl: 60 } });
    const kaz = oklar(R.rs).filter(r => r.j.result?.win).length;
    sonuc('quick.run x24 (Hızlı Av)', R, kaz <= 1 && R.s500 === 0, { kazanilan: kaz, ilkHata: R.rs.find(r => !r.j.ok)?.j?.code });
  },
  async rank(E) {
    const R = await kos(E, 'orank', s => { }, (P, k) => P.act('rank.claim', {}, k));
    sonuc('rank.claim x24 (kapalı)', R, R.ok === 0 && R.s500 === 0);
  },
  async clanClaim(E) {
    const P = await E.oyuncu('oclan', { yama: zengin({ akce: 10000000 }) });
    const c = await P.act('clan.create', { name: 'OdulKlan' + tur, open: true });
    if (!c.j.ok) return D.kayit('clan.claim', 'BLOCK', c.j);
    const cid = (await P.kayit()).clan, C = await E.st.get('clan', cid);
    // ön koşul: klanın bugünkü hasarı tüm sandık eşiklerinin üstünde, oyuncu bugün katılmış sayılmasın
    C.doc.dmg = 1e12; for (const m of C.doc.members) { m.joined = saat.T - 3 * DAY; m.dmg = 1000; }
    if (!(await E.st.commit([{ t: 'put', coll: 'clan', id: cid, doc: C.doc, ver: C.ver }]))) return D.kayit('clan.claim', 'BLOCK', 'klan yaması');
    const f0 = foto(await P.kayit());
    const rs = await paralel(N, k => P.act('clan.claim', {}, k));
    const s1 = await P.kayit(), d = fark(f0, foto(s1));
    const ok = oklar(rs).length;
    D.kayit('clan.claim x24', ok === 1 && !rs.some(r => r.status >= 500) ? 'PASS' : 'FAIL', { ok, fark: d, okLoot: lootTop(rs), kodlar: kodlar(rs), clanChest: s1.daily.clanChest, ilkOk: oklar(rs)[0]?.j.result?.tier });
  },
};

const E = await ortam(tur);
const sec = process.argv[3] ? process.argv[3].split(',') : Object.keys(S);
for (const k of sec) { try { await S[k](E); } catch (e) { D.kayit(k, 'HATA', String(e.stack || e).slice(0, 400)); } }
console.log(`[${tur}] sunucu console.error satırı: ${E.hatalar.length}`); for (const h of E.hatalar.slice(0, 5)) console.log('  ', h.slice(0, 300));
await E.kapat();
