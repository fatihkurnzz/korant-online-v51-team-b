// Köz katkı sistemi (Dünya Baskını). Köz (Tav Közü) eskiden boss'a verilen hasarın %50 eşiğine bağlıydı: basamaklı eşik,
// yollar arası küçük hasar farkını 19–81 puanlık Köz farkına çeviriyordu ve şifa / kalkan / savunma / kontrol hiç sayılmıyordu.
// Bu modül, SUNUCUNUN yeniden oynattığı savaşın olay akışından (battle.js replay → sink) rol katkısını hesaplar ve onu Köz
// payına çevirir. İstemciden gelen hiçbir katkı değeri okunmaz: girdi yalnız sunucuda kayıtlı hamlelerin tekrarıdır.
//
// Katkı türleri (hepsi can puanı; aynı olay yalnız bir türde sayılır):
//   D  etkili hasar      düşmanın canından gerçekten düşen (aşırı vuruş, kalkana giden pay sayılmaz; süren hasar dahil)
//   H  etkili şifa       kahramanın kendine/yoldaşına yaptığı ve cana yazılan şifa (taşan şifa, tam cana şifa 0; iksir hariç)
//   A  kalkan soğurması  kalkanın gerçekten emdiği hasar (kullanılmadan biten kalkan 0)
//   M  önlenen hasar     etkin savunma etkilerinin (Sağlamlık, Zırh; düşmanda Zayıflık, Atak Kırığı) kestiği hasar; motorun
//                        karşı-olgusal hesabı (battle.js kz). Alınan hasar ödüllendirilmez, yalnız kesilen pay ve tavanlı.
//   C  kontrol           düşmanın sersemletme/dondurma yüzünden kaybettiği hamle; değeri düşmanın hamle başı ortalama ham
//                        vuruşu. Aynı hedefe yinelenen kontrol azalan getiriyle sayılır (bağışıklık penceresi).
// Güçlendirme ayrıca sayılmaz: tek kahramanlı baskında kendine verdiğin güçlendirme zaten D / A / M olarak görünür (çift sayım yok).
//
// Köz payı: geçerli katılım için pozitif taban ve katkı puanından azalan getirili bonus.
// Eşya ve uzmanlık kimliği ödeme fonksiyonuna girmez. İç ölçek tam sayı birimleridir.
export const KOZ_MILLI_UNITS = 1024;
export const KOZ_WHOLE_UNITS = 1000 * KOZ_MILLI_UNITS;
export const KATKI = {
  v: 1,
  // geçerli katılım: en az bu kadar kendi hamlesi ve etkin hamle oranı (AFK / boş hamle koruması)
  minActs: 5, minEff: 0.6, minSc: 0.03,
  // destek türleri hasarla aynı para biriminde: cana yazılan / önlenen her can puanı bir katkı puanıdır (ağırlık 1). Tavanlar boss
  // canının oranı olarak; destek toplamı ayrıca tavanlı (yalnız destek üreterek hasarsız tam pay alınamaz)
  w: { H: 1, A: 1, M: 1, C: 1 },
  cap: { H: 0.1, A: 0.1, M: 0.1, C: 0.05, sup: 0.15 },
  // kontrol: aynı hedefte son `ccWin` kendi turunda sayılmış her kontrol bir sonrakinin değerini yarıya indirir
  ccWin: 6,
  // H1 geliştirici kalibrasyonu. Taban 1960, bonus asimptotu 441944 alt birim.
  base: 1960 / KOZ_MILLI_UNITS, bonusCap: 441944 / KOZ_MILLI_UNITS, kap: 30,
};

/**
 * Olay toplayıcı: replay(setup, actions, sink) için. feed(b, events) her ilerleyişin olaylarını alır; done() özet döndürür.
 * Yalnız A tarafının (oyuncu ve yoldaşı) katkısını sayar.
 */
export function katkiSink() {
  const hp = new Map(), side = new Map(), maxHp = new Map(), ccLog = new Map();
  const k = { lastBuff: false, D: 0, H: 0, A: 0, M: 0, Cn: 0, Cw: 0, acts: 0, eff: 0, foeActs: 0, foeRaw: 0, foeHits: 0, bHp: 0 };
  const sideOf = (b, id) => { if (!side.has(id)) { const u = b.units.find(x => x.id === id); side.set(id, u ? u.side : null); if (u) maxHp.set(id, u.maxHp); } return side.get(id); };
  const prevOf = id => (hp.has(id) ? hp.get(id) : maxHp.get(id) || 0);
  const foeDrop = (b, id, after) => { // düşman canındaki düşüş (yalnız azalma sayılır)
    if (sideOf(b, id) === 'A' || sideOf(b, id) === null) return 0;
    const pr = prevOf(id), nw = Math.max(0, after); hp.set(id, nw);
    return Math.max(0, pr - nw);
  };
  return {
    feed(b, events) {
      for (const u of b.units) { if (!side.has(u.id)) { side.set(u.id, u.side); maxHp.set(u.id, u.maxHp); } if (u.side !== 'A' && u.boss) k.bHp = Math.max(k.bHp, u.maxHp); }
      for (const ev of events) {
        if (ev.t === 'turn') {
          const mine = sideOf(b, ev.u) === 'A';
          for (const tk of ev.ticks || []) {
            if (tk.s === 'regen') { if (mine) k.H += tk.amt; hp.set(ev.u, tk.hp); }
            else if (!mine) k.D += foeDrop(b, ev.u, tk.hp); else hp.set(ev.u, tk.hp);
          }
          if (!mine) {
            if (ev.skip) { // kontrol: düşman hamle kaybetti; aynı hedefe yinelenen kontrol azalan getiriyle
              const L = ccLog.get(ev.u) || { t: 0, hits: [] }; L.t++;
              L.hits = L.hits.filter(x => L.t - x < KATKI.ccWin);
              k.Cn++; k.Cw += 1 / (1 << Math.min(10, L.hits.length)); L.hits.push(L.t); ccLog.set(ev.u, L);
            } else { const L = ccLog.get(ev.u) || { t: 0, hits: [] }; L.t++; ccLog.set(ev.u, L); }
          }
        } else if (ev.t === 'skill' || ev.t === 'pet') {
          const mine = sideOf(b, ev.u) === 'A';
          let eff = false, buff = false;
          for (const f of ev.fx || []) {
            const tgtA = sideOf(b, f.u) === 'A';
            if (f.k === 'dmg' || f.k === 'det' || f.k === 'guard') {
              if (!tgtA) { if (mine) { const d = foeDrop(b, f.u, f.hp); k.D += d; if (d > 0) eff = true; } else hp.set(f.u, Math.max(0, f.hp)); }
              else { hp.set(f.u, Math.max(0, f.hp)); if (!mine) { k.A += f.abs || 0; k.M += f.mit || 0; k.foeRaw += (f.amt || 0) + (f.mit || 0); k.foeHits++; } }
            } else if (f.k === 'heal') { hp.set(f.u, f.hp); if (mine && tgtA && f.amt > 0) { k.H += f.amt; eff = true; } else if (!tgtA && !mine) { /* düşman şifası: canı geri yükselir */ } }
            else if (f.k === 'st') { if (mine) { if (tgtA) buff = true; else eff = true; } } // düşmana tutan durum etkindir; kendine/yoldaşa güçlendirme aşağıda
            else if (f.k === 'mpBurn' || f.k === 'strip' || f.k === 'revive' || (f.k === 'cleanse' && tgtA)) { if (mine) eff = true; }
            else if (f.k === 'tm') { if (mine) buff = true; }
          }
          if (mine && ev.t === 'skill') {
            // Yalnız güçlendirme/kalkan veren hamle, bir önceki kendi hamlesi de öyleyse boş sayılır (güçlendirme yığma / bekleme)
            const only = !eff && buff, ok = eff || (only && !k.lastBuff);
            k.acts++; if (ok) k.eff++; k.lastBuff = only;
          }
          if (!mine && ev.t === 'skill') k.foeActs++;
        } else if (ev.t === 'pot') hp.set(ev.u, ev.hp);
      }
    },
    done() {
      const hit = k.foeActs ? k.foeRaw / Math.max(1, k.foeActs) : 0;
      return { v: KATKI.v, D: Math.round(k.D), H: Math.round(k.H), A: Math.round(k.A), M: Math.round(k.M), Cn: k.Cn, C: Math.round(k.Cw * hit), acts: k.acts, eff: k.eff, foeActs: k.foeActs, bHp: k.bHp };
    },
  };
}

/** Azalan verimli (içbükey) katkı bonusu, yuvarlamasız (binde Köz). Yalnız katkı puanına bağlıdır; puanla artar, her ek puanın
 *  getirisi azalır, bonusCap'e yalnız yaklaşır. */
export function kozBonusHam(sc, K = KATKI) {
  // Başlangıç noktası katılım sınırıdır. Geçerli aralıkta ayrı bir bonus eşiği yoktur.
  const x = Math.max(0, sc - K.minSc);
  return K.bonusCap * -Math.expm1(-x / K.kap);
}
/**
 * Katkı özetinden Köz payı (binde). Döner: { ok, why, sc, d, sup, parts, base, bonus, pay }
 * ok: geçerli katılım · sc: katkı puanı (boss canının oranı) · pay = base + bonus (binde gösterim); payUnits: tam sayı birikim
 */
export function kozPay(r, K = KATKI) {
  const B = Math.max(1, r.bHp || 1), acts = r.acts || 0, effR = acts ? (r.eff || 0) / acts : 0;
  const d = Math.max(0, r.D || 0) / B;
  const parts = {};
  for (const c of ['H', 'A', 'M', 'C']) parts[c] = Math.min(K.cap[c], K.w[c] * Math.max(0, r[c] || 0) / B);
  const sup = Math.min(K.cap.sup, parts.H + parts.A + parts.M + parts.C);
  const sc = d + sup;
  const why = acts < K.minActs ? 'acts' : effR < K.minEff ? 'eff' : !(r.D > 0) || sc < K.minSc ? 'low' : null;
  if (why) return { ok: false, why, sc: +sc.toFixed(4), d: +d.toFixed(4), sup: +sup.toFixed(4), parts, effR: +effR.toFixed(3), base: 0, bonus: 0, pay: 0, payUnits: 0 };
  const bonusUnits = Math.round(kozBonusHam(sc, K) * KOZ_MILLI_UNITS);
  const payUnits = Math.round(K.base * KOZ_MILLI_UNITS) + bonusUnits;
  const bonus = bonusUnits / KOZ_MILLI_UNITS;
  return { ok: true, why: null, sc: +sc.toFixed(4), d: +d.toFixed(4), sup: +sup.toFixed(4), parts, effR: +effR.toFixed(3), base: K.base, bonus, pay: payUnits / KOZ_MILLI_UNITS, payUnits };
}

// Eski kayıt kozp'yi binde saklar. kozr yalnız bir bindenin altındaki kalandır.
export function kozCredit(legacyMilli, remainder, payUnits) {
  const parsed = Math.floor(Number(legacyMilli) || 0);
  const milli = Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
  const carry = Number.isInteger(remainder) && remainder >= 0 && remainder < KOZ_MILLI_UNITS ? remainder : 0;
  if (!Number.isSafeInteger(payUnits) || payUnits < 0) throw new RangeError('Invalid Ember credit units');
  // Bölerek taşı: eski güvenli tamsayıyı 1024 ile çarpıp güvenli aralığı aşma.
  const combined = (milli % 1000) * KOZ_MILLI_UNITS + carry + payUnits % KOZ_WHOLE_UNITS;
  const units = combined % KOZ_WHOLE_UNITS;
  return {
    ember: Math.floor(milli / 1000) + Math.floor(payUnits / KOZ_WHOLE_UNITS) + Math.floor(combined / KOZ_WHOLE_UNITS),
    kozp: Math.floor(units / KOZ_MILLI_UNITS),
    kozr: units % KOZ_MILLI_UNITS,
  };
}
