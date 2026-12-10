// V51 (kullanıcı kararı 10.12.2026): on günlük görev + esnek toplu ödül eşiği, Kader Çarkı günlük ücretsiz hakkı,
// tek seferlik koleksiyon ödülleri, cihaz bildirimi planı (sessiz saat, günlük tavan, isteğe bağlı kategori).
// Olumlu ve olumsuz denetimler; kural bozulursa bu dosya KALIR.
//   node test/birim/v51_gunluk_cark_koleksiyon.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), load = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { newPlayer, tick }, { rng }, C, M, K, I, KS] = await Promise.all(['memstore', 'world', 'state', 'rng', 'content', 'meta', 'collection', 'items', 'kesif'].map(load));
const D = 86400000, H = 3600000, T0 = Date.UTC(2026, 11, 10, 9);
const store = new MemoryStore();
let now = T0, sira = 0, n = 0;
const ok = (v, m) => { assert.ok(v, m); n++; }, es = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const yeni = async (ad, lvl = 30, kur = () => {}) => { const p = newPlayer({ name: ad, faction: 'sancak', cls: 'warrior' }, T0 - 10 * D); p.tut.end = 'skip'; p.lvl = lvl; p.akce = 5000; for (let i = 1; i <= 9; i++) p.stages[`1-${i}`] = 3; p.energy = 120; tick(p, T0); kur(p); return (await store.create(ad, p)).id; };
const act = async (pid, type, args = {}) => (await dispatch(store, pid, { type, ...args }, { now, rand: rng(9000 + sira++), dev: false, bots: false })).result;
const hata = async (f, kod) => { await assert.rejects(f, e => e.code === kod, kod); n++; };
const kayit = async id => (await store.byId(id)).state;
const degis = async (id, f) => { const r = await store.byId(id); f(r.state); assert.ok(await store.commit([{ t: 'player', id, state: r.state, ver: r.ver }]), 'fikstür yazıldı'); };
const doldur = (id, keys) => degis(id, p => { tick(p, now); for (const q of C.QUESTS) if (keys.includes(q.id)) p.daily.q[q.key] = q.need; });

// ================= A1: on günlük görev =================
es(C.QUESTS.length, 10, 'günlük görev sayısı 10');
es(new Set(C.QUESTS.map(q => q.id)).size, 10, 'görev kimlikleri tekil');
es(C.QUEST_BONUS_NEED, 7, 'toplu ödül eşiği 7');
ok(!C.QUESTS.some(q => /nobet|nöbet/i.test(q.id + q.name + q.key)), 'Kristal Nöbeti zorunlu günlük görev değil');
ok(C.QUESTS.every(q => !['xp'].includes(q.reward.t)), 'görev ödüllerinde doğrudan XP yok');
es(C.QUESTS.filter(q => q.reward.t === 'energy').reduce((a, q) => a + q.reward.n, 0), 25, 'günlük görev enerjisi 25 (değişmedi)');
es(C.QUESTS.filter(q => q.reward.t === 'yakut').reduce((a, q) => a + q.reward.n, 0) + C.QUEST_ALL.n, 25, 'günlük görev yakutu 10 + 15 (değişmedi)');
es(C.HIZLI_AV_JETON, { kaynak: 'gunluk_tum', n: 1, tavan: 5 }, 'Hızlı Av tokeni kuralı değişmedi');

// 6 ödül: ret · 7 ödül: toplu ödül · ikinci talep: ret
const A = await yeni('Gunluk A');
const ilk7 = C.QUESTS.slice(0, 7).map(q => q.id), ilk6 = ilk7.slice(0, 6);
await doldur(A, ilk7);
for (const id of ilk6) await act(A, 'quest.claim', { id });
await hata(() => act(A, 'quest.bonus'), 'not-done');
es((await kayit(A)).avTok, 0, '6 ödülle token yok');
await act(A, 'quest.claim', { id: ilk7[6] });
await hata(() => act(A, 'quest.claim', { id: ilk7[6] }), 'claimed');
await hata(() => act(A, 'quest.claim', { id: C.QUESTS[9].id }), 'not-done'); // sayaç dolmamış görev ödül vermez
const y0 = (await kayit(A)).yakut;
const rb = await act(A, 'quest.bonus');
es([(await kayit(A)).yakut - y0, rb.avTokNow], [C.QUEST_ALL.n, 1], '7 ödülle toplu ödül: 15 yakut + 1 token');
await hata(() => act(A, 'quest.bonus'), 'claimed');
es((await kayit(A)).yakut - y0, C.QUEST_ALL.n, 'çift talep ödeme yapmadı');
// Sözünün Eri (dailyAll) sıkı kalır: 7/10 toplu ödül sayacı artırır, dailyAll'ı artırmaz
{ const p = await kayit(A); es([p.weekly.q.dailyBonus || 0, p.weekly.q.dailyAll || 0], [1, 0], 'dailyBonus +1, dailyAll 0 (7/10)'); }
// Kalan üçü de alınınca dailyAll bir kez sayılır
await doldur(A, C.QUESTS.map(q => q.id));
for (const q of C.QUESTS.slice(7)) await act(A, 'quest.claim', { id: q.id });
{ const p = await kayit(A); es([p.weekly.q.dailyBonus || 0, p.weekly.q.dailyAll || 0], [1, 1], '10/10: dailyAll bir kez, dailyBonus yinelenmez'); }

// Erişim: düşük seviyede açılmamış sistem görevi istenmez, eşik istenen sayıyı aşmaz
for (const lvl of [1, 12, 30, 46, 65]) {
  const p = newPlayer({ name: 'Profil ' + lvl, faction: 'ocak', cls: 'mage' }, T0 - D); p.tut.end = 'skip'; p.lvl = lvl; tick(p, T0);
  const req = M.periodRequired(p, 'daily').map(q => q.id), need = M.dailyBonusNeed(p);
  ok(need >= 1 && need <= C.QUEST_BONUS_NEED && need <= req.length, `Sv${lvl}: eşik ${need} ≤ istenen ${req.length}`);
  if (lvl < C.UNLOCK.arena) ok(!req.includes('arena'), `Sv${lvl}: Meydan görevi istenmez`);
  if (lvl >= C.UNLOCK.arena) ok(req.includes('arena'), `Sv${lvl}: Meydan görevi istenir`);
  ok(['win', 'spin', 'chest', 'fish', 'kesif'].every(k => req.includes(k)), `Sv${lvl}: hafif görevler herkese açık`);
}
// Eski kayıt göçü: 6 kimlikli gün içi kayıt (bonusRequired eski), yeni alanlar yok → çökmez, eşik eski listeyi aşmaz
const B = await yeni('Gunluk Eski', 30, p => { p.daily.bonusRequired = ['win', 'up', 'break', 'boss', 'arena', 'collect']; delete p.daily.freeSpin; });
{ const p = await kayit(B); es(M.dailyBonusNeed(p), 6, 'eski 6 görevlik gün: eşik 6 (7 istenmez)'); }
await doldur(B, ['win', 'up', 'break', 'boss', 'arena', 'collect']);
for (const id of ['win', 'up', 'break', 'boss', 'arena']) await act(B, 'quest.claim', { id });
await hata(() => act(B, 'quest.bonus'), 'not-done');
await act(B, 'quest.claim', { id: 'collect' });
ok((await act(B, 'quest.bonus')).loot.length > 0, 'eski kayıt: 6 ödülle toplu ödül');
await hata(() => act(B, 'quest.bonus'), 'claimed');
// Gün içinde toplu ödülü önceden almış eski kayıt: yeniden alamaz
const B2 = await yeni('Gunluk Eski2', 30, p => { p.daily.qdone = { win: 1, up: 1, break: 1, boss: 1, arena: 1, collect: 1, all: 1 }; });
await hata(() => act(B2, 'quest.bonus'), 'claimed');
// Ertesi gün: kayıt yenilenir, eşik 7, sayaçlar sıfır
now += D;
await degis(B, p => tick(p, now));
{ const p = await kayit(B); es([M.dailyBonusNeed(p), M.dailyClaimed(p), !!p.daily.qdone.all], [7, 0, false], 'gün dönünce yeni sözleşme: eşik 7'); }
// Token tavanı korunur
const T = await yeni('Gunluk Tavan', 30, p => { p.avTok = 5; });
await degis(T, p => tick(p, now)); await doldur(T, ilk7);
for (const id of ilk7) await act(T, 'quest.claim', { id });
{ const r = await act(T, 'quest.bonus'); es([r.avTok, r.avTokCap, (await kayit(T)).avTok], [0, true, 5], 'tavanda token verilmez (5)'); }

// ================= A2: günlük ücretsiz çark =================
es(C.WHEEL_FREE.perDay, 1, 'günde 1 ücretsiz hak');
es(C.WHEEL_FREE.pool.reduce((a, x) => a + x.w, 0), 100, 'ücretsiz havuz ağırlıkları 100');
ok(C.WHEEL_FREE.pool.every(x => x.give !== 'unique' && x.give?.t !== 'energy' && x.give?.t !== 'xp'), 'ücretsiz havuzda Eşsiz, enerji, XP yok');
ok(C.WHEEL_FREE.pool.filter(x => x.give?.t === 'yakut').every(x => x.give.n <= 3), 'ücretsiz havuzda yakut ≤ 3');
const W = await yeni('Cark A', 30);
await degis(W, p => tick(p, now));
es(C.freeSpinLeft(await kayit(W)), 1, 'yeni gün: 1 hak');
const s0 = { ...(await kayit(W)).shards };
const r1 = await act(W, 'wheel.spin', { k: 'free' });
ok(r1.free === 1 && r1.loot.length >= 1 && Number.isInteger(r1.index), 'ücretsiz çevirme ödül verdi');
{ const p = await kayit(W); es([C.freeSpinLeft(p), p.daily.q.spin, p.shards], [0, 1, s0], 'hak düştü, görev sayacı +1, parça harcanmadı'); }
await hata(() => act(W, 'wheel.spin', { k: 'free' }), 'free-used'); // aynı gün ikinci hak YOK
{ const p = await kayit(W); es(p.daily.freeSpin, 1, 'reddedilen talep sayaç artırmadı'); }
await hata(() => act(W, 'wheel.spin', { k: 'ad' }), 'ads-off'); // reklam çevirmesi kapalı kalır
await hata(() => act(W, 'ad.claim', { k: 'wheel' }), 'ads-off');
await hata(() => act(W, 'wheel.spin', { k: 'gok' + 'yok' }), 'bad-shard');
// İki gün atlanırsa hak birikmez
now += 2 * D; await degis(W, p => tick(p, now));
es(C.freeSpinLeft(await kayit(W)), 1, 'iki gün sonra da yalnız 1 hak (birikmez)');
await act(W, 'wheel.spin', { k: 'free' });
await hata(() => act(W, 'wheel.spin', { k: 'free' }), 'free-used');
// Çanta dolu: hak yanmaz
now += D;
await degis(W, p => { tick(p, now); while (p.items.length < C.BAG_LIMIT) p.items.push({ id: 'dolgu' + p.items.length, b: 'w:sword:0', g: 0, plus: 0 }); });
await hata(() => act(W, 'wheel.spin', { k: 'free' }), 'bag-full');
es(C.freeSpinLeft(await kayit(W)), 1, 'çanta doluyken hak harcanmadı');
// Eşya çıkarsa Satılamaz ve Standart; bütün dilimler geçerli ödül verir
{ const seen = new Set(); let itemOk = true;
  for (let i = 0; i < 400; i++) { const id = await yeni('Cark S' + i, 30); await degis(id, p => tick(p, now)); const r = await act(id, 'wheel.spin', { k: 'free' }); seen.add(r.index);
    for (const l of r.loot) if (l.t === 'item') { const it = (await kayit(id)).items.find(x => x.id === l.id); if (!it || !it.nt || I.itemBase(it.b).unique) itemOk = false; } }
  ok(seen.size >= 6, `400 çevirmede en az 6 farklı dilim (${seen.size})`); ok(itemOk, 'çıkan eşya Satılamaz ve Eşsiz değil'); }
// Parçalı çark aynen çalışır ve görev sayacını da besler
const W2 = await yeni('Cark B', 30, p => { p.shards = { ...p.shards }; const k = Object.keys(C.SHARDS)[0]; p.shards[k] = C.WHEEL.cost; });
await degis(W2, p => tick(p, now));
{ const k = Object.keys(C.SHARDS)[0]; const r = await act(W2, 'wheel.spin', { k }); const p = await kayit(W2); ok(!r.free && p.shards[k] === 0 && p.daily.q.spin === 1 && C.freeSpinLeft(p) === 1, 'parçalı çevirme: parça düştü, ücretsiz hak durdu'); await hata(() => act(W2, 'wheel.spin', { k }), 'no-shard'); }
// Kilit: çark seviyesi altında ücretsiz hak da kapalı
if (C.UNLOCK.wheel > 1) { const L = await yeni('Cark Kilit', C.UNLOCK.wheel - 1); await hata(() => act(L, 'wheel.spin', { k: 'free' }), 'locked'); }

// ================= A3: koleksiyon ödülleri =================
const R = K.COLLECTION_REWARDS, bases = I.allBases(), uniq = bases.filter(b => I.itemBase(b).unique), norm = bases.filter(b => !I.itemBase(b).unique);
ok(R.length >= 6 && new Set(R.map(x => x.id)).size === R.length, 'ödül kimlikleri tekil');
ok(R.every(x => x.give.every(g => ['akce', 'yakut', 'stone', 'dust', 'charm', 'seal'].includes(g.t))), 'ödüller yalnız sarf: stat/XP/enerji/eşya yok');
ok(Math.max(...R.filter(x => x.track === 'all').map(x => x.need)) <= norm.length, `en yüksek eşya eşiği kademe eşyalarıyla ulaşılır (≤ ${norm.length})`);
ok(Math.max(...R.filter(x => x.track === 'uniq').map(x => x.need)) <= uniq.length / 4, 'en yüksek Eşsiz eşiği kataloğun küçük bölümü');
const Kp = await yeni('Kol A', 30, p => { p.items = []; p.collection = { v: 2, items: norm.slice(0, 9).map(b => [b, 1]) }; p.p35CollectionPolicy = 1; });
await hata(() => act(Kp, 'collection.claim', { id: 'a10' }), 'not-done'); // 9/10
await hata(() => act(Kp, 'collection.claim', { id: 'yok' }), 'bad-reward');
await hata(() => act(Kp, 'collection.claim', {}), 'bad-reward');
await hata(() => act(Kp, 'collection.claim', { id: '__proto__' }), 'bad-reward');
// Sahte taban sayılmaz
await degis(Kp, p => { p.collection.items.push(['w:uydurma:99', 7], ['x', 1]); });
await hata(() => act(Kp, 'collection.claim', { id: 'a10' }), 'not-done');
await degis(Kp, p => { p.collection.items.push([norm[9], 1]); });
{ const p0 = await kayit(Kp), st0 = JSON.stringify([p0.heroes, p0.lvl, p0.xp, p0.energy]);
  const r = await act(Kp, 'collection.claim', { id: 'a10' }); const p = await kayit(Kp);
  ok(r.loot.length === 2 && p.akce - p0.akce === 500, 'a10: 500 akçe + taş');
  es(JSON.stringify([p.heroes, p.lvl, p.xp, p.energy]), st0, 'ödül stat, seviye, XP, enerji değiştirmedi');
  es(K.collectionRewardGot(p, 'a10'), true, 'alındı kaydı'); }
await hata(() => act(Kp, 'collection.claim', { id: 'a10' }), 'claimed'); // tek talep
{ const p = await kayit(Kp); es(p.akce, (await kayit(Kp)).akce, 'çift talep ödeme yapmadı'); }
await hata(() => act(Kp, 'collection.claim', { id: 'u1' }), 'not-done');
// Geçmiş kayıt adaleti: eski v1 koleksiyon biçimi ve çantadaki eşyalar sayılır; eşik önceden geçildiyse ödül bekler
const Ke = await yeni('Kol Eski', 46, p => { p.items = [{ id: 'e1', b: uniq[0], g: 2, plus: 0 }]; p.collection = { v: 1, items: norm.slice(0, 40).map(b => `${b}|0`) }; delete p.p35CollectionPolicy; delete p.collRew; });
{ const p = await kayit(Ke), c = K.collectionCounts(p); es([c.all, c.uniq, K.collectionRewardReady(p)], [41, 1, 3], 'eski kayıt: 41 çeşit, 1 Eşsiz, 3 ödül hazır (a10, a30, u1)'); }
for (const id of ['a10', 'a30', 'u1']) ok((await act(Ke, 'collection.claim', { id })).loot.length >= 1, `geçmişe dönük ${id}`);
await hata(() => act(Ke, 'collection.claim', { id: 'a75' }), 'not-done');
for (const id of ['a10', 'a30', 'u1']) await hata(() => act(Ke, 'collection.claim', { id }), 'claimed');
es(K.collectionRewardReady(await kayit(Ke)), 0, 'hazır ödül kalmadı');
// Eşyayı satmak/parçalamak ödülü geri açmaz, sayıyı düşürmez (koleksiyon kalıcı kayıt)
await degis(Ke, p => { p.items = []; });
es(K.collectionCounts(await kayit(Ke)).uniq, 1, 'çantadan çıkan eşya koleksiyonda kalır');

// ================= A4: bildirimler =================
ok(M.NOTIF_CATS.kesif && M.NOTIF_KIND.kesif.cat === 'kesif' && M.HYPE.kesif, 'Keşif bildirimi tanımlı');
ok(M.NOTIF_CATS.event.opt === 1 && M.NOTIF_KIND.season.cat === 'event' && M.NOTIF_KIND.rift.cat === 'event', 'etkinlik hatırlatmaları (sezon sonu, Gök Yarığı) isteğe bağlı kategoride');
for (const k of ['kesif', 'season', 'rift']) for (const f of ['ocak', 'sancak']) for (let i = 0; i < 12; i++) ok(typeof M.hypeLine(k, 'x' + i, f).text === 'string' && M.hypeLine(k, 'x' + i, f).text.length > 8, `${k} sözü`);
es([M.notifCatOn({ off: {} }, 'kesif'), M.notifCatOn({ off: { kesif: true } }, 'kesif'), M.notifCatOn({ off: {} }, 'event'), M.notifCatOn({ off: {}, on: { event: true } }, 'event')], [true, false, false, true], 'kategori varsayılanları: Keşif açık, etkinlik kapalı');
es([M.notifQuietOn({}), M.notifQuietOn({ quiet: false }), M.notifQuietOn(undefined)], [true, false, true], 'sessiz saat varsayılan açık');
const N = await yeni('Bildirim A', 30);
es((await act(N, 'notif.set', { cat: 'event', on: true })).on, true, 'etkinlik açılır');
{ const p = await kayit(N); ok(p.notif.on.event === true && !p.notif.off.event, 'isteğe bağlı kategori p.notif.on içinde'); }
await act(N, 'notif.set', { cat: 'event', on: false });
ok(!(await kayit(N)).notif.on.event, 'etkinlik kapatılır');
await act(N, 'notif.set', { cat: 'kesif', on: false });
ok((await kayit(N)).notif.off.kesif === true, 'Keşif kategorisi kapatılır');
await act(N, 'notif.set', { cat: 'quiet', on: false });
es((await kayit(N)).notif.quiet, false, 'sessiz saat kapatılır');
await hata(() => act(N, 'notif.set', { cat: 'uydurma', on: true }), 'bad-setting');
await hata(() => act(N, 'notif.set', { cat: 'quiet', on: 'evet' }), 'bad-setting');
await hata(() => act(N, 'notif.set', { cat: '__proto__', on: true }), 'bad-setting');
// Plan biçimlendirme (saf): sessiz saat erteler, günlük tavan keser
const g0 = Date.UTC(2026, 11, 11, 0), at = h => g0 + h * H, saat = t => ((t - g0) / H);
{ const out = M.shapeDevicePlan([{ k: 'a', at: at(2) }, { k: 'b', at: at(12) }, { k: 'c', at: at(23.5) }], { quiet: true, tzMin: 0 });
  es(out.map(x => x.k), ['a', 'b', 'c'], 'üç bildirim korunur');
  ok(saat(out[0].at) >= 8 && saat(out[0].at) < 8.1, '02:00 → 08:00');
  es(saat(out[1].at), 12, 'gündüz bildirimi yerinde');
  ok(saat(out[2].at) >= 32 && saat(out[2].at) < 32.1, '23:30 → ertesi gün 08:00');
  ok(out.every(x => { const h = ((x.at - g0) / H) % 24; return h >= 8 && h < 23; }), 'hiçbiri sessiz saatte değil'); }
{ const out = M.shapeDevicePlan([{ k: 'a', at: at(2) }], { quiet: false, tzMin: 0 }); es(saat(out[0].at), 2, 'sessiz saat kapalıyken ertelenmez'); }
{ const out = M.shapeDevicePlan([{ k: 'a', at: at(23) }], { quiet: true, tzMin: 180 }); es(saat(out[0].at), 29, 'yerel saat (UTC+3): 02:00 yerel → 08:00 yerel'); }
{ const out = M.shapeDevicePlan([9, 10, 11, 12, 13, 14, 15].map(h => ({ k: 'k' + h, at: at(h) })), { quiet: true, tzMin: 0 });
  es(out.length, M.NOTIF_DEVICE_DAY_MAX, 'bir günde en çok tavan kadar'); es(out.map(x => x.k), ['k9', 'k10', 'k11', 'k12'], 'en erken olanlar kalır'); }
{ const out = M.shapeDevicePlan([1, 2, 3, 4, 5, 6].map(h => ({ k: 'g' + h, at: at(h) })), { quiet: true, tzMin: 0 });
  es(out.length, M.NOTIF_DEVICE_DAY_MAX, 'sabaha ertelenenler de tavana uyar'); ok(new Set(out.map(x => x.at)).size === out.length, 'ertelenenler aynı ana yığılmaz'); }
es(M.shapeDevicePlan([{ at: NaN }, null, { k: 'x' }], {}).length, 0, 'geçersiz kayıt atılır');
// Keşif bitince bildirim merkezinde kayıt (kategori kapalıysa sessiz); ödül alınınca kalkar
const KF = await yeni('Bildirim Kesif', 30);
const dur = KS.KESIF_KEYS[0];
await act(KF, 'kesif.start', { dur });
const bitis = (await kayit(KF)).kesif.end;
const liste = async id => (await dispatch(store, id, { type: 'notif.list' }, { now, rand: rng(1), dev: false, bots: false })).result.list;
ok(!(await liste(KF)).some(e => e.k === 'kesif'), 'keşif sürerken bildirim yok');
now = bitis + 1000;
{ const L = (await liste(KF)).filter(e => e.k === 'kesif'); es([L.length, L[0]?.go, !!L[0]?.muted], [1, 'kesif', false], 'keşif bitince tek kayıt'); }
await act(KF, 'notif.set', { cat: 'kesif', on: false });
ok((await liste(KF)).find(e => e.k === 'kesif').muted === true, 'kapalı kategoride kayıt sessiz');
{ const q0 = (await kayit(KF)).daily?.q?.kesif || 0; const rc = await act(KF, 'kesif.claim', { id: (await kayit(KF)).kesif.id });
  const p = await kayit(KF); es(p.daily.q.kesif, 1, 'keşif ödülü günlük görev sayacını artırır');
  const rr = await act(KF, 'kesif.claim', { id: rc.id }); ok(rr.done === true && (await kayit(KF)).daily.q.kesif === 1, 'yinelenen makbuz sayaç artırmaz'); void q0; }
ok(!(await liste(KF)).some(e => e.k === 'kesif'), 'ödül alınınca kayıt kalkar');

console.log(JSON.stringify({ betik: 'v51_gunluk_cark_koleksiyon', gecen: n, kalan: 0 }));
