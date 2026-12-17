// Arayüz çekirdeği: ortak yardımcılar, tıklama yönlendirme, pencere ve modal sistemi, eşya/portre parçaları.
// Arayüz kural hesaplamaz: gösterim için shared/ tablolarını okur, her değişikliği api.act ile sunucuya sorar.
import { heroBust } from './astra.js';
import { r4Url } from './rev04.js';
import { rankName } from '../shared/rutbe.js';
import { url as g5url } from './hub2d-grafik5-veri.js'; // eski grafik5-png.js (DOSYA_SINIRI.md)
import { S, act, now } from './api.js';
import { CLASSES, ENERGY, UNLOCK, SHARDS, PREMIUM, TITLES, FACTION_BONUS, bonusLines, xpNeed, SERVER, FACTIONS, WAR_BONUS } from '../shared/content.js';
import { KINGDOM } from '../shared/realm.js';
import { premTier } from '../shared/state.js';
import { achTitle, ACH, achHeld, achBonus } from '../shared/meta.js';
import { seasonTitle } from '../shared/pvp.js';
import { weaponFx, WEAPON_FX, WFX_PCT, SLOTS, GRADES, STONES, itemBase, itemStats, mainStats, subsOf, subCount, fmtSub, SUB_UP, itemName, STAT_LABEL, fmtStat, gradeOf, isCoef, rqOf, meetsRq, RQ_LABEL, allBases, parcalaBeklenen } from '../shared/items.js';
import { MOBS, codexMobs } from '../shared/zones.js';
import { weaponModel, statTotals, elxTo, GRIP } from '../shared/hero.js';
// Silahın el bilgisi: çift el ya da tek el (tek el silahı sol el boşken iki elle kavranır: hero.js GRIP)
export const handText = B => B?.kind !== 'weapon' ? '' : B.hands === 2 ? ' · Çift el' : ` · Tek el (sol el boşken iki elle kavranır: saldırı ve büyü ×${String(1 + GRIP).replace('.', ',')})`;
import { clsOf, mainId } from '../shared/roster.js';
import { capeOf } from '../shared/clan.js';
import { svg, ri, RES_COLOR } from './icons.js';
import { itemIcon } from './item-icons.js';
import { portraitAttrs } from './portraits.js';
import { mobResim, mobCizim } from './yaratik2d.js'; // G3 boyalı yaratık portreleri (Ansiklopedi, VS, rapor…)
import { unitLook } from './combat.js';
import { plusCls } from './kaplama-parts.js'; // artı seviyesinin ışıma sınıfları (+7 ve üstü)

export const $ = s => document.querySelector(s);
export const hud = $('#hud'), win = $('#win'), modal = $('#modal'), chatbar = $('#chatbar');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = n => Math.round(n).toLocaleString('tr-TR');
// Türkçe ondalık virgülü (denetim D3): bütün yüzde yazıları bu iki biçimleyiciden geçer
export const pct = v => '%' + String(v * 100 >= 10 || v === 0 ? Math.round(v * 100) : +(v * 100).toFixed(2)).replace('.', ',');
export const stars = n => (n >= 1 && n <= 3 ? `<span class="kstars k${n}" title="${n}/3 yıldız" aria-label="${n}/3 yıldız"></span>` : `<span><span class="stars off">★★★</span></span>`); // Aşama 2 kit yıldız rozeti
// Deneyim (TP) yalnızca yüzde olarak gösterilir: kazanç, seviyenin gerektirdiği TP'nin yüzdesidir
export const pctTxt = v => `%${v >= 10 ? Math.floor(v) : (v >= 1 ? v.toFixed(1) : v.toFixed(2)).replace('.', ',')}`;
export const xpGain = (xp, lvl) => `+${pctTxt(100 * xp / Math.max(1, xpNeed(lvl ?? S.lvl)))} XP`;
export const clockText = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}sa ${Math.floor(s % 3600 / 60)}dk` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
// P28 bildirim (25 Kas, kullanıcı: "yukarıda çıkan bildirimleri kaldır"): eylem geri bildirimi artık üstte değil, ALT ortada
// tek satır (#toastAlt). Ölçüler tek tabloda.
const TOAST = { ms: 1600, gap: 8, freePct: 0.12 };
let toastT;
// Satırın alttan uzaklığı (px): savaşta yetenek çubuğunun, açık modal/pencerede kutunun alt kenarının içinde, ana ekranda dock'un üstünde
function toastBottom() {
  // V51 B3 dikey (412×915): döndürülmüş kipte (html.rot, orient.js) yükseklik ve kutular mantıksal yatay eksene çevrilir;
  // çevrilmezse satır ana ekranda ekran dışına (bottom≈510px), pencere/modalda düğme ve başlıkların üstüne düşüyordu.
  const rot = document.documentElement.classList.contains('rot'), iw = window.innerWidth, vh = rot ? iw : window.innerHeight;
  const vis = el => { if (!el || !el.getClientRects().length) return null; const r = el.getBoundingClientRect(); return rot ? { top: iw - r.right, bottom: iw - r.left, height: r.width } : r; };
  const bt = $('#battleUI:not([hidden])') && vis($('#skills'));
  if (bt && bt.height) return vh - bt.top + TOAST.gap;
  const box = (!modal.hidden && vis(modal.querySelector('.box, .frame') || modal.firstElementChild)) || (!win.hidden && vis(win.querySelector('.frame') || win.firstElementChild));
  if (box && box.height) return Math.max(TOAST.gap, vh - box.bottom + TOAST.gap);
  // Dar başkentte sohbet, alt menüden daha yüksek. Yatay ve döndürülmüş
  // yerleşimlerde geri bildirimi ikisinin de üstünde tut.
  if (!hud.hidden) {
    const rail = vis(hud.querySelector('.realm [data-region="alt_kisayol_bari"]'));
    if (rail?.height) {
      const chat = vis($('#chatbar:not([hidden])'));
      return vh - Math.min(rail.top, chat?.top ?? rail.top) + TOAST.gap;
    }
  }
  const dock = !hud.hidden && [...hud.querySelectorAll('.s2-dock, .dock')].map(vis).find(r => r && r.height);
  if (dock) return vh - dock.top + TOAST.gap;
  return Math.round(vh * TOAST.freePct);
}
/**
 * Oyuncunun kendi eylemine kısa geri bildirim ("Yeterli akçe yok", "Satın alındı"). İmza değişmedi.
 * Ekranın alt ortasında tek satır, TOAST.ms sonra kalkar. Eski #toast'a metin uyumluluk için yazılır (gözlemciler) ama gösterilmez.
 * @param {string} msg gösterilecek kısa metin
 */
export function toast(msg, welcome = false) {
  hooks.sfx?.('toast');
  const t = $('#toast'); if (t) t.textContent = msg;
  let el = document.getElementById('toastAlt');
  if (!el) { el = document.createElement('div'); el.id = 'toastAlt'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); (t?.parentNode || document.body).insertBefore(el, t ? t.nextSibling : null); }
  el.classList.toggle('welcome', welcome === true);
  el.textContent = msg; el.style.bottom = `${toastBottom()}px`; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), TOAST.ms);
}
export function clearToast() {
  clearTimeout(toastT); toastT = 0;
  const el = document.getElementById('toastAlt'); if (el) { el.classList.remove('on'); el.textContent = ''; }
  const t = $('#toast'); if (t) t.textContent = '';
}
export const hooks = { hud() {} }; // sfx(tür, ad): ses paketi buraya bağlanır (ui-ses.js) · ana üs kendi çizimini buraya bağlar · err(e): hatayı kendi kutusuyla gösteren modül true döner (ui-pvp.js: çanta dolu)
export async function run(type, payload) { try { return await act(type, payload); } catch (e) { if (!hooks.err?.(e)) toast(hooks.errText?.(e) ?? e.message); return null; } }

// ---- Tıklama yönlendirme: data-a="işlem" ----
// P26 G3: parametresiz çağrı koruması. Her ACT eylemi sarılır: (1) `A.x()` / `A.x(null)` → `A.x({})` (güvenli varsayılan);
// (2) eylem boş parametreyle ({} ya da hiç) çağrılıp gerekli bir alanı (kimlik vb.) bulamadığı için TypeError atarsa eylem
// sessizce yok sayılır (yalnız konsol uyarısı). Tıklamadan gelen dataset (DOMStringMap) asla yutulmaz: gerçek hatalar görünür kalır.
const bosMu = d => d == null || (Object.getPrototypeOf(d) === Object.prototype && !Object.keys(d).length);
const yut = (k, e) => { if (e instanceof TypeError) { console.warn(`ACT.${String(k)}: parametresiz çağrı yok sayıldı (${e.message})`); return null; } throw e; };
/** Eylemi parametresiz çağrıya karşı korur (bkz. yukarı). İç yardımcı; ACT tablosuna atanan her işleve uygulanır. */
let eylemAn = null; // B3 T7: şu an (eşzamanlı) çalışan tıklama eylemi → showModal kutuyu hangi eylemin açtığını bilir (dd-v15 yeniden çizimi)
function korumali(k, f) {
  const g = function (d, ...r) {
    const bos = bosMu(d), o = eylemAn; eylemAn = { k, d: d ?? {} };
    try {
      if (!bos) return f.call(this, d, ...r);
      try { const v = f.call(this, d ?? {}, ...r); return v && typeof v.then === 'function' ? v.catch(e => yut(k, e)) : v; } catch (e) { return yut(k, e); }
    } finally { eylemAn = o; }
  };
  g.asil = f;
  return g;
}
/** Eylem tablosu: data-a="ad" → ACT.ad(dataset, düğme). Atanan işlevler `korumali` ile sarılır. */
export const ACT = new Proxy({}, { set(t, k, v) { t[k] = typeof v === 'function' && !v.asil ? korumali(k, v) : v; return true; } });
for (const root of [hud, win, modal, chatbar]) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (root === modal && performance.now() - modalOpenedAt < 400) return; // 19 Kas: sahneye dokunuşla açılan pencerede aynı dokunuşun 'hayalet tıklaması' ilk seçeneğe (ör. Kapı → Sefer/ışınlanma) basmasın
    if (b && root.contains(b) && !b.disabled) {
      if (root === modal && b.hasAttribute('data-dismiss-modal')) closeModal();
      ACT[b.dataset.a]?.(b.dataset, b);
      hooks.sfx?.('tap', b.dataset.a);
    }
  });
  // yazı kutusunda Enter: data-enter="işlem"
  root.addEventListener('keydown', e => { const t = e.target; if (e.key === 'Enter' && t.dataset?.enter) { e.preventDefault(); ACT[t.dataset.enter]?.(t.dataset, t); } });
}

// ---- Kilit: bina ve modların açılış seviyesi ----
export const locked = key => S.lvl < (UNLOCK[key] || 1);
export const lockNote = key => `Seviye ${UNLOCK[key]} olunca açılır.`;

// ---- Eşya ve ganimet ----
export const SLOT_ICON = { wr: 'sword', wl: 'shield', helm: 'helm', chest: 'chest', legs: 'legs', gloves: 'gloves', boots: 'boots', ear1: 'ear', ear2: 'ear', neck: 'neck', ring1: 'ring', ring2: 'ring', belt: 'belt' };
// Eşya karesi: ikon tabana göre (item-icons.js), çerçeve ve zemin kaliteye göre; eşsizde parıltı, +7 ve +9'da hale (index.html)
export const ico = (it, cls = '') => { const B = itemBase(it.b); it = { ...it, g: gradeOf(it.b, it.g) }; return `<span class="ico it g${it.g} ${cls}${it.r ? ' rf' : ''}${B.unique ? ' uq' : ''}${plusCls(it.p)}"><span class="ig">${itemIcon(it.b) || svg(B.icon)}</span>${it.p ? `<em>+${it.p}</em>` : ''}</span>`; };
// İki küpe ve iki yüzük için aynı boş yuva resmi kullanılır.
export function slotIco(s) {
  const key = s === 'wr' ? 'hand_main' : s === 'wl' ? 'hand_off' : s.replace(/[12]$/, '');
  const url = r4Url('kit:nb3_bos_' + key);
  return `<span class="ico empty">${url ? `<img class="gi socket-art" alt="" draggable="false" src="${url}">` : svg(SLOT_ICON[s])}</span>`;
}
// Satır başı ikonları: yuvarlak madalyon (bina, mod, görev) ve kaynak karesi (taş, toz, muska…)
export const med = (kind, cls = '', badge = '') => `<span class="med ${cls}">${svg(kind)}${badge === '' ? '' : `<em>${badge}</em>`}</span>`; // badge: köşe sayısı (ör. verilen nitelik puanı)
export const resTile = (kind, cls = '') => `<span class="ico rs ${cls}" style="--gc:${RES_COLOR[kind] || '#e7c75a'}">${svg(kind)}</span>`;
// Eşya satırı: ad nadirlik renginde, yanında nadirlik etiketi; temel statlar düz yazı, savunma katsayıları / dirençler /
// savunma delme ayrı çipler (cfs) olarak gösterilir (css/esya.css)
// Asanın element hasarı (elx) karakterin uzmanlığına göre yazılır: Yıldırım uzmanında Yıldırım Hasarı, öbürlerinde Alev Hasarı
const elxLabel = () => { try { return elxTo(S.heroes[mainId(S)]) === 'bolt' ? 'Yıldırım Hasarı' : 'Alev Hasarı'; } catch { return STAT_LABEL.elx; } };
// pdmg: eşyanın sabit element hasarı; eşya verilirse türü adıyla yazılır (Zehir / Alev / Şimşek / Buzul Hasarı)
const pdmgLabel = it => { const f = it && weaponFx(it); return f && WEAPON_FX[f] ? `${WEAPON_FX[f].name} Hasarı` : STAT_LABEL.pdmg; };
export const statText = (st, it) => Object.entries(st).filter(([k]) => !isCoef(k)).map(([k, v]) => `${k === 'elx' ? elxLabel() : k === 'pdmg' ? pdmgLabel(it) : STAT_LABEL[k]} ${fmtStat(k, v)}`).join(' · ');
export const coefChips = st => { const c = Object.entries(st).filter(([k, v]) => isCoef(k) && v > 0); return c.length ? `<span class="cfs">${c.map(([k, v]) => `<span class="cf ${k === 'pen' ? 'pen' : ''}">${STAT_LABEL[k]} ${fmtStat(k, v)}</span>`).join('')}</span>` : ''; };
export const rarTag = g => `<span class="rar g${g}">${GRADES[g].name}</span>`;
// Yan statlar (items.js subsOf): güçlenenler ▲ ile; sonraki güçlenmenin artısı ipucunda
export const subChips = it => { const sb = subsOf(it), n = subCount(it); if (!sb.length) return n ? `<span class="subs"><span class="sb">${n} rastgele yan stat</span></span>` : ''; const nx = SUB_UP.find(x => (it.p || 0) < x); return `<span class="subs" title="${nx ? `+${nx}'te bir yan stat güçlenir` : 'Bütün güçlenmeler alındı'}">${sb.map(x => `<span class="sb${x.up ? ' upd' : ''}">${esc(fmtSub(x))}${x.up ? ` <i>${'▲'.repeat(x.up)}</i>` : ''}</span>`).join('')}</span>`; };
// Eşya şartı: nitelik şartı varsa (items.js rqOf) seviye yerine o yazılır; ana kahraman karşılamıyorsa kırmızı
const rqText = it => { const r = rqOf(it), B = itemBase(it.b); if (!r) return `Sv. ${B.req}`; let ok = true; try { ok = meetsRq(it, statTotals(S, mainId(S))); } catch { /* kayıt yok */ } return `<b class="${ok ? '' : 'bad'}" style="${ok ? '' : 'color:#ff6b5b'}">Gerekli ${Object.entries(r).map(([k, v]) => `${RQ_LABEL[k]} ${v}`).join(', ')}</b>`; };
const itemLine0 = it => { const B = itemBase(it.b), g = gradeOf(it.b, it.g), st = mainStats(it); return `<span class="gn g${g}${plusCls(it.p)}">${esc(itemName(it))}</span> ${rarTag(g)}<br><span class="mut">${rqText(it)}${handText(B)} · ${statText(st, it)}</span>${coefChips(st)}${subChips(it)}`; };
// Silah efekti (shared/items.js WEAPON_FX, weaponFx): kartta efekt renginde çip
export const itemLine = it => { const k = weaponFx(it), E = k && WEAPON_FX[k]; return itemLine0(it) + (E ? ` <span class="cfs"><span class="cf efx-${k}" style="background:#2a1a33;color:#fff;border-color:#${E.color.toString(16).padStart(6, '0')}">${E.icon} ${E.name}: isabette hasarın %${Math.round(WFX_PCT * 100)}'i${mainStats(it).pdmg ? ` + ${mainStats(it).pdmg}` : ''} kadar ${E.name.toLowerCase()} hasarı</span></span>` : ''); };
export const ELEMENT = { fire: 'Ateş', ice: 'Buz', bolt: 'Yıldırım' };
export const dropLabel = key => key === 'gear' ? 'Kademe eşyası (rastgele)' : key === 'dust' ? 'Örs Tozu' : key === 'ember' ? 'Tav Közü' : key === 'charm' ? 'Uğur Muskası' : key === 'mark' ? 'Boss izi' : key === 'seal' ? 'Mühür Taşı' : key.startsWith('stone') ? STONES[+key[5]].name : itemBase(key)?.name || key;
const WALLET = { dust: ['toz', 'Örs Tozu'], charm: ['charm', 'Uğur Muskası'], ember: ['ember', 'Tav Közü'], mark: ['mark', 'Boss izi'], akce: ['akce', 'Akçe'], yakut: ['gem', 'Yakut'], san: ['san', 'Şan'], ore: ['ore', 'Cevher'], seal: ['seal', 'Mühür Taşı'], energy: ['energy', 'Enerji'], nisan: ['nisan', 'Oba Nişanı'], berat: ['berat', 'Yoldaş Beratı'] };
// Ganimet kaydının (l.t) ve ansiklopedi drop anahtarının kaynak ikonu türü
export const lootKind = l => l.t === 'stone' ? `stone${l.g}` : l.t === 'shard' ? `shard_${l.k}` : WALLET[l.t]?.[0] || 'gift';
export const dropIco = key => itemBase(key) ? ico({ b: key, g: itemBase(key).unique ? 2 : 0, p: 0 }, 'sm') : resTile(key === 'dust' ? 'toz' : key, 'sm');
// V7 F01: Parçala karşılığı. Önizleme beklenen değeri (kesirli taş zarla tamamlanır), sonuç gerçek işlem yanıtını yazar.
const tasSay = x => (Math.round(x * 10) / 10).toLocaleString('tr-TR');
export const parcalaOnizleme = items => { const t = [0, 0, 0]; let a = 0; for (const it of items) { const b = parcalaBeklenen(it); t[b.g] += b.tas; a += b.akce; }
  return [...t.map((n, g) => n > 0 ? `≈${tasSay(n)} ${STONES[g].name}` : '').filter(Boolean), `+${fmt(a)} akçe`].join(' · '); };
export const parcalaSonucMetni = r => [...(r?.tas || []).map((n, g) => n > 0 ? `+${n} ${STONES[g].name}` : '').filter(Boolean), `+${fmt(r?.akce || 0)} akçe`].join(' · ');
export const dropText = l => l.t === 'item' ? itemBase(l.b).name : l.t === 'stone' ? `${l.n}× ${STONES[l.g].name}` : l.t === 'shard' ? `${l.n}× ${SHARDS[l.k]}` : `${fmt(l.n)} ${WALLET[l.t]?.[1] || l.t}`;
export function lootHtml(loot, icon = ri) {
  return loot.map(l => {
    if (l.t === 'item') return `<div class="g${l.g} li">${ico({ b: l.b, g: l.g, p: 0 }, 'sm')}<span class="gn g${l.g}">${esc(itemBase(l.b).name)}</span>${l.donustu ? `<span class="mut">→ çanta dolu: ${l.donustu.tas ? `${l.donustu.tas}× ${STONES[l.donustu.g].name} + ` : ''}${fmt(l.donustu.akce)} akçe</span>` : l.dusted ? `<span class="mut">→ ${l.dusted} toz</span>` : ''}</div>`;
    if (l.t === 'stone') return `<div>${icon(lootKind(l))} ${STONES[l.g].name} ×${l.n}</div>`;
    if (l.t === 'shard') return `<div>${icon(lootKind(l))} ${SHARDS[l.k]} ×${l.n}</div>`;
    return `<div>${icon(lootKind(l))} ${WALLET[l.t]?.[1] || l.t} ×${fmt(l.n)}</div>`;
  }).join('');
}
// Ödül çipi: ikon + dropText (görev ödülü, posta içeriği)
export const lootChip = l => `<span class="chip rw${l.t === 'item' ? ` gn g${gradeOf(l.b, l.g)}` : ''}">${l.t === 'item' ? ico({ b: l.b, g: l.g, p: l.p || 0 }, 'xs') : ri(lootKind(l))}${dropText(l)}</span>`; // eşya: küçük eşya karesi (kaplama)
export const lootBox = (loot, icon) => loot?.length ? `<div class="loot">${lootHtml(loot, icon)}</div>` : '';
export const lootToast = loot => { if (loot?.length) toast('+ ' + loot.map(dropText).join(', ')); };

// ---- 2B portreler (3B modelden üretilir; bkz. portraits.js) ----
export const DEF_W = { warrior: { weapon: 'none', shield: false, plus: 0 }, // Savaşçı eli boş başlar (state.js STARTER_GEAR)
   rogue: { weapon: 'dagger', shield: false, plus: 0 }, priest: { weapon: 'mace', shield: true, plus: 0 }, mage: { weapon: 'staff', shield: false, plus: 0 } };
export const mobRank = M => M.boss ? 'boss' : M.captain ? 'captain' : 'mob';
export function mobImg(id, full = false, cls = '') {
  const M = MOBS[id], bg = mobRank(M), u = mobResim(id, full);
  if (u) return `<img class="pt ${bg} ${cls} m2d${full ? ' m2df' : ''}" alt="${esc(M.name)}" src="${u}">`; // G3 çizimi hazır
  const bek = mobCizim(id) ? ` data-m2d="${id}:${full ? 1 : 0}"` : ''; // paket inince yerinde değişir (yaratik2d.js)
  return `<img class="pt ${bg} ${cls}"${bek} alt="${esc(M.name)}" ${portraitAttrs(`m:${id}:${full ? 'f' : 'b'}`, id, { look: M.look, model: {}, bg, full, mid: id })}>`;
}
// cape: klan pelerini ({ c, a, s, l }). Kendi kahramanın için (taraf ve silah verilmeden) çağrılınca kendi pelerinin kullanılır.
// v: görünüm tonu (kadro: aynı sınıftan ikinci kahraman renk tonuyla ayrışır; 0 = sınıfın özgün renkleri)
export function heroImg(cls, full = false, c2 = '', faction, w, cape, v = 0) {
  if (faction === undefined && w === undefined && cape === undefined) cape = S.clan ? capeOf(S.clanTag) : null;
  faction ??= S.faction; w ??= S?.heroes?.[cls] ? weaponModel(S, cls) : S && clsOf(S) === cls ? weaponModel(S, mainId(S)) : DEF_W[cls]; // sınıf anahtarı: karakterin sınıfıysa kendi silahı, değilse varsayılan
  const L = unitLook({ cls, faction, wm: w, cape, v }), glow = (w.plus || 0) >= 7 ? `${w.plus}.${w.g || 0}` : w.g === 2 ? '0.2' : 0, ck = (cape ? `:c${cape.c}.${cape.a}.${cape.s}.${cape.l}` : '') + (v ? `:v${v}` : '');
  return `<img class="pt hero ${c2}" alt="${CLASSES[cls].name}" ${portraitAttrs(`h:${faction}:${cls}:${w.weapon}${w.glb ? '~' + w.glb : ''}${w.sglb ? '~' + w.sglb : ''}:${+!!w.shield}:${glow}:${full ? 'f' : 'b'}${(w.ap || 0) >= 7 ? `:A${w.ap}.${w.ag || 0}` : ''}${ck}`, v ? '' : `${cls}.${faction}${full ? ':f' : ''}`, { look: L.look, model: L.model, bg: faction, full, tid: cls })}>`; // glow: artılı silahın parıltısı (artı ve nadirlik) portrede de görünür
}
// Büyük illüstrasyon portresi (Kadro, kahraman ekranı, Meydan savunması): boydan, boyalı görünüm (portraits.js: paintArt).
// Elle çizilmiş görsel eklemek için PORTRE dizinine "art.<sınıf>.<taraf>" anahtarıyla dosya yolu yazılır.
export function heroArt(id, c2 = '') {
  const cls = clsOf(S, id), w = weaponModel(S, id), cape = S.clan ? capeOf(S.clanTag) : null, v = S.heroes[id]?.v || 0;
  const L = unitLook({ cls, faction: S.faction, wm: w, cape, v }), ck = (cape ? `:c${cape.c}.${cape.a}.${cape.s}.${cape.l}` : '') + (v ? `:v${v}` : '');
  return `<img class="pt hero art ${c2}" alt="${CLASSES[cls].name}" ${portraitAttrs(`a:${S.faction}:${cls}:${w.weapon}${w.glb ? '~' + w.glb : ''}${w.sglb ? '~' + w.sglb : ''}:${+!!w.shield}:${w.plus || 0}${(w.ap || 0) >= 7 ? `:A${w.ap}.${w.ag || 0}` : ''}${ck}`, v ? '' : `art.${cls}.${S.faction}`, { look: L.look, model: L.model, bg: S.faction, full: true, art: true, tid: cls })}>`;
}
// Karakter ekranının 3B görünümü (19 Kas gece): boyasız, büyük çizim; rot = 0..7 (45° adım). Anahtarda silah, kalkan,
// artı ışıması, pelerin ve ton var: ekipman değişince yeniden çizilir.
export function heroView(id, rot = 0) {
  const cls = clsOf(S, id), w = weaponModel(S, id), cape = S.clan ? capeOf(S.clanTag) : null, v = S.heroes[id]?.v || 0;
  const L = unitLook({ cls, faction: S.faction, wm: w, cape, v }), ck = (cape ? `:c${cape.c}.${cape.a}.${cape.s}.${cape.l}` : '') + (v ? `:v${v}` : '');
  const glow = (w.plus || 0) >= 7 ? `${w.plus}.${w.g || 0}` : w.g === 2 ? '0.2' : 0;
  return `<img class="pt hero h3d" alt="${CLASSES[cls].name}" ${portraitAttrs(`v:${S.faction}:${cls}:${w.weapon}${w.glb ? '~' + w.glb : ''}${w.sglb ? '~' + w.sglb : ''}:${+!!w.shield}:${glow}${(w.ap || 0) >= 7 ? `:A${w.ap}.${w.ag || 0}` : ''}${ck}:r${rot}`, '', { look: L.look, model: L.model, bg: S.faction, big: true, rot: -0.38 + rot * Math.PI / 4, tid: cls })}>`;
}
// Kendi kadrondaki bir kahramanın portresi (kimlikle): sınıfı, silahı, pelerini ve tonu kayıttan okunur
export const heroPic = (id, full = false, c2 = '') => heroImg(clsOf(S, id), full, c2, S.faction, weaponModel(S, id), S.clan ? capeOf(S.clanTag) : null, S.heroes[id].v || 0);
// Üyelik kademesi (0 = yok)
export const myTier = () => premTier(S, now());
export const myPerks = () => PREMIUM[myTier()];
// ---- Unvan simgeleri ve profil fotoğrafı çerçeveleri ----
// Unvan: 'champ' (şampiyon: taç) · 'clan' (lider klan üyesi: flama). Çerçeve önceliği: şampiyon > lider klan > premium
// kademesi (pr1..3, yalnızca üyelik sürerken). Hiçbiri yoksa portre eskisi gibi düz <img> kalır.
const TITLE_SVG = {
  champ: '<svg viewBox="0 0 24 24"><path d="M2.5 7.5l5 4L12 4l4.5 7.5 5-4-1.6 9.5H4.1zM4.3 18.6h15.4V21H4.3z"/></svg>',
  clan: '<svg viewBox="0 0 24 24"><path d="M4.5 2h2.4v20H4.5zM8 3.4h12.5l-3.6 4.5 3.6 4.5H8z"/></svg>',
  // Başbuğ: tuğ (topuzlu direk, iki yanında at kılı püskül). Stili css/dunya.css'te.
  ruler: '<svg viewBox="0 0 24 24"><path d="M10.9 6.2h2.2V22h-2.2zM12 1.4a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4zM13.6 7.4c4.6.2 7.4 3.4 6.4 10-1.8-2.2-3.8-3.2-6.4-3.2zM10.4 7.4c-4.6.2-7.4 3.4-6.4 10 1.8-2.2 3.8-3.2 6.4-3.2z"/></svg>',
};
export const titleSvg = t => (Object.hasOwn(TITLE_SVG, t) ? TITLE_SVG[t] : ''); // sekme ikonu olarak da kullanılır (Taş Yemini ve Otağ: Başbuğ)
export const titleIcon = t => (TITLES[t] ? `<i class="tsym ${t}" title="${TITLES[t].name}">${TITLE_SVG[t]}</i>` : '');
export const titleChip = (t, text) => (TITLES[t] ? `<span class="tchip ${t}">${TITLE_SVG[t]}${text || TITLES[t].name}</span>` : '');
// Oyuncunun seçtiği başarım unvanı (meta.js ACH kimliği; geçersiz kimlik boş döner). Stili css/kalicilik.css'te.
export const achTag = id => { const t = achTitle(id); return t ? `<em class="atag">${t}</em>` : ''; };
// Ad önündeki unvan: "[Unvan] Ad". Unvan seçilmemişse yalnızca ad (yer tutucu "[Unvan]" yalnızca kendi profilinde görünür).
export const tPre = id => { const t = achTitle(id); return t ? `<em class="tpre">[${t}]</em> ` : ''; };
// Şan rütbesi nişanı (rutbe.js): 0-2 köşeli şerit, 3-4 baklava, 5-6 yıldız, 7-8 taç; renk kademeyle değişir
const RK_COL = ['#b87942', '#b87942', '#b87942', '#c9d2dc', '#c9d2dc', '#e7c75a', '#e7c75a', '#ff6a4a', '#ff6a4a'];
const chev = y => `<path d="M3 ${y}l5 -3 5 3v2.2l-5 -3 -5 3z"/>`;
function rkShape(i) {
  if (i <= 2) return Array.from({ length: i + 1 }, (_, k) => chev(13 - k * 4)).join('');
  if (i <= 4) return `<path d="M8 1.5l4.5 5 -4.5 5 -4.5 -5z"/>${i === 4 ? chev(15) : ''}`;
  if (i <= 6) return `<path d="M8 1l1.9 3.9 4.3.6 -3.1 3 .7 4.3L8 10.8 4.2 12.8l.7 -4.3 -3.1 -3 4.3 -.6z"/>${i === 6 ? '<rect x="3" y="14" width="10" height="1.6"/>' : ''}`;
  return `<path d="M2 12.5l1 -8 3 3.2L8 3l2 4.7 3 -3.2 1 8z"/><rect x="2" y="13.6" width="12" height="1.8"/>${i === 8 ? '<circle cx="8" cy="9" r="1.3" fill="#0006"/>' : ''}`;
}
export const rkBadge = rk => { const i = Math.max(0, Math.min(8, rk | 0)); return `<i class="rkb" title="${rankName(i)}" style="--rc:${RK_COL[i]}"><svg viewBox="0 0 16 16">${rkShape(i)}</svg></i>`; };
export const tName = (name, id, rk) => `${rk != null ? rkBadge(rk) : ''}${tPre(id)}${esc(name)}`;
// Sıralamada ve açılan kartta aynı kişi aynı portreyi taşır. Sunucuda
// cinsiyet yoksa önceki sabit kimlik seçimini kullan. Yaratık avatarı korunur.
export function rankGender(x, id = x.id) {
  let seed = 7;
  for (const ch of String(id ?? x.name ?? '')) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const gender = x.me ? S.char?.look?.gender ?? S.char?.gender : x.gender;
  return gender ?? ((seed >> 3) & 1 ? 'm' : 'f');
}
export function rankFace(x, size, id) {
  return faceImg(x, size, rankGender(x, id));
}

// who: { av: 'h:sınıf' | 'm:yaratık', faction, tier, title, wm? } · size: 'xs' | 'sm' | '' | 'lg' | 'ava'
export function faceImg(who, size = 'sm', gender) {
  const [k, v] = (who.av || 'h:warrior').split(':'), c = CLASSES[v] ? v : 'warrior';
  let frame = TITLES[who.title] ? who.title : seasonTitle(who.ti) ? `sz ${who.ti}` : who.tier ? `pr${who.tier}` : ''; // sezon unvanı (pvp.js) kendi çerçevesini takar: css/pvp.css
  if (who.fr && /^([pc][dwm]|ty)$/.test(who.fr)) frame = `rf-${who.fr}`; // sıralama çerçevesi (shared/rankper.js): oyuncunun seçtiği, diğer çerçevelerin önünde
  const sex = who.own ? S.char?.look?.gender ?? S.char?.gender ?? 'm' : gender;
  const portrait = sex && k === 'h' ? heroBust(who.faction, c, sex === 'f' ? 'f' : 'm') : '';
  const img = portrait ? `<img class="pt hero ${frame ? '' : size}" src="${portrait}" alt="${esc(CLASSES[c].name)}" draggable="false">`
    : k === 'm' && MOBS[v] ? mobImg(v, false, frame ? '' : size) : heroImg(c, false, frame ? '' : size, who.faction || S.faction, who.wm || DEF_W[c]);
  return frame ? `<span class="avf ${frame} ${size}">${img}${TITLES[who.title] ? `<i class="avb">${TITLE_SVG[who.title]}</i>` : ''}</span>` : img;
}
// Taraf bonusu kutusu (açılış ekranı, ırk üstünlüğü): satırlar tablodan gelir, her biri kendi içinde bölünmez
export const bonusBox = f => `<span class="fbon"><em>${FACTION_BONUS[f].name}</em>${bonusLines(f).map(l => `<span>${l}</span>`).join(' · ')}</span>`;
// Oyuncunun kendi unvanı sunucudan gelir (ana üste sohbet önizlemesiyle birlikte yenilenir)
export const me = { title: null };
export function avatarImg(cls = 'ava') {
  const c = (S.avatar || '').split(':')[1];
  return faceImg({ own: true, av: S.avatar || `h:${clsOf(S)}`, faction: S.faction, tier: myTier(), title: me.title, ti: S.ach?.title || null, fr: S.rk?.sel || null, wm: CLASSES[c] ? (c === clsOf(S) ? weaponModel(S, mainId(S)) : DEF_W[c]) : null }, cls);
}
// Savaş birimi (kahraman ya da yaratık) için küçük portre
export const unitImg = (u, cls = 'sm', full = false) => u.cls ? heroImg(u.cls, full, cls, u.faction || S.faction, u.wm || DEF_W[u.cls], u.cape || null, u.v || 0) : mobImg(u.mob, full, cls);

// ---------- Modal ----------
let modalOpenedAt = 0;
export function showModal(html, cls = '') { if (modal.hidden) modalOpenedAt = performance.now(); const again = !modal.hidden || performance.now() - modalClosedAt < 120; modal.innerHTML = `<div class="box ${cls}${again ? ' still' : ''}"><button class="x mx" data-a="closeModal" aria-label="Kapat">✕</button>${html}</div>`; modal.hidden = false; modal._acan = eylemAn && !MODAL_YENIDEN_YOK.has(eylemAn.k) ? { k: eylemAn.k, d: { ...eylemAn.d }, box: modal.firstElementChild } : null; modalCtx(); if (!modalSessiz) hooks.sfx?.('modal', cls); }
let modalSessiz = false;
// B3 T7 (ortak): V15 paketi inince (dd-v15) açık kutu, onu EŞZAMANLI açan tıklama eylemiyle yeniden çizilir; yalnız kutu o andan beri
// başka bir kutuyla değişmediyse ve içinde yazı alanı yoksa (oyuncunun girdisi silinmesin). Onay/kapatma gibi yan etkili eylemler hiç yeniden çalışmaz.
const MODAL_YENIDEN_YOK = new Set(['yes', 'closeModal', 'closeWin', 'tab']);
function modalYenile() {
  const a = modal._acan; if (modal.hidden || !a || modal.firstElementChild !== a.box || modal.querySelector('input, textarea, select')) return;
  modalSessiz = true; try { ACT[a.k]?.(a.d); } catch { /* eylem yok */ } finally { modalSessiz = false; }
}
let modalClosedAt = 0; // kapatılıp hemen (aynı dokunuşta) yeniden açılan pencere açılış animasyonunu yeniden oynatmaz
export function closeModal() { if (!modal.hidden) { hooks.sfx?.('modalClose'); modalClosedAt = performance.now(); } modal.hidden = true; modal.innerHTML = ''; confirmYes = null; }
ACT.closeModal = closeModal;
let confirmYes = null;
export function confirmBox(title, text, yes, label = 'Evet') {
  confirmYes = yes;
  showModal(`<h2>${title}</h2><div class="in"><p>${text}</p></div>
    <div class="mbtns"><button class="btn" data-a="closeModal">Vazgeç</button><button class="btn red" data-a="yes">${label}</button></div>`, 'diyar-dialog diyar-confirm');
}
ACT.yes = () => { const f = confirmYes; confirmYes = null; closeModal(); f?.(); };

// ---------- Pencere sistemi ----------
// cfg: { title, tabs:[{id,label,small,pre,icon,off}], tab, render(tab) → html, onTab, load: async () → veri (cfg.data'ya yazılır), back }
// Sekme ikonu: pre (hazır HTML, ör. portre) ya da icon (icons.js türü); ikisi de yoksa sekme kimliğine göre TAB_ICON'dan bulunur.
const TAB_ICON = { g: 'chat', c: 'clan', p: 'mail', f: 'party', players: 'rank', clans: 'clan', race: 'events', champ: 'crown', clan: 'clan' };
const tabPre = t => { const k = t.icon || TAB_ICON[t.id]; return k ? `<span class="tico">${svg(k)}</span>` : ''; };
let W = null;
export const cur = () => W;
export function energyNow() {
  if (S.energy >= ENERGY.max) return { e: S.energy, left: 0 };
  const n = Math.floor((now() - S.energyAt) / ENERGY.regenMs), e = Math.min(ENERGY.max, S.energy + n);
  return { e, left: e >= ENERGY.max ? 0 : ENERGY.regenMs - ((now() - S.energyAt) % ENERGY.regenMs) };
}
export function rewardBand() {
  const pill = (icon, title, value) => `<span title="${title}">${ri(icon)}${fmt(value)}</span>`;
  return `<div class="reward-band">${pill('akce', 'Akçe', S.akce)}${pill('gem', 'Yakut', S.yakut)}${pill('energy', 'Enerji', energyNow().e)}</div>`;
}

export function openWin(cfg) { if (W?.title !== cfg?.title) clearToast(); hooks.sfx?.('win'); W = cfg; win.hidden = false; drawWin(); reload(); }
export async function reload() {
  const w = W; if (!w?.load) return;
  const tab = w.tab, seq = w._loadSeq = (w._loadSeq || 0) + 1;
  const data = await w.load(tab);
  if (W !== w || w.tab !== tab || w._loadSeq !== seq) return;
  w.data = data; redraw();
}
// Yatay telefonda kaydırılan sekmelerin odağı, simgesi ve kaydırma konumu
// ödül rozeti veya aktif sayfa değiştiğinde korunur.
let tabResize;
function showSelected(nav) {
  const active = nav.querySelector('button.on');
  if (!active || !active.offsetWidth) return;
  if (nav.scrollHeight > nav.clientHeight + 1 || nav.scrollWidth > nav.clientWidth + 1) {
    active.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant', container: 'nearest' });
  }
}
export function syncTabs() {
  if (!W?.tabs) return;
  const nav = win.querySelector('.wbody>nav.tabs');
  if (!nav) return;
  const old = new Map(Array.from(nav.children, el => [el.dataset.id, el]));
  let changed = false;
  W.tabs.forEach((t, i) => {
    const id = String(t.id), active = t.id === W.tab;
    const button = old.get(id) || document.createElement('button');
    old.delete(id);
    const action = t.openAction || 'tab';
    if (button.dataset.id !== id) button.dataset.id = id;
    if (button.dataset.a !== action) button.dataset.a = action;
    if (button.disabled !== !!t.off) {
      button.disabled = !!t.off;
      button.style.opacity = t.off ? '.5' : '';
    }
    if (button.getAttribute('aria-pressed') !== String(active)) {
      button.classList.toggle('on', active);
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-controls', 'page');
      changed = true;
    }
    const label = `${t.pre || tabPre(t)}<span>${t.label}${t.small ? `<small>${t.small}</small>` : ''}</span>${t.dot ? '<i class="tdot" aria-label="Bekleyen puan"></i>' : ''}`;
    if (button._tabLabel !== label) {
      button._tabLabel = label;
      button.innerHTML = label;
      changed = true;
    }
    if (nav.children[i] !== button) nav.insertBefore(button, nav.children[i] || null);
  });
  for (const el of old.values()) el.remove();
  if (changed && !nav._aligning) {
    nav._aligning = true;
    requestAnimationFrame(() => {
      nav._aligning = false;
      if (nav.isConnected) showSelected(nav);
    });
  }
}
// Dokunmatik dışındaki girişlerde ok tuşları yalnız odağı taşır.
// Enter ve boşluk mevcut düğmeyi çalıştırır, veri sorgusu başlatmak odağa bağlı değildir.
function moveTabFocus(event) {
  const nav = event.target.parentElement;
  if (nav !== event.currentTarget && !nav?.hasAttribute('data-page-list')) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const keys = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'];
  if (!keys.includes(event.key)) return;
  const tabs = Array.from(nav.children).filter(el => !el.disabled && el.getClientRects().length);
  const at = tabs.indexOf(event.target);
  if (at < 0 || tabs.length < 2) return;
  const last = tabs.length - 1;
  const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? last : (at + step + tabs.length) % tabs.length;
  event.preventDefault();
  tabs[next].focus({ preventScroll: true });
  tabs[next].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant', container: 'nearest' });
}
function watchTabs() {
  tabResize?.disconnect();
  const nav = win.querySelector('.wbody>nav.tabs');
  if (!nav) return;
  nav.addEventListener('keydown', moveTabFocus);
  syncTabs();
  if (typeof ResizeObserver !== 'undefined') {
    tabResize ??= new ResizeObserver(entries => {
      for (const entry of entries) if (entry.target.isConnected) showSelected(entry.target);
    });
    tabResize.observe(nav);
  }
}
// GPT Paket 5 (21 Kas): pencere başlığında işlevin nesnesi (örs, defter, mektup, fener, makara, pusula)
// P27 4.4: Takvim ve Ansiklopedi'de kitap simgesi çerçeve köşesine biniyordu → bu iki pencereden kaldırıldı
const EMB = [['Örs', 'ors'], ['Görev', 'defter'], ['Günlük Görevler', 'defter'], ['Destan', 'defter'], ['Başarımlar', 'defter'],
  ['Posta', 'mektup'], ['Sorun', 'mektup'], ['Sohbet', 'mektup'], ['Duyurular', 'mektup'], ['Bildirimler', 'mektup'],
  ['Yeraltı Ocağı', 'fener'], ['Kül Kulesi', 'fener'], ['Maden', 'fener'], ['Avcı Seferi', 'fener'], ['Mühürlü Oda', 'fener'], ['Zindanlar', 'fener'],
  ['Balık', 'makara'], ['Kapı', 'pusula'], ['Sefer', 'pusula'], ['Diyar', 'pusula'],
  ['Klan', 'flama'], ['Hisar', 'flama'], ['Taş Yemini', 'flama'], ['Sancak Savaşı', 'flama'], ['Otağ', 'flama'], ['Meydan', 'flama'], ['Canlı Meydan', 'flama'], ['Şan Divanı', 'flama'], ['Sıralama', 'flama']];
const embOf = t => { const e = EMB.find(([p]) => String(t).startsWith(p)); const u = e && g5url(e[1] === 'flama' ? 'flama-' + (S?.faction === 'sancak' ? 'sancak' : 'ocak') : e[1]); return u ? `<img class="wemb" src="${u}" alt="" aria-hidden="true">` : ''; };
const SCR = { 'Çanta': 'canta', 'Karakter': 'karakter', 'Görevler': 'gorev', 'Görev Defteri': 'gorev', 'Takvim': 'gorev', 'Klan Karargâhı': 'klan', 'Sıralama': 'siralama', 'Meydan': 'siralama', 'Başarımlar': 'basarim' };
// Menü düzeni (30 Kas, kullanıcı: "gereksiz tam ekran menü kullanma"): P35 referanslarında ortada çerçeveli modal olan, içeriği buna
// elveren pencereler 'derli' sınıfı alır (css/p33-kabul.css sonundaki tek blok: ölçü, konum, hafif karartma; üst HUD şeridi görünür).
// Eşleşme düz başlıkla (tam ya da 'önek ' ile); cfg.derli true/false tabloyu ezer. Karakter/Çanta/Yetenek, harita, pazar/mağaza ızgaraları,
// iç mekânlar (icm-var), savaş ve Kapı/Meydan gibi yoğun ekranlar tam kalır. Ayrıntı: docs/fable/MENU_DUZENI.md
const DERLI = ['Posta', 'Arkadaşlar', 'Bildirimler', 'Duyurular', 'Takvim', 'Sıralama', 'Ayarlar', 'Sohbet', 'Premium', 'Kader Çarkı', 'Yakut Al',
  'Meydan Sezonu', 'Taş Yemini', 'Başarımlar', 'Ansiklopedi', 'Destan', 'Kristal Nöbeti', 'Sorun / Teknik Destek', 'Tüccar'];
const derliMi = w => (typeof w.derli === 'boolean' ? w.derli : (t => DERLI.some(k => t === k || t.startsWith(k + ' ')))(plainTitle(w.title)));
function drawWin() {
  // Aynı pencere açıksa kabuğu yıkma: yalnız sekme çubuğunu yerinde güncelle (titreme olmasın)
  const heading = typeof W.displayTitle === 'function' ? W.displayTitle() : W.displayTitle;
  const key = W.title + (typeof W.displayTitle === 'function' ? '|' + heading : '') + '|' + (W.back || '') + '|' + (W.tabs ? 1 : 0) + (W.scr || '');
  if (!win.hidden && win._key === key && win.querySelector('#page')) {
    // Aynı iç mekân kabuğunda yeni pencere ayarları da sahne düğmelerini korumalı.
    if (win.classList.contains("icm-var")) W.keep = true;
    if (!W.tabsFn) syncTabs();
    return redraw();
  }
  win._key = key;
  win.dataset.scr = W.scr || SCR[W.title] || 'genel'; // Aşama 5: ekran kimliği (css/v24-asama5.css büyük pencere ve tema)
  win.className = derliMi(W) ? 'win full derli' : 'win full'; // 22 Kas (kullanıcı): bütün pencerelerde sekmeler solda (eski 'top' seçeneği yok sayılır)
  win.innerHTML = `<div class="scrim" data-a="closeWin"></div><div class="frame"><header>${W.back ? `<button class="x bk" data-a="${W.back}" aria-label="Geri">‹</button>` : ''}${embOf(W.title)}<h2>${heading ? esc(heading) : W.title}</h2><div class="wres"></div><button class="x" data-a="closeWin" aria-label="Kapat">✕</button></header>
    <div class="wbody">${W.tabs ? `<nav class="tabs" aria-label="${esc(plainTitle(W.title))}"></nav>` : ''}<section class="page" id="page"></section></div></div>`;
  win.querySelector('#page').addEventListener('keydown', moveTabFocus);
  watchTabs();
  hooks.icmWin?.(win, W); // P30: iç mekân sahnesi (js/ic-mekan.js); mekânı olmayan pencerede hiçbir şey yapmaz
  window.__KORANT_YAPIT?.pencere?.(win, plainTitle(W.title)); // Yapıt derlemesi (tools/yapit): yerel kip notu; ana yayında tanımsız → hiçbir şey yapmaz
  redraw();
}
const BLD_WALLET = {
  'Örs': () => [['stone0', S.stones[0], 'Kaba Bileği Taşı'], ['stone1', S.stones[1], 'İnce Bileği Taşı'], ['stone2', S.stones[2], 'Usta Bileği Taşı'], ['charm', S.charms, 'Uğur Muskası'], ['ember', S.embers || 0, 'Tav Közü']],
  'Maden': () => [['ore', S.ore, 'Cevher']],
  'Meydan': () => [['san', S.san, 'Şan']],
  'Kader Çarkı': () => Object.entries(SHARDS).map(([k, n]) => ['shard_' + k, S.shards[k] || 0, n]),
  'Klan Karargâhı': () => [['nisan', S.nisan || 0, 'Oba Nişanı'], ...(W?.data?.clan?.hq ? [['clan', W.data.clan.hq.tre || 0, 'Klan Hazinesi']] : [])], // P24: Oba Nişanı + Klan Hazinesi (pencere verisinden)
  'Klan': () => [['nisan', S.nisan || 0, 'Oba Nişanı']],
  'Kapı': () => [['seal', S.seals, 'Mühür Taşı']],
};
// Liste konumları yalnız açık pencerenin ömrü boyunca saklanır.
// Eski DOM kendi anahtarını taşır. Yükleniyor görünümü konumu sıfırlamaz.
const listPositions = new WeakMap();
function rememberLists(page) {
  let positions = listPositions.get(page);
  if (!positions) listPositions.set(page, positions = new Map());
  for (const el of page.querySelectorAll('[data-list-scroll]')) {
    if (el.clientHeight) positions.set(el.dataset.listScroll, el.scrollTop);
  }
  return positions;
}
export function redraw() {
  if (!W || win.hidden) return hooks.hud();
  const page = $('#page'), y = page.scrollTop;
  // Bir nitelik puanı harcandığında oyuncuyu açık panelinde ve aynı satırda tut.
  const ward = page.querySelector('.ward-left[data-panel=stats]');
  const statScroll = page.querySelector('.ward-stats')?.scrollTop || 0;
  const oldFilter = page.querySelector('.ward-filters')?.scrollLeft || 0;
  // Bir eşyaya ya da uzağa kaydırılmış bir donanım yuvasına dokununca aynı bölge görünür kalsın.
  const scroll = [...page.querySelectorAll('.gear-column')].map(el => el.scrollTop);
  const grid = page.querySelector('.ward-grid');
  const gridY = grid?.scrollTop, filterKey = () => page.querySelector('.ward-filters .on')?.textContent;
  const oldKey = filterKey();
  const questY = page.querySelector('.period-list')?.scrollTop;
  // Canlı Oba Avı yenilenirken ve satın alırken açık sütunun konumunu koru.
  const clanScroll = new Map([...page.querySelectorAll('.clan-pane, .p25c-sr[data-view]')].map(el => [el.dataset.view, el.scrollTop]));
  const positions = rememberLists(page);
  const focused = document.activeElement;
  const statKey = page.contains(focused) && focused.matches('.ward-add:focus-visible') ? focused.dataset.k : null;
  const listKey = focused?.matches('[data-page-list] > button:focus-visible') && page.contains(focused)
    ? { action: focused.dataset.a, id: focused.dataset.id } : null;
  page.innerHTML = W.render(W.tab);
  // İç sayfalar kendi ikinci başlık şeridini çizmeden pencerenin gezinmesini günceller.
  if (W.section) {
    const { title, back, progress } = W.section();
    const header = win.querySelector('.frame > header'), h2 = header.querySelector('h2');
    h2.textContent = title;
    W.back = back;
    let arrow = header.querySelector('.x.bk');
    if (back) {
      if (!arrow) {
        arrow = document.createElement('button');
        arrow.className = 'x bk';
        arrow.setAttribute('aria-label', 'Geri');
        arrow.textContent = '‹';
        header.prepend(arrow);
      }
      arrow.dataset.a = back;
    } else arrow?.remove();
    let count = header.querySelector('.section-progress');
    if (progress) {
      if (!count) {
        count = document.createElement('span');
        count.className = 'section-progress';
        h2.after(count);
      }
      count.textContent = progress;
    } else count?.remove();
  }
  if (listKey) {
    const buttons = page.querySelectorAll('[data-page-list] > button');
    Array.from(buttons).find(b => b.dataset.a === listKey.action && b.dataset.id === listKey.id)?.focus({ preventScroll: true });
  }
  for (const el of page.querySelectorAll('[data-list-scroll]')) {
    const y = positions.get(el.dataset.listScroll);
    if (y) el.scrollTop = y;
  }
  // Ödül alındıktan sonra liste başına atlama. Sekme geçişleri drawWin ile ayrıdır.
  if (questY) page.querySelector('.period-list')?.scrollTo(0, questY);
  if (clanScroll.size) for (const el of page.querySelectorAll('.clan-pane, .p25c-sr[data-view]')) el.scrollTop = clanScroll.get(el.dataset.view) || 0;
  if (ward && page.querySelector('.ward-left')) ACT.wardPanel();
  const stats = page.querySelector('.ward-stats'), filters = page.querySelector('.ward-filters');
  if (stats) stats.scrollTop = statScroll;
  if (stats && statKey) {
    const add = [...stats.querySelectorAll('.ward-add')].find(b => b.dataset.k === statKey);
    // Son puandan sonra sıfırlama düğmesine odak taşıma.
    if (add && !add.disabled) add.focus({ preventScroll:true });
    else stats.querySelector('.ward-summary')?.focus({ preventScroll:true });
  }
  if (filters) {
    filters.scrollLeft = oldFilter;
    const current = page.querySelector('.ward-grid');
    if (current && gridY && oldKey === filterKey()) current.scrollTop = gridY;
    page.querySelectorAll('.gear-column').forEach((el,i) => { el.scrollTop = scroll[i] || 0; });
  }
  if (W.tabsFn) { W.tabs = W.tabsFn(); syncTabs(); }
  page.scrollTop = y;
  // P27 Bölüm 2: başlık şeridi bağlamsaldır (CTX tablosu): binaya özgü kaynaklar (BLD_WALLET) + o ekranda harcanan genel kaynak ya da durum etiketi
  const el = win.querySelector('.wres'), C = ctxOf(W);
  const extra = (BLD_WALLET[W.title]?.() || []).map(([i, v, t]) => `<span class="wx" title="${t}">${ri(i)} ${fmt(v)}</span>`).join('');
  const gen = (C.res || []).map(k => `<span class="wg" title="${RES_PILL[k][1]}">${ri(RES_PILL[k][0])} ${RES_PILL[k][2]()}</span>`).join('');
  let tag = ''; if (C.tag) { try { tag = C.tag(W) || ''; } catch { tag = ''; } tag ||= serverTag(); }
  el.classList.toggle('wtag', !!tag && !extra && !gen);
  el.innerHTML = `${extra}${gen}${tag ? `<span class="wctx">${esc(tag)}</span>` : ''}`;
  fitRes();
  // 10.12.2026 görsel tur: bağlam etiketi başlık süsünün altına girmesin. Önce sağa yaslanır; yine sığmıyorsa (dar iç mekân penceresi) gizlenir. Yalnız görünüm.
  el.classList.remove('wt-sag', 'wt-yok');
  if (el.classList.contains('wtag')) requestAnimationFrame(() => {
    const h2 = win.querySelector('.frame > header h2'), cx = el.querySelector('.wctx'); if (!h2 || !cx) return;
    const sol = () => cx.getBoundingClientRect().left < h2.getBoundingClientRect().right + 4;
    const sag = () => [...win.querySelectorAll('.frame > header > :is(.x, .icm-goz)')].some(k => { const r = k.getBoundingClientRect(); return r.width && cx.getBoundingClientRect().right > r.left - 3; });
    if (!sol()) return; el.classList.add('wt-sag'); if (sol() || sag()) el.classList.add('wt-yok');
  });
  hooks.hud();
}
// ---- P27 Bölüm 2: bağlamsal üst şerit (TALIMAT.md tablosu) ----
const RES_PILL = { energy: ['energy', 'Enerji', () => energyNow().e], akce: ['akce', 'Akçe', () => fmt(S.akce)], yakut: ['gem', 'Yakut', () => fmt(S.yakut)] };
const serverTag = () => serverClock(); // görünür sunucu adı kaldırıldı (09.12.2026): bağlam etiketi sunucu saatini gösterir
const plainTitle = t => String(t ?? '').replace(/<[^>]*>/g, '').trim();
const pad2 = n => String(n).padStart(2, '0');
/** Sunucu saati (SERVER.tz = UTC+3) "SS:DD". */
const serverClock = () => { const d = new Date(now() + 3 * 3600000); return `Oyun Saati ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`; };
const dayLeft = ms => (ms >= 86400000 ? `${Math.floor(ms / 86400000)}g ${Math.floor(ms % 86400000 / 3600000)}s` : `${Math.floor(ms / 3600000)}s ${Math.floor(ms % 3600000 / 60000)}dk`);
const TAGS = {
  server: serverTag,
  clock: serverClock,
  ach: () => { const held = ACH.reduce((a, A) => a + achHeld(S, A.id), 0), all = ACH.reduce((a, A) => a + A.tiers.length, 0); return `${held}/${all} Kademe · +${pct(achBonus(S).pct.atk)} Saldırı`; }, // NI-3: oran saldırı bonusudur (ACH_STAT.atk); Can/Savunma pencere içi bonus satırında
  codex: () => `${codexMobs().length} Yaratık · ${fmt(allBases().reduce((a, b) => a + (itemBase(b).unique ? 1 : 2), 0))} Eşya`, // ui-esya.js ENTRY_COUNT ile aynı sayım
  yemin: w => { const D = w?.data?.war; if (!D?.now) return ''; const h = D.holder ? FACTIONS[D.holder]?.name : null; return `${WAR_BONUS.name}: ${h || 'yok'} · ${fmt(D.now.ocak)} – ${fmt(D.now.sancak)}`; },
  otag: w => { const e = w?.data?.v?.endsAt; return e ? `Seçime ${dayLeft(Math.max(0, e - now()))}` : ''; },
  hero: () => `Sv. ${S.lvl}`,
};
/** P27 Bölüm 2 bağlam tablosu: [başlık öneki (HTML'siz) | 'scr:<kimlik>', { res: genel kaynaklar, tag: durum etiketi }].
 *  İlk eşleşen satır geçerlidir; eşleşme yoksa CTX_DEF (yalnız "Sunucu: Ares"). Modallarda MODAL_CTX (h2 metni). */
const CTX = [
  ['scr:vs', { res: ['energy'] }],
  ...['Silah ve Kalkan', 'Zırh', 'Takı', 'Tüccar', 'Pazar', 'İksir ve Parşömen', 'Parçala ya da Sat', 'Örs', 'Maden', 'Çanta'].map(t => [t, { res: ['akce'] }]),
  ...['Karaborsa', 'Premium', 'Yakut Al', 'Kervan'].map(t => [t, { res: ['yakut'] }]),
  ['Klan Bul ve Kur', { res: ['akce', 'yakut'] }],
  ['Kristal Nöbeti', { res: ['akce', 'yakut'] }],
  ...['Kapı', 'Destan', 'Meydan Sezonu'].map(t => [t, { res: ['energy'] }]),
  ['Meydan', { res: ['energy'] }],
  ...['Kader Çarkı', 'Klan', 'Şan Divanı'].map(t => [t, {}]), // yalnız binaya özgü cüzdan
  ['Ansiklopedi', { tag: TAGS.codex }], ['Başarımlar', { tag: TAGS.ach }], ['Taş Yemini', { tag: TAGS.yemin }], [KINGDOM.court, { tag: TAGS.otag }],
  ['Takvim', { tag: TAGS.clock }], ['Görev', { tag: TAGS.clock }], ['Görevler', { tag: TAGS.clock }], ['Günlük Görevler', { tag: TAGS.clock }], ['Karakter', { tag: TAGS.hero }],
];
const CTX_DEF = { tag: TAGS.server }; // Ayarlar, Sorun / Teknik Destek, Posta, Sohbet, Sıralama, Arkadaşlar, Bildirimler, Duyurular…
/** Pencerenin bağlam satırını döner ({ res?, tag? }). */
export function ctxOf(w) {
  const t = plainTitle(w?.title);
  const row = CTX.find(([k]) => (k.startsWith('scr:') ? w?.scr === k.slice(4) : t === k || t.startsWith(k + ' ')));
  return row ? row[1] : CTX_DEF;
}
// Modal (showModal) başlıkları: Kaynak kutusu YOK satırları durum etiketi alır; Kapı seçimi yalnız Enerji. Menü kendi "Sunucu: Ares" düğmesini taşır.
const MODAL_CTX = { 'Kapı': { res: ['energy'] }, 'Işınlanma Kapısı': { tag: TAGS.server }, 'Mini Dizi': { tag: TAGS.server }, 'Çevrimiçi ödülleri': { tag: TAGS.clock } };
function modalCtx() {
  const box = modal.querySelector('.box'), h = box?.querySelector(':scope > h2'), C = h && MODAL_CTX[h.textContent.trim()];
  if (!C || box.querySelector(':scope > .mctx')) return;
  const gen = (C.res || []).map(k => `<span class="wg" title="${RES_PILL[k][1]}">${ri(RES_PILL[k][0])} ${RES_PILL[k][2]()}</span>`).join('');
  h.insertAdjacentHTML('afterend', `<div class="mctx${gen ? '' : ' wtag'}">${gen || `<span class="wctx">${esc(C.tag())}</span>`}</div>`);
}
/** Başlık şeridi dar ekranda X düğmesine taşmasın: sığmayan BİNAYA ÖZGÜ kapsüller (.wx, soldakiler) bütün olarak gizlenir;
 *  genel kaynak (.wg) ve durum etiketi (.wctx) hep kalır. Band sağa yaslıdır (flex-end), soldan gizlemek ötekileri kaydırmaz. */
export function fitRes() {
  const el = win.querySelector('.frame > header .wres'); if (!el) return;
  const sp = [...el.children]; sp.forEach(x => { x.style.display = ''; });
  const L = el.getBoundingClientRect().left;
  sp.filter(x => x.classList.contains('wx')).forEach(x => { if (x.getBoundingClientRect().left < L - 1) x.style.display = 'none'; });
}
if (typeof window !== 'undefined') window.addEventListener('resize', () => { try { if (W && !win.hidden) fitRes(); } catch { /* pencere yok */ } });
export function closeWin(silent) { tabResize?.disconnect(); if (!win.hidden) { hooks.sfx?.('winClose', silent); hooks.icmWinKapat?.(win); } W = null; win.hidden = true; win._key = null; win.innerHTML = ''; win.classList.remove('icm-var', 'icm-kapali'); delete win.dataset.icm; if (silent !== true) hooks.hud(); }
ACT.closeWin = () => closeWin();
ACT.tab = d => { W.tab = d.id; W.data = null; W.onTab?.(d.id); drawWin(); const pg = $('#page'); if (pg) pg.scrollTop = 0; reload(); };
// Tembel görsel paketleri yüklendi (P26 O15): eşya simgeleri (item-icons/esya-png), karakter (karakter-png), G4–G6 (sahne.js) → açık pencere yeniden çizilir
if (typeof window !== 'undefined') for (const ev of ['dd-esya2', 'dd-karakter', 'dd-gorsel']) window.addEventListener(ev, () => { try { if (W && !win.hidden) redraw(); } catch { /* pencere yok */ } });
// B3 T7 (ortak): V15 paketi inince açık pencere + HUD + açık kutu bir kez yeniden çizilir (aynı karede gelen olaylar tek çizime toplanır).
// Döngü yok: p35-v15.js olayı her paket için yalnız İLK inişte yayar; yeniden çizimdeki v15Yukle çağrıları olay üretmez.
let v15Cizim = 0;
if (typeof window !== 'undefined') window.addEventListener('dd-v15', () => {
  if (v15Cizim) return;
  v15Cizim = requestAnimationFrame(() => {
    v15Cizim = 0;
    try { if (W && !win.hidden) redraw(); } catch { /* pencere yok */ }
    try { const b = document.getElementById('battleUI'); if (!b || b.hidden) hooks.hud(); } catch { /* HUD yok */ }
    try { modalYenile(); } catch { /* kutu yok */ }
  });
});
export async function doAct(type, payload) { const r = await run(type, payload); if (r) redraw(); return r; }
export const loading = '<p class="mut" style="text-align:center;padding:20px">Yükleniyor…</p>';

// ---- Çerçevenin dışına dokunmak açık pencereyi kapatır ----
// Modal: kutunun dışındaki alana dokununca (kapatma düğmesi olan modallarda; zorunlu seçim ekranları kapanmaz).
// Pencere: dış alan (scrim) zaten closeWin'e bağlı; ek olarak çerçevenin dışında kalan her dokunuş (HUD üstü dahil) yakalanır.
function dismissModal() {
  if (modal.querySelector('.p25bres .mx[data-a=hub]')) {
    ACT.hub();
    return true;
  }
  if (!modal.querySelector('[data-a=closeModal]')) return false;
  closeModal();
  return true;
}
modal.addEventListener('click', e => {
  if (e.target !== modal) return;
  if (performance.now() - modalOpenedAt < 400 && modal.querySelector('.p25bres')) return;
  dismissModal();
});
document.addEventListener('pointerdown', e => {
  if (win.hidden || !modal.hidden) return;
  const f = win.querySelector('.frame');
  if (!f || f.contains(e.target) || chatbar?.contains(e.target) || e.target.closest?.('#toast,#battleUI,.ddi,#tut')) return; // #tut: öğretici paneli ve karartması pencereyi kapatmaz
  if (W?.keep) return; // pencere kendisi dışarı dokunmayı kullanıyorsa
  e.preventDefault(); e.stopPropagation();
  // Bazı tarayıcılar gizlenen hedef için click üretmez. Yeni bir basış
  // geldiğinde önceki dokunuşun koruması o basışı yutmamalı.
  const release = () => {
    document.removeEventListener('click', block, true);
    document.removeEventListener('pointerdown', release, true);
    clearTimeout(timer);
  };
  const block = ev => {
    release();
    if (ev.detail === 0) return;
    ev.stopPropagation();
    ev.preventDefault();
  };
  const timer = setTimeout(release, 400);
  document.addEventListener('click', block, true);
  document.addEventListener('pointerdown', release, true);
  closeWin();
}, true);

// ---- Geri tuşu / Esc: açık modalı ya da pencereyi kapatır (kapatma düğmesine ulaşılamasa da çıkış yolu olsun) ----
function goBack() {
  const finish = document.querySelector('#tut:not([hidden]) .tdone .tfinish-close');
  if (finish) { finish.click(); return true; }
  if (!modal.hidden && modal.querySelector('.battle-sheet')) { ACT.repBack(); return true; }
  if (!modal.hidden) return dismissModal();
  const leave = document.querySelector('#rune-room .leave');
  if (leave) { leave.click(); return true; }
  if (!win.hidden) { if (W?.back) ACT[W.back]?.(); else closeWin(); return true; }
  return false;
}
window.addEventListener('keydown', e => { if (e.key === 'Escape' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) goBack(); });
// Telefonun geri tuşu/hareketi: yalnızca sayfa kendi sekmesinde ya da uygulama olarak açıkken (gömülü çerçevede
// gezinme geçmişine dokunulmaz). Açık pencere varken geçmişe bir nöbetçi kayıt konur; geri gelince pencere kapanır.
const TOP = (() => { try { return window.top === window; } catch { return false; } })();
let armed = false;
const arm = () => { if (TOP && !armed && (!win.hidden || !modal.hidden)) { try { history.pushState({ dd: 1 }, ''); armed = true; } catch { } } };
if (TOP) {
  window.addEventListener('popstate', () => { armed = false; goBack(); arm(); });
  new MutationObserver(arm).observe(document.getElementById('game') || document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
}
