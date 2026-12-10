// D-1 / S1 "Kül Öfkesi" (Dünya Baskını kontrollü hayatta kalma baskısı; kanit_fable/b6/D1_S1_ON_KAYIT_3.md, D1_S1_SONUC_3.md).
// Kurulum yalnız Sv50 üstünde ve yalnız baskında değişir; motorun yeni yolu yalnız `ofke` taşıyan boss biriminde çalışır; savaş kaydı
// alanı taşır (sunucu tekrarı tutarlı), alanı taşımayan eski kayıt eski öfke yoluyla tekrar eder; öfke tek vuruşu azami canın
// `hit` kesrinin üstüne çıkaramaz.
//   node test/birim/d1_s1_kul_ofke.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { yukle, oyuncu, HAFTASONU } from '../pve/ortak.mjs';

const kok = resolve(process.argv[2] || 'oyun-son');
const M = await yukle(kok);
let n = 0;
const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };
const URUN = M.BASKIN.ofke;

function baslat(L, gear, path, seed, mode = 'baskin', ek = {}) {
  const p = oyuncu(M, path, L, gear, 4242, 'sancak');
  const b = M.apply(p, { type: 'battle.start', mode, ...ek }, { now: HAFTASONU, rand: M.rng(seed), dev: false }).battle;
  return { p, b, s: M.setupOf(b) };
}
// olay akışı: [tur, boss vuruşu (azami can kesri), öfke basamağı] ve en büyük öfkeli/öfkesiz vuruş
function oyna(s, actions) {
  const o = { ofkeIlk: null, ofkeMax: 0, vurus: [], tekVurus: 0 };
  const hp = new Map();
  const r = M.replay(s, actions, (b, events) => {
    for (const ev of events) {
      if (ev.t === 'turn' && ev.enrage) { o.ofkeMax = Math.max(o.ofkeMax, ev.enrage); if (o.ofkeIlk === null) o.ofkeIlk = b.turns; }
      if (ev.t !== 'skill') continue;
      const src = b.units.find(x => x.id === ev.u);
      for (const f of ev.fx || []) {
        if (f.k !== 'dmg') continue;
        const t = b.units.find(x => x.id === f.u);
        if (!t || t.side !== 'A' || !src?.boss) continue;
        const once = hp.has(t.id) ? hp.get(t.id) : t.maxHp;
        o.vurus.push({ tur: b.turns, amt: f.amt, kesir: f.amt / t.maxHp, ofke: src.enrage });
        if (f.killed && once >= t.maxHp) o.tekVurus++;
        hp.set(t.id, f.hp);
      }
    }
  });
  return { r, o };
}

tamam('ürün sabiti ve seviye eğrisi: Sv≤50 yok, Sv65 tam, arası doğrusal', () => {
  assert.deepEqual(URUN, { from: 50, full: 65, turn: 36, step: 0.1, cap: 10, hit: 0.3 });
  for (const L of [15, 30, 50]) assert.equal(M.baskinOfke(L), null);
  assert.deepEqual(M.baskinOfke(65), { e: 36, s: 0.1, c: 10, h: 0.3 });
  assert.deepEqual(M.baskinOfke(80), { e: 36, s: 0.1, c: 10, h: 0.3 });
  assert.equal(M.baskinOfke(56).s, 0.04);
  assert.equal(M.baskinOfke(51).s, 0.0067);
  assert.equal(M.baskinOfke(65, null), null);
});

tamam('Sv≤50 baskın kurulumu ve sonucu mekanizma kapalıyken ile bayt eş', () => {
  for (const [L, g, path] of [[15, 'q0.3', 'sur'], [30, 'standard4', 'alaz'], [50, 'rare7', 'otaci']]) {
    const a = baslat(L, g, path, 880000 + L), ra = M.autoPlay(a.s);
    M.BASKIN.ofke = null;
    const k = baslat(L, g, path, 880000 + L), rk = M.autoPlay(k.s);
    M.BASKIN.ofke = URUN;
    assert.equal(JSON.stringify(a.b), JSON.stringify(k.b));
    assert.equal(a.s.enrageTurn, 0);
    assert.equal(a.s.waves[0][0].ofke, undefined);
    assert.deepEqual(ra, rk);
  }
});

tamam('Sv65: kayıt alanı taşır, öfke 36. turdan sonra başlar, ilk 36 tur kapalıyla aynı, sunucu tekrarı tutarlı', () => {
  const a = baslat(65, 'rare5', 'nisanci', 880065), ra = M.autoPlay(a.s);
  assert.equal(a.s.enrageTurn, 36);
  assert.deepEqual(a.s.waves[0][0].ofke, { s: 0.1, c: 10, h: 0.3 });
  assert.equal(a.s.turnCap, M.BASKIN.turns);
  const x = oyna(a.s, ra.actions);
  assert.ok(x.r.ok);
  assert.deepEqual(x.r.summary, ra.summary);
  assert.ok(x.o.ofkeIlk > 36 && x.o.ofkeMax >= 8);
  M.BASKIN.ofke = null;
  const k = baslat(65, 'rare5', 'nisanci', 880065), rk = M.autoPlay(k.s), y = oyna(k.s, rk.actions);
  M.BASKIN.ofke = URUN;
  assert.equal(y.o.ofkeMax, 0);
  const on = v => JSON.stringify(v.filter(h => h.tur <= 36));
  assert.equal(on(x.o.vurus), on(y.o.vurus));
  assert.ok(x.o.vurus.filter(h => h.tur <= 36).length >= 10);
  const res = M.apply(a.p, { type: 'battle.finish', id: a.b.id, actions: ra.actions }, { now: HAFTASONU, rand: M.rng(1), dev: false });
  assert.equal(a.p.battle, null);
  assert.ok(res.katki && Number.isInteger(res.katki.payUnits));
});

tamam('tek vuruş tavanı: öfke bir vuruşu azami canın %30\'unun üstüne çıkaramaz (aşırı basamakla bile); tam candan ölüm yok', () => {
  for (const [g, path] of [['q0.3', 'alaz'], ['standard4', 'alaz'], ['rare5', 'nisanci'], ['rare5', 'sur']]) {
    const a = baslat(65, g, path, 880165);
    const s = { ...a.s, enrageTurn: 6, waves: [[{ ...a.s.waves[0][0], ofke: { s: 5, c: 10, h: 0.3 } }]] }; // basamak başına +%500: tavan bağlar
    const r = M.autoPlay(s), x = oyna(s, r.actions), hpMax = s.party[0].maxHp;
    const ofkeli = x.o.vurus.filter(h => h.ofke > 0);
    assert.ok(ofkeli.length > 0);
    for (const h of ofkeli) assert.ok(h.amt <= Math.round(0.3 * hpMax), `${g}/${path}: ${h.amt} > ${0.3 * hpMax}`);
    assert.ok(ofkeli.some(h => h.amt === Math.round(0.3 * hpMax)));
    assert.equal(x.o.tekVurus, 0);
  }
});

tamam('alanı taşımayan kayıt (eski kurulum) eski öfke yoluyla tekrar eder; yeni yol yalnız `ofke` alanıyla', () => {
  const a = baslat(65, 'rare7', 'sur', 880265);
  const boss = { ...a.s.waves[0][0] }; delete boss.ofke;
  const eski = { ...a.s, enrageTurn: 36, waves: [[boss]] };           // alan yok → ×(1 + 0,5·öfke)
  const yeniS0 = { ...a.s, waves: [[{ ...boss, ofke: { s: 0.5, c: 99, h: 0.999 } }]] }; // aynı eğim, tavansız → eski yolla aynı sayılar
  const re = M.autoPlay(eski), ry = M.autoPlay(yeniS0), rn = M.autoPlay(a.s);
  assert.deepEqual(re.summary, ry.summary);
  assert.equal(JSON.stringify(re.actions), JSON.stringify(ry.actions));
  assert.notDeepEqual(re.summary, rn.summary);
  assert.ok(M.replay(eski, re.actions).ok);
});

tamam('baskın dışı kurulumlar değişmez (sefer, Yeraltı Ocağı, Kül Kulesi; Sv65)', () => {
  for (const [mode, ek] of [['stage', { stage: '1-1' }], ['depth', {}], ['kule', {}]]) {
    let a, k;
    try { a = baslat(65, 'rare7', 'agu', 880365, mode, ek); } catch (e) { a = { hata: e.code || e.message }; }
    M.BASKIN.ofke = null;
    try { k = baslat(65, 'rare7', 'agu', 880365, mode, ek); } catch (e) { k = { hata: e.code || e.message }; }
    M.BASKIN.ofke = URUN;
    assert.equal(JSON.stringify(a.b || a.hata), JSON.stringify(k.b || k.hata));
    if (a.b) assert.ok(!JSON.stringify(a.b).includes('"ofke"'));
  }
});

console.log(`d1_s1_kul_ofke: ${n} test GECTI`);
