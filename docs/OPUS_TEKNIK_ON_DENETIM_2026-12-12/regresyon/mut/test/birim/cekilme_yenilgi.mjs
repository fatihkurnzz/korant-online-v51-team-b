// Puanlı düelloda çekilme yenilgi sayılır; PvE'de çekilme yalnız savaşı kapatır. Kullanım: node … test/birim/cekilme_yenilgi.mjs oyun-son
import assert from 'node:assert/strict'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const K = resolve(process.argv[2] || 'oyun-son'), L = n => import(pathToFileURL(resolve(K, 'shared', n + '.js')));
const { botPlayer } = await L('bots'), { apply } = await L('game'), { rng } = await L('rng'), { heroUnit } = await L('hero'), C = await L('content');
const now = Date.parse('2026-11-27T13:15:00+03:00'), env = s => ({ now, rand: rng(s), dev: false, kor: true, nonce: () => 12345 });
let n = 0; const t = (ok, ad) => { n++; assert.ok(ok, ad); };
const p = botPlayer(4242, 30, 0.6, 'sancak'); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.createdAt = now - 30 * 86400000; p.energy = 999; p.daily.day = C.dayKey(now); p.daily.arena = 0; p.weekly.week = C.weekKey(now);
const foe = botPlayer(4246, 30, 0.6, 'ocak'); p.arena.opp = [{ id: 'bot:1:1:1', name: 'F', rating: p.arena.rating, faction: foe.faction, units: [heroUnit(foe, Object.keys(foe.heroes)[0])] }];
const r0 = p.arena.rating, l0 = p.arena.losses, b = apply(p, { type: 'battle.start', mode: 'arena', opp: 0 }, env(1)).battle;
t(b.kor === 1 && Array.isArray(b.acts), 'arena savaşı sunucu otoriteli başlar');
const out = apply(p, { type: 'battle.abandon', id: b.id }, env(2));
t(out && out.forfeit === true && out.win === false, 'çekilme sonucu: yenilgi'); t(p.arena.rating <= r0, 'puan artmaz (yenilgide puan kuralı pvp.js ARENA_PTS)'); t(p.arena.losses === l0 + 1, 'yenilgi sayacı arttı'); t(p.battle === null, 'savaş kapandı');
let hata = null; try { apply(p, { type: 'battle.abandon', id: b.id }, env(3)); } catch (e) { hata = e.code; } t(hata === 'no-battle', 'ikinci çekilme reddedilir (çifte ceza yok)');
// PvE: çekilme ceza üretmez
const q = botPlayer(4343, 12, 0.6, 'ocak'); delete q.bot; if (q.tut) q.tut.end = 'skip'; q.energy = 999; q.daily.day = C.dayKey(now); const a0 = q.akce, x0 = q.xp;
const b2 = apply(q, { type: 'battle.start', mode: 'stage', stage: '1-1' }, env(4)).battle; const o2 = apply(q, { type: 'battle.abandon', id: b2.id }, env(5));
t(!o2?.forfeit && q.battle === null && q.akce === a0 && q.xp === x0, 'PvE çekilmesi yalnız savaşı kapatır');
console.log(JSON.stringify({ gecti: n, kaldi: 0 }));
