// B2/K1 — Köz Sv65 "Nadir +7/+5": resmî fikstür ↔ tekdüze kuşanım EKONOMİK MALİYET karşılaştırması.
// SALT ÖLÇÜM: oyun kodunu, fikstürü, eşiği değiştirmez; savaş koşturmaz. Deterministik (sabit tohum, saat/rastgele kaynak yok).
//   node --experimental-default-type=module tools/denge/koz_sv65_maliyet.mjs [oyun-son] [çıktı klasörü]
//   ortam: N (kuşanım başına Monte Carlo örneği, varsayılan 200000), SEED (varsayılan 1373000003), LEVEL (varsayılan 65)
// Girdi: test/pve/PLANS_R33.json (koz_olc.mjs → ortak.mjs oyuncu() resmî Köz fikstürünün okuduğu plan) + oyun-son/shared/items.js Örs kuralları.
// Kuşanımlar (uzmanlık başına):
//   resmi7        PLANS_R33 "rare7" planı aynen (kabul fikstürü "Nadir +7")
//   resmi5        aynı plan, artı = min(5, p) (ortak.mjs: gear === 'rare5'; kabul fikstürü "Nadir +5")
//   tekduze7/5    b2_koz_tekduze.mjs teşhisi: aynı taban/derece, HER parça +7 / +5 (Örs tavanı maxPlusOf denetlenmeden yazılır)
//   yasal7/5      tekdüzenin Örs'te gerçekten yapılabilen karşılığı: artı = min(hedef, maxPlusOf)
// Maliyet = refPrice(taban eşya, en düşük artı) + Örs ücreti (upFee, halk/klan indirimi YOK: fikstürle aynı) + taş × STONES[derece].akce.
// Beklenen değer: docs/B_KOORDINASYON_ROL/opus/arac/ayristir.mjs cost(b,g,p) ile aynı Markov beklentisi; ayrıca planın kayıtlı c alanıyla
// (a, s, dust) 1e-6 içinde karşılaştırılır. Dağılım: yuva başına Örs zincirinin (upOdds) örneklenmesi.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const root = resolve(process.argv[2] || resolve(KOK, 'oyun-son'));
const outDir = resolve(process.argv[3] || resolve(KOK, 'docs/B_KOORDINASYON/kanit_fable/b2_koz_sv65'));
const N = Number(process.env.N || 200000), SEED = Number(process.env.SEED || 1373000003), L = Number(process.env.LEVEL || 65);
const I = await import(pathToFileURL(resolve(root, 'shared', 'items.js')));
const { upOdds, upFee, UP_STONES, UP_CHANCE, SAFE_PLUS, STONES, stoneGrade, refPrice, minPlus, maxPlusOf, itemBase, rqOf } = I;
const planFile = resolve(KOK, 'test/pve/PLANS_R33.json'), itemsFile = resolve(root, 'shared', 'items.js');
const sha = f => createHash('sha256').update(readFileSync(f)).digest('hex');
const PLANS = JSON.parse(readFileSync(planFile, 'utf8')).filter(p => p.L === L);
const PATHS8 = ['sur', 'yaran', 'agu', 'nisanci', 'otaci', 'bozan', 'alaz', 'boran'];
const plan = (st, path) => PLANS.find(p => p.stratum === st && p.path === path) || assert.fail(`plan yok ${st} ${path}`);

// ---- Örs adım tablosu: bir eşyayı minPlus → hedef artıya çıkarırken her seviyedeki deneme (gerçek upOdds / upFee) ----
// tavansiz = true: maxPlusOf yok sayılır (YALNIZ varsayımsal; oyunda yapılamaz). Olasılık UP_CHANCE[p], düşme p > SAFE_PLUS.
function adimlar(b, g, hedef, tavansiz = false, fac = null) {
  const lo = minPlus(b), rows = [];
  for (let p = lo; p < hedef; p++) {
    const it = { b, g, p };
    let o = upOdds(it);
    if (tavansiz && p >= maxPlusOf(it)) { const ok = UP_CHANCE[p], risky = p > SAFE_PLUS; o = { ok, stay: risky ? 0 : 1 - ok, drop: risky ? 1 - ok : 0 }; }
    else if (p < maxPlusOf(it)) { assert.equal(o.ok, UP_CHANCE[p]); assert.equal(o.drop, p > SAFE_PLUS ? 1 - o.ok : 0); assert.equal(o.brk, 0); } // kural denetimi: Köz/Muska/sis yok
    rows.push({ p, ok: o.ok, drop: o.drop, fee: upFee(it, fac ? { faction: fac } : undefined), st: UP_STONES[p] });
  }
  return { lo, rows };
}
// Kesin beklenti. E_i = (m_i + drop_i·E_{i−1}) / ok_i  (başarısızlık +5'e kadar "kalır", +6 ve üstünde bir artı düşürür; +5 altına inmez
// çünkü düşme yalnız p ≥ 6'da olur). muska = true: riskli her denemede Uğur Muskası (düşme → kalır), deneme başına 1 muska.
function beklenen(b, g, hedef, { tavansiz = false, muska = false, fac = null } = {}) {
  const { lo, rows } = adimlar(b, g, hedef, tavansiz, fac), base = { b, g, p: lo }, gr = stoneGrade(base);
  const z = { acq: refPrice(base), anvil: 0, s: 0, deneme: 0, dusme: 0, muska: 0, yasal: hedef <= maxPlusOf(base), gr };
  if (rows.some(r => r.ok <= 0)) return { ...z, anvil: Infinity, s: Infinity, deneme: Infinity, a: Infinity, dust: Infinity, craft: Infinity, pDusmesiz: 0, pHatasiz: 0 };
  let ef = 0, es = 0, en = 0, ed = 0, em = 0, pd = 1, ph = 1;
  for (const r of rows) {
    const drop = muska ? 0 : r.drop, risky = r.drop > 0;
    ef = (r.fee + drop * ef) / r.ok; es = (r.st + drop * es) / r.ok; en = (1 + drop * en) / r.ok;
    ed = (drop + drop * ed) / r.ok; em = ((muska && risky ? 1 : 0) + drop * em) / r.ok; // bu basamağı geçene dek beklenen düşme / muska
    z.anvil += ef; z.s += es; z.deneme += en; z.dusme += ed; z.muska += em;
    if (risky && !muska) pd *= r.ok; ph *= r.ok;
  }
  z.craft = z.s * STONES[gr].akce; z.dust = z.s * STONES[gr].dust; z.a = z.acq + z.anvil + z.craft; z.pDusmesiz = pd; z.pHatasiz = ph;
  return z;
}
const topla = xs => { const t = { a: 0, acq: 0, anvil: 0, craft: 0, s: 0, dust: 0, deneme: 0, dusme: 0, muska: 0, pDusmesiz: 1, pHatasiz: 1 }; for (const x of xs) { for (const k of ['a', 'acq', 'anvil', 'craft', 's', 'dust', 'deneme', 'dusme', 'muska']) t[k] += x[k]; t.pDusmesiz *= x.pDusmesiz; t.pHatasiz *= x.pHatasiz; } return t; };

// ---- Deterministik örnekleme (mulberry32) ----
const mulberry = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hstr = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261 ^ SEED) >>> 0;
const q = (sorted, f) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(f * sorted.length) - 1))];
function ornekle(items, tavansiz, butce, anahtar) {
  const T = items.map(x => { const { lo, rows } = adimlar(x.b, x.g, x.p, tavansiz); return { lo, hedef: x.p, rows, sabit: refPrice({ b: x.b, g: x.g, p: lo }), tas: STONES[stoneGrade({ b: x.b, g: x.g, p: lo })].akce }; });
  if (T.some(t => t.rows.some(r => r.ok <= 0))) return null;
  const rnd = mulberry(hstr(anahtar)), A = new Float64Array(N), S = new Float64Array(N), D = new Float64Array(N), K = new Float64Array(N);
  let ok = 0, okA = 0, okS = 0, dusmeli = 0;
  for (let n = 0; n < N; n++) {
    let a = 0, s = 0, den = 0, dus = 0;
    for (const t of T) { a += t.sabit; let p = t.lo;
      while (p < t.hedef) { const r = t.rows[p - t.lo]; a += r.fee + r.st * t.tas; s += r.st; den++; if (rnd() < r.ok) p++; else if (r.drop > 0) { p--; dus++; } } }
    A[n] = a; S[n] = s; D[n] = den; K[n] = dus; if (dus) dusmeli++;
    if (a <= butce.a) okA++; if (s <= butce.s) okS++; if (a <= butce.a && s <= butce.s) ok++;
  }
  const ort = X => X.reduce((u, v) => u + v, 0) / N, yuz = X => { const Y = Float64Array.from(X).sort(); return { p50: q(Y, .5), p90: q(Y, .9), p99: q(Y, .99) }; };
  return { n: N, akce: { ort: ort(A), ...yuz(A) }, tas: { ort: ort(S), ...yuz(S) }, deneme: { ort: ort(D), ...yuz(D) }, dusme: { ort: ort(K), ...yuz(K) },
    pEnAzBirDusme: dusmeli / N, pButceAkce: okA / N, pButceTas: okS / N, pButceIkisi: ok / N };
}

// ---- Kuşanımlar ----
const yuvarla = (v, d = 2) => (Number.isFinite(v) ? +v.toFixed(d) : null);
const sonuc = { arac: 'tools/denge/koz_sv65_maliyet.mjs', seviye: L, N, tohum: SEED,
  girdi: { plan: 'test/pve/PLANS_R33.json', planSha256: sha(planFile), items: 'oyun-son/shared/items.js', itemsSha256: sha(itemsFile) },
  kurallar: { UP_CHANCE, UP_STONES, SAFE_PLUS, tasAkce: STONES.map(s => s.akce), tasToz: STONES.map(s => s.dust), not: 'Köz, Muska, sis, halk/klan Örs indirimi YOK (fikstür maliyet tanımıyla aynı)' },
  butce: null, uzmanlik: {} };
const ref7 = plan('rare7', 'yaran');
const butce = { a: ref7.targetA, s: ref7.targetS, dust: ref7.targetS * STONES[1].dust };
for (const p of PLANS.filter(x => x.stratum === 'rare7')) { assert.equal(p.targetA, butce.a); assert.equal(p.targetS, butce.s); }
sonuc.butce = { tanim: 'PLANS_R33 rare7 targetA/targetS: 12 yuvalı Yaran/Nişancı tam yasal Nadir +7 kuşanımının BEKLENEN maliyeti; öbür uzmanlıkların planı bu hedefe indirilmiş (alan: beforeA→c.a, loss ≤ %1,6)', ...butce,
  uretici: 'DOĞRULANMADI: PLANS_R33.json üreten betik depoda yok; bütçe JSON alanlarından (targetA/targetS/beforeA/c) okundu, c alanı bu betikte yeniden hesaplanıp doğrulandı' };

const KITS = [['resmi7', (x) => x.p, false], ['resmi5', x => Math.min(5, x.p), false], ['tekduze7', () => 7, true], ['tekduze5', () => 5, true],
  ['yasal7', x => Math.min(7, maxPlusOf(x)), false], ['yasal5', x => Math.min(5, maxPlusOf(x)), false]];
for (const path of PATHS8) {
  const pl = plan('rare7', path), U = sonuc.uzmanlik[path] = { yuvaSayisi: pl.items.length, planKaydi: { c: pl.c, beforeA: pl.beforeA, beforeS: pl.beforeS }, kusanim: {}, yuva: [] };
  for (const x of pl.items) { const B = itemBase(x.b); assert(B && stoneGrade({ b: x.b, g: x.g, p: minPlus(x.b) }) === 1 && B.req <= L, `yasal değil ${x.b}`);
    U.yuva.push({ yuva: x.slot, taban: x.b, ad: B.name, derece: x.g, kademe: B.tier, sv: B.req, enDusuk: minPlus(x.b), tavan: maxPlusOf(x), resmi7: x.p, resmi5: Math.min(5, x.p),
      yasal7: Math.min(7, maxPlusOf(x)), yasal5: Math.min(5, maxPlusOf(x)), tekduze7Yasal: maxPlusOf(x) >= 7, tekduze5Yasal: maxPlusOf(x) >= 5,
      maliyet: { resmi7: yuvarla(beklenen(x.b, x.g, x.p).a), resmi5: yuvarla(beklenen(x.b, x.g, Math.min(5, x.p)).a), yasal7: yuvarla(beklenen(x.b, x.g, Math.min(7, maxPlusOf(x))).a),
        yasal5: yuvarla(beklenen(x.b, x.g, Math.min(5, maxPlusOf(x))).a), tekduze7Tavansiz: yuvarla(beklenen(x.b, x.g, 7, { tavansiz: true }).a), tekduze5Tavansiz: yuvarla(beklenen(x.b, x.g, 5, { tavansiz: true }).a) } }); }
  for (const [ad, f, teshis] of KITS) {
    const items = pl.items.map(x => ({ slot: x.slot, b: x.b, g: x.g, p: f(x) }));
    const yasalDisi = items.filter(x => x.p > maxPlusOf(x)).map(x => `${x.slot}:${x.b}(tavan +${maxPlusOf(x)})`);
    const E = topla(items.map(x => beklenen(x.b, x.g, x.p, { tavansiz: teshis })));
    const K = { artilar: Object.fromEntries(items.map(x => [x.slot, x.p])), yasal: yasalDisi.length === 0, yasalDisiYuvalar: yasalDisi,
      maliyetTuru: yasalDisi.length ? 'VARSAYIMSAL (Örs tavanı yok sayıldı; oyunda yapılamaz, gerçek maliyet tanımsız)' : 'gerçek Örs kuralı',
      beklenen: { akce: yuvarla(E.a), satinAlma: E.acq, orsUcreti: yuvarla(E.anvil), tasAkce: yuvarla(E.craft), tas: yuvarla(E.s, 4), toz: yuvarla(E.dust), deneme: yuvarla(E.deneme, 3), dusme: yuvarla(E.dusme, 3),
        pEnAzBirDusme: yuvarla(1 - E.pDusmesiz, 6), pEnAzBirBasarisiz: yuvarla(1 - E.pHatasiz, 6) },
      butceFarki: { akce: yuvarla(butce.a - E.a), tas: yuvarla(butce.s - E.s, 4), akceOran: yuvarla(E.a / butce.a, 4), tasOran: yuvarla(E.s / butce.s, 4) },
      dagilim: ornekle(items, teshis, butce, `${path}:${ad}`) };
    if (ad === 'resmi7') { for (const k of ['a', 's', 'dust']) assert(Math.abs(E[k] - pl.c[k]) < 1e-6, `${path} plan c.${k} uyuşmadı`); K.planCileUyum = true; } // ayristir.mjs cost() ile aynı sonuç
    if (!teshis) { // duyarlılık: Kragmir (ocak) Örs ücreti −%10; her riskli denemede Uğur Muskası
      const o = topla(items.map(x => beklenen(x.b, x.g, x.p, { fac: 'ocak' }))), m = topla(items.map(x => beklenen(x.b, x.g, x.p, { muska: true })));
      K.duyarlilik = { ocakAkce: yuvarla(o.a), muskaliAkce: yuvarla(m.a), muskaliTas: yuvarla(m.s, 4), muskaAdedi: yuvarla(m.muska, 3) };
    }
    U.kusanim[ad] = K;
  }
  const k = U.kusanim, b = n => k[n].beklenen, d = n => k[n].dagilim;
  U.karsilastirma = {
    yasal7_resmi7: { akce: yuvarla(b('yasal7').akce / b('resmi7').akce, 4), tas: yuvarla(b('yasal7').tas / b('resmi7').tas, 4), p90: yuvarla(d('yasal7').akce.p90 / d('resmi7').akce.p90, 4) },
    yasal5_resmi5: { akce: yuvarla(b('yasal5').akce / b('resmi5').akce, 4), tas: yuvarla(b('yasal5').tas / b('resmi5').tas, 4), p90: yuvarla(d('yasal5').akce.p90 / d('resmi5').akce.p90, 4) },
    tekduze7Tavansiz_resmi7: { akce: yuvarla(b('tekduze7').akce / b('resmi7').akce, 4), tas: yuvarla(b('tekduze7').tas / b('resmi7').tas, 4), p90: yuvarla(d('tekduze7').akce.p90 / d('resmi7').akce.p90, 4) },
    tekduze5Tavansiz_resmi5: { akce: yuvarla(b('tekduze5').akce / b('resmi5').akce, 4), tas: yuvarla(b('tekduze5').tas / b('resmi5').tas, 4), p90: yuvarla(d('tekduze5').akce.p90 / d('resmi5').akce.p90, 4) },
    artis5den7ye: { resmi: yuvarla(b('resmi7').akce - b('resmi5').akce), yasal: yuvarla(b('yasal7').akce - b('yasal5').akce), tekduzeTavansiz: yuvarla(b('tekduze7').akce - b('tekduze5').akce) },
    farkYaratanYuvalar: U.yuva.filter(y => y.resmi7 !== 7).map(y => ({ yuva: y.yuva, taban: y.taban, resmi7: y.resmi7, tavan: y.tavan, yasal7: y.yasal7,
      yasalEk: yuvarla(y.maliyet.yasal7 - y.maliyet.resmi7), tavansizEk: yuvarla(y.maliyet.tekduze7Tavansiz - y.maliyet.resmi7) })),
  };
}

// ---- Çıktı ----
mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, 'maliyet_karsilastirma.json'), JSON.stringify(sonuc, null, 1) + '\n');
const bin = v => (v === null ? '—' : Math.round(v).toLocaleString('tr-TR')), on = (v, d = 2) => (v === null ? '—' : v.toFixed(d).replace('.', ',')), yz = v => on(100 * v, 1) + '%';
const md = [];
md.push(`# B2/K1 — Köz Sv${L} Nadir +7/+5: resmî fikstür ↔ tekdüze kuşanım maliyet karşılaştırması`, '',
  `Üretici: \`tools/denge/koz_sv65_maliyet.mjs\` (salt ölçüm; N=${N.toLocaleString('tr-TR')} örnek/kuşanım, tohum ${SEED}). Ham sonuç: \`maliyet_karsilastirma.json\`.`,
  `Girdi: \`test/pve/PLANS_R33.json\` (sha256 \`${sonuc.girdi.planSha256.slice(0, 16)}…\`), \`oyun-son/shared/items.js\` (sha256 \`${sonuc.girdi.itemsSha256.slice(0, 16)}…\`).`,
  'Bu belge TEŞHİSTİR; resmî fikstür, H1, kabul bandı ve hiçbir oyun kuralı değiştirilmemiştir.', '',
  '## 1. Tanımlar', '',
  '- **Resmî "Nadir +7"** = `PLANS_R33.json` `rare7` planı (eşit bütçe planı; her parça +7 DEĞİL). **Resmî "Nadir +5"** = aynı planın `min(5, artı)` kırpılmışı (`test/pve/ortak.mjs` `oyuncu()`).',
  '- **Tekdüze +7 / +5** = `test/pve/b2_koz_tekduze.mjs`: aynı taban ve derece, her parçaya doğrudan +7 / +5 yazılır (Örs tavanı denetlenmez).',
  '- **Yasal +7 / +5** = tekdüzenin Örs\'te gerçekten yapılabilen karşılığı: artı = `min(hedef, maxPlusOf)`.',
  `- **Bütçe** = planın \`targetA\` / \`targetS\` alanı: **${bin(butce.a)} akçe** (taş akçe karşılığı dahil) ve **${on(butce.s, 2)} İnce Bileği Taşı** (= ${bin(butce.dust)} toz). Bu, 12 yuvalı Yaran/Nişancı tam yasal Nadir +7 kuşanımının BEKLENEN maliyetidir.`,
  '- Maliyet = `refPrice` (taban eşya) + Örs ücreti (`upFee`) + taş × 800 akçe. Köz, Muska, sis ve halk/klan indirimi yok (fikstür tanımıyla aynı).',
  '- Örs kuralı (items.js): +5\'e kadar başarısızlıkta eşya aynı kalır; +6 ve üstünde başarısız deneme bir artı düşürür (+5 altına inmez); kırılma yok.', '',
  '## 2. Yuva yuva kuşanım (Nadir, derece 1; hepsi kademe 7 tabanı)', '',
  '| Uzmanlık | Yuva | Resmî +7 artıları (yuva sırasıyla) | Resmî +5 | Örs tavanı < 7 olan yuvalar |', '|---|---:|---|---|---|');
for (const path of PATHS8) { const U = sonuc.uzmanlik[path];
  md.push(`| ${path} | ${U.yuvaSayisi} | ${U.yuva.map(y => `${y.yuva} +${y.resmi7}`).join(', ')} | ${U.yuva.map(y => '+' + y.resmi5).join(' ')} | ${U.yuva.filter(y => y.tavan < 7).map(y => `${y.yuva} (${y.ad}, tavan +${y.tavan})`).join(', ') || 'yok'} |`); }
md.push('', '## 3. Maliyet (beklenen değer kesin; yüzdelikler örnekleme)', '',
  '| Uzmanlık | Kuşanım | Yasal mı | E[akçe] | E[taş] | P50 akçe | P90 akçe | P99 akçe | E[deneme] | P(≥1 düşme) | Bütçeden kalan (E) | P(akçe+taş ≤ bütçe) |', '|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const path of PATHS8) for (const [ad] of KITS) { const K = sonuc.uzmanlik[path].kusanim[ad], D = K.dagilim, B = K.beklenen;
  md.push(`| ${path} | ${ad} | ${K.yasal ? 'evet' : `HAYIR (${K.yasalDisiYuvalar.length} yuva)`} | ${bin(B.akce)} | ${on(B.tas, 1)} | ${bin(D.akce.p50)} | ${bin(D.akce.p90)} | ${bin(D.akce.p99)} | ${on(B.deneme, 1)} | ${yz(B.pEnAzBirDusme)} | ${bin(K.butceFarki.akce)} | ${yz(D.pButceIkisi)} |`); }
md.push('', 'Not: `tekduze7/5` satırlarında "HAYIR" olan kuşanımların maliyeti VARSAYIMSALDIR (Örs tavanı yok sayılarak genel olasılık tablosuyla hesaplandı); oyunda bu eşyalar Örs\'te üretilemez, gerçek maliyeti tanımsızdır.', '',
  '## 4. Oranlar ve farkı yaratan yuvalar', '',
  '| Uzmanlık | Yasal +7 / Resmî +7 (E akçe) | (E taş) | (P90 akçe) | Tekdüze +7 tavansız / Resmî +7 | Tekdüze +5 tavansız / Resmî +5 | +5→+7 artış maliyeti: resmî / yasal / tavansız | Farkı yaratan yuvalar (resmî artı → yasal tekdüze) |', '|---|---:|---:|---:|---:|---:|---|---|');
for (const path of PATHS8) { const C = sonuc.uzmanlik[path].karsilastirma;
  md.push(`| ${path} | ${on(C.yasal7_resmi7.akce, 3)}× | ${on(C.yasal7_resmi7.tas, 3)}× | ${on(C.yasal7_resmi7.p90, 3)}× | ${on(C.tekduze7Tavansiz_resmi7.akce, 3)}× | ${on(C.tekduze5Tavansiz_resmi5.akce, 3)}× | ${bin(C.artis5den7ye.resmi)} / ${bin(C.artis5den7ye.yasal)} / ${bin(C.artis5den7ye.tekduzeTavansiz)} | ${C.farkYaratanYuvalar.filter(y => y.yasalEk > 0.5).map(y => `${y.yuva} +${y.resmi7}→+${y.yasal7} (${bin(y.yasalEk)})`).join(', ') || 'yok (resmî = yasal tavan)'} |`); }
md.push('', '## 5. Duyarlılık (yalnız yasal kuşanımlar)', '', '| Uzmanlık | Kuşanım | E[akçe] Kragmir (Örs −%10) | Her riskli denemede Muska: E[akçe] | E[taş] | gereken Muska (beklenen) |', '|---|---|---:|---:|---:|---:|');
for (const path of PATHS8) for (const ad of ['resmi7', 'yasal7']) { const X = sonuc.uzmanlik[path].kusanim[ad].duyarlilik; md.push(`| ${path} | ${ad} | ${bin(X.ocakAkce)} | ${bin(X.muskaliAkce)} | ${on(X.muskaliTas, 1)} | ${on(X.muskaAdedi, 1)} |`); }
md.push('', 'Uğur Muskası\'nın akçe fiyatı yoktur (yakut/klan/etkinlik/düşüm kaynaklı); bütçeye akçe olarak eklenemez. Muska satırı yalnız bilgi içindir.', '');
const UZ = sonuc.uzmanlik, oranlar = PATHS8.map(p => UZ[p].karsilastirma.yasal7_resmi7.akce), yasalDisi = PATHS8.filter(p => !UZ[p].kusanim.tekduze7.yasal);
const r7 = UZ.yaran.kusanim.resmi7, enY = Math.max(...PATHS8.map(p => UZ[p].kusanim.yasal7.beklenen.akce)), enD = Math.min(...PATHS8.map(p => UZ[p].kusanim.yasal7.beklenen.akce));
sonuc.sonuc = { tekduze7YasalOlmayanUzmanliklar: yasalDisi, yasal7_resmi7_akceOrani: Object.fromEntries(PATHS8.map((p, i) => [p, oranlar[i]])),
  yasal7UzmanliklarArasiEnYuksekEnDusuk: yuvarla(enY / enD, 4), resmi7ButceIcindeKalmaOlasiligi: Object.fromEntries(PATHS8.map(p => [p, UZ[p].kusanim.resmi7.dagilim.pButceIkisi])),
  yasal7ButceIcindeKalmaOlasiligi: Object.fromEntries(PATHS8.map(p => [p, UZ[p].kusanim.yasal7.dagilim.pButceIkisi])), ekonomikEsitlik: false };
md.push('## 6. Sonuç', '',
  `1. **Teşhisteki tekdüze +7 kuşanımı ${yasalDisi.length}/8 uzmanlıkta (${yasalDisi.join(', ')}) YASAL DEĞİLDİR.** Bu uzmanlıkların takıları özel tabanlıdır: Crystal Earring Örs tavanı +5, Red Dragon Necklace ve Diamond Ring tavanı +2. \`anvil.upgrade\` bu tavanın üstüne basmayı reddeder (\`max-plus\`); teşhis betiği artıyı doğrudan yazdığı ve \`item.equip\` artıyı denetlemediği için kuşanım kuruldu, \`itemStats\` da tavan üstü artıyı uzatarak stat verdi. Tekdüze +5 de aynı uzmanlıklarda kolye ve iki yüzükte tavanı aşar. Bu kuşanımların gerçek maliyeti tanımsızdır (üretilemez).`,
  `2. **Yasal karşılığı (artı = min(7, tavan))**: Yaran ve Nişancı'da resmî fikstürle AYNIDIR (1,000×; resmî bütçe zaten bu kuşanımın beklenen maliyetidir). Sur/Ağu/Otacı/Bozan'da ${on(UZ.sur.karsilastirma.yasal7_resmi7.akce, 3)}× akçe, ${on(UZ.sur.karsilastirma.yasal7_resmi7.tas, 3)}× taş (bütçeyi beklenen değerde ${bin(-UZ.sur.kusanim.yasal7.butceFarki.akce)} akçe aşar). Alaz/Boran'da ${on(UZ.alaz.karsilastirma.yasal7_resmi7.akce, 3)}×–${on(UZ.boran.karsilastirma.yasal7_resmi7.akce, 3)}× akçe, ${on(UZ.alaz.karsilastirma.yasal7_resmi7.tas, 3)}×–${on(UZ.boran.karsilastirma.yasal7_resmi7.tas, 3)}× taş (bütçeyi ${bin(-UZ.alaz.kusanim.yasal7.butceFarki.akce)} akçe aşar).`,
  `3. **Bütçeyle karşılanabilirlik**: resmî bütçe bir BEKLENEN DEĞER bütçesidir; resmî kuşanımın kendisi bile bütçe içinde yalnız ${yz(r7.dagilim.pButceIkisi)} olasılıkla biter (P90 = ${bin(r7.dagilim.akce.p90)} akçe = bütçenin ${on(r7.dagilim.akce.p90 / butce.a, 2)} katı; en az bir düşme olasılığı ${yz(r7.beklenen.pEnAzBirDusme)}). Yasal tekdüze +7 aynı bütçeyle Sur/Ağu/Otacı/Bozan'da ${yz(UZ.sur.kusanim.yasal7.dagilim.pButceIkisi)}, Alaz/Boran'da ${yz(UZ.alaz.kusanim.yasal7.dagilim.pButceIkisi)} olasılıkla karşılanır. Beklenen değerde yalnız Yaran ve Nişancı bütçe içindedir (resmî fikstürle özdeş oldukları için); %90 yüzdelikte HİÇBİR kuşanım (resmî dahil) bütçeye sığmaz, yasal tekdüze +7'nin P90'ı resmî P90'ın ${on(UZ.sur.karsilastirma.yasal7_resmi7.p90, 2)} (Sur/Ağu/Otacı/Bozan) ve ${on(UZ.alaz.karsilastirma.yasal7_resmi7.p90, 2)}–${on(UZ.boran.karsilastirma.yasal7_resmi7.p90, 2)} (Alaz/Boran) katıdır.`,
  `4. **Ekonomik eşitlik SAĞLANMIYOR.** Yasal tekdüze +7 kuşanımının uzmanlıklar arası maliyeti ${bin(enD)}–${bin(enY)} akçe (en yüksek/en düşük ${on(enY / enD, 3)}×); resmî fikstürde bu fark ≤ %0,2'dir. Tavan yok sayılarak hesaplanan varsayımsal tekdüze +7 maliyeti resmî bütçenin ${on(Math.min(...PATHS8.map(p => UZ[p].karsilastirma.tekduze7Tavansiz_resmi7.akce)), 2)}–${on(Math.max(...PATHS8.map(p => UZ[p].karsilastirma.tekduze7Tavansiz_resmi7.akce)), 2)} katıdır.`,
  '5. Dolayısıyla tekdüze teşhisteki Sv65 ≈ 1,216 oranı "eşit yasal bütçe" koşulunu sağlayan bir ölçüm DEĞİLDİR: altı uzmanlıkta üretilemeyen takı artılarının statını içerir, iki büyücü uzmanlığında bütçenin ~1,6 katını harcar. Resmî tanımı değiştirmek için ekonomik adalet kanıtı bu veriden ÇIKMAZ.', '',
  '## 7. Varsayımlar ve doğrulanmayanlar', '',
  '- Satın alma bedeli `refPrice` (pazar referans değeri) alındı; gerçek pazar fiyatı / düşüm süresi ölçülmedi (fikstür tanımıyla aynı varsayım). Taş 800 akçe/adet sayıldı (STONES.akce); taşın toz ya da düşümle elde edilme süresi ölçülmedi.',
  '- `PLANS_R33.json` üreten betik depoda bulunamadı: "eşit yasal bütçe" tanımı JSON alanlarından (`targetA`, `targetS`, `beforeA`, `c`) çıkarıldı; planların `c` maliyeti bu betikte yeniden hesaplanıp 1e-6 içinde doğrulandı. Üreticinin en iyileme ölçütü (hangi yuvanın düşürüleceği) DOĞRULANMADI.',
  '- "Nadir +5" için ayrı bir bütçe tanımı yoktur (resmî +5 = +7 planının kırpılmışı); +5 kuşanımları yalnız +7 bütçesine ve birbirine göre raporlandı.',
  '- Tav Közü (başarı ×1,2), sisli hava ve klan Demirhane indirimi hesaba katılmadı; Kragmir −%10 ve Muska yalnız duyarlılık satırıdır. Muska\'nın akçe karşılığı yoktur.',
  '- Tavan üstü artıların savaşta verdiği stat katkısının 1,216 oranındaki payı bu betikte ÖLÇÜLMEDİ (savaş koşturulmadı); yalnız bu artıların yasal olmadığı ve `itemStats`\'ın tavan üstünde de arttığı kod ve değerle gösterildi (ör. Crystal Earring def +5: 40, +7: 70).',
  '- Yüzdelikler N örnekli Monte Carlo\'dur (sabit tohum); beklenen değerler kesindir.', '');
writeFileSync(resolve(outDir, 'maliyet_karsilastirma.json'), JSON.stringify(sonuc, null, 1) + '\n');
writeFileSync(resolve(outDir, 'MALIYET_KARSILASTIRMA.md'), md.join('\n') + '\n');
console.log(md.join('\n'));
