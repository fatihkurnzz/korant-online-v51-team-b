import { partyPower } from '../shared/hero.js';
// Klan Karargâhı: klansız oyuncunun ekranı (klan arama, davetler, kurma) ve klan evi
// (Genel, Üyeler, Görevler, Dükkân, Sancak, Oba Avı). Kural hesaplamaz: tablolar shared/clan.js'ten okunur,
// her işlem sunucuya sorulur (clan.*), ekrandaki sayılar clan.view yanıtından ve oyuncu kaydından gelir.
import { validName } from '../shared/state.js';
import { S, now } from './api.js';
import { world } from './world.js';
import { ACT, $, hud, win, modal, esc, fmt, toast, run, showModal, closeModal, confirmBox, openWin, redraw, reload, cur, mobImg, lootToast, lootChip, lootKind, locked, lockNote, loading, resTile, achTag, tName, clockText } from './ui-core.js';
import { ilvTag } from './esya-parts.js';
import { CLAN, FACTIONS, dayKey, UNLOCK } from '../shared/content.js';
import { CLAN_LEVELS, CLAN_MAX_LEVEL, CLAN_DONATE, CLAN_XP, NISAN, RANKS, RANK_KEYS, PERMS, can, SUCCESSION_DAYS, CLAN_QUESTS, CLAN_SHOP, HUNT_DIFF, HUNT_CHESTS, huntRankReward, donateCap,
  BANNER_PAIRS, CAPE_COLORS, EMBLEMS, EMBLEM_KEYS, CAPE_STEPS, capeStep, capeOf, HQ_FAC, HQ_KEYS, HQ_MAX, hqLvl, hqCost, hqTime } from '../shared/clan.js';
import { ri } from './icons.js';
import { SAFE_PLUS } from '../shared/items.js';
import { clanIntro, bannerSvg, emblemSvg, capeSvg, regaliaSvg } from './banner.js';
import { icmArma } from './ic-mekan.js';
import { hisarTab, HISAR_BAN } from './ui-hisar.js';

const K = { tab: 'genel', draft: null, draftOf: null };
// P25-c: sol menüde düz vektör yerine kabartmalı altın ikon (p25-c-png.js; CSS değişkeni --p25c-ic_<ad>)
const ic = k => `<span class="tico p25c-ic" data-ic="${k}" aria-hidden="true"></span>`;
const TABS = [
  { id: 'hq', label: 'Karargâh', small: 'Ortak üs', icon: 'gate', pre: ic('hq') },
  { id: 'genel', label: 'Genel', small: 'Seviye, bağış', icon: 'clan', pre: ic('genel') }, { id: 'uyeler', label: 'Üyeler', small: 'Rütbeler', icon: 'party', pre: ic('uyeler') },
  { id: 'hazine', label: 'Hazine', small: 'Kasa, bağış', icon: 'chest', pre: ic('hazine') },
  { id: 'gorev', label: 'Görevler', small: 'Ortak hedefler', icon: 'quest', pre: ic('gorev') }, { id: 'dukkan', label: 'Dükkân', small: NISAN.name, icon: 'market', pre: ic('dukkan') },
  { id: 'sancak', label: 'Sancak', small: 'Renk, amblem, pelerin', icon: 'star', pre: ic('sancak') }, { id: 'av', label: 'Oba Avı', small: 'Tepegöz', icon: 'skull', pre: ic('av') },
  { id: 'hisar', label: 'Hisar', small: 'Kuşatma, ittifak', icon: 'siege', pre: ic('hisar') },
];
const TOP_TABS = ['hq', 'genel', 'uyeler', 'hazine', 'gorev', 'dukkan', 'av'];
let P25C = null;
/** P25-c görsel paketini (kabartmalı ikonlar, sandık, hazine görseli, klan NPC portreleri) bir kez tembel yükler;
 *  her anahtar `:root` üzerinde `--p25c-<anahtar>` CSS değişkeni olur (css/p25-c.css kullanır). Promise<boolean> döner. */
export function p25cLoad() {
  if (!P25C) P25C = import('./p25-c-png.js').then(m => {
    const st = document.getElementById('p25c-img') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'p25c-img' }));
    st.textContent = `:root{${Object.entries(m.default).map(([k, v]) => `--p25c-${k}:url(data:image/webp;base64,${v})`).join(';')}}`;
    return true;
  }).catch(() => false);
  return P25C;
}
const rankChip = r => `<span class="chip kl-rk ${r}">${RANKS[r].name}</span>`;
const rankByOrder = n => RANKS[RANK_KEYS.find(k => RANKS[k].order === n) || 'uye'].name;
const minRank = perm => rankByOrder(PERMS[perm].min);
const ago = t => { const d = dayKey(now()) - dayKey(t); return d <= 0 ? 'bugün' : d === 1 ? 'dün' : `${d} gün önce`; };
const when = t => { const ms = now() - t; return ms < 3600000 ? `${Math.max(1, Math.floor(ms / 60000))} dk önce` : ms < 86400000 ? `${Math.floor(ms / 3600000)} sa önce` : ago(t); };
const mark = () => { K.open = true; win.classList.add('klan'); }; // sekme şeridi altı sekmeyle kısa ekrana sığsın (klan.css)

// ---------- Giriş: klan varsa ev, yoksa arama ekranı ----------
ACT.clan = d => {
  if (d?.tab) K.tab = d.tab;
  if (S.clan) K.fromHq = false;
  if (locked('clan')) return openWin({ title: 'Klan Karargâhı', render: () => `
    <section class="clan-preview" data-side="${S.faction === 'ocak' ? 'ocak' : 'sancak'}">
      <div class="clan-entry">
        <i class="clan-standard" aria-hidden="true"></i>
        <h3>${FACTIONS[S.faction].name}</h3>
        <div class="clan-lock">${ri('lock')} ${lockNote('clan')}</div>
        <div class="clan-level"><b>${S.lvl}</b>
          <progress value="${S.lvl}" max="${UNLOCK.clan}" aria-label="${lockNote('clan')}"></progress>
          <b>${UNLOCK.clan}</b>
        </div>
      </div>
    </section>` });
  if (!S.clan) return openWin({
    title: 'Klan Bul ve Kur', scr: 'klanara', tab: 'find', queries: new Map(), load: loadLobby, render: lobby,
    tabs: lobbyTabs(), tabsFn: () => lobbyTabs(cur().data)
  });
  p25cLoad();
  // 19 Kas: sekme şeridinde yalnız yedi ana sekme, pencerenin üstünde (top). Sancak ve Hisar klan toprağındaki binalarından açılır;
  // onlardan biri açıksa şeritte geçici olarak görünür.
  const tabs = TABS.filter(t => TOP_TABS.includes(t.id) || t.id === K.tab);
  const cfg = { title: 'Klan Karargâhı', fitInterior: true, tab: K.tab, tabs, top: true, load: loadHome, render: home, onTab: t => { K.tab = t; } };
  openWin(cfg);
  // Oba Avı sekmesi açıkken toplam hasar, sandık kademeleri ve sıralama kendiliğinden yenilenir (canlı av)
  clearInterval(K.timer);
  K.timer = setInterval(() => { if (cur() !== cfg) return clearInterval(K.timer); if (cfg.tab === 'av' && modal.hidden && !document.hidden) reload(); }, 12000);
};
// Ana üsteki Klan Karargâhı binası: klan varsa ortak üs ekranı, yoksa klan arama (ui-hub.js BUILDINGS: act 'clanhq')
ACT.clanhq = () => { if (S.clan && !locked('clan')) return ACT.goKlan(); K.fromHq = !S.clan; ACT.clan({ tab: 'hq' }); }; // VAHRAN: klanı olan ayrı klan haritasına gider
async function loadLobby() {
  const r = await run('clan.search');
  if (S.clan) { setTimeout(() => ACT.clan(), 0); return null; } // bekleyen başvuru onaylanmış
  await p25cLoad(); // B3 t4: kilitli tesis önizlemesi aynı tesis görsellerini kullanır
  return r;
}
async function loadHome(tab) {
  const r = await run('clan.view');
  if (r && !r.gone) await p25cLoad(); // P25-c paketi (P29: karargâh/hisar üst görseli düz dosya, beklenmez)
  if (r && !r.gone && tab === 'hisar') r.hs = await run('hisar.view'); // Hisar sekmesi: kuşatma, vergi, ittifak, yardım (ui-hisar.js)
  if (r?.gone) toast('Artık bu klanın üyesi değilsin.');
  if (!r || r.gone) { if (!S.clan) setTimeout(() => ACT.clan(), 0); return null; }
  return r;
}

// ---------- Klansız: davetler, klan kurma, taraftaki klanlar ----------
// Klan listesi sunucunun aynı halk için döndürdüğü sonuçlarla sınırlıdır.
const searchKey = text => text.trim().normalize('NFC').toLocaleLowerCase('tr');
document.addEventListener('input', e => {
  const input = e.target;
  if (input.closest?.('.kl-notes')) {
    updateNoticeForm(input.closest('.diyar-notice'));
    return;
  }
  if (!input.closest?.('.guild-desk')) return;
  if (input.id === 'cname') {
    cur().clanName = input.value;
    input.closest('.guild-sign').querySelector('button').disabled = S.akce < CLAN.cost || !validName(input.value);
    return;
  }
  if (input.id !== 'guildQuery') return;
  const desk = cur();
  desk.queries.set(desk.tab, input.value);
  const q = searchKey(input.value);
  const list = input.closest('.guild-search');
  let count = 0;
  for (const entry of list.querySelectorAll('[data-guild]')) {
    entry.hidden = !searchKey(entry.dataset.guild).includes(q);
    if (!entry.hidden) count++;
  }
  list.querySelector('.guild-none').hidden = !!count;
  list.querySelector('output').textContent = fmt(count) + ' sonuç';
  list.querySelector('[data-a="guildClear"]').hidden = !input.value;
  list.querySelector('.guild-list').scrollTop = 0;
  const invitations = list.querySelector('.guild-invites');
  if (invitations) invitations.hidden = !invitations.querySelector('[data-guild]:not([hidden])');
});
ACT.guildClear = () => {
  const input = $('#page .guild-search #guildQuery');
  if (!input) return;
  input.value = '';
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const lobbyTabs = data => [
  { id: 'find', label: 'Klan bul' }, { id: 'make', label: 'Klan kur' },
  { id: 'apply', label: 'Başvurularım', dot: !!data?.invites?.length }
];
function lobby(tab) {
  K.open = true;
  const D = cur().data;
  if (!D) return loading;
  const query = cur().queries.get(tab) || '', key = searchKey(query);
  const matches = c => searchKey(c.name).includes(key);
  const row = (c, btn, note = '') => `<div class="guild-row"${matches(c) ? '' : ' hidden'} data-guild="${esc(c.name)}"><button type="button" class="guild-profile grow" data-a="clanPage" data-id="${esc(c.id)}" title="Klanı incele">${bannerSvg(c.banner, 'md')}<span><b>${esc(c.name)} ›</b> <span class="chip">Sv. ${c.lvl}</span><br><span class="mut">${c.members}/${c.max} üye · ${c.open ? 'herkese açık' : 'başvuruyla'}${c.minPower ? ` · en az ${fmt(c.minPower)} güç` : ''}${note}</span></span></button>${btn}</div>`;
  const power = partyPower(S);
  const join = c => c.members >= c.max ? '<button class="btn sm" disabled>Dolu</button>'
    : !c.applied && power < c.minPower && !D.invites.some(inv => inv.id === c.id)
      ? `<button class="btn sm" data-a="clanPage" data-id="${esc(c.id)}">İncele</button>`
    : c.open ? `<button class="btn sm green" data-a="clanJoin" data-id="${esc(c.id)}">Katıl</button>`
    : c.applied ? `<button class="btn sm" data-a="clanUnapply" data-id="${esc(c.id)}">Başvuruyu geri çek</button>`
    : `<button class="btn sm" data-a="clanApply" data-id="${esc(c.id)}">Başvur</button>`;
  const list = tab === 'apply' ? D.clans.filter(c => c.applied) : D.clans;
  const explanation = tab === 'make' ? `${K.fromHq ? hqJoin() : ''}<div class="hint">Klan, aynı taraftan oyuncuların birliğidir: birlikte <b>Oba Avı</b>'na çıkar, klan görevlerini tamamlar, bağışla klanı büyütür. Klan seviyesi üye sınırını ve <b>pelerininin boyunu</b> belirler: klana girince karakterin klanın pelerinini kuşanır.</div><div class="guild-sites">${HQ_KEYS.map(id =>
    `<div title="${esc(HQ_FAC[id].desc)}"><i style="--facility:var(--p25c-${FAC_IMG[id] || 'ic_hq'})" aria-hidden="true">${ri('lock')}</i>
    <b>${esc(HQ_FAC[id].name)}</b><small>${esc(HQ_FAC[id].desc)}</small></div>`).join('')}</div>` : '';
  const invitations = D.invites.length ? `<h3>Davetler</h3>${D.invites.map(c => row(c, `<button class="btn sm green" data-a="clanJoin" data-id="${esc(c.id)}" ${c.members < c.max ? '' : 'disabled'}>Katıl</button><button class="btn sm" data-a="clanDecline" data-id="${esc(c.id)}">Reddet</button>`, ` · davet eden: ${esc(c.by)}`)).join('')}` : '';
  const count = list.filter(matches).length + (tab === 'apply' ? D.invites.filter(matches).length : 0);
  const search = `<div class="guild-search">
    <div class="guild-filter">
    <input id="guildQuery" value="${esc(query)}" aria-label="Klan ara" type="search" placeholder="Klan ara…" autocomplete="off">
    <output for="guildQuery" aria-live="polite">${fmt(count)} sonuç</output>
    <button type="button" data-a="guildClear" aria-label="Aramayı temizle" ${query ? '' : 'hidden'}>Temizle</button>
    </div>
    <div class="guild-list">
      ${tab === 'apply' && invitations ? `<div class="guild-invites"${D.invites.some(matches) ? '' : ' hidden'}>${invitations}</div>` : ''}
      ${list.map(c => row(c, join(c))).join('')}
      <p class="guild-none" role="status" ${count ? 'hidden' : ''}>${tab === 'apply' ? 'Eşleşen başvurun veya davetin yok.' : 'Bu adla eşleşen klan yok.'}</p>
    </div></div>`;
  return `<section class="social-room guild-desk">
    ${tab === 'make' ? `<div class="guild-guide">${explanation}</div>` : search}
    <div class="guild-sign">
      <b>Klan kur · ${fmt(CLAN.cost)} Akçe</b>
      <input type="text" id="cname" maxlength="16" aria-label="Klan adı" placeholder="Klan adı (3–16 karakter)" autocomplete="off" data-enter="clanCreate" value="${esc(cur().clanName || '')}">
      <i class="clan-standard" aria-hidden="true"></i>
      <span>${FACTIONS[S.faction].name} · ${S.akce < CLAN.cost ? `${fmt(CLAN.cost - S.akce)} akçe eksik` : `${fmt(S.akce)} akçe`}</span>
      <button data-a="clanCreate" ${S.akce < CLAN.cost || !validName(cur().clanName) ? 'disabled' : ''}>Klan kur</button>
    </div>
  </section>`;
}
ACT.clanCreate = () => {
  const field = $('#cname'), desk = cur();
  if (!field || !modal.hidden || desk?.scr !== 'klanara' || desk.creating) return;
  const name = field.value.trim();
  if (!validName(name)) return toast('Klan adı 3–16 karakter olmalı ve harf ya da rakamla başlamalı.');
  if (S.akce < CLAN.cost) return toast(`Klan kurmak için ${fmt(CLAN.cost - S.akce)} akçe eksik.`);
  field.blur();
  confirmBox('Klan kur', `<b>${esc(name)}</b> klanını kurmak için ${fmt(CLAN.cost)} akçe harcayacaksın.<br>Kalan bakiyen <b>${fmt(S.akce - CLAN.cost)} akçe</b> olacak.`, async () => {
    if (cur() !== desk || desk.creating) return;
    desk.creating = true;
    try {
      if (await run('clan.create', { name })) {
        toast('Klan kuruldu. Reis sensin.');
        if (cur() === desk) ACT.clan({ tab: 'genel' });
      }
    } finally { desk.creating = false; }
  }, 'Klan kur');
};
ACT.clanJoin = async d => { if (await run('clan.join', { id: d.id })) { toast(`${S.clanName} klanına katıldın.`); ACT.clan({ tab: 'genel' }); } else reload(); };
ACT.clanApply = async d => { const r = await run('clan.apply', { id: d.id }); if (r) { toast(r.joined ? 'Başvurun onaylanmış.' : 'Başvurun gönderildi.'); S.clan ? ACT.clan() : reload(); } };
ACT.clanUnapply = async d => { if (await run('clan.unapply', { id: d.id })) reload(); };
ACT.clanDecline = async d => { if (await run('clan.decline', { id: d.id })) reload(); };

// ---------- Klan evi ----------
function home(tab) {
  mark();
  const D = cur().data;
  if (!D) return loading;
  icmArma(D.clan?.banner ? emblemSvg(D.clan.banner.s) : ''); // P30: karargâh sahnesindeki boş sancaklara klan arması
  const ledger = ['uyeler', 'hazine', 'genel'].includes(tab);
  const pane = (key, html) => `<section class="clan-pane" data-view="${key}">${html}</section>`;
  const body = tab === 'gorev' ? pane(tab, quests(D)) : tab === 'dukkan' ? pane(tab, shop(D))
    : pane(tab, tab === 'sancak' ? bannerTab(D) : tab === 'hisar' ? hisarTab(D) : tab === 'hq' ? hq(D) : tab === 'av' ? huntTab(D) : tab === 'uyeler' ? members(D) : tab === 'hazine' ? treasury(D) : general(D));
  return `<div class="clan-desk" data-current="${tab}">${ledger ? clanSeal(D) : tab === 'av' ? `<div class="clan-quarry" aria-hidden="true">${mobImg('tepegoz', true, '')}</div>` : ''}${body}</div>`;
}
const myCape = D => ({ c: D.clan.banner.c, a: D.clan.banner.a, s: D.clan.banner.s, l: capeStep(D.clan.lvl) });
// Bir seviyenin getirdikleri (tablolardan)
function perksOf(l) {
  const L = CLAN_LEVELS[l - 1], out = [`${L.cap} üye`];
  if (L.huntAkce) out.push(`Oba Avı akçesi +%${L.huntAkce}`);
  for (const it of CLAN_SHOP) if (it.lvl === l) out.push(`Dükkân: ${it.name}`);
  HUNT_DIFF.forEach((h, i) => { if (i && h.lvl === l) out.push(h.name); });
  for (const s of CAPE_STEPS) if (s.lvl === l) out.push(s.name);
  return out;
}
const LOG = {
  create: l => `<b>${esc(l.a)}</b> klanı kurdu`, join: l => `<b>${esc(l.a)}</b> klana katıldı${l.b ? ` (onaylayan: ${esc(l.b)})` : ''}`, leave: l => `<b>${esc(l.a)}</b> klandan ayrıldı`,
  kick: l => `<b>${esc(l.b)}</b>, ${esc(l.a)} adlı üyeyi klandan çıkardı`, rank: l => `<b>${esc(l.b)}</b>, ${esc(l.a)} adlı üyeye ${rankByOrder(l.n)} rütbesi verdi`,
  reis: l => `<b>${esc(l.b)}</b> reisliği ${esc(l.a)} adlı üyeye devretti`, succ: l => l.b ? `Reislik ${esc(l.b)} adlı üyeden <b>${esc(l.a)}</b> adlı üyeye geçti` : `<b>${esc(l.a)}</b> yeni reis oldu`,
  lvl: l => `Klan <b>${l.n}. seviyeye</b> yükseldi`, don: l => `<b>${esc(l.a)}</b> ${fmt(l.n)} akçe bağışladı`, chest: l => `Oba Avı: <b>${l.n}. sandık</b> açıldı${l.a ? ` (son vuruş: ${esc(l.a)})` : ''}`,
  hunt: l => `<b>${esc(l.a)}</b> ${HUNT_DIFF[l.n]?.name || 'avı'} başlattı`, quest: l => `Klan görevi tamamlandı: <b>${esc(l.a)}</b>`, banner: l => `<b>${esc(l.a)}</b> sancağı değiştirdi`,
  tax: l => `Hisar vergisinden klan hazinesine <b>${fmt(l.n)} akçe</b> geçti`,
  fac: l => `<b>${esc(l.a)}</b> ${l.n}. seviyeye yükseldi`, facs: l => `<b>${esc(l.b)}</b>, <b>${esc(l.a)}</b> tesisini ${l.n}. seviyeye yükseltmeye başladı`,
};
function clanSeal(D) {
  const C = D.clan, max = C.lvl >= CLAN_MAX_LEVEL;
  const power = C.members.reduce((a, m) => a + m.power, 0);
  const stat = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  return `<aside class="kl-head" aria-label="Klan bilgisi">
      <div class="kl-arms">${bannerSvg(C.banner, 'lg')}</div>
      <h3 class="kl-name" translate="no">${esc(C.name)}</h3>
      <div class="kl-titles"><span>Seviye ${C.lvl}</span>${rankChip(D.me.rank)}</div>
      <progress class="kl-xp" aria-label="Klan seviyesi" max="${max ? 1 : C.need}" value="${max ? 1 : C.xp}"></progress>
      <dl class="kl-stats">
        ${stat('Klan deneyimi', max ? fmt(C.xp) : `${fmt(C.xp)} / ${fmt(C.need)}`)}
        ${stat('Üye', `${C.members.length} / ${C.cap}`)}
        ${stat('Klan gücü', fmt(power))}
        ${stat(NISAN.name, fmt(S.nisan || 0))}
        ${stat('Akçen', fmt(S.akce))}
      </dl>
      <p class="mut">${max ? 'En yüksek seviye' : `${C.lvl + 1}. seviye · ${perksOf(C.lvl + 1).join(', ')}`}</p>
    </aside>`;
}
function donationPanel(C) {
  const don = S.daily.cdon || 0, cap = donateCap(S.lvl);
  return `<section class="kl-gift" aria-label="Klan kasasına bağış">
    <div class="kl-balance"><div><h3>Klan kasası</h3><strong>${fmt(C.hq.tre)} Akçe</strong></div>
      <div><span>Günlük bağışın</span><b>${fmt(don)} / ${fmt(cap)}</b>
        <progress value="${don}" max="${cap}" aria-label="Bugünkü bağışın"></progress></div></div>
    <h3 class="kl-register">Akçe bağışla</h3><div class="kl-don">${donBtns(cap - don)}</div>
    <small>Her ${CLAN_XP.donatePer} akçe 1 klan deneyimi, her ${NISAN.donatePer} akçe 1 ${NISAN.name} kazandırır.</small>
  </section>`;
}
function general(D) {
  const C = D.clan;
  return `${donationPanel(C)}
    <div class="row kl-announcement"><div class="grow"><b>Klan içi duyuru</b><br><span class="kl-txt ${C.notice ? '' : 'mut'}"${C.notice ? ' translate="no"' : ''}>${C.notice ? esc(C.notice) : 'Duyuru yok.'}</span><br><b>Tanıtım</b> <span class="mut">(herkese açık · en az güç: ${fmt(C.minPower || 0)})</span><br><span class="kl-txt ${C.promo ? '' : 'mut'}"${C.promo ? ' translate="no"' : ''}>${C.promo ? esc(clanIntro(C)) : 'Tanıtım yok.'}</span></div>${can(D.me.rank, 'notice') ? '<button class="btn sm" data-a="klNotice">Düzenle</button>' : ''}</div>
    <h3>Bağış sıralaması <span class="mut">· yalnızca klan içinde görünür</span></h3><div class="board kl-mem">${[...C.members].filter(m => m.don > 0).sort((a, b) => b.don - a.don).slice(0, 10).map((m, i) => `<div class="${m.me ? 'me' : ''}"><span>${i + 1}.</span><b>${esc(m.name)}</b><span>${ri('akce')}${fmt(m.don)}</span></div>`).join('') || '<p class="mut">Henüz bağış yok.</p>'}</div>
    <h3>Seviye ayrıcalıkları</h3><div class="board kl-lvls">${CLAN_LEVELS.map((_, i) => `<div class="${i + 1 === C.lvl ? 'me' : i + 1 < C.lvl ? 'kl-past' : ''}"><span>Sv. ${i + 1}</span><b>${perksOf(i + 1).join(' · ')}</b></div>`).join('')}</div>
    <h3>Klan günlüğü</h3><div class="board kl-log">${C.log.map(l => `<div><b>${(LOG[l.t] || (() => ''))(l)}</b><span>${when(l.at)}</span></div>`).join('') || '<p class="mut">Henüz kayıt yok.</p>'}</div>`;
}
ACT.klHq = () => ACT.clan({ tab: 'hq' });
ACT.klDonate = async d => {
  const r = await run('clan.donate', { n: +d.n }); if (!r) return;
  toast(`+${fmt(r.xp)} klan deneyimi, +${fmt(r.nisan)} ${NISAN.name}${r.up ? ` · Klan ${r.lvl}. seviyeye yükseldi!` : ''}`); reload();
};
function updateNoticeForm(box) {
  let valid = box.querySelector('#klmin').validity.valid;
  for (const field of box.querySelectorAll('textarea')) {
    const lines = field.value.split('\n').filter(line => line.trim()).length;
    const overflow = lines > 6;
    const count = field.closest('label').querySelector('.note-count');
    count.textContent = overflow ? 'En fazla 6 satır' : `${field.value.length} / ${field.maxLength}`;
    field.setAttribute('aria-invalid', String(overflow));
    valid = valid && !overflow;
  }
  box.querySelector('[data-a=klNoticeSave]').disabled = !valid;
}
ACT.klNotice = () => {
  const C = cur().data?.clan; if (!C) return;
  const editor = (id, title, hint, value) => `<label><b>${title}<span class="note-count"></span></b>
    <small>${hint} · 6 satır</small><textarea id="${id}" maxlength="400" rows="6" placeholder="${title}">${esc(value || '')}</textarea></label>`;
  showModal(`<h2>Duyuru ve tanıtım</h2><div class="in kl-notes">
    ${editor('klnote', 'Klan içi duyuru', 'Yalnızca üyeler', C.notice)}
    ${editor('klpromo', 'Tanıtım', 'Herkese açık', C.promo)}
    <label class="kl-minp"><b>Başvuru için en düşük güç</b><input type="number" id="klmin" min="0" max="99999999" value="${C.minPower || 0}" inputmode="numeric"></label>
    </div><div class="mbtns"><button class="btn" data-a="closeModal">Vazgeç</button><button class="btn" data-a="klNoticeSave">Kaydet</button></div>`, 'kl-wide diyar-dialog diyar-notice');
  updateNoticeForm($('#klnote').closest('.diyar-notice'));
};
ACT.klNoticeSave = async () => { if (await run('clan.settings', { notice: $('#klnote').value, promo: $('#klpromo').value, minPower: Math.max(0, Math.floor(+$('#klmin').value || 0)) })) { closeModal(); reload(); } };

// ---------- Üyeler: başvurular, rütbeler, yönetim ----------
function members(D) {
  const C = D.clan, me = D.me.rank, mine = RANKS[me].order;
  const list = [...C.members].sort((a, b) => RANKS[b.rank].order - RANKS[a.rank].order || b.power - a.power);
  const manage = m => !m.me && RANKS[m.rank].order < mine && (can(me, 'kick') || can(me, 'rank'));
  const actions = list.some(m => m.me || manage(m));
  return `${C.apps.length ? `<h3>Başvurular <span class="mut">· ${C.apps.length}</span></h3>${C.apps.map(a => `<div class="row">${clanIcon('member')}<div class="grow"><b>${esc(a.name)}</b><br><span class="mut">Sv. ${a.lvl} · güç ${fmt(a.power)}</span></div><button class="btn sm green" data-a="klAccept" data-id="${esc(a.id)}">Onayla</button><button class="btn sm" data-a="klReject" data-id="${esc(a.id)}">Reddet</button></div>`).join('')}` : ''}
    <h3 class="kl-register">Üye listesi ve bağış</h3>
    <div class="kl-roster" role="table" aria-label="Üyeler ve toplam bağışları">
      <div role="row" class="kl-columns"><span role="columnheader">Rütbe</span><span role="columnheader">Üye adı</span><span role="columnheader">Akçe bağışı</span>${actions ? '<span role="columnheader">İşlem</span>' : ''}</div>
      ${list.map(m => `<div role="row" class="kl-person${m.me ? ' me' : ''}">
        <span role="cell">${rankChip(m.rank)}</span>
        <div role="cell">${m.bot && !String(m.id).startsWith('bot:') ? tName(m.name, m.ti, m.rk) : `<button class="kl-link" data-a="pcard" data-id="${esc(m.id)}">${tName(m.name, m.ti, m.rk)}</button>`}
          <small>Sv. ${m.lvl} · ${fmt(m.power)} güç</small></div>
        <div role="cell"><b>${fmt(m.don)}</b><small>Giriş · ${ago(m.seen)}</small></div>
        ${m.me ? '<div role="cell"><button class="btn sm" data-a="klSelf" aria-label="Klan üye kartım">Kartım</button></div>' : manage(m) ? `<div role="cell"><button class="btn sm" data-a="klMember" data-id="${esc(m.id)}" aria-label="${esc(m.name)} için yönetim">Yönet</button></div>` : actions ? '<div role="cell"></div>' : ''}
      </div>`).join('')}
    </div>
    <div class="row kl-open"><div class="grow"><b>Üye alımı:</b> ${C.open ? 'herkese açık (isteyen doğrudan katılır)' : 'başvuruyla (yetkili onaylar ya da davet eder)'}</div>${can(me, 'notice') ? `<button class="btn sm" data-a="klOpen" data-open="${C.open ? 0 : 1}">${C.open ? 'Başvuruya çevir' : 'Herkese aç'}</button>` : ''}</div>
    <p class="mut">Satırdaki akçe, üyenin bugüne dek yaptığı toplam bağıştır. Reis ${SUCCESSION_DAYS} gün hiç giriş yapmazsa reislik en yüksek rütbeli etkin üyeye kendiliğinden geçer.</p>
    <h3>Yetkiler</h3><div class="board kl-perm">${Object.entries(PERMS).map(([k, P]) => `<div class="${can(me, k) ? 'me' : ''}"><b>${P.name}</b><span>${minRank(k)}${P.min < 3 ? ' ve üstü' : ''}</span></div>`).join('')}</div>
    <p class="mut">Çıkarma ve rütbe verme yalnızca kendinden düşük rütbedeki üyelere uygulanır. En çok ${RANKS.yardimci.max} ${RANKS.yardimci.name}, ${RANKS.kidemli.max} ${RANKS.kidemli.name} olabilir.</p>
    <div class="mbtns"><button class="btn sm tehlike" data-a="clanLeave">Klandan ayrıl</button></div>`;
}
ACT.klAccept = async d => { const r = await run('clan.accept', { id: d.id }); if (r) { toast(r.gone ? 'Bu oyuncu başka bir klana katılmış; başvuru silindi.' : 'Başvuru onaylandı.'); reload(); } };
ACT.klReject = async d => { if (await run('clan.reject', { id: d.id })) reload(); };
ACT.klOpen = async d => { if (await run('clan.settings', { open: d.open === '1' })) reload(); };
ACT.klSelf = () => {
  const member = cur().data?.clan?.members.find(m => m.me);
  if (member) ACT.klMember({ id: String(member.id) });
};
ACT.klMember = d => {
  const D = cur().data, m = D?.clan.members.find(x => String(x.id) === d.id); if (!m) return;
  const me = D.me.rank, manage = !m.me && RANKS[m.rank].order < RANKS[me].order;
  const opts = manage && can(me, 'rank') ? RANK_KEYS.filter(k => k !== 'reis' && k !== m.rank && RANKS[k].order < RANKS[me].order) : [];
  const C = D.clan;
  showModal(`<h2>Klan üye kartı ve duyuru</h2><div class="in kl-management">
    <section><h3>${tName(m.name, m.ti, m.rk)}</h3><p>${rankChip(m.rank)} Sv. ${m.lvl} · ${fmt(m.power)} güç${m.il ? ` · ${ilvTag(m.il)}` : ''}</p><p class="mut">Klana katılış: ${ago(m.joined)} · son giriş: ${ago(m.seen)} · toplam bağış: ${fmt(m.don)} akçe</p>
    ${manage ? `<div class="mbtns">${opts.map(k => `<button class="btn sm" data-a="klRank" data-id="${esc(m.id)}" data-rank="${k}">${RANKS[k].name} yap</button>`).join('')}
      ${can(me, 'kick') ? `<button class="btn sm red tehlike" data-a="klKick" data-id="${esc(m.id)}" data-name="${esc(m.name)}">Klandan çıkar</button>` : ''}
      ${can(me, 'transfer') && !m.bot ? `<button class="btn sm blue" data-a="klTransfer" data-id="${esc(m.id)}" data-name="${esc(m.name)}">Reisliği devret</button>` : ''}</div>` : ''}
    </section>
    <section><h3>Klan içi duyuru</h3>
      <p class="kl-txt"${C.notice ? ' translate="no"' : ''}>${C.notice ? esc(C.notice) : 'Duyuru yok.'}</p>
      <h3>Tanıtım</h3>
      <p class="kl-txt"${C.promo ? ' translate="no"' : ''}>${C.promo ? esc(clanIntro(C)) : 'Tanıtım yok.'}</p>
      <p class="mut">En düşük güç · ${fmt(C.minPower || 0)}</p>
      ${can(me, 'notice') ? '<div class="mbtns"><button class="btn" data-a="klNotice">Duyuruyu düzenle</button></div>' : ''}
    </section>
    </div>`, 'diyar-dialog diyar-member');
};
// Üye kimliği: gerçek oyuncu sayı, yapay üye metin olarak gönderilir (sunucu ikisini de doğrular)
const mid = id => (/^\d+$/.test(id) ? +id : id);
ACT.klRank = async d => { if (await run('clan.rank', { id: mid(d.id), rank: d.rank })) { closeModal(); reload(); } };
ACT.klKick = d => !d?.name ? undefined : confirmBox('Klandan çıkar', `${esc(d.name)} klandan çıkarılsın mı? Bugünkü av hasarı klanın toplamında kalır, sıralamadan düşer.`, async () => { if (await run('clan.kick', { id: mid(d.id) })) reload(); }, 'Çıkar');
ACT.klTransfer = d => !d?.name ? undefined : confirmBox('Reisliği devret', `Reislik ${esc(d.name)} adlı üyeye geçecek; sen ${RANKS.yardimci.name} olacaksın. Bu işlemi yalnızca yeni reis geri alabilir.`, async () => { if (await run('clan.transfer', { id: mid(d.id) })) reload(); }, 'Devret');
ACT.clanLeave = () => confirmBox('Klandan ayrıl', 'Pelerinin ve bugünkü Oba Avı sıralama ödülün gider; kazandığın Oba Nişanları sende kalır. Son üye ayrılırsa klan dağılır.', async () => { if (await run('clan.leave')) ACT.clan(); }, 'Ayrıl');

// ---------- Görevler: günlük ve haftalık ortak hedefler ----------
const clanArt = {
  don: 'ikon-akce', siege: 'icon_banner_sancak_savasi', wins: 'simge-savas',
  hunts: 'simge-baskin', dmg: 'icon_akin', member: 'simge-karakter', energy: 'ikon-enerji',
  stone0: 'icon_stone0_kaba_bilegi', stone1: 'icon_stone1', stone2: 'icon_stone2_usta_bilegi',
  charm: 'icon_charm_ugur_muskasi', seal: 'ui-icon-completed-seal'
};
const clanIcon = key => `<i class="clan-art" style="--guild-art:var(--a-${clanArt[key] || 'simge-klan'}_256)" aria-hidden="true"></i>`;
function quests(D) {
  const st = Object.fromEntries(D.quests.map(q => [q.id, q]));
  const row = Q => {
    const s = st[Q.id] || { have: 0 }, rew = [...(Q.give || []), { t: 'nisan', n: Q.nisan }];
    const btn = s.claimed ? '<span class="chip up">Alındı</span>' : `<button class="btn sm green" data-a="klQuest" data-id="${Q.id}" ${s.done && !D.me.fresh ? '' : 'disabled'}>Al</button>`;
    return `<div class="row ${s.claimed ? 'dim' : ''}">${clanIcon(Q.key)}<div class="grow"><b>${Q.name}</b> <span class="chip cnt">${fmt(s.have)}/${fmt(Q.need)}</span><br><span class="mut">Klanca ${fmt(Q.need)} ${Q.unit}</span>
      <div class="pbar" style="margin:3px 0"><i style="width:${Math.min(100, 100 * s.have / Q.need)}%"></i></div><div class="chips"><span class="chip">Klana +${fmt(Q.xp)} deneyim</span>${rew.map(lootChip).join('')}</div></div>${btn}</div>`;
  };
  return `<div class="hint">Hedefe bütün klan birlikte ulaşır. Görev tamamlanınca klan deneyim kazanır ve <b>her üye</b> kendi ödülünü bir kez alır.${D.me.fresh ? ' <b>Klana bugün katıldın: ödüller yarından itibaren açılır.</b>' : ''}</div>
    <h3>Günlük görevler <span class="mut">· gece yarısı yenilenir</span></h3>${CLAN_QUESTS.filter(q => q.per === 'day').map(row).join('')}
    <h3>Haftalık görevler <span class="mut">· pazartesi yenilenir</span></h3>${CLAN_QUESTS.filter(q => q.per === 'week').map(row).join('')}`;
}
ACT.klQuest = async d => { const r = await run('clan.quest', { id: d.id }); if (r) { lootToast(r.loot); reload(); } };

// ---------- Oba Dükkânı ----------
// Muska kuralı (game.js: +5 ve altında Muska reddedilir): shared/clan.js açıklamasında koşul yok → ekranda koşullu metin (EN: en-content.js)
const MUSKA_DESC = `Örste +${SAFE_PLUS + 1} ve üstünde seviye kaybını önler`;
function shop(D) {
  const C = D.clan, bought = S.weekly.cshop || {};
  return `<div class="row">${resTile('nisan')}<div class="grow"><b>${NISAN.name}: ${fmt(S.nisan || 0)}</b><br><span class="mut">Bağış (${NISAN.donatePer} akçe = 1), Oba Avı saldırısı (+${NISAN.hunt}), kuşatma saldırısı (+${NISAN.siege}), klan görevleri ve av sıralaması kazandırır. Sınırlar haftalıktır.</span></div></div>
    <div class="cards kl-shop">${CLAN_SHOP.map(it => {
      const n = bought[it.id] || 0, lock = C.lvl < it.lvl, missing = it.cost - (S.nisan || 0);
      const ok = !lock && n < it.max && missing <= 0;
      const state = lock ? `Klan Sv. ${it.lvl} gerekli` : n >= it.max ? 'Haftalık sınır doldu' : missing > 0 ? `${fmt(missing)} nişan eksik` : 'Satın al';
      const art = it.give.t === 'stone' ? lootKind(it.give) : it.give.t;
      const desc = it.id === 'muska' ? MUSKA_DESC : it.desc;
      return `<div class="card ${lock ? 'soon' : ''}">${clanArt[art] ? clanIcon(art) : resTile(lootKind(it.give))}<b>${it.name}</b>${desc ? `<span class="mut">${desc}</span>` : ''}
        <div class="kl-cost"><span class="kl-price">${ri('nisan')} ${it.cost} nişan</span>
        <span class="chip cnt">Bu hafta ${n}/${it.max}</span></div>
        <button class="btn sm ${ok ? 'green' : ''}" data-a="klBuy" data-id="${it.id}" aria-label="${esc(it.name)} · ${it.cost} nişan · ${state}" ${ok ? '' : 'disabled'}>${lock ? ri('lock') : ''}${state}</button></div>`;
    }).join('')}</div>`;
}
ACT.klBuy = async d => { const r = await run('clan.buy', { id: d.id }); if (r) { lootToast(r.loot); redraw(); } };

// ---------- Sancak ve pelerin ----------
function bannerTab(D) {
  const C = D.clan, edit = can(D.me.rank, 'banner'), step = capeStep(C.lvl), next = CAPE_STEPS[step + 1];
  if (!K.draft || K.draftOf !== C.id + JSON.stringify(C.banner)) { K.draft = { ...C.banner }; K.draftOf = C.id + JSON.stringify(C.banner); }
  const B = edit ? K.draft : C.banner, changed = edit && JSON.stringify(B) !== JSON.stringify(C.banner);
  const sw = (i, on, a, inner) => `<button aria-pressed="${on}" aria-label="${a === 'klPair' ? 'Sancak renk çifti' : 'Pelerin rengi'} ${i + 1}" class="kl-sw ${on ? 'on' : ''}" data-a="${a}" data-i="${i}" ${edit ? '' : 'disabled'}>${inner}</button>`;
  const sections = [['klSym', 'Amblem'], ['klPair', 'Renkler'], ['klCape', 'Pelerin']];
  const active = cur()?.regaliaSection || 'klSym';
  const nav = sections.map(([key, label]) => `<button data-a="klSection" data-id="${key}" aria-pressed="${key === active}">${label}</button>`).join('');
  return `<div class="p25c-snc"><div class="p25c-sl"><div class="p25c-prev">${regaliaSvg(B, step)}<p><b>${EMBLEMS[B.s]}</b> sancağı</p>
      <small>${CAPE_STEPS[step].name} · Klan Sv. ${C.lvl}${next ? `<br>Sv. ${next.lvl}: ${next.name}` : ''}</small></div>
      ${edit ? `<button class="btn red p25c-save" data-a="klBannerSave" ${changed ? '' : 'disabled'}>Kaydet</button>` : ''}</div>
    <div class="kl-atelier"><div class="hs-sections" role="group" aria-label="Sancak ve pelerin">${nav}</div>
    <div class="p25c-sr" data-view="sancak-${active}" tabindex="0">${edit ? '' : `<div class="hint">Sancağı ve pelerin rengini yalnızca ${RANKS.reis.name} değiştirir. Klandaki herkesin karakteri bu pelerini kuşanır; sırtında sancağın arması durur.</div>`}
      <div class="p25c-box" ${active === 'klPair' ? '' : 'hidden'}><h4>Renk çifti · zemin ve desen</h4><div class="kl-sws p25c-sws">${BANNER_PAIRS.map(([bg, fg], i) => sw(i, B.a === i, 'klPair', `<i style="background:linear-gradient(135deg,${bg} 0 50%,${fg} 50%)"></i>`)).join('')}</div></div>
      <div class="p25c-box" ${active === 'klSym' ? '' : 'hidden'}><h4>Amblem · ${EMBLEM_KEYS.length} seçenek</h4><div class="kl-ems p25c-ems">${EMBLEM_KEYS.map(k => `<button aria-pressed="${B.s === k}" aria-label="${EMBLEMS[k]}" class="kl-em ${B.s === k ? 'on' : ''}" data-a="klSym" data-i="${k}" title="${EMBLEMS[k]}" ${edit ? '' : 'disabled'}>${emblemSvg(k)}</button>`).join('')}</div></div>
      <div class="p25c-box" ${active === 'klCape' ? '' : 'hidden'}><h4>Pelerin rengi</h4><div class="kl-sws p25c-sws">${CAPE_COLORS.map((c, i) => sw(i, B.c === i, 'klCape', `<i style="background:${c}"></i>`)).join('')}</div></div>
      <div class="p25c-box" ${active === 'klCape' ? '' : 'hidden'}><h4>Pelerin boyu · klan seviyesiyle uzar</h4><div class="p25c-steps">${CAPE_STEPS.map((s, i) => `<div class="${i === step ? 'on' : i < step ? 'past' : ''}" title="${s.name}">${capeSvg({ c: B.c, a: B.a, s: B.s, l: i }, 'sm')}<small>Sv. ${s.lvl}</small></div>`).join('')}</div></div></div></div></div>`;
}
ACT.klSection = ({ id }) => {
  const w = cur();
  if (w?.tab !== 'sancak' || !['klSym', 'klPair', 'klCape'].includes(id)) return;
  w.regaliaSection = id;
  redraw();
  document.querySelector(`#win [data-a="klSection"][data-id="${id}"]`)?.focus({ preventScroll: true });
};
ACT.klPair = d => { K.draft.a = +d.i; redraw(); };
ACT.klSym = d => { K.draft.s = d.i; redraw(); };
ACT.klCape = d => { K.draft.c = +d.i; redraw(); };
ACT.klBannerSave = async () => { if (await run('clan.banner', { ...K.draft })) { toast('Sancak değişti. Üyelerin pelerini bir sonraki girişlerinde yenilenir.'); reload(); } };

// ---------- Oba Avı: canlı sandık kademeleri, kademe seçimi, günlük hasar sıralaması ----------
function huntTab(D) {
  const C = D.clan, H = HUNT_DIFF[D.hunt.diff] || HUNT_DIFF[0], claimed = S.daily.clanChest || 0, mine = C.members.find(m => m.me);
  const blocked = D.me.fresh && !(mine?.dmg > 0), canClaim = D.tier > claimed && !blocked, top = CLAN.tiers.at(-1);
  const dealers = C.members.filter(m => m.dmg > 0);
  // Durum renk dışında metinle de okunur.
  const chests = CLAN.tiers.map((t, i) => `<div class="p25c-ch ${i === D.tier ? 'next ' : ''}${i < claimed ? 'got' : i < D.tier ? 'open' : 'lock'}"><span class="p25c-sd" aria-hidden="true">${i < D.tier ? '' : ri('lock')}</span><b>${fmt(t)} hasar</b><span class="p25c-cr">${HUNT_CHESTS[i].map(lootChip).join('')}</span><em>${i < claimed ? 'Alındı' : i < D.tier ? 'Açıldı' : i === D.tier ? 'Sıradaki' : 'Kilitli'}</em></div>`).join('');
  const startable = can(D.me.rank, 'hunt') && !D.hunt.diff && C.dmg === 0;
  const diffRow = HUNT_DIFF.map((h, i) => {
    const on = i === D.hunt.diff, lock = C.lvl < h.lvl;
    return `<div class="p25c-df ${on ? 'on' : ''} ${lock ? 'lock' : ''}" title="${i ? `Tepegöz: can ×${String(h.hp).replace('.', ',')}, saldırı ×${String(h.atk).replace('.', ',')}` : 'Tepegöz olağan gücünde'}"><b>${h.name}</b><small>Klana yazılan hasar <b>%${h.credit}</b></small>
      ${on ? `<em>Bugünkü av${D.hunt.by ? ` · başlatan: ${esc(D.hunt.by)}` : ''}</em>` : lock ? `<em>${ri('lock')} Klan Sv. ${h.lvl}</em>` : i && startable ? `<button class="btn sm red" data-a="klHunt" data-d="${i}">Başlat</button>` : i ? `<em>${D.hunt.diff || C.dmg > 0 ? 'Bugün av başladı' : `${minRank('hunt')} ve üstü başlatır`}</em>` : ''}</div>`;
  }).join('');
  const rankRow = (m, i) => { const R = m.dmg > 0 ? huntRankReward(i + 1, dealers.length) : null; return `<div class="${m.me ? 'me' : ''}"><span>${m.dmg > 0 ? `${i + 1}.` : '—'}</span><b>${esc(m.name)}</b><span class="kl-rw">${R ? [...R.give, { t: 'nisan', n: R.nisan }].map(lootChip).join('') : ''}</span><span>${m.dmg > 0 ? fmt(m.dmg) : 'saldırmadı'}</span></div>`; };
  const L = D.hunt.last;
  const next = CLAN.tiers[D.tier];
  const progress = next ? `Sonraki sandığa ${fmt(Math.max(0, next - C.dmg))} hasar kaldı` : 'Tüm sandıklar açıldı';
  return `<div class="p25c-boss">
      <div class="p25c-bh"><b>Oba Avı · Tepegöz</b><span>${H.name} · Bugün ${D.bossUsed}/1</span></div>
      <div class="hunt-meter" role="progressbar" aria-label="Klan hasarı" aria-valuemax="${top}" aria-valuenow="${Math.min(top, C.dmg)}" aria-valuetext="${fmt(C.dmg)} hasar · ${progress}"><div class="pbar"><i style="width:${Math.min(100, 100 * C.dmg / top)}%"></i></div>
        <span>Klan hasarı ${fmt(C.dmg)} · ${D.tier}/${CLAN.tiers.length} sandık</span></div>
    </div>
    <div class="hunt-ledger" data-list-scroll="clan-hunt" tabindex="0" aria-label="Av sandıkları ve hasar sıralaması">
    <div class="p25c-chs">${chests}</div>
    ${blocked ? '<p class="mut"><b>Klana bugün katıldın:</b> sandık için bugün ava hasar yazmalısın ya da yarını beklemelisin.</p>' : ''}
    <h3 class="p25c-h">Av kademesi</h3><div class="p25c-dfs">${diffRow}</div>
    <p class="mut">Olağan Av her gün kendiliğinden açıktır. Azgın ve Kudurmuş Av'ı ${minRank('hunt')} ve üstü, o gün klana ilk hasar yazılmadan önce başlatır. 60 tur boyunca verdiğin hasar savaş biter bitmez klana yazılır; günde 1 saldırı hakkın vardır.</p>
    <h3 class="p25c-h2"><span class="p25c-npc sm" data-npc="kahya" title="Klan kâhyası" aria-hidden="true"></span>Bugünkü hasar sıralaması <span class="mut">· ödül gün dönümünde postayla</span></h3>
    <div class="board kl-hrank p25c-scroll">${C.members.map(rankRow).join('')}</div>
    <p class="mut">Sıralama ödülü, o gün hasar yazan üye sayısına bağlıdır (en üst basamaklar için en az 5 saldıran). Ödül gün dönümünde klanda olan üyelere gider.</p>
    ${L ? `<h3>Önceki av</h3><div class="board">${L.top.slice(0, 5).map((m, i) => `<div class="${String(m.id) === String(mine?.id) ? 'me' : ''}"><span>${i + 1}.</span><b>${esc(m.name)}</b><span>${fmt(m.dmg)}</span></div>`).join('')}</div><p class="mut">Toplam ${fmt(L.dmg)} hasar · ${L.tier}/${CLAN.tiers.length} sandık.</p>` : ''}
    <div class="row">${clanIcon('siege')}<div class="grow"><b>Hisar Kuşatması</b> <span class="chip cnt">Bu hafta ${D.siegeUsed}/3</span><br><span class="mut">Klanın kuşatma puanı: <b>${fmt(C.siege)}</b></span></div><button class="btn" data-a="gate" data-tab="events">Etkinlikler</button></div>
    </div>
    <div class="hunt-claim"><span>${progress}</span>
      <div class="p25c-bb">
        <button class="btn sm ${canClaim ? 'green' : ''}" data-a="clanClaim" ${canClaim ? '' : 'disabled'}>Sandık al</button>
        <button class="btn red" data-a="mode" data-m="clanboss" ${D.bossUsed < 1 ? '' : 'disabled'}>${D.bossUsed < 1 ? 'Oba avına saldır' : 'Bugün avlandın'}</button>
      </div>
    </div>`;
}
// Oyuncu kartındaki "Klana davet et" (ui-social.js)
ACT.klInvite = async d => { const r = await run('clan.invite', { id: d.id }); if (r) { closeModal(); toast(`${r.name} klana davet edildi.`); } };
ACT.clanClaim = async () => { const r = await run('clan.claim'); if (r) { lootToast(r.loot); reload(); } };
ACT.klHunt = d => { const h = HUNT_DIFF[+d.d]; confirmBox(h.name, `Bugünkü av ${h.name} olarak başlasın mı? Tepegöz sertleşir, verilen hasarın %${h.credit}'i klana yazılır. Gün dönümüne kadar geri alınamaz.`, async () => { if (await run('clan.hunt', { diff: +d.d })) reload(); }, 'Başlat'); };

// ---------- Pelerin değişince (klana giriş/çıkış, sancak, seviye) ana üsteki kahramanlar yeniden kuşanır ----------
// Karşılaştırılan şey ana üste O AN duran kahramanların pelerinidir (savaştan dönüş gibi başka yollar da ana üssü yeniden kurar).
const capeSig = () => JSON.stringify((S && S.clan && capeOf(S.clanTag)) || null);
const shownSig = () => { const a = world.actors.find(x => x.unit?.cls); return a ? JSON.stringify(a.unit.cape || null) : null; };
// Yalnızca klan penceresi kapanınca bakılır (K.open); ana üs kendi kurulurken de pencereyi "kapattığı" için başka durumda dokunulmaz.
new MutationObserver(() => {
  if (!win.hidden || !K.open) return;
  K.open = false;
  const shown = hud.hidden || !S ? null : shownSig();
  if (shown !== null && shown !== capeSig()) ACT.hub();
}).observe(win, { attributes: true, attributeFilter: ['hidden'] });

// ====================================================================================================================
// Klan Karargâhı: klanın ortak üssü. Seviye klan seviyesidir; hazine bağışlarla dolar, tesisler hazineden yükseltilir.
// Kural sunucudadır (clanrules.js: clan.donate, clan.hqup); tesis tabloları shared/clan.js'ten okunur.
// ====================================================================================================================
const FAC_ICON = { talim: 'battle', demirhane: 'anvil', ambar: 'chest', gozcu: 'shield', sancak: 'clan' };
const facBonus = (id, l) => { const F = HQ_FAC[id], v = Math.abs(F.per) * l; return !l ? '—' : F.unit === '%' ? `${F.per < 0 ? '−' : '+'}%${v}` : `+${v} üye`; };
// Karargâh illüstrasyonu: yapılar tesis seviyesine göre canlanır (seviye 0: soluk temel çizgisi); ana bina klan seviyesiyle büyür
function hqScene(C) {
  const art = HISAR_BAN; // P29: Karakaya Hisarı afişi (iki halk aynı; p24 ban_hisar_* kalktı)
  if (art) return `<div class="hq-art" role="img" aria-label="Klan Karargâhı" style="background-image:url(${art})"></div>`;
  const f = id => hqLvl(C.hq.fac, id), [bg, fg] = BANNER_PAIRS[C.banner.a], lv = C.lvl, ocak = C.faction === 'ocak';
  const sky = ocak ? ['#2a0c08', '#7a2a14', '#e08a3a'] : ['#0b1c38', '#2f5c93', '#e3c58a'], hill = ocak ? ['#3a1209', '#1d0905'] : ['#1f3a5c', '#0f2038'];
  const dim = l => (l ? '' : ' opacity=".32" stroke-dasharray="3 3"'), glow = l => (l ? `<ellipse cx="0" cy="0" rx="${6 + l * 2}" ry="${2 + l}" fill="#ffb347" opacity=".${3 + l}"/>` : '');
  const wall = lv >= 7 ? '<path d="M96 112h208v-18h-6v6h-8v-6h-8v6h-8v-6h-8v6h-8v-6H96z" fill="#8a7a66" stroke="#2b2118" stroke-width="1.5"/>' : '';
  const side = lv >= 4 ? [150, 250].map(x => `<g transform="translate(${x} 0)"><rect x="-9" y="62" width="18" height="50" fill="#9a8a74" stroke="#2b2118" stroke-width="1.5"/><path d="M-11 62h22v-6h-4v3h-4v-3h-6v3h-4v-3h-4z" fill="#8a7a66" stroke="#2b2118" stroke-width="1.2"/></g>`).join('') : '';
  const poles = Array.from({ length: Math.min(5, f('sancak')) }, (_, i) => `<g transform="translate(${164 + i * 18} ${86 - (i % 2) * 4})"><path d="M0 26V0" stroke="#2b2118" stroke-width="1.6"/><path d="M0 1h11l-3 4 3 4H0z" fill="${i % 2 ? fg : bg}" stroke="#1a1208" stroke-width=".8"/></g>`).join('');
  return `<svg class="hq-scene" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Klan Karargâhı illüstrasyonu">
    <defs><linearGradient id="hqs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient></defs>
    <rect width="400" height="150" fill="url(#hqs)"/><circle cx="${ocak ? 330 : 70}" cy="34" r="16" fill="${ocak ? '#ff9a3c' : '#fff3c4'}" opacity=".4"/>
    <path d="M0 98L50 62l36 28 52-44 50 48 56-52 62 50 44-34 50 40v54H0z" fill="${hill[0]}"/><path d="M0 120l70-24 60 16 80-22 70 20 60-14 60 18v36H0z" fill="${hill[1]}"/>
    <rect y="112" width="400" height="38" fill="#2a1d12"/><path d="M0 112h400" stroke="#4a3322" stroke-width="2"/>
    ${wall}${side}
    <g stroke="#2b2118" stroke-width="1.6"><rect x="174" y="50" width="52" height="62" fill="#a89782"/><path d="M170 50h60v-8h-6v4h-6v-4h-6v4h-6v-4h-6v4h-6v-4h-6v4h-6v-4h-6z" fill="#8f7f6a"/>
      <path d="M190 112v-20a10 10 0 0120 0v20z" fill="#1a1208"/><rect x="186" y="62" width="6" height="12" fill="#1a1208"/><rect x="208" y="62" width="6" height="12" fill="#1a1208"/>
      <path d="M200 42V14"/><path d="M200 14h22l-6 7 6 7h-22z" fill="${bg}"/><circle cx="209" cy="21" r="3" fill="${fg}" stroke="none"/>${lv >= 10 ? '<path d="M196 14l4-10 4 10z" fill="#f4d470" stroke="#7a5a12"/>' : ''}</g>
    ${poles}
    <g transform="translate(46 112)" stroke="#2b2118" stroke-width="1.4"${dim(f('talim'))}><path d="M-30 0v-12M-18 0v-12M-6 0v-12M6 0v-12M18 0v-12M30 0v-12" stroke-width="3"/><path d="M-32-9h64" stroke-width="2"/><path d="M0 0v-26" stroke-width="3"/><circle cx="0" cy="-30" r="6" fill="#c9a96a"/><path d="M-9-20h18" stroke-width="3"/></g>
    <g transform="translate(112 112)" stroke="#2b2118" stroke-width="1.4"${dim(f('demirhane'))}><rect x="-20" y="-24" width="40" height="24" fill="#6b4a30"/><path d="M-24-24l24-14 24 14z" fill="#4a3322"/><rect x="10" y="-44" width="7" height="16" fill="#6a6a6a"/><rect x="-8" y="-14" width="16" height="14" fill="#1a1208"/><g transform="translate(0 -6)">${glow(f('demirhane'))}</g></g>
    <g transform="translate(290 112)" stroke="#2b2118" stroke-width="1.4"${dim(f('ambar'))}><rect x="-26" y="-26" width="52" height="26" fill="#9c7a44"/><path d="M-30-26l30-18 30 18z" fill="#6b4a2a"/><rect x="-7" y="-16" width="14" height="16" fill="#3b2815"/><circle cx="-18" cy="-4" r="4" fill="#d9c58a"/><circle cx="18" cy="-4" r="4" fill="#d9c58a"/></g>
    <g transform="translate(352 112)" stroke="#2b2118" stroke-width="1.4"${dim(f('gozcu'))}><rect x="-9" y="-62" width="18" height="62" fill="#8f7f6a"/><path d="M-13-62h26l-3-14h-20z" fill="#6f5f4c"/><rect x="-3" y="-54" width="6" height="10" fill="#1a1208"/><g transform="translate(0 -70)">${f('gozcu') ? '<circle r="5" fill="#ffd45a" opacity=".85"/>' : ''}</g></g>
  </svg>`;
}
function hqJoin() {
  return `<div class="hq-join"><div class="hq-join-art">${ri('clan')}</div><div class="grow"><b>Karargâh yalnızca klan üyelerinin ortak üssüdür.</b><br><span class="mut">Bir klana katıl ya da kendi klanını kur: bağışlarla karargâhı büyütür, tesisleri yükseltir ve Talim Meydanı, Demirhane, Ambar, Gözcü Kulesi, Sancak Salonu bonuslarını kazanırsın.</span></div></div>`;
}
// P25-c: referans düzeni (04 Klan Karargâhı / 05 Klan Hazinesi) — üst banner (görsel + NPC portresi + başlık), bağış şeridi, 2 sütun tesis kartları
const FAC_IMG = { talim: 'f_talim', demirhane: 'f_demirhane', ambar: 'f_ambar', gozcu: 'f_gozcu', sancak: 'ic_sancak' };
/** Klan penceresi üst banner'ı: `bg` arka görsel HTML'i, `npc` portre anahtarı (ocak|sancak|kahya), `body` sağdaki başlık bloğu. */
const p25Ban = (cls, bg, npc, body) => `<div class="p25c-ban ${cls}">${bg}${npc ? `<span class="p25c-npc" data-npc="${npc}" aria-hidden="true"></span>` : ''}<div class="p25c-bt">${body}</div></div>`;
const p25Bar = (pct, txt) => `<div class="p25c-bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i><span>${txt}</span></div>`;
const donBtns = left => CLAN_DONATE.steps.map(n => `<button class="btn sm p25c-dn" aria-label="${fmt(n)} akçe bağışla" data-a="klDonate" data-n="${n}" ${n <= left && S.akce >= n ? '' : 'disabled'}>${ri('akce')} ${fmt(n)}</button>`).join('');
function hq(D) {
  const C = D.clan, H = C.hq, don = S.daily.cdon || 0, cap = donateCap(S.lvl), left = cap - don, max = C.lvl >= CLAN_MAX_LEVEL;
  const maxL = Math.max(1, ...C.members.map(m => m.don || 0));
  const card = id => {
    const F = HQ_FAC[id], l = hqLvl(H.fac, id), top = l >= HQ_MAX, capped = l >= H.cap, to = l + 1, cost = top ? 0 : hqCost(id, to);
    const U = H.up, busyMe = U && U.id === id, why = top ? 'En yüksek' : capped ? `Klan Sv. ${to * 2 - 1}` : !H.can ? `Yetki: ${minRank('hq')}+` : U ? 'Başka yükseltme sürüyor' : H.tre < cost ? 'Hazine yetmiyor' : '';
    const line = busyMe ? `<em class="p25c-run">${ri('anvil')} Sv. ${U.to} yapılıyor · <b data-hqend="${U.end}">${clockText(U.end - now())}</b>${U.help?.ask ? ` · ${U.help.by.length} yardım` : ''}</em><div class="pbar"><i style="width:${Math.min(100, 100 * (now() - U.at) / Math.max(1, U.end - U.at))}%"></i></div>`
      : top ? '<em>En yüksek seviye</em>' : `<em>${l ? `Şimdi ${facBonus(id, l)} · ` : ''}${clockText(hqTime(to))}${why ? ` · ${why}` : ''}</em>`;
    const btn = busyMe ? (U.help?.ask ? '' : '<button class="btn sm green p25c-fb" data-a="hsAsk">Yardım iste</button>') : top ? ''
      : `<button class="btn sm ${why ? '' : 'green'} p25c-fb" data-a="klFac" data-id="${id}" ${why ? 'disabled' : ''} title="${why || 'Yükselt'}">${why ? ri('lock') : 'Yükselt'} ${ri('akce')} ${fmt(cost)}</button>`;
    return `<div class="p25c-fac ${l ? 'on' : ''}" title="${F.desc}"><span class="p25c-fi" data-ic="${FAC_IMG[id] || 'ic_hq'}" aria-hidden="true"></span><div class="grow"><b>${F.name}</b><small>Sv. ${l}/${HQ_MAX}${top ? '' : ` · Sonraki ${facBonus(id, to)}`}</small>${line}</div>${btn}</div>`;
  };
  const logs = C.log.filter(l => ['don', 'fac', 'facs', 'lvl', 'join', 'create', 'tax'].includes(l.t)).slice(0, 8);
  return `${p25Ban('p25c-hq', hqScene(C), C.faction, `<b class="p25c-name" style="--fc:${FACTIONS[C.faction].color}">${esc(C.name)}</b><span class="p25c-sub">Karargâh Sv. ${C.lvl}/${CLAN_MAX_LEVEL}</span>${p25Bar(max ? 100 : 100 * C.xp / C.need, max ? 'En yüksek seviye' : `${fmt(C.xp)}/${fmt(C.need)}`)}`)}
    <div class="p25c-don"><span class="p25c-dt">Klan hazinesi: <b>${fmt(H.tre)}</b> akçe · Bugün ${fmt(don)}/${fmt(cap)}</span><span class="p25c-dbs">${donBtns(left)}</span></div>
    <h3 class="p25c-h">Tesisler</h3><div class="p25c-facs">${HQ_KEYS.map(card).join('')}</div>
    <p class="mut">${max ? 'Karargâh en yüksek seviyede.' : 'Bir sonraki klan seviyesi tesis ve üye sınırını büyütür.'} Tesisler en çok <b>Sv. ${H.cap}</b> olabilir; ${H.can ? 'yükseltmeyi sen yapabilirsin' : `yükseltmeyi ${minRank('hq')} ve üstü yapar`}. Talim Meydanı yaratıklara karşı savaşta (aşama, zindan, av) karakterinin saldırı ve büyü gücünü, Demirhane Örs akçe maliyetini, Ambar maden üretimini, Gözcü Kulesi Meydan savunma kaydındaki can ve savunmayı, Sancak Salonu üye sınırını (şimdi ${C.cap}) etkiler. Bonuslar girişte ve klan ekranı açılınca tazelenir.</p>
    <h3>Katkı sıralaması <span class="mut">· toplam bağış</span></h3><div class="board kl-mem hq-rank">${[...C.members].filter(m => m.don > 0).sort((a, b) => b.don - a.don).slice(0, 10).map((m, i) => `<div class="${m.me ? 'me' : ''}"><span>${i + 1}.</span><b>${esc(m.name)}</b><span class="hq-bar"><i style="width:${Math.max(4, 100 * m.don / maxL)}%"></i></span><span>${ri('akce')} ${fmt(m.don)}</span></div>`).join('') || '<p class="mut">Henüz bağış yok. İlk bağışı sen yap.</p>'}</div>
    <h3>Karargâh kaydı</h3><div class="board kl-log">${logs.map(l => `<div><b>${(LOG[l.t] || (() => ''))(l)}</b><span>${when(l.at)}</span></div>`).join('') || '<p class="mut">Henüz kayıt yok.</p>'}</div>`;
}
// Klan Hazinesi sekmesi (P25-c, referans 05): kasa bakiyesi, günlük bağış, bağış düğmeleri, hazine akışı ve en çok bağış yapanlar.
// Yalnızca clan.view verisi: klan kasasında yakut ve haftalık gelir dökümü tutulmadığı için gösterilmez.
function treasury(D) {
  const C = D.clan, H = C.hq, don = S.daily.cdon || 0;
  const top = [...C.members].filter(m => m.don > 0).sort((a, b) => b.don - a.don).slice(0, 5), tax = C.log.find(l => l.t === 'tax');
  return `${donationPanel(C)}
    <div class="p25c-two"><div class="p25c-box"><h4>Hazine akışı</h4><p><span>Toplam bağış</span><b>+${fmt(H.tot)} akçe</b></p><p><span>Son hisar vergisi</span><b>${tax ? `+${fmt(tax.n)} akçe · ${when(tax.at)}` : '—'}</b></p><p><span>Bugünkü bağışın</span><b>${fmt(don)} akçe</b></p></div>
      <div class="p25c-box"><h4>En çok bağış yapanlar</h4>${top.map((m, i) => `<p class="${m.me ? 'me' : ''}"><span>${i + 1}. ${esc(m.name)}</span><b>${fmt(m.don)}</b></p>`).join('') || '<p class="mut">Henüz bağış yok.</p>'}</div></div>
    <p class="mut">Karargâh tesisleri klan kasasından ödenir. Günlük bağış sınırı seviyenle büyür. Hisar sahibi ya da müttefiki olunca vergi payı da kasaya geçer.</p>`;
}
ACT.klFac = d => {
  const D = cur().data, id = d.id, F = HQ_FAC[id]; if (!F || !D) return;
  const l = hqLvl(D.clan.hq.fac, id);
  confirmBox(`${F.name} Sv. ${l + 1}`, `Klan hazinesinden ${fmt(hqCost(id, l + 1))} akçe harcanır, yapım ${clockText(hqTime(l + 1))} sürer. ${F.desc}: ${facBonus(id, l)} → ${facBonus(id, l + 1)}.`, async () => { const r = await run('clan.hqup', { id }); if (r) { toast(`${F.name} yükseltmesi başladı.`); reload(); } }, 'Yükselt');
};
// Süren yükseltmenin geri sayımı; bitince ekran tazelenir (bitişi sunucu işler)
setInterval(() => {
  const els = document.querySelectorAll('[data-hqend]'); if (!els.length) return;
  for (const el of els) { const left = +el.dataset.hqend - now(); el.textContent = clockText(left); if (left <= 0 && !el.dataset.done) { el.dataset.done = 1; setTimeout(reload, 1500); } }
}, 1000);
