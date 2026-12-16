// "Yakut Al" ekranı (gerçek parayla satın alma), arkadaşlar penceresi ve sohbet denetimi arayüzü (şikâyet, engel).
// Arayüz tutar ya da ödül hesaplamaz: fiyat, bonus ve toplamlar pay.view yanıtından gelir; satın almayı sunucu doğrular.
//  - Mağaza paketi (Capacitor): mağaza faturalaması (pay-native.js) → kanıt sunucuda doğrulanır
//  - Web: sunucunun açtığı ödeme sayfasına gidilir; dönüşte (?pay=<sipariş>) sipariş onaylanır
//  - DEV: "test" sağlayıcısı para almadan tamamlar · Çevrimdışı deneme: satın alma yoktur, ekran bunu açıklar
import { S, now, DEV, LOCAL, payCall, onState } from './api.js';
import { ACT, $, hud, modal, esc, fmt, toast, run, showModal, closeModal, openWin, cur, redraw, reload, loading, hooks, lootToast, faceImg, achTag, tName, doAct, resTile, lootKind, med, ico, myTier } from './ui-core.js';
import { ilvTag } from './esya-parts.js';
import { bannerSvg } from './banner.js';
import { FACTIONS, SHOP, PREMIUM } from '../shared/content.js';
import { KESIF, HAV } from '../shared/kesif.js'; // Premium kartı: her kademede geçerli Keşif / Hızlı Av avantajı (kesifops.js)
import { FISH_PREM } from '../shared/balik.js'; // Premium: günlük balık atışı (balik.js fishMax)
import { itemBase } from '../shared/items.js';
import { priceText } from '../shared/pay.js';
import { STORE_CUR } from '../shared/config/storePrices.js';
import { REPORT_REASONS, REPORT_NOTE_MAX } from '../shared/reasons.js';
import { ri } from './icons.js';
import { p25bImg } from './ui-town.js'; // P25-b: arkadaş sekme simgeleri ve boş durum madalyonu
import { nativeKind, storeReady, storePrices, storeBuy, storeFinish } from './pay-native.js';

const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const dateText = t => new Date(t).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });

// ====================================================================================================================
// Yakut Al
// ====================================================================================================================
const Y = { cur: STORE_CUR, // tek para birimi (P28 O9: shared/config/storePrices.js)
  busy: null, prices: {}, store: null, cfg: null, shop: null, D: null };
// Yarım kalan satın almalar (ödeme yapıldı ama onay yanıtı alınamadı): cihazda saklanır, ekran açılınca yeniden onaylanır
const K_PEND = 'dd_pay_pending';
const pendList = () => { try { const a = JSON.parse(ls.get(K_PEND) || '[]'); return Array.isArray(a) ? a.filter(x => x && UUID.test(x.order)).slice(-10) : []; } catch { return []; } };
const pendSave = a => ls.set(K_PEND, JSON.stringify(a.slice(-10)));
const pendAdd = x => pendSave([...pendList().filter(p => p.order !== x.order), { ...x, at: Date.now() }]);
const pendDrop = order => pendSave(pendList().filter(p => p.order !== order));

// Bu cihazda kullanılacak sağlayıcı. Mağaza paketinde yalnızca mağaza faturalaması sunulur (mağaza kuralı).
function pickProvider(list) {
  const nk = nativeKind();
  if (nk) return list.find(p => p.kind === nk) || (DEV ? list.find(p => p.kind === 'test') : null) || null;
  return list.find(p => p.kind === 'web') || list.find(p => p.kind === 'test') || null;
}
const provOf = D => (LOCAL ? null : pickProvider(D.providers || []));
const isStore = prov => prov && (prov.kind === 'android' || prov.kind === 'ios');
const canBuy = D => { const prov = provOf(D); return !!prov && (!isStore(prov) || Y.store === true); };
const priceOf = (D, P) => (isStore(provOf(D)) && Y.prices[P.storeId]) || priceText(P.price[Y.cur], Y.cur);

function banner(D) {
  const prov = provOf(D), nk = nativeKind();
  if (LOCAL) return `<div class="hint ynote"><b>Yerel oyun</b> · Gerçek parayla satın alma kapalı. Yakutu görevlerden, meydandan ve ilk geçişlerden kazanabilirsin.</div>`;
  if (!prov) return `<div class="hint ynote"><b>Satın alma şu an kapalı.</b> ${nk ? 'Bu pakette mağaza satın alması henüz açılmadı.' : 'Bu sunucuda ödeme yöntemi henüz açılmadı.'} Yakut görevlerden, meydandan ve ilk geçişlerden kazanılmaya devam eder.</div>`;
  if (prov.kind === 'test') return `<div class="hint ynote"><b>Test sunucusu:</b> satın alma para alınmadan anında tamamlanır (yalnızca geliştirme içindir).</div>`;
  if (prov.kind === 'web') return `<div class="hint ynote">Ödeme, güvenli ödeme sayfasında kartla yapılır; tamamlanınca oyuna dönersin ve yakut hesabına yazılır. Makbuz postana gelir.</div>`;
  if (Y.store === false) return `<div class="hint ynote"><b>Mağaza satın alması bu cihazda kullanılamıyor.</b> ${prov.kind === 'android' ? 'Google Play' : 'App Store'} hesabını ve bağlantını denetleyip yeniden dene.</div>`;
  return `<div class="hint ynote">Ödeme ${prov.kind === 'android' ? 'Google Play' : 'App Store'} üzerinden yapılır; geçerli fiyatı mağaza gösterir. Yakut, satın alma doğrulanınca hesabına yazılır.</div>`;
}
const curSwitch = () => ''; // para birimi seçimi yok: fiyatlar yalnızca TL (storePrices.js)
const buyBtn = (D, P, label) => `<button class="btn red ybuy" data-a="payBuy" data-sku="${esc(P.sku)}" ${canBuy(D) && !Y.busy ? '' : 'disabled'}>${LOCAL ? esc(priceOf(D, P)) : Y.busy === P.sku ? 'Bekle…' : label || esc(priceOf(D, P))}</button>`;

// İki vitrinde de aynı ürün, aynı çizim ve aynı katalog fiyatı.
// Kap ve metal aksam vektör, taşlar onaylı REV04 yakutudur.
// Katalogdaki kalıcı görsel kimlikleri yalnızca çizim türünü belirler.
const YAKUT_IMG = { yakut100: 'yakut_1_avuc', yakut320: 'yakut_2_kese', yakut600: 'yakut_3_sandik', yakut1300: 'yakut_4_kupu', yakut2800: 'yakut_5_hazine', yakut7500: 'yakut_6_hakan' };
function packArt(P) {
  const kind = YAKUT_IMG[P.sku]?.split('_')[2] || 'avuc';
  const metal = kind === 'sandik' ? ['#393942','#e9e7d9','#737786','#222536'] : ['#88481b','#ffea98','#ca852f','#583011'];
  const gold = 'url(#kvr-' + kind + ')';
  const paint = 'url(#kvr-leather-' + kind + ')';
  const open = kind === 'hazine' || kind === 'hakan';
  const body = kind === 'kese' ? `
    <path fill="${gold}" d="M35 35 20 15l17 4 9-9 14 9 17-4-15 22Q98 79 50 86 3 82 35 35Z"/>
    <path fill="none" stroke="#693514" stroke-width="3" d="M40 39Q23 61 34 74M57 39Q79 68 62 79M31 32Q50 38 68 32M32 37Q49 43 68 37"/>
    <path stroke="#ffe6a5" fill="none" stroke-width="2" d="M32 33Q46 39 67 33M56 37Q78 41 64 58"/> `
    : kind === 'kupu' ? `
    <path stroke="${gold}" stroke-width="5" fill="none" d="M33 32Q-2 23 22 58L39 70M66 32Q101 23 78 58L63 70"/>
    <path fill="${paint}" d="M28 18H72L66 30Q95 48 61 78L64 84H36L39 78Q5 48 34 30Z"/>
    <path stroke="${gold}" fill="none" stroke-width="5" d="M28 20H72M33 30H67M23 42Q50 52 77 42M29 64Q50 74 71 64M34 82H66"/>
    <path fill="${gold}" d="M49 35 65 54 49 72 34 54Z"/>`
    : kind === 'avuc' ? '' : `
    <path fill="${paint}" d="M10 45V30Q10 12 27 12H73Q90 12 90 30V45Z" transform="${open ? 'translate(0 -8)' : ''}"/>
    <path fill="${paint}" d="M10 44H90V79L50 85 10 79Z"/>
    <path fill="${gold}" d="M8 39H92V47H8ZM9 73L50 79 91 73V81L50 87 9 81ZM13 46H20V77H13ZM80 46H87V77H80Z"/>
    <path stroke="${gold}" stroke-width="6" fill="none" d="M17 39V30Q17 17 31 14M83 39V30Q83 17 69 14M50 13V40"/>
    <path fill="${gold}" d="M36 43 50 36 64 43 60 60 50 67 40 60Z"/>
    <path fill="#230e11" d="M47 58 49 51A4 4 0 1 1 51 51L53 58Z"/>
    ${kind === 'hakan' ? `<path fill="${gold}" d="M23 4 39 16 50 1 62 16 78 4 71 24H30Z"/>` : ''}`;
  const count = { avuc:3, kese:3, sandik:1, kupu:3, hazine:5, hakan:7 }[kind];
  const vector = body && `<svg viewBox="0 0 100 92" fill="none" stroke="#351513" stroke-width="1.5" stroke-linejoin="round">
    <defs><linearGradient id="kvr-${kind}" x2="85%" y2="85%">${metal.map((v,i) => `<stop offset="${i/3}" stop-color="${v}"/>`).join('')}</linearGradient>
    <linearGradient id="kvr-leather-${kind}" x2="0%" y2="100%"><stop stop-color="#f3906e"/><stop offset=".24" stop-color="#9e2419"/><stop offset=".62" stop-color="#5a161d"/><stop offset="1" stop-color="#281521"/></linearGradient></defs>${body}</svg>`;
  return `<span aria-hidden="true" class="yp-art ruby-pile ${kind}">${vector}${'<i></i>'.repeat(count)}</span>`;
}
const rubySeal = '<span class="ruby-seal" aria-hidden="true"><i></i></span>';
function rubyPacks(D) {
  const packs = D.products.filter(p => p.kind === 'yakut');
  return `<div class="ypacks">${packs.map(P => `<div class="ypack${P.bonus ? ' yfirst' : ''}">
    ${packArt(P)}<b class="yname">${esc(P.name)}</b>
    <span class="yamt">${fmt(P.total)} yakut</span>
    ${P.bonus ? `<span class="yrib">İlk alım +${fmt(P.bonus)}</span>` : ''}
    ${buyBtn(D, P)}
  </div>`).join('')}</div>`;
}
const shopRoom = (tab, content) => `<section class="social-room market-hall" data-counter="${tab}">${content}</section>`;
function packsHtml(D) {
  return `${banner(D)}${curSwitch(D)}
    ${D.products.filter(P => P.kind === 'card').map(P => `<button class="ruby-route" data-a="tab" data-id="card">
      ${rubySeal}<strong>${esc(P.name)} · ${esc(priceOf(D, P))}</strong>
      <span>${P.days} gün · Her gün ${fmt(P.daily)} yakut</span><b>Kartı incele ›</b></button>`).join('')}
    ${rubyPacks(D)}
    <p class="mut">İlk alım bonusu her paket için bir kez geçerlidir. İade edilen satın almanın yakutu hesaptan geri alınır.</p>`;
}
function cardHtml(D) {
  const P = D.products.find(x => x.kind === 'card'), C = D.card;
  if (!P) return '<div class="hint">Yakut Kartı şu an satışta değil.</div>';
  const full = C.days + P.days > C.max;
  const durum = C.active ? `Etkin · ${C.days} gün kaldı` : 'Etkin kartın yok';
  const daily = C.active ? (C.claimed ? 'Bugünkü yakut alındı. Yarın yeniden gel.' : 'Bugünkü yakutun hazır.') : 'Kart etkinken günlük yakutunu buradan alabilirsin.';
  return `${banner(D)}
    <article class="ruby-contract">
      <header>${rubySeal}<div><h3>${esc(P.name)} · ${P.days} gün</h3>
        <strong class="${C.active ? 'up' : ''}">${durum}</strong></div></header>
      <dl>${[['Hemen', P.yakut], ['Her gün', P.daily], ['Toplam', P.sum]].map(([label, value]) =>
        `<div><dt>${label}</dt><dd>${fmt(value)} <span>yakut</span></dd></div>`).join('')}</dl>
      <div class="ruby-actions">
        <p>${daily}</p>
        ${C.active ? `<button class="btn green" data-a="payCard" ${C.claimed ? 'disabled' : ''}>${C.claimed ? 'Bugün alındı' : `Bugünkü ${fmt(P.daily)} yakutu al`}</button>` : ''}
        ${full ? `<button class="btn" disabled>En çok ${C.max} gün</button>` : buyBtn(D, P, `${C.active ? `Uzat (+${P.days} gün)` : 'Satın al'} · ${esc(priceOf(D, P))}`)}
      </div>
    </article>
    <div class="ruby-terms">
      <h3>Kart koşulları</h3>
      <p>Günlük yakut günde bir kez alınır. Almadığın günün hakkı sonraki güne devretmez.</p>
      <p>Kart otomatik yenilenmez. Yeniden satın alırsan süresi en fazla ${C.max} güne kadar uzar.</p>
      <button class="btn" data-a="tab" data-id="hist">Satın alma geçmişi ›</button>
    </div>`;
}
const STATUS = { paid: ['Ödendi', 'up'], refunded: ['İade edildi', ''], chargeback: ['Ödeme itirazı', ''] };
function histHtml(D) {
  if (D.failed) return '<div class="ruby-empty" role="status"><h3>Geçmiş yüklenemedi</h3><button class="btn" data-a="payRetry">Yeniden dene</button></div>';
  if (!D.orders.length) return `<div class="ruby-empty">
    ${rubySeal}<h3>Satın alma geçmişi</h3><strong>Henüz satın alman yok.</strong>
    <p>${LOCAL ? 'Yerel oyunda gerçek parayla satın alma kapalı.' : 'Satın aldığın paketleri ve ödeme durumlarını burada görebilirsin.'}</p>
    <button class="btn" data-a="tab" data-id="packs">Yakut paketlerini incele</button></div>`;
  return `<h3>Satın alma geçmişi</h3>
    <p class="mut">Makbuzlar ayrıca postana gönderilir. Destek için sipariş numarasını ilet.</p>
    <ol class="ruby-orders">${D.orders.map(o => {
      const [label, cls] = STATUS[o.status] || [o.status, ''];
      const change = o.status === 'paid' ? '+' + fmt(o.yakut) : o.taken ? '−' + fmt(o.taken) : '';
      return `<li><time>${dateText(o.at)}</time><div><b>${esc(o.name)}</b><small>No ${esc(o.id.toUpperCase())}</small></div>
        <div>${esc(o.price)}${change ? `<small>${change} yakut</small>` : ''}</div><strong class="${cls}">${esc(label)}</strong></li>`;
    }).join('')}</ol>`;
}
ACT.payRetry = () => { if (cur() === Y.cfg && cur().tab === 'hist') reload(); };

async function loadPay(tab) {
  if (tab === 'hist') return (await run('pay.history')) || { failed: true };
  const D = await run('pay.view');
  if (!D) return null;
  Y.D = D;
  const prov = provOf(D);
  if (isStore(prov) && Y.store === null) { // mağaza hazır mı ve yerel fiyatlar (bir kez sorulur)
    Y.store = await storeReady();
    if (Y.store) Y.prices = await storePrices(D.products.map(P => P.storeId));
  }
  return D;
}
ACT.yakutAl = d => {
  Y.cfg = { title: 'Yakut Al', tab: d?.tab || 'packs', tabs: [{ id: 'packs', label: 'Yakut Paketleri', small: 'Tek seferlik', icon: 'gem' }, { id: 'card', label: 'Yakut Kartı', small: 'Günlük yakut', icon: 'gift' }, { id: 'hist', label: 'Geçmiş', small: 'Satın almalar', icon: 'quest' }],
    load: loadPay,
    render: t => { const D = cur().data; return !D ? loading : shopRoom(t, t === 'hist' ? histHtml(D) : t === 'card' ? cardHtml(D) : packsHtml(D)); } };
  openWin(Y.cfg);
  resumePending();
};
ACT.yakutMenu = () => { closeModal(); ACT.yakutAl(); };
ACT.payCur = () => {}; // eski düğmelerden gelirse yok sayılır
ACT.payCard = async () => { const r = await run('pay.card'); if (r) { lootToast(r.loot); reload(); } };

function paidBox(r) {
  const g = r.grant || {}, W = g.weapon && itemBase('s:' + g.weapon), T = g.tier && PREMIUM[g.tier];
  showModal(`<h2>Satın alma tamam</h2><div class="in">${W ? `<p class="ydone">${ri('gift')} <b>${esc(W.name)}</b> çantana eklendi.</p><p>Karakter ekranından kuşanabilirsin.</p>`
    : T ? `<p class="ydone">${ri('san')} <b>${esc(T.name)} Premium</b> etkin: ${g.pdays} gün.</p>`
      : `<p class="ydone">${ri('gem')} <b>+${fmt(g.yakut || 0)} yakut</b>${g.bonus ? ` <span class="chip up">${fmt(g.bonus)} ilk alım bonusu dahil</span>` : ''}</p>`}
    ${g.days ? `<p>Yakut Kartı ${g.days} gün uzadı. Günlük yakutunu bu ekrandan almayı unutma.</p>` : ''}
    <p class="mut">Makbuz postana gönderildi. Yakut bakiyen: ${fmt(S.yakut)}</p>
    <div class="mbtns"><button class="btn red" data-a="closeModal">Tamam</button></div></div>`);
  hooks.hud();
}
// Onay sonucu: paid → yakut verildi · pending → ödeme henüz kesinleşmedi (sipariş cihazda bekletilir)
// quiet: arka planda yeniden onay (ekran açılırken); yalnızca yeni verilen yakut bildirilir
async function settled(order, r, proof, quiet) {
  if (r.status === 'paid') {
    pendDrop(order); storeFinish(proof);
    if (r.already) { if (quiet) return; await run('pay.view'); } // bildirim (webhook) önce davranmış: bakiye yenilenir
    return paidBox(r);
  }
  if (r.status === 'pending') { if (!quiet) toast('Ödeme onay bekliyor. Onaylanınca yakut hesabına yazılır.'); return; }
  pendDrop(order);
  if (!quiet) toast(r.status === 'refunded' || r.status === 'chargeback' ? 'Bu satın alma iade edilmiş.' : 'Satın alma tamamlanamadı.');
}
ACT.payBuy = async d => {
  if (LOCAL) return; // G2-06 (P34): ilk sürüm yerel kayıt, gerçek parayla satın alma yok (kullanıcı kararı); sağlayıcı zaten yok, açık koruma
  const D = cur()?.data?.products ? cur().data : Y.D, P = D?.products?.find(x => x.sku === d.sku), prov = D && provOf(D);
  if (!P || !prov || Y.busy) return;
  Y.busy = P.sku; redraw();
  try {
    const o = await payCall('order', { sku: P.sku, provider: prov.id, ...(isStore(prov) ? {} : { cur: Y.cur }) });
    if (prov.kind === 'web') { if (!/^https:\/\//.test(o.url || '')) throw new Error('Ödeme sayfası açılamadı.'); pendAdd({ order: o.order }); location.href = o.url; return; } // ödeme sayfası; dönüşte resumePending onaylar
    let proof = {};
    if (isStore(prov)) { proof = await storeBuy({ storeId: o.storeId, account: o.account }); pendAdd({ order: o.order, ...proof }); }
    await settled(o.order, await payCall('confirm', { order: o.order, ...proof }), proof);
  } catch (e) { if (e.code !== 'cancelled') toast(e.message); }
  finally { Y.busy = null; if (cur() === Y.cfg || cur() === Y.shop) reload(); hooks.hud(); }
};
// Yarım kalanları onayla: ödeme sayfasından dönüş, uygulama kapanmış ya da bağlantı kopmuş olabilir
let resuming = false;
async function resumePending() {
  if (LOCAL || resuming) return;
  resuming = true;
  try {
    for (const p of pendList()) {
      try { await settled(p.order, await payCall('confirm', { order: p.order, ...(p.token ? { token: p.token } : {}), ...(p.txn ? { txn: p.txn } : {}) }), p, !p.loud); }
      catch (e) { if (['no-order', 'pay-void', 'pay-mismatch', 'bad-request'].includes(e.code) || Date.now() - (p.at || 0) > 14 * 86400000) pendDrop(p.order); else if (p.loud) toast(e.message); }
    }
    if (cur() === Y.cfg || cur() === Y.shop) reload();
  } finally { resuming = false; }
}
// Ödeme sayfasından dönüş: ?pay=<sipariş> (ya da ?pay=cancel). Adres temizlenir, oyun açılınca ekran gösterilir.
(() => {
  let v = null;
  try { const q = new URLSearchParams(location.search); v = q.get('pay'); if (v !== null) { q.delete('pay'); history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } } catch { return; }
  if (v === null) return;
  if (UUID.test(v)) pendSave(pendList().map(p => (p.order === v ? { ...p, loud: true } : p)).concat(pendList().some(p => p.order === v) ? [] : [{ order: v, loud: true, at: Date.now() }]));
  const off = onState(s => {
    if (!s) return;
    off();
    const t = setInterval(() => { if (hud.hidden) return; clearInterval(t); if (UUID.test(v)) ACT.yakutAl(); else toast('Ödeme iptal edildi; hesabından para çekilmedi.'); }, 400);
  });
})();

// ====================================================================================================================
// Kervan (dükkân): "Yakut ile" ve "Gerçek para" sayfaları
// ====================================================================================================================
const used = k => S.daily[k] || 0;
const perkList = T => `<li>Deneyim <b>+%${Math.round(T.xp * 100)}</b></li><li>Akçe <b>+%${Math.round(T.akce * 100)}</b></li><li>Eşya düşme oranı <b>+%${Math.round(T.drop * 100)}</b></li><li>Maden <b>×${String(T.mine).replace('.', ',')}</b> cevher</li><li><b>+${T.slots}</b> pazar ilan yuvası</li><li><b>+${T.tickets}</b> günlük meydan hakkı</li><li>Keşif ödülü <b>×${KESIF.premMult}</b> · 24 saatlik keşif</li><li>Hızlı Av: günde <b>${HAV.premFree}</b> ücretsiz hak</li><li>Balık: günde <b>+${FISH_PREM}</b> atış</li>`; // son üç satır her kademede aynıdır (kaynak: shared/kesif.js KESIF.premMult, HAV.premFree; shared/balik.js FISH_PREM)
function shopYakut() {
  const T = PREMIUM[1], tier = myTier();
  const bn = new URL('sahneler/banner_kervan.webp', document.baseURI).href; // P29: Kervan afişi düz dosya (p24 ban_kervan kalktı; sayfa açılınca iner)
  return `<div class="hint kv-ban" ${bn ? `style="--kv-ban:url(${bn})"` : ''}><span>Kervan <b>Yakut</b> ile çalışır. Yakut günlük görevlerden, meydandan, ilk Boss ve kapı geçişlerinden gelir. Eşsiz eşya ve Boss hakkı satılmaz. (Elinde ${ri('gem')} ${fmt(S.yakut)})</span></div>
    <section class="supply-grid" aria-label="Günlük erzak">${SHOP.map(x => {
      const n = used('shop_' + x.id), ok = S.yakut >= x.cost && n < x.max;
      const desc = x.id === 'stone2' ? 'Eşsiz eşyaları güçlendirir' : x.desc;
      return `<article class="supply" data-stock="${x.id}">
        <div class="supply-art" aria-hidden="true">${resTile(x.give ? lootKind(x.give) : 'ticket', 'kv-ico')}</div>
        <div><b>${esc(x.name)}</b><p>${esc(desc)}</p><small>Bugün ${n}/${x.max}</small></div>
        <button class="btn" data-a="shopBuy" data-id="${x.id}" ${ok ? '' : 'disabled'}>
          ${ri('gem')} ${x.cost} yakut · ${n >= x.max ? 'Tükendi' : 'Satın al'}
        </button></article>`; }).join('')}
      <article class="supply" data-stock="bronze">
        <div class="supply-art"></div>
        <div><b>${T.name} Premium</b><p>${T.days} gün</p><button class="supply-info" data-a="premium">Avantajları gör ›</button></div>
        <button class="btn" data-a="premBuy" data-t="1" ${tier > 1 || S.yakut < T.cost ? 'disabled' : ''}>${ri('gem')} ${fmt(T.cost)} yakut · ${tier === 1 ? 'Uzat' : tier > 1 ? 'Üst kademe' : 'Satın al'}</button>
      </article>
    </section>
    <p class="mut">Gümüş ve Platin Premium yalnızca gerçek parayla alınır; “Gerçek para” sayfasına bak.</p>`;
}
function shopMoney(D) {
  const prem = D.products.filter(P => P.kind === 'premium'), tier = D.tier || 0;
  const card = D.products.find(p => p.kind === 'card');
  return `${banner(D)}${curSwitch(D)}
    <h3>Yakut paketleri</h3>
    ${rubyPacks(D)}
    <h3>Premium üyelik</h3>
    <div class="kv-grid two">${prem.map(P => { const T = PREMIUM[P.ptier]; return `<div class="kv-card kv-prem t${T.id}"><span class="kv-badge hot">Yalnızca gerçek para</span>${`<span class="kv-ico">${med('crown', 'gold')}</span>`}<b class="kv-name">${esc(P.name)}</b><ul class="kv-perks">${perkList(T)}</ul>
      ${tier > T.id ? '<button class="btn" disabled>Üst kademedesin</button>' : buyBtn(D, P, `${esc(priceOf(D, P))} / 30 gün`)}${tier === T.id ? '<span class="mut kv-desc">Etkin üyeliğin süresini uzatır.</span>' : ''}</div>`; }).join('')}</div>
    <h3>Yakut Kartı ve geçmiş</h3>
    <div class="ruby-links">${rubySeal}<div class="grow"><b>Yakut Kartı</b><br><span class="mut">${card ? `${card.days} gün · Her gün ${fmt(card.daily)} yakut` : 'Satışta değil'}</span></div><button class="btn" data-a="yakutAl" data-tab="card">Kart</button><button class="btn" data-a="yakutAl" data-tab="hist">Geçmiş</button></div>`;
}
ACT.shop = d => {
  Y.shop = { title: 'Kervan', top: true, tab: d?.tab === 'money' || d?.tab === 'copy' ? 'money' : 'yakut', tabs: [{ id: 'yakut', label: 'Yakut ile', small: 'Günlük erzak', icon: 'gem' }, { id: 'premium', label: 'Premium Üyelik', openAction: 'premium' }, { id: 'money', label: 'Gerçek para', small: 'Paket ve üyelik', icon: 'cart' }],
    load: t => (t === 'money' ? loadPay('packs') : null),
    render: t => { if (t !== 'money') return shopRoom(t, shopYakut()); const D = cur().data; return D ? shopRoom(t, shopMoney(D)) : loading; } };
  openWin(Y.shop);
  if (Y.shop.tab === 'money') resumePending();
};
ACT.shopPacks = () => ACT.shop({ tab: 'money' });
ACT.shopBuy = async d => { const r = await doAct('shop.buy', { id: d.id }); if (r) { lootToast(r.loot); if (d.id === 'ticket') toast('+5 meydan hakkı'); } };

// ====================================================================================================================
// Arkadaşlar
// ====================================================================================================================
const fcolor = f => FACTIONS[f]?.color || '#555';
function agoText(at) {
  if (at == null) return 'henüz görülmedi';
  const m = Math.max(0, Math.floor((now() - at) / 60000));
  return m < 1 ? 'az önce' : m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.floor(m / 60)} sa önce` : `${Math.floor(m / 1440)} gün önce`;
}
const who = (x, sub) => `<button class="fwho" data-a="pcard" data-id="${esc(x.id)}"><b style="color:${fcolor(x.faction)}">${esc(x.name)}</b><span class="mut">${sub}</span></button>`;
// Arkadaş satırı: ad yanında klan sancağı ve başarım unvanı (son görülme belgesiyle yayınlanır)
const whoRich = (x, sub) => `<button class="fwho" data-a="pcard" data-id="${esc(x.id)}"><b style="color:${fcolor(x.faction)}">${tName(x.name, x.ti, x.rk)}${bannerSvg(x.banner, 'xs')}</b><span class="mut">${sub}</span></button>`;
function friendsHtml(D, tab) {
  if (tab === 'req') {
    const row = (x, btns) => `<div class="row frow">${who(x, `${FACTIONS[x.faction]?.name || ''} · ${agoText(x.at)}`)}${btns}</div>`;
    const incoming = D.in.map(x => row(x, `
      <button class="btn sm green" data-a="frAccept" data-id="${esc(x.id)}">Kabul et</button>
      <button class="btn sm" data-a="frDecline" data-id="${esc(x.id)}">Reddet</button>`)).join('');
    const sent = D.out.map(x => row(x, `
      <button class="btn sm" data-a="frCancel" data-id="${esc(x.id)}">Geri çek</button>`)).join('');
    return `<div class="fr-requests">
      <section><h3>Gelen istekler <b>${D.in.length}</b></h3>
        ${incoming || '<p class="fr-quiet">Yanıt bekleyen istek yok.</p>'}</section>
      <section><h3>Gönderdiklerin <b>${D.out.length}/${D.pending}</b></h3>
        ${sent || '<p class="fr-quiet">Gönderilmiş isteğin yok.</p>'}</section>
    </div>`;
  }
  if (tab === 'blocked') {
    return `<section class="fr-blocked">
      <h3>Engellenen oyuncular <b>${D.blocked.length}</b></h3>
      <p class="hint">Engellediğin oyuncuların mesajlarını görmezsin. Sana özel mesaj veya arkadaşlık isteği gönderemezler.</p>
      ${D.blocked.map(x => `<div class="row frow"><span class="fwho"><b>${esc(x.name)}</b></span><button class="btn sm" data-a="unblock" data-id="${esc(x.id)}">Engeli kaldır</button></div>`).join('')
        || '<p class="fr-quiet">Engellediğin oyuncu yok. Bir oyuncuyu engellemek için profilini aç.</p>'}
    </section>`;
  }
  const on = D.friends.filter(x => x.online).length;
  return `<p class="mut fr-top"><span>Arkadaşlar <b>${D.friends.length}/${D.max}</b></span><span>Çevrimiçi <b>${on}</b></span>${D.in.length ? `<button class="flink" data-a="tab" data-id="req">${D.in.length} yeni istek</button>` : ''}</p>
    ${D.friends.map(x => `<div class="row frow"><span class="fface">${faceImg(x, 'xs')}<i class="fdot ${x.online ? 'on' : ''}" title="${x.online ? 'Çevrimiçi' : 'Çevrimdışı'}"></i></span>${whoRich(x, `${x.lvl ? `Sv. ${x.lvl} · ` : ''}${x.il ? `${ilvTag(x.il)} · ` : ''}${x.online ? 'Çevrimiçi' : `Son görülme: ${agoText(x.seen)}`}`)}
      <button class="btn sm" aria-label="${esc(x.name)} · Mesaj" data-a="pm" data-id="${esc(x.id)}" data-name="${esc(x.name)}">Mesaj</button>
      <button class="btn sm" aria-label="${esc(x.name)} · Profil" data-a="pcard" data-id="${esc(x.id)}">Profil</button>
      <button class="btn sm" aria-label="${esc(x.name)} · Arkadaşlıktan çıkar" data-a="frRemoveAsk" data-id="${esc(x.id)}" data-name="${esc(x.name)}">Çıkar</button></div>`).join('')
      || '<div class="fr-empty k-card"><i class="fr-med" aria-hidden="true"></i><b>Henüz arkadaşın yok.</b><p>Bir oyuncunun profilini açıp “Arkadaş ekle”ye dokun.</p><button class="btn fr-find" data-a="rank" data-back="friends">Oyuncu sıralamasını aç</button></div>'}`;
}
let FR = null;
// P25-b: sekme simgesi (kabartmalı altın; p25-b-png.js anahtarı)
const frTab = k => `<span class="tico p25b-ic" style="--ic:var(--p25b-${k})" aria-hidden="true"></span>`;
/** Arkadaşlar penceresi (Arkadaşlar / İstekler / Engellenenler). d.tab: açılacak sekme. */
ACT.friends = d => { p25bImg(); return openWin(FR = { title: 'Arkadaşlar', scr: 'arkadas', tab: d?.tab || 'list', tabs: [{ id: 'list', label: 'Arkadaşlar', small: 'Son görülme', pre: frTab('ic_arkadas') }, { id: 'req', label: 'İstekler', small: 'Gelen ve giden', pre: frTab('ic_istek') }, { id: 'blocked', label: 'Engellenenler', small: 'Engel listesi', pre: frTab('ic_engel') }],
  load: () => run('friend.list'), render: t => { const D = cur().data; return D ? `<section class="social-room friends-room" data-list-scroll="friends-${t}">${friendsHtml(D, t)}</section>` : loading; } }); };
ACT.friendsMenu = () => { closeModal(); ACT.friends(); };
// İşlemden sonra: arkadaş penceresi açıksa yenilenir; oyuncu kartından geldiyse kart yeniden açılır
const after = (d, msg) => { if (msg) toast(msg); if (cur() === FR) reload(); if (d.card && !modal.hidden) ACT.pcard({ id: d.id }); }; // kart bu arada kapatıldıysa yeniden açılmaz
ACT.frAdd = async d => { const r = await run('friend.add', { id: d.id }); if (r) after(d, r.friend ? 'Artık arkadaşsınız.' : 'Arkadaşlık isteği gönderildi.'); };
ACT.frAccept = async d => { if (await run('friend.accept', { id: d.id })) after(d, 'Artık arkadaşsınız.'); };
ACT.frDecline = async d => { if (await run('friend.decline', { id: d.id })) after(d); };
ACT.frCancel = async d => { if (await run('friend.cancel', { id: d.id })) after(d, 'İstek geri çekildi.'); };
ACT.frRemove = async d => { const ok = await run('friend.remove', { id: d.id }); if (!d.card || !ok) closeModal(); if (ok) after(d, 'Arkadaş listenden çıkarıldı.'); };
ACT.frRemoveAsk = d => !d?.name ? undefined : showModal(`<h2>Arkadaşlıktan çıkar</h2><div class="in"><p><b>${esc(d.name)}</b> arkadaş listenden çıkarılsın mı? Onun listesinden de silinirsin.</p>
  <div class="mbtns"><button class="btn red tehlike" data-a="frRemove" data-id="${esc(d.id)}" ${d.card ? 'data-card="1"' : ''}>Çıkar</button><button class="btn" data-a="closeModal">Vazgeç</button></div></div>`, 'contact-prompt');

// ====================================================================================================================
// Engel ve şikâyet
// ====================================================================================================================
ACT.blockAsk = d => !d?.name ? undefined : showModal(`<h2>Oyuncuyu engelle</h2><div class="in"><p><b>${esc(d.name)}</b> engellensin mi?</p><p class="mut">Sohbet mesajlarını ve özel mesajlarını görmezsin; sana özel mesaj ve arkadaşlık isteği gönderemez. Arkadaşsanız arkadaşlık biter. Engeli Menü → Arkadaşlar → Engellenenler'den kaldırabilirsin.</p>
  <div class="mbtns"><button class="btn red tehlike" data-a="block" data-id="${esc(d.id)}">Engelle</button><button class="btn" data-a="closeModal">Vazgeç</button></div></div>`, 'contact-prompt');
ACT.block = async d => { closeModal(); if (await run('social.block', { id: d.id })) { toast('Oyuncu engellendi. Mesajları artık görünmeyecek.'); if (cur() === FR) reload(); } };
ACT.unblock = async d => { if (await run('social.unblock', { id: d.id })) after(d, 'Engel kaldırıldı.'); };

// Sohbet satırındaki "⋯": mesaj için şikâyet, gönderen için engel ve kart
ACT.msgMenu = d => {
  if (!d?.name) return;
  const sender = `data-id="${esc(d.id)}" data-name="${esc(d.name)}"`;
  const text = esc(d.text || '');
  showModal(`<h2>Mesaj · ${esc(d.name)}</h2><div class="in">
    <p class="mquote" tabindex="0">“${text}”</p>
    <div class="message-tools">
      <section aria-label="Mesaj işlemleri" class="mgrid">
        <button class="btn" data-a="pcard" ${sender}>Kartını aç</button>
        <button class="btn" data-a="pm" ${sender}>Özel mesaj yaz</button>
        <button class="btn red tehlike" data-a="reportAsk" ${sender} data-msg="${esc(d.msg)}" data-ch="${esc(d.ch)}" data-to="${esc(d.to || '')}" data-text="${text}">Mesajı şikâyet et</button>
        <button class="btn tehlike" data-a="blockAsk" ${sender}>Engelle</button>
      </section>
      <section class="message-reply" aria-label="Yanıt taslağı">
        <button class="btn" data-a="quoteMsg" ${sender} data-text="${text}">Alıntı yap</button>
        <b>Hızlı yanıt</b>
        <div>${['👍','👏','🙂','⚔️'].map(e => `<button class="btn" data-a="draftReply" data-e="${e}" aria-label="Taslağa ekle ${e}">${e}</button>`).join('')}</div>
        <small>Yanıtın taslağa eklenir.</small>
      </section>
    </div></div>`, 'contact-prompt message-sheet');
};
ACT.draftReply = d => {
  const input = document.getElementById('chtext') || document.getElementById('cbtext');
  if (!input || !d.e) return;
  closeModal();
  ACT.emoPick({ for: input.id, e: d.e });
  input.focus();
};
// Alıntı (19 Kas): mesajın kısaltılmış hâli yazı kutusunun başına eklenir; sohbet penceresi açıksa onun kutusuna, değilse alt sohbet çubuğuna
ACT.quoteMsg = d => {
  closeModal();
  const el = document.getElementById('chtext') || document.getElementById('cbtext'); if (!el) return;
  const t = String(d.text || '').replace(/\s+/g, ' ').trim(), q = `» ${d.name}: “${t.length > 40 ? t.slice(0, 39) + '…' : t}” `;
  el.value = (q + el.value).slice(0, +el.maxLength > 0 ? +el.maxLength : 200);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); el.scrollLeft = el.scrollWidth; } catch { /* bazı kutularda yok */ }
};
const REP = { id: null, name: '', msg: null, ch: null, to: null, text: '', reason: null };
function reportBox() {
  const note = $('#repnote')?.value || '';
  showModal(`<h2>Şikâyet et</h2><div class="in"><p><b>${esc(REP.name)}</b>${REP.msg ? ` · <span class="mquote">“${esc(REP.text)}”</span>` : ' adlı oyuncu'}</p>
    <div class="rgrid">${Object.entries(REPORT_REASONS).map(([k, v]) => `<button class="ibtn ${REP.reason === k ? 'sel' : ''}" data-a="repReason" data-k="${k}"><b>${v}</b></button>`).join('')}</div>
    <input type="text" id="repnote" maxlength="${REPORT_NOTE_MAX}" placeholder="Açıklama (isteğe bağlı)" autocomplete="off" value="${esc(note)}">
    <p class="mut">Şikâyetler yöneticilerce incelenir. Bir oyuncuyu günde bir kez şikâyet edebilirsin.</p>
    <div class="mbtns"><button class="btn red" data-a="repSend" ${REP.reason ? '' : 'disabled'}>Gönder</button><button class="btn" data-a="closeModal">Vazgeç</button></div></div>`, 'rep');
}
ACT.reportAsk = d => { if (!d?.name) return; Object.assign(REP, { id: d.id, name: d.name, msg: d.msg || null, ch: d.ch || null, to: d.to || null, text: d.text || '', reason: null }); const n = $('#repnote'); if (n) n.value = ''; reportBox(); };
ACT.repReason = d => { REP.reason = d.k; reportBox(); };
ACT.repSend = async () => {
  if (!REP.reason) return;
  const note = ($('#repnote')?.value || '').trim();
  const r = await run('chat.report', { id: REP.id, reason: REP.reason, ...(note ? { note } : {}), ...(REP.msg ? { msg: REP.msg, ch: REP.ch, ...(REP.to ? { to: REP.to } : {}) } : {}) });
  if (r) { closeModal(); toast('Şikâyetin alındı. Teşekkürler.'); }
};

// Oyuncu kartına eklenen düğmeler (ui-social.js: pcard çağırır). c.rel: { friend, in, out, blocked }
hooks.card = c => {
  if (c.me || !c.rel) return '';
  const id = `data-id="${esc(c.id)}" data-name="${esc(c.name)}" data-card="1"`, R = c.rel;
  const fr = R.blocked ? '' : R.friend ? `<button class="btn sm" data-a="frRemoveAsk" ${id}>Arkadaşlıktan çıkar</button>`
    : R.in ? `<button class="btn sm green" data-a="frAccept" ${id}>İsteği kabul et</button>`
      : R.out ? `<button class="btn sm" data-a="frCancel" ${id}>İsteği geri çek</button>` : `<button class="btn sm green" data-a="frAdd" ${id}>Arkadaş ekle</button>`;
  return `<div class="mbtns psoc">${R.friend ? '<span class="chip up">Arkadaşın</span>' : R.out ? '<span class="chip">İstek gönderildi</span>' : ''}${fr}${R.blocked ? `<button class="btn sm" data-a="unblock" ${id}>Engeli kaldır</button>` : `<button class="btn sm" data-a="blockAsk" ${id}>Engelle</button>`}<button class="btn sm" data-a="reportAsk" ${id}>Şikâyet et</button></div>`;
};
