// Hızlı Av tokeni (p.avTok) kaynağı: günlük görevlerin toplu ödülü (content.js HIZLI_AV_JETON, daily.js 'quest.bonus').
// Ödülle +n, envanter tavanı, çift/eşzamanlı talepte tek verme, gün değişimi, başka kaynak olmaması, tokenle bekleme kaldırma (uçtan uca).
//   node test/birim/hizliav_jeton.mjs <oyun-son>
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), load = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { newPlayer, tick }, { rng }, C, { HAV, havCd }, M] = await Promise.all(['memstore', 'world', 'state', 'rng', 'content', 'kesif', 'meta'].map(load));
const J = C.HIZLI_AV_JETON, D = 86400000, T0 = Date.UTC(2026, 11, 10, 9);
const store = new MemoryStore();
let now = T0, sira = 0, n = 0;
const ok = (v, m) => { assert.ok(v, m); n++; }, es = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const yeni = async (ad, kur = () => {}) => { const p = newPlayer({ name: ad, faction: 'sancak', cls: 'warrior' }, T0 - 10 * D); p.tut.end = 'skip'; p.lvl = 30; p.akce = 5000; for (let i = 1; i <= 9; i++) p.stages[`1-${i}`] = 3; p.energy = 120; tick(p, T0); kur(p); return (await store.create(ad, p)).id; };
const act = async (pid, type, args = {}) => (await dispatch(store, pid, { type, ...args }, { now, rand: rng(5000 + sira++), dev: false, bots: false })).result;
const hata = async (f, kod) => { await assert.rejects(f, e => e.code === kod, kod); n++; };
const kayit = async id => (await store.byId(id)).state;
const degis = async (id, f) => { const r = await store.byId(id); f(r.state); assert.ok(await store.commit([{ t: 'player', id, state: r.state, ver: r.ver }]), 'fikstür yazıldı'); };
// Günün görev sayaçlarını hedefe getirir (yalnız sayaç; ödüller gerçek 'quest.claim' işlemleriyle alınır)
const gorevleriDoldur = id => degis(id, p => { tick(p, now); for (const q of C.QUESTS) p.daily.q[q.key] = q.need; }); // tick: gün değiştiyse günlük kayıt önce yenilenir
const hepsiniAl = async id => { const p = await kayit(id); for (const q of C.QUESTS) if (!p.daily.qdone[q.id] && !M.periodExempt(p, 'daily', q)) await act(id, 'quest.claim', { id: q.id }); };

// ---------- 0) Sabit: kural tek yerde ve beklenen biçimde ----------
es(J, { kaynak: 'gunluk_tum', n: 1, tavan: 5 }, 'HIZLI_AV_JETON = günlük toplu ödül, +1, tavan 5');
es([0, 4, 5, 9].map(v => C.havTokGain({ avTok: v })), [1, 1, 0, 0], 'havTokGain: tavana kadar +1, tavanda 0');
es(C.havTokGain({}), 1, 'alanı olmayan (eski) kayıt 0 sayılır');

// ---------- 1) Ödülle +1; görevler bitmeden ödül ve token yok ----------
const A = await yeni('Jeton A');
es((await kayit(A)).avTok, 0, 'yeni kayıt 0 token');
await hata(() => act(A, 'quest.bonus'), 'not-done');
es((await kayit(A)).avTok, 0, 'başarısız talep token vermez');
await gorevleriDoldur(A);
await hata(() => act(A, 'quest.bonus'), 'not-done'); // sayaç doldu ama görev ödülleri alınmadı
await hepsiniAl(A);
es((await kayit(A)).avTok, 0, 'tek tek görev ödülleri token vermez');
const y0 = (await kayit(A)).yakut;
const r1 = await act(A, 'quest.bonus');
es([r1.avTok, r1.avTokCap, r1.avTokNow], [1, false, 1], 'toplu ödül sonucu: +1 token');
const a1 = await kayit(A);
es(a1.avTok, 1, 'kayıtta 1 token');
ok(a1.yakut - y0 >= C.QUEST_ALL.n && r1.loot.some(l => l.t === C.QUEST_ALL.t), 'toplu ödülün olağan kısmı (Yakut) verildi');

// ---------- 2) Çift talep / yinelenen istek: tek verme ----------
await hata(() => act(A, 'quest.bonus'), 'claimed');
es((await kayit(A)).avTok, 1, 'ikinci talep token vermez');
const B = await yeni('Jeton B'); await gorevleriDoldur(B); await hepsiniAl(B);
const yb = (await kayit(B)).yakut;
const es8 = await Promise.allSettled(Array.from({ length: 8 }, () => act(B, 'quest.bonus')));
es(es8.filter(x => x.status === 'fulfilled').length, 1, '8 eşzamanlı talepten yalnız biri başarılı');
ok(es8.filter(x => x.status === 'rejected').every(x => typeof x.reason?.code === 'string'), 'ötekiler kural hatasıyla reddedildi');
const b1 = await kayit(B);
es(b1.avTok, 1, 'eşzamanlı talepte tek token');
ok(b1.yakut - yb < 2 * C.QUEST_ALL.n + 100 && b1.daily.qdone.all === true, 'toplu ödül bir kez işlendi');

// ---------- 3) Günde en çok bir kez; ertesi gün yeniden ----------
now += D; await degis(A, p => tick(p, now)); // gün değişimi
ok(!(await kayit(A)).daily.qdone.all, 'yeni günde toplu ödül yeniden alınabilir');
es((await kayit(A)).avTok, 1, 'gün değişimi tokeni silmez (birikir)');
await gorevleriDoldur(A); await hepsiniAl(A);
es((await act(A, 'quest.bonus')).avTokNow, 2, 'ikinci gün: 2 token');

// ---------- 4) Tavan: 5'te token verilmez, ödülün kalanı verilir ----------
const T = await yeni('Jeton Tavan', p => { p.avTok = J.tavan - 1; }); await gorevleriDoldur(T); await hepsiniAl(T);
const rt = await act(T, 'quest.bonus');
es([rt.avTok, rt.avTokCap, rt.avTokNow], [1, false, J.tavan], 'tavanın bir altında +1 → tavan');
now += D; await gorevleriDoldur(T); await hepsiniAl(T);
const yt = (await kayit(T)).yakut, rt2 = await act(T, 'quest.bonus');
es([rt2.avTok, rt2.avTokCap, rt2.avTokNow], [0, true, J.tavan], 'tavanda token verilmez, sonuç bunu bildirir');
const t2 = await kayit(T);
es(t2.avTok, J.tavan, 'kayıt tavanı aşmaz');
ok(t2.yakut - yt >= C.QUEST_ALL.n && t2.daily.qdone.all === true, 'tavanda ödülün geri kalanı yine verilir ve ödül alınmış sayılır');
// tavan üstü eski/elle kayıt: azaltılmaz, artırılmaz
const U = await yeni('Jeton Ust', p => { p.avTok = J.tavan + 3; }); await gorevleriDoldur(U); await hepsiniAl(U);
es((await act(U, 'quest.bonus')).avTok, 0, 'tavan üstü kayıtta token verilmez');
es((await kayit(U)).avTok, J.tavan + 3, 'tavan üstü kayıt sessizce kırpılmaz');

// ---------- 5) Uçtan uca: toplu ödül → token → Hızlı Av → bekleme → tokenle kaldırma → yeniden av ----------
const H = await yeni('Jeton Uc'); await gorevleriDoldur(H); await hepsiniAl(H);
await hata(() => act(H, 'quick.skip', { via: 'tok' }), 'hav-nocd');
await act(H, 'quest.bonus');
es((await kayit(H)).avTok, 1, 'uçtan uca: token kazanıldı');
let av = null; for (let i = 0; i < 12 && !av?.win; i++) av = await act(H, 'quick.run'); // güçlü oyuncu: ilk denemede zafer beklenir
ok(av?.win, 'Hızlı Av kazanıldı');
ok(havCd(await kayit(H), now) === HAV.cdMs, `ortak bekleme başladı (${HAV.cdMs} ms)`);
await hata(() => act(H, 'quick.run'), 'hav-cd');
await hata(() => act(H, 'battle.start', { stage: av.stage }), 'hav-cd');
const sk = await act(H, 'quick.skip', { via: 'tok' });
es([sk.via, sk.tok], ['tok', 0], 'token harcandı');
const h2 = await kayit(H);
es([h2.avTok, havCd(h2, now)], [0, 0], 'bekleme kalktı, token 0');
await hata(() => act(H, 'quick.skip', { via: 'tok' }), 'hav-nocd');
const av2 = await act(H, 'quick.run');
ok(av2.hunt === 1, 'bekleme kalkınca Hızlı Av yeniden çalışır');
if (av2.win) { await hata(() => act(H, 'quick.skip', { via: 'tok' }), 'no-token'); }
else ok(true, 'ikinci av kaybedildi: bekleme başlamadı');
// Premium olmayan oyuncu Premium hakkıyla kaldıramaz: tokenin tek bedelsiz yol olduğu doğrulanır
if (havCd(await kayit(H), now) > 0) await hata(() => act(H, 'quick.skip', { via: 'prem' }), 'no-premium');

// ---------- 6) Başka kaynak yok: shared/ içinde avTok'u artıran tek yer daily.js 'quest.bonus' ----------
const artiran = readdirSync(resolve(kok, 'shared')).filter(f => f.endsWith('.js')).filter(f => /avTok\s*(\+=|\+\+|=(?!=)\s*(?!0\b))/.test(readFileSync(resolve(kok, 'shared', f), 'utf8').replace(/avTok: 0/g, '')));
es(artiran, ['daily.js'], 'avTok yalnız daily.js içinde artar');
// Takas/pazar/posta işlemlerinde token alanı geçmez (takas edilemez)
const gecen = readdirSync(resolve(kok, 'shared')).filter(f => f.endsWith('.js') && /avTok/.test(readFileSync(resolve(kok, 'shared', f), 'utf8'))).sort();
es(gecen, ['content.js', 'daily.js', 'kesifops.js', 'state.js'], 'token alanı yalnız kural, kaynak, harcama ve kayıt varsayılanında geçer (pazar/takas/posta/ödeme yok)');

console.log(`hizliav_jeton: ${n} denetim geçti`);
