// Yetenek ağacı ekranı (19 Kas gece, kullanıcının referansı). Veri ve kurallar değişmez: her sınıfın üç ağacı
// (content.js TREES; Savaşçı Hücum/Siper/Öfke, Suikastçı Hançer/Yay/İz, Şifacı Şifa/Rün Mührü/Kara Rün, Büyücü Ateş/Buz/Yıldırım),
// ağaca verilen puan yeteneği açar (skills.js req). Düğümler açılış puanına göre sıralı ve birbirine bağlı (yılan dizilimi).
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
const COLS = 3;
const TGT = { enemy: 'Tek düşman', enemies: 'Bütün düşmanlar', self: 'Kendisi', ally: 'Tek müttefik', allies: 'Bütün müttefikler', random: 'Rastgele düşmanlar' };
const ico = S2 => `<span class="talent-icon ${S2.type === 'passive' ? 'pas' : ''}">${skillIcon(S2.id) || svg(S2.type === 'passive' ? 'passive' : S2.anim)}</span>`;

// Düğüm konumu (B3 Tur 12): COLS dallı ağaç dizilimi. Açılış puanına göre sıralı düğümler satır satır soldan sağa dizilir; her sütun
// kökten inen bir daldır (üstteki düğüm alttakinin ön koşulu: aynı sütunda puan aşağı doğru artar). Yarım kalan son satır ortalanır ve
// üstündeki komşu dallardan birleşen çizgilerle bağlanır (referanstaki çatallanan/birleşen ağaç). Yüzde olarak.
function pos(i, n, cols = COLS) {
  const rows = Math.ceil(n / cols), r = Math.floor(i / cols), c = i % cols, k = r === rows - 1 ? n - r * cols : cols;
  return [k < cols ? (c + 1) * 100 / (k + 1) : (c + 0.5) * 100 / cols, (r + 0.5) * 100 / rows];
}
// Dallar: kökten (üst orta) çatal → ilk satır (B3 Tur 13: çatal haritanın üst kenarında, düğüm yuvalarının üstünde görünür); sonra her düğüm üstündeki dal(lar)dan beslenir. Çizgi, hedef düğüm açıksa parlar.
function edges(P, n, cols, lit) {
  const L = (a, b, c, d, on) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="${on ? 'lit' : ''}"/>`, out = [];
  const top = P.slice(0, Math.min(cols, n)), y0 = 0, any = top.some((_, i) => lit(i));
  out.push(L(50, 0, 50, y0, any)); if (top.length > 1) out.push(L(top[0][0], y0, top[top.length - 1][0], y0, any));
  top.forEach((q, i) => out.push(L(q[0], y0, q[0], q[1], lit(i))));
  for (let i = cols; i < n; i++) {
    const r = Math.floor(i / cols), par = P.slice((r - 1) * cols, r * cols), k = Math.min(cols, n - r * cols), lim = (k === 1 ? 1.1 : k < cols ? 0.6 : 0.01) * 100 / cols;
    par.forEach(q => { if (Math.abs(q[0] - P[i][0]) <= lim) out.push(L(q[0], q[1], P[i][0], P[i][1], lit(i))); });
  }
  return out.join('');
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
  function graph(cols) {
    const coordinates = list.map((_,i) => pos(i,list.length,cols));
    return { coordinates, edges:edges(coordinates,list.length,cols,lit), rows:Math.ceil(list.length/cols) };
  }
  const wide = graph(3), narrow = graph(2);
  const buttons = list.map((skill,i) => {
    const [x,y] = wide.coordinates[i], [u,v] = narrow.coordinates[i];
    return `<button class="talent-node${lit(i) ? ' learned' : ''}${ctx.own && ctx.h.act.includes(skill.id) ? ' slotted' : ''}"
      data-a="ytSel" data-id="${skill.id}" aria-pressed="${skill.id === YV.sel}" aria-label="${esc(skill.name)}" title="${esc(skill.name)}"
      style="--x:${x}%;--y:${y}%;--u:${u}%;--v:${v}%">${ico(skill)}<em>${skill.req}</em></button>`;
  }).join('');
  return `<section class="talent-tree" data-tree="${t.key}" data-school="${panoOf(ctx.cls,t.key)}">
    <div class="talent-name"><b>${esc(t.name)}</b>${ctx.own ? `<span>${pts} / ${TREE_MAX}</span>` : ''}</div>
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
  const btn = !ctx.own ? '<p class="mut talent-prev">Önizleme: bu sınıfın yetenekleri.</p>'
    : S2.type === 'passive' ? `<p class="mut">${on ? 'Açık pasifler her zaman etkindir; düzene alınmaz.' : 'Açılınca kendiliğinden etkin olur.'}</p>`
    : on ? `<button class="talent-btn ${inL ? '' : 'go'}" data-a="skill" data-id="${S2.id}">${inL ? 'Düzenden çıkar' : 'Savaş düzenine ekle'}</button>` : `<div class="talent-req">${ri('lock')} Kilitli · ${need}</div>`;
  // B3 Tur 16 (yalnız yerleşim): ağaca puan düğmeleri (+1/+5) seçili yeteneğin ağacı açıksa onun, değilse uzmanlık ağacının satırında
  const pt = ctx.own ? (S2.tree && ctx.trees.includes(S2.tree) ? S2.tree : ctx.trees[ctx.trees.length - 1]) : null, PT = pt ? treeOf(ctx.cls).find(t => t.key === pt) : null;
  const ptp = pt ? (ctx.h.tree[pt] || 0) : 0, ptCan = pt && ctx.free > 0 && ptp < TREE_MAX, pbd = n => `<button data-a="tp" data-t="${pt}" data-n="${n}" ${ptCan && ctx.free >= n ? '' : 'disabled'}>+${n}</button>`;
  const ptRow = PT ? `<div class="talent-pv"><span><b>${esc(PT.name)}</b><small>${ptp}/${TREE_MAX}</small></span>${pbd(1)}${pbd(5)}</div>` : '';
  return `<div class="talent-detail" data-skill="${S2.id}"><div class="talent-focus">${ico(S2)}<div><b>${esc(S2.name)}</b><small>${on ? (inL ? 'Düzende' : 'Açık') : ctx.own ? 'Kilitli' : ''}</small></div></div>
    <p class="talent-desc">${esc(describe(S2))}</p><h5>Bilgiler</h5><div class="talent-kv">${rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${btn}${ptRow}</div>`;
}

export function ytView(hid) {
  const myCls = clsOf(S, hid), cls = YV.cls && CLASSES[YV.cls] ? YV.cls : myCls, own = cls === myCls, h = S.heroes[hid];
  const ctx = { cls, own, h, open: own ? unlockedSkills(S, hid) : [], free: own ? skillPointsFree(S, hid) : 0, trees: own ? specTrees(cls, S.lvl >= PATH.level ? pathOf(h) : null) : treeOf(cls).map(t => t.key) };
  if (!SKILLS[YV.sel] || (SKILLS[YV.sel].cls && SKILLS[YV.sel].cls !== cls)) YV.sel = (own && h.act[0]) || treeSkills(treeOf(cls)[0].key)[0]?.id || null;
  const classes = Object.keys(CLASSES).map(k => `<button data-a="ytCls" data-id="${k}" aria-pressed="${k === cls}"><b>${esc(CLASSES[k].name)}</b><span>${k === myCls ? `Sv. ${S.lvl}` : 'Önizleme'}</span></button>`).join('');
  const basics = classSkills(cls).filter(s => s.lvl && !s.hidden).map(s => `<button class="talent-base${own && ctx.open.includes(s.id) ? ' learned' : ''}" data-a="ytSel" data-id="${s.id}" aria-label="${esc(s.name)}" aria-pressed="${s.id === YV.sel}" title="${esc(s.name)} · Sv. ${s.lvl}">${ico(s)}<em>${s.lvl}</em></button>`).join('');
  const slot = id => { const s = SKILLS[id]; return `<span class="talent-ls ${s ? '' : 'nil'}" title="${s ? esc(s.name) : 'Boş'}">${s ? ico(s) : ''}</span>`; };
  const bar = own ? `<div class="talent-bar"><span class="talent-pts">${ri('star')}Yetenek Puanı: <b class="${ctx.free ? 'on' : ''}">${ctx.free}</b></span>
      <span class="talent-load"><small>Savaş düzeni</small>${slot(BASIC[cls])}${Array.from({ length: LOADOUT_ACTIVES }, (_, i) => slot(h.act[i])).join('')}</span>
      <button class="talent-bb ${h.mact ? '' : 'on'}" data-a="ytAuto" data-hid="${hid}" title="${h.mact ? 'Düzeni önerilene göre kur; yeni yetenekler açıldıkça kendiliğinden yenilenir' : 'Düzen kendiliğinden yenileniyor; bir yeteneği elle eklersen ya da çıkarırsan durur'}">${ri('buff')}${h.mact ? 'Önerilen düzen' : 'Otomatik düzen'}</button><button class="talent-bb" data-a="skv" data-id="path">${ri('star')}Uzmanlık yolu</button><button class="talent-bb" data-a="skillReset">${ri('list')}Sıfırla</button></div>`
    : `<div class="talent-bar"><span class="mut">Önizleme</span><button class="talent-bb" data-a="ytCls" data-id="${myCls}">${esc(CLASSES[myCls].name)}</button></div>`;
  // Oyun testi (20 Kas): ortak ağaca (iz/buz/öfke/şifa) önce puan veren uzmanlık, uzmanlık ağacının vuran yetenekleri gelene dek zayıf kalır
  const [ct, st] = own && ctx.trees.length > 1 ? ctx.trees : [], weakSpec = st && (h.tree[st] || 0) < Math.min(TREE_MAX, (h.tree[ct] || 0)) && (h.tree[st] || 0) < 40;
  const note = own && S.lvl < SKILL_POINTS_FROM_LEVEL ? `<div class="talent-note">${ri('lock')} Ağaçlara puan ${SKILL_POINTS_FROM_LEVEL}. seviyede başlar.</div>`
    : weakSpec ? `<div class="talent-note">${ri('star')} Öneri: puanları önce ${esc(TREES[st]?.name || st)} ağacına ver; uzmanlığının vuran yetenekleri orada açılır.</div>` : '';
  return `<div class="talents" data-cls="${cls}">
    <div class="talent-tools">${classes}<div class="talent-basics">${basics}</div></div>
    <div class="talent-center">${note}<div class="talent-branches">${treeOf(cls).map(t => treeCol(t,ctx)).join('')}</div>${bar}</div>
    ${detail(ctx)}
  </div>`;
}
ACT.ytAuto = async d => { const r = await doAct('loadout.auto', { hero: d.hid }); if (r) toast('Savaş düzeni önerilene göre kuruldu.'); };
ACT.ytSel = d => {
  const root = document.querySelector('.talents');
  if (!root) return;
  const scroll = ['.talent-scroll','.talent-tools','.talent-branches','.talent-basics','.talent-bar'];
  const saved = scroll.map(q => [...root.querySelectorAll(q)].map(el => [el.scrollLeft,el.scrollTop]));
  YV.sel = d.id;
  redraw();
  scroll.forEach((q,i) => document.querySelectorAll('.talents '+q).forEach((el,j) => {
    if (saved[i][j]) el.scrollTo(...saved[i][j]);
  }));
};
ACT.ytCls = d => { YV.cls = d.id; YV.sel = null; redraw(); };
