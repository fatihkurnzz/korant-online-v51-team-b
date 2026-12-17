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
const [{ MemoryStore }, { dispatch }, { botPlayer }, { rng }, { autoPlay }, { setupOf }, ME, H, Q, C, CO, K, N] =
  await Promise.all(['memstore', 'world', 'bots', 'rng', 'battle', 'modes', 'meta', 'han', 'anagorev', 'content', 'collection', 'kesif', 'nobet'].map(al));
const now0 = Date.parse('2026-12-16T10:00:00+03:00'), MIN = 60000;
const sonuc = { kapsanan: [], kapsanmayan: [], ihlal: [] };
for (const halk of ['sancak', 'ocak']) {
  const store = new MemoryStore(), p = botPlayer(771000 + halk.length, 48, .95, halk); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.createdAt = now0 - 40 * 864e5; p.akce = 5e7; p.energy = 100;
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
    ...['quest.bonus', 'weekly.bonus', 'monthly.bonus', 'mine.collect', 'kesif.claim', 'zafer.claim'].map(t => [t, {}]),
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
  // İkinci evre: doğal oyunla 130 dakikada tamamlanamayan dönem ödülleri. Yalnız İLERLEME SAYAÇLARI test kaydında doldurulur (ödül/işaret
  // alanlarına dokunulmaz); ödül işlemleri yine gerçek dispatch ile ve aynı istek iki kez gönderilerek sınanır.
  const hazirla = async f => { const r = await store.byId(id); f(r.state); await store.save(id, r.state, r.ver); };
  const cift = async (type, a = {}) => { const once0 = await ham(); const s = seq++; try { await act(type, a, s); } catch { return; }
    const once = await ham(); if (once === once0) return; let ikinci = 'ret'; try { await act(type, a, s); ikinci = 'kabul'; } catch { }
    gor.add(type); if (await ham() !== once) sonuc.ihlal.push(`${halk} ${type} ${JSON.stringify(a)}: aynı istek ikinci kez kaydı değiştirdi (${ikinci})`); };
  await dene('mail.list'); // dönem durumlarını güncel haftaya/aya taşıyan olağan okuma
  await hazirla(p => { p.weekly ||= {}; p.weekly.q ||= {}; for (const q of ME.WEEKLY) p.weekly.q[q.key] = q.need;
    p.monthly ||= {}; p.monthly.q ||= {}; for (const q of ME.MONTHLY) p.monthly.q[q.key] = q.need;
    p.daily ||= {}; p.daily.q ||= {}; for (const q of C.QUESTS) p.daily.q[q.key] = Math.max(p.daily.q[q.key] || 0, q.need); });
  for (const q of C.QUESTS) await cift('quest.claim', { id: q.id });
  await cift('quest.bonus');
  for (const q of ME.WEEKLY) await cift('weekly.claim', { id: q.id });
  await cift('weekly.bonus');
  for (const q of ME.MONTHLY) await cift('monthly.claim', { id: q.id });
  await cift('monthly.bonus');
  for (const r of CO.COLLECTION_REWARDS) await cift('collection.claim', { id: r.id });
  const ml = await dene('mail.list'); for (const m of (ml.ok ? ml.r.mail : [])) if (!String(m.id).startsWith('f:')) await cift('mail.claim', { id: m.id });
  // Keşif: gerçek başlat → süre dolsun → kimlikli teslim iki kez (ikincisi makbuz döndürür, kayıt değişmez) → kimliksiz üçüncü istek ret
  const ks = await dene('kesif.start', { dur: Object.keys(K.KESIF.durs)[0] });
  if (ks.ok) { clock.now += K.KESIF.durs[ks.r.kesif.dur].ms + MIN; await cift('kesif.claim', { id: ks.r.kesif.id });
    const once = await ham(); await dene('kesif.claim', {}); if (await ham() !== once) sonuc.ihlal.push(`${halk} kesif.claim kimliksiz üçüncü istek kaydı değiştirdi`); }
  for (const t of gor) sonuc.kapsanan.push(`${halk}:${t}`);
  for (const t of new Set(aday.map(x => x[0]))) if (!gor.has(t)) sonuc.kapsanmayan.push(`${halk}:${t}`);
}
// Üçüncü evre · Nöbet sandığı: Sv65 oyuncu gerçek nöbete girer, dalgaları oynar, kazanılan ilk nöbetin sandığını aynı istekle iki kez ister
// (yöntem test/birim/b04_nobet_haftalik.mjs ile aynı; orada haftalık tavan, burada yinelenen istek sınanır).
for (const halk of ['sancak', 'ocak']) {
  const store = new MemoryStore(), p = botPlayer(551065, 65, .95, halk); delete p.bot; p.tut.end = 'skip'; const pzt = Date.parse('2026-12-14T00:00:00+03:00'); p.createdAt = pzt - 30 * 864e5; p.akce = 3e7;
  const { id } = await store.create('f02n' + halk, p); const clock = { now: pzt }; let seq = 0, tamam = false;
  const ham = async () => JSON.stringify((await store.byId(id)).state);
  const act = (type, a = {}, s = seq++) => dispatch(store, id, { type, ...a }, { now: clock.now, rand: rng(65000 + s), dev: false, guard: true, bots: true });
  for (let y = 1; y < 70 && !tamam; y++) { const t0 = pzt + y * N.NOBET.every * MIN;
    clock.now = t0 - 2 * MIN; try { await act('nobet.join'); } catch { continue; }
    for (let m = 1; m <= 14; m++) { clock.now = t0 + m * MIN; if ((await store.byId(id)).state.nobet?.over) break;
      let b; try { b = (await act('battle.start', { mode: 'nobet' })).result.battle; } catch { break; }
      const sim = autoPlay(setupOf(b)); clock.now += 45000; const r = (await act('battle.finish', { id: b.id, actions: sim.actions })).result; if (r.nobet?.won || r.nobet?.lost) break; }
    clock.now = t0 + 16 * MIN; const s = seq++, once0 = await ham(); try { await act('nobet.claim', {}, s); } catch { continue; }
    const once = await ham(); if (once === once0) continue; let ikinci = 'ret'; try { await act('nobet.claim', {}, s); ikinci = 'kabul'; } catch { }
    tamam = true; if (ikinci === 'kabul' || await ham() !== once) sonuc.ihlal.push(`${halk} nobet.claim: aynı istek ikinci kez işlendi (${ikinci})`); }
  const i = sonuc.kapsanmayan.indexOf(`${halk}:nobet.claim`);
  if (tamam) { sonuc.kapsanan.push(`${halk}:nobet.claim`); if (i >= 0) sonuc.kapsanmayan.splice(i, 1); }
}
console.log(JSON.stringify(sonuc, null, 1));
assert.deepEqual(sonuc.ihlal, []);
assert.deepEqual(sonuc.kapsanmayan, [], 'kapsanmayan ödül işlemi var');
const tur = new Set(sonuc.kapsanan.map(x => x.split(':')[1]));
assert.ok(tur.size >= 18, 'kapsam yetersiz: ' + [...tur].join(','));
console.log('GECTI v7_f02_yinelenen', tur.size, 'işlem türü');
