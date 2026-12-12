// Node'da (sunucu/yerel kip ile aynı yol) bir test dünyası kurar, sabit bir eylem dizisini shared/world.js dispatch ve
// shared/account.js charOp ile oynatır; her adımın girdisini ve çıktısını JSON'a yazar. MotorTest aynı diziyi Unity'nin
// DunyaMotoru'yla (Jint) oynatıp her adımı bayt bayt karşılaştırır.
// Kullanım (depo kökünden): node unity/tools/dunya_kayit.mjs <çıktı.json>
//
// Dünya: oyun-son/js/api.js yerel kipi gibi — MemoryStore, hesap anahtarı 'local', env { now, rand, nonce, dev, bots, kor, acct }.
// Zaman ve rastgelelik SABİT ve ENJEKTE (Korant.Motor.DunyaMotoru köprüsündeki formülün aynısı):
//   rand = rng(tohum), nonce = floor(rng(tohum ^ 0x5bd1e995)() × 2^32), now = ortam.now; çağrı süresince Date.now() = ortam.now.
// shared/ Math.random kullanmaz (env.rand); Date.now() yalnız account.js charList ve npc.js yedeğinde okunur.
// Bir adımın argümanları önceki adımların sonucundan seçilir (eşya kimliği, savaş hamlesi …); karar Node'da bir kez verilir ve
// kayda somut JSON olarak yazılır, C# tarafı yalnız kaydı oynatır.
//
// Çıktı: { surum, adimlar: [{ no, ad, tur: 'hesap'|'gonder', tip, hesap?, oyuncu?, arg (JSON metni), ortam, cikti (zarf JSON metni),
//          depo (MemoryStore.dump() JSON metni) }] }
// Zarf: gonder → {"ok":true,"result":…,"state":…} · hesap → {"ok":true,"result":…} · hata → {"ok":false,"code","message","info"?}
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const al = n => import(pathToFileURL(resolve(ROOT, 'oyun-son', 'shared', n + '.js')).href);
const [{ dispatch }, { charOp }, { MemoryStore }, { GameError }, { rng }, { Battle }, { setupOf }] =
  await Promise.all(['world', 'account', 'memstore', 'util', 'rng', 'battle', 'modes'].map(al));
const cikis = process.argv[2];
if (!cikis) { console.error('kullanım: node unity/tools/dunya_kayit.mjs <çıktı.json>'); process.exit(2); }

// ---- DunyaMotoru köprüsünün aynısı ----
const ortam = o => { const r = rng(o.tohum >>> 0), z = rng((o.tohum ^ 0x5bd1e995) >>> 0); return { now: o.now, rand: r, nonce: () => Math.floor(z() * 4294967296), dev: o.dev, bots: o.bots, kor: o.kor, guard: o.guard, acct: o.acct }; };
const hata = e => { if (e instanceof GameError) return { ok: false, code: e.code, message: e.message, ...(e.info ? { info: e.info } : {}) }; throw e; };
const asilNow = Date.now;
async function saatli(now, f) { Date.now = () => now; try { return await f(); } finally { Date.now = asilNow; } }

const store = new MemoryStore();
const T0 = Date.parse('2026-12-14T10:00:00Z');
let no = 0, saat = T0;
const adimlar = [], turler = new Map();

// Her adım: saat ilerler (dakika), tohum adıma göre. dev: yerel geliştirici derlemesi (api.js: dev = !storeBuild()).
async function adim(ad, tur, tip, arg, { dev = false, hesap = 'local', oyuncu = null, ileri = 60000, guard = false } = {}) {
  saat += ileri;
  const o = { now: saat, tohum: (0x9e3779b1 * (no + 1)) >>> 0, dev, bots: true, kor: true, guard, acct: 'local' };
  const argJson = JSON.stringify(arg);
  let z;
  if (tur === 'hesap') z = await saatli(o.now, async () => { try { const r = await charOp(store, hesap, tip, JSON.parse(argJson), ortam(o)); return { ok: true, result: r ?? null }; } catch (e) { return hata(e); } });
  else z = await saatli(o.now, async () => { try { const r = await dispatch(store, oyuncu, JSON.parse(argJson), ortam(o)); return { ok: true, result: r.result ?? null, state: r.state }; } catch (e) { return hata(e); } });
  const kayit = { no: no++, ad, tur, tip, ...(tur === 'hesap' ? { hesap } : { oyuncu }), arg: argJson, ortam: o, cikti: JSON.stringify(z), depo: JSON.stringify(store.dump()) };
  adimlar.push(kayit);
  turler.set(tip, (turler.get(tip) || 0) + 1);
  return z;
}
const gonder = (ad, eylem, s = {}) => adim(ad, 'gonder', eylem.type, eylem, { oyuncu: PID, ...s });
const beklenen = (z, ad) => { if (!z.ok) throw new Error(`${ad}: beklenmeyen ret ${z.code} ${z.message}`); return z; };
const reddedilmeli = (z, kod, ad) => { if (z.ok || z.code !== kod) throw new Error(`${ad}: ${kod} reddi bekleniyordu, gelen ${JSON.stringify(z).slice(0, 200)}`); return z; };

// ---- Hesap ve karakter ----
beklenen(await adim('ad zarı', 'hesap', 'char.nameFree', { names: ['Işıkhan', 'Demirtaş', 'Kurtuluş'] }), 'nameFree');
const yarat = beklenen(await adim('karakter oluştur (Türkçe ad)', 'hesap', 'char.create', { name: 'Işıkhan', race: 'ocak', cls: 'warrior', gender: 'm' }), 'create');
let PID = Number(yarat.result.id);
// Ad dizini memstore nameKey = toLocaleLowerCase('tr-TR'): 'IŞIKHAN' → 'ışıkhan' = 'Işıkhan' → alınmış (değişmez kültürde 'işikhan' olurdu)
reddedilmeli(await adim('aynı ad büyük harfle (tr-TR küçültme)', 'hesap', 'char.create', { name: 'IŞIKHAN', race: 'sancak', cls: 'mage', gender: 'f' }), 'name-taken', 'ad tekliği');
reddedilmeli(await adim('geçersiz görünüş', 'hesap', 'char.create', { name: 'Kurtulus', race: 'ocak', cls: 'yok' }), 'bad-look', 'görünüş');
beklenen(await adim('karakter listesi', 'hesap', 'char.list', {}), 'list');
beklenen(await adim('karakter seç', 'hesap', 'char.select', { id: String(PID) }), 'select');

// ---- Oyuncu işlemleri ----
beklenen(await gonder('giriş (ping)', { type: 'ping' }), 'ping');
beklenen(await gonder('öğreticiyi geç', { type: 'tut.skip' }), 'tut.skip');
reddedilmeli(await gonder('bilinmeyen işlem', { type: 'yok.boyle' }), 'bad-action', 'bilinmeyen');
reddedilmeli(await gonder('geliştirici işlemi kapalı (dev=false)', { type: 'dev.level', lvl: 30 }), 'forbidden', 'dev kapısı');
beklenen(await gonder('seviye 30 (dev)', { type: 'dev.level', lvl: 30 }, { dev: true }), 'dev.level');
beklenen(await gonder('kaynak ver (dev)', { type: 'dev.give' }, { dev: true }), 'dev.give');
beklenen(await gonder('nitelik ekle', { type: 'stat.add', stat: 'str', n: 5 }), 'stat.add');
reddedilmeli(await gonder('nitelik fazla', { type: 'stat.add', stat: 'vit', n: 999 }), 'bad-points', 'stat fazla');
beklenen(await gonder('yetenek düzeni otomatik', { type: 'loadout.auto' }), 'loadout.auto');
let z = beklenen(await gonder('kuşam ver (dev)', { type: 'dev.gear' }, { dev: true }), 'dev.gear');
const durum = () => z.state;
// Kuşanılmamış, kuşanılabilir bir silah: dev.gear'in verdiği kılıç
const kusamli = s => new Set(Object.values(s.heroes.h0.eq || {}));
const kilic = durum().items.find(x => x.b.startsWith('w:sword:') && !kusamli(durum()).has(x.id));
z = beklenen(await gonder('eşya kuşan', { type: 'item.equip', id: kilic.id }), 'item.equip');
const [yuva, eldeki] = Object.entries(z.state.heroes.h0.eq)[0];
z = beklenen(await gonder('eşya çıkar', { type: 'item.unequip', slot: yuva }), 'item.unequip');
z = beklenen(await gonder('eşya kuşan (geri)', { type: 'item.equip', id: eldeki, slot: yuva }), 'item.equip 2');
// Örs: rastgele (env.rand) başarı; artılı bir zırh
const zirh = z.state.items.find(x => x.b.startsWith('a:') && !kusamli(z.state).has(x.id));
for (let i = 0; i < 3; i++) z = await gonder(`örs güçlendir ${i + 1}`, { type: 'anvil.upgrade', id: zirh.id });
const satilik = z.state.items.filter(x => !kusamli(z.state).has(x.id) && x.b.startsWith('w:axe2')).map(x => x.id);
z = beklenen(await gonder('eşya sat', { type: 'item.sell', ids: satilik }), 'item.sell');
reddedilmeli(await gonder('kuşanılmış eşyayı sat', { type: 'item.sell', ids: [eldeki] }), 'item-equipped', 'kuşanılı sat');

// ---- Savaş: başlat → her hamle battle.act (kör tohum nonce) → bitir (sunucu tekrar oynatır) ----
async function savas(ad, baslat) {
  const s = beklenen(await gonder(`${ad}: başlat`, { type: 'battle.start', ...baslat }), ad);
  const b = s.result.battle, bt = new Battle(setupOf(b));
  bt.advance();
  let i = 0;
  while (!bt.over) {
    const c = bt.autoChoice(), r = beklenen(await gonder(`${ad}: hamle ${i + 1}`, { type: 'battle.act', id: b.id, i, c }, { ileri: 4000 }), 'battle.act');
    bt.advance(c, r.result.nz); i++;
  }
  return beklenen(await gonder(`${ad}: bitir`, { type: 'battle.finish', id: b.id, actions: [] }, { ileri: 4000 }), ad + ' bitir');
}
await savas('aşama 1-1', { mode: 'stage', stage: '1-1' });
await savas('aşama 1-2', { mode: 'stage', stage: '1-2' });
reddedilmeli(await gonder('bitmiş savaşı yeniden bildir', { type: 'battle.finish', id: 1, actions: [] }), 'no-battle', 'yinelenen bitir');
// Meydan: yapay rakipler (bots.js: kuşam seçiminde localeCompare, ad dizininde toLocaleLowerCase)
z = beklenen(await gonder('meydan listesi (yapay rakipler)', { type: 'arena.list' }), 'arena.list');
await savas('meydan düellosu', { mode: 'arena', opp: 0 });

// ---- Dünya (paylaşılan belgeler, yapay oyuncular) ----
beklenen(await gonder('sıralama', { type: 'rank.top' }), 'rank.top');
beklenen(await gonder('klan sıralaması', { type: 'clan.top' }), 'clan.top');
beklenen(await gonder('sohbet gönder', { type: 'chat.send', ch: 'g', text: 'Selam IŞIK yiğitler, 1.234 akçe!' }), 'chat.send');
beklenen(await gonder('sohbet oku', { type: 'chat.list', ch: 'g' }), 'chat.list');
beklenen(await gonder('posta kutusu', { type: 'mail.list' }), 'mail.list');
beklenen(await gonder('klan kur', { type: 'clan.create', name: 'Işık Obası' }), 'clan.create');
beklenen(await gonder('klan bağışı', { type: 'clan.donate', n: 5000 }), 'clan.donate');
// Günlük sınır iletisi sayıyı toLocaleString('tr-TR') ile biçimler (binlik ayırıcı '.')
for (let i = 0; ; i++) {
  const r = await gonder(`klan bağışı büyük ${i + 1}`, { type: 'clan.donate', n: 20000 });
  if (!r.ok) { reddedilmeli(r, 'daily-limit', 'bağış sınırı'); if (!/\d\.\d{3}/.test(r.message)) throw new Error('beklenen tr-TR biçimi yok: ' + r.message); break; }
  if (i > 20) throw new Error('bağış sınırına ulaşılamadı');
}
reddedilmeli(await gonder('promosyon kodu (tr-TR büyütme)', { type: 'promo.redeem', code: 'yiğit kodu' }), 'bad-code', 'promo');
// Pazar: hesap yaşı kapısı (dev=false) → 8 gün sonra yapay ilanlar (env.rand) → bir ilanı al
reddedilmeli(await gonder('pazar (hesap çok yeni)', { type: 'market.list' }), 'too-new', 'pazar yaşı');
z = beklenen(await gonder('pazar listesi (8 gün sonra)', { type: 'market.list' }, { ileri: 8 * 86400000 }), 'market.list');
const ilan = z.result.listings.filter(r => !r.mine).sort((a, b) => a.price - b.price)[0];
beklenen(await gonder('pazardan al', { type: 'market.buy', id: ilan.id }), 'market.buy');
beklenen(await gonder('maden topla', { type: 'mine.collect' }), 'mine.collect');
beklenen(await gonder('günlük çark', { type: 'wheel.spin', k: 'free' }), 'wheel.spin');
beklenen(await gonder('ayar', { type: 'settings.set', key: 'lang', value: 'tr' }), 'settings.set');

// ---- calc.js görünüm hesapları (son oyuncu durumu üzerinde; saf işlevler, zaman argümanla) ----
const CALC = await al('calc');
const son = JSON.parse(adimlar[adimlar.length - 1].cikti).state;
const hesaplar = [];
const hesap = (ad, ...a) => { const arg = JSON.stringify(a); hesaplar.push({ ad, arg, cikti: JSON.stringify(CALC[ad](...JSON.parse(arg)) ?? null) }); };
for (const id of ['1-1', '1-2', '1-3', '2-1', '9-9']) for (const t of [0, 1]) { hesap('stageOpen', son, id, t); hesap('bossAvailable', son, id, t); }
for (const t of [0, 1, 2]) hesap('tierOpen', son, t);
for (const dk of [0, 1, 37, 600, 6000]) { hesap('mineRate', son, saat + dk * 60000); hesap('mineStock', son, saat + dk * 60000); }
for (const f of ['ocak', 'sancak', 'yok']) hesap('marketTax', f);
for (const k of ['boss', 'gate', 'normal']) hesap('parTurns', { kind: k });
for (const [key, need] of [['win', 3], ['boss', 1], ['yok', 2]]) hesap('questProgress', son, { key, need });

writeFileSync(cikis, JSON.stringify({ surum: 1, adimlar, hesaplar }));
const tamam = adimlar.filter(a => JSON.parse(a.cikti).ok).length;
console.error(`dunya_kayit: ${hesaplar.length} calc.js hesabı`);
console.error(`dunya_kayit: ${adimlar.length} adım (${tamam} başarılı, ${adimlar.length - tamam} kural reddi), ${turler.size} eylem türü: ${[...turler.keys()].join(', ')}`);
