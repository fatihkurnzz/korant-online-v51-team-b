// NBT-B: gerçek Chromium (sunucu kipi, paketli istemci) ortak odada; ağ context.setOffline ile kesilir/açılır.
// 2 oyuncu HTTP betiğiyle (sunucu örneği 2), 1 oyuncu tarayıcıda (sunucu örneği 1, statik sayfa da oradan). Saat: sahte ama İŞLEYEN.
// node _opus_denetim/betik/tarayici_kopma.mjs [mem|pg]   (portlar 8831/8832)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
import { ortam, saat, oyuncular, kaydol, oda, nobetDoc, replay, START } from './nb.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const KANIT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'kanit');
const tur = process.argv[2] || 'mem'; const R = { tur, olay: [], err: [] }; const log = (...a) => { const s = `[${((Date.now() - T0) / 1000).toFixed(1)}s] ` + a.join(' '); R.olay.push(s); console.log(s); try { fs.writeFileSync(path.join(KANIT, `tarayici_kopma2_${tur}.json`), JSON.stringify(R, null, 1)); } catch {} };
const T0 = Date.now(); let delta = 0; Object.defineProperty(saat, 'T', { get: () => Date.now() + delta, set: v => { delta = v - Date.now(); }, configurable: true });
const bekle = ms => new Promise(r => setTimeout(r, ms));
const E = await ortam(tur, { srv: { static: true }, ports: [8831, 8832] });
let tarayici;
try {
  const P = await oyuncular(E, [{ ad: 'TrHttp0' + tur, cls: 'warrior' }, { ad: 'TrHttp1' + tur, cls: 'mage' }, { ad: 'TrTara' + tur, cls: 'rogue' }]);
  P[0].k = 1; P[1].k = 1; P[2].k = 0; const B = P[2], sb = String(B.pid);
  await kaydol(E, P); saat.T = START - 40000; log('kayıt tamam; saat', new Date(saat.T).toISOString());
  tarayici = await chromium.launch(); const ctx = await tarayici.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage();
  await p.addInitScript(([tok]) => { try { localStorage.setItem('dd_token_v1', tok); localStorage.setItem('dd_oto', '1'); } catch { } }, [B.tok]);
  p.on('pageerror', e => R.err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') R.err.push('C: ' + m.text().slice(0, 160)); });
  const istek = { act: 0, hata: 0 }; p.on('requestfailed', q => { if (q.url().includes('/api/')) istek.hata++; }); p.on('request', q => { if (q.url().includes('/api/act')) istek.act++; });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const C = (src, arg) => p.evaluate(async ([src, arg]) => { const C = await import('/js/ui-core.js'); const A = await import('/js/api.js'); return await (new Function('C', 'A', 'arg', 'return (' + src + ')(C, A, arg)'))(C, A, arg); }, [src, arg]);
  await p.goto(`http://127.0.0.1:${E.ports[0]}/`); await p.waitForTimeout(2500);
  R.giris = { ldgo: await tk('.ld-go', 30000) }; await p.waitForTimeout(1500); R.giris.svgo = await tk('.sv-go', 6000); R.giris.tkenter = await tk('#tkenter', 30000); await p.waitForTimeout(5000);
  R.giris.durum = await C(`(C, A) => ({ local: window.DD_LOCAL, ad: A.S?.name, nobet: A.S?.nobet || null, simdi: A.now() })`); log('giriş', JSON.stringify(R.giris));
  // nöbet başlasın: HTTP oyuncular lobiye girer; tarayıcı kendi otomatik çekilmesiyle (ui-nobet.js setInterval 2 sn) gelmeli
  saat.T = START + 500; let id; for (const X of P.slice(0, 2)) { const r = await X.act('coop.join', {}, 1); id ??= r.j.result?.id; } log('http lobi', id);
  await C(`C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); }`).catch(() => {});
  let room; for (let k = 0; k < 30; k++) { await bekle(1000); room = await oda(E, id); if (room?.humans[sb]) break; }
  R.otomatikCekilme = !!room?.humans[sb]; if (!R.otomatikCekilme) { log('otomatik çekilme olmadı → ACT.nbGo'); await C(`C => { C.ACT.nbGo(); }`); for (let k = 0; k < 10; k++) { await bekle(1000); room = await oda(E, id); if (room?.humans[sb]) break; } }
  log('oda', room?.status, 'insanlar', Object.keys(room?.humans || {}).join(','));
  // DÜZELTME (v2): ortak odada dd_oto tercihi kendiliğinden açmıyor (1. koşuda tarayıcı hiç hamle yapmadı) → Otomatik düğmesine bas
  await bekle(3000); R.otoOnce = await C(`(C, A) => ({ auto: !!document.querySelector('#bauto.on, #bauto.active, #bauto[aria-pressed=true]') })`).catch(e => ({ HATA: e.message }));
  R.otoTik = await tk('#bauto', 8000); await bekle(500); log('Otomatik tıklandı', R.otoTik);
  // HTTP oyuncu döngüsü: sıra HTTP oyuncudaysa oynar; tarayıcı çevrimdışıyken sırası gelirse saati turnAt+1'e alıp yoklar (zaman aşımı)
  let cevrimdisi = false, dur = false, autoB = 0; const byPid = new Map(P.map(x => [String(x.pid), x]));
  const dongu = (async () => { while (!dur) { await bekle(250); const r = await oda(E, id); if (!r || r.status !== 'run') { if (r?.status === 'over') break; continue; } const { b, r: rr } = replay(r); if (rr.over) continue; const ctl = String(b.pending?.ctl);
      if (ctl === sb) { if (cevrimdisi && saat.T < r.turnAt) { const n0 = r.acts.length; saat.T = r.turnAt + 1; await P[0].act('coop.view', { id, from: n0 }, 1); const r2 = await oda(E, id); if (r2.acts.at(-1)?.by === 'auto') { autoB++; log('tarayıcının sırası zaman aşımıyla yapay hamle: i=', n0); } } continue; }
      const X = byPid.get(ctl); if (X) await X.act('coop.act', { id, i: r.acts.length, c: b.autoChoice() }, 1); } })();
  // tarayıcı kendi hamlesini yapana kadar bekle
  for (let k = 0; k < 60; k++) { await bekle(1000); room = await oda(E, id); if (room.acts.some(a => a.by === sb) || room.status === 'over') break; }
  R.ilkTarayiciHamlesi = room.acts.findIndex(a => a.by === sb); log('tarayıcı ilk hamle i=', R.ilkTarayiciHamlesi, 'toplam', room.acts.length);
  await p.screenshot({ path: path.join(KANIT, 'tarayici2_1_savas.jpg'), type: 'jpeg', quality: 50 });
  // AĞ KES
  cevrimdisi = true; await ctx.setOffline(true); const nKes = room.acts.length; const hataKes = istek.hata; log('ağ kesildi; n=', nKes);
  for (let k = 0; k < 40 && autoB < 1; k++) await bekle(500);
  await bekle(4000); room = await oda(E, id); R.kesinti = { nKes, nAc: room.acts.length, autoB, istekHatasi: istek.hata - hataKes, status: room.status };
  await p.screenshot({ path: path.join(KANIT, 'tarayici2_2_cevrimdisi.jpg'), type: 'jpeg', quality: 50 });
  // AĞ AÇ
  await ctx.setOffline(false); cevrimdisi = false; log('ağ açıldı; n=', room.acts.length);
  const bHamleOnce = room.acts.filter(a => a.by === sb).length;
  for (let k = 0; k < 75; k++) { await bekle(1000); room = await oda(E, id); if (k % 10 === 0) log('bekle', room.status, room.acts.length, JSON.stringify(room.done)); if (room.status === 'over' && room.done?.[sb]) break; }
  dur = true; await dongu;
  R.sonuc = { status: room.status, winner: room.over?.winner, acts: room.acts.length, bHamleToplam: room.acts.filter(a => a.by === sb).length, bHamleKesintidenSonra: room.acts.filter(a => a.by === sb).length - bHamleOnce, auto: room.acts.filter(a => a.by === 'auto').length, autoB, done: room.done, credited: room.credited };
  R.istemci = await C(`(C, A) => ({ bt: !!document.getElementById('battleUI') && document.getElementById('battleUI').hidden === false, modal: (document.querySelector('#modal:not([hidden])')?.innerText || '').slice(0, 200), akce: A.S?.akce })`).catch(e => ({ HATA: e.message }));
  R.akce = { tarayici: (await B.kayit()).akce, http: [(await P[0].kayit()).akce] };
  R.istek = istek; R.by = (await nobetDoc(E, room.key)).by;
  await p.screenshot({ path: path.join(KANIT, 'tarayici2_3_son.jpg'), type: 'jpeg', quality: 50 }); log('son', JSON.stringify(R.sonuc));
} catch (e) { R.HATA = e.stack; } finally { if (tarayici) await tarayici.close(); R.sunucuHatalari = E.hatalar.slice(0, 8); await E.kapat(); }
R.err = R.err.filter(x => !/favicon/.test(x)).slice(0, 30);
fs.writeFileSync(path.join(KANIT, `tarayici_kopma2_${tur}.json`), JSON.stringify(R, null, 1)); console.log(JSON.stringify({ ...R, olay: undefined }, null, 1));
