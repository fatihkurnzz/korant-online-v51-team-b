import { paintLook, eyePoint } from './kahraman-renk.js';
import { formYukle } from './astra.js';
// 05 ve R004 aynı gerçek karakter taslağını düzenler. İki halkın düzeni farklıdır.
// Tam boy sınıf resmidir. Kullanıcı kararı gereği yüz seçimi yok. Kayıt için oyunun varsayılanı korunur.
import './sahne.js'; // 23 Kas: G8 logo/amblem hemen, G4–G6 görselleri arkada (CSS değişkenleri)
import { ACC, act, LOCAL, nufusInfo } from './api.js';
import { ACT, $, esc, toast, closeModal, closeWin, hud, hooks } from './ui-core.js';
import { CLASSES, CLASS_KEYS, applyFactionNames } from '../shared/content.js';
import { CHAR, validCharName } from '../shared/roster.js';
import { FULL_TEXT, NUFUS_LINE } from '../shared/nufus.js';
import { lookOptions, lookDefault, hairName, beardName, colorName } from '../shared/gorunus.js';
import { rollNames } from './ad-zar.js';
import { stageRace, wake } from './karakter-sahne.js';
import { setShift, setHfov } from './engine3d.js';
import { clearScene, setUpdater } from './world.js';
import { hideBattleUI } from './combat.js';
import { hideTown } from './town.js';
import { hideChatBar } from './ui-social.js';
import { onView } from './orient.js';
import { charCreated, closeSel } from './ui-karakter.js';
import { svg } from './icons.js';
import { v15Yukle } from './p35-v15.js'; // B3 G4 V15: oluşturma paneli (olustur paketi; halk = seçili taraf, setMood → data-faction)
import { v16Yukle } from './p35-v16.js'; // Aşama II V16: halk armaları, kaide, zar (ortak paketi)
import { LANG_KEYS, lang } from './i18n.js';
import { sprUrl, sprBox } from './karakter-png.js';

const setMood = f => { const r = document.documentElement; if (f) r.dataset.faction = f; else delete r.dataset.faction; };
const SIDE = { sancak: ['Elentha', 'İnsan Krallığı'], ocak: ['Kragmir', 'Ork İmparatorluğu'] };
const CLS_ORDER = ['warrior', 'rogue', 'mage', 'priest'];

// ---------- Durum ----------
// Varsayılan (kullanıcı isteği 22 Kas gece): Elentha → kadın Savaşçı, Kragmir → erkek Savaşçı. Taraf değişince bu ikili gelir.
const SIDE_DEF = { sancak: { cls: 'warrior', gender: 'f' }, ocak: { cls: 'warrior', gender: 'm' } };
const CR = { race: 'sancak', ...SIDE_DEF.sancak, look: lookDefault('sancak', 'warrior', 'f'), name: '' };
const V = { box: null, nameIssue: null, offView: null, rolling: false, busy: false };
let NF = null; // ırk nüfusu (dolu ırk, Bereket)

// Irk / cinsiyet değişince izinli olmayan seçenek varsayılana döner; renk paletleri ırka özgüdür
function fitLook(keepColors) {
  const O = lookOptions(CR.race, CR.gender), D = lookDefault(CR.race, CR.cls, CR.gender), L = CR.look;
  for (const k of ['hair', 'beard', 'body']) if (!O[k].includes(L[k])) L[k] = D[k];
  for (const k of ['hairColor', 'eyeColor', 'skin']) if (!keepColors || !O[k].includes(L[k])) L[k] = O[k].includes(L[k]) ? L[k] : D[k];
  if (CR.gender === 'f') L.beard = 0;
}

// ---------- Ekran ----------
ACT.charCreate = () => {
  closeSel();
  hud.hidden = true; closeWin(true); closeModal(); hideTown(); hideChatBar(); hideBattleUI();
  clearScene(); setShift(); setHfov(56); setUpdater(null);
  if (NF?.closed === CR.race) { CR.race = CR.race === 'sancak' ? 'ocak' : 'sancak'; Object.assign(CR, SIDE_DEF[CR.race]); } applyFactionNames(CR.race);
  fitLook(true);
  open();
  const screen = V.box;
  nufusInfo().then(n => { if (V.box !== screen || V.busy) return; NF = n; if (NF?.closed === CR.race) { const o = CR.race === 'sancak' ? 'ocak' : 'sancak'; if (NF.closed !== o) { CR.race = o; Object.assign(CR, SIDE_DEF[o]); applyFactionNames(o); fitLook(false); redraw(); } } drawL(); }).catch(() => {});
  import('../shared/account.js').then(m => { nameCheck = m.nameIssue; checkName(); }).catch(() => {});
};
let nameCheck = null;
function open() {
  close(); v15Yukle('olustur'); v16Yukle('ortak');
  const b = V.box = document.createElement('div');
  b.id = 'olz'; b.className = 'birth'; b.dataset.page = 'colors';
  const n = (ACC?.chars || []).length;
  b.innerHTML = `<div class="birth-window" aria-hidden="true"><div id="vzhero" class="birth-figure"><img alt="" draggable="false"></div></div>
    <button data-o="inspect" aria-label="Yakından bak" aria-pressed="false">
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <circle cx="13" cy="13" r="9"/><path d="M20 20L28 28M9 13H17"/><path d="M13 9V17"/>
      </svg>
    </button>
    <header>
      <button class="birth-return" data-o="back"><span aria-hidden="true">‹</span> <span>Geri</span></button>
      <span class="birth-slots" title="${LOCAL ? 'Karakterler bu cihazda saklanır.' : ''}"><span>Karakterler</span> ${n}/${ACC?.max || CHAR.slots}</span>
      <h1><span>Karakter Oluştur</span><span class="birth-realm">Kragmir</span></h1>
      <div class="birth-lang" translate="no">${LANG_KEYS.map(k => `<button data-o="lang" data-l="${k}" aria-pressed="${lang() === k}" lang="${k}">${k.toUpperCase()}</button>`).join('')}</div>
    </header>
    <section class="birth-nation" aria-label="Halk ve sınıf">
      <h2>Halk Seç</h2>
      <div class="birth-scroll">
        <div id="olzl" role="radiogroup" aria-label="Halk"></div>
        <h3 class="birth-class-title" aria-live="polite">Sınıf Seç</h3><div class="birth-classes" role="radiogroup" aria-label="Sınıf"></div>
        <h3>Cinsiyet</h3><div class="birth-gender" role="radiogroup" aria-label="Cinsiyet"></div>
      </div>
    </section>
    <section class="birth-appearance" aria-label="Görünüm">
      <h2>Görünüm</h2>
      <div class="birth-pages" role="group" aria-label="Görünüm">
        <button data-o="page" data-v="colors" aria-pressed="true">Renkler</button>
        <button data-o="page" data-v="styles" aria-pressed="false">Stil</button>
      </div>
      <div class="birth-scroll"><div class="birth-options"></div><div class="birth-inscription"></div></div>
    </section>
    <button class="birth-back" data-o="back"><span aria-hidden="true">‹</span> <span>Geri</span></button>
    <div class="birth-name">
      <input type="text" enterkeyhint="done" id="olzname" maxlength="${CHAR.name.max}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Karakter Adı (${CHAR.name.min}–${CHAR.name.max})" aria-label="Karakter adı" aria-describedby="olzmsg" value="${esc(CR.name)}" data-enter="olzCreate">
      <button data-o="dice" id="olzdice" aria-label="Rastgele ad" title="Rastgele ad"><span>Rastgele ad</span></button>
      <span id="olzmsg" aria-live="polite"></span>
    </div>
    <button data-o="create" id="olzgo"><span class="birth-long">Karakter Oluştur</span><span>Oluştur</span></button>`;
  const g = document.getElementById('game'); // #game içinde: modal ve bildirim bu katmanın üstünde kalır
  if (g) g.insertBefore(b, document.getElementById('win')); else document.body.appendChild(b);
  b.addEventListener('click', onClick);
  const inp = $('#olzname');
  inp.addEventListener('input', () => { CR.name = inp.value; checkName(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ACT.olzCreate(); } });
  redraw(); checkName();
  formYukle().then(() => { if (V.box === b && b.isConnected) { stageRace(CR.race, true); placeHero(); } });
  V.offView = onView(() => requestAnimationFrame(() => {
    if (V.box !== b) return;
    placeName(); placeHero();
    b.querySelectorAll('[data-o=color][aria-checked=true]').forEach(showColor);
  }));
  requestAnimationFrame(() => { if (V.box === b) { b.classList.add('in'); placeHero(); } });
}
function close() {
  V.offView?.(); V.offView = null;
  if (V.box) { V.box.remove(); V.box = null; }
}
const redraw = () => {
  hero(); drawL(); drawClasses(); options();
  placeName(); placeHero();
  for (const body of V.box.querySelectorAll('.birth-scroll')) body.scrollTop = 0;
};
function placeName() {
  const name = V.box.querySelector('.birth-name');
  const compact = V.box.offsetHeight < 540 || V.box.offsetWidth < 900;
  V.box.classList.toggle('birth-compact',compact);
  const slot = CR.race === 'ocak' && !compact ? V.box.querySelector('.birth-inscription') : V.box;
  if (slot === name.parentNode) return;
  const field = name.querySelector('input'), focused = document.activeElement === field;
  if (typeof slot.moveBefore === "function") slot.moveBefore(name, null);
  else { slot.appendChild(name); if (focused) field.focus({ preventScroll: true }); }
}

function onClick(e) {
  const b = e.target.closest('[data-o]'); if (V.busy || !b || !V.box?.contains(b) || b.disabled) return;
  hooks.sfx?.('tap', 'olz'); wake();
  const d = b.dataset, L = CR.look;
  switch (d.o) {
    case 'inspect': {
      const large = V.box.classList.toggle('birth-zoom');
      b.setAttribute('aria-pressed', String(large));
      b.setAttribute('aria-label', large ? 'Tam boy göster' : 'Yakından bak');
      placeHero();
      return;
    }
    case 'page': {
      V.box.dataset.page = d.v;
      for (const tab of b.parentElement.children) tab.setAttribute('aria-pressed',String(tab === b));
      V.box.querySelector('.birth-appearance .birth-scroll').scrollTop = 0;
      if (d.v === 'colors') V.box.querySelectorAll('[data-o=color][aria-checked=true]').forEach(showColor);
      return;
    }
    case 'color': {
      if (!['skin', 'hairColor', 'eyeColor'].includes(d.k)) return;
      const palette = lookOptions(CR.race, CR.gender)[d.k];
      if (!palette.includes(d.v)) return;
      L[d.k] = d.v;
      if (d.k === 'hairColor') V.box.style.setProperty('--strand', L.hairColor);
      for (const swatch of b.parentElement.children) swatch.setAttribute('aria-checked', String(swatch === b));
      b.closest('.birth-palette').querySelector('output').textContent = colorName(d.v);
      showColor(b);
      paintLook(V.box.querySelector("#vzhero img"), CR.race, CR.cls, CR.gender, L);
      return;
    }
    case 'race': if (NF?.closed === d.v) return toast(FULL_TEXT); if (CR.race === d.v) return; CR.race = d.v; Object.assign(CR, SIDE_DEF[d.v]); CR.look.hair = lookDefault(CR.race, CR.cls, CR.gender).hair; applyFactionNames(CR.race); fitLook(false); redraw(); return;
    case 'cls': if (CR.cls === d.v) return; CR.cls = d.v; markChoice('cls'); hero(); return;
    case 'gender': if (CR.gender === d.v) return; CR.gender = d.v; CR.look.hair = lookDefault(CR.race, CR.cls, CR.gender).hair; fitLook(true); markChoice('gender'); options(); hero(); return;
    case 'step': {
      if (d.k !== 'hair' && d.k !== 'beard') return;
      const options = lookOptions(CR.race, CR.gender)[d.k], i = options.indexOf(L[d.k]);
      L[d.k] = options[(Math.max(0, i) + Number(d.d) + options.length) % options.length];
      const row = b.parentElement;
      row.querySelector('.birth-seal').outerHTML = styleSeal(d.k);
      row.querySelector('b').textContent = (d.k === 'hair' ? hairName : beardName)(L[d.k]);
      row.querySelector('small').textContent = (options.indexOf(L[d.k]) + 1) + '/' + options.length;
      return;
    }
    case 'dice': rollDice(); return;
    case 'back': return goBack();
    case 'create': ACT.olzCreate(); return;
    case 'lang': Promise.resolve(ACT.ayLang?.({ l: d.l })).finally(() => { if (!V.box) return; V.box.querySelectorAll('[data-o=lang]').forEach(x => x.setAttribute('aria-pressed',String(x.dataset.l === lang()))); redraw(); checkName(); }); return;
  }
}
// Geri: hesapta karakter varsa seçme ekranı; yoksa açılış ekranına dönülecek yer olmadığından (oyun ilk karakterle başlar)
// bilgi verilir
function goBack() {
  if ((ACC?.chars || []).length) { close(); ACT.charSelect(); return; }
  toast('Oyuna başlamak için önce bir karakter oluştur.');
}

// ---------- Sol: taraf sancakları ----------
const nfTag = k => (NF?.closed === k ? `<small class="birth-note">${svg('lock')} ${FULL_TEXT}</small>` : NF?.minor === k ? `<small class="birth-note">Bereket ${NUFUS_LINE}</small>` : '');
function drawL() {
  const el = $('#olzl'); if (!el) return;
  el.innerHTML = ['sancak', 'ocak'].map(k => `<button class="birth-banner ${CR.race === k ? 'on' : ''}${NF?.closed === k ? ' lock' : ''}" data-o="race" data-v="${k}" role="radio" aria-checked="${CR.race === k}" title="${SIDE[k][1]}"><i class="birth-emblem" aria-hidden="true"></i><b>${SIDE[k][0]}</b>${nfTag(k)}</button>`).join('');
}
// Dört sınıf, küçük ekranda da ayrı siluetlerle okunur. SVG boyası her simgeye özeldir.
function classSeal(key) {
  const gild = 'seal-' + key;
  const icon = {
    warrior: '<path d="M14 30L38 5l6-1-1 7-25 23z"/><path fill="#faf6db" d="M16 32L44 4 19 34z"/><path d="M6 25l6 1 10 10 1 6-5-3L9 30zM5 39l8-8 4 4-8 8-5 1z"/>',
    rogue: '<path d="M14 30C26 23 39 17 41 3c3 16-3 25-21 32z"/><path fill="#e1ebf7" d="M20 32q17-8 21-24-1 16-21 24"/><path d="M9 24l7 4 6 6 3 6-6-3-7-7zM6 42l7-11 4 4-8 9-6 1z"/>',
    mage: '<path d="M5 42l22-24 3 3L7 45zM25 21Q12 6 32 4q-9 5-4 12 8 5 15-7 1 20-18 12Z"/><circle cx="34" cy="12" r="5" fill="#ffc554"/><path fill="#fff" d="M34 8l3 4-3 2-2-2z"/>',
    priest: Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 24 24)" d="M22 15L24 '+(i%2?6:1)+' 26 15Z"/>').join('')+'<circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="7" fill="#ffeda3"/>'
  };
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="${gild}" x2="80%" y2="96%"><stop stop-color="#ffd98c"/><stop offset=".38" stop-color="#fff6ce"/><stop offset=".52" stop-color="#b67b3c"/><stop offset=".76" stop-color="#edc57a"/><stop offset="1" stop-color="#5c301a"/></linearGradient></defs><g fill="url(#${gild})" stroke="#ffe0a0" stroke-width=".55" stroke-linejoin="round">${icon[key]}</g></svg>`;
}
function drawClasses() {
  const b = V.box, keys = CR.race === 'ocak' ? ['warrior', 'rogue', 'priest', 'mage'] : CLS_ORDER;
  b.querySelector('.birth-classes').innerHTML = keys.filter(k => CLASS_KEYS.includes(k)).map(k =>
    `<button data-o="cls" data-v="${k}" role="radio" aria-checked="${CR.cls === k}" title="${esc(CLASSES[k].role || '')}">
      <i aria-hidden="true">${classSeal(k)}</i><span>${esc(CLASSES[k].name)}</span><small>${esc(CLASSES[k].role)}</small></button>`).join('');
  b.querySelector('.birth-gender').innerHTML = [['m','Erkek'],['f','Kadın']].map(([k, title]) =>
    `<button data-o="gender" data-v="${k}" role="radio" aria-checked="${CR.gender === k}">${title}</button>`).join('');
}
function markChoice(key) {
  for (const b of V.box.querySelectorAll('[data-o='+key+']')) b.setAttribute('aria-checked', String(b.dataset.v === CR[key]));
}
function showRail(list) {
  const { clientWidth, scrollWidth, scrollLeft } = list;
  const overflow = scrollWidth > clientWidth + 1;
  const style = list.parentElement.style;
  style.setProperty('--rail-width', overflow ? (100 * clientWidth / scrollWidth) + '%' : '0%');
  style.setProperty('--rail-x', overflow ? (100 * scrollLeft / scrollWidth) + '%' : '0%');
}
function showColor(button) {
  const list = button.parentElement;
  list.scrollLeft = button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2;
  showRail(list);
}
// Siluetler shared/gorunus.js kimliklerini izler. Seçili saç rengi sakala da uygulanır.
const locks = {
  hair: [
    'M6 26Q4 7 21 5Q38 5 36 26Q33 9 21 9Q9 9 6 26Z',
    'M6 28L4 18Q5 7 14 6L13 3L22 5L29 3L28 6Q39 9 36 26L32 20L30 14Q22 19 11 14L10 21Z',
    'M2 24L6 13L2 14L12 8L9 3L20 6L29 1L28 6L39 8L35 14L40 21L35 20L33 28L28 15L22 21L21 14L13 19L14 14L8 27L8 20Z',
    'M4 36Q8 30 5 19Q3 3 21 3Q38 4 36 21Q34 31 40 36L30 34L26 39Q34 21 21 11Q10 18 13 35L9 32Z',
    'M8 30Q0 14 12 9Q19 2 28 9Q36 1 39 12Q34 10 38 22Q42 37 29 38Q37 31 30 20L29 15Q17 19 12 14Z',
    'M7 27Q0 5 20 4Q33 3 33 18Q38 20 34 24Q39 25 35 29Q39 32 35 34L37 40L30 38L32 34Q27 31 31 28Q26 26 30 23Q26 22 28 18L20 12L10 17Z',
    'M14 11C7 -2 34 -2 28 11Q41 14 33 32L30 21Q21 18 21 15Q17 19 12 21L8 32Q1 16 14 11Z',
    'M17 36Q15 25 12 18L6 14L15 12L9 6L18 7L22 1L26 8L35 6L29 13L37 17L30 19L24 36L21 24Z',
    'M6 38L8 32Q3 30 7 26Q3 22 8 20Q3 17 7 11L21 3L35 11Q39 17 34 20Q39 22 35 26Q39 30 34 32L36 38L28 39L31 32Q27 30 31 26Q26 23 30 20L21 11L12 20Q16 23 11 26Q15 30 11 32L14 39Z',
    'M6 30Q0 20 9 10L10 16Q11 5 24 2L21 8L34 4L31 12Q41 17 35 31L30 17Q27 27 15 28L21 18Q17 22 12 20Z'
  ],
  beard: [
    'M7 9Q13 37 35 10Q21 44 7 9Z',
    'M6 10L12 20L21 25L30 20L36 10L34 25L31 23L28 30L25 28L21 33L17 28L14 30L11 23L8 25Z',
    'M6 6L12 19L21 23L30 19L36 6L35 24L29 30L21 34L13 30L7 24Z',
    'M5 5L12 16L21 19L30 16L37 5L34 26L30 23L27 34L25 31L21 40L16 31L14 34L11 23L8 26Z',
    'M21 15C11 9 9 26 2 18Q4 32 21 21Q38 32 40 18C33 26 31 9 21 15Z',
    'M6 6L14 15L21 16L28 15L36 6L32 22L25 24Q30 27 24 29Q29 32 23 34L26 40L16 40L19 34Q13 32 18 29Q12 27 17 24L10 22Z',
    'M13 16Q21 21 29 16L25 30L23 27L20 37L16 27Z'
  ]
};
function styleSeal(key) {
  const d = locks[key][CR.look[key]];
  return `<svg class="birth-seal" aria-hidden="true" viewBox="0 0 42 42">
    <defs><linearGradient id="strand-${key}" x1="0" y1="0" x2=".3" y2="1">
      <stop stop-color="#fff0bc"/><stop offset=".38" stop-color="currentColor"/><stop offset="1" stop-color="#160d0a"/>
    </linearGradient></defs>
    <path d="${d}" fill="url(#strand-${key})" stroke="#ebbe75" stroke-linejoin="round" stroke-width=".95"/>
  </svg>`;
}
function options() {
  const view = V.box.querySelector('.birth-options'), look = CR.look, choices = lookOptions(CR.race, CR.gender);
  V.box.style.setProperty('--strand', look.hairColor);
  const cycle = (key,label,describe) => `<div class="birth-cycle">
    <button data-o="step" data-k="${key}" data-d="-1" aria-label="${label} −">‹</button>
    <div class="birth-cut" aria-live="polite">${styleSeal(key)}<div><span>${label}</span> <small>${choices[key].indexOf(look[key]) + 1}/${choices[key].length}</small><b>${esc(describe(look[key]))}</b></div></div>
    <button data-o="step" data-k="${key}" data-d="1" aria-label="${label} +">›</button></div>`;
  const palette = (key,title) => `<div class="birth-palette">
    <div><span>${title}</span><output>${esc(colorName(look[key]))}</output></div>
    <div role="radiogroup" aria-label="${title}">${choices[key].map(value =>
      `<button data-o="color" data-k="${key}" data-v="${value}" role="radio" style="--tone:${value}" aria-checked="${value === look[key]}" aria-label="${esc(colorName(value))}" title="${esc(colorName(value))}"></button>`).join('')}</div></div>`;
  const hair = cycle('hair','Saç Stili',hairName) + (CR.gender === 'm' ? cycle('beard','Sakal',beardName) : '');
  const colors = palette('hairColor','Saç Rengi') + palette('eyeColor','Göz Rengi');
  view.innerHTML = CR.race === 'ocak' ? palette('skin','Deri Rengi') + colors + hair : hair + colors + palette('skin','Ten Rengi');
  for (const list of view.querySelectorAll('[role=radiogroup]')) {
    list.addEventListener('scroll', () => showRail(list), { passive: true });
  }
  view.querySelectorAll('[data-o=color][aria-checked=true]').forEach(showColor);
}
// ---------- Orta: 2B tam boy ----------
function hero() {
  const B = V.box; if (!B) return;
  B.querySelector('.birth-class-title').textContent = CLASSES[CR.cls].name;
  setMood(CR.race); stageRace(CR.race, true); B.dataset.race = CR.race; B.dataset.cls = CR.cls; B.dataset.g = CR.gender;
  const im = B.querySelector('#vzhero img'), u = sprUrl(CR.race, CR.cls, CR.gender);
  if (im && im.getAttribute('src') !== u) { im.classList.remove('swap'); void im.offsetWidth; im.src = u || ''; im.classList.add('swap'); }
  paintLook(im, CR.race, CR.cls, CR.gender, CR.look);
  placeHero(); wake();
}
// Ayak hizası: görünür alt sınır (BOX y1) ortak ayak çizgisine; görünür yükseklik eşit; genişlik orta alana sığar.
// Ölçüler kabın mantıksal boyutundan (döndürülmüş kipte de offset*), oranlar referans tuvalinden (1536×864).
function placeHero() {
  const B = V.box, h = B?.querySelector('#vzhero'); if (!h || !B.offsetWidth) return;
  const W = B.offsetWidth, H = B.offsetHeight, bx = sprBox(CR.race, CR.cls, CR.gender) || [0, 0, 512, 768];

  const orc = CR.race === 'ocak';
  const footer = B.querySelector('#olzgo');
  const foot = Math.min(footer.offsetTop - (B.classList.contains('birth-compact') ? 19 : 8), H * (orc ? .846 : .855));
  const top = Math.max(B.querySelector('header').offsetHeight + 4, H * (orc ? .139 : .195));
  const left = B.querySelector('.birth-nation'), right = B.querySelector('.birth-appearance');
  const room = right.offsetLeft - left.offsetLeft - left.offsetWidth;
  const s = Math.min(Math.max(1, foot - top) / (bx[3] - bx[1]), Math.max(1, room - 8) / (bx[2] - bx[0]));
  const cx = right.offsetLeft - room / 2;
  const frame = h.parentElement, inspect = B.querySelector('[data-o=inspect]');
  const edge = B.querySelector('header').offsetHeight + 4;
  inspect.style.top = edge + 'px';
  inspect.style.right = W - right.offsetLeft + 2 + 'px';
  if (B.classList.contains('birth-zoom')) {
    const [x,y] = eyePoint(CR.race, CR.cls, CR.gender);
    const height = Math.max(1, foot - edge);
    const scale = Math.max(s, Math.min(room / 165, height / 191));
    frame.style.cssText = `left:${cx-room/2}px;top:${edge}px;width:${room}px;height:${height}px`;
    h.style.cssText = `--axis:50%;width:${512*scale}px;height:${768*scale}px;left:${room/2-x*scale}px;top:${height*.392-y*scale}px`;
    return;
  }
  frame.removeAttribute('style');
  h.style.cssText = `--ground:${bx[3] / 768 * 100}%;--axis:${(bx[0]+bx[2])/1024*100}%;width:${512 * s}px;height:${768 * s}px;left:${cx - ((bx[0] + bx[2]) / 2) * s}px;top:${foot - bx[3] * s}px`;
}

// ---------- Ad ----------
function checkName() {
  const msg = $('#olzmsg'), go = $('#olzgo'); if (!msg) return;
  const n = CR.name.trim(), taken = (ACC?.chars || []).map(c => c.name);
  V.nameIssue = nameCheck ? nameCheck(n, taken) : (n ? (validCharName(n) ? null : `Ad ${CHAR.name.min}-${CHAR.name.max} harf ya da rakam olmalı, harfle başlamalı.`) : 'Ad zorunlu.');
  msg.className = (V.nameIssue ? (n ? 'bad' : '') : 'ok');
  msg.textContent = V.nameIssue ? (n ? V.nameIssue : `${CHAR.name.min}-${CHAR.name.max} harf ya da rakam`) : `Ad uygun (${n.length}/${CHAR.name.max})`;
  $('#olzname')?.setAttribute('aria-invalid', String(!!(n && V.nameIssue)));
  if (go) go.classList.toggle('dim', !!V.nameIssue);
}

// ---------- Ad zarı ----------
// Irk ve cinsiyete uygun birkaç aday üretilir; yerel denetimden (biçim, küfür, yapay oyuncu, hesabın kendi adları) geçenler
// char.nameFree ile depoda sorulur, ilk boş olan yazılır. Sunucu soruyu yanıtlayamazsa (hesapsız ilk kayıt) yerel denetim
// yeter: kesin teklik char.create'tedir.
async function rollDice() {
  if (V.rolling) return;
  const draft = V.box, { race, gender, name } = CR;
  V.rolling = true;
  const btn = $('#olzdice'); btn?.classList.remove('roll'); void btn?.offsetWidth; btn?.classList.add('roll');
  try {
    const taken = (ACC?.chars || []).map(c => c.name);
    let pick = null;
    for (let round = 0; round < 3 && !pick; round++) {
      const cand = rollNames(CR.race, CR.gender, 6, Math.random, [CR.name]).filter(n => !(nameCheck ? nameCheck(n, taken) : !validCharName(n)));
      if (!cand.length) continue;
      let free = cand;
      try { const r = await act('char.nameFree', { names: cand }); if (Array.isArray(r?.free)) free = r.free; } catch { }
      pick = free[0] || null;
    }
    if (!pick || V.box !== draft || V.busy || race !== CR.race || gender !== CR.gender || name !== CR.name) return;
    CR.name = pick;
    const inp = $('#olzname'); if (inp) { inp.value = pick; inp.classList.remove('olz-flash'); void inp.offsetWidth; inp.classList.add('olz-flash'); }
    checkName();
  } finally { V.rolling = false; }
}

// ---------- Kayıt ----------
// Oluştur: denetimden geçerse doğrudan kaydedilir (onay penceresi yok); karakter seçme ekranı yeni karakter seçili açılır.
ACT.olzCreate = async () => {
  if (!V.box || V.busy) return;
  checkName();
  if (NF?.closed === CR.race) return toast(FULL_TEXT);
  if (V.nameIssue) { toast(V.nameIssue); $('#olzname')?.focus(); return; }
  const L = CR.look, name = CR.name.trim(), go = $('#olzgo');
  V.busy = true; V.box.inert = true; if (go) go.disabled = true;
  try {
    const r = await act('char.create', { name, race: CR.race, cls: CR.cls, gender: CR.gender, face: lookDefault(CR.race, CR.cls, CR.gender).face, hair: L.hair, hairColor: L.hairColor, eyeColor: L.eyeColor, skin: L.skin, beard: CR.gender === 'f' ? 0 : L.beard, body: L.body, height: L.height });
    toast(`${name} oluşturuldu.`);
    CR.name = ''; close(true); charCreated(r.id);
  } catch (e) {
    toast(hooks.errText?.(e) ?? e.message);
    if (e.code === 'name-taken') { const m = $('#olzmsg'); if (m) { m.className = 'bad'; m.textContent = 'Bu ad alınmış.'; } V.nameIssue = 'Bu ad alınmış.'; }
    if (e.code === 'faction-full') { NF = { ...(NF || {}), closed: CR.race }; drawL(); }
  } finally { V.busy = false; if (V.box) V.box.inert = false; if (go) go.disabled = false; }
};
