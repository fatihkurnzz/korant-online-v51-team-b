// Anıt Savaşı (shared/anit.js): Yemin Pazarı'nda Şaman Yashka'nın penceresinden girilir (Kristal Nöbeti ile aynı NPC).
// Yashka'ya dokununca seçim: Kristal Nöbeti ya da Anıt Savaşı. Savaş ekranındaki puan/anıt şeridi combat.js'tedir.
import { ri } from './icons.js';
import { r4Url } from './rev04.js';
import { S } from './api.js';
import { ACT, esc, fmt, showModal, clearToast, closeModal, openWin, closeWin } from './ui-core.js';
import { ANIT, bracketOf } from '../shared/anit.js';
import { NOBET } from '../shared/nobet.js';
import { FACTIONS, CLASSES } from '../shared/content.js';
import { mainId, clsOf } from '../shared/roster.js';
import { duelFigure, startBattle } from './ui-battle.js';

// 23 Kas (C8): görsel roman diyaloğu, G4 Yashka portresi; iki yol son sayfanın düğmeleri
ACT.yashka = async () => { const { diyalog } = await import('./ui-diyalog.js');
  clearToast(); // Pazar geçişi bildirimi ilk repliği örtmesin.
  diyalog({ kim: 'yashka', ad: 'Şaman Yashka', unvan: 'Kemik okuyucu', halk: 'ocak',
    satirlar: ['Kemiklerim iki yol gösteriyor, yiğit. Hangisine yürürsün?',
      `${NOBET.name}: partilerle dalgalara karşı nöbet. ${ANIT.name}: iki ırkın partisi Sınır Anıtı'nda karşılaşır (Sv. ${ANIT.minLevel}+).`],
    son: [{ t: NOBET.name, a: 'yashkaNobet' }, { t: ANIT.name, a: 'anit', ana: true }] }); };
ACT.yashkaNobet = () => { closeModal(); ACT.nobet(); };
ACT.anit = () => {
  const br = bracketOf(S.lvl), left = Math.max(0, ANIT.daily - (S.daily?.anit || 0));
  const lock = S.lvl < ANIT.minLevel;
  const flag = (id, group) => {
    const src = r4Url(id === 'ocak' ? 'ui:prop_banner_kragmir_512' : 'ui:prop_banner_elentha_512');
    return `<div class="march-flag ${id} ${id === S.faction ? 'home' : ''}">
      ${src ? `<img src="${src}" alt="" draggable="false">` : ''}
      <div><b>${esc(FACTIONS[id].name)}</b><span>${group}</span></div></div>`;
  };
  const reward = (caption, r) => `<div><b>${caption}</b><span>${ri('san')} ${r.san} Şan</span><span>${ri('akce')} ${fmt(S.lvl * r.akcePer)} Akçe</span></div>`;
  const caption = lock ? `Sv. ${ANIT.minLevel} gerekli` : left ? 'Anıt Savaşı’na gir' : 'Günlük hak bitti';
  showModal(`<section class="march" aria-label="${ANIT.name}">
    <div class="march-heading"><b translate="no">KORANT <small>ONLINE</small></b><strong role="heading" aria-level="2">${ANIT.name}</strong>
      <button data-a="closeModal" aria-label="Vazgeç">‹ Geri</button></div>
    <div class="march-field">
      ${flag('sancak','Ordusu')}
      <div class="march-versus"><div><span>Günlük hak</span><b>${left} / ${ANIT.daily}</b></div>
        <strong class="march-seal" translate="no">VS</strong>
        <div><span>${ANIT.mon}</span><b>${ANIT.side} × ${ANIT.side}</b></div></div>
      ${flag('ocak','Lejyonu')}
      <div class="march-level">${ANIT.rounds} raunt · ${br ? 'Sv. '+br.min+'–'+br.max : 'Sv. '+ANIT.minLevel+'+'}</div>
    </div>
    <div class="march-bottom">
      <div class="march-note"><b>Kurallar</b><span>Rakip başına 1 puan. Anıt düşerse hasarın en az %50,1’ini veren taraf kazanır.</span>
        <button data-a="marchRules" aria-controls="march-rules" aria-expanded="false">Tüm kurallar</button></div>
      <button class="march-go" data-a="anitGo" ${!left || lock ? 'disabled' : ''}>${caption}</button>
      <div class="march-prize">${reward('Zafer',ANIT.reward.win)}${reward('Yenilgi',ANIT.reward.lose)}
        <small>Rakip başına +${ANIT.reward.perKill} Şan</small></div>
    </div>
    <section class="march-sheet" id="march-rules" hidden>
      <b>Sınır Anıtı</b>
      <ul class="anit-rules" tabindex="0">
        <li>Her iki taraf da sahanın sağındaki anıta saldırabilir. Yoldaşlarını ve rakiplerini yapay zekâ yönetir.</li>
        <li>${ANIT.side} kişilik iki takım ${ANIT.rounds} raunt oynar. Her canlı kahraman rauntta bir kere oynar.</li>
        <li>Her rakip 1 puan değerindedir. Düşen kahraman ${ANIT.respawn} raunt sonra tam canla döner.</li>
        <li>Anıt her ${ANIT.regenEvery} rauntta canının %${Math.round(ANIT.regenPct*100)}’ini yeniler.</li>
        <li>Anıt yıkılırsa toplam anıt hasarının en az %50,1’ini veren taraf kazanır.</li>
        <li>Anıt sıra almaz: zehir, yanık ve kanama gibi süren hasarlar anıtta işlemez, süreleri her rauntta azalarak düşer. Patlatma yetenekleri anıttaki bu etkileri patlatıp hasar verebilir.</li>
        <li>Anıt ayakta kalırsa puanı yüksek taraf kazanır. Puanlar eşitse anıta daha fazla hasar veren taraf kazanır.</li>
      </ul>
      <button data-a="marchRules">Kapat</button>
    </section>
  </section>`, 'anit-box');
};
ACT.marchRules = () => {
  const sheet = document.getElementById('march-rules');
  if (!sheet) return;
  const open = sheet.hidden, trigger = sheet.parentElement.querySelector('[aria-controls=march-rules]');
  sheet.hidden = !open;
  for (const e of sheet.parentElement.children) if (e !== sheet) e.inert = open;
  trigger.setAttribute('aria-expanded',String(open));
  (open ? sheet.querySelector('button') : trigger).focus({preventScroll:true});
};
// Rakipler battle.start sırasında belirlenir. Hazırlıkta rakip halkın
// savaşçı simgesi gösterilir, eşleşme veya günlük hak henüz başlatılmaz.
function marchBrief() {
  const race = S.faction, away = race === 'ocak' ? 'sancak' : 'ocak';
  const cls = clsOf(S, mainId(S)), gender = (S.char?.look?.gender ?? S.char?.gender) === 'f' ? 'f' : 'm';
  const side = (who, id, figure, title, line) => `<article class="duel-card ${who} ${id}">
    <div class="duel-art">${figure}</div><b class="duel-name">${esc(title)}</b>
    <span class="duel-meta">${esc(line)}</span></article>`;
  const remaining = Math.max(0, ANIT.daily - (S.daily?.anit || 0));
  return `<section class="stage-brief march-brief">
    <header class="duel-top"><button data-a="marchBack">‹ Geri</button>
      <h2>Savaş hazırlığı · ${esc(ANIT.name)}</h2><span>Hak ${remaining}/${ANIT.daily}</span>
    </header>
    <div class="duel">
      ${side('player', race, duelFigure(race,cls,gender), S.name, FACTIONS[race].name + ' · Sv. ' + S.lvl + ' ' + CLASSES[cls].name)}
      <div class="duel-mid"><b translate="no">VS</b><span>${ANIT.side} × ${ANIT.side}</span><span>${ANIT.rounds} raunt</span></div>
      ${side('enemy', away, duelFigure(away,'warrior','m'), FACTIONS[away].name, 'Rakip birlik · Her sınıftan bir kahraman')}
    </div>
    <footer class="duel-actions"><button data-a="marchStart" ${!remaining || S.lvl < ANIT.minLevel ? 'disabled' : ''}>Savaşa başla · 1 hak</button></footer>
  </section>`;
}
let marching = false;
ACT.anitGo = () => {
  closeModal();
  openWin({title: ANIT.name, back: 'marchBack', scr: 'vs', render: marchBrief});
};
ACT.marchBack = () => {
  if (marching) return;
  closeWin(true);
  ACT.anit();
};
ACT.marchStart = async () => {
  const go = document.querySelector('.march-brief [data-a=marchStart]');
  if (!go || go.disabled || marching) return;
  marching = go.disabled = true;
  try { await startBattle({ mode: 'anit' }); }
  finally { marching = false; if (go.isConnected) go.disabled = false; }
};
