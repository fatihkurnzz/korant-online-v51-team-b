// İlerleme tabanlı bekleme (docs/fable/regresyon/SURE_ASIMI_KOK_NEDEN.md, DUZELTME.md).
// İlke: bir olayı duvar saatine bağlı SABİT süre beklemek yok. Koşul gelene dek beklenir; her ilerleme sinyalinin kendi durgunluk
// eşiği vardır: bir sinyal eşiği kadar ilerlemezse "ASKI" (KALDI) ve kanıt yazılır (her sinyalin son ilerleme anı, son örnekler,
// ekran durumu, konsol). tavanSn yalnız çok geniş bir yedektir ("TAVAN (yedek)" — yine KALDI ama test ilerliyordu).
// Sayfa ana iş parçacığı tümüyle kilitlenirse p.evaluate dönmez: her okuma zaman sınırlıdır; yanıtsız okuma "ilerleme yok" sayılır.
const uyu = ms => new Promise(r => setTimeout(r, ms));
const YANITSIZ = Symbol('yanitsiz');
async function zamanli(pr, ms) { let t; try { return await Promise.race([Promise.resolve(pr).catch(e => ({ __hata: String(e?.message || e).slice(0, 120) })), new Promise(r => { t = setTimeout(() => r(YANITSIZ), ms); })]); } finally { clearTimeout(t); } }

// bekle({ ad, kosul: async () => truthy, sinyaller: { ad: { oku: async () => sayı|dizgi, esikSn } }, tavanSn, aralikMs, kanit: async () => obje })
// Dönüş: { tamam, aski, tavan, ad, sure_sn, deger (koşulun son değeri), son_ilerleme: { sinyal: { deger, once_sn } }, iz: [...son 20 örnek], kanit }
async function bekle({ ad, kosul, sinyaller = {}, tavanSn = 900, aralikMs = 1000, kanit }) {
  const t0 = Date.now(), sn = () => +((Date.now() - t0) / 1000).toFixed(1), S = {};
  for (const [k, s] of Object.entries(sinyaller)) S[k] = { deger: undefined, son: Date.now(), esik: s.esikSn, oku: s.oku };
  const iz = []; let deger;
  for (;;) {
    const kv = await zamanli(kosul(), 20000);
    if (kv !== YANITSIZ && kv && !kv.__hata) { deger = kv; return { tamam: true, ad, sure_sn: sn(), deger }; }
    const ornek = { t: sn() };
    for (const [k, s] of Object.entries(S)) {
      const v = await zamanli(s.oku(), Math.min(20000, s.esik * 1000 / 3));
      const okundu = v !== YANITSIZ && v != null && !(typeof v === 'object' && v.__hata) && !(typeof v === 'number' && Number.isNaN(v));
      ornek[k] = v === YANITSIZ ? 'yanıtsız' : okundu ? v : (v && v.__hata) || null;
      if (okundu && v !== s.deger) { s.son = Date.now(); s.deger = v; }
    }
    iz.push(ornek); if (iz.length > 20) iz.shift();
    const durgun = Object.entries(S).find(([, s]) => (Date.now() - s.son) / 1000 > s.esik);
    const tavan = sn() > tavanSn;
    if (durgun || tavan) {
      const son_ilerleme = Object.fromEntries(Object.entries(S).map(([k, s]) => [k, { deger: s.deger ?? null, once_sn: +((Date.now() - s.son) / 1000).toFixed(1), esik_sn: s.esik }]));
      const r = { tamam: false, aski: !!durgun, tavan: !durgun && tavan, ad, sure_sn: sn(), hukum: durgun ? `ASKI: '${durgun[0]}' ${durgun[1].esik} sn ilerlemedi` : `TAVAN (yedek ${tavanSn} sn) aşıldı; ilerleme sürüyordu`, son_ilerleme, iz };
      if (kanit) r.kanit = await zamanli(kanit(), 30000).then(v => v === YANITSIZ ? 'kanıt okunamadı (sayfa yanıtsız)' : v);
      return r;
    }
    await uyu(aralikMs);
  }
}

// Sayfa izleyicisi: ağ yanıt sayacı (Node tarafı) + DOM değişim sayacı (sayfa içi MutationObserver) + oyunun kare sayacı.
// kur(p) yeni sayfadan hemen sonra, ilk gezinmeden ÖNCE çağrılır.
function kur(p) {
  const I = { yanit: 0, istek: 0, acik: new Set(), konsol: [] };
  p.on('request', q => { I.istek++; I.acik.add(q); }); p.on('requestfinished', q => { I.yanit++; I.acik.delete(q); }); p.on('requestfailed', q => { I.yanit++; I.acik.delete(q); });
  p.on('console', m => { I.konsol.push(`${m.type()}: ${m.text().slice(0, 160)}`); if (I.konsol.length > 12) I.konsol.shift(); });
  const kurulum = p.addInitScript(() => { globalThis.__ddMut = 0; const bas = () => { try { new MutationObserver(l => { globalThis.__ddMut += l.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } catch { } }; if (document.documentElement) bas(); else addEventListener('DOMContentLoaded', bas); });
  I.hazir = kurulum;
  // sayfa etkinliği imzası: ağ yanıtı, DOM değişimi ya da kare ilerledikçe değişir
  I.etkinlik = async () => { const s = await p.evaluate(() => `${globalThis.__ddMut || 0}|${window.DD_GFX?.frameNo?.() ?? '-'}`); return `${I.yanit}|${s}`; };
  I.kare = () => p.evaluate(() => window.DD_GFX?.frameNo?.() ?? null);
  // ekran durumu kanıtı: açık pencere/kip, savaş şeridi, yer, son konsol satırları, açık ağ istekleri
  I.ekran = async (ek = {}) => { const d = await p.evaluate(() => ({ yer: document.documentElement.dataset.place || '', hub: document.documentElement.dataset.hub2d || '', pencere: document.querySelector('#win:not([hidden]) h2, #win:not([hidden]) .wt')?.innerText?.slice(0, 60) || (document.querySelector('#win:not([hidden])') ? 'açık' : ''), modal: document.querySelector('#modal:not([hidden])')?.innerText?.slice(0, 100) || '', savas: ['#bwho', '#border', '#bwave'].map(s => document.querySelector(s)?.innerText || '').join(' | ').replace(/\s+/g, ' ').slice(0, 160), sonuc: !!document.querySelector('.p25bres'), kare: window.DD_GFX?.frameNo?.() ?? null, gorunur: document.visibilityState })).catch(e => ({ hata: String(e.message).slice(0, 100) }));
    return { ...d, konsol: I.konsol.slice(-6), acik_istek: [...I.acik].slice(0, 6).map(q => q.url().replace(/^https?:\/\/[^/]+/, '').slice(0, 60)), load: require('fs').readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' '), ...ek }; };
  return I;
}

// Seçici/koşul beklemesi: sayfa etkinliği (ağ+DOM+kare) durgunSn ilerlemezse askı. Oyun sahnesi sürekli çizdiği için "öğe hiç gelmedi"
// durumunu ancak tavan yakalar; bu yüzden isteğe bağlı öğeler için seciciler bir LİSTE verilir (akışın olası sonraki durumlarından biri).
async function secici(p, I, seciciler, { ad, durgunSn = 30, tavanSn = 300 } = {}) {
  const l = [].concat(seciciler);
  const r = await bekle({ ad: ad || l.join(' | '), tavanSn, kosul: () => p.evaluate(l => l.find(s => document.querySelector(s)) || null, l), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: durgunSn } }, kanit: () => I.ekran() });
  return r;
}
// tıkla: seçici gelene dek (ilerleme tabanlı) bekle ve tıkla; gelen seçiciyi döndürür (gelmezse null; r ayrıntısı I.son'da)
async function tikla(p, I, seciciler, opt = {}) { const r = await secici(p, I, seciciler, opt); I.son = r; if (!r.tamam) { (I.askilar ||= []).push(r); return null; } await p.evaluate(s => document.querySelector(s)?.click(), r.deger); return r.deger; }

// Savaş sonucu beklemesi (duman, ses+yaratık, kapanış): .p25bres gelene dek; kare sayacı 30 sn YA DA motor saati (engine3d clock.time,
// oyun saati) 60 sn ilerlemezse ASKI. Motor kare başına en çok 0,05 sn ilerler (engine3d.js realDt tavanı): düşük kare hızında savaş
// uzun sürer ama ikisi de ilerler — bu yavaşlıktır, askı değil.
async function savasSonu(p, I, { ad = 'savaş', kareEsik = 30, saatEsik = 60, tavanSn = 900 } = {}) {
  return bekle({ ad, tavanSn, kosul: () => p.evaluate(() => !!document.querySelector('.p25bres')),
    sinyaller: { kare: { oku: I.kare, esikSn: kareEsik }, motor_saati: { oku: () => p.evaluate(async () => +(await import('/js/engine3d.js')).clock.time.toFixed(2)), esikSn: saatEsik } },
    kanit: () => I.ekran() });
}

// Yapay askı (testin askıyı hâlâ yakaladığını göstermek için; YAPAY_ASKI=1): oyunun çizim döngüsünü dondurur. three.js
// setAnimationLoop her karede window.requestAnimationFrame'i çağırır; onu boşa çevirmek kare sayacını ve motor saatini durdurur.
async function yapayAski(p) { await p.evaluate(() => { window.__ddRafAsil = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; }); }

module.exports = { bekle, kur, secici, tikla, savasSonu, yapayAski, uyu, zamanli, YANITSIZ };
