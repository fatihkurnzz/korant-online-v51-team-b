// Köz katkı sistemi (shared/katki.js) birim ve istismar testleri. Kullanım: node … test/birim/katki.mjs oyun-son
// 1) olay toplayıcı kuralları (yapay olay akışı): taşan şifa, kullanılmadan biten kalkan, alınan hasar, çift sayım, kontrol azalan
//    getirisi, güçlendirme yığma / boş hamle, az hamle; 2) tavanlar; 3) gerçek dispatch: katkı sunucu tekrarından gelir, istemci
//    alanları yok sayılır, eski (kz'siz) kayıt eski kuralla kapanır, birikim; 4) KATKI sabitleri ayar betiğiyle aynı.
import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const K = resolve(process.argv[2] || 'oyun-son'), L = n => import(pathToFileURL(resolve(K, 'shared', n + '.js')));
const { katkiSink, kozPay, KATKI } = await L('katki'), { botPlayer } = await L('bots'), { apply } = await L('game'), { rng } = await L('rng');
const { setupOf } = await L('modes'), { autoPlay, replay, Battle } = await L('battle'), C = await L('content');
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
t(p.kozp === res.katki.pay % 1000 && p.embers === e0 + Math.floor(res.katki.pay / 1000), 'birikim: yalnız hesaplanan pay eklenir');
// birikim eşiği: 1000'i aşınca 1 Köz, artan birikimde kalır
p.kozp = 990; const e1 = p.embers; const o2 = oyna(p, 78);
t(p.embers === e1 + (990 + o2.res.katki.pay >= 1000 ? 1 : 0) && p.kozp === (990 + o2.res.katki.pay) % 1000, 'birikim 1000\'de bir Köz verir, kalan saklanır');
p.kozp = 'x'; const o3 = oyna(p, 79); t(p.kozp === o3.res.katki.pay % 1000, 'bozuk birikim değeri 0 sayılır');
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
for (const k of ['minActs', 'minEff', 'minSc', 'base', 'bonusCap', 'lo', 'hi']) t(+new RegExp(`${k}=([\\d.]+)`).exec(m)[1] === KATKI[k], `koz_ayar.py ${k} = katki.js`);
console.log(JSON.stringify({ gecti: n, kaldi: 0 }));
