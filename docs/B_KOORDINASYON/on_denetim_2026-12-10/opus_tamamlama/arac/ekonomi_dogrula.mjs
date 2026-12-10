// Neon/Opus ekonomi, savaş ve içerik bulgularının GERÇEK dispatch ile dinamik doğrulaması (oyun kodu değiştirilmez).
// node --experimental-default-type=module ekonomi_dogrula.mjs <oyun-son> <çıktı.json>
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const ROOT = resolve(process.argv[2]), OUT = process.argv[3];
const load = n => import(pathToFileURL(resolve(ROOT, 'shared', n + '.js')));
const { MemoryStore } = await load('memstore'), { dispatch } = await load('world'), { botPlayer } = await load('bots'), { rng } = await load('rng');
const { autoPlay, replay } = await load('battle'), { setupOf } = await load('modes'), N = await load('nobet');
const R = { aday: process.env.ADAY || '', zaman: new Date().toISOString() };
const start = Date.parse('2026-12-14T00:00:00+03:00'), MIN = 60000, H = 3600000, D = 86400000;
const cuzdan = p => ({ akce: p.akce, yakut: p.yakut, embers: p.embers || 0, seals: p.seals || 0, stones: [...(p.stones || [])], toz: p.toz || 0, ore: p.ore || 0, xp: p.xp, lvl: p.lvl });
async function fixture(lvl, f, seed, ek = {}) {
  const store = new MemoryStore(), p = botPlayer(seed, lvl, .95, f); delete p.bot; p.tut.end = 'skip'; p.createdAt = start - 30 * D; Object.assign(p, ek);
  const { id } = await store.create('fx' + seed, p); return { store, id };
}
const mkAct = (store, id, clock, bots, seed0 = 1) => { let seq = 0; return (type, args = {}) => dispatch(store, id, { type, ...args }, { now: clock.now, rand: rng(seed0 * 100000 + seq++), dev: false, guard: true, bots }); };

// ---------- ECON-01: Kristal Nöbeti — bir günde kaç kez katılınıp sandık alınabiliyor; net kaynak ----------
async function nobetGun(lvl, f, bots, slotN) {
  const { store, id } = await fixture(lvl, f, 551007 + lvl, { akce: 20000000 });
  const clock = { now: start }, act = mkAct(store, id, clock, bots, lvl);
  const bas = cuzdan((await store.byId(id)).state); const satir = []; let hata = {};
  for (let s = 0; s < slotN; s++) {
    const slotStart = start + (s + 1) * N.NOBET.every * MIN; clock.now = slotStart - 2 * MIN;
    try { await act('nobet.join'); } catch (e) { hata[e.code] = (hata[e.code] || 0) + 1; continue; }
    clock.now = slotStart + MIN; let sav = 0, kaz = 0;
    for (let k = 0; k < 8; k++) {
      const st = (await store.byId(id)).state; if (st.nobet?.over) break;
      let b; try { b = (await act('battle.start', { mode: 'nobet' })).result.battle; } catch (e) { hata['start:' + e.code] = (hata['start:' + e.code] || 0) + 1; break; }
      const sim = autoPlay(setupOf(b)); clock.now += 40000; const r = (await act('battle.finish', { id: b.id, actions: sim.actions })).result; sav++; if (sim.summary.winner === 'A') kaz++;
      if (r.nobet?.won || r.nobet?.lost) break;
    }
    clock.now = slotStart + (N.NOBET.runMin + 1) * MIN;
    let c = null; try { c = (await act('nobet.claim')).result; } catch (e) { hata['claim:' + e.code] = (hata['claim:' + e.code] || 0) + 1; }
    satir.push({ s, sav, kaz, sandik: c?.chest || null });
  }
  const son = cuzdan((await store.byId(id)).state);
  return { lvl, f, bots, slot: slotN, sandik: { blue: satir.filter(x => x.sandik === 'blue').length, green: satir.filter(x => x.sandik === 'green').length, yok: satir.filter(x => !x.sandik).length },
    savas: satir.reduce((a, x) => a + x.sav, 0), net: { akce: son.akce - bas.akce, yakut: son.yakut - bas.yakut, kor: son.embers - bas.embers, muhur: son.seals - bas.seals, tas: son.stones.map((v, i) => v - bas.stones[i]) }, hata, ilk5: satir.slice(0, 5) };
}
R.ECON01 = [];
for (const [lvl, f, bots] of [[50, 'ocak', true], [65, 'sancak', true], [65, 'ocak', false]]) R.ECON01.push(await nobetGun(lvl, f, bots, 72));
R.ECON01_kural = { fee: N.NOBET.fee, every_dk: N.NOBET.every, chests: N.NOBET.chests };

// ---------- ECON-03 / CLEAN-01: kaldırılan Çevrimdışı Sandık sunucuda hâlâ ödül veriyor mu ----------
R.ECON03 = [];
for (const lvl of [1, 60]) {
  const { store, id } = await fixture(lvl, 'ocak', 7000 + lvl); const clock = { now: start }, act = mkAct(store, id, clock, false, 7);
  await act('ping').catch(() => { }); clock.now = start + 12 * H; const b = cuzdan((await store.byId(id)).state);
  let r, e = null; try { r = (await act('ofc.claim')).result; } catch (x) { e = x.code || x.message; }
  const a = cuzdan((await store.byId(id)).state); R.ECON03.push({ lvl, hata: e, fark: { xp_veya_seviye: `${b.lvl}/${b.xp} → ${a.lvl}/${a.xp}`, akce: a.akce - b.akce, tas: a.stones.map((v, i) => v - b.stones[i]), toz: a.toz - b.toz, ore: a.ore - b.ore } });
}
// Diğer kaldırılmış sistemlerin sunucu uçları (CLEAN listesi): çağrı kabul ediliyor mu
R.CLEAN_uclar = {};
{ const { store, id } = await fixture(30, 'ocak', 8100); const clock = { now: start + 3 * H }, act = mkAct(store, id, clock, true, 8);
  for (const t of ['idle.collect', 'farm.start', 'farm.collect', 'ad.claim', 'mastery.up', 'ofc.claim']) { try { const r = await act(t, {}); R.CLEAN_uclar[t] = 'KABUL ' + JSON.stringify(r.result).slice(0, 120); } catch (e) { R.CLEAN_uclar[t] = 'RED ' + (e.code || e.message); } } }

// ---------- ECON-04: NPC → yapay pazar alıcısı arbitrajı (uçtan uca) ----------
{
  const NP = await load('npc'), G = await load('guard'), IT = await load('items');
  const tur = [];
  for (const lvl of [20, 40, 60]) {
    const { store, id } = await fixture(lvl, 'sancak', 9000 + lvl, { akce: 5000000 }); const clock = { now: start + 2 * H }, act = mkAct(store, id, clock, true, 9 + lvl);
    const p0 = (await store.byId(id)).state; const sh = NP.merchantShelves(p0, clock.now); const raf = sh.armors.filter(x => /:(gloves|boots)/.test(x.b) && !x.id.startsWith('p:'));
    for (const r0 of raf.slice(0, 4)) {
      const once = (await store.byId(id)).state.akce;
      let item; try { const r = (await act('npc.buy', { id: r0.id })).result; } catch (e) { tur.push({ lvl, raf: r0.id, hata: 'buy:' + e.code }); continue; }
      const st = (await store.byId(id)).state; item = st.items.at(-1);
      const fv = G.fairValue(item), fiyat = Math.floor(fv * 0.7); const bant = G.priceBounds ? G.priceBounds(item) : null;
      try { await act('market.sell', { id: item.id, price: fiyat }); } catch (e) { tur.push({ lvl, raf: r0.id, nt: !!item.nt, npc_fiyat: r0.price, fair: fv, liste: fiyat, bant, hata: 'sell:' + e.code + ' ' + e.message }); continue; }
      let satildi = false; for (let k = 0; k < 20 && !satildi; k++) { clock.now += 60000; const r = (await act('market.mine')).result; satildi = !r.listings.some(l => l.item?.id === item.id || l.item?.b === item.b); }
      const mails = (await store.query('mail', { k1: String(id), limit: 60 })); for (const m of mails) { try { await act('mail.claim', { id: m.id }); } catch { } }
      const sonra = (await store.byId(id)).state.akce; tur.push({ lvl, raf: r0.id, nt: !!item.nt, npc_fiyat: r0.price, fair: fv, liste: fiyat, bant, satildi, net_akce: sonra - once, oran: +((sonra - once) / r0.price).toFixed(4) });
    }
  }
  R.ECON04 = { BOT_MARKET: (await load('world')).BOT_MARKET, tur, karli_tur: tur.filter(x => x.net_akce > 0).length };
}

// ---------- ECON-05: botlu nüfus bonusu asimetrisi ----------
{ const NU = await load('nufus'); const s = new MemoryStore(); const o = [];
  for (let w = 0; w < 6; w++) { const st = await NU.nufusStatus(s, { now: start + w * 7 * D, bots: true }); o.push({ hafta: w, act: st.act, minor: st.minor, closed: st.closed, ratio: st.ratio, view: JSON.stringify(NU.nufusView ? NU.nufusView(st) : null).slice(0, 200) }); }
  const sb = await NU.nufusStatus(s, { now: start, bots: false }); R.ECON05 = { botlu: o, botsuz: { act: sb.act, minor: sb.minor, small: sb.small } }; }

// ---------- ECON-06: Su Verme (anvil.reforge) büyücü eşsizinde büyü statları ----------
{ const IT = await load('items'); const { store, id } = await fixture(60, 'ocak', 9900, { akce: 50000000, stones: [99, 99, 99], toz: 99999 });
  const clock = { now: start + H }, act = mkAct(store, id, clock, false, 99); const out = [];
  const u = IT.allBases ? IT.allBases().filter(b => b.startsWith('u:') && (IT.itemBase(b)?.cls?.includes?.('mage') || /mage|staff|asa/.test(IT.itemBase(b)?.type || ''))).slice(0, 3) : [];
  for (const b of (u.length ? u : ['u:garp'])) {
    const st0 = (await store.byId(id)).state; const util = await load('util'); util.addItem(st0, b, 2, { p: 7 }); const rec = await store.byId(id); await store.commit([{ t: 'player', id, state: st0, ver: rec.ver }]);
    const it = (await store.byId(id)).state.items.at(-1); const statOf = x => { const S = IT.itemStats ? IT.itemStats(x) : (IT.statsOf ? IT.statsOf(x) : null); return S; };
    const once = JSON.stringify(statOf(it)); let r, e = null; try { r = (await act('anvil.reforge', { id: it.id })).result; } catch (x) { e = x.code + ' ' + x.message; }
    const it2 = (await store.byId(id)).state.items.find(x => x.id === it.id); out.push({ b, tip: IT.itemBase(b)?.type, once, sonra: JSON.stringify(statOf(it2)), artı: `${it.p}→${it2?.p}`, x: it2?.x, hata: e });
  }
  R.ECON06 = out; }

// ---------- ECON-08: taş adları ----------
{ const C = await load('content'); R.ECON08 = { ARENA_SHOP: JSON.stringify(C.ARENA_SHOP || null).match(/[^"]*Bileği Taşı[^"]*/g), WHEEL: JSON.stringify(C.WHEEL || null).match(/[^"]*Bileği Taşı[^"]*/g) }; }

// ---------- COMB-01: SPEED_OFF — hız etkili yeteneklerin motor etkisi ----------
{ const B = await load('battle'), SK = await load('skills'); const inert = f => f.k === 'st' && ['spdUp', 'spdDown', 'taunt', 'provoked'].includes(f.s);
  const tam = Object.entries(SK.SKILLS).filter(([, s]) => s.fx?.length && s.fx.every(inert)).map(([k, s]) => `${k}:${s.name}`);
  const kismi = Object.entries(SK.SKILLS).filter(([, s]) => s.fx?.length && s.fx.some(inert) && !s.fx.every(inert)).map(([k, s]) => `${k}:${s.name}`);
  R.COMB01 = { SPEED_OFF: B.SPEED_OFF, tamamen_etkisiz_yetenek: tam, kismen_hiz_etkili: kismi };
  // Aynı kurulum, yalnız hız statı farklı iki savaş: sonuç ve olay akışı aynı mı (güncel motor sürümü)
  try { const { store, id } = await fixture(30, 'ocak', 4242); const clock = { now: start + H }, act = mkAct(store, id, clock, false, 42);
    const b = (await act('battle.start', { stage: '1-5' })).result.battle; const s1 = setupOf(b); const s2 = JSON.parse(JSON.stringify(s1)); for (const u of s2.party) u.spd = (u.spd || 100) * 3;
    const a1 = autoPlay(s1), a2 = autoPlay(s2); R.COMB01.hiz_x3_ayni_sonuc = JSON.stringify(a1.summary) === JSON.stringify(a2.summary); R.COMB01.ozet = [a1.summary.winner, a1.summary.turns, a2.summary.winner, a2.summary.turns]; } catch (e) { R.COMB01.hiz_deneme_hata = e.message; } }

// ---------- CONT-02: koleksiyon/ansiklopedi ulaşılabilirliği ----------
{ const DR = await load('drops'), IT = await load('items'), BE = await load('bestiary'); let Z; try { Z = await load('zones'); } catch { }
  const paper = (IT.PAPER_IDS || []).map(b => ({ b, kaynak: DR.itemSources(b, 2).length + DR.itemSources(b, 0).length }));
  const ejder = ['u:seraptigi', 'u:devcekic', 'u:beylersiperi'].map(b => ({ b, var: !!IT.itemBase(b), kaynak: IT.itemBase(b) ? DR.itemSources(b, 2).length : null }));
  const src = fs.readFileSync(resolve(ROOT, 'shared', 'zones.js'), 'utf8') + fs.readFileSync(resolve(ROOT, 'shared', 'modes.js'), 'utf8') + fs.readFileSync(resolve(ROOT, 'shared', 'content.js'), 'utf8');
  R.CONT02 = { paper_kaynaksiz: paper.filter(x => !x.kaynak).length, paper_toplam: paper.length, ejder, rabbit_baska_dosyada_geciyor: /['"]rabbit['"]/.test(src) };
  // codex yazımı: kristalbekci/lavyurek/karaduman/tepegoz için codex anahtarı yazan kod var mı
  const all = fs.readdirSync(resolve(ROOT, 'shared')).filter(f => f.endsWith('.js')).map(f => [f, fs.readFileSync(resolve(ROOT, 'shared', f), 'utf8')]);
  R.CONT02.codex_yazan = all.filter(([, s]) => /codex\[|p\.codex/.test(s)).map(([f]) => f); }

fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 6000));
