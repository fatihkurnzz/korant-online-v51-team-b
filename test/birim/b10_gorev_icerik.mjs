// B10 · Ana görev zinciri klansız ilerler, ters bağımlılık yok, m03 1. bölümde yapılabilir; Ansiklopedi kayıt/kaynakları gerçek; öğretici
// tam canda iksir istemez.   node --experimental-default-type=module test/birim/b10_gorev_icerik.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [Q, { newPlayer }, { MemoryStore }, { dispatch }, { botPlayer }, { rng }, { autoPlay }, { setupOf }, N, Z, D, I, M] =
  await Promise.all(['anagorev', 'state', 'memstore', 'world', 'bots', 'rng', 'battle', 'modes', 'nobet', 'zones', 'drops', 'items', 'meta'].map(al));
let n = 0; const tamam = async (ad, f) => { await f(); n++; console.log('GECTI', ad); };
const { MQ, MQ_BY, mqState } = Q, now = Date.parse('2026-12-14T00:00:00+03:00'), MIN = 60000;
const atalar = id => new Set(MQ_BY[id].pre.flatMap(k => [k, ...atalar(k)]));

await tamam('klan görevi (m15) hiçbir görevin önkoşulu değil ve zorunlu yolda değil', () => {
  for (const q of MQ) assert(!atalar(q.id).has('m15'), `${q.id} m15'e bağlı`);
  assert.equal(Q.mqRequired(MQ_BY.m15), false);
});
await tamam('klansız oyuncu 63 görevin hepsini sırayla alabilir (yalnız m15 kalır)', () => {
  const p = newPlayer({ name: 'Klansız Denek', faction: 'sancak', cls: 'warrior' }, now); p.mq = { done: {} };
  const v = MQ.map(q => q.v); for (const q of MQ) if (q.id !== 'm15') q.v = () => q.need; // ilerleme koşulu sağlanmış sayılır; ölçülen yalnız önkoşul zinciri
  try { let ilerledi = true; while (ilerledi) { ilerledi = false; for (const q of MQ) if (mqState(p, q) === 'ready') { p.mq.done[q.id] = 1; ilerledi = true; } } }
  finally { MQ.forEach((q, i) => { q.v = v[i]; }); }
  assert.deepEqual(MQ.filter(q => !p.mq.done[q.id]).map(q => q.id), ['m15']);
  assert.equal(p.clan ?? null, null);
});
await tamam('olumsuz denetim: m15 yeniden m25/m56 önkoşulu yapılırsa zincir kilitlenir (denetim gerçekten ölçüyor)', () => {
  const eski = [...MQ_BY.m25.pre]; MQ_BY.m25.pre.push('m15');
  try { assert(atalar('m56').has('m15') || atalar('m26').has('m15')); } finally { MQ_BY.m25.pre.length = 0; MQ_BY.m25.pre.push(...eski); }
});
await tamam('ters bağımlılık yok: hiçbir görev daha ileri bölümdeki bir göreve bağlı değil (m24 ← m28 kalktı)', () => {
  assert.deepEqual(MQ.flatMap(q => q.pre.filter(k => MQ_BY[k].ch > q.ch).map(k => `${q.id}(b${q.ch}) ← ${k}(b${MQ_BY[k].ch})`)), []);
  assert.deepEqual(MQ_BY.m24.pre, ['m12']);
});
await tamam('m03 2. seviyede yapılabilir: stat puanı dağıtmak sayılır (yetenek ağacı 10. seviyede açılır)', async () => {
  const store = new MemoryStore(), p = newPlayer({ name: 'Puan Denek', faction: 'ocak', cls: 'mage' }, now); p.tut.end = 'skip'; p.lvl = 2; p.mq = { done: { m01: 1 } };
  const { id } = await store.create('fx', p), act = (type, a = {}) => dispatch(store, id, { type, ...a }, { now, rand: rng(3), dev: false, guard: true, bots: true });
  assert.equal(mqState((await store.byId(id)).state, MQ_BY.m03), 'open');
  const h = Object.keys(p.heroes)[0]; await act('stat.add', { stat: 'vit', n: 1, hero: h, cls: h, id: h });
  const st = (await store.byId(id)).state; assert.equal(mqState(st, MQ_BY.m03), 'ready'); assert(st.lvl < 10);
});
await tamam('Kristal Nöbeti savaşında kesilen türler Ansiklopedi’ye yazılır; akçe dışında ödül kuralı değişmez', async () => {
  const store = new MemoryStore(), p = botPlayer(551065, 65, .95, 'ocak'); delete p.bot; p.tut.end = 'skip'; p.createdAt = now - 30 * 864e5; p.akce = 1e7; p.codex = {};
  const { id } = await store.create('fx', p); const clock = { now }; let seq = 0;
  const act = (type, a = {}) => dispatch(store, id, { type, ...a }, { now: clock.now, rand: rng(5 + seq++), dev: false, guard: true, bots: true });
  const t0 = now + N.NOBET.every * MIN; clock.now = t0 - 2 * MIN; await act('nobet.join'); const olen = new Set();
  for (let m = 1; m <= 3; m++) { clock.now = t0 + m * MIN; const once = (await store.byId(id)).state; if (once.nobet?.over) break;
    const b = (await act('battle.start', { mode: 'nobet' })).result.battle, sim = autoPlay(setupOf(b)); clock.now += 45000;
    const r = (await act('battle.finish', { id: b.id, actions: sim.actions })).result; if (sim.summary?.winner === 'A' || r.win) for (const u of b.waves.flat()) olen.add(u.mob);
    const sonra = (await store.byId(id)).state; assert.equal(sonra.xp, once.xp, 'Nöbet deneyim vermez'); assert.equal(sonra.items.length, once.items.length, 'Nöbet savaşı eşya düşürmez'); }
  const st = (await store.byId(id)).state, kayit = Object.keys(st.codex);
  assert(olen.size > 0 && kayit.length > 0, 'kazanılan savaş/kayıt yok');
  for (const m of olen) assert(st.codex[m]?.k > 0, `${m} kesildi ama Ansiklopedi'de yok`);
  for (const m of kayit) assert(Object.hasOwn(Z.MOBS, m), `yaratık kataloğunda olmayan kayıt: ${m}`); // eşya kimliği karışmaz
});
await tamam('eşya kaynakları: 149 eşsizin hepsinin gerçek kaynağı var; Paper → tezgâh, ejder eşsizleri → Mühürlü Oda', () => {
  for (const id of Object.keys(I.UNIQUES)) assert(D.itemSources('u:' + id, 2).length > 0, 'kaynaksız: u:' + id);
  for (const b of I.PAPER_IDS) assert.deepEqual(D.itemSources(b, 2).map(r => r.t), ['npc'], b);
  for (const b of ['u:seraptigi', 'u:devcekic', 'u:beylersiperi']) { const r = D.itemSources(b, 2);
    assert(r.length && r.every(x => x.t === 'sealmob' && Z.MOBS[x.mob].boss && x.rate === 0.003), JSON.stringify(r)); }
  assert(!D.wheelUniques(1e9).some(b => I.PAPER_IDS.includes(b)), 'Paper çark havuzunda değil: "çarktan çıkabilir" satırı da üretilmemeli');
});
await tamam('Tavşan (savaşılmayan görsel yaratık) Ansiklopedi listesinde ve başarım tavanında sayılmaz; listelenen her tür bir savaşta karşılaşılabilir', () => {
  assert.equal(Z.MOBS.rabbit.decor, true); assert(!Z.zoneMobs(1).includes('rabbit')); assert(!Z.codexMobs().includes('rabbit'));
  assert.equal(M.ACH_BY.codex.tiers.at(-1), Z.codexMobs().length);
  const asama = new Set(); for (const z of Z.ZONES) for (const s of Z.zoneStages(z.id)) for (const u of s.waves.flat()) asama.add(u.mob);
  const baska = new Set([...Z.allBosses(), N.NOBET.boss, N.NOBET.guard, 'tepegoz', 'karaduman', ...Z.ZONES.flatMap(z => Z.zoneNormals(z))]);
  assert.deepEqual(Z.codexMobs().filter(m => !asama.has(m) && !baska.has(m)), []);
});
await tamam('öğretici: çubuk adımı iksir içmeden de tamamlanır (kazanılan çubuk savaşı yeter); iksir kilidi yalnız can/mana düşükken', async () => {
  const p = { tut: { f: {} }, pots: { hp: 3, mp: 3 } };
  assert.equal(M.TUT_NEED.bar.ok(p), false); p.tut.f.bar = 1; assert.equal(M.TUT_NEED.bar.ok(p), true);
  assert.equal(M.TUT_NEED.bar.ok({ tut: { f: { pot: 1 } }, pots: { hp: 3, mp: 3 } }), true);
  const { readFileSync } = await import('node:fs'), c = readFileSync(resolve(kok, 'js/combat.js'), 'utf8'), k = readFileSync(resolve(kok, 'js/ui-kalicilik.js'), 'utf8');
  assert(/POT_OGRET = \{ hp: 0\.6, mp: 0\.3 \}/.test(c) && /potLow\(u\)\)/.test(c), 'iksir kilidi can/mana eşiğine bağlı olmalı');
  assert(!k.includes('Bu turda sağdaki <b>iksiri</b> dene') && !k.includes('önce bir iksir iç</b>, sonra saldır'), 'tam canda iksir talimatı duruyor');
});
await tamam('öğretici çubuk adımı: "yuvalar seviye atladıkça açılır" cümlesi aynı savaşın balonlarında yalnız bir kez geçer (tekrar eden metin)', async () => {
  const { readFileSync } = await import('node:fs'), k = readFileSync(resolve(kok, 'js/ui-kalicilik.js'), 'utf8'), en = readFileSync(resolve(kok, 'js/i18n/en-ui.js'), 'utf8');
  const bar = k.slice(k.indexOf("if (step === 'bar')"), k.indexOf("if (done) return", k.indexOf("if (step === 'bar')")));
  assert(bar.length > 500, 'çubuk adımının savaş içi bölümü bulunamadı');
  const say = (bar.match(/seviye atladıkça açılır/g) || []).length;
  assert.equal(say, 1, `savaş içi balonlarda yuva cümlesi ${say} kez (beklenen 1)`);
  for (const t of ['Harika! Şimdi savaşı bitir.', 'Harika! Canın azalırsa sağdaki iksire dokun; şimdi savaşı bitir.']) assert(bar.includes(`'${t}'`) && en.includes(`"${t}"`), `TR/EN eksik: ${t}`);
});
console.log(`b10_gorev_icerik: ${n} denetim GEÇTİ`);
