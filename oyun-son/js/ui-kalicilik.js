import { collectionView, COLLECTION_REWARDS, collectionCounts, collectionRewardGot, collectionRewardReady } from '../shared/collection.js';
import { DESTAN } from '../shared/destan.js';
import { MOBS, codexMobs } from '../shared/zones.js';
import { periodBonusReady, periodExempt, dailyBonusReady } from '../shared/meta.js';
// Kalıcılık katmanının arayüzü: ana üsteki sağ sütun (zil, takvim, başarım), bildirim merkezi ve ayarları, giriş
// takvimleri, haftalık görevler, başarımlar ve unvanlar, öğretici ve cihaz bildirimleri.
// Kural hesaplamaz: içerik ve saf hesaplar shared/meta.js'ten okunur, her değişiklik sunucuya sorulur.
import { r4Url, r4Hazir } from './rev04.js';
import { rescueCard, rescueImages } from './ui-ogretici.js';
import { placeNow } from './ui-hub.js';
import { ormanOn, ormanSahne } from './orman.js'; // P26 K4: açılış ormanı 2B; hikâye ve ilk savaş ormanda geçer
import { SKILL_POINTS_FROM_LEVEL } from '../shared/content.js';
import { LOADOUT_ACTIVES } from '../shared/hero.js';
import { baseActives } from '../shared/skills.js';
import { clsOf } from '../shared/roster.js';
// Öğretici metni: oyuncunun sınıfının temel yeteneklerinin açılış seviyeleri kuraldan okunur ("3, 5, 8 ve 10.")
const temelSeviyeler = () => { const L = baseActives(clsOf(S)).map(x => x.lvl); return L.length > 1 ? `${L.slice(0, -1).join(', ')} ve ${L.at(-1)}.` : `${L[0]}.`; };
import { S, act, now, devUI, onState } from './api.js';
import { ACT, $, hud, modal, esc, fmt, toast, run, showModal, closeModal, openWin, redraw, cur, closeWin, heroImg, mobImg, ico, lootChip, lootToast, lootKind, dropText, med, loading, clockText, achTag, hooks, locked } from './ui-core.js';
import { dailyQuestsHtml } from './ui-town.js';
import { questBoard, collectQuestReward } from './ui-gorev.js';
import './ui-hub.js'; // sıra: Profil penceresi (ACT.profile) bu modülden önce tanımlanmış olmalı
import { view, onView } from './orient.js';
import { BT, TUTLOCK, OTO } from './combat.js';
OTO.ok = () => (S?.lvl | 0) >= OTO.lvl; // OTO.lvl (combat.js) şu an 1: OTO her seviyede açık (22 Kas); eski not "10. seviyede açılır" geçersiz
// Öğreticinin ve ödül kartının ardından bir kez gösterilir.
const OTO_INTRO = 'dd_oto_intro';
function otoIntro() {
  try { if (localStorage.getItem(OTO_INTRO)) return; } catch { return; }
  // Son ödül geldiğinde kayıt bitmiş görünür ama kutlama kartı hâlâ açıktır.
  if (!OTO.ok() || (S.tut && !S.tut.end) || !layer.hidden || TU.busy || askingAfterTutorial) return;
  if (!$('#battleUI').hidden || !$('#modal').hidden || !$('#win').hidden) return;
  try { localStorage.setItem(OTO_INTRO, '1'); } catch { }
  showModal(`<h2>Otomatik savaş</h2><div class="in">
    <p><b>Hazırlık ekranında</b> <b>Oto ✓</b> seçiliyse savaş otomatik başlar.</p>
    <p><b>Savaş sırasında</b> kahramanın yetenekleri ve iksirleri kullanır. Kontrolü almak veya geri vermek için <b>Otomatik</b> düğmesine dokun.</p>
    </div><div class="mbtns"><button class="btn green" data-a="closeModal">Anladım</button></div>`, 'oto-intro diyar-dialog');
}
setInterval(() => { if (S && !hud.hidden) otoIntro(); }, 1500);
TUTLOCK.hold = () => !!(S?.tut && !S.tut.end && ['battle', 'bar'].includes(TUT_STEPS[S.tut.s])); // K2: ilk iki öğretici savaşında OTO kapalı başlar
TUTLOCK.pot = () => !!(S?.tut && !S.tut.end && TUT_STEPS[S.tut.s] === 'bar' && !S.tut.f?.pot && !S.tut.f?.bar && !BT.pot); // iksir içilmeden savaş sürmez (19 Kas) // savaşta oyuncunun yetenek ve iksir kullandığı (öğretici 'bar' adımı)
import { POT } from '../shared/mana.js';
import { svg, ri, riBuyuk, ribUrl } from './icons.js';
import { CLASSES, FACTIONS, GAME, UNLOCK, QUESTS, hourOf, weekDay } from '../shared/content.js';
import { seasonEndAt } from '../shared/pvp.js';
import { RULES } from '../shared/rules.js'; // B3 T8 (G4, NI-3): Akın kartı (dalga sayısı, Tav Közü eşiği)
import { GRADES, itemBase } from '../shared/items.js';
import { ZONES } from '../shared/zones.js';
import { upkeepOf } from '../shared/sinks.js';
import {
  WEEKLY, WEEKLY_ALL, weeklyProgress, weeklyReady, MONTHLY, MONTHLY_ALL, monthlyProgress, monthlyReady, nextMonthAt, CAL7, CAL28, monthDay, monthGot, monthEndAt, cal7Ready, cal28Ready, calReady, nextDayAt, nextWeekAt,
  TUT_HUNT, ACH, ACH_CATS, ACH_STAT, ACH_CAP_STEPS, achValue, achHeld, achBonus, achOf, achTitle, stepPct, TUT_STEPS, TUT_ITEM, TUT_GIFT, tutActive, tutItemHeld,
  NOTIF_CATS, NOTIF_KIND, hypeLine, energyFullAt, mineFullAt, notifCatOn, notifQuietOn, shapeDevicePlan, NOTIF_QUIET, NOTIF_DEVICE_DAY_MAX,
} from '../shared/meta.js';

// ---------- Kodla çizilmiş ikonlar (zil, takvim) ----------
const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4a1.7 1.7 0 011.7 1.7v.5c2.9.8 4.8 3.3 4.8 6.4v3.5l1.9 2.8v1.3H3.600v-1.300l1.900-2.800V11c0-3.100 1.900-5.600 4.800-6.400v-.5A1.700 1.700 0 0112 2.400z"/><path d="M9.200 20h5.600a2.800 2.800 0 01-5.600 0z"/></svg>';
const CALI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h2.200v2.400h5.600V2H17v2.400h3.600V21.600H3.400V4.400H7zM5.600 9v10.400h12.800V9z"/><path d="M7.600 11h2.600v2.400H7.600zm3.900 0h2.600v2.400h-2.600zm3.900 0h1.800v2.400h-1.800zM7.600 15h2.600v2.400H7.600zm3.900 0h2.600v2.400h-2.600z"/></svg>';
const SLID = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h8v2H3zm12 0h6v2h-6zM3 11h3v2H3zm7 0h11v2H10zM3 16h10v2H3zm14 0h4v2h-4z"/><circle cx="13" cy="7" r="2.400"/><circle cx="8" cy="12" r="2.400"/><circle cx="15" cy="17" r="2.400"/></svg>';
const tico = html => `<span class="tico">${html}</span>`;
const KIND_ICON = { energy: 'energy', mine: 'mine', sale: 'market', mail: 'mail', arena: 'arena', clan: 'clan', week: 'quest', daily: 'quest', ach: 'trophy', friend: 'party', card: 'gem', ruler: 'crown', ferman: 'chat', grant: 'akce', terr: 'zones', upkeep: 'forge', kesif: 'zones' };
const kindSvg = k => (k === 'cal' ? CALI : svg(KIND_ICON[k] || 'mail'));
const CAT_ICON = {
  energy: 'ikon-enerji', stock: 'maden-kazma-ikon', market: 'simge-kervan', arena: 'icon_arena_meydan',
  clan: 'simge-klan', reset: 'simge-takvim', ach: 'simge-basarim', realm: 'icon_banner_sancak_savasi',
  social: 'simge-posta', kesif: 'simge-diyar-haritasi', event: 'simge-etkinlik'
};
const notifIcon = key => `<i class="nt-emblem" aria-hidden="true" style="--nt-art:var(--a-${CAT_ICON[key] || 'simge-bildirim'}_256)"></i>`;
const ago = t => { const s = Math.max(0, now() - t) / 1000; return s < 90 ? 'şimdi' : s < 3600 ? `${Math.floor(s / 60)} dk önce` : s < 86400 ? `${Math.floor(s / 3600)} sa önce` : `${Math.floor(s / 86400)} gün önce`; };
const untilText = ms => (ms >= 86400000 ? `${Math.floor(ms / 86400000)} gün ${Math.floor(ms % 86400000 / 3600000)} sa` : clockText(ms));
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };

// ---------- Ana üs: sağ üstte kaynakların altında Bildirim / Takvim / Başarım ----------
// Ana üs HUD'u her çizimde baştan yazılır (ui-hub.js); sütun, HUD yenilendikçe yeniden eklenir.
let unread = 0;
function railHtml() {
  const cal = calReady(S, now());
  return `<div class="krail">
    <button class="lbtn" data-a="notifs" title="Bildirimler"><i>${BELL}</i><span>Bildirim</span><span class="badge" id="kbell" ${unread ? '' : 'hidden'}>${unread}</span></button>
    <button class="lbtn" data-a="calendar" title="Giriş takvimi"><i>${CALI}</i><span>Takvim</span>${cal ? `<span class="badge">${cal}</span>` : ''}</button>
    <button class="lbtn" data-a="achs" title="Başarımlar ve unvanlar"><i>${svg('trophy')}</i><span>Başarım</span></button></div>`;
}
function dressHud() {
  if (!S || hud.hidden || !hud.querySelector('.dock') || hud.querySelector('.krail')) return;
  hud.insertAdjacentHTML('beforeend', railHtml());
  const nb = hud.querySelector('.lrail [data-a="news"]'); if (nb) hud.querySelector('.krail').prepend(nb); // 19 Kas: Duyuru, Bildirim'in solunda
  const wk = weeklyReady(S) + monthlyReady(S), q = hud.querySelector('.s2-dock [data-a="quests"], .dock [data-a="quests"]'); // haftalık ödüller Görevler rozetine eklenir
  if (wk && q) { let b = q.querySelector('.badge'); if (!b) { b = document.createElement('span'); b.className = 'badge'; b.textContent = '0'; q.appendChild(b); } b.textContent = (+b.textContent || 0) + wk; }
}
new MutationObserver(dressHud).observe(hud, { childList: true, attributes: true, attributeFilter: ['hidden'] });
function setUnread(n) { unread = n; const b = $('#kbell'); if (b) { b.hidden = !n; b.textContent = n; } }

// Zil: okunmamış sayısı sunucudan sorulur (ana üs görünürken 30 sn'de bir). Yeni bir kayıt varsa, kahramana seslenen
// sözü bir kez kısa ileti olarak gösterilir (öğretici sürerken gösterilmez).
let peekBusy = false;
async function peek() {
  if (!S || hud.hidden || document.hidden || peekBusy) return;
  peekBusy = true;
  const r = await act('notif.peek').catch(() => null);
  peekBusy = false;
  if (!r) return;
  setUnread(r.unread);
  if (r.top && !tutActive(S) && ls.get('dd_ntoast') !== r.top.id) { ls.set('dd_ntoast', r.top.id); if (r.top.k !== 'ach') later = later || r.top.title; }
}
setInterval(peek, 30000);
let hubWas = false;
let later = ''; // pencere ya da öğretici açıkken bekletilen kısa ileti (savaş sonucunun üstüne binmesin)
setInterval(() => {
  const on = !!S && !hud.hidden, front = on && $('#win').hidden;
  if (front && !hubWas) peek(); // ana üsse her dönüşte (savaştan, kapanan pencereden) bir kez
  hubWas = front;
  if (later && on && $('#modal').hidden && !tutActive(S) && !TU.card) { if (hooks.notifToast) hooks.notifToast({ title: later }); else toast(later); later = ''; } // bitiş kartının üstüne binmesin
  if (goLater && on && $('#modal').hidden && !tutActive(S) && !TU.card) jump(goLater);
}, 1500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) peek(); });

// Yeni başarım: sunucu kaydı gelen kutusuna yazar; durum gelince kısa ileti gösterilir
let achSeen = null;
onState(s => {
  if (!s?.notif) return;
  const last = s.notif.list.at(-1), key = last ? `${last.a}:${last.n}:${last.at}` : '';
  if (achSeen !== null && key && key !== achSeen) { const A = achOf(last.a); if (A) later = `${hypeLine('ach', `ach:${last.a}:${last.n}`, s.faction).text} ${A.name}${last.n === 1 ? ` · unvan: ${A.title}` : ''}`; setTimeout(peek, 400); } // zil sayacı beklemeden güncellenir
  achSeen = key;
});

// ---------- Bildirim merkezi ----------
const GO = {
  gate: () => ACT.gate({ tab: 'zones' }), mine: () => ACT.mine(), usta: () => ACT.mine(), mail: () => ACT.mail(), arena: () => ACT.gate({ tab: 'pvp' }),
  clan: () => ACT.clan(), weekly: () => ACT.quests({ tab: 'weekly' }), calendar: () => ACT.calendar(), quests: () => ACT.quests(), ach: () => ACT.achs(),
  friends: () => ACT.friends({ tab: 'req' }), paycard: () => ACT.yakutAl({ tab: 'card' }), // ui-odeme.js
  deflog: () => ACT.reports({ tab: 'def' }), // ui-rapor.js: savunmana yapılan saldırıların kaydı
  party: () => ACT.party(),
  kesif: () => ACT.kesif(), // ui-kesif.js
  rift: () => ACT.gate({ tab: 'dungeons' }), // Gök Yarığı (cihaz hatırlatması)
  yol: () => ACT.partyPath(), // ui-party.js: Karakter → Yetenek → Uzmanlık yolu
};
// Ana üs görünür değilse (açılış, savaş) istek bekletilir; ana üsse dönünce açılır
let goLater = null;
function jump(go) {
  const fn = typeof go !== 'string' ? null : Object.hasOwn(GO, go) ? GO[go] : hooks.go && Object.hasOwn(hooks.go, go) ? hooks.go[go] : null; // hooks.go: başka paketlerin ekranları (ui-dunya.js)
  if (!fn) return;
  if (!S || hud.hidden) { goLater = go; return; }
  goLater = null; closeModal(); fn();
}
ACT.notifGo = d => jump(d.go);
// Çekmece üzerinden gelindiyse yeni pencerenin sekmelerini örtmesin.
function menuPenceresi(cfg) {
  if (!modal.hidden && modal.querySelector('.p23m-grid')) closeModal();
  return openWin(cfg);
}
ACT.notifs = d => menuPenceresi({
  title: 'Bildirimler', scr: 'bildirim', tab: d?.tab || 'list', tabs: [{ id: 'list', label: 'Bildirimler', small: 'Son olaylar', pre: tico(BELL) }, { id: 'set', label: 'Ayarlar', small: 'Kategori ve cihaz', pre: tico(SLID) }],
  load: async t => {
    await DV.refresh();
    if (t !== 'list') return {};
    const r = await run('notif.list');
    if (r?.unread) await run('notif.read'); // liste açılınca okunmuş sayılır; "yeni" işaretleri bu açılışta görünür kalır
    if (r) setUnread(0);
    return r;
  },
  render: t => (t === 'list' ? notifList() : notifSettings()),
});
function notifList() {
  const D = cur().data;
  if (!D) return loading;
  const ask = S.notif.dev === null && DV.supported() && DV.perm !== 'denied' ? `<div class="row nask">${med('gift', 'gold')}<div class="grow"><b>${DV.native ? 'Oyun kapalıyken de haberin olsun' : 'Oyunda değilken de haberin olsun'}</b><br><span class="mut">Enerjin ya da maden depon dolunca telefonuna bildirim gelsin.</span></div><button class="btn sm green" data-a="devAsk">Aç</button></div>` : '';
  if (!D.list.length) return `${ask}<div class="hint">Henüz bildirim yok. Enerjin dolunca, eşyan satılınca, savunmana saldırılınca ya da klanında bir şey olunca burada görürsün.</div>`;
  return ask + D.list.map(e => `<button class="ibtn nrow ${e.unread ? 'new' : ''} ${e.muted ? 'muted' : ''}" data-a="notifGo" data-go="${esc(e.go)}">
      <span class="nface">${heroImg(CLASSES[e.cls] ? e.cls : 'warrior', false, 'sm')}<i class="nk">${kindSvg(e.k)}</i></span>
      <span class="nbody"><b>${esc(e.title)}</b><small>${esc(e.text)}${e.muted ? ' · sessiz' : ''}</small></span>
      <time>${ago(e.at)}</time></button>`).join('') + '<p class="mut">Bir bildirime dokun: ilgili ekran açılır. Kayıtlar 3 gün saklanır; posta, alınana kadar görünür.</p>';
}
// Açma-kapama anahtarı (19 Kas: Açık/Kapalı düğmesi yerine)
export const tgl = (on, a, extra = '', label = '') => `<button class="tgl${on ? ' on' : ''}" data-a="${a}" ${extra} role="switch" aria-checked="${on}" aria-label="${label}"><i></i></button>`;
function notifSettings() {
  const N = S.notif, p = DV.perm, on = S.notif.dev === true && p === 'granted', quiet = notifQuietOn(N), hh = h => `${String(h).padStart(2, '0')}:00`;
  const dev = !DV.supported() ? `<span class="mut">${FRAMED ? 'Gömülü deneme görünümünde cihaz bildirimi kullanılamaz; oyunu kendi sekmesinde ya da uygulama olarak açınca açabilirsin.' : 'Bu cihaz ya da tarayıcı bildirim gösteremiyor.'}</span>`
    : p === 'denied' ? '<span class="mut">Bildirim izni cihazda kapatılmış. Açmak için cihaz ayarlarından Korant Online’a bildirim izni ver.</span>'
      : on ? '<span class="mut">Açık. Zamanı gelen bildirimler bu cihazda gösterilir.</span>' : '<span class="mut">Kapalı. Açarsan önce ne göndereceğimizi anlatır, sonra cihazdan izin isteriz.</span>';
  return `<div class="hint">Kapalı kategori bildirim göndermez ve zil sayacına eklenmez; kayıtları listede sessiz olarak kalır. Ayarlar hesabında saklanır.</div>
    <div class="ntgrid">${Object.entries(NOTIF_CATS).map(([k, c]) => `<div class="row">${notifIcon(k)}<div class="grow"><b>${c.name}</b><br><span class="mut">${c.note}</span></div>${tgl(notifCatOn(N, k), 'notifCat', `data-k="${k}"`, c.name)}</div>`).join('')}</div>
    <h3>Cihaz bildirimleri</h3>
    <div class="row">${notifIcon('device')}<div class="grow"><b>${DV.native ? 'Oyun kapalıyken bildir' : 'Oyunda değilken bildir'}</b><br>${dev}</div>${!DV.supported() || p === 'denied' ? '' : on ? `<button class="btn sm" data-a="devTest">Dene</button>${tgl(true, 'devOff', '', 'Cihaz bildirimleri')}` : tgl(false, 'devAsk', '', 'Cihaz bildirimleri')}</div>
    <div class="row">${notifIcon('quiet')}<div class="grow"><b>Sessiz saat</b><br><span class="mut">${hh(NOTIF_QUIET.from)} – ${hh(NOTIF_QUIET.to)} arasında cihaz bildirimi gelmez; o saatlere düşen bildirim ${hh(NOTIF_QUIET.to)}’de gösterilir.</span></div>${tgl(quiet, 'notifQuiet', '', 'Sessiz saat')}</div>
    <p class="mut">Bir günde en çok ${NOTIF_DEVICE_DAY_MAX} cihaz bildirimi kurulur; fazlası gönderilmez. Keşif tamamlanınca da haber verilir; her kategoriyi yukarıdan ayrı ayrı kapatabilirsin.</p>
    <p class="mut">Cihaz bildirimleri sunucudan gönderilmez; oyunun bildiği zamanlar (enerjinin dolması, maden deposu, Bakım, Keşif, günlük ve haftalık yenilenme) bu cihazda kurulur. ${DV.native ? 'Uygulama kapalıyken de gelir.' : 'Tarayıcıda yalnızca oyun arka planda açık dururken gelir; Android uygulaması (APK) kapalıyken de gönderir.'}</p>
    ${devUI() ? '<div class="hint"><b>Test araçları</b><div class="mbtns"><button class="btn sm" data-a="devTut">Öğreticiyi yeniden başlat</button></div></div>' : ''}`;
}
// Yerel ayar işlemi sırasında aynı anahtar iki kez çalışmasın. Kullanıcı
// başka bir pencereye veya satıra geçmişse odağı geri çekme.
const pendingSettings = new Set();
async function switchNotification(cat, on) {
  if (pendingSettings.has(cat)) return;
  const page = $('#page'), current = cur();
  const field = () => Array.from(page?.querySelectorAll('[data-a=notifCat], [data-a=notifQuiet]') || [])
    .find(b => (b.dataset.k || 'quiet') === cat);
  const button = field();
  pendingSettings.add(cat);
  button?.setAttribute('aria-busy', 'true');
  try {
    if (await run('notif.set', { cat, on })) {
      planSoon();
      if (cur() !== current) return;
      const focused = button === document.activeElement;
      redraw();
      if (focused) field()?.focus({ preventScroll:true });
    }
  } finally {
    pendingSettings.delete(cat);
    button?.removeAttribute('aria-busy');
  }
}
ACT.notifCat = d => switchNotification(d.k, !notifCatOn(S.notif, d.k));
ACT.notifQuiet = () => switchNotification('quiet', !notifQuietOn(S.notif));
ACT.devTut = async () => { if (await run('dev.tut')) { closeWin(); TU.card = null; TU.sig = ''; tutTick(); } };

// ---------- Giriş takvimleri ----------
const gearName = d => `${GRADES[d.g].name} eşya`;
const dropFull = d => (d.t === 'gear' ? `${gearName(d)} (seviyene uygun, rastgele)` : dropText(d));
const dropChip = d => (d.t === 'gear' ? `<span class="chip rw">${ri('gear')}${gearName(d)}</span>` : lootChip(d));
// Hücredeki kısa gösterim: ikon + sayı (tam metin, hücreye dokununca ve bugünün satırında yazılır)
// B3 G5 (V15-02): takvim kutucuğunda boyalı büyük ödül simgesi (riBuyuk; görsel hazır değilse eski kod simgesi). 7. günün kademe eşyası
// (rastgele) büyük gün sandığıyla gösterilir; ad ve adet aynı kalır.
const dropIc = (d, big) => { const k = d.t === 'gear' ? (big ? 'sandik7' : '') : lootKind(d); return k && ribUrl(k) ? riBuyuk(k) : ri(d.t === 'gear' ? 'gear' : lootKind(d)); };
const dropMini = (d, big) => `<span class="kd">${dropIc(d, big)}<b>${d.t === 'gear' ? GRADES[d.g].name : fmt(d.n)}</b></span>`;
ACT.calendar = d => menuPenceresi({
  // alınacak giriş ödülü varsa o sekme, yoksa etkinlikler açılır
  title: 'Takvim', tab: d?.tab || (calReady(S, now()) ? (S.cal.n7.n < CAL7.length && cal7Ready(S, now()) ? 'n7' : 'm28') : 'ev'),
  tabs: [{ id: 'ev', label: 'Etkinlikler', small: evOpenCount() ? `${evOpenCount()} etkinlik açık` : 'Program', pre: tico(svg('timer')) }, { id: 'n7', label: 'Yedi Gün', small: S.cal.n7.n >= CAL7.length ? 'Tamamlandı' : 'Hoş geldin', pre: tico(CALI) }, { id: 'm28', label: 'Aylık (28 Gün)', small: '28 günlük döngü', pre: tico(CALI) }],
  render: t => `<section class="social-room almanac" data-calendar="${t}">${t === 'ev' ? eventsHtml() : t === 'n7' ? cal7Html() : cal28Html()}</section>`,
});
// ---------- Takvim › Etkinlikler: bütün zamanlı etkinlikler tek yerde ----------
// Her satır: şu an açık mı (ne kadar kaldı) ya da ne zaman başlar; "Git" ilgili ekranı açar. Saatler sunucu saatidir (UTC+3).
const H = 3600000;
const hourStart = t => t - (((t + 3 * H) % H + H) % H);
function eventList(t) {
  const h = hourOf(t), wd = weekDay(t), dayEnd = nextDayAt(t), wk = nextWeekAt(t);
  const akinOpen = h % 4 === 0, akinEnd = hourStart(t) + H, akinNext = hourStart(t) + (4 - (h % 4)) * H;
  const riftOpen = wd >= 5, riftNext = dayEnd + (4 - wd) * 24 * H; // cumartesi 00:00
  return [
    { id: 'akin', icon: 'akin', name: 'Akın', desc: `${RULES.akin.waves} dalgada en çok yaratığı kes; şan ve taş verir, ${RULES.akin.emberAt}+ puanda Tav Közü. Günde 3 hak.`, open: akinOpen, at: akinOpen ? akinEnd : akinNext, every: '4 saatte bir · 1 saat', go: () => ACT.gate({ tab: 'events' }), lock: 'arena' },
    { id: 'rift', icon: 'rift', name: 'Gök Yarığı', desc: 'Kader Çarkı parçası verir. Yalnızca cumartesi ve pazar.', open: riftOpen, at: riftOpen ? wk : riftNext, every: 'Hafta sonu', go: () => ACT.gate({ tab: 'dungeons' }), lock: 'rift' },
    { id: 'war', icon: 'banner', name: 'Büyük Sefer', desc: 'Kazandığın her savaş tarafına puan yazar; kazanan taraf 3 gün fazla eşya düşürür.', open: true, at: wk, every: 'Haftalık', go: () => ACT.gate({ tab: 'events' }) },
    { id: 'siege', icon: 'siege', name: 'Hisar Kuşatması', desc: 'Klanınla muhafızlara saldır; haftalık klan sıralaması.', open: true, at: wk, every: 'Haftalık · klan', go: () => ACT.gate({ tab: 'events' }), lock: 'siege' },
    { id: 'terr', icon: 'zones', name: 'Bölge hâkimiyeti', desc: 'Bölgelerde kazandığın zaferler ırkına puan yazar; hafta sonunda bölgeler el değiştirir.', open: true, at: wk, every: 'Haftalık', go: () => ACT.diyarMap() },
    { id: 'ruler', icon: 'crown', name: 'Kral seçimi', desc: 'Irkının yeni önderi seçilir; ulufe ve ferman onun elindedir.', open: true, at: wk, every: 'Haftalık', go: () => ACT.otag() },
    { id: 'season', icon: 'arena', name: 'Meydan sezonu', desc: 'Sezon sonunda ligine göre ödül ve unvan alırsın.', open: true, at: seasonEndAt(t), every: `${28} günde bir`, go: () => ACT.gate({ tab: 'pvp' }), lock: 'arena' },
    { id: 'daily', icon: 'quest', name: 'Günlük görevler', desc: 'Günlük görevler ve giriş ödülü yenilenir.', open: true, at: dayEnd, every: 'Her gün 00:00', go: () => ACT.quests() },
    { id: 'weekly', icon: 'quest', name: 'Haftalık görevler', desc: 'Haftalık görevler yenilenir.', open: true, at: wk, every: 'Pazartesi 00:00', go: () => ACT.quests({ tab: 'weekly' }) },
    { id: 'monthly', icon: 'quest', name: 'Aylık görevler', desc: 'Aylık görevler yenilenir.', open: true, at: nextMonthAt(t, S), every: 'Ayın 1\'i', go: () => ACT.quests({ tab: 'monthly' }) },
  ];
}
const evOpenCount = () => eventList(now()).filter(e => e.open && !['daily', 'weekly', 'monthly'].includes(e.id) && !(e.lock && locked(e.lock))).length;
const EVGO = {};
const DAYN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const eventEmblem = {
  akin: 'icon_akin', rift: 'simge-zindan', war: 'icon_banner_sancak_savasi', siege: 'simge-klan',
  terr: 'simge-diyar-haritasi', ruler: 'icon_berat', season: 'icon_arena_meydan',
  daily: 'simge-gorevler', weekly: 'simge-ana-gorev', monthly: 'simge-takvim'
};
function eventsHtml() {
  const t = now(), L = eventList(t), wd = weekDay(t);
  L.forEach(e => { EVGO[e.id] = e.go; });
  const strip = DAYN.map((n, i) => { const mark = [i >= 5 ? '<i class="ev-dot rift" title="Gök Yarığı"></i>' : '', i === 0 ? '<i class="ev-dot week" title="Haftalık yenilenme, Kral ve bölgeler"></i>' : '', '<i class="ev-dot akin" title="Akın: 4 saatte bir"></i>'].join('');
    return `<div class="ev-day ${i === wd ? 'today' : ''}"${i === wd ? ' aria-current="date"' : ''}><b>${n}</b><span>${mark}</span></div>`; }).join('');
  const rows = L.map(e => { const lk = e.lock && locked(e.lock);
    return `<div class="ev-row ${e.open && !lk ? 'on' : ''} ${lk ? 'lock' : ''}"><span class="ev-emblem" aria-hidden="true" style="--art:var(--a-${eventEmblem[e.id]}_256)">${svg(e.icon)}</span><div class="grow"><b>${e.name}</b> <span class="chip">${e.every}</span><br><span class="mut">${e.desc}</span></div>
      <div class="ev-when">${lk ? `<span class="chip">Kilitli · Sv. ${UNLOCK[e.lock]}</span>` : e.open ? `<b class="up">Açık</b><small>${clockText(e.at - t)} kaldı</small>` : `<b>Kapalı</b><small>${clockText(e.at - t)} sonra</small>`}</div>
      <button class="btn sm ${e.open && !lk ? 'green' : ''}" data-a="evGo" aria-label="${esc(e.name)} · Git" data-id="${e.id}" ${lk ? 'disabled' : ''}>Git</button></div>`; }).join('');
  return `<div class="ev-strip">${strip}</div><p class="mut ev-leg"><i class="ev-dot akin"></i>Akın <i class="ev-dot rift"></i>Gök Yarığı <i class="ev-dot week"></i>Haftalık yenilenme · Saatler sunucu saatidir.</p><div class="ev-list">${rows}</div>`;
}
ACT.evGo = d => { closeWin(); EVGO[d.id]?.(); };
function cal7Html() {
  const t = now(), n = S.cal.n7.n, ready = cal7Ready(S, t);
  const cards = CAL7.map((drops, i) => {
    const last = i === CAL7.length - 1, active = i === n && ready;
    const state = i < n ? 'Alındı' : i === n ? `${clockText(nextDayAt(t) - t)} sonra` : 'Bekliyor';
    const label = `${i + 1}. Gün${last ? ' · Büyük Ödül' : ''}`;
    const detail = drops.map(dropFull).join(', ');
    return `<article style="--gift:var(--r-nb3_gift_${i < n ? 'taken' : i + 1})" class="gift-day ${i < n ? 'got' : active ? 'now' : ''}${last ? ' finale' : ''}">
      <button data-a="calInfo" data-k="n7" data-i="${i}" aria-pressed="false" aria-label="${esc(label + ' · ' + detail + ' · ' + (active ? 'Alınabilir' : state))}">
        <b>${label}</b><span class="gift-set">${drops.map(d => dropMini(d, last)).join('')}</span>
      </button>
      ${active ? '<button class="day-claim" data-a="calClaim" data-k="n7">Ödülü Al</button>' : `<span class="gift-status">${state}</span>`}
    </article>`;
  }).join('');
  return `<div class="gift-week" aria-label="Yedi gün • ${n}/${CAL7.length} ödül alındı">${cards}</div>
    <p class="gift-note" role="status">${n >= CAL7.length ? 'Yedi ödülü de aldın. Aylık takvim her gün yeni bir ödül verir.' : 'Her gün bir ödül. Bir gün kaçırırsan kaldığın yerden devam edersin. Ayrıntılar için güne dokun.'}</p>`;
}
function cal28Html() {
  const t = now(), i = monthDay(t), got = monthGot(S, t), ready = cal28Ready(S, t);
  const cards = CAL28.map((drops, d) => {
    const taken = got.includes(d), big = d % 7 === 6;
    const state = taken ? 'Alındı' : d < i ? 'Kaçırıldı' : d === i ? 'Bugün' : '';
    return `<button class="month-day ${taken ? 'got' : d < i ? 'miss' : d === i ? 'now' : ''}${big ? ' finale' : ''}" data-a="calInfo" data-k="m28" data-i="${d}" aria-pressed="false"${d === i ? ' aria-current="date"' : ''}
      aria-label="${esc([d + 1 + '. Gün', state, ...drops.map(dropFull)].filter(Boolean).join(' · '))}">
      <b>${d + 1}. Gün</b><span class="gift-set">${dropMini(drops[0])}${drops.length > 1 ? `<i>+${drops.length - 1}</i>` : ''}</span>
      ${state ? `<small>${state}</small>` : ''}
    </button>`;
  }).join('');
  return `<div class="gift-month">${cards}</div>
    <div class="today-gift"><b>Bugün · ${i + 1}. Gün</b><div class="chips">${CAL28[i].map(dropChip).join('')}</div>
    <button class="day-claim" data-a="calClaim" data-k="m28" ${ready ? '' : 'disabled'}>${ready ? 'Ödülü Al' : 'Alındı'}</button></div>
    <p class="gift-note" role="status">Ödüller yalnızca kendi gününde alınır. Her yedinci gün büyük ödül var. Yeni takvime ${untilText(monthEndAt(t) - t)} kaldı. Ayrıntılar için güne dokun.</p>`;
}
ACT.calInfo = d => {
  const days = d.k === 'n7' ? CAL7 : CAL28, i = Number(d.i);
  const view = $('#page .almanac');
  if (!days[i] || view?.dataset.calendar !== d.k) return;
  const button = view.querySelector(`[data-a=calInfo][data-i="${i}"]`);
  if (!button) return;
  const select = button.getAttribute('aria-pressed') !== 'true';
  for (const day of view.querySelectorAll('[data-a=calInfo]')) {
    day.setAttribute('aria-pressed', String(select && day === button));
  }
  const note = view.querySelector('.gift-note');
  note.dataset.hint ??= note.textContent;
  const detail = `${i + 1}. gün · ${days[i].map(dropFull).join(' · ')}`;
  note.textContent = select ? detail : note.dataset.hint;
  note.classList.toggle('detail', select);
  // Dar ekranda not kaydırma alanı dışında kalabilir.
  const a = note.getBoundingClientRect(), b = $('#page').getBoundingClientRect();
  if (select && (a.bottom > b.bottom || a.right > b.right || a.left < b.left || a.top < b.top)) toast(detail);
};
const pendingClaims = new Set();
ACT.calClaim = async ({ k }) => {
  if (pendingClaims.has(k) || !['n7', 'm28'].includes(k)) return;
  const screen = cur();
  const button = $(`#page [data-a=calClaim][data-k="${k}"]`);
  pendingClaims.add(k);
  if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
  try {
    const r = await run('cal.claim', { k });
    if (r) {
      lootToast(r.loot);
      if (screen === cur()) redraw();
    }
  } finally {
    pendingClaims.delete(k);
    if (button?.isConnected) { button.disabled = false; button.removeAttribute('aria-busy'); }
  }
};

// ---------- Görevler: Günlük (ui-town.js) + Haftalık ----------
const QUEST_ICON = { win: 'battle', up: 'forge', break: 'shatter', boss: 'boss', arena: 'arena', collect: 'wagon', daily: 'quest' };
const questTabs = () => { const d = QUESTS.filter(q => Math.min(q.need, S.daily.q[q.key] || 0) >= q.need && !S.daily.qdone[q.id]).length + (S.daily.gift ? 0 : 1) + (dailyBonusReady(S) ? 1 : 0), w = weeklyReady(S), m = monthlyReady(S); return [{ id: 'daily', label: 'Günlük', small: d ? `${d} ödül hazır` : '00:00’da yenilenir', icon: 'quest' }, { id: 'weekly', label: 'Haftalık', small: w ? `${w} ödül hazır` : 'Pazartesi yenilenir', icon: 'trophy' }, { id: 'monthly', label: 'Aylık', small: m ? `${m} ödül hazır` : 'Ayın 1’inde yenilenir', icon: 'trophy' }]; };
ACT.quests = d => openWin({ title: 'Görevler', tab: d?.tab === 'weekly' || d?.tab === 'monthly' ? d.tab : 'daily', tabs: questTabs(), render: t => (t === 'weekly' ? weeklyHtml() : t === 'monthly' ? monthlyHtml() : dailyQuestsHtml()) });
function weeklyHtml() {
  const done = S.weekly.done || {};
  return questBoard({ list: WEEKLY, prog: q => weeklyProgress(S, q), done: id => !!done[id], claim: 'weeklyClaim', go: 'questGo', noGo: q => q.id === 'daily', icon: q => QUEST_ICON[q.id] || 'quest',
    exempt: q => periodExempt(S, 'weekly', q), allDone: periodBonusReady(S, 'weekly'), allGot: !!done.all, bonusAct: 'weeklyBonus', bonus: WEEKLY_ALL, bonusName: 'Bu dönem gerekli görevleri bitir', timer: `Pazartesi 00:00 · ${untilText(nextWeekAt(now()) - now())}` });
}
function monthlyHtml() {
  const done = S.monthly?.done || {};
  return questBoard({ list: MONTHLY, prog: q => monthlyProgress(S, q), done: id => !!done[id], claim: 'monthlyClaim', go: 'questGo', noGo: q => q.id === 'daily', icon: q => QUEST_ICON[q.id] || 'quest',
    exempt: q => periodExempt(S, 'monthly', q), allDone: periodBonusReady(S, 'monthly'), allGot: !!done.all, bonusAct: 'monthlyBonus', bonus: MONTHLY_ALL, bonusName: 'Bu dönem gerekli görevleri bitir', timer: `Ayın 1'i · ${untilText(nextMonthAt(now(), S) - now())}` });
}
ACT.monthlyClaim = async (d, button) => { const r = await collectQuestReward('monthly.claim', d.id, button); if (r) lootToast(r.loot); };
ACT.monthlyBonus = async (d, button) => { const r = await collectQuestReward('monthly.bonus', undefined, button); if (r) lootToast(r.loot); };
ACT.weeklyClaim = async (d, button) => { const r = await collectQuestReward('weekly.claim', d.id, button); if (r) lootToast(r.loot); };
ACT.weeklyBonus = async (d, button) => { const r = await collectQuestReward('weekly.bonus', undefined, button); if (r) lootToast(r.loot); };

// ---------- Başarımlar ve unvanlar ----------
const AC = { cat: 'all' };
const VC = { cat: 'all', page: 0, missing: false };
const ACH_ICON = { boss: 'boss', clan: 'clan' };
const bonusLine = () => { const b = achBonus(S); return Object.keys(ACH_STAT).map(k => `${ACH_STAT[k]} +${stepPct(Math.min(ACH_CAP_STEPS, b.steps[k]))}`).join(' · '); };
ACT.achs = d => {
  const { collected, total } = collectionView(S);
  AC.cat = 'all';
  VC.cat = 'all'; VC.page = 0; VC.missing = false;
  return menuPenceresi({
    title: 'Başarımlar', displayTitle: 'Başarımlar ve Koleksiyon', top: true, tab: ['titles','collection'].includes(d?.tab) ? d.tab : 'list',
    tabs: [{ id: 'list', label: 'Başarımlar', small: `${ACH.reduce((a, A) => a + achHeld(S, A.id), 0)}/${ACH.reduce((a, A) => a + A.tiers.length, 0)} kademe`, icon: 'trophy' }, { id: 'titles', label: 'Unvan ve Bonus', small: 'Kalıcı güç', icon: 'crown' }, { id: 'collection', label: 'Vahran Koleksiyonu', small: `${collected}/${total} eşya`, icon: 'book' }],
    render: honorsHtml,
  });
};
const VC_CATS = {all:'Tüm eşyalar',weapon:'Silahlar',armor:'Zırhlar',shield:'Kalkanlar',jewel:'Takılar',mob:'Yaratıklar',boss:'Bosslar',story:'Destan'};
function collectionModel() {
  const V = collectionView(S), mobs = codexMobs(), seen = id => (S.codex?.[id]?.k || 0) > 0;
  const groups = {
    mob: mobs.filter(id => !MOBS[id].boss),
    boss: mobs.filter(id => MOBS[id].boss),
    story: DESTAN
  };
  const found = (key, x) => key === 'story' ? !!S.destan?.done?.[x.id] : groups[key] ? seen(x) : x.owned;
  const list = key => groups[key] || (key === 'all' ? V.items : V.items.filter(x => x.kind === key));
  const meter = (key, overview = false) => {
    const group = list(key), total = key === 'all' ? V.total : group.length;
    const count = key === 'all' ? V.collected : group.filter(x => found(key, x)).length;
    const monster = key === 'mob' || key === 'boss';
    const art = monster && group.length ? mobImg(group.find(seen) || group[0])
      : key === 'story' ? riBuyuk('seal') : key === 'all' ? riBuyuk('sandik')
      : group.length ? ico({ b:group[0].b, g:0, p:0 }) : '';
    return `<button data-a="${overview ? 'collectionOpen' : 'collectionCat'}" data-k="${key}" ${overview ? '' : `aria-pressed="${VC.cat === key}"`}>
      <i>${art}</i><span>${VC_CATS[key]}</span><b>${count}/${total}</b>
      <progress max="${total || 1}" value="${count}" aria-label="${VC_CATS[key]}"></progress></button>`;
  };
  return { V, groups, found, list, meter };
}
function honorsHtml(tab) {
  if (tab === 'collection') return collectionHtml();
  const {meter} = collectionModel();
  return `<section class="relics honors"><div class="honors-list">${tab === 'titles' ? titlesHtml() : achListHtml()}</div>
    <aside class="relic-log"><h3>Koleksiyon ilerlemesi</h3>${['weapon','armor','mob'].map(k => meter(k, true)).join('')}${kolOdulSerit()}</aside></section>`;
}
ACT.collectionOpen = d => {
  if (!Object.hasOwn(VC_CATS, d.k)) return;
  VC.cat = d.k; VC.page = 0; VC.missing = false;
  ACT.tab({id:'collection'});
};
function collectionHtml() {
  const { V, groups, found, list, meter } = collectionModel();
  const rows = list(VC.cat).filter(x => !VC.missing || !found(VC.cat, x));
  const pages = Math.max(1, Math.ceil(rows.length / 24));
  VC.page = Math.max(0, Math.min(VC.page, pages - 1));
  const card = x => {
    const owned = found(VC.cat, x), status = owned ? 'Tamamlandı' : 'Eksik';
    let image, name, actions = '';
    if (VC.cat === 'story') {
      image = ri('book');
      name = x.title || x.name || ('Bölüm ' + x.id);
    } else if (groups[VC.cat]) {
      image = mobImg(x);
      name = MOBS[x].name;
      actions = `<button data-a="mob" data-id="${esc(x)}">Bilgi</button>`;
    } else {
      image = ico({b:x.b, g:x.unique ? 2 : (x.badges.at(-1) ?? 0), p:0});
      name = x.name;
      actions = (x.unique ? [2] : [0,1]).map(g => `<button data-a="cxItem" data-b="${esc(x.b)}" data-g="${g}" aria-label="${esc(x.name)} · ${esc(GRADES[g].name)} kaynağı">${x.badges.includes(g) ? '✓ ' : ''}${esc(GRADES[g].name)}</button>`).join('');
    }
    return `<article class="relic-card${owned ? ' owned' : ''}"><span>${image}</span><b>${esc(name)}</b><small>${status}</small><div>${actions}</div></article>`;
  };
  return `<section class="relics">
    <div class="relic-top"><b>Vahran Koleksiyonu · ${VC_CATS[VC.cat]}</b>
      <button data-a="collectionMissing" aria-pressed="${VC.missing}">${VC.missing ? '✓ ' : ''}Sadece eksikler</button></div>
    <div class="relic-cards">${rows.slice(VC.page * 24, VC.page * 24 + 24).map(card).join('') || '<p>Bu filtrede kayıt yok.</p>'}</div>
    <aside class="relic-log"><h3>Koleksiyon ilerlemesi</h3>${Object.keys(VC_CATS).map(key => meter(key)).join('')}
      <p>Koleksiyon ${V.total} eşya çeşidini sayar. Standart ve Nadir aynı çeşidin rozetleridir. Ödüller kalıcı güç vermez.</p></aside>
    <div class="relic-pages"><button data-a="collectionPage" data-d="-1" ${VC.page ? '' : 'disabled'}>Önceki</button>
      <span>${VC.page+1} / ${pages}</span><button data-a="collectionPage" data-d="1" ${VC.page===pages-1?'disabled':''}>Sonraki</button></div>
    ${kolOdulSerit()}</section>`;
}
// Koleksiyon ödülleri (shared/collection.js COLLECTION_REWARDS): tek seferlik kilometre taşları; güç vermez. Şerit sıradaki hedefi ve
// alınabilir ödül sayısını gösterir; liste ayrı pencerede, her ödül kendi "Ödülü al" düğmesiyle (sunucu sayıyı kayıttan doğrular).
const KOL_AD = (track, n) => (track === 'uniq' ? `${n} Eşsiz çeşidi` : `${n} eşya çeşidi`); // ayrı kalıplar: çeviri sözlüğü tek anahtarla bulur
function kolOdulSerit() {
  const c = collectionCounts(S), hazir = collectionRewardReady(S), alinan = COLLECTION_REWARDS.filter(R => collectionRewardGot(S, R.id)).length;
  const sira = COLLECTION_REWARDS.find(R => !collectionRewardGot(S, R.id) && c[R.track] < R.need);
  return `<div class="kol-odul${hazir ? ' rdy' : ''}"><span class="kol-odul-t"><b>Koleksiyon ödülleri</b><small><span>${alinan}/${COLLECTION_REWARDS.length} alındı</span>${sira ? `<span> · sıradaki:</span> <span>${KOL_AD(sira.track, sira.need)}</span> <span>(${c[sira.track]}/${sira.need})</span>` : ''}</small></span><button class="btn ${hazir ? 'green' : 'blue'}" data-a="collectionRewards">${hazir ? `${hazir} ödül hazır` : 'Ödüller'}</button></div>`;
}
ACT.collectionRewards = () => {
  const c = collectionCounts(S);
  const satir = R => { const got = collectionRewardGot(S, R.id), n = Math.min(c[R.track], R.need), can = !got && c[R.track] >= R.need;
    return `<div class="kol-or ${got ? 'done' : can ? 'ready' : ''}"><span class="kol-or-t"><b>${KOL_AD(R.track, R.need)}</b><small>${n}/${R.need}</small><progress aria-label="${KOL_AD(R.track, R.need)}" value="${n}" max="${R.need}"></progress></span><span class="chips">${R.give.map(lootChip).join('')}</span>${got ? '<span class="chip kol-or-ok">Alındı</span>' : can ? `<button class="btn green" data-a="collectionClaim" data-id="${R.id}">Ödülü al</button>` : `<span class="chip kol-or-ok">${R.need - n} kaldı</span>`}</div>`; };
  showModal(`<h2>Koleksiyon ödülleri</h2><div class="in kol-om"><p class="mut">Her ödülü bir kez alabilirsin. Daha önce topladığın çeşitler de sayılır.</p>
    <div class="kol-ol">${COLLECTION_REWARDS.map(satir).join('')}</div></div>`, 'relic-rewards');
};
ACT.collectionClaim = async d => { const r = await run('collection.claim', { id: d.id }); if (r) { lootToast(r.loot); redraw(); ACT.collectionRewards(); } };
function refreshRelics() {
  const y = document.querySelector('.relic-log')?.scrollTop || 0;
  redraw();
  const log = document.querySelector('.relic-log');
  if (log) log.scrollTop = y;
}
ACT.collectionCat=d=>{if(Object.hasOwn(VC_CATS,d.k)){VC.cat=d.k;VC.page=0;refreshRelics();}};
ACT.collectionMissing=()=>{VC.missing=!VC.missing;VC.page=0;refreshRelics();};
ACT.collectionPage=d=>{VC.page+=Number(d.d)===1?1:-1;refreshRelics();};
ACT.titles = () => ACT.achs({ tab: 'titles' });
// R024. Tamamlanan kademeler kayıttan gelir. Sonraki hedefin sırası yalnız sunumu etkiler.
const ACH_ART = { anvil: 'ors', mine: 'kulce', battle: 'xp', arena: 'madalya', market: 'akce', coll: 'sandik', loyal: 'sandik7', realm: 'seal' };
function achProgress(A) {
  const held = achHeld(S, A.id), max = A.tiers.length, full = held >= max;
  const goal = A.tiers[full ? max - 1 : held], value = full ? goal : Math.min(achValue(S, A), goal);
  return { A, held, max, full, goal, value, order: full ? -1 : value / goal };
}
function achRow({ A, held, max, full, goal, value }) {
  const art = ACH_ART[A.cat] ? riBuyuk(ACH_ART[A.cat]) : svg(ACH_ICON[A.cat] || 'trophy');
  return `<article class="deed${held ? ' earned' : ''}" data-ach="${A.id}" tabindex="-1">
    <span class="deed-seal" aria-hidden="true">${art}</span>
    <div class="deed-info"><h3>${A.name}${A.name === A.title ? '' : ` <em>· ${A.title}</em>`}</h3>
      <div class="deed-track"><progress max="${goal}" value="${value}" aria-label="${A.name}"></progress><b>${fmt(value)} / ${fmt(goal)}</b></div>
      <small>${full ? 'Bütün kademeler tamamlandı' : A.text(goal)} · Kademe başına ${ACH_STAT[A.stat]} +${stepPct(1)}</small>
    </div>
    <span class="deed-level"><b>${full ? 'Tamamlandı' : held ? 'Açıldı' : 'Kademe'}</b>${held} / ${max}</span>
  </article>`;
}
function achListHtml() {
  const list = ACH.filter(A => AC.cat === 'all' || A.cat === AC.cat).map(achProgress);
  if (AC.cat === 'all') list.sort((a, b) => b.order - a.order);
  return `<p class="pa-bonus"><b>Kalıcı bonus</b> · ${bonusLine()} <span>(sınır +${stepPct(ACH_CAP_STEPS)})</span></p>
    <div class="pa-cats">${[['all', 'Tümü'], ...Object.entries(ACH_CATS)].map(([k, n]) => `<button data-a="achCat" data-k="${k}" aria-pressed="${AC.cat === k}" class="${AC.cat === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="deed-list">${list.map(achRow).join('')}</div>`;
}
ACT.achCat = d => {
  AC.cat = d.k === 'all' || Object.hasOwn(ACH_CATS, d.k) ? d.k : 'all';
  redraw();
  document.querySelector('.honors .pa-cats .on')?.scrollIntoView({block:'nearest', inline:'nearest'});
};
function titlesHtml() {
  const b = achBonus(S), cur0 = S.ach.title, own = ACH.filter(A => achHeld(S, A.id) > 0), rest = ACH.filter(A => achHeld(S, A.id) < 1);
  const bonus = k => {
    const steps = b.steps[k], active = Math.min(ACH_CAP_STEPS, steps);
    return `<div><b>${ACH_STAT[k]}</b><strong>+${stepPct(active)}</strong>
      <progress value="${active}" max="${ACH_CAP_STEPS}" aria-label="${ACH_STAT[k]}"></progress>
      <small>${steps} kademe</small></div>`;
  };
  return `<div class="honor-bonuses">${Object.keys(ACH_STAT).map(bonus).join('')}</div>
    <p class="mut">Her kademe tüm partine +${stepPct(1)} verir. Nitelik başına +${stepPct(ACH_CAP_STEPS)} sınırından sonra unvan ve kademe kazanmaya devam edersin.</p>
    <h3 class="honor-label">Unvanın · ${own.length} / ${ACH.length}</h3>
    <p class="mut">Unvanın profilde, oyuncu kartında, sohbette ve sıralamada görünür. Kilitli bir unvana dokunarak hedefini görebilirsin.</p>
    <p>${cur0 && achOf(cur0) ? `Seçili: ${achTag(cur0)} <button class="btn sm" data-a="titleSet" data-id="">Kaldır</button>` : own.length ? 'Henüz unvan seçmedin. Aşağıdan birine dokun.' : 'Henüz unvanın yok. Bir başarımın ilk kademesini tamamlayınca unvanı açılır.'}</p>
    <div class="tgrid">${own.map(A => `<button class="tbtn ${cur0 === A.id ? 'on' : ''}" aria-pressed="${cur0 === A.id}" data-a="titleSet" data-id="${A.id}"><b>${A.title}</b><small>${A.name}</small></button>`).join('')}${rest.map(A => `<button class="tbtn lock" data-a="titleGoal" data-id="${A.id}" aria-label="${A.title} için hedefi göster"><b>${A.title}</b><small>${A.text(A.tiers[0])}</small></button>`).join('')}</div>`;
}
// R023. Karakter sekmesi açık kalır. Kazanılmış kademeler unvan değiştirilince sıfırlanmaz.
ACT.titlePicker = () => {
  const current = S.ach.title, bonus = achBonus(S);
  const rows = ACH.map(achProgress);
  const rank = ({ A, held }) => A.id === current ? 0 : held ? 1 : 2;
  rows.sort((a,b) => rank(a) - rank(b) || (a.held ? 0 : b.order - a.order));
  const titles = rows.map(({ A, held, value, goal }) => {
    const active = A.id === current;
    const hint = A.text(goal);
    const progress = `${ACH_STAT[A.stat]} · ${held}/${A.tiers.length} kademe`;
    return `<button class="badge-choice ${active ? 'worn' : held ? 'earned' : 'sealed'}"
      data-a="${held ? 'titleSet' : 'titleLock'}" data-id="${active ? '' : A.id}"
      ${held ? 'aria-pressed="' + active + '"' : ''}>
      <b>${esc(A.title)}</b><span class="badge-progress">${held ? esc(progress) : esc(hint)}
        ${held ? '' : `<progress aria-label="${esc(A.title)}" value="${value}" max="${goal}"></progress>`}</span>
      <strong>${active ? 'Kaldır' : held ? 'Kuşan' : 'Kilitli'}</strong></button>`;
  }).join('');
  const equipped = achTitle(current);
  const summary = equipped ? `Etkin · ${equipped}` : rows.some(row => row.held) ? 'Unvan seçilmedi' : 'İlk kademede unvan açılır';
  showModal(`<div class="badge-top"><b role="heading" aria-level="2">Unvan Seçimi</b></div>
    <div class="badge-roll" aria-label="Unvanlar" role="region" tabindex="0">${titles}</div>
    <div class="badge-bonus" id="badge-bonus" tabindex="0" hidden><h3>Kalıcı bonuslar</h3>
      ${Object.keys(ACH_STAT).map(k => `<p class="badge-score"><b>${esc(ACH_STAT[k])}</b><span>${bonus.steps[k]} kademe</span><strong>+${stepPct(Math.min(ACH_CAP_STEPS, bonus.steps[k]))}</strong></p>`).join('')}
      <p>Her başarım kademesi ilgili niteliğe +${stepPct(1)} ekler. Her nitelik için sınır +${stepPct(ACH_CAP_STEPS)}.</p>
      <p>Bonuslar unvan seçimine bağlı olmadan tüm ekibine uygulanır. Seçtiğin unvan profilinde, oyuncu kartında, sohbette ve sıralamada görünür.</p>
    </div>
    <div class="badge-controls"><span role="status">${esc(summary)}</span><button data-a="badgeBonus" aria-controls="badge-bonus" aria-expanded="false">Bonuslar</button></div>`, 'badge-picker');
};
ACT.badgeBonus = () => {
  const box = modal.querySelector('.badge-picker');
  if (!box) return;
  const bonus = box.querySelector('.badge-bonus'), toggle = box.querySelector('[data-a=badgeBonus]');
  bonus.hidden = !bonus.hidden;
  box.querySelector('.badge-roll').hidden = !bonus.hidden;
  toggle.setAttribute('aria-expanded', String(!bonus.hidden));
  toggle.textContent = bonus.hidden ? 'Bonuslar' : 'Unvanlar';
};
ACT.titleSet = async d => {
  const box = modal.querySelector('.badge-picker');
  const r = await run('title.set', { id: d.id || null });
  if (!r) return;
  toast(r.title ? `Unvanın: ${achOf(r.title).title}` : 'Unvan kaldırıldı.');
  redraw();
  if (box?.isConnected) {
    ACT.titlePicker();
    modal.querySelector('.badge-choice.worn, .badge-choice.earned')?.focus({ preventScroll: true });
  }
};
// Yalnız Başarımlar penceresindeki kilitli kartlar hedef satırına gider. Karakter seçicisi ayrı kalır.
ACT.titleGoal = d => {
  const A = achOf(d.id);
  if (!A) return;
  AC.cat = A.cat;
  ACT.tab({ id: 'list' });
  const row = document.querySelector(`.honors [data-ach="${A.id}"]`);
  if (!row) return;
  document.querySelector('.honors .pa-cats .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  row.focus({ preventScroll: true });
  row.scrollIntoView({ block: 'center', inline: 'nearest' });
};
ACT.titleLock = d => {
  const A = achOf(d.id);
  if (!A) return;
  const { value, goal } = achProgress(A);
  toast(`${A.title} · ${A.text(goal)} (${fmt(value)}/${fmt(goal)})`);
};

// Profil penceresi (ui-hub.js): seçili unvan ve Unvan düğmesi eklenir
const baseProfile = ACT.profile;
ACT.profile = () => {
  baseProfile();
};
// Profilde adın önündeki [Unvan]: dokununca kazanılmış unvanlar ve "Ünvansız" seçeneği açılır.
// Ünvansız seçilirse unvan hiçbir yerde görünmez; yalnızca kendi profilinde yer tutucu "[Ünvan]" kalır.
ACT.titlePick = () => {
  const cur0 = S.ach?.title || null, own = ACH.filter(A => achHeld(S, A.id) > 0);
  const opt = (id, name, sub) => `<button class="tbtn ${(cur0 || '') === id ? 'on' : ''}" data-a="titlePickSet" data-id="${id}"><b>${name}</b><small>${sub}</small></button>`;
  showModal(`<h2>Unvan seç</h2><div class="in"><p class="mut">Seçtiğin unvan adının önünde <b>[Unvan] Ad</b> biçiminde her yerde görünür: sohbet, sıralama, klan, oyuncu kartı.</p>
    <div class="tgrid">${opt('', 'Ünvansız', 'Unvan gösterilmez')}${own.map(A => opt(A.id, `[${A.title}]`, A.name)).join('')}</div>
    ${own.length ? '' : '<p class="mut">Henüz unvanın yok. Başarımların ilk kademesini tamamladıkça unvanlar açılır.</p>'}
    <div class="mbtns"><button class="btn sm" data-a="titlesMenu">Bütün unvanlar</button><button class="btn" data-a="profile">Geri</button></div></div>`);
};
ACT.titlePickSet = async d => { const r = await run('title.set', { id: d.id || null }); if (r) { hooks.hud(); ACT.profile(); } };
ACT.titlesMenu = () => { closeModal(); ACT.titles(); };

// ---------- Cihaz bildirimleri ----------
// Sunucudan bildirim gönderilmez. Oyunun bildiği zamanlar (enerji, maden, Bakım, günlük ve haftalık yenilenme) cihazda
// kurulur: Android paketinde Capacitor LocalNotifications (uygulama kapalıyken de gelir), tarayıcıda Notifications API
// (yalnızca sayfa arka planda açıkken; tarayıcılar kapalı sayfa için zamanlama sunmaz).
const CAPN = (() => { const c = window.Capacitor; return c && c.isNativePlatform?.() && c.isPluginAvailable?.('LocalNotifications') && typeof c.nativePromise === 'function' ? c : null; })();
const LN = 'LocalNotifications', PLAN_IDS = { energy: 7101, mine: 7102, daily: 7104, week: 7105, upkeep: 7107, kesif: 7108, season: 7109, rift: 7110 }, ESKI_PLAN_IDS = [7103, 7106]; // 7103/7106: kaldırılan Çırak ve eski Nöbet; eski sürümde cihaza kurulmuş bildirim kalmışsa iptal edilir, yenisi kurulmaz
// Başka bir sayfanın içine gömülü çerçevede (deneme linki) tarayıcılar bildirim izni vermez: desteklenmiyor sayılır
const FRAMED = (() => { try { return window.top !== window; } catch { return true; } })();
const DV = {
  native: !!CAPN, perm: 'default',
  supported: () => !!CAPN || (!FRAMED && 'Notification' in window),
  async refresh() {
    try { DV.perm = CAPN ? ({ granted: 'granted', denied: 'denied' }[(await CAPN.nativePromise(LN, 'checkPermissions')).display] || 'default') : 'Notification' in window ? Notification.permission : 'denied'; } catch { DV.perm = 'default'; }
    return DV.perm;
  },
  async request() {
    try { DV.perm = CAPN ? ({ granted: 'granted', denied: 'denied' }[(await CAPN.nativePromise(LN, 'requestPermissions')).display] || 'default') : await Notification.requestPermission(); } catch { DV.perm = 'denied'; }
    return DV.perm;
  },
};
// Kurulacak bildirimler: yalnızca gelecekteki, kategorisi açık olanlar
function plan() {
  if (!S || S.notif?.dev !== true) return [];
  const L = x => window.DD_I18N?.tr(x) ?? x; // cihaz bildirimi ekrana metin düğümü olarak düşmez: seçili dile burada çevrilir (i18n.js)
  const t = now(), out = [], put = (k, at) => { if (at > t + 5000 && notifCatOn(S.notif, NOTIF_KIND[k].cat)) out.push({ k, at, id: PLAN_IDS[k], title: L(NOTIF_KIND[k].head), body: L(hypeLine(k, `${k}:${at}`, S.faction).text), go: NOTIF_KIND[k].go }); };
  put('energy', energyFullAt(S)); put('mine', mineFullAt(S));
  put('upkeep', upkeepOf(S, t)?.until || 0); // Bakım (sinks.js) bitince
  const day = nextDayAt(t), week = nextWeekAt(t);
  if (day !== week) put('daily', day + 60000);
  put('week', week + 60000);
  put('kesif', S.kesif?.end || 0); // Keşif (kesif.js): süre dolunca ödül hazır
  if (S.lvl >= UNLOCK.arena) put('season', seasonEndAt(t) - 86400000); // isteğe bağlı etkinlik hatırlatması (varsayılan kapalı)
  if (S.lvl >= UNLOCK.rift) put('rift', weekDay(t) >= 5 ? week + 5 * 86400000 : day + (4 - weekDay(t)) * 86400000); // Gök Yarığı: sıradaki cumartesi 00:00 (sessiz saat sabaha erteler); isteğe bağlı
  // Sessiz saat ve günlük tavan (meta.js): gece bildirimi sabaha ertelenir, bir günde en çok NOTIF_DEVICE_DAY_MAX bildirim
  return shapeDevicePlan(out, { quiet: notifQuietOn(S.notif), tzMin: -new Date().getTimezoneOffset() });
}
let webTimers = [], planT = null;
async function applyPlan() {
  const P = DV.perm === 'granted' ? plan() : [];
  if (CAPN) {
    try {
      await CAPN.nativePromise(LN, 'cancel', { notifications: [...Object.values(PLAN_IDS), ...ESKI_PLAN_IDS].map(id => ({ id })) });
      if (P.length) await CAPN.nativePromise(LN, 'schedule', { notifications: P.map(n => ({ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(n.at - (now() - Date.now())).toISOString(), allowWhileIdle: true }, extra: { go: n.go } })) });
    } catch { }
    return;
  }
  webTimers.forEach(clearTimeout); webTimers = [];
  if (!document.hidden) return; // sayfa görünürken oyunun kendi zili ve iletileri yeter
  for (const n of P) { const ms = n.at - now(); if (ms < 2 ** 31 - 1) webTimers.push(setTimeout(() => { if (document.hidden) showWeb(n); }, ms)); }
}
async function showWeb(n) {
  const opt = { body: n.body, tag: 'dd-' + n.k, icon: 'img/icons/icon-192.png', data: { go: n.go } };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg?.showNotification) return void await reg.showNotification(n.title, opt);
    const x = new Notification(n.title, opt); x.onclick = () => { window.focus(); x.close(); jump(n.go); };
  } catch { }
}
const planSoon = () => { clearTimeout(planT); planT = setTimeout(applyPlan, 1500); };
onState(planSoon);
document.addEventListener('visibilitychange', () => { clearTimeout(planT); applyPlan(); });
DV.refresh().then(planSoon);
// Bildirime dokunma: ilgili ekran açılır (tarayıcıda servis çalışanı haber verir, pakette eklenti)
// (kum havuzundaki gömülü çerçevede navigator.serviceWorker'a erişmek hata fırlatabilir: modül yüklenmesini kesmesin)
try { navigator.serviceWorker?.addEventListener?.('message', e => { if (e.data?.dd === 'notif') jump(e.data.go); }); } catch { }
try { CAPN?.addListener?.(LN, 'localNotificationActionPerformed', e => jump(e?.notification?.extra?.go)); } catch { }

// İzin, önce oyunun içinde anlatılır; cihazın izin penceresi yalnızca oyuncu "İzin ver" derse açılır
ACT.devAsk = () => {
  if (!DV.supported()) return toast('Bu cihaz bildirim gösteremiyor.');
  showModal(`<h2>Cihaz bildirimleri</h2><div class="in kask">
    <p>Oyunda değilken haber verelim mi?</p>
    <ul><li>${ri('energy')} Enerjin tamamen dolunca</li><li>${ri('ore')} Maden deposu dolunca</li><li>${ri('gift')} Günlük görevler ve takvim ödülü yenilenince</li><li>${ri('timer')} Keşif tamamlanınca</li><li>${ri('trophy')} Haftalık görevler yenilenince</li></ul>
    <p class="mut">Bildirimler bu cihazda kurulur; sunucudan gönderilmez. Günde en çok ${NOTIF_DEVICE_DAY_MAX} bildirim gelir, gece sessiz saat uygulanır. İstediğin kategoriyi Bildirimler → Ayarlar’dan kapatabilirsin.${DV.native ? '' : ' Tarayıcıda bildirim yalnızca oyun arka planda açık dururken gelir.'}</p>
    </div><div class="mbtns"><button class="btn" data-a="devNo">Şimdi değil</button><button class="btn green" data-a="devYes">İzin ver</button></div>`, 'diyar-dialog device-ask');
};
const backToSettings = () => { if (cur()?.title === 'Bildirimler') redraw(); };
ACT.devYes = async () => {
  closeModal();
  const p = await DV.request(), ok = p === 'granted';
  await run('notif.set', { cat: 'device', on: ok });
  toast(ok ? 'Bildirimler açıldı.' : 'Bildirim izni verilmedi. İstersen cihaz ayarlarından açabilirsin.');
  backToSettings(); planSoon();
};
ACT.devNo = async () => { closeModal(); await run('notif.set', { cat: 'device', on: false }); backToSettings(); planSoon(); };
ACT.devOff = async () => { if (await run('notif.set', { cat: 'device', on: false })) { redraw(); planSoon(); } };
ACT.devTest = async () => {
  const L = x => window.DD_I18N?.tr(x) ?? x, n = { k: 'energy', id: 7199, title: L(NOTIF_KIND.energy.head), body: L(hypeLine('energy', 'test:' + now(), S.faction).text), go: 'gate' };
  if (CAPN) { try { await CAPN.nativePromise(LN, 'schedule', { notifications: [{ id: n.id, title: n.title, body: n.body, schedule: { at: new Date(Date.now() + 3000).toISOString(), allowWhileIdle: true }, extra: { go: n.go } }] }); } catch { } } else await showWeb(n);
  toast('Deneme bildirimi gönderildi.');
};
// Öğretici bittikten (ya da atlandıktan) sonra, daha önce sorulmadıysa bir kez sorulur
let askingAfterTutorial = false;
async function askAfterTutorial() {
  if (!S || S.notif.dev !== null || !DV.supported() || askingAfterTutorial) return false;
  askingAfterTutorial = true;
  try {
    if (await DV.refresh() === 'denied') return false;
    ACT.devAsk();
    return true;
  } finally {
    askingAfterTutorial = false;
  }
}

// ---------- Öğretici ----------
// Ayrı bir katmanda (#tut) çizilir ve hiçbir dokunuşu engellemez (yalnızca kendi kutusu dokunulabilir): oyuncu
// istediği an başka bir şey yapabilir. Atlama yalnızca açılış kartında sunulur; "Başla"dan sonra atla düğmesi yoktur. Hedef öğenin yeri oyunun mantıksal
// koordinatlarında ölçülür; telefon dik tutulurken (döndürülmüş çizim) de doğru yere düşer.
// Adımın gerçekten tamamlandığına sunucu karar verir (tut.next); ?tut=0 katmanı gizler (otomatik denemeler için).
const TUT_OFF = new URLSearchParams(location.search).get('tut') === '0';
const layer = document.createElement('div');
layer.id = 'tut'; layer.hidden = true;
document.getElementById('game').appendChild(layer);
// P8 NEON-V3-02: dar ekranda (667×375) hedef görünmez kalınca dokunma engeli açık pencerenin × düğmesini de örtüyordu ve oyuncu
// pencerede sıkışıyordu. Engel üzerindeki dokunuş, altındaki pencere/kart kapatma düğmesine denk geliyorsa o düğmeye iletilir
// (yalnız kapatma; öğretici adımı ilerlemez, pencere kapanınca rehber "Savaş’tan Sefer’i seç" adımına döner).
layer.addEventListener('click', e => {
  if (!e.target.classList?.contains('tblk')) return;
  const alt = document.elementsFromPoint(e.clientX, e.clientY).find(x => !layer.contains(x));
  const kapa = alt?.closest?.('#win header [data-a="closeWin"], #modal .mx, #modal [data-a="closeModal"]');
  if (kapa) { e.preventDefault(); e.stopPropagation(); kapa.click(); }
});
const TU = { sig: '', busy: false, card: null, mode: '', g: null, el: null, typed: '', tyT: 0, scrolled: false, layout: '', st: 0, lr: '' };
// Görünür ilk eşleşme (sehir2'de eski .dock gizli, yerine .s2-dock düğmeleri görünür); yoksa ilk eşleşme
const q1 = s => { const l = document.querySelectorAll(s); for (const e of l) if (e.getClientRects().length) return e; return l[0] || null; };
const vis = el => !!el && el.getClientRects().length > 0;
// Hedef kaydırılan bir kabın (ör. Parti'nin sağ sütunu) kenarından taşıyorsa ekranda olsa da dokunuş kaba düşer: önce görünür alana kaydırılır
// Ekran döndüğünde yatay ve dikey kaydırıcılar fiziksel eksen değiştirir.
function clipped(el) {
  const r = el.getBoundingClientRect();
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    const style = getComputedStyle(a);
    if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
    const b = a.getBoundingClientRect();
    if (style.overflowX !== 'visible' && (r.left < b.left - 1 || r.right > b.right + 1)) return true;
    if (style.overflowY !== 'visible' && (r.top < b.top - 1 || r.bottom > b.bottom + 1)) return true;
  }
  return false;
}
const lrect = el => { const r = el.getBoundingClientRect(); return view.rot ? { x: r.top, y: window.innerWidth - r.right, w: r.height, h: r.width } : { x: r.left, y: r.top, w: r.width, h: r.height }; };
const Z1 = ZONES[0].name;
const NARR = {
  sancak: { k: 'lira', name: 'Prenses Lira' },
  ocak: { k: 'yashka', name: 'Şaman Yashka' }
};
// Geciken portre, sonraki adımın anlatıcısını değiştirmemeli.
function anlaticiYuzu(slot, n) {
  const key = 'npc:' + n.k + '-yuz';
  const show = url => {
    if (!slot.isConnected || !url) return;
    const img = new Image();
    img.className = 'npc-yuz';
    img.alt = '';
    img.draggable = false;
    img.onload = () => { if (slot.isConnected) slot.replaceChildren(img); };
    img.src = url;
  };
  const url = r4Url(key);
  if (url) show(url);
  else r4Hazir(key).then(show);
}
// Gerçek öğretici durumu hem ana panelde hem savaş şeridinde aynı göstergeyi sürer.
const guideTitles = {
  story: 'Ormanda uyanış', battle: 'Kül Kurdu', bar: 'Savaş çubuğu', hunt: 'İlk av',
  carsi: 'Yemin Pazarı', merchant: 'Tüccar Halvor', equip: 'İlk silah',
  child: 'Küçük Bran', worm: 'Dev Solucan', rescue: 'Kurtarma',
  skills: 'Yetenekler', quests: 'Görevler', chat: 'Sohbet'
};
function guideProgress(step, total) {
  const title = guideTitles[TUT_STEPS[step - 1]] || 'Öğretici';
  return `<div class="tstage" role="progressbar" aria-label="${title}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${step}" aria-valuetext="Adım ${step} / ${total}">
    <span>${title}</span><i aria-hidden="true" style="--steps:${total}"><b style="width:${100 * step / total}%"></b></i>
  </div>`;
}
const onHub = () => !hud.hidden && $('#win').hidden && $('#modal').hidden;
// Ana üsteki hedef bir pencerenin arkasında kalıyorsa önce pencerenin kapatma düğmesi gösterilir
const CLOSE_WIN = '#win header [data-a="closeWin"]';
const hubOr = (sel, text, away) => (onHub() && vis(q1(sel)) ? { text, target: sel } : $('#modal').hidden && !$('#win').hidden && vis(q1(CLOSE_WIN)) ? { text: 'Sağ üstteki <b>×</b> düğmesiyle pencereyi kapat.', target: CLOSE_WIN } : { text: away });
const withBtn = (g, btn) => (g.target === CLOSE_WIN ? g : { ...g, btn }); // pencere kapanınca Devam/Bitir gelir
// P28: sehir2 başkentinde Kapı/Meydan etiketi yok; savaşa sağ alttaki SAVAŞ düğmesi (.s2-savas) → Sefer götürür. Savaş seçim
// modalı açıkken Sefer kartı gösterilir. Eski HUD/3B başkentte (?sehir=0) Kapı etiketi yedek kalır.
const SV_GO = '#modal [data-a="svGo"]', PT_CARSI = '#modal [data-a="gateCarsi"]';
/** Savaşa çıkış ipucu: pre = adıma özgü giriş ("… sağ alttaki " ile biter); text/away = eski Kapı etiketi metinleri. */
const toGate = (pre, text, away) => (vis(q1(SV_GO)) ? { text: '<b>Sefer</b>’i seç: bölgeler ve aşamalar orada.', target: SV_GO }
  : !vis(q1('.blabel[data-id="gate"]')) && q1('.k11h-savas, .s2-savas') ? hubOr('.k11h-savas, .s2-savas', `${pre}<b>SAVAŞ</b> düğmesine dokun, <b>Sefer</b>’i seç.`, 'Ana ekrana dön: sağ alttaki SAVAŞ düğmesine dokun, Sefer’i seç.')
  : hubOr('.blabel[data-id="gate"]', text, away));
// Bulunulan adım ve ekrana göre gösterilecek ipucu: { text, target?, btn?, top?, strip? }
// strip: ince şerit — 'battle' savaşta altta (düğmelerle yetenekler arasında), 'modal' açık pencerenin dışında
function guideToCampaign(id = '1-1') {
  const banner = '.standard[data-g="' + Math.floor((Number(id.split('-')[1])-1)/5) + '"]:not(:disabled)';
  if (vis(q1(banner))) return { text: 'Yaratık sancağına dokun.', target: banner };
  if (vis(q1('.campaign-book'))) return { text: 'Sancaklara dön.', target: '#win header .bk' };
  if (vis(q1('.standards')) && vis(q1('#win header .bk'))) return { text: 'Bölgelere dön.', target: '#win header .bk' };
  if (vis(q1('.road-pin[aria-current="location"]'))) return { text: 'Bölgeyi aç.', target: '.road-pin[aria-current="location"]' };
  return { text: 'Bu pencereyi kapatıp Savaş’tan Sefer’i seç.', target: '#win header [data-a="closeWin"]' };
}
function guide() {
  const step = TUT_STEPS[S.tut.s], title = cur()?.title, inBattle = !$('#battleUI').hidden, result = vis(q1('#modal [data-a="hub"]'));
  // Savaş çubuğundaki ilk kullanılabilir yetenek ve iksir (sıra oyuncuda değilken düğmeler kapalıdır, hedef görünmez)
  const SK = '#skills .skill.act:not([disabled])', POTB = '#skills .skill.pot:not([disabled])';
  const forest = ormanOn(); // P26 K4: açılış ormanı (2B, orman.js) yalnız hikâye ve ilk savaş; savaş Yashka'nın sahnesinden açılır
  if (step === 'battle') {
    if (inBattle && BT.auto) return { text: 'Kendin oynamak için <b>Otomatik</b> düğmesini kapat.', target: '#bauto', strip: 'battle' };
    if (!inBattle) TU.fTur = 0;
    if (inBattle && forest) { // P28 M5: tek Kül Kurdu, tek dalga; tur = oyuncunun sırasının kaçıncı kez geldiği (temel saldırı, ilk yetenek, bitiriş)
      const BAS = '#skills .skill.basic:not([disabled])', sira = vis(q1(BAS));
      if (sira && !TU.fOn) TU.fTur = (TU.fTur | 0) + 1;
      TU.fOn = sira; const tur = Math.max(1, TU.fTur | 0);
      if (tur <= 1) return vis(q1(BAS)) ? { text: '<b>1. tur</b> · Önce soldaki ilk yuvaya, sonra Kül Kurdu’na dokun.', target: BAS, strip: 'battle' } : { text: '<b>1. tur · Temel saldırı</b>: sıran gelince temel saldırıyı seç.', target: '#skills', strip: 'battle' };
      if (tur === 2) return vis(q1(SK)) ? { text: '<b>2. tur · İlk yetenek</b>: yanındaki yetenek yuvasına dokun, sonra hedefe. Mavi rozet mana bedelidir.', target: SK, strip: 'battle' }
        : vis(q1(POTB)) ? { text: '<b>2. tur</b> · Canın azalırsa iksir iç. Turun bitmez. Saldırıya devam et.', target: vis(q1(BAS)) ? BAS : '#skills', strip: 'battle' } : // B10: tam canda iksir içirtilmez
          { text: '<b>2. tur</b>: sıran gelince temel saldırıyla devam et.', target: '#skills', strip: 'battle' };
      return { text: '<b>3. tur · Bitiriş</b>: Kül Kurdu’nu yere ser!', target: '#skills', strip: 'battle' };
    }
    if (inBattle) return vis(q1(SK)) ? { text: 'Alttaki <b>savaş çubuğu</b>: solda temel saldırı, yanında yetenek yuvaların. Bir yeteneğe dokun, sonra bir düşmana.', target: SK, strip: 'battle' } : { text: 'Sıra sendeyken alttaki çubuktan bir yetenek seç, sonra bir düşmana dokun.', target: '#skills', strip: 'battle' };
    if (S.stats.wins >= 1 && forest && result) return { text: 'Yashka seni bekliyor. <b>Kemikli Koru’ya dön.</b>', strip: 'modal' }; // Sahne 3 ormanda (adımı orman.js ilerletir)
    if (S.stats.wins >= 1 && !forest) return { text: result ? 'İlk zafer! Savaşın ganimeti (akçe ve düşen eşyalar) çantana girer; deneyim seviyeni yükseltir.' : 'İlk zaferini kazandın. Savaşlardan akçe, deneyim ve eşya kazanırsın; ganimet çantana girer.', btn: 'Devam', ...(result ? { strip: 'modal' } : { top: true }) };
    if (result) return { text: 'Bu kez olmadı. Yeniden dene; zorlanırsan önce iksir iç.', strip: 'modal' };
    if (vis(q1('[data-a="vsStart"]'))) return { text: 'Solda sen, sağda düşmanlar. Hazırsan savaşı başlat.', target: '[data-a="vsStart"]', side: 'left' }; // N3: balon düşman kartını örtmez (düğmenin solunda, dalga satırında)
    if (title === 'Kapı') return vis(q1('[data-a="stage"][data-id="1-1"]')) ? { text: 'İlk aşamaya dokun.', target: '[data-a="stage"][data-id="1-1"]' } : guideToCampaign();
    return toGate('Savaşa çıkmak için sağ alttaki ', 'Savaşa Kapı’dan çıkılır. Ortadaki <b>Kapı</b>’ya dokun.', 'Savaşa Kapı’dan çıkılır: ana üsse dön ve Kapı’ya dokun.');
  }
  if (step === 'bar') { // savaş çubuğu: temel saldırı, aktif yetenekler ve iksirler; bir savaşta yetenek ve iksir kullanılır
    const f = S.tut.f || {}, potsLeft = (S.pots?.hp | 0) + (S.pots?.mp | 0), done = !!(f.pot || f.bar || !potsLeft), next = `1-${Math.min(TUT_HUNT, S.stats.wins + 1)}`; // f.bar: çubuk savaşı kazanıldı (B10: can hiç düşmediyse iksir şartı aranmaz)
    if (inBattle) {
      const kilit = BT.low && !BT.pot && !f.pot && potsLeft; // iksir kilidi yalnız can/mana düşükken (combat.js potLock)
      if (kilit) return { text: vis(q1(POTB)) ? `Saldırmak veya çıkmak için <b>önce iksir iç</b>. Turun bitmez. Her türden en çok ${POT.cap} tane içebilirsin.` : 'Canın azaldı: sıran gelince önce sağdaki <b>iksirlerden</b> birine dokun: iksir içmeden saldıramazsın.', target: vis(q1(POTB)) ? POTB : undefined, strip: 'battle' };
      if (BT.auto && !BT.sk && !f.sk) return { text: 'Savaş otomatik sürüyor. Kendin oynamak için <b>Otomatik</b>’e dokun.', target: '#bauto', strip: 'battle' };
      // P28 doğrulama: düşük seviyede hiç açık yetenek yuvası yoksa (#skills .skill.act yok) "yeteneğe dokun" istenemez; temel saldırıya yönlendir
      if (!BT.sk && !f.sk && !q1('#skills .skill.act')) return { text: 'İlk yuvadan <b>temel saldırıyı</b> seç. Yeni yetenekler seviye atladıkça açılır.', target: vis(q1('#skills .skill.basic:not([disabled])')) ? '#skills .skill.basic:not([disabled])' : undefined, strip: 'battle' };
      if (!BT.sk && !f.sk) return { text: vis(q1(SK)) ? '<b>Yetenek</b> seçip hedefine dokun. Şifa için kendini seç. Mavi sayı mana bedelidir. Mana her tur yenilenir.' : 'Sıranı bekle; sonra bir <b>yetenek</b> yuvasına dokun.', target: vis(q1(SK)) ? SK : undefined, strip: 'battle' };
      return { text: BT.pot || f.pot || !potsLeft ? 'Harika! Şimdi savaşı bitir.' : 'Harika! Canın azalırsa sağdaki iksire dokun; şimdi savaşı bitir.', strip: 'battle' }; // B10: yuva açılma cümlesi bir önceki ve sonraki balonda zaten var; üçüncü kez tekrarlanmaz
    }
    if (done) return { text: `Seviye atladıkça yeni <b>yetenekler</b> açılır. İksirleri <b>dükkânlardan</b> alabilirsin.`, btn: 'Devam', ...(result ? { strip: 'modal' } : { top: true }) };
    if (result) return { text: 'Sıradaki savaşta alttaki <b>savaş çubuğunu</b> birlikte kullanalım: yeteneklerini dene, canın azalınca <b>iksir</b> iç.', strip: 'modal' };
    if (vis(q1('[data-a="vsStart"]'))) return { text: 'Bu savaşta alttaki çubuğu kendin kullan: <b>canın azalınca iksir iç</b>. Hazırsan başlat.', target: '[data-a="vsStart"]' };
    if (title === 'Kapı') return vis(q1(`[data-a="stage"][data-id="${next}"]`)) ? { text: `Sıradaki aşamaya (${next.replace('-', '.')}) dokun.`, target: `[data-a="stage"][data-id="${next}"]` } : guideToCampaign(next);
    const bar = `<b>Savaş çubuğunda</b> temel saldırı, ${LOADOUT_ACTIVES} aktif yetenek yuvası ve iki iksir var. `;
    return toGate(bar + 'Denemek için sağ alttaki ', bar + 'Denemek için <b>Kapı</b>’ya dokun.', 'Ana üsse dön ve Kapı’ya dokun.');
  }
  // Hedefler çalışırken aranır (sürüm 13: ana üste Yemin Pazarı'na Kapı'nın yanındaki Çarşı geçidi götürür; eski kayıtta sol sütun düğmesi)
  const pick = (...sels) => sels.find(x => vis(q1(x))) || sels[0];
  // P28: Çarşı etiketi kalktı; Yemin Pazarı'na Işınlanma Kapısı (portal etiketi → kart) götürür. Eski başkentte Çarşı geçidi/sol düğme yedek.
  const inCarsi = placeNow() === 'carsi', toCarsi = () => (vis(q1(PT_CARSI)) ? { text: '<b>Yemin Pazarı</b>’nı seç.', target: PT_CARSI }
    : !vis(q1('.blabel[data-id="carsi"]')) && q1('.blabel[data-id="portal"]') ? hubOr('.blabel[data-id="portal"]', '<b>Işınlanma Kapısı</b>’na dokun, <b>Yemin Pazarı</b>’nı seç.', 'Ana ekrana dön: Işınlanma Kapısı’na dokun, Yemin Pazarı’nı seç.')
    : vis(q1('.blabel[data-id="carsi"]')) || !q1('.lrail .travel')
    ? hubOr('.blabel[data-id="carsi"]', '<b>Yemin Pazarı</b>’na geç: Kapı’nın yanındaki <b>Çarşı</b> geçidine dokun.', 'Ana ekrana dön ve Çarşı geçidinden Yemin Pazarı’na geç.')
    : hubOr('.lrail .travel', '<b>Yemin Pazarı</b>’na geç: soldaki düğmeye dokun.', 'Ana ekrana dön ve Yemin Pazarı’na geç.'));
  if (step === 'hunt') {
    const w = S.stats.wins, next = `1-${Math.min(TUT_HUNT, w + 1)}`;
    if (inBattle) return { text: `<b>Av · ${w}/${TUT_HUNT} zafer</b><br>Bu savaşı kazan ve Yemin Pazarı’na doğru yola çık.`, strip: 'battle' };
    if (w >= TUT_HUNT) return { text: `<b>${TUT_HUNT} zafer!</b> Kazandığın akçelerle ilk silahını alabilirsin.`, btn: 'Devam', ...(result ? { strip: 'modal' } : { top: true }) };
    if (result) return { text: `Güzel! Zafer ${w}/${TUT_HUNT}. Sıradaki yaratıklara geçelim.`, strip: 'modal' };
    if (vis(q1('[data-a="vsStart"]'))) return { text: 'Hazırsan savaşı başlat.', target: '[data-a="vsStart"]' };
    if (title === 'Kapı') return vis(q1(`[data-a="stage"][data-id="${next}"]`)) ? { text: `Sıradaki aşamaya (${next.replace('-', '.')}) dokun.`, target: `[data-a="stage"][data-id="${next}"]` } : guideToCampaign(next);
    if (inCarsi && !q1('.k11h-savas, .s2-savas')) return toCarsi();
    return toGate(`Birkaç yaratık daha kes (${w}/${TUT_HUNT}): sağ alttaki `, `Birkaç yaratık daha kes (${w}/${TUT_HUNT}): ortadaki <b>Kapı</b>’ya dokun.`, 'Ana üsse dön ve Kapı’ya dokun.');
  }
  if (step === 'carsi') return { text: 'İki halkın tüccarları <b>Yemin Pazarı</b>’nda buluşur. Orada Halvor’u bulalım.', btn: 'Yemin Pazarı’na git', top: true };
  if (step === 'merchant') {
    if (S.tut.f?.buy) return { text: 'İlk silahın çantanda. Şimdi onu kuşanalım.', btn: 'Devam', top: true };
    if (title === 'Tüccar Halvor' || vis(q1('#page [data-a="npcBuy"]'))) return { text: 'İlk akçenle sınıfına uygun yeni bir silah al.', target: '#page [data-a="npcBuy"]:not([disabled])' };
    if (!inCarsi) return toCarsi();
    return hubOr(pick('.blabel[data-id="merchant"]', '.blabel[data-id="tuccar"]'), 'Tezgâhın başında duran <b>Tüccar Halvor</b>’a dokun.', 'Pencereyi kapat ve Tüccar Halvor’a dokun.');
  }
  if (step === 'equip') {
    const it = S.items.find(x => x.id === S.tut.f?.buyId), name = it ? itemBase(it.b).name : 'Yeni silahın';
    if (!tutItemHeld(S) || Object.values(S.heroes).some(h => Object.values(h.eq).includes(S.tut.f?.buyId))) return { text: 'Yeni silahın elinde! Kuşanılan her eşya karakterini güçlendirir.', btn: 'Devam', top: true };
    if (title === 'Karakter') {
      const item = S.tut.f.buyId;
      const wear = `#modal [data-a="kxEquip"][data-id="${item}"]:not([disabled])`;
      if (vis(q1(wear))) return { text: `${name}: Kuşan’a dokun.`, target: wear, strip: 'modal' };
      if (vis(q1('#modal .mx'))) return { text: 'Kartı kapat ve yeni silahını seç.', target: '#modal .mx', strip: 'modal' };
      const choose = `#page [data-a="kxPick"][data-id="${item}"]`;
      if (vis(q1(choose))) return { text: `Çantandan ${name} seç.`, target: choose };
      const weapon = '#page [data-a="kxF"][data-id="weapon"]:not(.on)';
      if (vis(q1(weapon))) return { text: 'Silah sekmesini aç.', target: weapon };
      const eqSel = `#page [data-a="equip"][data-id="${S.tut.f.buyId}"]:not([disabled])`;
      if (vis(q1(eqSel))) return { text: `${name}: “Kuşan”a dokun.`, target: eqSel };
      if (!vis(q1('.kx-slot[data-s="wr"], .ds[data-s="wr"]'))) return { text: 'Ekipman sekmesine geç.', target: '.tabs [data-id="eq"]' };
      return { text: 'Karakterin <b>Sağ El</b> yuvasına dokun.', target: '.kx-slot[data-s="wr"], .ds[data-s="wr"]' };
    }
    return hubOr('.k11h-nav-karakter, .s2-dock [data-a="party"], .dock [data-a="party"]', `<b>${name}</b> çantanda. Kuşanmak için <b>Karakter</b>’i aç.`, `Ana ekranda Karakter’i açıp ${name} kuşan.`);
  }
  const branNext = '#modal .dlg[data-npc="bran"] button[data-a="dlgNext"]';
  if ((step === 'child' || step === 'worm') && vis(q1(branNext))) {
    return { text:'Bran’ı dinle. Devam etmek için <b>İleri</b>’ye dokun.', target:branNext, strip:'modal' };
  }
  const goWorm = vis(q1('#modal [data-a="npcWorm"]')) ? { text: 'Bran kardeşi için yalvarıyor. <b>Göreve çık</b>’a dokun.', target: '#modal [data-a="npcWorm"]', strip: 'modal' } : null; // Bran'ın sözü açık: şerit, sözü örtmesin
  if (step === 'child') {
    if (goWorm) return goWorm;
    if (!inCarsi) return toCarsi();
    return hubOr('.blabel[data-id="child"]', 'Biri sana sesleniyor! Koşarak gelen <b>Küçük Bran</b>’ya dokun.', 'Pencereyi kapat: Küçük Bran sana sesleniyor.');
  }
  if (step === 'worm') {
    if (inBattle) return { text: '<b>Dev Solucan</b> ateşe karşı zayıf. Canı yarıya indiğinde yeniden fırlar.', strip: 'battle' };
    if (result) return S.tut.f?.worm ? { text: 'Solucan yere serildi!', strip: 'modal' } : { text: 'Solucan seni geri püskürttü. Yeniden dene!', strip: 'modal' };
    if (vis(q1('[data-a="vsStart"]'))) return { text: 'Ateş kullan. Yarı canında yeniden fırlar! Ödül: 600 akçe ve bileği taşları.', target: '[data-a="vsStart"]' };
    if (goWorm) return goWorm;
    if (!inCarsi) return toCarsi();
    return hubOr('.blabel[data-id="child"]', 'Bran seni bekliyor: ona dokun ve göreve çık.', 'Pencereyi kapat ve Bran’a dokun.');
  }
  if (step === 'rescue') {
    if (!inCarsi) return toCarsi();
    return withBtn(hubOr('.blabel[data-id="child"]', `Nessa güvende. <b>Bran</b>’a dokunup kardeşlerle konuşabilir veya yeteneklerini incelemeye geçebilirsin.`, 'Bran ve Nessa sana teşekkür ediyor.'), 'Devam');
  }
  if (step === 'skills') {
    if (title === 'Karakter' && vis(q1('.tabs [data-id="skill"].on'))) return { text: `Temel saldırıya <b>${LOADOUT_ACTIVES} aktif yetenek</b> ekle. Pasifler hep etkindir.<br>Yetenekler ${temelSeviyeler()} seviyelerde açılır. <b>${SKILL_POINTS_FROM_LEVEL}. seviyede</b> puan dağıtmaya başla.`, btn: 'Devam', top: true, loadout: true };
    if (title === 'Karakter') return { text: 'Üstteki <b>Yetenek</b> sekmesine dokun.', target: '.tabs [data-id="skill"]' };
    return hubOr('.k11h-nav-karakter, .s2-dock [data-a="party"], .dock [data-a="party"]', 'Yeteneklerini görmek için <b>Karakter</b>’i aç.', 'Yetenekler Karakter ekranındadır.');
  }
  if (step === 'anvil') return { ...hubOr('.blabel[data-id="anvil"]', `<b>Örs</b> ${UNLOCK.anvil}. seviyede açılır. Eşyana artı basarsın: eşyan asla yanmaz; yüksek artılarda başarısızlık bir artı düşürebilir.`, `Örs ${UNLOCK.anvil}. seviyede açılır: eşyana artı basarsın, eşya asla yanmaz.`), btn: 'Devam' };
  if (step === 'quests') {
    if (S.tut.f?.q) return { text: 'Görevler her gün 00:00’da, haftalık görevler pazartesi yenilenir. Menüdeki Takvim de her gün bir ödül verir.', btn: 'Devam', top: true };
    if (title === 'Görevler') return vis(q1('#page [data-a="gift"]')) ? { text: 'Günlük ödülünü al.', target: '#page [data-a="gift"]' } : { text: 'Günlük sekmesine geç.', target: '.tabs [data-id="daily"]' };
    return hubOr('.k11h-nav-gorev, .s2-dock [data-a="quests"], .dock [data-a="quests"]', '<b>Görevler</b>’i aç: bugünün ödülü seni bekliyor.', 'Görevler’i aç ve günlük ödülünü al.');
  }
  if (title === 'Sohbet' && vis(q1(CLOSE_WIN))) return { text: 'Her sekme ayrı bir sohbet kanalıdır. Öğreticiyi bitirmek için önce <b>×</b> ile sohbeti kapat.', target: CLOSE_WIN };
  const mini = q1('#chatbar')?.classList.contains('mini');
  const chatTip = mini ? '<b>+</b> düğmesiyle sohbet şeridini genişletebilirsin.' :
    'Mesajlara dokunarak <b>sohbeti</b> açabilirsin. Hazırsan <b>Bitir</b> düğmesine dokun.';
  const chatTarget = mini ? '#chatbar [data-a="chatMini"]' : '#chatbar [data-a="cbFull"]';
  return withBtn(hubOr(chatTarget, chatTip, '<b>Menü</b> üzerinden sohbete ve özel mesajlarına ulaşabilirsin.'), 'Bitir');
}
// ---- Anlatıcı paneli: harf harf yazılır, dokununca tamamlanır ----
// Görünen metin (.ttxt) sözlük katmanınca çevrilir ve yerini tutar (kutu yazılırken büyüyüp kaymaz); üstündeki
// kopya (.ttype, translate="no") harf harf doldurulur, bitince kaldırılır.
const gentleMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => gentleMotion.matches || document.documentElement.classList.contains('motion-less');
const typeStop = () => { clearInterval(TU.tyT); TU.tyT = 0; const p = layer.querySelector('.ttxt'); if (p) p.style.opacity = ''; layer.querySelector('.ttype')?.remove(); };
const typing = () => !!TU.tyT || !!layer.querySelector('.ttype');
function typeStart(key) {
  const p = layer.querySelector('.ttxt');
  if (!p) return;
  if (key === TU.typed || reduced() || document.documentElement.classList.contains('gfx-low')) { TU.typed = key; return; }
  TU.typed = key; p.style.opacity = '0';
  TU.tyT = setTimeout(() => { // sözlük katmanı metni çevirsin, sonra kopyala
    if (!p.isConnected || reduced()) return typeStop();
    const c = p.cloneNode(true); c.removeAttribute('role'); c.className = 'ttype'; c.setAttribute('aria-hidden', 'true'); c.setAttribute('translate', 'no'); c.style.opacity = '';
    const nodes = [], w = document.createTreeWalker(c, 4); for (let n; (n = w.nextNode());) { nodes.push([n, n.data]); n.data = ''; }
    p.after(c);
    // Sadece yeni harfleri yaz. Tamamlanan metin düğümlerine yeniden dokunma.
    let index = 0, offset = 0;
    TU.tyT = setInterval(() => {
      if (reduced() || !p.isConnected) return typeStop();
      for (let left = 2; left && index < nodes.length;) {
        const [node, text] = nodes[index];
        const count = Math.min(left, text.length - offset);
        offset += count;
        left -= count;
        node.data = text.slice(0, offset);
        if (offset === text.length) { index++; offset = 0; }
      }
      if (index === nodes.length) typeStop();
    }, 24);
  }, 30);
}
const ARROW = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 12h16V5l12 11-12 11v-7H2z"/></svg>';
function skel() {
  if (TU.mode === 'guide') return;
  typeStop(); TU.mode = 'guide'; TU.typed = ''; TU.sig = '';
  layer.innerHTML = `<div class="tblk"></div><div class="tblk"></div><div class="tblk"></div><div class="tblk"></div><div class="tdim"></div><div class="thole" hidden></div><div class="tpulse" hidden></div><div class="tring" hidden></div><div class="tarrow" hidden><i>${ARROW}</i></div><div class="tbub"></div>`;
}
function setCard(sig, html) {
  if (TU.sig === sig) return;
  typeStop();
  TU.mode = 'card';
  TU.sig = sig;
  layer.innerHTML = html;
  const finish = layer.querySelector('.tdone');
  if (!finish) return;
  const next = finish.querySelector('[data-t=close]'), close = finish.querySelector('.tfinish-close');
  next.focus({ preventScroll:true });
  finish.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    (document.activeElement === next ? close : next).focus({ preventScroll:true });
  });
}
function tutTick() {
  const story = !!S && tutActive(S) && TUT_STEPS[S.tut.s] === 'story' && !TU.card;
  // P26 K4: açılış hikâyesi ve ilk savaşın ganimeti 2B orman sahnesinde (orman.js) anlatılır; sahne en üstteyken katman gizli
  const on = !!S && !TUT_OFF && !document.getElementById('loading') && (tutActive(S) || !!TU.card) && !story && !ormanSahne();
  if (!on) { if (!layer.hidden) { typeStop(); layer.hidden = true; layer.innerHTML = ''; TU.sig = ''; TU.mode = ''; TU.g = null; } return; }
  if (layer.hidden) layer.hidden = false;
  // Kart: kurtarma illüstrasyonu ve bitiş kutlaması
  if (TUT_STEPS[S.tut.s] === 'worm' && S.tut.f?.worm && onHub()) {
    if (TU.sig !== 'card:rescue') {
      setCard('card:rescue', rescueCard());
      rescueImages(layer);
    }
    return;
  }
  if (TU.card) return setCard('card:done', `<div class="tscrim" data-t="dismiss" aria-hidden="true"></div>
    <section class="tcard tdone" role="dialog" aria-modal="true" aria-labelledby="tut-finish">
      <div class="tfinish-head"><button type="button" class="tfinish-close" data-t="dismiss" aria-label="Kapat"></button><small>İlk adımlar · ${TUT_STEPS.length} / ${TUT_STEPS.length}</small>
        <h2 id="tut-finish">Öğreticiyi tamamladın</h2></div>
      <div class="tin">
        <div class="tprize"><b>Çantana eklenen ödüller</b><div class="chips">${TU.card.loot.map(lootChip).join('')}</div></div>
        <div class="tjourney"><b>Sıradaki sefer · ${esc(Z1)}</b><p>Savaş menüsünden Sefer’i aç. Aşamaları geçip bölgenin son düşmanına ulaş.</p>
          <p>Her gün Görevler’e uğrayarak yeni ödüller alabilirsin.</p></div>
      </div>
      <div class="tb"><button class="btn red" data-t="close">Maceraya devam</button></div>
    </section>`);
  // Rehber: anlatıcı paneli + hedef çevresinde yerel vurgu, parlak çerçeve, nabız halkası ve hedefe dönük ok.
  // "Başla"dan sonra atla düğmesi yoktur (kullanıcı kararı).
  skel();
  let g = guide();
  // Bilgi adımı (Devam) açık bir pencerenin (ör. tüccarın sözü) üstüne binmez: pencere kapanana dek şerit olarak bekler
  if (g.btn && !g.strip && vis(q1('#modal .box'))) g = { text: `${g.text} <small class="twait">Pencereyi kapatınca devam edelim.</small>`, strip: 'modal' };
  TU.g = g;
  const sig = `${S.tut.s}|${g.text}|${g.btn || ''}|${g.strip || ''}|${g.target || ''}`;
  if (sig !== TU.sig) {
    // Eski zamanlayıcı, yeni paneldeki ilk dokunuşu yutmasın.
    typeStop();
    TU.sig = sig; TU.el = null; TU.scrolled = false;
    const n = ormanOn() ? NARR.ocak : NARR[S.faction] || NARR.sancak, bub = layer.querySelector('.tbub'), total = TUT_STEPS.length, step = S.tut.s + 1; // P26 K4: ormanda rehber Şaman Yashka
    bub.style.removeProperty('max-width');
    layer.toggleAttribute('data-city-guide', ['carsi','merchant','equip','child','rescue','skills','quests','chat'].includes(TUT_STEPS[step - 1]));
    bub.className = `tbub ${g.loadout ? 'show-loadout' : ''} ${g.strip ? 'strip' : ''} ${g.strip === 'battle' ? 'grove-tip' : ''}`;
    bub.innerHTML = `<div class="tpor">${n.name[0]}</div><div class="tbody"><div class="thead"><b class="tname">${n.name}</b><span class="tprog"><small>Adım ${step}/${total}</small></span></div>${guideProgress(step, total)}<div class="tline"><p class="ttxt" role="status" aria-atomic="true">${g.text}</p></div>${g.btn ? `<div class="tb"><button class="tgo" data-t="next"><span>${g.btn}</span><i aria-hidden="true">›</i></button></div>` : ''}</div>`;
    anlaticiYuzu(bub.querySelector('.tpor'), n);
    bub.classList.remove('tin-anim'); void bub.offsetWidth; bub.classList.add('tin-anim');
    typeStart(`${S.tut.s}|${g.text}`);
  }
  const go = layer.querySelector('[data-t="next"]'); if (go && go.disabled !== TU.busy) go.disabled = TU.busy;
  place();
}
// Yerleşim her karede güncellenir (boyut değişimi, kaydırma, kamera): halka hedefin üstünde; kutu hedefin altında,
// üstünde ya da yanında ve ekranın içinde; hedef yoksa üstte ortada. Savaşta/açık penceredeki şerit hiçbir şeyi örtmez.
function place() {
  const g = TU.g, bub = layer.querySelector('.tbub');
  if (TU.mode !== 'guide' || !g || !bub) return;
  if (g.target && !(TU.el && TU.el.isConnected && TU.el.matches(g.target) && vis(TU.el))) { TU.el = q1(g.target); TU.st = 0; TU.lr = ''; TU.scrolled = false; }
  const el = g.target ? TU.el : null;
  const W = view.w, H = view.h, pad = 6;
  let R = vis(el) ? lrect(el) : null;
  // yeni hedef ancak yeri birkaç kare oturunca gösterilir (3B etiketler ilk karede köşede durur, çerçeve oradan uçmasın)
  const measuring = R && TU.st < 3;
  if (measuring) { const k = `${Math.round(R.x)},${Math.round(R.y)},${Math.round(R.w)},${Math.round(R.h)}`; TU.st = k === TU.lr ? TU.st + 1 : 0; TU.lr = k; if (TU.st < 3) R = null; }
  // Yeni hedef hareket ederken anlatıcıyı önce ekranın tepesine, sonra hedefe taşıma.
  bub.classList.toggle('t-measuring', !!measuring && !R && (!g.strip || el?.dataset.a === 'kxEquip'));
  // Aynı adımda ekranın yönü veya ölçüsü değişirse hedefi yeniden görünür kıl.
  const layout = `${W}/${H}/${view.rot}`;
  if (TU.layout !== layout) { TU.layout = layout; TU.scrolled = false; }
  if (R && !TU.scrolled && (R.x < 0 || R.y < 0 || R.x + R.w > W || R.y + R.h > H || clipped(el))) {
    TU.scrolled = true;
    el.scrollIntoView({ block:'nearest', inline:'nearest', behavior:'instant' });
    R = lrect(el);
  }
  if (R && !(R.x < W && R.y < H && R.x + R.w > 0 && R.y + R.h > 0 && R.w > 0)) R = null;
  const css = (e, v) => { if (e._css !== v || !e.style.cssText) { e._css = v; e.style.cssText = v; } }; // tarayıcının cssText'i yazılan metinden farklı biçimlenir: son yazılanla karşılaştır (her karede yeniden yazma)
  const [hole, ring, pulse, arrow, dim] = ['.thole', '.tring', '.tpulse', '.tarrow', '.tdim'].map(s => layer.querySelector(s));
  const blk = layer.querySelectorAll('.tblk');
  const setB = (i, l, t, w, h) => css(blk[i], w > 0 && h > 0 ? `left:${l}px;top:${t}px;width:${w}px;height:${h}px` : 'display:none');
  const m = 5, F = R && { x: Math.max(0, R.x - m), y: Math.max(0, R.y - m) };
  if (F) {
    F.w = Math.min(W, R.x + R.w + m) - F.x;
    F.h = Math.min(H, R.y + R.h + m) - F.y;
  }
  // Dokunma engeli: hedefin etrafı dolu, hedef açık; hedefsiz bilgi adımında her yer kapalı; şeritte serbest.
  if (!g.strip && F) { const x0 = Math.max(0, F.x), y0 = Math.max(0, F.y), x1 = Math.min(W, F.x + F.w), y1 = Math.min(H, F.y + F.h); setB(0, 0, 0, W, y0); setB(1, 0, y1, W, H - y1); setB(2, 0, y0, x0, y1 - y0); setB(3, x1, y0, W - x1, y1 - y0); }
  else if (!g.strip && g.btn) { setB(0, 0, 0, W, H); for (let i = 1; i < 4; i++) setB(i, 0, 0, 0, 0); }
  else for (let i = 0; i < 4; i++) setB(i, 0, 0, 0, 0);
  dim.classList.toggle('on', !g.strip && !F && !!g.btn);
  const rad = F ? Math.min(18, Math.max(8, Math.min(F.w, F.h) / 2)) : 0, box = F ? `left:${F.x}px;top:${F.y}px;width:${F.w}px;height:${F.h}px;border-radius:${rad}px` : '';
  const hideHole = !F || !!g.strip;
  if (hole.hidden !== hideHole) hole.hidden = hideHole;
  if (ring.hidden !== !F) ring.hidden = !F;
  if (pulse.hidden !== !F) pulse.hidden = !F;
  if (F) { css(hole, box); css(ring, box); css(pulse, box); }
  let x, y;
  const rbox = s => { const e = q1(s); return vis(e) ? lrect(e) : null; };
  // Metin yeni genişliğe aktıktan sonra ölç. Önceki karenin boyuyla yerleştirme.
  let width = '', margin = 0, card, arrowRoom = true;
  const equipment = g.strip && el?.dataset.a === 'kxEquip' && F;
  const stall = el?.dataset.a === 'npcBuy' && el.closest('.lesson-stall')?.querySelector('figure');
  const skillPanel = g.loadout && rbox('#page .talent-detail');
  const panel = stall && vis(stall) ? lrect(stall) : null;
  if (g.strip === 'battle') {
    // Yatay ve döndürülmüş görünüm aynı mantıksal ölçülerle hesaplanır.
    const hero = rbox('#overlay .hud.A');
    card = rbox('#ystat');
    x = Math.max(pad, card?.x || 0);
    y = card ? card.y + card.h + 6 : H * .22;
    const room = Math.min(W * .27, (hero?.x ?? W) - x - 6);
    width = Math.round(Math.max(114, Math.min(345, room))) + 'px';
  } else if (equipment) {
    card = rbox('#modal .kxcard');
    margin = card ? Math.max(card.x, W - card.x - card.w) : 0;
    width = Math.floor(margin >= 162 ? Math.min(margin - 2 * pad, 310) : Math.min(W - 2 * pad, 380)) + 'px';
  }
  if (skillPanel) width = Math.floor(skillPanel.w) + 'px';
  if (panel) width = Math.floor(panel.w - 2 * pad) + 'px';
  if (bub.style.maxWidth !== width) bub.style.maxWidth = width;
  const bw = bub.offsetWidth, bh = bub.offsetHeight;
  if (skillPanel) {
    x = skillPanel.x + (skillPanel.w - bw) / 2;
    y = skillPanel.y + (skillPanel.h - bh) / 2;
  } else if (panel) {
    const reserve = (bh + 3 * pad) + 'px';
    if (stall.style.getPropertyValue('--guide-space') !== reserve) stall.style.setProperty('--guide-space', reserve);
    x = panel.x + (panel.w - bw) / 2;
    y = panel.y + panel.h - bh - pad;
    arrowRoom = false;
  } else if (equipment) {
    x = margin >= 162 ? (card.x >= margin ? (margin - bw) / 2 : W - (margin + bw) / 2) : (W - bw) / 2;
    y = F.y - bh - 10;
  } else if (g.strip && g.strip !== 'battle') { // açık pencere (savaş sonucu): altında yer varsa altına, yoksa üstüne; ikisi de yoksa en üste
    const A = rbox('#modal .box'), below = A ? H - (A.y + A.h) : 0;
    x = (W - bw) / 2;
    y = A && below >= bh + 4 ? A.y + A.h + (below - bh) / 2 : A && A.y >= bh + 4 ? (A.y - bh) / 2 : pad;
  } else if (!g.strip) {
    if (F && !g.top) { // sırayla: altında, üstünde, sağında, solunda; hedefi örtmeyen ilk yer
      const gap = 42, cx = F.x + F.w / 2, cy = F.y + F.h / 2, cl = (v, a, b) => Math.max(a, Math.min(b, v));
      const opts = [[cl(cx - bw / 2, pad, W - bw - pad), F.y + F.h + gap], [cl(cx - bw / 2, pad, W - bw - pad), F.y - bh - gap],
        [F.x + F.w + gap, cl(cy - bh / 2, pad, H - bh - pad)], [F.x - bw - gap, cl(cy - bh / 2, pad, H - bh - pad)]];
      if (g.side === 'left') opts.unshift(opts.pop()); // P26 N3: önce hedefin solu (VS'de düşman kartı üstte-sağda kalır)
      const inside = ([a, b]) => a >= pad && b >= pad && a + bw <= W - pad && b + bh <= H - pad;
      // NEON-V3-03: hazırlık ekranında balon Oto/Seri düğmelerini ve kahraman/rakip künyesini örtmesin.
      const koru = [...document.querySelectorAll('#win:not([hidden]) :is([data-a="vsAuto"], [data-a="sweep"], .duel-id, .vs2-pl)')].filter(vis).map(lrect);
      const serbest = ([a, b]) => koru.every(k => a + bw <= k.x || k.x + k.w <= a || b + bh <= k.y || k.y + k.h <= b);
      if (koru.length) { const tY = (rbox('#win:not([hidden]) :is(.duel-top, header)')?.y ?? 0) + (rbox('#win:not([hidden]) :is(.duel-top, header)')?.h ?? 0) + pad; opts.push([pad, tY], [W - bw - pad, tY]); }
      let fit = opts.find(pos => inside(pos) && serbest(pos)) || opts.slice(0, 4).find(inside);
      if (!fit) {
        // Dar alanda oku kaldırıp hedefe yaklaş. En son, hedefle en az kesişen köşeyi seç.
        arrowRoom = false;
        const right = W - bw - pad, bottom = H - bh - pad;
        const edge = opts.map(([a,b]) => [cl(a, pad, right), cl(b, pad, bottom)]);
        const overlap = ([a,b]) => Math.max(0, Math.min(a + bw, F.x + F.w) - Math.max(a, F.x)) *
          Math.max(0, Math.min(b + bh, F.y + F.h) - Math.max(b, F.y));
        fit = edge.find(pos => !overlap(pos));
        if (!fit) {
          const corners = [[pad,pad],[right,pad],[pad,bottom],[right,bottom]];
          fit = corners.reduce((best,pos) => overlap(pos) < overlap(best) ? pos : best);
        }
      }
      [x, y] = fit;
    } else { x = (W - bw) / 2; const WB = rbox('#win:not([hidden]) .page'); y = !F && g.btn ? (H - bh) / 2 - 16 : WB && WB.y > pad ? WB.y + 4 : pad; } // pencere açıkken başlığı örtme (23 Kas) // bilgi adımı ortada; hedefsiz yön tarifi üstte
  }
  x = Math.max(pad, Math.min(W - bw - pad, x)); y = Math.max(pad, Math.min(H - bh - pad, y));
  css(bub, `left:${Math.round(x)}px;top:${Math.round(y)}px${bub.style.maxWidth ? `;max-width:${bub.style.maxWidth}` : ''}${bub.style.left ? '' : ';transition:none'}`); // ilk yerleşim kaymadan
  // Ok: kutudan hedefe doğru, çerçevenin hemen dışında durur ve hedefi gösterir
  if (F && !g.strip && arrowRoom) {
    // Oku iki kutu arasındaki boşluğa yerleştir. Kenardaki X ve sekmelerde
    // çapraz ok başka bir düğmeye işaret ediyormuş gibi görünmesin.
    const right = F.x + F.w, bottom = F.y + F.h;
    let ax = F.x + F.w / 2, ay = F.y + F.h / 2, ang;
    if (y >= bottom + 42) { ay = bottom + 19; ang = -90; }
    else if (y + bh <= F.y - 42) { ay = F.y - 19; ang = 90; }
    else if (x >= right + 42) { ax = right + 19; ang = 180; }
    else if (x + bw <= F.x - 42) { ax = F.x - 19; ang = 0; }
    else { if (!arrow.hidden) arrow.hidden = true; return; }
    // Kenardaki hedeflerde kesik bir ok yerine halkayı tek başına bırak.
    const inset = 29; // 30 px karenin yarım köşegeni ve 7 px salınım.
    if (Math.min(ax, ay, W - ax, H - ay) < inset) { if (!arrow.hidden) arrow.hidden = true; return; }
    if (arrow.hidden) arrow.hidden = false;
    css(arrow, `left:${Math.round(ax)}px;top:${Math.round(ay)}px;transform:translate(-50%,-50%) rotate(${Math.round(ang)}deg)`);
  } else if (!arrow.hidden) arrow.hidden = true;
}
let rafOn = false;
let placeAt = 0; // yerleşim ~30 kare/sn yeter (3B sahne de ana üste 30 kare/sn çizilir)
// Boyut değişiminde sıradaki kareyi 30 Hz zamanlayıcısına takılmadan ölç.
onView(() => { placeAt = 0; });
const loop = t => { if (layer.hidden || TU.mode !== 'guide') { rafOn = false; return; } if (!(t - placeAt < 30)) { placeAt = t; place(); } requestAnimationFrame(loop); };
const kick = () => { if (!rafOn && !layer.hidden && TU.mode === 'guide') { rafOn = true; requestAnimationFrame(loop); } };
layer.addEventListener('click', async e => {
  const b = e.target.closest('[data-t]');
  if (!b) { if (e.target.closest('.tbub') && typing()) typeStop(); return; } // panele dokunmak yazıyı tamamlar
  if (TU.busy) return;
  const t = b.dataset.t;
  if (t === 'next' && TU.mode === 'guide' && typing()) return typeStop(); // ilk dokunuş yazıyı tamamlar
  if (t === 'close' || (t === 'dismiss' && TU.card)) {
    const focused = layer.contains(document.activeElement);
    TU.card = null;
    tutTick();
    if (focused) document.querySelector('.realm [data-a=savas]')?.focus({ preventScroll:true });
    return askAfterTutorial();
  }
  TU.busy = true; if (b.tagName === 'BUTTON') b.disabled = true;
  try {
    if (t === 'rescue') { await act('tut.next', { s: S.tut.s + 1 }); ACT.goCarsi?.({ guided: true }); }
    else if (t === 'next') await tutNextStep();
  } catch (err) { toast(err.message); }
  TU.busy = false; tutTick();
});
// Sıradaki öğretici adımı (sunucu tut.next karar verir); bitişte kutlama kartı, ara hediyeler ileti olarak
async function tutNextStep() {
  const from = TUT_STEPS[S.tut.s];
  const r = await act('tut.next', { s: S.tut.s + 1 });
  if (from === 'carsi') ACT.goCarsi?.({ guided: true }); // öğretici seni Yemin Pazarı'na bırakır
  if (r.done) TU.card = { loot: r.loot };
  else if (r.loot.length) toast(`Hediye: ${r.loot.map(dropText).join(', ')} çantana eklendi.`);
  if (cur()) redraw();
}
/** P26 K4 (orman.js sahneleri): öğreticiyi bir adım ilerletir. Başarılıysa true, hata iletisi gösterilirse false. */
hooks.tutNext = async () => { if (TU.busy) return false; TU.busy = true; try { await tutNextStep(); return true; } catch (err) { toast(err.message); return false; } finally { TU.busy = false; tutTick(); } };
/** P26 K4 (orman.js sağ üst X → "Evet, atla"): öğreticiyi atlar; hediye çantaya eklenir, gerekirse bildirim izni sorulur. */
hooks.tutSkip = async () => {
  try {
    const sr = await act('tut.skip'); const gift = sr?.loot?.length ? `Hediye: ${sr.loot.map(dropText).join(', ')} çantana eklendi.` : '';
    if (!(await askAfterTutorial())) toast(`Öğretici kapatıldı. ${gift || 'İyi seferler.'}`); else if (gift) toast(gift); // izin penceresi açılıyorsa ileti üstüne binmesin
  } catch (err) { toast(err.message); }
  tutTick();
};
setInterval(() => { tutTick(); kick(); }, 300);
onState(() => setTimeout(() => { tutTick(); kick(); }, 0));
window.addEventListener('resize', () => setTimeout(() => { if (TU.mode === 'guide') place(); }, 50));
