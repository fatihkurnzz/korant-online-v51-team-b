// KAY: durum normalleştirme/göç dayanıklılığı (gerçek dispatch, MemoryStore). Değişmemiş kod.
import path from 'node:path'; import { pathToFileURL } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'), imp = f => import(pathToFileURL(path.join(K, 'shared', f + '.js')));
const S = await imp('state'), { MemoryStore } = await imp('memstore'), { dispatch } = await imp('world'), AC = await imp('account');
const now = Date.parse('2026-12-12T12:00:00Z');
const env = () => ({ now, rand: Math.random, dev: false, bots: false, guard: true, kor: true, nonce: () => 7 });
const R = {};
async function dene(ad, mut, eylemler = [{ type: 'ping' }, { type: 'mail.list' }]) {
  const st = new MemoryStore(); const p = S.newPlayer({ name: 'Deneme ' + ad.slice(0, 6).replace(/[^a-z]/gi, 'x'), faction: 'sancak', cls: 'warrior' }, now);
  mut(p); const raw = JSON.parse(JSON.stringify(p)); // JSON gidiş-dönüş: NaN→null gibi
  const { id } = await st.create('t' + ad, raw); const out = { eylem: {} };
  for (const a of eylemler) { try { const r = await dispatch(st, id, a, env()); out.eylem[a.type] = 'ok'; out.son = { akce: r.state.akce, items: r.state.items?.length, v: r.state.v, lvl: r.state.lvl, energy: r.state.energy }; } catch (e) { out.eylem[a.type] = 'HATA ' + (e.code || '') + ' ' + String(e.message).slice(0, 120); } }
  R[ad] = out; console.log(ad, JSON.stringify(out));
}
await dene('temel', () => {});
await dene('gelecek_v99', p => { p.v = 99; p.yeniAlan = { x: 1 }; });
await dene('akce_negatif', p => { p.akce = -500; }, [{ type: 'ping' }, { type: 'npc.buy', id: 'pot_hp', n: 1 }]);
await dene('akce_NaN', p => { p.akce = NaN; }, [{ type: 'ping' }]);
await dene('akce_metin', p => { p.akce = '999999'; }, [{ type: 'ping' }]);
await dene('enerji_Infinity', p => { p.energy = Infinity; }, [{ type: 'ping' }]); // JSON → null
await dene('lvl_metin', p => { p.lvl = '5'; }, [{ type: 'ping' }]);
await dene('items_yok', p => { delete p.items; }, [{ type: 'ping' }, { type: 'mail.list' }]);
await dene('items_nesne', p => { p.items = {}; }, [{ type: 'ping' }]);
await dene('heroes_yok', p => { delete p.heroes; }, [{ type: 'ping' }]);
await dene('stats_yok', p => { delete p.stats; }, [{ type: 'ping' }, { type: 'battle.start', stage: '1-1' }]);
await dene('daily_null', p => { p.daily = null; }, [{ type: 'ping' }]);
await dene('esya_bilinmeyen', p => { p.items.push({ id: 999, b: 'w:yok_boyle:9', g: 2, p: 3 }); p.nextItem = 1000; }, [{ type: 'ping' }, { type: 'mail.list' }]);
await dene('esya_bilinmeyen_kusanili', p => { p.items.push({ id: 999, b: 'w:yok_boyle:9', g: 2, p: 3 }); p.nextItem = 1000; p.heroes.h0.eq.wr = 999; }, [{ type: 'ping' }, { type: 'battle.start', stage: '1-1' }]);
await dene('yetenek_bilinmeyen', p => { p.heroes.h0.act = ['yok_yetenek']; }, [{ type: 'ping' }, { type: 'battle.start', stage: '1-1' }]);
await dene('v1_eski', p => { p.v = 1; delete p.pots; delete p.xpCurve; delete p.p35TierPolicy; }, [{ type: 'ping' }]);
// idempotent: upgradeState iki kez
{ const p = S.newPlayer({ name: 'Iki Kez', faction: 'ocak', cls: 'mage' }, now); p.v = 1; delete p.pots; delete p.xpCurve; p.xp = 30; p.heroes.h0.pts.int = 5; delete p.heroes.h0.pts.mp;
  const a = structuredClone(p); S.upgradeState(a, now); const b = structuredClone(a); S.upgradeState(b, now);
  R.idempotent = JSON.stringify(a) === JSON.stringify(b); console.log('idempotent', R.idempotent); }
import fs from 'node:fs'; fs.writeFileSync(process.argv[3] || '/dev/null', JSON.stringify(R, null, 1));
