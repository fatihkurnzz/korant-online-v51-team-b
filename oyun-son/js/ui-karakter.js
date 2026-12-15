import { eyePoint, paintLook, inspectButton, toggleInspect, inspectHero } from './kahraman-renk.js';
import { heroBust } from './astra.js';
import { r4Url } from './rev04.js';
// Hesap ve karakter yerleri (sürüm 13): karakter seçme ekranı. Oluşturma ekranı ui-olustur.js'tedir (ACT.charCreate).
// Kurallar shared/account.js (char.list / char.create / char.select / char.nameFree); istemci api.js act('char.*').
// Karakter silme oyundan kaldırıldı (sürüm 13): ne düğmesi ne kuralı vardır.
//   run('char.create', look)    → look = { name, race: 'sancak'|'ocak', cls, gender, face, hair, hairColor, eyeColor, skin,
//                                 beard, body, height } (roster.js normLook + shared/gorunus.js tabloları)
//   başarıda: charCreated(id)   → karakter seçme ekranı yeni karakter seçili açılır (dışa aktarılır)
//   ACT.charSelect()            → karakter seçme ekranı · ACT.charSwitch() → oyundan seçme ekranına dönüş
// R003. Seçili kahraman ve kartlar aynı hesabı, halkı ve cinsiyeti kullanır.
import { S, ACC, act, LOCAL } from './api.js';
import { ACT, $, hud, esc, toast, run, closeModal, closeWin, hooks } from './ui-core.js';
import { CLASSES, FACTIONS, PRIEST_NAME, capitalOf } from '../shared/content.js';
import { CHAR } from '../shared/roster.js';
import { setShift, setHfov } from './engine3d.js';
import { clearScene, setUpdater } from './world.js';
import { hideBattleUI } from './combat.js';
import { hideTown } from './town.js';
import { hideChatBar } from './ui-social.js';
import { playFragman } from './ui-fragman.js';
import { showHub } from './ui-hub.js';
import { setLookSource } from './gorunus.js';
import { stageRace, stageHero, stageClose } from './karakter-sahne.js';
import { sprUrl, sprBox, yuzUrl } from './karakter-png.js';
import { onView } from './orient.js';
import { v16Yukle } from './p35-v16.js';

setLookSource(() => (S?.char ? { ...S.char, name: S.char.name || S.name } : null)); // oyundaki kahraman: seçili karakterin görünüşü

const setMood = f => { const r = document.documentElement; if (f) r.dataset.faction = f; else delete r.dataset.faction; };
const RACE = { sancak: 'İnsan', ocak: 'Ork' };
let SEL = null; // seçili kart kimliği
let box = null; // seçme ekranının kabı
const cards = () => ACC?.chars || [];
const max = () => ACC?.max || CHAR.slots;
const gOf = c => (c.look?.gender ?? c.gender) === 'f' ? 'f' : 'm';
// Hazır 2B dekor için her kart dokunuşunda 3B dekor kurma.
// Yedek sahne yalnız resim alınamazsa gerekir.
function backdrop(race) {
  const el = box.querySelector('.roster-scene');
  const src = r4Url('sahne:secim-' + (race === 'ocak' ? 'kragmir' : 'elentha'));
  if (src && el.getAttribute('src') === src) return;
  function fallback() {
    if (!box?.contains(el) || box.dataset.race !== race) return;
    el.hidden = true;
    el.onerror = null;
    el.removeAttribute('src');
    stageRace(race); stageHero(null);
  }
  if (!src) return fallback();
  stageClose();
  el.onerror = fallback;
  el.hidden = false;
  el.src = src;
}
function refreshBackdrop(event) {
  if (box && (event.type === 'dd-r4-geri' || event.detail?.paket === 'astra')) backdrop(box.dataset.race);
}
function stage(c, first) {
  if (first) { hud.hidden = true; closeWin(true); closeModal(); hideTown(); hideChatBar(); hideBattleUI(); clearScene(); }
  setShift(0, 0.02); setHfov(46); setMood(c.race); setUpdater(null);
  box.dataset.race = c.race;
  backdrop(c.race);
  box.querySelector('#tkenter b').textContent = c.name;
  const im = box.querySelector('#kshero img'), src = sprUrl(c.race, c.cls, gOf(c));
  if (im.getAttribute('src') !== src) {
    im.classList.remove('swap'); im.src = src || ''; void im.offsetWidth; im.classList.add('swap');
  }
  paintLook(im, c.race, c.cls, gOf(c), c.look);
  placeHero(c);
  if (first) box.querySelector('.roster-slot.on')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function placeHero(c = cards().find(x => x.id === SEL)) {
  const figure = box?.querySelector('#kshero');
  if (!figure || !c || !box.offsetWidth) return;
  const w = box.offsetWidth, h = box.offsetHeight;
  const right = box.querySelector('section').offsetLeft;
  // Omuz dışına taşan aksesuarlar ve asimetrik pozlar yüzü merkezden kaydırmasın.
  const cx = w / 2, [axis] = eyePoint(c.race, c.cls, gOf(c));
  const bx = sprBox(c.race, c.cls, gOf(c)) || [0, 0, 512, 768];
  const foot = Math.min(h * .84, (box.querySelector('p')?.offsetTop ?? h) - 4);
  const top = Math.max(box.querySelector('header').offsetHeight + 6, h * .136);
  const s = Math.min((foot - top) / (bx[3] - bx[1]), Math.max(1, right - cx - 6) / Math.max(1, bx[2] - axis));
  const clip = figure.parentElement;
  if (box.classList.contains('roster-zoom')) {
    const edge = box.querySelector('header').offsetHeight;
    const base = box.querySelector('p')?.offsetTop ?? h;
    inspectHero(figure, c.race, c.cls, gOf(c), w - right, edge, 2 * right - w, Math.max(1,base-edge), s);
    return;
  }
  clip.removeAttribute('style');
  figure.style.cssText = `--foot:${100*bx[3]/768}%;--axis:${100*axis/512}%;width:${512 * s}px;height:${768 * s}px;left:${cx - axis * s}px;top:${foot - bx[3] * s}px`;
}
let offView = null;
export const closeSel = () => {
  offView?.(); offView = null;
  window.removeEventListener('dd-r4', refreshBackdrop);
  window.removeEventListener('dd-r4-geri', refreshBackdrop);
  box?.remove(); box = null;
};

// ---------- Karakter seçme ----------
ACT.charSelect = async d => {
  if (!ACC) await act('char.list').catch(() => {});
  if (!cards().length) return ACT.charCreate();
  if (d?.id) SEL = String(d.id);
  if (!cards().some(c => c.id === SEL)) SEL = ACC.cur && cards().some(c => c.id === ACC.cur) ? ACC.cur : cards()[0].id;
  document.getElementById('olz')?.remove();
  drawSel();
  stage(cards().find(x => x.id === SEL), true);
};
function card(c, index) {
  if (!c) return `<button class="roster-slot roster-add" data-a="charCreate" aria-label="${index + 1}. yuvada karakter oluştur">
    <b><span aria-hidden="true">＋</span> <span>Boş karakter yuvası</span></b><small>Yeni karakter oluştur</small></button>`;
  const cls = CLASSES[c.cls], title = c.cls === 'priest' ? PRIEST_NAME[c.race] : cls?.name;
  const portrait = heroBust(c.race, c.cls, gOf(c)) || yuzUrl(c.race, gOf(c), c.look?.face);
  return `<button class="roster-slot ${c.id === SEL ? 'on' : ''}" data-a="tkPick" data-id="${esc(c.id)}"
      data-race="${c.race}" data-class="${c.cls}" data-g="${gOf(c)}" aria-pressed="${c.id === SEL}">
    <span class="roster-portrait" aria-hidden="true"><img src="${portrait || ''}" alt="" draggable="false"></span>
    <span class="roster-details">
      <b translate="no">${esc(c.name)}</b>
      <small><span class="roster-level">Sv. ${c.lvl}</span> <span>${esc(title || '')}</span> · ${FACTIONS[c.race]?.name || ''}<span class="roster-origin"> · ${RACE[c.race] || ''}</span></small>
      ${c.clan ? `<small translate="no">${esc(c.clan)}</small>` : ''}
      <small class="roster-role">${esc(cls?.role || '')}</small>
    </span></button>`;
}
function drawSel() {
  closeSel(); v16Yukle('ortak');
  const view = box = document.createElement('div');
  view.id = 'tksel'; view.className = 'roster';
  view.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (!b || !view.contains(b) || view !== box || b.disabled || view.inert) return;
    hooks.sfx?.('tap', b.dataset.a);
    ACT[b.dataset.a]?.(b.dataset, b);
  });
  const list = cards(), slots = Array.from({ length: max() }, (_, i) => list[i] || null);
  view.innerHTML = `<img class="roster-scene" alt="" draggable="false" hidden>
    <div class="roster-window" aria-hidden="true"><div id="kshero" class="roster-figure"><img alt="" draggable="false"></div></div>
    <header>
      ${inspectButton('data-a="tkInspect"')}
      <i aria-hidden="true"></i><h1>Karakter seçimi</h1>
      <div class="roster-count"><span>${LOCAL ? 'Yerel kayıt' : 'Karakterler'}</span> <b>${list.length} / ${max()}</b>
        <i aria-hidden="true">${slots.map(c => c ? '<em class="set"></em>' : '<em></em>').join('')}</i>
      </div>
    </header>
    <section aria-labelledby="roster-title">
      <h2 id="roster-title"><span>Karakter yuvaları</span> (${list.length} / ${max()})</h2>
      <nav aria-labelledby="roster-title">${slots.map(card).join('')}</nav>
    </section>
    <button data-a="tkEnter" id="tkenter" aria-live="polite"><span>Oyuna gir</span> <i aria-hidden="true">—</i> <b translate="no"></b></button>
    ${LOCAL ? '<p>Karakterler bu cihazda saklanır.</p>' : ''}`;
  const game = document.getElementById('game');
  if (game) game.insertBefore(view, document.getElementById('win')); else document.body.appendChild(view);
  window.addEventListener('dd-r4', refreshBackdrop);
  window.addEventListener('dd-r4-geri', refreshBackdrop);
  offView = onView(() => requestAnimationFrame(() => { if (box === view) placeHero(); }));
}
ACT.tkInspect = () => {
  if (!box || box.inert) return;
  box.classList.toggle('roster-zoom', toggleInspect(box.querySelector('.look-zoom')));
  placeHero();
};
ACT.tkPick = d => {
  if (SEL === d.id || !box || box.inert) return;
  const c = cards().find(x => x.id === d.id);
  if (!c) return;
  SEL = c.id;
  for (const button of box.querySelectorAll('[data-id]')) {
    const selected = button.dataset.id === SEL;
    button.classList.toggle('on', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
  stage(c);
  box.querySelector('.roster-slot.on')?.scrollIntoView({block:'nearest',inline:'nearest'});
};
ACT.tkEnter = async () => {
  const b = $('#tkenter');
  if (!box || box.inert || !b || b.disabled) return;
  box.inert = true; b.disabled = true;
  const r = await run('char.select', { id: SEL });
  if (!r || !S) { if (box) box.inert = false; b.disabled = false; return; }
  closeSel(); stageClose(); setUpdater(null);
  if (S.battle) { const r = await run('battle.abandon', { id: S.battle.id }); if (r) toast('Yarım kalan savaş kapatıldı.'); }
  const fresh = !S.tut?.end && !(S.stats?.battles > 0); // yeni karakter: fragman, sonra başkent
  const go = () => {
    showHub();
    if (hooks.ormanOn?.()) return; // İlk karşılamayı ormanda Yashka yapar.
    const msg = `Hoş geldin ${S.name}. ${capitalOf(S.faction)} seni bekliyor.`;
    let n = 0;
    const tw = () => (document.querySelector('.dlg, #modal:not([hidden]) .dlgbox') && n++ < 40 ? setTimeout(tw, 750) : toast(msg));
    setTimeout(tw, 300);
  }; // P33 (bulgu A5): öğretici/NPC diyaloğu açıkken karşılama yazısı onun üstüne binmez, kapanınca gelir
  if (fresh) playFragman(go); else go();
};
// Oyundan seçme ekranına: açık pencere ve ana üs kapanır (kayıt sunucudadır; bir şey kaybolmaz)
ACT.charSwitch = async () => { SEL = S?.char?.id || ACC?.cur || SEL; await act('char.list').catch(() => {}); ACT.charSelect(); }; // P26 D8: liste tazelenir (seviye güncel)
export function charCreated(id) { SEL = String(id); ACT.charSelect(); }

// ---------- Karakter oluşturma: ui-olustur.js (ACT.charCreate) ----------
