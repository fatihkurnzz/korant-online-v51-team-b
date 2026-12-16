// Dünya paketi ekranları: ana üsteki saat ve hava çipi, "Diyarın Hâli" (etkin bonuslar ve hava tahmini), Otağ (Başbuğ ve
// seçim, Irk Hazinesi ve ulufe defteri, ulufe ve ferman, Diyar Haritası), ırk sohbetinin sabit çubuğu, Taş Yemini'nin Başbuğ
// sekmesi, bölge ekranı ve ırk üstünlüğü görünümündeki hâkimiyet satırları.
// Arayüz kural hesaplamaz: sayılar sunucudan (realm.*) ya da ortak tablolardan (shared/realm.js) gelir.
import { S, now, DEV, act } from './api.js';
import { sprUrl } from './karakter-png.js';
import { weekKey } from '../shared/content.js';
import { ACT, $, hud, win, esc, fmt, energyNow, toast, run, showModal, closeModal, openWin, reload, cur, loading, hooks, me, faceImg, titleChip, titleSvg, clockText, myPerks, myTier } from './ui-core.js';
import { FACTIONS, ENERGY, FACTION_BONUS, WAR_BONUS, PREMIUM, bonusLines } from '../shared/content.js';
import { ZONES } from '../shared/zones.js';
import { stageOpen } from '../shared/calc.js';
import { PV } from './ui-pvp.js';
const zAsh = id => !stageOpen(S, `${id}-1`, 0); // 20 Kas (Kül, oynanışta): oyuncunun henüz açmadığı bölge haritada küllü durur
import {
  KINGDOM, GRANT, DECREE, TERR, WEATHER, PHASES, phaseOf, clockOf, weatherAt, forecast, zoneBonusText, zoneBonusFor, zoneOwnerFor, HOUR, DAY,
} from '../shared/realm.js';
import { svg, ri } from './icons.js';
import { tr } from './i18n.js'; // B3 en6: yapay adayın sözü sistem metnidir (shared/realmops.js BOT_SLOGANS) → seçili dile çevrilir; oyuncu sözü .cslo ile çevrilmez (i18n.js SKIP_SEL)
import { p24Img } from './ui-kaplama.js';
import { world, ensureEnv } from './world.js';
import { todKey, relightTown } from './daylight.js';
import { upkeepOf } from '../shared/sinks.js'; // Bakım (rapor paketi)
import { modNow, modLines, modBonusLines } from '../shared/pvp.js'; // haftanın zindan düzeni (pvp paketi)

// ---------- Simgeler (bu oyun için çizildi; inanç simgesi yoktur: gece, hilal değil kraterli ay tekeridir) ----------
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="11.1" y="1.2" width="1.8" height="3.6" rx=".9" transform="rotate(${a} 12 12)"/>`).join('');
const CLOUD = '<path d="M7.2 15.5a4.2 4.2 0 0 1 .5-8.4 5.4 5.4 0 0 1 10 1.6 3.5 3.5 0 0 1-.6 6.8z"/>';
const PHASE_ICON = {
  day: I(`<circle cx="12" cy="12" r="4.6"/>${RAYS}`),
  night: I('<path fill-rule="evenodd" d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9.2 8.4a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zm5.6 4.4a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM14.6 7.8a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"/>'),
  dawn: I('<path d="M2.5 17.2h19v2h-19z"/><path d="M6.4 15.4a5.6 5.6 0 0 1 11.2 0z"/><path d="M11.1 3h1.8v4h-1.8zM4.3 7.2l1.3-1.3 2.6 2.6-1.3 1.3zM19.7 7.2l-1.3-1.3-2.6 2.6 1.3 1.3z"/>'),
  dusk: I('<path d="M2.5 15.2h19v2h-19zM6 19h12v1.8H6z"/><path d="M7.4 13.4a4.6 4.6 0 0 1 9.2 0z"/>'),
};
const WX_ICON = {
  clear: I('<circle cx="12" cy="12" r="5.2" fill="none" stroke="currentColor" stroke-width="2.2"/>'),
  rain: I(`${CLOUD.replace('15.5', '13.5').replace('7.2 ', '7.2 ')}<path d="M8 16.5l-1.2 3.6h1.7l1.2-3.6zM12.2 16.5L11 20.1h1.7l1.2-3.6zM16.4 16.5l-1.2 3.6h1.7l1.2-3.6z"/>`),
  fog: I('<path d="M3 6.5h13a1.2 1.2 0 0 1 0 2.4H3zM6 11h15v2.4H6zM3 15.5h11a1.2 1.2 0 0 1 0 2.4H3zM17 15.5h4v2.4h-4z"/>'),
  wind: I('<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M3 9h10.5a2.6 2.6 0 1 0-2.4-3.6M3 13.5h15a2.8 2.8 0 1 1-2.6 3.9M3 18h7"/>'),
};
const SCROLL = I('<path d="M6 3h11a3 3 0 0 1 3 3v1h-4v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1h11v1a1.2 1.2 0 0 0 2.2.6V6a3 3 0 0 0-.4-1.2H6.2A1.2 1.2 0 0 0 5 6v9H3V6a3 3 0 0 1 3-3z"/><path d="M7 8h6v1.6H7zM7 11h6v1.6H7z"/>');
const fcol = f => FACTIONS[f]?.color || '#6b6253';
const fname = f => FACTIONS[f]?.name || 'Sahipsiz';
const hm = t => clockOf(t);
const ago = t => { const s = Math.max(0, now() - t) / 1000; return s < 90 ? 'şimdi' : s < 3600 ? `${Math.floor(s / 60)} dk önce` : s < 86400 ? `${Math.floor(s / 3600)} sa önce` : `${Math.floor(s / 86400)} gün önce`; };
const left = ms => (ms >= DAY ? `${Math.floor(ms / DAY)} gün ${Math.floor(ms % DAY / HOUR)} sa` : clockText(ms));

// ---------- Ana üs: saat ve hava çipi ----------
// HUD her çizimde baştan yazılır (ui-hub.js); çip, HUD yenilendikçe yeniden eklenir (kalıcılık paketinin sütunu gibi).
const chipHtml = () => { const t = now(), w = weatherAt(t), p = phaseOf(t); return `<i class="wph ${p}">${PHASE_ICON[p]}</i><b>${clockOf(t)}</b><i class="wwx ${w}">${WX_ICON[w]}</i><small>${WEATHER[w].name}</small>`; };
// Çip üst ortada durur; oyuncu kartı ile kaynak çubuğu arasındaki boşluğa sığmıyorsa hava adı gizlenir ve boşluğa kaydırılır
// Bölge hâkimiyeti özeti: saatin yanında küçük düğme; bir dokunuşla Diyar Haritası açılır (Otağ → Harita ile aynı görünüm)
const terrChip = () => {
  const t = now(), mine = ZONES.filter(z => zoneOwnerFor(S, z.id, t) === S.faction).length;
  return `<i>${svg('clan')}</i><b>${mine}/${ZONES.length}</b>`;
};
const terrTitle = () => { const t = now(); return ZONES.map(z => { const o = zoneOwnerFor(S, z.id, t); return `${z.name}: ${o ? fname(o) : 'sahipsiz'}`; }).join(' · '); };
function place() {
  const el = hud.querySelector('.wclock'), pc = hud.querySelector('.pcard'), rs = hud.querySelector('.res');
  if (!el || !pc || !rs) return;
  const a = pc.offsetLeft + pc.offsetWidth + 6, b = rs.offsetLeft - 6;
  el.classList.remove('slim');
  if (el.offsetWidth > b - a) el.classList.add('slim');
  const w = el.offsetWidth;
  const cx = Math.round(Math.max(a + w / 2, Math.min(b - w / 2, hud.clientWidth / 2)));
  el.style.left = `${cx}px`;
  const tc = hud.querySelector('.wterr'), row = hud.querySelector('.premrow');
  if (tc && row) { if (tc.parentElement !== row) row.appendChild(tc); tc.hidden = false; tc.style.left = tc.style.top = ''; return; } // Otağ simgesi Premium ve Erişilebilirlik'in yanında
  if (tc) { // yanına sığmıyorsa (dar telefon ekranı) saatin altına iner: gizlenmez, ana ekrandan tek dokunuşla açılır
    tc.hidden = false; tc.style.top = '';
    if (cx + w / 2 + 5 + tc.offsetWidth <= b) tc.style.left = `${cx + Math.round(w / 2) + 5}px`;
    else { tc.style.left = `${cx - Math.round(tc.offsetWidth / 2)}px`; tc.style.top = `${el.offsetTop + el.offsetHeight + 4}px`; }
  }
}
function dress() {
  if (!S || hud.hidden || !hud.querySelector('.dock') || hud.querySelector('.wclock')) return;
  hud.insertAdjacentHTML('beforeend', `<button class="wclock" data-a="worldInfo" title="Saat, hava ve etkin bonuslar">${chipHtml()}</button><button class="wterr" data-a="diyarMap" title="${esc(terrTitle())}">${terrChip()}</button>`);
  place();
}
new MutationObserver(dress).observe(hud, { childList: true, attributes: true, attributeFilter: ['hidden'] });
// Dakikada birkaç kez: saat yazısı tazelenir; evre ya da hava değiştiyse ana üssün ortamı yeniden kurulur
let syncAt = 0;
function tickWorld() {
  // Kayıttaki hâkimiyet özeti bu haftaya ait değilse (yeni hesap, oturum sürerken dönen hafta) sunucudan tazelenir
  if (S && !hud.hidden && S.terr?.own?.week !== weekKey(now()) && now() - syncAt > 60000) { syncAt = now(); act('ping').then(() => hooks.hud(), () => {}); }
  const el = hud.querySelector('.wclock');
  if (el && !hud.hidden) { el.innerHTML = chipHtml(); const tc = hud.querySelector('.wterr'); if (tc) { tc.innerHTML = terrChip(); tc.title = terrTitle(); } place(); }
  if (!S || hud.hidden || !world.env?.startsWith('hub:') || document.documentElement.dataset.hub2d) return; // 2B başkentte 3B sahne yok
  if (!world.env.endsWith(':' + todKey())) ensureEnv('hub', S.faction);
  relightTown(); // bina pencereleri evreye göre yanar ya da söner (ana üs her kuruluşta binaları yeniden yapar; işlem yinelenebilir)
}
setInterval(tickWorld, 5000);
// Ana üs yeniden çizildiğinde (HUD'un çocukları değişir) beklemeden uygula
let soon = 0;
new MutationObserver(() => { if (!hud.hidden && !soon) soon = setTimeout(() => { soon = 0; tickWorld(); }, 80); }).observe(hud, { childList: true, attributes: true, attributeFilter: ['hidden'] });

// ---------- Diyarın Hâli: saat, hava, etkin bonuslar, tahmin ----------
// B3 G5 (V15-14): boyalı hava/bonus simgeleri (v15-ortak + halk paketi). Simge kutusu V15 değişkenini taşır; css/b3-g5.css yalnız
// html.v15 varken onu arka plan yapar ve çizgi glifi gizler → paket inmemişse ya da ?v15=0 iken eski glif görünür.
const V15_WX = { clear: 'gunes', rain: 'yagmur', fog: 'sis', wind: 'poyraz' };
const v15Wx = (k, t) => k === 'clear' ? ({ night: 'gece', dawn: 'safak', dusk: 'safak' }[phaseOf(t)] || 'gunes') : V15_WX[k];
const v15At = k => k ? ` g5v" style="--v15:var(--v15-${k})` : '';
function activeBonuses() {
  const t = now(), out = [], w = weatherAt(t), P = myPerks();
  out.push({ icon: svg('clan'), src: `${FACTION_BONUS[S.faction].name} (ırk bonusu)`, text: bonusLines(S.faction).join(' · '), tone: 'f', v15: S.faction === 'ocak' ? 'bonus-kizil-demir' : 'bonus-ak-tas' });
  if (w !== 'clear') { out.push({ icon: WX_ICON[w], src: `Hava bonusu: ${WEATHER[w].name}`, text: WEATHER[w].bonus, tone: 'w', v15: 'hava-' + v15Wx(w, t) }); out.push({ icon: WX_ICON[w], src: `Hava bedeli: ${WEATHER[w].name}`, text: WEATHER[w].cost, tone: 'c', v15: 'hava-' + v15Wx(w, t) }); }
  for (const z of ZONES) if (zoneBonusFor(S, z.id, t)) out.push({ icon: svg('zone' + z.id), src: `Bölge hâkimiyeti: ${z.name}`, text: `${zoneBonusText(z.id)} (o bölgenin aşamalarında)`, tone: 't', v15: 'bonus-diyar-hali' });
  if (S.war?.buffUntil > t) out.push({ icon: svg('crown'), src: WAR_BONUS.name, text: `Eşya düşme oranı +%${WAR_BONUS.drop} (${left(S.war.buffUntil - t)} kaldı)`, tone: 'g', v15: 'bonus-ustun-irk' });
  if (myTier()) out.push({ icon: svg('san'), src: `${PREMIUM[myTier()].name} Premium`, text: `Savaşta deneyim +%${Math.round(P.xp * 100)}, akçe +%${Math.round(P.akce * 100)}, eşya +%${Math.round(P.drop * 100)}`, tone: 'p' });
  // Öbür paketlerin süreli etkileri de aynı listede: Bakım (Örs) ve haftanın zindan düzeni
  const U = upkeepOf(S, t); if (U) out.push({ icon: svg('forge'), src: `Bakım: ${U.name}`, text: `Eşya düşme oranı +%${U.drop} (${left(U.until - t)} kaldı)`, tone: 'g' });
  const M = modNow(t); if (M) out.push({ icon: svg('depth'), src: `Zindan düzeni: ${M.name}`, text: [...modLines(M), ...modBonusLines(M)].join(' · '), tone: 'w', v15: M.id === 'kalkan' ? 'bonus-kalkan-duvari' : '' });
  return out;
}
ACT.worldInfo = () => {
  const onMap = !win.hidden && win.querySelector(".atlas");
  const t = now(), w = weatherAt(t), p = phaseOf(t), F = forecast(t), today = Math.floor((t + 3 * HOUR) / DAY);
  const row = b => `<div class="wrow ${b.tone}"><i class="${v15At(b.v15)}">${b.icon}</i><div><b>${b.src}</b><span>${b.text}</span></div></div>`;
  const slot = f => `<div class="wslot ${f.now ? 'now' : ''} ${f.k}"><time>${hm(f.from)}–${hm(f.to)}</time><i class="${v15At('hava-' + v15Wx(f.k, f.from))}">${WX_ICON[f.k]}</i><b>${WEATHER[f.k].name}</b><span>${WEATHER[f.k].short}</span></div>`;
  const day = d => F.filter(f => Math.floor((f.from + 3 * HOUR) / DAY) === d);
  showModal(`<h2>Diyarın Hâli — Saat, hava ve etkin bonuslar</h2><div class="in wxin"><div class="wxg">
    <div><div class="whead"><i class="wph ${p}${v15At('hava-buyuk-' + (p === 'night' ? 'ay' : 'gunes'))}">${PHASE_ICON[p]}</i><div><b>${clockOf(t)} · ${PHASES[p].name}</b><span>${WEATHER[w].name}${w === 'clear' ? '' : ` · ${WEATHER[w].line}`}</span></div><i class="wwx ${w}${v15At('hava-' + v15Wx(w, t))}">${WX_ICON[w]}</i></div>
      <h3>Etkin bonuslar</h3><div class="wbon">${activeBonuses().map(row).join('')}</div><small class="wbon-more" hidden></small></div>
    <div><h3>Hava tahmini <span class="mut">· herkes için aynı</span></h3>
      <div class="wfcs"><div class="wfc"><em>Bugün</em>${day(today).map(slot).join('')}</div><div class="wfc"><em>Yarın</em>${day(today + 1).map(slot).join('')}</div></div><small class="wfc-more" hidden></small>
      <p class="mut">Saat sunucu saatidir (UTC+3). Hava altı saatte bir değişir; bonusları sunucu uygular.</p></div></div>
    <div class="mbtns"><button class="btn" data-a="${onMap ? 'closeModal' : 'diyarMap'}">${onMap ? 'Haritaya dön' : 'Diyar Haritası'}</button><button class="btn" data-a="otag">${KINGDOM.court}</button></div></div>`, 'wx atlas-weather');
  wbonFit();
  wfcFit();
};
// B3 T4: Etkin bonuslar listesi kendi kaydırma alanında; ilk görünümde yalnız TAM satırlar görünür (yarım satır yok), sığmayanların sayısı
// sütunun altında "N bonus daha" ipucuyla yazılır; kaydırdıkça güncellenir.
// B3 T5: Hava tahmini de aynı kuralla: dilim sayısı saate bağlı (şimdiki dilimden yarının sonuna 5–8 dilim). Liste yüksekliği tam
// dilime yuvarlanır (gün başlığı tek başına sonda kalmaz), sığmayan dilimler "N dilim daha" ipucuyla yazılır. Ölçüm kutu sınırlarıyla.
const wbonFit = () => fitRows('.wbon', '.wrow', '.wrow', n => `${n} bonus daha ▾`);
const wfcFit = () => fitRows('.wfcs', '.wfc > em, .wslot', '.wslot', n => `${n} dilim daha ▾`);
function fitRows(sel, rowSel, cntSel, txt) {
  const L = document.querySelector(`#modal .box.wx ${sel}`), M = L?.nextElementSibling; if (!L || !M) return;
  const rows = [...L.querySelectorAll(rowSel)], cnt = rows.filter(r => r.matches(cntSel));
  // konum offsetTop zinciriyle (kaydırma alanına göre; ölçek/zoom'dan bağımsız, clientHeight ile aynı birim)
  const bottom = r => { let y = r.offsetHeight; for (let e = r; e && e !== L; e = e.offsetParent) y += e.offsetTop; return y; }; // L konumlu (position: relative)
  const upd = () => { const lim = L.scrollTop + L.clientHeight + 1, n = cnt.filter(r => bottom(r) > lim).length; M.hidden = !n; M.textContent = n ? txt(n) : ''; };
  const fit = () => {
    if (!L.isConnected) return ro.disconnect();
    L.style.height = ''; L.style.flex = ''; L.style.removeProperty('--fit-pad'); M.hidden = true;
    if (L.scrollHeight <= L.clientHeight + 1) return;
    M.hidden = false; M.textContent = txt(0); const lim = L.clientHeight;
    let bot = 0, vis = 0; for (const r of rows) { const b = bottom(r); if (b > lim + 0.5) break; if (r.matches(cntSel)) { bot = b; vis++; } }
    // B3 T8: tam satırlardan artan boşluk satır aralarına dağıtılır (sütunun altında boş alan kalmaz; satır başına en çok 9 px)
    const pad = vis ? Math.max(0, Math.min(9, Math.floor((lim - bot) / vis))) : 0; if (pad) L.style.setProperty('--fit-pad', pad + 'px');
    if (bot > 0) { L.style.flex = '0 0 auto'; L.style.height = `${Math.ceil(bot + pad * vis)}px`; }
    upd();
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(fit)); ro.observe(L.parentElement);
  L.addEventListener('scroll', upd, { passive: true });
  requestAnimationFrame(fit); L.closest('.box')?.addEventListener('animationend', () => requestAnimationFrame(fit)); setTimeout(fit, 450); setTimeout(fit, 1200); // B3 T12 (B): geç inen yazı/ikonla satır boyu değişirse yarım satır kalmasın
}

// ---------- Otağ ----------
const OT = { amRuler: false };
const TABS = () => [{ id: 'ruler', label: KINGDOM.title, small: 'Taht ve seçim', pre: `<span class="tico">${titleSvg('ruler')}</span>` }, { id: 'treasury', label: 'Hazine', small: 'Ulufe defteri', icon: 'akce' }, { id: 'grant', label: GRANT.name, small: 'Dağıt, ferman yaz', icon: 'gift' }, { id: 'map', label: 'Harita', small: 'Bölge hâkimiyeti', icon: 'zones' }];
async function loadOtag(tab) {
  if (tab === 'map') { try { DIYAR_IMG = (await new Promise(ok => { const im = new Image(); im.onload = () => ok(DIYAR_URL); im.onerror = () => ok(null); im.src = DIYAR_URL; })) || (await import('./hikaye-png.js')).url('diyar'); } catch { } return { map: await run('realm.map') }; } // P28: yeni Diyar Haritası (düz dosya, yalnız bu sekmede iner)
  const v = await run('realm.view'); if (!v) return null;
  OT.amRuler = v.isRuler;
  return { v, led: tab === 'treasury' ? await run('realm.ledger') : null, ros: tab === 'grant' && v.isRuler ? await run('realm.roster') : null };
}
// Dönüş hedefi yalnız açık pencereye aittir. Başka bir harita açılışına taşınmaz.
ACT.otag = d => {
  closeModal();
  const tab = d?.tab || 'ruler';
  const court = {
    title: `${KINGDOM.court} · ${fname(S.faction)}`, tab, fitInterior: true,
    tabs: TABS(), load: loadOtag, render: renderOtag,
    onTab(next) {
      if (next !== 'map') {
        court.courtTab = next;
        court.back = undefined;
      } else if (court.courtTab) court.back = 'atlasToCourt';
    },
    courtTab: tab === 'map' ? null : tab
  };
  openWin(court);
};
ACT.atlasToCourt = () => {
  const court = cur();
  if (court?.tab === 'map' && court.courtTab) ACT.tab({ id: court.courtTab });
};
ACT.diyarMap = () => ACT.otag({ tab: 'map' });
ACT.otagMenu = () => ACT.otag();
function renderOtag(tab) {
  const D = cur().data;
  if (!D) return loading;
  if (tab === 'map') return mapHtml(D.map);
  const page = tab === 'treasury' ? treasuryHtml(D) : tab === 'grant' ? grantHtml(D) : rulerHtml(D.v);
  return `<section class="court" data-chapter="${esc(tab)}">${page}</section>`;
}
const ledgerRows = list => (list.length ? `<div class="board led">${list.map(e => `<div><span>${ago(e.at)}</span><b>${esc(e.toName)}</b><span>${ri('akce')} <b>${fmt(e.n)}</b> · ${esc(e.byName)}</span></div>`).join('')}</div>` : '<p class="tre-empty">Henüz ulufe verilmedi.</p>');

// P23 K7: GPT A6 tahtı (halka göre). Görseller js/p23-taht-png.js'ten tembel inip kök öğeye --p23-taht-<halk>(-golge) olarak yazılır (html.p23-tahtli).
const p23On = () => document.documentElement.classList.contains('p23');
let THL = null;
const tahtYukle = () => (THL ||= import('./p23-taht-png.js').then(m => { const r = document.documentElement, B = m.default;
  for (const k of ['elentha', 'kragmir']) for (const sfx of ['', '_golge']) { const b = atob(B['taht-' + k + sfx]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    r.style.setProperty('--p23-taht-' + k + sfx.replace('_', '-'), `url(${URL.createObjectURL(new Blob([a], { type: 'image/webp' }))})`); }
  r.classList.add('p23-tahtli'); }).catch(() => null));
/** Tahtın HTML'i: f = 'ocak' | 'sancak'; inner = tahtın oturağındaki portre (hükümdar varsa). */
const tahtHtml = (f, inner = '') => { tahtYukle(); return `<div class="p23-taht ${inner ? 'dolu' : 'bos'}" data-t="${f === 'ocak' ? 'kragmir' : 'elentha'}"><span class="th-golge"></span><span class="th-art"></span>${inner}</div>`; };
// Kendi kahramanında kayıtlı görünümü kullan. Başka oyuncunun seçtiği avatarı koru.
function courtPortrait(v) {
  const R = v.ruler;
  const cls = /^h:(warrior|mage|priest|rogue)$/.exec(R.av)?.[1];
  const gender = v.isRuler ? (S.char?.look?.gender ?? S.char?.gender) : (R.bot ? 'm' : null);
  const src = cls && gender && sprUrl(v.faction, cls, gender);
  const portrait = src ? `<img src="${src}" alt="" class="court-hero" draggable="false">` : faceImg({ av: R.av, faction: v.faction, title: 'ruler' }, 'lg');
  return `<button class="oface" data-a="pcard" data-id="${esc(R.id)}" aria-label="${esc(R.name)} profili">${portrait}</button>`;
}
function rulerHtml(v) {
  const E = v.election, top = Math.max(1, ...E.cands.map(c => c.votes)), R = v.ruler;
  const head = p23On() ? (R ? `<div class="okart p23-okart" style="--fc:${fcol(v.faction)}">${tahtHtml(v.faction, courtPortrait(v))}
      <div><h3>${esc(R.name)} ${titleChip('ruler')}${v.isRuler ? ' <span class="chip up">Bu sensin</span>' : ''}</h3><p>${fname(v.faction)} ırkının bu haftaki ${KINGDOM.title}ı. Seçimi <b>${fmt(R.votes)}</b> oyla kazandı (toplam ${fmt(R.total)} oy).</p>
      <p class="mut">${KINGDOM.title}, ${KINGDOM.treasury}'nden ırkdaşlarına ulufe dağıtır ve ırk sohbetine ferman yazar. Görevi pazartesi 00:00'da biter.</p></div></div>`
    : `<div class="okart p23-okart" style="--fc:${fcol(v.faction)}">${tahtHtml(v.faction)}<div><h3>Taht boş</h3><p>Pazartesi 00:00'da seçilen oturur.</p><p class="mut">Geçen hafta kimse seçilmedi.</p></div></div>`)
    : R ? `<div class="okart" style="--fc:${fcol(v.faction)}">${courtPortrait(v)}
      <div><h3>${esc(R.name)} ${titleChip('ruler')}${v.isRuler ? ' <span class="chip up">Bu sensin</span>' : ''}</h3><p>${fname(v.faction)} ırkının bu haftaki ${KINGDOM.title}ı. Seçimi <b>${fmt(R.votes)}</b> oyla kazandı (toplam ${fmt(R.total)} oy).</p>
      <p class="mut">${KINGDOM.title}, ${KINGDOM.treasury}'nden ırkdaşlarına ulufe dağıtır ve ırk sohbetine ferman yazar. Görevi pazartesi 00:00'da biter.</p></div></div>`
    : `<div class="hint"><b>Taht boş.</b> Geçen hafta kimse seçilmedi. Bu haftanın seçimini kazanan, pazartesi 00:00'da ${KINGDOM.title} olur.</div>`;
  const cand = c => `<div class="row cand ${c.me ? 'me' : ''}">${faceImg({ av: c.av, faction: v.faction, own: c.me }, 'sm', String(c.id).startsWith('bot:') ? 'm' : c.gender)}<div class="grow"><b>${esc(c.name)}</b> <span class="mut">Sv. ${c.lvl}${c.me ? ' · sen' : ''}</span>${p23On() ? ` <span class="chip p23-oy">${fmt(c.votes)} oy</span>` : ''}${c.slogan ? `<br><span class="cslo">“${esc(String(c.id).startsWith('bot:') ? tr(c.slogan) : c.slogan)}”</span>` : ''}
      <div class="pbar"><i style="width:${Math.round(100 * c.votes / top)}%"></i></div></div><span class="tag">${fmt(c.votes)}<small>oy</small></span>
      ${E.voted === c.id ? '<span class="chip up">Oy verdin</span>' : `<button class="btn sm red" data-a="rVote" data-id="${esc(c.id)}" data-name="${esc(c.name)}" ${E.voteBlock ? 'disabled' : ''}>Oy ver</button>`}</div>`;
  return `<section class="court-seat">${head}</section><section class="court-choices">
    <h3>Gelecek haftanın seçimi <span class="mut">· sandık ${left(v.endsAt - now())} sonra kapanır · ${fmt(E.total)} oy</span></h3>
    ${E.cands.map(cand).join('') || '<p class="mut">Henüz aday yok. İlk aday sen ol.</p>'}
    ${E.voteBlock ? `<p class="mut">${E.voteBlock}</p>` : '<p class="mut">Haftada tek oy kullanılır ve oy değiştirilemez.</p>'}
    <div class="row runrow"><div class="grow"><b>Aday ol</b><br><span class="mut">${E.runBlock || `Depozito ${fmt(KINGDOM.deposit)} akçe; kazanırsan ya da oyların en az %${KINGDOM.refundPct}'unu alırsan geri döner.`}</span>
      ${E.runBlock ? '' : `<input type="text" id="rslogan" maxlength="${KINGDOM.sloganMax}" placeholder="Sözün (isteğe bağlı, en çok ${KINGDOM.sloganMax} harf)" autocomplete="off">`}</div>
      <button class="btn green" data-a="rRun" ${E.runBlock ? 'disabled' : ''}>Aday ol</button></div>
    <div class="hint"><b>Kurallar:</b> aday olmak için seviye ${KINGDOM.candLvl}, elde ${fmt(KINGDOM.candSan)} Şan ve ${KINGDOM.candAgeDays} günlük hesap; oy vermek için seviye ${KINGDOM.voteLvl} ve ${KINGDOM.voteAgeDays} günlük hesap gerekir. Oylar pazartesi 00:00'da (UTC+3) sayılır; eşitlikte önce aday olan kazanır.</div></section>`;
}
ACT.rVote = d => !d?.name ? undefined : showModal(`<h2>Kral seçimi</h2>
  <div class="in"><div class="court-recipient"><small>Oy vereceğin aday</small><strong>${esc(d.name)}</strong></div>
  <p>Haftada bir kez oy verebilirsin. Onayladıktan sonra oyunu değiştiremezsin.</p></div>
  <div class="mbtns"><button class="btn" data-a="closeModal">Vazgeç</button>
  <button class="btn green" data-a="rVoteGo" data-id="${esc(d.id)}">Oyumu ver</button></div>`, 'diyar-dialog court-confirm');
ACT.rVoteGo = async d => { closeModal(); if (await run('realm.vote', { id: d.id })) { toast('Oyun sayıldı.'); reload(); } };
ACT.rRun = async () => {
  const slogan = ($('#rslogan')?.value || '').trim();
  if (await run('realm.run', { slogan })) { toast(`Adaylığın açıklandı. Depozito: ${fmt(KINGDOM.deposit)} akçe.`); reload(); }
};

function treasuryBalance(v) {
  return `<div class="tre-balance"><small>${KINGDOM.treasury} · ${fname(v.faction)}</small>
    <i aria-hidden="true"></i><strong>${ri('akce')}${fmt(v.treasury.gold)}</strong>
  </div>`;
}

function treasuryHtml(D) {
  const T = D.v.treasury, pctW = T.weeklyCap ? Math.round(100 * T.given / T.weeklyCap) : 0;
  const entry = (label, amount) => `<div><dt>${label}</dt><dd>${fmt(amount)}</dd></div>`;
  return `<section class="tre-purse">
    ${treasuryBalance(D.v)}
    <div class="tre-book">
      <h3>Haftalık dağıtım <span>%${pctW}</span></h3>
      <progress value="${Math.min(T.given,T.weeklyCap)}" max="${T.weeklyCap || 1}" aria-label="Haftalık dağıtım"></progress>
      <dl>${entry('Bu hafta dağıtılan',T.given)}${entry(`Haftalık sınır (%${GRANT.weeklyPct})`,T.weeklyCap)}
        ${entry('Tek ulufe en çok',T.grantMax)}${entry('Alıcı başına haftalık',T.recipientCap)}</dl>
    </div>
   </section>
   <dl class="tre-history">${entry('Hafta başında',T.base)}${entry('Bugüne dek giren',T.tin)}</dl>
    <div class="hint"><b>Hazine nasıl dolar?</b> Pazarda satılan her eşyanın satış vergisi ve ilan ücreti yanmaz; satıcının ırk hazinesine girer. Oyların %${KINGDOM.refundPct}'unu alamayan adayların depozitosu da hazineye kalır.
      <b>Nasıl dağıtılır?</b> Yalnızca ${KINGDOM.title} dağıtır: tek ulufe o anki hazinenin binde ${GRANT.perGrantPm}'ünü, haftalık toplam hafta başındaki hazinenin %${GRANT.weeklyPct}'sini, bir oyuncunun haftalık payı %${GRANT.recipientPct}'ini geçemez.</div>
    <h3>Ulufe defteri <span class="mut">· ırkın bütün üyelerine açık, son ${GRANT.ledger} kayıt</span></h3>${D.led ? ledgerRows(D.led.list) : loading}`;
}
function grantSummary(v) {
  const T = v.treasury;
  return `<section class="tre-purse tre-grants">
    ${treasuryBalance(v)}
    <div class="tre-book">
      <h3>Ulufe payı</h3>
      <dl><div><dt>Bu hafta kalan pay</dt><dd>${fmt(T.left)}</dd></div>
        <div><dt>Tek ulufe en çok</dt><dd>${fmt(T.grantMax)}</dd></div>
        <div><dt>Alıcı başına haftalık</dt><dd>${fmt(T.recipientCap)}</dd></div>
      </dl>
    </div>
  </section>`;
}

function grantHtml(D) {
  const v = D.v, T = v.treasury;
  const rules = `<div class="hint"><b>${GRANT.name} kuralları:</b> alıcı aynı ırktan, en az ${GRANT.minLvl}. seviye ve ${GRANT.minAgeDays} günlük başka bir hesap olmalı; en az ${fmt(GRANT.min)} akçe verilir. İki ulufe arasında ${Math.round(GRANT.gapMs / 1000)} saniye, aynı alıcıya ${Math.round(GRANT.recipientGapMs / HOUR)} saat beklenir. Her ulufe deftere yazılır ve ırk sohbetine sabitlenir.</div>`;
  if (!v.isRuler) return `<div class="hint"><b>Ulufeyi yalnızca ${KINGDOM.title} dağıtır.</b> ${v.ruler ? `Bu haftanın ${KINGDOM.title}ı: <b>${esc(v.ruler.name)}</b>.` : 'Bu hafta taht boş.'} Dağıtılan her akçeyi Hazine sekmesindeki defterde görebilirsin.</div>${rules}
    ${grantSummary(v)}
    <h3>Son ulufeler</h3>${ledgerRows(v.ledger)}`;
  const t = now(), wait = v.decree.nextAt > t, canDecree = v.decree.left > 0 && !wait;
  const rost = D.ros ? (D.ros.list.length ? D.ros.list.map(x => {
    const room = Math.max(0, Math.min(T.grantMax, D.ros.cap - x.got)), cool = x.waitUntil > t, ok = x.ok && !cool && room >= GRANT.min;
    return `<div class="row">${faceImg({ av: x.av, faction: v.faction }, 'sm')}<div class="grow"><b>${esc(x.name)}</b> <span class="mut">Sv. ${x.lvl} · ${ago(x.at)}</span><br><span class="mut">Bu hafta aldığı: ${fmt(x.got)} / ${fmt(D.ros.cap)}${!x.ok ? ` · seviyesi düşük (en az ${GRANT.minLvl})` : cool ? ` · ${left(x.waitUntil - t)} sonra yeniden` : ''}</span></div>
      <button class="btn sm green" data-a="rGrant" data-id="${esc(x.id)}" data-name="${esc(x.name)}" data-max="${room}" ${ok ? '' : 'disabled'}>Ulufe ver</button></div>`;
  }).join('') : '<p class="mut">Son günlerde görülen başka ırkdaş yok. Oyuncu kartından da ulufe verebilirsin.</p>') : loading;
  return `${grantSummary(v)}
    <div class="fer-scroll" style="--fc:${FACTIONS[v.faction]?.color || '#9a3412'}"><div class="fer-rod"></div>
      <div class="fer-sheet"><div class="fer-head"><span class="fer-sign"></span><b>${DECREE.name}</b><span class="fer-sign"></span></div>
        <p class="fer-sub">Irk sohbetinin üstüne sabitlenir; bütün ırkdaşların görür.</p>
        <textarea id="rdecree" maxlength="${DECREE.max}" rows="3" placeholder="Ey ${FACTIONS[v.faction]?.name || 'ırkdaşlar'}! Bu akşam Kuşatma'da buluşuyoruz…" autocomplete="off"></textarea>
        <div class="fer-foot"><span class="fer-meta"><span class="chip">Bugün ${v.decree.left} hak</span>${wait ? `<span class="chip warn">${left(v.decree.nextAt - t)} sonra</span>` : ''}<span class="chip fer-cnt" id="rdecreeN">0/${DECREE.max}</span></span>
          <span class="fer-sig"><i>${esc(v.ruler?.name || S.name)}</i><small>${KINGDOM.title}</small></span><span class="fer-seal" aria-hidden="true"></span></div>
        <div class="mbtns"><button class="btn red" data-a="rDecree" ${canDecree ? '' : 'disabled'}>Mühürle ve yayınla</button></div></div>
      <div class="fer-rod"></div></div>
    <h3>Irkdaşlar <span class="mut">· son görülenler</span></h3>${rost}${rules}`;
}
// Ferman yazılırken karakter sayacı
document.addEventListener('input', e => { if (e.target.id === 'rdecree') { const n = document.getElementById('rdecreeN'); if (n) n.textContent = `${e.target.value.length}/${e.target.maxLength}`; } });
ACT.rDecree = async () => {
  const text = ($('#rdecree')?.value || '').replace(/\s+/g, ' ').trim(); if (!text) return toast('Önce fermanı yaz.'); // ferman tek satır gider
  if (await run('realm.announce', { text })) { toast('Ferman ırk sohbetine sabitlendi.'); reload(); }
};
ACT.rGrant = d => {
  if (!d?.name) return; // P26 G3: parametresiz çağrı
  const max = Math.max(0, +d.max || 0);
  showModal(`<h2>${GRANT.name} ver</h2>
    <div class="in"><div class="court-recipient"><small>${KINGDOM.treasury} · Alıcı</small><strong>${esc(d.name)}</strong></div>
    <div class="court-amount">
      <label for="gamt">Tutar (akçe)<small id="grantMax">En az ${fmt(GRANT.min)}${max ? ` · En çok ${fmt(max)}` : ''}</small></label>
      <input type="text" id="gamt" inputmode="numeric" aria-describedby="grantMax" data-limit="${max}" maxlength="9" value="${max || ''}" autocomplete="off" data-enter="rGrantGo" data-id="${esc(d.id)}">
    </div>
    <p>Tutar hazineden düşer, alıcının postasına gider ve deftere yazılır. İşlem geri alınamaz.</p></div>
    <div class="mbtns"><button class="btn" data-a="closeModal">Vazgeç</button>
      <button class="btn green" data-a="rGrantGo" data-id="${esc(d.id)}">Ulufe ver</button></div>`, 'diyar-dialog court-confirm');
};
ACT.rGrantGo = async d => {
  const field = $('#gamt'), amount = field?.value.trim() || '';
  if (!field || field.dataset.id !== String(d?.id)) return;
  const n = Number(amount), limit = Number(field.dataset.limit);
  if (!/^\d+$/.test(amount)) return toast('Geçerli bir tutar gir.');
  if (n < GRANT.min) return toast(`En az ${fmt(GRANT.min)} akçe girebilirsin.`);
  if (limit > 0 && n > limit) return toast(`En çok ${fmt(limit)} akçe girebilirsin.`);
  const r = await run('realm.grant', { to: d.id, n });
  if (r) { closeModal(); toast(`${r.to}: ${fmt(r.n)} akçe ulufe verildi.`); if (cur()?.title?.startsWith(KINGDOM.court)) reload(); }
};
// Oyuncu kartı: Başbuğ, aynı ırktan gerçek bir oyuncunun kartından da ulufe verebilir (kartın öbür ekleri korunur)
{ const prev = hooks.card; hooks.card = c => `${prev?.(c) || ''}${!c.me && (OT.amRuler || me.title === 'ruler') && c.faction === S.faction && /^\d+$/.test(String(c.id)) ? `<div class="mbtns"><button class="btn sm green" data-a="rGrant" data-id="${esc(c.id)}" data-name="${esc(c.name)}" data-max="0">${ri('akce')} ${GRANT.name} ver</button></div>` : ''}`; }

// ---------- Diyar Haritası ----------
// Dört bölge, Vahran Sınırı'nın çevresinde stilize bir kara parçası olarak çizilir; rengi o hafta hâkim olan ırkın rengidir.
const MAP_SHAPE = {
  1: { d: 'M22 196 L150 150 L196 196 L182 268 L92 286 L30 252 Z', lx: 104, ly: 214 },   // Vahran Ovası: güneybatı ovası
  2: { d: 'M30 60 L130 30 L196 74 L150 150 L22 196 L12 120 Z', lx: 96, ly: 104 },        // Kül Geçidi: kuzeybatı yanardağ eteği
  3: { d: 'M196 196 L250 150 L378 176 L388 250 L300 286 L182 268 Z', lx: 290, ly: 222 }, // Kızıl Bahar Meydanı: güneydoğu bozkırı
  4: { d: 'M196 74 L270 26 L370 56 L378 176 L250 150 Z', lx: 300, ly: 96 },              // Sisli Çukur: kuzeydoğu yaylası
};
// Diyar Haritası: parşömen kara, dalgalı deniz, her bölgenin kendi arazi çizimi (kırpılmış), hâkim ırkın renk örtüsü ve
// sınırı, kurdele etiketler ve hâkim ırkın imzası, Vahran Sınırı kalesi, yollar ve pusula. Oyuncunun bölgeleri altın çizgiyle işaretlenir.
const SIGN_SVG = {
  sancak: (x, y) => `<g transform="translate(${x} ${y})"><circle r="7" fill="none" stroke="#f2c84a" stroke-width="2"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -12 L1.6 -8.6 L-1.6 -8.6 Z" fill="#f2c84a" transform="rotate(${a})"/>`).join('')}<path d="M0 -5 L4 0 L0 5 L-4 0 Z" fill="#58b4ff" stroke="#e6f7ff" stroke-width=".8"/></g>`,
  ocak: (x, y) => `<g transform="translate(${x} ${y})"><circle r="9" fill="none" stroke="#c9963a" stroke-width="2"/><ellipse rx="5.5" ry="7" fill="#e0241a"/><rect x="-1" y="-5.5" width="2" height="11" rx="1" fill="#120404"/></g>`,
};
const TERRAIN = {
  1: () => { let g = '<rect x="0" y="0" width="400" height="300" fill="#8fb27a"/>'; for (let k = 0; k < 9; k++) g += `<path d="M${30 + k * 20} ${230 + (k % 3) * 14} q14 -6 28 0" stroke="#4f86a0" stroke-width="2" fill="none" opacity=".7"/>`;
    for (let k = 0; k < 22; k++) { const x = 30 + (k * 37) % 170, y = 170 + (k * 23) % 110; g += `<path d="M${x} ${y} l2 -11 M${x + 3} ${y} l1 -8 M${x - 3} ${y} l-1 -9" stroke="#3d5e2c" stroke-width="1.6"/><ellipse cx="${x + 2}" cy="${y - 11}" rx="1.6" ry="3.5" fill="#6a4a26"/>`; } return g; },
  2: () => { let g = '<rect x="0" y="0" width="400" height="300" fill="#8a7a72"/>'; for (const [x, y, w] of [[60, 120, 34], [120, 90, 42], [80, 170, 28], [160, 130, 30], [40, 80, 26]]) g += `<path d="M${x - w} ${y + w * .55} L${x} ${y - w * .45} L${x + w} ${y + w * .55} Z" fill="#5a4c48" stroke="#3a302c" stroke-width="1.5"/><path d="M${x - w * .18} ${y - w * .3} L${x} ${y - w * .45} L${x + w * .18} ${y - w * .3}" stroke="#ff7a2a" stroke-width="2.5" fill="none"/><path d="M${x} ${y - w * .5} q-6 -10 2 -18 q6 -8 0 -16" stroke="#6b6360" stroke-width="3" fill="none" opacity=".55"/>`; return g; },
  3: () => { let g = '<rect x="0" y="0" width="400" height="300" fill="#c99464"/>'; for (let k = 0; k < 40; k++) { const x = 190 + (k * 41) % 200, y = 150 + (k * 29) % 140; g += `<path d="M${x} ${y} l2 -6 l2 6 M${x + 5} ${y} l1 -4" stroke="#8a4a24" stroke-width="1.3" fill="none"/>`; }
    g += '<path d="M200 230 q60 -24 120 -6 t70 -10" stroke="#a8542a" stroke-width="5" fill="none" opacity=".35"/>'; return g; },
  4: () => { let g = '<rect x="0" y="0" width="400" height="300" fill="#c8dbea"/>'; for (const [x, y, w] of [[230, 90, 36], [300, 70, 44], [350, 120, 30], [270, 130, 26], [320, 150, 22]]) g += `<path d="M${x - w} ${y + w * .55} L${x} ${y - w * .5} L${x + w} ${y + w * .55} Z" fill="#7d98b4" stroke="#56708c" stroke-width="1.5"/><path d="M${x - w * .38} ${y - w * .05} L${x} ${y - w * .5} L${x + w * .38} ${y - w * .05} L${x + w * .15} ${y - w * .15} L${x} ${y - w * .02} L${x - w * .15} ${y - w * .15} Z" fill="#f4fbff"/>`; return g; },
};
const RIBBON = (x, y, text, w) => `<g class="rib"><path d="M${x - w / 2 - 8} ${y - 9} h${w + 16} l-5 9 l5 9 h-${w + 16} l5 -9 Z" class="rib-b"/><text x="${x}" y="${y + 4}">${text}</text></g>`;
// 22 Kas (GPT 2340 teslimi): boyalı Diyar Haritası — soldan sağa Vahran Ovası, Kül Geçidi, Kızıl Bahar Meydanı, Sisli Çukur.
// Resim üstünde bölge şeridi (hâkim ırk rengi), kurdele etiket ve hâkim imzası. Resim yüklenemezse eski çizim (mapSvg).
let DIYAR_IMG = null;
// B3 Tur 17 (Neon): Onaylı Vahran Diyar Haritası (2336x1752, 4:3). Dinamik pin + sahip halk imzası + çevirilebilir bölge plakası
// (TR ve EN metinler alttaki yerleşik kurdele konumuna oturur; iki dilde de üst üste çift yazı veya komşu iğne çakışması oluşmaz).
const DIYAR_URL = 'sahneler/diyar_haritasi.webp';
// KOR-SAH-049, 2336×1752. Soldan ve üstten işaret merkezi, dokunma alanı ve yazılı şeridin genişliği.
const ZPIN = {
  1: [1412, 690, 404, 404],
  2: [1837, 431, 430, 340],
  3: [931, 993, 532, 512],
  4: [656, 424, 576, 352],
};
// Kapı ile aynı kademeyi denetle. Kilitli işaret başka bir güzergâhı açmamalı.
function mapTarget(z) {
  return 'data-tab="zones" data-zone="' + z.id + '" ' + (stageOpen(S, z.id + '-1', PV.tier)
    ? 'data-a="gate"' : 'disabled title="Bu bölgede seçili kademe henüz açılmadı"');
}
function mapImg(zs) {
  const W = 2336, H = 1752;
  const buttons = zs.map(z => {
    const pin = ZPIN[z.id];
    if (!pin) return '';
    const [x,y,w,ribbon] = pin;
    const owner = z.owner ? fname(z.owner) : 'Sahipsiz';
    const sigil = SIGN_SVG[z.owner]?.(0,0);
    const label = esc(z.name);
    return `<button class="mpin-g${z.owner === S.faction ? ' mine' : ''}${zAsh(z.id) ? ' ash' : ''}" type="button"
      ${mapTarget(z)} aria-label="${label} · ${esc(owner)}"
      style="--px:${100*x/W}%;--py:${100*y/H}%;--pw:${100*w/W}%;--ribbon:${100*ribbon/W}cqw;--owner:${fcol(z.owner)}">
      <svg viewBox="-14 -14 28 28" aria-hidden="true">${sigil || '<circle r="4" fill="#fff0b5"/>'}</svg>
      <span class="mlab">${label}</span></button>`;
  }).join('');
  return `<div class="atlas-sheet" role="group" aria-label="Diyar Haritası">
    <img src="${esc(DIYAR_IMG)}" width="${W}" height="${H}" alt="" draggable="false">${buttons}</div>`;
}
function mapSvg(zs) {
  const hub = [198, 172];
  const defs = zs.map(z => `<clipPath id="mc${z.id}"><path d="${MAP_SHAPE[z.id].d}"/></clipPath>`).join('');
  const lands = zs.map(z => { const M = MAP_SHAPE[z.id], mine = z.owner === S.faction, col = fcol(z.owner);
    return `<g class="mzf ${z.owner || 'none'} ${mine ? 'mine' : ''} ${zAsh(z.id) ? 'ash' : ''}"><g clip-path="url(#mc${z.id})">${TERRAIN[z.id]()}<path d="${M.d}" fill="${col}" fill-opacity="${z.owner ? .32 : .12}"/></g>
      <path d="${M.d}" class="mz-edge" stroke="${col}"/>${mine ? `<path d="${M.d}" class="mz-mine"/>` : ''}</g>`; }).join('');
  const roads = zs.map(z => { const M = MAP_SHAPE[z.id]; return `<path d="M${hub[0]} ${hub[1]} Q${(hub[0] + M.lx) / 2 + 12} ${(hub[1] + M.ly) / 2 - 10} ${M.lx} ${M.ly - 14}" class="road"/>`; }).join('');
  const labels = zs.map(z => { const M = MAP_SHAPE[z.id], w = Math.max(56, z.name.length * 6.6);
    return `${RIBBON(M.lx, M.ly - 14, esc(z.name), w)}<g class="mo-own">${z.owner ? SIGN_SVG[z.owner](M.lx - 30, M.ly + 8) : ''}<text x="${M.lx + (z.owner ? 6 : 0)}" y="${M.ly + 12}" class="mo">${z.owner ? fname(z.owner) : 'Sahipsiz'}</text></g>`; }).join('');
  const waves = Array.from({ length: 14 }, (_, k) => `<path d="M${(k * 61) % 380 + 8} ${k % 2 ? 14 + (k % 3) * 4 : 286 - (k % 3) * 4} q6 -4 12 0 t12 0" class="wave"/>`).join('');
  return `<svg class="dmap fancy i18n" viewBox="0 0 400 300" role="img" aria-label="Diyar Haritası"><defs>${defs}
      <radialGradient id="mvig" cx="50%" cy="50%" r="65%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#2a1608" stop-opacity=".55"/></radialGradient>
      <linearGradient id="msea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5d6c"/><stop offset="1" stop-color="#1c3a46"/></linearGradient></defs>
    <rect x="0" y="0" width="400" height="300" rx="14" fill="url(#msea)"/>${waves}
    <path d="M30 60 L130 30 L270 26 L370 56 L378 176 L388 250 L300 286 L182 268 L92 286 L30 252 L22 196 L12 120 Z" fill="#e6d3a8" stroke="#6a4a24" stroke-width="5" stroke-linejoin="round"/>
    ${lands}${roads}
    <g class="hubm"><circle cx="${hub[0]}" cy="${hub[1]}" r="20" fill="#e7c75a"/><path d="M${hub[0] - 12} ${hub[1] + 8} v-12 h4 v-4 h3 v4 h3 v-8 h4 v8 h3 v-4 h3 v4 h4 v12 Z" fill="#3a2206"/><path d="M${hub[0] - 2} ${hub[1] + 8} v-5 a2 2 0 0 1 4 0 v5" fill="#e7c75a"/>${RIBBON(hub[0], hub[1] + 32, 'Vahran Sınırı', 58)}</g>
    ${labels}
    <g class="compass" transform="translate(360 36)"><circle r="17" fill="#e6d3a8" stroke="#6a4a24" stroke-width="2"/><path d="M0 -15 L4 0 L0 15 L-4 0 Z" fill="#6a4a24"/><path d="M0 -15 L4 0 L-4 0 Z" fill="#b0361e"/><path d="M-15 0 L0 4 L15 0 L0 -4 Z" fill="#6a4a24" opacity=".6"/><text y="-19" class="cmp">K</text></g>
    <rect x="0" y="0" width="400" height="300" rx="14" fill="url(#mvig)" pointer-events="none"/></svg>`;
}
function mapHtml(M) {
  if (!M) return loading;
  const own = M.zones.filter(z => z.owner === S.faction).length;
  const zone = z => {
    const mine = z.owner === S.faction, locked = !stageOpen(S, z.id + '-1', PV.tier);
    return `<button type="button" class="atlas-zone${mine ? ' mine' : ''}" style="--owner:${fcol(z.owner)}"
      ${mapTarget(z)}>
      <b>${esc(z.name)}</b><span class="atlas-bonus">${zoneBonusText(z.id)}</span>
      <span class="atlas-owner">${z.owner ? fname(z.owner) : 'Sahipsiz'}</span>
      ${locked ? '<span class="atlas-lock" aria-label="Seçili kademe kilitli">'+svg('lock')+'</span>' : ''}
    </button>`;
  };
  return `<section class="atlas">
    <div class="atlas-bar">
      <button data-a="${cur().back || 'closeWin'}" aria-label="${cur().back ? 'Otağa dön' : 'Haritayı kapat'}">‹ <span>Geri</span></button>
      <button data-a="otag">${KINGDOM.court}</button>
      <strong>Diyar Haritası <small>(${M.zones.length} bölge)</small></strong>
      <span>${ri('akce')} ${fmt(S.akce)}</span>
      <span>${ri('energy')} ${energyNow().e}/${ENERGY.max}</span>
    </div>
    <div class="atlas-map">${DIYAR_IMG ? mapImg(M.zones) : mapSvg(M.zones)}</div>
    <aside class="atlas-side">
      <button class="atlas-info" data-a="atlasReport"><b>Haftanın bölge hâkimiyeti</b>
        <span>${fname(S.faction)} · ${own}/${M.zones.length} · ${left(M.endsAt - now())}</span><i aria-hidden="true">i</i></button>
      <div class="atlas-zones">${M.zones.map(zone).join('')}</div>
      <button class="atlas-weather-open" data-a="worldInfo">Diyarın hâlini aç</button>
    </aside>
  </section>`;
}
// Puanlar ve haftalık hesap özeti aynı realm.map yanıtından gelir.
ACT.atlasReport = () => {
  const M = cur()?.data?.map;
  if (!M?.zones) return;
  const entry = z => {
    const lead = z.score.ocak === z.score.sancak ? null : z.score.ocak > z.score.sancak ? 'ocak' : 'sancak';
    const total = z.score.ocak + z.score.sancak;
    const share = total ? (100 * z.score.ocak / total) : 50;
    return `<article>
      <b>${esc(z.name)}</b>
      <span>${z.owner ? fname(z.owner) : 'Sahipsiz'} · ${zoneBonusText(z.id)}${z.owner === S.faction ? ' · <b>sende etkin</b>' : ''}</span>
      <div class="atlas-balance"><span>${fname('ocak')} ${fmt(z.score.ocak)}</span><i style="--share:${share}%"></i><span>${fname('sancak')} ${fmt(z.score.sancak)}</span></div>
      <small>${lead ? `Gelecek hafta: <b style="color:${fcol(lead)}">${fname(lead)}</b>` : 'Eşit: bölge sahibinde kalır'}${zAsh(z.id) ? ' · <span>Küllü · henüz açmadın</span>' : ''}</small>
    </article>`;
  };
  showModal(`<h2>Haftanın bölge hâkimiyeti</h2><div class="in atlas-report">
    <div>${M.zones.map(entry).join('')}</div>
    <p>Hafta ${left(M.endsAt - now())} sonra biter.</p>
    <p>Bu haftaki zaferin: <b>${fmt(M.mine.wins)}</b>${M.mine.active ? ' · ırkının etkin oyuncularından sayılıyorsun' : ` · ${TERR.activeWins} zaferde etkin oyuncu sayılırsın`}. Etkin oyuncu: <span style="color:${FACTIONS.ocak.color}"><b>${fmt(M.act.ocak)}</b> ${FACTIONS.ocak.name}</span> · <span style="color:${FACTIONS.sancak.color}"><b>${fmt(M.act.sancak)}</b> ${FACTIONS.sancak.name}</span>.</p>
    <div class="hint"><b>Bölge puanı</b> = 1000 × ırkın o bölgedeki zafer puanı ÷ ırkın etkin oyuncu sayısı (en az ${TERR.minPop}). Yaratık aşaması ${TERR.pts.mob}, kapı ${TERR.pts.gate}, günlük boss ${TERR.pts.boss} puandır. Böylece kalabalık ırk sırf kalabalık olduğu için kazanmaz: kişi başına daha çok zafer kazanan alır.
      Puanı yüksek olan ırk gelecek hafta bölgeye hâkim olur ve orada <b>+%${TERR.bonusPct}</b> akçe ya da eşya düşürür. Eşitlikte bölge sahibinde kalır.</div></div>`, 'atlas-score');

}

// ---------- Öbür ekranlara eklenen satırlar ----------
// Kapı → Bölgeler: seçili bölgenin sahibi ve bonusu (oyuncu kaydındaki haftalık özetten; ayrıca sorgu gerekmez)
hooks.zoneInfo = z => {
  const t = now(), own = zoneOwnerFor(S, z, t), mine = own === S.faction;
  return `<button class="zinfo ${mine ? 'mine' : ''}" data-a="diyarMap" style="--fc:${fcol(own)}"><i></i><span>Bu hafta hâkim: <b>${own ? fname(own) : 'kimse'}</b> · ${zoneBonusText(z)}${mine ? ' <em>sende etkin</em>' : own ? ' (hâkim ırka)' : ''}</span><u>Harita ›</u></button>`;
};
// Savaş sonucu: bu savaşta hâkimiyet bonusu uygulandıysa (sunucunun sonucundaki "zone" alanı)
hooks.resultLine = r => (r.zone ? `Bölge hâkimiyeti: <b class="up">${r.zone === 'akce' ? 'akçe' : 'eşya düşme oranı'} +%${TERR.bonusPct}</b>` : '');
// Irk Üstünlüğü (Sıralama ve Taş Yemini): bölgelerin sahipleri
hooks.race = D => (D?.terr ? `<div class="zstrip"><b>Bölge hâkimiyeti</b>${D.terr.map(z => `<span class="zc" style="--fc:${fcol(z.owner)}">${ri('zone' + z.id)}${esc(z.name)}<em>${z.owner ? fname(z.owner) : 'sahipsiz'}</em></span>`).join('')}<button class="btn sm" data-a="diyarMap">Harita</button></div>` : '');
// Taş Yemini → Başbuğ: iki ırkın bu haftaki önderleri
hooks.rulers = D => {
  const one = f => { const r = D.rulers?.[f], F = FACTIONS[f];
    if (p23On()) return `<div class="rcol" style="--fc:${F.color}"><h3>${F.name}</h3>${r ? `${tahtHtml(f, `<button class="oface" data-a="pcard" data-id="${esc(r.id)}">${faceImg({ ...r, title: 'ruler' }, 'lg')}</button>`)}<b>${esc(r.name)}</b>${titleChip('ruler')}<small>Sv. ${r.lvl} · ${fmt(r.votes)}/${fmt(r.total)} oy</small>` : `${tahtHtml(f)}<b>Taht boş</b><small>pazartesi 00:00'da seçilen oturur</small>`}</div>`;
    return `<div class="rcol" style="--fc:${F.color}"><h3>${F.name}</h3>${r ? `<button class="oface" data-a="pcard" data-id="${esc(r.id)}">${faceImg({ ...r, title: 'ruler' }, 'lg')}</button><b>${esc(r.name)}</b>${titleChip('ruler')}<small>Sv. ${r.lvl} · ${fmt(r.votes)}/${fmt(r.total)} oy</small>` : `<div class="rempty">${svg('crown')}</div><b>Taht boş</b><small>Geçen hafta kimse seçilmedi</small>`}</div>`; };
  return `<div class="rtwo">${one('ocak')}${one('sancak')}</div>
    <p class="mut">Her ırk, haftada bir ${KINGDOM.title}ını seçer. ${KINGDOM.title} ırkın hazinesinden ulufe dağıtır, ferman yazar ve unvanıyla çerçevesini bir hafta taşır.</p>
    <div class="mbtns"><button class="btn red" data-a="otag">${KINGDOM.court}'a git</button><button class="btn" data-a="diyarMap">Diyar Haritası</button></div>`;
};
// Irk sohbetinin sabit çubuğu (ui-social.js çağırır): son ulufe ya da ferman
hooks.chatPin = pin => {
  if (!pin) return `<button class="chpin none" data-a="otag" data-tab="treasury"><i>${SCROLL}</i><span>Henüz ferman ya da ulufe yok. ${KINGDOM.court}’da neler oluyor, bak.</span></button>`;
  const who = pin.by ? `${KINGDOM.title} ${esc(pin.by)}` : KINGDOM.title;
  return `<button class="chpin" data-a="otag" data-tab="${pin.k === 'grant' ? 'treasury' : 'ruler'}"><i>${pin.k === 'grant' ? svg('akce') : SCROLL}</i><span><b>${pin.k === 'grant' ? `${GRANT.name}:` : `${who}:`}</b> ${pin.k === 'grant' ? esc(pin.text) : `<span translate="no">${esc(pin.text)}</span>`}</span><time>${ago(pin.at)}</time></button>`;
};
// Bildirim merkezinin açtığı ekranlar (ui-kalicilik.js: GO)
hooks.go = { otag: () => ACT.otag(), irk: () => ACT.chatOpen({ tab: 'f' }), map: () => ACT.diyarMap() };

// Test sunucusu: profil penceresine "Başbuğ yap" düğmesi (dev.ruler)
if (typeof MutationObserver !== 'undefined') new MutationObserver(() => {
  const box = DEV && document.querySelector('#modal [data-a="devUnlock"]')?.parentElement;
  if (box && !box.querySelector('[data-a="devRuler"]')) box.insertAdjacentHTML('beforeend', `<button class="btn sm" data-a="devRuler">${KINGDOM.title} yap</button>`);
}).observe(document.getElementById('modal'), { childList: true });
ACT.devRuler = async () => { if (await run('dev.ruler')) { OT.amRuler = true; closeModal(); toast(`Irkının ${KINGDOM.title}ı oldun; hazineye deneme akçesi kondu.`); } };
void win;
