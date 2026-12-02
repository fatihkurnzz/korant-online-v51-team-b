// Sunucu kipi ARAYÜZ savaşı testi (B-28): gerçek oyun sunucusu ayrı süreçte (node sunucu/sunucu.mjs, geçici dosya deposu, DD_KOR varsayılan
// = sunucu otoriteli savaş). Savaşlar sayfa içinden değil, ARAYÜZDEN oynanır: VS ekranı → Savaş → canlandırmalı runBattle, OTO açık;
// her hamle step → act('battle.act') ile gider, dönen nonce ile battle.advance(c, nz). Hedef: ardışık savaşların HEPSİ sonuç ekranına varır.
// Akış: hesap → karakter → öğretici atla → PvE 1-1 × PVE_N (varsayılan 4) → kayıt yaması Sv. 50 → Meydan × ARENA_N (varsayılan 2).
// "Yavaş" ile "askıda" ayrılır: ilerleme = battle.act sayısı + motor saati; ASKI_S (varsayılan 90) sn hiçbir battle.act gitmezse askıda sayılır.
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node test/tarayici/sunucu_kip_arayuz.js [çıktı.json]   (SPORT, varsayılan 8897)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2] || 'sunucu_kip_arayuz.json'; const SPORT = +(process.env.SPORT || 8897);
const PVE_N = +(process.env.PVE_N ?? 4), ARENA_N = +(process.env.ARENA_N ?? 2), ASKI_S = +(process.env.ASKI_S || 90);
const KOK = path.resolve(__dirname, '..', '..'); const IL = require('./ilerleme.js'); // Meydan listesi koşul+ilerleme tabanlı; yeniden başlatmada sayfa about:blank (DUZELTME.md)
(async () => {
  const { spawn } = require('child_process'); const os = require('os');
  const { FileStore } = await import(path.join(KOK, 'sunucu/store-file.mjs'));
  const { charCurrent } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
  const DOSYA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'korant-ui-')), 'dunya.json');
  const R = { savaslar: [], err: [], ag: { act: 0, hata: [] } };
  let cocuk = null;
  const baslat = async () => { cocuk = spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, PORT: String(SPORT), DD_FILE: DOSYA, DD_SWEEP_MS: '5000' }, stdio: ['ignore', 'pipe', 'pipe'] });
    cocuk.stderr.on('data', d => R.sunucu_stderr = ((R.sunucu_stderr || '') + d).slice(-600));
    await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sunucu açılmadı')), 30000); cocuk.stdout.on('data', d => { if (/http:\/\/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); cocuk.on('exit', c => no(new Error('sunucu çıktı ' + c))); }); };
  const sunucuCpu = () => { try { const f = fs.readFileSync(`/proc/${cocuk.pid}/stat`, 'utf8').split(') ')[1].split(' '); return +f[11] + +f[12]; } catch { return null; } };
  const durdur = async () => { if (!cocuk) return; const c = cocuk; cocuk = null; c.kill('SIGTERM'); await new Promise(ok => { c.on('exit', ok); setTimeout(ok, 5000); }); };
  const base = `http://localhost:${SPORT}`;
  await baslat();
  const b = await chromium.launch(); let kod = 1;
  try {
    const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage(); const I = IL.kur(p); await I.hazir; let apiYanit = 0; p.on('response', r => { if (r.url().includes('/api/')) apiYanit++; });
    p.on('pageerror', e => R.err.push('JS: ' + e.message.slice(0, 200)));
    p.on('console', m => { if (m.type() === 'error') R.err.push('C: ' + m.text().slice(0, 200)); });
    const istek = new Map();
    p.on('request', q => { if (q.url().includes('/api/') && q.method() === 'POST') { let t = '?'; try { t = JSON.parse(q.postData() || '{}').type || q.url().split('/api/')[1]; } catch { } istek.set(q, t); if (t === 'battle.act') R.ag.act++; } });
    p.on('response', async r => { const t = istek.get(r.request()); if (!t) return; istek.delete(r.request()); if (r.status() >= 400) { let j = {}; try { j = await r.json(); } catch { } R.ag.hata.push(`${t} ${r.status()} ${j.code || ''}`); } });
    const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
    const C = (src, arg) => p.evaluate(async ([src, arg]) => { const C = await import('/js/ui-core.js'); const A = await import('/js/api.js'); return await (new Function('C', 'A', 'arg', 'return (' + src + ')(C, A, arg)'))(C, A, arg); }, [src, arg]);
    const kapat = () => C(`C => { const m = document.querySelector('#modal'); if (m) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.ACT.hub(); }`);

    // 1) açılış → hesap → karakter → öğretici atla
    await p.goto(base + '/'); await p.waitForTimeout(2500);
    await tk('.ld-go', 30000); await p.waitForTimeout(1500); await tk('.sv-go', 6000);
    await p.waitForSelector('#giris form', { timeout: 20000 });
    await p.click('#giris [data-m="register"]'); const user = 'ui' + Date.now().toString(36).slice(-6);
    await p.fill('#giris [name=user]', user); await p.fill('#giris [name=pass]', 'gizli1234'); await p.fill('#giris [name=pass2]', 'gizli1234');
    await p.click('#giris .gr-go'); await p.waitForSelector('#giris', { state: 'detached', timeout: 15000 });
    await p.waitForSelector('[data-o="race"]', { timeout: 30000 });
    await p.evaluate(() => document.querySelectorAll('[data-o="race"]')[0].click()); await p.waitForTimeout(800);
    await p.fill('#olzname', 'Arayuzcu'); await tk('#olzgo'); await p.waitForTimeout(3500);
    await tk('#tkenter', 12000); await p.waitForTimeout(5000);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
    for (let i = 0; i < 5; i++) { await p.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p.waitForTimeout(1500); }
    for (let i = 0; i < 40; i++) { const t = await C(`(C, A) => ({ son: !A.S.tut || !!A.S.tut.end, modal: !document.querySelector('#modal')?.hidden })`); if (t.modal) await p.evaluate(() => { const bs = [...document.querySelectorAll('#modal button')].filter(x => x.offsetParent); (bs.find(x => /Daha sonra|Hayır|Şimdi değil|Kapat|Tamam/.test(x.textContent)) || bs.at(-1))?.click(); }); if (t.son && !t.modal) break; await p.waitForTimeout(500); }
    await kapat(); await p.waitForTimeout(3000);
    await p.evaluate(() => localStorage.setItem('dd_oto', '1'));

    // Arayüzden bir savaş: VS ekranı → Savaş; OTO açık; sonuç ekranı (.p25bres) beklenir. Askı: ASKI_S sn yeni battle.act yok.
    const uiSavas = async (ad, hazirla) => {
      await C(hazirla); await p.waitForTimeout(2500);
      const a0 = R.ag.act, t0 = Date.now(); await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(4000);
      await p.evaluate(async () => { const { BT } = await import('/js/combat.js'); if (!BT.auto) document.querySelector('#bauto')?.click(); });
      let sonAct = R.ag.act, sonT = Date.now(), bitti = false;
      while (!bitti) {
        await p.waitForTimeout(1000);
        bitti = await p.evaluate(() => !!document.querySelector('.p25bres'));
        if (R.ag.act !== sonAct) { sonAct = R.ag.act; sonT = Date.now(); }
        if (!bitti && Date.now() - sonT > ASKI_S * 1000) break;
      }
      const s = { ad, bitti, hamle: R.ag.act - a0, sn: Math.round((Date.now() - t0) / 1000) };
      // askıda kaldıysa tanı: motor saati ve kare sayacı 3 sn arayla (ilerliyorsa saat/kare artar), sıra yazısı, açık pencere
      if (!bitti) s.tani = await p.evaluate(async () => { const E = await import('/js/engine3d.js'); const o = () => ({ saat: E.clock.time, olcek: E.clock.scale, kare: window.DD_GFX?.frameNo() }); const a = o(); await new Promise(r => setTimeout(r, 3000)); return { a, b: o(), bwho: document.querySelector('#bwho')?.innerText || '', modal: document.querySelector('#modal')?.hidden === false }; }).catch(e => String(e));
      R.savaslar.push(s); console.log(JSON.stringify(s));
      await kapat(); await p.waitForTimeout(2500);
      return bitti;
    };

    for (let i = 0; i < PVE_N; i++) await uiSavas('pve' + (i + 1), `async C => { await C.ACT.stage({ id: '1-1' }); }`);
    if (ARENA_N > 0) {
      // Meydan için Sv. 50 kayıt yaması (dev.* sunucuda kapalı): sunucu durdurulur, depo yamalanır, yeniden açılır
      await p.goto('about:blank'); await durdur(); const st = await new FileStore(DOSYA).init(); // yeniden başlatma penceresinde sayfa yoklamasın const pid = await charCurrent(st, 'u:' + user);
      { const r = await st.byId(pid); r.state.lvl = 50; r.state.xp = 0; r.state.akce += 200000; r.state.createdAt -= 10 * 86400000; r.state.battle = null; if (!(await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }]))) throw new Error('yama yazılamadı'); st.flush(); }
      await baslat();
      await p.goto(base + '/'); await p.waitForTimeout(2500); await tk('.ld-go', 30000); await p.waitForTimeout(1500); await tk('.sv-go', 6000);
      await tk('#tkenter', 30000); await p.waitForTimeout(6000); await kapat(); await p.waitForTimeout(3000);
      for (let i = 0; i < ARENA_N; i++) {
        await C(`async C => { C.ACT.meydan({ tab: 'fight' }); }`).catch(() => {});
        const rb = await IL.bekle({ ad: 'arena rakip listesi', tavanSn: 900, kosul: () => C(`(C, A) => (A.S.arena?.opp || []).length`), sinyaller: { sunucu: { oku: async () => `${sunucuCpu()}|${apiYanit}`, esikSn: 45 } }, kanit: () => I.ekran() });
        if (!rb.tamam) { R.savaslar.push({ ad: 'arena' + (i + 1), bitti: false, neden: 'rakip listesi gelmedi', bekleme: rb }); continue; }
        await uiSavas('arena' + (i + 1), `C => C.ACT.arenaVs({ i: 0 })`);
      }
    }
    R.err = R.err.filter(x => !/favicon/.test(x));
    R.gecen = R.savaslar.filter(s => s.bitti).length; R.toplam = R.savaslar.length;
    kod = R.gecen === R.toplam && R.toplam >= PVE_N + ARENA_N && !R.err.length && !R.ag.hata.length ? 0 : 1;
  } catch (e) { R.istisna = String(e?.stack || e).slice(0, 400); kod = 1; }
  finally { await b.close(); await durdur(); }
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ gecti: kod === 0, gecen: R.gecen, toplam: R.toplam, savaslar: R.savaslar.map(s => `${s.ad}:${s.bitti ? 'bitti' : 'ASKIDA'}(${s.hamle} hamle, ${s.sn} sn)`), ag_hata: R.ag.hata.slice(0, 6), err: R.err.slice(0, 6), istisna: R.istisna }, null, 1));
  process.exit(kod);
})();
