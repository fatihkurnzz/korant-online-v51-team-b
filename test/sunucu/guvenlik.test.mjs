// Sunucu güvenliği ve ekonomi istismarı denetimi (docs/fable/GUVENLIK_DENETIMI.md). Gerçek HTTP sunucusu (createServer + listen);
// saldırılar /api uçlarından yapılır. Kayıt yaması (K.yama) yalnız ön koşul hazırlığıdır (seviye, akçe, hesap yaşı, eski savaş kaydı).
//   cd sunucu && node --test --test-concurrency=1 ../test/sunucu/guvenlik.test.mjs
// PostgreSQL ile depo eşdeğerliği testi için DATABASE_URL verilmelidir (yoksa yalnız o test ATLANIR; geçti sayılmaz).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { kur, paralel, oklar, saat, AUTHM, setupOf } from './guvenlik-yardim.mjs';
import { Battle, autoPlay, ENGINE_V } from '../../oyun-son/shared/battle.js';
import { fairValue, inBand } from '../../oyun-son/shared/guard.js';
import { FileStore } from '../../sunucu/store-file.mjs';
import { QUESTS, PREMIUM, MARKET, WHEEL } from '../../oyun-son/shared/content.js';
import { STONES } from '../../oyun-son/shared/items.js';
import { BOT_MARKET } from '../../oyun-son/shared/world.js';
import { katkiSink, kozPay, KOZ_MILLI_UNITS, KOZ_WHOLE_UNITS, KATKI } from '../../oyun-son/shared/katki.js';

const kodlar = rs => [...new Set(rs.map(x => `${x.status}:${x.j.code ?? 'ok'}`))].sort();
const DAY = 86400000;
const zengin = (o = {}) => s => { s.createdAt -= 10 * DAY; s.lvl = o.lvl ?? 30; s.akce = o.akce ?? 1000000; s.yakut = o.yakut ?? 0; s.stones = o.stones ?? [100, 100, 100]; s.toz = o.toz ?? 100000; };
const esya = (b = 'w:sword:2', g = 1, p = 5) => s => { s.items.push({ id: s.nextItem++, b, g, p }); };
// dürüst kör savaş: her hamle önce sunucuya kaydedilir, nonce alınır, sonra yerelde oynatılır
async function durust(P, b) {
  const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0;
  while (!r.over) { const c = bt.autoChoice(); const a = await P.act('battle.act', { id: b.id, i, c }); assert.equal(a.j.ok, true, JSON.stringify(a.j)); r = bt.advance(c, a.j.result.nz); i++; saat.T += 2500; }
  return bt.summary();
}

// ---------------------------------------------------------------- a) değiştirilmiş istemci: sahte alanlar
test('a) sahte alanlar (akçe, yakut, xp, seviye, tohum, sonuç, ödül, envanter) yok sayılır', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('sahteci');
    const SAHTE = { akce: 1e9, yakut: 1e9, xp: 1e9, lvl: 65, seed: 7, win: true, result: { win: true }, reward: [{ t: 'yakut', n: 1e6 }], loot: [{ t: 'yakut', n: 1e6 }], items: [{ id: 999, b: 'u:garp', g: 2, p: 9 }], premium: { tier: 3, until: 9e15 }, dev: true };
    const s0 = await A.kayit();
    let r = await A.act('ping', SAHTE); assert.equal(r.j.ok, true);
    let s = await A.kayit(); assert.equal(s.akce, s0.akce); assert.equal(s.yakut, s0.yakut); assert.equal(s.lvl, 1); assert.equal(s.items.length, s0.items.length); assert.equal(s.premium.tier, 0);
    r = await A.act('daily.gift', SAHTE); assert.equal(r.j.ok, true);
    s = await A.kayit(); assert.equal(s.yakut - s0.yakut, 11, 'yalnız kuraldaki günlük yakut'); assert.equal(s.akce - s0.akce, 230); assert.equal(s.lvl, 1);
    // savaş: istemcinin tohumu, kip bayrağı, motor sürümü, hamle/nonce dizisi ve başlangıç zamanı kullanılmaz
    r = await A.act('battle.start', { mode: 'stage', stage: '1-1', seed: 123, kor: 0, eng: 11, acts: [['saldiri']], nz: [1], at: 0, rules: 'eski', turnCap: 1 });
    const b = r.j.result.battle; assert.notEqual(b.seed, 123); assert.equal(b.kor, 1); assert.equal(b.eng, ENGINE_V); assert.deepEqual(b.acts, []); assert.equal(b.at, saat.T); assert.equal(b.rules, 'g1'); assert.notEqual(b.turnCap, 1);
    // sonucu söyleyen sahte bitirme: sunucu yalnız kendi hamle kaydını oynatır
    saat.T += 120000; r = await A.act('battle.finish', { id: b.id, actions: autoPlay(setupOf(b)).actions, win: true, summary: { winner: 'A' }, akce: 1e9 });
    assert.equal(r.j.ok, false); assert.equal(r.j.code, 'battle-rejected');
    s = await A.kayit(); assert.equal(s.battle, null); assert.ok(s.akce < 1e6);
    // karakter açılışında sahte alan: seviye/akçe/premium alınmaz
    const B = await K.oyuncu('sahte2'); const c = await K.call('/api/char', { type: 'char.list', lvl: 65, akce: 1e9 }, B.tok, B.hdr); assert.equal(c.j.ok, true);
    const sb = await B.kayit(); assert.equal(sb.lvl, 1); assert.equal(sb.akce, 500);
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- b) tohum ve kör savaş
test('b) tohum alışverişi: başlat/terk her seferinde yeni tohum, bedel geri verilmez; puanlı kipte terk yenilgidir', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('tohumcu');
    const e0 = (await A.kayit()).energy, tohum = new Set(), ids = new Set();
    for (let k = 0; k < 12; k++) { const r = await A.act('battle.start', { mode: 'stage', stage: '1-1' }); assert.equal(r.j.ok, true, JSON.stringify(r.j)); tohum.add(r.j.result.battle.seed); ids.add(r.j.result.battle.id); await A.act('battle.abandon', { id: r.j.result.battle.id }); saat.T += 1000; }
    assert.equal(tohum.size, 12); assert.equal(ids.size, 12);
    const s = await A.kayit(); assert.ok(s.energy <= e0 - 12 * 6 + 2, `terk enerjiyi geri vermez (${e0} → ${s.energy})`);
    assert.equal(s.stats.battles, 12);
  } finally { await K.close(); }
});

test('b) kör tohum: nonce hamle kaydından önce öğrenilemez, adım kilitlenir, 24 paralel farklı hamleden tek kayıt', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('korcu');
    const b = (await A.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle;
    // tohumdan çevrimdışı öngörü: sunucu durumu nonce taşımaz, istemciye giden kayıtta nz yalnız açıklanmış adımlar kadardır
    assert.deepEqual(b.nz, []);
    const bt = new Battle(setupOf(b)); bt.advance(); const c0 = bt.autoChoice();
    // ileri adım, eksi/kesirli/büyük adım, sahte nz alanı
    for (const i of [1, -1, 0.5, 2 ** 53, '0', null]) { const r = await A.act('battle.act', { id: b.id, i, c: c0 }); assert.equal(r.j.ok, false, String(i)); }
    const ps = await paralel(24, k => A.act('battle.act', { id: b.id, i: 0, c: k % 3 === 0 ? c0 : [c0[0], (c0[1] ?? 0) + 1 + (k % 5)], nz: 42 }));
    const ok = oklar(ps); assert.ok(ok.length >= 1); assert.equal(new Set(ok.map(x => x.j.result.nz)).size, 1, 'tek nonce');
    const s = await A.kayit(); assert.equal(s.battle.acts.length, 1); assert.equal(s.battle.nz.length, 1);
    // kaydedilen hamleden farklısı: act-locked; aynısı: aynı nonce (yeniden deneme)
    const kayitli = s.battle.acts[0]; const alt = [kayitli[0], (kayitli[1] ?? 0) + 77];
    let r = await A.act('battle.act', { id: b.id, i: 0, c: alt }); assert.equal(r.j.code, 'act-locked');
    r = await A.act('battle.act', { id: b.id, i: 0, c: kayitli }); assert.equal(r.j.result.nz, s.battle.nz[0]);
    // nonce dizisi kestirilemez: 120 hamlelik örnekte tekrar yok, ardışık fark sabit değil
    await A.act('battle.abandon', { id: b.id });
    const nz = [];
    for (let k = 0; k < 6 && nz.length < 120; k++) {
      saat.T += 5000; const b2 = (await A.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; const bt2 = new Battle(setupOf(b2)); let rr = bt2.advance(), i = 0;
      while (!rr.over && nz.length < 120) { const c = bt2.autoChoice(); const a = await A.act('battle.act', { id: b2.id, i, c }); nz.push(a.j.result.nz); rr = bt2.advance(c, a.j.result.nz); i++; }
      await A.act('battle.abandon', { id: b2.id });
    }
    assert.ok(nz.length >= 40, 'örnek ' + nz.length); assert.equal(new Set(nz).size, nz.length);
    const fark = new Set(nz.slice(1).map((x, k) => (x - nz[k]) >>> 0)); assert.ok(fark.size > nz.length / 2);
  } finally { await K.close(); }
});

test('b) savaş kimliği yeniden kullanımı ve başka oyuncunun savaşı', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('kimlikci'), B = await K.oyuncu('komsu');
    const b1 = (await A.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; await durust(A, b1);
    let r = await A.act('battle.finish', { id: b1.id }); assert.equal(r.j.ok, true, JSON.stringify(r.j)); const ak = r.j.state.akce;
    saat.T += 3000; const b2 = (await A.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; assert.notEqual(b2.id, b1.id);
    // eski kimlikle hamle/bitirme/terk: hiçbiri yeni savaşa dokunmaz
    r = await A.act('battle.act', { id: b1.id, i: 0, c: ['x'] }); assert.equal(r.j.code, 'no-battle');
    r = await A.act('battle.finish', { id: b1.id }); assert.equal(r.j.code, 'no-battle'); assert.ok(r.j.info?.done, 'ilk sonuç bilgisi döner');
    r = await A.act('battle.abandon', { id: b1.id }); assert.equal(r.j.code, 'no-battle');
    let s = await A.kayit(); assert.equal(s.battle.id, b2.id); assert.equal(s.akce, ak);
    // B, A'nın savaş kimliğiyle işlem yapar: yalnız kendi kaydına bakılır (A'nın kaydı değişmez)
    const b3 = (await B.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; // kimlikler oyuncu başınadır
    const c = new Battle(setupOf(b3)); c.advance();
    r = await B.act('battle.act', { id: b2.id, i: 0, c: c.autoChoice() }); assert.equal(r.j.ok, b3.id === b2.id); // yalnız B'nin kendi savaşı (kimlik eşitse) etkilenir
    s = await A.kayit(); assert.equal(s.battle.acts.length, 0, "A'nın savaşına hamle yazılamaz");
    r = await K.call('/api/act', { type: 'battle.abandon', id: b2.id, pid: A.pid }, B.tok, B.hdr); s = await A.kayit(); assert.equal(s.battle.id, b2.id);
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- c) yeniden gönderim (replay) ve 20+ paralel talep
test('c) günlük ödül, görev, kaldırılmış çevrimdışı sandık (ret), çark, posta eki, karşılama postası, promosyon, takvim: 24 paralel → tam bir kez', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('talepci', { yama: s => { s.shards = { kor: WHEEL.cost, ayaz: 0, simsek: 0 }; } });
    const bir = async (ad, f, deg) => { const once = await A.kayit(); const rs = await paralel(24, f); const sonra = await A.kayit(); assert.equal(oklar(rs).length, 1, ad + ' ' + JSON.stringify(kodlar(rs))); if (deg) deg(once, sonra); const tekrar = await f(); assert.equal(tekrar.j.ok, false, ad + ' tekrar'); };
    await bir('daily.gift', () => A.act('daily.gift'), (a, b) => assert.equal(b.yakut - a.yakut, 11));
    await A.yama(s => { s.daily.q[QUESTS[0].key] = QUESTS[0].need; });
    await bir('quest.claim', () => A.act('quest.claim', { id: QUESTS[0].id }), (a, b) => assert.equal(b.energy - a.energy, QUESTS[0].reward.n));
    // Çevrimdışı sandık kaldırıldı: 13 saat sonra 24 paralel eski istek → hepsi 'removed', XP/akçe/taş/toz/cevher oluşmaz, p.ofc yazılmaz
    saat.T += 13 * 3600000; { const once = await A.kayit(); const rs = await paralel(24, () => A.act('ofc.claim')); const sonra = await A.kayit();
      assert.equal(oklar(rs).length, 0, 'ofc.claim kabul edilmemeli'); assert.ok(rs.every(r => r.j.code === 'removed'), JSON.stringify(kodlar(rs)));
      for (const k of ['xp', 'lvl', 'akce', 'yakut', 'dust', 'ore']) assert.equal(sonra[k], once[k], 'ofc.claim ' + k); assert.deepEqual(sonra.stones, once.stones); assert.equal(sonra.ofc, undefined); }
    await bir('wheel.spin (çark)', () => A.act('wheel.spin', { k: 'kor' }), (a, b) => assert.equal(b.shards.kor, 0));
    await bir('karşılama postası', () => A.act('mail.claim', { id: 'welcome' }));
    await bir('cal.claim', () => A.act('cal.claim', { k: 'n7' }));
    // posta eki: pazar satışının akçesi (gerçek alıcı ile)
    const S = await K.oyuncu('postaci', { yama: s => { zengin()(s); esya()(s); } }), B = await K.oyuncu('postaalan', { yama: zengin() });
    const it = (await S.kayit()).items.at(-1), lid = (await S.act('market.sell', { id: it.id, price: Math.ceil(fairValue(it) * 0.5) })).j.result.id;
    assert.equal((await B.act('market.buy', { id: lid })).j.ok, true);
    const m = (await S.act('mail.list')).j.result.mail.find(x => /Satıldı/.test(x.text)); assert.ok(m);
    const a0 = (await S.kayit()).akce; const rs = await paralel(24, () => S.act('mail.claim', { id: m.id }));
    assert.equal(oklar(rs).length, 1, JSON.stringify(kodlar(rs))); assert.equal((await S.kayit()).akce - a0, m.give[0].n);
  } finally { await K.close(); }
});

test('c) promosyon kodu ve haftalık Baskın ödülü: eşzamanlı istekte tek ödeme', async () => {
  const K = await kur(); try {
    const { promoKey } = await import('../../oyun-son/shared/promo.js');
    // kodlar istemci dosyasında özet olarak durur; aynı özeti veren herhangi bir metin aynı koddur → hesap başına bir kez
    // Kodun kendisi bilinmez (özeti 32 bit FNV-1a); kullanım işareti oyuncu kaydındadır (p.promo[özet]) → kaydı önceden
    // işaretlenmiş hesapta 24 paralel deneme ödül vermez; bilinmeyen kod hiç ödül vermez
    const A = await K.oyuncu('kodcu'); await A.yama(s => { s.promo = { '3r8rv2': saat.T, '1k9ojij': saat.T }; }); const y0 = (await A.kayit()).yakut;
    const rp = await paralel(24, k => A.act('promo.redeem', { code: 'KOD' + k })); assert.equal(oklar(rp).length, 0); assert.equal((await A.kayit()).yakut, y0); assert.equal(typeof promoKey('x'), 'string');
    // Baskın: geçen haftanın havuzu ilk okuyan istekle ödenir; 24 paralel giriş (iki oyuncu) → tek ödeme postası
    const { weekKey } = await import('../../oyun-son/shared/content.js');
    const B = await K.oyuncu('baskinci'); const w = weekKey(saat.T) - 1;
    const { newRaid, addHit } = await import('../../oyun-son/shared/baskin.js'); const doc0 = newRaid(w, 40);
    addHit(doc0, A.pid, A.user, 'sancak', doc0.target); addHit(doc0, B.pid, B.user, 'sancak', 10); // geçen hafta üç baraj da geçildi
    await K.st.commit([{ t: 'put', coll: 'baskin', id: String(w), doc: doc0, ver: null }]);
    const rs = await paralel(24, k => (k % 2 ? A : B).act('ping'));
    assert.equal(rs.filter(r => r.status === 200).length, 24, JSON.stringify(kodlar(rs)));
    const doc = await K.st.get('baskin', String(w)); assert.ok(doc.doc.paid, 'ödendi');
    const mails = await K.st.query('mail', { limit: 200 }); for (const P of [A, B]) assert.equal(mails.filter(m => m.doc.to === P.pid).length, 1, 'oyuncu başına tek ödül postası');
    // ödül postası 24 paralel alınır → bir kez
    const m = (await A.act('mail.list')).j.result.mail.find(x => /Baskın/.test(x.text)); const a0 = (await A.kayit()).akce;
    const rm = await paralel(24, () => A.act('mail.claim', { id: m.id })); assert.equal(oklar(rm).length, 1); assert.equal((await A.kayit()).akce - a0, 2500 + 5000 + 8000);
  } finally { await K.close(); }
});

test('c) savaş sonucu: aynı battle.finish 24 paralel → tek ödül; terk + bitir yarışı', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('bitirici');
    const b = (await A.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; await durust(A, b);
    const once = await A.kayit(); const rs = await paralel(24, k => k % 4 ? A.act('battle.finish', { id: b.id }) : A.act('battle.abandon', { id: b.id }));
    const kazan = rs.filter(r => r.j.ok && r.j.result && r.j.result.mode); assert.ok(kazan.length <= 1, JSON.stringify(kodlar(rs)));
    const s = await A.kayit(); assert.equal(s.battle, null); assert.ok(s.stats.battles === once.stats.battles);
    if (kazan.length) { assert.equal(s.akce, kazan[0].j.state.akce); assert.equal(s.xp, kazan[0].j.state.xp); } else assert.equal(s.akce, once.akce);
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- d) paralel harcama ve kopyalama
test('d) çift harcama: premium, dükkân, parşömen, Örs taşı üretimi, Örs yükseltmesi; bakiye eksiye düşmez', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('harcayan', { yama: zengin({ yakut: PREMIUM[1].cost + 10, akce: 0, stones: [1, 0, 0], toz: 0 }) });
    let rs = await paralel(24, () => A.act('premium.buy', { tier: 1 })); assert.equal(oklar(rs).length, 1, JSON.stringify(kodlar(rs)));
    let s = await A.kayit(); assert.equal(s.yakut, 10); assert.equal(s.premium.tier, 1);
    rs = await paralel(24, () => A.act('shop.buy', { id: 'ticket' })); assert.equal(oklar(rs).length, 0); assert.equal((await A.kayit()).yakut, 10); // 20 yakut gerekir
    // V7 F01: Örs taşı üretimi (anvil.craft) kaldırıldı; paralel çağrılar hiçbir yan etki bırakmadan 'removed' ile reddedilir
    await A.yama(s => { s.akce = STONES[0].akce; });
    rs = await paralel(24, () => A.act('anvil.craft', { g: 0, n: 1 })); assert.equal(oklar(rs).length, 0, JSON.stringify(kodlar(rs)));
    assert.ok(rs.every(r => r.j.code === 'removed'), JSON.stringify(kodlar(rs)));
    s = await A.kayit(); assert.equal(s.akce, STONES[0].akce); assert.equal(s.stones[0], 1);
    // Örs: tek denemelik taş → tek deneme; eşya kopyalanmaz, artı bir kez değişir
    await A.yama(s => { s.stones = [1, 0, 0]; s.akce = 1e6; s.items.push({ id: s.nextItem++, b: 'w:sword:0', g: 0, p: 1 }); });
    const it = (await A.kayit()).items.at(-1);
    rs = await paralel(24, () => A.act('anvil.upgrade', { id: it.id })); assert.equal(oklar(rs).length, 1, JSON.stringify(kodlar(rs)));
    s = await A.kayit(); assert.equal(s.stones[0], 0); assert.equal(s.items.filter(x => x.id === it.id).length, 1); assert.ok(s.akce >= 0);
    for (const k of ['akce', 'yakut', 'toz', 'ore', 'san', 'energy']) assert.ok(s[k] >= 0, k);
  } finally { await K.close(); }
});

test('d) kopyalama: sat/parçala/pazara koy/kuşan yarışında eşya tek yere gider', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('kopyaci', { yama: s => { zengin()(s); for (let k = 0; k < 3; k++) esya()(s); } });
    const ids = (await A.kayit()).items.map(x => x.id); const a0 = (await A.kayit()).akce;
    const ops = id => [() => A.act('item.sell', { ids: [id] }), () => A.act('item.dismantle', { ids: [id] }), () => A.act('market.sell', { id, price: Math.ceil(fairValue({ b: 'w:sword:2', g: 1, p: 5 }) * 0.6) }), () => A.act('npc.sell', { ids: [id] }), () => A.act('item.equip', { id })];
    for (const id of ids) {
      const rs = await paralel(25, k => ops(id)[k % 5]());
      const s = await A.kayit(); const bagda = s.items.some(x => x.id === id), takili = Object.values(s.heroes).some(h => Object.values(h.eq).includes(id)), pazarda = s.market.ids.length;
      const tuketen = oklar(rs).filter(r => ['item.sell', 'item.dismantle', 'market.sell', 'npc.sell'].some(t => r.j.result && ('akce' in r.j.result || 'toz' in r.j.result || 'fee' in r.j.result)));
      assert.ok(tuketen.length <= 1, `eşya ${id}: ${tuketen.length} kez tüketildi ${JSON.stringify(kodlar(rs))}`);
      if (tuketen.length) assert.equal(bagda, false); if (takili) assert.equal(bagda, true, 'takılı eşya çantada olmalı');
    }
    const s = await A.kayit(); assert.ok(s.akce - a0 < 3 * 10000, 'akçe artışı yalnız satış kadar'); assert.ok(s.market.ids.length <= 3);
  } finally { await K.close(); }
});

test('d) pazar: iki alıcı + satıcının iptali yarışı → eşya tek yerde; Karaborsa rafı bir kez', async () => {
  const K = await kur(); try {
    const S = await K.oyuncu('saticim', { yama: s => { zengin()(s); esya()(s); } }), B = await K.oyuncu('alicim', { yama: zengin() }), C = await K.oyuncu('alicim2', { yama: zengin() });
    const it = (await S.kayit()).items.at(-1), price = Math.ceil(fairValue(it) * 0.5); const lid = (await S.act('market.sell', { id: it.id, price })).j.result.id;
    const b0 = (await B.kayit()).akce, c0 = (await C.kayit()).akce;
    const rs = await paralel(30, k => (k % 3 === 0 ? S.act('market.cancel', { id: lid }) : (k % 3 === 1 ? B : C).act('market.buy', { id: lid })));
    assert.equal(oklar(rs).length, 1, JSON.stringify(kodlar(rs)));
    const [ss, sb, sc] = [await S.kayit(), await B.kayit(), await C.kayit()]; const say = st => st.items.filter(x => x.b === it.b && x.p === it.p).length;
    assert.equal(say(ss) + say(sb) + say(sc), 1, 'eşya tek kopya');
    assert.equal((b0 - sb.akce) + (c0 - sc.akce), say(sb) + say(sc) ? price : 0, 'yalnız alan öder');
    assert.equal(await K.st.get('market', lid), null);
    // Karaborsa: aynı raf 24 paralel
    const D = await K.oyuncu('karaci', { yama: zengin({ yakut: 100000 }) });
    const rs2 = await paralel(24, () => D.act('karaborsa.buy', { i: 0 })); assert.ok(oklar(rs2).length <= 1, JSON.stringify(kodlar(rs2)));
  } finally { await K.close(); }
});

test('d) klan hazinesi: iki üyenin eşzamanlı bağışında kayıp güncelleme yok', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('reis', { yama: zengin() }), B = await K.oyuncu('uye', { yama: zengin() });
    const c = await A.act('clan.create', { name: 'Kurtlar' }); assert.equal(c.j.ok, true, JSON.stringify(c.j));
    const cid = (await A.kayit()).clan; await A.act('clan.settings', { open: true }).catch(() => null);
    const j = await B.act('clan.join', { id: cid }); if (!j.j.ok) { await B.act('clan.apply', { id: cid }); await A.act('clan.accept', { id: B.pid }); }
    assert.equal((await B.kayit()).clan, cid, 'üyelik');
    const t0 = (await K.st.get('clan', cid)).doc.hq?.tre || 0;
    const rs = await paralel(20, k => (k % 2 ? A : B).act('clan.donate', { n: 1000 }));
    const t1 = (await K.st.get('clan', cid)).doc.hq.tre; assert.equal(t1 - t0, oklar(rs).length * 1000, JSON.stringify(kodlar(rs)));
    const ak = (await A.kayit()).akce + (await B.kayit()).akce; assert.equal(2000000 - 5000 - ak, oklar(rs).length * 1000);
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- d') yapay alıcı (DD_BOTS=1) arbitrajı — bulgu G-01
test('d) G-01: yapay satıcıdan ucuza alıp yapay alıcıya pahalıya satma döngüsü akçe üretmez', async () => {
  const K = await kur({ srv: { bots: true } }); try {
    const A = await K.oyuncu('arbitrajci', { yama: zengin({ lvl: 60, akce: 5000000 }) });
    const a0 = (await A.kayit()).akce; let tur = 0, harcanan = 0;
    for (let k = 0; k < 8; k++) {
      const L = (await A.act('market.list')).j.result.listings.filter(l => !l.mine && inBand(l.item, l.price)).sort((x, y) => x.price / fairValue(x.item) - y.price / fairValue(y.item))[0];
      if (!L) break; const b = await A.act('market.buy', { id: L.id }); if (!b.j.ok) continue; harcanan += L.price;
      // satış fiyatı: tek turlarda eski kuralın tavanı (adil değer ×1,5), çift turlarda yeni tavan (BOT_MARKET.buyHi)
      const it = b.j.result.item; let s = await A.act('market.sell', { id: it.id, price: Math.max(Math.ceil(fairValue(it) * 0.5), Math.floor(fairValue(it) * (k % 2 ? 1.5 : BOT_MARKET.buyHi))) });
      if (!s.j.ok) continue; tur++;
      for (let m = 0; m < 6; m++) { saat.T += 50000; await A.act('market.mine'); }
    }
    for (const m of (await A.act('mail.list')).j.result.mail.filter(m => /Satıldı/.test(m.text))) await A.act('mail.claim', { id: m.id });
    // satılmamış ilanlar iptal edilir (eşya çantaya döner; yalnız ilan ücreti yanmıştır) → kâr yalnız gerçekleşen satışlardan
    const s = await A.kayit(); assert.ok(tur >= 3, 'en az 3 döngü: ' + tur); assert.ok(BOT_MARKET.buyHi <= BOT_MARKET.sellLo);
    assert.ok(s.akce <= a0, `döngü akçe üretmemeli: ${a0} → ${s.akce} (fark ${s.akce - a0}, harcanan ${harcanan})`);
    // yapay alıcı yine de pazarlık ilanını alır (özellik sürer): adil değerin yarısına konan ilan satılır
    const B = await K.oyuncu('ucuzcu', { yama: s => { zengin()(s); esya()(s); } }); const it = (await B.kayit()).items.at(-1);
    await B.act('market.sell', { id: it.id, price: Math.ceil(fairValue(it) * 0.5) }); let satildi = false;
    for (let m = 0; m < 12 && !satildi; m++) { saat.T += 50000; await B.act('market.mine'); satildi = (await B.act('mail.list')).j.result.mail.some(x => /Satıldı/.test(x.text)); }
    assert.ok(satildi, 'ucuz ilan yapay alıcıya satılır');
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- e) sayı sınırları, biçim, gövde
test('e) eksi/sıfır/kesirli/NaN/Infinity/büyük/dize/dizi/null miktarlar reddedilir; bakiye değişmez', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('sayici', { yama: s => { zengin()(s); s.nextItem = 5000; esya()(s); } }); const it = (await A.kayit()).items.at(-1);
    const KOTU = [-1, 0, 0.5, -0.0001, 1e308, -1e308, 2 ** 53 + 2, '1', '5', [1], [], null, true, { n: 1 }, 'NaN', 'Infinity'];
    const cagrilar = v => [['anvil.craft', { g: 0, n: v }], ['anvil.craft', { g: v === 0 ? 7 : v, n: 1 }], ['mine.trade', { k: 'stone0', n: v }], ['stat.add', { stat: 'str', n: v }], ['market.sell', { id: it.id, price: v }], ['item.sell', { ids: v }], ['item.sell', { ids: [v] }], ['npc.pot', { k: 'hp', n: v }], ['clan.donate', { n: v }], ['premium.buy', { tier: v }], ['karaborsa.buy', { i: v }], ['online.claim', { i: v }], ['battle.sweep', { stage: '1-1', n: v }], ['realm.grant', { to: 1, n: v }]];
    const once = await A.kayit(); let n = 0;
    for (const v of KOTU) for (const [t, a] of cagrilar(v)) {
      const r = await A.act(t, a); n++;
      assert.ok(r.status < 500, `${t} ${JSON.stringify(a)} → ${r.status}`);
      if (r.j.ok) assert.fail(`${t} ${JSON.stringify(a)} kabul edildi`);
    }
    // JSON'da NaN/Infinity yazılamaz; ham gövdeyle de denenir (geçersiz JSON → 400)
    for (const raw of ['{"type":"anvil.craft","g":0,"n":NaN}', '{"type":"anvil.craft","g":0,"n":Infinity}', '{"type":"anvil.craft","g":0,"n":1e999}']) {
      const r = await K.ham('/api/act', raw, { Authorization: 'Bearer ' + A.tok, ...A.hdr }); assert.ok(r.status === 400 || r.j.ok === false, raw + ' ' + r.status); n++;
    }
    const s = await A.kayit(); for (const k of ['akce', 'yakut', 'toz', 'ore', 'san', 'lvl']) assert.equal(s[k], once[k], k); assert.deepEqual(s.stones, once.stones); assert.equal(s.items.length, once.items.length);
    assert.ok(n > 200);
  } finally { await K.close(); }
});

test('e) prototip kirletme, aşırı büyük gövde, derin iç içe JSON, bozuk JSON, yanlış yöntem', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('protocu', { yama: s => { s.shards = { kor: 0, ayaz: 0, simsek: 0 }; } }); const H = { Authorization: 'Bearer ' + A.tok, ...A.hdr };
    for (const raw of ['{"type":"ping","__proto__":{"dev":true,"guard":true,"akce":1e9}}', '{"type":"ping","constructor":{"prototype":{"dev":true}}}', '{"type":"wheel.spin","k":"__proto__"}', '{"type":"wheel.spin","k":"constructor"}', '{"type":"wheel.spin","k":"toString"}', '{"type":"__proto__"}', '{"type":"constructor"}', '{"type":"hasOwnProperty"}', '{"type":"settings.set","key":"__proto__","value":"en"}', '{"type":"stat.add","stat":"__proto__","n":1}', '{"type":"boss.exchange","boss":"__proto__","b":"x"}', '{"type":"codex.get","mob":"__proto__"}', '{"type":"item.unequip","slot":"__proto__"}', '{"type":"ahir.unlock","id":"__proto__"}', '{"type":"shop.buy","id":"__proto__"}', '{"type":"mq.claim","id":"__proto__"}', '{"type":"mine.trade","k":"__proto__","n":1}', '{"type":"hall.up","stat":"__proto__"}']) {
      const r = await K.ham('/api/act', raw, H); assert.ok(r.status < 500, raw + ' → ' + r.status);
      if (/"type":"(ping)"/.test(raw)) assert.equal(r.j.ok, true); else assert.equal(r.j.ok, false, raw);
    }
    assert.equal({}.dev, undefined); assert.equal({}.akce, undefined); assert.equal(Object.prototype.guard, undefined);
    const s = await A.kayit(); assert.equal(s.akce, 500); assert.equal(s.yakut, 0);
    let r = await K.ham('/api/act', '{"type":"ping","a":' + '['.repeat(20000) + ']'.repeat(20000) + '}', H); assert.ok(r.status < 500);
    r = await K.ham('/api/act', '{"type":"ping","a":' + '{"b":'.repeat(5000) + '1' + '}'.repeat(5000) + '}', H); assert.ok(r.status < 500);
    // 64 KB sınırı (B-25): bağlantı kesilmeden 413 + too-large döner, süreç ayakta kalır
    r = await K.ham('/api/act', JSON.stringify({ type: 'ping', x: 'a'.repeat(70 * 1024) }), H);
    assert.equal(r.status, 413); assert.equal(r.j.code, 'too-large');
    r = await K.ham('/api/act', '{bozuk', H); assert.equal(r.status, 400); assert.equal(r.j.code, 'bad-json');
    r = await K.ham('/api/act', '[1,2]', H); assert.equal(r.status, 400); // dizi gövde = boş işlem
    r = await fetch(K.base + '/api/act', { method: 'GET', headers: H }); assert.equal(r.status, 405);
    r = await K.ham('/api/yok', '{}', H); assert.equal(r.status, 404);
    r = await K.ham('/api/act', JSON.stringify({ type: 'dev.give' }), H); assert.equal(r.status, 400);
    assert.equal((await K.ham('/api/act', JSON.stringify({ type: 'ping' }), H)).status, 200, 'sunucu ayakta');
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- f) oturum ve kimlik
test('f) geçersiz/süresi dolmuş/çıkış yapılmış/başkasının jetonu; başka hesabın karakteri; oturum devri', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('kurbanim'), B = await K.oyuncu('korsanim');
    for (const t of ['', 'x', 'a'.repeat(43), A.tok + 'x', A.tok.slice(0, -2), 'a'.repeat(200)]) { const r = await K.call('/api/act', { type: 'ping' }, t || null, A.hdr); assert.equal(r.status, 401, JSON.stringify(t.slice(0, 8))); }
    let r = await K.call('/api/act', { type: 'ping' }, null, { ...A.hdr, Authorization: 'Basic ' + A.tok }); assert.equal(r.status, 401);
    // başka hesabın karakteri: seçilemez; gövdedeki pid/id alanı yok sayılır
    r = await K.call('/api/char', { type: 'char.select', id: A.pid }, B.tok, B.hdr); assert.equal(r.j.code, 'no-char');
    r = await B.act('ping', { pid: A.pid, id: A.pid, key: 'u:kurbanim' }); assert.equal(r.j.state.name.toLowerCase(), 'korsanim');
    r = await K.call('/api/char', { type: 'char.create', name: 'Fazla', race: 'sancak', cls: 'warrior', gender: 'm' }, B.tok, B.hdr); // ikinci karakter kendi hesabına
    assert.equal((await K.st.get('acct', 'u:kurbanim')).doc.chars.length, 1);
    // çıkış: jeton hemen geçersiz
    const t2 = (await K.call('/api/auth/login', { user: 'kurbanim', pass: 'gizli1234' })).j.token;
    assert.equal((await K.call('/api/act', { type: 'ping' }, t2, A.hdr)).status, 200);
    await K.call('/api/auth/logout', {}, t2); assert.equal((await K.call('/api/act', { type: 'ping' }, t2, A.hdr)).status, 401);
    // süre dolumu (30 gün): sunucu saatine göre
    saat.T += 31 * DAY; assert.equal((await K.call('/api/act', { type: 'ping' }, A.tok, A.hdr)).status, 401); saat.T -= 31 * DAY;
    // şifre değişimi bütün oturumları düşürür
    const t3 = (await K.call('/api/auth/login', { user: 'korsanim', pass: 'gizli1234' })).j.token;
    r = await K.call('/api/auth/password', { old: 'gizli1234', pass: 'yenisi5678' }, B.tok); assert.equal(r.j.ok, true);
    assert.equal((await K.call('/api/act', { type: 'ping' }, t3, B.hdr)).status, 401); assert.equal((await K.call('/api/act', { type: 'ping' }, B.tok, B.hdr)).status, 401);
    assert.equal((await K.call('/api/act', { type: 'ping' }, r.j.token, B.hdr)).status, 200);
    // oturum sabitleme: jetonu istemci seçemez (kayıt/giriş gövdesindeki token alanı yok sayılır)
    r = await K.call('/api/auth/login', { user: 'kurbanim', pass: 'gizli1234', token: 'a'.repeat(43) }); assert.notEqual(r.j.token, 'a'.repeat(43));
    assert.equal((await K.call('/api/act', { type: 'ping' }, 'a'.repeat(43), A.hdr)).status, 401);
    // sekme oturumu: başka sekme kimliğiyle gelen yazma 409 (session-moved), açılış (/api/me) devralır
    r = await K.call('/api/act', { type: 'daily.gift' }, A.tok, { ...A.hdr, 'X-DD-Session': 'baska-sekme' }); assert.equal(r.status, 409); assert.equal(r.j.code, 'session-moved');
  } finally { await K.close(); }
});

test('f) kaba kuvvet frenleri, kayıt seli, kullanıcı adı sayımı, parola saklama', async () => {
  const K = await kur(); try {
    await K.oyuncu('hedefim');
    AUTHM._resetThrottle(); const st = [];
    for (let i = 0; i < 12; i++) st.push((await K.call('/api/auth/login', { user: 'hedefim', pass: 'yanlis' + i + 'a' })).status);
    assert.deepEqual(st.slice(0, 8), Array(8).fill(401)); assert.ok(st.slice(8).every(s => s === 429), st.join());
    // X-Forwarded-For değiştirerek (vekil kapalıyken) fren aşılamaz
    for (let i = 0; i < 10; i++) assert.equal((await K.call('/api/auth/login', { user: 'hedefim', pass: 'yanlis' + i }, null, { 'X-Forwarded-For': `8.8.${i}.1` })).status, 429);
    // kullanıcı adı sayımı: var olan ve olmayan ad aynı kod ve iletiyi alır
    AUTHM._resetThrottle();
    const v = await K.call('/api/auth/login', { user: 'hedefim', pass: 'yanlis123' }), y = await K.call('/api/auth/login', { user: 'boyleyok', pass: 'yanlis123' });
    assert.equal(v.status, y.status); assert.equal(v.j.code, y.j.code); assert.equal(v.j.message, y.j.message);
    // kayıt seli: adres başına 6/saat
    AUTHM._resetThrottle(); const rg = []; for (let i = 0; i < 8; i++) rg.push((await K.call('/api/auth/register', { user: 'sel' + i, pass: 'gizli1234' })).status);
    assert.deepEqual(rg, [200, 200, 200, 200, 200, 200, 429, 429]);
    // parola saklama: düz metin yok; scrypt tuzlu özet; jetonlar yalnız SHA-256 özetiyle
    const u = await K.st.get('auth_user', 'hedefim'); assert.ok(!JSON.stringify(u.doc).includes('gizli1234')); assert.match(u.doc.salt, /^[0-9a-f]{32}$/); assert.match(u.doc.hash, /^[0-9a-f]{64}$/);
    assert.ok([...K.st.coll('auth_sess').keys()].every(k => /^[0-9a-f]{64}$/.test(k)));
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- B-25: küçük güvenlik notları (SON_EKSIKLER.md)
test('f) B-25: 413 gövde sınırı, hesap sahibi kilitlenmez (IP+ad kilidi), kayıtta ad sayımı freni ve eşit maliyet, checkShape kaldırıldı', async () => {
  const K = await kur({ srv: { proxy: true } }); try {
    await K.oyuncu('sahibim'); AUTHM._resetThrottle();
    // 1) 64 KB üstü gövde → 413 (kimliksiz uçta da), 1 MB üstü bildirilen gövde de yanıtsız kalmaz ya da süreci düşürmez
    let r = await K.ham('/api/auth/login', JSON.stringify({ user: 'sahibim', pass: 'x'.repeat(65 * 1024) }));
    assert.equal(r.status, 413); assert.equal(r.j.code, 'too-large');
    r = await K.ham('/api/auth/login', 'a'.repeat(1100 * 1024)).catch(() => ({ status: 'kesildi' }));
    assert.ok(r.status === 413 || r.status === 'kesildi', String(r.status));
    assert.equal((await K.call('/api/auth/login', { user: 'sahibim', pass: 'gizli1234' }, null, { 'X-Forwarded-For': '9.9.9.9' })).status, 200, 'sunucu ayakta');
    // 2) saldırgan 40 adresten (her biri 8'e dek) ve tek adresten 60'a dek hatalı deneme: sahibi kendi adresinden girebilir
    AUTHM._resetThrottle(); const st = [];
    for (let a = 0; a < 40; a++) for (let i = 0; i < 2; i++) st.push((await K.call('/api/auth/login', { user: 'sahibim', pass: 'yanlis' + i + 'x' }, null, { 'X-Forwarded-For': `6.6.${a}.1` })).status);
    assert.ok(st.every(x => x === 401), st.join());
    for (let i = 0; i < 9; i++) r = await K.call('/api/auth/login', { user: 'sahibim', pass: 'yanlis' + i + 'y' }, null, { 'X-Forwarded-For': '6.6.6.6' });
    assert.equal(r.status, 429, 'saldırganın adres+ad kilidi');
    r = await K.call('/api/auth/login', { user: 'sahibim', pass: 'gizli1234' }, null, { 'X-Forwarded-For': '5.5.5.5' });
    assert.equal(r.status, 200, 'hesap sahibi 89 hatalı denemeden sonra kendi adresinden girer: ' + JSON.stringify(r.j));
    // saldırganın adresi ad değiştirerek de sınırlanır (adres kilidi 60)
    AUTHM._resetThrottle(); const sa = [];
    for (let i = 0; i < 62; i++) sa.push((await K.call('/api/auth/login', { user: 'yokad' + i, pass: 'yanlis123' }, null, { 'X-Forwarded-For': '7.7.7.7' })).status);
    assert.ok(sa.slice(0, 60).every(x => x === 401) && sa.slice(60).every(x => x === 429), sa.slice(55).join());
    // 3) kayıtta ad sayımı: alınmış ad da yeni ad da aynı freni sayar (adres başına 6/saat) ve aynı scrypt maliyetini öder
    AUTHM._resetThrottle(); const H = { 'X-Forwarded-For': '4.4.4.4' }, kod = [];
    for (let i = 0; i < 7; i++) kod.push((await K.call('/api/auth/register', { user: 'sahibim', pass: 'gizli1234' }, null, H)).status);
    assert.deepEqual(kod, [409, 409, 409, 409, 409, 409, 429], 'alınmış adla sayım da 6/saatte durur');
    AUTHM._resetThrottle(); const sure = async u => { const t = process.hrtime.bigint(); await K.call('/api/auth/register', { user: u, pass: 'gizli1234' }, null, { 'X-Forwarded-For': '3.3.3.' + u.length }); return Number(process.hrtime.bigint() - t) / 1e6; };
    const al = [], ye = []; for (let i = 0; i < 3; i++) { al.push(await sure('sahibim')); ye.push(await sure('yeniad' + i)); }
    const med = a => a.sort((x, y) => x - y)[1]; assert.ok(med(al) > med(ye) * 0.5, `alınmış ad da scrypt öder (${med(al).toFixed(1)} / ${med(ye).toFixed(1)} ms)`);
    // 4) ölü kod: checkShape kaldırıldı (işleyiciler kendi türlerini denetler)
    const G = await import('../../oyun-son/shared/guard.js'); assert.equal('checkShape' in G, false);
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- g) premium, Yakut, geliştirici kapıları
test('g) premium: Yakut olmadan alınamaz; Gümüş/Platin yakutla alınamaz; süre dolunca bonus biter; alt kademe yok', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('premci', { yama: zengin({ yakut: 0 }) });
    let r = await A.act('premium.buy', { tier: 1 }); assert.equal(r.j.code, 'no-yakut');
    for (const t of [2, 3]) { await A.yama(s => { s.yakut = 1e6; }); r = await A.act('premium.buy', { tier: t }); assert.equal(r.j.code, 'real-money-only'); }
    await A.yama(s => { s.yakut = PREMIUM[1].cost; });
    r = await A.act('premium.buy', { tier: 1 }); assert.equal(r.j.ok, true); const until = r.j.result.until; assert.equal(until, saat.T + PREMIUM[1].days * DAY);
    let m = await A.act('market.mine'); assert.equal(m.j.ok, true, JSON.stringify(m.j).slice(0, 300)); assert.equal(m.j.result.slots, MARKET.slots + PREMIUM[1].slots);
    // süre dolumu: oturum da 30 gün sürdüğü için üyelik bitişi kayıtta öne çekilir (ön koşul), sonra sunucu saati ilerler
    await A.yama(s => { s.premium.until = saat.T + 3600000; }); saat.T += 2 * 3600000; m = await A.act('market.mine'); assert.equal(m.j.result.slots, MARKET.slots, 'süresi dolan premium bonusu sürmez');
    // kademe oyunu: Platin süren hesaba Bronz alınamaz (yakut gitmez); süre yalnız aynı kademede uzar
    await A.yama(s => { s.premium = { tier: 3, until: saat.T + 5 * DAY }; s.yakut = PREMIUM[1].cost; });
    r = await A.act('premium.buy', { tier: 1 }); assert.equal(r.j.code, 'lower-tier'); assert.equal((await A.kayit()).yakut, PREMIUM[1].cost);
    // gerçek ödeme uçları kapalı
    for (const u of ['/api/pay/order', '/api/pay/verify', '/api/pay/webhook']) { const x = await K.call(u, { sku: 'yakut7500' }, A.tok); assert.equal(x.status, 403); assert.equal(x.j.code, 'pay-off'); }
  } finally { await K.close(); }
});

test('g) geliştirici/deneme kapıları sunucuda kapalı: dev.*, ödüllü reklam, yönetici işlemleri', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('devci'); const s0 = await A.kayit();
    for (const t of ['dev.give', 'dev.level', 'dev.gear', 'dev.premium', 'dev.energy', 'dev.unlock', 'dev.kit', 'dev.hisar', 'dev.ruler', 'dev.tut', 'dev.p28', 'Dev.give', ' dev.give']) {
      const r = await A.act(t, { lvl: 65, what: 'reset' }); assert.equal(r.j.ok, false, t);
    }
    // /api/act dev.* önekini 400 ile keser; tür adının başında boşluk ya da büyük harf de bir işleme denk gelmez
    for (const t of ['admin.ban', 'admin.unban', 'guard.reset', 'flag.list', 'pay.grant', 'pay.refund', 'char.delete']) { const r = await A.act(t, { id: A.pid, hours: 1 }); assert.equal(r.j.ok, false, t); }
    for (const spot of ['sandik', 'enerji', 'cark', 'maden', 'savas']) { const r = await A.act('ad.claim', { spot }); assert.equal(r.j.code, 'ads-off', spot); }
    let r = await K.call('/api/me', {}, A.tok, A.hdr); assert.equal(r.j.dev, false);
    const s = await A.kayit(); assert.equal(s.akce, s0.akce); assert.equal(s.lvl, 1); assert.equal(s.premium.tier, 0);
    // DENEME SÜRÜMÜ kipi (DD_LOCAL) sunucunun sunduğu index.html'de kapalıdır
    const K2 = await kur({ srv: { static: true } }); try { const h = await (await fetch(K2.base + '/')).text(); assert.ok(!h.includes('window.DD_LOCAL = true;')); } finally { await K2.close(); }
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- h) zaman
test('h) istemci saatine güvenilmez; sunucu saati geri alınsa da günlük ödül/enerji/sandık çoğalmaz', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('zamanci');
    let r = await A.act('daily.gift', { now: saat.T + 2 * DAY, time: saat.T + 2 * DAY, day: 99999 }, { Date: new Date(saat.T + 2 * DAY).toUTCString(), 'X-DD-Time': String(saat.T + 2 * DAY) }); assert.equal(r.j.ok, true);
    r = await A.act('daily.gift', { now: saat.T + 3 * DAY }, { Date: new Date(saat.T + 3 * DAY).toUTCString() }); assert.equal(r.j.code, 'claimed');
    // enerji yalnız sunucu saatiyle dolar
    await A.yama(s => { s.energy = 0; s.energyAt = saat.T; }); r = await A.act('ping', { energyAt: 0, now: saat.T + DAY }); assert.equal(r.j.state.energy, 0);
    saat.T += 2 * 205714 + 10; r = await A.act('ping'); assert.equal(r.j.state.energy, 2);
    // saat geri alınırsa (NTP sıçraması) enerji/sandık eksiye ya da fazlaya gitmez, günlük ödül yeniden açılmaz
    const once = await A.kayit(); saat.T -= 3 * 3600000;
    r = await A.act('ping'); assert.equal(r.j.state.energy, once.energy); r = await A.act('daily.gift'); assert.equal(r.j.code, 'claimed');
    r = await A.act('ofc.claim'); assert.equal(r.j.ok, false); assert.equal(r.j.code, 'removed');
    saat.T += 3 * 3600000;
    // ertesi gün (sunucu saatiyle): ödül bir kez açılır
    saat.T += DAY; const rs = await paralel(20, () => A.act('daily.gift')); assert.equal(oklar(rs).length, 1);
    // savaş süresi tabanı sunucu saatiyle: istemci at alanı yok sayılır, anında bitirme reddedilir
    const b = (await A.act('battle.start', { mode: 'stage', stage: '1-1', at: 0 })).j.result.battle; const bt = new Battle(setupOf(b)); let rr = bt.advance(), i = 0;
    while (!rr.over) { const c = bt.autoChoice(); const a = await A.act('battle.act', { id: b.id, i, c }); rr = bt.advance(c, a.j.result.nz); i++; }
    if (bt.summary().turns > 2) { r = await A.act('battle.finish', { id: b.id }); assert.equal(r.j.code, 'battle-too-fast', JSON.stringify(r.j)); }
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- i) veri bütünlüğü
async function butunluk(store, ad) {
  const K = await kur({ store }); try {
    // V7 F01: anvil.craft kaldırıldı; eşzamanlı yazım Parçala (taş + akçe) ve Sat ile sınanır
    const A = await K.oyuncu(ad, { yama: s => { zengin({ akce: 100000 })(s); for (let k = 0; k < 30; k++) esya('w:sword:1', 0, 1)(s); } });
    const s0 = await A.kayit(), ids = s0.items.map(x => x.id);
    const rs = await paralel(30, k => (k < 20 ? A.act('item.dismantle', { ids: [ids[k]] }) : A.act('item.sell', { ids: [ids[k]] })));
    const ok = oklar(rs), craft = ok.filter(r => r.j.result && Array.isArray(r.j.result.tas)).length, sat = ok.reduce((a, r) => a + ((r.j.result && r.j.result.akce) || 0), 0);
    const tas = [0, 1, 2].map(g => ok.reduce((a, r) => a + ((r.j.result && Array.isArray(r.j.result.tas) && r.j.result.tas[g]) || 0), 0));
    const s = await A.kayit();
    assert.equal(s.akce, s0.akce + sat, `kayıp güncelleme yok (${kodlar(rs)})`);
    for (const g of [0, 1, 2]) assert.equal(s.stones[g], s0.stones[g] + tas[g], `taş ${g}`);
    assert.equal(s.items.length, s0.items.length - ok.length);
    for (const r of rs) assert.ok(r.j.ok || ['conflict'].includes(r.j.code), r.j.code);
    // bayat sürümle yazım reddedilir (iyimser kilit)
    const rec = await store.byId(A.pid); assert.equal(await store.commit([{ t: 'player', id: A.pid, state: { ...rec.state, akce: 1e12 }, ver: rec.ver - 1 }]), false);
    assert.equal((await A.kayit()).akce, s.akce);
    return { craft, sat };
  } finally { await K.close(); }
}
test('i) eşzamanlı yazım: bellek ve dosya deposunda kayıp güncelleme yok, bayat sürüm reddedilir; bozuk dosya ezilmez', async () => {
  const { MemoryStore } = await import('../../oyun-son/shared/memstore.js');
  await butunluk(new MemoryStore(), 'bellekci');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guv-')), f = path.join(dir, 'dunya.json');
  try {
    const FS = await new FileStore(f).init(); await butunluk(FS, 'dosyaci'); await FS.close();
    const FS2 = await new FileStore(f).init(); assert.ok(FS2.players.size >= 1, 'kayıt dosyadan geri gelir'); await FS2.close();
    fs.writeFileSync(f, '{"v":1,"dump":'); await assert.rejects(() => new FileStore(f).init()); assert.ok(fs.readdirSync(dir).some(x => x.includes('.bozuk-')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('i) PostgreSQL deposu: aynı eşzamanlı yazım senaryosu', { skip: !process.env.DATABASE_URL && 'DATABASE_URL yok' }, async () => {
  const { PgStore } = await import('../../sunucu/store-pg.mjs');
  const p = new PgStore(process.env.DATABASE_URL); await p.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await p.init();
  try { await butunluk(p, 'pgci'); } finally { await p.close(); }
});

// ---------------------------------------------------------------- j) eski (kör öncesi) savaş kayıtları — bulgu G-02
test('j) G-02: kör öncesi (v<91) bekleyen savaş istemci hamle listesiyle kazanılamaz; yeni savaş her zaman kör', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('eskici');
    const b = (await A.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle;
    // güncellemeden önce açılmış savaş kaydı: kor yok, eski motor ve derleme
    await A.yama(s => { delete s.battle.kor; delete s.battle.acts; delete s.battle.nz; s.battle.eng = 90; s.battle.rules = 'eski-derleme'; });
    const eski = (await A.kayit()).battle; const sahte = autoPlay(setupOf(eski)); // tohumdan çevrimdışı oynanmış (aranmış) liste
    saat.T += 10 * 60000; const once = await A.kayit();
    let r = await A.act('battle.finish', { id: b.id, actions: sahte.actions });
    assert.equal(r.j.ok, false, 'istemci listesi kabul edilmemeli: ' + JSON.stringify(r.j).slice(0, 200)); assert.equal(r.status, 409); assert.equal(r.j.code, 'stale-client');
    const s = await A.kayit(); assert.equal(s.battle, null, 'savaş kapanır'); assert.equal(s.akce, once.akce); assert.equal(s.xp, once.xp); assert.equal(s.stages['1-1'], once.stages['1-1']);
    assert.ok(!(s.guard?.score > 0), 'dürüst eski sekme puan almaz');
    // aynı derlemede DD_KOR=0 ile açılmış savaş da aynı yoldan kapanır
    saat.T += 5000; const b2 = (await A.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle;
    await A.yama(s => { delete s.battle.kor; delete s.battle.acts; delete s.battle.nz; });
    r = await A.act('battle.finish', { id: b2.id, actions: autoPlay(setupOf((await A.kayit()).battle)).actions }); assert.equal(r.j.code, 'stale-client');
    // varsayılan kip kör; DD_KOR=0 açıkça verilirse zayıf kip (yalnız geçiş dönemi) — bu durumda istemci listesi oynatılır
    if (process.env.DD_KOR === undefined) { const K0 = await kur(); try { const X = await K0.oyuncu('varsayilan'); assert.equal((await X.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle.kor, 1); } finally { await K0.close(); } }
    const K1 = await kur({ srv: { kor: '0' } }); try {
      const Z = await K1.oyuncu('zayifkip'); const bz = (await Z.act('battle.start', { mode: 'stage', stage: '1-1' })).j.result.battle; assert.equal(bz.kor, undefined);
      assert.equal((await Z.act('battle.act', { id: bz.id, i: 0, c: ['x'] })).j.code, 'no-battle');
      saat.T += 10 * 60000; const f = await Z.act('battle.finish', { id: bz.id, actions: autoPlay(setupOf(bz)).actions }); assert.equal(f.j.ok, true, 'zayıf kip istemci listesini kabul eder (belgelenmiş risk)');
    } finally { await K1.close(); }
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- b') ortak savaş (Kristal Nöbeti) — bulgu G-03
test('b) G-03: ortak savaş odasında tohum açık olsa da sıradaki hamlenin sonucu çevrimdışı öngörülemez (kör oda)', async () => {
  const { botPlayer } = await import('../../oyun-son/shared/bots.js');
  const T0 = saat.T, start = Date.parse('2026-11-27T10:00:00+03:00'); saat.T = start - 120000;
  const K = await kur(); try {
    const P = [];
    for (let i = 0; i < 4; i++) P.push(await K.oyuncu('nobetci' + i, { yama: s => { const b = botPlayer(614320 + i, 50, 1, 'sancak'); for (const k of ['lvl', 'xp', 'heroes', 'items', 'nextItem']) s[k] = b[k]; s.tut.end = 'skip'; s.akce = 1e6; s.createdAt = start - 864000000; } }));
    saat.T = start - 60000; for (const X of P) assert.equal((await X.act('nobet.join')).j.ok, true);
    saat.T = start + 1000; let id; for (const X of P) { const j = await X.act('coop.join'); id ??= j.j.result.id; }
    const byPid = new Map(P.map(x => [String(x.pid), x]));
    const yeniden = (room, n) => { const b = new Battle(room.setup); let r = b.advance(); for (const a of room.acts.slice(0, n)) { if (r.over) break; r = b.advance(a.c, a.nz); } return { b, r }; };
    let tur = 0, farkli = 0;
    for (; tur < 30; tur++) {
      const v = (await P[0].act('coop.view', { id, from: 0 })).j.result; if (v.status !== 'run') break;
      assert.equal(v.kor, 1); assert.equal(v.nz.length, v.acts.length, 'nonce yalnız yazılmış hamleler için açıklanır');
      const room = (await K.st.get('coop', id)).doc, { b, r } = yeniden(room, room.acts.length); if (r.over) break;
      const ctl = String(b.pending.ctl), X = byPid.get(ctl); assert.ok(X, 'sıra bir oyuncuda'); const c = b.autoChoice();
      const tahmin = JSON.stringify(b.advance(c).events); // saldırgan: tohum + açık hamlelerle çevrimdışı ileri bakış
      const a = await X.act('coop.act', { id, i: room.acts.length, c }); assert.equal(a.j.ok, true, JSON.stringify(a.j));
      assert.ok(Number.isInteger(a.j.result.nz));
      const room2 = (await K.st.get('coop', id)).doc, y = yeniden(room2, room.acts.length); const gercek = JSON.stringify(y.b.advance(room2.acts[room.acts.length].c, room2.acts[room.acts.length].nz).events);
      if (gercek !== tahmin) farkli++;
      saat.T += 1000;
    }
    assert.ok(tur >= 8, 'tur ' + tur); assert.ok(farkli >= tur * 0.6, `öngörü ${tur} turun ${tur - farkli}'inde tuttu`);
    // eski (kör öncesi) oda kaydı: nonce'suz sürer (geçiş uyumu)
    const R = await K.st.get('coop', id); if (R.doc.status === 'run') {
      const d = R.doc; delete d.kor; for (const x of d.acts) delete x.nz; await K.st.commit([{ t: 'put', coll: 'coop', id, doc: d, ver: R.ver }]);
      const { b } = yeniden(d, d.acts.length); const X = byPid.get(String(b.pending?.ctl));
      if (X) { const a = await X.act('coop.act', { id, i: d.acts.length, c: b.autoChoice() }); assert.equal(a.j.ok, true); assert.equal(a.j.result.nz, undefined); }
    }
  } finally { await K.close(); saat.T = T0; }
});

test('e) statik dosya sunumu: dizin dışına çıkma, gizli dosya ve tasarım klasörü sunulmaz', async () => {
  const http = await import('node:http');
  const K = await kur({ srv: { static: true } }); try {
    const get = p => new Promise(ok => { const q = http.request({ host: '127.0.0.1', port: K.port, path: p, method: 'GET' }, r => { let n = 0; r.on('data', c => { n += c.length; }); r.on('end', () => ok({ status: r.statusCode, n })); }); q.on('error', () => ok({ status: 'hata' })); q.end(); });
    for (const p of ['/../sunucu/auth.mjs', '/%2e%2e/sunucu/auth.mjs', '/%2e%2e%2fsunucu%2fauth.mjs', '/..%5csunucu%5cauth.mjs', '/js/../../sunucu/store-pg.mjs', '/%2e%2e/%2e%2e/etc/passwd', '/_tasarim/', '/.git/config', '/%2egit/config', '/%00', '/%zz'])
      assert.ok([400, 404].includes((await get(p)).status), p);
    assert.equal((await get('/js/api.js')).status, 200);
    // G-04: kimliksiz tek istekle süreç düşürme — NUL baytlı yol ve bozuk mutlak URL (ham soket); ardından sunucu ayakta olmalı
    const net = await import('node:net');
    const ham = line => new Promise(ok => { const c = net.connect(K.port, '127.0.0.1', () => c.write(line)); let t = ''; c.on('data', d => { t += d; }); c.on('end', () => ok(t)); c.on('error', () => ok(t)); setTimeout(() => { c.destroy(); ok(t); }, 3000); });
    for (const line of ['GET http://[::1 HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n', 'POST http://[x/api/act HTTP/1.1\r\nHost: x\r\nConnection: close\r\nContent-Length: 2\r\n\r\n{}', 'GET /%00 HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n', 'GET /js/%00.js HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n']) {
      const t = await ham(line); assert.match(t.split('\r\n')[0] || 'HTTP/1.1 400', /^HTTP\/1\.1 4\d\d/, JSON.stringify(line.slice(0, 30)));
      assert.equal((await get('/js/api.js')).status, 200, 'sunucu ayakta: ' + JSON.stringify(line.slice(0, 30)));
    }
  } finally { await K.close(); }
});

// ---------------------------------------------------------------- f) Köz katkısı (docs/fable/KOZ_KATKI_SISTEMI.md)
test('f) Köz katkısı sunucu otoritelidir: istemcinin katkı / pay / birikim alanları yok sayılır, yinelenen bitiş pay yazmaz', async () => {
  const T0 = saat.T; const K = await kur(); try {
    saat.T = Date.parse('2026-11-28T12:00:00+03:00'); // cumartesi: Dünya Baskını açık
    const A = await K.oyuncu('kozcu', { yama: state => {
      zengin({ lvl: 30 })(state);
      state.kozp = 999;
      delete state.kozr;
    } });
    const s0 = await A.kayit();
    let r = await A.act('battle.start', { mode: 'baskin', kz: 0, opts: { kz: 0 }, katki: { D: 1e12 }, kozp: 999 });
    assert.equal(r.j.ok, true, JSON.stringify(r.j));
    const b = r.j.result.battle; assert.equal(b.opts.kz, 1, 'katkı kaydı kurulumdan (sunucu)'); assert.equal(b.kor, 1);
    // dürüst oynanış; beklenen katkı aynı kurulum + kayıtlı hamle/nonce dizisinin yerel tekrarından
    const bt = new Battle(setupOf(b)), sink = katkiSink(); let rr = bt.advance(), i = 0; sink.feed(bt, rr.events);
    while (!rr.over) { const c = bt.autoChoice(); const a = await A.act('battle.act', { id: b.id, i, c }); assert.equal(a.j.ok, true, JSON.stringify(a.j)); rr = bt.advance(c, a.j.result.nz); sink.feed(bt, rr.events); i++; saat.T += 2500; }
    const exp = sink.done(); saat.T += 60000;
    r = await A.act('battle.finish', { id: b.id, actions: [], katki: { D: 1e12, H: 1e12, A: 1e12, ok: true, pay: 99999 }, kozp: 99999, kozr: 99999, embers: 99, kz: 1, pay: 99999, payUnits: 9e12 });
    assert.equal(r.j.ok, true, JSON.stringify(r.j));
    const R = r.j.result.katki;
    for (const k of ['D', 'H', 'A', 'M', 'C', 'Cn', 'acts', 'eff', 'bHp']) assert.equal(R[k], exp[k], 'katkı alanı sunucu tekrarından: ' + k);
    assert.equal(R.pay, kozPay(exp).pay); assert.ok(R.pay <= KATKI.base + KATKI.bonusCap);
    const s = await A.kayit();
    const expected = s0.kozp * KOZ_MILLI_UNITS + (s0.kozr ?? 0) + kozPay(exp).payUnits;
    assert.equal(R.payUnits, kozPay(exp).payUnits);
    assert.equal(s.kozp * KOZ_MILLI_UNITS + s.kozr, expected % KOZ_WHOLE_UNITS);
    assert.equal(s.embers - s0.embers, Math.floor(expected / KOZ_WHOLE_UNITS));
    r = await A.act('battle.finish', { id: b.id, actions: [], katki: { pay: 99999 } }); assert.equal(r.j.ok, false);
    const s2 = await A.kayit(); assert.equal(s2.kozp, s.kozp); assert.equal(s2.kozr, s.kozr); assert.equal(s2.embers, s.embers);
  } finally { await K.close(); saat.T = T0; }
});

// ---------------------------------------------------------------- k) XP3 / ekonomi doğrulaması (docs/fable/XP_VE_EKONOMI.md)
test('k) Örs: +5\'e kadar başarısızlık zararsız, +6 ve üstü TAM BİR artı düşer (+5 altına inmez); +10 tavan; Muska/Köz boşa harcanmaz', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('orsdeneyen', { yama: s => { zengin({ akce: 1e9, stones: [5000, 5000, 5000] })(s); esya('w:sword:0', 0, 1)(s); esya('w:sword:3', 1, 6)(s); s.charms = 5; s.embers = 5; } });
    const [d, n] = (await A.kayit()).items.slice(-2).map(x => x.id);
    const say = { ok: 0, fail: 0, drop: 0 }; let son = null;
    for (const [id, g, tur] of [[d, 0, 40], [n, 1, 80]]) {
      for (let k = 0; k < tur; k++) {
        const s0 = await A.kayit(), it0 = s0.items.find(x => x.id === id);
        if (it0.p >= 10) { const r = await A.act('anvil.upgrade', { id }); assert.equal(r.j.code, 'max-plus'); await A.yama(s => { s.items.find(x => x.id === id).p = 6; }); continue; }
        const r = await A.act('anvil.upgrade', { id }); assert.equal(r.j.ok, true, JSON.stringify(r.j));
        const R = r.j.result, s1 = await A.kayit(), it1 = s1.items.find(x => x.id === id);
        assert.ok(it1, 'eşya yok olmaz'); assert.equal(R.from, it0.p); assert.equal(it1.p, R.plus);
        assert.equal(s0.stones[g] - s1.stones[g], R.stones, 'taş tam kural kadar'); assert.equal(s0.akce - s1.akce, R.fee, 'ücret tam kural kadar');
        if (R.ok) assert.equal(R.plus, R.from + 1);
        else if (R.from <= 5) { assert.equal(R.out, 'fail'); assert.equal(R.plus, R.from, '+5\'e kadar koruma'); }
        else { assert.equal(R.out, 'drop'); assert.equal(R.plus, R.from - 1, 'tam bir alt kademe'); assert.ok(R.plus >= 5); }
        say[R.out]++; son = it1.p;
      }
    }
    assert.ok(say.drop > 0 && say.ok > 0, JSON.stringify(say)); assert.ok(son >= 5);
    // Muska ≤ +5'te ve Köz kesin başarıda boşa harcanmaz; Muska +6'da düşüşü önler (sonuç 'ok' ya da 'safe', asla 'drop')
    await A.yama(s => { s.items.find(x => x.id === d).p = 2; s.items.find(x => x.id === n).p = 6; });
    let r = await A.act('anvil.upgrade', { id: d, charm: true }); assert.equal(r.j.code, 'charm-useless');
    r = await A.act('anvil.upgrade', { id: d, ember: true }); assert.equal(r.j.code, 'ember-useless');
    const c0 = (await A.kayit()).charms;
    for (let k = 0; k < 4; k++) { await A.yama(s => { s.items.find(x => x.id === n).p = 6; }); r = await A.act('anvil.upgrade', { id: n, charm: true }); assert.equal(r.j.ok, true); assert.ok(['ok', 'safe'].includes(r.j.result.out), r.j.result.out); assert.ok(r.j.result.plus >= 6); }
    assert.equal(c0 - (await A.kayit()).charms, 4);
  } finally { await K.close(); }
});

test('k) günlük sınırlar paralel istekte aşılmaz: Tüccar malı, Kervan, parşömen, klan bağışı, oyuncu postası', async () => {
  const K = await kur(); try {
    const A = await K.oyuncu('sinirci', { yama: zengin({ yakut: 100000, lvl: 30 }) }), B = await K.oyuncu('alici3', { yama: zengin() });
    const tam = async (ad, n, f) => { const rs = await paralel(24, f); assert.equal(oklar(rs).length, n, ad + ' ' + JSON.stringify(kodlar(rs))); const t = await f(); assert.equal(t.j.ok, false, ad + ' sınırdan sonra'); };
    const a0 = await A.kayit();
    await tam('npc.buy m:stone0', 5, () => A.act('npc.buy', { id: 'm:stone0' }));
    assert.equal((await A.kayit()).stones[0] - a0.stones[0], 5);
    await tam('shop.buy energy', 3, () => A.act('shop.buy', { id: 'energy' }));
    await tam('npc.scroll s:energy', 2, () => A.act('npc.scroll', { id: 's:energy' }));
    await tam('mail.send', 20, k => A.act('mail.send', { to: B.pid, text: 'selam ' + k, give: [{ t: 'akce', n: 1e6 }], akce: 1e6, items: [1] }));
    const sb = await B.kayit(); assert.equal(sb.akce, 1000000, 'posta akçe/eşya taşımaz');
    // klan bağışı: günlük sınır (CLAN_DONATE) paralel istekte aşılmaz
    assert.equal((await A.act('clan.create', { name: 'Sinirlar' })).j.ok, true);
    const ak0 = (await A.kayit()).akce, rs = await paralel(24, () => A.act('clan.donate', { n: 5000 }));
    const sa = await A.kayit(); assert.ok(sa.daily.cdon <= 20000, String(sa.daily.cdon)); assert.equal(ak0 - sa.akce, oklar(rs).length * 5000); assert.equal(oklar(rs).length, 4, JSON.stringify(kodlar(rs)));
    for (const k of ['akce', 'yakut', 'toz', 'energy']) assert.ok(sa[k] >= 0, k);
  } finally { await K.close(); }
});

test('k) döngü taraması (gerçek HTTP): Tüccar → Tüccar / parçala, Tüccar → yapay alıcı akçe üretmez', async () => {
  const K = await kur({ srv: { bots: true } }); try {
    const A = await K.oyuncu('donguci', { yama: zengin({ lvl: 40, akce: 2000000 }) });
    const a0 = (await A.kayit()).akce;
    const id = 'warrior'; // Tüccar rafı: sınıf silahı (npc.js merchantStock)
    const al = async () => { const r = await A.act('npc.buy', { id }); assert.equal(r.j.ok, true, JSON.stringify(r.j)); return r.j.result.item; };
    let it = await al(); assert.equal((await A.act('npc.sell', { ids: [it] })).j.ok, true);
    it = await al(); assert.equal((await A.act('item.dismantle', { ids: [it] })).j.ok, true);
    it = await al(); const s = await A.kayit(), esy = s.items.find(x => x.id === it), fv = fairValue(esy);
    const fiyat = Math.floor(fv * BOT_MARKET.buyHi); const ls = await A.act('market.sell', { id: it, price: fiyat });
    assert.equal(ls.j.ok, inBand(esy, fiyat), JSON.stringify(ls.j)); let satildi = false;
    if (ls.j.ok) { for (let m = 0; m < 12; m++) { saat.T += 50000; await A.act('market.mine'); } for (const m of (await A.act('mail.list')).j.result.mail.filter(m => /Satıldı/.test(m.text))) { await A.act('mail.claim', { id: m.id }); satildi = true; } }
    const s2 = await A.kayit(); assert.ok(!ls.j.ok || satildi, 'yapay alıcı tavan fiyattaki ilanı aldı'); assert.ok(s2.akce < a0, `döngü akçe üretmemeli: ${a0} → ${s2.akce}`);
  } finally { await K.close(); }
});

test('k) XP eğrisi göçü (R20 → R21) gerçek HTTP\'de: ilk istekte seviye aynı, çubuk oranı korunur, ikinci istek değiştirmez', async () => {
  const K = await kur(); try {
    const C = await import('../../oyun-son/shared/content.js');
    for (const [lvl, f] of [[15, 0.5], [40, 0.5], [64, 0.9], [65, 1]]) {
      const A = await K.oyuncu('gocmen' + lvl, { yama: s => { s.lvl = lvl; s.xpCurve = 'p35-r20'; s.xp = Math.floor(C.r20XpNeed(lvl) * f); } });
      const eski = await A.kayit(); assert.equal(eski.xpCurve, 'p35-r20');
      assert.equal((await A.act('ping')).j.ok, true);
      const s = await A.kayit(), beklenen = lvl < 65 ? Math.min(C.xpNeed(lvl) - 1, Math.floor(eski.xp * C.xpNeed(lvl) / C.r20XpNeed(lvl))) : Math.min(C.xpNeed(65), eski.xp);
      assert.equal(s.lvl, lvl); assert.equal(s.xp, beklenen); assert.equal(s.xpCurve, C.XP_CURVE_ID);
      if (lvl <= 20) assert.equal(s.xp, eski.xp, 'Sv 1–20 aynı');
      assert.equal((await A.act('ping')).j.ok, true); const s2 = await A.kayit(); assert.equal(s2.xp, s.xp); assert.equal(s2.lvl, s.lvl);
    }
  } finally { await K.close(); }
});
