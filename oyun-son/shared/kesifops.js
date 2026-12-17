// Keşif ve Hızlı Av işlemleri (kurallar kesif.js). Sunucu ve yerel kip aynı kodu çalıştırır; her işlem world.dispatch'in
// sürüm denetimli tek yazımından geçer: çift tık, iki sekme ya da yinelenen istek tek sonuç üretir (ikincisi kuralda reddedilir).
import { ENERGY } from './content.js';
import { ZONES, STAGES_PER_ZONE, stageDef, stageId, mobAkce } from './zones.js';
import { soloWaves } from './solo.js';
import { rng } from './rng.js';
import { autoPlay } from './battle.js';
import { fail, busy, useDaily, bump } from './util.js';
import { premTier } from './state.js';
import { MODES, startBattle, setupOf, stageOpen, addXp, repeatStageXp } from './modes.js';
import { nobetLocked, NOBET } from './nobet.js';
import { KESIF, kesifActive, kesifDone, HAV, havCd, havFreeLeft } from './kesif.js';

// ---------- Keşif ----------
// Dayanak aşama: olağan kademede geçilmiş en ileri yaratık aşaması (yoksa 1-1). Aşama kimliği/ilerleme değişmez.
export function kesifStage(p) {
  let best = stageDef(stageId(1, 1));
  for (const id in p.stages || {}) { if (!(p.stages[id] > 0)) continue; const d = stageDef(id); if (d && d.kind === 'mob' && d.energy > 0 && d.zone * 100 + d.n > best.zone * 100 + best.n) best = d; }
  return best;
}
// Ödül: süre × ağırlık × (doğal enerji yenilenmesi ÷ aşama enerjisi) kadar olağan tekrarın akçesinin share, deneyiminin xpShare kadarı.
export function kesifReward(p, dur, mult = 1) {
  const D = KESIF.durs[dur], def = kesifStage(p);
  const base = (D.ms / ENERGY.regenMs) * D.w / def.energy, runsA = base * KESIF.share, runsX = base * KESIF.xpShare;
  const akce = soloWaves(def.waves, 'stage').flat().reduce((a, k) => a + mobAkce(k.lvl, k.rank) * (k.xr || 1), 0);
  return { stage: def.id, xp: Math.round(repeatStageXp(def) * runsX * mult), akce: Math.round(akce * runsA * mult) };
}
const KESIF_OPS = {
  // Keşfe çık: tek etkin kayıt; ödül ve Premium çarpanı başlangıçta sabitlenir (sonradan üyelik/seviye değişse de aynı kalır).
  'kesif.start'(p, { dur }, env) {
    busy(p);
    if (p.kesif) fail(kesifDone(p, env.now) ? 'kesif-claim' : 'kesif-active', kesifDone(p, env.now) ? 'Önce biten keşfin ödülünü al.' : 'Zaten keşiftesin.');
    if (typeof dur !== 'string' || !Object.hasOwn(KESIF.durs, dur)) fail('bad-dur', 'Geçersiz keşif süresi.');
    if (nobetLocked(p, env.now)) fail('nobet', `${NOBET.name}'ne kayıtlısın: nöbet bitene kadar keşfe çıkamazsın.`);
    const D = KESIF.durs[dur], tier = premTier(p, env.now);
    if (D.prem && !tier) fail('no-premium', '24 saatlik keşif Premium üyelere açıktır.');
    const mult = tier > 0 ? KESIF.premMult : 1;
    p.kesifN = (p.kesifN || 0) + 1;
    p.kesif = { id: p.kesifN, dur, start: env.now, end: env.now + D.ms, prem: tier, mult, ...kesifReward(p, dur, mult) };
    return { kesif: p.kesif };
  },
  // Erken dönüş: ödül yok. Süre dolduysa erken dönüş olmaz (bitiş anındaki yarışta tek sonuç: ödül alınır).
  'kesif.cancel'(p, { id } = {}, env) {
    if (!p.kesif) fail('no-kesif', 'Etkin keşif yok.');
    if (id !== undefined && id !== p.kesif.id) fail('kesif-id', 'Bu keşif artık etkin değil.'); // V7 F02: eski kimlikle gelen istek etkin keşfi bozmaz
    if (kesifDone(p, env.now)) fail('kesif-done', 'Keşif tamamlandı: ödülünü al.');
    const kid = p.kesif.id; p.kesif = null;
    return { early: true, id: kid };
  },
  // Ödül teslimi: bir kez. Yinelenen istek (aynı kimlik) yeni ödeme yapmaz, son makbuzu döndürür.
  'kesif.claim'(p, { id } = {}, env) {
    if (!p.kesif) { if (p.kesifGot && id === p.kesifGot.id) return { done: true, ...p.kesifGot }; fail('no-kesif', 'Alınacak keşif ödülü yok.'); }
    // V7 F02: eski ya da yanlış kimlik etkin keşfi tüketmez (yinelenen eski istek → eski makbuz; bilinmeyen kimlik → ret, yan etkisiz)
    if (id !== undefined && id !== p.kesif.id) { if (p.kesifGot && id === p.kesifGot.id) return { done: true, ...p.kesifGot }; fail('kesif-id', 'Bu keşif ödülü artık geçerli değil.'); }
    if (!kesifDone(p, env.now)) fail('kesif-active', 'Keşif henüz bitmedi.');
    const k = p.kesif, out = { id: k.id, dur: k.dur, mult: k.mult, stage: k.stage, xp: 0, akce: k.akce, levels: 0 };
    addXp(p, k.xp, out); p.akce += k.akce;
    bump(p, 'kesif'); // günlük görev: yalnız gerçek teslimde (yinelenen istek yukarıda makbuz döndürür, sayaç artmaz)
    p.kesif = null; p.kesifGot = { id: k.id, at: env.now, dur: k.dur, mult: k.mult, xp: out.xp, akce: out.akce, levels: out.levels };
    return out;
  },
};

// ---------- Hızlı Av ----------
// Hedef: olağan kademede AÇIK olan en ileri yaratık aşaması (boss, kapı kaptanı, üst kademe, zindan, PvP ve grup hariç).
export function havTarget(p) {
  let best = null;
  for (const Z of ZONES) for (let n = 1; n <= STAGES_PER_ZONE; n++) { const id = stageId(Z.id, n), d = stageDef(id); if (d && d.kind === 'mob' && stageOpen(p, id, 0)) best = d; }
  return best;
}
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
// Güvenilir kazanma koşulu: aynı savaş motoru, kaydın bir KOPYASI üzerinde, sabit yoklama tohumlarıyla HAV.probes kez oynatılır;
// hepsi zaferse av uygundur. Yoklama tohumları gerçek savaş tohumundan bağımsızdır: gerçek avın sonucu önceden görülmez
// (bedelsiz zar provası değildir) ve av yine de kaybedilebilir. Olağan giriş engelleri (enerji, çanta, günlük sınır,
// keşif kilidi, bekleme) kopyadaki gerçek startBattle'dan aynen döner.
export function havProbe(p, def, now) {
  for (let i = 0; i < HAV.probes; i++) {
    const c = JSON.parse(JSON.stringify(p)); c.battle = null;
    try {
      const b = startBattle(c, { mode: 'stage', stage: def.id, tier: 0 }, { now, rand: rng((h32(def.id) + 7919 * (i + 1)) >>> 0) });
      if (autoPlay(setupOf(b)).summary.winner !== 'A') return { ok: false, why: 'hav-na', msg: 'Bu aşamada güvenilir zafer sağlanamıyor: Hızlı Av kullanılamaz.' };
    } catch (e) { if (!e || typeof e.code !== 'string') throw e; return { ok: false, why: e.code, msg: e.message }; }
  }
  return { ok: true };
}
const havOpen = p => !p.tut || !!p.tut.end;
const HAV_OPS = {
  // Arayüz bilgisi (kayıt değişmez)
  'quick.info'(p, _, env) {
    const def = havOpen(p) ? havTarget(p) : null, tier = premTier(p, env.now), pr = def && !p.battle ? havProbe(p, def, env.now) : { ok: false, why: def ? 'in-battle' : 'locked' };
    return { stage: def?.id || null, energy: def?.energy || 0, ok: pr.ok, why: pr.why || null, msg: pr.msg || null, cdUntil: p.hav?.until || 0, tok: p.avTok || 0, prem: tier, free: havFreeLeft(p, tier) };
  },
  // Hızlı Av: hedef aşamada gerçek savaş motoruyla tek savaş. Enerji, ödül, ilerleme, yıldız ve görev sayaçları olağan savaşla
  // aynıdır (startBattle + stage.settle). Başarılı av ortak beklemeyi başlatır; kaybedilen av bedelini geri vermez.
  'quick.run'(p, { stage } = {}, env) {
    busy(p);
    if (!havOpen(p)) fail('locked', 'Hızlı Av öğretici bitince açılır.');
    const def = havTarget(p);
    if (!def || (stage !== undefined && stage !== def.id)) fail('hav-stage', 'Hızlı Av yalnız son açılan olağan aşamada kullanılır.');
    const pr = havProbe(p, def, env.now);
    if (!pr.ok) fail(pr.why, pr.msg);
    const b = startBattle(p, { mode: 'stage', stage: def.id, tier: 0 }, env);
    p.battle = null;
    const out = MODES.stage.settle(p, b, autoPlay(setupOf(b)).summary, env);
    if (out.win) p.hav = { until: env.now + HAV.cdMs };
    return { ...out, hunt: 1, stage: def.id, title: b.title, cdUntil: p.hav?.until || 0 };
  },
  // Beklemeyi kaldır: 1 takas edilemez token ya da Premium'un günlük (birikmeyen) 3 ücretsiz hakkı. Bekleme yokken hak/token düşmez.
  'quick.skip'(p, { via }, env) {
    if (havCd(p, env.now) <= 0) fail('hav-nocd', 'Bekleme yok: hak harcanmadı.');
    if (via === 'tok') { if (!(p.avTok >= 1)) fail('no-token', 'Hızlı Av tokenin yok.'); p.avTok -= 1; }
    else if (via === 'prem') { if (!premTier(p, env.now)) fail('no-premium', 'Bu hak Premium üyelere özeldir.'); useDaily(p, 'havFree', HAV.premFree, 'Bugünkü ücretsiz Premium hakların bitti.'); }
    else fail('bad-via');
    p.hav = { until: 0 };
    return { via, tok: p.avTok || 0, free: havFreeLeft(p, premTier(p, env.now)) };
  },
};
export const KESIF_HANDLERS = { ...KESIF_OPS, ...HAV_OPS };
export const KESIF_READ_ONLY = ['quick.info'];
