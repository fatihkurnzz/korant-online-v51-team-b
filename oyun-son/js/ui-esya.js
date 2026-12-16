// Eşya paketinin ekranları: Örs'ün "Bas" sayfası (olasılık tablosu, Uğur Muskası / Tav Közü, beş ayrı sonuç) ve
// Ansiklopedi (kilitsiz yaratık listesi + bütün eşyaların kataloğu). Kural hesaplamaz: olasılıklar shared/items.js
// içindeki upOdds'tan (sunucunun kullandığı tablo), drop oranları sunucudan (codex.get, codex.item) gelir.
import { S, now } from './api.js';
import { heroBust } from './astra.js';
import { fogNow } from '../shared/realm.js';
import { NOBET } from '../shared/nobet.js';
import { BASKIN } from '../shared/baskin.js';
import { ACT, hooks, cur, $, esc, fmt, pct, run, showModal, closeModal, openWin, redraw, mobImg, ico, rarTag, coefChips, statText, dropLabel, dropIco, ELEMENT, resTile, handText } from './ui-core.js';
import { plusCls } from './kaplama-parts.js';
import { sico } from './ui-party.js';
import { fmtRate, oneIn, coefName, subSection, setSection } from './esya-parts.js';
import { ownIds } from '../shared/roster.js';
import { invGrid, selectInventoryCell } from './ui-envanter.js';
import { CLASSES, CLASS_KEYS } from '../shared/content.js';
import { SKILLS, describe } from '../shared/skills.js';
import { G_UNIQUE, STONES, TIERS, WEAPONS, JEWELS, ARMOR_SLOTS, SLOTS, RES_KEYS, STAT_LABEL, MAX_PLUS, maxPlusOf, SAFE_PLUS, UP_CHANCE, UP_STONES, EMBER_MULT,
  itemBase, mainStats, itemStats, itemName, upOdds, upFee, stoneGrade, fmtStat, fmtPct, isCoef, resKey, allBases, minPlus } from '../shared/items.js';
import { ZONES, MOBS, zoneMobs, codexMobs, mobStages, mobClass, mobElements, mobRes, MOB_RES_LEVEL } from '../shared/zones.js';
import { equippedIds, itemOf, ownerOf } from '../shared/hero.js';
import { ri } from './icons.js';
import { RULES } from '../shared/rules.js';
import { lang } from './i18n.js';

// ======================= Örs: Bas =======================
const UP = { id: null, charm: false, ember: false, busy: null, last: null };
export const resetUp = () => { UP.last = null; };
const sorted = () => { const eq = equippedIds(S); return [...S.items].sort((a, b) => (eq.has(b.id) - eq.has(a.id)) || (b.g - a.g) || (itemBase(b.b).tier - itemBase(a.b).tier) || (b.p - a.p)); };
// Türkçe ekler yalnız TR'de uygulanır; EN'de yalın sayı (+6, +5) döner (O1)
const DAT = ["0'a", "1'e", "2'ye", "3'e", "4'e", "5'e", "6'ya", "7'ye", "8'e", "9'a", "10'a"], LOC = ["0'da", "1'de", "2'de", "3'te", "4'te", "5'te", "6'da", "7'de", "8'de", "9'da", "10'da"];
const dat = n => (lang() === 'tr' ? (DAT[n] ?? String(n)) : String(n));
const loc = n => (lang() === 'tr' ? (LOC[n] ?? String(n)) : String(n));
// Seçili sarf malzemelerinden bu denemede gerçekten kullanılabilecek olanlar (sunucu da aynı koşulları arar)
const flags = it => ({ charm: UP.charm && S.charms > 0 && it.p > SAFE_PLUS, ember: UP.ember && (S.embers || 0) > 0 && UP_CHANCE[it.p] < 1 });
const OUT = {
  ok: r => `Başarılı! Eşya +${r.plus} oldu.`,
  fail: r => `Başarısız. Eşyan +${loc(r.plus)} duruyor; yalnızca taş ve akçe gitti.`,
  drop: r => `Başarısız: eşya +${r.from} seviyesinden +${dat(r.plus)} düştü.`,
  break: r => OUT.drop(r), // NI-3 #7: sunucu ayrı kırılma üretmez (UP_BREAK hep 0); eski "+5'e döndü" kuralı metinden kalktı
  safe: r => `Başarısız, ama Uğur Muskası korudu: eşyan +${loc(r.plus)} kaldı.`,
};
const OUT_ICON = { ok: 'forge', fail: 'shatter', drop: 'shatter', break: 'shatter', safe: 'charm' };
function oddsHtml(it, f) {
  const fog = fogNow(now()), o = upOdds(it, { ...f, fog }), p = it.p; // sisli havada başarı şansı artar (realm.js; sunucu da aynı tabloyu kullanır)
  const cell = (cls, v, name, note) => v > 0 ? `<div class="od ${cls}" style="flex-grow:${Math.max(0.1, v)}"><b>${pct(v)}</b><small>${name}</small><em>${note}</em></div>` : '';
  return `<div class="odds">${cell('ok', o.ok, 'Başarı', `+${p + 1} olur`)}${cell(o.safe ? 'safe' : 'stay', o.stay, o.safe ? 'Korunur' : 'Başarısız', `+${loc(p)} kalır`)}${cell('drop', o.drop, 'Seviye kaybı', `+${dat(Math.max(SAFE_PLUS, p - 1))} düşer`)}</div>${fog && o.ok > upOdds(it, f).ok ? `<p class="fogn">Sisli hava: başarı şansı ${pct(upOdds(it, f).ok)} yerine ${pct(o.ok)}.</p>` : ''}`;
}



// 15 • Ocağın iki yanında hedef ve taş, altta önizleme ve gerçek olasılıklar.
const upCalc = it => { const g = stoneGrade(it), max = it.p >= maxPlusOf(it), c = itemStats(it), nxt = max ? c : itemStats({ ...it, p: it.p + 1 }), f = flags(it);
  const need = max ? 0 : UP_STONES[it.p], fee = max ? 0 : upFee(it, S); return { g, max, c, nxt, f, need, fee, ok: !max && S.stones[g] >= need && S.akce >= fee, risky: it.p > SAFE_PLUS, sure: !max && UP_CHANCE[it.p] >= 1 }; };
export function anvilUp() {
  const items = sorted();
  if (!itemOf(S, UP.id)) UP.id = items.find(x => upCalc(x).ok)?.id ?? items[0]?.id ?? null;
  const it = itemOf(S, UP.id);
  const list = invGrid(items, { act: 'pickUp', sel: UP.id, empty: 'Çantanda eşya yok.', fill: Math.max(20, Math.ceil(items.length / 4) * 4) });
  return `<div class="smith"><div class="ors-l">${forgePanel(items, it)}</div>
    <div class="smith-bag"><h3>Çanta ekipmanları</h3><div class="smith-items">${list}</div>
    <div class="smith-wallet">${ri('akce')} ${fmt(S.akce)}</div></div></div>`;
}
function forgePanel(items, it) {
  let panel = '<p class="mut">Basılacak eşya yok.</p>';
  if (it) {
    const { g, max, c, nxt, f, need, fee, ok, risky, sure } = upCalc(it), L = UP.last;
    const mat = (key, icon, name, stock, active, disabled, note) =>
      `<button class="ors-c boost" data-a="upOpt" data-k="${key}" aria-pressed="${active}"
       ${disabled || UP.busy ? 'disabled' : ''} title="${esc(note)}">${ri(icon)}
       <span>${name}</span><small>${active ? '1×' : stock}</small></button>`;
    const charm = mat('charm','charm','Uğur Muskası',S.charms,f.charm,!risky || S.charms < 1,
      !risky ? `+${SAFE_PLUS + 1} ve üstünde gerekir` : S.charms < 1 ? 'Elinde yok' : 'Seviye kaybı yok');
    const ember = mat('ember','ember','Tav Közü',S.embers || 0,f.ember,sure || !(S.embers > 0),
      sure ? 'Başarı zaten kesin' : !(S.embers > 0) ? 'Elinde yok' : `Başarı şansı ×${String(EMBER_MULT).replace('.', ',')}`);
    const gains = Object.keys(c).filter(k => !isCoef(k) && c[k] !== nxt[k]).slice(0,2)
      .map(k => `<span>${STAT_LABEL[k]} ${fmtStat(k,c[k])} → <b>${fmtStat(k,nxt[k])}</b></span>`).join('');
    const okPct = max ? 0 : upOdds(it, { ...f, fog: fogNow(now()) }).ok;
    const altOk = !max && S.stones[g] < need && items.some(x => x.id !== it.id && upCalc(x).ok);
    const riskTxt = altOk
      ? 'Bu kademe için gereken taş elinde yok; sağdaki listeden elindeki taşla basılabilen bir eşya seçebilirsin.'
      : okPct === 1 ? 'Bu seviyede başarı kesin.' : !risky ? 'Başarısız olursa yalnızca taş ve akçe gider.' : f.charm ? 'Uğur Muskası harcanır; başarısız olursa eşya aynı kalır.' : `+${SAFE_PLUS + 1} ve üstünde başarısız deneme bir artı düşürür. Eşya asla yok olmaz.`;
    const percent = Math.round(okPct * 1000) / 10;
    panel = `<div aria-busy="${!!UP.busy}" class="anvil ors ${UP.busy ? 'forging' : L ? 'o-' + L.out : ''}" id="anv">
      <div class="smith-hearth">
        <div class="smith-target">${ico(it,'lg')}</div>
        ${max ? '' : `<div class="smith-stone">${ri('stone'+g)}<span><b>${need}×</b> ${STONES[g].name}</span></div>
          ${charm}${ember}`}
        <div class="ors-line"><span class="gn g${it.g}${plusCls(it.p)}">${esc(itemName(it))}</span>
          <b>${max ? 'En yüksek seviye' : `+${it.p} → +${it.p+1}`}</b></div>
      </div>
      <div class="smith-notes" aria-live="polite">
        ${max ? '' : `${gains ? `<div class="smith-gains">${gains}</div>` : ''}
          <div class="smith-odds" role="meter" aria-label="Başarı" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"
            style="--odds:${percent}%"><span>Başarı</span> %${String(percent).replace('.', ',')}</div>
          <div class="ors-cost"><span>${ri('stone'+g)} ${need}× <span class="${S.stones[g] >= need ? 'mut' : 'warn'}">(elinde ${S.stones[g]})</span></span>
            <span>${ri('akce')} ${fmt(fee)} <span class="${S.akce >= fee ? 'mut' : 'warn'}">akçe</span></span></div>`}
        ${L ? `<div class="ares ${L.out}">${ri(OUT_ICON[L.out])}<b>${OUT[L.out](L)}</b></div>` : max ? '' : `<div class="arisk">${riskTxt}</div>`}
      </div>
      <div class="ors-btns">
        <button class="btn" data-a="upClear" ${UP.busy ? 'disabled' : ''}>İptal</button>
        <button class="btn abtn" data-a="upgrade" ${ok && !UP.busy ? '' : 'disabled'}>Onayla</button>
        <button class="btn" data-a="upPrev" ${max || UP.busy ? 'disabled' : ''}>Önizleme</button>
      </div></div>`;
  }
  return panel;
}
function previewForge() {
  const panel = $('#page .smith .ors-l');
  if (!panel) return redrawForge();
  const active = panel.contains(document.activeElement) && document.activeElement.dataset;
  selectInventoryCell($('#page .smith-items'), UP.id);
  panel.innerHTML = forgePanel(sorted(), itemOf(S, UP.id));
  if (active?.a) panel.querySelector(`[data-a="${active.a}"]${active.k ? `[data-k="${active.k}"]` : ''}`)?.focus({ preventScroll: true });
}
// İptal: seçili sarf malzemelerini ve son sonucu temizler
ACT.upClear = () => { if (UP.busy) return; UP.charm = false; UP.ember = false; UP.last = null; previewForge(); };
// Önizleme: seçili malzemelerle olasılık tablosu ve bir üst seviyenin nitelikleri
ACT.upPrev = () => {
  const it = itemOf(S, UP.id); if (!it) return;
  const { max, c, nxt, f } = upCalc(it); if (max) return;
  showModal(`<h2>Önizleme</h2><div class="in" style="text-align:left"><p><span class="gn g${it.g}${plusCls(it.p)}">${esc(itemName(it))}</span> → <b class="anext">+${it.p + 1}</b></p>${oddsHtml(it, f)}
    <div class="kv">${Object.keys(c).filter(k => !isCoef(k)).map(k => `<div><small>${STAT_LABEL[k]}</small>${fmtStat(k, c[k])}${nxt[k] !== c[k] ? ` <span class="up">→ ${fmtStat(k, nxt[k])}</span>` : ''}</div>`).join('')}</div>${coefChips(nxt)}${subSection(it)}${setSection(S, it, ownerOf(S, it.id), ownIds(S))}</div>`);
};
function redrawForge() {
  const top = document.querySelector('.smith-items')?.scrollTop || 0;
  redraw();
  document.querySelector('.smith-items')?.scrollTo(0,top);
}
ACT.pickUp = d => { if (UP.busy && UP.busy === cur()) return; UP.id = +d.id; UP.last = null; previewForge(); };
ACT.upOpt = d => { if (UP.busy) return; UP[d.k] = !UP[d.k]; UP.last = null; previewForge(); };
const TENSION_MS = 2400; // Örs animasyonu ve ses aynı süreyi paylaşır.
ACT.upgrade = async () => {
  if (UP.busy) return;
  const it = itemOf(S, UP.id); if (!it) return;
  const f = flags(it), id = it.id, view = cur();
  if (!view || !upCalc(it).ok) return;
  UP.busy = view; UP.last = null;
  const el = $('#anv');
  if (el) { el.setAttribute('aria-busy', 'true'); el.className = 'anvil ors forging'; el.querySelectorAll('button').forEach(b => { b.disabled = true; }); const res = el.querySelector('.ares'); if (res) res.style.visibility = 'hidden'; }
  let r;
  try {
    [r] = await Promise.all([run('anvil.upgrade', { id, charm: f.charm, ember: f.ember }), new Promise(res => setTimeout(res, TENSION_MS))]);
  } finally {
    UP.busy = null;
    // Yeni açılan örsün kontrollerini serbest bırak, eski sonucu başka pencereye taşıma.
    if (cur() !== view && $('#page .smith')) redrawForge();
  }
  if (cur() !== view || UP.id !== id) return;
  UP.last = r;
  if (S.charms < 1) UP.charm = false;
  if (!(S.embers > 0)) UP.ember = false;
  if (r) hooks.anvilResult?.(r);
  redrawForge();
};

// ======================= Ansiklopedi =======================
const CX = { zone: 1, type: 'sword', cls: 'all' };
// Eşya türleri (katalog grupları): silahlar, zırh parçaları, takılar
const TYPES = [...Object.entries(WEAPONS).map(([k, W]) => ({ k, name: W.name, icon: `w:${k}:${Math.max(3, W.from || 0)}` })), ...ARMOR_SLOTS.map(s => ({ k: s, name: SLOTS[s], icon: `a:warrior:3:${s}`, armor: true })), ...Object.entries(JEWELS).map(([k, J]) => ({ k, name: J.name, icon: `j:${k}:3` }))];
// Bir türün katalog girdileri: [taban, nadirlik]; nadirliğe (Eşsiz → Nadir → Standart), sonra kademeye göre sıralı
let BY_TYPE = null;
function entries(type) {
  if (!BY_TYPE) {
    BY_TYPE = {};
    for (const b of allBases()) { const B = itemBase(b); (BY_TYPE[B.type] ||= []).push(...(B.unique ? [[b, G_UNIQUE]] : [[b, 1], [b, 0]])); }
    for (const k in BY_TYPE) BY_TYPE[k].sort((x, y) => (y[1] - x[1]) || (itemBase(x[0]).req - itemBase(y[0]).req) || 0);
  }
  return BY_TYPE[type] || [];
}
const ENTRY_COUNT = () => allBases().reduce((a, b) => a + (itemBase(b).unique ? 1 : 2), 0);
function mobKind(id) {
  if (id === NOBET.boss || id === NOBET.guard) return `${NOBET.name} · ${NOBET.place} ${id === NOBET.boss ? 'bossu' : 'muhafızı'}`;
  if (id === BASKIN.boss) return 'Dünya Baskını';
  if (id === 'tepegoz') return 'Oba Avı';
  const mob = MOBS[id];
  return mob.event ? 'Etkinlik yaratığı' : mob.boss ? 'Günlük Boss' : mob.captain ? 'Kapı kaptanı' : 'Yaratık';
}
ACT.codex = d => openWin({ title: 'Ansiklopedi', scr: 'book', top: true, tab: d?.tab || 'mobs', tabs: [{ id: 'mobs', label: 'Yaratıklar', small: `${codexMobs().length} yaratık`, icon: 'boss' }, { id: 'items', label: 'Eşyalar', small: `${ENTRY_COUNT()} eşya kaydı`, icon: 'gear' }], render: t => t === 'items' ? cxItems() : cxMobs() });
function cxMobs() {
  const mobs = [...zoneMobs(CX.zone), ...Object.keys(MOBS).filter(id => MOBS[id].event && !MOBS[id].tut && MOBS[id].zone === CX.zone)];
  const selected = mobs.includes(cur().beast) ? cur().beast : mobs[0];
  const entry = id => `<button class="book-name" data-a="cxRead" data-id="${id}" aria-pressed="${id === selected}">${mobImg(id)}<span>${esc(MOBS[id].name)}</span></button>`;
  return `<div class="book-beasts"><nav class="book-zones" aria-label="Bölge">${ZONES.map(z => `<button data-a="cxZone" data-z="${z.id}" aria-pressed="${z.id === CX.zone}">${ri('zone'+z.id)}${esc(z.name)}</button>`).join('')}</nav>
    <div class="book-index"><input id="cx-search" type="search" placeholder="Yaratık ara…" aria-label="Bölgede yaratık ara" autocomplete="off">
      <div class="book-list" data-page-list>${mobs.map(entry).join('')}</div></div>
    <article class="book-entry" aria-live="polite">${beastPage(selected)}</article></div>`;
}
function beastPage(id) {
  if (!id) return '<p>Bu bölgede eşleşen yaratık yok.</p>';
  const M = MOBS[id], stages = mobStages(id), c = S.codex[id];
  return `<div class="book-record">
    <h3>${esc(M.name)}</h3><p>${mobKind(id)} · ${c?.k ? fmt(c.k)+' kesim' : 'henüz kesilmedi'}</p>
    <p>Saldırı türü <b>${coefName(mobClass(id))}</b></p>
    <p>Zayıflık <b>${ELEMENT[M.weak] || 'Yok'}</b></p>
    ${stages.length ? `<p>Aşama <b>${stages.map(s => s.replace('-', '.')).join(', ')}</b></p>` : ''}
    <button data-a="mob" data-id="${id}">Yetenekler ve ganimet ›</button></div>${mobImg(id,true,'book-art')}`;
}
function readBeast(root, row) {
  const active = root.querySelector('.book-name[aria-pressed=true]');
  if (row && row === active) return;
  active?.setAttribute('aria-pressed', 'false');
  row?.setAttribute('aria-pressed', 'true');
  cur().beast = row?.dataset.id;
  const page = root.querySelector('.book-entry');
  page.innerHTML = beastPage(row?.dataset.id);
  page.scrollTop = 0;
}
ACT.cxRead = d => {
  const root = $('#page .book-beasts');
  if (!root) return;
  const row = [...root.querySelectorAll('.book-name')].find(b => b.dataset.id === d.id);
  if (row?.getAttribute('aria-pressed') === 'true') return ACT.mob(d);
  readBeast(root, row);
};
document.addEventListener('input', e => {
  if (e.target.id !== 'cx-search') return;
  const root = e.target.closest('.book-beasts');
  if (!root) return;
  const fold = s => s.toLocaleLowerCase('tr-TR').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const key = fold(e.target.value.trim());
  let match;
  for (const row of root.querySelectorAll('.book-name')) {
    const title = fold(MOBS[row.dataset.id].name);
    row.hidden = !title.includes(key);
    if (title === key) match = row;
  }
  root.querySelector('.book-list').scrollTop = 0;
  readBeast(root, match || root.querySelector('.book-name:not([hidden])'));
});
ACT.cxZone = d => { CX.zone = +d.z; cur().beast = null; redraw(); $('#page').scrollTop = 0; };
// İki görünüm de başlığını ve eylemlerini sabit tutar. Kaynakların kendi kaydırma alanı vardır.
function bookTitle(name) {
  return `<h2><span>Ansiklopedi</span> ${esc(name)}</h2>`;
}
ACT.mob = async d => {
  const M = MOBS[d.id], r = await run('codex.get', { mob: d.id });
  if (!r) return;
  const st = mobStages(d.id), el = mobElements(d.id), res = mobRes(d.id, 99);
  showModal(`${bookTitle(M.name)}<div class="in" style="text-align:left">
    <section class="book-overview" tabindex="0" aria-label="Özellikler"><div class="phead">${mobImg(d.id, true, 'full')}<div><p><b>${mobKind(d.id)}</b> · ${fmt(r.kills)} kesim</p>
    <p>Saldırı türü: <b>${coefName(mobClass(d.id))}</b>${el.length ? ` · elementleri: <b>${el.map(e => ELEMENT[e]).join(', ')}</b>` : ''}</p>
    <p>Zayıflığı: <b>${ELEMENT[M.weak] || 'yok'}</b> <span class="mut">(+%${RULES.weak} hasar alır)</span></p>
    <p>Dirençleri <span class="mut">(Sv. ${MOB_RES_LEVEL}+)</span>: ${Object.keys(res).length ? RES_KEYS.filter(k => res[k]).map(k => `<span class="cf">${STAT_LABEL[resKey(k)]} ${fmtPct(res[k])}</span>`).join(' ') : '<b>yok</b>'}</p>
    ${st.length ? `<p><b>Aşama:</b> ${st.map(s => s.replace('-', '.')).join(', ')}</p>` : ''}</div></div>
    <p class="sec"><b>Yetenekleri</b></p>${M.skills.map(s => `<div class="node">${sico(SKILLS[s])}<span><b>${SKILLS[s].name}</b>${describe(SKILLS[s])}</span></div>`).join('')}
    </section><section class="book-sources" tabindex="0" aria-label="Kaynaklar"><p class="sec" style="margin-top:8px"><b>Ganimet</b> <span class="mut">kesim başına</span></p>${r.rows.map(x => `<div class="row">${dropIco(x.key)}<div class="grow"><b>${esc(dropLabel(x.key))}</b><br><span class="mut">${x.got} kez düşürdün</span></div><span class="tag rate">${fmtRate(x.rate)}<small>${oneIn(x.rate)}</small></span></div>`).join('')}
    ${r.elite?.length ? `<p class="sec" style="margin-top:8px"><b>Azılı hâli</b> <span class="mut">kesim başına</span></p><div class="chips elc">${r.elite.map(x => `<span class="chip">${esc(dropLabel(x.key))} <b>${fmtRate(x.rate)}</b></span>`).join('')}</div>` : ''}
    </section></div><div class="mbtns">${M.boss && M.uniques?.length ? `<button class="btn" data-a="exchange" data-boss="${esc(d.id)}" data-preview="1">İz Takası</button>` : ''}${st[0] ? `<button class="btn red" data-a="goStage" data-id="${st[0]}">Aşamaya git</button>` : ''}<button class="btn" data-a="closeModal">Kapat</button></div>`, 'beast-detail book-sheet');
};
ACT.goStage = d => { closeModal(); ACT.gate({ tab: 'zones', zone: d.id.split('-')[0] }); };

// Özet, güçlendirme ekranıyla aynı taban değerini gösterir. Rastgele yan nitelik eklenmez.
function cardStat(b, g) {
  const it = { b, g, p: minPlus(b) }, stats = mainStats(it);
  const key = Object.keys(stats).find(k => !isCoef(k) && STAT_LABEL[k] && stats[k]);
  return key ? statText({ [key]: stats[key] }, it) : '';
}
function cxItems() {
  const T = TYPES.find(t => t.k === CX.type) || TYPES[0], rows = entries(T.k).filter(([b]) => !T.armor || CX.cls === 'all' || itemBase(b).cls[0] === CX.cls);
  const card = ([b, g]) => {
    const B = itemBase(b), stat = cardStat(b, g);
    const type = T.armor ? CLASSES[B.cls[0]].name : B.kind === 'weapon' ? (B.hands === 2 ? 'Çift el' : 'Tek el') : T.name;
    return `<button class="icard g${g}" data-a="cxItem" data-b="${b}" data-g="${g}">
      <span class="gn g${g}">${esc(B.name)}</span>${ico({ b, g, p: 0 })}
      <small><span>${type} · Sv. ${B.req}</span>${stat ? `<b>${stat}</b>` : ''}</small></button>`;
  };
  const group = g => {
    const list = rows.filter(r => r[1] === g);
    return list.length ? `<h3 class="cxh">${rarTag(g)} <span>· ${list.length} eşya</span></h3><div class="icards">${list.map(card).join('')}</div>` : '';
  };
  return `<section class="book-inventory">
    <div class="book-rail"><button data-a="cxSlide" data-d="-1" aria-label="Önceki türler">‹</button>
    <div class="cxtypes">${TYPES.map(t => `<button data-a="cxType" data-k="${t.k}" aria-pressed="${t.k === T.k}" class="${t.k === T.k ? 'on' : ''}">${ico({ b: t.icon, g: 0, p: 0 }, 'sm')}<span>${t.name}</span></button>`).join('')}</div>
    <button data-a="cxSlide" data-d="1" aria-label="Sonraki türler">›</button></div>
    ${T.armor ? `<nav class="book-zones" aria-label="Sınıf">${[['all', 'Tüm sınıflar'], ...CLASS_KEYS.map(c => [c, CLASSES[c].name])].map(([k, n]) => `<button data-a="cxCls" data-c="${k}" aria-pressed="${CX.cls === k}">${n}</button>`).join('')}</nav>` : ''}
    <div class="book-shelf"><p class="book-count">${fmt(ENTRY_COUNT())} kayıt, ${fmt(allBases().length)} eşya çeşidi. Standart ve Nadir ayrı kayıttır. Eşsizler tektir.</p>
    ${[2, 1, 0].map(group).join('') || '<p>Bu sınıfa uygun eşya yok.</p>'}</div></section>`;
}
ACT.cxSlide = d => {
  const row = $('#page .cxtypes');
  if (row) row.scrollLeft += Math.sign(Number(d.d)) * Math.max(44, row.clientWidth - row.firstElementChild.offsetWidth);
};
function refreshShelf() {
  const x = $('#page .cxtypes')?.scrollLeft || 0;
  redraw();
  const row = $('#page .cxtypes');
  if (!row) return;
  row.scrollLeft = x;
  row.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
ACT.cxType = d => { CX.type = d.k; refreshShelf(); };
ACT.cxCls = d => { CX.cls = d.c; refreshShelf(); };
const RANK_NAME = { n: '', e: 'Azılı ', c: '', b: '' };
const stageSpan = (a, b) => a === b ? a.replace('-', '.') : `${a.replace('-', '.')} – ${b.replace('-', '.')}`;
function sourceRow(x, B) {
  const rate = (r, note = '') => `<span class="tag rate">${fmtRate(r)}<small>${note || oneIn(r)}</small></span>`;
  if (x.t === 'mob') return `<div class="row">${mobImg(x.mob, false, 'sm')}<div class="grow"><b>${RANK_NAME[x.rank]}${esc(MOBS[x.mob].name)}</b><br><span class="mut">${x.rank === 'b' ? 'Günlük Boss' : x.rank === 'c' ? 'Kapı kaptanı' : x.rank === 'e' ? 'Azılı yaratık' : 'Yaratık'} · aşama ${stageSpan(x.from, x.to)}</span></div>${rate(x.rate)}</div>`;
  if (x.t === 'boss') return `<div class="row">${mobImg(x.mob, false, 'sm')}<div class="grow"><b>${esc(MOBS[x.mob].name)}</b><br><span class="mut">Günlük Boss · aşama ${x.stage.replace('-', '.')} · Mühürlü Oda'da ${fmtRate(x.seal)}</span></div>${rate(x.rate)}</div>`;
  if (x.t === 'pity') return `<div class="row">${resTile('mark', 'sm')}<div class="grow"><b>İz takası</b><br><span class="mut">${esc(MOBS[x.mob].name)} izinden ${x.marks} tane biriktir; eşsizlerinden birini seç.</span></div><span class="tag rate">Kesin</span></div>`;
  if (x.t === 'depth') return `<div class="row">${resTile('key', 'sm')}<div class="grow"><b>Yeraltı Ocağı</b><br><span class="mut">Her kat bir Nadir eşya verir; kademesi seviyene göredir (bu eşya için Sv. ${B.req}–${(TIERS[B.tier + 1]?.req || 81) - 1}).</span></div>${rate(x.rate, 'kat başına')}</div>`;
  if (x.t === 'cal') return `<div class="row">${resTile('quest', 'sm')}<div class="grow"><b>Giriş takvimi</b><br><span class="mut">Yedi Gün takviminin 7. günü ve aylık takvimin 28. günü bir Nadir eşya verir; kademesi seviyene göredir (bu eşya için Sv. ${B.req}–${(TIERS[B.tier + 1]?.req || 81) - 1}).</span></div>${rate(x.rate, 'eşyalı ödül başına')}</div>`;
  if (x.t === 'wheel') return x.rate > 0 ? `<div class="row">${resTile('crystal', 'sm')}<div class="grow"><b>Kader Çarkı</b><br><span class="mut">${B.unique ? 'Eşsiz eşya dilimi, seviyene uygun eşsizlerden biri.' : `Nadir kademe eşyası dilimi; seviyen ${B.req}–${(TIERS[B.tier + 1]?.req || 81) - 1} iken.`}</span></div>${rate(x.rate, 'çevirme başına')}</div>`
    : `<div class="row dim">${resTile('crystal', 'sm')}<div class="grow"><b>Kader Çarkı</b><br><span class="mut">Seviyen ${x.lvl} olunca çarktan çıkabilir.</span></div><span class="tag rate">—</span></div>`;
  if (x.t === 'sealmob') return `<div class="row">${mobImg(x.mob, false, 'sm')}<div class="grow"><b>${esc(MOBS[x.mob].name)}</b><br><span class="mut">Dünya Boss’u · yalnız Mühürlü Oda’da çıkar (Sv. ${x.lvl}+)</span></div>${rate(x.rate)}</div>`;
  if (x.t === 'npc') return `<div class="row">${resTile('akce', 'sm')}<div class="grow"><b>Zırhçı Korhan</b><br><span class="mut">Yemin Pazarı’ndaki zırh tezgâhında her zaman satılır; yaratıklardan düşmez.</span></div><span class="tag rate">${fmt(x.price)}<small>akçe</small></span></div>`;
  return '';
}
function wearerBadges(B) {
  if (!B.cls || B.kind === 'jewel') return '';
  const gender = (S.char?.look?.gender ?? S.char?.gender) === 'f' ? 'f' : 'm';
  return `<div class="book-wearers">${B.cls.map(cls => {
    const src = heroBust(S.faction, cls, gender);
    return `<span>${src ? `<img src="${src}" alt="" draggable="false">` : ''}${CLASSES[cls].name}</span>`;
  }).join('')}</div>`;
}
ACT.cxItem = async d => {
  const b = d.b, g = +d.g, B = itemBase(b), r = await run('codex.item', { b, g });
  if (!B || !r) return;
  const it = { b, g, p: minPlus(b) }, st = itemStats(it), top = itemStats({ ...it, p: maxPlusOf(it) }); // takı dışı eşya +1'den başlar
  const badges = wearerBadges(B);
  const who = B.cls ? B.cls.map(c => CLASSES[c].name).join(', ') : 'Herkes', kind = B.kind === 'armor' ? `${SLOTS[B.type]} zırhı${B.set ? ` · ${B.set} seti` : ''}` : (WEAPONS[B.type] || JEWELS[B.type]).name;
  showModal(`${bookTitle(B.name)}<div class="in" style="text-align:left">
    <section class="book-overview" tabindex="0" aria-label="Özellikler"><div class="phead cxhead">${ico(it, 'xl')}<div><p>${rarTag(g)} <b>${kind}</b>${handText(B)}</p><p>Gereken seviye: <b>${B.req}</b>${badges ? '' : ` · Kuşanan: <b>${who}</b>`}</p>
      <p>${statText(st, it)}</p>${coefChips(st)}<p class="mut">+${maxPlusOf(it)} hâli: ${statText(top)} · Bileği taşı: ${STONES[stoneGrade(it)].name}</p></div>
      </div>${badges}
    </section><section class="book-sources" tabindex="0" aria-label="Kaynaklar"><p class="sec"><b>Eşya kaynakları</b> <span class="mut">· düşme oranları</span></p>
    ${r.rows.map(x => sourceRow(x, B)).join('')}
    <div class="row">${resTile('akce', 'sm')}<div class="grow"><b>Yemin Pazarı</b><br><span class="mut">Başka oyuncuların ilanlarından satın alınabilir. Tüccar ayrı bir tezgâhtır.</span></div></div>
    <p class="mut">Yaratık oranları kesim başınadır. Premium üyelik ve Üstün Irk bonusu kademe eşyası oranını artırır.</p>
    </section></div><div class="mbtns"><button class="btn" data-a="closeModal">Kapat</button></div>`, 'cxbox book-sheet');
};

// B3 son5 (Çanta, P35 Bağımsız Çanta): "Seçili Eşya" gövdesi (.ivbody; ui-envanter.js itemCard) tam satıra yuvarlanır — Sohbet fitRows /
// Pazar pzOlc yaklaşımı. Gövde kendi esnek yüksekliğinde çizilir; taşıyorsa sığan son TAM satırın altında kesilir (yarım satır kalmaz),
// artan boşluk düğmelerin üstündeki ▾ ipucuna kalır (css/b3-g1.css .ivfit). Yalnız görünüm; eşyaya ve kurallara dokunmaz.
const IV_SATIR = '.ivhead, .ivmeta, .cmpl, .esx > :not(.sbx):not(.stx), .sbx > *, .stx > *';
function ivFit() {
  const b = document.querySelector('#win[data-scr="canta"] .ivside .ivinfo > .ivbody'); if (!b) return;
  if (b.classList.contains('ivfit')) { b.classList.remove('ivfit'); b.style.removeProperty('height'); }
  const H = b.clientHeight; if (!H || b.scrollHeight <= H + 1) return; // hepsi sığıyor: yuvarlama gerekmez
  const t0 = b.getBoundingClientRect().top + b.clientTop - b.scrollTop; let best = 0;
  for (const e of b.querySelectorAll(IV_SATIR)) { const r = e.getBoundingClientRect(); if (!r.height) continue; const alt = r.bottom - t0; if (alt <= H + 0.5 && alt > best) best = alt; }
  if (best < 24) return;
  b.classList.add('ivfit'); b.style.height = `${Math.round(best)}px`; // en yakın piksel: satırların 1 px dikey payı içinde kalır, yazı kesilmez
}
let ivRaf = 0; const ivSonra = () => { cancelAnimationFrame(ivRaf); ivRaf = requestAnimationFrame(() => requestAnimationFrame(ivFit)); };
if (typeof MutationObserver === 'function' && typeof document !== 'undefined') {
  const kur = () => { const w = document.getElementById('win'); if (!w) return false; new MutationObserver(ivSonra).observe(w, { childList: true, subtree: true, characterData: true }); return true; };
  if (!kur()) addEventListener('DOMContentLoaded', kur, { once: true });
  addEventListener('resize', ivSonra);
}
