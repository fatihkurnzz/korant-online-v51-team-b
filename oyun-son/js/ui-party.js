// Karakter ekranı (sürüm 12; eski adı Parti): ortada karakter ve çevresinde gerçek dizilimli ekipman yuvaları (baş üstte,
// eller iki yanda, ayak altta), yanda ekipman / yetenek / nitelik / ustalık paneli. Oyuncunun tek kahramanı vardır
// (roster.js MAIN); sekmeler bu kahramanın bölümleridir. ACT.party adı eski çağıranlar için durur (= ACT.karakter).
import { S } from './api.js';
import { ACT, esc, fmt, pct, toast, confirmBox, openWin, redraw, doAct, cur, heroPic, heroArt, ico, itemLine, slotIco, med, hooks } from './ui-core.js';
import { CLASSES, STATS, STAT_KEYS, RESET_COST, TREE_MAX, BAG_LIMIT, SKILL_POINTS_FROM_LEVEL, SKILL_POINTS_PER_LEVEL } from '../shared/content.js';
import { SKILLS, describe, treeSkills, classSkills, BASIC, pathSkills } from '../shared/skills.js';
import { SLOTS, itemBase, setsOf, SET_PIECES, fmtSetFx } from '../shared/items.js';
import { heroStats, power, statPointsFree, skillPointsFree, unlockedSkills, equippedIds, ownerOf, itemOf, treeOf, LOADOUT_ACTIVES, heroItemLevel, itemLevel, gearItems, statTotals } from '../shared/hero.js';
import { clsOf, mainId } from '../shared/roster.js';
import { svg, ri } from './icons.js';
import { coefSheet, subSection, setSection, cmpLine, subTotals, fmtSubTot, SUB_TIP } from './esya-parts.js';
import { skillIcon } from './skill-icons.js';
import { pathPanel, pathSlot, pathPending, pathLockNote } from './ui-sinif.js'; // uzmanlık yolları: karşılaştırma, yol ağacı, yol değiştirme

import { PATH, PATHS, pathOf, pathsOf, specTrees } from '../shared/paths.js';
import { kxView } from './ui-kahraman.js';
import { ytView } from './ui-yetenek.js'; // 19 Kas gece: yetenek ağacı görünümü (üç dal, bağlı düğümler, sağda bilgi) // 19 Kas gece: Karakter görünümü (yuvalar + 3B + özellikler + envanter)
const PV = { sub: 'eq', slot: null, sk: {} }; // sub: açık bölüm · sk: yetenek görünümü ('tree' ağaçlar · 'path' uzmanlık yolu)
export const HID = () => mainId(S); // karakterin tek kahramanı
const nameOf = () => S.name;
const SUBS = ['eq', 'skill', 'stat', 'unvan'];
const subTabs = hid => { const sp = statPointsFree(S, hid), kp = skillPointsFree(S, hid);
  return [{ id: 'eq', label: 'Karakter', small: 'Ekipman, nitelik, envanter', icon: 'party', dot: sp > 0 }, { id: 'skill', label: `Yetenek${kp ? ` (${kp})` : ''}`, small: pathPending(hid) ? 'Yol seçilmedi' : 'Ağaç ve yol', icon: 'skills', dot: kp > 0 }, { id: 'unvan', label: 'Unvan', small: 'Başarım unvanları', icon: 'crown' }]; }; // Aşama 5: Unvan sekmesi (ui-kalicilik.js titlesHtml) // 19 Kas gece: Nitelik bölümü Karakter görünümüne katıldı (sekme 'stat' de Karakter'i açar) };
// d.tab: açılacak bölüm (eq · skill · stat · mst); verilmezse en son bakılan · d.back: geri düğmesinin işlemi
ACT.party = d => {
  const tab = d?.tab === 'mst' ? 'eq' : SUBS.includes(d?.tab) ? d.tab : SUBS.includes(PV.sub) ? PV.sub : 'eq';
  PV.sub = tab;
  openWin({ title: 'Karakter', tab: tab === 'stat' ? 'eq' : tab, tabs: subTabs(HID()), tabsFn: () => subTabs(HID()), back: (typeof d?.back === 'string' && d.back) || undefined, render: renderParty, onTab: t => { PV.slot = null; PV.sub = t; winTitle(t); } });
  winTitle(tab);
};
// Pencere başlığı sekmeye göre: Karakter / Yetenek / Ustalık / Unvan (pencere kimliği ve sekme çubuğu 'Karakter' olarak kalır)
const SUB_TITLE = { eq: 'Karakter ve Çanta', stat: 'Karakter ve Çanta', skill: 'Yetenek ve uzmanlık', unvan: 'Unvan' };
const winTitle = t => { const h = document.querySelector('#win header h2'); if (h) h.textContent = SUB_TITLE[t] || 'Karakter'; };
ACT.karakter = ACT.party;
ACT.sub = d => ACT.party({ tab: d.id });
// Bildirimden: Yetenek bölümü, uzmanlık yolu görünümüyle
ACT.partyPath = () => { PV.sk[HID()] = 'path'; ACT.party({ tab: 'skill' }); };

function statsKv(st, cls = HID()) {
  const rows = [['Can', 'maxHp', 'hp'], ['Saldırı', 'atk', 'atk'], ['Büyü', 'mag', 'mag'], ...(st.fire || st.bolt ? [['Alev Hasarı', 'fire', 'mag'], ['Yıldırım Hasarı', 'bolt', 'mag']] : []), ['Savunma', 'def', 'def']]; // Hız gösterilmez (19 Kas: hız savaşta askıda)
  return `<div class="kv">${rows.map(([l, k, i]) => `<div><small>${ri(i)}${l}</small>${fmt(st[k])}</div>`).join('')}<div><small>${ri('crit')}Kritik</small>${pct(st.crit)}</div><div><small>${ri('power')}Güç</small>${fmt(power(st))}</div><div class="ilvc" title="Eşya Seviyesi: kuşanılan eşyaların kademe, nadirlik, artı ve su verme ortalaması"><small>${ri('gear')}Eşya Sv.</small>${heroItemLevel(S, cls)}</div></div>${coefSheet(st)}`;
}
// Kâğıt bebek: yuvalar karakterin üstünde durduğu yere göre dizilir.
// Sol sütun karakterin SAĞ tarafıdır (bize bakıyor): sağ el solda, sol el sağda.
const DOLL_L = ['ear1', 'neck', 'wr', 'gloves', 'ring1'], DOLL_R = ['ear2', 'chest', 'wl', 'belt', 'ring2'];
function doll(hid) {
  const h = S.heroes[hid];
  const slot = (s, extra = '') => { const it = itemOf(S, h.eq[s]); return `<button class="ds ${PV.slot === s ? 'sel' : ''} ${extra}" data-a="slot" data-s="${s}" title="${SLOTS[s]}">${it ? ico(it) : slotIco(s)}<small>${SLOTS[s]}</small></button>`; };
  return `<div class="doll"><div class="dcol">${DOLL_L.map(s => slot(s)).join('')}</div>
    <div class="dmid">${heroArt(hid, 'dimg')}${slot('helm', 'dtop')}<div class="dbot">${slot('legs')}${slot('boots')}</div></div>
    <div class="dcol">${DOLL_R.map(s => slot(s)).join('')}</div></div>`;
}
function renderParty(tab) {
  const hid = HID();
  if (!S.heroes[hid]) return '<p class="mut">Karakter bulunamadı.</p>';
  if (SUBS.includes(tab)) PV.sub = tab;
  const C = CLASSES[clsOf(S, hid)];
  // 19 Kas: karakter değiştirme kalktı; başlık kahraman şeridi (ad, sınıf ve uzmanlık, seviye, güç, eşya seviyesi)
  const st0 = heroStats(S, hid), P0 = pathOf(S.heroes[hid]), CI = { warrior: 'atk', rogue: 'crit', priest: 'hp', mage: 'mag' }[clsOf(S, hid)] || 'atk';
  const head = `<div class="chx-band"><span class="chx-crest">${ri(CI)}</span><div class="chx-id"><small>${esc(C.name)}${P0 && PATHS[P0] ? ` · ${esc(PATHS[P0].role)}` : ''}</small><b>${esc(S.name)}</b></div>
    <div class="chx-pills"><span><small>Seviye</small><b>${S.lvl}</b></span><span><small>Güç</small><b>${fmt(power(st0))}</b></span><span><small>Eşya Sv.</small><b>${heroItemLevel(S, hid)}</b></span></div></div>`;
  if (PV.sub === 'skill') return (PV.sk[hid] || (pathPending(hid) ? 'path' : 'tree')) === 'tree' ? ytView(hid) : partySkill(hid);
  if (PV.sub === 'unvan') return `<div class="chx chx-unvan">${head}${hooks.titlesHtml?.() || ''}</div>`;
  return kxView(hid); // eski görünüm (doll + partyEq/partyStat) yedek olarak duruyor
}
// Zırh seti bonusları (items.js): giyilen parça sayısı, açık ve kapalı eşikler
function setPanel(hid) {
  const items = gearItems(S, hid), sets = setsOf(items), { tot, n } = subTotals(items);
  const act = sets.reduce((a, x) => a + x.on.length, 0);
  const subs = `<div class="setp sbtot"><b>Yan Stat Katkısı</b> <span class="mut">${n ? `${n} yan stat` : 'yok'}</span>${n ? `<div class="subs">${Object.keys(tot).map(k => `<span class="sb">${esc(fmtSubTot(k, tot[k]))}</span>`).join('')}</div>` : `<div class="mut">${SUB_TIP}</div>`}</div>`;
  const head = `<h4 class="setH">Setler <small class="${act ? 'on' : ''}">${act ? `${act} Bonus etkin` : 'etkin Bonus yok'}</small></h4>`;
  if (!sets.length) return `${subs}${head}<div class="setp mut">Aynı setten 2, 4 ve 5 parça giyersen set bonusu açılır. Her parçanın bilgi kartında hangi sete ait olduğu yazar.</div>`;
  return subs + head + sets.map(s => `<div class="setp ${s.on.length ? 'act' : ''}"><b>${esc(s.set)} seti</b> <span class="mut">${s.n}/5 parça · ${s.on.length}/3 bonus</span>${SET_PIECES.map(x => `<div class="setr ${s.n >= x ? 'on' : ''}"><i>${x}</i>${s.bonus[x].map(fmtSetFx).join(' · ')}${s.n >= x ? ' <em>etkin</em>' : ''}</div>`).join('')}</div>`).join('');
}
function partyEq(hid) {
  const cls = clsOf(S, hid), h = S.heroes[hid], st = heroStats(S, hid);
  if (!PV.slot) return `${statsKv(st)}${setPanel(hid)}<div class="hint">Karakterin üzerindeki bir yuvaya dokun: o yuvaya kuşanabileceğin eşyalar burada listelenir.<br>Çanta: ${S.items.length}/${BAG_LIMIT}</div>`;
  const s = PV.slot, curIt = itemOf(S, h.eq[s]), eqAll = equippedIds(S);
  const owner = id => ownerOf(S, id);
  const cands = S.items.filter(it => { const B = itemBase(it.b); return it !== curIt && B.slots.includes(s) && (!B.cls || B.cls.includes(cls)) && !(eqAll.has(it.id) && owner(it.id) === hid); })
    .sort((a, b) => (itemBase(b.b).tier * 10 + b.g * 3 + b.p + (b.r ? 8 : 0)) - (itemBase(a.b).tier * 10 + a.g * 3 + a.p + (a.r ? 8 : 0)));
  return `<h3>${SLOTS[s]}</h3>${curIt ? `<div class="row">${ico(curIt)}<div class="grow">${itemLine(curIt)}</div><button class="btn sm" data-a="unequip" data-s="${s}">Çıkar</button></div>${subSection(curIt)}${setSection(S, curIt, hid, [hid])}` : '<p class="mut">Bu yuva boş.</p>'}
    ${cands.length ? cands.map(it => {
      const B = itemBase(it.b), low = S.lvl < B.req, o = eqAll.has(it.id) ? owner(it.id) : null;
      return `<div class="row ${low ? 'dim' : ''}">${ico(it)}<div class="grow">${itemLine(it)}${o ? `<br><span class="mut">Şu an ${esc(nameOf(o))} üzerinde</span>` : ''}${cmpLine(it, curIt)}${setSection(S, it, null, [hid])}</div><button class="btn sm green" data-a="equip" data-id="${it.id}" data-s="${s}" ${low ? 'disabled' : ''}>${low ? `Sv. ${B.req}` : 'Kuşan'}</button></div>`;
    }).join('') : '<p class="mut">Çantanda bu yuvaya uygun başka eşya yok. Eşyalar aşamalardan düşer ya da Pazar’dan alınır.</p>'}`;
}
ACT.slot = d => { PV.sub = 'eq'; PV.slot = PV.slot === d.s ? null : d.s; redraw(); };
ACT.equip = d => doAct('item.equip', { hero: HID(), id: +d.id, slot: d.s });
ACT.unequip = d => doAct('item.unequip', { hero: HID(), slot: d.s });

// Yetenek ikonu: yeteneğe özel ikon (skill-icons.js) varsa o, yoksa tür ikonu (pasif / animasyon türü)
export const sico = S2 => `<span class="sico ${S2.type === 'passive' ? 'pas' : ''}">${skillIcon(S2.id) || svg(S2.type === 'passive' ? 'passive' : S2.anim)}</span>`;
function partySkill(hid) {
  const cls = clsOf(S,hid), h = S.heroes[hid], free = skillPointsFree(S,hid);
  const ids = [BASIC[cls], ...Array.from({length:LOADOUT_ACTIVES},(_,i) => h.act[i])];
  const slots = ids.map(id => {
    const skill = SKILLS[id];
    return `<span title="${skill ? esc(skill.name) : 'Boş aktif'}">${skill ? sico(skill) : svg('lock')}</span>`;
  }).join('');
  return `<div class="specialization">
    <div class="paths-nav">
      <button data-a="skv" data-id="tree">${ri('skills')}Ağaçlar${free ? ` (${free})` : ''}</button>
      <b>${esc(CLASSES[cls].name)} · Sv. ${S.lvl}</b>
      <div class="paths-load" aria-label="Savaş düzeni">${slots}</div>
    </div>
    ${pathPanel(hid)}
    <div class="paths-tip"><b>Savaş düzeni</b> 1 temel + ${LOADOUT_ACTIVES} aktif. Açık bir yeteneğe dokunarak ekle ya da çıkar. Açık pasiflerin hepsi her zaman etkindir.</div>
  </div>`;
}
ACT.skv = d => { PV.sk[HID()] = d.id === 'path' ? 'path' : 'tree'; redraw(); };
ACT.tp = d => +d.n > 0 && doAct('skill.add', { hero: HID(), tree: d.t, n: +d.n });
// Ücretsiz sıfırlama hakkı (state.js freeReset): hak varken bedel yazılmaz
const rsFree = k => S.freeReset?.[k] || 0;
const rsLabel = k => (rsFree(k) ? `Ücretsiz sıfırla (${rsFree(k)} hak)` : `Sıfırla (${fmt(RESET_COST(S.lvl))} akçe)`);
const rsCost = k => (rsFree(k) ? `Ücretsiz (kalan hak ${rsFree(k)})` : `${fmt(RESET_COST(S.lvl))} akçe karşılığında`);
ACT.skillReset = () => confirmBox('Yetenekleri sıfırla', `${rsCost('skill')} ağaç puanların geri verilir.`, () => doAct('skill.reset', { hero: HID() }));
ACT.skill = d => {
  if (!d || !SKILLS[d.id]) return;
  const hid = HID(), h = S.heroes[hid], S2 = SKILLS[d.id];
  if (!unlockedSkills(S, hid).includes(d.id)) return toast(S2.master || S2.pm ? 'Bu yetenek artık kullanılmıyor.' : S2.path ? pathLockNote(hid, S2) : S2.lvl ? `${S2.lvl}. seviyede açılır.` : !specTrees(clsOf(S, hid), S.lvl >= PATH.level ? pathOf(S.heroes[hid]) : null).includes(S2.tree) ? 'Bu ağaç seçtiğin uzmanlığa ait değil.' : `Bu ağaca ${S2.req} puan gerekli.`);
  let act2 = [...h.act], pas = h.pas, ppas = h.ppas ?? null;
  if (S2.type === 'passive') return toast('Pasif yetenek: açıldığı için her zaman etkin, düzene alınmaz.');
  if (act2.includes(d.id)) act2 = act2.filter(x => x !== d.id);
  else if (act2.length >= LOADOUT_ACTIVES) return toast('Düzen dolu: önce bir aktif yeteneği çıkar.');
  else act2.push(d.id);
  doAct('loadout.set', { hero: hid, act: act2, pas, ppas });
};
function partyStat(hid) {
  const h = S.heroes[hid], free = statPointsFree(S, hid), C = CLASSES[clsOf(S, hid)], T = statTotals(S, hid), RQ = { str: 'STR', vit: 'HP', dex: 'DEX', int: 'INT', mp: 'MP' };
  return `<div class="sub"><b>Nitelik puanı: ${free}</b><span class="sp"></span><button data-a="statReset">${rsLabel('stat')}</button></div>
    ${STAT_KEYS.map(k => `<div class="row">${med(k, '', h.pts[k])}<div class="grow"><b>${STATS[k].name} (${RQ[k]} ${T[k]})</b>${C.main === k ? ' <span class="chip">ana</span>' : ''}<br><span class="mut">${STATS[k].desc}</span></div>
      <button class="btn sm" data-a="sp" data-k="${k}" data-n="1" ${free >= 1 ? '' : 'disabled'}>+1</button><button class="btn sm" data-a="sp" data-k="${k}" data-n="${Math.min(10, Math.max(1, free))}" ${free >= 2 ? '' : 'disabled'}>+${Math.min(10, Math.max(2, free))}</button></div>`).join('')}
    ${statsKv(heroStats(S, hid))}`;
}
ACT.sp = d => doAct('stat.add', { hero: HID(), stat: d.k, n: +d.n });
ACT.statReset = () => confirmBox('Nitelikleri sıfırla', `${rsCost('stat')} nitelik puanların geri verilir.`, () => doAct('stat.reset', { hero: HID() }));
