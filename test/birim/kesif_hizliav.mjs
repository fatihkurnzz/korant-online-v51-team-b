// Keşif ve Hızlı Av kuralları (FABLE nihai uygulama): otoriter zaman, tek ödül, savaş kilidi, ortak 300 sn bekleme,
// token / Premium hakkı, eski kayıt, eşzamanlı istek, gün değişimi, dolu çanta.
//   node test/birim/kesif_hizliav.mjs <oyun-son>
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2] || 'oyun-son'), load = n => import(pathToFileURL(resolve(kok, 'shared', n + '.js')));
const [{ MemoryStore }, { dispatch }, { newPlayer, tick }, { rng }, C, { KESIF, HAV }, { kesifReward, havTarget }, Z] = await Promise.all(['memstore', 'world', 'state', 'rng', 'content', 'kesif', 'kesifops', 'zones'].map(load));
const DK = 60000, SA = 3600000, D = 86400000, T0 = Date.UTC(2026, 11, 9, 9);
const store = new MemoryStore();
let now = T0, sira = 0, n = 0;
const ok = (v, m) => { assert.ok(v, m); n++; }, es = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const yeni = async (ad, kur = () => {}) => { const p = newPlayer({ name: ad, faction: 'sancak', cls: 'warrior' }, T0 - 10 * D); p.tut.end = 'skip'; p.lvl = 30; p.akce = 5000; tick(p, T0); kur(p); return (await store.create(ad, p)).id; };
const act = async (pid, type, args = {}) => (await dispatch(store, pid, { type, ...args }, { now, rand: rng(1000 + sira++), dev: false, bots: false })).result;
const hata = async (f, kod) => { await assert.rejects(f, e => e.code === kod, kod); n++; };
const kayit = async id => (await store.byId(id)).state;
const baslat = async (id, args) => { await act(id, 'battle.start', args); return (await kayit(id)).battle?.id > 0; };
const degis = async (id, f) => { const r = await store.byId(id); f(r.state); ok(await store.commit([{ t: 'player', id, state: r.state, ver: r.ver }]), 'fikstür yazıldı'); };
// Güçlü oyuncu: ilk 9 aşama 3 yıldız, hedef 1-6..; seviye 30 → 1. bölgede güvenilir zafer
const guclu = p => { for (let i = 1; i <= 9; i++) p.stages[`1-${i}`] = 3; p.energy = 120; };

// ---------- 1) Eski kayıt: alanlar güvenli varsayılanla tamamlanır, ilerleme korunur ----------
const E = await yeni('Eski Kayit', p => { guclu(p); delete p.kesif; delete p.hav; delete p.avTok; });
const e0 = await kayit(E); ok(e0.kesif === undefined && e0.hav === undefined, 'fikstür: eski kayıtta alan yok');
const bilgi0 = await act(E, 'quick.info');
ok(bilgi0.stage === '1-9' || bilgi0.stage === '1-11' || typeof bilgi0.stage === 'string', 'eski kayıtta Hızlı Av bilgisi çalışır');
await act(E, 'kesif.start', { dur: 'k15' });
const e1 = await kayit(E); ok(e1.kesif && e1.hav && e1.avTok === 0 && e1.stages['1-9'] === 3, 'eski kayıt: alanlar eklendi, yıldızlar duruyor');
now += 16 * DK; await act(E, 'kesif.claim', { id: e1.kesif.id });

// ---------- 2) Keşif: süreler, Premium, kilit, erken dönüş, tek ödül ----------
const A = await yeni('Kesif A', guclu);
await hata(() => act(A, 'kesif.start', { dur: 'k2' }), 'bad-dur');
await hata(() => act(A, 'kesif.start', { dur: '__proto__' }), 'bad-dur');
await hata(() => act(A, 'kesif.start', { dur: 'k24' }), 'no-premium');
await hata(() => act(A, 'kesif.claim'), 'no-kesif');
await hata(() => act(A, 'kesif.cancel'), 'no-kesif');
const a0 = await kayit(A), bek = kesifReward(a0, 'k1', 1);
ok(bek.xp > 0 && bek.akce > 0, 'ödül önizlemesi pozitif');
const st = (await act(A, 'kesif.start', { dur: 'k1' })).kesif;
ok(st.end - st.start === SA && st.mult === 1 && st.xp === bek.xp && st.akce === bek.akce, 'başlangıçta süre ve ödül sabitlendi');
const a1 = await kayit(A); ok(a1.energy === a0.energy, 'keşif enerji harcamaz');
await hata(() => act(A, 'kesif.start', { dur: 'k15' }), 'kesif-active');
// bütün savaş girişleri kapalı (sunucu kuralı), diğer işlemler açık
for (const args of [{ stage: '1-1' }, { mode: 'well' }, { mode: 'depth' }, { mode: 'kule' }, { mode: 'arena', opp: 1 }, { mode: 'rift' }, { mode: 'seal' }, { mode: 'yemin' }, { mode: 'banner' }, { mode: 'siege' }, { mode: 'akin' }, { mode: 'clanboss' }, { mode: 'baskin' }, { mode: 'anit' }, { mode: 'destan' }, { mode: 'live' }, { mode: 'worm' }])
  await hata(() => act(A, 'battle.start', args), 'kesif');
await hata(() => act(A, 'battle.sweep', { stage: '1-1', n: 1 }), 'kesif');
await hata(() => act(A, 'quick.run'), 'kesif');
await hata(() => act(A, 'coop.join'), 'kesif');
ok((await act(A, 'quick.info')).why === 'kesif', 'Hızlı Av bilgisi keşif kilidini bildirir');
await act(A, 'mine.collect'); n++; // savaş dışı işlem açık
await hata(() => act(A, 'kesif.claim', { id: st.id }), 'kesif-active');
// doğal enerji yenilenmesi keşifte sürer
await degis(A, p => { p.energy = 10; p.energyAt = now; });
now += 30 * DK;
await act(A, 'mine.collect');
ok((await kayit(A)).energy === 10 + Math.floor(30 * DK / C.ENERGY.regenMs), 'keşif sırasında enerji yenilenir');
// erken dönüş: sıfır ödül, kilit kalkar
const a2 = await kayit(A);
const er = await act(A, 'kesif.cancel');
const a3 = await kayit(A);
ok(er.early && a3.kesif === null && a3.xp === a2.xp && a3.akce === a2.akce && a3.lvl === a2.lvl, 'erken dönüş: ödül yok');
await hata(() => act(A, 'kesif.claim', { id: st.id }), 'no-kesif');
await degis(A, p => { p.energy = 120; });
ok(await baslat(A, { stage: '1-1' }), 'erken dönüşten sonra savaş açılır');
await hata(() => act(A, 'kesif.start', { dur: 'k15' }), 'in-battle'); // etkin savaş varken keşif başlamaz
await act(A, 'battle.abandon', { id: (await kayit(A)).battle.id });
// tam keşif: bitiş anı, tek ödül, yinelenen istek
const s2 = (await act(A, 'kesif.start', { dur: 'k15' })).kesif;
now = s2.end - 1; await hata(() => act(A, 'kesif.claim', { id: s2.id }), 'kesif-active'); await hata(() => act(A, 'battle.start', { stage: '1-1' }), 'kesif');
now = s2.end; // bitiş anı: erken dönüş artık yok, kilit kalktı, yeni keşif ödül alınmadan başlamaz
await hata(() => act(A, 'kesif.cancel'), 'kesif-done');
await hata(() => act(A, 'kesif.start', { dur: 'k15' }), 'kesif-claim');
const b0 = await kayit(A);
ok(await baslat(A, { stage: '1-1' }), 'süre dolunca savaş kilidi kendiliğinden kalkar (ödül beklerken)');
await act(A, 'battle.abandon', { id: (await kayit(A)).battle.id });
const b1 = await kayit(A);
// eşzamanlı 16 teslim isteği: tek ödeme
const sonuc = await Promise.allSettled(Array.from({ length: 16 }, () => act(A, 'kesif.claim', { id: s2.id })));
const b2 = await kayit(A);
ok(sonuc.every(r => r.status === 'fulfilled' || r.reason.code === 'conflict'), 'yinelenen teslim: makbuz ya da eşzamanlılık reddi');
const tes = sonuc.filter(r => r.status === 'fulfilled').map(r => r.value);
es(tes.filter(v => !v.done).length, 1, 'tek gerçek teslim');
ok((await act(A, 'kesif.claim', { id: s2.id })).done, 'sonradan yinelenen istek makbuz döndürür');
ok(b2.akce - b1.akce === s2.akce && b2.kesif === null && b2.kesifGot.id === s2.id, 'akçe bir kez verildi');
ok(tes.every(v => v.xp === tes[0].xp && v.akce === s2.akce), 'makbuz aynı ödülü gösterir');
await hata(() => act(A, 'kesif.claim', { id: s2.id + 99 }), 'no-kesif');
await hata(() => act(A, 'kesif.claim'), 'no-kesif');
// dolu çanta ödülü kaybettirmez (ödül eşya içermez; teslim yine tek)
const s3 = (await act(A, 'kesif.start', { dur: 'k15' })).kesif; now = s3.end + 5;
await degis(A, p => { while (p.items.length < C.BAG_LIMIT) p.items.push({ id: p.nextItem++, b: p.items[0]?.b || 'w:sword:1', g: 0, p: 1 }); });
const c0 = await kayit(A); const cl = await act(A, 'kesif.claim', { id: s3.id }); const c1 = await kayit(A);
ok(c1.akce - c0.akce === s3.akce && c1.items.length === C.BAG_LIMIT && cl.akce === s3.akce, 'dolu çantada ödül eksiksiz teslim edildi');
await degis(A, p => { p.items.length = 4; });
// V7 F02: eski (s3) ya da uydurma kimlikle gelen istek yeni etkin keşfi tüketmez/bozmaz
const s5 = (await act(A, 'kesif.start', { dur: 'k15' })).kesif; now = s5.end + 5;
const d0 = await kayit(A);
ok((await act(A, 'kesif.claim', { id: s3.id })).done === true, 'eski kimlik: eski makbuz döner');
await hata(() => act(A, 'kesif.claim', { id: s5.id + 77 }), 'kesif-id');
await hata(() => act(A, 'kesif.cancel', { id: s3.id }), 'kesif-id');
const d1 = await kayit(A); ok(d1.kesif && d1.kesif.id === s5.id && d1.akce === d0.akce && d1.xp === d0.xp, 'etkin keşif ve ödül dokunulmadı');
ok((await act(A, 'kesif.claim', { id: s5.id })).akce === s5.akce, 'doğru kimlikle ödül bir kez alınır');

// ---------- 3) Premium: 24 saat, 2× başlangıçta sabit, gün değişimi ----------
const P = await yeni('Kesif P', p => { guclu(p); p.premium = { tier: 1, until: now + 2 * SA }; });
const p0 = await kayit(P), tek = kesifReward(p0, 'k24', 1);
const s4 = (await act(P, 'kesif.start', { dur: 'k24' })).kesif;
ok(s4.mult === 2 && s4.prem === 1 && Math.abs(s4.xp - 2 * tek.xp) <= 1 && Math.abs(s4.akce - 2 * tek.akce) <= 1, 'Premium 2× ve 24 saat');
now = s4.end + DK; // üyelik bitti, gün değişti, yeniden giriş
const p1 = await kayit(P); const cl4 = await act(P, 'kesif.claim', { id: s4.id }); const p2 = await kayit(P);
ok(p2.akce - p1.akce === s4.akce && cl4.mult === 2, 'üyelik sonradan bitse de başlangıçtaki 2× ödenir');
await hata(() => act(P, 'kesif.start', { dur: 'k24' }), 'no-premium');
// verim (kullanıcı kararı 10.12.2026): sık giren oyuncu ödüllendirilir → saatlik verim kısa sürede daha yüksek, toplam ödül süreyle artar
const saatlik = k => kesifReward(p0, k, 1).xp / (KESIF.durs[k].ms / SA), toplam = k => kesifReward(p0, k, 1).xp;
ok(saatlik('k15') > saatlik('k1') && saatlik('k1') > saatlik('k4') && saatlik('k4') > saatlik('k8') && saatlik('k8') > saatlik('k24'), 'saatlik verim: 15 dk > 1 sa > 4 sa > 8 sa > 24 sa');
ok(toplam('k15') < toplam('k1') && toplam('k1') < toplam('k4') && toplam('k4') < toplam('k8') && toplam('k8') < toplam('k24'), 'toplam ödül süreyle artar');
ok(4 * toplam('k15') > toplam('k1') && 32 * toplam('k15') > toplam('k8'), 'sık dönüş (4 × 15 dk, 32 × 15 dk) uzun keşiften fazla verir');
// etkin oyun her keşif süresinde, Premium 2× dahil, daha verimli
for (const k of Object.keys(KESIF.durs)) ok(KESIF.durs[k].w * KESIF.share * KESIF.premMult < 1, `etkin oyun daha verimli: ${k} Premium oranı < 1`);
for (const k of Object.keys(KESIF.durs)) ok(KESIF.durs[k].w * KESIF.xpShare * KESIF.premMult < 1, `etkin oyun daha verimli (deneyim payı): ${k} Premium oranı < 1`);
// ayrı paylar (entegratör kararı 10.12.2026): akçe = share, deneyim = xpShare; biri değişince öbürü değişmez
ok(KESIF.share === 0.25, 'akçe payı 0,25');
ok(Number.isFinite(KESIF.xpShare) && KESIF.xpShare >= 0.02 && KESIF.xpShare <= KESIF.share, 'deneyim payı tanımlı: 0,02 ≤ xpShare ≤ share');
{ const { repeatStageXp } = await load('modes'), { soloWaves } = await load('solo');
  for (const k of Object.keys(KESIF.durs)) for (const m of [1, KESIF.premMult]) {
    const r = kesifReward(p0, k, m), def = Z.stageDef(r.stage), kos = KESIF.durs[k].ms / C.ENERGY.regenMs * KESIF.durs[k].w / def.energy;
    const akce1 = soloWaves(def.waves, 'stage').flat().reduce((a, x) => a + Z.mobAkce(x.lvl, x.rank) * (x.xr || 1), 0);
    ok(Math.abs(r.xp - repeatStageXp(def) * kos * KESIF.xpShare * m) <= 0.5 + 1e-6, `deneyim xpShare ile hesaplanır: ${k} ×${m}`);
    ok(Math.abs(r.akce - akce1 * kos * KESIF.share * m) <= 0.5 + 1e-6, `akçe share ile hesaplanır: ${k} ×${m}`);
  }
  const once = kesifReward(p0, 'k8', 1), xs = KESIF.xpShare, sh = KESIF.share;
  KESIF.xpShare = xs * 2; const x2 = kesifReward(p0, 'k8', 1); KESIF.xpShare = xs;
  ok(x2.akce === once.akce && x2.xp > once.xp, 'xpShare yalnız deneyimi değiştirir');
  KESIF.share = sh * 2; const a2 = kesifReward(p0, 'k8', 1); KESIF.share = sh;
  ok(a2.xp === once.xp && a2.akce > once.akce, 'share yalnız akçeyi değiştirir');
  es(kesifReward(p0, 'k8', 1), once, 'paylar geri yüklendi'); }
// etkin oyun daha verimli: 8 saatlik keşif < aynı sürede yenilenen enerjiyle oynanan olağan tekrar
{ const def = Z.stageDef(kesifReward(p0, 'k8', 1).stage); const { repeatStageXp } = await load('modes'); const aktif = repeatStageXp(def) * (8 * SA / C.ENERGY.regenMs) / def.energy; ok(kesifReward(p0, 'k8', 1).xp < aktif * 0.5, 'keşif deneyimi etkin oyunun yarısından az'); }

// ---------- 4) Hızlı Av ----------
const H = await yeni('Hizli Av', guclu);
const h0 = await kayit(H), hedef = havTarget(h0);
es(hedef.id, '1-9', 'hedef: açık en ileri yaratık aşaması (1-10 kapı kaptanı hariç)');
const inf = await act(H, 'quick.info');
ok(inf.ok && inf.stage === '1-9' && inf.tok === 0 && inf.free === 0 && inf.cdUntil === 0, 'bilgi: uygun');
es((await kayit(H)).energy, h0.energy, 'bilgi isteği kaydı değiştirmez');
await hata(() => act(H, 'quick.run', { stage: '1-1' }), 'hav-stage');
await hata(() => act(H, 'quick.skip', { via: 'tok' }), 'hav-nocd');
// eşzamanlı 12 istek (çift tık / iki sekme): tek av, tek bedel
const es0 = await kayit(H);
const cift = await Promise.allSettled(Array.from({ length: 12 }, () => act(H, 'quick.run', { stage: '1-9' })));
const kazan = cift.filter(r => r.status === 'fulfilled'), es1 = await kayit(H);
es(kazan.length, 1, 'eşzamanlı isteklerden yalnız biri işlendi');
ok(cift.filter(r => r.status === 'rejected').every(r => r.reason.code === 'hav-cd' || r.reason.code === 'conflict'), 'diğerleri bekleme ya da eşzamanlılık ile reddedildi');
const r1 = kazan[0].value;
ok(r1.win && r1.hunt === 1 && r1.stars >= 1 && r1.xp > 0, 'av gerçek savaşla kazanıldı');
es(es0.energy - es1.energy, hedef.energy, 'enerji olağan savaşla aynı ve bir kez düştü');
es(es1.daily.farmRuns, 1, 'günlük sefer sayacı bir kez arttı');
es(es1.daily.q.win, 1, 'günlük görev sayacı (zafer) işlendi');
ok(es1.stats.battles === es0.stats.battles + 1 && es1.battle === null, 'savaş istatistiği bir kez arttı, açık savaş kalmadı');
es(es1.hav.until, now + HAV.cdMs, 'ortak 300 sn bekleme başladı');
// ortak bekleme: olağan sefer, seri savaş ve Hızlı Av kapalı; diğer kipler açık
await hata(() => act(H, 'battle.start', { stage: '1-1' }), 'hav-cd');
await hata(() => act(H, 'battle.start', { stage: '1-9', tier: 0 }), 'hav-cd');
await degis(H, p => { p.lvl = Math.max(p.lvl, C.UNLOCK.sweep); });
await hata(() => act(H, 'battle.sweep', { stage: '1-1', n: 5 }), 'hav-cd');
await hata(() => act(H, 'quick.run'), 'hav-cd');
ok((await act(H, 'quick.info')).why === 'hav-cd', 'bilgi: bekleme');
ok(await baslat(H, { mode: 'well' }), 'bekleme başka kipe (Dipsiz Kuyu) uygulanmaz');
await act(H, 'battle.abandon', { id: (await kayit(H)).battle.id });
// atlama: token yok / Premium yok
await hata(() => act(H, 'quick.skip', { via: 'tok' }), 'no-token');
await hata(() => act(H, 'quick.skip', { via: 'prem' }), 'no-premium');
await hata(() => act(H, 'quick.skip', { via: 'yakut' }), 'bad-via');
ok((await kayit(H)).hav.until === es1.hav.until, 'başarısız atlama beklemeyi değiştirmez');
// token: yalnız etkin beklemede, bir kez düşer
await degis(H, p => { p.avTok = 2; });
const tk = await Promise.allSettled(Array.from({ length: 8 }, () => act(H, 'quick.skip', { via: 'tok' })));
es(tk.filter(r => r.status === 'fulfilled').length, 1, 'eşzamanlı atlama: tek token');
es((await kayit(H)).avTok, 1, 'token bir kez düştü');
await hata(() => act(H, 'quick.skip', { via: 'tok' }), 'hav-nocd');
es((await kayit(H)).avTok, 1, 'bekleme yokken token düşmez');
ok(await baslat(H, { stage: '1-1' }), 'atlamadan sonra sefer açık');
await act(H, 'battle.abandon', { id: (await kayit(H)).battle.id });
// bekleme süreyle kendiliğinden biter
const r2 = await act(H, 'quick.run'); ok(r2.win, 'ikinci av');
now += HAV.cdMs - 1; await hata(() => act(H, 'quick.run'), 'hav-cd');
now += 1; ok((await act(H, 'quick.info')).ok, '300 sn sonra yeniden uygun');
// Premium: günlük 3 hak, birikmez, gün değişince yenilenir
await degis(H, p => { p.premium = { tier: 2, until: now + 40 * D }; p.energy = 120; });
for (let i = 0; i < 3; i++) { await degis(H, p => { p.hav = { until: now + HAV.cdMs }; }); const s = await act(H, 'quick.skip', { via: 'prem' }); es(s.free, 2 - i, 'kalan Premium hakkı'); }
await degis(H, p => { p.hav = { until: now + HAV.cdMs }; });
await hata(() => act(H, 'quick.skip', { via: 'prem' }), 'daily-limit');
es((await kayit(H)).avTok, 1, 'Premium hakkı token harcamaz');
now += D; ok((await act(H, 'quick.info')).free === 3, 'gün değişince 3 hak (birikmez)');
now += D; ok((await act(H, 'quick.info')).free === 3, 'kullanılmayan hak ertesi güne devretmez');
// uygunluk engelleri: enerji, çanta, günlük sınır — bedel alınmaz, hayali zafer yok
await degis(H, p => { p.hav = { until: 0 }; p.energy = 0; p.energyAt = now; });
await hata(() => act(H, 'quick.run'), 'no-energy'); ok((await act(H, 'quick.info')).why === 'no-energy', 'bilgi: enerji yok');
await act(H, 'mine.collect'); // gün sıfırlamasını kayda işle
await degis(H, p => { p.energy = 120; p.daily.farmRuns = C.ENERGY.dailyBattleCap; });
await hata(() => act(H, 'quick.run'), 'farm-daily-cap');
await degis(H, p => { p.daily.farmRuns = 0; while (p.items.length < C.BAG_LIMIT) p.items.push({ id: p.nextItem++, b: p.items[0].b, g: 0, p: 1 }); });
await hata(() => act(H, 'quick.run'), 'bag-full');
await degis(H, p => { p.items.length = 4; });
// zayıf oyuncu: güvenilir zafer yok → av reddedilir, bedel alınmaz
const W = await yeni('Zayif', p => { p.lvl = 1; for (let z = 1; z <= 3; z++) for (let i = 1; i <= 25; i++) p.stages[`${z}-${i}`] = 1; p.energy = 120; });
const w0 = await kayit(W), wi = await act(W, 'quick.info');
ok(!wi.ok && wi.why === 'hav-na' && wi.stage.startsWith('4-'), 'zayıf oyuncuda Hızlı Av uygun değil');
await hata(() => act(W, 'quick.run'), 'hav-na');
const w1 = await kayit(W); ok(w1.energy === w0.energy && w1.stats.battles === w0.stats.battles && !w1.hav.until, 'reddedilen av bedel almaz, bekleme başlatmaz');
// öğretici bitmeden Hızlı Av kapalı
const T = await yeni('Ogretici', p => { p.tut.end = null; });
await hata(() => act(T, 'quick.run'), 'locked');
// ilerleme: av, geçilmemiş hedef aşamayı gerçek yıldızla işler ve sıradaki aşamayı açar
const N = await yeni('Ilerleme', p => { for (let i = 1; i <= 5; i++) p.stages[`1-${i}`] = 3; p.energy = 120; });
const n0 = await kayit(N); es(havTarget(n0).id, '1-6', 'hedef: geçilmemiş açık aşama');
const rn = await act(N, 'quick.run'); const n1 = await kayit(N);
ok(rn.win && n1.stages['1-6'] === rn.stars && havTarget(n1).id === '1-7', 'yıldız kaydedildi, sıradaki aşama açıldı');
console.log(`kesif_hizliav: ${n} denetim geçti`);
