import { heroBust } from './astra.js';
// 3D savaş sahnesi: shared/battle.js motorunun olaylarını oynatır (animasyon, kamera, savaş arayüzü)
// ve oyuncunun hamlelerini kaydeder. Sonucu hesaplamaz; hamle listesi sunucuya gider, ödülü sunucu belirler.
// Efektler tabloyla sürülür (fx-table.js): olay türü → efekt adı, yeteneğin elementi, vuranın silahı. Çizen taraf fx.js'tir.
import { savasMetni, ipucu } from './yukleme-metin.js'; // P33: GPT yükleme metinleri (savaş öncesi perde)
import { WEAPON_FX as WFX } from '../shared/items.js';
import { A as A11Y } from './a11y.js';
import { THREE, camRig, clock, projectTo, floatText, pick, wait, tween, ease, burst, setHfov, setShift } from './engine3d.js';
import { view } from './orient.js';
import { play as fx, projectile, skyStrike, shockwave, elementImpact, statusHold, vfxOnYukle } from './fx.js';
// C14: savaşa gidilirken (Kapı, VS ekranı) arka plan ve efekt paketlerini önden indir (ui-battle.js çağırır)
export const savasOnYukle = () => { try { arkaOnYukle(); vfxOnYukle(); p26Paket(); } catch { } };
import { EVENT_FX, ELEMENT_FX, ANIM_FX, skillElement, fxElement, fxOfTick } from './fx-table.js';
import { Battle } from '../shared/battle.js';
import { SKILLS, describe, baseActives, skillName } from '../shared/skills.js';
import { POT } from '../shared/mana.js';
import { LOADOUT_ACTIVES } from '../shared/hero.js';
import { potSvg } from './iksir.js';
import { STATUS, HERO_LOOKS, CLASSES } from '../shared/content.js';
import { MOBS } from '../shared/zones.js';
import { world, clearScene, ensureEnv, spawn, setUpdater } from './world.js';
import { svg } from './icons.js';
import { skillIcon } from './skill-icons.js';
import { SFX } from './sfx.js';
import * as KAM from './savas-kamera.js'; // 22 Kas: dinamik savaş kamerası (durum makinesi, sınırlara göre kadraj)
import { pickBg, setProjector, arkaOnYukle, vsArkaUrl } from './savas-arka.js'; // 22 Kas: boyalı savaş arka planları
import { cozum as b2dOf, onYukle as b2dYukle, portre as b2dPortre, r4Savas, r4Spec, r4Bas, r4KahSpec, r4KahSavas, pozHazirla, KOLCU as R4_KOLCU } from './savas-birim2d.js';
import { r4Url, r4Yukle, r4Hazir } from './rev04.js'; // REV04 (K03): yaratık sprite'ları ve VFX katmanları // 23 Kas (C3/C5): boyalı 2B savaş birimleri (yalnız çizim)
import { heroImg, mobImg, hooks } from './ui-core.js';
// P28: Ahır yoldaşı hamlelerinin başlık şeridindeki adı (yoldaş kimliği ya da hamle türü → ad; yalnız gösterim)
const PET_MOVE = { kragmir_ejder: 'Kül Alevi', elentha_sahin: 'Keskin Dalma', shield: 'Koruyucu Siper', strike: 'Keskin Dalma', rally: 'Kükreme', bleed: 'Kanatan Diş', shake: 'Sarsan Hücum' };
import { mobResim, p26Paket, P26_HAM, paket as b2dPaket, HAZIR as B2D_HAZIR, r4Mob } from './yaratik2d.js';
import { charLookFor } from './gorunus.js';
let KP = null; import('./karakter-png.js').then(m => { KP = m; }).catch(() => {}); // boyalı yüz portreleri
// 19 Kas: savaş arayüzü portreleri (sıra şeridi, kahraman çerçevesi) // savaş sesleri: olay türü, silah türü ve elemente göre (kural içermez)

const $ = s => document.querySelector(s);
const overlay = $('#overlay'), battleUI = $('#battleUI');
// 20 Kas: OTO ve hız tercihi cihazda hatırlanır (her savaşta yeniden açmak gerekmesin); hız yine yalnız OTO açıkken ve PvE'de işler
const PREF = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
export const otoPref = () => PREF.get('dd_oto') === '1';
const potPref = () => PREF.get('dd_autopot') !== '0'; // Oto İksir: varsayılan açık; kapalıyken OTO iksir içmez (tasarruf)
const ui = { auto: false, speed: [2, 3].includes(+PREF.get('dd_speed')) ? +PREF.get('dd_speed') : (A11Y.speed || 1), choose: null, selected: null, active: null, onExit: null, legal: [] };
let onTap = null;
// Bu savaşta oyuncunun yaptıkları (öğretici okur: ui-kalicilik.js 'bar' adımı) · auto: OTO açık mı
export const BT = { sk: false, pot: false, auto: false, on: false, low: false }; // low: öğretici iksir kilidi şu an etkin (can/mana düşük)
// Öğretici kilidi (ui-kalicilik.js doldurur): 'bar' adımında iksir içilene dek saldırı, OTO ve çıkış kapalı
export const TUTLOCK = { pot: () => false, say: null, hold: () => false }; // hold: öğretici savaşında OTO kapalı başlar, oto-tip çıkmaz (23 Kas K2)
// OTO 10. seviyede açılır (19 Kas): ok() ui-kalicilik.js'te seviyeye bağlanır. İlk 3 savaşta OTO düğmesi hatırlatılır.
export const OTO = { lvl: 1, ok: () => true }; // 22 Kas (kullanıcı): OTO her seviyede açık
const OTO_HINT = 'dd_oto_hint';
function otoHint() {
  let n = 0; try { n = +localStorage.getItem(OTO_HINT) || 0; } catch { }
  if (!OTO.ok() || n >= 3 || TUTLOCK.pot() || TUTLOCK.hold()) return;
  try { localStorage.setItem(OTO_HINT, String(n + 1)); } catch { }
  document.querySelector('.oto-tip')?.remove();
  const t = document.createElement('div'); t.className = 'oto-tip';
  t.innerHTML = ui.auto ? '<b>Otomatik savaş açık.</b> Kapatmak için Otomatik düğmesine dokun.' : 'Savaşı otomatiğe almak için <b>Otomatik</b> düğmesine dokun.';
  // P33 (Gemini N5-01): ipucu 3 sn sonra kendiliğinden, dokununca hemen kapanır (önce 7 sn düğmelerin önünde kalıyordu)
  const kapa = () => { t.remove(); $('#bauto')?.classList.remove('tut-pulse'); };
  t.addEventListener('pointerdown', kapa, { once: true });
  battleUI.appendChild(t); $('#bauto').classList.add('tut-pulse');
  setTimeout(kapa, 3000);
}
let curHero = null;
// B10: öğretici iksir adımı yalnız anlamlı durumda kilitler: kahramanın canı %60'ın ya da manası %30'un altına inince. Tam canda iksir içirtilmez.
export const POT_OGRET = { hp: 0.6, mp: 0.3 };
const potLow = u => u.hp / u.maxHp < POT_OGRET.hp || (u.maxMp > 0 && u.mp / u.maxMp < POT_OGRET.mp);
const potLock = () => { const u = curHero; return (BT.low = !!u && TUTLOCK.pot() && ((u.potHp | 0) + (u.potMp | 0)) > 0 && potLow(u)); };
const lockMsg = () => { const w = $('#bwho'); if (w) w.innerHTML = '<b style="color:#ffd36a">Önce bir iksir iç!</b> · <span>Sağdaki Can ya da Mana iksirine dokun.</span>'; $('#skills .ypots')?.classList.add('tut-pulse'); };

// 20 Kas (Kül, oynanışta): Tarikat düşmanı (birim `cult`) sahadayken savaş sahnesinin rengi solar (css .kul, v21 §16)
let openFinish = null;
const ashScene = on => document.getElementById('stage')?.classList.toggle('kul', !!on);
export function hideBattleUI() { openFinish?.(); openFinish = null; KAM.end(); ashScene(false); document.getElementById('bdwbar')?.remove(); battleUI.hidden = true; overlay.innerHTML = ''; onTap = null; ui.choose = null; ui.pickSkill = null; ui.primary = null; prim(false); BT.on = false; }

// Motor birimi → 3D görünüm. Kahraman birimleri tarafını (faction) ve silah modelini (wm) kendi taşır;
// böylece meydandaki rakip parti de doğru görünür.
// Görünüm tonu (roster.js: kahramanın v alanı): iskeletli model sınıf başına tektir; aynı sınıftan ikinci kahraman renk
// tonuyla ayrışır. 0 = sınıfın özgün renkleri. Prosedürel modelde zırh, pelerin ve süs renkleri tona doğru karıştırılır;
// iskeletli modelde doku, tonun açık hâliyle çarpılır (skinned.js: model.tint).
export const HERO_TINTS = [null, 0x2f6fe0, 0x2f9a48, 0x8a48c8, 0xd9a520, 0x2a2a34];
export const tintOf = v => HERO_TINTS[v] || null;
const mixHex = (c, t, k) => { let out = 0; for (const sh of [16, 8, 0]) out |= Math.round(((c >> sh) & 255) * (1 - k) + ((t >> sh) & 255) * k) << sh; return out; };
// Irk paleti: Elentha cilalı gümüş + gök mavisi + altın; Kragmir karartılmış demir + al + altın
const RACE_PAL = { sancak: { armor: [0xc9d3e0, 0.4], cape: [0x2f62b8, 0.45], accent: [0x4f9ae8, 0.6], trim: [0xe0b84c, 0.5] }, ocak: { armor: [0x2c2624, 0.5], cape: [0x8a1a14, 0.5], accent: [0xc2321e, 0.6], trim: [0xd4a93a, 0.5] } };
function racial(L, f) { const P = RACE_PAL[f]; if (P) for (const k in P) if (L[k] !== undefined) L[k] = mixHex(L[k], P[k][0], P[k][1]); return L; }
function tinted(L, t) { for (const [k, w] of [['armor', 0.62], ['cape', 0.7], ['trim', 0.3], ['accent', 0.4]]) if (L[k] !== undefined) L[k] = mixHex(L[k], t, w); return L; }
export function unitLook(u) {
  if (u.cls) {
    const w = u.wm || {}, C = CLASSES[u.cls], t = tintOf(u.v);
    return { look: (L => (t ? tinted(L, t) : L))(racial({ ...HERO_LOOKS[u.faction || 'ocak'][u.cls] }, u.faction || 'ocak')), model: { faction: u.faction || 'ocak', ...(t ? { tint: mixHex(t, 0xffffff, 0.35) } : {}), weapon: w.weapon, shield: w.shield, ...(w.off ? { off: w.off } : {}), robe: C.armor === 'robe' || C.armor === 'chain', armorType: C.armor === 'leather' ? 'leather' : undefined, pauldrons: u.cls === 'priest', plus: w.plus || 0, fx: w.fx || null, ...(w.glb ? { glb: w.glb } : {}), ...(w.sglb ? { sglb: w.sglb } : {}), g: w.g || 0, ap: w.ap || 0, ag: w.ag || 0, hero: true, cape: u.cape || null }, tid: u.cls }; // cape: klan pelerini (yoksa kahraman pelerinsizdir)
  }
  const L = { ...MOBS[u.mob].look };
  if (u.elite) L.scale = (L.scale || 1) * 1.2;
  return { look: L, model: {}, mid: u.mob };
}

// 22 Kas (GPT kamera paketi): sabit CAM konumu kaldırıldı; kadrajı savas-kamera.js birimlerin sınırlarından hesaplar
// (eski: 13.125, 5.2, 0 → 0, 1.2, 0). Geri almak için bu commit'in öncesine bakın.
// Dizilişler (birim sayısı → [x, z] sıra sırasıyla; sıra 0 = oyuncunun kahramanı, önde). Düşman tarafı z'nin aynası.
const FORM = {
  1: [[2.18, 3.23]],
  2: [[2.63, 3.08], [0.29, 5.64]],
  3: [[2.70, 2.98], [1.07, 5.45], [-0.38, 2.21]],
  4: [[2.76, 3.04], [1.34, 5.51], [0.29, 2.09], [-1.53, 4.84]],
  5: [[2.83, 2.93], [1.59, 5.38], [0.89, 1.88], [-0.74, 4.66], [-3.10, 3.11]],
}; // 22 Kas: yandan 3/4 (parti solda, düşman sağda)
// O-5/O-6/O-10: yalnız çizim/konum sabitleri (mekanik, hasar, sıra ve süre değişmez)
export const DD_SAVAS_GORUNUM = {
  birimOlcek: 1.62, // B3 T9 (B): kahraman biraz küçük, yaratık biraz büyük (iki taraflı karşılaşma; yalnız çizim)
  mobOlcek: 2.12,
  bossOlcek: 1.15,
  bossX: -1.40,
  bossZ: 12.0,
  formYay: 1.24,
};
if (typeof window !== 'undefined') window.DD_SAVAS_GORUNUM = DD_SAVAS_GORUNUM;
// O-5: boss dalgasında yardımcı yaratıklar bossun ön-solunda kademelenir (boss ile örtüşmez)
const BOSS_ESCORT = {
  1: [[2.85, 1.75]],
  2: [[3.12, 0.82], [0.20, 5.68]],
};
// Bir savaşın tüm birlikleri aynı saydam zemini paylaşır. Renk ve parlaklık sıraya bağlıdır.
let seal;
function unitSeal() {
  if (seal) return seal;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 384;
  const c = tile.getContext('2d');
  c.translate(192,192);
  c.strokeStyle = c.fillStyle = '#fff';
  c.shadowColor = '#fff';
  c.shadowBlur = 6;
  for (const [radius,width] of [[134,2],[147,5],[158,2]]) {
    c.lineWidth = width;
    c.beginPath(); c.arc(0,0,radius,0,Math.PI*2); c.stroke();
  }
  c.shadowBlur = 2;
  for (let i=0;i<48;i++) {
    c.rotate(Math.PI/24);
    if (i%6) { c.fillRect(-1,138,2,i%3 ? 5 : 17); continue; }
    c.beginPath(); c.moveTo(0,118); c.lineTo(13,147); c.lineTo(0,179); c.lineTo(-13,147);
    c.closePath(); c.lineWidth=4; c.stroke(); c.fillRect(-4,143,8,8);
  }
  seal = new THREE.CanvasTexture(tile);
  return seal;
}

// Yerleşim ve kamera öngörüsü aynı görsel koordinatları kullanır.
function defaultSpot(u, n, idx = u.slot, hasBoss = false) {
  const big = u.boss && u.side !== 'A', mon = !!u.mon;
  const EF = hasBoss && !big && u.side !== 'A' ? BOSS_ESCORT[n] : null;
  const F = EF || FORM[n], i = Math.min(Math.max(0, idx | 0), n - 1), kz = Math.min(1, (view.w / view.h / 2.17) ** 1.4); // B3 T8 (G2, yalnız görünüm): dar ekranda (667×375) iki taraf merkeze daha yakın → düşman kenardan taşmaz
  // Çiftli dalgada uzaktaki yaratığı iç hatta al. İki hedef de ayrı seçilebilir.
  if (!hasBoss && !big && !mon && u.side === 'B' && u.mob && n === 2)
    return i ? { x: -0.48, z: -1.92 * kz } : { x: 2.44, z: -5.45 * kz };
  // Üçlü grupta iç ve dış hattı ayır. Ortadaki yaratık bir adım geride.
  // Kamera öngörüsü, dokunma hedefi ve çizim aynı noktalardan beslenir.
  if (!hasBoss && !big && !mon && u.side === 'B' && u.mob && n === 3) {
    const depth = [1.9, -1.65, .55][i];
    const lateral = (1.22 + 3.2 * i) * Math.max(.77, kz) * (1 - depth / 16);
    const c = Math.cos(KAM.VIEW.yaw), s = Math.sin(KAM.VIEW.yaw);
    return { x: depth * c + lateral * s, z: depth * s - lateral * c };
  }
  const yay = !EF && n > 1 ? DD_SAVAS_GORUNUM.formYay : 1;
  const bx = F ? F[0][0] + (F[i][0] - F[0][0]) * yay : ((n - 1) / 2 - i) * 1.4 * yay;
  const bz = F ? (F[0][1] + (F[i][1] - F[0][1]) * yay) * (hasBoss && !EF && !big && u.side !== 'A' ? 0.78 : 1) : 3.4;
  const x = mon ? -4.6 : big ? DD_SAVAS_GORUNUM.bossX : bx;
  const z = mon ? 0 : (u.side === 'A' ? 1 : -1) * (big ? DD_SAVAS_GORUNUM.bossZ : bz) * kz;
  return { x, z };
}
// Kristal Nöbeti: her sıraya kameranın yatay ekseninde ayrı bir yer ver.
// Ön ve arka hatlar merkezdeki kristalin iki yanında yelpaze biçiminde durur.
function watchSpot(u, n, idx = u.slot, hasBoss = false) {
  if (u.mon) return { x: -4.6 * Math.cos(KAM.VIEW.yaw), z: -4.6 * Math.sin(KAM.VIEW.yaw) };
  if (u.boss || hasBoss) return defaultSpot(u, n, idx, hasBoss);
  const i = Math.max(0, Math.min(n - 1, idx | 0));
  const side = u.side === 'A' ? 1 : -1;
  const pitch = Math.min(1.08, Math.max(.82, view.w / view.h / 1.86));
  const step = n > 1 ? Math.min(3.2, 7.75 / (n - 1)) : 0;
  const depth = (i % 2 ? -1.7 : 1.25) - i * .29;
  // Arkadaki sıra perspektifte merkeze doğru daralır. Yanal aralığı derinlikle birlikte aç.
  const lateral = side * (2.95 + i * step) * pitch * (1 - depth / 16);
  const c = Math.cos(KAM.VIEW.yaw), s = Math.sin(KAM.VIEW.yaw);
  return { x: depth * c - lateral * s, z: depth * s + lateral * c };
}
const SCALE_HERO = 1.3, SCALE_MOB = 1.15; // savaşta kahramanlar %30, canavarlar %15 büyük (kullanıcı 19 Kas); DD_SAVAS_GORUNUM.birimOlcek ile çarpılır
function slowmo(realSec) { clock.scale = ui.speed * 0.25; setTimeout(() => { clock.scale = ui.speed; }, realSec * 1000); }
// P26 (N1): boss evre parlaması beyaz değil koyu kızıl (p26-savas.css .flash.p26-faz); tam ekran beyaz kare görünmez
function flashScreen() { const f = document.createElement('div'); f.className = 'flash p26-faz'; document.body.appendChild(f); setTimeout(() => f.remove(), 450); }

// ---- P26 (O5): boyalı VFX katmanı ----
// Dört olayda (silah vuruşu, ateş/büyü patlaması, kalkan/güçlendirme, kritik) figürün göğsünde DOM resmi; mevcut 3B efektlerin
// ÜSTÜNE biner (yerini almaz: şerit/parçacık izi ve ışık kalır). mix-blend-mode: screen; ~420 ms ölçek+solma (p26-savas.css).
// Hareketi azalt (html.motion-less, prefers-reduced-motion) ve "parlamaları kapat" (html.a-nofl): ölçeksiz kısa solma.
const VFX26 = { kilic: 'vfx_kilic', alev: 'vfx_alev', kalkan: 'vfx_kalkan', kritik: 'vfx_kritik' };
const VFX26_URL = {}, v26a = new THREE.Vector3(), v26b = new THREE.Vector3();
/** Boyalı VFX'i bir savaş figürünün üstünde oynatır. tur: kilic|alev|kalkan|kritik · c: Birim2D/Character · boy: ölçek çarpanı */
export function vfx26(tur, c, boy = 1) {
  const H = P26_HAM; if (!H) { p26Paket(); return; }
  const k = VFX26[tur], b = k && H[k]; if (!b || !c?.chestTo || c.dead) return;
  const g = projectTo(c.chestTo(v26a)), gx = g.x, gy = g.y; if (g.behind) return;
  const t = projectTo(c.headTo(v26b)), ty = t.y, a = projectTo(c.pos);
  const fig = Math.max(40, a.y - ty); // figürün ekrandaki boyu
  const px = Math.round(Math.max(110, Math.min(view.h * 0.7, fig * (tur === 'kalkan' ? 1.3 : tur === 'kilic' ? 1.15 : 1.05))) * boy);
  const el = document.createElement('img');
  el.className = 'p26vfx p26vfx-' + tur; el.alt = ''; el.draggable = false;
  el.src = VFX26_URL[k] ||= 'data:image/webp;base64,' + b;
  el.style.cssText = `left:${Math.round(gx - px / 2)}px;top:${Math.round((tur === 'kalkan' ? (gy + ty) / 2 : gy) - px / 2)}px;width:${px}px;height:${px}px;--r:${Math.round((Math.random() - 0.5) * (tur === 'kilic' ? 50 : 30)) + (tur === 'kilic' ? -25 : 0)}deg`;
  overlay.appendChild(el);
  setTimeout(() => el.remove(), 700);
}
// ---- REV04 (K03): boyalı VFX katmanları (img/r4/vfx.bin, anahtar `vfx:<ad>`) ----
// vfx26 ile aynı DOM katmanı ve aynı olaylar; paket hazırsa P26 resminin YERİNE oynar (mevcut 3B şerit/parçacık/ışık kalır), değilse
// false döner ve çağıran eski vfx26'ya düşer. Yalnız sunum: olay sırası, bekleme ve sonuç değişmez.
// ank: gogus (göğüste ölçek+solma) · sar (figürü saran kubbe) · ayak (zemine oturan, alt kenarı ayakta) · yukari (ayaktan yükselen
// sütun/şimşek) · halka (ayak hizasında yatık halka). cevir: yatay ayna (vuran düşman tarafındaysa yay/ok yönü).
const r4a = new THREE.Vector3(), r4b = new THREE.Vector3();
export function vfxR4(ad, c, { ank = 'gogus', boy = 1, cevir = false } = {}) {
  const u = r4Url('vfx:' + ad); if (!u || !c?.chestTo) return false;
  const g = projectTo(c.chestTo(r4a)), gx = g.x, gy = g.y; if (g.behind) return true;
  const ty = projectTo(c.headTo(r4b)).y, a = projectTo(c.pos), ax = a.x, ay = a.y;
  const fig = Math.max(40, ay - ty), K = { gogus: 1.15, sar: 1.5, ayak: 1.3, yukari: 1.75, halka: 1.35 }[ank] || 1.15;
  const px = Math.round(Math.max(96, Math.min(view.h * 0.8, fig * K)) * boy);
  const x = ank === 'gogus' || ank === 'sar' ? gx : ax;
  const y = ank === 'gogus' ? gy - px / 2 : ank === 'sar' ? (gy + ty) / 2 - px * 0.52 : ank === 'halka' ? ay - px * 0.56 : ank === 'ayak' ? ay - px * 0.84 : ay - px * 0.95;
  const el = document.createElement('img');
  el.className = 'p26vfx r4vfx r4vfx-' + ank + (cevir ? ' r4vfx-c' : ''); el.alt = ''; el.draggable = false; el.src = u;
  el.style.cssText = `left:${Math.round(x - px / 2)}px;top:${Math.round(y)}px;width:${px}px;height:${px}px`;
  overlay.appendChild(el);
  setTimeout(() => el.remove(), 900);
  return true;
}
const R4_SAVUN = new Set(['guard', 'taunt', 'defUp', 'armorUp', 'ward', 'resUp']), R4_KESKI = new Set(['sword', 'axe', 'scythe', 'greatsword', 'spear', 'halberd']);
/** Durum etkisi → REV04 VFX. İyi: kalkan → kubbe, savunma/himaye → muhafız halkası, diğer güçlendirme → altın ışıltı; kötü: zehir →
 *  zehir bulutu, donma → buz, yanık → alev, diğerleri → lanet halkası. Paket yoksa false. */
function vfxR4Durum(s, c) {
  if (STATUS[s]?.good) return s === 'shield' ? vfxR4('10_arcane_shield_dome', c, { ank: 'sar' }) : R4_SAVUN.has(s) ? vfxR4('guard_ward_ring', c, { ank: 'halka' }) : vfxR4('15_levelup_radiance', c, { ank: 'yukari', boy: 0.8 });
  return s === 'poison' ? vfxR4('08_poison_cloud', c, { ank: 'ayak' }) : s === 'freeze' ? vfxR4('06_frost_shatter', c) : s === 'burn' ? vfxR4('05_fire_burst', c, { boy: 0.8 }) : vfxR4('12_shadow_curse_ring', c, { ank: 'halka' });
}

// Vuruşun VFX türü: kritik > ateş/efsun/gölge büyüsü > silah (buz ve yıldırımın kendi şeritleri kalır)
const vfx26Tur = (crit, el) => crit ? 'kritik' : ['fire', 'arcane', 'dark'].includes(el) ? 'alev' : !el || el === 'phys' ? 'kilic' : '';

// ---- P26 (N2): düşman can çubukları ayrık dursun ----
// Her karede çubukların hedef yeri (başın üstü) hesaplanır; öndeki (ekranda daha aşağıdaki) birim yerinde kalır, arkadakiler
// üst üste biniyorsa çubuk yüksekliği kadar yukarı kaydırılır. Sonuç: her çubuk ayrık bir yerde, aynı sıra her karede.
let engel = null, engelN = 0, ustEngel = []; // boss can çubuğu (#bboss) dikdörtgeni: kahraman çubuğu onun altına iner
// B3 T8 (G2): HUD sayıları binlik ayırıcılı (dile göre: TR 3.866 · EN 3,866)
const sayiB = n => n.toLocaleString(document.documentElement.lang === 'en' ? 'en-US' : 'tr-TR');
function hudAyir(list) {
  list.sort((p, q) => Number(!!q.unit.mon) - Number(!!p.unit.mon) || q.py - p.py);
  const yer = [];
  if (++engelN % 30 === 1 || list.some(a => a.hudView !== view.w || a.hudHeight !== view.h)) { const b = document.getElementById('bboss'), r = b && !b.hidden && Math.abs(innerWidth - view.w) < 2 ? b.getBoundingClientRect() : null; engel = r && r.width ? r : null;
    // B3 T8 (G2, yalnız görünüm): üst HUD panelleri (oyuncu çerçevesi, hedef çerçevesi, dalga bandı, çıkış) dünya üstü çubuklar için ek engel → baş üstü rozet/can çubuğu panelin altına iner
    ustEngel = Math.abs(innerWidth - view.w) < 2 ? ['ystat', 'btgt', 'bwave', 'bctl', 'bdwbar'].map(id => document.getElementById(id)).filter(e => e && !e.hidden && e.offsetParent !== null).map(e => e.getBoundingClientRect()).filter(r => r.width && r.top < innerHeight * 0.3) : []; }
  const cak = (px, hw, y, hh, b) => Math.abs(b.px - px) < (b.hw + hw) / 2 + 4 && y > b.y - b.hh - 7 && y - hh < b.y + 7;
  const eng = (px, hw, y, hh) => engel && Math.abs(px - (engel.left + engel.right) / 2) < engel.width / 2 + hw / 2 && y - hh < engel.bottom + 2 && y > engel.top - 2;
  for (const a of list) {
    if (!a.hw || a.hudView !== view.w || a.hudHeight !== view.h || ++a.hudOlc % 90 === 0) { a.hudView = view.w; a.hudHeight = view.h; a.hw = a.hud.offsetWidth || 90; a.hh = a.hud.offsetHeight || 20; a.hudOlc = a.hudOlc || 1; } // ölçü ara sıra (yerleşim zorlamasın)
    // Çarpışmayı ekranda çizilecek merkezle hesapla. Yaklaşma sırasında
    // rakibin rozeti diğer savaşçının yüzüne denk gelirse dış kenara kaydır.
    const edge = a.hw / 2 + 4;
    a.px = Math.max(edge, Math.min(view.w - edge, a.px));
    let y = a.py;
    for (let n = 0; n < 8; n++) {
      // P33 (Gemini N5-01): komşu can çubukları arasında en az 7 px dikey boşluk (önce 2–3 px idi)
      const c = yer.find(b => cak(a.px, a.hw, y, a.hh, b));
      if (!c) break;
      y = c.y - c.hh - 8;
    }
    y = Math.max(a.hh + 4, y);
    if (eng(a.px, a.hw, y, a.hh)) y = engel.bottom + a.hh + 4;
    for (const r of ustEngel) if (Math.abs(a.px - (r.left + r.right) / 2) < r.width / 2 + a.hw / 2 && y - a.hh < r.bottom + 3) y = r.bottom + a.hh + 4;
    // Başlık kuşağının altına itilen gösterge önceki satırla yeniden kesişebilir.
    for (let n = 0; n < yer.length; n++) {
      const c = yer.find(b => cak(a.px, a.hw, y, a.hh, b));
      if (!c) break;
      y = c.y + a.hh + 8;
    }
    if (!a.unit.mon && list.length <= 6) {
      const coveredHead = (x, bottom) => list.find(b =>
        bottom > b.py + 5 && bottom - a.hh < b.py + view.h * .16 &&
        Math.abs(b.headX - x) < edge + view.h * .044);
      const blocker = coveredHead(a.px, y);
      if (blocker) {
        const dir = a.unit.side === 'A' ? -1 : 1;
        const step = edge + view.h * .044 + 1;
        for (const pos of [blocker.headX + dir * step, blocker.headX - dir * step, a.px + dir * step, a.px - dir * step]) {
          const x = Math.round(pos);
          if (Math.abs(x - a.px) > a.hw * 1.35) continue;
          if (x < edge || x > view.w - edge) continue;
          const bottom = Math.max(a.hh + 4, a.py);
          if (coveredHead(x, bottom) || eng(x, a.hw, bottom, a.hh)) continue;
          if (ustEngel.some(r => x + edge > r.left && x - edge < r.right && bottom - a.hh < r.bottom + 3)) continue;
          if (yer.some(b => cak(x, a.hw, bottom, a.hh, b))) continue;
          a.px = x; y = bottom; break;
        }
      }
    }
    a.y = y; yer.push(a);
  }
}

// ---- P26 (N1): savaş girişi koyu perde + ön-yükleme ----
// Savaş kurulmadan önce koyu perde iner; birimlerin çizim paketleri, boss çizimleri (decode) ve P26 paketi hazırlanır
// (en çok 2,5 sn). Sahne ilk kareleri çizince perde yumuşakça kalkar: giriş boyunca beyaz/boş kare görünmez.
/** Savaş öncesi koyu perdeyi indirir ve görselleri ön-yükler. units: motor birimleri (parti + dalgalar). */
export async function savasHazirla(units = [], args = null, env = '', halk = '') {
  let pr = document.getElementById('p26perde');
  if (!pr) { pr = document.createElement('div'); pr.id = 'p26perde'; pr.setAttribute('role', 'status'); document.body.appendChild(pr); }
  pr.className = 'on';
  // P33 (GPT yükleme metinleri): perde bu yükleme boyunca zaten iner; bölge/zindan metni ve ipucu yalnız o sürece görünür (ek bekleme yok)
  const m = savasMetni(args), ip = ipucu(), mode = args?.mode || 'stage';
  const vadi = mode === 'worm' || args?.tut || (mode === 'stage' && String(args?.stage).startsWith('1-'));
  const ad = m?.ad || (mode === 'worm' ? 'Dev Solucan' : 'Savaş');
  pr.innerHTML = `<div class="passage"><b>${escH(ad)} <span>yükleniyor…</span></b>
    <div class="passage-meter" role="progressbar" aria-label="${escH(ad)}" aria-valuemin="0" aria-valuemax="4" aria-valuenow="1">
     <i></i><strong>%25</strong><span>Çizimler hazırlanıyor</span>
    </div>${ip ? `<small>${escH(ip)}</small>` : ''}</div>`;
  const meter = pr.querySelector('.passage-meter');
  if (m?.metin) meter.title = m.metin;
  // İsteğe bağlı manzara için bekleme ekleme. Eski bir istek sonraki perdeyi değiştiremez.
  const zemin = vadi ? r4Hazir('vahran:vadi') : vsArkaUrl(pickBg(env, 0, mode, halk));
  zemin.then(async src => {
    if (!src || !meter.isConnected) return;
    const img = new Image(); img.alt = ''; img.className = 'passage-view'; img.src = src;
    await img.decode();
    if (meter.isConnected && pr.classList.contains('on')) pr.prepend(img);
  }).catch(() => {});
  savasOnYukle();
  const decode = b64 => { if (!b64) return null; const im = new Image(); im.src = 'data:image/webp;base64,' + b64; return im.decode().catch(() => {}); };
  // REV04 (K03): sahadaki (bütün dalgalar) yaratıkların sprite paketi ve VFX paketi perde altında beklenir (en çok 6 sn); hepsi hazırsa
  // savaş yeni sprite'larla, biri bile gelmediyse tümüyle eski çizimle kurulur (runBattle r4Savas). Hazırsa eski yaratık paketi indirilmez.
  const r4ok = await savasR4Hazirla(units);
  perdeAdim(meter, 2, 'Karakterler hazırlanıyor');
  const r4kah = r4KahSavas(units.map(u => u && u.cls ? b2dOf(u) : null)); // REV04 kahraman: hazırsa o kahramanların eski poz paketi indirilmez
  const isler = [p26Paket()];
  for (const u of units) {
    const s = b2dOf(u); if (!s) continue;
    if (r4ok && !s.hero) continue;
    if (r4kah && s.hero && R4_KOLCU[s.kim]) continue;
    isler.push(b2dPaket(s.ad, s.anahtar).catch(() => null).then(() => (B2D_HAZIR[s.ad]?.[s.anahtar] || !s.yedek) ? null : b2dPaket(s.ad, s.yedek).catch(() => null)).then(() => { const P = B2D_HAZIR[s.ad], d = P?.[s.anahtar] || (s.yedek && P?.[s.yedek]); return u.boss || s.hero ? decode(d?.bekleme) : null; })); // anahtar yoksa (ör. Yashka'nın bekleyen özel çizimi) yedek çizimin paketi istenir
  }
  await Promise.race([Promise.all(isler), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  perdeAdim(meter, 3, 'Sahne hazırlanıyor');
}
/** REV04 yaratık sprite paketlerini (ve VFX paketini) indirip sahadaki sprite'ları çözer; savaşın tamamı REV04 ile kurulabilecekse true.
 *  Paket zaten bellekteyse beklemez. Kapalı/geri alınmış/eksikse false (eski yol). */
export async function savasR4Hazirla(units = []) {
  const ids = [...new Set(units.filter(u => u && !u.cls && !u.mon).map(u => r4Mob(u.mob)).filter(Boolean))];
  // REV04 kahraman: sahadaki kahramanların tam boyu (img/r4/kahraman.bin; çoğunlukla karakter ekranından bellekte)
  const oyuncular = units.filter(u => u && u.cls && !u.mon).map(u => b2dOf(u)).filter(s => s?.hero && R4_KOLCU[s.kim]);
  const kah = [...new Set(oyuncular.map(s => s.konuk || 'kahraman:' + s.kim))];
  if (!ids.length && !kah.length) return false;
  const coz = url => { if (!url) return null; const im = new Image(); im.src = url; return im.decode().catch(() => {}); };
  const is = Promise.all([ids.length ? r4Yukle('vfx') : null, ...ids.map(k => r4Hazir(k).then(coz)), ...kah.map(k => r4Hazir(k).then(url => {
    if (url && k.startsWith('kahraman:')) pozHazirla(k.slice('kahraman:'.length));
    return coz(url);
  }))]);
  await Promise.race([is, new Promise(r => setTimeout(r, 6000))]).catch(() => {});
  return r4Savas(units);
}
// Dört adım: savaş verisi, REV04 hazırlığı, yerel kaynak hazırlığı, çizilen sahne.
function perdeAdim(meter, n, label) {
  if (!meter?.isConnected) return;
  meter.setAttribute('aria-valuenow', n);
  meter.querySelector('strong').textContent = '%' + (n * 25);
  meter.querySelector('span').textContent = label;
}
/** Perdeyi kaldırır (sahne ilk kareleri çizdikten sonra). */
export function perdeKaldir() {
  const pr = document.getElementById('p26perde'); if (!pr) return;
  const meter = pr.querySelector('.passage-meter');
  let bitti = false;
  const kaldir = () => { if (bitti || !meter?.isConnected) return; bitti = true; pr.className = 'off'; setTimeout(() => { if (pr.className === 'off') pr.remove(); }, 500); };
  requestAnimationFrame(() => requestAnimationFrame(() => {
    perdeAdim(meter, 4, 'Hazır');
    setTimeout(kaldir, 120);
  }));
  setTimeout(kaldir, 4000); // güvenlik: kare gelmese de perde takılı kalmaz
}
function showBanner(text, small, side = 'A') {
  const b = document.createElement('div');
  b.className = 'banner ' + side;
  b.innerHTML = `<small></small><b></b>`;
  b.firstChild.textContent = small; b.lastChild.textContent = text;
  overlay.appendChild(b);
  setTimeout(() => b.remove(), 1500);
}

// 19 Kas: açılış ve bitiş kartları (sinematik; yalnızca sunum)
const escH = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function openCard(title, waves) {
  openFinish?.();
  overlay.querySelectorAll('.bopen').forEach(el => el.remove());
  const ms = Math.round(2100 / Math.max(1, ui.speed));
  const b = document.createElement('div'); b.className = 'bopen';
  b.style.animationDuration = ms + 'ms';
  b.innerHTML = `<i class="l"></i><small>${waves > 1 ? `${waves} dalga` : 'Tek dalga'}</small><b>${escH(title)}</b><em>Savaş başlıyor</em><i class="r"></i>`;
  b.querySelectorAll('i').forEach(el => { el.style.animationDuration = ms + 'ms'; });
  overlay.appendChild(b);
  return new Promise(res => {
    let done = false;
    const finish = () => { if (done) return; done = true; clearTimeout(tid); b.remove(); if (openFinish === finish) openFinish = null; res(); };
    openFinish = finish;
    const tid = setTimeout(finish, ms);
  });
}
function endCard(won, draw = false) {
  const b = document.createElement('div'); b.className = 'bend ' + (draw ? 'draw' : won ? 'win' : 'lose');
  b.innerHTML = `<span class="rays"></span><b>${draw ? 'Beraberlik' : won ? 'Zafer' : 'Yenilgi'}</b><small>${draw ? 'Tur sınırında kazanan yok' : won ? 'Düşman dize geldi' : 'Geri çekil, güçlen, yeniden dene'}</small>`;
  overlay.appendChild(b); setTimeout(() => b.remove(), 2600);
}
// Boss ad kartı: alttan kayan büyük ad, unvan, seviye ve zayıflık (yalnızca sunum)
const EL_NAME = { fire: 'Ateş', ice: 'Buz', bolt: 'Yıldırım' };
function bossCard(u) {
  openFinish?.();
  overlay.querySelectorAll('.bopen').forEach(el => el.remove());
  const M = MOBS[u.mob], b = document.createElement('div');
  b.className = 'bosscard';
  b.innerHTML = `<i></i><small></small><b></b><em></em>`;
  b.children[1].textContent = M?.title || 'Boss';
  b.children[2].textContent = u.name;
  b.children[3].textContent = `Sv. ${u.lvl || '?'}${u.weak ? ` · Zayıflığı: ${EL_NAME[u.weak] || u.weak}` : ''}${u.phases?.length ? ` · ${u.phases.length + 1} evre` : ''}`;
  overlay.appendChild(b);
  setTimeout(() => b.classList.add('out'), 2300);
  setTimeout(() => b.remove(), 2900);
}

// setup: { party, waves, seed, enrageTurn, turnCap, restoreOnWave, lead } · timer: hamle süresi (sn, 0 = sınırsız)
// onDone(kazandı, hamleler) · onExit: oyuncu çekilirse
// coop (ortak savaş, coop.js): { me: oyuncu kimliği, getAct(i) → i. hamle (sunucudan, gelene dek bekler), putAct(i, c) → kabul edildi mi }
// Başka oyuncunun biriminin sırasında hamle sunucudan beklenir; kendi biriminde seçilen hamle sunucuya gönderilir (reddedilirse sunucununki alınır).
export function runBattle({ setup, env, title, groveLesson = false, auto = false, timer = 0, onDone, onExit, coop = null, fast = true, mode = '', faction = '', step = null }) { // step(i, c) → nonce: sunucu otoriteli hamle kaydı (v91 kör tohum) // 23 Kas: arka plan kuralı için mod/halk
  globalThis.DD_SAVAS = { mod: mode || 'stage', bolge: (mode || 'stage') === 'stage' ? (globalThis.DD_SAVAS_BOLGE || 0) : 0 }; // V51: savaş müziği seçimi (ui-ses.js okur; yalnız ses)
  document.getElementById('bdwbar')?.remove();
  ui.fast = fast && !coop; // 2x/3x yalnız PvE ve tek oyunculu savaşta (ortak savaş ve PvP'de 1x)
  clearScene();
  const token = world.token;
  setHfov(42); // ana üs geniş açıyla bakar; savaş kendi açısına döner
  setShift(0, 0); // 22 Kas: kadraj savas-kamera.js ile
  ensureEnv(env, 'foto:' + pickBg(env, setup.seed, mode, faction)); // 22 Kas (kullanıcı): eski çizilmiş savaş alanı yerine boyalı resim
  const battle = new Battle(setup);
  // REV04 (K03) savaş kararı: bütün dalgalardaki yaratıkların yeni sprite'ı hazırsa savaş yeni sprite'larla, değilse TÜMÜYLE eski çizimle oynar
  const tumBirim = [...battle.units, ...(setup.waves || []).flat()], R4S = r4Savas(tumBirim);
  // REV04 kahraman kararı (savaş başına tek): kapsamdaki kahramanların (gerçek görünüş modeliyle çözülen) HEPSİNİN tam boyu hazırsa yeni sprite,
  // biri bile eksikse hepsi eski poz setiyle. B savaşçıları aynı seçim yolunu kullanır.
  const kahCoz = u => (u && u.cls && !u.mon ? b2dOf(u) : null), R4K = r4KahSavas(tumBirim.map(kahCoz));
  b2dYukle(tumBirim.filter(u => (u.cls ? !(R4K && R4_KOLCU[kahCoz(u)?.kim]) : !R4S))); // 2B poz paketlerini önden indir (REV04 ile çizilen birimlerin eski paketi inmez)
  if (!R4S || !R4K) savasR4Hazirla(tumBirim).catch(() => {}); // perde beklemeden açılan savaş: paket sonraki savaş için iner (bu savaş eski çizimle tutarlı kalır)
  battle.noAutoPot = !potPref(); ui.battle = battle; ui.hasPot = battle.units.some(x => x.side === 'A' && x.potHp !== undefined && (x.potHp > 0 || x.potMp > 0)) && !battle.units.some(x => x.side !== 'A' && x.cls && !x.mon); // Oto İksir yalnız PvE
  const actions = [];
  const actors = new Map(); // birim kimliği → sahne aktörü
  const byId = id => actors.get(id);

  // İki kalabalık düzende de merkezdeki hedefin iki yanında kademeli sıralar kullan.
  const formation = mode === 'nobet' || mode === 'anit';
  // Öğreticide iki tekli rakibin ayakları aynı derinlikte kalır. Alan daralınca
  // güvenli kadrajı hâlâ kamera belirler. Diğer dizilişlerin yerlerine dokunma.
  const kurtarma = mode === 'worm';
  const duello = (groveLesson || kurtarma) && tumBirim.filter(u => u.side === 'A').length === 1 &&
    tumBirim.every(u => u.side === 'A' || u.mob === (kurtarma ? 'devsolucan' : 'small_bandicoot')) && (setup.waves || []).every(w => w.length === 1);
  const tekBoss = kurtarma && duello;
  const spot = duello ? u => {
    const yan = u.side === 'A' ? -3.40 : 3.40;
    return { x: Math.sin(KAM.VIEW.yaw) * yan, z: -Math.cos(KAM.VIEW.yaw) * yan };
  } : formation ? watchSpot : defaultSpot;
  const dersOlcek = duello ? 0.84 : 1;
  // İlk kamera hesabı ve gerçek çizim aynı yaratık ölçeğini kullanır.
  const mobSize = (u, n, hasBoss) => 0.8 * SCALE_MOB * DD_SAVAS_GORUNUM.mobOlcek * dersOlcek *
    (hasBoss && !u.boss && n <= 2 ? 0.86 : 1) * (u.elite ? 1.2 : 1) * (u.boss ? DD_SAVAS_GORUNUM.bossOlcek : 1);
  function place(u, n, idx = u.slot, hasBoss = false) {
    const big = u.boss && u.side !== 'A'; // boss sağ arkada durur (referans): iri gövdesi kadraja sığar, öndeki birimleri örtmez
    const mon = !!u.mon; // Anıt Savaşı: Sınır Anıtı sahanın sağında, iki hattın arasında
    // 22 Kas (kullanıcının savaş referansı): YANDAN 3/4 görünüş. Kamera +x yanında; parti solda (z>0) sağa, düşman sağda (z<0) sola bakar.
    // Sıra (slot 0 = öndeki) kameraya en yakın; birimler önlü arkalı kademeli dizilir, yüzleri biraz kameraya döner.
    // Konumlar 880×406 telefonda ekrandaki hedef ayak noktalarından geri hesaplandı (referans: önde büyük, arkada küçük, kademeli);
    // dar ekranda (tablet, masaüstü) yanal açıklık ekran oranına göre daraltılır ki iki hat da kadrajda kalsın.
    const { x, z } = spot(u, n, idx, hasBoss);
    const face = u.side === 'A' ? Math.PI - 0.55 : 0.55;
    const lk = mon ? { look: u.look || { kind: 'monument' }, model: {} } : unitLook(u);
    const olc = DD_SAVAS_GORUNUM.birimOlcek, molc = DD_SAVAS_GORUNUM.mobOlcek;
    if (!mon) lk.look = { ...lk.look, scale: (lk.look.scale || 1) * (u.cls ? SCALE_HERO * olc : SCALE_MOB * molc) };
    if (big) lk.look.scale = Math.min(lk.look.scale, 1.9 * olc);
    const b2 = mon ? null : b2dOf({ ...u, model: lk.model });
    if (b2) { lk.b2d = { ...b2, canli: u, r4: b2.hero ? (R4K ? r4KahSpec(b2) : null) : R4S ? r4Spec(u) : null }; if (!b2.hero) lk.look.scale = mobSize(u, n, hasBoss); } // O-5/O-6: 2B yaratık ve boss ölçeği DD_SAVAS_GORUNUM ile tutarlı
    const a = spawn({ ...u, ...lk }, x, z, face);
    a.ring.geometry.dispose();
    a.ring.geometry = new THREE.PlaneGeometry(1.76,1.76).rotateX(-Math.PI / 2);
    a.ring.material.map = unitSeal();
    a.ring.material.depthWrite = false;
    a.hitbox.scale.setScalar(Math.max(1, 1.1 / a.char.scale)); // küçük yaratıkların dokunma alanı da yeterince büyük kalsın
    a.unit = u; a.home = new THREE.Vector3(x, 0.1, z); a.face = face; a.shown = u.hp; a.hold = { t: Math.random() * 0.16 };
    const hud = a.hud = document.createElement('div');
    hud.className = 'hud ' + u.side + (u.boss || u.captain || mon ? ' boss' : '') + (mon ? ' mon' : '') + (big ? ' big' : '');
    const escort = !big && !mon && hasBoss && n <= 2 && u.side === 'B';
    const pack = !formation && !hasBoss && !mon && !big && u.mob && u.side === 'B' && n === 3;
    const compact = pack || (!big && !mon && n <= 2 && (!hasBoss || escort));
    if (pack) hud.classList.add('pack-unit');
    if (escort) hud.classList.add('escort');
    if (compact) hud.classList.add('unit-sign');
    if (duello) hud.classList.add('grove-unit');
    if ((formation || (u.mob && n > 3)) && !compact && !big && !mon) {
      hud.classList.add('watch-rank');
      hud.style.setProperty('--columns', Math.max(3, n));
    }
    hud.innerHTML = `${compact || u.boss || u.captain || mon ? `<b class="nm">${escH(u.name)}${compact && u.side !== 'A' ? '<span class="unit-level"> · Sv. ' + u.lvl + '</span>' : ''}</b>` : ''}<i class="lv">${u.lvl}</i><div class="bars"><div class="hp"><b class="tr"></b><div></div></div>${u.maxMp > 0 ? '<div class="mp"><div></div></div>' : ''}<div class="tm"><div></div></div><div class="sts"></div></div>`;
    a.hpEl = hud.querySelector('.hp div'); a.trEl = hud.querySelector('.hp .tr'); a.tmEl = hud.querySelector('.tm div'); a.stEl = hud.querySelector('.sts'); a.mpEl = hud.querySelector('.mp div'); a.shownMp = u.mp;
    if (compact) {
      a.hpLabel = document.createElement('span');
      a.hpLabel.className = 'unit-hp';
      a.hpEl.after(a.hpLabel);
    }
    hud.onclick = () => tapUnit(a);
    // Yeni dalga yüklenirken ilk konum güncellemesine kadar sol üstte görünmesin.
    hud.style.opacity = '0';
    overlay.appendChild(hud);
    a.char.combatTarget = 1;
    actors.set(u.id, a);
    SFX.actor(a);
    return a;
  }
  const party = battle.alive('A');
  party.forEach(u => place(u, party.length));
  for (const u of battle.units.filter(x => x.mon)) place(u, 1);
  // 22 Kas: kamera açılışı. İlk dalganın yerleri önceden kestirilir (düşmanlar henüz sahnede değil); taban kadraj
  // arka plan resminin projektörü olur (resim bu bakıştan birebir görünür).
  {
    const pred = [], w0 = (setup.waves?.[0] || []).filter(u => u.side !== 'A'), rest = w0.filter(u => !u.boss), w0Boss = w0.some(u => u.boss);
    const olc = DD_SAVAS_GORUNUM.birimOlcek, molc = DD_SAVAS_GORUNUM.mobOlcek;
    w0.forEach(u => {
      const n = u.boss ? 1 : rest.length, { x, z } = spot({ ...u, side: 'B' }, n, u.boss ? 0 : rest.indexOf(u), w0Boss);
      const b2 = !u.mon && b2dOf({ ...u, model: {} });
      let k, h;
      if (b2 && !b2.hero) {
        k = mobSize(u, n, w0Boss);
        h = ((R4S && r4Bas(u)) || (u.boss ? 4.2 * 0.88 : 1.2)) * k + (w0Boss ? 0.34 * Math.max(0.8, k * 0.55) : 0.16 * Math.max(0.8, k * 0.40));
      } else {
        const M = MOBS[u.mob]?.look || {};
        k = Math.min(u.boss ? 1.9 * olc : 3 * olc, (M.scale || 1) * SCALE_MOB * molc * (u.boss ? 1.3 : 1));
        h = 1.9 * k + 0.16 * Math.max(0.8, k * 0.40);
      }
      const hw = (w0Boss ? 0.55 : 0.44) * Math.max(0.8, k), xk = w0Boss ? 0.6 : 0.28;
      for (const y of [0, h]) for (const d of [-hw, hw]) pred.push(Object.assign(new THREE.Vector3(x + d * xk, y, z + d), { side: 'B' }));
    });
    const r = KAM.begin(actors, pred);
    // O-10: tüm dalgalardaki en uzak birim/bossun projektöre uzaklığını hesapla ve arka plan perdesini arkasına yerleştir
    let maxD = 0;
    for (const a of actors.values()) maxD = Math.max(maxD, Math.hypot(a.home.x - r.pos.x, a.home.z - r.pos.z));
    for (const wv of setup.waves || []) {
      const wr = wv.filter(u => u.side !== 'A' && !u.boss), wb = wv.some(u => u.side !== 'A' && u.boss);
      for (const u of wv) {
        if (u.side === 'A') continue;
        const { x, z } = spot({ ...u, side: 'B' }, u.boss ? 1 : wr.length, u.boss ? 0 : wr.indexOf(u), wb);
        maxD = Math.max(maxD, Math.hypot(x - r.pos.x, z - r.pos.z));
      }
    }
    setProjector(r.pos, r.look, maxD + 5);
  }
  // Anıt Savaşı şeridi: iki tarafın puanı, raunt ve anıta verilen hasar payı (battle.bdw; oynatılan olaylarla güncellenir)
  const bdwBar = battle.bdw ? (() => { const el = document.createElement('div'); el.id = 'bdwbar'; battleUI.appendChild(el); return el; })() : null;
  const syncBdw = () => {
    if (!bdwBar) return;
    const B = battle.bdw, tot = B.dmg.A + B.dmg.B, pa = tot ? Math.round(100 * B.dmg.A / tot) : 50, m = battle.get(B.mon);
    const health = m?.alive ? '%' + Math.max(0, Math.round(100 * m.hp / m.maxHp)) : 'kesildi';
    bdwBar.innerHTML = `<span class="bd-a"><small>Sen</small><b>${B.pts.A}</b></span>
      <span class="bd-mid"><small>Raunt ${Math.min(B.round + 1, B.rounds)}/${B.rounds}</small>
        <i class="bd-dmg" aria-hidden="true"><s style="width:${pa}%"></s></i>
        <em aria-label="Anıt hasarı sen %${pa}, rakip %${100 - pa}. Anıt ${health}"><span>%${pa}</span> Anıt ${health} <span>%${100 - pa}</span></em>
      </span><span class="bd-b"><small>Rakip</small><b>${B.pts.B}</b></span>`;
  };
  syncBdw();
  const restFace = a => { a.char.root.rotation.y = a.face; };
  const hv = new THREE.Vector3();
  function syncStatus(a) {
    const key = a.unit.st.map(x => x.s + x.t).join();
    if (a.stKey === key) return;
    a.stKey = key;
    a.hud.classList.toggle('a-zehir',a.unit.st.some(x=>x.s==='poison'));
    a.hud.classList.toggle('a-kalkan',a.unit.st.some(x=>x.s==='shield'));
    a.hw = 0; // Durum satırı açılıp kapanınca hudAyir boyu yeniden ölçer.
    a.stEl.innerHTML = a.unit.st.map(x => `<i class="${STATUS[x.s].good ? '' : 'bad'}" title="${STATUS[x.s].name}">${r4Url('durum:'+x.s) ? '<img width="18" height="18" src="'+r4Url('durum:'+x.s)+'" alt="'+STATUS[x.s].name+'">' : STATUS[x.s].icon}</i>`).join('');
  }

  const calm = document.documentElement.matches('.motion-less,.a-nofl') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let firstA = null;
  setUpdater(dt => {
    KAM.step(dt);
    firstA = actors.values().next().value;
    for (const a of actors.values()) {
      const u = a.unit;
      if (a.gone) continue;
      // gösterge yalnızca değiştiğinde yazılır (kare başına biçem hesabı ve metin üretimi azalır)
      const p = projectTo(a.char.headTo(hv)); a.headX = a.px = Math.round(p.x * 2) / 2; a.py = Math.round(p.y * 2) / 2; // yazımı hudAyir'den sonra (P26 N2)
      const op = a.shown <= 0 && a.char.dead ? 0 : 1, hp = Math.round(1000 * Math.max(0, a.shown) / u.maxHp) / 10, tm = Math.round(Math.min(100, u.tm / 10));
      if (op !== a.hop) { a.hop = op; a.hud.style.opacity = op; }
      if (a.hpLabel && a.lastLife !== a.shown) {
        a.lastLife = a.shown;
        a.hpLabel.textContent = sayiB(Math.round(Math.max(0, a.shown))) + ' / ' + sayiB(u.maxHp);
      }
      if (hp !== a.hhp) { a.hhp = hp; a.hpEl.style.width = hp + '%'; a.trEl.style.width = hp + '%'; a.hud.classList.toggle('low', hp < 30); }
      if (tm !== a.htm) { a.htm = tm; a.tmEl.style.width = tm + '%'; }
      if (a.mpEl) { const mp = Math.round(1000 * Math.max(0, a.shownMp) / u.maxMp) / 10; if (mp !== a.hmp) { a.hmp = mp; a.mpEl.style.width = mp + '%'; } }
      if (a === heroA) syncStat();
      if (a === firstA && ++hudF % 6 === 0) syncSide();
      if (u.alive && u.st.length) statusHold(a.char, u.st, dt, a.hold); // süren durumların izi (yanık, zehir, donma, kalkan…)
      const targetable = !!ui.choose && ui.legal.includes(u.id);
      a.hud.classList.toggle('active', ui.active === u.id);
      a.hud.classList.toggle('targetable', targetable && (u.side === 'B' || u.side === 'N'));
      a.hud.classList.toggle('ally', targetable && u.side === 'A');
      const active = ui.active === u.id && u.alive;
      a.ring.material.color.set(active ? 0xffd36a : u.side === 'A' ? 0x6dff8a : 0xff3a2a);
      const glow = active ? 0.94 : targetable ? (calm ? 0.8 : 0.78 + Math.sin(performance.now() / 330) * 0.15) : 0;
      a.ring.material.opacity = duello ? glow * 0.55 : glow;
      if (!calm && active) a.ring.rotation.y += dt * 0.27;
    }
    const gor = []; for (const a of actors.values()) if (!a.gone && a.hop !== 0) gor.push(a);
    // Sabit anıt iki ordunun arasında. Önce onun üstündeki dar şeride yer ayır.
    hudAyir(gor);
    for (const a of actors.values()) {
      if (a.gone) continue;
      const hx = a.px, hy = a.y ?? a.py; a.y = undefined; // B3 T9 (B): çubuk ekran içinde (girişte sağ kenarda kesilmez)
      if (hx !== a.hx || hy !== a.hy) { a.hx = hx; a.hy = hy; a.hud.style.transform = `translate(${hx}px, ${hy}px) translate(-50%,-100%)`; }
    }
  });

  perdeKaldir(); // P26 N1: sahne kuruldu; ilk kareler çizilince giriş perdesi kalkar
  Object.assign(ui, { auto, choose: null, active: null, onExit, legal: [] });
  if (ui.fast && [2, 3].includes(+PREF.get('dd_speed'))) ui.speed = +PREF.get('dd_speed'); // hatırlanan hız (PvE; 22 Kas: OTO'dan bağımsız)
  clock.scale = ui.speed;
  battleUI.classList.toggle('grove-fight', groveLesson || duello);
  battleUI.classList.toggle('rescue-fight', tekBoss);
  battleUI.classList.toggle('hunt-fight', mode === 'well');
  battleUI.hidden = false;
  const setTitle = (w = battle.wave) => { // B3 T9 (B): dalga sayacı afişle aynı anda (yalnız gösterim)
    $('#btitle').textContent = title;
    const n = setup.waves.length;
    const wave = $('#bwave');
    wave.classList.toggle('lesson-wave', groveLesson && !kurtarma);
    wave.setAttribute('aria-live', 'polite');
    wave.innerHTML = `<b class="bw-big">${groveLesson && !kurtarma ? `Öğretici <span class="lesson-count">${w + 1}/${n}</span>` : n > 1 ? `Dalga ${w + 1} / ${n}` : kurtarma ? 'Öğretici' : mode === 'arena' ? 'Meydan' : 'Savaş'}</b><small>${n > 1 ? 'Dalga' : 'Savaş'}</small><span>${Array.from({ length: n }, (_, i) => `<i class="${i < w ? 'done' : i === w ? 'on' : ''}"></i>`).join('')}</span><b>${w + 1}/${n}</b>`;
  };
  // Sıra şeridi: sıradaki birimler (sıra çubuğu benzetimi; hız değişikliği yok sayılır, yalnızca gösterim)
  const PORT = new Map();
  const portOf = u => { let v = PORT.get(u.id); if (!v) { v = portraitOf(u); if (v && !v.includes('data:image/gif')) PORT.set(u.id, v); } return v || ''; }; // boş portre saklanmaz (22 Kas: düşman çerçevesi boş kalıyordu)
  // 23 Kas: oyuncunun kahramanı oluşturmada seçtiği boyalı yüzle görünür (karakter-png.js; yoksa eski sınıf portresi)
  const yuzOf = u => { if (!u.cls) return ''; const L = charLookFor({ ...u, model: { hero: true } }); const s = L && (heroBust(L.race, u.cls, L.gender) || KP?.yuzUrl(L.race, L.gender, L.face)); return s ? `<img class="pt hero yuz2b" src="${s}" alt="">` : ''; };
  const mob2b = u => {
    if (u.cls) return '';
    const portrait = R4S && !u.mon && r4Url('yaratik:' + u.mob + ':p');
    const data = portrait || b2dPortre(u);
    if (!data) return '';
    // Kül Kurdu'nun portre parçasında yüz soldan kesik. Aynı çizimin tam
    // gövdesini kullanıp yalnızca hedef çemberinde yüzüne odaklan.
    const wolf = data === r4Url('yaratik:kul_kurdu:p') && r4Url('yaratik:kul_kurdu');
    const src = portrait || (data.startsWith('blob:') ? data : mobResim(u.mob) || 'data:image/webp;base64,' + data);
    return `<img class="pt mob2b${wolf ? ' wolf-face' : ''}" src="${wolf || src}" alt="">`;
  };
  const monumentIcon = `<svg class="march-icon" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="33" r="26" fill="#241924" stroke="#825633"/>
    <path d="M6 37 17 17 23 43 11 49Z" fill="#2e78ce"/><path d="M58 37 47 17 41 43 53 49Z" fill="#ca4330"/>
    <path d="M32 15 39 24 43 45 50 51H14L21 45 25 24Z" fill="#342d35" stroke="#ffdb87" stroke-width="2"/>
    <path d="M32 15V45H21L25 24Z" fill="#a48b66"/><path d="M21 41H43M24 26H40M14 53H50" stroke="#f2bd6e" stroke-width="2"/>
    <path d="M25 12 32 3 39 12 32 21Z" fill="#ffd064" stroke="#fff3c4"/>
    <path d="M27 33 32 27 37 33 32 39Z" fill="#b9ecff" stroke="#2d536f"/>
  </svg>`;
  const portraitOf = u => { if (u.mon) return monumentIcon; try { const y = yuzOf(u) || mob2b(u); if (y) return y; return u.side === 'A' || u.cls ? heroImg(u.cls, false, '', u.faction, u.wm) : u.mob ? mobImg(u.mob) : ''; } catch { return ''; } };
  function renderOrder() {
    const el = $('#border'); if (!el) return;
    const live = battle.units.filter(u => u.alive && byId(u.id) && !byId(u.id).gone);
    if (!live.length) { el.innerHTML = ''; el.dataset.k = ''; return; }
    const tm = new Map(live.map(u => [u.id, u.tm])), out = [];
    const cur = ui.active != null ? live.find(u => u.id === ui.active) : null;
    if (cur) out.push(cur);
    for (let g = 0; out.length < 7 && g < 600; g++) {
      let best = null; for (const u of live) if (tm.get(u.id) >= 1000 && (!best || tm.get(u.id) > tm.get(best.id))) best = u;
      if (best) { tm.set(best.id, tm.get(best.id) - 1000); out.push(best); continue; }
      for (const u of live) tm.set(u.id, tm.get(u.id) + Math.max(1, u.spd || 100));
    }
    const k = out.map(u => u.id).join();
    if (el.dataset.k === k) return;
    for (const u of out) portOf(u); // boş portre (henüz çizilmemiş) saklanmaz: sonraki çağrıda yeniden denenir
    el.dataset.k = out.every(u => PORT.get(u.id)) ? k : '';
    el.innerHTML = out.map((u, i) => `<span class="bo ${u.side}${i === 0 && cur ? ' now' : ''}${u.boss ? ' boss' : ''}" title="${escH(u.name)}">${PORT.get(u.id)}<i>${u.lvl}</i></span>`).join('');
  }
  setTitle();
  if (!OTO.ok() || TUTLOCK.hold()) ui.auto = false; // öğretici savaşı elle oynanır (tercih dd_oto bozulmaz)
  Object.assign(BT, { sk: false, pot: false, auto: ui.auto, on: true, low: false });
  renderButtons(); otoHint();
  $('#bwho').textContent = '';
  { // P28: Han / Zafer buff rozeti (yalnız PvE tek oyunculu savaşta işler; buff yoksa boş)
    let rz = $('#p28brz'); if (!rz) { rz = document.createElement('div'); rz.id = 'p28brz'; battleUI.appendChild(rz); }
    rz.innerHTML = ui.fast ? (hooks.p28Hud?.() || '') : ''; rz.hidden = !rz.innerHTML;
  }

  // ---- Savaş çubuğu (sürüm 12): temel saldırı + 6 yetenek yuvası + Can ve Mana iksiri; üstünde can ve mana göstergesi ----
  // Oyuncunun kahramanı (yapay zekâ müttefiki değil). Açılmamış temel yetenekler kilitli yuvada açılış seviyesiyle görünür.
  const hero = battle.units.find(x => x.side === 'A' && !x.ai && (!coop || String(x.ctl) === coop.me)) || null, heroA = hero ? byId(hero.id) : null;
  const locked = hero?.cls ? baseActives(hero.cls).filter(S => S.lvl > (hero.lvl || 1) && !hero.skills.some(k => k.id === S.id)) : [];
  let stat = $('#ystat');
  if (!stat) { stat = document.createElement('div'); stat.id = 'ystat'; battleUI.appendChild(stat); }
  stat.innerHTML = hero ? `<div class="yport">${portraitOf(hero)}<i class="ylv">${hero.lvl}</i></div><div class="ybars"><b class="ynm"><em class="ysv">Sv.${hero.lvl}</em> ${escH(hero.name)}</b><div class="yb hp"><s></s><i></i><b></b></div>${hero.maxMp > 0 ? '<div class="yb mp"><i></i><b></b></div>' : ''}</div>` : '';
  stat.hidden = !hero;
  const SB = { tr: stat.querySelector('.hp s'), hp: stat.querySelector('.hp i'), hpT: stat.querySelector('.hp b'), mp: stat.querySelector('.mp i'), mpT: stat.querySelector('.mp b'), k: '' };
  function syncStat() {
    if (!hero) return;
    const hp = Math.max(0, Math.round(heroA.shown)), mp = Math.max(0, Math.round(heroA.shownMp ?? 0)), k = hp + ':' + mp;
    if (k === SB.k) return;
    SB.k = k;
    SB.hp.style.width = SB.tr.style.width = (100 * hp / hero.maxHp) + '%'; SB.hpT.textContent = `${sayiB(hp)} / ${sayiB(hero.maxHp)}`; stat.classList.toggle('low', hp < hero.maxHp * 0.3);
    if (SB.mp) { SB.mp.style.width = (100 * mp / hero.maxMp) + '%'; SB.mpT.textContent = `${sayiB(mp)} / ${sayiB(hero.maxMp)}`; }
  }
  // ---- Parti rayı (sol) ve hedef çerçevesi (sağ üst): 19 Kas gece, kullanıcının savaş referansı ----
  // Rayda tarafımızın bütün birimleri (portre, seviye, can), hedef çerçevesinde boss ya da sıradaki/son düşman. Veri canlı birimden.
  const mk = id => { let e = $('#' + id); if (!e) { e = document.createElement('div'); e.id = id; battleUI.appendChild(e); } return e; };
  const rail = mk('bparty'), tgtEl = mk('btgt');
  let railK = '', tgtId = null, tgtK = '', hudF = 0;
  // 20 Kas (Aşama 4, kullanıcı: boss aşaması '%' çubuğu): boss varken üst ortada büyük can çubuğu (yüzde). Çubuktaki çizgiler
  // bossun gerçek evre eşikleri (zones.js phases[].at; motor battle.js evreyi o canda açar ve 'phase' olayıyla şerit gösterilir).
  const bossEl = mk('bboss'); bossEl.hidden = true; bossEl.innerHTML = '';
  let bossK = '';
  const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
  function syncBoss(foes) {
    // Tekli kurtarmada evre ve yüzdeyi rakip kartına bağla. Orta alan oyuncuya kalır.
    const bo = !tekBoss && foes.find(a => a.unit.boss);
    battleUI.classList.toggle('bossf', !!bo);
    if (!bo) { if (!bossEl.hidden) { bossEl.hidden = true; bossK = ''; } return; }
    const u = bo.unit, p = Math.max(0, Math.min(100, 100 * Math.max(0, bo.shown) / u.maxHp)), ph = u.phase || 0, n = u.phases?.length || 0;
    const hp = Math.max(0, Math.round(bo.shown));
    const k = `${u.id}:${hp}:${Math.ceil(p)}:${ph}`;
    if (k === bossK) return; bossK = k;
    bossEl.hidden = false; bossEl.dataset.ph = Math.min(2, ph);
    // Sabit levha ve evre işaretleri korunur. Can değişimi tüm başlığı yeniden kurmaz.
    if (bossEl.dataset.unit !== String(u.id) || !bossEl.firstElementChild) {
      bossEl.dataset.unit = String(u.id);
      bossEl.innerHTML = `<div class="bb-top"><b>${escH(u.name)} · Sv. ${u.lvl}</b><span class="bb-ph"></span>
        ${setup.waves.length > 1 ? `<span>Dalga ${battle.wave + 1}/${setup.waves.length}</span>` : ''}</div>
        <div class="bb-bar"><s></s><i></i>${(u.phases || []).map(x => `<u style="left:${(x.at * 100).toFixed(2)}%"></u>`).join('')}<em></em></div>`;
    }
    bossEl.querySelector('.bb-ph').textContent = n ? `Evre ${ROMAN[ph] || ph + 1} / ${ROMAN[n] || n + 1}` : 'Boss';
    bossEl.querySelector('.bb-bar s').style.width = bossEl.querySelector('.bb-bar i').style.width = `${p}%`;
    bossEl.querySelector('.bb-bar em').textContent = `${sayiB(hp)} / ${sayiB(u.maxHp)}  (%${Math.ceil(p)})`;
  }

  function syncSide() {
    ashScene([...actors.values()].some(a => a.unit.side === 'B' && a.unit.cult && a.shown > 0));
    const mine = [...actors.values()].filter(a => a.unit.side === 'A');
    const k = mine.map(a => `${a.unit.id}:${Math.round(100 * Math.max(0, a.shown) / a.unit.maxHp)}:${ui.active === a.unit.id ? 1 : 0}:${PORT.get(a.unit.id) ? 1 : 0}`).join(); mine.forEach(a => portOf(a.unit));
    if (k !== railK) {
      railK = k;
      rail.innerHTML = mine.map(a => { const u = a.unit, p = Math.max(0, Math.min(100, 100 * Math.max(0, a.shown) / u.maxHp)); return `<span class="bp ${p <= 0 ? 'dead' : ''} ${ui.active === u.id ? 'now' : ''} ${u === hero ? 'me' : ''}" title="${escH(u.name)}">${portOf(u)}<em>${u.lvl}</em><i style="width:${p}%"></i></span>`; }).join('');
    }
    const foes = [...actors.values()].filter(a => (a.unit.side === 'B' || a.unit.side === 'N') && !a.gone && a.shown > 0); // 22 Kas: ekranda canlı olan (motor ileride olabilir; OTO'da çerçeve kayboluyordu)
    syncBoss(foes);
    const act = foes.find(a => a.unit.id === ui.active);
    // O-7 (B3 isteği): ekranda canlı düşman kalmadığında (dalga arası) son hedef çerçevesi gizlenmez; can 0 ile yeni dalganın ilk hedefi gelene dek kalır
    const t = foes.find(a => a.unit.boss) || act || foes.find(a => a.unit.id === tgtId) || foes[0] || (tgtId != null && actors.get(tgtId)) || null;
    tgtId = t ? t.unit.id : null;
    const tk = t ? `${t.unit.id}:${t.unit.phase || 0}:${Math.round(Math.max(0, t.shown))}:${PORT.get(t.unit.id) ? 1 : 0}` : ''; if (t && !PORT.get(t.unit.id)) portOf(t.unit); // portre henüz çizilmediyse sonra yeniden dene
    if (tk === tgtK) return; tgtK = tk;
    if (!t) { tgtEl.hidden = true; return; }
    const u = t.unit, p = Math.max(0, Math.min(100, 100 * Math.max(0, t.shown) / u.maxHp));
    tgtEl.hidden = false; tgtEl.className = u.boss ? 'boss' : '';
    const faz = u.phase || 0, adet = u.phases?.length || 0;
    const detay = tekBoss && u.boss
      ? `<span class="rescue-phase">${adet ? 'Evre ' + (ROMAN[faz] || faz + 1) + ' / ' + (ROMAN[adet] || adet + 1) : 'Boss'} · %${Math.ceil(p)}</span>` : '';
    const esikler = detay ? (u.phases || []).map(x => `<u style="left:${(x.at * 100).toFixed(2)}%"></u>`).join('') : '';
    tgtEl.innerHTML = `<div class="bt-info"><b>${escH(u.name)}</b><div class="bt-bar"><s style="width:${p}%"></s><i style="width:${p}%"></i>${esikler}<em>${sayiB(Math.round(Math.max(0, t.shown)))} / ${sayiB(u.maxHp)}</em></div><small>Sv. ${u.lvl}${u.boss ? ' · Boss' : ''}</small></div><div class="bt-port">${portOf(u)}</div>${detay}`;
  }
  // usable: sıra oyuncudaysa kullanılabilir yeteneklerin listesi; değilse null (çubuk görünür ama kapalı)
  function drawBar(usable) {
    const u = hero;
    if (!u) { $('#skills').innerHTML = ''; return; }
    const turn = !!usable && battle.pending === u;
    const btn = s => {
      const d = SKILLS[s.id], ok = turn && usable.includes(s.id) && !potLock(), c = battle.costOf(u, s.id), dry = c > 0 && u.maxMp > 0 && c > u.mp;
      return `<button class="skill ${d.type === 'basic' ? 'basic' : 'act'} ${turn && ui.selected === s.id ? 'sel' : ''}" data-skill="${s.id}" title="${escH(skillName(s.id, u.wt))}" ${ok ? '' : 'disabled'}><span>${skillIcon(s.id) || svg(d.anim)}</span>${s.cd ? `<em>${s.cd}</em>` : dry ? '<em class="dry">MP</em>' : ''}${c ? `<i class="mpc">${c}</i>` : ''}<small>${escH(skillName(s.id, u.wt))}</small></button>`;
    };
    const acts = u.skills.slice(1), out = [btn(u.skills[0])];
    let j = 0;
    for (let i = 0; i < LOADOUT_ACTIVES; i++) {
      if (acts[i]) { out.push(btn(acts[i])); continue; }
      const L = locked[j++];
      out.push(L ? `<button class="skill lock" disabled title="${L.name}"><span>${svg('lock')}</span><i class="lv">Sv. ${L.lvl}</i><small>${L.name}</small></button>` : '<button class="skill empty" disabled><span></span><small>Boş yuva</small></button>');
    }
    const pot = k => {
      const has = u.potHp !== undefined, left = has ? battle.potLeft(u, k) : 0, cd = has ? (k === 'hp' ? u.cdHp : u.cdMp) : 0, ok = turn && battle.canDrink(u, k);
      return `<button class="skill pot ${k}" data-pot="${k}" ${ok ? '' : 'disabled'} title="${POT[k].name}${has ? '' : ' (bu savaşta yok)'}"><span>${potSvg(k)}</span>${cd ? `<em>${cd}</em>` : ''}<i class="pn">${has ? left : '–'}</i><small>${POT[k].name}</small></button>`;
    };
    // 19 Kas gece (kullanıcının savaş referansı): alt ortada yatay çubuk — temel saldırı + 5 yetenek, sağ ucunda Can ve Mana iksiri
    $('#skills').innerHTML = `<div class="yrow"><i class="yr-end l" aria-hidden="true"></i>${out.join('')}<span class="ypots">${pot('hp')}${pot('mp')}</span><i class="yr-end r" aria-hidden="true"></i></div>`;
    if (turn && potLock()) lockMsg();
    if (!turn) return;
    $('#skills').querySelectorAll('[data-skill]').forEach(b => b.onclick = () => ui.pickSkill?.(b.dataset.skill));
    $('#skills').querySelectorAll('[data-pot]').forEach(b => b.onclick = () => { if (battle.canDrink(u, b.dataset.pot)) { BT.pot = true; ui.choose?.(['@' + b.dataset.pot, 0]); } });
  }
  drawBar(null);

  function tapUnit(a) { if (potLock()) return lockMsg(); if (ui.choose && ui.legal.includes(a.unit.id)) ui.choose([ui.selected, a.unit.id]); }
  // Dokunma: önce yalnız seçilebilir hedeflerin alanları denenir (öndeki kahraman arkadaki canavarı örtmesin); ıskalanırsa
  // ekranda dokunulan noktaya en yakın seçilebilir hedef (göğüs izdüşümüne 70 px'ten yakınsa) seçilir.
  onTap = (x, y) => {
    const live = [...actors.values()].filter(a => !a.gone), legal = live.filter(a => ui.legal.includes(a.unit.id));
    const h = pick(x, y, (legal.length ? legal : live).map(a => a.hitbox)) || (legal.length ? null : pick(x, y, live.map(a => a.hitbox)));
    if (h) return tapUnit(h.userData.actor);
    let best = null, bd = 70;
    const st = stage.getBoundingClientRect();
    for (const a of legal) { const p = projectTo(a.char.chestTo ? a.char.chestTo(hv) : a.char.headTo(hv)), d = Math.hypot(p.x + st.left - x, p.y + st.top - y); if (d < bd) { bd = d; best = a; } }
    if (best) tapUnit(best);
  };

  // ---- Oyuncu hamlesi ----
  function askPlayer(u) {
    return new Promise(resolve => {
      const usable = battle.usable(u);
      curHero = u; if (potLock() && ui.auto) { ui.auto = false; BT.auto = false; renderButtons(); }
      const pickDefault = () => { const c = battle.autoChoice(); return usable.includes(c[0]) ? c[0] : usable[0]; };
      ui.selected = pickDefault();
      let left = timer, tick = null;
      ui.choose = c => { clearInterval(tick); ui.choose = null; ui.legal = []; ui.pickSkill = null; ui.primary = null; prim(false); if (!ui.auto && SKILLS[c[0]]?.type === 'active') BT.sk = true; drawBar(null); $('#bwho').textContent = ''; resolve(c); };
      // Canlı modlarda hamle süresi: dolunca yapay zekâ seçer
      if (timer) tick = setInterval(() => { left--; const t = $('#btimer'); if (t) t.textContent = `⏱ ${Math.max(0, left)}`; if (left <= 0) ui.choose?.(battle.autoChoice()); }, 1000);
      const draw = () => {
        const S = SKILLS[ui.selected], needs = ['enemy', 'ally'].includes(S.target); // ölü müttefik sahnede görünmez: diriltme hedefi kendiliğinden seçilir
        ui.legal = needs ? battle.targetsFor(u, ui.selected) : [];
        $('#bwho').innerHTML = `${timer ? `<em id="btimer" style="font-style:normal;font-weight:800;color:#ffd36a">⏱ ${left}</em> ` : ''}<b></b> · <span></span> <i>${needs ? (S.target === 'enemy' ? 'Hedefe dokun.' : ui.legal.length === 1 ? 'Kendine dokun ya da tekrar dokun.' : 'Müttefike dokun.') : 'Kullanmak için tekrar dokun.'}</i>`;
        const cost = battle.costOf(u, ui.selected);
        $('#bwho b').textContent = `${u.name} — ${skillName(ui.selected, u.wt)}`; $('#bwho span').textContent = describe(S) + (cost ? ` Mana ${cost}.` : '');
        drawBar(usable); prim(true, SKILLS[ui.selected].type === 'basic' ? 'Saldır' : 'Kullan');
      };
      // 22 Kas (GPT 2340 teslimi): birincil Saldır/Kullan düğmesi — seçili yeteneği, hedef seçmeden kullanır: düşman hedefinde
      // sağ üst çerçevedeki düşman (geçerliyse) ya da ilk geçerli hedef, müttefikte canı en düşük olan. Kural ve motor aynı.
      ui.primary = () => {
        if (potLock()) return lockMsg();
        const id = ui.selected, T = SKILLS[id].target;
        if (T === 'enemy') { const t = ui.legal.includes(tgtId) ? tgtId : ui.legal[0]; if (t != null) ui.choose?.([id, t]); return; }
        if (T === 'ally') { const t = ui.legal.map(byId).filter(Boolean).sort((p, q) => p.shown / p.unit.maxHp - q.shown / q.unit.maxHp)[0]; if (t) ui.choose?.([id, t.unit.id]); return; }
        ui.choose?.([id, T === 'dead' ? battle.targetsFor(u, id)[0] : 0]);
      };
      ui.pickSkill = id => {
        if (potLock()) return lockMsg();
        const T = SKILLS[id].target;
        if (ui.selected === id && !['enemy', 'ally'].includes(T)) return ui.choose([id, T === 'dead' ? battle.targetsFor(u, id)[0] : 0]);
        if (ui.selected === id && T === 'ally' && ui.legal.length === 1) return ui.choose([id, ui.legal[0]]); // tek kahraman: şifaya ikinci dokunuş kendine
        ui.selected = id; draw();
      };
      draw();
      if (potLock()) lockMsg();
      ui.autoPick = () => ui.choose?.(battle.autoChoice());
      if (ui.auto) ui.autoPick();
    });
  }

  // ---- Olay oynatma ----
  // ctx: vuruşun bağlamı { kind: vuranın silah modeli, wt: silah sınıfı, el: yeteneğin elementi, color: sınıf/yaratık rengi,
  //   spark: false ise kıvılcım oynamaz (büyü mermisi çarpmasını zaten oynattı), self: vuranın kimliği }
  function applyFx(f, from, heavy, ctx = {}) {
    const a = byId(f.u);
    if (!a) return;
    SFX.fx(f, a);
    const c = a.char;
    if (f.k === 'dmg' && f.efx) { // silah efektinin ek hasarı (items.js WEAPON_FX): küçük, efekt renginde sayı; vuruş animasyonu yok
      a.shown = f.hp;
      floatText(c.headPos(), `${WFX[f.el]?.icon || ''} ${f.amt}${f.cut ? ' ▼' : ''}`, 'dmg efx efx-' + f.el);
      if (f.killed) { a.shown = 0; c.die(); }
    } else if (f.k === 'dmg') {
      c.hit(from, heavy || f.crit);
      a.shown = f.hp;
      // ▲ zayıflığına vuruldu · ▼ savunma katsayısı ya da direnci hasarı azalttı · ◈ kalkanın emdiği (tamamı emildiyse yalnızca o yazar)
      if (f.abs >= f.amt) floatText(c.headPos(), `◈ Emildi`, 'shield');
      else floatText(c.headPos(), (f.weak ? 'ZAYIF! ' : '') + (f.crit ? 'KRİTİK ' : '') + (f.amt - f.abs) + (f.cut ? ' ▼' : ''), (f.crit ? 'crit' : 'dmg') + (f.weak ? ' weak' : ''), f.abs ? `◈ −${f.abs}` : ''); // 20 Kas: zayıf noktaya vuruş ayrı renkli 'ZAYIF!'
      if (f.abs > 0) { fx(EVENT_FX.absorb, c); if (f.abs >= f.amt) vfxR4('10_arcane_shield_dome', c, { ank: 'sar', boy: 0.9 }) || vfx26('kalkan', c, 0.9); }
      if (f.abs < f.amt && ctx.spark !== false) fx(EVENT_FX.dmg, c, { from, weaponKind: ctx.kind, wt: ctx.wt, el: ctx.el, color: ctx.color, crit: f.crit, heavy });
      if (f.crit) fx(EVENT_FX.crit, c, { special: heavy });
      if (f.abs < f.amt && !vfxR4Vurus(f, c, heavy, ctx)) { const t26 = vfx26Tur(f.crit, ctx.el); if (t26) vfx26(t26, c, f.crit && heavy ? 1.2 : 1); } // P26 O5 (REV04 VFX paketi hazırsa onun yerine)
      if (f.weak) fx(EVENT_FX.weak, c);
      if (f.killed) { a.shown = 0; c.die(); } // erime efekti (EVENT_FX.kill) karakterin ölümünde oynar
    } else if (f.k === 'heal') {
      a.shown = f.hp;
      if (f.amt > 0) { floatText(c.headPos(), '+' + f.amt, 'heal'); fx(f.u === ctx.self ? fxOfTick('regen') : EVENT_FX.heal, c, { color: ctx.heal }); if (f.u !== ctx.self || ctx.sifa) vfxR4('09_holy_heal_pillar', c, { ank: 'yukari' }); } // can çalma: küçük iz
    } else if (f.k === 'st') {
      floatText(c.headPos(), `${STATUS[f.s].icon} ${STATUS[f.s].name}`, 'st' + (f.s === 'shield' ? ' shield' : STATUS[f.s].good ? ' good' : ' bad'));
      fx(EVENT_FX.st, c, { s: f.s });
      if (!vfxR4Durum(f.s, c) && STATUS[f.s]?.good) vfx26('kalkan', c); // P26 O5: savunma/kalkan/güçlendirme (REV04: duruma göre katman)
    } else if (f.k === 'resist') { floatText(c.headPos(), 'Direndi', 'miss'); fx(EVENT_FX.resist, c); } // etki tutmadı (ıska)
    else if (f.k === 'cleanse') { floatText(c.headPos(), 'Arındı', 'st good'); fx(EVENT_FX.cleanse, c); }
    else if (f.k === 'tm') fx(EVENT_FX.tm, c, { v: f.v });
    else if (f.k === 'revive') {
      c.revive(a.face, a.home); a.shown = f.hp;
      fx(EVENT_FX.revive, c); floatText(c.headPos(), 'Dirildi', 'heal'); vfxR4('09_holy_heal_pillar', c, { ank: 'yukari' });
    } else if (f.k === 'phase') { vfxR4('boss_phase_shatter', c); showBanner(f.text, a.unit.name, 'B'); fx(EVENT_FX.phase, c); flashScreen(); c.haberci?.(1.5, 1.0); } // REV04: evre geçişinde haberci halkası; kalıcı aura/ton Birim2D.fazGor
    // ---- uzmanlık yollarının olayları (battle.js sürüm 2) ----
    else if (f.k === 'det') { // patlatılan süren hasar: etkilerin simgeleri + hasar
      c.hit(from, true); a.shown = f.hp;
      floatText(c.headPos(), `${f.s.map(s => STATUS[s].icon).join('')} −${f.amt}`, 'dot det ' + f.s[0]);
      fx(EVENT_FX.det, c, { s: f.s }); vfxR4('14_earth_shockwave', c);
      if (f.killed) { a.shown = 0; c.die(); }
    } else if (f.k === 'guard') { // himaye: payı üstlenen birim vurulur
      c.hit(from, false); a.shown = f.hp;
      floatText(c.headPos(), f.abs >= f.amt ? '◈ Emildi' : `${STATUS.guard.icon} ${f.amt - f.abs}`, f.abs >= f.amt ? 'shield' : 'dmg guard', f.abs && f.abs < f.amt ? `◈ −${f.abs}` : '');
      fx(EVENT_FX.guard, c); vfxR4('guard_ward_ring', c, { ank: 'halka' }) || vfx26('kalkan', c, 0.9);
      if (f.killed) { a.shown = 0; c.die(); }
    } else if (f.k === 'strip') { floatText(c.headPos(), `${f.s.map(s => STATUS[s].icon).join('')} Söküldü`, 'st bad'); fx(EVENT_FX.strip, c); vfxR4('14_earth_shockwave', c, { boy: 0.8 }); }
    else if (f.k === 'ward') { floatText(c.headPos(), `${STATUS.ward.icon} Savuşturdu`, 'st good'); fx(EVENT_FX.ward, c); vfxR4('guard_ward_ring', c, { ank: 'halka' }) || vfx26('kalkan', c, 0.9); }
    syncStatus(a);
  }

  // REV04 (K03): isabetin boyalı VFX'i. Kritik > element > silah. Literal nesneli katmanlar yalnız eşleşen silahta: çapraz hançer (02)
  // yalnız hançerli kahramanda, altın çekiç (03) yalnız gürzlü kahramanın ağır vuruşunda, ok (04) yalnız ok isabetinde. Yaratık pençe/
  // sopa vuruşu ve asa darbesi nötr darbe parlamasıyla (hit_recoil_flash) okunur. ctx.zemin (yer sarsıntısı, gök vuruşu) + ateş: lav
  // patlaması (13; dosya adı "blood_rend" ama içerik lav). Efsun: mor girdap (14; adı "earth_shockwave" ama içerik efsun girdabı).
  function vfxR4Vurus(f, c, heavy, ctx) {
    if (!r4Url('vfx:hit_recoil_flash')) return false;
    const A = ctx.self != null ? byId(ctx.self) : null, dusman = A ? A.unit.side !== 'A' : false, kahraman = !!A?.unit.cls, el = ctx.el;
    if (f.crit) return vfxR4('11_crit_starburst', c, { boy: heavy ? 1.2 : 1 });
    if (el === 'fire') return ctx.zemin ? vfxR4('13_blood_rend', c, { ank: 'ayak' }) : vfxR4('05_fire_burst', c);
    if (el === 'ice') return vfxR4('06_frost_shatter', c);
    if (el === 'bolt') return vfxR4('07_lightning_bolt', c, { ank: 'yukari' });
    if (el === 'dark') return vfxR4('12_shadow_curse_ring', c, { ank: 'halka' });
    if (el === 'arcane') return vfxR4('14_earth_shockwave', c);
    if (el === 'holy') return vfxR4('hit_recoil_flash', c, { boy: 0.9 });
    if (ctx.kind === 'bow') return vfxR4('04_arrow_pierce', c, { cevir: dusman });
    if (kahraman && ctx.kind === 'dagger') return vfxR4('02_venom_cross', c, { boy: 0.9 });
    if (kahraman && ctx.kind === 'mace' && heavy) return vfxR4('03_heavy_impact', c, { ank: 'ayak' });
    if (kahraman && R4_KESKI.has(ctx.kind)) return vfxR4('01_steel_slash', c, { cevir: dusman });
    return vfxR4('hit_recoil_flash', c, { boy: heavy ? 1.05 : 0.85 });
  }

  // P28: yoldaş hamlesi mevcut efekt satırlarıyla (applyFx) oynar; başlık şeridi ve #bwho "[Yoldaş Adı] hamle" yazar.
  async function playPet(ev) {
    const A = byId(ev.u); if (!A) return;
    const mv = PET_MOVE[ev.pet] || PET_MOVE[ev.kind] || '';
    showBanner(`${ev.tag} ${mv}`, A.unit.name, A.unit.side);
    const w = $('#bwho'); if (w && !ui.choose) w.innerHTML = `<b>${escH(ev.tag)}</b> · <span>${escH(mv)}</span>`;
    fx(EVENT_FX.skill, A.char, { el: 'arcane', color: 0xffd36a });
    await wait(0.35);
    const from = A.char.pos.clone(), ctx = { kind: A.char.weaponKind, wt: A.unit.wt, el: 'phys', color: 0, self: ev.u, heal: 0x6dff8a };
    for (const f of ev.fx) {
      if (f.k === 'pet') { const t = byId(f.u); if (t) { floatText(t.char.headPos(), `${f.s === 'atkUp' ? '▲' : '▼'} Saldırı ${f.s === 'atkUp' ? '+' : '−'}%${f.v}`, f.s === 'atkUp' ? 'st good' : 'st bad'); syncStatus(t); } }
      else applyFx(f, from, false, ctx);
    }
    KAM.settle(); await wait(0.45);
  }

  async function playSkill(ev) {
    const A = byId(ev.u), c = A.char, S = SKILLS[ev.skill], AF = ANIM_FX[S.anim] || ANIM_FX.buff;
    const special = S.cd > 0;
    SFX.skill(ev, A.unit, S, ui.speed);
    const dmgs = ev.fx.filter(f => f.k === 'dmg'), rest = ev.fx.filter(f => f.k !== 'dmg');
    const hit = [...new Set([...ev.fx.map(f => f.u), ev.target])].map(byId).filter(x => x && x !== A); // kameranın odaklanacağı hedefler
    const first = dmgs[0] && byId(dmgs[0].u), tgt = first || byId(ev.target) || A;
    const side = A.unit.side === 'A' ? 1 : -1;
    // Element: yeteneğin hasar satırından; elementsiz büyü birimin kendi rengini (sınıf / yaratık) taşır
    const el = fxElement(S, A.unit), EL = ELEMENT_FX[el], tint = el === 'fire' || el === 'ice' || el === 'bolt' || el === 'holy' || el === 'dark'; // holy/dark: yalnız görünüş (C10)
    const color = tint ? EL.color : c.fx || (S.sc === 'mag' ? 0x9a6aff : 0xff6a1a);
    const ctx = { kind: c.weaponKind, wt: A.unit.wt, el, color: tint ? 0 : c.fx || 0, self: ev.u, heal: S.anim === 'heal' ? c.fx || 0x6dff8a : 0x6dff8a, sifa: S.anim === 'heal' };
    const spell = { ...ctx, spark: false };
    c.arcTint = tint ? EL.color : 0; // element taşıyan yakın dövüş yeteneğinde savurma izi elementin renginde
    const castFx = () => { if (AF.cast) fx(EVENT_FX.skill, c, { el: tint ? el : 'arcane', color: tint ? 0 : S.anim === 'heal' ? ctx.heal : S.anim === 'buff' ? 0xffd36a : color }); };
    if (special) {
      const master = !!(S.master || S.pm); // usta yetenek: daha yakın, daha uzun kamera ve kenar karartması
      // P33 (AAA plan 7): boss yeteneğinden önce okunur uyarı (yalnız sunum; sıra, hasar, süre değişmez)
      if (A.unit.boss && A.unit.side === 'B') { showBanner(`⚠ ${S.name}`, `${A.unit.name} güçlü bir yetenek hazırlıyor`, 'B'); overlay.lastElementChild?.classList?.add('p33-uyari'); c.haberci?.(); } // G2-01 (P34): ek bekleme yok; uyarı mevcut yetenek beklemesiyle (aşağıda) birlikte görünür, savaş süresi değişmez
      else showBanner(S.name, master ? `${A.unit.name} · Usta yetenek` : A.unit.name, A.unit.side);
      if (master) { const v = document.createElement('div'); v.className = 'mvig ' + A.unit.side; overlay.appendChild(v); setTimeout(() => v.remove(), 1400); }
      // 22 Kas: yakın çekim artık animasyonu beklemez ve kesmez; kamera vuranla hedeflerine birlikte yumuşakça odaklanır
      KAM.focusSkill(A, hit, master);
      await wait(master ? 0.35 : 0.2);
      if (dmgs.length) { flashScreen(); slowmo(master ? 0.45 : 0.25); }
    } else KAM.focusAttack(A, hit); // normal saldırı: kısa, hafif odak
    const from = c.pos.clone();
    const hitAll = x => dmgs.forEach(f => applyFx(f, from, special, x));
    const foesCenter = new THREE.Vector3(0, 0, A.unit.side === 'A' ? -2.9 : 2.9);
    switch (S.anim) {
      case 'melee': {
        let at = null;
        for (const f of dmgs.length ? dmgs : [null]) {
          const t = f ? byId(f.u) : tgt;
          if (t !== at) { const dir = A.home.clone().sub(t.char.pos).setY(0).normalize(); await c.moveTo(t.char.pos.clone().addScaledVector(dir, 0.85 * t.char.scale + 0.95 * c.scale), at ? 0.18 : 0.32); at = t; }
          await c.swing();
          if (f) applyFx(f, from, special, ctx);
          await wait(0.22);
        }
        await c.moveTo(A.home, 0.3); restFace(A);
        break;
      }
      case 'whirl': {
        await c.moveTo(foesCenter.clone().add(new THREE.Vector3(0, 0, side * 1.6)), 0.35);
        await c.whirl(); hitAll(ctx);
        burst(c.chestPos(), { color: tint ? EL.color : 0xdde6ff, count: 20, speed: 4, size: 0.05, life: 0.4, up: 0.2 });
        await wait(0.25);
        await c.moveTo(A.home, 0.35); restFace(A);
        break;
      }
      case 'arrow': case 'arrowBig': {
        c.face(tgt.char.pos);
        const big = S.anim === 'arrowBig';
        const seen = new Set();
        for (const f of dmgs.length ? dmgs : [{ u: tgt.unit.id }]) {
          const t = byId(f.u);
          if (!seen.has(f.u) || dmgs.length <= 3) { c.face(t.char.pos); if (big && !seen.size) castFx(); await c.shoot(); await projectile(c.handPos(), t.char.chestPos(), { arrow: true, color: tint ? EL.color : big ? (c.fx || 0xffe066) : 0, arc: 0.25, dur: big ? 0.18 : 0.26 }); }
          seen.add(f.u);
          if (f.k) applyFx(f, from, special, { ...ctx, kind: 'bow' });
        }
        await wait(0.3); restFace(A);
        break;
      }
      case 'bolt': {
        for (const f of dmgs.length ? dmgs : [{ u: tgt.unit.id }]) {
          const t = byId(f.u);
          c.face(t.char.pos);
          castFx();
          await c.castSpell();
          const at = t.char.chestPos();
          await projectile(c.handPos(), at, { el, color, dur: 0.34, arc: 0.6 });
          elementImpact(at, el, tint ? 0 : color, true);
          if (f.k) applyFx(f, from, special, spell);
        }
        await wait(0.3); restFace(A);
        break;
      }
      case 'meteor': {
        castFx();
        await c.raiseArms();
        const spots = [...new Set(ev.fx.filter(f => f.k === 'dmg' || f.k === 'st' || f.k === 'resist').map(f => f.u))].map(byId).filter(a => a && a.unit.side !== A.unit.side);
        await Promise.all(spots.map((a, i) => wait(i * 0.12).then(() => skyStrike(a.char.pos.clone().setY(0.4), el === 'phys' ? 'arcane' : el, tint ? 0 : color))));
        camRig.shake = Math.max(camRig.shake, 0.45); hitAll({ ...spell, zemin: true });
        await wait(0.45);
        break;
      }
      case 'stomp': {
        await c.stomp();
        await Promise.all([shockwave(c.pos.clone(), tint ? EL.color : 0xc8a060), wait(0.15).then(() => hitAll({ ...ctx, kind: 'club', zemin: true }))]);
        await wait(0.3);
        break;
      }
      default: { // heal, buff: şifa ve durum efektleri satır satır (applyFx) oynar
        castFx();
        await c.raiseArms();
        await wait(0.3); hitAll(spell);
      }
    }
    c.arcTint = 0;
    rest.forEach(f => applyFx(f, from, false, ctx));
    KAM.settle(); // tabana dön (biri öldüyse taban yeniden hesaplanır)
    await wait(0.3);
  }

  // Boss ya da kapı kaptanı sahneye girdi: boss'ta kamera alçaktan yaklaşır, yer sarsılır, adı duyurulur; kaptanda yalnızca efekt.
  // Süreler oyun saatindedir: 3x hızda ve otomatik modda kısalır.
  async function bossIntro(a) {
    const c = a.char, k = c.scale, u = a.unit;
    if (!u.boss) { showBanner(u.name, 'Kapı kaptanı', 'B'); fx(EVENT_FX.boss, c); return wait(0.35); }
    bossCard(u);
    // 22 Kas: genişletilmiş kadraj (boss ve parti birlikte, biraz alçaktan bossa doğru); bitince yumuşak dönüş
    KAM.focusBoss(a, [...actors.values()].filter(x => x.unit.side === 'A' && !x.gone));
    await wait(0.7);
    fx(EVENT_FX.boss, c);
    tween(0.35, e => c.root.scale.setScalar(k * (0.88 + 0.12 * e)), ease.back);
    await wait(0.85);
    KAM.recover(); await wait(0.5);
  }

  async function play(events) {
    for (const ev of events) {
      if (token !== world.token) return;
      SFX.event(ev, battle, ui.speed);
      if (ev.t === 'bannerPoint') {
        showBanner(`Kontrol noktası ${ev.n + 1}`, ev.winner === 'A' ? 'Kazanıldı' : ev.winner === 'B' ? 'Kaybedildi' : 'Berabere', ev.winner === 'A' ? 'A' : 'B');
        await wait(0.5);
      } else if (ev.t === 'wave') {
        // O-2 (B3 isteği): eski dalganın düşman çerçevesi yeni dalganın birimleri yerleşene dek DOM'da kalır (yalnız çizim; savaş mantığı aynı)
        const eskiHud = [];
        for (const a of actors.values()) if (a.unit.side === 'B' && !a.gone) { a.gone = true; eskiHud.push(a.hud); a.hud.style.visibility = 'hidden'; a.char.root.visible = false; } // B3 T10: çizimi gizlenen düşmanın can çubuğu da gizlenir (DOM'da kalır; havada duran çubuk yok)
        if (ev.n > 0) { setTitle(ev.n); showBanner(`${ev.restore ? 'Raunt' : 'Dalga'} ${ev.n + 1}/${ev.of}`, ev.restore ? 'Tarafın yenilendi' : 'Yeni düşmanlar', 'B'); await wait(0.5); }
        else if (setup.lead) showBanner('Açılış turu', 'Önce sen oynarsın', 'A'); // yaratıklara karşı ilk hamleler partinindir (battle.js: lead)
        if (ev.restore) for (const a of actors.values()) if (a.unit.side === 'A') {
          a.char.revive(a.face, a.home); a.shown = a.unit.maxHp;
          fx(EVENT_FX.restore, a.char); syncStatus(a);
        }
        const us = ev.ids.map(id => battle.get(id));
        const rest = us.filter(u => !u.boss), hasBoss = us.some(u => u.boss); // boss ayrı yerde; yardımcılar ön-solunda dizilir
        const fresh = us.map(u => { const a = place(u, u.boss ? 1 : rest.length, u.boss ? 0 : rest.indexOf(u), hasBoss); const z = a.home.z; a.char.pos.z = z - 4; tween(0.5, k => { a.char.pos.z = z - 4 + 4 * k; }, ease.out).then(() => fx(EVENT_FX.wave, a.char)); return a; });
        for (const h of eskiHud) h.remove();
        KAM.settle(true); // 22 Kas: yeni dalga → kadraj yeniden kurulur
        setTitle(ev.n); renderOrder();
        let openDone = null;
        if (ev.n === 0 && !ev.restore) { await wait(0.5); if (token !== world.token) return; openDone = openCard(title, setup.waves.length); } // O-8: düşmanların girişi (0,5 sn) bitti
        await wait(ev.n > 0 ? 0.6 : 0.1);
        const lead = fresh.find(a => a.unit.boss) || fresh.find(a => a.unit.captain);
        if (lead) { await wait(ev.n > 0 ? 0 : 1.5); if (openDone) await openDone; if (token !== world.token) return; await bossIntro(lead); } // ilk dalgada açılış kamerası ve açılış kartı bitsin
      } else if (ev.t === 'turn') {
        ui.active = ev.u; renderOrder();
        const a = byId(ev.u);
        if (ev.mp !== undefined) a.shownMp = ev.mp;
        if (a.unit.alive) fx(EVENT_FX.turn, a.char);
        for (const tk of ev.ticks) {
          a.shown = tk.hp;
          floatText(a.char.headPos(), tk.s === 'regen' ? `+${tk.amt}` : `${STATUS[tk.s].icon} −${tk.amt}`, tk.s === 'regen' ? 'heal' : 'dot ' + tk.s);
          fx(fxOfTick(tk.s), a.char);
          if (tk.s === 'poison') vfxR4('08_poison_cloud', a.char, { ank: 'ayak', boy: 0.8 }); else if (tk.s === 'burn') vfxR4('05_fire_burst', a.char, { boy: 0.7 });
          if (tk.killed) { a.shown = 0; a.char.die(); KAM.settle(); }
        }
        if (ev.enrage) { const O = a.unit.ofke; /* Kül Öfkesi: sayılan basamak tavanı (O.c) aşılmaz; sayaç kuraldaki tavanla aynı gösterilir */ floatText(a.char.headPos(), O ? `KÜL ÖFKESİ ${Math.min(ev.enrage, O.c)}/${O.c}` : `ÖFKE ×${ev.enrage}`, 'crit'); fx(EVENT_FX.enrage, a.char); }
        if (ev.skip) { floatText(a.char.headPos(), `${STATUS[ev.skip].icon} ${STATUS[ev.skip].name}`, 'st bad'); fx(EVENT_FX.skip, a.char, { s: ev.skip }); }
        if (ev.ticks.length || ev.skip) await wait(0.45);
        syncStatus(a);
      } else if (ev.t === 'pet') { // P28 Ahır yoldaşının destek hamlesi (battle.js petMove)
        await playPet(ev);
        renderOrder(); syncBdw();
      } else if (ev.t === 'skill') {
        if (ev.mp !== undefined && byId(ev.u)) byId(ev.u).shownMp = ev.mp;
        await playSkill(ev);
        ui.active = null; renderOrder(); syncBdw();
      } else if (ev.t === 'bdw') { // Anıt Savaşı: dirilme, anıt yenilenmesi, raunt
        const a = ev.u ? byId(ev.u) : null;
        if (ev.k === 'rise' && a) { a.char.revive(a.face, a.home); a.shown = ev.hp; a.hop = -1; fx(EVENT_FX.revive, a.char); vfxR4('09_holy_heal_pillar', a.char, { ank: 'yukari' }); floatText(a.char.headPos(), 'Döndü', 'heal'); syncStatus(a); KAM.settle(); await wait(0.25); }
        else if (ev.k === 'mend' && a) { a.shown = ev.hp; floatText(a.char.headPos(), `+${ev.amt}`, 'heal'); fx(EVENT_FX.heal, a.char, { color: 0xffd27a }); }
        else if (ev.k === 'round' && ev.n % 5 === 0 && ev.n < ev.of) showBanner(`Raunt ${ev.n + 1}/${ev.of}`, `Puan ${battle.bdw.pts.A}–${battle.bdw.pts.B}`, 'A');
        syncBdw();
      } else if (ev.t === 'lastStand') { // İÇERİK KAPANIŞI: Son direniş (battle.js triggerLastStand) görselsizdi; birim 1 canla ayakta kalır
        const a = byId(ev.u);
        if (a) { a.shown = 1; floatText(a.char.headPos(), 'Son direniş', 'st good'); fx(EVENT_FX.resist, a.char); syncStatus(a); await wait(0.3); }
      } else if (ev.t === 'pot') { // iksir: serbest hamle (tur bitmez)
        const a = byId(ev.u);
        if (a) {
          a.shown = ev.hp; if (ev.mp !== undefined) a.shownMp = ev.mp;
          floatText(a.char.headPos(), `${POT[ev.k].name} +${ev.amt}`, ev.k === 'hp' ? 'heal' : 'st good');
          fx(EVENT_FX.heal, a.char, { color: ev.k === 'hp' ? 0xff5a4a : 0x5aa8ff });
          SFX.fx({ k: 'heal', u: ev.u, amt: ev.amt }, a);
          await wait(0.35);
        }
      }
    }
    for (const a of actors.values()) if (!a.gone) { a.shown = a.unit.hp; syncStatus(a); }
  }

  (async () => {
    let r = battle.advance();
    // O-8 (B3 isteği): açılış kartı ilk dalganın birimleri yerleşip kadraj kurulduktan SONRA çizilir (wave n=0 dalında);
    // ilk olay grubunda dalga yoksa eskisi gibi hemen çizilir. Olay sırası ve savaş kuralları değişmez.
    if (!r.events.some(e => e.t === 'wave')) { openCard(title, setup.waves.length); await wait(0.5); }
    await play(r.events);
    while (!r.over) {
      if (token !== world.token) return;
      ui.active = r.pending; renderOrder();
      const pu = battle.pending, mine = !coop || String(pu.ctl) === coop.me;
      let c;
      if (!mine) { // ortak savaş: sıra parti arkadaşında
        $('#bwho').innerHTML = `<b>${escH(pu.name)}</b> · <span>hamlesini seçiyor…</span>`; document.body.classList.add('coop-wait');
        c = await coop.getAct(actions.length);
        document.body.classList.remove('coop-wait'); $('#bwho').textContent = '';
      } else {
        c = await askPlayer(pu);
        if (coop && !(await coop.putAct(actions.length, c))) c = await coop.getAct(actions.length); // süre doldu ya da çakıştı: sunucunun hamlesi geçerli
      }
      if (token !== world.token) return;
      if (coop && c === null) { battle.finish('B'); r = { over: 'B' }; break; } // sunucunun kesin nöbet bitişi
      let nz; // v91: hamle önce sunucuya kaydedilir, zarların anahtarı (nonce) ondan sonra gelir
      if (step) { try { nz = await step(actions.length, c); } catch { nz = null; } if (token !== world.token) return; if (nz === null || nz === undefined) { clock.scale = 1; battleUI.hidden = true; BT.on = false; ashScene(false); KAM.end(); return onDone(false, actions, true); } }
      actions.push(c);
      r = battle.advance(c, nz);
      await play(r.events);
    }
    if (token !== world.token) return;
    SFX.end();
    // Bitiş: ayakta kalanlar kutlar; zaferde sahne aydınlanır ve altın ışık iner, yenilgide kararır
    const winners = [...actors.values()].filter(a => !a.gone && a.unit.side === r.over && a.unit.alive).map(a => a.char);
    winners.forEach(c => c.cheer());
    if (r.over !== 'D') fx(r.over === 'A' ? EVENT_FX.victory : EVENT_FX.defeat, winners);
    if (r.over === 'A') winners.forEach(c => vfxR4('15_levelup_radiance', c, { ank: 'yukari' })); // REV04: zafer ışıltısı
    endCard(r.over === 'A', r.over === 'D');
    await wait(1.6);
    if (token !== world.token) return;
    clock.scale = 1;
    battleUI.hidden = true; BT.on = false; ashScene(false); KAM.end();
    onDone(r.over === 'A', actions);
  })();
}

// Hızlandırma desteklenen savaşlarda otomatik seçimden bağımsızdır.
const baseSpeed = () => (A11Y.speed < 1 ? A11Y.speed : 1);
// Birincil Saldır/Kullan düğmesi (22 Kas): sıra oyuncudayken açık; OTO açıkken de basılabilir (yapay zekâdan önce davranır)
function prim(on, label) { const b = document.getElementById('bprim'); if (!b) return; b.disabled = !on; if (label) b.textContent = label; }
document.getElementById('bprim')?.addEventListener('click', () => ui.primary?.());
function renderButtons() {
  if (ui.fast === false && ui.speed > 1) { ui.speed = baseSpeed(); clock.scale = ui.speed; } // 22 Kas (kullanıcı): hız OTO kapalıyken de 1x→2x→3x→1x döner
  const autoButton = $('#bauto');
  autoButton.hidden = !OTO.ok();
  autoButton.title = ui.auto ? 'Otomatik savaş açık' : 'Otomatik savaş kapalı';
  autoButton.classList.toggle('on', ui.auto);
  autoButton.setAttribute('aria-pressed', String(!!ui.auto));
  const pot = $('#bapot');
  if (pot) {
    const enabled = potPref();
    pot.hidden = !OTO.ok() || !ui.hasPot;
    pot.classList.toggle('on', enabled);
    pot.setAttribute('aria-pressed', String(!!enabled));
    pot.title = enabled ? 'Oto İksir açık: OTO can %40, mana %15 altına inince iksir içer' : 'Oto İksir kapalı: OTO iksir harcamaz';
  }
  const speed = $('#bspeed');
  speed.title = ui.fast === false ? 'Bu savaşta hız sabit' : 'Savaş hızı';
  speed.setAttribute('aria-label', `${speed.title} · ${ui.speed}x`);
  speed.classList.toggle('accelerated', ui.speed > 1);
  speed.textContent = `${ui.speed}x`;
  speed.classList.toggle('off', ui.fast === false);
}
$('#bauto').onclick = () => { if (potLock()) return lockMsg(); if (!OTO.ok()) return; document.querySelector('.oto-tip')?.remove(); $('#bauto').classList.remove('tut-pulse'); ui.auto = !ui.auto; BT.auto = ui.auto; PREF.set('dd_oto', ui.auto ? '1' : '0'); if (ui.auto && [2, 3].includes(+PREF.get('dd_speed')) && ui.fast !== false) { ui.speed = +PREF.get('dd_speed'); clock.scale = ui.speed; } renderButtons(); if (ui.auto) ui.autoPick?.(); };
$('#bapot').onclick = () => { const on = !potPref(); PREF.set('dd_autopot', on ? '1' : '0'); if (ui.battle) ui.battle.noAutoPot = !on; const w = $('#bwho'); if (w) w.innerHTML = `<b>Oto İksir ${on ? 'açık' : 'kapalı'}</b> · <span>${on ? 'Can %40, mana %15 altına inince OTO iksir içer.' : 'OTO iksir harcamaz; istersen kendin içebilirsin.'}</span>`; renderButtons(); };
$('#bspeed').onclick = () => { if (ui.fast === false) { const w = $('#bwho'); if (w) w.innerHTML = '<b>Hızlandırma</b> · <span>2x ve 3x yalnız PvE ve tek oyunculu savaşta kullanılır.</span>'; return; } ui.speed = ui.speed < 1 ? 1 : ui.speed === 1 ? 2 : ui.speed === 2 ? 3 : (A11Y.speed < 1 ? A11Y.speed : 1); clock.scale = ui.speed; PREF.set('dd_speed', String(ui.speed)); renderButtons(); };
$('#bexit').onclick = () => (potLock() ? lockMsg() : ui.onExit?.());

let downAt = null;
const stage = document.getElementById('stage');
stage.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
stage.addEventListener('pointerup', e => { if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) < 12 && !battleUI.hidden) onTap?.(e.clientX, e.clientY); });
