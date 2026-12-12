// SavasTest için gerçek olay akışları üretir: oyun-son/shared/battle.js'i Node'da (salt okunur) oto seçimle oynatır, her advance()'ın
// olaylarını ve sonrasındaki birim anlık görüntüsünü (kesit_kurulum.mjs'teki snap ile aynı biçim) yazar.
// Kullanım (depo kökünden): node unity/tools/SavasTest/akislar.mjs > akis.json
// Senaryolar kesitin gerçek kurulumundan (StreamingAssets/kesit/kurulum.json) türetilir; yalnız bu test için kurulum alanları
// değiştirilir (oyun verisi değişmez):
//   kesit   : kurulum olduğu gibi, birkaç tohum
//   zor     : dalga yaratıkları ×5 can, ×2,6 saldırı (ölüm, iksir, diriltme, ikinci dalga) — oto_oyna.mjs 'zor' ile aynı
//   yoldas  : kahramanlara ahir.js COMPANIONS yoldaşları (shield/strike/rally/bleed/shake) → 'pet' olayları
//   boss    : son dalgaya evreli boss (zones.js mobUnit) + enrageTurn → 'phase' etkisi ve turn.enrage
//   anit    : Sınır Anıtı (bdw; anit.js monUnit) → 'bdw' olayları (rise/mend/round), N tarafı birimi
//   sancak  : Sancak kipi (bannerRounds, restoreOnWave, 3 dalga) → 'bannerPoint', wave.restore
//   duello  : bire bir Meydan (oto_oyna.mjs 'duello' ile aynı) → 'lastStand'
//   kapsam  : kahramana karşı kahraman; seyrek etkili yetenekler (ward/mpBurn/strip/cleanse/purge/regen/poison) + tmKill
//   kapsam_pve: kesit partisine diriltme/arındırma/Sakınma yetenekleri (zor dalgalar)
//   silah   : silah efekti (wfx → dmg.efx ek vuruşu)
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SH = n => import(pathToFileURL(resolve(ROOT, 'oyun-son', 'shared', n + '.js')).href);
const { Battle, ENGINE_V } = await SH('battle');
const { mobUnit, MOBS } = await SH('zones');
const { monUnit } = await SH('anit');
const { COMPANIONS } = await SH('ahir');
const { SKILLS } = await SH('skills');

const kurulumMetni = readFileSync(resolve(ROOT, 'unity', 'KorantKesit', 'Assets', 'StreamingAssets', 'kesit', 'kurulum.json'), 'utf8');
const temel = () => JSON.parse(kurulumMetni);
const kopya = o => JSON.parse(JSON.stringify(o));

const snap = b => b.units.map(u => ({ id: u.id, side: u.side, hp: u.hp, maxHp: u.maxHp, ...(u.maxMp > 0 ? { mp: u.mp, maxMp: u.maxMp } : {}), alive: u.alive, st: u.st.map(x => ({ s: x.s, t: x.t, ...(x.v ? { v: x.v } : {}) })) }));

function oyna(ad, setup) {
  const kurulum = JSON.stringify(setup);
  const b = new Battle(JSON.parse(kurulum));
  const adimlar = [];
  let r = b.advance();
  adimlar.push({ secim: null, olaylar: r.events, pending: r.pending, over: r.over, birimler: snap(b) });
  let n = 0;
  while (!r.over) {
    const c = b.autoChoice();
    r = b.advance(c);
    adimlar.push({ secim: c, olaylar: r.events, pending: r.pending, over: r.over, birimler: snap(b) });
    if (++n > 3000) throw new Error(ad + ': sonsuz savaş');
  }
  return { ad, tohum: setup.seed, kurulum, adimlar, ozet: b.summary() };
}

const tohumlar = (n, bas = 1) => Array.from({ length: n }, (_, i) => bas + i);
const senaryolar = [];

// kesit
for (const s of tohumlar(6)) senaryolar.push(oyna('kesit', { ...temel(), seed: s }));

// zor (oto_oyna.mjs ile aynı dönüşüm)
const zor = s => ({ ...s, waves: s.waves.map(w => w.map(u => ({ ...u, maxHp: u.maxHp * 5, atk: Math.round(u.atk * 2.6), mag: Math.round((u.mag || 0) * 2.6) }))) });
for (const s of tohumlar(8)) senaryolar.push(oyna('zor', zor({ ...temel(), seed: s })));

// yoldas: her kahramana bir yoldaş (petOf biçimi: { id, name, lv, ...skill })
const yoldaslar = Object.keys(COMPANIONS);
for (const s of tohumlar(6)) {
  const k = temel();
  k.party = k.party.map((u, i) => { const id = yoldaslar[(s + i) % yoldaslar.length], C = COMPANIONS[id]; return { ...u, pet: { id, name: C.name, lv: 5, ...C.skill, desc: undefined } }; });
  senaryolar.push(oyna('yoldas', zor({ ...kopya(k), seed: s })));
}

// boss: evreli boss'lar son dalgada, öfke turu açık
const evreliBosslar = Object.keys(MOBS).filter(id => MOBS[id].boss && (MOBS[id].phases || []).length > 0);
for (const s of tohumlar(4)) {
  const k = temel(), boss = mobUnit(evreliBosslar[s % evreliBosslar.length], 50);
  k.waves[k.waves.length - 1] = [{ ...boss, maxHp: Math.round(boss.maxHp * 0.25) }];
  senaryolar.push(oyna('boss', { ...kopya(k), enrageTurn: 6, seed: s }));
}

// anit: iki ırkın partisi + ortada anıt (bdw)
for (const s of tohumlar(3)) {
  const k = temel(), karsi = kopya(k.party).map(u => ({ ...u, ai: true }));
  const party = k.party.map((u, i) => (i === 0 ? u : { ...u, ai: true }));
  senaryolar.push(oyna('anit', { party, waves: [karsi], seed: s, v: ENGINE_V, turnCap: 400, bdw: { mon: monUnit(50, [...party, ...karsi]), rounds: 6, respawn: 2, regenEvery: 2 } }));
}

// sancak: üç sancak turu (her dalga karşı partinin tam canlı kopyası)
for (const s of tohumlar(3)) {
  const k = temel(), karsi = () => kopya(k.party).map(u => ({ ...u, ai: true }));
  senaryolar.push(oyna('sancak', { party: k.party, waves: [karsi(), karsi(), karsi()], seed: s, v: ENGINE_V, turnCap: 400, bannerRounds: true, restoreOnWave: true }));
}

// duello (oto_oyna.mjs 'duello' ile aynı)
for (const s of tohumlar(9)) {
  const k = temel();
  senaryolar.push(oyna('duello', { party: [k.party[[0, 1, 0][s % 3]]], waves: [[k.party[[1, 2, 2][s % 3]]]], seed: s, turnCap: 80, drawOnCap: true, v: k.v }));
}

// kapsam: seyrek etkili yetenekler. Kahramana karşı kahraman (karşı tarafın manası var: mpBurn) ve iki tarafa da seyrek etkiler
// (Sakınma/ward, arındırma, yenilenme/regen, zehir, sökme, diriltme); öldürünce sıra itme (mods.tmKill → 'tm' etkisi).
const fxli = (k, s) => Object.keys(SKILLS).filter(id => (SKILLS[id].fx || []).some(f => f.k === k && (s === undefined || f.s === s)));
const seyrekA = [...new Set([...fxli('st', 'ward'), ...fxli('cleanse'), ...fxli('st', 'regen'), ...fxli('mpBurn'), ...fxli('revive'), ...fxli('strip')])];
const seyrekB = [...new Set([...fxli('st', 'poison'), ...fxli('strip'), ...fxli('purge'), ...fxli('mpBurn')])];
const tak = (u, ek, ai) => ({ ...u, skills: [u.skills[0], ...ek], mpc: Object.fromEntries(ek.map(id => [id, 0])), ...(ai ? { ai: true } : {}) });
for (const s of tohumlar(10)) {
  const k = temel(), n = k.party.length;
  const party = k.party.map((u, i) => ({ ...tak(u, seyrekA.filter((_, j) => j % n === i), i > 0), ...(i === 0 ? { mods: { ...(u.mods || {}), tmKill: 0.3 } } : {}) }));
  const karsi = kopya(k.party).map((u, i) => tak({ ...u, maxHp: u.maxHp * 2 }, seyrekB.filter((_, j) => j % n === i), true));
  senaryolar.push(oyna('kapsam', { party, waves: [karsi], seed: s, v: ENGINE_V, turnCap: 400 }));
}

// kapsam_pve: kesit partisine diriltme/arındırma/Sakınma yetenekleri (zor dalgalar: ölüm → diriltme)
for (const s of tohumlar(8)) {
  const k = temel(), n = k.party.length, ek = [...new Set([...fxli('revive'), ...fxli('cleanse'), ...fxli('st', 'ward')])];
  k.party = k.party.map((u, i) => tak(u, ek.filter((_, j) => j % n === i), false));
  senaryolar.push(oyna('kapsam_pve', zor({ ...kopya(k), seed: s })));
}

// silah: silah efekti (tpl.wfx → her isabette dmg.efx ek vuruşu, el: unsur)
for (const s of tohumlar(4)) {
  const k = temel();
  k.party = k.party.map((u, i) => i === 0 ? { ...u, wfx: 'flame' } : i === 1 ? { ...u, wfx: 'lightning' } : u);
  senaryolar.push(oyna('silah', zor({ ...kopya(k), seed: s })));
}

process.stdout.write(JSON.stringify(senaryolar));
