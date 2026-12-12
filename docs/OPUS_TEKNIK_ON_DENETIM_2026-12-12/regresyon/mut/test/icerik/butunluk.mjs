// İçerik verisinin referans bütünlüğü (Fable içerik denetimi, 30.11.2026).
// Ana görevler (anagorev.js), Destan (destan.js), bölge/aşama/yaratık (zones.js), günlük/haftalık/aylık görevler ve başarımlar
// (content.js, meta.js), NPC replikleri (js/npc-soz.js) ve tablo kimlikleri: kimlikler tekil mi, başvurulan kimlik var mı,
// ödül türü geçerli mi, metindeki sayı kuraldaki sayıyla aynı mı, hedef ulaşılabilir mi.
import { al, oku, sayac, tarayiciTaklidi } from './ortak.mjs';

const S = sayac('butunluk');
const { MQ, MQ_BY, MQ_CHAPTERS, mqMinLevel } = await al('shared/anagorev.js');
const { DESTAN, DESTAN_BY } = await al('shared/destan.js');
const { ZONES, MOBS, STAGES_PER_ZONE, stageDef } = await al('shared/zones.js');
const { SKILLS } = await al('shared/skills.js');
const { itemBase, MAX_PLUS, UNIQUES } = await al('shared/items.js');
const { QUESTS, QUEST_ALL, SHOP, ARENA_SHOP, UNLOCK, GAME, MINE, CLASS_KEYS, FACTIONS } = await al('shared/content.js');
const { WEEKLY, WEEKLY_ALL, MONTHLY, MONTHLY_ALL, ACH, ACH_BY, CAL7, CAL28, ONLINE, WELCOME_MAIL } = await al('shared/meta.js');
const { RULES } = await al('shared/rules.js');
const { BASKIN } = await al('shared/baskin.js');
const { NOBET } = await al('shared/nobet.js');
const { NPC_SCROLLS } = await al('shared/npc.js');
const { MODES } = await al('shared/modes.js');
const { rng } = await al('shared/rng.js');
const { newPlayer } = await al('shared/state.js');

// ---------- yardımcılar ----------
const WALLET = ['dust', 'charm', 'ember', 'akce', 'yakut', 'san', 'ore', 'seal', 'energy', 'nisan', 'berat']; // util.js grant()
const odulGecerli = (d, yer) => {
  if (!d || typeof d !== 'object') return S.t(false, `${yer}: ödül nesne değil`);
  if (d.t === 'stone') return S.t([0, 1, 2].includes(d.g) && Number.isInteger(d.n) && d.n > 0, `${yer}: taş ödülü geçersiz`, JSON.stringify(d));
  if (d.t === 'item') return S.t(!!itemBase(d.b), `${yer}: eşya kimliği yok`, d.b);
  if (d.t === 'gear') return S.t([0, 1, 2].includes(d.g), `${yer}: gear nadirliği geçersiz`, JSON.stringify(d));
  if (d.t === 'mark') return S.t(!!MOBS[d.boss], `${yer}: iz boss'u yok`, d.boss);
  return S.t(WALLET.includes(d.t) && Number.isInteger(d.n) && d.n > 0, `${yer}: ödül türü/miktarı geçersiz`, JSON.stringify(d));
};
const tekil = (liste, ad, k = 'id') => { const g = new Set(), cift = []; for (const x of liste) { const v = x[k]; if (g.has(v)) cift.push(v); g.add(v); } S.t(!cift.length, `${ad}: yinelenen kimlik`, cift.join(', ')); };
const sayiVar = (metin, n) => { const v = [String(n), n.toLocaleString('tr-TR'), n >= 1000 ? `${n / 1000}.000` : null].filter(Boolean); return v.some(x => new RegExp(`(^|[^0-9.])\\+?${x.replace('.', '\\.')}([^0-9]|$)`).test(metin)); };

// ---------- A. Ana görevler ----------
const kaynak = oku('shared/anagorev.js');
const UI = oku('js/ui-anagorev.js');
S.t(MQ.length === 64, 'ana görev sayısı 64', MQ.length);
tekil(MQ, 'MQ');
const POS = ['a', 'b', 'c', 'd'];
for (const B of MQ_CHAPTERS) {
  const d = MQ.filter(n => n.ch === B.id).map(n => n.pos).sort().join('');
  S.t(d === 'abcd', `bölüm ${B.id} a/b/c/d düğümleri`, d);
}
tekil(MQ_CHAPTERS, 'MQ_CHAPTERS');
const GO = new Set([...UI.matchAll(/^\s*(?:const GO = \{)?\s*([a-zA-Z]+): (?:n|\(\)) =>/gm), ...UI.matchAll(/[,{]\s*([a-zA-Z]+): \(\) =>/g)].map(m => m[1]));
const GO_ZONE = Object.fromEntries([...(UI.match(/\(\{(m\d\d:\d[^}]*)\}\)/)?.[1] || '').matchAll(/(m\d\d):(\d)/g)].map(m => [m[1], +m[2]]));
const GRUPLAR = new Set(['sefer', 'rehber', 'istege_bagli', 'destan_baglantisi']);
const satir = id => kaynak.split('\n').find(l => l.includes(`N('${id}'`)) || '';
const BOLGE_ADI = Object.fromEntries(ZONES.map(z => [z.id, z.name]));
for (const n of MQ) {
  const yer = `MQ ${n.id} (${n.ad})`;
  S.t(MQ_CHAPTERS.some(c => c.id === n.ch) && POS.includes(n.pos), `${yer}: bölüm/konum`);
  S.t(GRUPLAR.has(n.group), `${yer}: grup`, n.group);
  S.t(GO.has(n.go), `${yer}: 'Git' eylemi arayüzde tanımlı`, n.go);
  for (const x of n.pre) S.t(!!MQ_BY[x] && x !== n.id, `${yer}: önkoşul kimliği`, x);
  S.t(Array.isArray(n.reward) && n.reward.length > 0, `${yer}: ödül var`);
  n.reward.forEach((d, i) => odulGecerli(d, `${yer} ödül ${i}`));
  S.t(Number.isInteger(n.need) && n.need >= 1, `${yer}: hedef pozitif tam sayı`, n.need);
  const L = satir(n.id);
  // İlerleme kaynağının başvurduğu kimlikler
  for (const [, z, s] of L.matchAll(/hasStage\('(\d)-(\d+)'\)/g)) {
    S.t(!!stageDef(`${z}-${s}`), `${yer}: aşama ${z}-${s} var`);
    const m = n.acik.match(/(\d+)\. aşama/);
    S.t(n.acik.includes(BOLGE_ADI[+z]) && m && +m[1] === +s, `${yer}: metindeki bölge/aşama kuralla aynı (${BOLGE_ADI[+z]} ${s})`, n.acik);
    S.t(GO_ZONE[n.id] === +z, `${yer}: 'Git' doğru bölgeyi açar`, `arayüz ${GO_ZONE[n.id]} · kural ${z}`);
  }
  for (const [, z] of L.matchAll(/zoneDone\((\d)\)/g)) {
    S.t(!!ZONES.find(x => x.id === +z), `${yer}: bölge ${z} var`);
    S.t(n.acik.includes(BOLGE_ADI[+z]) || n.acik.includes(`${z}. bölge`), `${yer}: metin doğru bölgeyi anar (${BOLGE_ADI[+z]})`, n.acik);
    S.t(GO_ZONE[n.id] === +z, `${yer}: 'Git' doğru bölgeyi açar`, `arayüz ${GO_ZONE[n.id]} · kural ${z}`);
  }
  for (const [, d] of L.matchAll(/destanDone\((\d)\)/g)) {
    const C = DESTAN_BY[+d];
    S.t(!!C && n.acik.includes(`Destan ${C.roman}`) && n.acik.includes(C.name), `${yer}: metindeki Destan bölümü kuralla aynı`, `${n.acik} ↔ ${C?.roman} ${C?.name}`);
  }
  for (const [, a] of L.matchAll(/A\('([a-z]+)'\)/g)) {
    const A = ACH_BY[a];
    if (!S.t(!!A, `${yer}: başarım sayacı ${a} var`)) continue;
    const tavan = { well: RULES.well.waves, depth: RULES.depth.floors, plus: MAX_PLUS, stars: ZONES.length * STAGES_PER_ZONE * 3, uniq: Object.keys(UNIQUES).length,
      codex: Object.keys(MOBS).length, bosskind: Object.values(MOBS).filter(m => m.boss && !m.event).length }[a];
    if (tavan != null) S.t(n.need <= tavan, `${yer}: hedef ulaşılabilir (${a} en çok ${tavan})`, n.need);
  }
  if (/\blvl\b/.test(L.split("'gate'")[0]) && /, lvl,/.test(L)) S.t(n.need <= GAME.maxLevel, `${yer}: seviye hedefi azami seviyeyi aşmıyor`, n.need);
  if (/p\.mine\?\.lvl/.test(L)) S.t(n.need <= MINE.max, `${yer}: maden hedefi`, n.need);
  if (n.need > 1) S.t(sayiVar(n.acik, n.need), `${yer}: metindeki sayı hedefle (${n.need}) aynı`, n.acik);
  // "(N. seviyede açılır)" / "(N. seviye, …)" yazan metin kuraldaki açılış seviyesiyle aynı olmalı
  const lv = n.acik.match(/\((\d+)\. seviye/);
  if (lv) S.t(+lv[1] === mqMinLevel(n), `${yer}: metindeki açılış seviyesi kuralla aynı`, `metin ${lv[1]} · kural ${mqMinLevel(n)}`);
}
// Döngü yok
const ata = (id, yol = []) => { if (yol.includes(id)) return null; const n = MQ_BY[id]; for (const x of n.pre) if (ata(x, [...yol, id]) === null) return null; return true; };
for (const n of MQ) S.t(ata(n.id) !== null, `MQ ${n.id}: önkoşul döngüsü yok`);

// ---------- B. Destan ----------
const ROMA = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
tekil(DESTAN, 'DESTAN');
DESTAN.forEach((C, i) => {
  const yer = `Destan ${C.roman}`;
  S.t(C.id === i + 1 && C.roman === ROMA[i], `${yer}: sıra ve Roma rakamı`);
  S.t(i === 0 || C.lvl > DESTAN[i - 1].lvl, `${yer}: açılış seviyesi artan`, C.lvl);
  S.t(C.lvl >= 1 && C.lvl <= GAME.maxLevel, `${yer}: açılış seviyesi 1–${GAME.maxLevel}`);
  for (const f of ['ocak', 'sancak']) for (const k of ['intro', 'outro']) S.t(Array.isArray(C.tale?.[f]?.[k]) && C.tale[f][k].length > 0 && C.tale[f][k].every(s => typeof s === 'string' && s.trim()), `${yer}: ${f} ${k} metni`);
  C.reward.forEach((d, j) => odulGecerli(d, `${yer} ödül ${j}`));
  const bulmaca = ['puzzle', 'trail', 'runes'].includes(C.kind);
  S.t(bulmaca === Array.isArray(C.puzzle), `${yer}: bulmaca ${bulmaca ? 'var' : 'yok'}`);
  for (const [j, q] of (C.puzzle || []).entries()) S.t(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length && new Set(q.opts).size === q.opts.length, `${yer}: bulmaca ${j + 1} cevabı seçeneklerde`);
  if (C.boss) S.t(!!MOBS[C.boss], `${yer}: boss kimliği`, C.boss);
  for (const k of ['hero', 'ally']) if (C[k]) S.t(!!C[k].ocak && !!C[k].sancak, `${yer}: ${k} iki halk için`);
  if (C.kind === 'battle' || C.kind === 'runes') for (const f of ['ocak', 'sancak']) {
    try {
      const p = newPlayer({ name: 'Denetci', faction: f, cls: 'warrior' }, Date.UTC(2026, 10, 30)); p.lvl = C.lvl;
      for (let k = 1; k < C.id; k++) p.destan = { done: { ...(p.destan?.done || {}), [k]: 1 }, pz: { [C.id]: 1 } };
      const env = { rand: rng(7 + C.id), now: Date.UTC(2026, 10, 30), seed: 7 };
      const K = MODES.destan.build(p, { ch: C.id }, env);
      S.t(K.waves.length > 0 && K.waves.every(w => w.length > 0 && w.every(u => u && u.maxHp > 0)), `${yer}: ${f} savaş kurulumu`);
      // Yoldaşlar: oyuncunun halkına ait olmalı (VIII'de iki kral bilinçli olarak yan yana)
      const yoldas = K.party.filter(u => u.ai).map(u => u.name);
      if (C.id !== 8) {
        const yabanci = { ocak: ['Lira', 'Edran', 'Marven', 'Seraine', 'Corin'], sancak: ['Thrak', 'Yashka', 'Volgar', 'Ugrath', 'Dorrak'] }[f];
        S.t(!yoldas.some(a => yabanci.some(y => a.includes(y))), `${yer}: ${f} yoldaşı kendi halkından`, yoldas.join(', '));
      }
    } catch (e) { S.t(false, `${yer}: ${f} savaş kurulumu`, e.message); }
  }
});

// ---------- C. Bölgeler, aşamalar, yaratıklar ----------
tekil(ZONES, 'ZONES');
ZONES.forEach((Z, i) => {
  S.t(Z.lv[0] >= 1 && Z.lv[1] <= GAME.maxLevel && Z.lv[0] < Z.lv[1], `bölge ${Z.id}: seviye aralığı`, Z.lv.join('–'));
  if (i) S.t(Z.lv[0] === ZONES[i - 1].lv[1], `bölge ${Z.id}: seviye aralığı öncekine bitişik`, `${ZONES[i - 1].lv[1]} → ${Z.lv[0]}`);
  for (const [b, B] of Z.blocks.entries()) S.t(!!MOBS[B.gate] && (MOBS[B.gate].boss || MOBS[B.gate].captain), `bölge ${Z.id} blok ${b + 1}: kapı yaratığı`, B.gate);
  for (let n = 1; n <= STAGES_PER_ZONE; n++) {
    const d = stageDef(`${Z.id}-${n}`);
    if (!S.t(!!d, `aşama ${Z.id}-${n} tanımlı`)) continue;
    S.t(d.waves.flat().every(u => MOBS[u.mob]), `aşama ${Z.id}-${n}: dalga yaratıkları`);
  }
  S.t(stageDef(`${Z.id}-${STAGES_PER_ZONE}`).kind === 'boss', `bölge ${Z.id}: son aşama Boss`);
});
let sk = 0, un = 0;
for (const [id, M] of Object.entries(MOBS)) {
  for (const s of M.skills || []) { sk++; S.t(!!SKILLS[s], `yaratık ${id}: yetenek ${s}`); }
  for (const u of M.uniques || []) { un++; S.t(!!itemBase(u), `yaratık ${id}: eşsiz ${u}`); }
  S.t(M.zone >= 1 && M.zone <= ZONES.length, `yaratık ${id}: bölge`, M.zone);
}
for (const [ad, id] of [['Dünya Baskını boss', BASKIN.boss], ['Kristal Nöbeti boss', NOBET.boss], ['Kristal Nöbeti muhafız', NOBET.guard]]) S.t(!!MOBS[id], `${ad} kimliği`, id);

// ---------- D. Günlük / haftalık / aylık görevler, başarımlar ----------
const PAYLASIM = ['shared/util.js', 'shared/modes.js', 'shared/game.js', 'shared/daily.js', 'shared/npc.js', 'shared/metaops.js', 'shared/balik.js', 'shared/world.js', 'shared/realmops.js', 'shared/pvpops.js', 'shared/kesifops.js'].map(oku).join('\n');
const sayacVar = k => new RegExp(`(bump|count)\\(p, ?'${k}'`).test(PAYLASIM);
for (const [ad, L, ALL] of [['Günlük', QUESTS, [QUEST_ALL]], ['Haftalık', WEEKLY, WEEKLY_ALL], ['Aylık', MONTHLY, MONTHLY_ALL]]) {
  tekil(L, ad);
  for (const q of L) {
    S.t(sayacVar(q.key), `${ad} ${q.id}: sayaç '${q.key}' bir olaydan artıyor`);
    S.t(sayiVar(q.name, q.need) || q.need === 1, `${ad} ${q.id}: addaki sayı hedefle aynı`, `${q.name} ↔ ${q.need}`);
    odulGecerli(q.reward, `${ad} ${q.id}`);
  }
  ALL.forEach((d, i) => odulGecerli(d, `${ad} hepsi ödülü ${i}`));
}
tekil(ACH, 'ACH');
for (const A of ACH) S.t(A.tiers.every((x, i) => i === 0 || x > A.tiers[i - 1]), `başarım ${A.id}: kademeler artan`, A.tiers.join(','));
for (const [ad, L] of [['Takvim 7', CAL7], ['Takvim 28', CAL28], ['Çevrimiçi', ONLINE.steps.map(s => s.give)], ['Hoş geldin', [WELCOME_MAIL.give]]]) L.forEach((g, i) => g.forEach((d, j) => odulGecerli(d, `${ad} ${i + 1}.${j}`)));
for (const [ad, L] of [['Kervan', SHOP], ['Meydan Marketi', ARENA_SHOP], ['Parşömen', NPC_SCROLLS]]) {
  tekil(L, ad);
  for (const x of L) if (x.give) (Array.isArray(x.give) ? x.give : [x.give]).forEach(d => odulGecerli(d, `${ad} ${x.id}`));
  for (const x of L) if (x.unlock) S.t(UNLOCK[x.unlock] != null, `${ad} ${x.id}: açılış anahtarı`, x.unlock);
}

// ---------- E. NPC replikleri (js/npc-soz.js) ----------
tarayiciTaklidi();
const { SOZ } = await al('js/npc-soz.js');
const KRAL = { ocak: 'Kral Volgar Demirdiş', sancak: 'Kral Edran' };
for (const [k, R] of Object.entries(SOZ)) {
  const [eylem, halk] = k.split(':');
  S.t(['sancak', 'ocak', 'ortak'].includes(halk), `NPC ${k}: halk anahtarı`);
  for (const t of ['selamlama', 'basari', 'basarisizlik']) S.t(Array.isArray(R[t]) && R[t].length > 0, `NPC ${k}: ${t} satırları`);
  if (eylem === 'otag') S.t(R.ad === KRAL[halk], `NPC ${k}: kral adı halka uygun`, R.ad);
}
tekil(Object.values(SOZ), 'NPC replik kimliği', 'kimlik');

// ---------- F. Açılış tablosu ----------
for (const [k, v] of Object.entries(UNLOCK)) S.t(Number.isInteger(v) && v >= 1 && v <= GAME.maxLevel, `UNLOCK.${k} 1–${GAME.maxLevel}`, v);
S.t(Object.keys(FACTIONS).sort().join() === 'ocak,sancak', 'halk kimlikleri ocak/sancak');
S.t(CLASS_KEYS.length === 4, 'dört sınıf');

if (process.env.AYRINTI) console.log([...GO].join(","), JSON.stringify(GO_ZONE));
S.bitir({ anaGorev: MQ.length, destan: DESTAN.length, asama: ZONES.length * STAGES_PER_ZONE, yaratik: Object.keys(MOBS).length, yetenekRef: sk, esssizRef: un });
