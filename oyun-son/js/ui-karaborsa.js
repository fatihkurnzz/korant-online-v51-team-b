// Karaborsa penceresi (19 Kas): Yemin Pazarı'ndaki koyu tezgâh. 3×3 raf; her rafta indirim rozeti, eski ve yeni yakut fiyatı,
// alınınca "Alındı" mührü. Raf 8 saatte bir yenilenir (shared/karaborsa.js); geri sayım başlıkta.
import { icmSoz } from './ic-mekan.js'; // P33: kaçakçı başarı/başarısızlık satırı (GPT)
import { S, now } from './api.js';
import { ACT, esc, fmt, run, showModal, openWin, redraw, cur, reload, clockText, ico, lootToast, toast, confirmBox, statText } from './ui-core.js';
import { itemBase, GRADES, gradeOf, mainStats, isCoef } from '../shared/items.js';
import { KARABORSA } from '../shared/karaborsa.js';
import { ri, riBuyuk } from './icons.js';
import { r4Url } from './rev04.js';

const goodsIcon = g => {
  const key = { stone: g.g === 2 ? 'icon_stone2_usta_bilegi_256' : g.g === 0 ? 'icon_stone0_kaba_bilegi_256' : 'icon_stone1_256', dust: 'ikon-ors-tozu-kesesi_256',
    seal: 'ui-icon-completed-seal_256', charm: 'icon_charm_ugur_muskasi_256' }[g.t];
  const u = key && r4Url('ui:' + key);
  return u ? `<img src="${u}" alt="">` : riBuyuk(g.t === 'stone' ? 'stone' + g.g : g.t === 'dust' ? 'toz' : g.t);
};
let tick = null;

function card(o, got) {
  const it = o.give.t === 'item' ? { b: o.give.b, g: o.give.g, p: 1 } : null, B = it && itemBase(it.b);
  const g = it ? gradeOf(it.b, it.g) : null, gc = g != null ? GRADES[g].color : '#c9b8ff';
  const name = it ? B.name : o.name, sub = it ? `${GRADES[g].name} · ${B.req > 1 ? `Sv. ${B.req}` : 'şartsız'}` : 'Malzeme';
  const pic = it ? ico(it) : goodsIcon(o.give);
  // B3 (P35 Karaborsa): kartta eşyanın ana niteliği (ör. "Saldırı 48"); malzemede satır yok
  const st0 = it ? Object.entries(mainStats(it)).find(([k]) => !isCoef(k)) : null, stat = st0 ? statText({ [st0[0]]: st0[1] }, it) : '';
  const durum = got ? 'Alındı' : 'Satın al';
  return `<button class="smug-card" data-a="kbBuy" data-i="${o.i}" ${got ? 'disabled' : ''}
    aria-label="${esc([name, sub, stat, '%' + o.disc + ' indirim', fmt(o.price) + ' Yakut', durum].filter(Boolean).join(' · '))}"
    style="--rarity:${gc}">
    <span class="smug-art">${pic}</span><b class="smug-disc">−%${o.disc}</b>
    <strong>${esc(name)}</strong>
    <span class="smug-desc">${esc(sub)}${stat ? ' · ' + esc(stat) : ''}</span>
    <span class="smug-price">${got ? 'Alındı' : `<s>${fmt(o.base)}</s> ${ri('gem')} <b>${fmt(o.price)}</b>`}</span>
  </button>`;
}
function page() {
  const D = cur()?.data;
  if (!D) return '<p class="mut">Karaborsa açılıyor…</p>';
  const left = Math.max(0, D.ends - now());
  return `<div class="smug">
    <div class="smug-time">Yeni raf <b id="kbleft">${clockText(left)}</b></div>
    <div class="smug-grid">${D.offers.map(o => card(o, D.got.includes(o.i))).join('')}</div>
    <div class="smug-foot"><b>${KARABORSA.periodMs / 3600000} saatte bir yenilenir</b><span>%${KARABORSA.disc.join('–%')} indirim · Ödeme Yakut</span></div>
  </div>`;
}
ACT.karaborsa = () => {
  clearInterval(tick);
  openWin({ title: 'Karaborsa', scr: 'karaborsa', fitInterior: true, load: () => run('karaborsa.view'), render: page });
  tick = setInterval(() => {
    const w = cur(); if (!w || w.title !== 'Karaborsa') return clearInterval(tick);
    const el = document.getElementById('kbleft'); if (!el || !w.data) return;
    const left = w.data.ends - now(); if (left <= 0) { w.data = null; reload(); return; }
    el.textContent = clockText(left);
  }, 1000);
};
ACT.kbBuy = d => {
  const w = cur(), o = w?.data?.offers?.[+d.i]; if (!o) return;
  const it = o.give.t === 'item' ? { b: o.give.b, g: o.give.g, p: 1 } : null;
  const name = it ? itemBase(it.b).name : o.name;
  const info = it ? `${esc(GRADES[gradeOf(it.b, it.g)].name)} · ${esc(statText(mainStats(it), it))}<br>` : '';
  const detail = `<b>${esc(name)}</b><br>${info}${fmt(o.price)} Yakut · %${o.disc} indirim`;
  if (S.yakut < o.price) {
    icmSoz('basarisizlik');
    showModal(`<h2>Karaborsa</h2><div class="in"><p>${detail}</p><p>Yeterli yakut yok. ${fmt(o.price - S.yakut)} Yakut eksik.</p>
      <div class="mbtns"><button class="btn" data-a="closeModal">Rafa dön</button></div></div>`);
    return;
  }
  const shelf = w.data;
  confirmBox('Karaborsa', `${detail}<br>Alınsın mı?`, async () => {
    if (cur() !== w || w.data !== shelf || now() >= shelf.ends) return toast('Raf yenilendi. Yeni fiyatı kontrol et.');
    const r = await run('karaborsa.buy', { i: o.i, ends: shelf.ends, price: o.price });
    icmSoz(r ? 'basari' : 'basarisizlik');
    if (!r) return;
    lootToast(r.loot);
    if (w.data === shelf) shelf.got = [...shelf.got, o.i];
    if (cur() === w) redraw();
  });
};
