// Ana görev ve Destan ulaşılabilirliği: iki halk × dört sınıf için 1→65 seviye ilerlemesinin benzetimi (savaş oynatılmaz).
// Her seviyede oyuncunun o seviyede doğal olarak ulaşabileceği durum kurulur (aşama seviyesi ≤ oyuncu seviyesi olan aşamalar
// geçilmiş; açılış seviyesine gelmiş bina/kiplerin sayaçları ilerlemiş; Yeraltı Ocağı katı climbLevel'e göre), sonra
// gerçek kural işlevleriyle (mqState, MQ_WORLD['mq.claim'], DESTAN_HANDLERS['destan.solve'], finishChapter) görevler alınır.
// Denetlenen: (1) 64 görevin hepsi 65'te alınmış; (2) Destan'ın 8 bölümü iki halkta da bitiyor; (3) her görev açıldığı anda
// 'Git' düğmesinin seviye kilidi (mqMinLevel) ile ilerleme kaynağı tutarlı; (4) zorunlu (sefer) zincir, kendi seviyesinden çok
// yüksek bir açılışa takılmıyor (uyarı). Çıktı: görev başına ilk alındığı seviye (iki halk aynı olmalı).
import { al, sayac } from './ortak.mjs';

const S = sayac('ilerleme');
const { MQ, MQ_BY, MQ_WORLD, mqState, mqMinLevel, mqCanGo, mqRequired } = await al('shared/anagorev.js');
const { DESTAN, DESTAN_HANDLERS, finishChapter, chapterOpen, needsBattle } = await al('shared/destan.js');
const { ZONES, MOBS, STAGES_PER_ZONE, stageDef } = await al('shared/zones.js');
const { UNLOCK, GAME, MINE, CLASS_KEYS } = await al('shared/content.js');
const { UNIQUES, itemBase } = await al('shared/items.js');
const { RULES } = await al('shared/rules.js');
const { climbLevel } = await al('shared/pvp.js');
const { newPlayer } = await al('shared/state.js');

const ASAMALAR = ZONES.flatMap(Z => Array.from({ length: STAGES_PER_ZONE }, (_, i) => stageDef(`${Z.id}-${i + 1}`)));
const EUNIQ = Object.keys(UNIQUES).map(k => `u:${k}`).filter(b => itemBase(b)?.unique);
const acik = (L, k) => L >= UNLOCK[k];

// L seviyesindeki doğal durum (cömert ama kurala bağlı): seviyeyle açılmayan sayaçlar özelliğin açıldığı seviyeden itibaren dolar
function durum(p, L) {
  p.lvl = L;
  const c = p.ach.c;
  p.stages = {}; p.codex = {};
  for (const d of ASAMALAR) if (d.lvl <= L) {
    p.stages[d.id] = 3;
    for (const u of d.waves.flat()) { const e = (p.codex[u.mob] ||= { k: 0, d: {} }); e.k++; }
  }
  const gecti = Object.keys(p.stages).length;
  p.stats.wins = gecti; p.stats.upFail = 1;
  c.equip = 1; c.ore = 100; c.qclaim = 1;
  if (L >= 2) { p.mine.lvl = Math.min(MINE.max, 1 + Math.floor(L / 6)); }
  const h = Object.values(p.heroes)[0];
  if (L >= 10) { h.tree = { [Object.keys(h.tree || {})[0] || 'x']: 1 }; h.path = h.path || 'secili'; }
  else if (L >= 1) h.tree = { x: 1 };
  c.break = 5 * L; c.bought = 1; c.sold = L >= 3 ? 10 : 0; c.wheel = 1; c.dailyAll = L >= 3 ? 3 : 0;
  c.plus = Math.min(10, 4 + Math.floor(L / 8)); // +5 → Sv.8 … +10 → Sv.48 (zamanla; örs Sv.1'de açık)
  if (acik(L, 'arena')) { p.arena.wins = Math.max(0, (L - UNLOCK.arena) * 3); p.arena.losses = 3; }
  if (acik(L, 'clan')) { p.clan = 'k'; c.clan = 1; }
  if (acik(L, 'hall')) p.hall = { hp: 1 };
  if (acik(L, 'well')) p.wellBest = RULES.well.waves;
  if (acik(L, 'seal')) c.seal = (L - UNLOCK.seal + 1) * 2;
  if (acik(L, 'depth')) { let f = 0; while (f < RULES.depth.floors && climbLevel(f + 1) <= L) f++; p.depth = p.depthBest = f; }
  // Eşsiz eşya: geçilmiş boss aşaması başına bir (boss'un eşsizlerinden)
  p.items = p.items.filter(it => !itemBase(it.b)?.unique);
  let u = 0; for (const d of ASAMALAR) if (d.kind === 'boss' && p.stages[d.id] && u < EUNIQ.length) p.items.push({ id: 9000 + u, b: EUNIQ[u++], g: 3, p: 0 });
}

const TARIH = Date.UTC(2026, 10, 30);
const ozet = {};
for (const f of ['ocak', 'sancak']) for (const cls of CLASS_KEYS) {
  const et = `${f}/${cls}`, p = newPlayer({ name: 'Denetci', faction: f, cls }, TARIH);
  p.mq = { done: {} };
  const alindi = {}, acildi = {}, destan = {};
  for (let L = 1; L <= GAME.maxLevel; L++) {
    durum(p, L);
    // Destan: açılan bölüm bulmacası doğru seçimlerle çözülür, savaşı kazanılmış sayılır
    for (const C of DESTAN) {
      if (p.destan?.done?.[C.id] || !chapterOpen(p, C.id)) continue;
      if (C.puzzle) { const r = DESTAN_HANDLERS['destan.solve'](p, { id: C.id, picks: C.puzzle.map(q => q.a) }); if (C.kind !== 'runes') { S.t(r.done, `${et}: Destan ${C.roman} bulmacası bitiriyor`); destan[C.id] = L; continue; } }
      if (needsBattle(C)) { finishChapter(p, C, {}); destan[C.id] = L; }
    }
    for (let tur = 0; tur < 70; tur++) {
      let degisti = false;
      for (const n of MQ) {
        const st = mqState(p, n);
        if (st !== 'locked' && st !== 'done' && acildi[n.id] == null) acildi[n.id] = L;
        if (st === 'ready') { await MQ_WORLD['mq.claim']({}, p, { id: n.id }); alindi[n.id] = L; degisti = true; }
      }
      if (!degisti) break;
    }
  }
  const eksik = MQ.filter(n => !alindi[n.id]).map(n => n.id);
  S.t(!eksik.length, `${et}: 64 ana görevin hepsi ${GAME.maxLevel}. seviyeye kadar alınıyor`, eksik.join(', '));
  S.t(DESTAN.every(C => destan[C.id]), `${et}: Destan'ın 8 bölümü bitiyor`, DESTAN.filter(C => !destan[C.id]).map(C => C.roman).join(', '));
  for (const C of DESTAN) S.t(destan[C.id] === C.lvl, `${et}: Destan ${C.roman} açılış seviyesinde (${C.lvl}) oynanabilir`, destan[C.id]);
  ozet[et] = alindi;
  if (f === 'ocak' && cls === 'warrior') ozet._acildi = acildi;
}
// İki halk ve dört sınıf aynı görev zamanlamasını görmeli (görevler halka/sınıfa göre ayrışmaz)
const ref = ozet['ocak/warrior'];
for (const k of Object.keys(ozet).filter(k => !k.startsWith('_'))) S.t(MQ.every(n => ozet[k][n.id] === ref[n.id]), `${k}: görev zamanlaması ocak/warrior ile aynı`);

// Seviye kilidi denetimi: görev açıldığında (önkoşulları bitince) 'Git' kilidi ile ilerleme kaynağının seviyesi
const acildi = ozet._acildi;
for (const n of MQ) {
  const ml = mqMinLevel(n), a = acildi[n.id], al_ = ref[n.id];
  if (a == null) continue;
  S.t(al_ >= ml, `${n.id} ${n.ad}: görev 'Git' kilidinden (${ml}) önce tamamlanamıyor`, `alındı ${al_}`);
  if (ml - a >= 8) (mqRequired(n) ? S.u.bind(S) : S.u.bind(S))(`${n.id} ${n.ad} [${n.group}]: Sv.${a}'da açılıyor, gereği Sv.${ml} (fark ${ml - a})`);
  if (mqRequired(n) && al_ - a >= 15) S.u(`${n.id} ${n.ad} [sefer]: açıldıktan ${al_ - a} seviye sonra tamamlanabiliyor (Sv.${a} → Sv.${al_})`);
}
const sefer = MQ.filter(mqRequired).map(n => `${n.id}@${ref[n.id]}`).join(' ');
S.bitir({ kombinasyon: Object.keys(ozet).length - 1, seferSirasi: sefer, tumu: Object.fromEntries(MQ.map(n => [n.id, ref[n.id]])) });
