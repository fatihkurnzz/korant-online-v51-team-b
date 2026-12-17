import { gecitYukle } from './astra.js';
import { heroBust, bustFormat, rivalKey } from './astra.js';
import { dressedFigure } from './kahraman-renk.js';
import { r4Hazir, r4Url } from './rev04.js';
// Meydan (CZ - PK binası): Raid tarzı arena merkezi. Sol menü: Savaş · Savunma · Meydan Marketi · Şan Dükkânı.
// Kural yok: rakip listesi, savaş, satın alma ve bonuslar sunucuya sorulur (arena.list, battle.start, arena.shop, hall.up).
// Kapı'daki eski Meydan sekmesi kaldırıldı; Meydan'a giden bütün yollar (bildirim, takvim, sonuç ekranı) buraya yönlenir.
import { S, now, DEV } from './api.js';
import { ACT, hooks, esc, fmt, run, openWin, redraw, cur, loading, locked, lockNote, unitImg, med, lootKind, lootToast, toast, myPerks, tName } from './ui-core.js';
import { CLASSES, ARENA, ARENA_SHOP, HALL, LEAGUES, FACTIONS, UNLOCK, hourOf } from '../shared/content.js';
import { leagueIndex, ARENA_PTS, RACE_DAY } from '../shared/pvp.js';
import { partyUnits, partyPower, power } from '../shared/hero.js';
import { partyIds } from '../shared/roster.js';
import { RULES } from '../shared/rules.js';
import { ri, riBuyuk } from './icons.js';
import { seasonHead, oppTags } from './ui-pvp.js';

async function loadMeydan(tab) {
  if (tab === 'feud') return run('feud.list');
  if (tab !== 'fight') return null;
  const data = await run('arena.list');
  if (data) await prepareRivals();
  return data;
}
const prepareRivals = () => Promise.all(S.arena.opp.map(o => r4Hazir('kahraman:bust.' + rivalKey(o).join('.'))));
const MZ = { tab: 'fight' };
// Liste yenilenirken eski sıradaki rakibi seçme. Geç gelen yanıt başka sekmeyi açamaz.
async function meydanAction(tab, type, payload, done) {
  const view = cur();
  if (view?.scr !== 'duello' || view.tab !== tab || view.pending) return;
  const seq = view._loadSeq;
  const active = () => cur() === view && view.tab === tab && view._loadSeq === seq;
  const focus = document.activeElement?.matches('.arena-room button:focus-visible') && document.activeElement.dataset;
  view.pending = tab;
  redraw();
  try {
    const result = await run(type, payload);
    if (result && active()) await done(result, view);
  } finally {
    delete view.pending;
    if (cur() === view) {
      redraw();
      if (focus && active() && document.activeElement === document.body) {
        const buttons = document.querySelectorAll('.arena-room button:enabled');
        Array.from(buttons).find(b => b.dataset.a === focus.a && b.dataset.id === focus.id)?.focus({ preventScroll: true });
      }
    }
  }
}
const used = k => S.daily[k] || 0;
const ticketsLeft = () => ARENA.tickets + (S.daily.arenaBonus || 0) + myPerks().tickets - used('arena');
const ticketsMax = () => ARENA.tickets + (S.daily.arenaBonus || 0) + myPerks().tickets;
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const LG_COL = ['#b07a4a', '#c9d2dc', '#f2c24a', '#e0563c'];

ACT.meydan = d => {
  gecitYukle();
  if (locked('arena')) return toast(`Meydan: ${lockNote('arena')}`);
  MZ.tab = d?.tab || MZ.tab;
  openWin({ title: 'Meydan', scr: 'duello', tab: MZ.tab, onTab: t => { MZ.tab = t; },
    tabs: [{ id: 'fight', label: 'Savaş', small: 'Rakip seç', icon: 'arena' }, { id: 'feud', label: 'Kan Davası', small: 'Seni yenenler', icon: 'sword' }, { id: 'def', label: 'Savunma', small: 'Savunma dizilişi', icon: 'shield' },
      { id: 'shop', label: 'Meydan Marketi', small: 'Şan ile', icon: 'market' }, { id: 'san', label: 'Şan Dükkânı', small: 'Kalıcı bonus', icon: 'san', off: locked('hall') }],
    load: loadMeydan,
    render: t => `<div class="social-room arena-room arena-${t}">${t === 'feud' ? feudPage() : t === 'def' ? defPage() : t === 'shop' ? shopPage() : t === 'san' ? sanPage() : fightPage()}</div>` });
};

// ---------- Savaş ----------
function leagueCrest(l) {
  return `<div class="mz-crest l${l}" style="--lc:${LG_COL[l]}"><svg viewBox="0 0 64 72" aria-hidden="true"><path d="M32 2 60 12v24c0 18-12 28-28 34C16 64 4 54 4 36V12z" fill="var(--lc)" stroke="#1a0f06" stroke-width="3"/><path d="M32 10 52 17v19c0 13-8 21-20 26-12-5-20-13-20-26V17z" fill="#0004"/><path d="m16 25 9 7 7-13 7 13 9-7-4 17H20zM21 45h22v4H21z" fill="#ffe6a9" stroke="#492815" stroke-width="1.4"/><path d="m32 30 3 5-3 4-3-4z" fill="#743022"/></svg><b>${LEAGUES[l].name}</b></div>`;
}
hooks.arenaLive = () => {
  const h = hourOf(now()), liveOpen = h === 13 || h === 21 || DEV;
  const left = ticketsLeft();
  const reason = locked('live') ? `Canlı karşılaşmalar ${UNLOCK.live}. seviyede açılır.`
    : !liveOpen ? 'Rakip arama yalnızca etkinlik saatlerinde açılır.'
    : left <= 0 ? 'Meydan hakkın kalmadı.' : '';
  return `<div class="duel-mode"><span>${med('timer', 'blue')}</span><div class="grow"><b>Canlı Meydan</b><small>13:00 ve 21:00 · hamle süresi ${RULES.live.timer} sn · +${RULES.live.san[0]} şan</small><span class="chip">${S.arena.live ?? 1000} puan</span>${reason ? ` <small class="duel-reason">${reason}</small>` : ''}</div><button class="btn red" data-a="liveFind" ${!locked('live') && liveOpen && left > 0 ? '' : 'disabled'}>Rakip ara</button></div>`;
};
function fightPage() {
  const D = cur().data; if (!D) return loading;
  const A = S.arena, l = leagueIndex(A.rating), next = LEAGUES[l + 1], base = LEAGUES[l].min;
  const prog = next ? Math.max(0, Math.min(1, (A.rating - base) / (next.min - base))) : 1;
  const left = ticketsLeft(), max = ticketsMax(), free = !A.opp.length || now() - A.oppAt >= ARENA.refreshMs;
  const tok = Array.from({ length: Math.min(max, 12) }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('');
  const opp = A.opp.map((o, i) => {
    const key = rivalKey(o), portrait = heroBust(...key), faction = FACTIONS[o.faction];
    // Dikey portrelerin üst boşluğu kare savaşçı ve rötuşlu büstlerden farklı.
    const crop = bustFormat(...key);
    return `<article class="rival" style="--fc:${faction?.color || '#b18446'}">
      <div class="rival-art" data-crop="${crop}">${portrait ? `<img src="${portrait}" alt="">` : unitImg(o.units[0], 'sm')}
        <span>${faction?.name || ''}</span><strong>${tName(o.name, o.ti, o.rk)}</strong></div>
      <div class="rival-info">Sv. ${o.lvl} · ${o.rating} puan
        <b>Güç ${fmt(o.power)}</b>
        <span>+${RULES.arena.san[0]} ${ri('san')} · +${ARENA_PTS.win} puan</span>${oppTags(o)}</div>
      <button class="arena-btn" data-a="arenaVs" data-i="${i}" aria-label="${esc(o.name)} ile mücadele et" ${left > 0 && !cur().pending ? '' : 'disabled'}>Mücadele et</button>
    </article>`;
  }).join('') || '<p>Rakip kalmadı. Listeyi yenile.</p>';
  return `<div class="arena-tools">
    <b>${LEAGUES[l].name} · ${A.rating} puan</b>
    <span class="arena-power">Gücün <b>${fmt(partyPower(S))}</b></span>
    <span>Hak ${left}/${max}</span>
    <button class="arena-btn" data-a="mzRefresh" ${cur().pending ? 'disabled aria-busy="true"' : ''}>${free ? 'Rakipleri yenile' : `Yenile · ${ARENA.refreshCost} akçe<small data-mzcd="${A.oppAt + ARENA.refreshMs}">Ücretsiz: ${mmss(A.oppAt + ARENA.refreshMs - now())}</small>`}</button>
  </div>
  <div class="rival-grid">${opp}</div>
  <div class="arena-extras">
    <button class="arena-btn" data-a="svCzPk">CZ - PK</button>
    <button class="arena-btn" data-a="season">Sezon</button><button class="arena-btn" data-a="rank" data-back="czpk">Sıralama</button>
    <button data-a="arenaEvents" class="arena-jump">Diğer karşılaşmalar ↓</button>
  </div>
  <div id="arena-events" class="mz-head">${leagueCrest(l)}
      <div class="mz-rate"><b>${LEAGUES[l].name} · ${A.rating} <small>Meydan puanı</small></b><div class="pbar"><i style="width:${prog * 100}%"></i></div><span class="mut">${next ? `${next.name} ligine ${next.min - A.rating} puan` : 'En üst lig'} · ${A.wins} G / ${A.losses} M / ${A.draws || 0} B</span></div>
      <div class="mz-tok"><small>Meydan hakkı</small><div class="mz-tk">${tok}</div><b>${left}/${max}</b></div>
    </div>
    ${raceBar(D.race, D.defGain)}
    <details class="duel-more"><summary>Sezon ve eşleştirme</summary>${seasonHead()}</details>
    <div class="duel-modes">
      ${hooks.arenaLive()}
      <div class="duel-mode"><span>${med('banner', 'red')}</span><div class="grow"><b>Sancak Savaşı</b><small>3 raunt, tek kahramanla · bugün ${used('banner')}/5</small>${locked('banner') ? `<span class="chip">Sv. ${UNLOCK.banner}</span>` : ''}</div><button class="btn red" data-a="mode" data-m="banner" ${!locked('banner') && used('banner') < 5 ? '' : 'disabled'}>Seç</button></div>
    </div>`;
}
// Günlük ırk yarışı: bugün iki ırkın kazandığı Meydan puanı, dünün üstün ırkı (pvp.js: RACE_DAY)
function raceBar(R, defGain) {
  if (!R) return '';
  const ks = Object.keys(FACTIONS), a = R.t[ks[0]] || 0, b = R.t[ks[1]] || 0, pa = a + b ? Math.round(a / (a + b) * 100) : 50;
  const yw = R.yw ? `Dün üstün: <b style="color:${FACTIONS[R.yw].color}">${FACTIONS[R.yw].name}</b> (${R.y[R.yw]} – ${R.y[ks.find(k => k !== R.yw)]})` : (R.y[ks[0]] || R.y[ks[1]] ? `Dün berabere (${R.y[ks[0]]} – ${R.y[ks[1]]})` : 'Dün Meydan’da puan yazılmadı');
  return `<div class="mz-race"><div class="mz-rhead"><b>${ri('crown')} Günün ırk yarışı</b><span class="mut">Zafer +${ARENA_PTS.win} · savunma +${ARENA_PTS.def} puan ırkına yazılır</span>${defGain ? `<span class="chip up">Savunmadan +${defGain} puan</span>` : ''}</div>
    <div class="mz-rbar"><span class="f0" style="--fc:${FACTIONS[ks[0]].color}">${FACTIONS[ks[0]].name} <b>${a}</b></span><div class="mz-rtrack"><i style="width:${pa}%;background:${FACTIONS[ks[0]].color}"></i><i style="width:${100 - pa}%;background:${FACTIONS[ks[1]].color}"></i></div><span class="f1" style="--fc:${FACTIONS[ks[1]].color}"><b>${b}</b> ${FACTIONS[ks[1]].name}</span></div>
    <div class="mz-rfoot"><span>Üstün ırk ${RACE_DAY.top} kat ödül alır (${RACE_DAY.top}:${RACE_DAY.low})</span><span>${R.n ? `Bugün ${R.n} savaşın var; ödül yarın postada` : 'Ödül için bugün en az 1 Meydan savaşı yap'}</span><span class="mut">${yw}</span></div></div>`;
}
ACT.arenaEvents = () => document.getElementById("arena-events")?.scrollIntoView({ block: "start" });
ACT.mzRefresh = () => meydanAction('fight', 'arena.list', { refresh: true }, async (r, view) => {
  view.data = r;
  await prepareRivals();
});
// Ücretsiz yenileme sayacı (pencere açıkken)
setInterval(() => { const el = document.querySelector('[data-mzcd]'); if (!el) return; const ms = +el.dataset.mzcd - now(); if (ms <= 0) redraw(); else el.textContent = `Ücretsiz: ${mmss(ms)}`; }, 1000);

// ---------- Kan Davası: seni yenenler, tek dokunuşla rövanş ----------
const ago = at => { const m = Math.max(1, Math.round((now() - at) / 60000)); return m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`; };
function feudPage() {
  const D = cur().data; if (!D) return loading;
  const left = ticketsLeft();
  const rows = D.feud.map(f => `<div class="revenge-row ${f.ok ? 'ok' : ''}" style="--fc:${FACTIONS[f.faction]?.color || '#999'}">
      <span class="fd-ic">${f.ok ? ri('trophy') : ri('sword')}</span>
      <div class="grow"><b>${tName(f.name, f.ti, f.rk)}</b><small>${f.src === 'def' ? 'Savunmanı düşürdü' : 'Seni Meydan’da yendi'}${f.n > 1 ? ` · ${f.n} kez` : ''} · ${ago(f.at)}${f.lvl ? ` · Sv. ${f.lvl}` : ''}${f.rating != null ? ` · ${f.rating} puan` : ''}</small></div>
      ${f.ok ? '<span class="chip yw">Öç alındı</span>' : ''}
      <button class="arena-btn" data-a="feudGo" data-id="${esc(f.id)}" ${!f.gone && left > 0 && !cur().pending ? '' : 'disabled'}>${f.gone ? 'Kaydı yok' : 'Rövanş'}</button></div>`).join('');
  return `<div class="revenge-head">${ri('sword')}<div><b>Kan Davası</b><small>${D.feud.length ? 'Son ' + D.feud.length + ' rakip. ' : ''}Her rövanş bir Meydan hakkı kullanır.</small></div><b class="mz-tkn">${left}/${ticketsMax()} Hak</b></div>
    <div class="revenge-list">${rows || `<div class="revenge-empty">
      ${leagueCrest(leagueIndex(S.arena.rating))}
      <div><h3>Rövanş bekleyen rakip yok</h3><p>Seni Meydan’da yenen veya savunmanı aşan oyuncular burada görünür.</p></div>
      <button class="arena-btn" data-a="tab" data-id="fight">Rakip seç</button>
    </div>`}</div>`;
}
ACT.feudGo = d => meydanAction('feud', 'feud.revenge', { id: d.id }, () => ACT.arenaVs({ i: 0 }));

// ---------- Savunma ----------
function defPage() {
  const ids = partyIds(S), units = partyUnits(S), pw = partyPower(S);
  const stat = (label, value) => `<div><span>${label}</span><b>${fmt(value)}</b></div>`;
  return `<h3>Meydan savunma kahramanı</h3>
    ${ids.map((id, i) => {
      const u = units[i], look = S.char?.look || S.char;
      return `<div class="guard-sheet">
        ${dressedFigure(S.char?.race || S.faction, u.cls, look?.gender ?? S.char?.gender, esc(CLASSES[u.cls].name), look)}
        <section><h4>${esc(S.heroes[id].name || S.name)} · Sv. ${S.lvl} ${CLASSES[u.cls].name}</h4>
        <p>Savunmada karakterin otomatik dövüşür.</p>
        ${stat('Savunma gücü', ids.length === 1 ? pw : power(u))}
        ${stat('Can', u.maxHp)}${stat('Saldırı', u.atk)}${stat('Büyü', u.mag)}${stat('Savunma', u.def)}
        </section></div>`;
    }).join('')}
    <div class="guard-actions"><button class="arena-btn" data-a="party" data-tab="eq" data-back="mzBackDef">Karakteri düzenle</button>
    <button class="arena-btn" data-a="reports" data-tab="def" data-back="mzBackDef">Savunma kayıtları</button></div>
    <p class="guard-tip">Hız ve direnç, teke tek mücadelede avantaj sağlar.</p>`;
}
ACT.mzBackDef = () => ACT.meydan({ tab: 'def' });

// ---------- Meydan Marketi (Şan ile, günlük sınırlı) ----------
const prizeIcons = {
  a_stone1: 'icon_stone1_256', a_stone2: 'icon_stone2_usta_bilegi_256',
  a_charm: 'icon_charm_ugur_muskasi_256', a_dust: 'icon_stone0_kaba_bilegi_256', a_energy: 'ikon-enerji_256'
};
function prizeIcon(x) {
  const url = prizeIcons[x.id] && r4Url('ui:' + prizeIcons[x.id]);
  return url ? `<img src="${url}" alt="" draggable="false">` : riBuyuk(x.give ? lootKind(x.give) : 'ticket');
}
function shopPage() {
  return `<div class="arena-wallet">${ri('san')} <b>${fmt(S.san)}</b> şan <span class="mut">· Şan meydan zaferlerinden, sezon ödüllerinden ve seferden gelir. Ürünler her gün yenilenir.</span></div>
    <div class="prize-grid">${ARENA_SHOP.map(x => { const n = used('ashop_' + x.id), ok = !cur().pending && S.san >= x.cost && n < x.max; return `<div class="prize-row ${n >= x.max ? 'sold' : ''}">
      <span class="prize-symbol">${prizeIcon(x)}</span>
      <div><b class="prize-name">${x.name}</b><small>${x.desc}</small><span>Bugün ${n}/${x.max}</span></div>
      <button class="arena-btn" data-a="mzBuy" data-id="${x.id}" ${ok ? '' : 'disabled'}>${fmt(x.cost)} Şan</button></div>`; }).join('')}</div>`;
}
ACT.mzBuy = d => meydanAction('shop', 'arena.shop', { id: d.id }, r => {
  if (r.loot?.length) lootToast(r.loot); else toast('+2 meydan hakkı');
});

// ---------- Şan Dükkânı (eski Şan Divanı: kalıcı parti bonusu) ----------
function sanPage() {
  if (locked('hall')) return `<div class="hint">${ri('lock')} Şan Dükkânı: ${lockNote('hall')}</div>`;
  return `<div class="arena-wallet">${ri('san')} <b>${fmt(S.san)}</b> şan <span class="mut">· Her seviye karakterine kalıcı +%${HALL.pct * 100} verir.</span></div>
    <div class="honour-grid">${Object.entries(HALL.stats).map(([k, n]) => { const l = S.hall[k], cost = HALL.cost(l); return `<div class="honour-row ${k}">
      <span class="mz-hi">${med(k, k === 'hp' ? 'red' : k === 'atk' ? '' : 'blue')}</span><b>${n}</b>
      <div class="mz-pips">${Array.from({ length: HALL.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div>
      <span class="mut mz-hv">Sv. ${l}/${HALL.max} · +%${Math.round(l * HALL.pct * 100)}${l < HALL.max ? ` → +%${Math.round((l + 1) * HALL.pct * 100)}` : ''}</span>
      ${l < HALL.max ? `<button class="arena-btn" data-a="hallUp" data-k="${k}" ${S.san >= cost ? '' : 'disabled'}>Yükselt · ${fmt(cost)} Şan</button>` : '<span class="chip up">En yüksek</span>'}</div>`; }).join('')}</div>`;
}

// ---------- Eski Meydan yollarını buraya yönlendir ----------
const gate0 = ACT.gate;
ACT.gate = d => (d?.tab === 'pvp' ? ACT.meydan({ tab: 'fight' }) : gate0(d));
ACT.czpk = () => ACT.meydan({ tab: 'fight' });
ACT.hall = () => ACT.meydan({ tab: 'san' });
ACT.seasonBack = () => ACT.meydan({ tab: 'fight' });
