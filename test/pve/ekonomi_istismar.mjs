// Ekonomi istismar taraması (kural tablolarından, bütün eşya tabanları üzerinde): kapalı döngüde akçe üretilebilir mi?
//  1) yapay satıcıdan al → yapay alıcıya / Tüccar'a sat (BOT_MARKET, priceBounds, vergi, ilan ücreti)
//  2) Tüccar'dan al → Tüccar'a / yapay alıcıya sat
//  3) Tüccar'dan al → Örs'te +k (taş Tüccar/üretim fiyatıyla) → yapay alıcıya sat (adil değer taşı üretim akçesiyle sayar)
//  4) dönüşüm oranları: maden (cevher → akçe / taş), taş üretimi (toz + akçe), Tüccar taş/toz, Oba Dükkânı (tek yönlü)
// Çıkış: JSON; döngü kârı > 0 olan satır varsa çıkış kodu 1.  node --experimental-default-type=module test/pve/ekonomi_istismar.mjs <oyun-son>
import { resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
const root = resolve(process.argv[2] || 'oyun-son');
const M = Object.assign({}, ...await Promise.all(['items', 'guard', 'sinks', 'world', 'npc', 'content', 'clan'].map(n => import(pathToFileURL(resolve(root, 'shared', n + '.js'))))));
const { allBases, itemBase, fairValue, priceBounds, sellPrice, minPlus, BOT_MARKET, saleNet, listFee, npcPrice, NPC_MATS, STONES, UP_STONES, upOdds, upFee, MINE, FACTIONS } = M;
const facs = Object.keys(FACTIONS), out = { esya: 0, dongu: {}, uyari: [], oranlar: {} };
const enIyi = (k, v, ctx) => { const o = out.dongu[k] ||= { enBuyukKar: -Infinity, ornek: null, n: 0 }; o.n++; if (v > o.enBuyukKar) { o.enBuyukKar = Math.round(v); o.ornek = ctx; } };
const dustAkce = NPC_MATS.find(x => x.id === 'm:dust').price / 20; // Tüccar'da toz fiyatı (akçe/toz)
for (const b of allBases()) {
  const B0 = itemBase(b); if (!B0) continue;
  for (const g of [0, 1, 2]) for (const p0 of [0, 3, 5, 7]) {
    const it = M.normItem ? M.normItem({ b, g, p: Math.max(p0, minPlus(b)) }) : { b, g, p: Math.max(p0, minPlus(b)) };
    const fv = fairValue(it), PB = priceBounds(it); out.esya++;
    // yapay satıcının en ucuz ilanı (world.js marketRows ile aynı kırpma)
    const ask = Math.min(PB.max, Math.max(PB.min, Math.round(fv * BOT_MARKET.sellLo)));
    const bidMax = Math.min(PB.max, Math.floor(fv * BOT_MARKET.buyHi));
    for (const f of facs) {
      if (bidMax >= PB.min) enIyi('1a yapay→yapay', saleNet(bidMax, f) - listFee(bidMax) - ask, { b, g, p: it.p, f, ask, bid: bidMax });
      enIyi('1b yapay→Tüccar', sellPrice(it) - ask, { b, g, p: it.p, ask, sell: sellPrice(it) });
    }
  }
  // 2) Tüccar eşyası (Standart, en düşük artı)
  if (b.startsWith('w:') || b.startsWith('a:') || b.startsWith('p:')) {
    const it = { b, g: 0, p: minPlus(b) }, buy = npcPrice(b), fv = fairValue(it), PB = priceBounds(it);
    enIyi('2a Tüccar→Tüccar', sellPrice(it) - buy, { b, buy, sell: sellPrice(it) });
    const bid = Math.min(PB.max, Math.floor(fv * BOT_MARKET.buyHi));
    if (bid >= PB.min) for (const f of facs) enIyi('2b Tüccar→yapay', saleNet(bid, f) - listFee(bid) - buy, { b, f, buy, bid });
    // 3) Tüccar eşyası → Örs +k (beklenen bedel; taş üretim bedeli = akçe + toz × Tüccar toz fiyatı) → yapay alıcı
    let cost = buy;
    for (let k = it.p; k < 7; k++) {
      const o = upOdds({ ...it, p: k }), s = STONES[0];
      // T_k = (ücret + taş + düşme × T_{k−1}) / başarı (ors_maliyet.mjs ile aynı)
      const step = (upFee({ ...it, p: k }) + UP_STONES[k] * (s.akce + s.dust * dustAkce) + o.drop * (it._prev || 0)) / o.ok; it._prev = step; cost += step;
      const it2 = { b, g: 0, p: k + 1 }, fv2 = fairValue(it2), PB2 = priceBounds(it2), bid2 = Math.min(PB2.max, Math.floor(fv2 * BOT_MARKET.buyHi));
      if (bid2 >= PB2.min) for (const f of facs) enIyi('3 Tüccar→Örs→yapay', saleNet(bid2, f) - listFee(bid2) - cost, { b, f, plus: k + 1, maliyet: Math.round(cost), bid: bid2 });
    }
  }
}
// 4) dönüşüm oranları (tek yönlü; tersine yol yok → döngü değil)
const T = MINE.trade;
out.oranlar = {
  madenAkce: `1 cevher → ${T.akce.give.n} akçe`, madenTas0: `${T.stone0.ore} cevher → 1 Kaba (= ${T.stone0.ore * T.akce.give.n} akçe karşılığı)`,
  tasUretim: STONES.map(s => `${s.name}: ${s.dust} toz + ${s.akce} akçe (Tüccar tozuyla ${s.akce + s.dust * dustAkce} akçe)`),
  tuccarTas0: NPC_MATS.find(x => x.id === 'm:stone0').price, tuccarToz: dustAkce,
  tersYol: 'taş, toz, cevher, nişan ve yakut akçeye ya da birbirine geri çevrilemez (game.js/world.js/clanrules.js eylem listesinde yok)',
  obaDukkani: M.CLAN_SHOP.map(x => `${x.id}: ${x.cost} nişan, haftada ${x.max}`), bagis: `${M.NISAN.donatePer} akçe → 1 nişan; günlük sınır ${M.CLAN_DONATE.cap}`,
};
const bad = Object.entries(out.dongu).filter(([, o]) => o.enBuyukKar > 0);
out.sonuc = bad.length ? 'KÂRLI DÖNGÜ VAR: ' + bad.map(x => x[0]).join(', ') : 'kârlı kapalı döngü yok';
console.log(JSON.stringify(out, null, 1));
process.exit(bad.length ? 1 : 0);
