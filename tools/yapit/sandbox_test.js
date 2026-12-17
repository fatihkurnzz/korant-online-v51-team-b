// Yapıt derlemesinin Artifact benzetimiyle uçtan uca doğrulaması (Playwright + Chromium). docs/fable/YAPIT_DERLEMESI.md "Doğrulama".
// Önce: node tools/yapit/sandbox_sun.mjs  (port 8881; dogrula.mjs --tarayici bunu kendisi açar)
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node tools/yapit/sandbox_test.js <sancak|ocak> <WxH> <normal|kati> <çıktı.json> [ekran_dizini]
// Akış (oyunun kendi iframe'i içinde, alt yoldan /a/b/, sorgusuz, sıkı CSP, servis çalışanı engelli):
//   açılış → (yerel kip) giriş → karakter oluşturma → başkent → menü turu (çanta, harita, görev, Rehber, Ayarlar, "Bu derleme hakkında")
//   → PvE 1-1 savaşı (sonuca dek; ilerleme tabanlı bekleme) → yerel deneme kaydı yoluyla Sv. 15 (dev.level, yerel kipte açık) → Meydan savaşı
//   → müzik + SFX kanıtı (AudioContext durumu, akan müzik öğesi, son çalınan sesler) → dil İngilizce + bir ekran.
// Ölçülen: konsol hatası, CSP ihlali (securitypolicyviolation + konsol), başarısız istek, dış ana makine isteği, sunucu günlüğünde 404/sorgu/kök dışı.
// Depo kapalı (kati): /kati.html — localStorage/sessionStorage erişimi fırlatır; oyun açılıp savaş oynanabilmeli, panel "bellek" demeli.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const IL = require('../../test/tarayici/ilerleme.js');
const [, , race = 'sancak', boyut = '1280x800', kip = 'normal', out = '/tmp/yapit_sandbox.json', ekranDiz = ''] = process.argv;
const [W, H] = boyut.split('x').map(Number); const MOBIL = W < 900 || H < 500; // telefon benzetimi: dokunmatik, dpr 2 (dik 390×844'te oyun döner)
const PORT = +(process.env.YAPIT_PORT || 8881), TABAN = `http://127.0.0.1:${PORT}`;
const tam = process.env.YAPIT_KISA !== '1'; // kısa koşu: menü turu ve dil adımı atlanır
(async () => {
  const R = { race, boyut, kip, mobil: MOBIL, adim: {}, menu: {}, savas: {}, ses: {}, dil: {}, hata: { konsol: [], js: [], csp: [], ag: [], dis: [], http: [] }, kesilen_ses_akisi: 0 };
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: MOBIL ? 2 : 1, isMobile: MOBIL, hasTouch: MOBIL, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { // her çerçevede: CSP ihlali + DOM etkinlik sayacı (ilerleme tabanlı bekleme)
    window.__cspIhlal = []; document.addEventListener('securitypolicyviolation', e => window.__cspIhlal.push(`${e.violatedDirective} ${e.blockedURI} ${e.sourceFile || ''}:${e.lineNumber || ''}`));
    globalThis.__ddMut = 0; const bas = () => { try { new MutationObserver(l => { globalThis.__ddMut += l.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } catch { } };
    if (document.documentElement) bas(); else addEventListener('DOMContentLoaded', bas);
  });
  const p = await ctx.newPage(); let yanit = 0;
  p.on('console', m => { const x = m.text(); if (/Content Security Policy|Refused to/.test(x)) R.hata.csp.push(x.slice(0, 240)); else if (m.type() === 'error') R.hata.konsol.push(x.slice(0, 240)); });
  p.on('pageerror', e => R.hata.js.push(e.message.slice(0, 240)));
  p.on('request', q => { const u = q.url(); if (!/^(data|blob):/.test(u) && !u.startsWith(TABAN + '/')) R.hata.dis.push(u.slice(0, 160)); });
  p.on('requestfinished', () => yanit++);
  p.on('requestfailed', q => { yanit++; const e = q.failure()?.errorText || ''; if (/\/audio\//.test(q.url()) && /ERR_ABORTED/.test(e)) { R.kesilen_ses_akisi++; return; } R.hata.ag.push(q.url().replace(TABAN, '') + ' ' + e); });
  p.on('response', r => { if (r.status() >= 400) R.hata.http.push(r.status() + ' ' + r.url().replace(TABAN, '')); });
  await fetch(TABAN + '/__gunluk_sifirla').catch(() => {});
  const t0 = Date.now(); const sn = () => +((Date.now() - t0) / 1000).toFixed(1);
  await p.goto(TABAN + (kip === 'kati' ? '/kati.html' : '/'));
  const fr = () => p.frames().find(x => /\/a\/b\/index\.html/.test(x.url()));
  await IL.bekle({ ad: 'çerçeve', kosul: async () => !!fr(), sinyaller: { ag: { oku: () => yanit, esikSn: 60 } } });
  const F = fr();
  const ev = (f, a) => F.evaluate(f, a);
  // Not: sayfa içinde new Function/eval CSP'ye takılır (unsafe-eval yok); ifade Playwright/CDP ile değerlendirilir (sayfanın CSP'si uygulanmaz, oyunu etkilemez)
  const C = (src, arg) => F.evaluate(`(async () => { const C = await import('./js/ui-core.js'); const A = await import('./js/api.js'); return await (${src})(C, A, ${JSON.stringify(arg ?? null)}); })()`);
  const I = { etkinlik: async () => `${yanit}|${await ev(() => `${globalThis.__ddMut || 0}|${window.DD_GFX?.frameNo?.() ?? '-'}`)}`, kare: () => ev(() => window.DD_GFX?.frameNo?.() ?? null),
    ekran: () => ev(() => ({ yer: document.documentElement.dataset.place || '', hub: document.documentElement.dataset.hub2d || '', pencere: document.querySelector('#win:not([hidden]) h2')?.innerText?.slice(0, 60) || '', modal: document.querySelector('#modal:not([hidden])')?.innerText?.slice(0, 100) || '', sonuc: !!document.querySelector('.p25bres'), kare: window.DD_GFX?.frameNo?.() ?? null })).catch(e => ({ hata: e.message.slice(0, 100) })) };
  const bekleSec = (sel, opt = {}) => IL.bekle({ ad: opt.ad || String(sel), kosul: () => ev(l => l.find(s => document.querySelector(s)) || null, [].concat(sel)), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: opt.durgunSn || 30 } }, kanit: I.ekran });
  const savasSonu = ad => IL.bekle({ ad, kosul: () => ev(() => !!document.querySelector('.p25bres')),
    sinyaller: { kare: { oku: I.kare, esikSn: 30 }, motor_saati: { oku: () => ev(async () => +(await import('./js/engine3d.js')).clock.time.toFixed(2)), esikSn: 60 } }, kanit: I.ekran });
  const KAN = ekranDiz ? path.resolve(ekranDiz) : ''; if (KAN) fs.mkdirSync(KAN, { recursive: true });
  // Kanıt bütçesi (docs/fable/kanit/yapit/ ≤ 2 MB): ana koşu (Elentha 1280×800) seçili ekranlar, diğerleri başkent + savaş; YAPIT_EKRAN_HEPSI=1 hepsi
  const ANA = race === 'sancak' && boyut === '1280x800' && kip === 'normal';
  const SECILI = ANA ? ['01_acilis', '03_baskent', '04_menu_harita', '04_menu_sohbet', '04_menu_ayarlar', '05_hakkinda', '08_meydan', '11_ingilizce'] : kip === 'kati' ? ['03_baskent', '07_pve_sonuc'] : ['03_baskent', '09_meydan_savas'];
  const cek = async ad => { if (!KAN || (!process.env.YAPIT_EKRAN_HEPSI && !SECILI.includes(ad))) return; const f = `${KAN}/${race}_${boyut}_${kip}_${ad}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 40, scale: 'css' }).catch(() => {}); (R.ekran ||= []).push(path.basename(f)); };
  const kapat = () => ev(async () => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } document.getElementById('yapit-panel')?.remove(); const C = await import('./js/ui-core.js'); C.closeWin(true); });
  const durum = () => C(`(C, A) => ({ lvl: A.S?.lvl, akce: A.S?.akce, battles: A.S?.stats?.battles, rating: A.S?.arena?.rating, san: A.S?.san })`).catch(e => ({ hata: e.message }));
  const sesDurum = () => ev(async () => { const A = await import('./js/audio.js'); const s = A.audioState(); return { ctx: s.state, scene: window.DD_AUDIO?.scene?.(), media: s.media.filter(m => m.busy === 'play').map(m => ({ src: m.src.replace(/^.*\/audio\//, ''), t: +m.t.toFixed(2), paused: m.paused })), recent: s.recent, sfxDosya: A.fileStats().hazir.filter(x => /sfx/.test(x)) }; }).catch(e => ({ hata: e.message }));
  try {
    // ---- 1) açılış ve yerel giriş ----
    const g = await bekleSec(['.sv-go', '.ld-go'], { ad: 'giriş düğmesi' }); R.adim.acilis = g.tamam ? sn() : g;
    R.adim.ortam = await ev(() => ({ ortam: window.__KORANT_ORTAM, local: window.DD_LOCAL, depo: window.__KORANT_YAPIT?.depo, sunucuSatiri: document.querySelector('.sv-row')?.innerText?.replace(/\s+/g, ' '), kimlik: document.querySelector('#loading .yapit-satir')?.innerText, sw: !!navigator.serviceWorker?.controller }).valueOf()).catch(e => ({ hata: e.message }));
    await cek('01_acilis');
    await F.click(g.deger || '.sv-go', { force: true }); // gerçek tıklama (kullanıcı etkileşimi: ses kilidi açılır). force: düğme nabız canlandırmasıyla sürekli hareket eder (Playwright 'kararlı değil' der)
    // ---- 2) karakter oluşturma ----
    const ol = await bekleSec('[data-o="race"]', { ad: 'karakter oluşturma' }); R.adim.olustur = ol.tamam;
    await IL.bekle({ ad: 'ırk seçimi', kosul: () => ev(r => { const b = [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0]; if (!b) return false; b.click(); return true; }, race), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    await p.waitForTimeout(700); await F.fill('#olzname', 'Yapit' + (race === 'ocak' ? 'O' : 'S')); await cek('02_olustur');
    await ev(() => document.querySelector('#olzgo')?.click());
    const tk = await bekleSec(['#tkenter', '#hud', 'html[data-hub2d]'], { ad: 'tanıtım/başkent' }); if (tk.deger === '#tkenter') await ev(() => document.querySelector('#tkenter')?.click());
    await p.waitForTimeout(2000);
    await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1200);
    await ev(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(800);
    for (let i = 0; i < 4; i++) { await ev(() => { for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1200); }
    await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
    const hub = await IL.bekle({ ad: 'başkent', kosul: () => ev(() => document.documentElement.dataset.hub2d || (document.querySelector('#hud:not([hidden])') ? 'hud' : null)), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    R.adim.baskent = hub.tamam ? hub.deger : hub; await p.waitForTimeout(2500);
    // gerçek dokunuş (ses bağlamı + müzik): sahnenin boş köşesine
    await F.click('body', { position: { x: 4, y: Math.max(4, Math.min(W, H) - 6) }, force: true }).catch(() => {}); await p.waitForTimeout(3500);
    const s1 = await sesDurum(); await p.waitForTimeout(2500); const s2 = await sesDurum();
    R.ses.baskent = { ...s2, akiyor: (s2.media || []).some(m => (s1.media || []).some(n => n.src === m.src && m.t > n.t + 1)) };
    await cek('03_baskent');
    // ---- 3) menü turu ----
    if (tam) {
      for (const [ad, act, arg] of [['canta', 'bag'], ['harita', 'diyarMap'], ['gorev', 'quests'], ['rehber', 'rehber'], ['sohbet', 'chatOpen'], ['ayarlar', 'settings', { tab: 'acc' }]]) {
        const once = R.hata.konsol.length + R.hata.js.length;
        const r = await C(`async (C, A, a) => { if (!C.ACT[a[0]]) return 'tanımsız'; try { await C.ACT[a[0]](a[1] || {}); return 'ok'; } catch (x) { return 'istisna: ' + String(x.message).slice(0, 100); } }`, [act, arg]);
        await p.waitForTimeout(1500);
        const gor = await ev(() => ({ pencere: document.querySelector('#win:not([hidden]) h2')?.innerText?.slice(0, 40) || null, modal: !document.querySelector('#modal')?.hidden, yapitNot: document.querySelector('#win:not([hidden]) .yapit-not')?.innerText || null, satir: !!document.querySelector('#win:not([hidden]) .yapit-satir') }));
        R.menu[ad] = { r, ...gor, yeniHata: R.hata.konsol.length + R.hata.js.length - once };
        if (['canta', 'harita', 'ayarlar', 'sohbet'].includes(ad) || W === 1280) await cek('04_menu_' + ad);
        if (ad !== 'ayarlar') await kapat();
      }
      // "Bu derleme hakkında": Ayarlar'daki satırdan gerçek tıklama
      await F.click('#win .yapit-satir [data-yapit="hakkinda"]', { force: true }).catch(e => (R.menu.hakkinda_tik = e.message.slice(0, 80)));
      await p.waitForTimeout(2000);
      R.menu.hakkinda = await ev(() => { const p = document.getElementById('yapit-panel'); return p ? { satir: p.querySelectorAll('tbody tr').length, sinif: [...new Set([...p.querySelectorAll('.yp-c')].map(x => x.textContent))], manifest: document.getElementById('yp-man')?.textContent, depo: p.querySelector('dd.yp-uyari') ? 'bellek' : 'kalici' } : null; });
      await cek('05_hakkinda'); await kapat(); await p.waitForTimeout(500);
    }
    // ---- 4) PvE savaşı (1-1, OTO, oyunun kendi hız tercihi 3×) ----
    await ev(() => { localStorage.setItem('dd_oto', '1'); localStorage.setItem('dd_speed', '3'); });
    const d0 = await durum();
    await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`);
    const vs = await bekleSec('#win .vs2, #win .stage-brief', { ad: 'VS ekranı' }); R.savas.pve_vs = vs.tamam;
    await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(4000);
    const sb = await sesDurum(); await cek('06_pve_savas');
    const pv = await savasSonu('PvE 1-1'); await p.waitForTimeout(1500); const sb2 = await sesDurum();
    R.savas.pve = { sonuc: pv.tamam, sure_sn: pv.sure_sn, bekleme: pv.tamam ? undefined : pv, zafer: await ev(() => !!document.querySelector('.p25bres.zafer')), once: d0, sonra: await durum() };
    R.ses.savas = { scene: sb.scene, ctx: sb.ctx, media: sb.media, sesler: [...new Set([...(sb.recent || []), ...(sb2.recent || [])])].slice(0, 40), sfxDosya: sb2.sfxDosya };
    await cek('07_pve_sonuc');
    await kapat(); await C(`C => { C.ACT.hub?.(); }`).catch(() => {}); await p.waitForTimeout(2500);
    // ---- 5) Meydan: yerel deneme kaydı yoluyla Sv. 15 (yerel kipte dev.* açık; test paneliyle aynı işlem) ----
    R.savas.seviye = await C(`async C => { await C.run('dev.level', { lvl: 15 }); return (await import('./js/api.js')).S.lvl; }`).catch(e => 'hata: ' + e.message);
    const m0 = await durum();
    await C(`async C => { await C.ACT.meydan({ tab: 'fight' }); }`).catch(() => {});
    const op = await IL.bekle({ ad: 'Meydan rakipleri', kosul: () => C(`(C, A) => (A.S.arena?.opp || []).length || null`).catch(() => null), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 60 } }, kanit: I.ekran });
    R.savas.meydan_rakip = op.tamam ? op.deger : op; await p.waitForTimeout(1200);
    R.savas.meydan_not = await ev(() => document.querySelector('#win:not([hidden]) .yapit-not')?.innerText || null);
    await cek('08_meydan');
    await C(`async C => { await C.ACT.arenaVs({ i: 0 }); }`).catch(e => (R.savas.meydan_vs_hata = e.message));
    const mvs = await bekleSec('#win .vs2, #win .stage-brief', { ad: 'Meydan VS' }); R.savas.meydan_vs = mvs.tamam;
    await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(4000);
    await ev(async () => { const { BT } = await import('./js/combat.js'); if (!BT.auto) document.querySelector('#bauto')?.click(); }).catch(() => {});
    await cek('09_meydan_savas');
    const mv = await savasSonu('Meydan'); await p.waitForTimeout(1500);
    R.savas.meydan = { sonuc: mv.tamam, sure_sn: mv.sure_sn, bekleme: mv.tamam ? undefined : mv, zafer: await ev(() => !!document.querySelector('.p25bres.zafer')), once: m0, sonra: await durum() };
    await cek('10_meydan_sonuc'); await kapat(); await p.waitForTimeout(1000);
    // ---- 6) Dil: İngilizce + bir ekran ----
    if (tam) {
      R.dil = await ev(async () => { const M = await import('./js/i18n.js'); await M.setLang('en'); const C = await import('./js/ui-core.js'); await C.ACT.settings({ tab: 'acc' }); await new Promise(r => setTimeout(r, 1500));
        return { dil: M.lang(), htmlLang: document.documentElement.lang, baslik: document.querySelector('#win:not([hidden]) h2')?.innerText, satir: document.querySelector('#win .yapit-satir')?.innerText, sekme: [...document.querySelectorAll('#win nav.tabs button span')].slice(0, 4).map(x => x.childNodes[0]?.textContent) }; }).catch(e => ({ hata: e.message }));
      await cek('11_ingilizce');
      await kapat(); await C(`C => C.ACT.meydan({ tab: 'fight' })`).catch(() => {}); await p.waitForTimeout(1500);
      R.dil.meydanNot = await ev(() => document.querySelector('#win:not([hidden]) .yapit-not')?.innerText || null);
      await kapat(); await ev(async () => (await import('./js/i18n.js')).setLang('tr')).catch(() => {});
    }
    R.adim.depoSon = await ev(() => ({ depo: window.__KORANT_YAPIT?.depo, kayit: (() => { try { return (localStorage.getItem('dd_local_world_v2') || '').length; } catch (e) { return 'hata: ' + e.message; } })() }));
    R.adim.sw = await ev(async () => { try { return (await navigator.serviceWorker?.getRegistrations?.())?.length ?? 'api yok'; } catch (e) { return 'erişim yok: ' + e.name; } });
  } catch (e) { R.istisna = String(e && e.stack || e).slice(0, 600); }
  // çerçeve içi CSP olayları + sunucu günlüğü
  for (const f of p.frames()) { try { R.hata.csp.push(...(await f.evaluate(() => window.__cspIhlal || []))); } catch { } }
  try { const G = await (await fetch(TABAN + '/__gunluk')).json(); R.sunucu = { istek: G.length, durum404: G.filter(x => x.durum >= 400).map(x => x.durum + ' ' + x.yol).slice(0, 20), sorgu: G.filter(x => x.sorgu).length, kok_disi: G.filter(x => x.kok_disi).map(x => x.yol).slice(0, 10) }; } catch (e) { R.sunucu = { hata: e.message }; }
  R.sure_sn = sn();
  const say = k => R.hata[k].length;
  R.gecti = !R.istisna && R.adim.olustur === true && typeof R.adim.baskent === 'string' && R.savas.pve?.sonuc === true && (kip === 'kati' || R.savas.meydan?.sonuc === true)
    && say('konsol') === 0 && say('js') === 0 && say('csp') === 0 && say('ag') === 0 && say('dis') === 0 && say('http') === 0 && (R.sunucu?.durum404 || []).length === 0
    && (kip !== 'kati' || R.adim.ortam?.depo?.localStorage?.bellek === true)
    && (!tam || (R.menu.hakkinda && R.menu.hakkinda.satir > 20 && R.dil?.htmlLang === 'en'));
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ gecti: R.gecti, race, boyut, kip, sure_sn: R.sure_sn, baskent: R.adim.baskent, pve: R.savas.pve?.sonuc, meydan: R.savas.meydan?.sonuc, ses: { ctx: R.ses.savas?.ctx, akiyor: R.ses.baskent?.akiyor, sahne: R.ses.savas?.scene }, hata: Object.fromEntries(Object.entries(R.hata).map(([k, v]) => [k, v.length])), istisna: R.istisna }));
  await b.close(); process.exit(R.gecti ? 0 : 1);
})();
