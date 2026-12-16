import { gecitYukle } from './astra.js';
import { paintLook } from './kahraman-renk.js';
import { heroBust, rivalKey, zaferYukle } from './astra.js';
// Kapı (bölgeler, zindanlar, etkinlikler, meydan), savaş öncesi "VS" ekranı, savaşı başlatma ve sonuç.
import { p24Img, p24ImgSync } from './ui-kaplama.js';
import { A as A11Y } from './a11y.js';
import { farmRuns } from '../shared/modes.js';
import { capitalOf, CLAN, dayKey } from '../shared/content.js';
import { S, act } from './api.js';
import { ACT, hud, esc, fmt, energyNow, xpGain, pctTxt, pct, stars, toast, run, showModal, closeModal, confirmBox, openWin, redraw, closeWin, reload, cur, mobImg, heroImg, unitImg, DEF_W, lootBox, locked, lockNote, loading, ico, itemLine, myPerks, med, hooks, dropIco, dropLabel, resTile, lootKind, dropText } from './ui-core.js';
import { runBattle, otoPref, savasOnYukle, savasHazirla } from './combat.js';
import { vsArkaId, vsArkaUrl, arkaAsama } from './savas-arka.js'; // 23 Kas (P23 K11.2): VS arka planı
import { hisarOpen } from '../shared/hisar.js';
import { HISAR } from '../shared/content.js';
import { hideTown } from './town.js';
import { hideChatBar, showChatBar } from './ui-social.js';
import { ZONES, MOBS, zoneStages, stageDef, mobUnit } from '../shared/zones.js';
import { CLASSES, CLASS_KEYS, ENERGY, UNLOCK, ARENA, BOSS_PITY, BAG_LIMIT, FACTIONS, GAME, PREMIUM, xpNeed, leagueOf, weekDay, hourOf } from '../shared/content.js';
import { stageOpen, bossAvailable } from '../shared/calc.js';
import { partyUnits, heroUnit, partyPower, power, soloUnits } from '../shared/hero.js';
import { soloWaves } from '../shared/solo.js'; // tek kahramana göre budanmış ve ölçeklenmiş dalgalar (savaşta sunucu aynısını kurar)
import { itemBase, G_UNIQUE } from '../shared/items.js';
import { HUNT_DIFF, huntDiffOf } from '../shared/clan.js';
import { now, DEV } from './api.js';
import { svg, ri, riBuyuk, ribUrl } from './icons.js';
import { v15Url, v15Yukle } from './p35-v15.js'; // V15 (G2): PVE afiş/küçük resim/zindan kartı/aşama rozeti (pve), VS portresi (portre); yoksa eski görsel
import { v16Yukle } from './p35-v16.js'; // Aşama II V16: VS taraf/düşman panelleri, ganimet barı (kit paketi)
import { sprUrl, sprBox } from './karakter-png.js'; // 2B tam boy (VS sol paneli)
import { t3Mi, t3Resim } from './yaratik2d.js'; // P26 G1: Sv.45+ Savaşçı yüksek kademe görünümü
import { vsCoefs, vsCoefTable, ilvTag } from './esya-parts.js';
import { PV, tierBar, tierNote, bagNote, modBanner, modVsNote, modResultLine, depthRow, depthVs, seasonHead, oppTags, oppRule, dimResult, levelUpNote } from './ui-pvp.js'; // sezon, zorluk kademeleri, zindan düzeni
import { STAGE_TIERS, starsOf, CLIMB, ARENA_PTS } from '../shared/pvp.js';
import { reportAside, reportClass, reportBtn, reportStrip } from './ui-rapor.js';
import { KULE, kuleRewards, isBossFloor, adsizName } from '../shared/kule.js'; // Kül Kulesi (20 Kas)
import { YEMIN, yeminLevel } from '../shared/yemin.js'; // Taş Yemini (20 Kas)
import { FRAMES } from '../shared/rankper.js';
import { RULES } from '../shared/rules.js';
import { TUT_STEPS } from '../shared/meta.js';
import { avciPreviewV3, avciResultKind } from '../shared/avci.js'; // ekranda yazan ödül, bedel ve puanlar sunucuyla aynı tablodan okunur
import { warBonusLine } from '../shared/content.js';

const GV = { zone: 1, tab: 'zones', detail: false };
const used = k => S.daily[k] || 0;
const raidPrizes = () => `${RULES.akin.stoneAt}+ puan · İnce Taş　 ${RULES.akin.emberAt}+ puan · +1 Tav Közü`;
const raidCost = a => `0 enerji · Bugün ${a?.used ?? used('akin')}/3`;
const zoneOpen = z => stageOpen(S, `${z}-1`, PV.tier); // PV.tier: seçili zorluk kademesi (ui-pvp.js)

// ---------- Kapı ----------
ACT.gate = d => {
  gecitYukle(); savasOnYukle(); v15Yukle('pve');
  // Sefer kısayoluna dönüş, son ziyaret edilen zindan veya etkinlik sekmesini taşımamalı.
  GV.tab = d?.tab || 'zones';
  GV.detail = !!d?.zone;
  if (GV.tab === 'events') GV.returnTo = d?.returnTo || { tab: 'zones' };
  if (d?.zone) GV.zone = +d.zone; else if (!d?.tab) GV.zone = Math.max(...ZONES.filter(z => zoneOpen(z.id)).map(z => z.id));
  // Savaş kartları kendi sahnesini açar. Etkinlikler geldiği sahneye döner.
  const heading = { zones: 'Sefer', dungeons: 'Zindan', events: 'Etkinlikler' };
  const target = GV.tab === 'events' ? GV.returnTo.tab : 'events';
  const link = { id: target, label: heading[target], openAction: 'gateLink' };
  openWin({ title: 'Kapı', displayTitle: () => heading[GV.tab], scr: 'sefer', tab: GV.tab,
    tabs: [link], render: renderGate, load: loadGate });
};
ACT.gateLink = d => {
  if (d.id === 'events') {
    ACT.gate({ tab: 'events', returnTo: { tab: GV.tab, zone: GV.detail ? GV.zone : undefined } });
  } else if (GV.tab === 'events' && d.id === GV.returnTo.tab) {
    ACT.gate(GV.returnTo);
  }
};
async function loadGate(tab) {
  if (tab === 'zones') await new Promise(ok => { const im = new Image(); im.onload = im.onerror = ok; im.src = GATE_MAP; }); // P28: bölge sayfası arka planı (yeni dünya haritası; Kapı açılınca iner)
  if (tab === 'pvp') return locked('arena') ? {} : { arena: await run('arena.list') };
  if (tab === 'events') return { war: await run('war.view'), akin: await run('akin.view'), siege: await run('siege.top'), baskin: await run('baskin.view') }; // baskin: Dünya Baskını (ui-baskin.js)
  return {};
}
function renderGate(tab) { return tab === 'zones' ? gateZones() : tab === 'dungeons' ? (hooks.dungeons ? hooks.dungeons() : gateDungeons()) : tab === 'events' ? gateEvents() : gatePvp(); }

// P29: Kapı bölge haritası = sahneler/diyar_haritasi.webp; bölge → yatay odak (%; p24 G3 kuralı resmi 260% büyütür; odak = (x − 0,192) / 0,615,
// x = bölge yazısının resimdeki yatay oranı): 1 Vahran Ovası orta-doğu yeşil (x 0,63), 2 Kül Geçidi doğu volkanik (0,78),
// 3 Kızıl Bahar güney-orta kızıl ağaçlık (0,46), 4 Sisli Çukur kuzeybatı karlı (0,32)
const GATE_MAP = 'sahneler/diyar_haritasi.webp', GATE_MX = { 1: 71, 2: 96, 3: 44, 4: 21 };
// 11 / R031. Bölge işaretleri mevcut 25 aşamalı panoramayı açar.
// Doğrudan savaş kısayolu da aynı aşamanın hazırlık ekranına gider.
function routeOverview(Z, stages, T, stars) {
  const focus = stages.slice().reverse().find(s => stageOpen(S, s.id, T));
  const boss = stages[stages.length - 1]?.gate;
  const pins = ZONES.map(z => {
    const open = zoneOpen(z.id), route = zoneStages(z.id, T);
    const earned = route.reduce((n, x) => n + (stars[x.id] || 0), 0);
    const info = open ? `${earned}/${route.length * 3} ★` : 'Kilitli';
    return `<button type="button" class="road-pin road-z${z.id}" data-a="zone" data-z="${z.id}" ${open ? '' : 'disabled'} ${z.id === Z.id ? 'aria-current="location"' : ''}>
      <span>${esc(z.name)}</span><small>${open ? '' : ri('lock')}${info}</small>
    </button>`;
  }).join('');
  return `<div class="road-view">
    <div class="road-land" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <svg class="road-trace" aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none">
      <path d="M142 385 Q228 390 255 305 T300 221 Q359 119 478 139 T635 125 Q754 135 786 221 C723 232 751 275 636 318 S590 479 468 439 Q465 307 395 305 T300 221"/>
    </svg>
    <i class="road-keep" aria-hidden="true">${boss ? mobImg(boss, false, 'road-foe') : ''}</i>
    ${pins}
    <div class="road-go">
      ${focus ? `<button data-a="stage" data-id="${focus.id}" data-t="${T}" aria-label="Savaş öncesi · ${esc(Z.name)} · ${focus.n}. ${esc(focus.name)}">Savaşa gir <small>· ${focus.n}</small></button>` : ''}
      <button data-a="diyarMap" data-from="zones">Diyar Haritası</button>
    </div>
  </div>`;
}
function gateZones() {
  const T = PV.tier, SS = starsOf(S, T);
  if (!zoneOpen(GV.zone)) GV.zone = Math.max(1, ...ZONES.filter(z => zoneOpen(z.id)).map(z => z.id)); // kademe değişince açık olan en ileri bölge
  const Z = ZONES[GV.zone - 1], stages = zoneStages(Z.id, T), total = stages.reduce((a, s) => a + (SS[s.id] || 0), 0);
  if (!GV.detail && hooks.seferMap) {
    return `<div class="road-atlas">${tierBar()}${bagNote()}${T ? tierNote(T) : ''}${routeOverview(Z, stages, T, SS)}</div>`;
  }
  const tiles = stages.map(s => {
    const open = stageOpen(S, s.id, T), st = SS[s.id] || 0;
    return `<button class="st ${s.kind} ${s.gate ? 'pic' : ''} ${open ? '' : 'lock'}" data-a="stage" data-id="${s.id}" data-t="${T}">${s.gate ? mobImg(s.gate, false, 'tile') : ''}<b>${s.n}</b>${open ? (s.kind === 'boss' && !bossAvailable(S, s.id, T) ? '<span>YARIN</span>' : stars(st)) : `<span class="ri">${svg('lock')}</span>`}</button>`;
  }).join('');
  // Bölgeler en üstte, tek satırda; seçili bölgenin manzarası sayfanın arka planı olur (index.html: .zbg)
  const harita = hooks.seferMap?.({ Z, T, stages, SS }) || ''; // Sefer haritası (ui-kesif.js): panorama + düğümler; yoksa eski ızgara
  if (!harita) requestAnimationFrame(stgSigdir); // B3 tur 5: çizimden sonra ızgara tam satıra (667)
  const mapBg = new URL(GATE_MAP, location.href).href; // P28: seçili bölgenin coğrafyası ortada (GATE_MX); mutlak adres (değişken css/ altından çözülmesin)
  return `<div class="zbg z${Z.id}${harita ? ' sfr' : ''}"${mapBg ? ` style="--p24map:url(${mapBg});--p24mx:${GATE_MX[Z.id] ?? 50}%"` : ''}><div class="sub zonerow">${ZONES.map(z => `<button data-a="zone" data-z="${z.id}" class="${z.id === GV.zone ? 'on' : ''}" ${zoneOpen(z.id) ? '' : 'disabled'}>${ri(zoneOpen(z.id) ? 'zone' + z.id : 'lock')}<span>${z.name}</span>${zoneOpen(z.id) ? `<em class="zr-yil">${zoneStages(z.id, T).reduce((n, x) => n + (SS[x.id] || 0), 0)}/${stages.length * 3} ★</em>` : ''}</button>`).join('')}</div>${tierBar()}${bagNote()}
    ${harita ? (T ? tierNote(T) : '') : `<h3>${Z.name}${T ? ` (${STAGE_TIERS[T].name})` : ''} <span class="mut">· Sv. ${T ? STAGE_TIERS[T].lvl : `${Z.lv[0]}-${Z.lv[1]}`} · ${total}/${stages.length * 3} ★</span></h3>${T ? tierNote(T) : `<p class="mut">${Z.desc}</p>`}${hooks.zoneInfo?.(Z.id) || ''}`}
    ${harita || `<div class="stg wide">${tiles}</div><span class="stg-ipucu" hidden aria-hidden="true"></span><p class="mut">Bir aşamaya dokun. 5, 10, 15, 20 ve 25 kapı aşamasıdır; taçlı olanlar günlük boss'tur (eşsiz eşya ve iz verir).</p>`}</div>`;
}
// B3 tur 5 (G2): 667×375'te aşama ızgarası (.stg.wide) satır satır kaydırılır; uzun bölge açıklaması (ör. Sisli Çukur, 3 satır) ızgarayı
// aşağı itince ikinci satır pencerenin altında yarım kalıyordu → ızgara yüksekliği sayfada kalan alana TAM satır olarak yuvarlanır (en az 1).
// B3 T9 (B): 667'de ızgara kalan alanı TAM kullanır: sığan satır sayısı (en az 44 px) bulunur, satırlar alanı dolduracak kadar uzar (altta boş
// panel kalmaz); sığmayan aşamalar için ızgaranın altında "▾ 19–25" ipucu (kaydırınca güncellenir; en alttayken "▴ 1–9").
function stgSigdir() {
  const g = document.querySelector('#win .zbg > .stg.wide'), pg = document.getElementById('page');
  if (!g || !pg) return;
  const ip = g.parentElement.querySelector('.stg-ipucu');
  for (const k of ['max-height', 'background-size', '--stg-sat']) g.style.removeProperty(k);
  if (ip) ip.hidden = true;
  if (!document.documentElement.classList.contains('narrow') || getComputedStyle(g).overflowY !== 'auto') return;
  const tl = [...g.children]; if (!tl.length) return;
  const satir = new Set(tl.map(t => t.offsetTop)).size, ara = parseFloat(getComputedStyle(g).rowGap) || 0;
  const kalan = Math.floor(pg.getBoundingClientRect().bottom - g.getBoundingClientRect().top - 2);
  const n = Math.max(1, Math.min(satir, Math.floor((kalan + ara) / (44 + ara))));
  const sat = Math.max(44, Math.min(60, Math.floor((kalan - (n - 1) * ara) / n))), h = n * sat + (n - 1) * ara;
  g.style.setProperty('--stg-sat', sat + 'px');
  g.style.setProperty('max-height', h + 'px', 'important');
  if (g.scrollHeight > h + 2) g.style.setProperty('background-size', `6px ${Math.max(18, Math.round(h * h / g.scrollHeight))}px, 6px 100%`, 'important');
  if (!ip) return;
  const no = t => t.querySelector('b')?.textContent || '';
  const guncelle = () => { const r = g.getBoundingClientRect(), alt = tl.filter(t => t.getBoundingClientRect().top >= r.bottom - 6), ust = tl.filter(t => t.getBoundingClientRect().bottom <= r.top + 6);
    const L = alt.length ? alt : ust; ip.hidden = !L.length; if (L.length) ip.textContent = `${alt.length ? '▾' : '▴'} ${no(L[0])}–${no(L[L.length - 1])}`; };
  guncelle(); g.onscroll = guncelle;
}
addEventListener('resize', () => requestAnimationFrame(stgSigdir));
ACT.zone = d => {
  const id = +d.z;
  if (!ZONES.some(z => z.id === id) || !zoneOpen(id)) return;
  GV.zone = id;
  GV.detail = true;
  redraw();
};
ACT.routeOverview = () => { GV.detail = false; redraw(); };
ACT.stage = d => { if (!d || !d.id) return; const t = +d.t || 0; if (!stageOpen(S, d.id, t)) return toast(t > 0 && S.lvl < 65 && !S.p35TierLegacy?.[t-1] ? 'Üst kademe 65. seviyede açılır.' : 'Kilitli: önce bir önceki aşama geçilmeli.'); openStageVs(d.id, t); };

const card = (pic, name, desc, chips, btn, tone = 'violet') => `<div class="row">${med(pic, tone)}<div class="grow"><b>${name}</b><br><span class="mut">${desc}</span><div class="chips">${chips.map(c => `<span class="chip">${c}</span>`).join('')}</div></div>${btn}</div>`;
const enter = (m, ok, label = 'Gir') => `<button class="btn red" data-a="mode" data-m="${m}" ${ok ? '' : 'disabled'}>${label}</button>`;
const lockChip = key => locked(key) ? [`Kilitli · Sv. ${UNLOCK[key]}`] : [];
function gateDungeons() {
  const weekend = weekDay(now()) >= 5 || DEV;
  return `${modBanner()}<div class="hint">Giriş koşulları zindana göre değişir. Düşmanlar seviyene göre kurulur.</div>
    ${card('well', 'Avcı Seferi', `${RULES.well.waves} dalga dayan. Geçtiğin her dalga bir bileği taşı verir.`, [...lockChip('well'), `Bugün ${used('well')}/${RULES.well.daily}`, `En iyi ${S.wellBest}/${RULES.well.waves} dalga`], enter('well', !locked('well') && used('well') < RULES.well.daily))}
    ${depthRow(lockChip('depth'), enter('depth', !locked('depth') && S.depth < CLIMB.floors))}
    ${card('depth', 'Kül Kulesi', `Bölgelerin bittiği yerde başlar. Sonsuz kat; her ${KULE.bossEvery} katta Küllerin Tarikatı’nın bir adsızı bekler. Katlar sıfırlanmaz.`, [...(S.lvl < KULE.unlock ? [`Kilitli · Sv. ${KULE.unlock}`] : []), `Sıradaki kat ${(S.kule || 0) + 1}`, `${KULE.energy} enerji`, ...(isBossFloor((S.kule || 0) + 1) ? [adsizName((S.kule || 0) + 1)] : [])], enter('kule', S.lvl >= KULE.unlock), 'red')}
    ${card('rift', 'Gök Yarığı', 'Yalnızca cumartesi ve pazar açılır. Kader Çarkı için parça verir.', [...lockChip('rift'), weekend ? 'Açık' : 'Hafta sonu açılır', `Bugün ${used('rift')}/${RULES.rift.daily}`], enter('rift', !locked('rift') && weekend && used('rift') < RULES.rift.daily))}
    ${card('sealroom', 'Mühürlü Oda', `Bir Mühür Taşı harcar; rastgele bir Boss çıkar. Eşsiz şansı ${RULES.seal.unique} kat, günlük sınır yok.`, [...lockChip('seal'), `${ri('seal')} Mühür Taşı ${S.seals}`], enter('seal', !locked('seal') && S.seals > 0))}`;
}
function gateEvents() {
  const D = cur().data;
  if (!D) return loading;
  const w = D.war, a = D.akin, sg = D.siege;
  const bar = w ? (() => { const t = Math.max(1, w.now.ocak + w.now.sancak), o = 100 * w.now.ocak / t; return `<div class="warbar"><i style="width:${o}%;background:${FACTIONS.ocak.color}"></i><i style="width:${100 - o}%;background:${FACTIONS.sancak.color}"></i></div><div class="sub"><b style="color:${FACTIONS.ocak.color}">${FACTIONS.ocak.name} ${fmt(w.now.ocak)}</b><span class="sp"></span><b style="color:${FACTIONS.sancak.color}">${fmt(w.now.sancak)} ${FACTIONS.sancak.name}</b></div>`; })() : '';
  return `${hooks.baskinCard?.(D.baskin) || ''}${hooks.yeminCard?.() || ''}<h3 style="margin-top:10px">Büyük Sefer <span class="mut">· haftalık taraf savaşı</span></h3>${bar}
    <p class="mut">Kazandığın her savaş tarafına puan yazar (bu hafta katkın: <b>${w ? fmt(w.mine) : 0}</b>). Haftayı kazanan taraf ${warBonusLine} düşürür.
    ${w?.winner ? `Geçen haftanın galibi: <b style="color:${FACTIONS[w.winner].color}">${FACTIONS[w.winner].name}</b>.` : ''} ${w?.buff ? '<b class="up">Drop bonusun etkin.</b>' : ''}</p>
    <section class="raid-score" aria-labelledby="raid-title">
      <h3 id="raid-title">Akın · Dalga Skor Yarışı</h3>
      <p>4 saatte bir, 1 saat açık · ${RULES.akin.waves} dalgada en çok yaratığı kes</p>
      <div class="raid-records" role="list" aria-label="Akın sıralaması">
        ${a?.top?.length ? a.top.map((r, i) => `<div role="listitem" class="${r.me ? 'mine' : ''}">
          <span>${i + 1}.</span><b>${esc(r.name)}</b><small>${esc(FACTIONS[r.faction].name)}</small>
          <strong>${fmt(r.score)} puan</strong>
        </div>`).join('') : '<p>Henüz puan yok.</p>'}
      </div>
      <p class="raid-prizes">${raidPrizes()}</p>
      <div class="raid-join">
        <span>${a?.open ? 'Açık' : 'Kapalı'} · ${raidCost(a)}</span>
        ${enter('akin', !!a?.open && (a.used || 0) < 3 && !locked('arena'), 'Katıl')}
        ${locked('arena') ? `<span>${lockNote('arena')}</span>` : ''}
      </div>
    </section>
    <h3 style="margin-top:10px">Hisar Kuşatması <span class="mut">· haftalık klan yarışı</span></h3>
    <div class="row">${med('siege', 'red')}<div class="grow"><b>Hisar muhafızlarına saldır</b><br><span class="mut">4 dalga savunucu. Puanın klanının kuşatma skoruna yazılır.</span><div class="chips">${lockChip('siege').map(c => `<span class="chip">${c}</span>`).join('')}${hisarOpen(Date.now()) != null ? `<span class="chip up">Kuşatma penceresi ${S.weekly.hisar || 0}/${HISAR.tries}</span>` : `<span class="chip">Bu hafta ${S.weekly.siege || 0}/3</span>`}${S.clan ? '' : '<span class="chip">Klan gerekli</span>'}</div></div>${enter('siege', !locked('siege') && !!S.clan && (hisarOpen(Date.now()) != null ? (S.weekly.hisar || 0) < HISAR.tries : (S.weekly.siege || 0) < 3), 'Saldır')}</div>
    ${sg?.top.length ? `<div class="board">${sg.top.map((r, i) => `<div class="${r.mine ? 'me' : ''}"><span>${i + 1}.</span><b style="color:${FACTIONS[r.faction].color}">${esc(r.name)}</b><span>${fmt(r.score)}</span></div>`).join('')}</div>` : '<p class="mut">Bu hafta henüz kuşatma puanı yok.</p>'}`;
}
function gatePvp() {
  if (locked('arena')) return `<div class="hint">${ri('lock')} Meydan: ${lockNote('arena')}</div>`;
  const D = cur().data;
  if (!D) return loading;
  const A = S.arena, left = ARENA.tickets + (S.daily.arenaBonus || 0) + myPerks().tickets - used('arena'), free = !A.opp.length || now() - A.oppAt >= ARENA.refreshMs;
  const h = hourOf(now()), liveOpen = h === 13 || h === 21 || DEV;
  return `<h3>Meydan <span class="mut">· ${leagueOf(A.rating).name} ligi · ${A.rating} puan · toplam ${A.wins} galibiyet / ${A.losses} yenilgi</span></h3>${seasonHead()}
    <div class="sub"><b>Bugünkü hakkın: ${left}</b><span class="sp"></span><button data-a="rank">${ri('rank')}Sıralama</button><button data-a="arenaRefresh">Rakipleri yenile${free ? '' : ` (${ri('akce')}${ARENA.refreshCost} akçe)`}</button></div>
    ${A.opp.map((o, i) => `<div class="row"><div class="prow">${o.units.map(u => unitImg(u)).join('')}</div><div class="grow"><b style="color:${FACTIONS[o.faction].color}">${esc(o.name)}</b><br><span class="mut">Sv. ${o.lvl} · Güç ${fmt(o.power)} · ${ilvTag(o.il)} · ${o.rating} puan</span>${oppTags(o)}</div><button class="btn red" data-a="arenaVs" data-i="${i}" ${left > 0 ? '' : 'disabled'}>Dövüş</button></div>`).join('') || '<p class="mut">Rakip kalmadı. Listeyi yenile.</p>'}
    <p class="mut">Rakibin karakterini yapay zekâ oynar. Sana saldırılınca da karakterini yapay zekâ savunur: eşyanı ve yeteneklerini Karakter ekranında düzenle. <button class="btn sm" data-a="party">Karakter</button></p>
    <h3 style="margin-top:10px">Canlı Meydan <span class="mut">· 13:00 ve 21:00 · hamle süresi 15 sn</span></h3>
    <div class="row">${med('timer', 'blue')}<div class="grow"><b>Süreli düello</b> <span class="chip">${S.arena.live ?? 1000} puan</span><br><span class="mut">Ayrı sıralama, daha çok şan. Bu sürümde rakibi yapay zekâ oynar.</span><div class="chips">${lockChip('live').map(c => `<span class="chip">${c}</span>`).join('')}<span class="chip">${liveOpen ? 'Pencere açık' : 'Pencere kapalı'}</span></div></div><button class="btn red" data-a="liveFind" ${!locked('live') && liveOpen && left > 0 ? '' : 'disabled'}>Eşleş</button></div>
    <h3 style="margin-top:10px">Sancak Savaşı <span class="mut">· 3 raunt, tek kahramanla</span></h3>
    <div class="row">${med('banner', 'red')}<div class="grow"><b>Karakterinle sancağını savun</b><br><span class="mut">3 yapay müttefik ve karşı taraf. Kazandığın her raunt şan ve sefer puanı verir. Müttefikleri ve rakipleri bu sürümde yapay zekâ oynar.</span><div class="chips">${lockChip('banner').map(c => `<span class="chip">${c}</span>`).join('')}<span class="chip">Bugün ${used('banner')}/5</span></div></div>${enter('banner', !locked('banner') && used('banner') < 5, 'Seç')}</div>`;
}
ACT.arenaRefresh = async () => { const r = await run('arena.list', { refresh: true }); if (r) redraw(); };
// ---------- VS ekranı ----------
// cfg: { title, left:[birim], waves:[[birim]]|null, desc, rules:[html], args, energy, cost, sweep, pick, back, extra }
// Sol taraf: karakterin tek kahramanı (sürüm 12: parti ve dizilim yok)
let VS = null;
const vsLeft = () => VS.left || partyUnits(S);
function openVs(cfg) { savasOnYukle(); v15Yukle('portre'); v16Yukle('kit'); VS = { auto: otoPref() && !['arena', 'live', 'banner', 'anit'].includes(cfg.args?.mode), ...cfg }; openWin({ title: cfg.title, back: 'vsBack', scr: 'vs', render: renderVs }); } // 20 Kas: son OTO tercihi hatırlanır (PvP'de kapalı başlar)
// Öğretici: Dev Solucan'a karşı (ui-ogretici.js çocuğun diyaloğundan açar)
ACT.wormGo = () => openVs({ title: 'Dev Solucan', foe: 'Dev Solucan <span class="mut">· Nessa’yı yuttu</span>', waves: soloWaves([[mobUnit('devsolucan', Math.max(2, S.lvl))]], 'worm'), args: { mode: 'worm' }, rules: ['Ateş onu yakar (zayıflığı)', 'Yarı canında topraktan yeniden fırlar', 'Zafer: Nessa kurtulur, 600 akçe ve bileği taşları'] });
ACT.vsBack = () => {
  const mode = VS?.args?.mode;
  if (mode === 'clanboss') return ACT.clan({ tab: 'av' });
  if (['arena', 'live', 'banner'].includes(mode)) return ACT.meydan({ tab: 'fight' });
  ACT.gate({ tab: GV.tab === 'pvp' ? 'zones' : GV.tab, zone: GV.zone, returnTo: GV.returnTo });
};
// 20 Kas: VS ekranında yaratığın zayıf (▲, +%RULES.weak hasar alır) ve dirençli (▼) elementleri; yalnız yaratıklarda (PvE)
const EL_TXT = { fire: 'Ateş', ice: 'Buz', bolt: 'Yıldırım' };
const elChips = u => { if (u.cls) return ''; const w = u.weak && EL_TXT[u.weak] ? `<i class="elc w el-${u.weak}" title="Zayıflığı: ${EL_TXT[u.weak]} (+%${RULES.weak} hasar alır)">▲ ${EL_TXT[u.weak]}</i>` : '', r = Object.keys(EL_TXT).filter(k => (u.res?.[k] || 0) > 0 && k !== u.weak).map(k => `<i class="elc r el-${k}" title="${EL_TXT[k]} direnci %${Math.round(u.res[k] * 100)}">▼ ${EL_TXT[k]}</i>`).join(''); return w || r ? `<span class="elcs">${w}${r}</span>` : ''; };
// Sağ taraf: yaratıklar türe göre gruplanır; kahraman birimleri tek tek gösterilir (aynı sınıftan iki kahraman olabilir)
// 23 Kas (M4 maketi, olcu-vs.md): sol tam boy kahraman, orta VS arması + koşul kartı, sağ ana düşman çizimi, altta dalga kartları ve eylem şeridi
const vsMain = units => units.reduce((m, u) => !m ? u : (u.boss && !m.boss) || (u.captain && !m.boss && !m.captain) || ((!!u.boss === !!m.boss && !!u.captain === !!m.captain) && power(u) > power(m)) ? u : m, null);
// Tam boy çizim ve portre aynı görünümü kullanır. Eski kayıtlarda look alanı bulunmayabilir.
const vsGender = c => (c.look?.gender ?? c.gender) === 'f' ? 'f' : 'm';
const V15_SINIF = { warrior: 'savasci', rogue: 'suikastci', mage: 'buyucu', priest: 'sifaci' };
function vsPortre() {
  const c = S.char, key = c && V15_SINIF[c.cls];
  if (!key) return '';
  const gender = vsGender(c);
  return heroBust(c.race || S.faction, c.cls, gender) || v15Url(`portre-${key}-${gender === 'f' ? 'kadin' : 'erkek'}`);
}
const vsArt = (u, mine) => { if (!u) return ''; if (mine && S.char) { const pv = vsPortre(); if (pv) return `<span class="vs2-img v15p"><img src="${pv}" alt="" draggable="false"></span>`; const t3 = t3Mi(S.char.cls || u.cls, S.lvl, vsGender(S.char), S.faction) && t3Resim(S.faction, () => { if (document.querySelector('#win .vs2')) redraw(); }); if (t3) return `<img class="vs2-img hero2b p26-t3" src="${t3}" alt="" draggable="false">`; const s = sprUrl(S.char.race || S.faction, S.char.cls, vsGender(S.char)); if (s) return `<img class="vs2-img hero2b" src="${s}" alt="" draggable="false">`; }
  return u.cls ? heroImg(u.cls, true, 'vs2-img', u.faction || S.faction, u.wm || DEF_W[u.cls], u.cape || null, u.v || 0) : mobImg(u.mob, true, 'vs2-img'); };
const rankTxt = u => u.boss ? 'Boss' : u.captain ? 'Dalga Lideri' : u.elite ? 'Azılı' : u.cls ? (CLASSES[u.cls]?.name || '') : 'Yaratık';
const waveCard = (w, i) => { const g = {}; w.forEach((u, j) => { const k = u.cls ? 'h' + j : u.mob + (u.captain && u.elite ? ':avci-c' : u.elite ? ':e' : ''); (g[k] || (g[k] = { u, n: 0 })).n++; }); const m = vsMain(w), lead = m.boss || m.captain;
  const txt = Object.values(g).map(x => x.u === m && lead ? 'Lider' : `×${x.n} ${esc(x.u.name)}`).join(' + ');
  return `<div class="vs2-wv${lead ? ' lead' : ''}">${unitImg(m, 'vs2-wp')}<span><b>${i + 1}. Dalga</b><small>${txt}</small></span></div>`; };
// B3: VS kartı karşılaştırma satırları (Can / Saldırı; birimin savaşta kullanılan gerçek değerleri — yalnız görünüm)
// B3 T12 (B): VS kartı = başlık (ad · alt bilgi) → büyük portre → portrenin YANINDA stat sütunu (Güç / Can / Saldırı; portreyi örtmez).
// Güç: tarafın savaş gücü (eskiden başlık rozetindeydi; değer aynı).
const vsStat = (u, pw) => u && u.maxHp ? `<div class="vs2-st">${pw ? `<span>Güç</span><b class="vs2-gc">${fmt(pw)}</b>` : ''}<span>Can</span><b>${fmt(u.maxHp)}</b><span>Saldırı</span><b>${fmt(Math.max(u.atk || 0, u.mag || 0))}</b></div>` : pw ? `<div class="vs2-st"><span>Güç</span><b class="vs2-gc">${fmt(pw)}</b></div>` : '';
const p23 = () => document.documentElement.classList.contains('p23');
// Savaşın yapılacağı yerin boyalı arka planı (pickBg ile aynı seçim); resim inince yerinde dolar
function vsBg(c) {
  if (!p23()) return '';
  let kind = '', def = null; try { if (c.args?.stage) { def = stageDef(c.args.stage, c.args.tier || 0); kind = def?.env || ''; } } catch { }
  const id = vsArkaId(kind, c.args?.mode || '', S.faction, def ? { zone: def.zone, boss: def.kind === 'boss' } : null); // P28: bölge → zemin
  vsArkaUrl(id).then(u => { if (u) document.querySelectorAll(`.vs2-bg[data-bg="${id}"]`).forEach(e => { e.style.backgroundImage = `url(${u})`; e.classList.add('on'); e.parentElement?.style.setProperty('--vs2-yer', `url(${new URL(u, location.href).href})`); }); }); // B3 T12 (B): aynı zemin portre kutularında net (yalnız görünüm)
  return `<div class="vs2-bg" data-bg="${id}"></div>`;
}
// Sefer hazırlığı. Kimlik, düşman ve ödül listesi aynı gerçek aşamadan gelir.
function stageFigure(me) {
  if (!S.char) return vsArt(me, true);
  const race = S.char.race || S.faction, cls = S.char.cls || me.cls;
  const sex = vsGender(S.char);
  return duelFigure(race, cls, sex) || vsArt(me, true);
}
export function duelFigure(race, cls, sex, player = true) {
  const src = sprUrl(race, cls, sex);
  if (!src) return '';
  const [x,y,r,b] = sprBox(race, cls, sex) || [0,0,512,768];
  if (player && race === S.faction && S.char) {
    requestAnimationFrame(() => {
      const im = document.querySelector('#win .duel-card.player figure img');
      if (im?.getAttribute('src') === src) paintLook(im, race, cls, sex, S.char.look || S.char);
    });
  }
  return `<figure style="--sw:${r-x};--sh:${b-y};--x:${-100*x/512}%;--y:${-100*y/768}%">
    <img src="${src}" draggable="false" alt="${esc(CLASSES[cls].name)}">
  </figure>`;
}
ACT.stageDetails = () => {
  if (!VS?.waves?.length && !['well','akin'].includes(VS?.args?.mode)) return;
  VS.details = !VS.details;
  redraw();
};
function stageBriefing({c,left,me,pw,foe,fpw,hv,can,gnm,meName,meSub,foeName,foeSub}) {
  const rival = c.args?.mode === 'arena' ? S.arena.opp[c.args.opp] : null;
  const art = !c.details && rival && duelFigure(...rivalKey(rival, foe), false);
  const rescue = c.args?.mode === 'worm' && S.tut && !S.tut.end && TUT_STEPS[S.tut.s] === 'worm';
  const capped = c.args?.stage && S.daily?.day === dayKey(now()) && farmRuns(S) >= ENERGY.dailyBattleCap;
  const side = (who,art,name,meta,u,score) => `<article class="duel-card ${who}" aria-label="${who === 'player' ? 'Karakterin' : 'Rakip'}">
    <div class="duel-art">${art}</div>
    <div class="duel-id"><b class="duel-name">${name}</b><span class="duel-meta">${meta}</span></div>
    ${vsStat(u, score)}
  </article>`;
  const portrait = c.details && vsPortre();
  const detail = c.details && `<div class="duel-facts">
    <section aria-label="Savaş koşulları" tabindex="0">
      <div class="duel-profile">
        ${portrait ? `<img src="${portrait}" alt="" draggable="false">` : ''}
        <div><b>${meName}</b><span>${meSub}</span></div>
      </div>
      <h3>Savaş koşulları</h3>${(c.rules || []).map(t=>`<p>${t}</p>`).join('')}
      ${c.desc ? `<p>${c.desc}</p>` : ''}${c.extra || ''}${vsCoefs(left, c.waves, true)}</section>
    <section aria-label="Dalgalar" tabindex="0"><h3>Dalgalar</h3>${c.waves.map(waveCard).join('')}${gnm}</section>
  </div>`;
  return `<div class="stage-brief${rescue ? ' rescue-brief' : ''}">${vsBg(c)}
    <header class="duel-top">
      ${rescue ? '<span>Öğretici</span>' : '<button data-a="vsBack">‹ <span>Geri</span></button>'}
      <h2><span>Savaş hazırlığı</span> · <span>${esc(c.title)}</span></h2>
      <span>${ri('energy')} ${energyNow().e}/${ENERGY.max}</span>
    </header>
    ${c.details ? detail : `<div class="duel">
      ${side('player',stageFigure(me),meName,meSub,me,pw)}
      <div class="duel-mid"><b translate="no">VS</b>
        ${rescue ? '<span class="duel-task">Nessa’yı kurtar</span>' : ''}
        ${rescue ? `<small>${c.auto ? 'Otomatik' : 'Elle savaş'}</small>` : `<button data-a="vsAuto" aria-label="Otomatik savaş" aria-pressed="${c.auto}">Oto${c.auto ? ' ✓' : ''}</button>`}
        ${c.sweep && !capped ? '<button data-a="sweep" data-n="5" aria-label="Seri savaş ×5">Seri ×5</button><button data-a="sweep" data-n="10" aria-label="Seri savaş ×10">Seri ×10</button>' : ''}
      </div>
      ${side('enemy',art || vsArt(foe),rival ? esc(rival.name) : foeName,
        rival ? `${foeSub} · ${fmt(rival.rating)} puan` : c.args?.mode === 'clanboss' ? c.rules[0] : foeSub + elChips(foe),foe,fpw)}
    </div>`}
    <footer class="duel-actions">
      ${rescue ? '' : '<button data-a="vsForm">Karakter</button>'}
      <button class="btn vs2-b1" data-a="vsStart" ${capped ? 'disabled data-daily-cap' : can ? '' : 'disabled'}>${capped ? 'Günlük sefer hakkı bitti' : c.startLabel || 'Savaşa başla'}${!capped && c.energy ? ` ${ri('energy')} ${c.energy}` : ''}</button>
      ${capped ? '' : (hv?.serit || '') + (hv?.btn || '')}
      ${rescue ? '' : `<button data-a="stageDetails" aria-expanded="${!!c.details}">${c.details ? 'Savaş hazırlığı' : 'Ayrıntılar'}</button>`}
    </footer>
  </div>`;
}
function renderVs() {
  const c = VS, left = vsLeft(), me = left[0];
  const pw = left.reduce((a, u) => a + power(u), 0);
  const all = c.waves ? c.waves.flat() : [], foe = all.length ? vsMain(all) : null, fpw = c.waves ? Math.max(...c.waves.map(w => w.reduce((a, u) => a + power(u), 0))) : 0;
  const hv = hooks.vsHav?.(c) || null; // Hızlı Av / ortak bekleme / keşif kilidi (ui-kesif.js)
  const can = c.can !== false && !hv?.kilit, mine = !c.left, gnm = c.loot ? ganimetSerit(c.loot, 'vs2-gnm') : ''; // O-3: ek satırla aynı sırada (boss ipucunun yanında)
  const meName = mine ? esc(S.name) : esc(me?.name || 'Senin tarafın'), meSub = me ? [me.lvl ? `Sv. ${me.lvl}` : '', FACTIONS[me.faction || S.faction]?.name, me.cls ? CLASSES[me.cls]?.name : ''].filter(Boolean).join(' · ') : '';
  const krAlt = mine && !!c.waves; // B3 Tur 14 (yalnız yerleşim): Karakter düğmesi portrenin üstünden alt satıra, Başla'nın yanına (44 px)
  const others = left.length > 1 ? `<div class="vs2-ek">${left.slice(1).map(u => unitImg(u)).join('')}</div>` : '';
  const foeName = foe ? esc(foe.name) : (c.foe || 'Düşman'), foeSub = foe ? [foe.lvl ? `Sv. ${foe.lvl}` : '', rankTxt(foe)].filter(Boolean).join(' · ') : '';
  if (mine && ['well', 'akin'].includes(c.args?.mode)) return waveBriefing(c, left, can, gnm, meName, pw);
  if ((c.args?.stage || ['worm', 'arena', 'clanboss'].includes(c.args?.mode)) && mine && me && foe) {
    return stageBriefing({c,left,me,pw,foe,fpw,hv,can,gnm,meName,meSub,foeName,foeSub});
  }
  return `<div class="vs vs2">${vsBg(c)}<div class="vside a"><div class="vs2-pl"><span><b>${meName}</b><small>${meSub}</small></span></div><div class="vs2-gv">${vsArt(me, mine)}${others}</div><div class="vs2-yan">${vsStat(me, pw)}${mine && !krAlt ? '<button class="vs2-kr" data-a="vsForm">Karakter</button>' : ''}</div></div>
    <div class="vmid"><b class="p27-vsa"><img src="img/p27/vs_amblem.webp" alt="VS" draggable="false"></b>${c.rules ? `<div class="vrules">${c.rules.map(r => `<div>${r}</div>`).join('')}</div>` : ''}${c.desc ? `<p class="vs2-not">${c.desc}</p>` : ''}${vsCoefs(left, c.waves)}<div class="vs2-mod">${c.sweep ? `<button class="btn vs2-b2" data-a="sweep" data-n="5">Seri ×5</button><button class="btn vs2-b2" data-a="sweep" data-n="10">×10</button>` : ''}<button class="btn vs2-b2 ${VS.auto ? 'on' : ''}" data-a="vsAuto" aria-pressed="${VS.auto}">Oto${VS.auto ? ' ✓' : ''}</button></div></div>
    <div class="vside b"><div class="vs2-pl"><span><b>${foeName}</b><small>${foeSub}${foe ? elChips(foe) : ''}</small></span></div><div class="vs2-gv">${foe ? vsArt(foe) : `<div class="hint vs2-bilinmez">${c.unknown || 'Düşmanlar savaş başlayınca belli olur.'}</div>`}</div><div class="vs2-yan">${vsStat(foe, fpw)}</div></div></div>
    ${c.extra || (gnm && c.waves) ? `<div class="vs2-extra${gnm && c.waves ? ' gnm' : ''}">${c.extra || ''}${c.waves ? gnm : ''}</div>` : ''}${hv?.serit || ''}
    <div class="vbtns vs2-alt">${c.waves ? `<span class="vs2-dl">${c.waves.length > 1 ? 'Dalgalar' : 'Düşman'}</span><div class="vs2-wvs">${c.waves.map(waveCard).join('')}</div>` : gnm ? gnm.replace('gnm-serit vs2-gnm', 'gnm-serit vs2-gnm alt') : '<span class="sp"></span>'}
      ${krAlt ? '<button class="btn vs2-kr vs2-kr2" data-a="vsForm">Karakter</button>' : ''}<button class="btn red big vs2-b1" data-a="vsStart" ${can ? '' : 'disabled'}>${c.startLabel || 'Başla'}${c.energy ? ` ${ri('energy', '#fff')} ${c.energy}` : ''}</button>${hv?.btn || ''}</div>`;
}
// O-3 / O-9: "Olası Ganimet" şeridi. Veri yalnız sunucudan: codex.stage { stage, tier } / codex.dungeon { mode, floor? } →
// loot: [{ id, tip, derece }] (en çok 4; olasılık yok). Mevcut ganimet ikonları (dropIco: eşya karesi / kaynak çinisi) ve
// nadirlik renkleri (gn gN; yalnız eşyalarda) kullanılır. Boş, yüklenmemiş ya da hatalı veride şerit hiç çizilmez (yer tutucu yok).
const GNM_AD = { yakut: ['gem', 'Yakut'], parca: ['shard_kor', 'Kader Çarkı parçası'] };
function gnmKalem(l) {
  if (!l || typeof l.id !== 'string') return null;
  if (l.tip === 'essiz') { const B = itemBase(l.id); return B ? { i: dropIco(l.id), ad: B.name, g: 2 } : null; } // id: 'u:<taban>' (eşsiz taban kimliği)
  if (l.tip === 'esya') return { i: dropIco('gear'), ad: 'Kademe eşyası', g: Math.max(0, Math.min(2, +l.derece || 0)) };
  if (GNM_AD[l.tip]) return { i: resTile(GNM_AD[l.tip][0], 'sm'), ad: GNM_AD[l.tip][1], g: -1 };
  return { i: dropIco(l.id), ad: dropLabel(l.id), g: -1 }; // taş, köz, mühür, muska, toz, iz
}
export function ganimetSerit(loot, cls = '') {
  const k = Array.isArray(loot) ? loot.map(gnmKalem).filter(Boolean).slice(0, 4) : [];
  if (!k.length) return '';
  return `<div class="gnm-serit ${cls}" role="group" aria-label="Olası Ganimet"><b class="gnm-bas">Olası Ganimet</b><div class="gnm-l">${k.map(x => `<span class="gnm-k${x.g >= 0 ? ` g${x.g}` : ''}">${x.i}<span class="gnm-ad${x.g >= 0 ? ` gn g${x.g}` : ''}">${esc(x.ad)}</span></span>`).join('')}</div></div>`;
}
// Önbellek: anahtar → loot (önizleme oyuncu kaydını değiştirmez; aşama/kat tablosu oturum içinde sabit). Hata önbelleğe girmez.
const GNM = new Map(), GNM_BEK = new Set();
export function ganimetIste(anahtar, op, args, bitti) {
  if (GNM.has(anahtar)) return GNM.get(anahtar);
  if (!GNM_BEK.has(anahtar)) {
    GNM_BEK.add(anahtar);
    act(op, args).then(r => { if (Array.isArray(r?.loot)) { GNM.set(anahtar, r.loot); bitti?.(r.loot); } }).catch(() => { }).finally(() => GNM_BEK.delete(anahtar)); // sessiz: hata/çevrimdışı → şerit yok
  }
  return null;
}
ACT.vsAuto = (_, button) => {
  VS.auto = !VS.auto;
  try { localStorage.setItem('dd_oto', VS.auto ? '1' : '0'); } catch { }
  // Hazırlıkta bu seçim yalnız düğmeyi değiştirir. Tam boy görselleri baştan yükleme.
  if (!button?.closest('.stage-brief')) return redraw();
  button.setAttribute('aria-pressed', String(VS.auto));
  button.textContent = VS.auto ? 'Oto ✓' : 'Oto';
};
ACT.vsCoef = () => showModal(`<h2>Saldırı Türleri</h2><div class="in" style="text-align:left">${vsCoefTable(vsLeft(), VS.waves)}</div>`, 'diyar-dialog diyar-coef');
ACT.vsStart = () => { if (!VS.sweeping) return startBattle(VS.args, VS.auto); };
// Karakter ekranı (eşya, yetenek, nitelik); geri düğmesi bu ekrana döner
ACT.vsForm = () => ACT.party({ back: 'vsReturn' });
ACT.vsReturn = () => { if (VS) openWin({ title: VS.title, back: 'vsBack', scr: 'vs', render: renderVs }); else ACT.hub(); };
ACT.sweep = async d => {
  const c = VS, view = cur(), count = Number(d.n);
  if (!c?.sweep || c.sweeping || view?.scr !== 'vs' || ![5, 10].includes(count)) return;
  const lv = S.lvl;
  c.sweeping = true;
  const buttons = document.querySelectorAll('#win [data-a=sweep], #win [data-a=vsStart]');
  for (const button of buttons) button.disabled = true;
  try {
    const r = await run('battle.sweep', { stage: c.args.stage, tier: c.args.tier || 0, n: count });
    if (!r || VS !== c || cur() !== view) return;
    const reason = r.dailyCap ? 'Günlük sefer hakkın bitti.' : r.bagFull ? 'Çantan doldu.' :
      r.runs < count ? 'Kalan savaşlar için enerjin yetmedi.' : '';
    showModal(`<h2>Seri Savaş</h2><div class="in">
      <div class="series-tally"><b>${esc(c.title)}</b><strong>${r.wins} zafer · ${r.runs - r.wins} yenilgi</strong>
        <span>${r.runs}/${count} savaş</span></div>
      ${reason ? `<p class="warn">${reason}</p>` : ''}
      <div class="series-gains"><span>${ri('xp')} ${xpGain(r.xp, lv)}</span><span>${ri('akce')} +${fmt(r.akce)} akçe</span>
        <span>${ri('energy')} Kalan enerji ${fmt(energyNow().e)}</span></div>
      ${r.levels ? levelUpNote(lv, S.lvl) : ''}
      ${lootBox(r.loot) || '<p class="mut">Bu seride eşya düşmedi.</p>'}
    </div><div class="mbtns"><button class="btn" data-a="closeModal">Tamam</button></div>`, 'diyar-dialog diyar-sweep series-result');
  } finally {
    c.sweeping = false;
    if (VS === c && cur() === view) redraw();
  }
};

function openStageVs(id, tier = 0) {
  const gk = `s:${id}:${tier}`, gl = ganimetIste(gk, 'codex.stage', { stage: id, tier }, l => { if (VS?.gnm !== gk) return; VS.loot = l; if (cur()?.scr === 'vs') redraw(); }); // O-3
  const d = stageDef(id, tier), SS = starsOf(S, tier), boss = d.kind === 'boss', ready = bossAvailable(S, id, tier), marks = boss ? S.marks[d.gate] || 0 : 0;
  const sweep = !boss && SS[id] === 3 && !locked('sweep');
  openVs({ title: `${d.n}. ${d.name}${tier ? ` (${STAGE_TIERS[tier].name})` : ''}`, foe: `Düşman <span class="mut">· Sv. ${d.lvl}</span>`, waves: soloWaves(d.waves, 'stage'), args: tier ? { stage: id, tier } : { stage: id }, energy: d.energy, sweep, can: !boss || ready,
    rules: [`${stars(1)} Aşamayı geç`, `${stars(2)} Can > %25`, `${stars(3)} Can > %50`, ...(!tier && id === '1-5' && !SS[id] && S.char?.cls === 'priest' ? ['Kapı kaptanı öncesi: Karakter ekranında serbest nitelik puanlarını dayanıklılık ve saldırı/şifa ihtiyacına göre dağıt; Can ve Mana iksirlerini hazırla.'] : [])],
    desc: d.lvl > S.lvl + 1 ? `<span class="warn">Seviyen (${S.lvl}) bu aşama için düşük.</span>` : !boss && SS[id] === 3 && locked('sweep') ? `Seri savaş ${UNLOCK.sweep}. seviyede açılır.` : !boss && SS[id] !== 3 ? '3 yıldızla geçersen seri savaş açılır.' : '',
    gnm: gk, loot: gl,
    extra: boss ? `<div class="hint">${SS[id] ? `Günlük hak: <b class="${ready ? 'up' : 'down'}">${ready ? '1/1' : '0/1 — 00:00’da yenilenir'}</b>` : 'İlk geçişe kadar serbestçe denenir; sonra günde 1 hak.'} · ${ri('mark')} İz: <b>${marks}/${BOSS_PITY}</b> ${marks >= BOSS_PITY ? `<button class="btn sm green" data-a="exchange" data-boss="${d.gate}">Eşsizle takas et</button>` : ''}<br>Eşsizler: ${(MOBS[d.gate]?.uniques || []).map(u => `<b class="gn g2">${itemBase(u).name}</b>`).join(', ')}</div>` : '' });
}
// Önizleme harcama yapamaz. Aşama ekranında seçim ve onay ayrı dokunuşlardır.
ACT.exchange = d => {
  const boss = d?.boss, M = MOBS[boss];
  if (!M?.boss || !M.uniques?.length) return;
  const preview = d.preview === '1', marks = S.marks[boss] || 0;
  const reason = preview ? (marks < BOSS_PITY ? `${BOSS_PITY - marks} iz eksik` : 'Takas için aşamayı aç')
    : marks < BOSS_PITY ? 'İz yetersiz' : S.items.length >= BAG_LIMIT ? 'Çanta dolu' : '';
  const choices = M.uniques.map(b => {
    const it = { b, g: G_UNIQUE, p: 0 };
    return `<button class="ibtn" data-a="exchangePick" data-b="${esc(b)}" aria-pressed="false">${ico(it)}<span>${itemLine(it)}</span></button>`;
  }).join('');
  showModal(`<h2>İz Takası${preview ? ' · Önizleme' : ''}</h2>
    <div class="in"><p class="exchange-stock"><b>${esc(M.name)}</b><span>${ri('mark')} ${fmt(marks)} / ${BOSS_PITY} iz</span></p>${choices}</div>
    <div class="mbtns"><span role="status">Eşsiz eşya seç${reason ? ' · ' + reason : ''}</span>
    <button class="btn" ${preview ? `data-a="mob" data-id="${esc(boss)}"` : 'data-a="closeModal"'}>${preview ? 'Geri' : 'Vazgeç'}</button>
    ${preview ? '' : `<button class="btn green" data-a="exchangeDo" data-boss="${esc(boss)}" disabled>Takas et · ${BOSS_PITY} iz</button>`}</div>`, 'diyar-dialog diyar-exchange');
  document.querySelector('#modal .diyar-exchange').dataset.reason = reason;
};
ACT.exchangePick = (d, button) => {
  const box = button?.closest('.diyar-exchange');
  if (!box || box.dataset.busy) return;
  for (const e of box.querySelectorAll('[data-a=exchangePick]')) e.setAttribute('aria-pressed', String(e === button));
  const reason = box.dataset.reason;
  box.querySelector('[role=status]').textContent = itemBase(d.b).name + (reason ? ' · ' + reason : '');
  const confirm = box.querySelector('[data-a=exchangeDo]');
  if (confirm) confirm.disabled = !!reason;
};
ACT.exchangeDo = async (d, button) => {
  const box = button?.closest('.diyar-exchange');
  const b = box?.querySelector('[data-a=exchangePick][aria-pressed=true]')?.dataset.b;
  if (!b || box.dataset.busy || box.dataset.reason || !MOBS[d.boss]?.uniques?.includes(b)) return;
  box.dataset.busy = '1';
  button.disabled = true;
  try {
    const r = await run('boss.exchange', { boss: d.boss, b });
    if (!r) return;
    if (box.isConnected) closeModal();
    toast(`${itemBase(b).name} çantana eklendi.`);
    redraw();
  } finally {
    delete box.dataset.busy;
    button.disabled = false;
  }
};


const MODE_VS = {
  well: () => ({ title: 'Avcı Seferi', rules: [`${RULES.well.waves} dalga`, `Dalga başına ${RULES.well.stonePerWave} bileği taşı`, 'Kaybetsen de geçtiğin dalgalar sayılır'], unknown: `Seviyene göre karışık yaratıklar (Sv. ${Math.max(1, S.lvl - 3)}-${Math.min(65, S.lvl + 6)}).` }),
  depth: () => depthVs(), // kat ödülü ve haftanın düzeni: ui-pvp.js
  yemin: () => ({ title: 'Taş Yemini', foe: 'Küllerin Tarikatı', rules: ['İki halktan dört kahraman aynı grupta (yoldaşları yapay zekâ oynar)', `${YEMIN.waves} dalga, son dalgada Yemin Bozan`, 'Haftada bir zafer; kaybedersen aynı hafta yeniden denersin'], unknown: `Tarikat yaratıkları · Sv. ${yeminLevel(S)}`, left: null, back: null }),
  kule: () => { const f = (S.kule || 0) + 1, B = isBossFloor(f); return { title: `Kül Kulesi · ${f}. kat`, rules: [B ? `${adsizName(f)} bekliyor` : '2 dalga Tarikat yaratığı', `Kat kat sertleşir (can +%${Math.round(KULE.hpStep * 100)}/kat)`, 'Kat ödülü yalnız ilk geçişte'], unknown: `Küllerin Tarikatı · Sv. ${KULE.unlock}`, extra: `<div class="hint"><b>${f}. kat ödülü:</b> ${kuleRewards(f).map(d => d.t === 'akce' ? `${fmt(d.n)} akçe` : d.t === 'stone' ? `${d.n} taş` : d.t === 'yakut' ? `${d.n} yakut` : 'Nadir eşya').join(' · ')}</div>` }; },
  rift: () => ({ title: 'Gök Yarığı', rules: [`${RULES.rift.waves} dalga`, `Zafer: ${RULES.rift.shards[0]}-${RULES.rift.shards[1]} parça`, 'Parçalar Kader Çarkı’nda kırılır'], unknown: `Sv. ${S.lvl} yaratıklar.` }),
  seal: () => ({ title: 'Mühürlü Oda', rules: ['1 Mühür Taşı harcar', 'Rastgele bir boss', `Eşsiz şansı ${RULES.seal.unique} kat`], unknown: 'Hangi Boss’un çıkacağı kapı açılınca belli olur.' }),
  akin: () => ({ title: 'Akın', rules: [`${RULES.akin.waves} dalga, ${RULES.akin.turnCap} tur`, `Kesilen her yaratık ${RULES.akin.perKill} puan`, `${RULES.akin.stoneAt}+ puan: İnce taş`, `${RULES.akin.emberAt}+ puan: +1 Tav Közü`], unknown: 'Kalabalık ama zayıf yaratıklar.' }),
  siege: () => ({ title: 'Hisar Kuşatması', rules: [`${RULES.siege.waves} dalga muhafız`, `Dalga başına ${RULES.siege.perWave} puan`, `Zafer: +${RULES.siege.win} puan`], unknown: 'Hisar muhafızları (kahraman sınıfları).' }),
  banner: () => ({ title: 'Sancak Savaşı', rules: ['3 raunt = 3 kontrol noktası', 'Her nokta en fazla 80 hamle; sürede ortalama kalan can oranı belirler', 'Rauntlar arası taraf yenilenir', '2 nokta: zafer'], unknown: `${FACTIONS[S.faction === 'ocak' ? 'sancak' : 'ocak'].name} savaşçıları.` }),
  clanboss: () => { const H = HUNT_DIFF[huntDiffOf(S, now())]; return { title: `Oba Avı · Tepegöz${H === HUNT_DIFF[0] ? '' : ` (${H.name})`}`, waves: [[{ mob: 'tepegoz', name: 'Tepegöz', lvl: S.lvl }]], rules: [`${CLAN.bossTurns} tur boyunca hasar ver`, `Hasarın %${H.credit}'i klana yazılır`, 'Günde 1 hak'], back: 'clan' }; },
};
// Bunlar seçilebilir havuzlar. Gerçek düşmanlar sefer başlayınca belirlenir.
const avciAralik = ['1–3', '4–5', '6–10'];
// R037. Hazırlık sırasında oyuncu yalnız izleri seçer. Dalga ve ödül çözümü savaşta yapılır.
function waveBriefing(c, left, can, gnm, meName, pw) {
  const hunt = c.args.mode === 'well', caption = hunt ? 'Avcı Seferi' : 'Akın';
  const state = hunt
    ? `<span>Bugün ${used('well')}/${RULES.well.daily} hak</span><span>En iyi ${S.wellBest || 0}/${RULES.well.waves} dalga</span>`
    : `<span>4 saatte bir · 1 saat açık</span><span>${raidCost(c.akin)}</span>`;
  const detail = c.details && `<div class="duel-facts">
    <section><h3>${meName} · Güç ${fmt(pw)}</h3>${vsStat(left[0], pw)}
      ${c.rules.map(t => `<p>${t}</p>`).join('')}${c.extra || ''}${vsCoefs(left, c.waves, true)}</section>
    <section><h3>Dalgalar</h3>${hunt ? avciDetails(c) : `<p>${c.unknown}</p>`}${gnm}</section></div>`;
  return `<div class="stage-brief wave-brief ${hunt ? 'hunt-brief' : 'score-brief'}">
    <header class="duel-top"><button data-a="vsBack">‹ Geri</button><h2>${caption}</h2>
      <div class="wave-state">${state}</div></header>
    ${detail || (hunt ? avciChoices(c.args.route) : akinRanks(c.akin))}
    <footer class="duel-actions">
      <button data-a="vsForm">Karakter</button>
      <button data-a="vsAuto" aria-label="Otomatik savaş" aria-pressed="${c.auto}">Oto${c.auto ? ' ✓' : ''}</button>
      <button data-a="stageDetails" aria-expanded="${!!c.details}">${c.details ? 'Hazırlık' : 'Ayrıntılar'}</button>
      <button class="btn vs2-b1" data-a="vsStart" ${can ? '' : 'disabled'}>${hunt ? 'Sefere çık' : 'Akına başla'}</button>
    </footer></div>`;
}
function akinRanks(a) {
  const top = a?.top || [];
  return `<section class="wave-race"><h3>Akın Puan Sıralaması</h3>
    <p>${RULES.akin.waves} dalga · ${RULES.akin.turnCap} tur · Her yaratık ${RULES.akin.perKill} puan</p>
    <ol tabindex="0" aria-label="Akın sıralaması">${top.map((entry, i) =>
      `<li class="${entry.me ? 'mine' : ''}"><b>${i+1}. ${esc(entry.name)}</b>
       <span>${esc(FACTIONS[entry.faction].name)}</span><strong>${fmt(entry.score)} puan</strong></li>`).join('') || '<li>Henüz puan yok.</li>'}</ol>
    <aside><h3>Puan Eşiği Ödülleri</h3>
      <div><b>${RULES.akin.stoneAt}+ puan</b>İnce Taş</div>
      <div><b>${RULES.akin.emberAt}+ puan</b>+1 Tav Közü</div>
    </aside></section>`;
}
function avciChoices(route) {
  const deep = avciPreviewV3(S.lvl, 2, route[2]).deep;
  const points = Array.from({ length: RULES.well.waves }, (_, i) => {
    const phase = i < 3 ? 0 : i < 5 ? 1 : 2;
    const y = [54,34,55,64,42,61,38,51,28,39][i] ?? 50;
    return {x: 5 + 90*i/(RULES.well.waves-1), y: route[phase] ? 100-y : y,
      tone: deep && i >= 8 ? 'deep' : route[phase] ? 'focus' : ''};
  });
  const track = points.map(({x,y,tone},i) => `<i class="${tone}" style="left:${x}%;top:${y}%">${i+1}</i>`).join('');
  return `<section class="hunt-trails" aria-label="Av rotası">
    <div class="hunt-path" aria-label="${RULES.well.waves} dalga">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points="${points.map(p => p.x+','+p.y).join(' ')}" vector-effect="non-scaling-stroke"/></svg>${track}
    </div>
    <p class="hunt-risk" role="status">Dalga başına ${RULES.well.stonePerWave} Bileği Taşı · ${deep ? '9–10. dalgada zırh delme' : 'Son dalgada Av Kaptanı'}</p>
    <div class="hunt-legs">${avciAralik.map((r,i) => `<section class="hunt-step"><h3>${r}. dalga</h3>${[0,1].map(j => {
      const info = avciPreviewV3(S.lvl, i, j), list = info.mobs, pick = route[i] === j;
      const sample = list[(i * 2) % list.length], names = esc(list.map(x => x.name).join(', '));
      return `<button class="${info.tier}" data-a="avciRoute" data-phase="${i}" data-branch="${j}" aria-pressed="${pick}"
        aria-label="${r}. dalga, İz ${j+1}, ${info.label}: ${names}" title="${info.label} · ${names}">
        ${sample ? mobImg(sample.id, true, 'trail-art') : ''}
        <span><b>İz ${j+1}${pick ? ' ✓' : ''}</b><small>${info.deep ? info.badge : esc(sample?.name || info.label)}</small></span></button>`;
    }).join('')}</section>`).join('')}</div></section>`;
}
function avciDetails(c) {
  return `<p>${c.unknown}</p>${avciAralik.map((r,i) => {
    const j = c.args.route[i], info = avciPreviewV3(S.lvl,i,j);
    return `<p><b>${r}. dalga · İz ${j+1} · ${info.label}</b><br>${esc(info.mobs.map(x=>x.name).join(', '))}</p>
      ${i === 2 ? `<p>${info.rewardNote}</p>` : ''}`;
  }).join('')}<p>Seçilen havuzdan karşılaşmalar kurulur. Son dalgada seçilen av izinden bir Av Kaptanı çıkar.</p>`;
}
ACT.avciRoute = d => { if(VS?.args?.mode!=='well')return;const i=+d.phase,j=+d.branch;if(![0,1,2].includes(i)||![0,1].includes(j))return;VS.args.route[i]=j;redraw(); };
// O-9 (G2): zindan kipi VS ekranında da "Olası Ganimet" şeridi (codex.dungeon; anahtar ui-zindan.js zGanimet ile aynı → önbellek ortak).
const ZG_MOD = new Set(['depth', 'kule', 'well', 'rift', 'seal']);
const modGanimet = m => { if (!ZG_MOD.has(m)) return {}; const gk = `z:${m}:${m === 'depth' ? S.depth || 0 : m === 'kule' ? S.kule || 0 : ''}:${S.lvl}`;
  return { gnm: gk, loot: ganimetIste(gk, 'codex.dungeon', { mode: m }, l => { if (VS?.gnm !== gk) return; VS.loot = l; if (cur()?.scr === 'vs') redraw(); }) }; };
ACT.mode = d => {
  const c = MODE_VS[d.m]();
  if (d.m === 'akin') c.akin = cur()?.data?.akin;
  openVs({ extra: modVsNote(d.m), ...c, ...modGanimet(d.m), args: { mode: d.m, ...(d.m==='well'?{route:[0,0,0]}:{}) } });
  if (c.back) VS.backTo = c.back;
};
ACT.arenaVs = d => { const o = S.arena.opp[+d.i]; openVs({ title: `Meydan · ${o.name}`, foe: `${esc(o.name)} <span class="mut">· ${o.rating} puan</span>`, waves: [soloUnits(o.units)], args: { mode: 'arena', opp: +d.i }, rules: ['Rakibi yapay zekâ oynar', `${ARENA.turnCap} tur tamamlandığında kazanan yoksa beraberlik`, `Zafer: +${RULES.arena.san[0]} şan · +${ARENA_PTS.win} puan`, ...oppRule(o)] }); };
ACT.liveFind = async () => { const r = await run('live.find'); if (!r) return; const o = S.arena.liveOpp; openVs({ title: `Canlı Meydan · ${o.name}`, foe: `${esc(o.name)} <span class="mut">· ${o.rating} puan</span>`, waves: [soloUnits(o.units)], args: { mode: 'live' }, rules: [`Hamle süresi ${RULES.live.timer} sn`, 'Süre dolarsa yapay zekâ oynar', `${ARENA.turnCap} tur tamamlandığında kazanan yoksa beraberlik`, `Zafer: +${RULES.live.san[0]} şan · +${ARENA_PTS.win} puan`] }); };

// ---------- Savaşı başlat ve sonucu göster ----------
// 2x/3x hız yalnız PvE ve tek oyunculu savaşta (kullanıcı 19 Kas): oyuncuya karşı modlarda kapalı (ortak savaş combat.js'te coop ile kapanır)
const FAST_OFF = new Set(['arena', 'live', 'banner', 'siege', 'feud', 'duel', 'pk', 'anit']);
export async function startBattle(args, auto = false) { savasOnYukle(); globalThis.DD_SAVAS_BOLGE = args?.stage ? parseInt(args.stage, 10) || 0 : 0; // V51: bölge → savaş müziği (yalnız ses)
  const r = await run('battle.start', args);
  if (!r) return;
  const b = r.battle;
  try { arkaAsama((!args.mode || args.mode === 'stage') && args.stage ? stageDef(args.stage, args.tier || 0) : null); } catch { arkaAsama(null); } // P28: bölge zemini
  await savasHazirla([...(b.party || []), ...(b.waves || []).flat()], args, b.env, S.faction); // P26 N1: koyu perde + çizimlerin ön-yüklemesi (en çok 2,5 sn)
  closeWin(true); closeModal(); hud.hidden = true; hideTown(); hideChatBar(); // 22 Kas (kullanıcı): savaşta sohbet yok
  runBattle({
    groveLesson: !!args.tut,
    setup: { party: b.party, waves: b.waves, seed: b.seed, enrageTurn: b.enrageTurn, turnCap: b.turnCap, restoreOnWave: !!b.opts.restoreOnWave, lead: !!b.lead, v: b.eng || 1, bdw: b.opts.bdw || null, drawOnCap: b.opts.drawOnCap === true, bannerRounds: b.opts.bannerRounds === true, ...(b.opts.race === true ? { race: true } : {}) }, env: b.env, mode: args.mode || 'stage', faction: S.faction, title: b.title, auto, timer: (b.opts.timer || 0) * (A11Y.slowTimer ? 2 : 1), fast: !FAST_OFF.has(args.mode),
    // Sunucu otoriteli savaş (b.kor): her hamle battle.act ile kaydedilir; ağ koparsa birkaç kez yeniden denenir (aynı hamle aynı nonce'u alır)
    step: b.kor ? async (i, c) => { for (let k = 0; k < 5; k++) { try { return (await act('battle.act', { id: b.id, i, c })).nz; } catch (e) { if (e.code !== 'network') { toast(e.message); return null; } if (k === 1) toast('Bağlantı zayıf, hamle yeniden gönderiliyor…'); await new Promise(r2 => setTimeout(r2, 900 + 700 * k)); } } return null; } : null,
    onDone: async (won, actions, kopuk) => {
      if (kopuk) { toast('Savaş sunucuya ulaştırılamadı.'); return ACT.hub(); }
      // Bağlantı koparsa sonuç kaybolmasın: birkaç kez yeniden dene (sunucu aynı savaşı yalnızca bir kez öder)
      let res = null;
      for (let i = 0; i < 4 && !res; i++) {
        try { res = await act('battle.finish', { id: b.id, actions }); }
        catch (e) { if (e.info?.done) { res = e.info.done; break; } // sonuç ilk gönderimde işlenmiş (yanıt yolda kaybolmuş): sunucu aynı sonucu geri verir
          if (e.code !== 'network') { toast(e.message); break; } toast('Bağlantı koptu, sonuç yeniden gönderiliyor…'); await new Promise(r2 => setTimeout(r2, 2000)); }
      }
      if (!res) return ACT.hub();
      showResult(b, res, args, auto);
    },
    onExit: () => confirmBox('Savaştan çekil', args.mode === 'arena' || args.mode === 'live' ? 'Puanlı düelloda çekilmek yenilgi sayılır.' : 'Harcanan enerji ve haklar geri gelmez.', async () => { if (await run('battle.abandon', { id: b.id })) ACT.hub(); }, 'Çekil'),
  });
}
// P25-d: savaş sonu armaları (tools/p25-d-paketle.py → p25-d-png.js) tembel yüklenir, CSS değişkeni olarak yazılır.
const P25_STAR = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="p25g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".45" stop-color="#f0c24a"/><stop offset="1" stop-color="#9a6514"/></linearGradient></defs><path d="M32 3l8.6 18.6 20.4 2.3-15.2 13.8 4.2 20.1L32 47.6 14 57.8l4.2-20.1L3 23.9l20.4-2.3z" fill="url(#p25g)" stroke="#5a3a0c" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 9l6.6 14.3L32 32 25.4 23.3z" fill="#fff8d8" opacity=".45"/></svg>';
let p25dYuk = null;
/** Sonuç ekranı armalarını (zafer, yenilgi) bir kez yükler ve `--p25d-zafer` / `--p25d-yenilgi` değişkenlerini yazar. */
export function p25dArma() {
  return p25dYuk || (p25dYuk = import('./p25-d-png.js').then(({ default: P }) => {
    const st = document.getElementById('p25d-img') || Object.assign(document.createElement('style'), { id: 'p25d-img' });
    st.textContent = `:root{--p25d-zafer:url(data:image/webp;base64,${P.zafer})}`;
    document.head.appendChild(st);
  }).catch(() => { p25dYuk = null; }));
}
setTimeout(p25dArma, 6000); // savaş bitmeden hazır olsun (küçük paket, ~30 KB)
// V15-02 (G2): Zafer ödül kalkanlarında büyük ödül simgesi (icons.js riBuyuk; ikon-akce, ikon-xp-kalkani, bileği taşları, muska, toz …).
// Görsel hazır değilse '' döner ve eski satır içi simge kalır (yer tutucu yok). Tek kaynak ödülü büyük simge + aynı metin (dropText);
// birden çok ödül aynı görsellerle, satır boyutunda gösterilir.
const rb = k => (ribUrl(k) ? riBuyuk(k) : '');
const tekOdul = loot => { if (loot?.length !== 1 || loot[0].t === 'item') return ''; const b = rb(lootKind(loot[0])); return b ? `<div class="loot p25r-rb"><div>${b}<span>${esc(dropText(loot[0]))}</span></div></div>` : ''; };
// Kazanç yüzdesi önceki seviyeye göre hesaplanır. Çubuk, ödül sonrası güncel seviyeyi gösterir.
function levelMeter() {
  const capped = S.lvl >= GAME.maxLevel;
  const n = capped ? 100 : Math.max(0, Math.min(100, S.xp * 100 / Math.max(1, xpNeed(S.lvl))));
  if (!Number.isFinite(n)) return '';
  const label = capped ? 'En yüksek seviye' : 'Seviye ' + S.lvl + ' deneyimi';
  return `<span class="result-level" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n.toFixed(2)}">
    <span>Sv. ${S.lvl}</span><i aria-hidden="true"><i style="width:${n}%"></i></i>
    <span>${capped ? 'En yüksek' : pctTxt(n)}</span>
  </span>`;
}
/** Savaş sonucunu gösterir (PvE/boss/zindan/PvP/klan/baskın; tüm türler aynı ekran). b: battle.start kaydı, r: battle.finish sonucu. */
export function showResult(b, r, args, auto) {
  hooks.battleResult?.(b?.id, r);
  const m = r.mode, tier = (m === 'stage' && b.opts.tier) || 0, stage = m === 'stage' ? stageDef(b.ref, tier) : null, next = stage && stageDef(`${stage.zone}-${stage.n + 1}`, tier);
  const again = (m === 'nobet' && r.nobet && !r.nobet.won && !r.nobet.lost && !r.nobet.party?.failed) || (m === 'stage' && stage.kind !== 'boss') || (m === 'depth' && r.win && S.depth < CLIMB.floors) || (m === 'kule' && r.win) || (m === 'well' && (S.daily.well || 0) < 2);
  ACT.again = () => (m === 'nobet' ? ACT.nbGo() : m === 'well' ? ACT.mode({m:'well'}) : startBattle(m === 'depth' || m === 'kule' ? { mode: m } : args, auto)); // Kristal Nöbeti: parti savaşına (ui-nobet.js)
  ACT.next = () => startBattle(tier ? { stage: next.id, tier } : { stage: next.id }, auto);
  ACT.backPvp = () => { ACT.hub(); ACT.meydan({ tab: 'fight' }); };
  ACT.backClan = () => { ACT.hub(); ACT.clan(m === 'clanboss' ? { tab: 'av' } : undefined); };
  const avciResult = m === 'well' ? avciResultKind(r.cleared) : null;
  const title = avciResult ? ({ zafer: 'ZAFER', kismi: 'KISMİ TAMAMLAMA', maglubiyet: 'YENİLGİ' })[avciResult] : r.draw ? 'BERABERLİK' : m === 'clanboss' ? 'AV BİTTİ' : m === 'baskin' ? 'BASKIN BİTTİ' : r.win ? 'ZAFER' : 'YENİLGİ';
  const extra = [
    r.cleared !== undefined && `Geçilen dalga: <b>${r.cleared}/10</b>`,
    r.floor && r.win && `<b>${r.floor}. kat</b> temizlendi`,
    r.damage !== undefined && `Klana yazılan hasar: <b>${fmt(r.damage)}</b>${r.clan ? ` · klan toplamı ${fmt(r.clan.dmg)} · sandık ${r.clan.tier}/4${r.clan.tier > r.clan.was ? ' <b class="up">Yeni sandık açıldı!</b>' : ''}` : ''}`,
    r.points !== undefined && `Alınan kontrol noktası: <b>${r.points}/3</b>`,
    Array.isArray(r.pointResults) && r.pointResults.map((x, i) => `${i + 1}. nokta: ${x === 'A' ? 'Zafer' : x === 'B' ? 'Yenilgi' : 'Beraberlik'}`).join(' · '),
    r.score !== undefined && `Skor: <b>${fmt(r.score)}</b>`,
    r.nobet && `Kristal Nöbeti: <b>${r.nobet.total}/55</b> dalga${r.nobet.party ? ` · ${r.nobet.party.name} payı ${r.nobet.party.done}/${r.nobet.party.quota}${r.nobet.party.failed ? ' <b class="down">(parti düştü)</b>' : ''}` : ''} · Güçlendirme ${r.nobet.buffs}${r.nobet.won ? ' · <b class="up">Nöbet kazanıldı! Sandığını Şaman Yashka’dan al.</b>' : r.nobet.lost ? ' · <b class="down">Nöbet düştü.</b>' : ''}`,
    r.anit && `Puan: <b>${r.anit.pts.A}–${r.anit.pts.B}</b> · Anıt ${r.anit.monDown ? '<b>kesildi</b>' : 'ayakta kaldı'} · anıta senin tarafının hasarı <b>%${String(r.anit.share).replace('.', ',')}</b> · ${r.anit.round} raunt`,
    r.mod && modResultLine(r),
    hooks.resultLine?.(r), // bölge hâkimiyeti bonusu (ui-dunya.js)
    r.destan ? `Destan bölümü tamamlandı · <b class="up">kilitli anı açıldı</b> <button class="btn sm red" data-a="destanOutro" data-id="${r.destan}">Bölüm sonu</button>` : r.chapter && r.win ? `<button class="btn sm" data-a="destanOutro" data-id="${r.chapter}">Bölüm sonu</button>` : '',
    r.frame ? `Yeni kaplama: <b class="up">${FRAMES[r.frame] || r.frame} çerçevesi</b> <button class="btn sm green" data-a="frameSet" data-id="${r.frame}">Kullan</button>` : '', // Taş Yemini ilk zaferi (20 Kas)
    r.raid && hooks.baskinLine?.(r), // Dünya Baskını: ortak havuz ve baraj (ui-baskin.js)
    r.katki && hooks.kozLine?.(r), // Dünya Baskını: Köz katkı dökümü (ui-baskin.js, shared/katki.js)
    r.bossDamage && !r.win && `Boss'a verilen hasar: ${pct(r.bossDamage)}`,
    r.pots && (r.pots.hp || r.pots.mp) && `İçilen iksir: ${[r.pots.hp && `${r.pots.hp} Can`, r.pots.mp && `${r.pots.mp} Mana`].filter(Boolean).join(', ')} <span class="mut">(kalan ${S.pots?.hp ?? 0} Can, ${S.pots?.mp ?? 0} Mana)</span>`,
  ].filter(Boolean);
  // 20 Kas (Aşama 4): sonuç ekranı — büyük başlık, amblem, ödül kartları (akçe · TP · eşya), tek satır savaş dökümü; düğmeler ve işlevleri aynı.
  // Ana üs düğmesi oyuncunun en son bulunduğu yere döner (başkent / Yemin Pazarı / klan toprağı; açılış ormanında Kemikli Koru).
  const forest = hooks.ormanOn?.();
  const home = forest ? 'Kemikli Koru’ya dön' : (hooks.placeName?.() || capitalOf(S.faction));
  const won = avciResult ? avciResult === 'zafer' : r.win || m === 'clanboss' || m === 'baskin';
  // Dev Solucan akçesi doğrudan ganimette gelir. Ödül bir kez,
  // akçe kartında gösterilir. Savaş kaydı ve dökümü olduğu gibi kalır.
  const worm = m === 'worm', summary = !!stage || worm || ['arena', 'well', 'depth', 'kule', 'clanboss', 'siege', 'baskin'].includes(m);
  const items = worm ? (r.loot || []).filter(d => d.t !== 'akce') : r.loot;
  const coins = (r.akce || 0) + (worm ? (r.loot || []).reduce((n, d) => d.t === 'akce' ? n + d.n : n, 0) : 0);
  const loot = tekOdul(items) || lootBox(items, kind => rb(kind) || ri(kind));
  const awards = summary && !loot
    ? `<div class="result-empty">${stage && r.win ? 'Bu sefer eşya düşmedi' : 'Ek ganimet yok'}</div>`
    : `<div class="p25r-card es"><small>${summary ? 'Ganimet' : 'Eşya'}</small>${loot || '<b class="p25r-none">—</b>'}</div>`;
  // P25-d (24 Kas, referans docs/referans/p25-ek-ekranlar/09–10): kendi çerçeveli sonuç ekranı — üstte arma (zafer: kanatlı
  // altın, yenilgi: mat gümüş-demir; p25-d-png.js), büyük başlık, yıldızlar, üç metal ödül kartı, PvP puan şeridi, düğmeler.
  // Sınıf "p25bres" eski .bres/.rz2 kurallarını ve P24 kabuğunu ([class*="bres"] hariç tutulur) devre dışı bırakır; görünüm css/p25-d.css.
  reportAside(r); // yalnız "Savaş dökümü" (repLog) için raporu hazırlar; yan sütun bu ekranda gösterilmez
  p25dArma();
  if (summary) zaferYukle();
  const ranked = m === 'arena' && Number.isFinite(r.rating);
  const delta = r.rating > 0 ? '+' + r.rating : String(r.rating);
  const cards = ranked
    ? `<div class="p25r-card rating-change"><small>Puan değişimi</small><b class="${r.rating < 0 ? 'loss' : r.rating > 0 ? 'gain' : ''}">${delta}</b></div>
       <div class="p25r-card"><small>Meydan puanı</small><b class="rating-total">${fmt(S.arena.rating)}</b></div>`
    : `<div class="p25r-card ak"><small>Akçe</small><b>${rb('akce') || ri('akce')} +${fmt(coins)}</b>${r.first ? '<em>İlk geçiş ödülü dahil</em>' : ''}</div><div class="p25r-card xp"><small>Deneyim</small><b>${r.xp ? `${rb('xp') || '<i class="p25r-tp">XP</i>'}${xpGain(r.xp, S.lvl - (r.levels || 0))}` : '—'}</b>${r.premium ? `<em>${PREMIUM[r.premium].name} Premium +%${Math.round(PREMIUM[r.premium].xp * 100)}</em>` : ''}${summary && r.xp ? levelMeter() : ''}</div>`;
  const puan = !ranked && r.rating !== undefined ? `<div class="p25r-puan"><span>Puan: <b class="${r.rating >= 0 ? 'up' : 'down'}">${r.rating >= 0 ? '+' : ''}${r.rating}</b> → ${m === 'live' ? S.arena.live : S.arena.rating}${dimResult(r)}</span></div>` : '';
  const sub = `${esc(r.title || b.title)}${stage && r.stars ? ` · ${r.stars} Yıldızla Tamamlandı` : won ? ' · Savaş tamamlandı' : ' · Bu savaş burada sona erdi'}`;
  const yil = (stage || worm) && won ? `<div class="p25r-yil" aria-label="${r.stars || 0}/3 yıldız">${[1, 2, 3].map(k => `<i class="${(r.stars || 0) >= k ? 'on' : ''}">${P25_STAR}</i>`).join('')}</div>` : '';
  const canContinue = r.win && next && stageOpen(S, next.id, tier);
  // İlk zaferde öğreticinin yönlendirdiği dönüşü vurgula. Devam seçeneği korunur.
  const vurgu = canContinue && !forest ? 'next' : 'hub';
  const B = (a, t) => `<button class="p25b k-btn2${a === vurgu ? ' k-btn1 on' : ''}" data-a="${a}">${t}</button>`;
  showModal(`<div class="p25r-ust"><i class="p25r-arma" aria-hidden="true"></i><div class="p25r-t" role="heading" aria-level="2">${title}</div>${yil}<p class="p25r-alt">${sub}</p></div>
    <div class="p25r-in">${summary ? `<div class="rewards" aria-label="${ranked ? 'Meydan sonucu ve ödüller' : 'Sefer ödülleri'}" role="region" tabindex="0">` : ''}
    <div class="p25r-cards">${cards}${awards}</div>
    ${puan}
    <div class="p25r-ek">${extra.map(x => `<p>${x}</p>`).join('')}
    ${r.levels ? levelUpNote(S.lvl - r.levels, S.lvl, `+${r.levels * ENERGY.levelUpBonus} enerji, +${r.levels * 3} nitelik puanı`) : ''}
    ${!r.win && m === 'stage' ? '<p class="mut">Karakterini güçlendirip tekrar dene: Örs’te bas, nitelik ve yetenek puanlarını dağıt, İksir ve Parşömen dükkânından iksir al.</p>' : ''}
    ${r.win && m === 'stage' && r.stars < 3 ? `<p class="mut">${r.stars < 2 ? 'Canın %25\'in üstündeyken bitirirsen 2 yıldız.' : 'Canın %50\'nin üstündeyken bitirirsen 3 yıldız ve seri savaş açılır.'}</p>` : ''}</div>
    ${summary ? '</div>' : ''}<div class="mbtns">${again ? B('again', m === 'depth' || m === 'kule' ? 'Sonraki kat' : m === 'nobet' ? 'Sonraki dalga' : 'Tekrar') : ''}${canContinue ? B('next', 'Devam') : ''}${m === 'arena' || m === 'live' || m === 'banner' ? B('backPvp', 'Meydan') : ''}${m === 'clanboss' || m === 'siege' ? B('backClan', m === 'clanboss' ? 'Oba Avı' : 'Klan') : ''}${reportBtn(r) ? B('repLog', 'Savaş dökümü') : ''}${B('hub', home)}</div></div>`, `p25bres p25r ${forest ? 'grove-result ' : ''}${summary ? 'stage-summary ' : ''}${won ? 'zafer' : 'yenilgi'}${avciResult === 'kismi' ? ' avci-kismi' : ''}`);
  // Sonuçtan ayrılırken X, Geri ve dış dokunuş aynı üs dönüşünü kullanır.
  const x = document.querySelector('#modal .mx[data-a="closeModal"]');
  if (x) x.dataset.a = 'hub';
  AFTER.on = true;
}
// Güvenlik ağı: savaş sonrası sahnede (sonuç ya da tur tur kayıt penceresi) modal başka bir yoldan kapanırsa ve ekranda ne
// HUD ne pencere ne savaş arayüzü varsa ana üsse dönülür. Gözlemci mikro görevde çalışır: Tekrar/Sonraki yeni savaşı aynı
// adımda açtığı için tetiklenmez.
const AFTER = { on: false };
new MutationObserver(() => {
  if (!AFTER.on) return;
  const $id = id => document.getElementById(id);
  if (!$id('battleUI').hidden || !$id('hud').hidden) { AFTER.on = false; return; }
  if ($id('modal').hidden && $id('win').hidden) { AFTER.on = false; ACT.hub(); }
}).observe(document.getElementById('modal'), { attributes: true, attributeFilter: ['hidden'] });
// B3 tur 5 (G2): savaş duyuru bandı (.banner: yetenek adı, dalga, evre, boss uyarısı) yerleşimi. Bant combat.js'te sabit yüzdeyle
// açılır; dar ekranda (667×375) baş üstü can çubukları/seviye rozetleriyle, açılış kartıyla ya da üst/alt savaş arayüzüyle çakışıp
// kesilebiliyordu. Bant görünürken yazı parçalarının (küçük satır + büyük başlık) gerçek genişliği ölçülür ve CSS'in önerdiği
// konuma en yakın BOŞ yere (önce dikey, gerekirse biraz yana) alınır; birimler yer değiştirir ya da ekran boyutu değişirse
// konum yalnız yeni bir çakışma olduğunda yeniden seçilir. Yalnız sunum: metin, süre ve savaş akışı değişmez.
{
  const ov = document.getElementById('overlay'), bui = document.getElementById('battleUI');
  const PAD = 4, gor = e => e.isConnected && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const kes = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  // V51 B3 dikey (412×915): döndürülmüş kipte (html.rot, orient.js) kutular mantıksal yatay eksene çevrilir; bant konumu
  // (top/left) ve yazı parçaları mantıksal eksende olduğundan çevrilmezse çakışma denetimi yanlış eksende yapılıyordu.
  const gbr = e => { const r = e.getBoundingClientRect(); if (!document.documentElement.classList.contains('rot')) return r; const iw = innerWidth; return { left: r.top, top: iw - r.right, right: r.bottom, bottom: iw - r.left, width: r.height, height: r.width }; };
  const kutu = e => { const r = gbr(e); return [r.left - PAD, r.top - PAD, r.right + PAD, r.bottom + PAD]; };
  // bandın yazı parçaları, bant kutusuna göre (dönüşüm/animasyondan bağımsız): [sol, üst, sağ, alt]
  const parcalar = bn => [...bn.children].filter(c => c.textContent.trim() && gor(c)).map(c => {
    let w = c.offsetWidth;
    if (getComputedStyle(c).display === 'block') { const rg = document.createRange(); rg.selectNodeContents(c); w = Math.min(w, gbr(rg).width + 8); }
    const cx = c.offsetLeft + c.offsetWidth / 2; return [cx - w / 2, c.offsetTop, cx + w / 2, c.offsetTop + c.offsetHeight];
  });
  const engeller = bn => {
    const rot = document.documentElement.classList.contains('rot'), L = [], vw = rot ? innerHeight : innerWidth, vh = rot ? innerWidth : innerHeight;
    for (const e of ov.children) {
      if (e === bn || !gor(e)) continue;
      if (e.classList.contains('hud') || e.classList.contains('bopen')) { const k = kutu(e); if (e.classList.contains('active')) { k[0] -= 24; k[2] += 24; k[1] -= 8; k[3] += 8; } L.push(k);
        // B3 T12 (B): baş üstü çubuğun altındaki GÖVDE de engeldir (dalga/yetenek bandı kahramanın ya da düşmanın gövdesine binmesin);
        // gövde kutusu çubuğun ortasından aşağı, ekran yüksekliğine oranla (tek kahraman ≈ %60 boy, yarı genişlik ≈ %17)
        if (e.classList.contains('hud')) { const cx = (k[0] + k[2]) / 2, yw = vh * 0.17; L.push([cx - yw, k[3], cx + yw, Math.min(vh, k[3] + vh * 0.58)]); } } // sırası gelen (yürüyen) birime pay
      else if (e.classList.contains('banner') && e.g2Yer) { const o = gbr(ov); for (const p of parcalar(e)) L.push([o.left + e.g2Yer.x + p[0], o.top + e.g2Yer.y + p[1], o.left + e.g2Yer.x + p[2], o.top + e.g2Yer.y + p[3]]); }
    }
    if (bui && !bui.hidden) for (const e of bui.children) {
      if (e.id === 'bvig' || !gor(e)) continue;
      const r = gbr(e); if (r.width < 2 || r.height < 2) continue;
      if (r.width > vw * 0.6 || r.height > vh * 0.6) { for (const k of e.children) if (gor(k)) { const q = gbr(k); if (q.width > 1 && q.width < vw * 0.6 && q.height < vh * 0.6) L.push(kutu(k)); } }
      else L.push(kutu(e));
    }
    return L;
  };
  const carp = (P, o, x, y, E) => { let n = 0; for (const p of P) { const a = [o.left + x + p[0], o.top + y + p[1], o.left + x + p[2], o.top + y + p[3]]; for (const e of E) if (kes(a, e)) n += (Math.min(a[2], e[2]) - Math.max(a[0], e[0])) * (Math.min(a[3], e[3]) - Math.max(a[1], e[1])); } return n; };
  const yerlestir = (bn, zorla) => {
    const P = parcalar(bn); if (!P.length) return;
    const o = gbr(ov), E = engeller(bn);
    if (!zorla && bn.g2Yer && !carp(P, o, bn.g2Yer.x, bn.g2Yer.y, E)) return;
    // önerilen konum: CSS'teki top (yüzde) — inline değer yokken ölçülür
    if (bn.g2Oneri == null) bn.g2Oneri = bn.offsetTop;
    const y0 = bn.g2Oneri, sol = Math.min(...P.map(p => p[0])), sag = Math.max(...P.map(p => p[2])), ust = Math.min(...P.map(p => p[1])), alt = Math.max(...P.map(p => p[3]));
    const xMin = 6 - sol, xMax = o.width - 6 - sag, yMin = 4 - ust, yMax = o.height - 4 - alt;
    let iyi = null;
    for (let dx = 0; dx <= o.width / 2; dx += 16) for (const sx of dx ? [1, -1] : [1]) {
      const x = sx * dx; if (x < xMin || x > xMax) continue;
      for (let dy = 0; dy <= o.height; dy += 4) for (const sy of dy ? [-1, 1] : [1]) {
        const y = y0 + sy * dy; if (y < yMin || y > yMax) continue;
        const puan = dy + dx * 1.6; if (iyi && puan >= iyi.puan) continue;
        if (!carp(P, o, x, y, E)) iyi = { x, y, puan };
      }
    }
    if (!iyi) { // boş yer yok: en az örtüşen dikey konum; bant can çubuklarının üstünde kalır (yazısı kesilmez)
      let en = null; for (let y = Math.max(yMin, 0); y <= yMax; y += 4) { const n = carp(P, o, 0, y, E) + Math.abs(y - y0) * 0.5; if (!en || n < en.n) en = { n, x: 0, y }; }
      iyi = en || { x: 0, y: y0 }; bn.classList.add('g2-ust');
    } else bn.classList.remove('g2-ust');
    bn.g2Yer = { x: iyi.x, y: iyi.y };
    bn.style.setProperty('top', iyi.y + 'px', 'important');
    bn.style.setProperty('left', iyi.x + 'px', 'important'); bn.style.setProperty('right', -iyi.x + 'px', 'important');
  };
  let dongu = 0;
  const izle = () => {
    const B = [...ov.querySelectorAll(':scope > .banner')];
    if (!B.length) { dongu = 0; return; }
    for (const bn of B) yerlestir(bn, false);
    dongu = requestAnimationFrame(izle);
  };
  if (ov) new MutationObserver(ms => {
    let yeni = false;
    for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('banner')) { yerlestir(n, true); yeni = true; }
    if (yeni && !dongu) dongu = requestAnimationFrame(izle);
  }).observe(ov, { childList: true });
}
