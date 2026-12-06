// B2 Ö1 · motor v93 "tek öldürücü olay" — sabit olay izleri ve simetri testleri (REV02 §1 zorunlu test listesi).
// Kurulum: gerçek bir Meydan kaydından (test/uyum/kayitlar/v90.json.gz) solo PvP şablonu; iki birimin statları/yetenekleri test için
// sabitlenir, hamleler elle verilir. Her senaryo v92 (eski kural) ve v93 ile koşulup olay akışı karşılaştırılır.
//   node --experimental-default-type=module test/birim/ls93_olay.mjs <oyun-son>
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son');
const B = await import(pathToFileURL(resolve(kok, 'shared', 'battle.js')));
const D = JSON.parse(zlib.gunzipSync(fs.readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../uyum/kayitlar/v90.json.gz'))));
const SABLON = D.kayitlar.find(k => k.mode === 'arena').setup;
let n = 0;
const tamam = (ad, f) => { f(); n++; console.log('GECTI', ad); };

function birim(o) {
  const t = structuredClone(SABLON.party[0]);
  return Object.assign(t, { cls: 'mage', specPath: null, lvl: 50, maxHp: 1000, atk: 100, mag: 100, def: 0, spd: 100, crit: 0, critDmg: 1.5,
    mods: { dr: 0, healPct: 0, steal: 0, burnPct: 0, debuffAcc: 0, ccAcc: 0 }, pen: 0, res: {}, fire: 0, bolt: 0, maxMp: 0, mpr: 0, mpc: {},
    skills: ['m_basic'], ccRes: 1 }, o);
}
function kur(v, a, b, ek = {}) {
  const s = structuredClone(SABLON);
  Object.assign(s, { v, party: [birim(a)], waves: [[{ ...birim(b), side: 'B' }]], turnCap: 45, ...ek });
  return s;
}
// Solo PvP'de hız kapalı; ilk hamleyi tohum belirler. Denetlenen taraf A (oyuncu), B rakip yapay zekâsıdır (kendi yetenekleriyle).
// kurIlk: A'nın İLK oynadığı tohum bulunur (saldiran = A, savunan = B).
function kurIlk(v, saldiran, savunan, ek = {}) {
  for (let t = ek.seed ?? 1000; ; t++) {
    const s = kur(v, saldiran, savunan, { ...ek, seed: t }), d = new B.Battle(structuredClone(s)), r = d.advance();
    if (!r.events.some(e => e.t === 'skill')) return s;
  }
}
// plan.ilk: A'nın sırayla kullanacağı yetenekler (hazır değilse temel saldırı); B yapay zekâyla oynar. auto: A da yapay zekâyla.
function oyna(s, plan, once, auto = false) {
  const b = new B.Battle(s), olaylar = [];
  if (once) once(b);
  let r = b.advance(), i = 0;
  olaylar.push(...r.events);
  while (!r.over && i < 90) {
    const u = b.pending, foe = b.units.find(x => x.id !== u.id), liste = plan.ilk || [u.skills[0].id], sk = liste[Math.min(i, liste.length - 1)];
    const hazir = u.skills.find(x => x.id === sk && x.cd === 0) ? sk : u.skills[0].id;
    r = b.advance(auto ? b.autoChoice() : [hazir, foe.id]); i++;
    olaylar.push(...r.events);
  }
  const ilkU = olaylar.find(e => e.t === 'skill')?.u;
  return { b, olaylar, sonuc: b.summary(), ilk: b.units.find(x => x.id === ilkU), ikinci: b.units.find(x => x.id !== ilkU) };
}
const dmgFx = (olaylar, uid, birimId) => olaylar.filter(e => e.t === 'skill' && e.u === uid).flatMap(e => e.fx.filter(f => f.k === 'dmg' && f.u === birimId));
const ilkSkill = (olaylar, uid) => olaylar.find(e => e.t === 'skill' && e.u === uid);

// A — çoklu vuruş (rastgele hedef yolu; bütün çoklu vuruşlu yetenekler 'random'): öldürücü olaydan sonra kalan vuruşlar kesilir
tamam('A: çoklu vuruş — öldürücü vuruştan sonra kalan vuruşlar v93\'te kesilir (v92\'de son karşılığa düşen rakibe işler)', () => {
  for (const v of [92, 93]) {
    const s = kurIlk(v, { mag: 3000, skills: ['m_basic', 'yildirim11'], maxHp: 50 }, { maxHp: 400, mag: 3000 });
    const { olaylar, ilk: A, ikinci: Bu } = oyna(s, { ilk: ['yildirim11'] });
    const ilk = ilkSkill(olaylar, A.id);
    const vurus = ilk.fx.filter(f => f.k === 'dmg' && f.u === Bu.id);
    assert.ok(olaylar.some(e => e.t === 'lastStand' && e.u === Bu.id), `v${v}: son karşılık tetiklenmeli`);
    if (v === 93) assert.equal(vurus.length, 1, 'v93: yalnız öldürücü vuruş işler');
    else assert.ok(vurus.length > 1, 'v92: kalan vuruşlar da işliyordu');
    if (v === 93) assert.ok(!ilk.fx.some(f => f.k === 'st' && f.u === Bu.id), 'v93: aynı eylemin etkileri (sersemletme) son karşılık verene işlemez');
  }
});

// A — öldürücü vuruşun aşırı hasarı iki tarafta aynı biçimde sayılır; ayna savaşlarda ilk oynayan üstünlüğü kalkar
tamam('A: ayna çoklu vuruş savaşlarında iki taraf da düşer; v93\'te aşırı hasar kıyası simetrik (ilk oynayan lehine değil)', () => {
  const say = v => {
    let ilk = 0, karsi = 0, ber = 0;
    for (let k = 0; k < 400; k++) {
      const s = kur(v, { mag: 1500, skills: ['m_basic', 'yildirim11'], maxHp: 300, crit: 0.3 },
        { mag: 1500, skills: ['m_basic', 'yildirim11'], maxHp: 300, crit: 0.3 }, { seed: 7000 + k });
      const r = oyna(s, {}, null, true);
      if (!r.olaylar.some(e => e.t === 'lastStand')) continue;
      const ilkTaraf = r.ilk.side, sonuc = r.sonuc;
      if (sonuc.winner === 'D') ber++; else if (sonuc.winner === ilkTaraf) ilk++; else karsi++;
    }
    return { ilk, karsi, ber };
  };
  const a = say(92), c = say(93);
  const pay = x => x.ilk / Math.max(1, x.ilk + x.karsi);
  assert.ok(pay(a) > 0.75, `v92 ilk oynayan payı yüksek olmalıydı: ${JSON.stringify(a)}`);
  assert.ok(pay(c) > 0.4 && pay(c) < 0.6, `v93 ilk oynayan payı ~%50 olmalı: ${JSON.stringify(c)}`);
});

// B — son karşılık verenin bekleyen süren hasarı işlenmez ve sayılmaz
tamam('B: son karşılıkta bekleyen yanık v93\'te işlenmez ve kıyasa eklenmez (v92\'de bir tur fazla sayılıyordu)', () => {
  for (const v of [92, 93]) {
    const s = kurIlk(v, { mag: 900, maxHp: 40 }, { maxHp: 300, mag: 3000 });
    const ikinciTaraf = 'B';
    const { olaylar, ikinci: Bu } = oyna(s, { ilk: ['m_basic'] }, bt => {
      bt.units.find(x => x.side === ikinciTaraf).st.push({ s: 'burn', t: 3, v: 77, fresh: false });
    });
    const ls = olaylar.findIndex(e => e.t === 'lastStand' && e.u === Bu.id);
    assert.ok(ls >= 0, `v${v}: son karşılık`);
    const tur = olaylar.slice(ls).find(e => e.t === 'turn' && e.u === Bu.id);
    const yanik = (tur?.ticks || []).filter(t => t.s === 'burn');
    if (v === 93) assert.equal(yanik.length, 0, 'v93: süren hasar işlenmez');
    else assert.equal(yanik.length, 1, 'v92: süren hasar işleniyordu');
  }
});

// C — öldürücü vuruşta silah efekti ve kritik yanık
tamam('C: son karşılığı tetikleyen vuruşta silah efekti ve kritik yanık v93\'te çalışmaz (karşılık verenin öldürücü vuruşuyla aynı)', () => {
  for (const v of [92, 93]) {
    const s = kurIlk(v, { mag: 600, maxHp: 40, wfx: 'poison', crit: 1, mods: { dr: 0, healPct: 0, steal: 0, burnPct: 0, debuffAcc: 0, ccAcc: 0, critBurn: 1 } },
      { maxHp: 300, mag: 3000 });
    const { olaylar, ilk: A, ikinci: Bu } = oyna(s, { ilk: ['m_basic'] });
    const ilk = ilkSkill(olaylar, A.id);
    const efx = ilk.fx.filter(f => f.u === Bu.id && (f.efx || (f.k === 'st' && f.s === 'burn')));
    if (v === 93) assert.equal(efx.length, 0, 'v93: öldürücü vuruşta yan etki yok');
    else assert.ok(efx.length >= 1, 'v92: ilk oynayanın öldürücü vuruşunda yan etki çalışıyordu');
  }
});

// Kalkan: öldürücü vuruşu kısmen emen kalkan; aşırı hasar kalkandan sonraki net hasardan
tamam('Kalkan son vuruşu kısmen emer: aşırı hasar = net hasar − önceki can (v93)', () => {
  const s = kurIlk(93, { mag: 900, maxHp: 40 }, { maxHp: 300, mag: 3000 });
  const ikinciTaraf = 'B';
  let onceCan = 0;
  const { olaylar, ilk: A, ikinci: Bu } = oyna(s, { ilk: ['m_basic'] }, bt => {
    const x = bt.units.find(y => y.side === ikinciTaraf); x.st.push({ s: 'shield', t: 3, v: 100, fresh: false }); onceCan = x.hp;
  });
  const f = dmgFx(olaylar, A.id, Bu.id)[0];
  const ls = olaylar.find(e => e.t === 'lastStand' && e.u === Bu.id);
  assert.ok(f.abs > 0, 'kalkan emdi');
  assert.equal(ls.overkill, Math.max(0, Math.round(f.amt - f.abs - onceCan)));
});

// Beraberlik: eşit aşırı hasar → D
tamam('Beraberlik: eşit aşırı hasar D sonucunu verir', () => {
  const s = kur(93, { spd: 300, mag: 1000, maxHp: 100 }, { maxHp: 100, mag: 1000 });
  const b = new B.Battle(s);
  let r = b.advance();
  const A = b.units.find(x => x.side === 'A'), Bu = b.units.find(x => x.side === 'B');
  // iki tarafı elle aynı aşırı hasarla düşür: kıyas kuralının kendisi
  Bu.lastStand = true; Bu.hp = 1; Bu.lsOverkill = 50; A.alive = false; A.hp = 0; A.lsOverkill = 50;
  b.settle();
  assert.equal(b.summary().winner, 'D');
  void r;
});

// 45 aktör hamlesi sınırı: tur sınırında son karşılık yok (eski kural aynen)
tamam('turnCap: sınıra ulaşılmışken öldürücü vuruş son karşılık tetiklemez (v92 = v93)', () => {
  for (const v of [92, 93]) {
    const s = kurIlk(v, { mag: 900, maxHp: 40 }, { maxHp: 300, mag: 3000 }, { turnCap: 1 });
    const { olaylar } = oyna(s, { ilk: ['m_basic'] });
    assert.ok(!olaylar.some(e => e.t === 'lastStand'), `v${v}`);
  }
});

// Evcil hayvan hamlesi son karşılığı tetikleyebilir; v93'te de karşılık hakkı korunur
tamam('Evcil hayvan vuruşu son karşılığı tetikler; karşılık eylemi kaldırılmaz (v93)', () => {
  const s = kurIlk(93, { mag: 1, atk: 5000, maxHp: 40, pet: { id: 'test', name: 'Test', kind: 'strike', every: 1, pct: 100 } },
    { maxHp: 300, mag: 3000 });
  const { olaylar, ikinci: Bu } = oyna(s, { ilk: ['m_basic'] });
  const lsI = olaylar.findIndex(e => e.t === 'lastStand' && e.u === Bu.id);
  assert.ok(lsI >= 0 && olaylar.slice(0, lsI).reverse().find(e => e.t === 'pet' || e.t === 'skill').t === 'pet', 'pet tetikledi');
  assert.ok(olaylar.slice(lsI).some(e => e.t === 'skill' && e.u === Bu.id), 'son karşılık eylemi yapıldı');
});

// Taraflar ters çevrilmiş eşli savaş: aynı iki yapılandırma, ilk oynayan değişince (A↔B) sonuçlar ilk oynayana göre aynalanmalı.
// v93'te öldürücü olay muhasebesi iki taraf için aynı olduğundan, son karşılıkla biten eşli savaşlarda "ilk oynayan kazanır" oranı
// iki sıralamada da yakın; v92'de ilk oynayan lehine kayıyordu.
tamam('Ters çevrilmiş eşli savaşlar: aynı iki yapılandırma A↔B yer değiştirince son karşılık kıyası ilk oynayana göre simetrik (v93)', () => {
  const x = { mag: 900, maxHp: 250, crit: 0.2, skills: ['m_basic', 'yildirim11'] }, y = { mag: 1100, maxHp: 230, crit: 0.1, skills: ['m_basic', 'yildirim11'] };
  const say = (v, a, b) => { let ilk = 0, top = 0;
    for (let k = 0; k < 300; k++) { const r = oyna(kur(v, a, b, { seed: 9100 + k }), {}, null, true);
      if (!r.olaylar.some(e => e.t === 'lastStand') || r.sonuc.winner === 'D') continue; top++; if (r.sonuc.winner === r.ilk.side) ilk++; }
    return ilk / Math.max(1, top); };
  const p93 = [say(93, x, y), say(93, y, x)], p92 = [say(92, x, y), say(92, y, x)];
  assert.ok(p93.every(p => p > 0.3 && p < 0.7), `v93 ${p93}`);
  assert.ok(p92.every(p => p > p93[0] && p > p93[1]), `v92 ${p92} > v93 ${p93}`);
});

// Oto karar kopyası (fork) gerçek savaşla aynı son karşılık muhasebesini kullanır
tamam('fork: değerlendirme kopyasında öldürücü olay kuralı gerçek savaşla aynı (kalan vuruş yok, son karşılık var)', () => {
  const s = kurIlk(93, { mag: 3000, skills: ['m_basic', 'yildirim11'], maxHp: 50 }, { maxHp: 400, mag: 3000 });
  const b = new B.Battle(s);
  b.advance();
  const A = b.pending, Bu = b.units.find(x => x.id !== A.id);
  const f = b.fork();
  f.perform(f.units.find(x => x.id === A.id), 'yildirim11', Bu.id);
  const vurus = f.events.filter(e => e.t === 'skill').flatMap(e => e.fx.filter(x => x.k === 'dmg' && x.u === Bu.id));
  assert.equal(vurus.length, 1);
  assert.ok(f.units.find(x => x.id === Bu.id).lastStand);
  assert.ok(b.worth(f, f.units.find(x => x.id === A.id)) > b.worth(b, A), 'worth öldürücü hamleyi ödüllendirir');
});

// PvE dokunulmaz: aynı kurulum solo PvP değilse v92 = v93 (çoklu dalga)
tamam('PvE/çok dalga: v93 kuralı devreye girmez, olaylar v92 ile aynı', () => {
  const mk = v => kur(v, { mag: 3000, skills: ['m_basic', 'yildirim11'], maxHp: 500 }, { maxHp: 400, mag: 200, cls: null, mon: 1 }, { drawOnCap: false });
  const a = oyna(mk(92), { ilk: ['yildirim11', 'm_basic'] }), c = oyna(mk(93), { ilk: ['yildirim11', 'm_basic'] });
  assert.equal(JSON.stringify(a.olaylar), JSON.stringify(c.olaylar));
});
console.log(`ls93_olay: ${n} test GECTI`);
