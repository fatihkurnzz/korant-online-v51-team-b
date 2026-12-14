// Taş Yemini ortak baskını (20 Kas): Kapı → Etkinlikler kartı, girişte kısa tören, sonra VS ekranı (ui-battle.js MODE_VS.yemin).
// Kurallar shared/yemin.js; savaş modes.js `yemin`. Tören yalnız görünüştür (2,6 sn; dokununca geçilir).
import { S, now } from './api.js';
import { ACT, esc, fmt, showModal, closeModal, hooks } from './ui-core.js';
import { sprUrl } from './karakter-png.js';
import { ri } from './icons.js';
import { clsOf, mainId } from '../shared/roster.js';
import { FACTIONS, CLASS_KEYS, CLASSES, weekKey } from '../shared/content.js';
import { YEMIN, yeminDone, yeminRewards, yeminLevel } from '../shared/yemin.js';

const other = () => (S.faction === 'ocak' ? 'sancak' : 'ocak');
// İki sancak, oyuncunun sınıfı ve baskındaki üç yoldaş rolü.
function yeminTakimi() {
  const main = clsOf(S, mainId(S));
  const rest = CLASS_KEYS.filter(c => c !== main);
  const team = {
    [S.faction]: [main, ...rest.slice(YEMIN.allies.other, YEMIN.allies.other + YEMIN.allies.own)],
    [other()]: rest.slice(0, YEMIN.allies.other)
  };
  return ['sancak', 'ocak'].map(f => `<div class="oath-side ${f}">
    <strong>${FACTIONS[f].name}</strong>
    ${team[f].map((c,i) => {
      const own = f === S.faction && !i;
      const gender = own ? S.char?.look?.gender ?? S.char?.gender : i ? 'f' : 'm';
      const src = sprUrl(f, c, gender);
      return `<figure>${src ? `<img src="${src}" draggable="false" alt="">` : ''}
        <figcaption>${esc(CLASSES[c].name)}</figcaption></figure>`;
    }).join('')}
  </div>`).join('');
}
hooks.yeminCard = () => {
  const done = yeminDone(S, weekKey(now())), lock = S.lvl < YEMIN.unlock;
  const loot = yeminRewards(yeminLevel(S));
  const state = done ? 'Bu hafta tutuldu' : lock ? `Sv. ${YEMIN.unlock} gerekli` : 'Bu hafta açık';
  return `<section class="ty-card oath" aria-label="Taş Yemini">
    <div class="oath-title"><b>Taş Yemini · Haftalık ortak baskın</b><span>${state} (${done ? 1 : 0}/1)</span></div>
    <div class="oath-party">
      ${yeminTakimi()}
      <div class="oath-center">
        <svg viewBox="0 0 124 160" aria-hidden="true">
          <path d="M11 148 27 140 19 118 31 33 64 5 96 32 106 116 98 140 114 148 117 155H7Z" fill="#47372e" stroke="#edbb68" stroke-width="2"/>
          <path d="M64 5 55 21 40 37 30 107 19 118 31 33Z" fill="#ffde91"/>
          <path d="M64 5 82 35 97 114 106 116 96 32Z" fill="#a47747"/>
          <path d="M40 37 55 21 82 35 97 114 83 136 42 135 30 107Z" fill="#231d1c"/>
          <path d="M11 148 43 136H84L114 148ZM19 118 38 124 42 135 27 140ZM106 116 83 136 98 140Z" fill="#805638"/>
          <g class="oath-sigil" fill="none" stroke="#ffc761" stroke-linecap="round" stroke-linejoin="round">
            <path d="M62 25 56 42 62 50 47 67 62 86 77 67 62 50M62 86V124L55 114M69 106 62 113M57 95 62 101 68 95" stroke-width="3"/>
            <path d="M62 59V76M62 59 70 65 62 68 68 76M62 36 51 47 41 45M84 111 77 120 84 128 79 137M30 107 47 113 49 128 56 135"/>
            <circle cx="62" cy="67" r="23" stroke-dasharray="4 3"/>
          </g>
        </svg>
        <span>${YEMIN.waves} dalga · Yemin Bozan</span>
      </div>
    </div>
    <div class="oath-foot"><div>${loot.map(d=>`<span>${ri(d.t)}${fmt(d.n)} ${d.t === 'stone' ? 'Kaba Bileği Taşı' : 'Akçe'}</span>`).join('')}
      ${S.rk?.fr?.includes(YEMIN.frame) ? '' : '<small>İlk zaferde Taş Yemini çerçevesi</small>'}</div>
      <button class="btn red" data-a="yeminGo" ${lock || done ? 'disabled' : ''}>Yemin et</button>
    </div>
  </section>`;
};
// Giriş töreni: iki el taşa basılır, taşın iki yüzü iki halkın rengiyle yanar
let tmr = 0;
ACT.yeminGo = () => {
  const a = FACTIONS[S.faction], b = FACTIONS[other()];
  showModal(`<div class="ty-rite" data-a="yeminRite" style="--ca:${a.color};--cb:${b.color}"><div class="ty-big"><i class="h a"></i><i class="h b"></i><b class="rune">◈</b></div>
    <h2>Taş Yemini</h2><p>${esc(a.name)} ile ${esc(b.name)} aynı taşa el basar.<br><i class="mut">“Kül de olsak, yemin taşta kalır.”</i></p><small class="mut">Geçmek için dokun</small></div>`, 'ty-box');
  clearTimeout(tmr); tmr = setTimeout(() => ACT.yeminRite(), 2600);
};
ACT.yeminRite = () => { clearTimeout(tmr); closeModal(); ACT.mode({ m: 'yemin' }); };
