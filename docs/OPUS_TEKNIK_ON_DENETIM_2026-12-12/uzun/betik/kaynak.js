// UZN-4: kaynak.html (geliştirme kaynakları) canlı turu, sunucu kipi (gerçek sunucu süreci, PG). index.html ile aynı akış ve API karşılaştırması.
// node kaynak.js <çıktı.json>  (DATABASE_URL, SPORT=8865)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const KOK = path.resolve(__dirname, '..', '..'); const OUT = process.argv[2]; const SPORT = +(process.env.SPORT || 8865); const base = `http://127.0.0.1:${SPORT}`;
const R = { aday_sha: '838032c7fb0c1309d8942c4b77d17b9a8b303c00', sayfa: {} };
let ch = null;
const baslat = () => new Promise((ok, no) => { ch = spawn(process.execPath, [path.join(KOK, '_opus_denetim/betik/sunucu-saat.mjs')], { env: { ...process.env, PORT: String(SPORT), DD_BOTS: '0', DD_SWEEP_MS: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
  const t = setTimeout(() => no(new Error('açılmadı')), 30000); ch.stdout.on('data', d => { if (/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); });
const api = async (p, body, tok) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json().catch(() => null) }; };
(async () => {
  const { PgStore } = await import(path.join(KOK, 'sunucu/store-pg.mjs'));
  { const s0 = new PgStore(process.env.DATABASE_URL); await s0.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); await s0.init(); await s0.close(); }
  await baslat();
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const sayfa of ['kaynak.html', 'index.html']) {
      const u = 'ky' + sayfa.slice(0, 3) + Date.now().toString(36).slice(-4); const reg = await api('/api/auth/register', { user: u, pass: 'gizli12345' }); const tok = reg.j.token;
      await api('/api/char', { type: 'char.create', name: sayfa === 'index.html' ? 'Dizinci' : 'Kaynakci', race: 'ocak', cls: 'mage', gender: 'f' }, tok);
      const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); await ctx.addInitScript(t => { try { localStorage.setItem('dd_token_v1', t); localStorage.setItem('dd_oto', '1'); } catch { } }, tok);
      const p = await ctx.newPage(); const O = { hata: [], konsol: [], http4xx5xx: [], failed: [], api: [], istek: 0, html_durum: null };
      p.on('pageerror', e => O.hata.push(e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') O.konsol.push(m.type() + ': ' + m.text().slice(0, 200)); });
      p.on('request', q => { O.istek++; if (q.url().includes('/api/')) { try { O.api.push(JSON.parse(q.postData() || '{}').type || q.url().split('/api/')[1]); } catch { O.api.push(q.url().split('/api/')[1]); } } });
      p.on('requestfailed', q => O.failed.push(q.url().slice(-90) + ' ' + q.failure()?.errorText));
      p.on('response', s => { if (s.status() >= 400) O.http4xx5xx.push(s.status() + ' ' + s.url().slice(-90)); if (s.url().endsWith('/' + sayfa)) O.html_durum = s.status(); });
      const t0 = Date.now(); await p.goto(base + '/' + sayfa); await p.waitForTimeout(2500);
      const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
      O.ldgo = await tk('.ld-go', 40000); await p.waitForTimeout(1500); O.svgo = await tk('.sv-go', 10000); await tk('#tkenter', 20000); await p.waitForTimeout(7000);
      O.acilis_ms = Date.now() - t0;
      O.durum = await p.evaluate(async () => { const A = await import('/js/api.js'); return { DD_LOCAL: window.DD_LOCAL, ad: A.S?.name, irk: A.S?.faction, lvl: A.S?.lvl, paket: !!window.DD_PAKET, hub: document.documentElement.dataset.hub2d || null }; });
      // aynı işlem dizisi
      O.islem = await p.evaluate(async () => { const C = await import('/js/ui-core.js'); const A = await import('/js/api.js'); const out = {};
        for (const [t, a] of [['npc.pot', { k: 'hp', n: 2 }], ['realm.view', {}], ['market.list', {}], ['chat.send', { ch: 'g', text: 'kaynak denemesi' }], ['dev.give', {}], ['battle.abandon', { id: 'yok' }]]) { try { const r = await A.act(t, a); out[t] = 'ok ' + JSON.stringify(r).slice(0, 60); } catch (e) { out[t] = 'ret ' + e.code; } }
        for (const e of ['bag', 'quests', 'mail', 'otag']) { try { await C.ACT[e]?.({}); await new Promise(r => setTimeout(r, 900)); out['pencere_' + e] = document.querySelector('#win:not([hidden])') ? 'açıldı' : 'açılmadı'; C.closeWin(true); } catch (x) { out['pencere_' + e] = 'istisna ' + x.message; } }
        out.akce = A.S?.akce; out.hp = A.S?.pots?.hp; return out; });
      await p.evaluate(async () => { const B = await import('/js/ui-battle.js'); B.startBattle({ stage: '1-1' }, true); }); let son = false; for (let i = 0; i < 90 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => document.querySelector('.p25bres')?.className?.match(/zafer|yenilgi/)?.[0] || false); }
      O.savas = son; await p.screenshot({ path: path.join(path.dirname(OUT), sayfa.replace('.html', '') + '_savas_sonu.jpg'), type: 'jpeg', quality: 50 });
      O.api_ozet = O.api.reduce((m, t) => (m[t] = (m[t] || 0) + 1, m), {}); delete O.api; O.konsol = O.konsol.slice(0, 20); O.failed = O.failed.slice(0, 20); O.http4xx5xx = O.http4xx5xx.slice(0, 20);
      R.sayfa[sayfa] = O; console.log(sayfa, JSON.stringify(O).slice(0, 1500)); await ctx.close();
    }
  } catch (e) { R.istisna = String(e.stack).slice(0, 600); }
  finally { await b.close(); ch.kill('SIGTERM'); }
  fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); process.exit(0);
})();
