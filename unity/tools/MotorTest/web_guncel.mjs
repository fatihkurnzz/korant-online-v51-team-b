// UC-01 · Güncel web dışa aktarım yolundan sentetik kayıt ve beklenen sonuçlar. Salt test verisi.
// Zarf, web istemcisinin yerel kayıt yazımıyla aynıdır (oyun-son/js/api.js: JSON.stringify({ v: SAVE_V, dump: store.dump() })).
// Beklenen değerler bu dalın oyun-son kopyasındaki web kurallarıyla (Node) hesaplanır; Unity kopyasından türetilmez.
// MotorTest (WebGuncelTest.cs) aynı adımları DunyaMotoru (Jint) ile oynatır ve her çıktıyı bayt bayt karşılaştırır.
import { readFileSync } from 'node:fs';
import { MemoryStore } from '../../../oyun-son/shared/memstore.js';
import { charOp } from '../../../oyun-son/shared/account.js';
import { dispatch } from '../../../oyun-son/shared/world.js';
import { Battle, ENGINE_V } from '../../../oyun-son/shared/battle.js';
import { setupOf } from '../../../oyun-son/shared/modes.js';
import { rng } from '../../../oyun-son/shared/rng.js';
import { RULES } from '../../../oyun-son/shared/rules.js';
import { subsOf, SUBS, fmtSub } from '../../../oyun-son/shared/items.js';

// Dışa aktarım yolu değişirse test sessizce eski biçimi sınamasın.
const api = readFileSync(new URL('../../../oyun-son/js/api.js', import.meta.url), 'utf8');
const SAVE_V = Number(/export const SAVE_V = (\d+), K_WORLD = '([^']+)'/.exec(api)?.[1]);
if (!SAVE_V || !api.includes('JSON.stringify({ v: SAVE_V, dump: store.dump() })')) { console.error('web dışa aktarım yolu değişti: web_guncel.mjs güncellenmeli'); process.exit(3); }

let now = 1800000000000;
Date.now = () => now;
const TOHUM = 123;
const ortam = () => { const z = rng((TOHUM ^ 0x5bd1e995) >>> 0); return { now, rand: rng(TOHUM), nonce: () => Math.floor(z() * 4294967296), acct: 'local', kor: true, localRunes: true, bots: true, guard: false, dev: false }; };
const s = new MemoryStore();
const zarf = (f) => f.then(r => ({ ok: true, result: r?.result ?? r ?? null }), e => ({ ok: false, code: e.code || String(e) }));
const hesap = (tip, arg = {}) => charOp(s, 'local', tip, arg, ortam());
const yap = (id, eylem) => dispatch(s, id, eylem, ortam());
const ileri = () => { now += 6000; };
const durum = async id => (await s.byId(id)).state;

// Türkçe adlar (İ/ı, Ş, Ç, Ö, Ğ): kart sırası ve ad tekliği iki motorda aynı olmalı.
const KISILER = [['Şule', 'sancak', 'priest', 'f'], ['Çağan', 'ocak', 'warrior', 'm'], ['İlkayIşıl', 'sancak', 'mage', 'f']]; // hesapta en çok CHAR.slots (3) karakter
for (const [name, race, cls, gender] of KISILER) { await hesap('char.create', { name, race, cls, gender }); now += 60000; }
// 1: Motor ENGINE_V ile açık savaş (bir hamle oynanmış).
await hesap('char.select', { id: '1' }); await yap(1, { type: 'ping' }); ileri();
await yap(1, { type: 'tut.next', s: 1 }); ileri();
await yap(1, { type: 'battle.start', stage: '1-1', tut: 1 }); ileri();
{ const b = (await durum(1)).battle, m = new Battle(setupOf(b)); m.advance(); const c = m.autoChoice(); await yap(1, { type: 'battle.act', id: b.id, i: 0, c: [c[0], c[1] ?? 0] }); ileri(); }
// 2: F01 öncesinden gelen alanlar (Örs Tozu, süren Örs Bakımı). İlk girişte bir kez dönüşmeli.
for (const id of [2]) { await yap(id, { type: 'ping' }); ileri(); }
// 3: Avcı Seferi (Derin Av rotası) açık savaş; seviye sentetik olarak açılış eşiğine getirilir.
{ const p = await durum(3); await yap(3, { type: 'ping' }); ileri(); }
const dump0 = s.dump();
{ const o2 = dump0.players.find(x => x.id === 2).state; delete o2.f01; o2.toz = 57; o2.upkeep = { t: 2, until: now + 6000 + 21600000 }; o2.stones = [3, 1, 0]; o2.akce = 1000; }
{ const o3 = dump0.players.find(x => x.id === 3).state; o3.lvl = Math.max(o3.lvl, 25); for (const h of Object.values(o3.heroes)) h.lvl = Math.max(h.lvl || 1, 25); }
// Eski kayıttan gelen eşya: sv alanı yok (yan statlar eski havuzla). Aynı tabandan sv:2 kopyasıyla birlikte durur.
let eskiEsya = 0;
{ const o1 = dump0.players.find(x => x.id === 1).state, it = (o1.items || []).find(x => x.sv === 2) || (o1.items || [])[0];
  if (it) { const kopya = { ...it, id: Math.max(...o1.items.map(x => x.id)) + 1 }; delete kopya.sv; kopya.g = 1; // Nadir: iki yan stat
    // Hız yalnız eski havuzda kalabildiğinden, eski kopyanın yan statında Hız çıkan ilk tohum seçilir (sv:2 hâlinde çıkamaz).
    for (let x = 1; x < 10000 && !subsOf({ ...kopya, x }).some(z => z.k === 'spd'); x++) kopya.x = x + 1;
    if (!subsOf(kopya).some(z => z.k === 'spd') || subsOf({ ...kopya, sv: 2 }).some(z => z.k === 'spd')) { console.error('eski yan stat örneği bulunamadı'); process.exit(5); }
    // Aynı taban ve tohumla sv:2 ikizi: yan statı dolu, Hız havuz dışı.
    const ikiz = { ...kopya, id: kopya.id + 1, sv: 2 };
    if (!subsOf(ikiz).length || subsOf(ikiz).some(z => z.k === 'spd')) { console.error('sv:2 ikizi beklenen yan statı vermedi'); process.exit(5); }
    o1.items.push(kopya, ikiz); o1.nextItem = Math.max(o1.nextItem, ikiz.id + 1); eskiEsya = 1; } }
s.load(dump0);
const av = await zarf(yap(3, { type: 'battle.start', mode: 'well', route: [0, 0, 1] })); ileri();
if (!av.ok) { console.error('Avcı başlatılamadı: ' + av.code); process.exit(4); }
// Dışa aktarım: tam olarak web istemcisinin yazdığı zarf.
const raw = JSON.stringify({ v: SAVE_V, dump: s.dump() }), t0 = now;
const p1 = (await durum(1)), p3 = (await durum(3));
const sv2 = s.dump().players.flatMap(x => x.state.items || []).filter(i => i.sv === 2).length;
// Adımlar: Unity aynı sırayla, aynı zaman ve tohumla oynatır; her adımın sonucu/kodu ve tam depo JSON'u karşılaştırılır.
const adimlar = [];
const kaydet = (tur, id, govde, z) => adimlar.push({ tur, id, govde, t: now, sonuc: z.ok ? JSON.stringify(z.result) : null, kod: z.ok ? null : z.code, depo: JSON.stringify(s.dump()) });
const hesapAdim = async (tip, arg = {}) => { kaydet('hesap', 0, JSON.stringify({ tip, arg }), await zarf(hesap(tip, arg))); ileri(); };
const dunyaAdim = async (id, eylem) => { kaydet('dunya', id, JSON.stringify(eylem), await zarf(yap(id, eylem))); ileri(); };
await hesapAdim('char.list');
// Türkçe ad tekliği (tr küçük harf: İ→i, I→ı): büyük/küçük harf ve noktalı/noktasız I biçimleri dolu sayılmalı.
await hesapAdim('char.nameFree', { names: ['ŞULE', 'şule', 'ÇAĞAN', 'ilkayışıl', 'İLKAYIŞIL', 'Ilkayisil', 'Ömer', 'Işıl'] });
await dunyaAdim(2, { type: 'ping' });
await dunyaAdim(2, { type: 'ping' });
async function oyna(id) {
  const b = (await durum(id)).battle, m = new Battle(setupOf(b)); m.advance();
  for (let i = 0; i < b.acts.length; i++) m.advance(b.acts[i], b.nz[i]);
  const secim = [];
  for (let i = b.acts.length; !m.over && i < 2000; i++) {
    const c = m.autoChoice(), k = c[0], h = c[1] ?? 0;
    const tt = now, r = await yap(id, { type: 'battle.act', id: b.id, i, c: [k, h] }); ileri();
    secim.push([k, h, r.result.nz, tt]); m.advance([k, h], r.result.nz);
  }
  const once = JSON.stringify(s.dump());
  await dunyaAdim(id, { type: 'battle.finish', id: b.id, actions: [] });
  await dunyaAdim(id, { type: 'battle.finish', id: b.id, actions: [] });
  return { oyuncu: id, id: b.id, eng: b.eng, kazanan: m.over, bas: b.acts.length, secim, once };
}
const savas1 = await oyna(1);
const savas3 = await oyna(3);
await hesapAdim('char.list');
// Eski yan stat (sv yok: Hız havuzda) ve sv:2 (Hız askıda) eşyaları: Node subsOf sonucu.
const esyalar = s.dump().players.flatMap(x => (x.state.items || []).map(it => ({ oyuncu: x.id, id: it.id, sv: it.sv ?? 0, subs: JSON.stringify(subsOf(it)), yan: JSON.stringify(subsOf(it).map(z => { const ad = SUBS[z.k].name; return { ad, deger: fmtSub(z).slice(ad.length + 1), esikler: z.at }; })) })));
// Haklar ve ödül: Avcı günlük hakkı ve iki oyuncunun akçe/XP/taşları, son adımda (Node).
const ozet = async id => { const p = await durum(id); return { akce: p.akce, xp: p.xp ?? null, lvl: p.lvl, stones: p.stones, wellGun: p.daily?.well ?? 0 }; };
const haklar = { p1: await ozet(1), p3: await ozet(3), p3Ice: { wellGun: (JSON.parse(raw).dump.players.find(x => x.id === 3).state.daily?.well) ?? 0 } };
process.stdout.write(JSON.stringify({ surum: 2, haklar, saveV: SAVE_V, engineV: ENGINE_V, raw, t: t0, sv2, eskiEsya, kisiler: KISILER.map(k => k[0]), p1eng: p1.battle.eng, p3mod: p3.battle.mode ?? null, wellDaily: RULES.well.daily, deepBonus: RULES.well.deepBonus, savas: [savas1, savas3], adimlar, esyalar }));
