// Üçüncü tur · iş 3 sınır denemeleri. Her deneme yasal bir kayıt anlığının TAZE KOPYASINDA, yalnız oyunun kendi komutlarıyla çalışır;
// kayıt düzenleme, dev.*, bedava kaynak yok. Desteklenen test saati: Date.now / env.now ileri alınır (geri alınmaz).
// Kullanım: node sinir.mjs <oyun-son> <agu_kayit_018.json> <s12_son.json> <çıktı.json>
import { readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const [ROOT, AGU, S12, OUT] = process.argv.slice(2);
const R = resolve(ROOT), imp = n => import(pathToFileURL(resolve(R, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['memstore', 'world', 'battle', 'modes', 'rng', 'content', 'meta', 'anagorev', 'destan', 'zones'].map(imp)));
const sha = f => createHash('sha256').update(readFileSync(f)).digest('hex');
const sonuc = { kok: { oyun_son: ROOT, agu: { dosya: AGU.split('/').pop(), sha: sha(AGU) }, s12: { dosya: S12.split('/').pop(), sha: sha(S12) } }, denemeler: [] };
let basarisiz = 0;

function kopya(kayit, t0, tohum) {
  const s = new M.MemoryStore(); s.load(JSON.parse(readFileSync(kayit, 'utf8')).dump);
  let now = t0, t = tohum, kesin = null; Date.now = () => now;
  const ortam = () => { const r = M.rng((++t) >>> 0), z = M.rng((t ^ 0x5bd1e995) >>> 0); return { now, rand: r, nonce: () => Math.floor(z() * 4294967296), acct: 'local', kor: true, localRunes: true, bots: true, dev: false }; };
  const yap = async o => { now = kesin ?? now + 3000; kesin = null; Date.now = () => now; try { return { ok: true, r: (await M.dispatch(s, 1, o, ortam())).result }; } catch (e) { if (!e?.code) throw e; return { ok: false, kod: e.code }; } };
  return { yap, durum: async () => (await s.byId(1)).state, saat: x => { if (x <= now) throw new Error('saat geri alınamaz'); kesin = x; } /* sonraki komut tam x anında */, simdi: () => now };
}
const cuzdan = p => ({ akce: p.akce, yakut: p.yakut, energy: p.energy, san: p.san, stones: [...(p.stones || [])], charms: p.charms || 0, items: p.items.length });
function deneme(ad) { const adimlar = []; const d = { ad, adimlar, gecti: true };
  d.bekle = (ne, gercek, beklenen) => { const ok = JSON.stringify(gercek) === JSON.stringify(beklenen); adimlar.push({ ne, gercek, beklenen, ok }); if (!ok) { d.gecti = false; } return ok; };
  d.not = (ne, deger) => adimlar.push({ ne, deger });
  sonuc.denemeler.push(d); return d; }
// Savaşı elle karar politikasıyla oynatır (devam.mjs ile aynı yöntem, küçük K)
async function oyna(K, b, rnd) {
  const setup = M.setupOf(b), m = new M.Battle(setup); let r = m.advance(); const acts = [], nzs = [];
  while (!r.over && acts.length < 3000) {
    let c = m.autoChoice();
    if (m.pending?.side === 'A') { const u = m.pending, A = []; for (const id of m.usable(u)) for (const t of m.targetsFor(u, id)) A.push([id, t]);
      for (const k of ['hp', 'mp']) if (m.canDrink?.(u, k)) A.push(['@' + k, 0]);
      if (A.length > 1) { let bv = -Infinity; for (const a of A) { let v = 0; for (let k = 0; k < 6; k++) { const x = new M.Battle(setup); let q = x.advance(); for (let i = 0; i < acts.length; i++) q = x.advance(acts[i], nzs[i]); q = x.advance(a, Math.floor(rnd() * 4294967296)); for (let s2 = 0; s2 < 40 && !q.over; s2++) q = x.advance(x.autoChoice(), Math.floor(rnd() * 4294967296)); v += q.over ? (q.over === 'A' ? 100 : -100) : x.worth(x, x.units.find(y => y.side === 'A')); } if (v > bv) { bv = v; c = a; } } } }
    const h = await K.yap({ type: 'battle.act', id: b.id, i: acts.length, c }); if (!h.ok) return { hata: h.kod };
    acts.push(c); nzs.push(h.r.nz); r = m.advance(c, h.r.nz);
  }
  return K.yap({ type: 'battle.finish', id: b.id, actions: acts });
}

// ---- 1. Ortak günlük sefer hakkı 99/100/101 (aşama + seri savaş + Yeraltı Ocağı) ve TSİ gün sınırı ----
{
  const d = deneme('gunluk_ortak_99_100_101'), K = kopya(AGU, 1796204040000 + 60000, 5100000);
  let p = await K.durum(); const gun = p.daily.day;
  d.bekle('başlangıç farmRuns', M.farmRuns(p), 99);
  const yildizli = Object.keys(p.stages).filter(id => p.stages[id] === 3 && M.stageDef(id).kind !== 'boss').at(-1);
  d.not('seri savaş aşaması', yildizli);
  const sw = await K.yap({ type: 'battle.sweep', stage: yildizli, n: 3 });
  d.bekle('100. giriş seri savaşla: ok/koşu/sınır', [sw.ok, sw.r?.runs, !!sw.r?.dailyCap], [true, 1, true]);
  p = await K.durum(); d.bekle('farmRuns 100', M.farmRuns(p), 100);
  for (const [ne, o] of [['101. aşama', { type: 'battle.start', stage: '1-1' }], ['101. Yeraltı Ocağı', { type: 'battle.start', mode: 'depth' }], ['101. seri savaş', { type: 'battle.sweep', stage: yildizli, n: 1 }]]) {
    const r = await K.yap(o); d.bekle(ne + ' reddi', [r.ok, r.kod], [false, 'farm-daily-cap']); }
  p = await K.durum(); d.bekle('ret sayacı değiştirmez', M.farmRuns(p), 100);
  const ertesi = M.dayStart(gun + 1);
  K.saat(ertesi - 1000); // 23:59:59 TSİ
  let r = await K.yap({ type: 'battle.start', stage: '1-1' }); d.bekle('23:59:59 TSİ hâlâ ret', [r.ok, r.kod, new Date(K.simdi()).toISOString()], [false, 'farm-daily-cap', new Date(ertesi - 1000).toISOString()]);
  K.saat(ertesi);
  r = await K.yap({ type: 'battle.start', stage: '1-1' }); d.bekle('00:00:00 TSİ yeni gün açılır', [r.ok, new Date(K.simdi()).toISOString()], [true, new Date(ertesi).toISOString()]);
  p = await K.durum(); d.bekle('yeni gün farmRuns', [p.daily.day, M.farmRuns(p)], [gun + 1, 1]);
}

// ---- 2. Haftalık görev ödülü ve bonus: tek ödeme, yeniden alma reddi, pazartesi 00:00 TSİ yenilenmesi ----
{
  const d = deneme('haftalik_odul_tek_odeme'), K = kopya(S12, 1800472269000 + 60000, 5200000);
  let p = await K.durum();
  const hazir = M.WEEKLY.filter(q => M.weeklyProgress(p, q) >= q.need && !p.weekly?.done?.[q.id]).map(q => q.id);
  d.not('hazır haftalık görevler', hazir); d.not('hafta', M.weekKey(K.simdi()));
  if (!hazir.length) d.bekle('en az bir hazır haftalık görev', 0, 1);
  for (const id of hazir) {
    const once = cuzdan(await K.durum()); const a = await K.yap({ type: 'weekly.claim', id }); const ara = cuzdan(await K.durum());
    const b = await K.yap({ type: 'weekly.claim', id }); const son = cuzdan(await K.durum());
    d.bekle(`${id} ilk alım ok, ikinci 'claimed'`, [a.ok, b.ok, b.kod], [true, false, 'claimed']);
    d.bekle(`${id} ikinci alım cüzdanı değiştirmez`, son, ara);
    d.not(`${id} ödeme farkı`, Object.fromEntries(Object.keys(once).map(k => [k, JSON.stringify(ara[k]) === JSON.stringify(once[k]) ? 0 : [once[k], ara[k]]]).filter(([, v]) => v)));
  }
  p = await K.durum();
  if (M.periodBonusReady(p, 'weekly')) {
    const a = await K.yap({ type: 'weekly.bonus' }); const ara = cuzdan(await K.durum()); const b = await K.yap({ type: 'weekly.bonus' });
    d.bekle('haftalık bonus ilk ok, ikinci claimed', [a.ok, b.ok, b.kod], [true, false, 'claimed']); d.bekle('bonus ikinci alım cüzdanı değiştirmez', cuzdan(await K.durum()), ara);
  } else { const b = await K.yap({ type: 'weekly.bonus' }); d.not('haftalık bonus hazır değil', b.kod); }
  const pzt = M.nextWeekAt(K.simdi());
  K.saat(pzt - 1000);
  { const id = hazir[0] || 'win'; const b = await K.yap({ type: 'weekly.claim', id }); d.bekle('pazar 23:59:59 TSİ hâlâ claimed', [b.kod, new Date(K.simdi()).toISOString()], [hazir.length ? 'claimed' : b.kod, new Date(pzt - 1000).toISOString()]); }
  K.saat(pzt);
  { await K.yap({ type: 'ping' }); p = await K.durum(); const id = hazir[0] || 'win';
    d.bekle('pazartesi 00:00 TSİ: done sıfır, ilerleme sıfır', [!!p.weekly?.done?.[id], M.weeklyProgress(p, M.WEEKLY.find(q => q.id === id))], [false, 0]);
    const b = await K.yap({ type: 'weekly.claim', id }); d.bekle('yeni haftada eski ödül yeniden alınamaz (not-done)', [b.ok, b.kod], [false, 'not-done']); }
}

// ---- 3. Ana görev m56 tek ödeme ve m57–64 erişimi ----
{
  const d = deneme('m56_tek_odeme_ve_m57_64'), K = kopya(S12, 1800472269000 + 60000, 5300000);
  let p = await K.durum();
  d.bekle('m56 yapılmış', M.mqState(p, M.MQ.find(n => n.id === 'm56')), 'done');
  const once = cuzdan(p); const r = await K.yap({ type: 'mq.claim', id: 'm56' });
  d.bekle('m56 yeniden alma reddi', [r.ok, r.kod], [false, 'claimed']); d.bekle('m56 reddi cüzdanı değiştirmez', cuzdan(await K.durum()), once);
  p = await K.durum();
  const tablo = M.MQ.filter(n => /^m(5[7-9]|6[0-4])$/.test(n.id)).map(n => ({ id: n.id, ad: n.ad, durum: M.mqState(p, n), ilerleme: M.mqProgress ? M.mqProgress(p, n) : null, gerek: n.need }));
  d.not('m57–64 durum tablosu', tablo);
  d.bekle('m57–64 hiçbiri kilitli değil (m56 sonrası açık)', tablo.filter(x => x.durum === 'locked').map(x => x.id), []);
  for (const x of tablo.filter(x => x.durum === 'open')) { const r2 = await K.yap({ type: 'mq.claim', id: x.id }); d.bekle(`${x.id} tamamlanmadan alınamaz`, [r2.ok, r2.kod], [false, 'not-done']); }
  for (const x of tablo.filter(x => x.durum === 'done')) { const r2 = await K.yap({ type: 'mq.claim', id: x.id }); d.bekle(`${x.id} yeniden alınamaz`, [r2.ok, r2.kod], [false, 'claimed']); }
  d.bekle('reddedilen alımlar cüzdanı değiştirmez', cuzdan(await K.durum()), once);
  // Adsız erişimi: Sisli Çukur 4-25 (m56 kapısı) yeniden giriş ve Kül Kulesi (65 sonrası)
  const a = await K.yap({ type: 'battle.start', stage: '4-25' }); d.not('4-25 Adsız yeniden giriş (Olağan)', { ok: a.ok, kod: a.kod || null, baslik: a.r?.battle?.title || null });
}

// ---- 4. Destan VIII → sonsöz → yeniden giriş: hikâye yeniden oynanır, ilk bitiriş ödülü tekrar verilmez ----
{
  const d = deneme('destan_viii_yeniden_giris'), K = kopya(S12, 1800472269000 + 60000, 5400000);
  let p = await K.durum(); const C = M.DESTAN_BY[8];
  d.bekle('VIII bitmiş ve açık', [M.chapterDone(p, 8), M.chapterOpen(p, 8)], [true, true]);
  d.not('VIII ilk bitiriş ödülü (tanım)', C.reward); d.not('sonsöz satır sayısı (TR, iki halk)', [C.tale?.ocak?.outro?.length, C.tale?.sancak?.outro?.length]);
  const once = cuzdan(p);
  const st = await K.yap({ type: 'battle.start', mode: 'destan', ch: 8 });
  d.bekle('yeniden giriş başlar', st.ok, true);
  if (st.ok) {
    const f = await oyna(K, st.r.battle, M.rng(5400777));
    d.not('yeniden oynanış sonucu', { win: f.r?.win ?? null, first: f.r?.first ?? null, loot: f.r?.loot ?? null, akce: f.r?.akce ?? null, xp: f.r?.xp ?? null, hata: f.hata || f.kod || null });
    p = await K.durum(); const son = cuzdan(p);
    d.bekle('first=false', f.r?.first, false);
    d.bekle('akçe/yakut ilk bitiriş ödülü kadar artmaz', [son.akce - once.akce >= 40000, son.yakut - once.yakut >= 100], [false, false]);
    d.bekle('yeniden oynanış hiçbir kaynak vermez (P35 R15)', son, { ...once, energy: son.energy });
    d.bekle('done hâlâ 1', p.destan.done[8], 1);
  }
}

sonuc.gecen = sonuc.denemeler.filter(x => x.gecti).length; sonuc.toplam = sonuc.denemeler.length;
for (const x of sonuc.denemeler) { delete x.bekle; delete x.not; if (!x.gecti) basarisiz++; }
writeFileSync(OUT, JSON.stringify(sonuc, null, 1));
console.log(JSON.stringify({ gecen: sonuc.gecen, toplam: sonuc.toplam, basarisiz: sonuc.denemeler.filter(x => !x.gecti).map(x => [x.ad, x.adimlar.filter(a => a.ok === false).map(a => a.ne)]) }));
process.exit(basarisiz ? 1 : 0);
