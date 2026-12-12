// KAY sunucu kipi ağ senaryoları (gerçek sunucu süreci + Chromium; değişmemiş oyun kodu).
// Kullanım: SPORT=18436 node t4_sunucu_ag.js <kök> <çıktı.json>   (DATABASE_URL verilirse PG)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const os = require('os'); const { spawn } = require('child_process');
const KOK = path.resolve(process.argv[2]); const out = process.argv[3] || 't4.json'; const SPORT = +(process.env.SPORT || 18436); const base = `http://localhost:${SPORT}`;
const DOSYA = path.join(fs.mkdtempSync(path.join(process.env.TMPD || os.tmpdir(), 'kay-t4-')), 'dunya.json');
const R = { depo: process.env.DATABASE_URL ? 'pg' : 'dosya' }; let ch = null;
const baslat = (ek = {}) => new Promise((ok, no) => { ch = spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, PORT: String(SPORT), DD_FILE: DOSYA, DD_BOTS: '0', DD_SWEEP_MS: '0', ...ek }, stdio: ['ignore', 'pipe', 'pipe'] });
  let e = ''; ch.stderr.on('data', d => e += d); const t = setTimeout(() => no(new Error('açılmadı ' + e)), 30000);
  ch.stdout.on('data', d => { if (/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); ch.on('exit', c => { clearTimeout(t); no(new Error('çıktı ' + c + e.slice(0, 300))); }); });
const durdur = () => new Promise(ok => { if (!ch) return ok(); const c = ch; ch = null; c.once('exit', ok); c.kill('SIGTERM'); });
const api = async (p, body, tok) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Session': 'nodecli', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json().catch(() => null) }; };
(async () => {
  await baslat(); const b = await chromium.launch();
  try {
    const reg = await api('/api/auth/register', { user: 'agci' + Date.now().toString(36).slice(-5), pass: 'gizli1234' }); const tok = reg.j.token;
    const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); await ctx.addInitScript(t => { try { localStorage.setItem('dd_token_v1', t); } catch { } }, tok);
    const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 200)));
    const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
    await p.goto(base + '/?gfx=low'); await p.waitForTimeout(2000); await tk('.ld-go', 30000); await p.waitForTimeout(1000); await tk('.sv-go', 6000); await p.waitForTimeout(2500);
    const A = (src, arg) => p.evaluate(async ([src, arg]) => { const A = await import('/js/api.js'); try { return { ok: true, v: await (new Function('A', 'arg', 'return (' + src + ')(A, arg)'))(A, arg) }; } catch (e) { return { ok: false, code: e.code, msg: e.message }; } }, [src, arg]);
    R.olustur = await A(`async A => { const r = await A.act('char.create', { name: 'Agci', race: 'sancak', cls: 'mage', gender: 'm' }); return !!A.S }`);
    const sun = async () => (await api('/api/me', {}, tok)).j?.state; // NOT: /api/me oturumu devralır; yalnız sonda kullanılır
    const ist = () => A(`A => ({ pots: A.S.pots.hp, akce: A.S.akce, battle: A.S.battle ? A.S.battle.id : null, energy: A.S.energy, stones: A.S.stones, items: A.S.items.map(i => [i.id, i.p]) })`);
    // Yanıt düşürücü: istenen türdeki /api/act isteğini sunucuya iletir (uygulanır), yanıtı istemciye ulaştırmaz
    let dusur = null, dusen = 0;
    await p.route('**/api/act', async route => { let t = ''; try { t = JSON.parse(route.request().postData()).type; } catch { }
      if (dusur && t === dusur) { dusur = null; dusen++; await route.fetch().catch(() => null); return route.abort('failed'); } return route.continue(); });
    // T1 npc.pot (Tüccar alım) yanıt kaybı + oyuncunun yeniden basması
    const i0 = await ist(); dusur = 'npc.pot';
    const t1a = await A(`A => A.act('npc.pot', { k: 'hp', n: 10 })`); const i1 = await ist();
    const t1b = await A(`A => A.act('npc.pot', { k: 'hp', n: 10 })`); const i2 = await ist();
    R.T1_npc_pot = { once: i0.v, ilk_cagri: t1a, ilk_sonra_istemci: i1.v, ikinci_cagri: t1b.ok, ikinci_sonra: i2.v, niyet: '1 alım (+10)', gerceklesen_hp_artisi: i2.v.pots - i0.v.pots, gerceklesen_akce: i2.v.akce - i0.v.akce };
    // T2 Örs (anvil.upgrade) yanıt kaybı + yeniden basma
    const staff = i2.v.items[0]?.[0]; dusur = 'anvil.upgrade';
    const t2a = await A(`(A, id) => A.act('anvil.upgrade', { id })`, staff); const j1 = await ist();
    const t2b = await A(`(A, id) => A.act('anvil.upgrade', { id })`, staff); const j2 = await ist();
    R.T2_ors = { once: { stones: i2.v.stones, akce: i2.v.akce, item: i2.v.items[0] }, ilk_cagri: t2a, istemci_ilk_sonra: { stones: j1.v.stones, akce: j1.v.akce }, ikinci: t2b, sonra: { stones: j2.v.stones, akce: j2.v.akce, item: j2.v.items[0] } };
    // T3 battle.start yanıt kaybı → istemci savaşı bilmiyor; yeniden başlatma, alışveriş
    dusur = 'battle.start';
    const t3a = await A(`A => A.act('battle.start', { stage: '1-1' })`); const k1 = await ist();
    const t3b = await A(`A => A.act('battle.start', { stage: '1-1' })`);
    const t3c = await A(`A => A.act('npc.pot', { k: 'hp', n: 1 })`); const k2 = await ist();
    const t3d = await A(`A => A.act('ping')`); const k3 = await ist();
    R.T3_savas_baslat = { ilk: t3a, istemci_savas_sonra: k1.v.battle, enerji_once: i2.v.energy, enerji_istemci: k1.v.energy, yeniden_baslat: t3b, alisveris: t3c, ping_sonra_istemci_savas: k3.v.battle, ping_sonra_enerji: k3.v.energy };
    // ana ekran (ACT.hub) açılırsa yarım savaş kapatılıyor mu (ui-hub.js:283)
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { C.ACT.hub?.(); } catch { } }); await p.waitForTimeout(1500); const k4 = await ist();
    R.T3_savas_baslat.hub_sonra_savas = k4.v.battle; R.T3_savas_baslat.hub_sonra_enerji = k4.v.energy;
    // T4 çevrimdışı: istek → 'network'; yeniden çevrimiçi → işlem gider
    await ctx.setOffline(true); const t4a = await A(`A => A.act('npc.pot', { k: 'hp', n: 1 })`); await ctx.setOffline(false); const t4b = await A(`A => A.act('npc.pot', { k: 'hp', n: 1 })`);
    R.T4_cevrimdisi = { cevrimdisi: t4a, geri_gelince: t4b.ok };
    // T5 sunucu derlemesi değişti (yeniden başlatma, farklı DD_BUILD) → 409 stale kilidi
    await durdur(); await baslat({ DD_BUILD: 'baska-derleme-1' });
    const t5 = await p.evaluate(async () => { const A = await import('/js/api.js'); const r = await Promise.race([A.act('ping').then(() => 'çözüldü', e => 'ret ' + e.code), new Promise(r => setTimeout(() => r('askıda (kilit: never)'), 3000))]); return { r, lock: A.locked() }; });
    await p.waitForTimeout(800); R.T5_derleme = { ...t5, ekran: (await p.evaluate(() => document.body.innerText.match(/[^\n]*(güncel|yenile)[^\n]*/i)?.[0] || null)) };
    // T6 oturum düştü (401): yeni sekme/sayfa ile devam; jeton sunucudan silinir
    const ctx2 = await b.newContext({ viewport: { width: 880, height: 406 } }); await ctx2.addInitScript(t => { try { localStorage.setItem('dd_token_v1', t); } catch { } }, tok);
    const q = await ctx2.newPage(); await q.goto(base + '/?gfx=low'); await q.waitForTimeout(2000);
    await q.evaluate(async () => { document.querySelector('.ld-go')?.click(); }); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelector('.sv-go')?.click()); await q.waitForTimeout(3000);
    await q.evaluate(async () => { const A = await import('/js/api.js'); const a = A.accountInfo(); if (a?.chars?.[0]) await A.act('char.select', { id: a.chars[0].id }); });
    await api('/api/auth/logout', {}, tok);
    const t6 = await q.evaluate(async () => { const A = await import('/js/api.js'); const C = await import('/js/ui-core.js'); const r = await C.run('npc.pot', { k: 'hp', n: 1 }); await new Promise(r => setTimeout(r, 800)); return { run: r, giris_formu: !!document.querySelector('#giris form'), metin: document.body.innerText.match(/[^\n]*(Oturum|giriş)[^\n]*/i)?.[0] || null, jeton: !!localStorage.getItem('dd_token_v1') }; });
    R.T6_oturum_401 = t6; await ctx2.close();
    R.dusen = dusen; R.err = err;
  } catch (e) { R.hata = String(e.stack); } finally { await b.close(); await durdur(); }
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1));
})();
