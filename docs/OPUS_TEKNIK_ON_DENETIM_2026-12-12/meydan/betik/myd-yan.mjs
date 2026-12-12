// MYD-L3d: aynı hesap, iki karakter (karşı ırk): ana karakter kendi yan karakterine Meydan'da saldırabilir mi, yan karakter
// kasıtlı kaybederek ana karaktere savunma puanı yazabilir mi? Gerçek HTTP, iki sunucu, PG.
import { ortam, defter, saat } from './ortam.mjs';
import { hazir, oyna } from './ortak.mjs';
import { charCurrent } from '../../oyun-son/shared/account.js';
const D = defter('L3d'); const E = await ortam(process.argv[2] || 'pg');
for (const f of ['ocak', 'sancak']) { const r = await E.st.get('nufus', 'reg:' + f); await E.st.commit([{ t: 'put', coll: 'nufus', id: 'reg:' + f, doc: { n: 100000 }, ver: r ? r.ver : null }]); }
const t = Math.random().toString(36).slice(2, 5);
try {
  const M = await E.oyuncu('ikiz' + t, { race: 'sancak' }); await M.act('ping'); await M.yama(hazir(40));
  const p1 = M.pid; await M.act('arena.list', {}, 0);
  const c2 = await E.call(0, '/api/char', { type: 'char.create', name: ('Ikiz2' + t).slice(0, 12), race: 'ocak', cls: 'warrior', gender: 'm' }, M.tok, M.hdr);
  const cur = await charCurrent(E.st, 'u:' + M.user);
  const sel = id => E.call(1, '/api/char', { type: 'char.select', id: String(id) }, M.tok, M.hdr);
  let p2 = cur !== p1 ? cur : null;
  if (!p2) { const l = await E.call(0, '/api/char', { type: 'char.list' }, M.tok, M.hdr); p2 = (l.j.result?.chars || []).map(x => +x.id).find(x => x !== p1); }
  await sel(p2); await M.act('ping', {}, 0);
  await E.yama(p2, hazir(12)); const l2 = await M.act('arena.list', {}, 1); // yan karakter: savunma kaydı
  await sel(p1); await M.act('ping', {}, 0);
  const sonuc = [];
  for (let n = 0; n < 3; n++) {
    const r = await M.act('feud.revenge', { id: String(p2) }, n % 2);
    const s = await M.act('battle.start', { mode: 'arena', opp: 0 }, n % 2);
    if (!s.j.ok) { sonuc.push({ n, revenge: r.j.ok ? 'ok' : r.j.code, start: s.j.code }); continue; }
    const o = await oyna(M, s.j.result.battle, n % 2); sonuc.push({ n, win: o.f?.result?.win, puan: o.f?.result?.rating });
  }
  const r1 = (await E.kayit(p1)).arena.rating;
  // yan karakter kasıtlı kaybeder
  await sel(p2); const yan = [];
  for (let n = 0; n < 3; n++) {
    const r = await M.act('feud.revenge', { id: String(p1) }, n % 2);
    const s = await M.act('battle.start', { mode: 'arena', opp: 0 }, n % 2);
    if (!s.j.ok) { yan.push({ n, revenge: r.j.ok ? 'ok' : r.j.code, start: s.j.code }); continue; }
    const o = await oyna(M, s.j.result.battle, n % 2); yan.push({ n, win: o.f?.result?.win });
  }
  await sel(p1); const g = await M.act('arena.list', {}, 0); const r2 = (await E.kayit(p1)).arena.rating;
  const ok = sonuc.some(x => x.win) || (g.j.result?.defGain || 0) > 0;
  D.kayit('MYD-L3d aynı hesabın iki karakteri birbirine Meydan puanı verir mi', ok ? 'FAIL' : 'PASS', { ikinciKarakter: c2.j.ok ? 'ok' : c2.j.code, p1, p2, yanKayit: l2.j.ok, anaSaldiri: sonuc, puanSaldiriSonrasi: r1, yanSaldiri: yan, defGain: g.j.result?.defGain, puanSon: r2, gunlukKazanc: r2 - 1000 });
} catch (e) { D.kayit('HATA', 'HATA', String(e.stack || e).slice(0, 800)); }
console.log('console.error:', E.hatalar.length, E.hatalar.slice(0, 3)); await E.kapat();
