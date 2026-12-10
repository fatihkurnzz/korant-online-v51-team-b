// Keşif statik verim denetimi (Ö1, Ö2): gerçek kesifReward değerleriyle. Açık geliştirici ölçümü; kabul kanıtı DEĞİL.
//   node --experimental-default-type=module tools/kabul/kesif/kesif_statik.mjs <oyun-son kökü> <cikti.json>
import { writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2]), load = n => import(pathToFileURL(resolve(root, 'shared', n + '.js')));
const M = Object.assign({}, ...await Promise.all(['state', 'content', 'zones', 'solo', 'modes', 'kesif', 'kesifops'].map(load)));
const H = 3600000, K = M.KESIF, D = Object.keys(K.durs);
const mobs = []; for (const Z of M.ZONES) for (let n = 1; n <= M.STAGES_PER_ZONE; n++) { const d = M.stageDef(M.stageId(Z.id, n)); if (d && d.kind === 'mob' && d.energy > 0) mobs.push(d); }
const p0 = M.newPlayer({ name: 'Statik', faction: 'sancak', cls: 'warrior' }, 0);
const satir = [], ihlal1 = [], ihlal2 = [];
for (const def of mobs) {
  const p = JSON.parse(JSON.stringify(p0)); p.stages = { [def.id]: 3 }; // dayanak aşama = def (yalnız bu aşama geçilmiş sayılır)
  if (M.kesifStage(p).id !== def.id) throw new Error('dayanak aşama beklenen değil: ' + def.id);
  const akce1 = M.soloWaves(def.waves, 'stage').flat().reduce((a, k) => a + M.mobAkce(k.lvl, k.rank) * (k.xr || 1), 0), xp1 = M.repeatStageXp(def);
  const r = {}; for (const mult of [1, K.premMult]) for (const d of D) r[`${d}x${mult}`] = M.kesifReward(p, d, mult);
  // Ö1: keşif ÷ aynı sürede doğal yenilenme enerjisiyle aynı aşamanın tekrarı (Premium'un aktif oyundaki XP/akçe bonusu paydaya EKLENMEZ: keşif lehine en kötü durum)
  const o1 = {}; for (const mult of [1, K.premMult]) for (const d of D) { const aktifKos = K.durs[d].ms / M.ENERGY.regenMs / def.energy; const x = r[`${d}x${mult}`];
    o1[`${d}x${mult}`] = { xp: x.xp / (xp1 * aktifKos), akce: akce1 ? x.akce / (akce1 * aktifKos) : 0 }; if (o1[`${d}x${mult}`].xp >= 1 || o1[`${d}x${mult}`].akce >= 1) ihlal1.push([def.id, d, mult]); }
  // Ö2 (kullanıcı kararı 10.12.2026: sık giren oyuncu ödüllendirilir): kısa keşfi art arda tekrarlamak aynı toplam sürelik uzun keşiften AZ vermemeli
  for (const mult of [1, K.premMult]) for (const [kisa, n, uzun] of [['k15', 4, 'k1'], ['k1', 4, 'k4'], ['k4', 2, 'k8'], ['k8', 3, 'k24'], ['k15', 16, 'k4'], ['k15', 32, 'k8']]) for (const f of ['xp', 'akce']) {
    const a = n * r[`${kisa}x${mult}`][f], b = r[`${uzun}x${mult}`][f]; if (a < b) ihlal2.push({ asama: def.id, mult, kisa, n, uzun_ad: uzun, alan: f, kisa_toplam: a, uzun: b }); }
  satir.push({ asama: def.id, enerji: def.energy, tekrar_xp: xp1, tekrar_akce: akce1, odul: r, o1 });
}
const hepsi = k => satir.flatMap(s => Object.values(s.o1).map(v => v[k]));
const xpPay = K.xpShare ?? K.share; // XP ve akçe payı ayrıdır (xpShare tanımlı değilse eski tek pay)
const saatlik = Object.fromEntries(D.map(d => [d, { w: K.durs[d].w, akce: { pay: K.share, saatlik_verim_katsayisi: K.durs[d].w * K.share, premium: K.durs[d].w * K.share * K.premMult },
  xp: { pay: xpPay, saatlik_verim_katsayisi: K.durs[d].w * xpPay, premium: K.durs[d].w * xpPay * K.premMult } }]));
const kuramsalIhlal = D.flatMap(d => [['xp', xpPay], ['akce', K.share]].filter(([, pay]) => !(K.durs[d].w * pay * K.premMult < 1)).map(([alan]) => [d, alan]));
const R = { arac: 'tools/kabul/kesif/kesif_statik.mjs', sinif: 'açık geliştirici ölçümü — kabul kanıtı DEĞİL', KESIF: K, ENERGY: M.ENERGY, asama_sayisi: satir.length, saatlik,
  O1: { tanim: 'keşif ödülü ÷ aynı sürede doğal enerjiyle aynı aşama tekrarı (<1 olmalı)', pay: { xp: xpPay, akce: K.share }, kuramsal_en_yuksek: { xp: Math.max(...D.map(d => K.durs[d].w)) * xpPay * K.premMult, akce: Math.max(...D.map(d => K.durs[d].w)) * K.share * K.premMult }, kuramsal_ihlal: kuramsalIhlal,
    en_yuksek_xp: Math.max(...hepsi('xp')), en_yuksek_akce: Math.max(...hepsi('akce')), ihlal: ihlal1, gecti: ihlal1.length === 0 && kuramsalIhlal.length === 0 },
  O2: { tanim: 'n × kısa keşif ≥ aynı toplam sürelik uzun keşif (XP ve akçe, her aşama, 1× ve 2×; kullanıcı kararı 10.12.2026)', ihlal_sayisi: ihlal2.length, gecti: ihlal2.length === 0,
    dokum: Object.fromEntries([...new Set(ihlal2.map(i => `${i.n}x${i.kisa}<${i.uzun_ad}`))].map(k => [k, { adet: ihlal2.filter(i => `${i.n}x${i.kisa}<${i.uzun_ad}` === k).length, en_buyuk_fark: Math.max(...ihlal2.filter(i => `${i.n}x${i.kisa}<${i.uzun_ad}` === k).map(i => i.uzun - i.kisa_toplam)), en_buyuk_goreli: Math.max(...ihlal2.filter(i => `${i.n}x${i.kisa}<${i.uzun_ad}` === k).map(i => (i.uzun - i.kisa_toplam) / i.uzun)) }])),
    w_ters_ihlal: ihlal2.filter(i => K.durs[i.kisa].w <= K.durs[i.uzun_ad].w).length, ihlaller: ihlal2 }, satirlar: satir };
writeFileSync(process.argv[3], JSON.stringify(R, null, 1) + '\n');
console.log(JSON.stringify({ asama: satir.length, saatlik, O1: { ...R.O1, ihlal: ihlal1.length }, O2: { ihlal_sayisi: ihlal2.length, gecti: R.O2.gecti, dokum: R.O2.dokum, w_ters_ihlal: R.O2.w_ters_ihlal } }));
