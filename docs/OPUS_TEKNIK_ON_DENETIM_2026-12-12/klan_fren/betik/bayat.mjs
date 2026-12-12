// YTK: atılan üyenin bayat klan etiketi (p.clan/clanTag.f) ping/clan.view çağrılmadıkça kalır mı; karargâh bonusu hesaplarına etkisi
import { ortam, zengin } from './ortam.mjs';
import { hqPct } from '../../oyun-son/shared/clan.js';
const E = await ortam('mem'); const st = E.st;
const R = await E.oyuncu('Bayatreis', { yama: zengin() }), U = await E.oyuncu('Bayatuye', { yama: zengin() });
const id = (await R.act('clan.create', { name: 'Bayatlar' })).j.result.id; await U.act('clan.join', { id });
// karargâh tesisi: demirhane 3, talim 3 (ön koşul yaması: klan belgesi)
{ const r = await st.get('clan', id); r.doc.lvl = 9; r.doc.hq = { tre: 0, tot: 0, fac: { talim: 3, demirhane: 3 } }; await st.commit([{ t: 'put', coll: 'clan', id, doc: r.doc, ver: r.ver }]); }
await U.act('clan.view');
const s0 = await U.kayit(); console.log('önce', s0.clan, JSON.stringify(s0.clanTag?.f), 'talim%', hqPct(s0, 'talim'), 'demirhane%', hqPct(s0, 'demirhane'));
console.log('kick', (await R.act('clan.kick', { id: U.pid })).j.ok);
for (const t of ['mail.who', 'mail.list', 'clan.donate', 'hisar.view', 'arena.list']) { const r = await U.act(t, t === 'clan.donate' ? { n: 1000 } : {}); const s = await U.kayit(); console.log(t.padEnd(12), r.j.ok ? 'ok' : r.j.code, '| p.clan=', s.clan, 'talim%', hqPct(s, 'talim'), 'demirhane%', hqPct(s, 'demirhane')); }
const p = await U.act('ping'); const s = await U.kayit(); console.log('ping', p.j.ok, '| p.clan=', s.clan, 'talim%', hqPct(s, 'talim'));
await E.kapat();
