// V7 F02: yinelenen istek (çift dokunuş, kopan yanıtta yeniden deneme) ödül, enerji ya da hakkı ikinci kez değiştirmez.
//   node --experimental-default-type=module test/birim/v7_f02_yinelenen.mjs [oyun-son]
// Yöntem: zengin bir test oyuncusu gerçek savaşlar oynar; sonra her "ödül al" işlemi aday yüklerle denenir. İlk başarılı isteğin
// AYNISI aynı anda yeniden gönderilir: ya reddedilmeli ya da kayıt bayt bayt aynı kalmalıdır. Hiç başarılı olamayan işlem "kapsanmadı"
// diye listelenir (geçti sayılmaz); en az kapsam eşiği vardır.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { botPlayer }, { rng }, { autoPlay }, { setupOf }, ME, H, Q, C] =
  await Promise.all(['memstore', 'world', 'bots', 'rng', 'battle', 'modes', 'meta', 'han', 'anagorev', 'content'].map(al));
const now0 = Date.parse('2026-12-16T10:00:00+03:00'), MIN = 60000;
const sonuc = { kapsanan: [], kapsanmayan: [], ihlal: [] };
for (const halk of ['sancak', 'ocak']) {
  const store = new MemoryStore(), p = botPlayer(771000 + halk.length, 45, .95, halk); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.createdAt = now0 - 40 * 864e5; p.akce = 5e7; p.energy = 100;
  const { id } = await store.create('f02' + halk, p); const clock = { now: now0 }; let seq = 0;
  const ham = async () => JSON.stringify((await store.byId(id)).state);
  const act = (type, a = {}, s = seq++) => dispatch(store, id, { type, ...a }, { now: clock.now, rand: rng(9000 + s), dev: false, bots: true });
  const dene = async (type, a = {}) => { try { return { ok: true, r: (await act(type, a)).result }; } catch (e) { return { ok: false, kod: e.code || String(e.message).slice(0, 60) }; } };
  // gerçek ilerleme: 12 aşama savaşı (günlük/haftalık/aylık sayaçlar, ana görev, çevrimiçi süre)
  for (let i = 0; i < 12; i++) { const s = await dene('battle.start', { mode: 'stage', stage: '1-' + (1 + i % 5) }); if (!s.ok) continue; const b = s.r.battle, sim = autoPlay(setupOf(b)); clock.now += 2 * MIN;
    const f = await dene('battle.finish', { id: b.id, actions: sim.actions });
    if (f.ok) { const once = await ham(); const f2 = await dene('battle.finish', { id: b.id, actions: sim.actions }); const sonra = await ham();
      if (f2.ok || once !== sonra) sonuc.ihlal.push(`${halk} battle.finish yinelendi`); else if (i === 0) sonuc.kapsanan.push(`${halk}:battle.finish`); } }
  for (let d = 0; d < 130; d++) { clock.now += MIN; await dene('online.tick'); } // çevrimiçi sandık süreleri (dakikalık bildirim) ve Maden birikimi
  const idler = [...new Set([...C.QUESTS.map(x => x.id), ...ME.WEEKLY.map(x => x.id), ...ME.MONTHLY.map(x => x.id), ...Q.MQ.map(x => x.id)])];
  const st = (await store.byId(id)).state, postalar = (st.mail || st.mails || []).map(m => m.id).filter(Boolean);
  const aday = [
    ...idler.flatMap(q => ['quest.claim', 'weekly.claim', 'monthly.claim', 'mq.claim', 'collection.claim'].map(t => [t, { id: q }])),
    ...['quest.bonus', 'weekly.bonus', 'monthly.bonus', 'mine.collect', 'kesif.claim', 'zafer.claim', 'nobet.claim'].map(t => [t, {}]),
    ...['n7', 'm30', 'ay', 'gun', 'daily', 'hafta'].map(k => ['cal.claim', { k }]), ...[0, 1, 2, 3, 4, 5].map(i => ['online.claim', { i }]),
    ['wheel.spin', { k: 'free' }], ...Object.keys(H.DRINKS).map(d => ['han.drink', { id: d }]), ...postalar.map(m => ['mail.claim', { id: m }]),
  ];
  const gor = new Set();
  for (const [type, a] of aday) {
    const once0 = await ham(); const s = seq++; let r1; try { r1 = (await act(type, a, s)).result; } catch { continue; }
    const once = await ham(); if (once === once0) continue; // hiçbir şey değiştirmeyen çağrı ölçüm değildir
    let ikinci = 'ret'; try { await act(type, a, s); ikinci = 'kabul'; } catch { }
    const sonra = await ham(); gor.add(type);
    if (sonra !== once) sonuc.ihlal.push(`${halk} ${type} ${JSON.stringify(a)}: aynı istek ikinci kez kaydı değiştirdi (${ikinci})`);
    void r1;
  }
  for (const t of gor) sonuc.kapsanan.push(`${halk}:${t}`);
  for (const t of new Set(aday.map(x => x[0]))) if (!gor.has(t)) sonuc.kapsanmayan.push(`${halk}:${t}`);
}
console.log(JSON.stringify(sonuc, null, 1));
assert.deepEqual(sonuc.ihlal, []);
const tur = new Set(sonuc.kapsanan.map(x => x.split(':')[1]));
assert.ok(tur.size >= 6, 'kapsam yetersiz: ' + [...tur].join(','));
console.log('GECTI v7_f02_yinelenen', tur.size, 'işlem türü');
