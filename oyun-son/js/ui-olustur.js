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
import { IC } from './svg-veri.js'; // eski karakter-simge.js (DOSYA_SINIRI.md)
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
  b.id = 'olz'; b.className = 'origin';
  const n = (ACC?.chars || []).length;
  b.innerHTML = `<div id="vzhero" class="origin-figure" aria-hidden="true"><img alt="" draggable="false"></div>
    <header>
      <span class="origin-slots" title="${LOCAL ? 'Karakterler bu cihazda saklanır.' : ''}"><span>Hesap</span> ${n}/${ACC?.max || CHAR.slots}</span>
      <h1><span>Karakter Oluştur</span><span class="origin-realm">Kragmir</span></h1>
      <div class="origin-lang" translate="no">${LANG_KEYS.map(k => `<button data-o="lang" data-l="${k}" aria-pressed="${lang() === k}" lang="${k}">${k.toUpperCase()}</button>`).join('')}</div>
    </header>
    <section class="origin-nation" aria-label="Halk ve sınıf">
      <h2>Halk Seç</h2>
      <div class="origin-scroll">
        <div id="olzl" role="radiogroup" aria-label="Halk"></div>
        <h3>Sınıf Seç</h3><div class="origin-classes" role="radiogroup" aria-label="Sınıf"></div>
        <h3>Cinsiyet</h3><div class="origin-gender" role="radiogroup" aria-label="Cinsiyet"></div>
      </div>
    </section>
    <section class="origin-appearance" aria-label="Görünüm">
      <h2>Görünüm</h2>
      <div class="origin-scroll"><div class="origin-options"></div></div>
    </section>
    <button class="origin-back" data-o="back"><span aria-hidden="true">‹</span> <span>Geri</span></button>
    <div class="origin-name">
      <input type="text" id="olzname" maxlength="${CHAR.name.max}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Karakter Adı" aria-label="Karakter adı" aria-describedby="olzmsg" value="${esc(CR.name)}" data-enter="olzCreate">
      <button data-o="dice" id="olzdice" aria-label="Rastgele ad" title="Rastgele ad"></button>
      <span id="olzmsg" aria-live="polite"></span>
    </div>
    <button data-o="create" id="olzgo"><span>Oluştur</span></button>`;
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
  requestAnimationFrame(() => V.box?.classList.add('in'));
}
function close() {
  V.offView?.(); V.offView = null;
  if (V.box) { V.box.remove(); V.box = null; }
}
const redraw = () => {
  hero(); drawL(); drawClasses(); options();
  placeName();
  for (const body of V.box.querySelectorAll('.origin-scroll')) body.scrollTop = 0;
};
function placeName() {
  const name = V.box.querySelector('.origin-name');
  const compact = V.box.offsetHeight < 600;
  V.box.classList.toggle('origin-compact',compact);
  const slot = CR.race === 'ocak' && !compact ? V.box.querySelector('.origin-appearance .origin-scroll') : V.box;
  if (slot !== name.parentNode) slot.appendChild(name);
}

function onClick(e) {
  const b = e.target.closest('[data-o]'); if (V.busy || !b || !V.box?.contains(b) || b.disabled) return;
  hooks.sfx?.('tap', 'olz'); wake();
  const d = b.dataset, L = CR.look;
  switch (d.o) {
    case 'color': {
      if (!['skin', 'hairColor', 'eyeColor'].includes(d.k)) return;
      const palette = lookOptions(CR.race, CR.gender)[d.k];
      if (!palette.includes(d.v)) return;
      L[d.k] = d.v;
      for (const swatch of b.parentElement.children) swatch.setAttribute('aria-checked', String(swatch === b));
      b.closest('.origin-palette').querySelector('output').textContent = colorName(d.v);
      showColor(b);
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
const nfTag = k => (NF?.closed === k ? `<small class="origin-note">${svg('lock')} ${FULL_TEXT}</small>` : NF?.minor === k ? `<small class="origin-note">Bereket ${NUFUS_LINE}</small>` : '');
function drawL() {
  const el = $('#olzl'); if (!el) return;
  el.innerHTML = ['sancak', 'ocak'].map(k => `<button class="origin-banner ${CR.race === k ? 'on' : ''}${NF?.closed === k ? ' lock' : ''}" data-o="race" data-v="${k}" role="radio" aria-checked="${CR.race === k}" title="${SIDE[k][1]}"><i class="origin-emblem" aria-hidden="true"></i><b>${SIDE[k][0]}</b>${nfTag(k)}</button>`).join('');
}
function drawClasses() {
  const b = V.box, keys = CR.race === 'ocak' ? ['warrior', 'rogue', 'priest', 'mage'] : CLS_ORDER;
  b.querySelector('.origin-classes').innerHTML = keys.filter(k => CLASS_KEYS.includes(k)).map(k =>
    `<button data-o="cls" data-v="${k}" role="radio" aria-checked="${CR.cls === k}" title="${esc(CLASSES[k].role || '')}">
      <i aria-hidden="true">${IC[k] || ''}</i><span>${esc(CLASSES[k].name)}</span><small>${esc(CLASSES[k].role)}</small></button>`).join('');
  b.querySelector('.origin-gender').innerHTML = [['m','Erkek'],['f','Kadın']].map(([k, title]) =>
    `<button data-o="gender" data-v="${k}" role="radio" aria-checked="${CR.gender === k}">${title}</button>`).join('');
}
function markChoice(key) {
  for (const b of V.box.querySelectorAll('[data-o='+key+']')) b.setAttribute('aria-checked', String(b.dataset.v === CR[key]));
}
function showColor(button) {
  const list = button.parentElement;
  list.scrollLeft = button.offsetLeft - (list.clientWidth - button.offsetWidth) / 2;
}
function options() {
  const view = V.box.querySelector('.origin-options'), look = CR.look, choices = lookOptions(CR.race, CR.gender);
  const cycle = (key,label,describe) => `<div class="origin-cycle">
    <button data-o="step" data-k="${key}" data-d="-1" aria-label="${label} −">‹</button>
    <div><span>${label}</span> <small>${choices[key].indexOf(look[key]) + 1}/${choices[key].length}</small><b>${esc(describe(look[key]))}</b></div>
    <button data-o="step" data-k="${key}" data-d="1" aria-label="${label} +">›</button></div>`;
  const palette = (key,title) => `<div class="origin-palette">
    <div><span>${title}</span><output>${esc(colorName(look[key]))}</output></div>
    <div role="radiogroup" aria-label="${title}">${choices[key].map(value =>
      `<button data-o="color" data-k="${key}" data-v="${value}" role="radio" style="--tone:${value}" aria-checked="${value === look[key]}" aria-label="${esc(colorName(value))}" title="${esc(colorName(value))}"></button>`).join('')}</div></div>`;
  const hair = cycle('hair','Saç Stili',hairName) + (CR.gender === 'm' ? cycle('beard','Sakal',beardName) : '');
  const colors = palette('hairColor','Saç Rengi') + palette('eyeColor','Göz Rengi');
  view.innerHTML = CR.race === 'ocak' ? palette('skin','Deri Rengi') + colors + hair : hair + colors + palette('skin','Ten Rengi');
  view.querySelectorAll('[data-o=color][aria-checked=true]').forEach(showColor);
}
// ---------- Orta: 2B tam boy ----------
function hero() {
  const B = V.box; if (!B) return;
  setMood(CR.race); stageRace(CR.race, true); B.dataset.race = CR.race; B.dataset.cls = CR.cls; B.dataset.g = CR.gender;
  const im = B.querySelector('#vzhero img'), u = sprUrl(CR.race, CR.cls, CR.gender);
  if (im && im.getAttribute('src') !== u) { im.classList.remove('swap'); void im.offsetWidth; im.src = u || ''; im.classList.add('swap'); }
  placeHero(); wake();
}
// Ayak hizası: görünür alt sınır (BOX y1) ortak ayak çizgisine; görünür yükseklik eşit; genişlik orta alana sığar.
// Ölçüler kabın mantıksal boyutundan (döndürülmüş kipte de offset*), oranlar referans tuvalinden (1536×864).
function placeHero() {
  const B = V.box, h = B?.querySelector('#vzhero'); if (!h || !B.offsetWidth) return;
  const W = B.offsetWidth, H = B.offsetHeight, bx = sprBox(CR.race, CR.cls, CR.gender) || [0, 0, 512, 768];

  const orc = CR.race === 'ocak';
  const foot = H - Math.max(61, H * (orc ? .16 : .14)), top = Math.max(49, H * (orc ? .137 : .19));
  const left = B.querySelector('.origin-nation'), right = B.querySelector('.origin-appearance');
  const room = right.offsetLeft - left.offsetLeft - left.offsetWidth;
  const s = Math.min((foot - top) / (bx[3] - bx[1]), Math.max(80,room) / (bx[2] - bx[0]));
  const cx = right.offsetLeft - room / 2;
  h.style.cssText = `width:${512 * s}px;height:${768 * s}px;left:${cx - ((bx[0] + bx[2]) / 2) * s}px;top:${foot - bx[3] * s}px`;
}

// ---------- Ad ----------
function checkName() {
  const msg = $('#olzmsg'), go = $('#olzgo'); if (!msg) return;
  const n = CR.name.trim(), taken = (ACC?.chars || []).map(c => c.name);
  V.nameIssue = nameCheck ? nameCheck(n, taken) : (n ? (validCharName(n) ? null : `Ad ${CHAR.name.min}-${CHAR.name.max} harf ya da rakam olmalı, harfle başlamalı.`) : 'Ad zorunlu.');
  msg.className = (V.nameIssue ? (n ? 'bad' : '') : 'ok');
  msg.textContent = V.nameIssue ? (n ? V.nameIssue : `${CHAR.name.min}-${CHAR.name.max} harf ya da rakam`) : `Ad uygun (${n.length}/${CHAR.name.max})`;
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
