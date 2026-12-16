// "sinif" paketi: uzmanlık yolları (Parti → kahraman → Yetenek → Uzmanlık yolu). Yol seçilmemişse iki yolun yan yana
// karşılaştırması, seçilmişse yolun ağacı (seviye basamakları, açık / kilitli / düzende durumları), yol değiştirme onayı.
// Kural hesaplanmaz: seviyeler, bedel ve yetenek metinleri shared/paths.js ile shared/skills.js tablolarından okunur
// (sunucu aynı tabloları kullanır); seçim 'path.choose', düzen 'loadout.set' ile sunucuya sorulur.
import { S } from './api.js';
import { ACT, esc, fmt, toast, showModal, closeModal, redraw, run, cur } from './ui-core.js';
import { CLASSES, TREES } from '../shared/content.js';
import { SKILLS, describe, pathSkills } from '../shared/skills.js';
import { PATH, PATHS, pathsOf, pathOf, pathFee, specPoints } from '../shared/paths.js';
import { WEAPON_CLASS } from '../shared/items.js';
import { unlockedSkills, LOADOUT_ACTIVES } from '../shared/hero.js';
import { clsOf, mainId } from '../shared/roster.js';
import { svg, ri } from './icons.js';
import { skillIcon } from './skill-icons.js';
import { kisiUrl } from './sahne.js'; // REV04 uzmanlık rozetleri (rozet:<yol>)

// row: karşılaştırmada seçili basamak (iki yolda da aynı sıradaki yetenek açılır) · change: yolunu değiştirmekte olan kahraman
const YV = { row: 0, change: null };
const TRIAL_STEPS = 3; // Usta Sınavı'nın basamak sayısı (modes.js: trial)
const yico = (S2, cls = '') => `<span class="sico ${S2.type === 'passive' ? 'pas' : ''} ${cls}">${skillIcon(S2.id) || svg(S2.type === 'passive' ? 'passive' : S2.anim)}</span>`;
// Yolun simgesi: eski usta yeteneğinin çizimi (yetenek listelerde yok ama tanımı durur); yoksa yolun ilk yeteneği
const sigil = k => SKILLS[`${k}_m`] || pathSkills(k)[0];
// Astra paketi Alazcı ve Boran Bilgesi dahil düzeltilmiş rozetleri sağlar. Paket hazır olana kadar yetenek simgesi kullanılır.
const yrozet = (k, cls = 'big') => { const u = kisiUrl('rozet:' + k); return u ? `<span class="sico r4r ${cls}"><img src="${u}" alt="" draggable="false"></span>` : yico(sigil(k), cls); };
const kindOf = S2 => (S2.pm ? 'Usta' : S2.type === 'passive' ? 'Pasif' : 'Aktif');
// Yeteneğin açılma koşulu (tablodan): seviye ya da Usta Sınavı
const needOf = (S2, cls) => (S2.pm ? 'Kullanım dışı' : `${(S2.req ?? S2.plv)} uzmanlık puanı`);
// Satır notu: tür ve koşul (usta yeteneğinde koşulun kendisi türü de söyler)
const noteOf = (S2, cls) => (S2.pm ? needOf(S2, cls) : `${kindOf(S2)} · ${needOf(S2, cls)}`);
const feeText = fee => (fee > 0 ? `${fmt(fee)} akçe` : 'bedelsiz');

// Seçilecek yolu olan kahraman (yetenek sekmesinde işaret, Yetenek görünümünün açılış sekmesi)
export const pathPending = hid => S.lvl >= PATH.level && !pathOf(S.heroes[hid]);
// Kilitli yol yeteneğine dokununca gösterilen neden
export function pathLockNote(hid, S2) {
  const h = S.heroes[hid], mine = pathOf(h);
  if (S.lvl < PATH.level) return `Uzmanlık yolu ${PATH.level}. seviyede seçilir.`;
  if (!mine) return 'Önce bir uzmanlık yolu seç.';
  if (S2.path !== mine) return `Bu yetenek ${PATHS[S2.path].name} yolunun. Kahramanın yolu: ${PATHS[mine].name}.`;
  return S2.pm ? 'Bu yetenek artık kullanılmıyor.' : `${TREES[PATHS[mine].tree].name} ağacına ${(S2.req ?? S2.plv)} puan verince açılır (şu an ${specPoints(h)}).`;
}
// Savaş düzenindeki yol pasifi yuvası (ui-party.js düzen satırına ekler)
export function pathSlot(hid) {
  const h = S.heroes[hid], S2 = h.ppas && SKILLS[h.ppas];
  return `<div class="yslot">${S2 ? yico(S2) : `<span class="sico pas" style="opacity:.35">${svg('lock')}</span>`}<span>${S2 ? S2.name : pathOf(h) ? 'Boş yol pasifi' : 'Yol pasifi'}</span></div>`;
}

// ---------- Yol kartı (karşılaştırma) ----------
function card(hid, k, mine, open) {
  const P = PATHS[k], h = S.heroes[hid], list = pathSkills(k), sel = list[YV.row], cls = P.cls;
  const fee = mine ? pathFee(S.lvl, h) : 0;
  const btn = k === mine ? '<span class="paths-chip up">Şu anki yol</span>'
    : !open ? `<span class="paths-chip">${ri('lock')}Sv. ${PATH.level}</span>`
    : `<button class="choice" data-a="pathPick" data-k="${k}">${mine ? `Bu yola geç · ${feeText(fee)}` : 'Bu yolu seç'}</button>`;
  return `<div class="paths-card ${k === mine ? 'mine' : ''}">
    <div class="paths-ch">${yrozet(k)}<div class="paths-text"><b>${P.name}</b><span class="paths-chip">${P.role}</span><br><span class="mut">${P.desc}</span></div></div>
    <div class="paths-uses"><span class="paths-chip yw">${ri('gear')}${WEAPON_CLASS[P.weapon]}</span>${P.uses.map(u => `<span class="paths-chip">${u}</span>`).join('')}</div>
    <div class="paths-rows" data-key="${k}">${list.map((s, i) => `<button class="paths-row ${i === YV.row ? 'on' : ''} ${s.type === 'passive' ? 'pas' : ''}" data-a="pathRow" data-i="${i}" aria-pressed="${i === YV.row}" aria-label="${esc(s.name)}">${yico(s)}<span><b>${s.name}</b><small>${noteOf(s, cls)}</small></span></button>`).join('')}</div>
    <div class="paths-det" aria-live="polite">${sel
      ? `<b>${sel.name}</b> <span class="mut">${noteOf(sel, cls)}</span><br>${describe(sel)}`
      : '<span class="mut paths-empty">Bu yolda eşleşen basamak yok.</span>'}</div>
    <div class="paths-foot">${btn}</div></div>`;
}
function compare(hid) {
  const cls = clsOf(S, hid), h = S.heroes[hid], mine = pathOf(h), open = S.lvl >= PATH.level, fee = mine ? pathFee(S.lvl, h) : 0;
  const head = mine ? `<b>Yol değiştir</b> <span class="mut">Bu değişiklik: <b>${feeText(fee)}</b>. Öbür uzmanlığın ağacına verdiğin puanlar geri döner; eşyaların yerinde kalır.</span>`
    : open ? `<b>Uzmanlık yolunu seç</b> <span class="mut">İlk seçim bedelsizdir; sonradan değiştirilebilir.</span>`
    : `<b>Uzmanlık yolu ${PATH.level}. seviyede seçilir</b> <span class="mut">${CLASSES[cls].name} sınıfının iki yolu aşağıda; şimdiden inceleyebilirsin.</span>`;
  return `<div class="paths-head cmp"><div class="paths-text">${head}<br><span class="mut">Bir basamağa dokun: iki yolun o basamaktaki yeteneği yan yana açılır.</span></div>${mine ? '<button class="change" data-a="pathBack">Vazgeç</button>' : ''}</div>
    <div class="paths-cmp">${pathsOf(cls).map(k => card(hid, k, mine, open)).join('')}</div>`;
}

// ---------- Yol ağacı ----------
function tree(hid, k) {
  const P = PATHS[k], h = S.heroes[hid], cls = P.cls, open = unlockedSkills(S, hid), list = pathSkills(k), fee = pathFee(S.lvl, h);
  const node = S2 => {
    const ok = open.includes(S2.id), on = h.act.includes(S2.id) || h.ppas === S2.id;
    return `<div class="paths-step ${ok ? 'ok' : 'lock'} ${on ? 'on' : ''} ${S2.type === 'passive' ? 'pas' : ''} ${S2.pm ? 'pm' : ''}">
      <button class="paths-node ${ok ? '' : 'lock'} ${on ? 'on' : ''}" data-a="skill" data-id="${S2.id}">${yico(S2)}<span><b>${S2.name}</b>${describe(S2)}</span><small>${on ? 'Düzende' : ok ? 'Açık' : `${ri('lock')} ${needOf(S2, cls)}`}</small></button></div>`;
  };
  const act = list.filter(s => s.type === 'active'), pas = list.filter(s => s.type === 'passive'), nOpen = list.filter(s => open.includes(s.id)).length;
  return `<div class="paths-head">${yrozet(k)}<div class="paths-text"><b>${P.name}</b><span class="paths-chip">${P.role}</span><span class="paths-chip cnt">${nOpen}/${list.length} açık</span><span class="paths-chip">${TREES[P.tree].name} ağacı: ${specPoints(h)} puan</span><br><span class="mut">${P.desc}</span>
      <div class="paths-uses"><span class="paths-chip yw">${ri('gear')}${WEAPON_CLASS[P.weapon]}</span>${P.uses.map(u => `<span class="paths-chip">${u}</span>`).join('')}</div></div>
      <button class="change" data-a="pathChange">Yol değiştir<small>${feeText(fee)}</small></button></div>
    <div class="paths-wrap"><div class="paths-tree"><div class="paths-col"><h4>Aktif yetenekler <span>düzende ${LOADOUT_ACTIVES} aktif yuva</span></h4>${act.map(node).join('')}</div>
      <div class="paths-col"><h4>Pasifler <span>açılınca hep etkin</span></h4>${pas.map(node).join('')}</div></div></div>`;
}

// Yetenek görünümünün "Uzmanlık yolu" bölümü
export function pathPanel(hid) {
  const mine = pathOf(S.heroes[hid]);
  if (YV.hero !== hid) { YV.hero = hid; YV.row = 0; }
  if (YV.change && YV.change !== hid) YV.change = null;
  return mine && YV.change !== hid ? tree(hid, mine) : compare(hid);
}

ACT.pathRow = d => {
  const panel = document.querySelector('.specialization');
  const top = panel?.scrollTop || 0;
  // İki kart aynı basamağı seçer. Klavye odağı yalnızca kaynak kartta kalır.
  const active = document.activeElement;
  const focusKey = panel?.contains(active) && active.matches('.paths-row:focus-visible')
    ? active.closest('.paths-rows')?.dataset.key : null;
  const scroll = [...document.querySelectorAll('.paths-rows')].map(el=>el.scrollLeft);
  YV.row = +d.i || 0;
  redraw();
  document.querySelector('.specialization')?.scrollTo(0,top);
  document.querySelectorAll('.paths-rows').forEach((el,i)=>{
    el.scrollLeft = scroll[i] || 0;
    const selected = el.querySelector('[aria-pressed=true]');
    if (!selected) return;
    if (focusKey === el.dataset.key) selected.focus({ preventScroll: true });
    const left = selected.offsetLeft, right = left + selected.offsetWidth;
    if (el.scrollLeft > left) el.scrollLeft = left;
    else if (right > el.scrollLeft + el.clientWidth) el.scrollLeft = right - el.clientWidth;
  });
};
ACT.pathChange = () => { YV.change = mainId(S); redraw(); };
ACT.pathBack = () => { YV.change = null; redraw(); };
// Seçim / değişiklik onayı: bedel ve sonraki değişikliğin bedeli aynı işlevden (pathFee) gösterilir
ACT.pathPick = d => {
  const hid = mainId(S), h = S.heroes[hid], P = PATHS[d.k], mine = pathOf(h);
  if (!P || P.cls !== clsOf(S, hid) || mine === d.k || S.lvl < PATH.level) return;
  const fee = mine ? pathFee(S.lvl, h) : 0, next = pathFee(S.lvl, { pn: (h.pn || 0) + 1 }), poor = S.akce < fee;
  const name = esc(h.name || CLASSES[P.cls].name);
  showModal(`<h2>${mine ? 'Yol değiştir' : 'Yol seç'}</h2><div class="in ypick">
    <div class="ypk">${mine ? `<span class="ypp">${yrozet(mine)}<b>${PATHS[mine].name}</b></span><i>→</i>` : ''}<span class="ypp to">${yrozet(d.k)}<b>${P.name}</b></span></div>
    <p class="path-role"><b>${P.role}</b> · ${WEAPON_CLASS[P.weapon]}</p><p><b>${name}</b> ${mine ? `${PATHS[mine].name} yolundan ${P.name} yoluna geçecek.` : `${P.name} yoluna girecek.`}</p>
    <div class="kv ykv"><div><small>Bedel</small>${fee > 0 ? `${ri('akce')}${fmt(fee)} akçe` : 'Bedelsiz'}</div><div><small>Akçen</small>${ri('akce')}${fmt(S.akce)}</div><div><small>Sonraki değişiklik</small>${next > 0 ? `${fmt(next)} akçe` : 'Bedelsiz'}</div></div>
    <p class="mut">${mine ? `${PATHS[mine].name} yetenekleri düzenden çıkar ve kapanır, ${PATHS[mine].name} ağacına verdiğin puanlar geri döner; ${P.name} yeteneklerinden seviyesi gelenler açılır.` : 'Yolun yetenekleri seviyeyle açılır.'} Ortak ağacın, nitelik puanların ve eşyaların aynen kalır.</p>
    ${poor ? '<p class="bad">Yeterli akçen yok.</p>' : ''}
    </div><div class="mbtns"><button class="btn green" data-a="pathGo" data-k="${d.k}" ${poor ? 'disabled' : ''}>${mine ? `Yolu değiştir (${feeText(fee)})` : 'Yolu seç'}</button><button class="btn" ${d.guide ? `data-a="pathGuide" data-k="${d.k}"` : 'data-a="closeModal"'}>Vazgeç</button></div>`, 'ybox diyar-dialog diyar-path');
};
ACT.pathGo = async d => {
  const hid = mainId(S);
  if (!hid) return;
  closeModal();
  const r = await run('path.choose', { hero: hid, path: d.k });
  if (!r) return;
  YV.change = null;
  toast(r.fee > 0 ? `${r.name} yoluna geçildi (−${fmt(r.fee)} akçe).` : `${r.name} yolu seçildi.`);
  redraw();
};

// Rehber tüm sınıfları gösterir. Yalnız kahramanın yolu mevcut onaya geçebilir.
function guideDetail(k) {
  const hid = mainId(S), hero = S.heroes[hid], path = PATHS[k];
  const mine = pathOf(hero), own = path.cls === clsOf(S, hid);
  const note = !own ? CLASSES[path.cls].name + ' önizlemesi' : mine === k ? 'Etkin yol'
    : S.lvl < PATH.level ? 'Seviye ' + PATH.level + ' gerekli' : '';
  const price = mine ? feeText(pathFee(S.lvl, hero)) : 'İlk seçim bedelsiz';
  const action = note ? '<button class="btn" data-a="closeModal">Geri</button>'
    : `<button class="btn green" data-a="pathPick" data-guide="1" data-k="${k}">${mine ? 'Yol değiştir' : 'Yolu seç'}</button>`;
  return `<div aria-live="polite"><b>${esc(path.name)} · ${esc(note || price)}</b> · ${esc(path.desc)}</div>${action}`;
}
ACT.pathGuide = (d = {}) => {
  const hid = mainId(S), cls = clsOf(S, hid);
  const active = pathOf(S.heroes[hid]);
  const selected = Object.hasOwn(PATHS, d.k) ? d.k : active || pathsOf(cls)[0];
  const rows = Object.keys(CLASSES).map(id => `<section class="guide-row">
    <b>${esc(CLASSES[id].name)}</b>${pathsOf(id).map(k =>
      `<button data-a="guidePath" data-k="${k}" aria-current="${k === active}" aria-pressed="${k === selected}">${yrozet(k)}
        <span>${esc(PATHS[k].name)}<small>${k === active ? 'Etkin · ' : ''}${esc(PATHS[k].role)}</small></span></button>`).join('')}
  </section>`).join('');
  showModal(`<h2>Uzmanlık yolları</h2><div class="in">${rows}</div>
    <div class="mbtns guide-action">${guideDetail(selected)}</div>`, 'diyar-dialog diyar-path path-guide');
  const choice = document.querySelector('.path-guide [aria-pressed="true"]');
  choice?.focus({ preventScroll: true });
  choice?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
};
ACT.guidePath = (d, button) => {
  const guide = button?.closest('.path-guide');
  if (!guide || !Object.hasOwn(PATHS, d.k)) return;
  for (const el of guide.querySelectorAll('[data-a=guidePath]')) el.setAttribute('aria-pressed', String(el === button));
  guide.querySelector('.guide-action').innerHTML = guideDetail(d.k);
};
