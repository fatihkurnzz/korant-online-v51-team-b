import { periodBonusReady, periodExempt, nextDayAt, dailyBonusNeed, dailyClaimed } from '../shared/meta.js';
import { tr as trText, locale, errText } from './i18n.js';
// Vahran Sınırı binalarının ve alt çubuğun ekranları: Örs, Maden, Usta Odası, Pazar ve Tüccar, Şan Divanı,
// Kader Çarkı, Kervan, Görevler, Posta, Klan, Ansiklopedi.
import { S, now, devUI, LOCAL, act } from './api.js';
import { soz } from './npc-soz.js';
import { url as g5url } from './hub2d-grafik5-veri.js'; // eski grafik5-png.js (DOSYA_SINIRI.md)
import { MERCHANT_SVG, buyAtStall } from './ui-ogretici.js';
import { npcBas, kisiUrl } from './sahne.js';
import { TUT_STEPS } from '../shared/meta.js';
import { merchantShelves, NPC, NPC_DAILY, npcLeft, POT_PACKS, npcPots, npcScrolls } from '../shared/npc.js';
import { POT } from '../shared/mana.js';
import { potSvg } from './iksir.js'; // iksir rafı (sürüm 12)
import { fishBagValue, FISH_PREM } from '../shared/balik.js'; // Tüccar balık da alır (ui-balik.js: ACT.balikSat)
import { KESIF, HAV } from '../shared/kesif.js'; // Premium penceresi: her kademede geçerli Keşif / Hızlı Av avantajı
import { priceBounds, fairValue } from '../shared/guard.js';
import { PREMIUM_SKU, storePrice, tl } from '../shared/config/storePrices.js'; // P28 O9: Premium TL fiyatı tek kaynaktan
import { statText, rarTag } from './ui-core.js'; // B3 Pazar "Seçili Eşya" paneli
import { subSection } from './esya-parts.js';
import { mainStats } from '../shared/items.js';
import { ACT, $, hooks, esc, fmt, pct, toast, run, showModal, closeModal, confirmBox, openWin, redraw, reload, doAct, cur, mobImg, ico, itemLine, lootBox, lootToast, dropText, dropLabel, locked, lockNote, loading, clockText, ELEMENT, myTier, med, resTile, lootChip, lootKind, dropIco } from './ui-core.js';
import { sico } from './ui-party.js';
import { p24Img, p24ImgSync } from './ui-kaplama.js'; // P24: Kader Çarkı kristalleri, NPC portreleri
import { invGrid, itemCard, selectInventoryCell, syncInventoryChecks } from './ui-envanter.js'; // eşya ızgarası (Örs › Parçala, Pazar › Sat)
import { anvilUp, resetUp } from './ui-esya.js';
import { mineScene, p23MineCollect, p23MineFly } from './ui-sahne.js';
import { icmMaden } from './ic-mekan.js';
import { questBoard, collectQuestReward } from './ui-gorev.js'; // Maden ve Kader Çarkı sahneleri // Örs'ün "Bas" sayfası ve Ansiklopedi orada
import { taxText, netLine, reportsTab, unreadReports, repSeen, repReset } from './ui-rapor.js';
import { CLASSES, CLASS_KEYS, dayKey, UNLOCK, MINE, QUESTS, QUEST_ALL, HIZLI_AV_JETON, havTokGain, SHOP, HALL, WHEEL, WHEEL_FREE, freeSpinLeft, SHARDS, MARKET, CLAN, FACTIONS, BAG_LIMIT, PREMIUM, ARENA } from '../shared/content.js';
import { SKILLS, describe } from '../shared/skills.js';
import { GRADES, STONES, itemBase, itemStats, itemName, dustYield, sellPrice, refPrice, subCount, gradeOf, STAT_LABEL, fmtStat, isCoef, minPlus, islenmemis } from '../shared/items.js';
import { ZONES, MOBS, zoneMobs, mobStages, zoneStages } from '../shared/zones.js';
import { heroStats, equippedIds, itemOf } from '../shared/hero.js';
import { mineStock, mineRate, marketTax, questProgress, stageOpen, bossAvailable } from '../shared/calc.js';
import { svg, ri, riBuyuk, ribUrl } from './icons.js';
import { r4Url } from './rev04.js';
import { v15Yukle } from './p35-v15.js'; // B3 G1 V15: Maelis dükkânı (mekan paketi), kaideli iksirler ve Halvor malzeme simgeleri (riBuyuk)
import { WEATHER, weatherAt } from '../shared/realm.js';
import { RULES } from '../shared/rules.js';

const lockPage = key => `<div class="hint">${ri('lock')} ${lockNote(key)}</div>`;
const used = k => S.daily[k] || 0;
const sortedItems = () => { const eq = equippedIds(S); return [...S.items].sort((a, b) => (eq.has(b.id) - eq.has(a.id)) || (b.g - a.g) || (itemBase(b.b).tier - itemBase(a.b).tier) || (b.p - a.p)); };

// ---------- Örs ve Çanta ----------
const AV = { pick: new Set() };
// Örs tek işlem. Çanta'nın ayrı Parçala / Sat rotası devam eder.
ACT.anvil = () => {
  resetUp();
  openWin({ title: 'Örs', tab: 'up', fitInterior: !locked('anvil'),
    render: () => locked('anvil') ? lockPage('anvil') : '<div class="a-ors-baslik">+ Basma</div>'+anvilUp() });
};
// Parçala / sat: Örs'ten çıkarıldı; Çanta'dan ve günlük görevden ayrı pencere olarak açılır (çanta dolunca savaşa girilmez)
ACT.breakWin = () => { resetUp(); openWin({ title: 'Parçala ya da Sat', render: () => locked('anvil') ? lockPage('anvil') : anvilBreak() }); };
function anvilBreak() {
  const eq = equippedIds(S), items = sortedItems().filter(x => !eq.has(x.id));
  for (const id of [...AV.pick]) if (!items.some(x => x.id === id)) AV.pick.delete(id);
  return `<section class="salvage">
    <div class="salvage-filter">
      <button data-a="pickGrade" data-g="0">Standartları seç</button>
      <button data-a="pickGrade" data-g="1">Nadirleri de seç</button>
      <button data-a="pickGrade" data-g="-1">Temizle</button>
    </div>
    <div class="salvage-items">${invGrid(items, { act: 'pick', sel: AV.pick, note: x => `${dustYield(x)} toz`, empty: 'Çantanda kuşanılmamış eşya yok.' })}</div>
    <aside class="salvage-card"><div class="salvage-focus">${itemCard(items.find(x => x.id === AV.last))}</div>
      <p>Parçaladığın eşyalardan Örs Tozu kazanırsın. Tozdan bileği taşı üretebilirsin.</p></aside>
    <div class="salvage-stock">${ri('toz')} ${fmt(S.toz)} Örs Tozu</div>
    <div class="salvage-total" aria-live="polite">${salvageTotal(items)}</div>
  </section>`;
}
function salvageTotal(items) {
  const sel = items.filter(x => AV.pick.has(x.id));
  const toz = sel.reduce((a, x) => a + dustYield(x), 0), akce = sel.reduce((a, x) => a + sellPrice(x), 0);
  return `<b>${sel.length} seçili</b>
    <button data-a="dismantle" ${sel.length ? '' : 'disabled'}>${ri('toz')}Parçala (+${fmt(toz)} toz)</button>
    <button data-a="sell" ${sel.length ? '' : 'disabled'}>${ri('akce')}Sat (+${fmt(akce)} akçe)</button>`;
}
function updateSalvage() {
  const root = $('#page .salvage');
  if (!root) return;
  syncInventoryChecks(root.querySelector('.salvage-items'), AV.pick);
  root.querySelector('.salvage-focus').innerHTML = itemCard(itemOf(S, AV.last));
  root.querySelector('.salvage-card').scrollTop = 0;
  root.querySelector('.salvage-total').innerHTML = salvageTotal(S.items);
}
ACT.pick = d => { const id = +d.id; AV.pick.has(id) ? AV.pick.delete(id) : AV.pick.add(id); AV.last = id; updateSalvage(); };
// Toplu seçim: basılmamış (başlangıç artısındaki) ve su verilmemiş eşyalar. Silah/zırh +1'den başlar (items.js minPlus); eski süzgeç
// (p === 0) yalnız takıyı seçiyordu.
ACT.pickGrade = d => { const eq = equippedIds(S), g = +d.g; AV.pick = new Set(g < 0 ? [] : S.items.filter(x => !eq.has(x.id) && x.g <= g && islenmemis(x)).map(x => x.id)); updateSalvage(); };
ACT.dismantle = async () => { const r = await doAct('item.dismantle', { ids: [...AV.pick] }); if (r) { AV.pick.clear(); toast(`+${fmt(r.toz)} Örs Tozu`); redraw(); } };
ACT.sell = async () => { const r = await doAct('item.sell', { ids: [...AV.pick] }); if (r) { AV.pick.clear(); toast(`+${fmt(r.akce)} akçe`); redraw(); } };

// ---------- Maden ----------
ACT.mine = () => openWin({ title: 'Maden', scr: 'maden', fitInterior: true, render: () => {
  if (locked('mine')) return lockPage('mine');
  const M = S.mine, stock = mineStock(S, now()), rate = mineRate(S, now()), cap = rate * MINE.capHours, cost = MINE.upCost(M.lvl);
  const sahne = mineScene(stock / cap, S.faction); // P30: iç mekân açıksa madenci katmanı sahnenin üstünde çalışır, sayfada şerit çizilmez
  const T = MINE.trade, max = M.lvl >= MINE.max, rain = weatherAt(now()) === 'rain';
  const next = max ? 'En yüksek seviye' : `Sv. ${M.lvl + 1} · ${fmt(mineRate(S, now(), M.lvl + 1))} cevher/saat`;
  const icon = (key, fallback) => {
    const url = r4Url('ui:' + key);
    return url ? `<img class="ore-art" src="${url}" alt="">` : riBuyuk(fallback);
  };
  const stone = (key, i) => `<div class="ore-deal">
    ${icon(i ? 'icon_stone1_256' : 'icon_stone0_kaba_bilegi_256', key)}
    <div><b>${esc(STONES[i].name)}</b><span>${fmt(T[key].ore)} cevher</span></div>
    <button data-a="mineTrade" data-k="${key}" data-n="1" ${S.ore >= T[key].ore ? '' : 'disabled'}>Al</button>
  </div>`;
  return `${icmMaden(sahne) ? '' : sahne}<div class="ore-board">
    <div class="ore-work">
      <section>${icon('maden-kazma-ikon_256','ore')}<div><b>Maden seviyesi ${M.lvl}/${MINE.max}</b>
        <span>${fmt(rate)} cevher/saat · ${MINE.capHours} saat${rain ? ` · Yağmur +%${WEATHER.rain.minePct}` : ''}</span>
        <span class="ore-meter"><i style="width:${Math.min(100, Math.max(0, 100 * stock / cap))}%"></i><b>${fmt(Math.min(stock, cap))} / ${fmt(cap)}</b></span></div>
        <button data-a="mineCollect" ${stock >= 1 ? '' : 'disabled'}>Topla (${fmt(stock)})</button>
      </section>
      <section><span class="ore-rise">${med('grow', 'green')}</span><div><b>${max ? 'Maden tamamlandı' : 'Madeni büyüt'}</b><span>${next}</span>
        ${!max ? `<span>Gerekli seviye ${M.lvl * 6}</span>` : ''}</div>
        ${!max ? `<button data-a="mineUp" ${S.akce >= cost && S.lvl >= M.lvl * 6 ? '' : 'disabled'}>Büyüt · ${fmt(cost)} Akçe</button>` : ''}
      </section>
    </div>
    <div class="ore-label">Madenci takası · ${fmt(S.ore)} cevher</div>
    <div class="ore-deals">
      <div class="ore-deal ore-cash">${riBuyuk('akce')}<div><b>Akçe</b><span>${T.akce.ore} cevher → ${T.akce.give.n} Akçe</span></div>
        <div class="ore-count"><button data-a="mineTrade" data-k="akce" data-n="100" ${S.ore >= 100 ? '' : 'disabled'}>100 cevher</button>
        <button data-a="mineTrade" data-k="akce" data-n="${S.ore}" ${S.ore >= 1 ? '' : 'disabled'}>Hepsi</button></div></div>
      ${stone('stone0', 0)}${stone('stone1', 1)}
    </div></div>`;
} });
const p23On = () => document.documentElement.classList.contains('p23');
ACT.mineCollect = async () => { // P23 K6: madenci arabaya yürür, boşaltır; boşaltma anında toplama isteği gider
  const view = cur(), active = () => cur() === view;
  const topla = async () => {
    const r = await run('mine.collect');
    if (!r || !active()) return;
    redraw();
    toast(`+${fmt(r.ore)} cevher`);
    if (p23On()) p23MineFly(`+${fmt(r.ore)}`);
  };
  if (p23On()) await p23MineCollect(topla, active); else await topla();
};
ACT.mineUp = () => doAct('mine.upgrade');
ACT.mineTrade = async d => { const r = await doAct('mine.trade', { k: d.k, n: +d.n }); if (r) lootToast(r.loot); };


// ---------- Pazar ve Tüccar ----------
// Sürüm 13: Yemin Pazarı'nda iki ayrı yer ve iki ayrı pencere. Pazar: oyuncudan oyuncuya ilanlar (market.list / sell / mine / cancel / buy).
// Tüccar: NPC dükkânı (npc.buy / npc.sell; shared/npc.js). İksirler başkentteki İksir ve Parşömen dükkânına taşındı (aşağıda).
const MV = { sub: 'buy', kind: 'all', rar: 'all', cls: 'all', sort: 'new', q: '', sel: null, bsel: null, pg: 0 };
const TV = { sub: 'weapons', shop: 'halvor', inspect: new Map(), cls: 'all', pick: new Set(), last: null, soz: null };
// P33 (GPT NPC replikleri): tezgâh → GPT eylem adı; satış/alış SONUCUNDAN sonra NPC satırı (TR'de; Kragmir tüccarına Halvor satırı kopyalanmaz)
const SOZ_TEZGAH = { halvor: 'merchant', silah: 'c_silah', zirh: 'c_zirh', taki: 'c_taki' };
const tezgahSoz = ok => { TV.soz = soz(SOZ_TEZGAH[TV.shop], ok ? 'basari' : 'basarisizlik', TV.shop === 'halvor' ? S.faction : 'ortak'); };
// P24: Çarşı'da dört ayrı tezgâh. Raf verisi (merchantShelves) ve alış/satış (npc.buy / npc.sell) aynı; yalnız süzülür.
/** P25-b: referanstan kırpılmış görselleri (p25-b-png.js) bir kez tembel yükler ve :root'a --p25b-<anahtar> CSS değişkenleri yazar. */
export function p25bImg() {
  if (document.getElementById('p25b-img')) return;
  const st = document.createElement('style'); st.id = 'p25b-img'; document.head.appendChild(st);
  import('./p25-b-png.js').then(m => { st.textContent = `:root{${Object.entries(m.default).map(([k, v]) => `--p25b-${k}:url("data:image/webp;base64,${v}")`).join(';')}}`; }).catch(() => st.remove());
}
// P25-b: sekme simgesi (kabartmalı altın; p25-b-png.js anahtarı)
const p25Tab = k => `<span class="tico p25b-ic" style="--ic:var(--p25b-${k})" aria-hidden="true"></span>`;
const SHOPS = {
  halvor: { title: NPC.merchant.name, name: NPC.merchant.name, face: 'halvor', tabs: [['mats', 'Erzak ve Örs Malzemeleri', 'toz'], ['sell', 'Genel satış', 'akce']], say: 'Yemin Pazarı’nın en dürüst tezgâhı! Erzak, Örs malzemesi; raflar her gün yenilenir.', sellSay: 'Çantandaki fazlalığı peşin akçeyle alırım. İlan kadar vermem ama beklemezsin.' },
  silah: { title: 'Silah ve Kalkan', name: 'Silah Ustası Demirhan', face: 'npc_silahci', tabs: [['weapons', 'Silahlar', 'atk'], ['shields', 'Kalkanlar', 'armor'], ['sell', 'Tüccara sat', 'akce']], say: 'Çeliğin hakkını veren savaşçıya en keskin bıçaklar burada.', sellSay: 'Fazla silahını getir, peşin akçeyle alırım.' },
  zirh: { title: 'Zırh', name: 'Zırhçı Korhan', face: 'npc_zirhci', tabs: [['armors', 'Zırhlar', 'armor'], ['sell', 'Tüccara sat', 'akce']], say: 'Baştan ayağa sağlam zırh; raf her gün değişir.', sellSay: 'Eskiyen zırhını bırak, akçeni al.' },
  taki: { title: 'Takı', name: 'Mücevherci Selin', face: 'npc_takici', tabs: [['jewels', 'Takılar', 'jewel'], ['sell', 'Tüccara sat', 'akce']], say: 'Yüzük, kolye, kemer, tılsım… Parlayan her şeyin bir hikâyesi var.', sellSay: 'Fazla takını göster, adil fiyat veririm.' },
};
const SHOP_KINDS = { silah: ['weapon', 'shield'], zirh: ['armor'], taki: ['jewel'] }; // Tüccara sat: dükkânın ilgi alanı (Halvor hepsini alır)
const shopSellable = () => { const eq = equippedIds(S), K = SHOP_KINDS[TV.shop]; return sortedItems().filter(x => !eq.has(x.id) && (!K || K.includes(itemBase(x.b).kind))); };
const shopOf = () => SHOPS[TV.shop] || SHOPS.halvor;
// P27 3.4: pz-tt-<dükkân> sınıfı; Halvor başlık simgesi p27-magaza.css'te saydam icon_tuccar.webp ile değişir
const shopTitle = k => { const c = SHOPS[k]; return `<span class="pz-tt pz-tt-${k}"><span class="pz-por">${MERCHANT_SVG}</span><span>${c.title}</span></span>`; };
const shopFace = c => { const r4 = c.face.startsWith('npc_') && kisiUrl('npc:' + c.face + '-yuz'); if (r4) return `<img class="npc-yuz r4n" src="${r4}" alt="" draggable="false">`; // REV04 satıcı büstü (saydam; zemin CSS)
  const u = c.face.startsWith('npc_') ? p24ImgSync(c.face) : ''; return u ? `<img class="npc-yuz" src="${u}" alt="" draggable="false">` : npcBas(c.face, TC_SVG); };
// Tüccar tezgâhı (özgün çizim): iki renkli çizgili tente, tezgâh arkasında sarıklı tüccar, terazi, kılıç ve kalkan
const TC_SVG = '<svg viewBox="0 0 120 66" aria-hidden="true"><rect width="120" height="66" fill="#2a1d10"/><rect y="44" width="120" height="22" fill="#5a3a1c"/>'
  + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 15} 4h15l-2 14h-11z" fill="${i % 2 ? '#2f62b8' : '#c2321e'}"/>`).join('')
  + '<path d="M0 18q7.5 6 15 0t15 0 15 0 15 0 15 0 15 0 15 0 15 0" fill="none" stroke="#e7c75a" stroke-width="2"/><rect x="4" y="4" width="3" height="42" fill="#6a4526"/><rect x="113" y="4" width="3" height="42" fill="#6a4526"/>'
  + '<path d="M44 46c2-10 8-14 16-14s14 4 16 14z" fill="#7a2a4a"/><ellipse cx="60" cy="30" rx="7.5" ry="8" fill="#d8a878"/><path d="M51 27c0-8 18-8 18 0-3-3-15-3-18 0z" fill="#e8dcc0"/><circle cx="60" cy="22.5" r="2" fill="#2f62b8"/>'
  + '<circle cx="57" cy="30" r="1.1" fill="#2a1a10"/><circle cx="63" cy="30" r="1.1" fill="#2a1a10"/><path d="M55 34q5 3 10 0" stroke="#5a2a10" stroke-width="1.6" fill="none"/><path d="M56 36q4 4 8 0" fill="#5a3a20"/>'
  + '<rect x="8" y="44" width="104" height="8" rx="2" fill="#8a5f34"/><rect x="8" y="44" width="104" height="2" fill="#b07a44"/>'
  + '<path d="M18 43l14-14" stroke="#c8d0d8" stroke-width="3" stroke-linecap="round"/><path d="M17 39l6 6" stroke="#e7c75a" stroke-width="2.5"/><path d="M88 30h14v8q-7 7-14 0z" fill="#6f7b8a" stroke="#e7c75a" stroke-width="1.5"/>'
  + '<path d="M38 30v13M32 34h12" stroke="#e7c75a" stroke-width="1.4"/><path d="M30 34l2 5h-4zM44 34l2 5h-4z" fill="#e7c75a"/><circle cx="78" cy="41" r="3" fill="#ffd36a"/><circle cx="82" cy="42" r="2.6" fill="#e7c75a"/><circle cx="80" cy="38.5" r="2.4" fill="#ffe08a"/></svg>';
// Pazar tezgâhı simgesi (özgün): mavi-beyaz tente, tezgâhta kumaş, küp ve testi
const PAZAR_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="8" fill="#1f3352"/>' + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${4 + i * 9.33} 10h9.33l-1.5 12h-6.33z" fill="${i % 2 ? '#e8dcc0' : '#3d6fb6'}"/>`).join('') + '<rect x="8" y="22" width="3" height="26" fill="#6a4526"/><rect x="53" y="22" width="3" height="26" fill="#6a4526"/><rect x="6" y="40" width="52" height="16" rx="2" fill="#8a5f34"/><rect x="6" y="40" width="52" height="3" fill="#b07a44"/><path d="M14 40v-9h12v9z" fill="#c2321e"/><path d="M14 31h12l-2 3H16z" fill="#e7c75a"/><circle cx="36" cy="35" r="5" fill="#3f9a4a"/><path d="M45 40c-3 0-4-3-4-6s2-4 2-6h4c0 2 2 3 2 6s-1 6-4 6z" fill="#c9a87c"/></svg>';
const PZ_TITLE = `<span class="pz-tt"><span class="pz-por">${PAZAR_SVG}</span><span>Pazar</span></span>`;
const TC_TITLE0 = `<span class="pz-tt"><span class="pz-por">${MERCHANT_SVG}</span><span>Tüccar</span></span>`;
// SON (B-22): nadirlik/sınıf/sıralama süzgeçleri açılır liste; 880×406'da süzgeç satırı sağdan taşıyordu
const pzSel = (cur, list, act, lbl) => `<select class="pz-sel" data-pzsel="${act}" aria-label="${lbl}">${list.map(([k, n]) => `<option value="${k}"${cur === k ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
document.addEventListener('change', e => { const a = e.target?.dataset?.pzsel; if (a && ACT[a]) ACT[a]({ k: e.target.value }); });
const pzSub = (cur, list, act) => `<div class="sub pz-sub">${list.map(([k, n, ic]) => `<button data-a="${act}" data-k="${k}" aria-pressed="${cur === k}" class="${cur === k ? 'on' : ''}">${ic ? ri(ic) : ''}${n}</button>`).join('')}</div>`;
const tutorialBuy = () => !!(S.tut && !S.tut.end && TUT_STEPS[S.tut.s] === 'merchant' && !S.tut.f.buy);
// Pazar penceresi (yalnız oyuncu ilanları). Eski çağrı ACT.market({ tab: 'tuccar' }) Tüccar'ı açar.
ACT.market = d => {
  if (d?.tab === 'tuccar' || tutorialBuy()) return ACT.tuccar();
  if (d?.sub) MV.sub = d.sub;
  openWin({ title: PZ_TITLE, load: async () => locked('market') ? null : MV.sub === 'buy' ? run('market.list') : MV.sub === 'mine' ? run('market.mine') : null, render: () => `<section class="social-room trade-house" data-trade="${MV.sub}">${pazarPage()}</section>` });
};
ACT.pazar = () => ACT.market({ tab: 'pazar' });
// Tüccar penceresi: Silahlar · Zırhlar · Erzak · Tüccara sat. Öğreticideki ilk alım Tüccar Halvor penceresinde (ui-ogretici.js)
function openShop(k, sub) {
  TV.shop = k; TV.soz = null; TV.inspect.clear(); TV.pick.clear(); TV.last = null; TV.greet = k === 'halvor' && S.faction === 'ocak' ? soz('merchant', 'selamlama', S.faction) : null; const c = SHOPS[k]; TV.sub = sub && c.tabs.some(t => t[0] === sub) ? sub : c.tabs[0][0];
  if (k === 'taki') { MV.kind = 'jewel'; MV.rar = 'all'; MV.cls = 'all'; MV.q = ''; }
  if (c.face.startsWith('npc_')) p24Img(c.face).then(u => { if (u && TV.shop === k && cur()?.title === shopTitle(k)) redraw(); });
  if (k !== 'halvor') p25bImg();
  if (k === 'halvor') TV.goods = null;
  openWin({ title: shopTitle(k), displayTitle: k === 'halvor' ? c.name : 'Yemin Pazarı — Silah, Zırh ve Takı', scr: k === 'halvor' ? 'halvor' : 'dukkan', load: async () => k === 'taki' && TV.sub === 'jewels' && !locked('market') ? run('market.list') : null, render: tuccarPage });
}
// Tüccar Halvor: yalnız Erzak / Örs Malzemeleri / Genel satış. Öğreticideki ilk alım Halvor penceresinde (ui-ogretici.js)
ACT.tuccar = () => {
  if (tutorialBuy() && ACT.npcMerchant) return ACT.npcMerchant();
  openShop('halvor');
};
// Çarşı'daki üç ayrı dükkân (P24): etiket tıklaması bunları çağırır
ACT.npcSilah = d => openShop('silah', d?.sub);
ACT.npcZirh = d => openShop('zirh', d?.sub);
ACT.npcTaki = d => openShop('taki', d?.sub);
// Eski çarşı tezgâhı çağrısı (ACT.tcWeapons / tcArmors / tcMats) yeni dükkânlara yönlenir; öğretici sırasında ilk alım Halvor'da kalır
ACT.tuccarSub = k => { if (tutorialBuy()) return ACT.tuccar(); if (k === 'weapons') return ACT.npcSilah(); if (k === 'armors') return ACT.npcZirh(); if (k === 'jewels') return ACT.npcTaki(); openShop('halvor', k); };
ACT.marketKindOpen = k => { MV.kind = k; MV.sub = 'buy'; ACT.market({}); };
ACT.marketSub = d => { MV.sub = d.k; const w = cur(); w.data = null; redraw(); reload(); };
ACT.pzClear = () => {
  Object.assign(MV, { kind: 'all', rar: 'all', cls: 'all', sort: 'new', q: '', pg: 0, bsel: null });
  redraw();
};
ACT.marketKind = d => { MV.kind = d.k; MV.pg = 0; redraw(); };
ACT.marketRar = d => { MV.rar = d.k; MV.pg = 0; redraw(); };
ACT.marketCls = d => { MV.cls = d.k; MV.pg = 0; redraw(); };
ACT.marketSort = d => { MV.sort = d.k; MV.pg = 0; redraw(); };
// B3 (P35 Pazar): satın al listesinde satır seçimi ve sayfa (yalnız görünüm; alım yine marketBuy)
ACT.pzSec = d => { MV.bsel = d.id; pzTabloYenile(); };
ACT.pzSayfa = d => { MV.pg = Math.max(0, +d.pg || 0); MV.bsel = null; pzTabloYenile(); };
ACT.marketPick = d => {
  const panel = $('#page .trade-house .listing-detail');
  MV.sel = +d.id;
  if (!panel) return redraw();
  selectInventoryCell($('#page .trade-house .ivg'), MV.sel);
  panel.querySelector('.listing-item').innerHTML = listingDetail(itemOf(S, MV.sel));
};
ACT.pzSet = d => { const el = $('#mprice'); if (el) { el.value = d.v; el.dispatchEvent(new Event('input', { bubbles: true })); } };
ACT.marketSell = async () => { const el = $('#mprice'), price = Math.floor(+el.value.replace(/\D/g, '')), mn = +el.dataset.min, mx = +el.dataset.max;
  if (!(price >= mn && price <= mx)) { el.value = Math.min(mx, Math.max(mn, price || mn)); el.dispatchEvent(new Event('input', { bubbles: true })); return toast(`Fiyat ${fmt(mn)} – ${fmt(mx)} akçe bandında olmalı.`); }
  const r = await run('market.sell', { id: MV.sel, price }); if (r) { MV.sel = null; toast(`İlan açıldı (ücret ${r.fee} akçe).`); redraw(); } };
function buyBlock(l) {
  if (l.mine) return 'Kendi ilanın';
  if (!Number.isFinite(l.price) || l.exp <= now()) return 'İlan kapalı';
  if (S.items.length >= BAG_LIMIT) return 'Çanta dolu';
  if (used('tx') >= MARKET.dailyTx) return 'Günlük sınır';
  return S.akce < l.price ? 'Akçe yetersiz' : '';
}
ACT.marketBuy = d => {
  const view = cur(), offer = view?.data?.listings?.find(l => String(l.id) === d.id);
  if (!offer || view.buying) return;
  const reason = buyBlock(offer);
  if (reason) { toast(reason); return reload(); }
  const price = offer.price;
  confirmBox('Pazar · Satın al', `<b>${esc(itemName(offer.item))}</b><br>Satıcı · ${esc(offer.name)}<br>
    Fiyat · ${fmt(price)} akçe<br>Kalan bakiye · ${fmt(S.akce - price)} akçe`, async () => {
    if (cur() !== view || view.buying) return;
    const current = view.data?.listings?.find(l => l.id === offer.id);
    if (!current || current.price !== price || buyBlock(current)) {
      toast('İlanı ve bakiyeni yeniden kontrol et.');
      return reload();
    }
    view.buying = true;
    try {
      const r = await run('market.buy', { id: offer.id });
      if (r) toast(`${itemName(r.item)} satın alındı.`);
      if (cur() === view) await reload();
    } finally { view.buying = false; }
  }, 'Satın al');
};
ACT.marketCancel = async d => { if (await run('market.cancel', { id: d.id })) reload(); };
// Fiyat kutusu bandın dışına çıkamaz: odak kaybında en yakın sınıra çekilir (sunucu ayrıca doğrular: guard.js priceBounds)
document.addEventListener('change', e => { const el = e.target; if (el?.id !== 'mprice' || !el.dataset.max) return; const v = Math.floor(+el.value.replace(/\D/g, '')), mn = +el.dataset.min, mx = +el.dataset.max; const c = Math.min(mx, Math.max(mn, v || mn)); if (c !== v) { el.value = c; el.dispatchEvent(new Event('input', { bubbles: true })); toast(`Fiyat bandı: ${fmt(mn)} – ${fmt(mx)} akçe.`); } });
document.addEventListener('input', e => { if (e.target?.id !== 'pzq') return; MV.q = e.target.value; MV.pg = 0; if (document.getElementById('pztablo')) return pzTabloYenile(); const el = document.getElementById('pzlist'); if (el && cur()?.data?.listings) el.innerHTML = pzListHtml(cur().data.listings); });

const pzBadges = it => { const B = itemBase(it.b), n = subCount(it); return `${n ? `<span class="pz-b pz-sb">Yan stat ×${n}</span>` : ''}${B.set ? `<span class="pz-b pz-st">Set: ${esc(B.set)}</span>` : ''}${it.r ? '<span class="pz-b pz-rf">Su verilmiş</span>' : ''}`; };
const pzRows = all => {
  const q = MV.q.trim().toLocaleLowerCase('tr');
  return all.filter(l => {
    const B = itemBase(l.item.b), g = gradeOf(l.item.b, l.item.g);
    return (MV.kind === 'all' || B.kind === MV.kind || (MV.kind === 'weapon' && B.kind === 'shield')) && (MV.rar === 'all' || g === +MV.rar) && (MV.cls === 'all' || !B.cls || B.cls.includes(MV.cls)) && (!q || itemName(l.item).toLocaleLowerCase('tr').includes(q));
  }).sort((a, b) => MV.sort === 'lo' ? a.price - b.price : MV.sort === 'hi' ? b.price - a.price : b.exp - a.exp);
};
// B3 (P35-031/032 Pazar): sütun başlıklı ilan tablosu + sayfalama + sağda "Seçili Eşya" paneli. Satır sayısı ekran yüksekliğine göre (tam satır).
// B3 T5: ilk çizimde tahmin; çizimden sonra gövde yüksekliği ölçülür ve tam satır sayısına (en az 44 px satır + 2 px ara) yuvarlanır (pzOlc)
let PZN = 0;
const pzPer = () => PZN || (innerHeight < 390 ? 3 : innerHeight < 470 ? 4 : 6);
const pzOlc = () => {
  const body = document.querySelector('#win #pzlist.pz-tbody');
  if (!body?.clientHeight) return;
  const rowHeight = Math.max(46, Math.min(innerHeight, innerWidth) * .109);
  const count = Math.max(1, Math.min(6, Math.floor((body.clientHeight - 2) / rowHeight)));
  if (count === pzPer()) return;
  // Ekran döndüğünde ayrıntı ve satın alma düğmesi aynı ilanda kalmalı.
  const selected = pzRows(cur()?.data?.listings || []).findIndex(l => l.id === MV.bsel);
  if (selected >= 0) MV.pg = Math.floor(selected / count);
  PZN = count;
  pzTabloYenile();
};
function pzStatRows(it) {
  return Object.entries(mainStats(it)).map(([k, v]) => { const val = fmtStat(k, v), t = isCoef(k) ? `${STAT_LABEL[k]} ${val}` : statText({ [k]: v }, it), lb = t.endsWith(val) ? t.slice(0, -val.length).trim() : t;
    return `<div class="pz-sr"><span>${esc(lb)}</span><b>${t.endsWith(val) ? esc(val) : ''}</b></div>`; }).join('');
}
function pzSecili(l) {
  if (!l) return '<aside class="pz-secili nil"><h3>Seçili Eşya</h3><p class="mut">Bir ilana dokun: eşyanın bilgileri burada açılır.</p></aside>';
  const it = l.item, B = itemBase(it.b), g = gradeOf(it.b, it.g), reason = buyBlock(l);
  return `<aside class="pz-secili g${g}"><h3>Seçili Eşya</h3><button class="pz-more" data-a="pzMore" aria-controls="pz-detail" hidden>Seçili Eşya</button><div id="pz-detail" class="pz-sbody" tabindex="0" role="region" aria-label="İlan ayrıntıları"><div class="pz-sh">${ico(it, 'lg')}<div class="grow"><span class="gn g${g}">${esc(itemName(it))}</span><span class="pz-srar">${rarTag(g)} <span class="mut">Sv. ${B.req}</span></span></div></div>
    <div class="pz-ss">${pzStatRows(it)}</div>${subCount(it) ? subSection(it) : ''}${B.set || it.r ? `<div class="pz-bd">${B.set ? `<span class="pz-b pz-st">Set: ${esc(B.set)}</span>` : ''}${it.r ? '<span class="pz-b pz-rf">Su verilmiş</span>' : ''}</div>` : ''}
    <p class="pz-ssat">Satıcı: <b>${esc(l.name)}${l.mine ? ' (sen)' : ''}</b> · <span class="mut">Kalan: ${clockText(l.exp - now())}</span></p><p class="pz-stx mut">Bugünkü işlem ${used('tx')}/${MARKET.dailyTx}</p></div>
    <div class="pz-sal"><b class="price">${ri('akce')} ${Number.isFinite(l.price) ? fmt(l.price) : '—'} <small>Akçe</small></b><button class="btn green" data-a="marketBuy" data-id="${esc(String(l.id))}" ${reason ? 'disabled' : ''}>${reason || 'Satın al'}</button></div></aside>`;
}
function pzTablo(all) {
  const rows = pzRows(all), per = pzPer(), pn = Math.max(1, Math.ceil(rows.length / per)); MV.pg = Math.min(MV.pg, pn - 1);
  const pg = rows.slice(MV.pg * per, MV.pg * per + per); if (!pg.some(l => l.id === MV.bsel)) MV.bsel = pg[0]?.id ?? null;
  const sel = pg.find(l => l.id === MV.bsel); requestAnimationFrame(pzWatch);
  const body = pg.length ? pg.map(l => { const g = gradeOf(l.item.b, l.item.g); return `<button class="pz-tr g${g}${l.id === MV.bsel ? ' on' : ''}${l.mine ? ' dim' : ''}" data-a="pzSec" aria-pressed="${l.id === MV.bsel}" data-id="${l.id}"><span class="pz-te">${ico(l.item)}<span class="gn g${g}">${esc(itemName(l.item))}</span></span><span class="pz-tv">${itemBase(l.item.b).req}</span><span class="pz-ts">${esc(l.name)}${l.mine ? ' (sen)' : ''}</span><b class="pz-tf price">${Number.isFinite(l.price) ? fmt(l.price) : '—'} ${ri('akce')}</b></button>`; }).join('') : `<div class="mut pz-empty" role="status">${all.length
    ? 'Bu süzgeçte ilan yok. <button class="btn" data-a="pzClear">Filtreleri temizle</button>'
    : 'Henüz açık ilan yok.'}</div>`;
  const pager = `<button data-a="pzSayfa" data-pg="${MV.pg - 1}" ${MV.pg > 0 ? '' : 'disabled'} aria-label="Önceki sayfa">‹</button><span class="pz-sno"><b>${MV.pg + 1} / ${pn}</b><small>${rows.length} ilan</small></span><button data-a="pzSayfa" data-pg="${MV.pg + 1}" ${MV.pg < pn - 1 ? '' : 'disabled'} aria-label="Sonraki sayfa">›</button>`;
  return { pager, html: `<div class="pz-liste" style="--pz-per:${per}"><div class="pz-th"><span>Eşya</span><span>Sv.</span><span>Satıcı</span><span>Fiyat</span></div><div id="pzlist" class="pz-tbody">${body}</div></div>${pzSecili(sel)}` };
}
// Pencere geçişi ve yön değişimi tamamlanınca kalan alanı yeniden ölç.
const pzMeasure = () => { pzOlc(); pzFit(); pzTasma(); };
const pzSize = window.ResizeObserver ? new ResizeObserver(pzMeasure) : null;
function pzWatch() {
  if (!pzSize) return pzMeasure();
  pzSize.disconnect();
  const panel = document.querySelector('#win .pz-secili');
  if (panel) pzSize.observe(panel);
}
// B3 T9: Seçili Eşya gövdesi taşıyorsa sığan son TAM satırın altında kesilir (yarım stat satırı ve ▾ ile çakışma kalmaz; Çanta ivFit ile aynı yol)
const PZ_SATIR = '.pz-sh, .pz-sr, .sbx > :not(h4), .pz-bd, .pz-ssat, .pz-stx'; // kutu başlığı tek başına son satır olmaz
function pzFit() {
  const b = document.querySelector('#win .pz-sbody'); if (!b) return;
  if (b.classList.contains('pzfit')) { b.classList.remove('pzfit'); b.style.removeProperty('height'); }
  const more = b.parentElement.querySelector('.pz-more');
  more.hidden = true;
  const full = b.clientHeight;
  if (b.scrollHeight <= full + 1) return;
  more.hidden = false;
  const H = b.clientHeight;
  const rect = b.getBoundingClientRect(), rotated = document.documentElement.classList.contains('rot'); let best = 0;
  for (const e of b.querySelectorAll(PZ_SATIR)) { const r = e.getBoundingClientRect(); if (!r.height) continue; const alt = (rotated ? rect.right - r.left : r.bottom - rect.top) + b.scrollTop - b.clientTop; if (alt <= H + 0.5 && alt > best) best = alt; }
  if (best < 24) return;
  b.classList.add('pzfit'); b.style.height = `${Math.round(best)}px`;
}
const pzTasma = () => {
  const b = document.querySelector('#win .pz-sbody');
  const more = b?.parentElement.querySelector('.pz-more');
  if (!more || more.hidden) return;
  const end = b.scrollTop + b.clientHeight >= b.scrollHeight - 1;
  const direction = end ? 'up' : 'down';
  if (more.dataset.dir === direction) return;
  more.dataset.dir = direction;
  more.setAttribute('aria-label', end ? 'Eşya bilgilerinin başına dön' : 'Eşya bilgilerinin devamını göster');
};
ACT.pzMore = () => {
  const b = document.querySelector('#win .pz-sbody');
  if (!b) return;
  b.scrollTop = b.scrollTop + b.clientHeight >= b.scrollHeight - 1 ? 0 : b.scrollTop + Math.max(1, b.clientHeight - 16);
  pzTasma();
};
document.addEventListener('scroll', e => { if (e.target?.classList?.contains('pz-sbody')) pzTasma(); }, true);
function pzTabloYenile() { const el = document.getElementById('pztablo'), sy = document.getElementById('pzsayfa'), L = cur()?.data?.listings; if (!el || !L) return; const T = pzTablo(L); el.innerHTML = T.html; if (sy) sy.innerHTML = T.pager; }
// B3 T4 entegrasyon: satır sayısı ekran yüksekliğine bağlı; pencere açıkken boyut değişince (döndürme, kabul çekiminin 880 → 667 küçültmesi) tablo yeniden kurulur (yarım satır kalmaz)
addEventListener('resize', () => requestAnimationFrame(() => {
  if (!document.querySelector('#win #pzlist.pz-tbody')) return;
  pzMeasure();
}));
function pzListHtml(all) {
  const rows = pzRows(all);
  if (!rows.length) return '<p class="mut pz-empty">Bu süzgeçte ilan yok.</p>';
  return `<div class="pz-grid">${rows.map(l => `<div class="pz-card g${gradeOf(l.item.b, l.item.g)} ${l.mine ? 'dim' : ''}"><div class="pz-top">${ico(l.item, 'lg')}<div class="pz-nm">${itemLine(l.item)}</div></div>
    <div class="pz-bd">${pzBadges(l.item)}</div>
    <div class="pz-bot"><span class="mut">${esc(l.name)}${l.mine ? ' (sen)' : ''}</span><b class="price">${ri('akce')} ${Number.isFinite(l.price) ? fmt(l.price) : '—'}</b><button class="btn sm green" data-a="marketBuy" data-id="${l.id}" ${!l.mine && S.akce >= l.price ? '' : 'disabled'}>Al</button></div></div>`).join('')}</div>`;
}
function listingDetail(it) {
  const rules = `<details class="listing-rules"><summary>İlan koşulları</summary><div class="hint">İlan ${MARKET.hours} saat açık kalır. İlan ücreti %${MARKET.listFee * 100} (iade edilmez), ${taxText(S.faction)}. Satılınca akçe postana düşer. Yuva: ${S.market.ids.length}/${MARKET.slots} · bugünkü işlem: ${used('tx')}/${MARKET.dailyTx}</div></details>`;
  if (!it) return `<div class="listing-copy"><p>İlana koyacağın eşyayı seç.</p>${rules}</div>`;
  const head = `<div class="pz-sellbox">${ico(it, 'lg')}<div class="grow">${itemLine(it)}</div></div>`;
  if (it.nt) return `<div class="listing-copy">${head}
    <p class="pb-ntx">${ri('lock')} <b>Bağlı eşya.</b> Bu eşyayı pazara koyamazsın. Tüccara satabilirsin.</p>${rules}</div>`;
  const B = priceBounds(it), ref = Math.min(B.max, Math.max(B.min, fairValue(it)));
  return `<div class="listing-copy">${head}
      <div class="pz-bd">${pzBadges(it)}</div>
      <div id="mnet" aria-live="polite">${netLine(ref, S.faction)}</div>
      <div class="pz-price">
        <div class="pb-band">Fiyat aralığı <b>${fmt(B.min)} – ${fmt(B.max)}</b> akçe</div>
        <div class="pz-range"><button data-a="pzSet" data-v="${B.min}">En düşük ${fmt(B.min)}</button>
          <button data-a="pzSet" data-v="${ref}">Önerilen ${fmt(ref)}</button>
          <button data-a="pzSet" data-v="${B.max}">En yüksek ${fmt(B.max)}</button></div>
      </div>${rules}</div>
    <div class="listing-post">
      <label>${ri('akce')}<input type="text" aria-label="İlan fiyatı (akçe)" inputmode="numeric" id="mprice" value="${ref}" data-min="${B.min}" data-max="${B.max}"></label>
      <button class="btn red" data-a="marketSell">İlana koy</button>
    </div>`;
}
function pazarPage() {
  if (locked('market')) return `<div class="pz-note">Oyuncu pazarı seviye ${UNLOCK.market} olunca açılır. O zamana dek fazla eşyanı yandaki tezgâhta <b>${NPC.merchant.name}</b>’a satabilir, ondan silah ve zırh alabilirsin.</div><div class="mbtns"><button class="btn green" data-a="tuccar">${ri('cart')} Tüccar’a git</button></div>`;
  const D = cur().data, subs = pzSub(MV.sub, [['buy', 'Satın al', 'market'], ['sell', 'Sat · İlan aç', 'pricetag'], ['mine', `İlanlarım ${S.market.ids.length}/${MARKET.slots}`, 'list']], 'marketSub');
  if (MV.sub === 'sell') {
    const eq = equippedIds(S), items = sortedItems().filter(x => !eq.has(x.id)), it = itemOf(S, MV.sel);
    return `${subs}
      <div class="listing-detail"><div class="listing-item">${listingDetail(it)}</div></div>
      ${invGrid(items, { act: 'marketPick', sel: MV.sel, empty: 'Satılabilecek (kuşanılmamış) eşyan yok.' })}`;
  }
  if (!D) return subs + loading;
  if (MV.sub === 'mine') return `${subs}<div class="hint">Yuva: ${D.used}/${D.slots}. Süresi dolan eşya çantana döner; satılanların akçesi <b>Posta</b>'ya düşer.</div>${D.listings.length ? `<div class="pz-grid">${D.listings.map(l => `<div class="pz-card g${gradeOf(l.item.b, l.item.g)}"><div class="pz-top">${ico(l.item, 'lg')}<div class="pz-nm">${itemLine(l.item)}</div></div><div class="pz-bd">${pzBadges(l.item)}</div><div class="pz-bot"><span class="mut">Kalan: ${clockText(l.exp - now())}</span><b class="price">${ri('akce')} ${fmt(l.price)}</b><button class="btn sm" data-a="marketCancel" data-id="${l.id}">Geri çek</button></div></div>`).join('')}</div>` : '<div class="pz-empty" role="status">Açık ilanın yok. <button class="btn" data-a="marketSub" data-k="sell">İlan aç</button></div>'}`;
  const KIND = [['all', 'Tümü', 'bag'], ['weapon', 'Silah', 'atk'], ['armor', 'Zırh', 'armor'], ['jewel', 'Takı', 'jewel']], RAR = [['all', 'Nadirlik'], ['0', 'Standart'], ['1', 'Nadir'], ['2', 'Eşsiz']], T = pzTablo(D.listings);
  return `${subs}<div class="pz-filters">${pzSub(MV.kind, KIND, 'marketKind')}${pzSel(MV.kind, KIND, 'marketKind', 'Eşya türü')}${pzSel(MV.rar, RAR, 'marketRar', 'Nadirlik')}${pzSel(MV.cls, [['all', 'Sınıf'], ...CLASS_KEYS.map(c => [c, CLASSES[c].name])], 'marketCls', 'Sınıf')}<div class="pz-sayfa" id="pzsayfa" aria-label="Sayfa">${T.pager}</div>
    <div class="pz-find"><input type="search" id="pzq" aria-label="Eşya ara" placeholder="Eşya ara…" value="${esc(MV.q)}" autocomplete="off">${pzSel(MV.sort, [['new', 'Yeni'], ['lo', 'Fiyat ↑'], ['hi', 'Fiyat ↓']], 'marketSort', 'Sıralama')}</div></div>
    <div id="pztablo" class="pz-tablo">${T.html}</div>`;
}

// ---- Tüccar ----
const nextDay = () => (dayKey(now()) + 1) * 86400000 - 3 * 3600000;
// Dükkânlarda miktar metni ve doluluk aynı canlı değerden gelir.
const shelfStock = (label, remaining, max) => {
  const amount = max > 0 ? Math.max(0, Math.min(100, remaining * 100 / max)) : 0;
  return `<small class="shelf-stock" style="--stock:${amount}%">${esc(label)}</small>`;
};
const shelfPrice = amount => `<span class="shelf-price">${fmt(amount)} Akçe</span>`;
// R017 · Malzeme stoğu ve satışlar aynı dükkânın iki ayrı sekmesidir.
function halvorPage(SH, C) {
  const satis = TV.sub === 'sell', src = kisiUrl('npc:halvor') || 'img/ik/gorsel/halvor.webp';
  const msg = TV.soz || (satis ? C.sellSay : TV.greet || C.say);
  const tabs = C.tabs.map(([k, label]) => `<button data-a="tcSub" data-k="${k}" aria-pressed="${TV.sub === k}">${esc(label)}</button>`).join('');
  const say = `<div class="hv-dialog">${esc(msg)}</div>`;
  const stok = x => npcLeft(S, x.id, x.max);
  const sanat = x => {
    const u = r4Url(x.icon === 'toz' ? 'ui:ikon-ors-tozu-kesesi_256' : 'ui:icon_stone0_kaba_bilegi_256');
    return u ? `<img alt="" src="${u}">` : riBuyuk(x.icon);
  };
  const goods = () => {
    const item = SH.mats.find(x => x.id === TV.goods) || SH.mats[0];
    const n = stok(item), reason = !n ? 'Bugün tükendi' : S.akce < item.price ? 'Akçe yetersiz' : '';
    const list = SH.mats.map(x => {
      const left = stok(x);
      return `<button data-a="hvSec" data-id="${x.id}" aria-pressed="${x === item}">
        <span class="hv-art">${sanat(x)}</span><b>${esc(x.name)}</b>
        ${shelfPrice(x.price)}${shelfStock('Stok ' + left + '/' + x.max, left, x.max)}</button>`;
    }).join('');
    return `<div class="hv-wares"><div class="hv-shelf" role="group" aria-label="Tezgâhtaki malzemeler">${list}</div>
      <div class="hv-detail" aria-live="polite"><span class="hv-art">${sanat(item)}</span>
        <b>${esc(item.name)}</b><span>${esc(item.desc)}</span>
        <span>Günlük stok ${n}/${item.max}</span>
        <button data-a="tcBuy" data-id="${item.id}" ${reason || cur()?.buying ? 'disabled' : ''}>${reason || 'Satın al · ' + fmt(item.price) + ' Akçe'}</button>
      </div></div>`;
  };
  return `<div class="hv-shop"><div class="hv-owner"><img src="${src}" alt="${esc(C.name)}">${say}</div>
    <div class="hv-counter"><div class="hv-tabs">${tabs}</div>${satis ? merchantSale() : goods()}</div></div>`;
}
ACT.hvBilgi = d => {
  const it = shopSellable().find(x => x.id === +d.id);
  if (it) showModal(`<h2>Eşya ayrıntıları</h2><div class="in">${itemCard(it)}</div>`);
};
// Raf değiştiğinde yerinde kalan seçeneğe klavye odağını geri ver.
function redrawShelf() {
  const active = document.activeElement;
  const keep = active?.matches('#page button[data-a]:focus-visible');
  redraw();
  if (!keep || active.isConnected || document.activeElement !== document.body) return;
  const button = [...document.querySelectorAll('#page button[data-a]:enabled')].find(el =>
    ['a', 'id', 'k', 'key', 'n'].every(attr => el.dataset[attr] === active.dataset[attr]));
  button?.focus({ preventScroll:true });
}
ACT.hvSec = d => { TV.goods = d.id; redrawShelf(); };
function merchantSale() {
  const items = shopSellable(), ids = new Set(items.map(x => x.id));
  for (const id of TV.pick) if (!ids.has(id)) TV.pick.delete(id);
  const count = items.filter(x => x.g === 0 && !x.p && !x.r).length, fish = fishBagValue(S);
  return `<div class="hv-sell">
    <div class="hv-actions">
      <button data-a="tcPlain" ${count ? '' : 'disabled'}>Sıradanları sat (${count})</button>
      <button data-a="tcPickG" data-g="0">Standartları seç</button>
      <button data-a="tcPickG" data-g="-1">Temizle</button>
      ${fish ? `<button data-a="balikSat">Balıkları sat (+${fmt(fish)})</button>` : ''}
    </div>
    <div class="hv-bag">
      ${invGrid(items, { act: 'tcPick', sel: TV.pick, note: x => fmt(sellPrice(x)), empty: 'Satılabilecek eşyan yok.' })}
      <div class="hv-inspect">${merchantDetail(items)}</div>
    </div>
    <div class="hv-total" aria-live="polite">${merchantTotal(items)}</div>
    </div>`;
}
function merchantDetail(items) {
  const focus = items.find(x => x.id === TV.last);
  return `${focus ? `<button class="hv-summary" data-a="hvBilgi" data-id="${focus.id}">
        <b>${esc(itemName(focus))}</b><span>${fmt(sellPrice(focus))} Akçe · Ayrıntılar</span></button>` : ''}
        <div class="hv-full">${itemCard(focus)}</div>`;
}
function merchantTotal(items) {
  const sel = items.filter(x => TV.pick.has(x.id)), total = sel.reduce((a, x) => a + sellPrice(x), 0);
  return `<span>Çanta ${S.items.length}/${BAG_LIMIT}</span>
      <button data-a="tcSell" ${sel.length ? '' : 'disabled'}>${sel.length ? `${sel.length} eşyayı sat · +${fmt(total)} Akçe` : 'Eşya seç'}</button>`;
}
function updateMerchant() {
  const root = $('#page .hv-sell');
  if (!root) return redraw();
  const items = shopSellable();
  syncInventoryChecks(root.querySelector('.ivg'), TV.pick);
  const card = root.querySelector('.hv-inspect');
  card.innerHTML = merchantDetail(items);
  card.scrollTop = 0;
  root.querySelector('.hv-total').innerHTML = merchantTotal(items);
}
// R018. Seçim yalnız arayüzde tutulur. Alım kimliği ve stok ticaret katmanından gelir.
const stalls = ['silah','zirh','taki'];
ACT.stallOpen = d => { if (stalls.includes(d.k)) { if (d.k === TV.shop && TV.sub !== "sell") return; openShop(d.k); } };
ACT.stallInspect = d => {
  const grid = $('#win .stall-grid');
  if (!grid) return;
  const choice = [...grid.querySelectorAll('.stall-item')].find(el => el.dataset.id === d.id);
  if (!choice || choice.getAttribute('aria-pressed') === 'true') return;
  TV.inspect.set(grid.dataset.listScroll, d.id);
  redrawShelf();
};
function stallPage(SH, C) {
  const shop = TV.shop, selling = TV.sub === 'sell', jewels = shop === 'taki';
  const spec = shop === 'zirh', denied = jewels && locked('market');
  const tabs = stalls.map(k => `<button data-a="stallOpen" data-k="${k}" aria-pressed="${k === shop && !selling}">${esc(SHOPS[k].name)}</button>`).join('');
  const banner = `<div class="stall-tabs" role="group" aria-label="Tezgâhlar">${tabs}<button data-a="tcSub" data-k="sell" aria-pressed="${selling}">Tüccara sat</button></div>`;
  const heading = `<div class="stall-owner"><div class="stall-face">${shopFace(C)}</div>
    <div><b>${esc(C.name)}</b>${selling ? `<span>${esc(TV.soz || C.sellSay)}</span>` : ''}</div></div>`;
  if (selling) return `<section class="stalls">${banner}<div class="stall-sell hv-counter">${heading}${merchantSale()}</div></section>`;
  const list = cur()?.data?.listings;
  const products = jewels ? (denied || !list ? [] : pzRows(list).map(x => ({ ...x, left:1 }))) :
    (spec ? SH.armors.filter(x => TV.cls === 'all' || x.cls === TV.cls) :
    SH.weapons.filter(x => (itemBase(x.b).kind === 'shield') === (TV.sub === 'shields')))
      .map(x => ({ ...x, item:{ b:x.b, g:0, p:0 }, left:npcLeft(S,x.id) }));
  // Seçim ve kaydırma aynı rafı izler. Listeden kalkan bir ilan satın alınamaz.
  const position = ['stall', shop, TV.sub, spec ? TV.cls : 'all'].join('-');
  const selected = TV.inspect.get(position);
  const choice = products.find(x => String(x.id) === selected) || products[0];
  const rail = (keys, act, value) => `<div class="stall-filter" role="group" aria-label="Raf filtreleri">${keys.map(([id,label]) =>
    `<button data-a="${act}" data-k="${id}" aria-pressed="${id===value}">${esc(label)}</button>`).join('')}</div>`;
  const filters = jewels ? '' : spec ? rail([['all','Hepsi'],...CLASS_KEYS.map(k => [k,CLASSES[k].name])],'tcCls',TV.cls)
    : rail(C.tabs.filter(([k]) => k !== 'sell'),'tcSub',TV.sub);
  const empty = denied ? `Takı tezgâhı seviye ${UNLOCK.market} olunca açılır.` :
    jewels ? (list ? 'Takı ilanı yok.' : 'İlanlar yükleniyor…') : spec ? 'Bu sınıfın rafı bugün boş.' : 'Bu rafta eşya yok.';
  const price = x => Number.isFinite(x.price) ? fmt(x.price) + ' Akçe' : '—';
  const cards = products.map(x => `<button class="stall-item" aria-controls="stall-info" data-a="stallInspect" data-id="${esc(String(x.id))}" aria-pressed="${x === choice}">
    <span class="stall-art">${ico(x.item,'lg')}</span><span><b>${esc(itemName(x.item))}</b>
    <small>${esc(jewels ? x.name : x.left ? 'Standart' : 'Tükendi')} · <span class="shelf-price">${price(x)}</span></small></span></button>`).join('');
  const vacancies = products.length > 0 ? Array.from({ length: Math.max(0, 6 - products.length) },
    () => '<div class="stall-vacant" aria-hidden="true"><b>Boş tezgâh yuvası</b><small>Ürün yok</small></div>').join('') : '';
  const note = jewels ? 'Takı ilanları oyunculara aittir. Pazar kuralları geçerlidir.' :
    spec ? 'Zırh rafı her gün değişir. Yenilenmeye ' + clockText(nextDay() - now()) + ' var.' : 'Her üründen günde ' + NPC_DAILY + ' tane alınabilir.';
  let details = '';
  if (choice) {
    const {item, left, mine} = choice, base = itemBase(item.b);
    const reason = jewels ? buyBlock(choice) : mine ? 'Kendi ilanın' : !left ? 'Stok tükendi' : !Number.isFinite(choice.price) ? 'Satışa kapalı' : S.akce < choice.price ? 'Akçe yetersiz' : '';
    const action = jewels ? 'marketBuy' : tutorialBuy() && CLASSES[choice.id] ? 'npcBuy' : 'tcBuy';
    const tags = jewels ? pzBadges(item) : [base.cls?.map(c => CLASSES[c].name).join(' · '),base.set,'Stok ' + left].filter(Boolean).map(s=>`<span>${esc(s)}</span>`).join('');
    details = `<div class="stall-description"><span class="stall-art">${ico(item,'lg')}</span>
      <div class="stall-line">${itemLine(item)}</div><div class="stall-tags">${tags}</div>
      ${jewels ? '<span>' + esc(choice.name) + '</span>' : ''}<small>${note}</small>
      <span class="stall-greeting">${esc(TV.soz || C.say)}</span></div>
      <button class="stall-pay" data-a="${action}" data-id="${esc(String(choice.id))}" ${reason || cur()?.buying ? 'disabled' : ''}>
       ${reason || 'Satın al'} · ${price(choice)}</button>`;
  }
  return `<section class="stalls">${banner}
    <div class="stall-main"><section class="stall-shelf${filters ? '' : ' single'}">${heading}${filters}
      <div class="stall-grid" data-list-scroll="${position}" role="group" tabindex="0" aria-label="${esc(C.title)}">${cards || '<p>' + empty + '</p>'}${vacancies}</div>
    </section><aside class="stall-side" id="stall-info" aria-live="polite"><b>Seçili eşya bilgisi</b>${details || '<p>' + note + '</p>'}</aside></div></section>`;
}
function tuccarPage() {
  const SH = merchantShelves(S, now()), C = shopOf();
  return TV.shop === 'halvor' ? halvorPage(SH, C) : stallPage(SH, C);
}
ACT.tcSub = d => { TV.sub = d.k; if (TV.shop === 'taki' && d.k === 'jewels') { const w = cur(); if (w) w.data = null; redrawShelf(); reload(); } else redrawShelf(); };
ACT.tcCls = d => { TV.cls = d.k; redrawShelf(); };
ACT.tcBuy = d => buyAtStall(d, tezgahSoz);
async function maelisSale(type, payload, announce) {
  const view = cur();
  if (!view || view.buying) return;
  const button = document.querySelector('#page :is([data-a=tcPot],[data-a=ikScroll]):focus-visible');
  view.buying = true;
  for (const el of document.querySelectorAll('#page :is([data-a=tcPot],[data-a=ikScroll])')) el.disabled = true;
  try {
    const result = await run(type, payload);
    if (result && cur() === view) announce(result);
  } finally {
    delete view.buying;
    if (cur() === view) {
      redrawShelf();
      if (button && document.activeElement === document.body) {
        const target = document.querySelector('#page .ap-buy:enabled') || document.querySelector('#page .ap-item[aria-pressed=true]');
        target?.focus({ preventScroll:true });
      }
    }
  }
}
ACT.tcPot = d => maelisSale('npc.pot', { k: d.k, n: +d.n }, r => { toast(`${POT[r.k].name} ×${r.n} alındı (elinde ${r.have}).`); });
ACT.tcPick = d => { const id = +d.id; TV.pick.has(id) ? TV.pick.delete(id) : TV.pick.add(id); TV.last = id; updateMerchant(); };
ACT.tcPickG = d => { const g = +d.g; TV.pick = new Set(g < 0 ? [] : shopSellable().filter(x => x.g <= g && !x.p && !x.r).map(x => x.id)); updateMerchant(); };
ACT.tcSell = async () => { const r = await run('npc.sell', { ids: [...TV.pick] }); tezgahSoz(!!r); if (!r) redraw(); if (r) { TV.pick.clear(); toast(`+${fmt(r.akce)} akçe`); redraw(); } };
ACT.tcPlain = () => { const ids = shopSellable().filter(x => x.g === 0 && !x.p && !x.r).map(x => x.id), total = ids.reduce((a, id) => a + sellPrice(itemOf(S, id)), 0);
  confirmBox('Sıradanları sat', `${ids.length} Standart, artısız eşya tüccara ${fmt(total)} akçeye satılacak.`, async () => { const r = await run('npc.sell', { ids }); if (r) { TV.pick.clear(); toast(`+${fmt(r.akce)} akçe`); redraw(); } }, 'Sat'); };

// ---------- Posta ----------
// ---------- İksir ve Parşömen (sürüm 13, başkent) ----------
// Eski "Pazar ve Tüccar" binasının yerinde: İksirci Maelis'in dükkânı. İksirler (npc.pot) ve parşömenler (npc.scroll; shared/npc.js).
const IV = { tab: 'pots' };
// İksirci (özgün çizim): başörtülü eczacı, arkada renkli şişeli raf, tezgâhta havan ve rulo parşömenler
const IKSIRCI_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="8" fill="#1e2a26"/><rect x="4" y="8" width="56" height="3" fill="#6a4526"/><rect x="4" y="24" width="56" height="3" fill="#6a4526"/>'
  + [[9, '#ff6a5a'], [17, '#6ab8ff'], [45, '#8ee07a'], [53, '#c9a0ff']].map(([x, c]) => `<rect x="${x - 2.5}" y="13" width="5" height="10" rx="2" fill="${c}"/><rect x="${x - 1.5}" y="11" width="3" height="3" fill="#e9e4d4"/>`).join('')
  + '<path d="M8 64c3-13 12-18 24-18s21 5 24 18z" fill="#2f6a5a"/><path d="M22 50l10 8 10-8" stroke="#e7c75a" stroke-width="2.5" fill="none"/><ellipse cx="32" cy="33" rx="11" ry="12" fill="#e2b48a"/>'
  + '<path d="M19 36c-2-14 5-22 13-22s15 8 13 22c-1-8-5-13-13-13s-12 5-13 13z" fill="#7a3a5a"/><path d="M21 27q11-6 22 0" stroke="#e7c75a" stroke-width="2" fill="none"/>'
  + '<circle cx="28" cy="33" r="1.5" fill="#2a1a08"/><circle cx="36" cy="33" r="1.5" fill="#2a1a08"/><path d="M28 39q4 3 8 0" stroke="#7a2a1a" stroke-width="1.6" fill="none"/></svg>';
// Parşömen simgesi (özgün): iki ucu rulo, ortası yazılı, mumlu mühür
export const scrollSvg = (k = 'energy') => { const c = k === 'arena' ? ['#ff8a5a', '#a8341a'] : ['#7fe08a', '#2f8a3a'];
  return `<svg viewBox="0 0 32 32" class="potsvg" aria-hidden="true"><rect x="7" y="6" width="18" height="20" fill="#f1e2bc" stroke="#6a4a24" stroke-width="1.3"/><rect x="4" y="3.5" width="24" height="4.5" rx="2.2" fill="#d9bf86" stroke="#6a4a24" stroke-width="1.3"/><rect x="4" y="24" width="24" height="4.5" rx="2.2" fill="#d9bf86" stroke="#6a4a24" stroke-width="1.3"/><path d="M10.5 11h11M10.5 14.5h9M10.5 18h7" stroke="#a88a52" stroke-width="1.4" stroke-linecap="round"/><circle cx="22" cy="20" r="3.6" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.2"/><path d="M22 18.3v3.4M20.3 20h3.4" stroke="#fff" stroke-width="1" opacity=".85"/></svg>`; };
const IK_TITLE = `<span class="pz-tt"><span class="pz-por">${IKSIRCI_SVG}</span><span>İksir ve Parşömen</span></span>`;
const ikHead = t => `<div class="pz-head ik-head k-card2"><div class="ik-por">${npcBas('maelis', IKSIRCI_SVG)}</div><div class="grow"><b>${NPC.apothecary.name}</b><p>${ikSoz(t)}</p></div><span class="chip rw">${ri('akce')} ${fmt(S.akce)}</span></div>`;
// R014 · Yalnız dört gerçek ürün. Stok, paket sınırı, ücret ve kilit güncel kayıttan gelir.
const ikSoz = t => t === 'pots' ? 'Kazanda yeni kaynadı! Savaşta bir yudum, turunu bile bitirmez.' : 'Mühürlü parşömenler açtığın an etkisini gösterir.';
function ikMuhur(x, url) {
  const id = 'ap-paper-' + x.icon;
  return `<svg viewBox="0 0 96 96" aria-hidden="true">
    <defs><linearGradient id="${id}" x2=".25" y2="1">
      <stop stop-color="#734025"/><stop offset=".18" stop-color="#fbe3a3"/><stop offset=".54" stop-color="#dfbc77"/>
      <stop offset=".85" stop-color="#b6854b"/><stop offset="1" stop-color="#613114"/>
    </linearGradient></defs>
    <g transform="rotate(13 48 48)" stroke="#633a1c" stroke-width="1.5" fill="url(#${id})">
      <path d="M18 14H72Q85 42 72 77H18Q32 41 18 14Z"/>
      <path d="M14 20C8 7 15 5 19 5H75Q86 6 80 20ZM13 86Q3 75 13 68H76Q85 76 76 86Z"/>
      <path d="M14 10H76M12 74H74" stroke="#ffe6b5"/>
      <path d="M30 28H67M31 33H61M31 38H65M31 43H53M31 48H45" opacity=".75"/>
      <path d="M44 54L35 79L43 74L47 80L55 54Z" fill="#801c17"/>
    </g></svg><img class="ap-seal" src="${url}" alt="">`;
}
function iksirPage23() {
  const pots = npcPots(S), scrolls = npcScrolls(S);
  const items = [
    ...pots.map(x => ({ ...x, key: x.k, iconKey: 'ui:icon_pot_' + x.k + '_256', stock: `Çantada ${x.have}/${POT.max}`,
      info: `Anında %${Math.round(x.pct * 100)} ${x.k === 'hp' ? 'can' : 'mana'} yeniler.` })),
    ...scrolls.map(x => ({ ...x, key: x.id, iconKey: x.icon === 'energy' ? 'simge:energy' : 'ui:icon_arena_meydan_256',
      stock: x.lock ? `Sv. ${x.lock} gerekli` : `Bugün ${x.left}/${x.max}`, info: x.desc }))
  ];
  const sel = items.find(x => x.key === IV.key) || items[0];
  const quantity = sel.k ? IV.n : 1, price = sel.price * quantity;
  const reason = sel.lock ? sel.stock : !sel.k && !sel.left ? 'Günlük sınır doldu' : sel.k && sel.have + quantity > POT.max ? 'İksir sınırı aşılıyor' : S.akce < price ? 'Akçe yetersiz' : '';
  const shelf = items.map(x => {
    const u = r4Url(x.iconKey);
    const icon = x.k ? (u ? `<img src="${u}" alt="">` : potSvg(x.k)) : (u ? ikMuhur(x, u) : scrollSvg(x.icon));
    return `<button class="ap-item" data-a="ikSec" data-key="${x.key}" aria-pressed="${sel === x}">
      <span class="ap-art">${icon}</span><b>${esc(x.name)}</b>
      ${shelfPrice(x.price)}${x.lock ? `<small>${esc(x.stock)}</small>` : shelfStock(x.stock, x.k ? x.have : x.left, x.k ? POT.max : x.max)}</button>`;
  }).join('');
  const counts = POT_PACKS.map(n => `<button data-a="ikAdet" data-n="${n}" aria-pressed="${quantity === n}">×${n}</button>`).join('');
  const src = r4Url('npc:maelis') || 'img/ik/gorsel/maelis.webp';
  const sale = sel.k ? `data-a="tcPot" data-k="${sel.k}" data-n="${quantity}"` : `data-a="ikScroll" data-id="${sel.id}"`;
  return `<div class="ap-shop">
    <div class="ap-artist"><img src="${src}" alt="${esc(NPC.apothecary.name)}"></div>
    <div class="ap-counter">
      <div class="ap-shelf" role="group" aria-label="İksir ve parşömenler">${shelf}</div>
      <div class="ap-info" aria-live="polite"><b>${esc(sel.name)}${quantity > 1 ? ' × ' + quantity : ''}</b> · ${esc(sel.info)}</div>
      <div class="ap-order">
        ${sel.k ? `<div class="ap-count" role="group" aria-label="Adet">${counts}</div>` : '<span>Alındığında hemen açılır.</span>'}
        <button class="ap-buy" ${sale} ${reason || cur()?.buying ? 'disabled' : ''}>${reason || (sel.k ? 'Satın al' : 'Al ve aç') + ' · ' + fmt(price) + ' Akçe'}</button>
      </div>
    </div>
    <details class="ap-guide"><summary>Maelis · Kullanım</summary><div>
      <p>${ikSoz(sel.k ? 'pots' : 'scrolls')}</p>
      <p>İksirler çantada yer kaplamaz. Satılmaz ve takas edilmez. Savaşta sağdaki iki yuvadan içebilirsin. Her türden en çok ${POT.cap} tane, aynı tür için ${POT.cd} tur ara. Meydan ve kuşatmada kullanılamaz.</p>
      <p>Parşömenler anında açılır. Günlük stok 00.00’da yenilenir. Fiyatlar seviyenle artar.</p>
    </div></details></div>`;
}
ACT.ikSec = d => { IV.key = d.key; IV.n = 1; redrawShelf(); };
ACT.ikAdet = d => { if (POT_PACKS.includes(+d.n)) { IV.n = +d.n; redrawShelf(); } };
function iksirPage(t) {
  if (t === 'scrolls') return `${ikHead(t)}<div class="pz-grid ik-grid">${npcScrolls(S).map(x => { const ok = !x.lock && x.left > 0 && S.akce >= x.price;
    return `<div class="pz-card g0 potcard ik-card ${x.lock ? 'dim' : ''}"><div class="pz-top"><span class="potico">${scrollSvg(x.icon)}</span><div class="pz-nm"><b>${x.name}</b><br><span class="mut">${x.desc}</span></div></div>
      <div class="pz-bot"><span class="mut">${x.lock ? `${ri('lock')} Sv. ${x.lock}` : `Bugün ${x.left}/${x.max}`}</span><b class="price">${ri('akce')} ${fmt(x.price)}</b><button class="btn sm ${ok ? 'green' : ''}" data-a="ikScroll" data-id="${x.id}" ${ok ? '' : 'disabled'}>Al</button></div></div>`; }).join('')}</div>
    <p class="mut">Parşömenler alındığı anda açılır, çantada yer kaplamaz. Günlük stok 00:00’da yenilenir; fiyat seviyenle artar.</p>`;
  return `${ikHead(t)}<div class="pz-grid ik-grid">${npcPots(S).map(x => `<div class="pz-card g0 potcard ik-card"><div class="pz-top"><span class="potico">${potSvg(x.k)}</span><div class="pz-nm"><b>${x.name}</b><br><span class="mut">${x.k === 'hp' ? 'Azami canının' : 'Azami mananın'} %${Math.round(x.pct * 100)}’ini hemen yeniler.</span></div></div><div class="pz-bot"><span class="mut">Elinde ${x.have}/${POT.max}</span><b class="price">${ri('akce')} ${fmt(x.price)}</b></div><div class="potbuy">${POT_PACKS.map(n => { const ok = S.akce >= x.price * n && x.have + n <= POT.max; return `<button class="btn sm ${ok ? 'green' : ''}" data-a="tcPot" data-k="${x.k}" data-n="${n}" ${ok ? '' : 'disabled'}>×${n} · ${fmt(x.price * n)}</button>`; }).join('')}</div></div>`).join('')}</div>
    <p class="mut">İksirler çantada yer kaplamaz, satılamaz ve takas edilemez. Savaşta çubuğun sağındaki iki yuvadan içilir: içmek turunu bitirmez; savaş başına her türden en çok ${POT.cap} tane, aynı türü içtikten sonra ${POT.cd} tur bekleme. Meydan ve kuşatmada iksir yoktur. Fiyat seviyenle artar.</p>`;
}
const SCROLL_TAB = '<span class="tico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12a2 2 0 0 1 0 4h-1v10a2 2 0 0 1-2 2H5a2 2 0 0 1 0-4h1z" /><path d="M9 9h5M9 12h5" stroke="#0007" stroke-width="1.4"/></svg></span>';
const POT_TAB = '<span class="tico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v2h-1v3.5c3 1.1 5 3.9 5 7.2C19 19 15.9 22 12 22s-7-3-7-7.3c0-3.3 2-6.1 5-7.2V4H9z"/></svg></span>';
ACT.iksir = d => { if (d?.tab) IV.tab = d.tab === 'scrolls' ? 'scrolls' : 'pots';
  if (document.documentElement.classList.contains('p23')) {
    IV.key = d?.tab === 'scrolls' ? npcScrolls(S)[0].id : npcPots(S)[0].k;
    IV.n = 1;
    v15Yukle('mekan');
    openWin({ title: 'İksir ve Parşömen', displayTitle: 'İksir ve Parşömen · Maelis', scr: 'maelis', render: iksirPage23 });
    return;
  }
  openWin({ title: IK_TITLE, tab: IV.tab, tabs: [{ id: 'pots', label: 'İksirler', small: 'Can · Mana', pre: POT_TAB }, { id: 'scrolls', label: 'Parşömenler', small: 'Enerji · Meydan', pre: SCROLL_TAB }], onTab: t => { IV.tab = t; }, render: iksirPage }); };
ACT.ikScroll = d => maelisSale('npc.scroll', { id: d.id }, r => { const x = npcScrolls(S).find(s => s.id === r.id); toast(`${x ? x.name : 'Parşömen'} açıldı${r.loot?.length ? '' : ': bugün +1 meydan hakkı'}.`); if (r.loot?.length) lootToast(r.loot); });

const MAILTAB = { sys: 'Gelen', rep: 'Raporlar' };
// Sekme rozetleri: sistem postası (alınmamış/silinmemiş) ve okunmamış savaş raporları. Veri yüklenince sekme yazıları güncellenir.
function mailBadges(D) {
  const nav = document.querySelector('#win .tabs'); if (!nav || !D) return;
  const sys = D.mail.length, rep = unreadReports(D.rep, D.rseen);
  hooks.k11PostaN?.(sys); // HUD v11 posta noktası (ui-hub.js)
  for (const [id, n] of [['sys', sys], ['rep', rep]]) { const sp = nav.querySelector(`[data-id="${id}"] > span:not(.tico)`); if (sp) sp.innerHTML = `${MAILTAB[id]}<small${n ? ' class="mail-count"' : ''}>${n ? `${n} ${id === 'rep' ? 'yeni' : 'posta'}` : id === 'rep' ? 'Savaş kayıtları' : 'Sistem postaları'}</small>`; }
}
ACT.mail = d => { repReset(null, true); MAILV.open = null; MAILV.who = null; if (d?.tab !== 'yaz') MAILV.to = null; let first = true; p25bImg(); openWin({ title: 'Posta', scr: 'posta', back: d?.back === 'mzBackDef' ? d.back : null, top: true, tab: d?.tab === 'rep' || d?.tab === 'yaz' ? d.tab : 'sys', tabs: [{ id: 'sys', label: 'Gelen', small: 'Postaların', pre: p25Tab('ic_gelen') }, { id: 'yaz', label: 'Posta Yaz', small: 'Oyuncu, klan, ulus', pre: p25Tab('ic_yaz') }, { id: 'rep', label: 'Raporlar', small: 'Savaş kayıtları', pre: p25Tab('ic_rapor') }],
  onTab: () => repReset(null),
  load: async () => { if (first) { first = false; repReset(d?.sub); } const [m, r] = await Promise.all([run('mail.list'), run('report.list')]); if (!m) return null; return { mail: m.mail, rseen: m.rseen, rep: r || { mine: [], def: [] } }; },
  render: tab => {
    const D = cur().data;
    if (!D) return loading;
    setTimeout(() => mailBadges(D), 0);
    if (tab !== 'rep' && tab !== 'yaz') return inbox(D);
    if (tab === 'rep') repSeen(D);
    return tab === 'rep' ? `<section class="social-room report-room">${reportsTab(D)}</section>` : `<section class="social-room write-room">${writeTab()}</section>`;
  } }); };
function inbox(D) {
  if (!D.mail.length) return '<section class="social-room mail-empty"><i aria-hidden="true"></i><b>Postan boş.</b><p>Pazarda satılan eşyalarının akçesi buraya düşer.</p></section>';
  // 19 Kas: posta listesi kapalı zarflar; dokununca içerik aynı yerde açılır (Geri ile listeye dönülür)
  // B3 (P35 Posta): solda liste, sağda seçili postanın parşömeni yan yana; seçim yoksa ilk posta gösterilir (yalnız görünüm, okundu/silme yan etkisi yok)
  const open = (MAILV.open != null && D.mail.find(m => String(m.id) === String(MAILV.open))) || D.mail[0];
  const gift = m => m.give.length || m.item, subj = m => m.from ? String(m.text || '') : String(trText(m.text || '')); // B3 t4: konu kırpılmaz (tam metin; liste kartı sarar, b3-g3.css); sistem postası çevrilmiş verilir, oyuncu postasına dokunulmaz
  const when = m => (m.at ? new Date(m.at).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' }) : ''); // ay adı seçili dilde
  // B3 tur 3: parşömenin tepesinde posta türü başlığı + gönderen/tarih satırı (P35 Posta); tarih üst şeritten parşömene taşındı
  // B3 V15 (G3): pazar satış postası (sunucu: gönderensiz "Satıldı: <eşya>" + akçe eki) kendi başlığıyla; ekler büyük boyalı simgeyle (riBuyuk, V15-04 ek yuvasında)
  const tur = m => (m.kind === 'p' ? 'Oyuncu postası' : m.kind === 'clan' ? 'Klan postası' : m.kind === 'nation' ? 'Kral postası' : satisPostasi(m) ? 'Pazar postası' : 'Sistem postası');
  const ekChip = l => lootChip(l).replace(/^(<span class="chip rw">)<span class="ri [^>]*>(?:<svg[^]*?<\/svg>|<img[^>]*>)<\/span>/, (x, a) => `${a}${riBuyuk(lootKind(l))}`);
  const detay = `<article class="mlx-open"><header><button class="btn sm" data-a="mailBack">‹ Geri</button></header>
    <div class="mlx-paper"><div class="mlx-seal">${med('mail', 'blue')}</div><div class="mlx-ph"><b>${tur(open)}</b><small>${open.from ? `Gönderen: ${esc(fromLine(open))} · ` : ''}${esc(when(open))}</small></div><p>${esc(open.text)}</p>
    ${gift(open) ? `<div class="mlx-att"><small class="pst-ekler">Ekler</small><div class="chips">${open.give.map(ekChip).join('')}${open.item ? `${ico(open.item)}<span class="chip rw gn g${open.item.g}">${esc(itemName(open.item))}</span>` : ''}</div></div>` : ''}</div>
    <div class="mbtns">${open.kind === 'p' && open.fid ? `<button class="btn" data-a="mailTo" data-id="${esc(open.fid)}" data-name="${esc(open.from)}">Yanıtla</button>` : ''}${gift(open) && !open.system ? (satisPostasi(open) ? `<button class="btn pst-del pst-dis" data-a="mailDelNo" aria-disabled="true">Sil</button>` : `<button class="btn pst-del" data-a="mailDelete" data-id="${esc(open.id)}">Sil</button>`) : ''}<button class="btn ${gift(open) ? 'red pst-claim' : ''}" data-a="mailClaim" data-id="${open.id}">${gift(open) ? 'Ekleri al' : 'Postayı sil'}</button></div></article>`;
  const ekli = D.mail.filter(gift).length;
  return `<div class="mlx-2 social-room"><div class="mlx-sol"><div class="mlx-say"><b>${D.mail.length}</b> posta${ekli ? ` · ${ekli} ekli` : ''}</div><div class="mlx-list" data-list-scroll="mail-inbox">${D.mail.map(m => `<button class="pst-row${gift(m) ? ' gift' : ''}${m === open ? ' on' : ''}" data-a="mailOpen" data-id="${m.id}">${m.item ? ico(m.item) : med('mail', gift(m) ? 'green' : 'blue')}<span class="grow"><b>${esc(subj(m))}</b><small>${m.from ? `${esc(fromLine(m))} · ` : ''}${esc(when(m))}${gift(m) ? ' · eki var' : ''}</small></span><i class="mlx-go" aria-hidden="true">›</i></button>`).join('')}</div>${ekli ? '<button class="btn red mlx-hepsi" data-a="mailClaimAll">Tüm ekleri al</button>' : ''}</div>${detay}</div>`;
}
const MAILV = { open: null, to: null, who: null, friends: null };
// 19 Kas: posta yazma. Alıcı: arkadaş listesi ya da oyuncu kartındaki "Posta yaz"; klan lideri bütün klana, kral bütün ulusa yazabilir
const fromLine = m => (m.kind === 'nation' ? `Kral ${m.from} · ulusa` : m.kind === 'clan' ? `${m.from} · ${m.cname || 'klan'} lideri` : m.from);
function writeTab() {
  if (!MAILV.who) { MAILV.who = {}; Promise.all([run('mail.who'), run('friend.list')]).then(([w, f]) => { MAILV.who = w || {}; MAILV.friends = f?.friends || []; redraw(); }); return loading; }
  const opts = [...(MAILV.who.ruler ? [['nation', 'Bütün ulus (kral postası)']] : []), ...(MAILV.who.clanLeader ? [['clan', 'Bütün klan (lider postası)']] : []),
    ...(MAILV.to ? [[`p:${MAILV.to.id}`, MAILV.to.name]] : []), ...(MAILV.friends || []).filter(f => !MAILV.to || String(f.id) !== String(MAILV.to.id)).map(f => [`p:${f.id}`, f.name])];
  const sel = MAILV.to ? `p:${MAILV.to.id}` : opts[0]?.[0] || '';
  return `<div class="pst-write"><label><small>Alıcı</small><select id="mwTo">${opts.length ? opts.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('') : '<option value="">Arkadaş yok: oyuncu kartından "Posta yaz"</option>'}</select></label>
    <label for="mwText"><small>Mesaj <span id="mwCount" aria-live="off">0/400</span></small><textarea id="mwText" maxlength="400" rows="5" placeholder="Postanı yaz…"></textarea></label>
    <p class="mut">Günlük sınır 20 kişisel, 3 klan (lider), 1 ulus (kral). İletişim bilgisi ve küfür gizlenir.</p>
    <div class="mbtns"><button class="btn red" data-a="mailSend">Postayı Gönder</button></div></div>`;
}
document.addEventListener('input', e => {
  if (e.target.id === 'mwText') $('#mwCount').textContent = e.target.value.length + '/400';
});
ACT.mailTo = d => { if (!d?.name) return; closeModal(); MAILV.to = { id: d.id, name: d.name }; if (!$('#win').hidden && cur()?.title === 'Posta') ACT.tab({ id: 'yaz' }); else ACT.mail({ tab: 'yaz' }); };
ACT.mailSend = async () => {
  const to = $('#mwTo')?.value || '', text = $('#mwText')?.value || '';
  if (!to) return toast('Alıcı seç.');
  const r = to === 'nation' ? await run('mail.nation', { text }) : to === 'clan' ? await run('clan.mail', { text }) : await run('mail.send', { to: to.slice(2), text });
  if (!r) return;
  toast(to === 'nation' ? 'Postan bütün ulusa gönderildi.' : to === 'clan' ? `Postan ${r.sent} klan üyesine gönderildi.` : `Postan ${r.to} adlı oyuncuya gönderildi.`);
  if ($('#mwText')) { $('#mwText').value = ''; $('#mwCount').textContent = '0/400'; }
};
ACT.mailOpen = d => { MAILV.open = d.id; redraw(); };
ACT.mailBack = () => { MAILV.open = null; redraw(); };
// B3: ekli postaların hepsini sırayla alır (her biri ayrı mail.claim; biri reddedilirse — ör. çanta dolu — durur)
ACT.mailClaimAll = async () => { const D = cur().data; if (!D) return; const loot = []; for (const m of D.mail.filter(m => m.give.length || m.item)) { const r = await run('mail.claim', { id: m.id }); if (!r) break; loot.push(...(r.loot || [])); } if (loot.length) lootToast(loot); MAILV.open = null; reload(); };
// O-11: ekli postayı ekleri ALMADAN silme (sunucu mail.delete; ekler verilmez, geri alınamaz → onay kutusu). Sistem postasında
// (hoş geldin, iade: system) düğme yok. mail.list satış postasını işaretlemediği için düğme orada da görünür; sunucu 'mail-listing'
// ile reddeder. Her hata kodu için açık ileti (Türkçe kaynak; İngilizcesi i18n sözlüğünde).
// B3 T7 (ortak): satış postası mail.list'te işaretsiz, ama sunucuda "Satıldı: <eşya>" metniyle YALNIZ ilan satışında (listing) ve
// gönderensiz kurulur (shared/world.js market.mine / market.buy); oyuncu postası hep gönderenlidir → ayırt etmek kesin. O postada Sil
// düğmesi görünür ama devre dışıdır (aria-disabled); dokununca sunucunun ret gerekçesi gösterilir (istek gönderilmez).
const satisPostasi = m => !m.from && /^Satıldı: /.test(String(m.text || ''));
ACT.mailDelNo = () => toast(MAIL_DEL_ERR['mail-listing']);
const MAIL_DEL_ERR = { 'mail-system': 'Sistem postası silinemez; ödülünü alınca kendiliğinden kalkar.', 'mail-listing': 'Satış postası silinemez; önce akçeyi al.', 'no-mail': 'Bu posta bulunamadı.' };
ACT.mailDelete = d => {
  const id = d?.id; if (!id) return;
  confirmBox('Postayı sil', 'Bu posta ekleri alınmadan silinecek; ekler geri gelmez.', async () => {
    try { await act('mail.delete', { id }); toast('Posta silindi.'); MAILV.open = null; }
    catch (e) { toast(MAIL_DEL_ERR[e?.code] || errText(e)); if (e?.code === 'no-mail') MAILV.open = null; }
    reload();
  }, 'Sil');
};
ACT.mailClaim = async d => { const r = await run('mail.claim', { id: d.id }); if (r) { lootToast(r.loot); MAILV.open = null; } reload(); };

// ---------- Şan Divanı ----------
ACT.hall = () => openWin({ title: 'Şan Divanı', render: () => locked('hall') ? lockPage('hall') : `<div class="hint">Meydanda ve seferlerde kazandığın <b>Şan</b> ile karakterine kalıcı Bonus alırsın. Her seviye +%${HALL.pct * 100}. (Elinde ${ri('san')} ${fmt(S.san)} şan)</div>
  ${Object.entries(HALL.stats).map(([k, n]) => { const l = S.hall[k], cost = HALL.cost(l); return `<div class="row">${med(k, k === 'hp' ? 'red' : k === 'atk' ? '' : 'blue')}<span class="tag">${l}/${HALL.max}</span><div class="grow"><b>${n}</b><br><span class="mut">Şu an +%${Math.round(l * HALL.pct * 100)}${l < HALL.max ? ` → +%${Math.round((l + 1) * HALL.pct * 100)}` : ''}</span></div>${l < HALL.max ? `<button class="btn" data-a="hallUp" data-k="${k}" ${S.san >= cost ? '' : 'disabled'}>${ri('san')} ${fmt(cost)} şan</button>` : '<span class="chip">En yüksek</span>'}</div>`; }).join('')}` });
ACT.hallUp = d => doAct('hall.up', { stat: d.k });

// ---------- Kader Çarkı: oranlar açık yazılır ----------
let wheelLast = null, wheelAnim = null; // wheelAnim: kırılmakta olan parçanın türü (animasyon sürerken)
// Parça kırma: kristal titrer, çatlar, parçalanır; ardından çıkan ödül belirir (index.html: .wbrk)
const SHARD_COL = { kor: ['#ff7a2a', '#ffd08a', '#a8240e'], ayaz: ['#6ec8ff', '#e6f7ff', '#1f5f9a'], simsek: ['#c9a0ff', '#fff3a0', '#5a2fa8'] };
const crystal = k => { const [c, l, d] = SHARD_COL[k] || SHARD_COL.kor;
  const frag = (pts, i) => `<polygon class="wf f${i}" points="${pts}" fill="${i % 2 ? c : l}" stroke="${d}" stroke-width="1.5"/>`;
  return `<div class="wbrk" style="--c:${c};--l:${l}"><svg viewBox="0 0 100 120" aria-hidden="true"><g class="wcr"><polygon points="50,6 82,40 70,104 30,104 18,40" fill="${c}" stroke="${d}" stroke-width="3"/><polygon points="50,6 64,40 50,104 36,40" fill="${l}" opacity=".55"/>
    <path class="wck" d="M50 30 L44 52 L56 64 L47 86 M44 52 L30 60 M56 64 L70 58" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>
    <g class="wfr">${frag('50,6 66,24 50,40 36,24', 0)}${frag('66,24 82,40 66,56 54,40', 1)}${frag('36,24 50,40 36,56 18,40', 2)}${frag('54,40 70,58 58,80 46,62', 3)}${frag('36,56 46,62 44,104 30,104', 4)}${frag('58,80 70,104 50,104 52,84', 5)}</g>
    <circle class="wfl" cx="50" cy="55" r="40" fill="#fff"/></svg><b>Parça kırılıyor…</b></div>`; };
// Kader Çarkı: üç mücevher türü (Kor, Ayaz, Şimşek parçası) çarkın yerinde büyük görüntüleriyle durur. Birine dokununca
// o mücevher ortaya gelir ve kırılır; içinden çıkan ödül gösterilir. Oranlar aşağıdaki havuzda açıktır (WHEEL.pool).
const gemArt = (k, big) => { const [c, l, d] = SHARD_COL[k] || SHARD_COL.kor, u = g5url('parca-' + k);
  const p = p24ImgSync('gem_' + k); if (p && !wheelAnim) return `<span class="gem-art gem-p24 ${big ? 'big' : ''}" style="--c:${c}"><img src="${p}" alt="" aria-hidden="true"></span>`; // P24: hazır kristal görseli
  if (u) return `<span class="gem-art gem-png ${big ? 'big' : ''}" style="--c:${c}"><img src="${u}" alt="" aria-hidden="true"></span>`; // GPT Paket 5 çizimi
  return `<svg class="gem-art ${big ? 'big' : ''}" viewBox="0 0 100 120" aria-hidden="true"><defs><radialGradient id="gg${k}" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="${l}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="50" cy="58" r="48" fill="url(#gg${k})"/><polygon points="50,6 82,40 70,104 30,104 18,40" fill="${c}" stroke="${d}" stroke-width="3"/><polygon points="50,6 64,40 50,104 36,40" fill="${l}" opacity=".55"/>
    <polygon points="18,40 82,40 64,40 50,6 36,40" fill="#fff" opacity=".18"/><path d="M28 30 L34 22" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>`; };
// Çarkın ödül dilimleri (B3 Tur 5, G5 isteği): simge ödülün GERÇEK türünden seçilir (WHEEL.pool sırasına bağlı değil):
// bileği taşı kademesine göre stone1/stone2 (İnce/Usta), kademe eşyası kılıç, muska, yakut (gem), eşsiz eşya yıldız. Oran = w / toplam.
// B3 T10 (G5): eşya dilimleri düz kod simgesi (yıldız/kılıç) yerine boyalı ödül sandığı (V13/V15 mevcut varlık)
const WH_IC = x => x.give === 'gear' ? 'sandik' : x.give === 'unique' ? 'sandik7' : x.give?.t === 'stone' ? 'stone' + x.give.g : x.give?.t === 'yakut' ? 'gem' : x.give?.t || 'passive';
const whPct = x => Math.round(100 * x.w / WHEEL.pool.reduce((a, y) => a + y.w, 0));
// R016. Gösterilen dilimler, olasılıklar ve ibrenin hedefi aynı havuzdan okunur.
const whFreePct = x => { const v = 100 * x.w / WHEEL_FREE.pool.reduce((a, y) => a + y.w, 0); return Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','); };
let spinningFree = false, viewFree = false;
// Sabit dış kasnak ve ibre, dönen ödül dilimlerinden ayrıdır.
const wheelRim = `<svg class="destiny-rim" viewBox="-120 -120 240 240" aria-hidden="true">
  <defs>
    <linearGradient id="wheelBrass" x1="0" x2="1" y1="1" y2="0">
      <stop stop-color="#583319"/><stop offset=".3" stop-color="#e6b56a"/><stop offset=".55" stop-color="#865627"/><stop offset=".7" stop-color="#ffe3a2"/><stop offset="1" stop-color="#65411c"/>
    </linearGradient>
    <path id="wheelSpire" d="M-14 -101Q-5 -105 0 -117Q5 -105 14 -101L6 -97 0 -100 -6 -97Z" fill="#2b1a11" stroke="url(#wheelBrass)" stroke-width="1.2"/>
  </defs>
  <circle r="105" fill="#201811" stroke="url(#wheelBrass)" stroke-width="1.6"/>
  <circle r="102" stroke="#c39553" stroke-width="3.3" stroke-dasharray="1.5 5.17" fill="none"/>
  <circle r="99" stroke="#67421d" stroke-width="2" fill="none"/>
  ${Array.from({length:16},(_,i)=>`<g transform="rotate(${22.5 * i})"><use href="#wheelSpire"/>
    <path d="M0 -112L4 -104 0 -97 -4 -104Z" fill="url(#wheelBrass)" stroke="#29160d" stroke-width=".7"/>
    <path d="M0 -110L0 -99 -2 -104Z" fill="#ffe4a0"/></g>`).join('')}
</svg>`;
const whPool = (pool, free) => {
  const n = pool.length;
  const turn = wheelLast ? 360 - wheelLast.index * 360 / n : 0;
  return `<div class="destiny-disc">${wheelRim}<ul class="destiny-ring ${wheelAnim ? 'rolling' : wheelLast ? 'landed' : ''}" data-slices="${n}" style="--landing:${turn}deg" aria-label="Çarkın ödülleri">
    ${pool.map((x, i) => {
      const a = 2 * Math.PI * i / n;
      return `<li title="${esc(x.name)}" class="${i === wheelLast?.index ? 'won' : ''}" style="left:${50 + 29 * Math.sin(a)}%;top:${50 - 29 * Math.cos(a)}%">${riBuyuk(WH_IC(x))}<b>%${free ? whFreePct(x) : whPct(x)}</b></li>`;
    }).join('')}</ul><i class="destiny-pin" aria-hidden="true"></i></div>`;
};
function wheelPanel() {
  if (locked('wheel')) return lockPage('wheel');
  const free = wheelAnim ? spinningFree : wheelLast ? !!wheelLast.free : viewFree;
  const pool = (free ? WHEEL_FREE : WHEEL).pool, remaining = freeSpinLeft(S);
  const stage = wheelAnim ? (free ? '<b class="orbit-note" role="status">Çark dönüyor…</b>' : crystal(wheelAnim))
    : wheelLast ? `<div class="destiny-result" role="status"><b>${esc(pool[wheelLast.index].name)}</b>${lootBox(wheelLast.loot)}
       <button data-a="wheelBack">Çarka dön</button></div>`
    : `<div class="destiny-free">
         <button data-a="spin" data-k="free" ${remaining ? '' : 'disabled'}>${remaining ? 'Ücretsiz çevir' : 'Hak kullanıldı'}<small>${remaining ? 'Günlük hak · ' + remaining + '/' + WHEEL_FREE.perDay : '00:00’da yenilenir'}</small></button>
         <button data-a="wheelFreeInfo" title="Ücretsiz çevirme oranları" aria-label="Ücretsiz çevirme oranları">%</button>
       </div>
       <b class="destiny-cost">Parçayla çevir · ${WHEEL.cost} parça</b>
       <div class="destiny-gems">${Object.entries(SHARDS).map(([k, name]) => {
         const count = S.shards[k] || 0;
         return `<button data-a="spin" data-k="${k}" ${count < WHEEL.cost ? 'disabled' : ''} aria-label="${esc(name)} · ${count}/${WHEEL.cost} parça">
           ${gemArt(k, true)}<span>${esc(name.split(' ')[0])}<small>${count}/${WHEEL.cost}</small></span></button>`;
       }).join('')}</div>
       <div class="destiny-odds">${[true,false].map(f => `<button data-a="wheelPool" data-k="${f ? 'free' : 'shard'}" aria-pressed="${f === free}">${f ? 'Ücretsiz' : 'Parçalı'} · ${f ? WHEEL_FREE.pool.length : WHEEL.pool.length} ödül</button>`).join('')}</div>
       <ul class="destiny-list">${pool.map(x => `<li>${esc(x.name)}<b>%${free ? whFreePct(x) : whPct(x)}</b></li>`).join('')}</ul>`;
  return `<section class="social-room destiny">${whPool(pool, free)}<div class="destiny-card">${stage}</div></section>`;
}
ACT.wheel = () => {
  wheelLast = null; viewFree = freeSpinLeft(S) > 0;
  Promise.all(['gem_kor', 'gem_ayaz', 'gem_simsek'].map(p24Img)).then(() => {
    if (cur()?.title === 'Kader Çarkı' && !wheelAnim && !wheelLast) redraw();
  });
  openWin({ title: 'Kader Çarkı', render: wheelPanel });
};
ACT.wheelPool = d => { if (!wheelAnim && !wheelLast) { viewFree = d.k === 'free'; redraw(); } };
ACT.wheelFreeInfo = () => showModal(`<h2>Ücretsiz çevirme oranları</h2><div class="in wh-free-m"><p class="mut">Günde bir ücretsiz çevirme hakkın olur; kullanmazsan ertesi güne devretmez. Ücretsiz çevirme, parçalı çarktan ayrı ve daha hafif bir ödül havuzundan çeker. Çıkan eşya Satılamaz.</p>
  <ul class="wh-free-l">${WHEEL_FREE.pool.map(x => `<li><span>${esc(x.name)}</span><b>%${whFreePct(x)}</b></li>`).join('')}</ul>
  <div class="mbtns"><button class="btn" data-a="closeModal">Tamam</button></div></div>`);
ACT.wheelBack = () => { wheelLast = null; viewFree = freeSpinLeft(S) > 0; redraw(); };
ACT.spin = async d => {
  if (wheelAnim) return;
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
  spinningFree = d.k === 'free';
  wheelAnim = d.k; wheelLast = null; redraw(); // Günlük hak parça tüketmez. Reklam çevirmesi yok (sunucu 'ad' isteğini reddeder)
  const [r] = await Promise.all([run('wheel.spin', { k: d.k }), new Promise(res => setTimeout(res, quick ? 250 : 1350))]); // sunucu yanıtı kristal kırılmasıyla aynı anda beklenir
  wheelAnim = null; if (r) wheelLast = r; redraw();
};

// ---------- Kervan: ui-odeme.js (ACT.shop, ACT.shopBuy) ----------
ACT.devPremium = () => doAct('dev.premium');

// ---------- Premium üyelik: Bronz, Gümüş, Platin ----------
ACT.premium = () => openWin({ title: 'Premium', tab: 'premium', tabs: [
  { id: 'yakut', label: 'Yakut ile', openAction: 'shop' },
  { id: 'premium', label: 'Premium Üyelik' },
  { id: 'money', label: 'Gerçek para', openAction: 'shopPacks' },
], render: () => {
  const cur2 = myTier(), days = cur2 ? Math.max(1, Math.ceil((S.premium.until - now()) / 86400000)) : 0;
  const card = T => {
    const label = cur2 === T.id ? 'Uzat (+30 gün)' : cur2 > T.id ? 'Üst kademedesin' : cur2 ? 'Yükselt' : 'Al';
    return `<div class="membership t${T.id} ${cur2 === T.id ? 'on' : ''}"><div class="tier-head"><h4><i aria-hidden="true"></i>${T.name}</h4><div class="dues"><b class="rate">${T.yakut ? `${ri('gem')} ${fmt(T.cost)} yakut` : PREMIUM_SKU[T.id] ? tl(storePrice(PREMIUM_SKU[T.id])) : 'Yakında'}</b> <span class="mut">/ ${T.days} gün</span></div></div>
      <ul><li>Deneyim <b>+%${Math.round(T.xp * 100)}</b></li><li>Akçe <b>+%${Math.round(T.akce * 100)}</b></li><li>Eşya düşme oranı <b>+%${T.drop * 100}</b></li><li>Maden <b>×${String(T.mine).replace('.', ',')}</b> cevher</li><li><b>+${T.slots}</b> pazar ilan yuvası</li><li><b>+${T.tickets}</b> günlük meydan hakkı <span class="mut">(normal ${ARENA.tickets})</span></li><li>Keşif ödülü <b>×${KESIF.premMult}</b> · 24 saatlik keşif</li><li>Hızlı Av: günde <b>${HAV.premFree}</b> ücretsiz hak</li><li>Balık: günde <b>+${FISH_PREM}</b> atış</li></ul>
      <div class="tier-action">${T.yakut ? `<button class="btn ${cur2 > T.id ? '' : 'red'}" data-a="premBuy" data-t="${T.id}" ${cur2 > T.id || S.yakut < T.cost ? 'disabled' : ''}>${label}</button>${cur2 <= T.id && S.yakut < T.cost ? `<span class="warn" style="font-size:11px">${fmt(T.cost - S.yakut)} yakut eksik</span>` : ''}`
        : `<button class="btn ${cur2 > T.id ? '' : 'red'}" data-a="shop" data-tab="money" ${cur2 > T.id ? 'disabled' : ''}>${cur2 > T.id ? label : 'Kervan\'da gör'}</button>`}</div></div>`;
  };
  return `<section class="social-room market-hall" data-counter="premium"><div class="hint">${cur2 ? `Etkin üyeliğin: <b>${PREMIUM[cur2].name} Premium</b> · ${days} gün kaldı.` : 'Şu an üyeliğin yok.'} Elinde ${ri('gem')} <b>${fmt(S.yakut)}</b> yakut var.${LOCAL ? ' Yerel oyunda gerçek parayla satın alma kapalı.' : ''}</div>
    <div class="memberships">${PREMIUM.slice(1).map(card).join('')}</div>
    <p class="mut">Bronz yakutla, Gümüş ve Platin yalnızca gerçek parayla alınır. Aynı kademeyi yeniden almak süreyi 30 gün uzatır. Üst kademeye geçince alt kademenin kalan süresi devredilmez. Üyelik eşsiz eşya, Boss hakkı ya da örs şansı vermez.</p>
    ${devUI() ? '<div class="mbtns"><button class="btn sm" data-a="devPremium">Test: kademeyi değiştir</button></div>' : ''}</section>`;
} });
ACT.premBuy = d => {
  const T = PREMIUM[+d?.t], cur2 = myTier(); if (!T) return; // P33 (C13 kuralı): parametresiz çağrıda sessiz döner
  const go = async () => { const r = await doAct('premium.buy', { tier: T.id }); if (r) toast(`${T.name} Premium etkin.`); };
  cur2 && cur2 < T.id ? confirmBox(`${T.name} Premium`, `${PREMIUM[cur2].name} üyeliğinin kalan süresi devredilmez. ${fmt(T.cost)} yakut karşılığında ${T.name} 30 gün başlasın mı?`, go, 'Yükselt') : go();
};

// ---------- Görevler ----------
// Gece yarısına kalan süre (görev panosunun başlığında)
const toMidnight = () => { const at = now(); const s = Math.max(0, Math.floor((nextDayAt(at) - at) / 1000)); return `${Math.floor(s / 3600)} sa ${Math.floor(s / 60) % 60} dk sonra yenilenir`; };
// Toplu ödüldeki Hızlı Av tokeni (kural: content.js HIZLI_AV_JETON; tek kaynak budur). Tavandaysa token verilmeyeceği ödül alınmadan yazılır.
const avTokChip = () => `<span class="chip rw qb2-tok" title="Hızlı Av beklemesini kaldırır">+${HIZLI_AV_JETON.n} Hızlı Av Tokeni</span>${!S.daily.qdone.all && havTokGain(S) < HIZLI_AV_JETON.n ? `<small class="mut qb2-tokn">Token tavanda (${S.avTok || 0}/${HIZLI_AV_JETON.tavan}): verilmez</small>` : ''}`;
export const dailyQuestsHtml = () => {
  const gift = `<div class="period-row gift ${S.daily.gift ? 'done' : 'ready'}"><div class="period-count">Bugün</div>
    <b class="period-label">Günlük ödül</b><div class="period-reward"><span class="chips"><span class="chip rw">${ri('akce')}${fmt(RULES.gift.akce(S.lvl))}</span><span class="chip rw">${ri('energy')}${RULES.gift.energy}</span><span class="chip rw">${ri('gem')}${RULES.gift.yakut}</span></span></div>
    <div class="period-action">${S.daily.gift ? '<span class="period-got">Alındı</span>' : '<button class="btn green" data-a="gift">Ödülü al</button>'}</div></div>`;
  return questBoard({ list: QUESTS, prog: q => questProgress(S, q), done: id => !!S.daily.qdone[id], claim: 'questClaim', go: 'questGo', icon: q => QUEST_ICON[q.id] || 'quest',
    kompakt: true, need: dailyBonusNeed(S), count: dailyClaimed(S), needNote: `${QUESTS.length} görevden ${dailyBonusNeed(S)} tanesi toplu ödüle yeter`,
    allDone: periodBonusReady(S, 'daily'), allGot: !!S.daily.qdone.all, bonusAct: 'questBonus', bonus: [QUEST_ALL], bonusEk: avTokChip(), bonusName: `${dailyBonusNeed(S)} görevin ödülünü al`, timer: toMidnight(), extra: gift });
};
ACT.quests = () => openWin({ title: 'Günlük Görevler', render: dailyQuestsHtml }); // ui-kalicilik.js bunu sekmeli (Günlük / Haftalık) pencereyle değiştirir
// Görev satırının ikonu (görev kimliğine göre)
export const QUEST_ICON = { win: 'battle', up: 'forge', break: 'shatter', boss: 'boss', arena: 'arena', collect: 'wagon', spin: 'wheel', chest: 'gift', fish: 'quench', kesif: 'zones' };
// "Git": görevin yapıldığı ekranı açar
const QUEST_GO = {
  win: () => ACT.quick(),
  up: () => locked('anvil') ? toast(`Örs: ${lockNote('anvil')}`) : ACT.anvil({ tab: 'up' }),
  break: () => locked('anvil') ? toast(`Örs: ${lockNote('anvil')}`) : ACT.breakWin(),
  boss: () => {
    for (const Z of ZONES) for (const s of zoneStages(Z.id)) if (s.kind === 'boss' && stageOpen(S, s.id) && bossAvailable(S, s.id)) return ACT.stage({ id: s.id });
    toast('Şu an girebileceğin bir Boss yok: önce Boss kapısına kadar ilerle.'); ACT.gate({ tab: 'zones' });
  },
  arena: () => locked('arena') ? toast(`Meydan: ${lockNote('arena')}`) : ACT.gate({ tab: 'pvp' }),
  collect: () => {
    if (locked('mine')) return toast(`Maden: ${lockNote('mine')}`);
    ACT.mine();
  },
  spin: () => locked('wheel') ? toast(`Kader Çarkı: ${lockNote('wheel')}`) : ACT.wheel(),
  chest: () => ACT.onlineOpen(),
  fish: () => ACT.balik(),
  kesif: () => ACT.kesif(),
};
ACT.questGo = d => QUEST_GO[d.id]?.();
ACT.gift = async (d, button) => { const r = await collectQuestReward('daily.gift', undefined, button); if (r) lootToast(r.loot); };
ACT.questClaim = async (d, button) => { const r = await collectQuestReward('quest.claim', d.id, button); if (r) lootToast(r.loot); };
// Toplu ödül: Hızlı Av tokeni aynı bildirimde yazılır ("+ 15 Yakut, 1× Hızlı Av Tokeni"); tavandaysa ödülün ardından ayrıca söylenir.
ACT.questBonus = async (d, button) => {
  const r = await collectQuestReward('quest.bonus', undefined, button); if (!r) return;
  toast('+ ' + [...(r.loot || []).map(dropText), ...(r.avTok ? [`${r.avTok}× Hızlı Av Tokeni`] : [])].join(', '));
  if (r.avTokCap) setTimeout(() => toast(`Hızlı Av Tokeni tavanda (${HIZLI_AV_JETON.tavan}): yenisi verilmedi.`), 1700);
};

// ---------- Klan: Klan Karargâhı ekranı ui-klan.js'tedir · Ansiklopedi: ui-esya.js ----------
