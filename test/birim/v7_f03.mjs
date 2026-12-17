// V7 F03: K-01 (sol el payı), K-02 (10 asa, mpRec tavanı, ölü karşı sınıf statları) ve GK3-03 (askıdaki Hız) denetimi.
//   node test/birim/v7_f03.mjs [oyun-son]
// Altın veri test/birim/v7_f03_altin_subs.json: Astra 27d44a44 ağacındaki subsOf çıktısı (sv alanı olmayan eski eşya).
import assert from 'node:assert/strict';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const kok = resolve(process.argv[2] || 'oyun-son');
const al = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [I, B, H, S, U, C, G, M, R, MS, W, Gd] = await Promise.all(['items', 'battle', 'hero', 'state', 'util', 'content', 'game', 'modes', 'rng', 'memstore', 'world', 'guard'].map(al));
let n = 0; const tamam = async (ad, f) => { await f(); n++; console.log('GECTI', ad); };
const now = Date.parse('2026-12-17T12:00:00+03:00');

// ---- GK3-03 Hız ----
await tamam('Hız: items.HIZ_ASKIDA battle.SPEED_OFF ile aynı', () => assert.equal(I.HIZ_ASKIDA, B.SPEED_OFF));
await tamam('Hız: SUBS sırası korunur (eski eşyanın tohumla kurulan yan statları değişmez)', () =>
  assert.deepEqual(I.SUB_KEYS, ['spd', 'crit', 'critDmg', 'acc', 'ccRes', 'pwrPct', 'hpPct', 'defPct']));
const altin = JSON.parse(fs.readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'v7_f03_altin_subs.json'), 'utf8'));
await tamam(`Hız: sv'siz ${altin.n} eski eşyanın yan statları Astra ile birebir (spd dahil)`, () => {
  for (const { it, subs } of altin.kayit) assert.deepEqual(I.subsOf(it).map(s => [s.k, s.v, s.up]), subs, JSON.stringify(it));
});
await tamam('Hız: yeni eşya (sv 2) hiçbir tohumda Hız yan statı çekmez; addItem yeni eşyaya sv yazar, tohumla aktarılana yazmaz', () => {
  const p = S.newPlayer({ name: 'Hiz Deneme', faction: 'ocak', cls: 'warrior' }, now);
  for (let i = 0; i < 600; i++) { const it = U.addItem(p, I.allBases()[(i * 104729) % I.allBases().length], 1, { p: i % 10 }); assert.equal(it.sv, I.SUB_V); assert.ok(!I.subsOf(it).some(s => s.k === 'spd')); }
  const eski = U.addItem(p, 'w:sword:5', 1, { p: 3, x: 12345 }); assert.equal(eski.sv, undefined);
});
await tamam('Hız: Pazar ilanı → satın alma yan statları iki kuralda da (sv 2 ve sv yok) korur', async () => {
  const store = new MS.MemoryStore(); let sira = 0;
  const yeni = async (ad, ek) => { const p = S.newPlayer({ name: ad, faction: 'ocak', cls: 'warrior' }, now - 9 * 864e5); p.lvl = 30; p.akce = 5e6; if (p.tut) p.tut.end = 'skip'; ek?.(p); return (await store.create('t' + ad, p)).id; };
  let es = [];
  const satici = await yeni('SaticiBir', p => { es = [U.addItem(p, 'w:sword:4', 1, { p: 4 }), { id: p.nextItem++, b: 'w:axe2:4', g: 1, p: 4 }]; p.items.push(es[1]); });
  const alici = await yeni('AliciIki');
  const act = async (id, type, args = {}) => { const r = await W.dispatch(store, id, { type, ...args }, { now: now + 1000 * sira, rand: R.rng(77 + sira++), dev: false, bots: false }); return r.result ?? r; };
  const iz = it => JSON.stringify(I.subsOf(it).map(s => [s.k, s.v]));
  for (const it of es) {
    const beklenen = iz(it), price = Gd.priceBounds(it).min;
    await act(satici, 'market.sell', { id: it.id, price });
    const lid = (await store.query('market', {})).find(x => x.doc.seller === satici && x.doc.item.b === it.b)?.id;
    assert.ok(lid, 'ilan yok: ' + it.b);
    await act(alici, 'market.buy', { id: lid });
    const gelen = (await store.byId(alici)).state.items.filter(x => x.b === it.b).at(-1);
    assert.ok(gelen, 'alıcıya eşya gelmedi: ' + it.b); assert.equal(iz(gelen), beklenen, it.b); assert.equal(gelen.sv, it.sv);
  }
});
await tamam('Hız: v93 kurulumu salt Hız hamlesini (Sprint) grup/PvE kipinde seçebilir; v94 seçmez; düello aynı', () => {
  const p = S.newPlayer({ name: 'Sprint Deneme', faction: 'sancak', cls: 'warrior' }, now - 9 * 864e5); p.lvl = 20; p.energy = 999; p.tut && (p.tut.end = 'skip');
  const bt = G.apply(p, { type: 'battle.start', mode: 'stage', stage: '1-1' }, { now, rand: R.rng(5), dev: false }).battle;
  const say = v => { let k = 0; for (let s = 0; s < 120; s++) { const st = structuredClone(M.setupOf(bt)); st.v = v; st.seed = 1000 + s;
    const b = new B.Battle(st); const u = b.units.find(x => x.side === 'A'); u.skills = [{ ...u.skills[0], cd: 0 }, { id: 'w_k2', cd: 0 }]; u.mp = u.maxMp;
    const c = b.ai(u, R.rng(s)); if (c?.[0] === 'w_k2') k++; } return k; };
  assert.ok(say(93) > 0, 'v93 Sprint hiç seçmedi (test kurulumu geçersiz)'); assert.equal(say(94), 0);
});
await tamam('Hız: güç puanında eşyanın Hız artısı etkisiz (sabit 100)', () => {
  const u = { maxHp: 1000, atk: 100, mag: 0, def: 50, spd: 140 }; assert.equal(H.power(u), H.power({ ...u, spd: 96 }));
});

// ---- K-02 ----
await tamam('K-02: eşya kataloğu kimlik kümesi Astra ile aynı (698)', () => {
  const ids = I.allBases().slice().sort(); assert.equal(ids.length, 698);
  assert.equal(createHash('sha256').update(ids.join('\n')).digest('hex'), '286579c2018047bb3ef95501c8b7492dc181d640fdd8d42b2813cf79476d6aff');
});
const ASA = ['w:staff:0', 'w:staff:1', 'w:staff:7', 'w:staff:7:1', 'u:erenion', 'u:kanasa', 'u:garp', 'u:lycaonstaff', 'u:lupusstaff', 'u:lobostaff'];
await tamam('K-02: 10 asa her artıda büyü verir, işlevsiz saldırı vermez; +1 büyüsü aynı kademedeki olağan asaya eşit', () => {
  for (const b of ASA) { const t = I.itemBase(b).tier, hedef = Math.round(I.WEAPONS.staff.stats(t).mag * I.GRADES[I.gradeOf(b)].mult * I.PLUS_MULT[1]);
    assert.equal(I.mainStats({ b, p: 1, g: 1 }).mag, hedef, b);
    let once = 0; for (let p = 0; p <= 10; p++) { const s = I.itemStats({ b, p, g: 1 }); assert.ok(!s.atk && s.mag > 0, `${b}+${p}`); assert.ok(s.mag >= once, `${b} artıyla azalmaz`); once = s.mag; }
    assert.ok(I.mainStats({ b, p: 8, g: 1, r: 1 }).mag > I.mainStats({ b, p: 8, g: 1 }).mag, b + ' su verme büyüyü artırır'); }
});
await tamam('K-02: bütün katalogda her artıda mpRec ≤ 0,10 (birim tavanı)', () => {
  for (const b of I.allBases()) for (let p = 0; p <= 10; p++) assert.ok(!(I.itemStats({ b, p, g: 1 }).mpRec > 0.1), `${b}+${p}`);
});
await tamam('K-02: sınıfa kapalı eşsizlerde ölü karşı sınıf niteliği kalmadı (CLASSES.k taraması)', () => {
  const olu = c => { const k = C.CLASSES[c].k, d = []; if (!(k.str > 0)) d.push('str'); if (!(k.dex > 0)) d.push('dex'); if (!(k.mp > 0)) d.push('mp'); if (c === 'mage') d.push('atk'); if (!(C.CLASSES[c].base.mag > 0)) d.push('mag'); return d; };
  const bul = [];
  for (const b of I.allBases()) { const base = I.itemBase(b), cls = base.cls || I.WEAPONS[base.type]?.cls; if (!cls || cls.length > 2 || !b.startsWith('u:')) continue;
    const ortak = cls.map(olu).reduce((a, d) => a.filter(x => d.includes(x))), st = I.itemStats({ b, p: 1, g: 1 });
    for (const k of ortak) if (st[k]) bul.push(`${b}:${k}`); }
  assert.deepEqual(bul, []);
});
await tamam('K-02: değişen 13 eşyanın satış fiyatı (+5) Astra ile aynı (fiyat kademe/derece tabanlı)', () => {
  const astra = {"w:staff:0":50,"w:staff:1":100,"w:staff:7":400,"w:staff:7:1":400,"u:erenion":12000,"u:kanasa":14000,"u:garp":14000,"u:lycaonstaff":12000,"u:lupusstaff":12000,"u:lobostaff":12000,"u:lugias":14000,"u:lobocekici":12000,"u:tolunyayi":12000};
  for (const [b, v] of Object.entries(astra)) assert.equal(I.sellPrice({ b, p: 5, g: I.gradeOf(b) }), v, b);
});

// ---- K-01 ----
await tamam('K-01: sol eldeki ikinci silah Savaşçı/Rahipte atk/mag/pdmg yarı, Suikastçıda yalnız pdmg yarı; kalkan tam', () => {
  assert.equal(H.OFF_ATK, 0.5); assert.deepEqual(H.OFF_KEYS, { warrior: ['atk', 'mag', 'pdmg'], priest: ['atk', 'mag', 'pdmg'], rogue: ['pdmg'] });
  const kur = (cls, wr, wl) => { const p = S.newPlayer({ name: 'Sol El', faction: 'ocak', cls }, now); p.lvl = 40; const hid = Object.keys(p.heroes)[0], h = p.heroes[hid]; h.eq = {};
    h.eq.wr = U.addItem(p, wr, 2, { p: 5 }).id; if (wl) h.eq.wl = U.addItem(p, wl, 2, { p: 5 }).id; return H.heroStats(p, hid); };
  const tek = kur('priest', 'w:mace:4'), cift = kur('priest', 'w:mace:4', 'w:mace:4'), kalkan = kur('priest', 'w:mace:4', 'w:shield:4');
  const m = I.mainStats({ b: 'w:mace:4', p: 5, g: 2 });
  // kalkan da sol eli doldurur (boş el kavrama artısı ikisinde de yok): fark yalnız ikinci topuzun payıdır
  const pay = cift.atk - kalkan.atk;
  assert.ok(pay > 0 && pay < m.atk * 0.62, `rahip ikinci topuz atk payı ${pay}, tam değer ${m.atk}`);
  assert.ok(kalkan.def > tek.def, 'kalkan savunması tam');
});
console.log(`v7_f03: ${n} denetim geçti`);
