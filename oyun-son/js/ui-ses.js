// Ses paketinin arayüz bağlantıları. Sesler tek tek ekranlara serpiştirilmez; merkezî noktalardan bağlanır:
//  - tıklama yönlendirme, pencere / modal / kısa ileti (ui-core.js: hooks.sfx),
//  - her işlemin sonucu (api.js: taps): örs, ödül, satın alma, kuşanma, hata…
//  - savaşın olay akışı (combat.js → sfx.js: SFX),
//  - kayıttaki değişimler (seviye, yeni başarım) ve bildirim zili (notif.peek sonucu).
// Ayrıca: ilk dokunuşta ses bağlamını açar, yükleme ekranı ve cihazın bildirim izni penceresi açıkken sesi tutar,
// bulunulan yere (açılış, ana üs, savaş, boss) ve gün/gece ile havaya göre ortam ve ezgi döngülerini seçer,
// Menü'ye küçük bir hoparlör düğmesi koyar. Motor: audio.js · tanımlar ve eşlemeler: sfx.js.
import { ACT, hooks, hud, modal } from './ui-core.js';
import { S, onState, taps, onLock } from './api.js';
import './ui-hub.js'; // ACT.building tanımlandıktan sonra sarılır
import { phaseNow, weatherNow } from './daylight.js';
import { icmTur } from './ic-mekan.js'; // P33: iç mekân ortam sesi (GPT ses bağlamları)
import { initAudio, play, stop, hold, setLoops, mute, isMuted, onAudio, getAudio, preloadFiles, fileStats , setIndoorAudio, audioState } from './audio.js';
import { sonrakindenSonra } from './yukleme-sira.js';
import { SFX, tapSound, buildingSound, actionSounds, anvilSounds, errorSound, sceneLoops, ANVIL_TENSION_MS, setRace, PATCHES } from './sfx.js';
const SONUC_EZGI = ['bt.victory', 'bt.defeat', 'ui.levelup'].map(n => PATCHES[n]?.file).filter(Boolean);

initAudio();

// ---------- Arayüz sesleri: aynı anda gelenlerden önemlisi çalar ----------
// Öncelik: 0 dokunuş · 1 kısa ileti · 2 pencere/modal · 3 işlem sonucu, hata, bina. 70 ms içinde gelen daha düşük öncelikli ses atlanır.
let lastAt = -1e9, lastPr = 0, closing = null;
function ui(name, pr = 1, opts) {
  if (!name) return null;
  const t = performance.now();
  if (t - lastAt < 70 && pr < lastPr) return null;
  lastAt = t; lastPr = pr; closing = null;
  return play(name, opts);
}
// Kapanma sesi bir an bekler: aynı dokunuş yeni bir pencere açıyorsa (ya da savaş başlıyorsa) yalnızca o duyulur
function closeLater(name) {
  if (closing) { closing = name; return; }
  closing = name;
  queueMicrotask(() => { const n = closing; closing = null; if (n) ui(n, 1); });
}

// ---------- Örs: gerilim (çekiç darbeleri) dokunuşta başlar, sonuç sesi UI sonuç olayıyla tek seferde eşzamanlı çalar ----------
let anvilAt = -1e9, anvilSeq = 0, anvilPlayedSeq = 0, anvilTimer = 0;
const anvilLeft = () => Math.max(0, ANVIL_TENSION_MS - (performance.now() - anvilAt)) / 1000;
function playAnvilResult(r, seq) {
  if (!r || (seq && seq <= anvilPlayedSeq)) return;
  anvilPlayedSeq = Math.max(anvilPlayedSeq, seq || ++anvilSeq);
  clearTimeout(anvilTimer); anvilTimer = 0;
  stop('anvil.tension', 0.05);
  for (const [n, o] of anvilSounds(r)) play(n, o);
}
hooks.anvilResult = r => playAnvilResult(r, anvilSeq);

hooks.sfx = (kind, a) => {
  if (kind === 'tap') {
    if (a === 'upgrade') {
      if (performance.now() - anvilAt < ANVIL_TENSION_MS - 100) return; // tek olay koruması
      anvilAt = performance.now(); anvilSeq++;
      clearTimeout(anvilTimer); anvilTimer = 0;
      ui('anvil.tension', 3); return;
    }
    ui(tapSound(a), 0);
  } else if (kind === 'toast') ui('ui.toast', 1);
  else if (kind === 'win') ui('ui.open', 2);
  else if (kind === 'winClose') { if (a !== true) closeLater('ui.close'); }
  else if (kind === 'modal') { ui('ui.modal', 2); /* menüdeki ses düğmesi kaldırıldı: ses Ayarlar → Ses'te */ }
  else if (kind === 'modalClose') closeLater('ui.modalClose');
};

// ---------- İşlem sonuçları ----------
let unread = null, lastBattleResultId = null;
function playBattleResult(id, r) {
  if (!r) return;
  const key = id != null ? String(id) : null;
  if (key && key === lastBattleResultId) return;
  if (key) lastBattleResultId = key;
  for (const [n, o] of actionSounds('battle.finish', r)) ui(n, 3, o);
}
hooks.battleResult = (id, r) => playBattleResult(id, r);
taps.add((type, payload, p) => {
  p.then(r => {
    if (type === 'battle.finish') { playBattleResult(payload?.id, r); return; }
    if (type === 'anvil.upgrade') {
      const seq = anvilSeq || ++anvilSeq;
      const ms = Math.round(anvilLeft() * 1000) + 40; // UI hooks.anvilResult önce gelmezse yedek tetikleyici
      clearTimeout(anvilTimer);
      anvilTimer = setTimeout(() => playAnvilResult(r, seq), ms);
      return;
    }
    if (type === 'notif.peek') { // zil: okunmamış sayısı arttıysa (pazar satışı kendi sesiyle çalar; yeni başarımın sesi ayrıca gelir)
      if (r && Number.isInteger(r.unread)) { if (unread !== null && r.unread > unread && r.top && r.top.k !== 'ach') ui(r.top.k === 'sale' ? 'ui.sale' : 'ui.bell', 3); unread = r.unread; }
      return;
    }
    if (type === 'notif.read') { unread = 0; return; }
    // Kristal Nöbeti: sonuç ezgisi coop.done ile çalar; aynı odanın sonuç ekranı (ui-nobet.js showResult 'coop:<oda>') ikinci kez çalmaz
    if (type === 'coop.done') { const L = actionSounds(type, r, payload); if (L.length && payload?.id != null) lastBattleResultId = 'coop:' + payload.id; for (const [n, o] of L) ui(n, 3, o); return; }
    for (const [n, o] of actionSounds(type, r, payload)) ui(n, 3, o);
  }, err => {
    if (type === 'battle.finish' && err?.info?.done) { playBattleResult(payload?.id, err.info.done); return; }
    if (type === 'anvil.upgrade') { clearTimeout(anvilTimer); anvilTimer = 0; anvilAt = -1e9; stop('anvil.tension', 0.05); }
    ui(errorSound(type), 3);
  }).catch(() => { }); // ses kancasındaki bir hata oyuna "yakalanmamış hata" olarak yansımaz
});

// ---------- Kayıttaki değişimler: seviye atlama, yeni başarım ----------
let lvlWas = null, nameWas = null, achWas = null;
onState(s => {
  setRace(s?.faction); if (document.body.dataset.faction !== (s?.faction || '')) document.body.dataset.faction = s?.faction || ''; // ırk: arayüz renkleri (css/irk.css) ve UI sesi çeşidi
  if (s?.faction && document.documentElement.dataset.faction !== s.faction) document.documentElement.dataset.faction = s.faction; // 20 Kas: tema her ekranda kayıttaki halka bağlı (css html[data-faction])
  if (!s) { lvlWas = nameWas = achWas = null; return; }
  const inBattle = hud.hidden; // savaş sonucu ekranında zafer ezgisinin ardından
  if (nameWas === s.name && lvlWas !== null && s.lvl > lvlWas) play('ui.levelup', { delay: inBattle ? 1.3 : 0.15 });
  const last = s.notif?.list?.at?.(-1), key = last ? `${last.a}:${last.n}:${last.at}` : '';
  if (nameWas === s.name && achWas !== null && key && key !== achWas) play('ui.ach', { delay: inBattle ? 2.4 : 0.4 });
  lvlWas = s.lvl; nameWas = s.name; achWas = key;
});

// ---------- Binalar: etikete de 3B modele de dokunulsa aynı yerden geçer ----------
// ACT.building bir erişimciyle sarılır; başka bir modül işlevi yeniden tanımlasa da ses yerinde kalır.
{
  let fn = ACT.building;
  const wrapped = (d, b) => { ui(buildingSound(d?.id), 3); const r = fn?.(d, b); try { hooks.npcBina?.(d?.id); } catch { } return r; }; // V51: NPC karşılama repliği (npc-ses.js)
  Object.defineProperty(ACT, 'building', { configurable: true, enumerable: true, get: () => wrapped, set: f => { fn = f; } });
}
// Savaş arayüzünün düğmeleri (hız, oto, çekil, yetenekler) data-a kullanmaz
document.getElementById('battleUI')?.addEventListener('click', e => { if (e.target.closest?.('button')) ui('ui.tap', 0); });

// ---------- Ses çıkmaması gereken anlar ----------
// Yükleme ekranı: intro müziği çalar; ekran kalkınca ana ekran müziğine geçilir
{
  const L = document.getElementById('loading');
  if (L?.parentNode) {
    const mo = new MutationObserver(() => { if (!L.isConnected) { mo.disconnect(); refresh(); } });
    mo.observe(L.parentNode, { childList: true });
  }
}
// Cihazın bildirim izni penceresi: tarayıcıda Notification.requestPermission, Android paketinde LocalNotifications eklentisi
const during = async (reason, fn) => { hold(reason, true); try { return await fn(); } finally { hold(reason, false); } };
try {
  const N = window.Notification;
  if (N && typeof N.requestPermission === 'function') { const orig = N.requestPermission.bind(N); N.requestPermission = (...a) => during('izin', () => orig(...a)); }
  const C = window.Capacitor;
  if (C && typeof C.nativePromise === 'function') { const orig = C.nativePromise.bind(C); C.nativePromise = (plugin, method, ...a) => (method === 'requestPermissions' ? during('izin', () => orig(plugin, method, ...a)) : orig(plugin, method, ...a)); }
} catch { }

// Yasak, başka cihazda açılan oturum ya da eski sürüm ekranı (ui-guvenlik.js): oyun kilitliyken ses çıkmaz
onLock(() => hold('kilit', true));

// ---------- Ortam ve ezgi: bulunulan yere göre ----------
const battleUI = document.getElementById('battleUI'), root = document.documentElement;
let wasBattle = false, prevPlace = '', sceneKey = '', scenePlace = '';
function scene() {
  if (document.getElementById('loading')) return { place: 'loading' };
  if (document.getElementById('fragman')) return { place: 'fragman' }; // 22 Kas: fragmanda tema müziği çalar
  const wx = { phase: phaseNow(), weather: weatherNow() };
  if (battleUI && !battleUI.hidden) { wasBattle = true; return { place: SFX.over ? 'result' : SFX.boss ? 'boss' : 'battle', zemin: globalThis.DD_ZEMIN?.aktif, mod: globalThis.DD_SAVAS?.mod, bolge: globalThis.DD_SAVAS?.bolge, faction: S?.faction, ...wx }; }
  if (ICM_EK && !hud.hidden && S) { wasBattle = false; return { place: 'icm', tur: ICM_EK, faction: S.faction, ust: root.dataset.place === 'carsi' ? 'carsi' : 'hub', ...wx }; } // V51: karaborsa, balık, taht ortamı
  { const it = icmTur(); if (S && ['han', 'ahir', 'ors', 'maden', 'klan'].includes(it)) { wasBattle = false; return { place: 'icm', tur: it, faction: S.faction, ust: root.dataset.place === 'carsi' ? 'carsi' : 'hub', ...wx }; } }
  if (!hud.hidden && S) { wasBattle = false; return { place: document.documentElement.dataset.place === 'carsi' ? 'carsi' : 'hub', faction: S.faction, ...wx }; }
  if (S) return wasBattle ? { place: 'result', ...wx } : null; // geçiş anı (savaş kuruluyor): olduğu gibi kalsın
  return root.dataset.faction ? { place: 'hub', faction: root.dataset.faction, ...wx } : { place: 'title' }; // açılış: dokunulan tarafın havası önizlenir
}
function refresh() {
  const prevBattle = wasBattle;
  const sc = scene();
  if (!sc) return;
  if ((prevPlace === 'result' && sc.place !== 'result') || (prevBattle && !wasBattle)) { stop('bt.victory', 0.35); stop('bt.defeat', 0.35); } // O-12 & B1-02: sonuçtan üsse ya da sıradaki/yeniden savaşa geçerken temiz fade-out
  prevPlace = sc.place;
  // B3 av6: zafer/yenilgi/seviye ezgisi dosyaları (s01–s03) savaş başlarken önden iner; yoksa ilk sonuçta dosya değil sentez yedeği çalıyordu
  if (sc.place === 'battle' || sc.place === 'boss') preloadFiles(SONUC_EZGI);
  setIndoorAudio(sc.place === 'icm'); // V51: iç mekânda ezgi süzgeçten geçer (audio.js)
  const list = sceneLoops(sc), key = list.join(), place = (sc.ust || sc.place) + (sc.faction || ''); // P33: iç mekâna girince ezgi baştan başlamasın (yalnız ortam değişir)
  if (key !== sceneKey || place !== scenePlace) { const moved = !!scenePlace && place !== scenePlace; sceneKey = key; scenePlace = place; setLoops(list, moved); } // yer değişince ezgi baştan
}
SFX.onScene = refresh;
// V51: pencere/diyalog tabanlı yerlerin ortam sesi. Açan eylem sarılır; pencere ya da diyalog kapanınca ortam eski yerine döner.
let ICM_EK = '';
for (const [act, tur] of [['karaborsa', 'karaborsa'], ['balik', 'balik'], ['npcKing', 'taht'], ['otag', 'taht']]) {
  let fn = ACT[act];
  const sar = (...a) => { const r = fn?.(...a); ICM_EK = tur; queueMicrotask(refresh); return r; };
  Object.defineProperty(ACT, act, { configurable: true, enumerable: true, get: () => sar, set: f => { fn = f; } });
}
{ const once = hooks.sfx; hooks.sfx = (kind, a) => { once?.(kind, a); if (ICM_EK && (kind === 'winClose' || kind === 'modalClose')) queueMicrotask(() => { const w = document.getElementById('win'), m = document.getElementById('modal'); if ((!w || w.hidden) && (!m || m.hidden)) { ICM_EK = ''; refresh(); } }); }; }
// V51: küçük tek seferlik ses dosyası (48 ses tek dosyada) bağlam açıldıktan sonra arka planda iner
// 2. tur (PERFORMANS.md): yavaş bağlantıda karakter ekranı ve başkentin görselleriyle yarışmasın diye başkentin gerekleri inince ya da
// başkent açılınca (yukleme-sira.js sonraki) iner.
{ let ok = false; const yukle = () => { if (ok) return; ok = true; sonrakindenSonra(() => setTimeout(() => preloadFiles(['audio/v51/sfx']), 300)); }; for (const ev of ['pointerup', 'touchend', 'keydown', 'click']) window.addEventListener(ev, yukle, { once: true, passive: true });
  // İki aşamalı açılış (main.js, PERFORMANS.md): oyuncu "Oyuna gir"e bu modül yüklenmeden basmış olabilir (bağlamı 1. aşamadaki
  // initAudio açtı). O dokunuş zaten olduysa ses dosyası beklemeden iner (eski akıştaki gibi ilk dokunuştan sonra).
  if (navigator.userActivation?.hasBeenActive) yukle(); }
hooks.sesSahne = refresh; // P33: iç mekân açılıp kapanınca (ic-mekan.js)
{
  const mo = new MutationObserver(refresh);
  mo.observe(hud, { attributes: true, attributeFilter: ['hidden'] });
  if (battleUI) mo.observe(battleUI, { attributes: true, attributeFilter: ['hidden'] });
  mo.observe(root, { attributes: true, attributeFilter: ['data-faction'] });
  onState(() => queueMicrotask(refresh));
  setInterval(refresh, 20000); // günün evresi ve hava değişince
  refresh();
}

// ---------- Menü: hoparlör düğmesi ----------
const SPK = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5h4l5-4.2v13.4l-5-4.2H3z"/>${on ? '<path d="M15 8.6a4.6 4.6 0 0 1 0 6.8M17.6 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' : '<path d="M15.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'}</svg>`;
const sesLabel = () => (isMuted() ? 'Ses kapalı. Açmak için dokun.' : 'Ses açık. Kapatmak için dokun.');
function menuButton() {
  const box = modal.querySelector('.box.menu');
  if (!box || box.querySelector('.sesbtn')) return;
  box.insertAdjacentHTML('afterbegin', `<button class="sesbtn${isMuted() ? ' off' : ''}" data-a="sesToggle" title="${sesLabel()}" aria-label="${sesLabel()}">${SPK(!isMuted())}</button>`);
}
ACT.sesToggle = () => { mute(!isMuted()); if (!isMuted()) play('ui.toggle'); };
onAudio(() => { for (const b of document.querySelectorAll('.sesbtn')) { b.classList.toggle('off', isMuted()); b.title = sesLabel(); b.setAttribute('aria-label', sesLabel()); b.innerHTML = SPK(!isMuted()); } });

// Hata ayıklama ve otomatik denemeler için (kural içermez)
window.DD_AUDIO = { getAudio, scene: () => sceneKey, files: fileStats, state: audioState };
import('./npc-ses.js').catch(() => { }); // V51: NPC replikleri (ses kancaları kurulduktan sonra)
