// Salt test verisi (UT2). Web kurallarıyla (oyun-son/shared) çanta, kayıt ve öğretici sınır senaryolarını Node'da oynatır.
// SinirTest aynı adımları Unity yerel dünyasıyla (YerelDunya + Jint) diskten her adımda kapatıp açarak oynatır ve
// her zarfı ve her depo dökümünü bayt bayt karşılaştırır. Tüm kayıtlar sentetiktir.
// Kullanım (depo kökünden): node unity/tools/SinirTest/sinir_ornek.mjs > cikti.json
import { MemoryStore } from '../../../oyun-son/shared/memstore.js';
import { charOp } from '../../../oyun-son/shared/account.js';
import { dispatch } from '../../../oyun-son/shared/world.js';
import { GameError, addItem } from '../../../oyun-son/shared/util.js';
import { newPlayer } from '../../../oyun-son/shared/state.js';
import { rng } from '../../../oyun-son/shared/rng.js';
import { TUT_STEPS } from '../../../oyun-son/shared/meta.js';
import { Battle } from '../../../oyun-son/shared/battle.js';
import { setupOf } from '../../../oyun-son/shared/modes.js';

let now = 1800000000000;
const asil = Date.now;
Date.now = () => now;
// DunyaMotoru köprüsü ile aynı ortam (localRunes dahil). Yerel kip: dev kapalı, bots açık, kor açık, guard kapalı.
const ortam = t => { const r = rng(t >>> 0), z = rng((t ^ 0x5bd1e995) >>> 0); return { now, rand: r, nonce: () => Math.floor(z() * 4294967296), dev: false, bots: true, kor: true, localRunes: true, guard: false, acct: 'local' }; };
const hata = e => { if (e instanceof GameError) return { ok: false, code: e.code, message: e.message, ...(e.info ? { info: e.info } : {}) }; throw e; };
const zarf = async (f) => { try { return await f(); } catch (e) { return hata(e); } };

const kopya = d => JSON.parse(JSON.stringify(d));
function duzenle(s, pid, f) {
  const d = s.dump();
  f(d.players.find(x => x.id === pid).state, d);
  return new MemoryStore().load(d);
}
async function karakter(s, name, race, cls, gender = 'm') {
  const r = await charOp(s, 'local', 'char.create', { name, race, cls, gender }, ortam(7));
  return Number(r.id);
}
const doldur = (p, n, b = 'j:ring:0') => { while (p.items.length < n) addItem(p, b, 0); };

// Senaryo: başlangıç depo dökümü + adımlar. Her adımda saat 6 sn ilerler; tohum adım numarasından.
async function senaryo(ad, s, adimlar, ek = {}) {
  const giris = JSON.stringify(s.dump());
  const kayit = [];
  let no = 0;
  async function calistir(a, k = 0) {
    now += 6000;
    const tohum = (0x9e3779b1 * (++no)) >>> 0, arg = JSON.stringify(a.e);
    const z = await zarf(async () => { const r = await dispatch(s, a.pid ?? 1, JSON.parse(arg), ortam(tohum)); return { ok: true, result: r.result ?? null, state: r.state }; });
    if (a.beklenen && (k === 0 ? a.beklenen[0] : a.beklenen[1] ?? a.beklenen[0]) !== (z.ok ? 'ok' : z.code))
      throw new Error(`${ad} · ${arg} · beklenen ${a.beklenen} gelen ${z.ok ? 'ok' : z.code}`);
    kayit.push({ oyuncu: a.pid ?? 1, arg, now, tohum, cift: !!a.cift && k === 1, menu: a.menu || null, cikti: JSON.stringify(z), depo: JSON.stringify(s.dump()) });
    return z;
  }
  for (const a of adimlar) {
    if (a.savas) {
      // Açık savaşı oto seçimle sonuna dek oyna; her hamle ayrı adım (Unity her hamlede kapat/aç yapar).
      const b = (await s.byId(a.pid ?? 1)).state.battle, m = new Battle(setupOf(b));
      m.advance();
      for (let i = 0; !m.over; i++) {
        const c = m.autoChoice(), z = await calistir({ e: { type: 'battle.act', id: b.id, i, c }, beklenen: ['ok'] });
        m.advance(c, z.result.nz);
      }
      const bitir = { type: 'battle.finish', id: b.id, actions: [] };
      const z = await calistir({ e: bitir, beklenen: ['ok'], menu: 'savasOdulu' });
      if (a.kazan && !z.result.win) throw new Error(ad + ' · savaş kaybedildi');
      await calistir({ e: bitir, beklenen: ['no-battle'] });
      continue;
    }
    for (let k = 0; k < (a.cift ? 2 : 1); k++) await calistir(a, k);
  }
  return { ad, giris, adimlar: kayit, ...ek };
}

const ciktilar = [];

// ---- 1) Öğretici atlama matrisi ----
const SKIP = { e: { type: 'tut.skip' } };
async function atla(ad, cls, kur, beklenenEylem) {
  now += 60000;
  let s = new MemoryStore();
  const pid = await karakter(s, 'Deneme', cls === 'mage' || cls === 'priest' ? 'ocak' : 'sancak', cls);
  s = duzenle(s, pid, kur);
  ciktilar.push(await senaryo('atla:' + ad, s, [
    { e: { type: 'ping' }, beklenen: ['ok'] },
    { ...SKIP, beklenen: ['ok', 'tut-ended'], cift: true, menu: 'kutlama' },
    { ...SKIP, beklenen: ['tut-ended'] },
    { e: { type: 'tut.next', s: 1 }, beklenen: ['tut-ended'] },
    { e: { type: 'ping' }, beklenen: ['ok'] },
  ], { sinif: cls, eylem: beklenenEylem }));
}
const kilic = (p, takili) => { const it = addItem(p, 'w:sword:0', 0); if (takili) p.heroes.h0.eq.wr = it.id; return it; };
await atla('savasci-takili', 'warrior', p => kilic(p, true), null);
await atla('savasci-cantada', 'warrior', p => kilic(p, false), 'equip-owned');
await atla('savasci-yok', 'warrior', () => {}, 'equip-gift');
// Uygun olmayan: büyücü asası ve gücü yetmeyen yüksek kademe kılıç; takılı olan da uygun değil.
await atla('savasci-uygunsuz', 'warrior', p => { addItem(p, 'w:staff:0', 0); const it = addItem(p, 'w:sword:7', 0); p.heroes.h0.eq.wr = it.id; }, 'equip-gift');
await atla('savasci-119', 'warrior', p => doldur(p, 119), 'free-bag-buy');
await atla('savasci-120', 'warrior', p => doldur(p, 120), 'free-bag-buy');
await atla('savasci-120-kilicli', 'warrior', p => { kilic(p, false); doldur(p, 120); }, 'equip-owned');
for (const cls of ['mage', 'rogue', 'priest']) {
  await atla(cls, cls, () => {}, null);
  await atla(cls + '-120', cls, p => doldur(p, 120), null);
  // Başlangıç silahı çantada ama takılı değil / hiç silah yok: kural yalnız savaşçıya başlangıç silahı önerir.
  await atla(cls + '-cantada', cls, p => { p.heroes.h0.eq = {}; }, null);
  await atla(cls + '-silahsiz', cls, p => { p.heroes.h0.eq = {}; p.items = []; }, null);
}

// ---- 2) 13 adımın her birinde: kapat/aç, tekrar komutu, çift onay, atlama ve tek hediye ----
for (let k = 0; k < TUT_STEPS.length; k++) {
  for (const hazir of [true, false]) {
    now += 60000;
    let s = new MemoryStore();
    const pid = await karakter(s, 'Adim', k % 2 ? 'ocak' : 'sancak', ['warrior', 'mage', 'rogue', 'priest'][k % 4]);
    s = duzenle(s, pid, p => {
      const it = addItem(p, `w:${{ warrior: 'sword', mage: 'staff', rogue: 'dagger', priest: 'mace' }[p.heroes.h0.cls]}:0`, 0);
      p.tut = { s: k, end: null, f: {}, sv: 2 };
      if (hazir) {
        p.stats.wins = 3;
        Object.assign(p.tut.f, { pot: 1, bar: 1, buy: 1, buyId: it.id, buyCls: p.heroes.h0.cls, worm: 1, q: 1 });
        p.heroes.h0.eq.wr = it.id;
      } else {
        // Gereksinim yok: savaş yok, iksir var, alınan silah çantada ama takılı değil.
        Object.assign(p.tut.f, { buy: 0 });
        if (TUT_STEPS[k] === 'equip') Object.assign(p.tut.f, { buy: 1, buyId: it.id, buyCls: p.heroes.h0.cls });
        if (p.heroes.h0.eq.wr === it.id) delete p.heroes.h0.eq.wr;
        p.pots = { hp: 2, mp: 2 };
      }
    });
    const ad = TUT_STEPS[k], gerekli = ['battle', 'bar', 'hunt', 'merchant', 'equip', 'worm', 'quests'].includes(ad);
    const ilerler = hazir || !gerekli, son = k + 1 === TUT_STEPS.length;
    const adim = [
      { e: { type: 'ping' }, beklenen: ['ok'], menu: 'rehber' },
      { e: { type: 'tut.next', s: k }, beklenen: ['bad-step'] },
      { e: { type: 'tut.next', s: k + 2 }, beklenen: [son ? 'bad-step' : 'bad-step'] },
      { e: { type: 'tut.next', s: k + 1 }, beklenen: ilerler ? ['ok', son ? 'tut-ended' : 'bad-step'] : ['not-done'], cift: true, menu: son && ilerler ? 'kutlama' : 'rehber' },
    ];
    if (ad === 'worm' || ad === 'child') adim.push({ e: { type: 'battle.start', mode: 'worm' }, beklenen: [hazir ? 'locked' : 'ok'] });
    else adim.push({ ...SKIP, beklenen: ilerler && son ? ['tut-ended'] : ['ok', 'tut-ended'], cift: !(ilerler && son), menu: ilerler && son ? null : 'kutlama' });
    adim.push({ ...SKIP, beklenen: [ad === 'worm' || ad === 'child' ? 'ok' : 'tut-ended'] });
    adim.push({ e: { type: 'ping' }, beklenen: ['ok'] });
    ciktilar.push(await senaryo(`adim:${k}:${ad}:${hazir ? 'hazir' : 'eksik'}`, s, adim, { adim: k }));
  }
}

// ---- 2b) Açık Dev Solucan savaşında öğreticiyi atla, savaşı bitir (G2) ----
{
  now += 60000;
  let s = new MemoryStore();
  const pid = await karakter(s, 'Solucan', 'sancak', 'warrior');
  s = duzenle(s, pid, p => {
    const it = addItem(p, 'w:sword:1', 1, { p: 3 });
    p.heroes.h0.eq.wr = it.id; p.lvl = 6; p.stats.wins = 3;
    p.tut = { s: 8, end: null, f: { pot: 1, bar: 1, buy: 1, buyId: it.id, buyCls: 'warrior' }, sv: 2 };
  });
  ciktilar.push(await senaryo('solucan:atla-bitir', s, [
    { e: { type: 'battle.start', mode: 'worm' }, beklenen: ['ok'], menu: 'rehber' },
    { ...SKIP, beklenen: ['ok', 'tut-ended'], cift: true, menu: 'kutlama' },
    { savas: true, kazan: true },
    { ...SKIP, beklenen: ['tut-ended'] },
    { e: { type: 'battle.start', mode: 'worm' }, beklenen: ['locked'] },
    { e: { type: 'ping' }, beklenen: ['ok'] },
  ]));
}

// ---- 3) 120 eşyada eşyalı posta, 121. eşya, yer açınca tek teslim ----
{
  now += 60000;
  let s = new MemoryStore();
  const pid = await karakter(s, 'Posta', 'sancak', 'warrior');
  let satilik = 0;
  s = duzenle(s, pid, p => { p.tut.end = 'skip'; doldur(p, 120); satilik = p.items[119].id; });
  await s.commit([
    { t: 'put', coll: 'mail', id: 'ut2esya001', doc: { to: pid, text: 'Eşyalı posta', give: [{ t: 'akce', n: 10 }], item: { b: 'w:sword:1', g: 1, p: 2 }, at: now }, ver: null, k1: String(pid), n1: now },
    { t: 'put', coll: 'mail', id: 'ut2hediye01', doc: { to: pid, text: 'Hediye eşya', give: [{ t: 'item', b: 'w:mace:0', g: 0 }, { t: 'akce', n: 5 }], at: now + 1 }, ver: null, k1: String(pid), n1: now + 1 },
  ]);
  ciktilar.push(await senaryo('posta:120', s, [
    { e: { type: 'mail.list' }, beklenen: ['ok'], menu: 'posta' },
    { e: { type: 'mail.claim', id: 'ut2esya001' }, beklenen: ['bag-full'] },
    { e: { type: 'mail.list' }, beklenen: ['ok'] },
    { e: { type: 'mail.claim', id: 'ut2hediye01' }, beklenen: ['ok', 'no-mail'], cift: true, menu: 'savasOdulu' },
    { e: { type: 'npc.buy', id: 'warrior' }, beklenen: ['bag-full'] },
    { e: { type: 'item.sell', ids: [satilik] }, beklenen: ['ok', 'no-item'], cift: true },
    { e: { type: 'mail.claim', id: 'ut2esya001' }, beklenen: ['ok', 'no-mail'], cift: true },
    { e: { type: 'mail.claim', id: 'ut2esya001' }, beklenen: ['no-mail'] },
    { e: { type: 'mail.list' }, beklenen: ['ok'], menu: 'posta' },
  ]));
}

// ---- 4) 119/120/121 eşyalı eski kayıtların web dışa aktarımı (v1 ve v2) ----
async function webOrnek(ad, v, adet, sonra = []) {
  now += 60000;
  let s = new MemoryStore();
  if (v === 1) {
    const p = newPlayer({ name: 'Eskikayit', faction: 'ocak', cls: 'warrior' }, now);
    p.v = 5; p.heroes = { warrior: p.heroes.h0 }; delete p.char; p.party = { pve: ['warrior'] };
    p.tut.sv = 1; p.tut.s = 2;
    doldur(p, adet, 'w:sword:0');
    p.heroes.warrior.eq.wr = p.items[0].id;
    await s.create('local', p);
  } else {
    await karakter(s, 'Yeniaktar', 'sancak', 'rogue', 'f');
    await karakter(s, 'Ikincisi', 'ocak', 'warrior');
    s = duzenle(s, 1, p => doldur(p, adet));
    s = duzenle(s, 2, p => doldur(p, Math.min(adet, 120), 'w:sword:0'));
  }
  const raw = JSON.stringify({ v, dump: s.dump() }), t = now;
  const liste = await charOp(s, 'local', 'char.list', {}, ortam(123));
  const aday = JSON.stringify(s.dump());
  return await senaryo('web:' + ad, s, [{ e: { type: 'ping' }, beklenen: ['ok'] }, ...sonra], { raw, t, aday, liste: JSON.stringify(liste), adet });
}
ciktilar.push(await webOrnek('v1-120', 1, 120, [{ ...SKIP, beklenen: ['ok'], menu: 'kutlama' }]));
ciktilar.push(await webOrnek('v2-119', 2, 119, [{ ...SKIP, beklenen: ['ok'], menu: 'kutlama' }, { e: { type: 'npc.buy', id: 'rogue' }, beklenen: ['bag-full'] }]));
ciktilar.push(await webOrnek('v2-120', 2, 120, [{ ...SKIP, beklenen: ['ok'] }]));
// Web içe aktarma denetimi (api.js/webDogrula) eşya sayısına üst sınır koymaz. Unity aynı kaydı aynı biçimde açmalı.
ciktilar.push(await webOrnek('v2-121', 2, 121, [{ ...SKIP, beklenen: ['ok'], menu: 'kutlama' }, { e: { type: 'npc.buy', id: 'rogue' }, beklenen: ['bag-full'] }]));

Date.now = asil;
process.stdout.write(JSON.stringify(ciktilar));
