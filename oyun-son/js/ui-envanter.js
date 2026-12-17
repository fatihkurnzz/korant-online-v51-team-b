// Envanter ızgarası ve Çanta penceresi.
// Eşyalar kare yuvalarda simge olarak durur (nadirlik renginde çerçeve, köşede artı ve kuşanılı işareti).
// invGrid() Çanta, Örs (Bas / Parçala) ve Pazar (Sat) tarafından ortak kullanılır: dokunulan yuva seçilir,
// eşyanın bilgileri aynı ekranda açılan bilgi kartında görünür.
import { S } from './api.js';
import { ACT, $, esc, fmt, toast, doAct, openWin, ico, itemLine, confirmBox, parcalaOnizleme, parcalaSonucMetni } from './ui-core.js';
import { ri } from './icons.js';
import { equippedIds, ownerOf } from '../shared/hero.js';
import { clsOf, ownIds, mainId } from '../shared/roster.js';
import { subSection, setSection, gridBadges, cmpLine } from './esya-parts.js';
import { itemBase, itemName, sellPrice, gradeOf, GRADES } from '../shared/items.js';
import { CLASSES, BAG_LIMIT } from '../shared/content.js';

// Eşyayı en değerliden en sadeye sıralar (kuşanılı olanlar önce)
export const sortItems = items => { const eq = equippedIds(S); return [...items].sort((a, b) => (eq.has(b.id) - eq.has(a.id)) || (b.g - a.g) || (itemBase(b.b).tier - itemBase(a.b).tier) || (b.p - a.p)); };
const heroName = id => S.heroes[id]?.name || CLASSES[clsOf(S, id)]?.name || id;

// items: gösterilecek eşyalar · act: yuvaya dokununca çalışacak ACT adı · sel: seçili kimlik (sayı) ya da Set
// fill: ızgarayı bu kadar yuvaya boş kutularla tamamla (çanta sığası) · note: yuvanın altına küçük yazı (ör. toz değeri)
export function invGrid(items, { act, sel = null, fill = 0, note = null, empty = 'Burada eşya yok.' } = {}) {
  const eq = equippedIds(S), isSel = id => (sel instanceof Set ? sel.has(id) : sel === id);
  const cells = items.map(x => `<button class="ivc ${isSel(x.id) ? 'sel' : ''} ${eq.has(x.id) ? 'eq' : ''}" style="--grade:${GRADES[gradeOf(x.b,x.g)].color}" data-a="${act}" aria-pressed="${isSel(x.id)}" data-id="${x.id}" title="${esc(itemName(x))}" aria-label="${esc(itemName(x))}${eq.has(x.id) ? ', kuşanılı' : ''}">${ico(x)}${eq.has(x.id) ? '<i class="ivq" title="Kuşanılı">E</i>' : ''}${gridBadges(x)}${note ? `<small>${note(x)}</small>` : ''}</button>`);
  for (let i = items.length; i < fill; i++) cells.push('<span class="ivc nil"></span>');
  return cells.length ? `<div class="ivg">${cells.join('')}</div>` : `<p class="mut">${empty}</p>`;
}

// Bilgi kartı: büyük simge, ad, nadirlik, statlar ve (çantada) eşyaya göre işlemler
export function itemCard(it, actions = '', extra = '') {
  if (!it) return '<div class="ivinfo nil"><p class="mut">Bir eşyaya dokun: bilgileri burada açılır.</p></div>';
  const B = itemBase(it.b), eq = equippedIds(S).has(it.id), o = eq ? ownerOf(S, it.id) : null;
  return `<div class="ivinfo"><div class="ivbody"><div class="ivhead">${ico(it, 'lg')}<div class="grow">${itemLine(it)}</div></div>
    <div class="ivmeta">${o ? `<span class="chip up">${esc(heroName(o))} kuşandı</span>` : '<span class="chip">Boşta</span>'}${B.cls ? `<span class="chip">${B.cls.map(c => CLASSES[c]?.name || c).join(', ')}</span>` : ''}<span class="chip">${ri('akce')} ${fmt(sellPrice(it))}</span>${it.nt ? `<span class="chip ntc" title="Bağlı eşya (görev ödülü ya da hediye): Pazar'a konamaz, başka oyuncuya devredilemez; yalnız Tüccar'a satılır">${ri('lock')} Bağlı</span>` : ''}<span class="chip">${ri('stone0')} ${parcalaOnizleme([it])}</span></div>
    <div class="esx">${subSection(it)}${setSection(S, it, o, ownIds(S))}</div>
    ${extra}</div>${actions ? `<div class="ivacts">${actions}</div>` : ''}</div>`;
}

// Kuşanılıya göre kıyas (esya-parts.js cmpLine; eski Parti ekranındaki kıyas satırı): ana kahramanın aynı yuvadaki eşyası
export function cmpWith(it, slot = null) {
  if (!it || equippedIds(S).has(it.id)) return '';
  const hid = mainId(S), h = S.heroes[hid], B = itemBase(it.b); if (!h || !B.slots?.length) return '';
  const s = slot && B.slots.includes(slot) ? slot : B.slots.find(k => h.eq[k] != null) || B.slots[0];
  const cu = h.eq[s] != null ? S.items.find(x => x.id === h.eq[s]) : null;
  return cu ? cmpLine(it, cu) : '<div class="cmpl"><b>Kuşanılıya göre:</b> <span class="mut">bu yuva boş</span></div>';
}

// ---------- Çanta ----------
const BAGV = { f: 'all', sel: null, srt: 'deger' };
// B3 (P35 Çanta alt şeridi): yalnız görünüm sırası; eşyaya dokunmaz
const BAG_SRT = [['deger', 'Değer'], ['sv', 'Seviye'], ['yeni', 'Yeni']];
const bagSort = list => BAGV.srt === 'yeni' ? [...list].sort((a, b) => b.id - a.id) : BAGV.srt === 'sv' ? [...list].sort((a, b) => (itemBase(b.b).tier - itemBase(a.b).tier) || (b.g - a.g) || (b.p - a.p)) : sortItems(list);
const BAG_F = [['all', 'Hepsi', 'bag'], ['weapon', 'Silah', 'atk'], ['armor', 'Zırh', 'armor'], ['jewel', 'Takı', 'jewel'], ['free', 'Boşta', 'list'], ['eq', 'Kuşanılı', 'party']];
const passes = (x, f, eq) => f === 'all' || (f === 'free' ? !eq.has(x.id) : f === 'eq' ? eq.has(x.id) : (itemBase(x.b).kind === f || (f === 'weapon' && itemBase(x.b).kind === 'shield')));
// Aynı ızgarada seçim değiştiğinde dokunulan yuva ve kaydırma konumu korunur.
export function selectInventoryCell(grid, id) {
  const cell = grid?.querySelector(`.ivc[data-id="${id}"]`);
  if (!cell) return;
  const old = grid.querySelector('.ivc.sel');
  if (old === cell) return;
  old?.classList.remove('sel');
  old?.setAttribute('aria-pressed', 'false');
  cell.classList.add('sel');
  cell.setAttribute('aria-pressed', 'true');
}

export function syncInventoryChecks(grid, selected) {
  if (!grid) return;
  for (const cell of grid.querySelectorAll('button.ivc[data-id]')) {
    const checked = selected.has(+cell.dataset.id);
    if (cell.classList.contains('sel') === checked) continue;
    cell.classList.toggle('sel', checked);
    cell.setAttribute('aria-pressed', String(checked));
  }
}

function bagDetail(eq) {
  const it = S.items.find(x => x.id === BAGV.sel), free = it && !eq.has(it.id);
  const acts = it ? `<button class="btn sm green" data-a="bagGo" data-to="party">${free ? 'Kuşan' : 'Ekipmanı gör'}</button><button class="btn sm" data-a="bagGo" data-to="anvil">Örs'te bas</button>${free ? `${it.nt ? '' : '<button class="btn sm" data-a="bagGo" data-to="market">Pazara koy</button>'}<button class="btn sm" data-a="bagOne" data-op="dismantle">Parçala</button><button class="btn sm red" data-a="bagOne" data-op="sell">Sat</button>` : ''}` : '';
  return it ? itemCard(it, acts, cmpWith(it)) : `
    <div class="ivinfo bag-summary">
      <i aria-hidden="true"></i>
      <strong>${S.items.length} / ${BAG_LIMIT}</strong>
      <div>${BAG_F.slice(1,4).map(([key,name]) => `<span>${name} <b>${S.items.filter(x => passes(x,key,eq)).length}</b></span>`).join('')}</div>
    </div>`;
}
function bagHtml() {
  const eq = equippedIds(S), list = bagSort(S.items.filter(x => passes(x, BAGV.f, eq)));
  if (!list.some(x => x.id === BAGV.sel)) BAGV.sel = list[0]?.id ?? null;
  const full = S.items.length >= BAG_LIMIT;
  const coin = (icon, name, amount) => `<span>${ri(icon)}<span>${name}</span><b>${fmt(amount)}</b></span>`;
  const filters = BAG_F.map(([k, n]) => `<button type="button" data-a="bagF" aria-pressed="${BAGV.f === k}" data-id="${k}">${n}</button>`).join('');
  const items = invGrid(list, { act: 'bagPick', sel: BAGV.sel, fill: BAGV.f === 'all' ? BAG_LIMIT : 0,
    empty: BAGV.f === 'eq' ? 'Kuşanılı eşya yok.' : 'Bu türde eşya yok.' });
  return `<div class="satchel">
    <div class="bag-purse">${coin('akce','Akçe',S.akce)}${coin('gem','Yakut',S.yakut)}${coin('stone0','Kaba Bileği Taşı',S.stones[0])}</div>
    <div class="ivmain">
      ${full ? '<div class="bag-full">Çanta dolu: eşya düşüren savaşlara girmeden önce sat ya da parçala.</div>' : ''}
      <div class="ivf">${filters}</div>
      <div class="bag-scroll">${items}</div>
      <div class="bag-tools">
        <b class="${full ? 'warn' : ''}">${ri('bag')}${S.items.length} / ${BAG_LIMIT}</b>
        <button data-a="bagSrt">Sırala: ${BAG_SRT.find(x => x[0] === BAGV.srt)[1]}</button>
        <button data-a="breakWin">Toplu sat / parçala</button>
      </div>
    </div>
    <div class="ivside" aria-live="polite">${bagDetail(eq)}</div>
  </div>`;
}
// Eşya seçiminde kaydırılan alan ızgaradır. Yeni filtre her zaman en baştan açılır.
function redrawBag(reset = false) {
  const page = $('#page');
  if (!page) return;
  const grid = page.querySelector('.bag-scroll');
  const offset = reset ? 0 : grid?.scrollTop || 0;
  const filters = page.querySelector('.ivf')?.scrollLeft || 0;
  page.innerHTML = bagHtml();
  const next = page.querySelector('.bag-scroll');
  if (next) next.scrollTop = offset;
  page.querySelector('.ivf').scrollLeft = filters;
}
ACT.bag = () => openWin({ title: 'Çanta', scr: 'canta', render: bagHtml });
ACT.bagF = d => { BAGV.f = d.id; redrawBag(true); };
ACT.bagSrt = () => { const i = BAG_SRT.findIndex(x => x[0] === BAGV.srt); BAGV.srt = BAG_SRT[(i + 1) % BAG_SRT.length][0]; redrawBag(); };
ACT.bagPick = d => {
  BAGV.sel = +d.id;
  const side = $('#page .satchel .ivside');
  if (!side) return;
  selectInventoryCell($('#page .bag-scroll'), BAGV.sel);
  side.innerHTML = bagDetail(equippedIds(S));
};
// Eşyayı ilgili ekranda seçili açar
ACT.bagGo = d => {
  const id = BAGV.sel; if (id == null) return;
  if (d.to === 'party') return ACT.wardItem({ id });
  if (d.to === 'anvil') { ACT.anvil({ tab: 'up' }); return ACT.pickUp?.({ id }); }
  if (d.to === 'market') { ACT.market({ sub: 'sell' }); return ACT.marketPick?.({ id }); }
};
ACT.bagOne = d => {
  const it = S.items.find(x => x.id === BAGV.sel); if (!it) return;
  confirmItemRemoval(it, d.op, () => { BAGV.sel = null; ACT.bag(); });
};

// İki eşya görünümünde de simge ve karşılık aynı kaynaktan gelir.
export function confirmItemRemoval(it, op, refresh) {
  const sell = op === 'sell', amount = sell ? sellPrice(it) : 0;
  const receipt = `<span class="item-receipt">${ico(it)}<strong>${esc(itemName(it))}</strong>
    <span>${sell ? `${ri('akce')} +${fmt(amount)} akçe` : `${ri('stone0')} ${parcalaOnizleme([it])}`}</span></span>`;
  confirmBox(sell ? 'Eşyayı sat' : 'Eşyayı parçala', `${receipt}Bu eşya ${sell ? 'satılsın' : 'parçalansın'} mı? Bu işlem geri alınamaz.`, async () => {
    const r = await doAct(sell ? 'item.sell' : 'item.dismantle', { ids: [it.id] });
    if (r) { toast(sell ? `+${fmt(r.akce)} akçe` : parcalaSonucMetni(r)); refresh(); }
  }, sell ? 'Sat' : 'Parçala');
}
