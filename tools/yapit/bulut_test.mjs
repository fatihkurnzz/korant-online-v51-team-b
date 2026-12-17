// Yapıt kalıcı kayıt aynası (ortam.js 2c) için sahte platform db ile davranış testi. Oyun yüklenmez: yalnız derlenmiş index.html'deki
// satır içi ortam betiği boş bir sayfada çalıştırılır; window.claude.use('db'|'user') düğüm tarafındaki bellek içi depoya bağlanır.
// Kullanım: node tools/yapit/bulut_test.mjs <yapıt çıktı dizini> [çıktı.json]
// Senaryolar: (1) ilk yazım A yuvası, (2) boş yerelde buluttan geri yükleme + tek yeniden yükleme, (3) ikinci yazım B yuvası ve meta
// geçişi, (4) yarıda kalan yazım (meta yazılamadı) eski tam kaydı bozmaz, (5) yavaş okuma sırasında yeni yerel kayıt: bulut geri
// yüklenmez, eski bulut kaydı '~onceki' yuvasına saklanır, (6) 60 000 karakterlik Türkçe parça 256 KiB altında.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const CIK = path.resolve(process.argv[2] || 'yapit_cikti'), OUT = process.argv[3] || '';
const html = fs.readFileSync(path.join(CIK, 'index.html'), 'utf8');
const ortam = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(x => x.includes('B_ANAHTAR'));
if (!ortam) { console.error('ortam betiği bulunamadı'); process.exit(2); }
const SAYFA = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>${ortam}</script></body></html>`;
const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(SAYFA); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL_ = `http://127.0.0.1:${srv.address().port}/a/b/index.html`;

const DB = new Map(); let gecikme = 0, metaHata = false, yazimSay = 0;
const sonuc = { senaryo: {}, hata: [] };
const ok = (ad, kosul, ayrinti) => { sonuc.senaryo[ad] = { gecti: !!kosul, ayrinti }; if (!kosul) sonuc.hata.push(ad); };
const metin = (n, tohum) => { let s = '{"v":2,"ad":"' + tohum + '","x":"'; const T = 'ğüşıöçĞÜŞİÖÇ'; while (s.length < n) s += T[(s.length * 7 + tohum.length) % T.length] + 'a'; return s.slice(0, n) + '"}'; };

const b = await chromium.launch();
async function ac(yerel) {
  const ctx = await b.newContext();
  await ctx.exposeFunction('__dbOp', async (op, ad, veri) => {
    if (op === 'get') { if (gecikme) await new Promise(r => setTimeout(r, gecikme)); return DB.has(ad) ? DB.get(ad) : null; }
    if (op === 'set') { if (metaHata && ad.endsWith('~meta')) throw new Error('yazım kesildi'); const j = JSON.parse(veri); if (Buffer.byteLength(veri) > 262144) throw new Error('256 KiB aşıldı: ' + ad); DB.set(ad, j); yazimSay++; return true; }
  });
  await ctx.addInitScript(([y]) => {
    if (y && !sessionStorage.getItem('__ilk')) { sessionStorage.setItem('__ilk', '1'); for (const [k, v] of Object.entries(y)) localStorage.setItem(k, v); }
    const doc = ad => ({ get: () => window.__dbOp('get', ad).then(d => ({ exists: d != null, data: () => d })), set: o => window.__dbOp('set', ad, JSON.stringify(o)) });
    window.claude = { use: n => Promise.resolve(n === 'db' ? { doc } : n === 'user' ? { id: () => Promise.resolve('kullanici-1') } : null) };
  }, [yerel || null]);
  const p = await ctx.newPage(); let yuklenme = 0; p.on('load', () => yuklenme++);
  await p.goto(URL_); return { ctx, p, yuklenme: () => yuklenme };
}
const bosalt = async p => { await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); };
const bekle = async (kosul, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await kosul()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };
const K = 'dd_local_world_v2', P = 'data/users/kullanici-1/';
const bulutMetni = slotAd => { const m = DB.get(P + slotAd); if (!m) return null; const on = P + slotAd.replace(/~(meta|onceki)$/, '') + '~' + m.s + '~'; let s = ''; for (let i = 0; i < m.n; i++) { const d = DB.get(on + i); if (!d) return null; s += d.d; } return s.length === m.len ? s : null; };

try {
  // 1) İlk yazım
  const W1 = metin(150000, 'bir'); let o = await ac({ [K]: W1 });
  await bekle(() => o.p.evaluate(() => window.__KORANT_YAPIT?.bulut?.durum === 'acik'));
  await bosalt(o.p); await bekle(async () => DB.has(P + K + '~meta'));
  const m1 = DB.get(P + K + '~meta');
  ok('1_ilk_yazim_A', m1?.s === 'A' && m1.n === 3 && bulutMetni(K + '~meta') === W1, { meta: m1 && { s: m1.s, n: m1.n, len: m1.len } });
  const enBuyuk = Math.max(...[...DB.entries()].filter(([k]) => k.includes('~A~')).map(([, v]) => Buffer.byteLength(JSON.stringify(v))));
  ok('6_parca_256KiB_alti', enBuyuk < 262144, { en_buyuk_bayt: enBuyuk });
  await o.ctx.close();

  // 2) Boş yerel → geri yükleme + tek yeniden yükleme
  o = await ac(null);
  const geri = await bekle(() => o.p.evaluate(K => localStorage.getItem(K), K).then(v => v != null));
  await new Promise(r => setTimeout(r, 1000));
  const v2 = await o.p.evaluate(K => localStorage.getItem(K), K);
  ok('2_geri_yukleme', geri && v2 === W1 && o.yuklenme() === 2, { yuklenme: o.yuklenme() });

  // 3) Güncelleme → B yuvası
  const W2 = metin(130000, 'iki');
  await o.p.evaluate(([K, W]) => localStorage.setItem(K, W), [K, W2]); await bosalt(o.p);
  await bekle(async () => DB.get(P + K + '~meta')?.s === 'B');
  const m3 = DB.get(P + K + '~meta');
  ok('3_ikinci_yazim_B', m3?.s === 'B' && bulutMetni(K + '~meta') === W2, { meta: m3 && { s: m3.s, n: m3.n } });

  // 4) Yarıda kalan yazım: parçalar A'ya yazılır, meta yazılamaz → bulut hâlâ W2
  metaHata = true; const W3 = metin(140000, 'uc');
  await o.p.evaluate(([K, W]) => localStorage.setItem(K, W), [K, W3]); await bosalt(o.p);
  await new Promise(r => setTimeout(r, 2500)); metaHata = false;
  ok('4_yarida_kalan_yazim', DB.get(P + K + '~meta')?.s === 'B' && bulutMetni(K + '~meta') === W2, {});
  await o.ctx.close();

  // 5) Yavaş okuma sırasında yeni karakter: geri yükleme yok, eski bulut kaydı ~onceki'de
  gecikme = 2500; o = await ac(null);
  const W4 = metin(20000, 'yeni');
  await o.p.evaluate(([K, W]) => localStorage.setItem(K, W), [K, W4]);
  await new Promise(r => setTimeout(r, 6000)); gecikme = 0;
  await bosalt(o.p); await bekle(async () => bulutMetni(K + '~meta') === W4);
  const yerel5 = await o.p.evaluate(K => localStorage.getItem(K), K);
  ok('5_yavas_okuma_yeni_karakter', yerel5 === W4 && o.yuklenme() === 1 && bulutMetni(K + '~meta') === W4 && bulutMetni(K + '~onceki') === W2,
    { yuklenme: o.yuklenme(), onceki_var: DB.has(P + K + '~onceki'), panel_onceki: await o.p.evaluate(() => window.__KORANT_YAPIT?.bulut?.oncekiSaklandi) });
  await o.ctx.close();
} catch (e) { sonuc.hata.push('istisna: ' + (e && e.stack || e)); }
await b.close(); srv.close();
sonuc.gecti = sonuc.hata.length === 0; sonuc.belge_yazimi = yazimSay;
const s = JSON.stringify(sonuc, null, 1); if (OUT) fs.writeFileSync(OUT, s + '\n'); console.log(s); process.exit(sonuc.gecti ? 0 : 1);
