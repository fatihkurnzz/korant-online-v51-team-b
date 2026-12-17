// P28 Han arayüzü (TALIMAT.md §4.2–4.3): içecek buff'ları, Sıcak Çorba, başkent ve savaş HUD rozeti.
// Kurallar game/shared/han.js'tedir (tek buff yuvası, needConfirm, çorba günde 2). Bu dosya yalnız gösterir ve `han.drink` gönderir.
import { ACT, esc, fmt, run, toast, hooks, energyNow } from './ui-core.js';
import { S, now } from './api.js';
import { dayKey, ENERGY } from '../shared/content.js';
import { DRINKS, tavernBuff } from '../shared/han.js';
import { ZAFER, zaferBuffActive } from '../shared/zafer.js';
import { binaAc, binaCiz, binaAcik, kbRes } from './ui-ahir.js';
import { icmSoz } from './ic-mekan.js'; // P33: hancı başarı/başarısızlık satırı (GPT)
import { v15Url, v15Yukle } from './p35-v15.js'; // B3 G5 (V15-19): ön plan hancı + Kragmir kızıl sancak (v15-mekan)
import { gp } from './gorsel-paket.js'; // birlikte gösterilen küçük görseller tek modülde (DOSYA_SINIRI.md)

const HANCI = 'Cepheye çıkmadan önce boğazını ıslat savaşçı; tek seferde bir kadeh etki eder.'; // şartname §4.3 (aynen)
let pending = null; // onay bekleyen yeni buff içeceği
const soupsToday = () => (S.han?.soupDay === dayKey(now()) ? S.han.soups || 0 : 0);
const buffsToday = id => (S.han?.buffDay === dayKey(now()) ? S.han.buffs?.[id] || 0 : 0); // V7 K-03: günlük haklı içecek sayacı
const dk = ms => Math.max(1, Math.ceil(ms / 60000));
/** Buff'ın kalan hakkı: "N savaş · M dk". */
export const buffLeft = b => `${b.left} savaş · ${dk(b.exp - now())} dk`;

function drinkHtml([id, D]) {
  const b = tavernBuff(S, now()), on = b?.id === id, soup = id === 'corba', used = soup ? soupsToday() : buffsToday(id);
  const meta = soup ? `Günde ${D.perDay} kez · bugün ${used}/${D.perDay}` : on ? `Etkin · ${buffLeft(b)} kaldı` : D.perDay ? `${D.minutes} dk veya ${D.battles} savaş · bugün ${used}/${D.perDay}` : `${D.minutes} dk veya ${D.battles} savaş`;
  const off = !!D.perDay && used >= D.perDay;
  return `<article class="kh-card${on ? ' on' : ''}${pending === id ? ' bekle' : ''}">
    <img class="kh-ic" ${gp(D.icon)} alt="" width="256" height="256" decoding="async">
    <div class="kh-tx"><h3>${esc(D.name)}</h3><p>${esc(D.desc)}</p><small class="${on ? 'kh-etkin' : ''}">${meta}</small></div>
    <button class="kb-btn gold" data-a="hanIc" data-id="${id}" aria-label="${esc(D.name)} · ${off ? 'Bugünkü hak bitti' : fmt(D.cost) + ' Akçe'}" ${off ? 'disabled' : ''}>${off ? 'Bugünkü hak bitti' : `İç · ${fmt(D.cost)} Akçe`}</button>
  </article>`;
}
function confirmHtml() {
  const b = tavernBuff(S, now());
  if (!pending || !b) return '';
  const old = DRINKS[b.id], next = DRINKS[pending], renew = pending === b.id;
  return `<div class="kh-onay" role="alertdialog" aria-modal="true" aria-labelledby="kh-baslik" aria-describedby="kh-degisim">
    <section>
      <button type="button" class="kh-close" data-a="hanVazgec" aria-label="Kapat">✕</button>
      <h3 id="kh-baslik">${renew ? 'Han etkisini yenile' : 'Han etkisini değiştir'}</h3>
      <div id="kh-degisim">
        <p><b>Mevcut</b> · ${esc(old.name)} · ${buffLeft(b)}</p>
        <p><b>Yeni</b> · ${esc(next.name)} · ${esc(next.desc)}</p>
        <small>Mevcut süre ve savaş hakkı silinir. Yeni etki ${next.minutes} dk veya ${next.battles} savaş sürer.</small>
      </div>
      <button class="kb-btn gold" data-a="hanOnay">Onayla · ${fmt(next.cost)} Akçe</button>
      <button class="kb-btn" data-a="hanVazgec">Vazgeç</button>
    </section>
  </div>`;
}
const hanHead = () => `<h2 class="kb-h">${S.faction === 'ocak' ? 'Kragmir Hanı' : 'Han'}</h2><div class="kb-rs">${kbRes('akce', 'Akçe', fmt(S.akce))}${kbRes('energy', 'Enerji', `${energyNow().e}/${ENERGY.max}`)}</div>`;
function hanBody() {
  const b = tavernBuff(S, now());
  return `<div class="kh-hanci"><p>${HANCI}</p></div>
    <div class="kh-grid">${Object.entries(DRINKS).map(drinkHtml).join('')}</div>
    ${b ? `<div class="kh-aktif" role="status"><strong>Etkin · ${esc(DRINKS[b.id].name)}</strong><span>${esc(DRINKS[b.id].desc)} · ${buffLeft(b)}</span></div>` : ''}`;
}
function hanRedraw() {
  if (binaAcik() !== 'korant-modal-tavern') return;
  const root = document.getElementById('p28bina');
  root.querySelector('.kh-onay')?.remove();
  binaCiz(hanHead(), hanBody());
  const dialog = confirmHtml();
  // Onay, kaydırılabilen kartlardan bağımsız ve döndürülen oyun alanının içinde.
  for (const el of root.children) el.inert = !!dialog;
  if (dialog) {
    root.insertAdjacentHTML('beforeend', dialog);
    const panel = root.querySelector('.kh-onay');
    panel.addEventListener('click', e => {
      if (e.target !== panel || !pending) return;
      e.stopPropagation();
      ACT.hanVazgec();
    });
  }
}

async function drink(id, confirm) {
  const r = await run('han.drink', confirm ? { id, confirm: true } : { id });
  pending = null;
  if (r) toast(id === 'corba' ? `+${r.energy} Enerji` : `${DRINKS[id].name} etkisi başladı.`);
  hanRedraw(); hooks.hud(); icmSoz(r ? 'basari' : 'basarisizlik');
}
/** B3 G5 (V15-19): iç mekân sahnesinin önüne boyalı hancı (halka göre; 900×1100 alfa, altı soluk) ve Kragmir'de armasız kızıl sancak
 *  (özgün halk arması --amb-ocak CSS ile bindirilir). Paket inmemişse ya da V15 kapalıysa hiçbir şey eklenmez (sahnedeki hancı kalır). */
import { r4Url as astraUrl } from './rev04.js';
function hanV15() {
  const icm = document.querySelector('#p28bina.korant-modal-tavern > .icm'), u = icm && (astraUrl(S.faction==='ocak'?'npc:kragmir_hanci':'npc:hanci_elentha') || v15Url('han-hanci'));
  if (!u || icm.querySelector('.g5-hanci')) return;
  const sn = v15Url('han-kizil-sancak') || v15Url('han-kizil-sancak', 'ocak'); // yalnız Kragmir parçası var; B3 T8 (G5): Elentha'da aynı armasız sancak CSS ile maviye çekilir + --amb-sancak
  icm.querySelector('.icm-sahne')?.insertAdjacentHTML('afterend', `${sn ? `<span class="g5-hsancak" aria-hidden="true"><img src="${sn}" alt="" draggable="false"></span>` : ''}<img class="g5-hanci" src="${u}" alt="" aria-hidden="true" draggable="false" decoding="async">`);
}
/** Han penceresini açar (başkent hotspot'u `han`). */
ACT.han = () => { pending = null; binaAc('korant-modal-tavern', 'Han', hanHead(), hanBody(), () => { pending = null; }); hanV15(); v15Yukle('mekan').then(ok => { if (ok) hanV15(); }); };
/** İç: başka buff etkinse önce tek satırlık onay gösterilir; çorba buff yuvasını ezmez. */
ACT.hanIc = d => {
  const id = d.id, b = tavernBuff(S, now());
  if (!Object.hasOwn(DRINKS, id)) return;
  if (id !== 'corba' && b) {
    pending = id;
    hanRedraw();
    document.querySelector('#p28bina .kb-btn[data-a=hanVazgec]')?.focus({ preventScroll: true });
    return;
  }
  drink(id, false);
};
ACT.hanOnay = () => {
  if (!pending) return;
  const id = pending;
  pending = null;
  document.querySelectorAll('#p28bina .kh-onay button').forEach(el => { el.disabled = true; });
  drink(id, true);
};
ACT.hanVazgec = () => {
  const chosen = pending;
  pending = null;
  hanRedraw();
  document.querySelector(`#p28bina [data-a=hanIc][data-id="${chosen}"]`)?.focus({ preventScroll: true });
};
/** Şartnamedeki ad (takma ad). */
export const openTavernModal = () => ACT.han();

/** HUD rozeti (başkent ve savaş): etkin Han içeceğinin 28×28 ikonu + kalan savaş/süre; Zafer buff'ı etkinse küçük rozet.
 *  Etkin buff yoksa boş döner (ikon inmez). */
export function p28BuffRozet() {
  if (!S) return '';
  const b = tavernBuff(S, now()), z = zaferBuffActive(S, now());
  if (!b && !z) return '';
  return `<div class="p28-rz">${b ? `<span class="p28-rz-han" title="${esc(b.name)}: ${esc(b.desc)}"><img ${gp(b.icon)} alt="${esc(b.name)}" width="28" height="28"><b>${buffLeft(b)}</b></span>` : ''}${z ? `<span class="p28-rz-zf" title="${esc(ZAFER.win.name)}: +%${ZAFER.win.xpPct} XP / +%${ZAFER.win.akcePct} Akçe">Zafer · ${Math.max(1, Math.ceil((S.zafer.buffUntil - now()) / 3600000))} sa</span>` : ''}</div>`;
}
hooks.p28Hud = p28BuffRozet;
