// XP eğrisi göçü (R20 → R21 ve daha eski etiketler → R21): ESKİ SÜRÜM kayıt örnekleri (test/birim/veri/xp_eski_kayitlar.json.gz;
// R21 öncesi kodla üretildi: veri/xp_goc_uret.mjs) güncel upgradeState'ten ve gerçek dispatch'ten (MemoryStore + world.dispatch 'ping')
// geçirilir. Ölçüt: seviye DEĞİŞMEZ (asla düşmez); çubuk oranı korunur (yeni = ⌊eski × yeniGereken / eskiGereken⌋, en çok gereken − 1;
// 65'te tavana kırpılır); Sv 1–20'de geçerli XP aynen kalır; xp/xpCurve dışında hiçbir alan değişmez; ikinci göç hiçbir şeyi değiştirmez
// (idempotent); geçersiz eski XP'ye ve bilinmeyen etikete dokunulmaz; göçen kayıt yeni eğriyle oynamaya devam eder.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { pathToFileURL, fileURLToPath } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'), imp = f => import(pathToFileURL(path.join(K, 'shared', f + '.js')));
const C = await imp('content'), S = await imp('state'), { MemoryStore } = await imp('memstore'), { dispatch } = await imp('world'), { rng } = await imp('rng');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const V = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(HERE, 'veri/xp_eski_kayitlar.json.gz'))));
const now = Date.parse('2026-12-01T12:00:00+03:00');
const NEED = { legacy: C.legacyXpNeed, 'p35-r7': C.r7XpNeed, 'p35-r16': C.r16XpNeed, 'p35-r20': C.r20XpNeed, 'p35-r21': C.r21XpNeed, 'p35-r22': C.r22XpNeed };
let n = 0; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; }, ok = (x, m) => { assert.ok(x, m); n++; };
const strip = p => { const q = JSON.parse(JSON.stringify(p)); delete q.xp; delete q.xpCurve; if (q.kozr === 0) delete q.kozr; if (q.f01) { /* V7 F01 göçünü kaydındaki değerlerle geri sar: başka alan değişmedi denetimi korunur */ q.toz = q.f01.toz; q.stones[0] -= q.f01.tas; if (q.f01.bakim) q.akce -= q.f01.bakim.iade; delete q.f01; } /* H1: yeni varsayılan alan (Köz alt birim kalanı) */
  // V51 Keşif / Hızlı Av: eski kayıtta olmayan üç alan yalnız boş varsayılanıyla eklenir (dolu gelirse fark yine yakalanır)
  if (q.kesif === null) delete q.kesif; if (q.hav && q.hav.until === 0 && Object.keys(q.hav).length === 1) delete q.hav; if (q.avTok === 0) delete q.avTok;
  return q; };
// eğrinin kendisi: güncel eğri (R23) R20/R21 ile Sv 1–20'de ve 65'te aynı; 21–64 = R21 × 0,93, artan; 65 tavanı değişmedi
for (let l = 1; l <= 20; l++) eq(C.xpNeed(l), C.r20XpNeed(l), 'Sv ' + l);
eq(C.xpNeed(65), C.r20XpNeed(65)); for (let l = 21; l < 65; l++) { eq(C.xpNeed(l), Math.round(C.r21XpNeed(l) * 0.93)); ok(C.xpNeed(l) > C.xpNeed(l - 1)); } // R23 (B03 ikinci adım): R21 × 0,93
eq(S.newPlayer({ name: 'Yeni Kayit', faction: 'sancak', cls: 'warrior' }, now).xpCurve, C.XP_CURVE_ID);
const ozet = { yapay: 0, oynanmis: 0, gecersiz: 0, dispatch: 0, toplamIlerleme: [] };
const cum = (need, l, xp) => { let s = 0; for (let k = 1; k < l; k++) s += need(k); return s + xp; };
let st = new MemoryStore(), tok = 0;
for (const r of V.kayitlar) {
  const eski = r.state, p = JSON.parse(JSON.stringify(eski));
  S.upgradeState(p, now);
  if (r.tur === 'gecersiz') { eq(p.xp, eski.xp, r.ad); eq(p.lvl, eski.lvl, r.ad); eq(p.xpCurve, eski.xpCurve, r.ad); ozet.gecersiz++; continue; }
  const need = NEED[r.etiket ?? 'legacy'] || NEED[eski.xpCurve ?? 'legacy'], L = eski.lvl;
  eq(p.lvl, L, r.ad + ' seviye aynı');
  eq(p.xpCurve, C.XP_CURVE_ID, r.ad);
  const beklenen = L < 65 ? Math.min(C.xpNeed(L) - 1, Math.floor(eski.xp * C.xpNeed(L) / need(L))) : Math.min(C.xpNeed(65), eski.xp);
  eq(p.xp, beklenen, r.ad + ' çubuk oranı');
  if (L < 65) { ok(p.xp < C.xpNeed(L)); ok(Math.abs(p.xp / C.xpNeed(L) - eski.xp / need(L)) <= 1 / C.xpNeed(L) + 1e-12, r.ad + ' oran'); }
  if (r.etiket === 'p35-r20' && L <= 20 && eski.xp < need(L)) eq(p.xp, eski.xp, r.ad + ' Sv1–20 aynen');
  eq(strip(p), strip(eski), r.ad + ' başka alan değişmedi');
  const q = JSON.parse(JSON.stringify(p)); S.upgradeState(q, now + 1000); eq(q, p, r.ad + ' idempotent');
  if (L < 65 && L > 1) ozet.toplamIlerleme.push([r.ad, +(cum(need, L, eski.xp) / cum(need, 65, 0)).toFixed(4), +(cum(C.xpNeed, L, p.xp) / cum(C.xpNeed, 65, 0)).toFixed(4)]);
  ozet[r.tur]++;
  // gerçek dispatch: kayıt depoya eski hâliyle konur; ilk işlem (ping) tick → upgradeState
  if (r.tur === 'oynanmis' || n % 7 === 0) {
    const { id } = await st.create('t' + (tok++), JSON.parse(JSON.stringify(eski)));
    const d = await dispatch(st, id, { type: 'ping' }, { now, rand: rng(5), dev: false, bots: false });
    const s2 = (await st.byId(id)).state; eq(s2.lvl, L); eq(s2.xp, beklenen); eq(s2.xpCurve, C.XP_CURVE_ID); ok(d && d.state ? d.state.xp === beklenen : true);
    if (r.tur === 'oynanmis') { // göçmüş kayıt yeni eğriyle oynamaya devam eder (seviye atlama yeni gerekenle)
      const p2 = JSON.parse(JSON.stringify(s2)), mod = await imp('modes'), o = {}; mod.addXp(p2, 3 * C.xpNeed(L), o);
      let lv = L, x = s2.xp + o.xp; while (lv < 65 && x >= C.xpNeed(lv)) { x -= C.xpNeed(lv); lv++; } eq(p2.lvl, lv); eq(p2.xp, x); ok(lv > L);
    }
    ozet.dispatch++;
  }
}
ok(ozet.yapay >= 150 && ozet.oynanmis >= 4 && ozet.gecersiz >= 5);
console.log(JSON.stringify({ status: 'PASS', checks: n, kayit: V.kayitlar.length, ...ozet, toplamIlerleme: ozet.toplamIlerleme.filter(x => /r20-sv(21|30|40|50|60|64)-0.37/.test(x[0])) }));
