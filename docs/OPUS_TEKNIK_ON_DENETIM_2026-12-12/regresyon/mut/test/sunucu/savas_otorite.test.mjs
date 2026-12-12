// Sunucu otoriteli savaş (v91 kör tohum) güvenlik testleri — gerçek HTTP sunucusu, bellek deposu.
//   cd sunucu && node --test --test-concurrency=1 ../test/sunucu/savas_otorite.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { createServer } from '../../sunucu/sunucu.mjs';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
import { Battle, autoPlay, ENGINE_V } from '../../oyun-son/shared/battle.js';
const AUTHM = await import('../../sunucu/auth.mjs');
const listen = srv => new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv.address().port)));
let T = Date.parse('2026-11-27T13:15:00+03:00'); const now = () => T;
async function kur(ad) {
  AUTHM._resetThrottle(); const st = new MemoryStore(), S = createServer(st, { bots: true, static: false, sweepMs: 0, build: 'k1', now, apiRps: 0 }), port = await listen(S);
  const call = async (path, body, tok) => { const r = await fetch(`http://127.0.0.1:${port}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Session': 's1', 'X-DD-Build': 'k1', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json() }; };
  const tok = (await call('/api/auth/register', { user: ad, pass: 'gizli1234' })).j.token;
  const c = await call('/api/char', { type: 'char.create', name: ad[0].toUpperCase() + ad.slice(1, 8), race: 'sancak', cls: 'warrior', gender: 'm' }, tok); assert.equal(c.j.ok, true, JSON.stringify(c.j));
  const act = (type, a = {}) => call('/api/act', { type, ...a }, tok);
  return { S, st, act, stored: () => st.byId(Number(c.j.result.id)), close: () => S.close() };
}
const setupOf = b => ({ party: b.party, waves: b.waves, seed: b.seed, enrageTurn: b.enrageTurn, turnCap: b.turnCap, restoreOnWave: !!b.opts.restoreOnWave, lead: !!b.lead, v: b.eng || 1, bdw: b.opts.bdw || null, drawOnCap: b.opts.drawOnCap === true, bannerRounds: b.opts.bannerRounds === true });
// dürüst istemci: her hamleyi önce kaydeder, nonce'u alır, sonra yerelde oynatır
async function durustOyna(K, b) { const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0; const acts = [];
  while (!r.over) { const c = bt.autoChoice(); const a = await K.act('battle.act', { id: b.id, i, c }); assert.equal(a.j.ok, true, JSON.stringify(a.j)); acts.push(c); r = bt.advance(c, a.j.result.nz); i++; T += 2500; }
  return { bt, acts, sum: bt.summary() }; }

test('motor 91 ve savaş kor (sunucu otoriteli) başlar', async () => { const K = await kur('otorite1'); try {
  assert.ok(ENGINE_V >= 91);
  const s = await K.act('battle.start', { mode: 'stage', stage: '1-1' }); assert.equal(s.j.ok, true, JSON.stringify(s.j)); const b = s.j.result.battle;
  assert.equal(b.kor, 1); assert.equal(b.eng, ENGINE_V); assert.deepEqual(b.acts, []); assert.deepEqual(b.nz, []);
  // 1) Kazanan hamle dizisi araması: istemci tohumla çevrimdışı oynatıp listeyi doğrudan gönderir → sunucu listeyi KULLANMAZ
  const sahte = autoPlay(setupOf(b)); T += 120000;
  let f = await K.act('battle.finish', { id: b.id, actions: sahte.actions }); assert.equal(f.j.ok, false); assert.equal(f.j.code, 'battle-rejected', JSON.stringify(f.j));
  // reddedilen savaş kapanmıştır; ödül yok
  f = await K.act('battle.finish', { id: b.id, actions: sahte.actions }); assert.equal(f.j.code, 'no-battle');
} finally { K.close(); } });

test('hamle kaydı: sıra, kilit, yineleme, geçersiz girdi; dürüst akış sunucuyla aynı sonucu verir', async () => { const K = await kur('otorite2'); try {
  const b = (await K.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; const bt = new Battle(setupOf(b)); bt.advance(); const c0 = bt.autoChoice();
  let r = await K.act('battle.act', { id: b.id, i: 1, c: c0 }); assert.equal(r.j.code, 'bad-step'); // ileri atlama yok
  r = await K.act('battle.act', { id: b.id + 7, i: 0, c: c0 }); assert.equal(r.j.code, 'no-battle');
  for (const kotu of [null, 'x', [], [1], ['a'.repeat(50)], ['x', -1], ['x', 1.5], ['x', 1, 2]]) { r = await K.act('battle.act', { id: b.id, i: 0, c: kotu }); assert.equal(r.j.code, 'bad-action', JSON.stringify(kotu)); }
  r = await K.act('battle.act', { id: b.id, i: 0, c: c0 }); assert.equal(r.j.ok, true); const nz0 = r.j.result.nz; assert.ok(Number.isInteger(nz0) && nz0 >= 0 && nz0 <= 0xffffffff);
  r = await K.act('battle.act', { id: b.id, i: 0, c: c0 }); assert.equal(r.j.result.nz, nz0); // kopan bağlantıda aynı hamle → aynı nonce
  // hamle geri alınamaz: nonce'u gördükten sonra aynı adıma başka hamle yazılamaz
  const baska = [c0[0], (c0[1] ?? 0) + 1]; r = await K.act('battle.act', { id: b.id, i: 0, c: baska }); assert.equal(r.j.code, 'act-locked');
  // paralel istek: aynı adıma 6 eşzamanlı farklı hamle → en çok biri kaydolur, diğerleri ret/çakışma
  bt.advance(c0, nz0); const c1 = bt.autoChoice(); const alt = [c1[0], c1[1] ?? 0];
  const ps = await Promise.all(Array.from({ length: 6 }, (_, k) => K.act('battle.act', { id: b.id, i: 1, c: k % 2 ? alt : [alt[0], (alt[1] || 0) + 1 + k] })));
  const okler = ps.filter(x => x.j.ok); assert.ok(okler.length >= 1); assert.equal(new Set(okler.map(x => x.j.result.nz)).size, 1, 'aynı adım için tek nonce');
  await K.act('battle.abandon', { id: b.id });
  // dürüst tam akış
  T += 5000; const b2 = (await K.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; const o = await durustOyna(K, b2);
  const f = await K.act('battle.finish', { id: b2.id, actions: [['yalan', 0]] }); assert.equal(f.j.ok, true, JSON.stringify(f.j)); // gönderilen liste yok sayılır
  assert.equal(f.j.result.win, o.sum.winner === 'A'); assert.equal(f.j.result.mode, 'stage');
  // tekrar gönderim: ödül ikinci kez verilmez, aynı sonuç bilgisi döner
  const { report, ...recordedResult } = f.j.result;
  assert.ok(report);
  const settled = await K.stored();
  assert.equal(settled.state.fin.id, b2.id);
  assert.deepEqual(settled.state.fin.r, recordedResult);

  const retry = await K.act('battle.finish', { id: b2.id, actions: [] });
  assert.equal(retry.j.ok, false);
  assert.equal(retry.j.code, 'no-battle');
  assert.deepEqual(retry.j.info, { done: recordedResult });

  const unrelated = await K.act('battle.finish', { id: b2.id + 1, actions: [] });
  assert.equal(unrelated.j.ok, false);
  assert.equal(unrelated.j.code, 'no-battle');
  assert.equal(unrelated.j.info, undefined);
  assert.deepEqual(await K.stored(), settled, 'yeniden bitirme kayıt sürümünü veya ödülü değiştirmemeli');
} finally { K.close(); } });

test('eksik hamleyle bitirme ve paralel bitirme: tek ödül', async () => { const K = await kur('otorite3'); try {
  const b = (await K.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; const bt = new Battle(setupOf(b)); bt.advance(); const c0 = bt.autoChoice();
  await K.act('battle.act', { id: b.id, i: 0, c: c0 }); T += 60000;
  let f = await K.act('battle.finish', { id: b.id }); assert.equal(f.j.code, 'battle-rejected'); // yarım savaş kazanılmış sayılmaz
  T += 5000; const b2 = (await K.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; await durustOyna(K, b2);
  const once = (await K.act('ping')).j.state;
  const rs = await Promise.all(Array.from({ length: 8 }, () => K.act('battle.finish', { id: b2.id })));
  assert.equal(rs.filter(x => x.j.ok).length, 1, JSON.stringify(rs.map(x => x.j.code)));
  const son = (await K.act('ping')).j.state, kazanan = rs.find(x => x.j.ok).j.state; assert.equal(son.akce, kazanan.akce); assert.equal(son.xp, kazanan.xp); assert.ok(son.stats.battles === once.stats.battles);
} finally { K.close(); } });

test('nonce sonucu gerçekten değiştirir (tohumdan çevrimdışı öngörü tutmaz)', async () => {
  // Aynı kurulum + aynı hamleler, farklı nonce dizileri → farklı olay akışı (istatistiksel: 40 denemede en az 30 farklı)
  const K = await kur('otorite4'); try { const b = (await K.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; await K.act('battle.abandon', { id: b.id });
    const s = setupOf(b), ref = autoPlay(s); let farkli = 0;
    for (let k = 0; k < 40; k++) { const bt = new Battle(structuredClone(s)); let r = bt.advance(), i = 0, ev = []; try { while (!r.over && i < ref.actions.length) { r = bt.advance(bt.autoChoice(), (k * 2654435761 + i * 40503) >>> 0); ev.push(JSON.stringify(r.events)); i++; } } catch { }
      const bt0 = new Battle(structuredClone(s)); let r0 = bt0.advance(), j = 0, ev0 = []; while (!r0.over) { r0 = bt0.advance(ref.actions[j++]); ev0.push(JSON.stringify(r0.events)); }
      if (ev.join() !== ev0.join()) farkli++; }
    assert.ok(farkli >= 30, 'farklı akış ' + farkli);
  } finally { K.close(); } });
