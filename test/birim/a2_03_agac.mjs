// P8 A2-03 · önerilen düzen (bestLoadout/fixLoadout) etkin ağaç önceliği, eski düzen, silah ve şifa seçimi regresyonu.
// PATH_KIT kit/pas/heal alanları bugün etkisizdir (yol yetenekleri pm ve P35 kararıyla açılmaz); silmeden önce davranışı sabitler.
// `w` canlıdır (yapay oyuncu silahı, bots.js). Altın değerler e28ff7a3 içeriğiyle üretildi; içerik bilinçli değişirse güncellenir.
//   node --experimental-default-type=module test/birim/a2_03_agac.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [S, H, { SKILLS }, { PATHS, COMMON_TREE, PATH }, Bots] = await Promise.all(['state', 'hero', 'skills', 'paths', 'bots'].map(al));
let n = 0;
const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
const yap = (yol, lvl, ortak, uzm) => {
  const cls = PATHS[yol].cls, p = S.newPlayer({ name: 'Deneme', faction: 'sancak', cls }, Date.UTC(2026, 11, 1));
  p.lvl = lvl; const h = p.heroes.h0; if (lvl >= PATH.level) h.path = yol; h.tree = {};
  if (ortak) h.tree[COMMON_TREE[cls]] = ortak; if (uzm && lvl >= PATH.level) h.tree[PATHS[yol].tree] = uzm; return p;
};
const DURUM = [[9, 0, 0], [30, 10, 21], [65, 60, 60], [65, 0, 60], [65, 60, 0]];
const HUCRE = Object.keys(PATHS).flatMap(yol => DURUM.map(([l, o, u]) => ({ yol, l, o, u, ad: `${yol}/${l}/${o}/${u}` })));
const isHeal = s => (s.target === 'ally' || s.target === 'allies') && s.fx.some(f => f.k === 'heal');
const worth = s => s.fx.filter(f => f.k === 'heal').reduce((a, f) => a + (f.m || 0) + (f.pct || 0) * 5, 0) * (s.target === 'allies' ? 3 : 1);
const hits = s => s.fx.some(f => f.k === 'dmg');

tamam('A1/A2 düzen yasal: ≤5 aktif, tekrar yok, açık, pm/master/yol yeteneği yok, ppas null', () => {
  for (const c of HUCRE) {
    const p = yap(c.yol, c.l, c.o, c.u), L = H.bestLoadout(p, 'h0'), acik = new Set(H.unlockedSkills(p, 'h0'));
    assert.ok(L.act.length <= H.LOADOUT_ACTIVES, c.ad); assert.equal(new Set(L.act).size, L.act.length, c.ad);
    for (const id of L.act) { const s = SKILLS[id]; assert.ok(acik.has(id) && s.type === 'active', `${c.ad} ${id}`); assert.ok(!s.pm && !s.master && !s.path, `${c.ad} ${id}`); }
    assert.equal(L.ppas, null, c.ad);
    if (L.pas) { assert.ok(acik.has(L.pas) && SKILLS[L.pas].type === 'passive' && !SKILLS[L.pas].path, c.ad); }
  }
});
tamam('A3 rahip: açık şifa varsa ilk yuva ağacın en değerli şifası', () => {
  let sinanan = 0;
  for (const c of HUCRE.filter(c => PATHS[c.yol].cls === 'priest')) {
    const p = yap(c.yol, c.l, c.o, c.u), L = H.bestLoadout(p, 'h0');
    const sifa = H.unlockedSkills(p, 'h0').map(x => SKILLS[x]).filter(s => s.type === 'active' && !s.path && isHeal(s));
    if (!sifa.length) continue; sinanan++;
    assert.ok(isHeal(SKILLS[L.act[0]]), c.ad); assert.equal(worth(SKILLS[L.act[0]]), Math.max(...sifa.map(worth)), c.ad);
  }
  assert.ok(sinanan >= 8, 'rahip hücresi sınanmadı');
});
tamam('A4 açıkta en az iki vuran yetenek varsa düzende en az iki', () => {
  for (const c of HUCRE) {
    const p = yap(c.yol, c.l, c.o, c.u), L = H.bestLoadout(p, 'h0');
    const acikVuran = H.unlockedSkills(p, 'h0').map(x => SKILLS[x]).filter(s => s.type === 'active' && !s.path && hits(s)).length;
    assert.ok(L.act.filter(id => hits(SKILLS[id])).length >= Math.min(2, acikVuran), c.ad);
  }
});
tamam('A5 etkin ağaç önceliği (rahip dışı): req azalan, eşitlikte SKILLS sırası; ortak/uzmanlık ağacı ayrımı yok', () => {
  const sira = Object.keys(SKILLS);
  for (const c of HUCRE.filter(c => PATHS[c.yol].cls !== 'priest')) {
    const p = yap(c.yol, c.l, c.o, c.u), L = H.bestLoadout(p, 'h0');
    const agac = H.unlockedSkills(p, 'h0').map(x => SKILLS[x]).filter(s => s.type === 'active' && !s.path)
      .sort((a, b) => (b.req || 0) - (a.req || 0) || sira.indexOf(a.id) - sira.indexOf(b.id));
    const ilk = agac.slice(0, H.LOADOUT_ACTIVES).map(s => s.id);
    if (ilk.filter(id => hits(SKILLS[id])).length >= Math.min(2, agac.filter(hits).length)) assert.deepEqual(L.act, ilk, c.ad);
  }
});
tamam('A6 PATH_KIT kit/pas/heal bugün etkisiz (silme öncesi kilit; nesne geri konur)', () => {
  for (const c of HUCRE) {
    const p = yap(c.yol, c.l, c.o, c.u), once = H.bestLoadout(p, 'h0'), K = H.PATH_KIT[c.yol], yedek = { ...K };
    try { K.kit = []; K.pas = []; delete K.heal; assert.deepEqual(H.bestLoadout(p, 'h0'), once, c.ad); }
    finally { for (const k of Object.keys(K)) delete K[k]; Object.assign(K, yedek); }
  }
});
tamam('A7 elle değiştirilmemiş düzen önerilene eşit, pasif yuvaları boş', () => {
  for (const c of HUCRE) {
    const p = yap(c.yol, c.l, c.o, c.u), h = p.heroes.h0; h.mact = false; h.act = []; H.fixLoadout(p, 'h0');
    assert.deepEqual(h.act, H.bestLoadout(p, 'h0').act, c.ad); assert.equal(h.pas, null); assert.equal(h.ppas, null);
  }
});
tamam('A8 eski elle düzen: sıra korunur, geçersiz silinir, boşluk açılış sırasıyla', () => {
  const p = yap('alaz', 65, 60, 60), h = p.heroes.h0; h.mact = true; h.act = ['ates8', 'ates9', 'yok_boyle', 'ates13'];
  H.fixLoadout(p, 'h0'); assert.deepEqual(h.act, ['ates8', 'ates9', 'ates13', 'm_k1', 'm_k2']);
});
tamam('A9 eski 6 yuvalı elle düzen ilk 5 ile kırpılır', () => {
  const p = yap('sur', 65, 60, 60), h = p.heroes.h0, acik = H.unlockedSkills(p, 'h0').filter(x => SKILLS[x].type === 'active');
  assert.ok(acik.length >= 6); h.mact = true; h.act = acik.slice(0, 6); H.fixLoadout(p, 'h0'); assert.deepEqual(h.act, acik.slice(0, 5));
});
tamam('A10 göç: düzende ustalık yeteneği varsa yeniden kurulur, yoksa elle düzen değişmez', () => {
  const pm = Object.values(SKILLS).find(s => s.pm && s.cls === 'warrior' && s.path === 'yaran');
  assert.ok(pm, 'yaran ustalık yeteneği bulunamadı');
  const p = yap('yaran', 65, 60, 60), h = p.heroes.h0; h.mact = true; h.act = [pm.id, 'w_k1']; S.upgradeState(p, Date.UTC(2026, 11, 2));
  assert.ok(h.act.every(id => !SKILLS[id].pm && !SKILLS[id].master), h.act.join());
  const q = yap('yaran', 65, 60, 60), g = q.heroes.h0; g.mact = true; g.act = ['w_k3', 'w_k1']; S.upgradeState(q, Date.UTC(2026, 11, 2));
  assert.deepEqual(g.act, ['w_k3', 'w_k1']);
});
tamam('A11 yapay oyuncu silahı: yaran balta, nişancı yay (iki el); diğer yollar sınıf varsayılanı', () => {
  const bek = { sur: ['w:sword', 'w:shield'], yaran: ['w:axe2', null], agu: ['w:dagger', 'w:dagger'], nisanci: ['w:bow', null], otaci: ['w:mace', 'w:shield'], bozan: ['w:mace', 'w:shield'], alaz: ['w:staff', null], boran: ['w:staff', null] };
  for (const yol of Object.keys(PATHS)) {
    let bp = null; for (let j = 0; j < 400 && !bp; j++) { const q = Bots.botPlayer(1000 + j, 40, 1, 'sancak'); if (q.heroes.h0.path === yol) bp = q; }
    assert.ok(bp, `${yol} botu bulunamadı`);
    const h0 = bp.heroes.h0, wr = bp.items.find(i => i.id === h0.eq.wr), wl = bp.items.find(i => i.id === h0.eq.wl);
    assert.ok(wr && wr.b.startsWith(bek[yol][0] + ':'), `${yol} sağ el ${wr?.b}`);
    if (bek[yol][1]) assert.ok(wl && wl.b.startsWith(bek[yol][1] + ':'), `${yol} sol el ${wl?.b}`); else assert.equal(wl, undefined, `${yol} sol el boş olmalı`);
  }
});
tamam('A12 yol yok / Sv < 10: yalnız seviye yetenekleri', () => {
  assert.deepEqual(H.bestLoadout(yap('sur', 9, 0, 0), 'h0').act, ['w_k1', 'w_k2', 'w_k3']);
  assert.deepEqual(H.bestLoadout(yap('alaz', 9, 0, 0), 'h0').act, ['m_k1', 'm_k2']);
});
tamam('B altın düzenler (e28ff7a3 içeriği; eşitlik vakası agu/nisanci Sv65: iz9 ortak ağaçtan girer)', () => {
  const ALTIN = {
    'sur/30/10/21': [['ofke2', 'ofke1', 'w_k1', 'w_k2', 'w_k3'], 'siper4'],
    'sur/65/60/60': [['siper8', 'siper7', 'siper5', 'ofke6', 'ofke5'], 'siper6'],
    'yaran/65/60/60': [['hucum14', 'hucum13', 'hucum12', 'hucum11', 'hucum10'], 'ofke3'],
    'agu/65/60/60': [['hancer13', 'hancer12', 'hancer11', 'hancer10', 'iz9'], 'iz5'],
    'nisanci/65/60/60': [['yay13', 'yay12', 'yay11', 'yay10', 'iz9'], 'iz5'],
    'otaci/30/10/21': [['sifa2', 'kutsama15', 'kutsama4', 'kutsama3', 'kutsama14'], null],
    'otaci/65/60/60': [['sifa8', 'kutsama13', 'kutsama19', 'kutsama15', 'kutsama16'], null],
    'otaci/65/0/60': [['sifa1', 'kutsama13', 'kutsama19', 'kutsama15', 'kutsama16'], null],
    'bozan/65/60/60': [['sifa8', 'lanet13', 'lanet11', 'lanet10', 'lanet16'], null],
    'alaz/65/60/60': [['ates13', 'ates12', 'ates10', 'ates9', 'ates8'], 'ates11'],
    'alaz/65/60/0': [['buz8', 'buz7', 'buz6', 'buz5', 'buz4'], null],
  };
  for (const [ad, [act, pas]] of Object.entries(ALTIN)) {
    const [yol, l, o, u] = ad.split('/'), L = H.bestLoadout(yap(yol, +l, +o, +u), 'h0');
    assert.deepEqual(L.act, act, ad); assert.equal(L.pas, pas, ad);
  }
});
console.log(`a2_03_agac: ${n} test GECTI`);
