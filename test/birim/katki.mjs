// Köz katkı sistemi (shared/katki.js) birim ve istismar testleri. Kullanım: node … test/birim/katki.mjs oyun-son
// 1) olay toplayıcı kuralları (yapay olay akışı): taşan şifa, kullanılmadan biten kalkan, alınan hasar, çift sayım, kontrol azalan
//    getirisi, güçlendirme yığma / boş hamle, az hamle; 2) tavanlar; 2b) koz2: içbükey bonus, yumuşak doygunluk, yalnız taban,
//    rol adaleti, eşya alanları yok sayılır, güçlü eşyayla AFK; 3) gerçek dispatch (+ güçlü eşya az/tam katkı, zayıf eşya): katkı sunucu tekrarından gelir, istemci
//    alanları yok sayılır, eski (kz'siz) kayıt eski kuralla kapanır, birikim; 4) KATKI sabitleri ayar betiğiyle aynı.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const K = resolve(process.argv[2] || 'oyun-son'), L = n => import(pathToFileURL(resolve(K, 'shared', n + '.js')));
const { katkiSink, kozPay, kozBonusHam, kozCredit, KATKI, KOZ_MILLI_UNITS } = await L('katki'), { botPlayer } = await L('bots'), { apply } = await L('game'), { rng } = await L('rng');
const { setupOf } = await L('modes'), { autoPlay, replay, Battle } = await L('battle'), C = await L('content'), { SKILLS } = await L('skills');
let n = 0; const t = (ok, ad) => { n++; assert.ok(ok, ad); };

// ---- 1) yapay olay akışı: A tarafı kahraman (id 1), B tarafı boss (id 2, can 10000)
const fakeB = () => ({ units: [{ id: 1, side: 'A', maxHp: 1000, hp: 1000 }, { id: 2, side: 'B', maxHp: 10000, hp: 10000, boss: true }] });
const run = evs => { const s = katkiSink(), b = fakeB(); s.feed(b, evs); return s.done(); };
const sk = (u, fx) => ({ t: 'skill', u, fx });
let r = run([sk(1, [{ k: 'heal', u: 1, amt: 0, hp: 1000 }])]);
t(r.H === 0 && r.eff === 0, 'tam cana şifa (taşan şifa) sayılmaz ve etkin hamle değildir');
r = run([sk(1, [{ k: 'st', u: 1, s: 'shield', t: 2, v: 500 }]), sk(2, [{ k: 'dmg', u: 1, amt: 300, abs: 0, hp: 700 }])]);
t(r.A === 0, 'kullanılmadan biten (vuruş kalkansızken gelen) kalkan sayılmaz');
r = run([sk(2, [{ k: 'dmg', u: 1, amt: 400, abs: 150, hp: 750, mit: 80 }])]);
t(r.A === 150 && r.M === 80 && r.D === 0 && r.H === 0, 'alınan hasarın yalnız kalkanın emdiği ve önlenen payı sayılır (alınan 250 ödülsüz)');
r = run([sk(2, [{ k: 'dmg', u: 1, amt: 900, abs: 0, hp: 100 }])]);
t(r.A + r.M + r.D + r.H === 0, 'gereksiz/isteyerek alınan hasar ödüllendirilmez');
r = run([sk(1, [{ k: 'dmg', u: 2, amt: 600, abs: 100, hp: 9500 }]), sk(1, [{ k: 'dmg', u: 2, amt: 99999, abs: 0, hp: 0, killed: true }])]);
t(r.D === 10000, 'etkili hasar: kalkana giden pay ve aşırı vuruş sayılmaz (toplam boss canı)');
r = run([sk(1, [{ k: 'dmg', u: 2, amt: 500, abs: 0, hp: 9500 }, { k: 'heal', u: 1, amt: 0, hp: 1000 }])]);
t(r.D === 500 && r.H === 0, 'aynı hamlenin olayları ayrı türlerde, bir kez sayılır');
// kontrol: aynı hedefte pencere içinde 1, 1/2, 1/4; pencere dışı yeniden 1
const turn = (u, skip) => ({ t: 'turn', u, ticks: [], ...(skip ? { skip: 'stun' } : {}) });
const s1 = katkiSink(), b1 = fakeB();
s1.feed(b1, [sk(2, [{ k: 'dmg', u: 1, amt: 100, abs: 0, hp: 900 }]), turn(2, 1), turn(2, 1), turn(2, 1)]);
let d1 = s1.done(); t(d1.Cn === 3 && d1.C === Math.round(1.75 * 100), 'yinelenen kontrol azalan getiri: 1 + 1/2 + 1/4 hamle değeri');
s1.feed(b1, Array.from({ length: KATKI.ccWin }, () => turn(2, 0)).concat([turn(2, 1)]));
d1 = s1.done(); t(d1.Cn === 4 && d1.C === Math.round(2.75 * (100 / 1)), 'bağışıklık penceresi geçince kontrol yeniden tam sayılır');
// güçlendirme yığma: yalnız güçlendirme veren art arda hamlelerden yalnız ilki etkin
r = run(Array.from({ length: 10 }, () => sk(1, [{ k: 'st', u: 1, s: 'spdUp', t: 2 }])));
t(r.acts === 10 && r.eff === 1, 'art arda güçlendirme yığma / bekleme etkin hamle sayılmaz');
t(kozPay({ ...r, D: 5000, bHp: 10000 }).ok === false && kozPay({ ...r, D: 5000, bHp: 10000 }).why === 'eff', 'etkin hamle oranı düşükse taban ve bonus yok (AFK)');
t(kozPay({ D: 5000, H: 0, A: 0, M: 0, C: 0, acts: 3, eff: 3, bHp: 10000 }).why === 'acts', 'az hamle: geçerli katılım yok');
t(kozPay({ D: 1, H: 0, A: 0, M: 0, C: 0, acts: 30, eff: 30, bHp: 10000 }).why === 'low', 'katkısız katılım (puan < minSc): taban yok');
// ---- 2) tavanlar
const big = kozPay({ D: 1e9, H: 1e9, A: 1e9, M: 1e9, C: 1e9, acts: 30, eff: 30, bHp: 10000 });
t(big.parts.H <= KATKI.cap.H && big.parts.C <= KATKI.cap.C && big.sup <= KATKI.cap.sup, 'tür ve destek toplamı tavanlı');
t(big.pay === KATKI.base + KATKI.bonusCap, 'pay tavanı: taban + bonus tavanı');
const sup = kozPay({ D: 1, H: 1e9, A: 1e9, M: 1e9, C: 1e9, acts: 30, eff: 30, bHp: 10000 });
t(sup.sc <= KATKI.cap.sup + 0.001 && sup.pay < big.pay, 'yalnız destek üretip hasarsız tam pay alınamaz');

// ---- 2b) koz2 son ayar: adil taban + azalan verimli (içbükey) bonus; bonus yalnız katkı puanına bağlı (eşya/güç girdisi yok)
const rec = (D, H = 0, o = {}) => ({ D, H, A: 0, M: 0, C: 0, acts: 30, eff: 30, bHp: 10000, ...o });
const izgara = Array.from({ length: 24 }, (_, i) => KATKI.minSc + 0.05 * i), bh = izgara.map(x => kozBonusHam(x)), art = bh.slice(1).map((v, i) => v - bh[i]);
t(art.every(d => d > 0), 'bonus katkı puanıyla tekdüze artar (her ek katkı biraz daha pay getirir)');
t(art.slice(1).every((d, i) => d < art[i]), 'azalan verim: her ek katkı puanının getirisi bir öncekinden küçük (içbükey)');
const ust = kozPay(rec(1e9, 1e9)), s80 = kozPay(rec(8000)), s100 = kozPay(rec(10000));
t(kozBonusHam(1.15) < KATKI.bonusCap && ust.pay <= KATKI.base + KATKI.bonusCap && s100.bonus > s80.bonus, 'yumuşak doygunluk: basamaklı tavan yok (0,8 → 1,0 puan hâlâ artar), pay base + bonusCap\'i aşmaz');
// H1 (B2_KOZ_URUN_KARARI_H1.md): ayrı bonus eşiği yok; bonus katılım sınırında (minSc) sıfırdan başlar, sınırın altı geçersiz katılımdır
const az = kozPay(rec(Math.round(10000 * KATKI.minSc))), alt = kozPay(rec(Math.floor(10000 * KATKI.minSc) - 1));
t(az.ok && az.bonus >= 0 && az.bonus < 0.01 && Math.abs(az.pay - KATKI.base) < 0.01 && alt.ok === false && alt.pay === 0 && alt.payUnits === 0, 'katılım sınırında yalnız taban (bonus ≈ 0); sınırın altında pay yok');
t(kozPay(rec(3500)).pay === kozPay(rec(2500, 1000)).pay && kozPay(rec(3500)).sc === kozPay(rec(2500, 1000)).sc, 'rol adaleti: aynı katkı puanı hasar ya da şifa bileşiminden bağımsız aynı pay');
const esyali = { ...rec(4500), eq: { wr: 'rare7' }, gs: 1e9, power: 1e9, itemScore: 1e9, gear: 'rare7', lvl: 65 };
t(JSON.stringify(kozPay(esyali)) === JSON.stringify(kozPay(rec(4500))), 'eşya / güç / seviye alanları pay formülüne girmez (eşya tek başına bonus getirmez)');
// güçlü eşyayla AFK: süren hasar/yoldaş yüksek hasar yazsa da kendi hamleleri boş güçlendirme yığmasıysa pay 0
const afk = katkiSink(), bA = fakeB();
afk.feed(bA, [...Array.from({ length: 30 }, () => sk(1, [{ k: 'st', u: 1, s: 'atkUp', t: 2 }])), { t: 'turn', u: 2, ticks: [{ s: 'burn', hp: 2000 }] }]);
const afkR = afk.done();
t(afkR.D === 8000 && kozPay(afkR).ok === false && kozPay(afkR).pay === 0, 'güçlü eşyayla AFK: yüksek hasar (süren hasar) olsa da etkin hamle yoksa taban ve bonus 0');

// ---- 3) gerçek dispatch (sunucu kör kipi): baskın
const SAT = Date.parse('2026-12-05T12:00:00+03:00');
const env = (s, o = {}) => ({ now: SAT, rand: rng(s), dev: false, kor: true, nonce: (() => { let x = s; return () => (x = (Math.imul(x, 1103515245) + 12345) >>> 0); })(), ...o });
const mk = seed => { const p = botPlayer(seed, 50, 0.8, 'sancak'); delete p.bot; if (p.tut) p.tut.end = 'skip'; p.energy = 999; p.daily.day = C.dayKey(SAT); p.weekly.week = C.weekKey(SAT); p.createdAt = SAT - 30 * 86400000; return p; };
function oyna(p, s, sahte = {}) {
  const E = env(s), b = apply(p, { type: 'battle.start', mode: 'baskin', opts: { kz: 0 }, kz: 0, katki: { D: 1e12 } }, E).battle;
  const bt = new Battle(setupOf(b)); let rr = bt.advance(), i = 0;
  while (!rr.over) { const c = bt.autoChoice(); const a = apply(p, { type: 'battle.act', id: b.id, i, c }, E); rr = bt.advance(c, a.nz); i++; }
  const sink = katkiSink(); replay(setupOf(b), b.acts, sink.feed, b.nz); // beklenen: kayıtlı hamlelerin tekrarı
  const res = apply(p, { type: 'battle.finish', id: b.id, actions: [], ...sahte }, E);
  return { b, res, exp: sink.done() };
}
const p = mk(5150), e0 = p.embers;
const { b, res, exp } = oyna(p, 77, { katki: { D: 1e12, H: 1e12, ok: true, pay: 99999 }, kozp: 99999, ember: 50, kz: 1 });
t(b.opts.kz === 1 && b.kor === 1, 'kurulumdaki katkı kaydı sunucunundur (istemcinin opts/kz alanı yok sayılır)');
t(res.katki && res.katki.D === exp.D && res.katki.H === exp.H && res.katki.A === exp.A && res.katki.M === exp.M && res.katki.C === exp.C && res.katki.acts === exp.acts, 'katkı = sunucu tekrarının olay akışı (istemci değerleri yok)');
t(res.katki.pay === kozPay(exp).pay && res.katki.pay <= KATKI.base + KATKI.bonusCap, 'pay sunucu formülünden, tavanlı');
const c1 = kozCredit(0, 0, res.katki.payUnits);
t(Number.isSafeInteger(res.katki.payUnits) && res.katki.pay === res.katki.payUnits / KOZ_MILLI_UNITS && p.kozp === c1.kozp && p.kozr === c1.kozr && p.embers === e0 + c1.ember, 'birikim: yalnız hesaplanan pay (tam sayı alt birim) eklenir');
// birikim eşiği: 1000'i aşınca 1 Köz, artan birikimde kalır
// geçerli katılımın tabanı (1960 alt birim) > 1 binde (1024): 999 bindelik birikim her geçerli baskında 1 Köz'e taşar
p.kozp = 999; const e1 = p.embers, r1 = p.kozr; const o2 = oyna(p, 78), c2 = kozCredit(999, r1, o2.res.katki.payUnits);
t(o2.res.katki.ok && c2.ember === 1 && p.embers === e1 + 1 && p.kozp === c2.kozp && p.kozr === c2.kozr && p.kozp < 1000 && p.kozr < KOZ_MILLI_UNITS, 'birikim 1000\'de bir Köz verir, kalan (binde + alt birim) saklanır');
p.kozp = 'x'; p.kozr = -5; const e3 = p.embers, o3 = oyna(p, 79), c3 = kozCredit(0, 0, o3.res.katki.payUnits); t(p.kozp === c3.kozp && p.kozr === c3.kozr && p.embers === e3 + c3.ember, 'bozuk birikim değeri 0 sayılır');
// koz2: aynı güçlü eşya, az katkı (her üç hamleden birinde temel vuruş) < tam katkı; zayıf eşya da aynı formülle (eşya terimi yok)
const hurts = id => SKILLS[id].fx.some(f => f.k === 'dmg' || f.k === 'det');
const azPol = j => j % 3 === 0 ? id => /_basic$/.test(id) : j % 3 === 1 ? id => !hurts(id) && SKILLS[id].fx.some(f => f.k === 'st') : id => SKILLS[id].fx.some(f => f.k === 'heal');
function oynaPol(p, s, pol) {
  const E = env(s), bb = apply(p, { type: 'battle.start', mode: 'baskin' }, E).battle, bt = new Battle(setupOf(bb)); let rr = bt.advance(), i = 0, j = 0;
  while (!rr.over) { let c = bt.autoChoice(); const u = bt.pending;
    if (pol && u && u.side === 'A' && !String(c[0]).startsWith('@')) { const w = pol(j++), k = u.skills.find(x => x.cd <= 0 && bt.affords(u, x.id) && w(x.id)); if (k) c = [k.id, bt.targetsFor(u, k.id)[0]]; }
    const a = apply(p, { type: 'battle.act', id: bb.id, i, c }, E); rr = bt.advance(c, a.nz); i++; }
  return apply(p, { type: 'battle.finish', id: bb.id, actions: [] }, E).katki;
}
const mkq = (seed, q) => { const x = botPlayer(seed, 50, q, 'sancak'); delete x.bot; if (x.tut) x.tut.end = 'skip'; x.energy = 999; x.daily.day = C.dayKey(SAT); x.weekly.week = C.weekKey(SAT); x.createdAt = SAT - 30 * 86400000; return x; };
const gTam = oynaPol(mkq(5154, 1), 80, null), gAz = oynaPol(mkq(5154, 1), 80, azPol), zTam = oynaPol(mkq(5154, 0.3), 80, null);
t(gTam.ok && gAz.ok && gAz.sc < gTam.sc && gAz.pay < gTam.pay, 'aynı güçlü eşya: savaşta az katkı daha az pay alır (avantaj eşyadan değil katkıdan)');
t([gTam, gAz, zTam].every(k => k.pay === kozPay(k).pay && k.pay === KATKI.base + k.bonus && Math.abs(k.bonus - kozBonusHam(k.sc)) <= 0.51) && zTam.ok && zTam.pay < gTam.pay && zTam.sc < gTam.sc, 'güçlü/zayıf eşya: pay = taban + bonus(puan); fark yalnız sunucunun ölçtüğü katkı puanından');
// eski kayıt (kz'siz; güncellemeden önce başlamış savaş): eski %50 kuralı, katkı alanı yok
const q = mk(5151); const bb = apply(q, { type: 'battle.start', mode: 'baskin' }, { now: SAT, rand: rng(90), dev: false }).battle; delete bb.opts.kz;
const run2 = autoPlay(setupOf(bb)); const r2 = apply(q, { type: 'battle.finish', id: bb.id, actions: run2.actions }, { now: SAT, rand: rng(91), dev: false });
t(r2.katki === undefined && (r2.loot.some(x => x.t === 'ember') === (run2.summary.bossDamage >= 0.5)), 'kz\'siz eski savaş eski eşikle kapanır');
// kz kaydı sonucu değiştirmez: aynı kurulum kz'siz oynanınca özet aynı
const p3 = mk(5152), b3 = apply(p3, { type: 'battle.start', mode: 'baskin' }, env(92)).battle, s3 = setupOf(b3);
const a3 = autoPlay(s3), a4 = autoPlay({ ...s3, kz: false });
t(JSON.stringify(a3.summary) === JSON.stringify(a4.summary) && JSON.stringify(a3.actions) === JSON.stringify(a4.actions), 'katkı kaydı zar/sonuç değiştirmez');

// ---- 4) KATKI sabitleri ayar betiğiyle aynı
const py = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../pve/koz_ayar.py'), 'utf8'), m = /K0 = dict\(([\s\S]*?)\)\n/.exec(py)[1];
for (const k of ['minActs', 'minEff', 'minSc']) t(+new RegExp(`${k}=([\\d.]+)`).exec(m)[1] === KATKI[k], `koz_ayar.py ${k} = katki.js`);
// H1 = 0,30 ödeme sabitleri (B2_KOZ_URUN_KARARI_H1.md; Codex 33982bf): tam sayı alt birim ölçeği ve içbükey üstel bonus
t(KOZ_MILLI_UNITS === 1024 && Math.round(KATKI.base * 1024) === 1960 && Math.round(KATKI.bonusCap * 1024) === 441944 && KATKI.kap === 30 && KATKI.lo === undefined, 'H1 ödeme sabitleri (taban 1960, asimptot 441944 alt birim, kap 30)');
console.log(JSON.stringify({ gecti: n, kaldi: 0 }));
