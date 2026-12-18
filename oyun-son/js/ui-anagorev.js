// ui-anagorev.js — Görevler penceresi: Ana Görevler ağacı + Günlük / Haftalık / Aylık sekmelerinin ayrışan görünümü.
// ACT.quests({tab:'main'|'daily'|'weekly'|'monthly'}) giriş noktasıdır (öğretici de bunu çağırabilir). Kural: shared/anagorev.js.
// Günlük/Haftalık/Aylık sayfalarını ui-kalicilik.js çizer; burada onun açtığı pencereye sekme ve çerçeve eklenir.
import { ACT, esc, cur, syncTabs, closeWin, doAct, lootChip, lootToast } from './ui-core.js';
import { S } from './api.js';
import { svg } from './icons.js';
import { QUESTS } from '../shared/content.js';
import { questProgress } from '../shared/calc.js';
import { dailyBonusReady, weeklyReady, monthlyReady } from '../shared/meta.js';
import { MQ, MQ_CHAPTERS, MQ_BY, mqState, mqProg, mqDone, mqReady, mqNext, mqCanGo, mqMinLevel } from '../shared/anagorev.js';

const ICON = { destan: 'quest', gate: 'battle', party: 'party', anvil: 'forge', mine: 'mine', quests: 'quest', market: 'market', wheel: 'gift', hall: 'crown', meydan: 'arena', clan: 'clan', partyPath: 'trophy', dungeons: 'dungeon' };
// Görev türü için ortak atlas. Aynı yere giden farklı hedeflerde eylemin simgesi öne çıkar.
const TASK_ART = {
  gate: 'simge-savas', party: 'simge-karakter', anvil: 'icon_stone2_usta_bilegi',
  mine: 'icon_crystal', quests: 'simge-gorevler', market: 'simge-kervan',
  wheel: 'icon_charm_ugur_muskasi', hall: 'icon_berat', meydan: 'icon_arena_meydan',
  clan: 'simge-klan', partyPath: 'simge-basarim', dungeons: 'simge-zindan', destan: 'simge-ana-gorev',
  m02: 'simge-canta', m04: 'icon_key_anahtar', m06: 'icon_ember_tav_kozu',
  m08: 'icon_stone1', m09: 'simge-diyar-haritasi', m11: 'simge-baskin', m12: 'simge-basarim',
  m19: 'icon_well_avci_seferi', m22: 'icon_key_anahtar', m27: 'icon_stone2_usta_bilegi',
  m32: 'icon_key_anahtar', m36: 'simge-baskin', m39: 'icon_key_anahtar', m49: 'icon_key_anahtar',
  m51: 'icon_sandik_odul', m59: 'simge-diyar-haritasi', m62: 'icon_sandik_odul'
};
const GO = {
  gate: n => ACT.gate({ tab: 'zones', zone: ({m04:1,m12:1,m24:2,m25:2,m28:2,m33:3,m36:3,m40:3,m41:3,m45:4,m48:4,m50:4,m52:4,m56:4})[n?.id] }), destan: () => ACT.destan(), dungeons: () => ACT.gate({ tab: 'dungeons' }), party: () => ACT.party(),
  // P8 A2-02: Örs yalnız +Basma; parçala/sat görevleri (m06, m35) Parçala ya da Sat penceresine gider (Örs kilidi aynı)
  anvil: n => (n?.id === 'm06' || n?.id === 'm35' ? ACT.breakWin() : ACT.anvil()), mine: () => ACT.mine(),
  quests: () => ACT.quests({ tab: 'daily' }), market: () => ACT.market(), wheel: () => ACT.wheel(), hall: () => ACT.hall(), meydan: () => ACT.meydan({ tab: 'fight' }),
  clan: () => ACT.clan(), partyPath: () => ACT.partyPath(),
};
const TABS = [['main', 'Ana Görevler', 'Rehber ve ödül', 'crown'], ['daily', 'Günlük', '00:00’da yenilenir', 'quest'], ['weekly', 'Haftalık', 'Pazartesi yenilenir', 'trophy'], ['monthly', 'Aylık', 'Ayın 1’inde yenilenir', 'trophy']];
const BAND = { main: ['Ana Görevler', 'Oyunu öğren, yolda ilerle, her adımda ödül al'], daily: ['Günlük Görevler', 'Her gün 00:00’da yenilenir'], weekly: ['Haftalık Görevler', 'Pazartesi 00:00’da yenilenir'], monthly: ['Aylık Görevler', 'Her ayın 1’inde yenilenir'] };
const V = { sel: null };

const tabsOf = counts => TABS.map(([id, label, small, ic]) => { const n = counts[id] || 0;
  return { id, label, small: n ? `${n} ödül hazır` : small, pre: `<span class="tico">${svg(ic)}</span>${n ? `<b class="qx-bd">${n}</b>` : ''}` }; }).concat({ id: 'book', label: 'Görev Defteri', openAction: 'questLog', icon: 'quest' });
const band = id => `<div class="log-band"><b>${BAND[id][0]}</b><span>${BAND[id][1]}</span></div>`;

// Bölümler hikâye sırasındadır. Gerçek önkoşullar görev ayrıntısında gösterilir.
function node(n) {
  const st = mqState(S, n), selected = V.sel === n.id;
  const art = TASK_ART[n.id] || TASK_ART[n.go] || 'simge-ana-gorev';
  const icon = svg(ICON[n.go] || 'quest');
  const status = { done: 'Alındı', ready: 'Ödül hazır', locked: 'Kilitli', open: 'Açık' };
  return `<button class="log-node ${st}" data-a="mqSel" data-id="${n.id}"
    aria-pressed="${selected}" aria-label="${esc(n.ad)} · ${status[st]}">
    <span aria-hidden="true" style="--mission:var(--a-${art}_256)">${icon}${st === 'ready' ? '<i>Al</i>' : st === 'done' ? '<i>✓</i>' : st === 'locked' ? '<i>' + svg('lock') + '</i>' : ''}</span>
    <b>${esc(n.ad)}</b></button>`;
}
function detail() {
  const n = MQ_BY[V.sel] || mqNext(S) || MQ.at(-1), st = mqState(S, n), pr = mqProg(S, n), ch = MQ_CHAPTERS[n.ch - 1];
  const pre = n.pre.filter(x => !mqDone(S)[x]).map(id =>
    `<button class="mq-before" data-a="mqSel" data-id="${id}" aria-label="Önce tamamla, ${esc(MQ_BY[id].ad)} görevini göster"><b><small>Önce tamamla</small>${esc(MQ_BY[id].ad)}</b> <span aria-hidden="true">›</span></button>`);
  const act = st === 'done' ? '<span class="mq-got">Alındı</span>' : st === 'ready' ? `<button class="btn green" data-a="mqClaim" data-id="${n.id}">Ödülü al</button>`
    : st === 'locked' ? `<div class="mq-need">${pre.join('')}</div>` : '';
  return `<aside class="log-detail ${st}" data-mission="${n.id}" aria-label="Görev ayrıntıları" tabindex="0"><small class="mq-ch">${n.ch}. Bölüm · ${esc(ch.name)}</small><div class="mq-heading"><h3>${esc(n.ad)}</h3><b class="log-state">${({done: 'Alındı', locked: 'Kilitli', open: 'Aktif', ready: 'Ödül hazır'})[st]}</b></div><p>${esc(n.acik)}</p>
    <div class="mq-pr"><progress aria-label="Görev ilerlemesi" max="${n.need}" value="${pr}"></progress><b>${pr}/${n.need}</b></div>
    <div class="mq-rw"><small>Ödül</small>${n.reward.map(lootChip).join(' ')}</div>
    <div class="mq-btns">${st === 'locked' || st === 'done' ? '' : `<button class="btn blue" data-a="mqGo" data-id="${n.id}" ${mqCanGo(S,n) ? '' : 'disabled'}>Göreve git</button>${!mqCanGo(S,n) && st !== 'ready' ? `<small>${S.lvl < mqMinLevel(n) ? mqMinLevel(n) + '. seviyede açılır' : 'Önceki Destan bölümü gerekli'}</small>` : ''}`}${act}</div></aside>`;
}
function mainHtml() {
  if (!MQ_BY[V.sel]) V.sel = mqNext(S)?.id || MQ.at(-1).id;
  const done = mqDone(S);
  const chapters = MQ_CHAPTERS.map(c => {
    const list = MQ.filter(n => n.ch === c.id), got = list.filter(n => done[n.id]).length;
    return `<section class="log-chapter ${got === list.length ? 'passed' : ''}">
      <h4>${c.id}. Bölüm<small>${esc(c.name)}</small><strong>${got}/${list.length}</strong></h4>
      ${list.map(node).join('')}</section>`;
  });
  return `<div class="social-room log-page log-story">${band('main')}
    <div class="log-layout"><div class="log-chapters">${chapters.join('')}</div>${detail()}</div></div>`;
}

let old = null;
const counts = () => ({ main: mqReady(S), daily: QUESTS.filter(q => questProgress(S, q) >= q.need && !S.daily.qdone[q.id]).length + (S.daily.gift ? 0 : 1) + (dailyBonusReady(S) ? 1 : 0), weekly: weeklyReady(S), monthly: monthlyReady(S) });
function open(d) {
  const tab = TABS.some(t => t[0] === d?.tab) ? d.tab : 'main';
  if (d?.id && MQ_BY[d.id]) V.sel = d.id; else if (tab === 'main') V.sel = mqNext(S)?.id || null;
  old(tab === 'main' ? { tab: 'daily' } : { tab });
  const cfg = cur(); if (!cfg) return;
  const render = cfg.render;
  cfg.tab = tab;
  cfg.onTab = t => { if (t === 'main') requestAnimationFrame(() => revealQuest()); };
  cfg.render = t => { nav(); return t === 'main' ? mainHtml() : `<div class="social-room log-page log-${t}">${band(t)}${render(t)}</div>`; };
  redrawNow();
  requestAnimationFrame(() => {
    if (cur() !== cfg || cfg.tab !== tab) return;
    if (tab === 'main') return revealQuest();
    if (!d?.quest) return;
    // Aynı görev kimliği farklı dönemlerde bulunabilir. Yalnız açılmış listede ara.
    const row = Array.from(document.querySelectorAll('#page .period-row[data-quest]'))
      .find(el => el.dataset.quest === d.quest);
    if (!row) return;
    row.setAttribute('aria-current', 'true');
    row.tabIndex = -1;
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  });
}
// Seçilen görev zaten görünüyorsa dokunulan satır yerinde kalır.
function revealQuest(top = 0) {
  const list = document.querySelector('.log-chapters');
  if (!list) return;
  list.scrollTop = top;
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function refreshQuest() {
  const top = document.querySelector('.log-chapters')?.scrollTop;
  redrawNow();
  revealQuest(top);
}
function nav() {
  const cfg = cur(); if (!cfg) return;
  cfg.tabs = tabsOf(counts()); syncTabs(); // ödül alınınca sayım rozetleri tazelenir
}
const redrawNow = () => { const cfg = cur(); const pg = document.querySelector('#page'); if (cfg && pg) { pg.innerHTML = cfg.render(cfg.tab); } };

old = ACT.quests;
ACT.quests = open;
// Seçim değişince 64 düğümü yeniden yaratma. Ödül alındığında durumlar ayrıca yenilenir.
ACT.mqSel = d => {
  const pane = document.querySelector('#page .log-story');
  const n = MQ_BY[d.id];
  if (!pane || !n) return;
  const target = pane.querySelector(`.log-node[data-id="${n.id}"]`);
  if (!target) return;
  if (V.sel !== n.id) {
    V.sel = n.id;
    pane.querySelector('.log-node[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    target.setAttribute('aria-pressed', 'true');
    pane.querySelector('.log-detail').outerHTML = detail();
  }
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block:'nearest', inline:'nearest' });
};
ACT.mqClaim = async d => {
  const r = await doAct('mq.claim', { id: d.id });
  if (r) { lootToast(r.loot); V.sel = mqNext(S)?.id || d.id; refreshQuest(); }
};
ACT.mqGo = d => { const n = MQ_BY[d.id]; if (!n || !mqCanGo(S,n) || !['open','ready'].includes(mqState(S,n))) return; closeWin(); GO[n.go]?.(n); };
ACT.mqTrack = d => { const n = MQ_BY[d.id]; if (!n) return; if (mqState(S, n) !== 'open' || !mqCanGo(S,n)) ACT.quests({ tab: 'main', id: n.id }); else { GO[n.go]?.(n); } };
