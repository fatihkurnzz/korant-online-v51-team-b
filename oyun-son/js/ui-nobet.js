import { r4Url } from './rev04.js';
// Kristal Nöbeti penceresi (Yemin Pazarı → Şaman Yashka). Kurallar shared/nobet.js'tedir.
// Kayıtlı oyuncu nöbet başlayınca nereden olursa olsun (savaş dışındaysa) ilk dalga savaşına kendiliğinden çekilir.
import { S, now } from './api.js';
import { ACT, esc, fmt, toast, run, openWin, reload, redraw, cur, confirmBox, closeModal, closeWin, hud, lootKind } from './ui-core.js';
import { ri, riBuyuk, ribUrl } from './icons.js';
import { v15Url, v15Yukle } from './p35-v15.js';
import { FACTIONS, CLASSES } from '../shared/content.js';
import { STONES } from '../shared/items.js';
import { NOBET } from '../shared/nobet.js';
import { startBattle, showResult } from './ui-battle.js';
import { act } from './api.js';
import { runBattle, savasR4Hazirla } from './combat.js';
import { hideTown } from './town.js';
import { hideChatBar } from './ui-social.js';
import { showModal } from './ui-core.js';
import { BT } from './combat.js';

const MIN = 60000;
const clock = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
const mmss = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); return s >= 3600 ? `${Math.floor(s / 3600)}sa ${Math.floor(s % 3600 / 60)}dk` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const gName = g => (g.t === 'akce' ? `${fmt(g.n)} akçe` : g.t === 'yakut' ? `${g.n} Yakut` : g.t === 'stone' ? `${g.n} ${STONES[g.g]?.name || 'taş'}` : g.t === 'seal' ? `${g.n} Mühür Taşı` : g.t === 'ember' ? `${g.n} Tav Közü` : `${g.n}`);
// P29: üst afiş düz dosya (sahneler/banner_kristal_nobeti.webp; pencere açılınca iner). Eski SVG çizim kalktı; img olduğu için duzen.css'in
// html.sahneli :has(> svg.nb-art) kuralı (eski --sc-kristal-nobeti) artık eşleşmez.
// V15-09 (G2): V15 kristal afişi (pve paketi; ACT.nobet açılırken istenir), yoksa eski düz dosya.
const shrine = () => r4Url('ui:scene_kristal_nobeti_kristalsiz_1920x1080') && r4Url('ui:obj_kristal_nobeti_crystal_512')
  ? '<div class="a-nobet" aria-hidden="true"><i></i></div>' : '';
const art = () => {
  const scene = shrine();
  if (scene) return scene;
  const u = v15Url('kristal-nobeti-afis'); return `<img class="p29-ban nb-ban${u ? ' v15a' : ''}" src="${u || 'sahneler/banner_kristal_nobeti.webp'}" alt="" decoding="async" draggable="false">`; };

// R039 · Sönmüş Mabet. Zaman ve katılma durumu daima nobet.view yanıtından gelir.
function watchDesk(D, details, rewards) {
  const page = cur().watchDetails;
  const { brackets: b, fee, npc, runMin, waves, every } = NOBET;
  const locked = !D.br, reg = !locked && D.phase === 'reg', end = reg ? D.start : D.regAt;
  const row = (name, val) => `<div class="watch-rule"><strong>${name}</strong><span>${val}</span></div>`;
  const title = page === 'rewards' ? 'Sandık içerikleri' : page ? 'Nöbet kuralları' : 'Kül Kristali savunması — Kayıt';
  const portrait = r4Url('npc:yashka') || 'img/ik/gorsel/yashka.webp';
  const lines = [
    row('Katılım ücreti', fmt(fee) + ' Akçe (iade edilmez)'),
    row('Seviye grupları', b.low.name + '　·　' + b.high.name),
    row('Takım rolleri', Object.values(CLASSES).map(c => esc(c.name)).join(' · ')),
    row('Başarı ödülleri', `<b class="watch-blue">${NOBET.chests.blue.name}</b>　·　<b class="watch-green">${NOBET.chests.green.name}</b>`)
  ].join('');
  const label = locked ? `Seviye ${D.min} gerekli` : reg ? (D.joined ? 'Kaydı bırak' : `Nöbete kayıt ol · ${fmt(fee)} Akçe`) : `Sıradaki nöbet · ${clock(D.start)}`;
  const note = locked ? `Her ${every} dakikada bir` : reg ? `${D.regN} nöbetçi · ${D.joined ? 'Kayıtlısın' : 'Kayıt açık'}` : 'Kayıt açılıyor';
  return `<section class="social-room watch-desk">
    <div class="watch-stage" aria-hidden="true">${shrine()}
      <img class="watch-guide" alt="" draggable="false" src="${portrait}">
    </div>
    <div class="watch-heading"><small>${esc(npc)} · ${waves} dalga / ${runMin} dakika · Lav Yürek</small></div>
    ${page ? `<div class="watch-notes" id="watch-content" tabindex="0" aria-label="${title}">${page === 'rewards' ? rewards : details}</div>` : `<div class="watch-sheet" id="watch-content" tabindex="0" aria-label="Kayıt bilgileri">${lines}</div>`}
    <div class="watch-info"><button data-a="nbDetails" aria-controls="watch-content">${page ? '‹ Kayıt bilgileri' : 'Nöbet kuralları ›'}</button>
    ${reg ? '<span>Kayıtlıyken başka savaşa giremezsin.</span>' : ''}
    <button data-a="nbRewards" aria-controls="watch-content">${page === 'rewards' ? 'Nöbet kuralları ›' : 'Sandık içerikleri ›'}</button></div>
    <div class="watch-foot"><button ${reg ? 'data-a="' + (D.joined ? 'nbLeave' : 'nbJoin') + '"' : 'disabled'}>${label}</button>
    <div>${note}${locked ? '' : ` <time data-watch="${end}">${mmss(end - now())}</time>`}</div></div>
  </section>`;
}
function watchPage(button) {
  const w = cur();
  if (w?.title !== NOBET.name) return;
  w.watchDetails = button === 'nbRewards'
    ? (w.watchDetails === 'rewards' ? 'rules' : 'rewards')
    : (w.watchDetails ? null : 'rules');
  redraw();
  document.querySelector(`#page .watch-info [data-a="${button}"]`)?.focus({ preventScroll: true });
}
ACT.nbDetails = () => watchPage('nbDetails');
ACT.nbRewards = () => watchPage('nbRewards');

function html(D) {
  if (!D) return '<p class="mut">Yükleniyor…</p>';
  const quote = "“Kristal söndüğü gün Tarikat geri döner. İki ırk da olsa, nöbeti birlikte tutacaksınız.”";
  const b = NOBET.brackets, intro = () => `<div class="nb-head">${art()}<div class="nb-hd"><small>${esc(NOBET.npc)} · ${esc(NOBET.place)}</small><b>${esc(NOBET.name)}</b>
    <p>${quote}</p></div></div>`;
  const rules = `<div class="nb-rules"><span><b>Her ${NOBET.every} dakikada bir</b></span><span><b>${b.low.name}</b> · <b>${b.high.name}</b> ayrı nöbet</span>
    <span>Ücret <b>${fmt(NOBET.fee)} akçe</b></span><span>${NOBET.runMin} dk · ${NOBET.waves} dalga</span><span>Irkınla otomatik parti · her partide bir ${esc(CLASSES.priest?.name || 'Rahip')}</span><span>Parti hedefi: <b>dalgaların %${Math.round(NOBET.share * 100)}'u</b></span></div>`;
  const desk = !D.br || D.phase === 'wait' || D.phase === 'reg';
  const t = now(), my = (D.parties || []).find(g => g.id === D.mine);
  let body = '';
  if (!desk && D.phase === 'run' && !D.over) body = `<div class="nb-st run"><small>Nöbet sürüyor · ${Math.floor(D.minute) + 1}. dakika</small><b>${mmss(D.end - t)}</b>
    ${my ? `<div class="nb-bar cr"><i style="width:${my.pct}%"></i><span>${esc(my.name)} payı ${my.done}/${my.quota} dalga${my.failed ? ' · DÜŞTÜ' : ''}</span></div>` : ''}<div class="nb-bar wv"><i style="width:${100 * D.waves / D.of}%"></i><span>Dalga ${D.waves}/${D.of}</span></div>
    <em>Güçlendirme: ${D.buffs ? `saldırı ve savunma +%${Math.round(NOBET.buff * 100 * D.buffs)}` : 'yok (5. ve 10. dakikada Kristal Muhafızı çıkar)'}</em>${D.bossReady ? '<div class="nb-boss"><b>Lav Yürek geldi</b><span>Ateş direnci önemli</span></div>' : ''}
    ${D.joined && !D.left && !my?.failed ? '<div class="mbtns"><button class="btn red" data-a="nbGo">Nöbete gir</button></div>' : my?.failed ? '<p class="mut">Partin düştü: kalan payın öbür partilere geçti.</p>' : `<p class="mut">Bu nöbete kayıtlı değilsin.</p><div class="nb-sira"><small>Sıradaki nöbet (${esc(b[D.br].name)})</small><b>${clock(D.start + NOBET.every * MIN)}</b><em>Kayıt bu nöbet bitince açılır</em><span class="nb-bas">Başlangıç saati</span></div>`}</div>`; // B3: kayıtsızken sıradaki nöbet (kayıt bu nöbetin bitişinde açılır; shared/nobet.js slotOf)
  else if (!desk) body = `<div class="nb-st ${D.won ? 'win' : 'lose'}"><small>Nöbet bitti</small><b>${D.won ? 'Kristal ayakta' : 'Kristal düştü'}</b><em>${D.waves}/${D.of} dalga</em>
    ${D.joined ? (D.got ? '<p class="mut">Sandığını aldın.</p>' : D.chest?.chest ? `<div class="mbtns"><button class="btn green" data-a="nbClaim">${NOBET.chests[D.chest.chest].name}’nı al</button></div><p class="mut">Hasar sıran: ${D.chest.rank}/${D.chest.of}</p>${D.chest.full === false ? '<p class="mut">Bu haftanın tam sandık hakkı doldu: bu sandıktan yalnız akçe çıkar.</p>' : ''}` : `<p class="mut">${esc(D.chest?.why || '')}</p>`) : ''}</div>`;
  const CI = { warrior: 'W', rogue: 'S', priest: 'R', mage: 'B' };
  const parties = D.parties?.length ? `<div class="nb-pt"><small>Partiler (ırkına göre, otomatik) · düşen partinin kalan payı ayaktakilere eşit paylaşılır</small>${D.parties.map(g => `<div class="nb-p ${g.failed ? 'fail' : g.ok ? 'ok' : ''} ${g.id === D.mine ? 'mine' : ''}">
    <b style="color:${FACTIONS[g.f]?.color || '#fff'}">${esc(g.name)}</b><span class="nb-mm">${g.members.map(x => `<i class="c-${x.cls}${x.me ? ' me' : ''}" title="${esc(x.name)} · ${esc(CLASSES[x.cls]?.name || x.cls)} · Sv. ${x.lvl}">${CI[x.cls] || '?'}</i>`).join('')}</span>
    <span class="nb-pb"><i style="width:${g.pct}%"></i></span><em>${g.failed ? 'Düştü' : g.ok ? 'Tamam' : `${g.done}/${g.quota}`}</em></div>`).join('')}</div>` : '';
  const top = D.top?.length && (D.phase === 'run' || D.phase === 'done') ? `<div class="nb-top"><small>Hasar sıralaması (iki ırk)</small>${D.top.map((x, i) => `<div class="${x.me ? 'me' : ''}"><span>${i + 1}.</span><b style="color:${FACTIONS[x.faction]?.color || '#efe4cc'}">${esc(x.name)}</b><em>${fmt(x.dmg)}</em></div>`).join('')}${D.me && D.me.rank > 10 ? `<div class="me"><span>${D.me.rank}.</span><b>${esc(S.name)}</b><em>${fmt(D.me.dmg)}</em></div>` : ''}</div>` : '';
  const chests = `<div class="nb-ch">${['blue', 'green'].map(k => `<div class="${k}"><b>${NOBET.chests[k].name}</b><small>${k === 'blue' ? 'Parti hasarında üst yarı' : 'Parti hasarında alt yarı'}</small><span class="nb-od">${NOBET.chests[k].give.map(x => `<i${rbVar() ? ' class="nb-rb"' : ''}>${rbVar() ? riBuyuk(lootKind(x)) : ri(lootKind(x))}${gName(x)}</i>`).join('')}</span></div>`).join('')}</div>`; // B3: ödül başına mevcut kaynak simgesi
  // Haftalık tam sandık hakkı (shared/nobet.js weeklyChests): tavandan sonra sandık yalnız akçe verir
  const hak = D.weekMax ? `<p class="mut nb-foot nb-hak">Tam sandık (Köz, Yakut, taş, mühür) haftada en çok ${D.weekMax} kez alınır; sonraki zaferlerde sandıktan yalnız akçe çıkar. Bu hafta kalan hak: ${D.weekLeft}/${D.weekMax}</p>` : '';
  const outcome = `<p class="mut nb-foot">Kazanmak için ayakta kalan bütün partilerin payı bitmeli ve Lav Yürek kesilmeli. Bir parti, üyeleri toplam ${NOBET.partyFail} savaş kaybedince düşer. Sandık ayakta kalan partilere verilir: parti hasarında üst yarı Mavi, alt yarı Yeşil.</p>${hak}`;
  if (desk) return watchDesk(D, `<p class="watch-quote">${quote}</p>${rules}${outcome}`, chests + outcome);
  return `<div class="nb">${intro()}${body}${parties}${rules}${top}${chests}${outcome}</div>`;
}

// V15-02 (G2): sandık ödüllerinde büyük ödül simgesi (V15 açık ve kit inmişse; Tav Közü / Mühür Taşı riBuyuk kod simgesiyle aynı boyda)
const rbVar = () => document.documentElement.classList.contains('v15') && !!ribUrl('akce');
let tick = null;
ACT.nobet = () => { v15Yukle('pve');
  openWin({ title: NOBET.name, displayTitle: NOBET.name, section: () => {
    const page = cur().watchDetails;
    return { title: NOBET.name + ' · ' + (page === 'rewards' ? 'Sandık içerikleri' : page ? 'Nöbet kuralları' : NOBET.place) };
  }, load: () => run('nobet.view'), render: () => html(cur()?.data) });
  const w = cur();
  let next = now() + 5000;
  clearInterval(tick);
  tick = setInterval(() => {
    if (cur() !== w || document.getElementById('win').hidden) { clearInterval(tick); return; }
    const counter = document.querySelector('#page [data-watch]'), t = now();
    if (counter) {
      const left = +counter.dataset.watch - t;
      counter.textContent = mmss(left);
      if (left <= 0) {
        const action = document.querySelector('#page .watch-foot button');
        if (action) action.disabled = true;
        w.watchDetails = false; next = t;
      }
    }
    if (w.watchDetails || t < next || (w.data && !w.data.br)) return;
    next = t + 5000;
    reload();
  }, 1000);
};
ACT.nbJoin = () => confirmBox(NOBET.name, `${fmt(NOBET.fee)} akçe ile katıl? Geri sayım ve nöbet boyunca başka savaşa giremezsin.`, async () => { closeModal(); const r = await run('nobet.join'); if (r) { toast('Nöbete kaydoldun. Geri sayım bitince çekileceksin.'); reload(); } });
ACT.nbLeave = () => confirmBox('Kaydı bırak', 'Kaydı bırakırsan ücret geri verilmez. Emin misin?', async () => { closeModal(); const r = await run('nobet.leave'); if (r) reload(); });
// ---- Ortak parti savaşı (shared/coop.js): partinin odasına katıl → lobi → aynı savaşı eş zamanlı oyna ----
const sleep = ms => new Promise(r => setTimeout(r, ms));
let lobbyOff = false;
function lobbyHtml(v) {
  const left = Math.max(0, Math.ceil((v.startAt - now()) / 1000));
  return `<h2>Parti toplanıyor</h2><div class="in nb-lobby"><p>Partinin gerçek oyuncuları aynı savaşa giriyor. Gelmeyen üyelerin kahramanları yapay zekâyla yanında savaşır.</p>
    <div class="nb-lb">${v.humans.map(h => `<span><i class="c-${h.cls || 'warrior'}">${({ warrior: 'W', rogue: 'S', priest: 'R', mage: 'B' })[h.cls] || '?'}</i>${esc(h.name)}</span>`).join('')}</div>
    <p class="mut">Savaş ${left} sn içinde başlar.</p><div class="mbtns"><button class="btn" data-a="nbLobbyOff">Vazgeç</button></div></div>`;
}
ACT.nbLobbyOff = () => { lobbyOff = true; closeModal(); };
ACT.nbGo = async () => {
  closeWin(true); closeModal(); lobbyOff = false;
  let v = await run('coop.join'); if (!v) return;
  while (v.status === 'lobby') {
    showModal(lobbyHtml(v));
    await sleep(1000);
    if (lobbyOff) { run('coop.leave', { id: v.id }); return; }
    v = await run('coop.view', { id: v.id, from: 0 }); if (!v) return;
  }
  closeModal();
  if (v.status === 'over' && v.claimed) { toast('Savaş sonucu hesabına işlendi.'); return ACT.hub(); }
  if (v.status === 'over' && !v.setup) { if (!v.claimed) await run('coop.done', { id: v.id }); return toast('Nöbet süresi doldu.'); }
  // kör oda (v.kor): her hamlenin nonce'u (nzs) hamle sunucuya yazıldıktan sonra gelir; motor onunla ilerler (combat.js step)
  const id = v.id, acts = [...(v.acts || [])], kor = !!v.kor, nzs = [...(v.nz || [])];
  const getAct = async i => { while (acts.length <= i) { await sleep(800); const r = await act('coop.view', { id, from: acts.length }).catch(() => null); if (r?.acts?.length && r.from === acts.length) { acts.push(...r.acts); if (kor) nzs.push(...(r.nz || [])); } if (r?.over?.reason === 'deadline' && acts.length <= i) return null; } return acts[i]; };
  const putAct = async (i, c) => { try { const r = await act('coop.act', { id, i, c }); if (acts.length === i) { acts.push(c); if (kor) nzs.push(r?.nz); } return true; } catch { return false; } };
  const step = kor ? async i => { if (nzs.length <= i) await getAct(i); return nzs[i] ?? null; } : null;
  await savasR4Hazirla([...(v.setup?.party || []), ...(v.setup?.waves || []).flat()]).catch(() => false); // REV04 (K03): yaratık sprite paketleri savaş kurulmadan hazır olsun
  hud.hidden = true; hideTown(); hideChatBar();
  // Sonuç ekranına oda kimliği gider ('coop:<oda>'): her dalganın sonucu ayrıdır (eski sabit 0, ikinci dalgadan sonra ses kancasını susturuyordu)
  runBattle({ setup: v.setup, env: 'shrine', mode: 'nobet', faction: S.faction, title: v.title, timer: 25, coop: { me: v.me, getAct, putAct }, step,
    onDone: async () => { let res = null; for (let k = 0; k < 6 && !res; k++) { try { res = await act('coop.done', { id }); } catch (e) { if (e.code === 'done') { toast('Savaş sonucu hesabına işlendi.'); return ACT.hub(); } if (k === 5) toast(e.message); } if (!res) await sleep(700); } if (!res) return ACT.hub(); showResult({ id: 'coop:' + id, title: res.title }, res, { mode: 'nobet' }, false); },
    onExit: () => confirmBox('Parti savaşından çık', 'Kahramanın savaşta kalır; sıran gelince yapay zekâ oynar.', () => { closeModal(); ACT.hub(); }, 'Çık') });
};
ACT.nbClaim = async () => { const r = await run('nobet.claim'); if (r) { toast(`${r.name}: ${r.loot.map(gName).join(', ')}`); if (r.capped) toast('Haftalık tam sandık hakkın dolmuştu: yalnız akçe verildi.'); reload(); } };

// Otomatik çekilme: kayıtlıyken nöbet başlayınca (savaşta değilse) ilk dalgaya girer; her nöbet için bir kez
let pulled = null;
setInterval(() => {
  const N = S?.nobet; if (!N || N.left || N.over || pulled === N.key) return;
  const t = now(); if (t < N.start || t >= N.start + NOBET.runMin * MIN) return;
  if (BT.on || hud.hidden) return; // savaşta ya da tam ekran bir sahnede: bitince bir sonraki yoklamada
  pulled = N.key; closeWin(true); closeModal(); toast(`${NOBET.name} başladı: partinle Sönmüş Mabet’e çekiliyorsun!`); ACT.nbGo();
}, 2000);
