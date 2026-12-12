// F-004 (fable/en): en-content.js "yetenek-aciklama" bölümünü güncel shared/skills.js describe() çıktısından yeniden yazar.
// Kullanım: node test/dil/yetenek_en.mjs oyun-son            (yazar)   ·   node test/dil/yetenek_en.mjs oyun-son --kontrol  (yalnız sayar)
// Neden: bölümü üreten tools/i18n-compose.js depoda yok; yetenek değerleri değiştikçe Türkçe anahtarlar eskidi ve EN ekranda
// parça parça çeviri ("Bekleme 1 turns", "savunmanın %15'ini yok sayar") görünüyordu. Bu araç describe()'ın İngilizce eşini
// kurar (aynı kurallar, aynı sıra); terimler (durum, silah sınıfı adları) en-content.js'nin elle yazılmış bölümünden okunur.
import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';
const R = resolve(process.argv[2] || 'oyun-son'), KONTROL = process.argv.includes('--kontrol');
const imp = p => import(pathToFileURL(resolve(R, p)).href);
const { SKILLS, describe } = await imp('shared/skills.js');
const { STATUS } = await imp('shared/content.js');
const { WEAPON_CLASS } = await imp('shared/items.js');
const F = resolve(R, 'js/i18n/en-content.js'); const src = readFileSync(F, 'utf8');
const HEAD = '  // ---- yetenek-aciklama: yetenek açıklamaları (describe) ----\n';
const a = src.indexOf(HEAD); if (a < 0) throw new Error('bölüm başlığı yok');
const b = src.indexOf('\n  // ', a + HEAD.length) + 1;
const outside = src.slice(0, a) + src.slice(b);
const EN = {}; for (const m of outside.matchAll(/^ {2}"((?:[^"\\]|\\.)*)": "((?:[^"\\]|\\.)*)",$/gm)) EN[JSON.parse(`"${m[1]}"`)] ??= JSON.parse(`"${m[2]}"`);
const { EN_UI } = await imp('js/i18n/en-ui.js'); // içerikte olmayan ad (ör. 'Zırh') arayüz sözlüğünden
const name = tr => { const v = EN[tr] ?? EN_UI[tr]; if (!v) throw new Error('sözlükte yok: ' + tr); return v; };

const pc = v => `${Math.round(v * 100)}%`;
const turns = n => `${n} turn${n === 1 ? '' : 's'}`;
const EL = { fire: 'Fire', ice: 'Ice', bolt: 'Lightning' };
const TO = { t: '', self: ' (self)', allies: ' (party)', foes: ' (enemies)' };
const TARGET = { enemy: 'One enemy', enemies: 'All enemies', ally: 'One ally', allies: 'Whole party', self: 'Self', dead: 'Fallen ally', random: 'Random enemies' };
const sign = v => (v > 0 ? '+' : '−');
const MOD = {
  hpPct: v => `HP ${sign(v)}${pc(Math.abs(v))}`, atkPct: v => `Attack ${sign(v)}${pc(Math.abs(v))}`, magPct: v => `Magic Power +${pc(v)}`,
  defPct: v => `Defense ${sign(v)}${pc(Math.abs(v))}`, spd: v => `Speed +${v}`, crit: v => `Crit chance +${pc(v)}`, critDmg: v => `Crit damage +${pc(v)}`,
  dr: v => `Damage taken −${pc(v)}`, healPct: v => `Healing done +${pc(v)}`, steal: v => `${pc(v)} life steal on every hit`, burnPct: v => `Burn damage +${pc(v)}`,
  debuffAcc: v => `Debuff chance +${pc(v)}`, ccAcc: v => `Freeze/Stun chance +${pc(v)}`,
  pen: v => `Armor Pierce +${pc(v)}`, cutIgnore: v => `Target's weapon Guard and element Resistance are ${pc(v)} less effective`, dotPct: v => `Poison and Bleed damage +${pc(v)}`,
  shieldPct: v => `Shields given +${pc(v)}`, wcRes: v => `Guard against all weapon types +${pc(v)}`, elRes: v => `All element Resistances +${pc(v)}`,
  elPct: v => `Element damage +${pc(v)}`, tmKill: v => `Turn meter +${pc(v)} on kill`, ccRes: v => `${pc(v)} resistance to Stun and Freeze`,
};
const stNames = list => list.map(s => name(STATUS[s].name)).join(' / ');
function describeEn(s) {
  if (s.type === 'passive') return Object.entries(s.mods).map(([k, v]) => MOD[k](v)).join(', ') + (s.grp ? ' (does not stack: only the strongest of the same kind applies)' : '') + '.';
  const power = s.sc === 'mag' ? 'Magic Power' : 'Attack';
  const parts = s.fx.map(f => {
    if (f.k === 'dmg') {
      let t = `${power} × ${f.m} ${f.el ? EL[f.el] + ' ' : ''}damage${f.hits ? ` × ${f.hits} hits` : ''}`;
      if (f.crit) t += `, +${pc(f.crit)} crit chance`;
      if (f.pierce) t += `, ignores ${pc(f.pierce)} of Defense`;
      if (f.steal) t += `, steals ${pc(f.steal)} of the damage as HP`;
      if (f.exec) t += `, +${pc(f.exec.bonus)} damage to targets below ${pc(f.exec.below)} HP`;
      if (f.wt) t += `, +${pc(f.wt.bonus)} damage with ${name(WEAPON_CLASS[f.wt.k])}-class weapons`;
      if (f.vs) t += `, +${pc(f.vs.bonus)} damage to targets with ${stNames(f.vs.s)}`;
      return t;
    }
    if (f.k === 'purge') return `removes ${stNames(f.s)} effects (they do not return)`;
    if (f.k === 'mpBurn') return `burns ${f.n} of the target's mana`;
    if (f.k === 'st') {
      const P = f.p === undefined ? '' : f.s === 'strUp' ? ` +${f.p} STR` : f.s === 'hpUp' ? ` (max HP +${f.p >= 1 ? f.p : pc(f.p)})` : f.s === 'hpDown' ? ` (max HP −${pc(f.p)}; lost HP does not return when it ends)`
        : f.s === 'armorUp' ? ` +${f.p} Defense (physical damage only; does not stack; removed by Sundered Armor)` : f.s === 'defUp' ? ` +${pc(f.p)} (physical damage only)` : f.s === 'resUp' ? ` (fire/lightning damage −${pc(f.p)}, lightning lock −25%)` : f.s === 'weakP' ? ` (physical attack −${pc(f.p)})` : f.s === 'regen' ? ` (+${f.p} HP each turn)` : '';
      const pvp = f.pvpc !== undefined ? (f.c < 1 ? ` (${pc(f.pvpc)} in PvP)` : ` (${pc(f.pvpc)} chance in PvP)`) : '';
      return `${f.c < 1 ? pc(f.c) + ' chance' + pvp + ' of ' : ''}${name(STATUS[f.s].name)}${P} for ${turns(f.t)}${f.c < 1 ? '' : pvp}${TO[f.to]}${['spdUp', 'spdDown'].includes(f.s) ? ' (speed is suspended: currently does not change turn order)' : ''}`;
    }
    if (f.k === 'heal') return `heals for ${[f.m ? `Magic Power × ${f.m}` : '', f.pct ? `${pc(f.pct)} of max HP` : '', f.flat ? `${f.flat} HP` : ''].filter(Boolean).join(' + ')}${TO[f.to]}`;
    if (f.k === 'shield') return `shield of ${f.m ? `Magic Power × ${f.m}` : `${pc(f.pctSelf)} of own max HP`} for ${turns(f.t)}${TO[f.to]}`;
    if (f.k === 'tm') return `turn meter ${sign(f.v)}${pc(Math.abs(f.v))}${TO[f.to]}`;
    if (f.k === 'cleanse') return `removes harmful effects${TO[f.to]}`;
    if (f.k === 'revive') return `revives with ${pc(f.pct)} HP`;
    if (f.k === 'guard') return `${name(STATUS.guard.name)} for ${turns(f.t)}: takes ${pc(f.share)} of the damage the target receives${TO[f.to]}`;
    if (f.k === 'det') return `deals the remaining ${stNames(f.s)} damage on the target × ${f.m} at once and clears the effect`;
    if (f.k === 'strip') return `strips ${f.n} buff${f.n === 1 ? '' : 's'} from the target${TO[f.to]}`;
    return '';
  });
  const who = s.share ? `${pc(s.share)} of enemies (random)` : s.pick ? `${s.pick} random enemies` : TARGET[s.target];
  return `${who}${s.pve ? ' (creatures only)' : ''}: ${parts.join('; ')}.${s.cd ? ` Cooldown ${turns(s.cd)}.` : ''}`;
}
const rows = new Map();
for (const s of Object.values(SKILLS)) {
  let k; try { k = describe(s); } catch { continue; }
  if (!k || rows.has(k) || Object.hasOwn(EN, k)) continue;
  const v = describeEn(s);
  if (/[çğıöşüÇĞİÖŞÜ]/.test(v.replace(/Akçe|Yakut/g, ''))) throw new Error('Türkçe kaldı: ' + v);
  rows.set(k, v);
}
const old = src.slice(a + HEAD.length, b).split('\n').filter(Boolean).length;
const blok = HEAD + [...rows].map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},\n`).join('');
if (!KONTROL) writeFileSync(F, src.slice(0, a) + blok + src.slice(b));
console.log(JSON.stringify({ yetenek: Object.keys(SKILLS).length, aciklama: rows.size, eskiSatir: old, yazildi: !KONTROL }));
