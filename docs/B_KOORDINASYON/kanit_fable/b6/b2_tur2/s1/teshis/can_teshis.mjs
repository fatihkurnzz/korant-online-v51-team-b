// TEŞHİS (yalnız taban ürün davranışı): baskında kahraman can seyri. Aday mekanik ölçmez.
import { yukle, oyuncu, PATHS8, HAFTASONU } from '/home/user/korant-online-v51-team-b/test/pve/ortak.mjs';
const [root] = process.argv.slice(2); const M = await yukle(root);
const N = +(process.env.N||16), OFF = +(process.env.OFF||566000001);
const hash = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (typeof x === 'number' ? x : [...String(x)].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7)), 2654435761) >>> 0), 2166136261 ^ OFF) >>> 0;
for (const L of [30,50,65]) for (const gear of ['standard4','rare5','rare7']) for (const path of PATHS8) for (let k=0;k<N;k++) {
  const fac = k % 2 ? 'ocak' : 'sancak', seed = hash('baskin', L, gear, path, '', k);
  const p = oyuncu(M, path, L, gear, hash('p', L, path, k) % 100000, fac);
  const b = M.apply(p, { type: 'battle.start', mode: 'baskin' }, { now: HAFTASONU, rand: M.rng(seed>>>0), dev: false }).battle;
  const s = M.setupOf(b), r = M.autoPlay(s);
  let hid = s.party[0].id, mh = s.party[0].maxHp, hp = mh, sum=0, cnt=0, mn=1, taken=0, pots=0, low50=0;
  M.replay(s, r.actions, (bb, events) => {
    const h = bb.units.find(u=>u.side==='A'); if (h) { hp=Math.max(0,h.hp); }
    for (const ev of events) { if (ev.t==='pot') pots++; if (ev.t==='skill' && ev.fx) for (const f of ev.fx) if (f.k==='dmg' && f.u===hid && f.amt) taken+=f.amt; if (ev.t==='skill' && bb.units.find(u=>u.id===ev.u)?.side==='A') { sum+=hp/mh; cnt++; mn=Math.min(mn,hp/mh); if (hp/mh<0.5) low50++; } }
  });
  console.log(JSON.stringify({L,gear,path,k,turns:r.summary.turns,deaths:r.summary.deaths,bd:+r.summary.bossDamage.toFixed(4),hpOrt:+(sum/Math.max(1,cnt)).toFixed(4),hpMin:+mn.toFixed(4),alinan:+(taken/mh).toFixed(3),pots,low50:+(low50/Math.max(1,cnt)).toFixed(3)}));
}
