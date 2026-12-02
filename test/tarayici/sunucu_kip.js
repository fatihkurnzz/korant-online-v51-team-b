// Sunucu kipi uçtan uca tarayıcı testi (SON madde 3): gerçek oyun sunucusu ayrı süreçte (node sunucu/sunucu.mjs, geçici dosya deposu,
// DD_KOR varsayılan = kör tohum, DD_BOTS varsayılan = yapay dünya açık) statik dosyalarla birlikte SPORT'ta dinler; Chromium istemciyi oradan yükler.
// Akış: hesap aç → karakter oluştur → öğreticiyi atla → başkent → PvE (1-1, OTO) → [kayıt yaması: Sv. 50] → Meydan (arena, OTO)
//       → Kristal Nöbeti kaydı (ortak oda; nöbet açık değilse yalnız kayıt denenir, savaş hamlesi "denenmedi" yazılır).
// Doğrulananlar: her savaş hamlesi /api/act battle.act ile gider ve kabul edilir; battle.finish 200+ok; ödül (akçe/XP) ve Meydan puanı
// sunucu durumunda işlenir; konsolda hata yok. Kayıt yaması yalnız ön koşuldur (Sv. 50, dev.* sunucuda kapalı): sunucu durdurulup depo dosyasına yazılır, sunucu yeniden açılır.
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node test/tarayici/sunucu_kip.js [çıktı.json]   (SPORT, varsayılan 8896)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2] || 'sunucu_kip.json'; const SPORT = +(process.env.SPORT || 8896);
const KOK = path.resolve(__dirname, '..', '..'); const IL = require('./ilerleme.js');
// Beklemeler ilerleme tabanlı (docs/fable/regresyon/DUZELTME.md): arena listesi sunucu CPU'su ya da /api yanıtı ilerledikçe beklenir,
// 45 sn hiçbiri ilerlemezse ASKI (kanıtlı). Sunucu yeniden başlatılırken sayfa about:blank'tadır (yoklama ERR_CONNECTION_REFUSED üretmez).
// YAPAY_ASKI=1: Meydan çağrısından hemen önce sunucu süreci SIGSTOP ile dondurulur (testin askıyı yakaladığı gösterilir).
(async () => {
  // Sunucu ayrı süreçte: node sunucu/sunucu.mjs (dosya deposu, DD_KOR/DD_BOTS varsayılan). Aynı süreçte koşturulduğunda
  // Playwright ile olay döngüsünü paylaşıyor ve savaş canlandırması zaman zaman askıda kalıyordu (bkz. SON_EKSIKLER.md).
  const { spawn } = require('child_process'); const os = require('os');
  const { FileStore } = await import(path.join(KOK, 'sunucu/store-file.mjs'));
  const { charCurrent } = await import(path.join(KOK, 'oyun-son/shared/account.js'));
  const DOSYA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'korant-e2e-')), 'dunya.json');
  let cocuk = null;
  const baslat = async () => { cocuk = spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, PORT: String(SPORT), DD_FILE: DOSYA, DD_SWEEP_MS: '5000' }, stdio: ['ignore', 'pipe', 'pipe'] });
    cocuk.stderr.on('data', d => R.sunucu_stderr = ((R.sunucu_stderr || '') + d).slice(-600));
    await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sunucu açılmadı')), 30000); cocuk.stdout.on('data', d => { if (/http:\/\/localhost/.test(String(d))) { clearTimeout(t); ok(); } }); cocuk.on('exit', c => no(new Error('sunucu çıktı ' + c))); }); };
  const sunucuCpu = () => { try { const f = fs.readFileSync(`/proc/${cocuk.pid}/stat`, 'utf8').split(') ')[1].split(' '); return +f[11] + +f[12]; } catch { return null; } };
  const sunucuDurum = () => { try { return fs.readFileSync(`/proc/${cocuk.pid}/stat`, 'utf8').split(') ')[1].split(' ')[0]; } catch { return null; } };
  const durdur = async () => { if (!cocuk) return; const c = cocuk; cocuk = null; c.kill('SIGTERM'); await new Promise(ok => { c.on('exit', ok); setTimeout(ok, 5000); }); };
  // depo anlık görüntüsü (sunucu yazdıktan ~200 ms sonra dosyaya düşer)
  const depo = async () => { await new Promise(r => setTimeout(r, 700)); return await new FileStore(DOSYA).init(); };
  const R0 = {}; let R;
  const base = `http://localhost:${SPORT}`;
  R = { adim: {}, ag: { act: {}, hata: [] }, savas: {}, err: [] }; const ok = (k, v) => { R.adim[k] = !!v; return !!v; };
  await baslat();
  const b = await chromium.launch(); let kod = 1;
  try {
    const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage(); const I = IL.kur(p); await I.hazir; let apiYanit = 0, yenidenBaslatma = false;
    p.on('response', r => { if (r.url().includes('/api/')) apiYanit++; });
    await p.addInitScript(() => { globalThis.__REJ = []; addEventListener('unhandledrejection', e => globalThis.__REJ.push(String(e.reason?.stack || e.reason).slice(0, 400))); addEventListener('error', e => globalThis.__REJ.push('E ' + String(e.message).slice(0, 300))); });
    p.on('pageerror', e => R.err.push('JS: ' + e.message.slice(0, 200)));
    p.on('console', m => { if (m.type() === 'error') R.err.push('C: ' + m.text().slice(0, 200)); });
    // ağ kaydı: her /api/act isteğinin türü ve yanıtı
    const bekleyen = new Map(), acikIstek = new Map();
    p.on('request', q => { acikIstek.set(q, Date.now()); if (q.url().includes('/api/act')) (R.ag.zaman ||= []).push([Date.now(), (() => { try { return JSON.parse(q.postData()).type; } catch { return '?'; } })()]); }); p.on('requestfinished', q => acikIstek.delete(q)); p.on('requestfailed', q => { acikIstek.delete(q); if (/ERR_ABORTED/.test(q.failure()?.errorText || '') && !q.url().includes('/api/')) return; /* sayfa yenileme / ortam sesi akışı kesmesi */ if (yenidenBaslatma && /ERR_ABORTED|ERR_CONNECTION_REFUSED/.test(q.failure()?.errorText || '')) { (R.ag.yok_sayilan ||= []).push('yeniden başlatma penceresi: ' + q.url().slice(-50) + ' ' + q.failure()?.errorText); return; } R.ag.hata.push('AĞ ' + q.url().slice(-60) + ' ' + (q.failure()?.errorText || '')); });
    p.on('request', q => { if (q.url().includes('/api/') && q.method() === 'POST') { let t = '?'; try { t = JSON.parse(q.postData() || '{}').type || q.url().split('/api/')[1]; } catch { } bekleyen.set(q, t); } });
    p.on('response', async r => { const q = r.request(), t = bekleyen.get(q); if (!t) return; bekleyen.delete(q); let j = {}; try { j = await r.json(); } catch { }
      const a = (R.ag.act[t] ||= { n: 0, ok: 0, red: [] }); a.n++; if (r.status() === 200 && j.ok) a.ok++; else a.red.push(`${r.status()}:${j.code || ''}`);
      if (r.status() >= 400 && !(t === 'battle.act' && r.status() === 409)) R.ag.hata.push(`${t} ${r.status()} ${j.code || ''}`); });
    const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
    const C = (src, arg) => p.evaluate(async ([src, arg]) => { const C = await import('/js/ui-core.js'); const A = await import('/js/api.js'); return await (new Function('C', 'A', 'arg', 'return (' + src + ')(C, A, arg)'))(C, A, arg); }, [src, arg]);
    const durum = () => C(`(C, A) => ({ akce: A.S.akce, xp: A.S.xp, lvl: A.S.lvl, battles: A.S.stats?.battles, rating: A.S.arena?.rating, battle: A.S.battle ? A.S.battle.mode || 'pve' : null })`);
    // B-28: sn SANİYEDİR. Eskiden `i < ms / 1000` yazılıydı ve çağıran saniye (150) verdiği için döngü bir kez dönüyordu: arayüz savaşı
    // için toplam ~18 sn bekleniyor, yüklü makinede ~45 sn süren 8 hamlelik savaş "askıda" sanılıyordu (B-28'in kök nedeni).
    const sonuc = async (sn) => { await p.waitForTimeout(+(process.env.ILK_BEKLE || 12000)); for (let i = 0; i < sn; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => !!document.querySelector('.p25bres'))) return true; } return false; };

    // 1) açılış → sunucu seç → hesap aç
    await p.goto(base + '/' + (process.env.GFX ? '?gfx=' + process.env.GFX : '')); await p.waitForTimeout(2500);
    await tk('.ld-go', 30000); await p.waitForTimeout(1500); await tk('.sv-go', 6000);
    ok('giris_ekrani', await p.waitForSelector('#giris form', { timeout: 20000 }).catch(() => null));
    ok('yerel_kip_kapali', await p.evaluate(() => window.DD_LOCAL === false));
    await p.click('#giris [data-m="register"]'); const user = 'e2e' + Date.now().toString(36).slice(-6);
    await p.fill('#giris [name=user]', user); await p.fill('#giris [name=pass]', 'gizli1234'); await p.fill('#giris [name=pass2]', 'gizli1234');
    await p.click('#giris .gr-go');
    ok('hesap_acildi', await p.waitForSelector('#giris', { state: 'detached', timeout: 15000 }).then(() => true).catch(() => false));
    // 2) karakter oluştur
    await p.waitForSelector('[data-o="race"]', { timeout: 30000 });
    await p.evaluate(() => document.querySelectorAll('[data-o="race"]')[0].click()); await p.waitForTimeout(800);
    await p.fill('#olzname', 'Sunucucu'); await tk('#olzgo'); await p.waitForTimeout(3500);
    await tk('#tkenter', 12000); await p.waitForTimeout(5000);
    let st = await depo(); const pid = await charCurrent(st, 'u:' + user); ok('karakter_sunucuda', pid != null && (await st.byId(pid))?.state?.name === 'Sunucucu');
    // 3) öğreticiyi atla → başkent
    await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
    for (let i = 0; i < 5; i++) { await p.evaluate(() => { document.querySelector('.p26o-x, .tskip')?.click(); for (const x of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam)$/.test(x.textContent.trim()) && x.offsetParent) { x.click(); break; } }); await p.waitForTimeout(1500); }
    // öğretici atlama sunucuda işlenene dek bekle (tut.end); açılan izin/bilgi penceresi kendi düğmesiyle kapatılır
    for (let i = 0; i < 40; i++) { const t = await C(`(C, A) => ({ son: !A.S.tut || !!A.S.tut.end, modal: !document.querySelector('#modal')?.hidden ? document.querySelector('#modal').innerText.slice(0, 80) : '' })`); if (t.modal) { R.savas.ogretici_penceresi = t.modal; await p.evaluate(() => { const bs = [...document.querySelectorAll('#modal button')].filter(x => x.offsetParent); (bs.find(x => /Daha sonra|Hayır|Şimdi değil|Kapat|Tamam/.test(x.textContent)) || bs.at(-1))?.click(); }); } if (t.son && !t.modal) break; await p.waitForTimeout(500); }
    R.savas.ogretici_bitti = await C(`(C, A) => !A.S.tut || !!A.S.tut.end`);
    await C(`async C => { C.closeWin(true); C.ACT.hub(); }`); await p.waitForTimeout(4000);
    ok('baskent', await p.evaluate(() => /baskent|capital/.test(document.documentElement.dataset.place || '') || !!document.querySelector('#hud')));

    // Savaş sürücüsü (sayfa içinde, istemcinin kendi api.js'i ve motoru ile): battle.start → her hamle battle.act (sunucu
    // nonce'u döner) → battle.finish. Arayüz canlandırmasıyla oynatma UI_SAVAS=1 ile ayrıca denenir; ardışık arayüz savaşları için
    // test/tarayici/sunucu_kip_arayuz.js (B-28: "askı" testin bekleme süresi hatasıydı, bkz. sonuc).
    const savas = args => p.evaluate(async args => {
      const A = await import('/js/api.js'); const { Battle } = await import('/shared/battle.js');
      const b = (await A.act('battle.start', args)).battle;
      const setup = { party: b.party, waves: b.waves, seed: b.seed, enrageTurn: b.enrageTurn, turnCap: b.turnCap, restoreOnWave: !!b.opts.restoreOnWave, lead: !!b.lead, v: b.eng || 1, bdw: b.opts.bdw || null, drawOnCap: b.opts.drawOnCap === true, bannerRounds: b.opts.bannerRounds === true, ...(b.opts.race === true ? { race: true } : {}) };
      const bt = new Battle(setup); let r = bt.advance(); const actions = [], t0 = Date.now();
      while (!r.over && actions.length < 600) { const c = bt.autoChoice(); const a = await A.act('battle.act', { id: b.id, i: actions.length, c }); actions.push(c); r = bt.advance(c, a.nz); await new Promise(z => setTimeout(z, 60)); }
      // sunucunun süre tabanı (guard.js tooFast: tur başına ~75 ms): gerçek oyuncunun canlandırmalı süresinden çok kısa bitirilmez
      const bekle = (bt.summary().turns || 0) * 120 - (Date.now() - t0); if (bekle > 0) await new Promise(z => setTimeout(z, bekle));
      const res = await A.act('battle.finish', { id: b.id, actions });
      return { kor: !!b.kor, hamle: actions.length, sonuc: r.over, sunucu_sonuc: res?.win ?? res?.result ?? null, akce: res?.akce ?? res?.gold ?? null };
    }, args);
    const uiSavas = async (hazirla) => { await C(hazirla); await p.waitForTimeout(2500); await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(5000);
      await p.evaluate(async () => { const { BT } = await import('/js/combat.js'); if (!BT.auto) document.querySelector('#bauto')?.click(); });
      return await sonuc(+(process.env.UI_SAVAS_S || 150)); };

    // 4) PvE savaşı (Vahran Ovası 1-1)
    const d0 = await durum(); const a0 = JSON.parse(JSON.stringify(R.ag.act));
    if (process.env.UI_SAVAS) { await p.evaluate(() => localStorage.setItem('dd_oto', '1')); R.savas.pve_ui = await uiSavas(`async C => { await C.ACT.stage({ id: '1-1' }); }`); }
    if (!R.savas.pve_ui) { await C(`C => { const m = document.querySelector('#modal'); if (m) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); }`); try { R.savas.pve_surucu = await savas({ stage: '1-1' }); } catch (e) { R.savas.pve_surucu = { hata: String(e.message || e).slice(0, 160) }; } }
    await p.waitForTimeout(1500);
    const d1 = await durum(); const fark = k => (R.ag.act[k]?.n || 0) - (a0[k]?.n || 0), farkOk = k => (R.ag.act[k]?.ok || 0) - (a0[k]?.ok || 0);
    st = await depo(); const srvP = (await st.byId(pid)).state;
    R.savas.pve = { battle_start: fark('battle.start'), battle_act: fark('battle.act'), battle_act_ok: farkOk('battle.act'), battle_finish: fark('battle.finish'), battle_finish_ok: farkOk('battle.finish'), once: d0, sonra: d1, sunucu_akce: srvP.akce, sunucu_xp: srvP.xp, sunucu_savas: srvP.stats?.battles };
    ok('pve_sonuc', R.savas.pve_ui || R.savas.pve_surucu?.sonuc === 'A');
    ok('pve_hamleler_sunucuda', R.savas.pve.battle_act >= 3 && R.savas.pve.battle_act_ok === R.savas.pve.battle_act);
    ok('pve_finish_kabul', R.savas.pve.battle_finish === 1 && R.savas.pve.battle_finish_ok === 1);
    ok('pve_odul_islendi', srvP.akce > d0.akce && d1.akce === srvP.akce && (srvP.stats?.battles || 0) > (d0.battles || 0) && srvP.battle == null);
    await C(`C => { const m = document.querySelector('#modal'); if (m) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.ACT.hub(); }`); await p.waitForTimeout(2500);

    // 5) Meydan (arena): kayıt yaması Sv. 50 (dev.* sunucuda kapalı)
    // sunucu durdurulur (dosyaya yazar), kayıt yamalanır, sunucu yeniden açılır; istemci aynı jetonla yeniden bağlanır
    // yeniden başlatma penceresinde sayfa yoklama yapmasın (ERR_CONNECTION_REFUSED beklenen davranış, hata değil): önce about:blank
    yenidenBaslatma = true; await p.goto('about:blank'); await durdur(); st = await new FileStore(DOSYA).init();
    { const r = await st.byId(pid); r.state.lvl = 50; r.state.xp = 0; r.state.akce += 200000; r.state.createdAt -= 10 * 86400000; if (!(await st.commit([{ t: 'player', id: pid, state: r.state, ver: r.ver }]))) throw new Error('yama yazılamadı'); st.flush(); }
    await baslat();
    await p.goto(base + '/' + (process.env.GFX ? '?gfx=' + process.env.GFX : '')); yenidenBaslatma = false; await p.waitForTimeout(2500); await tk('.ld-go', 30000); await p.waitForTimeout(1500); await tk('.sv-go', 6000);
    await tk('#tkenter', 30000); await p.waitForTimeout(6000);
    await C(`async C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.ACT.hub(); }`); await p.waitForTimeout(3000);
    ok('yeniden_baglandi_sv50', (await durum()).lvl === 50);
    if (process.env.YAPAY_ASKI) process.kill(cocuk.pid, 'SIGSTOP');
    await C(`async C => { C.ACT.meydan({ tab: 'fight' }); }`).catch(() => {});
    // rakip listesi istemci durumuna gelene dek bekle; ilerleme = sunucu CPU sayacı ya da yeni /api yanıtı (45 sn ikisi de durursa ASKI)
    const rb = await IL.bekle({ ad: 'arena rakip listesi', tavanSn: 900, kosul: () => C(`(C, A) => (A.S.arena?.opp || []).length`),
      sinyaller: { sunucu: { oku: async () => `${sunucuCpu()}|${apiYanit}`, esikSn: 45 } }, kanit: () => I.ekran({ sunucu_durum: sunucuDurum(), sunucu_cpu_tik: sunucuCpu(), api_yanit: apiYanit }) });
    if (process.env.YAPAY_ASKI) try { process.kill(cocuk.pid, 'SIGCONT'); } catch { }
    R.arena_liste_bekleme = rb.tamam ? { sure_sn: rb.sure_sn } : rb; const rakip = rb.tamam ? rb.deger : 0; ok('arena_rakip_listesi', rakip > 0);
    if (rakip > 0) {
      const m0 = await durum(); const b0 = JSON.parse(JSON.stringify(R.ag.act));
      if (process.env.UI_SAVAS) R.savas.arena_ui = await uiSavas(`C => C.ACT.arenaVs({ i: 0 })`);
      if (!R.savas.arena_ui) { await C(`C => { const m = document.querySelector('#modal'); if (m) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); }`); try { R.savas.arena_surucu = await savas({ mode: 'arena', opp: 0 }); } catch (e) { R.savas.arena_surucu = { hata: String(e.message || e).slice(0, 160) }; } }
      await p.waitForTimeout(1500); const m1 = await durum(); st = await depo(); const sp = (await st.byId(pid)).state;
      const fk = k => (R.ag.act[k]?.n || 0) - (b0[k]?.n || 0), fo = k => (R.ag.act[k]?.ok || 0) - (b0[k]?.ok || 0);
      R.savas.arena = { battle_act: fk('battle.act'), battle_act_ok: fo('battle.act'), battle_finish: fk('battle.finish'), battle_finish_ok: fo('battle.finish'), puan_once: m0.rating, puan_sonra: m1.rating, sunucu_puan: sp.arena?.rating, sunucu_savas_kapandi: sp.battle == null };
      ok('arena_sonuc', R.savas.arena_ui || ['A', 'B', 'D'].includes(R.savas.arena_surucu?.sonuc));
      ok('arena_hamleler_sunucuda', R.savas.arena.battle_act >= 1 && R.savas.arena.battle_act_ok === R.savas.arena.battle_act);
      ok('arena_finish_kabul', R.savas.arena.battle_finish === 1 && R.savas.arena.battle_finish_ok === 1);
      // yenilgide puan düşmez (shared/pvp.js ARENA_PTS.kLoss = 0): zaferde artmalı, yenilgide/berabere aynı kalmalı; arayüz yolunda sonuç bilinmez (≥)
      const kaz = R.savas.arena_surucu?.sonuc; R.savas.arena.sonuc = kaz || 'arayuz';
      ok('arena_puan_islendi', sp.arena && m1.rating === sp.arena.rating && sp.battle == null && (kaz === 'A' ? sp.arena.rating > m0.rating : kaz ? sp.arena.rating === m0.rating : sp.arena.rating >= m0.rating));
      await C(`C => { const m = document.querySelector('#modal'); if (m) { m.hidden = true; m.innerHTML = ''; } C.closeWin(true); C.ACT.hub(); }`); await p.waitForTimeout(2000);
    }

    // 6) Kristal Nöbeti ortak odası: kayıt (nobet.join) — nöbet o an açıksa bir savaş hamlesi; değilse savaş "denenmedi"
    const nv = await C(`async C => { const v = await C.run('nobet.view'); return v ? { durum: v.state || v.phase || null, anahtar: Object.keys(v).slice(0, 12) } : null; }`).catch(e => ({ hata: e.message }));
    const nj = await C(`async C => { const r = await C.run('nobet.join'); return r ? Object.keys(r).slice(0, 10) : null; }`).catch(e => ({ hata: e.message }));
    await p.waitForTimeout(1500);
    R.savas.nobet = { view: nv, join: nj, join_ag: R.ag.act['nobet.join'] || null, savas_hamlesi: 'denenmedi (nöbet zamanlanmış başlar; test süresi içinde ortak oda savaşı açılmadı)' };
    ok('nobet_kayit_istegi_sunucuda', (R.ag.act['nobet.join']?.n || 0) >= 1);

    await p.waitForTimeout(1000);
    R.err = R.err.filter(x => !/favicon/.test(x));
    ok('konsol_hatasi_yok', R.err.length === 0); ok('ag_hatasi_yok', R.ag.hata.length === 0);
    const zorunlu = ['yeniden_baglandi_sv50', 'giris_ekrani', 'yerel_kip_kapali', 'hesap_acildi', 'karakter_sunucuda', 'baskent', 'pve_sonuc', 'pve_hamleler_sunucuda', 'pve_finish_kabul', 'pve_odul_islendi', 'arena_rakip_listesi', 'arena_sonuc', 'arena_hamleler_sunucuda', 'arena_finish_kabul', 'arena_puan_islendi', 'konsol_hatasi_yok', 'ag_hatasi_yok'];
    R.kalan = zorunlu.filter(k => !R.adim[k]); kod = R.kalan.length ? 1 : 0;
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, type: 'jpeg', quality: 60 });
  } catch (e) { R.istisna = String(e?.stack || e).slice(0, 400); kod = 1; }
  finally { await b.close(); await durdur(); }
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ gecti: kod === 0, kalan: R.kalan, savas: R.savas, ag: Object.fromEntries(Object.entries(R.ag.act).map(([k, v]) => [k, `${v.ok}/${v.n}${v.red.length ? ' red:' + [...new Set(v.red)].join(',') : ''}`])), err: R.err.slice(0, 8), istisna: R.istisna }, null, 1));
  process.exit(kod);
})();
