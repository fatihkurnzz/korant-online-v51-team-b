// Unity kesiti (dikey dilim) için TEK bir gerçekçi PvE savaş kurulumu üretir ve oto oynanmış kaydını yazar.
// Kullanım (depo kökünden): node unity/tools/kesit_kurulum.mjs
//
// Kurulum, oyunun Kristal Nöbeti ortak savaşı (oyun-son/shared/coop.js maybeStart / partyUnits / wavesFor) ile aynı yoldan kurulur:
//  - parti: her sınıf için yapay oyuncu (bots.js botPlayer; coop'taki "yapay katılımcı" tohumu: n*4 + sınıf sırası) →
//    hero.js heroUnit → nobet.js nobetUnit(u, yol, isCoop=true, 'wave'). Birimler `ai` taşımaz: üçü de oyuncu kontrolünde (pending).
//  - dalgalar: coop.js wavesFor ile aynı (bölge 3, room.seq = 1 → aşama 3-13), parti büyüklüğüyle scaleHp; kesit için ilk 2 dalga.
//  - ilk kahramana game.js armPots ile aynı biçimde iksir (pot: { hp, mp } = POT.cap); nöbette iksir yok, kesitte @hp/@mp göstermek için.
//  - setup alanları coop.js room.setup ile aynı: { party, waves, seed, enrageTurn: 0, turnCap: COOP.turnCap, restoreOnWave: false, lead: true, v: ENGINE_V }
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SH = n => import(pathToFileURL(resolve(ROOT, 'oyun-son', 'shared', n + '.js')).href);
const OUT = resolve(ROOT, 'unity', 'KorantKesit', 'Assets', 'StreamingAssets', 'kesit');

const { Battle, ENGINE_V, autoPlay, replay } = await SH('battle');
const { botPlayer } = await SH('bots');
const { heroUnit } = await SH('hero');
const { mainId } = await SH('roster');
const { nobetUnit } = await SH('nobet');
const { stageDef, MOBS } = await SH('zones');
const { COOP } = await SH('coop');
const { CLASS_KEYS, CLASSES, STATUS } = await SH('content');
const { SKILLS, skillName } = await SH('skills');
const { POT } = await SH('mana');
const { PATHS } = await SH('paths');

// İstemcinin Türkçe yetenek adları (oyun-son/js/adlar-tr.js SKILL_TR; istemci SKILLS[id].name'i bununla değiştirir)
const SKILL_TR = (() => {
  const src = readFileSync(resolve(ROOT, 'oyun-son', 'js', 'adlar-tr.js'), 'utf8'), m = src.match(/^const SKILL_TR = (\{.*\});\s*$/m);
  return m ? JSON.parse(m[1]) : {};
})();
const trSkill = (id, wt) => (SKILLS[id]?.type === 'basic' ? skillName(id, wt) : SKILL_TR[id] || skillName(id, wt));

// ---- Kurulum ----
const LVL = 50, Q = 0.8, FACTION = 'ocak', SEED = 0x4b4f5241, ROOM_SEQ = 1, DALGA = 2;
const SINIFLAR = ['warrior', 'mage', 'priest'];
const scaleHp = (u, k) => ({ ...u, maxHp: Math.round(u.maxHp * k), atk: Math.round(u.atk * (0.7 + 0.3 * k)), mag: Math.round((u.mag || 0) * (0.7 + 0.3 * k)) }); // coop.js ile aynı

const party = SINIFLAR.map((cls, i) => {
  const seed = (7 + i) * 4 + CLASS_KEYS.indexOf(cls); // botClass(seed) = CLASS_KEYS[seed % 4] → istenen sınıf
  const p = botPlayer(seed >>> 0, LVL, Q, FACTION), id = mainId(p), path = p.heroes[id].path ?? null;
  if (p.heroes[id].cls !== cls) throw new Error(`sınıf uymadı: ${cls}`);
  return nobetUnit({ ...heroUnit(p, id), name: p.name }, path, true, 'wave');
});
party[0] = { ...party[0], pot: { hp: POT.cap, mp: POT.cap } }; // game.js armPots: ilk (ai olmayan) kahramana iksir

const z = 3, k = Math.max(1, party.length / 2.2);
let s = (z === 3 ? 10 : 1) + ((ROOM_SEQ * 3 + 0) % (z === 3 ? 15 : 24)); if (s % 5 === 0) s++;
const stage = stageDef(`${z}-${s}`);
const waves = stage.waves.slice(0, DALGA).map(w => w.map(u => scaleHp(u, k)));

const setup = { party, waves, seed: SEED >>> 0, enrageTurn: 0, turnCap: COOP.turnCap, restoreOnWave: false, lead: true, v: ENGINE_V };
const json = JSON.parse(JSON.stringify(setup)); // düz JSON (undefined alanlar düşer)

// ---- Meta (görüntü bilgisi) ----
// Birim kimlikleri: Battle.addUnit sırası → parti 1..n, sonra dalga 0, dalga 1 … (dalga, önceki dalga bitince doğar; nextId sürer)
let nid = 1;
const skillMeta = u => u.skills.filter(id => SKILLS[id]).map(id => {
  const S = SKILLS[id];
  return { id, ad: trSkill(id, u.wt), mp: (u.mpc && u.mpc[id]) || 0, cd: S.cd || 0, tur: S.type, hedef: S.target, ...(S.pve ? { pve: true } : {}), anim: S.anim || null };
});
const birimMeta = (u, side, wave, slot) => ({
  id: nid++, side, wave, slot, ad: u.name,
  ...(u.cls ? { sinif: u.cls, sinifAd: CLASSES[u.cls].name, yol: u.specPath ?? null, yolAd: u.specPath ? PATHS[u.specPath]?.name ?? null : null }
    : { tur: u.mob, turAd: MOBS[u.mob]?.name ?? u.name, rank: u.rank, boss: !!u.boss }),
  lvl: u.lvl, maxHp: u.maxHp, maxMp: u.maxMp || 0, silah: u.wt || null, zayif: u.weak || null,
  ...(u.pot ? { iksir: { ...u.pot } } : {}),
  yetenekler: skillMeta(u),
});
const meta = {
  kaynak: 'coop.js (Kristal Nöbeti ortak savaşı) kurulumu; aşama ' + stage.id + ' · ' + stage.title,
  motor: ENGINE_V, tohum: setup.seed, cevre: stage.env,
  birimler: [
    ...json.party.map((u, i) => birimMeta(u, 'A', null, i)),
    ...json.waves.flatMap((w, wi) => w.map((u, i) => birimMeta(u, 'B', wi, i))),
  ],
  durumlar: Object.fromEntries(Object.entries(STATUS).map(([k2, v]) => [k2, { ad: v.name, iyi: !!v.good, cc: !!v.cc }])),
  iksir: { hp: { ad: POT.hp.name, pay: POT.hp.pct }, mp: { ad: POT.mp.name, pay: POT.mp.pct }, cd: POT.cd },
};

// ---- Oto oynanmış kayıt ----
const snap = b => b.units.map(u => ({ id: u.id, side: u.side, hp: u.hp, maxHp: u.maxHp, ...(u.maxMp > 0 ? { mp: u.mp, maxMp: u.maxMp } : {}), alive: u.alive, st: u.st.map(x => ({ s: x.s, t: x.t, ...(x.v ? { v: x.v } : {}) })) }));
const b = new Battle(JSON.parse(JSON.stringify(json)));
const adimlar = [], actions = [];
let r = b.advance();
adimlar.push({ secim: null, sonuc: JSON.parse(JSON.stringify(r)), birimler: snap(b) });
while (!r.over) {
  const c = b.autoChoice();
  actions.push(c);
  r = b.advance(c);
  adimlar.push({ secim: c, sonuc: JSON.parse(JSON.stringify(r)), birimler: snap(b) });
}
const kayit = { adimlar, hamleler: actions, ozet: b.summary() };

// Meta kimliklerini gerçek savaşla doğrula
for (const m of meta.birimler) { const u = b.get(m.id); if (!u || u.side !== m.side || u.slot !== m.slot || (m.side === 'B' && u.wave !== m.wave)) throw new Error('meta kimliği uymadı: ' + m.id); }

// Tutarlılık: autoPlay ve replay aynı sonucu vermeli
const ap = autoPlay(JSON.parse(JSON.stringify(json))), rp = replay(JSON.parse(JSON.stringify(json)), actions);
if (JSON.stringify(ap.summary) !== JSON.stringify(kayit.ozet) || JSON.stringify(ap.actions) !== JSON.stringify(actions)) throw new Error('autoPlay farklı');
if (!rp.ok || JSON.stringify(rp.summary) !== JSON.stringify(kayit.ozet)) throw new Error('replay farklı: ' + JSON.stringify(rp));

mkdirSync(OUT, { recursive: true });
writeFileSync(resolve(OUT, 'kurulum.json'), JSON.stringify(json, null, 1));
writeFileSync(resolve(OUT, 'kurulum_meta.json'), JSON.stringify(meta, null, 1));
writeFileSync(resolve(OUT, 'ornek_kayit.json'), JSON.stringify(kayit));
console.log(`aşama ${stage.id} (${stage.title}) · parti ${party.map(u => `${u.name}/${u.cls}/${u.specPath}`).join(', ')}`);
console.log(`dalgalar: ${waves.map(w => w.map(u => u.name).join('+')).join(' | ')}`);
console.log(`adım ${adimlar.length} · hamle ${actions.length} · özet ${JSON.stringify(kayit.ozet)}`);
console.log('yazıldı:', OUT);
