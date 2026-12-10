// Çalışma zamanı ses davranışı (AUD-01/AUD-02/TECH-07) — gerçek Chromium, kaynak.html (modül örnekleri paylaşılır).
// Oyun kodu değiştirilmez; yalnız sayfa içinden dışa açık işlevler çağrılır ve audioState().recent halkası okunur.
// node ses_calisma.js <port> <çıktı.json> <ırk>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PORT = '8790', OUT = 'ses.json', RACE = 'sancak'] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 } });
  const p = await ctx.newPage(); const err = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const R = { port: PORT, race: RACE, adim: {} };
  await p.goto(`http://127.0.0.1:${PORT}/kaynak.html`); await w(3000);
  R.adim.giris = await tk('.ld-go', 20000); await tk('.sv-go', 5000); await w(1200);
  R.adim.olustur = !!(await p.waitForSelector('[data-o="race"]', { timeout: 30000 }).catch(() => null));
  await ev(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), RACE);
  await p.fill('#olzname', 'Sesci' + (RACE === 'ocak' ? 'O' : 'S')); await tk('#olzgo'); await w(2500);
  await tk('#tkenter', 15000); await w(2000);
  await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await w(1500);
  await ev(() => document.querySelector('.tskip')?.click()); await w(1000);
  for (let i = 0; i < 4; i++) { await ev(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await w(1500); }
  await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.mouse.click(876, 402); await w(5000);
  R.adim.hub = await ev(() => !document.getElementById('hud')?.hidden);
  // Yardımcı: halkayı (recent) oku ve bir işlevden sonra eklenenleri döndür
  await ev(async () => {
    const A = await import('/js/audio.js'); const C = await import('/js/ui-core.js'); const API = await import('/js/api.js'); const X = await import('/js/sfx.js');
    window.__T = { A, C, API, X, oku: () => A.audioState().recent.map(r => (typeof r === 'string' ? r : r.name || r.n || JSON.stringify(r))) };
  });
  R.ring_ornek = await ev(() => window.__T.A.audioState().recent.slice(-3));
  // --- AUD-01a: Kristal Nöbeti dalga sonuçları. Akış (ui-nobet.js onDone): coop.done (taps) → showResult({id:0}) → hooks.battleResult(0, res)
  R.nobet = await ev(async () => {
    const { A, C, API, X } = window.__T; const out = [];
    const bUI = document.getElementById('battleUI'); const eskiH = bUI.hidden; bUI.hidden = false; X.SFX.over = true;
    for (let dalga = 1; dalga <= 3; dalga++) {
      const once = A.audioState().played; const res = { win: true, title: 'Nöbet', mode: 'nobet' };
      for (const fn of API.taps) { try { fn('coop.done', { id: 'oda1' }, Promise.resolve(res)); } catch { } }
      await new Promise(r => setTimeout(r, 50));
      C.hooks.battleResult?.(0, res);
      await new Promise(r => setTimeout(r, 400));
      const son = A.audioState().recent.slice(-6);
      out.push({ dalga, played_artis: A.audioState().played - once, son: JSON.stringify(son).slice(0, 400) });
      A.stop('bt.victory', 0.05); await new Promise(r => setTimeout(r, 12500)); // ölçülen ~10 sn yeniden çalma engeli dolsun (gerçek dalgalar arası süre > 12 sn)
    }
    // Karşı deneme: coop.done tapı OLMADAN yalnız showResult kancası (id:0) iki kez
    const k = []; for (let i = 0; i < 2; i++) { const once = A.audioState().played; C.hooks.battleResult?.(0, { win: true, mode: 'nobet' }); await new Promise(r => setTimeout(r, 400)); k.push(A.audioState().played - once); A.stop('bt.victory', 0.05); await new Promise(r => setTimeout(r, 12500)); }
    X.SFX.over = false; bUI.hidden = eskiH;
    return { dalgalar: out, yalniz_kanca_id0: k };
  });
  // --- AUD-01b: bt.victory durdurulduktan sonra yeniden çalma gecikmesi (iddia: 9,51 sn kilit)
  R.victory_kilit = await ev(async () => {
    const { A } = window.__T; const out = [];
    for (const bekle of [0.5, 3.2, 8, 8.5, 9, 9.5, 10, 11]) {
      const t0 = performance.now(); A.play('bt.victory'); await new Promise(r => setTimeout(r, 300)); A.stop('bt.victory', 0.35);
      await new Promise(r => setTimeout(r, bekle * 1000));
      const p0 = A.audioState().played, d0 = A.audioState().dropped; A.play('bt.victory'); await new Promise(r => setTimeout(r, 300));
      out.push({ bekle_sn: bekle, ilk_caldirmadan_sn: +((performance.now() - t0) / 1000).toFixed(2), caldi: A.audioState().played - p0, dusen: A.audioState().dropped - d0 });
      A.stop('bt.victory', 0.05); await new Promise(r => setTimeout(r, 13000));
    }
    return out;
  });
  // --- AUD-01c: Dünya Baskını sonu hangi ezgi (battle.finish, mode baskin; gerçek sonuç alanlarıyla: win yok/false, damage var)
  R.baskin = await ev(() => { const { X } = window.__T; const r = {}; for (const [ad, res] of [['baskin_win_false', { mode: 'baskin', win: false, damage: 1234, raid: {} }], ['baskin_win_yok', { mode: 'baskin', damage: 1234, raid: {} }], ['clanboss', { mode: 'clanboss', win: false }], ['stage_win', { mode: 'stage', win: true }]]) r[ad] = X.actionSounds('battle.finish', res).map(x => x[0]); return r; });
  // --- AUD-02: eylem sesleri eşlemesi (boş liste = sessiz)
  R.eylem_sesi = await ev(() => { const { X } = window.__T; const r = {}; for (const t of ['kesif.start', 'kesif.claim', 'kesif.cancel', 'quick.run', 'quick.skip', 'fish.cast', 'fish.reel', 'fish.sell', 'monthly.claim', 'monthly.bonus', 'weekly.claim', 'weekly.bonus', 'mq.claim', 'han.drink', 'ahir.feed', 'ahir.unlock', 'destan.solve', 'cal.claim', 'zafer.claim', 'online.claim', 'rank.claim', 'mine.collect', 'anvil.reforge', 'anvil.craft', 'karaborsa.buy', 'shop.buy', 'market.buy', 'market.sell', 'nobet.claim', 'promo.redeem', 'quest.claim', 'quest.bonus', 'daily.gift', 'wheel.spin', 'item.equip', 'item.sell', 'npc.buy', 'npc.pot', 'mail.claim']) { try { r[t] = X.actionSounds(t, { ok: true, loot: [] }, {}).map(x => x[0]); } catch (e) { r[t] = 'HATA ' + e.message; } } return r; });
  // --- AUD-02b: Ayarlar → Ses "Dene" düğmeleri
  await ev(() => window.__T.C.ACT.settings?.({ tab: 'ses' })); await w(1500);
  R.ayar_ses = await ev(async () => {
    const { A } = window.__T; const btn = [...document.querySelectorAll('#win button, #modal button')].filter(b => /Dene|Test|Çal/i.test(b.textContent)).map(b => ({ t: b.textContent.trim(), a: b.dataset.a, bus: b.dataset.bus || b.dataset.k || '' }));
    const sonuc = []; for (const b of [...document.querySelectorAll('#win button, #modal button')].filter(b => /Dene|Test|Çal/i.test(b.textContent))) { const p0 = A.audioState().played, r0 = A.audioState().recent.length, med0 = A.audioState().media.filter(m => m.busy === 'play').length; b.click(); await new Promise(r => setTimeout(r, 1500)); sonuc.push({ t: b.textContent.trim(), a: b.dataset.a, k: JSON.stringify(b.dataset), played: A.audioState().played - p0, son: JSON.stringify(A.audioState().recent.slice(-2)).slice(0, 200), medya_calan: A.audioState().media.filter(m => m.busy === 'play').length - med0 }); }
    return { dugmeler: btn, sonuc, sekme: document.querySelector('#win h2, #win .wt')?.textContent || '' };
  });
  await p.screenshot({ path: OUT.replace(/\.json$/, '_ayar_ses.png') });
  // --- TECH-07: servis çalışanı Range (206) yanıtını önbelleğe alıyor mu; DD_BUILD
  R.sw = await ev(async () => {
    const out = {}; try { const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; out.kayit = !!reg; } catch (e) { out.kayit = 'HATA ' + e.message; return out; }
    return out; });
  await p.reload(); await w(4000);
  R.sw2 = await ev(async () => {
    const out = { kontrol: !!navigator.serviceWorker.controller }; const f = '/audio/v51/amb/amb_elentha_gece.ogg';
    const r1 = await fetch(f, { headers: { Range: 'bytes=0-99' } }); out.r1 = { st: r1.status, cr: r1.headers.get('content-range'), n: (await r1.arrayBuffer()).byteLength };
    await new Promise(r => setTimeout(r, 500));
    const keys = await caches.keys(); out.onbellek = {}; for (const k of keys) { const c = await caches.open(k); const ks = await c.keys(); out.onbellek[k] = ks.filter(x => /audio/.test(x.url)).map(x => x.url.replace(/^.*\/audio\//, 'audio/')); }
    const r2 = await fetch(f); out.r2 = { st: r2.status, n: (await r2.arrayBuffer()).byteLength };
    await new Promise(r => setTimeout(r, 500));
    const r3 = await fetch(f, { headers: { Range: 'bytes=0-99' } }); out.r3_tam_sonra_range = { st: r3.status, cr: r3.headers.get('content-range'), n: (await r3.arrayBuffer()).byteLength };
    for (const k of await caches.keys()) { const c = await caches.open(k); out.onbellek2 = (await c.keys()).filter(x => /audio/.test(x.url)).length; }
    return out; });
  R.err = err; fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R).slice(0, 3000)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
