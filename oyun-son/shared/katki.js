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
// Köz payı (binde Köz): geçerli katılım → adil TABAN + AZALAN VERİMLİ katkı bonusu bonusCap · x / (x + kap), x = max(0, puan − lo).
// Bonus yalnız sunucu tekrarındaki katkı puanının içbükey işlevidir (eşya/güç girdisi yok): güçlü eşya ancak savaşta gerçekten daha
// çok katkı üretirse daha çok pay getirir; her ek katkı puanının getirisi azalır, pay yumuşakça bonusCap'e yaklaşır, onu aşmaz.
// Payı oyuncunun birikimine (p.kozp) eklenir, her 1000'de bir Köz verilir. Ayrıntı ve ölçümler: docs/fable/KOZ_KATKI_SISTEMI.md §10.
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
  // pay (binde Köz) = base + round(bonusCap · x / (x + kap)), x = max(0, puan − lo); puan = D/Bcan + destek.
  // koz2 son ayar (2026-12-02; KOZ_KATKI_SISTEMI.md §10): basamaklı rampa (lo 0,30 → hi 0,80) yerine içbükey, yumuşak doygun bonus.
  // Biçim (lo, kap) Nadir +7 / Nadir +5 oranına, bonusCap 65 günlük gerçek eşya dağılımında toplam Köz = eski kural koşuluna göre
  // (test/pve/koz2_ayar.py; ayar tohumları 971000001–2, doğrulama 972000001–2). Önceki: pve4 20/200, xp3 2/29 (rampa).
  base: 2, bonusCap: 106, lo: 0.16, kap: 2.5,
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
 *  getirisi azalır, bonusCap'e yalnız yaklaşır. test/pve/koz_ayar.py bonusHam ile aynı işlem sırası. */
export function kozBonusHam(sc, K = KATKI) {
  const x = Math.max(0, sc - K.lo);
  return K.bonusCap * x / (x + K.kap);
}
/**
 * Katkı özetinden Köz payı (binde). Döner: { ok, why, sc, d, sup, parts, base, bonus, pay }
 * ok: geçerli katılım · sc: katkı puanı (boss canının oranı) · pay = base + bonus (binde Köz; bonus = round(kozBonusHam(sc)))
 */
export function kozPay(r, K = KATKI) {
  const B = Math.max(1, r.bHp || 1), acts = r.acts || 0, effR = acts ? (r.eff || 0) / acts : 0;
  const d = Math.max(0, r.D || 0) / B;
  const parts = {};
  for (const c of ['H', 'A', 'M', 'C']) parts[c] = Math.min(K.cap[c], K.w[c] * Math.max(0, r[c] || 0) / B);
  const sup = Math.min(K.cap.sup, parts.H + parts.A + parts.M + parts.C);
  const sc = d + sup;
  const why = acts < K.minActs ? 'acts' : effR < K.minEff ? 'eff' : !(r.D > 0) || sc < K.minSc ? 'low' : null;
  if (why) return { ok: false, why, sc: +sc.toFixed(4), d: +d.toFixed(4), sup: +sup.toFixed(4), parts, effR: +effR.toFixed(3), base: 0, bonus: 0, pay: 0 };
  const bonus = Math.round(kozBonusHam(sc, K));
  return { ok: true, why: null, sc: +sc.toFixed(4), d: +d.toFixed(4), sup: +sup.toFixed(4), parts, effR: +effR.toFixed(3), base: K.base, bonus, pay: K.base + bonus };
}
