// Kristal Nöbeti (19 Kas; 2. sürüm): iki ırkın, 15 dakika boyunca dalga dalga gelen yaratıklara karşı Sönmüş Mabet'in
// ortasındaki Kül Kristali'ni savunduğu ortak PvE etkinliği. Türün "tapınak savunması" mekaniği; ad, yer ve yaratıklar özgündür.
//  - Saat yok (kullanıcı, şimdilik): nöbet her 20 dakikada bir başlar; kayıt başlangıçtan 5 dk önce açılır. Seviye grupları:
//    Sv. 46–59 ve Sv. 60+ (ayrı nöbetler). Giriş NPC'si Yemin Pazarı'nda Şaman Yashka. Ücret 100.000 akçe.
//  - Kayıtlı oyuncu geri sayım ve nöbet boyunca başka savaşa/etkinliğe giremez (modes.js startBattle).
//  - Partiler: nöbet başlarken katılımcılar KENDİ IRKLARIYLA otomatik partilere ayrılır; her partide bir Rahip (Şaman/Şifacı)
//    olur (rahip sayısı kadar parti; rahip yoksa rahipsiz parti; parti en çok 8 kişi).
//  - Pay: 55 dalganın her partiye düşen hedefi %10'dur; partiye dağıtılmamış pay (10'dan az parti) ve DÜŞEN partilerin
//    bitiremediği dalgalar, ayakta kalan partilere EŞİT paylaştırılır. Parti, üyeleri toplam 3 savaş kaybedince düşer.
//  - 5. ve 10. dakikada Kristal Muhafızı (kesilince herkese saldırı/savunma +%15). Bütün paylar bitince ya da 12. dakikadan
//    sonra Lav Yürek gelir (alan ateşi). Kazanmak için ayakta kalan bütün partilerin payı bitmeli ve Lav Yürek kesilmeli.
//  - Ödül (başarıda, ayakta kalan partilerin üyelerine): parti hasarı sıralamasında üst yarı Mavi, alt yarı Yeşil Sandık.
// Paylaşılan belge: nobet/<br>:<start> = { br, start, reg:{pid:{nm,f,lvl,cls}}, by:{pid:{d,w,lost}}, buffs, boss, end }
import { FACTIONS, CLASS_KEYS, weekKey } from './content.js';
import { rng } from './rng.js';
import { botName } from './bots.js';
import { fail, grantAll } from './util.js';
import { clsOf, mainId } from './roster.js';
import { heroUnit } from './hero.js';

const MIN = 60000, HOUR = 3600000;
export const NOBET = {
  name: 'Kristal Nöbeti', place: 'Sönmüş Mabet', crystal: 'Kül Kristali', npc: 'Şaman Yashka',
  fee: 100000, regMin: 5, runMin: 15, every: 20, waves: 55,
  brackets: { low: { name: 'Sv. 46–59', min: 46, max: 59 }, high: { name: 'Sv. 60+', min: 60, max: 999 } },
  share: 0.10,                // her partinin hedefi: toplam dalganın %10'u
  partyMax: 8, partyFail: 3,  // parti en çok 8 kişi; üyeleri toplam 3 savaş kaybedince parti düşer
  buffAt: [5, 10], buff: 0.15,
  bossAt: 12, boss: 'lavyurek', guard: 'kristalbekci',
  bots: 18,                   // yerel/deneme kipinde iki ırktan yapay katılımcı
  // Haftalık tam sandık tavanı: Köz/Yakut/taş/mühür içeren TAM sandık hafta başına (pazartesi 00:00 UTC+3) en çok bu kadar
  // alınır; tavandan sonraki zaferlerde sandığın yalnız akçe payı verilir (nöbet oynanabilir kalır, kaynak musluğu olmaz).
  // Sandık içerikleri (Köz +1/+3) H1 kaynak sözleşmesidir ve değişmez; Kapı 3 defteri nöbeti ~14 günde bir zaferle ölçtü.
  weeklyChests: 1,
  chests: {
    blue: { name: 'Mavi Sandık', give: [{ t: 'akce', n: 60000 }, { t: 'yakut', n: 40 }, { t: 'stone', g: 2, n: 2 }, { t: 'ember', n: 3 }, { t: 'seal', n: 1 }] },
    green: { name: 'Yeşil Sandık', give: [{ t: 'akce', n: 30000 }, { t: 'yakut', n: 15 }, { t: 'stone', g: 1, n: 3 }, { t: 'ember', n: 1 }] },
  },
};

// Kristal Nöbeti uzmanlık rol dengesi (yalnızca Kristal Nöbeti solo ve ortak oda kurulumunda; başka modları ve motoru etkilemez)
const nLerp = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (x - a) / (b - a); } return pts.at(-1)[1]; };
export const NOBET_ROLE = {
  solo: {
    otaci:   [[46, 0.84], [50, 0.74], [59, 0.81], [60, 0.81], [65, 0.84]],
    bozan:   [[46, 1.16], [50, 1.29], [59, 1.19], [60, 1.19], [65, 1.17]],
    agu:     [[46, 1.17], [50, 1.22], [59, 1.24], [60, 1.20], [65, 1.14]],
    nisanci: [[46, 0.95], [50, 0.93], [59, 0.93], [60, 0.95], [65, 0.96]],
    alaz:    [[46, 1.04], [50, 1.03], [59, 0.99], [60, 1.00], [65, 1.02]],
    boran:   [[46, 0.97], [50, 0.98], [59, 1.01], [60, 1.00], [65, 0.99]],
    sur:     [[46, 1.00], [50, 1.05], [59, 0.98], [60, 1.02], [65, 0.98]],
    yaran:   [[46, 1.00], [50, 0.96], [59, 1.02], [60, 0.98], [65, 1.02]],
  },
  coop: {
    otaci:   [[46, 0.62], [50, 0.62], [60, 0.78], [65, 0.82]],
    bozan:   [[46, 1.72], [50, 1.72], [60, 1.30], [65, 1.24]],
  },
};
// Aşama-duyarlı ince ayarlar (wave/guard/boss); yalnızca Kristal Nöbeti kurulumunda uygulanır
export const NOBET_PHASE = {
  solo: {
    wave: {
      otaci:   [[46, 1.00], [50, 1.06], [59, 1.00], [60, 0.90], [65, 1.00]],
      bozan:   [[46, 1.00], [50, 0.95], [59, 1.00], [60, 1.11], [65, 1.00]],
      agu:     [[46, 1.00], [50, 1.03], [59, 1.00], [60, 1.00], [65, 1.00]],
      nisanci: [[46, 1.00], [50, 0.98], [59, 1.00], [60, 1.00], [65, 1.00]],
      alaz:    [[46, 1.00], [50, 1.00], [59, 1.00], [60, 0.92], [65, 1.00]],
      boran:   [[46, 1.00], [50, 1.00], [59, 1.00], [60, 1.08], [65, 1.00]],
      sur:     [[46, 1.00], [50, 0.97], [59, 0.98], [60, 1.00], [65, 1.04]],
      yaran:   [[46, 1.00], [50, 1.03], [59, 1.02], [60, 1.00], [65, 0.97]],
    },
    guard: {
      otaci:   [[46, 1.12], [50, 1.00], [59, 1.00], [60, 1.00], [65, 0.94]],
      bozan:   [[46, 0.89], [50, 1.00], [59, 1.00], [60, 1.00], [65, 1.07]],
      alaz:    [[46, 1.00], [50, 0.97], [59, 1.00], [60, 1.05], [65, 1.00]],
      boran:   [[46, 1.00], [50, 1.03], [59, 1.00], [60, 0.96], [65, 1.00]],
      sur:     [[46, 1.00], [50, 1.00], [59, 1.00], [60, 1.00], [65, 0.93]],
      yaran:   [[46, 1.00], [50, 1.00], [59, 1.00], [60, 1.00], [65, 1.08]],
    },
    boss: {
      otaci:   [[46, 1.00], [50, 0.95], [59, 1.04], [60, 1.08], [65, 1.00]],
      bozan:   [[46, 1.00], [50, 1.06], [59, 0.96], [60, 0.92], [65, 1.00]],
      agu:     [[46, 1.00], [50, 1.00], [59, 0.97], [60, 1.00], [65, 1.00]],
      nisanci: [[46, 1.00], [50, 1.00], [59, 1.03], [60, 1.00], [65, 1.00]],
      alaz:    [[46, 1.06], [50, 1.00], [59, 1.00], [60, 1.00], [65, 1.00]],
      boran:   [[46, 0.96], [50, 1.00], [59, 1.00], [60, 1.00], [65, 1.00]],
      sur:     [[46, 1.00], [50, 1.03], [59, 1.00], [60, 1.00], [65, 1.00]],
      yaran:   [[46, 1.00], [50, 0.98], [59, 1.00], [60, 1.00], [65, 1.00]],
    },
  },
  coop: {
    wave: {
      otaci: { hp: [[46, 0.78], [50, 0.78], [60, 1.00], [65, 1.00]], atk: [[46, 0.80], [50, 0.80], [60, 1.00], [65, 1.00]], def: [[46, 0.75], [50, 0.75], [60, 1.00], [65, 1.00]] },
      bozan: { hp: [[46, 1.25], [50, 1.25], [60, 1.00], [65, 1.00]], atk: [[46, 1.45], [50, 1.45], [60, 1.00], [65, 1.00]], def: [[46, 1.15], [50, 1.15], [60, 1.00], [65, 1.00]] },
    },
    guard: {
      otaci: { hp: [[46, 0.80], [50, 0.80], [60, 1.00], [65, 1.00]], atk: [[46, 0.82], [50, 0.82], [60, 1.00], [65, 1.00]], def: [[46, 0.78], [50, 0.78], [60, 1.00], [65, 1.00]] },
      bozan: { hp: [[46, 1.22], [50, 1.22], [60, 1.00], [65, 1.00]], atk: [[46, 1.38], [50, 1.38], [60, 1.00], [65, 1.00]], def: [[46, 1.12], [50, 1.12], [60, 1.00], [65, 1.00]] },
    },
    boss: {
      otaci: { hp: [[46, 1.00], [50, 1.00], [60, 0.88], [65, 0.85]], atk: [[46, 1.00], [50, 1.00], [60, 0.88], [65, 0.85]], def: [[46, 1.00], [50, 1.00], [60, 0.88], [65, 0.85]] },
      bozan: { hp: [[46, 1.00], [50, 1.00], [60, 1.18], [65, 1.22]], atk: [[46, 1.00], [50, 1.00], [60, 1.22], [65, 1.28]], def: [[46, 1.00], [50, 1.00], [60, 1.12], [65, 1.15]] },
    },
  },
};
// pve2 (2026-11-30): sınıf düzeyi dayanıklılık payı (can tam, savunma yarı oranda; aynı sınıfın iki yoluna eşit, yol çifti dengesi
// korunur). Önceki tablolar yalnız yol çiftlerini eşitliyordu; sınıflar arası fark ölçülmemişti: orta eşyada (q 0,55) büyücü muhafız
// evresinde %14–30, rahip %49–100 (3 dalga, arada can dolmaz; büyücünün ince canı). Ölçüt: test/pve/nobet_sinif.py (N=100 çift);
// ayar: test/pve/ayar_nobet.mjs (OFF 7400000, N=60 çift; hedef: hücrenin 4 sınıf ortalaması; ±7 puan ölü bölge, çarpan [0,85; 1,45]).
// Rahip Sv 59–65'te can/savunmaya duyarsız (×0,7'de bile %83–99; şifa sürekliliği): alt sınırda kalır, kalan fark raporda.
export const NOBET_CLS = { solo: {
  warrior: { wave: [[46, 0.92], [50, 0.85], [59, 0.85], [60, 1.0], [65, 1.0]], guard: [[46, 1.0], [50, 0.93], [59, 0.96], [60, 0.92], [65, 0.85]], boss: [[46, 1.14], [50, 1.0], [59, 1.0], [60, 1.0], [65, 1.0]] },
  rogue: { wave: [[46, 1.0], [50, 1.0], [59, 0.85], [60, 1.0], [65, 1.0]], guard: [[46, 1.06], [50, 1.0], [59, 1.0], [60, 1.13], [65, 1.13]], boss: [[46, 0.9], [50, 1.0], [59, 0.88], [60, 1.0], [65, 1.0]] },
  priest: { wave: [[46, 1.0], [50, 0.85], [59, 0.85], [60, 0.85], [65, 1.0]], guard: [[46, 0.87], [50, 0.85], [59, 0.85], [60, 0.85], [65, 0.85]], boss: [[46, 1.16], [50, 1.0], [59, 0.85], [60, 1.0], [65, 0.85]] },
  mage: { wave: [[46, 1.07], [50, 1.22], [59, 1.22], [60, 1.24], [65, 1.0]], guard: [[46, 1.0], [50, 1.34], [59, 1.4], [60, 1.28], [65, 1.17]], boss: [[46, 0.85], [50, 1.0], [59, 1.16], [60, 1.0], [65, 1.19]] },
} };
export function nobetUnit(u, path, isCoop = false, phase = 'wave') {
  if (!path || !u?.cls) return u;
  const lvl = u.lvl || 50, base = NOBET_ROLE[isCoop ? 'coop' : 'solo']?.[path];
  const f0 = base ? nLerp(base, lvl) : 1;
  let hpF = f0, atkF = f0, defF = 1 + (f0 - 1) * 0.5;
  const ph = NOBET_PHASE[isCoop ? 'coop' : 'solo']?.[phase]?.[path];
  if (ph) {
    if (Array.isArray(ph)) { const fp = nLerp(ph, lvl); hpF *= fp; atkF *= fp; defF *= (1 + (fp - 1) * 0.5); }
    else { hpF *= nLerp(ph.hp, lvl); atkF *= nLerp(ph.atk, lvl); defF *= nLerp(ph.def, lvl); }
  }
  const cf = NOBET_CLS[isCoop ? 'coop' : 'solo']?.[u.cls]?.[phase];
  if (cf) { const fc = nLerp(cf, lvl); hpF *= fc; defF *= 1 + (fc - 1) * 0.5; }
  if (hpF === 1 && atkF === 1 && defF === 1) return u;
  return { ...u, maxHp: Math.max(1, Math.round(u.maxHp * hpF)), atk: Math.round(u.atk * atkF), mag: Math.round((u.mag || 0) * atkF), def: Math.round(u.def * defF) };
}

export const brOf = lvl => (lvl >= NOBET.brackets.high.min ? 'high' : lvl >= NOBET.brackets.low.min ? 'low' : null);
const PER = NOBET.every * MIN, REG = NOBET.regMin * MIN, RUN = NOBET.runMin * MIN;
export const slotAt = (br, start, now) => ({ br, start, key: `${br}:${start}`, regAt: start - REG, end: start + RUN, phase: now < start - REG ? 'wait' : now < start ? 'reg' : now < start + RUN ? 'run' : 'done' });
// Geçerli (ya da sıradaki) nöbet: başlangıçlar her 20 dakikanın başıdır
export function slotOf(br, now) {
  if (!br) return null;
  const k = Math.floor(now / PER) * PER, start = now < k + RUN ? k : k + PER;
  return slotAt(br, start, now);
}
export const minuteOf = (start, now) => Math.max(0, (now - start) / MIN);
export const nobetLocked = (p, now) => !!p.nobet && !p.nobet.left && !p.nobet.over && now >= p.nobet.start - REG && now < p.nobet.start + RUN;
export const newDoc = (br, start) => ({ br, start, reg: {}, by: {}, pw: {}, pl: {}, buffs: 0, boss: 0, end: 0 });

// ---- katılımcılar ve partiler ----
// Yapay katılımcılar (yerel/deneme kipi): kimlik, ad, ırk, sınıf ve hız nöbetin anahtarından türer (her ırkta 2–3 rahip)
function botsOf(doc) {
  const r = rng(Math.floor(doc.start / MIN) * 13 + (doc.br === 'high' ? 7 : 3)), f = Object.keys(FACTIONS), lv = NOBET.brackets[doc.br], others = CLASS_KEYS.filter(c => c !== 'priest');
  return Array.from({ length: NOBET.bots }, (_, i) => ({ id: `bot:${9100 + i}`, nm: botName(r), f: f[i % 2], cls: [2, 3, 8, 13, 14].includes(i) ? 'priest' : others[Math.floor(r() * others.length)],
    lvl: Math.min(65, lv.min + Math.floor(r() * (Math.min(65, lv.max) - lv.min + 1))), sp: 0.6 + r() * 0.6, bot: 1 }));
}
export function people(doc, bots) {
  return [...Object.entries(doc.reg).map(([id, x]) => ({ id, nm: x.nm, f: x.f, cls: x.cls || 'warrior', lvl: x.lvl })), ...(bots ? botsOf(doc) : [])];
}
// Irk ırk otomatik parti: her rahip bir parti açar, öbürleri sırayla dağılır; parti 8'i aşarsa rahipsiz yeni parti açılır
export function partiesOf(doc, bots) {
  const out = [];
  for (const f of Object.keys(FACTIONS)) {
    const L = people(doc, bots).filter(x => x.f === f).sort((a, b) => String(a.id).localeCompare(String(b.id)));
    if (!L.length) continue;
    const pr = L.filter(x => x.cls === 'priest'), rest = L.filter(x => x.cls !== 'priest');
    const P = (pr.length ? pr : [null]).map(x => ({ f, members: x ? [x] : [] }));
    let i = 0;
    for (const x of rest) {
      let g = P[i % P.length];
      if (g.members.length >= NOBET.partyMax) g = P.find(q => q.members.length < NOBET.partyMax) || (P.push({ f, members: [] }), P.at(-1));
      g.members.push(x); i++;
    }
    out.push(...P.filter(g => g.members.length));
  }
  return out.map((g, i) => ({ ...g, id: i, name: `${i + 1}. Parti` }));
}

// ---- durum: partilerin payı, ilerlemesi, düşenlerin payının paylaştırılması ----
// Yapay üyelerin ilerlemesi zamandan gelir. Deneme kipinde yalnız yapaylardan oluşan son parti 8. dakikada düşer: paylaştırma görünsün.
// Deneme kipinde yapay üyeler: yalnız yapaylardan oluşan parti payını kendi hızıyla 11–14. dakikada bitirir; gerçek oyuncunun
// partisindeki yapaylar payın yarısını taşır (öbür yarısı oyuncunun). Yalnız yapaylardan oluşan son parti 8. dakikada düşer.
const botFrac = (m, sp) => Math.min(1, m * sp / 12.5);
export function stateOf(doc, now, bots) {
  const m = Math.min(NOBET.runMin, minuteOf(doc.start, doc.end ? Math.min(now, doc.end) : now)), P = partiesOf(doc, bots), total = NOBET.waves - 1; // son dalga Lav Yürek
  const base = Math.min(total * NOBET.share, total / Math.max(1, P.length)), allBot = P.filter(g => g.members.every(x => x.bot)), doomed = bots && allBot.length > 1 ? allBot.at(-1).id : -1;
  for (const g of P) {
    g.lost = 0; g.hw = 0; g.dmg = 0; g.allBot = g.members.every(x => x.bot);
    g.sp = g.members.filter(x => x.bot).reduce((a, x) => a + x.sp, 0) / Math.max(1, g.members.filter(x => x.bot).length) || 1;
    for (const x of g.members) if (!x.bot) { const B = doc.by[x.id] || {}; x.w = B.w || 0; x.d = B.d || 0; }
    g.hw = doc.pw?.[g.id] || 0; g.lost = doc.pl?.[g.id] || 0; // partinin dalgası ve kaybı (ortak savaş ya da tek savaş, parti adına)
    if (g.id === doomed && m >= 8) g.lost = Math.max(g.lost, NOBET.partyFail);
    g.failed = g.lost >= NOBET.partyFail;
  }
  const botPart = (g, q, mm) => (g.allBot ? 1 : g.members.some(x => x.bot) ? 0.5 : 0) * q * botFrac(mm, g.sp);
  // düşen partiler: düştükleri ana kadar yaptıkları sayılır (yapay parti 8. dakikada)
  for (const g of P.filter(x => x.failed)) { g.quota = base; g.done = Math.min(base, g.hw + botPart(g, base, g.allBot ? 8 : m)); }
  // paylar: her partiye %10; dağıtılmamış pay ve düşenlerin bitiremediği dalgalar ayaktakilere eşit
  const alive = P.filter(g => !g.failed), n = Math.max(1, alive.length);
  const extra = (Math.max(0, total - base * P.length) + P.filter(g => g.failed).reduce((a, g) => a + (base - g.done), 0)) / n;
  for (const g of alive) { g.quota = base + extra; g.done = Math.min(g.quota, g.hw + botPart(g, g.quota, m)); }
  for (const g of P) {
    if (g.failed) g.quota = g.done; // düşenin bitiremediği kısım ayaktakilere geçti
    g.pct = g.quota ? Math.min(100, Math.floor(100 * g.done / g.quota + 1e-6)) : 0; g.ok = !g.failed && g.done >= g.quota - 1e-6;
    for (const x of g.members) if (x.bot) { x.w = botPart(g, g.quota, g.failed ? 8 : m) / Math.max(1, g.members.filter(y => y.bot).length); x.d = Math.round(x.w * 3 * 2600 * (doc.br === 'high' ? 1.5 : 1)); }
    g.dmg = g.members.reduce((a, x) => a + (x.d || 0), 0);
  }
  const waves = Math.min(total, Math.floor(P.reduce((a, g) => a + g.done, 0) + 1e-6)) + (doc.boss ? 1 : 0);
  const buffs = Math.max(doc.buffs, bots ? NOBET.buffAt.filter(t => m >= t + 0.75).length : 0);
  const quotasDone = alive.length > 0 && alive.every(g => g.ok);
  const won = !!doc.boss && quotasDone, lost = !won && (alive.length === 0 || now >= doc.start + RUN);
  return { m, P, waves, buffs, quotasDone, bossReady: !doc.boss && (quotasDone || m >= NOBET.bossAt), won, lost, over: won || lost };
}
export const partyOf = (S, pid) => S.P.find(g => g.members.some(x => x.id === String(pid))) || null;
export function view(doc, now, pid, bots, slot) {
  const S = stateOf(doc, now, bots), my = partyOf(S, pid);
  const regN = Object.keys(doc.reg).length + (bots ? Math.round(NOBET.bots * Math.min(1, Math.max(0.3, 1 - (slot.start - now) / REG))) : 0);
  const r1 = x => Math.round(x * 10) / 10;
  const pv = g => ({ id: g.id, name: g.name, f: g.f, n: g.members.length, quota: r1(g.quota), done: r1(g.done), pct: g.pct, failed: g.failed, ok: g.ok, lost: g.lost, dmg: g.dmg,
    members: g.members.map(x => ({ name: x.nm, cls: x.cls, lvl: x.lvl, dmg: x.d, me: x.id === String(pid) || undefined })) });
  return { ...slot, minute: S.m, waves: S.waves, of: NOBET.waves, buffs: S.buffs, boss: !!doc.boss, bossReady: S.bossReady, won: S.won, lost: S.lost, over: S.over,
    joined: !!doc.reg[String(pid)], regN, parties: slot.phase === 'wait' || slot.phase === 'reg' ? [] : S.P.map(pv), mine: my ? my.id : null, failAt: NOBET.partyFail };
}
// Ödül: nöbet kazanılmış, partisi ayakta ve en az bir savaş kazanmış üyeye; parti hasarına göre üst yarı Mavi, alt yarı Yeşil
export function chestFor(doc, now, pid, bots) {
  const S = stateOf(doc, now, bots), g = partyOf(S, pid), me = doc.by[String(pid)];
  if (!S.over) return { why: 'Nöbet sürüyor.' };
  if (!S.won) return { why: 'Nöbet başarısız oldu.' };
  if (!g || g.failed) return { why: 'Partin nöbette düştü: sandık ayakta kalan partilere verilir.' };
  // Eski belgelerde yalnız dalga sayısı var: önceki hakları koru. Yeni belgelerde kısmi kayıp zafer sayılmaz.
  if (!me || !((me.wins ?? (me.w > 0 ? 1 : 0)) > 0)) return { why: 'Ödül için nöbette en az bir savaş kazanmalısın.' };
  const L = S.P.filter(x => !x.failed).sort((a, b) => b.dmg - a.dmg), i = L.indexOf(g);
  return { chest: i < Math.ceil(L.length / 2) ? 'blue' : 'green', rank: i + 1, of: L.length };
}

// Bir savaşın sonucunu nöbete yazar: dalga ve kayıp PARTİNİN hanesine (bir kez), hasar katılan oyunculara eşit
// R: { w, d, lost, guard, boss } · pids: savaşı oynayan gerçek oyuncular
export function credit(d, ctx, partyId, pids, R) {
  // Etkinlik sonucu kesinleşmişse veya aynı boss daha önce sayılmışsa tekrar etkinlik puanı yazma.
  if (d.end || (R.boss && d.boss)) return false;
  d.pw ||= {}; d.pl ||= {};
  if (partyId != null) { d.pw[partyId] = (d.pw[partyId] || 0) + (R.boss ? 0 : R.w); if (R.lost) d.pl[partyId] = (d.pl[partyId] || 0) + 1; }
  for (const k of pids) { const me = d.by[k] || (d.by[k] = { d: 0, w: 0, lost: 0, wins: 0 });
    // Eski kayıtların sandık hakkını geriye dönük iptal etme. Yeni kayıtta kısmi dalga kaybı ayrı tutulur.
    me.wins ??= me.w > 0 ? 1 : 0;
    me.d += Math.round(R.d / pids.length); me.w += R.w; if (R.lost) me.lost++; else if (R.w > 0) me.wins++;
  }
  if (R.guard) d.buffs = Math.max(d.buffs, Math.min(NOBET.buffAt.filter(at => minuteOf(d.start, ctx.now) >= at).length, stateOf(d, ctx.now, ctx.bots).buffs + 1));
  if (R.boss) d.boss = 1;
  return true;
}
// Haftalık tam sandık hakkı (oyuncu kaydında nobetW = { wk, n }): bu hafta alınan tam sandık sayısı ve kalan hak
export const nobetWeekUsed = (p, now) => (p.nobetW && p.nobetW.wk === weekKey(now) ? p.nobetW.n | 0 : 0);
export const nobetWeekLeft = (p, now) => Math.max(0, NOBET.weeklyChests - nobetWeekUsed(p, now));
// ---------- Dünya işlemleri (world.js'e eklenir) ----------
export const getNobet = async (ctx, slot) => { const r = await ctx.store.get('nobet', slot.key); return r ? { doc: r.doc, ver: r.ver } : { doc: newDoc(slot.br, slot.start), ver: null }; };
export function nobetWorld({ put, closeDeadline }) {
  const get = async (ctx, slot) => { const r = await ctx.store.get('nobet', slot.key); return r ? { doc: r.doc, ver: r.ver } : { doc: newDoc(slot.br, slot.start), ver: null }; };
  const finalize = async (ctx, key, G) => {
    if (G.ver == null || G.doc.end) return;
    if (ctx.now >= G.doc.start + RUN) {
      if (await closeDeadline(ctx, key, G.doc)) put(ctx, 'nobet', key, G.doc, G.ver);
    } else if (stateOf(G.doc, ctx.now, ctx.bots).over) {
      G.doc.end = ctx.now; put(ctx, 'nobet', key, G.doc, G.ver);
    }
  };
  const mySlot = (p, now) => { const N = p.nobet; if (N && !N.left && now < N.start + RUN + 6 * HOUR) return slotAt(N.br, N.start, now); return slotOf(brOf(p.lvl), now); };
  async function after(ctx, p, action, result) {
    if (action?.type !== 'battle.finish' || result?.mode !== 'nobet' || !result.nobet || !p.nobet) return;
    const R = result.nobet, G = await get(ctx, { key: p.nobet.key, br: p.nobet.br, start: p.nobet.start }), d = G.doc;
    // Keep the individual battle outcome distinct from the event-level lost flag below.
    R.battleLost = R.lost === 1;
    if (d.end || ctx.now >= d.start + RUN) return;
    const g0 = partyOf(stateOf(d, ctx.now, ctx.bots), ctx.pid);
    credit(d, ctx, g0?.id, [String(ctx.pid)], R);
    const S = stateOf(d, ctx.now, ctx.bots), g = partyOf(S, ctx.pid);
    if (S.won || S.lost) d.end = ctx.now;
    put(ctx, 'nobet', p.nobet.key, d, G.ver);
    p.nobet.buffs = S.buffs; p.nobet.over = S.over || g?.failed ? 1 : 0; p.nobet.boss = S.bossReady ? 1 : 0;
    Object.assign(R, { total: S.waves, buffs: S.buffs, won: S.won, lost: S.lost, party: g ? { name: g.name, pct: g.pct, failed: g.failed, lost: g.lost, quota: Math.round(g.quota * 10) / 10, done: Math.round(g.done * 10) / 10 } : null });
  }
  const HANDLERS = {
    async 'nobet.view'(ctx, p) {
      const slot = mySlot(p, ctx.now); if (!slot) return { br: null, min: NOBET.brackets.low.min };
      const G = await get(ctx, slot); await finalize(ctx, slot.key, G); const V = view(G.doc, ctx.now, ctx.pid, ctx.bots, slot);
      // chest.full: sandık TAM mı verilecek; claim ile aynı hafta kuralı (nöbetin başladığı hafta), sandık sonraki haftada alınsa da
      const C = V.over && V.joined ? chestFor(G.doc, ctx.now, ctx.pid, ctx.bots) : null;
      return { ...V, fee: NOBET.fee, weekLeft: nobetWeekLeft(p, ctx.now), weekMax: NOBET.weeklyChests, got: p.nobet?.key === slot.key ? !!p.nobet.got : false, left: p.nobet?.key === slot.key ? !!p.nobet.left : false, chest: C?.chest ? { ...C, full: nobetWeekLeft(p, slot.start) > 0 } : C };
    },
    // Savaş kurulumu için güncel durum (Lav Yürek hazır mı, güçlendirme): kayda yazılır, savaşı başlatmadan önce çağrılır
    async 'nobet.sync'(ctx, p, { forStart = false } = {}) {
      if (!p.nobet) fail('not-joined', 'Kayıtlı değilsin.');
      const G = await get(ctx, { key: p.nobet.key, br: p.nobet.br, start: p.nobet.start }), S = stateOf(G.doc, ctx.now, ctx.bots), g = partyOf(S, ctx.pid);
      // A player already in a live coop room cannot open a simultaneous solo battle.
      if (forStart && g) {
        const I = await ctx.store.get('coopidx', `${p.nobet.key}:${g.id}`);
        const R = I && await ctx.store.get('coop', I.doc.room), room = R?.doc;
        if (room?.key === p.nobet.key && room.party === g.id && ['lobby','run'].includes(room.status) && room.humans[String(ctx.pid)])
          fail('in-battle', 'Önce ortak nöbet savaşını bitir veya lobiden ayrıl.');
      }
      p.nobet.boss = S.bossReady ? 1 : 0; p.nobet.buffs = S.buffs; p.nobet.over = S.over || g?.failed ? 1 : 0;
      return { boss: !!p.nobet.boss, over: !!p.nobet.over, failed: !!g?.failed };
    },
    async 'nobet.join'(ctx, p) {
      const br = brOf(p.lvl); if (!br) fail('locked', `${NOBET.name} ${NOBET.brackets.low.min}. seviyede açılır.`);
      const slot = slotOf(br, ctx.now);
      if (slot.phase !== 'reg') fail('closed', 'Kayıt, nöbetten 5 dakika önce açılır.');
      const G = await get(ctx, slot), k = String(ctx.pid);
      if (G.doc.reg[k]) fail('joined', 'Bu nöbete zaten kayıtlısın.');
      if (p.akce < NOBET.fee) fail('no-akce', `Kayıt için ${NOBET.fee.toLocaleString('tr-TR')} akçe gerekir.`);
      p.akce -= NOBET.fee;
      G.doc.reg[k] = { nm: p.name, f: p.faction, lvl: p.lvl, cls: clsOf(p, mainId(p)) || 'warrior', path: p.heroes?.[mainId(p)]?.path ?? null, u: heroUnit(p, mainId(p)) }; // u: ortak savaşta yokken yapay zekânın oynadığı kopyası // parti dağıtımı sınıfa bakar (her partide bir rahip)
      put(ctx, 'nobet', slot.key, G.doc, G.ver);
      p.nobet = { key: slot.key, br, start: slot.start, buffs: 0 };
      return { ok: 1, start: slot.start };
    },
    async 'nobet.leave'(ctx, p) {
      if (!p.nobet) fail('not-joined', 'Kayıtlı değilsin.');
      // Do not unlock other battle modes while a live coop room still controls this player.
      if (ctx.now < p.nobet.start + RUN) {
        const G = await get(ctx, { key: p.nobet.key, br: p.nobet.br, start: p.nobet.start });
        const g = partyOf(stateOf(G.doc, ctx.now, ctx.bots), ctx.pid);
        if (g) {
          const I = await ctx.store.get('coopidx', `${p.nobet.key}:${g.id}`);
          const R = I && await ctx.store.get('coop', I.doc.room), room = R?.doc;
          if (room?.key === p.nobet.key && room.party === g.id && ['lobby','run'].includes(room.status) && room.humans[String(ctx.pid)])
            fail('in-battle', 'Önce ortak nöbet savaşını bitir veya lobiden ayrıl.');
        }
      }
      p.nobet.left = 1; return { ok: 1 };
    },
    async 'nobet.claim'(ctx, p) {
      if (!p.nobet) fail('not-joined', 'Bu nöbete katılmadın.');
      if (p.nobet.got) fail('claimed', 'Sandığını aldın.');
      const G = await get(ctx, { key: p.nobet.key, br: p.nobet.br, start: p.nobet.start }); await finalize(ctx, p.nobet.key, G); const C = chestFor(G.doc, ctx.now, ctx.pid, ctx.bots);
      if (!C.chest) fail('no-chest', C.why);
      p.nobet.got = 1;
      // Haftalık tavan: hak varsa tam sandık (hak düşer); yoksa yalnız akçe payı (Köz/Yakut/taş/mühür verilmez)
      // Hafta, sandığın alındığı an değil NÖBETİN başladığı haftadır (sandığı sonraki haftaya saklamak ek hak vermez).
      const at = p.nobet.start, full = nobetWeekLeft(p, at) > 0, give = NOBET.chests[C.chest].give;
      if (full) p.nobetW = { wk: weekKey(at), n: nobetWeekUsed(p, at) + 1 };
      return { chest: C.chest, name: NOBET.chests[C.chest].name, rank: C.rank, of: C.of, capped: !full, weekLeft: nobetWeekLeft(p, ctx.now), loot: grantAll(p, full ? give : give.filter(x => x.t === 'akce')) };
    },
  };
  return { HANDLERS, after, READ_ONLY: ['nobet.view'] };
}
