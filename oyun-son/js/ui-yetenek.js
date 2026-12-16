// Yetenek ağacı ekranı (19 Kas gece, kullanıcının referansı). Veri ve kurallar değişmez: her sınıfın üç ağacı
// (content.js TREES; Savaşçı Hücum/Siper/Öfke, Suikastçı Hançer/Yay/İz, Şifacı Şifa/Rün Mührü/Kara Rün, Büyücü Ateş/Buz/Yıldırım),
// ağaca verilen puan yeteneği açar (skills.js req). Düğümler açılış puanına göre sıralı ve birbirine bağlı (kök ve dallar).
// Puan yalnız uzmanlık ağacına ve ortak ağaca verilir (paths.js specTrees); öbür uzmanlığın ağacı kilitli görünür.
// Solda dört sınıf: kendi sınıfın düzenlenir, öbürleri yalnız önizlenir. Sağda seçili yeteneğin bilgisi.
import { S } from './api.js';

import { ACT, esc, redraw, doAct, toast } from './ui-core.js';
import { ri, svg } from './icons.js';
import { skillIcon } from './skill-icons.js';
import { CLASSES, TREES, TREE_MAX, SKILL_POINTS_FROM_LEVEL } from '../shared/content.js';
import { SKILLS, describe, treeSkills, classSkills, BASIC, mpBase } from '../shared/skills.js';
import { skillPointsFree, unlockedSkills, LOADOUT_ACTIVES, treeOf } from '../shared/hero.js';
import { mpCost } from '../shared/mana.js';
import { clsOf } from '../shared/roster.js';
import { PATH, PATHS, pathOf, pathsOf, specTrees, COMMON_TREE } from '../shared/paths.js';

export const YV = { cls: null, sel: null };
const TGT = { enemy: 'Tek düşman', enemies: 'Bütün düşmanlar', self: 'Kendisi', ally: 'Tek müttefik', allies: 'Bütün müttefikler', random: 'Rastgele düşmanlar' };
const ico = S2 => `<span class="talent-icon ${S2.type === 'passive' ? 'pas' : ''}">${skillIcon(S2.id) || svg(S2.type === 'passive' ? 'passive' : S2.anim)}</span>`;

// 08 • Her gerçek beceri bir kez görünür. Bağlantılar ağacın puan sırasını
// gösterir. Açılma ve harcama koşulları değişmez.
function skillMap(list, cols, lit) {
  const coordinates = [], links = [];
  const counts = [1];
  for (let left = list.length - 1; left > 0;) {
    const count = Math.min(cols, left);
    counts.push(count);
    left -= count;
  }
  let last = [];
  for (const [r,count] of counts.entries()) {
    const row = [];
    for (let c=0; c<count; c++) {
      const x = 50 + (c - (count-1)/2) * 100 / cols;
      const y = (r + .5) * 100 / counts.length;
      for (const [i,j] of last) {
        if (last.length !== 1 && count !== 1 && Math.abs(i-x) > 51 / cols) continue;
        const middle = (j + y) / 2;
        links.push(`<path d="M${i} ${j} V${middle} L${x} ${middle} V${y}" class="${lit(coordinates.length) ? 'lit' : ''}"/>`);
      }
      coordinates.push([x,y]);
      row.push([x,y]);
    }
    last = row;
  }
  return {coordinates,edges:links.join(''),rows:counts.length};
}

// B3 V15: ağaç sütununun pano/kök görseli (yetenek-pano-*, yetenek-kok-*). Ortak ağaç → savaş ruhu; Tank/Güçlendirici yolunun ağacı → savunma;
// kalan → saldırı (iki yol da saldırı rolündeyse ikincisi savunma panosunu alır). Yalnız görünüş; veri ve kurallar değişmez.
function panoOf(cls, key) {
  if (key === COMMON_TREE[cls]) return 'savas-ruhu';
  const nc = CLASSES[cls].trees.filter(k => k !== COMMON_TREE[cls]), role = k => PATHS[pathsOf(cls).find(p => PATHS[p].tree === k)]?.role;
  const def = nc.find(k => role(k) === 'Tank' || role(k) === 'Güçlendirici') || nc[1];
  return key === def ? 'savunma' : 'saldiri';
}

// Her dalın puanı, kilidi ve eylemleri kayıtlı uzmanlığa aittir. Küçük ekranda düğümler kaydırılır.
function treeCol(t, ctx) {
  const list = treeSkills(t.key), pts = ctx.own ? ctx.h.tree[t.key] || 0 : 0;
  const path = pathsOf(ctx.cls).find(k => PATHS[k].tree === t.key);
  const locked = ctx.own && !ctx.trees.includes(t.key);
  const lit = i => ctx.own && ctx.open.includes(list[i].id);
  const note = locked ? (path ? `Yalnız ${esc(PATHS[path].role)} uzmanlığında` : `${PATH.level}. seviyede`) : '';
  const wide = skillMap(list,3,lit), narrow = skillMap(list,2,lit);
  const buttons = list.map((skill,i) => {
    const [x,y] = wide.coordinates[i], [u,v] = narrow.coordinates[i];
    return `<button class="talent-node${lit(i) ? ' learned' : ''}${ctx.own && ctx.h.act.includes(skill.id) ? ' slotted' : ''}"
      data-a="ytSel" data-id="${skill.id}" aria-pressed="${skill.id === YV.sel}" aria-label="${esc(skill.name)}, ${skill.req} puan${ctx.own && ctx.h.act.includes(skill.id) ? ', düzende' : ''}" title="${esc(skill.name)}"
      style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%">${ico(skill)}<em>${skill.req}</em></button>`;
  }).join('');
  return `<section class="talent-tree" data-tree="${t.key}" data-school="${panoOf(ctx.cls,t.key)}">
    <div class="talent-name" style="--progress:${100 * pts / TREE_MAX}%"><b>${esc(t.name)}</b>${ctx.own ? `<span>${pts} / ${TREE_MAX}</span>` : ''}</div>
    <div class="talent-scroll"><div class="talent-graph" style="--rows:${wide.rows};--narrow:${narrow.rows}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${wide.edges}</svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${narrow.edges}</svg>${buttons}
    </div></div>
    ${note ? `<div class="talent-lock">${ri('lock')}${note}</div>` : ''}
  </section>`;
}

function detail(ctx) {
  const S2 = SKILLS[YV.sel];
  if (!S2) return '<div class="talent-detail"><p class="mut">Bir yeteneğe dokun: bilgisi burada açılır.</p></div>';
  const on = ctx.own && ctx.open.includes(S2.id), inL = ctx.own && ctx.h.act.includes(S2.id), T = S2.tree ? treeOf(ctx.cls).find(t => t.key === S2.tree) : null;
  const pts = ctx.own && S2.tree ? (ctx.h.tree[S2.tree] || 0) : 0, mp = S2.type === 'active' ? mpCost(mpBase(S2), S.lvl) : 0;
  const need = S2.tree ? `${T ? esc(T.name) + ' ağacına' : 'Ağaca'} ${S2.req} puan${ctx.own ? ` (şu an ${pts})` : ''}` : S2.lvl ? `${S2.lvl}. seviye` : S2.mreq != null ? 'Kullanım dışı' : '—';
  const rows = [['Tür', S2.type === 'passive' ? 'Pasif' : S2.type === 'basic' ? 'Temel saldırı' : 'Aktif'], ...(S2.target && S2.type !== 'passive' ? [['Hedef', TGT[S2.target] || S2.target]] : []), ...(mp ? [['Mana Bedeli', mp]] : []), ...(S2.cd ? [['Bekleme Süresi', `${S2.cd} tur`]] : []), ['Açılış', need]];
  const btn = !ctx.own ? `<p class="mut talent-prev">${esc(CLASSES[ctx.cls].name)} · Önizleme</p>`
    : S2.type === 'passive' ? `<p class="mut">${on ? 'Açık pasifler her zaman etkindir; düzene alınmaz.' : 'Açılınca kendiliğinden etkin olur.'}</p>`
    : on ? `<button class="talent-btn ${inL ? '' : 'go'}" data-a="skill" data-id="${S2.id}">${inL ? 'Düzenden çıkar' : 'Savaş düzenine ekle'}</button>` : `<div class="talent-req">${ri('lock')} Kilitli · ${need}</div>`;
  // B3 Tur 16 (yalnız yerleşim): ağaca puan düğmeleri (+1/+5) seçili yeteneğin ağacı açıksa onun, değilse uzmanlık ağacının satırında
  const pt = ctx.own ? (S2.tree && ctx.trees.includes(S2.tree) ? S2.tree : ctx.trees[ctx.trees.length - 1]) : null, PT = pt ? treeOf(ctx.cls).find(t => t.key === pt) : null;
  const ptp = pt ? (ctx.h.tree[pt] || 0) : 0, ptCan = pt && ctx.free > 0 && ptp < TREE_MAX, pbd = n => `<button data-a="tp" data-t="${pt}" data-n="${n}" ${ptCan && ctx.free >= n ? '' : 'disabled'}>+${n}</button>`;
  const ptRow = PT ? `<div class="talent-pv"><span><b>${esc(PT.name)}</b><small>${ptp}/${TREE_MAX}</small></span>${pbd(1)}${pbd(5)}</div>` : '';
  return `<div class="talent-detail" data-skill="${S2.id}">
    <div class="talent-reading" tabindex="0" role="region" aria-label="Yetenek detayı">
    <h4>Yetenek detayı</h4><div class="talent-focus">${ico(S2)}<div><b>${esc(S2.name)}</b><small>${on ? (inL ? 'Düzende' : 'Açık') : ctx.own ? 'Kilitli' : ''}</small></div></div>
    <div class="talent-kv">${rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div><p class="talent-desc">${esc(describe(S2))}</p></div>
    <div class="talent-actions">${btn}${ptRow}</div></div>`;
}

function talentContext(hid) {
  const myCls = clsOf(S, hid), cls = YV.cls && CLASSES[YV.cls] ? YV.cls : myCls, own = cls === myCls, h = S.heroes[hid];
  const ctx = { cls, own, h, open: own ? unlockedSkills(S, hid) : [], free: own ? skillPointsFree(S, hid) : 0, trees: own ? specTrees(cls, S.lvl >= PATH.level ? pathOf(h) : null) : treeOf(cls).map(t => t.key) };
  return { myCls, ...ctx };
}

export function ytView(hid) {
  const ctx = talentContext(hid);
  const {myCls,cls,own,h} = ctx;
  if (!SKILLS[YV.sel] || (SKILLS[YV.sel].cls && SKILLS[YV.sel].cls !== cls)) YV.sel = (own && h.act[0]) || treeSkills(treeOf(cls)[0].key)[0]?.id || null;
  const classes = Object.keys(CLASSES).map(k => `<button data-a="ytCls" data-id="${k}" aria-pressed="${k === cls}"><b>${esc(CLASSES[k].name)}</b><span>${k === myCls ? `Sv. ${S.lvl}` : 'Önizleme'}</span></button>`).join('');
  const basics = classSkills(cls).filter(s => s.lvl && !s.hidden).map(s => `<button class="talent-base${own && ctx.open.includes(s.id) ? ' learned' : ''}" data-a="ytSel" data-id="${s.id}" aria-label="${esc(s.name)}" aria-pressed="${s.id === YV.sel}" title="${esc(s.name)} · Sv. ${s.lvl}">${ico(s)}<em>${s.lvl}</em></button>`).join('');
  const slot = id => { const s = SKILLS[id]; return `<span data-skill="${s?.id || ''}" aria-current="${!!s && s.id === YV.sel}" class="talent-ls ${s ? '' : 'nil'}" title="${s ? esc(s.name) : 'Boş'}">${s ? ico(s) : ''}</span>`; };
  const bar = own ? `<div class="talent-bar"><span class="talent-pts">${ri('star')}Yetenek Puanı: <b class="${ctx.free ? 'on' : ''}">${ctx.free}</b></span>
      <span class="talent-load"><small>Savaş düzeni</small>${slot(BASIC[cls])}${Array.from({ length: LOADOUT_ACTIVES }, (_, i) => slot(h.act[i])).join('')}</span>
      <button class="talent-bb ${h.mact ? '' : 'on'}" data-a="ytAuto" data-hid="${hid}" title="${h.mact ? 'Düzeni önerilene göre kur; yeni yetenekler açıldıkça kendiliğinden yenilenir' : 'Düzen kendiliğinden yenileniyor; bir yeteneği elle eklersen ya da çıkarırsan durur'}">${ri('buff')}${h.mact ? 'Önerilen düzen' : 'Otomatik düzen'}</button><button class="talent-bb" data-a="skv" data-id="path">${ri('star')}Uzmanlık yolu</button><button class="talent-bb" data-a="skillReset">${ri('list')}Sıfırla</button></div>`
    : `<div class="talent-bar"><span class="mut">Önizleme</span><button class="talent-bb" data-a="ytCls" data-id="${myCls}">${esc(CLASSES[myCls].name)}</button></div>`;
  // Oyun testi (20 Kas): ortak ağaca (iz/buz/öfke/şifa) önce puan veren uzmanlık, uzmanlık ağacının vuran yetenekleri gelene dek zayıf kalır
  const [ct, st] = own && ctx.trees.length > 1 ? ctx.trees : [], weakSpec = st && (h.tree[st] || 0) < Math.min(TREE_MAX, (h.tree[ct] || 0)) && (h.tree[st] || 0) < 40;
  const note = own && S.lvl < SKILL_POINTS_FROM_LEVEL ? `<div class="talent-note">${ri('lock')} Ağaçlara puan ${SKILL_POINTS_FROM_LEVEL}. seviyede başlar.</div>`
    : weakSpec ? `<div class="talent-note">${ri('star')} Öneri: puanları önce ${esc(TREES[st]?.name || st)} ağacına ver; uzmanlığının vuran yetenekleri orada açılır.</div>` : '';
  return `<div class="talents" data-hid="${esc(hid)}" data-cls="${cls}">
    <div class="talent-tools">${classes}<div class="talent-basics">${basics}</div></div>
    <div class="talent-center">${note}<div class="talent-branches">${treeOf(cls).slice().sort((a,b) => {
      const order = ['savunma','saldiri','savas-ruhu'];
      return order.indexOf(panoOf(cls,a.key)) - order.indexOf(panoOf(cls,b.key));
    }).map(t => treeCol(t,ctx)).join('')}</div>${bar}</div>
    ${detail(ctx)}
  </div>`;
}
ACT.ytAuto = async d => { const r = await doAct('loadout.auto', { hero: d.hid }); if (r) toast('Savaş düzeni önerilene göre kuruldu.'); };
// Düğümleri yerinde tut. Bir ayrıntı seçimi kaydırmayı ve odağı değiştirmemeli.
ACT.ytSel = (d, button) => {
  const root = button.closest('.talents'), hid = root?.dataset.hid;
  if (!S.heroes[hid] || !SKILLS[d.id] || d.id === YV.sel) return;
  const ctx = talentContext(hid);
  if (ctx.cls !== root.dataset.cls) return redraw();
  YV.sel = d.id;
  root.querySelector('[data-a="ytSel"][aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-pressed', 'true');
  for (const slot of root.querySelectorAll('.talent-ls')) slot.setAttribute('aria-current', String(slot.dataset.skill === d.id));
  root.querySelector('.talent-detail').outerHTML = detail(ctx);
};
ACT.ytCls = (d, button) => {
  if (!Object.hasOwn(CLASSES, d.id) || button?.getAttribute('aria-pressed') === 'true') return;
  const keyboard = button?.matches(':focus-visible');
  YV.cls = d.id;
  YV.sel = null;
  redraw();
  const selected = document.querySelector('.talent-tools > button[aria-pressed=true]');
  if (keyboard) selected?.focus({ preventScroll:true });
  selected?.scrollIntoView({ block:'nearest', inline:'nearest' });
};
