// Karakter ekranı ana görünümü (19 Kas gece, kullanıcının karakter/envanter referansı): üç bölüm yan yana.
//  1) Kahraman: başlık (portre, "Sv.X Ad", halk), iki yanda ekipman yuvaları, ortada döndürülebilir 3B görünüm
//     (portraits.js 'big', 45° adım; ekipman değişince yeniden çizilir), altta sınıf ve ağaç şeridi.
//  2) Özellikler: Savaş Gücü, temel değerler, nitelikler (+ ile puan), dağıtılabilir puan, sıfırlama.
//  3) Envanter: süzgeç sekmeleri, eşya ızgarası, çanta doluluğu ve akçe. Eşyaya dokununca bilgi kartı (Kuşan, Çıkar,
//     Güçlendir, Sat, Parçala). Yuvaya dokununca ızgara o yuvaya uyan eşyalara süzülür.
// Bütün işlemler var olan eylemlerle yapılır (item.equip / item.unequip / item.sell / item.dismantle / stat.add / stat.reset).
import { S } from './api.js';
import { ACT, esc, fmt, pct, toast, confirmBox, doAct, redraw, showModal, closeModal, ico, slotIco, heroView } from './ui-core.js';
import { ri } from './icons.js';
import { sprUrl, sprBox } from './karakter-png.js'; // 2B tam boy (C6)
import { B2D, t3Mi, t3Resim } from './yaratik2d.js'; // P26 G1: Sv.45+ Savaşçı yüksek kademe görünümü
import { invGrid, itemCard, sortItems, cmpWith } from './ui-envanter.js';
import { CLASSES, STATS, STAT_KEYS, BAG_LIMIT, FACTIONS } from '../shared/content.js';
import { SLOTS, itemBase, itemName, sellPrice, dustYield, GRADES, gradeOf } from '../shared/items.js';
import { heroStats, power, statPointsFree, equippedIds, ownerOf, itemOf, heroItemLevel, statTotals, partyUnits, treeOf } from '../shared/hero.js';
import { clsOf, mainId } from '../shared/roster.js';
import { PATHS, pathOf } from '../shared/paths.js';

// Görünüm durumu: rot = 3B açı (0..7), f = envanter süzgeci, sel = seçili eşya, slot = seçili yuva
export const KV = { rot: 0, f: 'all', sel: null, slot: null };
const SL = ['helm', 'chest', 'legs', 'gloves', 'boots', 'belt'], SR = ['wr', 'wl', 'neck', 'ear1', 'ear2', 'ring1', 'ring2'];
const FILT = [['all', 'Hepsi'], ['weapon', 'Silah'], ['armor', 'Zırh'], ['jewel', 'Takı'], ['free', 'Boşta']];
const RQ = { str: 'STR', vit: 'HP', dex: 'DEX', int: 'INT', mp: 'MP' };

function slotBtn(h, s) {
  const it = itemOf(S, h.eq[s]);
  return `<button class="kx-slot gear-socket ${KV.slot === s ? 'sel' : ''} ${it ? 'full' : ''}" data-a="kxSlot" data-s="${s}" aria-pressed="${KV.slot === s}" aria-label="${esc(SLOTS[s])}" title="${SLOTS[s]}${it ? ': ' + esc(itemName(it)) : ''}">${it ? ico(it) : slotIco(s)}<small>${SLOTS[s]}</small></button>`;
}
const fits = (it, s, cls) => { const B = itemBase(it.b); return B.slots.includes(s) && (!B.cls || B.cls.includes(cls)); };
function passes(x, eq, cls) {
  if (KV.slot) return fits(x, KV.slot, cls);
  const k = itemBase(x.b).kind;
  return KV.f === 'all' || (KV.f === 'free' ? !eq.has(x.id) : k === KV.f || (KV.f === 'weapon' && k === 'shield'));
}

export function kxView(hid) {
  const h = S.heroes[hid], cls = clsOf(S, hid), C = CLASSES[cls], st = heroStats(S, hid), u = partyUnits(S)[0] || {};
  const F = FACTIONS[S.faction] || {}, P = pathOf(h), free = statPointsFree(S, hid), T = statTotals(S, hid), eq = equippedIds(S);
  const head = `<div class="ward-id"><span>Seviye ${S.lvl}</span><span>${esc(C.name)}</span><b translate="no">${esc(S.name)}</b></div>`;
  const t3 = B2D.on && t3Mi(cls, S.lvl, S.char?.gender, S.faction) && t3Resim(S.faction, () => { if (document.querySelector('#win .wardrobe')) redraw(); }); // inince pencere yeniden çizilir
  const c2 = t3 || (B2D.on && S.char && sprUrl(S.char.race || S.faction, S.char.cls || cls, S.char.gender));
  const [x0,y0,x1,y1] = (!t3 && sprBox(S.faction,cls,S.char?.gender)) || [0,0,512,768];
  const body = c2 ? `<div class="ward-sprite" style="--w:${x1-x0};--h:${y1-y0}"><img src="${c2}" alt="${esc(C.name)}" draggable="false" style="width:${51200/(x1-x0)}%;height:${76800/(y1-y0)}%;left:${-100*x0/(x1-x0)}%;top:${-100*y0/(y1-y0)}%"></div>` :
    `<button class="kx-rot l" data-a="kxRot" data-d="-1" title="Sola döndür">‹</button>${heroView(hid,KV.rot)}<button class="kx-rot r" data-a="kxRot" data-d="1" title="Sağa döndür">›</button>`;
  const trees = treeOf(cls).map(t => `<span class="${P && PATHS[P]?.tree === t.key ? 'on' : ''}">${esc(t.name)}</span>`).join('');
  const hero = `<div class="ward-stage">
    <div class="gear-column">${SL.map(s => slotBtn(h,s)).join('')}</div>
    <div class="ward-scene">${body}<span>Eşya Sv. ${heroItemLevel(S,hid)}</span></div>
    <div class="gear-column">${SR.map(s => slotBtn(h,s)).join('')}</div>
  </div>`;
  const row = (l, v) => `<div class="ward-value"><span>${l}</span><b>${v}</b></div>`;
  const base = [row('Can', fmt(st.maxHp)), u.maxMp ? row('Mana', fmt(u.maxMp)) : '', row('Saldırı', fmt(st.atk)), st.mag ? row('Büyü', fmt(st.mag)) : '',
    st.fire ? row('Alev Hasarı', fmt(st.fire)) : '', st.bolt ? row('Yıldırım Hasarı', fmt(st.bolt)) : '', row('Savunma', fmt(st.def)), row('Kritik Oran', pct(st.crit)), st.critDmg ? row('Kritik Hasar', pct(st.critDmg)) : ''].join('');
  const attrs = STAT_KEYS.map(k => `<div class="ward-stat ${C.main === k ? 'main' : ''}" title="${esc(STATS[k].desc)}"><span>${STATS[k].name} <small>${RQ[k]}</small></span><b>${T[k]}</b><button class="ward-add" data-a="sp" data-k="${k}" data-n="1" ${free >= 1 ? '' : 'disabled'} aria-label="${STATS[k].name} +1">+</button></div>`).join('');
  const stats = `<section class="ward-stats">
    <div class="ward-summary"><b>Nitelikler</b><span>Dağıtılabilir Puan: ${free}</span></div>
    <div class="ward-columns"><div>${attrs}<button data-a="statReset">${ri('list')}Sıfırla</button></div>
    <div class="ward-numbers"><div class="ward-value"><span>Savaş Gücü</span><b>${fmt(power(st))}</b></div>${base}</div></div>
    <div class="ward-path"><b>${esc(F.name || '')} · ${esc(C.name)}${P && PATHS[P] ? ' · '+esc(PATHS[P].role) : ''}</b>${trees}</div>
  </section>`;
  const list = sortItems(S.items.filter(x => passes(x, eq, cls)));
  const tabs = KV.slot ? `<div class="ward-filters"><span class="on">${SLOTS[KV.slot]}</span><button data-a="kxSlot" data-s="${KV.slot}">✕ Süzgeci kaldır</button></div>`
    : `<div class="ward-filters">${FILT.map(([k, n]) => `<button data-a="kxF" data-id="${k}" aria-pressed="${KV.f === k}" class="${KV.f === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const bag = `<div class="ward-items"><div class="ward-summary"><b>Eşya Çantası</b><span>${S.items.length} / ${BAG_LIMIT}</span></div>${tabs}<div class="ward-grid">${invGrid(list, { act: 'kxPick', sel: KV.sel, fill: KV.slot || KV.f !== 'all' ? 0 : Math.max(list.length, 30), empty: KV.slot ? 'Çantanda bu yuvaya uyan eşya yok.' : 'Bu türde eşya yok.' })}</div>
    <div class="ward-foot"><span class="${S.items.length >= BAG_LIMIT ? 'warn' : ''}">${ri('bag')}${S.items.length} / ${BAG_LIMIT}</span><button class="ward-bulk" data-a="breakWin" title="Örs: toplu sat ya da parçala">${ri('shatter')}Toplu</button><span>${ri('akce')}${fmt(S.akce)}</span></div></div>`;
  return `<div class="wardrobe"><div class="ward-left" data-panel="gear">${head}${hero}${stats}
    <button class="ward-toggle" data-a="wardPanel" aria-expanded="false">Nitelikler</button>
  </div>${bag}</div>`;
}

// ---- Eşya bilgi kartı ve işlemler ----
function cardFor(it) {
  const hid = mainId(S), cls = clsOf(S, hid), eq = equippedIds(S).has(it.id), mine = eq && ownerOf(S, it.id) === hid;
  const slotOfIt = mine ? Object.keys(S.heroes[hid].eq).find(s => S.heroes[hid].eq[s] === it.id) : null;
  const can = (itemBase(it.b).slots || []).length && (!itemBase(it.b).cls || itemBase(it.b).cls.includes(cls));
  const acts = [
    mine ? `<button class="btn sm" data-a="kxUnequip" data-s="${slotOfIt}">Çıkar</button>` : can ? `<button class="btn sm green" data-a="kxEquip" data-id="${it.id}">Kuşan</button>` : '<span class="mut">Bu sınıf kuşanamaz.</span>',
    `<button class="btn sm" data-a="kxUp" data-id="${it.id}">Güçlendir</button>`,
    !eq && !it.nt ? `<button class="btn sm" data-a="kxSell" data-id="${it.id}" data-op="sell">Sat · ${fmt(sellPrice(it))}</button>` : '',
    !eq ? `<button class="btn sm" data-a="kxSell" data-id="${it.id}" data-op="dust">Parçala · ${fmt(dustYield(it))} toz</button>` : '',
  ].join('');
  return itemCard(it, acts, cmpWith(it, KV.slot));
}
const sync = () => { if (KV.sel != null && !S.items.some(x => x.id === KV.sel)) KV.sel = null; };
ACT.wardPanel = () => {
  const pane = document.querySelector('#page .ward-left');
  if (!pane) return;
  const stats = pane.dataset.panel !== 'stats';
  pane.dataset.panel = stats ? 'stats' : 'gear';
  const toggle = pane.querySelector('.ward-toggle');
  toggle.setAttribute('aria-expanded',String(stats));
  toggle.textContent = stats ? 'Ekipman' : 'Nitelikler';
};
ACT.kxRot = d => { KV.rot = (KV.rot + (+d.d) + 8) % 8; redraw(); };
ACT.kxF = d => { KV.f = d.id; KV.slot = null; redraw(); };
ACT.kxSlot = d => { KV.slot = KV.slot === d.s ? null : d.s; const id = S.heroes[mainId(S)].eq[d.s]; if (KV.slot && id != null) { KV.sel = id; } redraw(); };
ACT.kxPick = d => { KV.sel = +d.id; const it = S.items.find(x => x.id === KV.sel); if (it) showModal(`<div class="kx-card">${cardFor(it)}</div>`, 'kxcard'); redraw(); };
ACT.kxEquip = async d => { closeModal(); const r = await doAct('item.equip', { hero: mainId(S), id: +d.id, ...(KV.slot && fits(S.items.find(x => x.id === +d.id), KV.slot, clsOf(S, mainId(S))) ? { slot: KV.slot } : {}) }); if (r) { KV.slot = null; toast('Kuşanıldı.'); } };
ACT.kxUnequip = async d => { closeModal(); if (await doAct('item.unequip', { hero: mainId(S), slot: d.s })) toast('Çıkarıldı.'); };
ACT.kxUp = d => { closeModal(); ACT.anvil({ tab: 'up' }); ACT.pickUp?.({ id: +d.id }); };
ACT.kxSell = d => {
  const it = S.items.find(x => x.id === +d.id); if (!it) return;
  const sell = d.op === 'sell', gain = sell ? `${fmt(sellPrice(it))} akçe` : `${fmt(dustYield(it))} Örs Tozu`;
  confirmBox(sell ? 'Eşyayı sat' : 'Eşyayı parçala', `${esc(itemName(it))} ${sell ? 'satılsın' : 'parçalansın'} mı? Karşılığı: ${gain}.`, async () => {
    const r = await doAct(sell ? 'item.sell' : 'item.dismantle', { ids: [it.id] });
    if (r) { toast(sell ? `+${fmt(r.akce)} akçe` : `+${fmt(r.toz)} Örs Tozu`); KV.sel = null; sync(); }
  }, sell ? 'Sat' : 'Parçala');
};
// Nadirlik renkleri (items.js GRADES) kart ve çerçevelerde kullanılır; ayrıca dışarı açılmaz.
export const kxGradeColor = it => GRADES[gradeOf(it.b, it.g)]?.color;
