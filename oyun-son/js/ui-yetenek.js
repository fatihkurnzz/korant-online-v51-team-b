// Yetenek ağacı ekranı (19 Kas gece, kullanıcının referansı). Veri ve kurallar değişmez: her sınıfın üç ağacı
// (content.js TREES; Savaşçı Hücum/Siper/Öfke, Suikastçı Hançer/Yay/İz, Şifacı Şifa/Rün Mührü/Kara Rün, Büyücü Ateş/Buz/Yıldırım),
// ağaca verilen puan yeteneği açar (skills.js req). Düğümler açılış puanına göre sıralı ve birbirine bağlı (yılan dizilimi).
// Puan yalnız uzmanlık ağacına ve ortak ağaca verilir (paths.js specTrees); öbür uzmanlığın ağacı kilitli görünür.
// Solda dört sınıf: kendi sınıfın düzenlenir, öbürleri yalnız önizlenir. Sağda seçili yeteneğin bilgisi.
import { S } from './api.js';
import { t as i18nT } from './i18n.js';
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
const COLS = 3, CLS_ICON = { warrior: 'atk', rogue: 'crit', priest: 'hp', mage: 'mag' };
const TGT = { enemy: 'Tek düşman', enemies: 'Bütün düşmanlar', self: 'Kendisi', ally: 'Tek müttefik', allies: 'Bütün müttefikler', random: 'Rastgele düşmanlar' };
const ico = S2 => `<span class="yt-ic ${S2.type === 'passive' ? 'pas' : ''}">${skillIcon(S2.id) || svg(S2.type === 'passive' ? 'passive' : S2.anim)}</span>`;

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

function treeCol(t, ctx) {
  const list = treeSkills(t.key), rows = Math.ceil(list.length / COLS), pts = ctx.own ? (ctx.h.tree[t.key] || 0) : 0;
  const ok = ctx.trees.includes(t.key), own = pathsOf(ctx.cls).find(k => PATHS[k].tree === t.key);
  // B3: dar ekranda (css/b3-g4.css) ağaç iki sütunlu yılan dizilimine geçer → üç ağaç yan yana sığar; iki konum takımı da yazılır (--l2/--t2, .yt-l2)
  const rows2 = Math.ceil(list.length / 2), P = list.map((_, i) => pos(i, list.length)), P2 = list.map((_, i) => pos(i, list.length, 2));
  const lit = i => ctx.own && ctx.open.includes(list[i].id), lines = edges(P, list.length, COLS, lit), lines2 = edges(P2, list.length, 2, lit);
  const nodes = list.map((s2, i) => {
    const on = ctx.own && ctx.open.includes(s2.id), inL = ctx.own && ctx.h.act.includes(s2.id);
    return `<button class="yt-n ${on ? 'on' : 'lock'} ${inL ? 'eq' : ''} ${YV.sel === s2.id ? 'sel' : ''} ${s2.type === 'passive' ? 'pas' : ''}" style="left:${P[i][0]}%;top:${P[i][1]}%;--l2:${P2[i][0]}%;--t2:${P2[i][1]}%" data-a="ytSel" data-id="${s2.id}" title="${esc(s2.name)}">${ico(s2)}${on ? '' : `<i class="yt-lk">${svg('lock')}</i>`}<em>${s2.req}</em></button>`;
  }).join('');
  const can = ctx.own && ok && ctx.free > 0 && pts < TREE_MAX;
  const head = `<div class="yt-th"><span class="yt-ti">${skillIcon(list[0]?.id) || ri('skills')}</span><b>${esc(t.name)}</b><small>${ctx.own ? `${pts}/${TREE_MAX}` : ''}</small>${ctx.own ? `<i class="yt-pr" aria-hidden="true" style="--p:${Math.round(100 * pts / TREE_MAX)}%"></i>` : ''}</div>`; // B3 Tur 16: ilerleme çubuğu (yalnız görünüm)
  const lock = !ok && ctx.own ? `<div class="yt-shut">${ri('lock')}<span>${own ? `Yalnız ${esc(PATHS[own].role)} uzmanlığında` : `${PATH.level}. seviyede`}</span></div>` : '';
  // B3 tur 5: kilitli ağaçta puan eklenemez (+1/+5 her zaman pasifti) → alt şeritte pasif düğmeler yerine kilit açıklaması durur;
  // harita kilit şeridi için aşağı itilmez, üç ağaç aynı sayıda düğüm satırı gösterir (667'de yarım/eksik sütun yok).
  const more = '<i class="yt-more" aria-hidden="true"><b></b></i>', pb = n => `<button data-a="tp" data-t="${t.key}" data-n="${n}" ${can && ctx.free >= n ? '' : 'disabled'}>+${n}</button>`;
  // B3 Tur 16: +1/+5 düğmeleri seçili yetenek paneline taşındı (detail → ptRow); açık ağacın alt şeridinde yalnız kaydırma ipucu kalır
  const add = !ctx.own ? more : lock ? `<div class="yt-add yt-add-lk">${lock}${more}</div>` : `<div class="yt-add yt-add-pl">${more}</div>`;
  return `<div class="yt-tree ${ok || !ctx.own ? '' : 'shut'}" data-t="${t.key}" data-v="${panoOf(ctx.cls, t.key)}">${head}<div class="yt-map" style="--rows:${rows};--rows2:${rows2}"><i class="yt-kok" aria-hidden="true"></i><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg><svg class="yt-l2" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines2}</svg>${nodes}</div>${add}</div>`;
}
// B3 Tur 12/17: sütunun altında görünmeyen düğüm kaldıkça "▾ N daha" ipucu (gizli .yt-add-pl'nin 0-rect sıçramasını engeller)
function ytMore(root = document) {
  for (const t of root.querySelectorAll('.yt-tree')) {
    const m = t.querySelector('.yt-more'), tr = t.getBoundingClientRect(); if (!m || !tr.height) continue;
    const add = t.querySelector('.yt-add'), isPl = add?.classList.contains('yt-add-pl'), ar = add?.getBoundingClientRect();
    const nodes = [...t.querySelectorAll('.yt-n')];
    let lim = (add && !isPl && ar?.height > 0 ? ar.top : tr.bottom) + 2;
    let n = nodes.filter(b => b.getBoundingClientRect().bottom > lim).length;
    m.classList.toggle('on', n > 0);
    if (n > 0 && isPl && add) {
      const ar2 = add.getBoundingClientRect();
      if (ar2.height > 0 && ar2.top > tr.top) {
        n = nodes.filter(b => b.getBoundingClientRect().bottom > ar2.top + 2).length;
        m.classList.toggle('on', n > 0);
      }
    }
    m.firstChild.textContent = i18nT('{0} daha', { 0: n });
  }
}
if (typeof document !== 'undefined' && !globalThis.__ytMore) { globalThis.__ytMore = 1; document.addEventListener('scroll', e => { const t = e.target?.closest?.('.yt-tree'); if (t) ytMore(t.parentElement); }, true); addEventListener('resize', () => ytMore()); document.fonts?.ready?.then?.(() => ytMore()); }

function detail(ctx) {
  const S2 = SKILLS[YV.sel];
  if (!S2) return '<div class="yt-det"><p class="mut">Bir yeteneğe dokun: bilgisi burada açılır.</p></div>';
  const on = ctx.own && ctx.open.includes(S2.id), inL = ctx.own && ctx.h.act.includes(S2.id), T = S2.tree ? treeOf(ctx.cls).find(t => t.key === S2.tree) : null;
  const pts = ctx.own && S2.tree ? (ctx.h.tree[S2.tree] || 0) : 0, mp = S2.type === 'active' ? mpCost(mpBase(S2), S.lvl) : 0;
  const need = S2.tree ? `${T ? esc(T.name) + ' ağacına' : 'Ağaca'} ${S2.req} puan${ctx.own ? ` (şu an ${pts})` : ''}` : S2.lvl ? `${S2.lvl}. seviye` : S2.mreq != null ? 'Kullanım dışı' : '—';
  const rows = [['Tür', S2.type === 'passive' ? 'Pasif' : S2.type === 'basic' ? 'Temel saldırı' : 'Aktif'], ...(S2.target && S2.type !== 'passive' ? [['Hedef', TGT[S2.target] || S2.target]] : []), ...(mp ? [['Mana Bedeli', mp]] : []), ...(S2.cd ? [['Bekleme Süresi', `${S2.cd} tur`]] : []), ['Açılış', need]];
  const btn = !ctx.own ? '<p class="mut yt-prev">Önizleme: bu sınıfın yetenekleri.</p>'
    : S2.type === 'passive' ? `<p class="mut">${on ? 'Açık pasifler her zaman etkindir; düzene alınmaz.' : 'Açılınca kendiliğinden etkin olur.'}</p>`
    : on ? `<button class="yt-btn ${inL ? '' : 'go'}" data-a="skill" data-id="${S2.id}">${inL ? 'Düzenden çıkar' : 'Savaş düzenine ekle'}</button>` : `<div class="yt-req">${ri('lock')} Kilitli · ${need}</div>`;
  // B3 Tur 16 (yalnız yerleşim): ağaca puan düğmeleri (+1/+5) seçili yeteneğin ağacı açıksa onun, değilse uzmanlık ağacının satırında
  const pt = ctx.own ? (S2.tree && ctx.trees.includes(S2.tree) ? S2.tree : ctx.trees[ctx.trees.length - 1]) : null, PT = pt ? treeOf(ctx.cls).find(t => t.key === pt) : null;
  const ptp = pt ? (ctx.h.tree[pt] || 0) : 0, ptCan = pt && ctx.free > 0 && ptp < TREE_MAX, pbd = n => `<button data-a="tp" data-t="${pt}" data-n="${n}" ${ptCan && ctx.free >= n ? '' : 'disabled'}>+${n}</button>`;
  const ptRow = PT ? `<div class="yt-pv"><span><b>${esc(PT.name)}</b><small>${ptp}/${TREE_MAX}</small></span>${pbd(1)}${pbd(5)}</div>` : '';
  return `<div class="yt-det"><div class="yt-dh">${ico(S2)}<div><b>${esc(S2.name)}</b><small>${on ? (inL ? 'Düzende' : 'Açık') : ctx.own ? 'Kilitli' : ''}</small></div></div>
    <p class="yt-desc">${esc(describe(S2))}</p><h5>Bilgiler</h5><div class="yt-kv">${rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${btn}${ptRow}</div>`;
}

export function ytView(hid) {
  const myCls = clsOf(S, hid), cls = YV.cls && CLASSES[YV.cls] ? YV.cls : myCls, own = cls === myCls, h = S.heroes[hid];
  const ctx = { cls, own, h, open: own ? unlockedSkills(S, hid) : [], free: own ? skillPointsFree(S, hid) : 0, trees: own ? specTrees(cls, S.lvl >= PATH.level ? pathOf(h) : null) : treeOf(cls).map(t => t.key) };
  if (!SKILLS[YV.sel] || (SKILLS[YV.sel].cls && SKILLS[YV.sel].cls !== cls)) YV.sel = (own && h.act[0]) || treeSkills(treeOf(cls)[0].key)[0]?.id || null;
  const left = `<div class="yt-left">${Object.keys(CLASSES).map(k => `<button class="yt-cls ${k === cls ? 'on' : ''}" data-a="ytCls" data-id="${k}"><span>${ri(CLS_ICON[k] || 'atk')}</span><b>${esc(CLASSES[k].name)}<small>${k === myCls ? `Sv. ${S.lvl}` : 'Önizleme'}</small></b></button>`).join('')}
    <h5>Temel yetenekler</h5><div class="yt-base">${classSkills(cls).filter(s => s.lvl && !s.hidden).map(s => { const on = own && ctx.open.includes(s.id); return `<button class="yt-b ${on ? 'on' : 'lock'} ${YV.sel === s.id ? 'sel' : ''}" data-a="ytSel" data-id="${s.id}" title="${esc(s.name)} · Sv. ${s.lvl}">${ico(s)}<em>${s.lvl}</em></button>`; }).join('')}</div></div>`;
  const slot = id => { const s = SKILLS[id]; return `<span class="yt-ls ${s ? '' : 'nil'}" title="${s ? esc(s.name) : 'Boş'}">${s ? ico(s) : ''}</span>`; };
  const bar = own ? `<div class="yt-bar"><span class="yt-pts">${ri('star')}Yetenek Puanı: <b class="${ctx.free ? 'on' : ''}">${ctx.free}</b></span>
      <span class="yt-load"><small>Savaş düzeni</small>${slot(BASIC[cls])}${Array.from({ length: LOADOUT_ACTIVES }, (_, i) => slot(h.act[i])).join('')}</span>
      <button class="yt-bb ${h.mact ? '' : 'on'}" data-a="ytAuto" data-hid="${hid}" title="${h.mact ? 'Düzeni önerilene göre kur; yeni yetenekler açıldıkça kendiliğinden yenilenir' : 'Düzen kendiliğinden yenileniyor; bir yeteneği elle eklersen ya da çıkarırsan durur'}">${ri('buff')}${h.mact ? 'Önerilen düzen' : 'Otomatik düzen'}</button><button class="yt-bb" data-a="skv" data-id="path">${ri('star')}Uzmanlık yolu</button><button class="yt-bb" data-a="skillReset">${ri('list')}Sıfırla</button></div>`
    : `<div class="yt-bar"><span class="mut">Önizleme · kendi sınıfına dönmek için soldan ${esc(CLASSES[myCls].name)}'yı seç.</span></div>`;
  // Oyun testi (20 Kas): ortak ağaca (iz/buz/öfke/şifa) önce puan veren uzmanlık, uzmanlık ağacının vuran yetenekleri gelene dek zayıf kalır
  const [ct, st] = own && ctx.trees.length > 1 ? ctx.trees : [], weakSpec = st && (h.tree[st] || 0) < Math.min(TREE_MAX, (h.tree[ct] || 0)) && (h.tree[st] || 0) < 40;
  const note = own && S.lvl < SKILL_POINTS_FROM_LEVEL ? `<div class="yt-note">${ri('lock')} Ağaçlara puan ${SKILL_POINTS_FROM_LEVEL}. seviyede başlar.</div>`
    : weakSpec ? `<div class="yt-note">${ri('star')} Öneri: puanları önce ${esc(TREES[st]?.name || st)} ağacına ver; uzmanlığının vuran yetenekleri orada açılır.</div>` : '';
  requestAnimationFrame(() => requestAnimationFrame(() => ytMore()));
  return `<div class="yt">${left}<div class="yt-mid">${note}<div class="yt-trees">${treeOf(cls).map(t => treeCol(t, ctx)).join('')}</div>${bar}</div>${detail(ctx)}</div>`;
}
ACT.ytAuto = async d => { const r = await doAct('loadout.auto', { hero: d.hid }); if (r) toast('Savaş düzeni önerilene göre kuruldu.'); };
ACT.ytSel = d => { YV.sel = d.id; redraw(); };
ACT.ytCls = d => { YV.cls = d.id; YV.sel = null; redraw(); };
