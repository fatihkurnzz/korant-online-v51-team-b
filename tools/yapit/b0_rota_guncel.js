// Güncel Yapıt rota testi (tarihsel docs/B0_YAPIT_KANIT/arac/b0_rota.js dosyasının tavanSn'siz güncel kopyası): iki halk rota testi (Artifact benzetimi: iframe alt yol /a/b/, sıkı CSP, sorgusuz, servis çalışanı engelli).
// Rota: açılış → yerel giriş → karakter oluşturma → başkent → Çanta (eşya seç; düğme görünürlük + 44×44 ölçümü) → Örs (eşya seç, 1 basma)
//       → ilk savaş 1-1 (OTO) → kayıt (localStorage) → TAM YENİDEN YÜKLEME → karakter seçimi → oyuna gir → durum karşılaştırması.
// Kullanım: NODE_PATH=/opt/npm-tools/node_modules node b0_rota.js <sancak|ocak> <WxH> <dpr> <çıktı.json> <ekran_dizini>
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const IL = require('../../test/tarayici/ilerleme.js');
const [, , race = 'sancak', boyut = '880x406', dprS = '2.66', out = '/tmp/b0_rota.json', KAN = ''] = process.argv;
const [W, H] = boyut.split('x').map(Number); const DPR = +dprS; const PORT = +(process.env.YAPIT_PORT || 8881), TABAN = `http://127.0.0.1:${PORT}`;
if (KAN) fs.mkdirSync(KAN, { recursive: true });
(async () => {
  const R = { race, boyut, dpr: DPR, adim: {}, canta: {}, ors: {}, savas: {}, kayit: {}, yeniden: {}, hata: { konsol: [], js: [], csp: [], ag: [], dis: [], http: [] }, ekran: [] };
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, isMobile: true, hasTouch: true, serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  await ctx.addInitScript(() => { window.__cspIhlal = []; document.addEventListener('securitypolicyviolation', e => window.__cspIhlal.push(`${e.violatedDirective} ${e.blockedURI}`));
    globalThis.__ddMut = 0; const bas = () => { try { new MutationObserver(l => { globalThis.__ddMut += l.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } catch { } };
    if (document.documentElement) bas(); else addEventListener('DOMContentLoaded', bas); });
  const p = await ctx.newPage(); let yanit = 0;
  p.on('console', m => { const x = m.text(); if (/Content Security Policy|Refused to/.test(x)) R.hata.csp.push(x.slice(0, 240)); else if (m.type() === 'error') R.hata.konsol.push(x.slice(0, 240)); });
  p.on('pageerror', e => R.hata.js.push(e.message.slice(0, 240)));
  p.on('request', q => { const u = q.url(); if (!/^(data|blob):/.test(u) && !u.startsWith(TABAN + '/')) R.hata.dis.push(u.slice(0, 160)); });
  p.on('requestfinished', () => yanit++);
  p.on('requestfailed', q => { yanit++; const e = q.failure()?.errorText || ''; if (/\/audio\//.test(q.url()) && /ERR_ABORTED/.test(e)) return; R.hata.ag.push(q.url().replace(TABAN, '') + ' ' + e); });
  p.on('response', r => { if (r.status() >= 400) R.hata.http.push(r.status() + ' ' + r.url().replace(TABAN, '')); });
  await fetch(TABAN + '/__gunluk_sifirla').catch(() => {});
  const t0 = Date.now(); const sn = () => +((Date.now() - t0) / 1000).toFixed(1);
  let F = null; const fr = () => p.frames().find(x => /\/a\/b\/index\.html/.test(x.url()));
  const ev = (f, a) => F.evaluate(f, a);
  const C = (src, arg) => F.evaluate(`(async () => { const C = await import('./js/ui-core.js'); const A = await import('./js/api.js'); return await (${src})(C, A, ${JSON.stringify(arg ?? null)}); })()`);
  const I = { etkinlik: async () => `${yanit}|${await ev(() => `${globalThis.__ddMut || 0}|${window.DD_GFX?.frameNo?.() ?? '-'}`)}`, kare: () => ev(() => window.DD_GFX?.frameNo?.() ?? null),
    ekran: () => ev(() => ({ hub: document.documentElement.dataset.hub2d || '', pencere: document.querySelector('#win:not([hidden]) h2')?.innerText?.slice(0, 60) || '', govde: document.body.innerText.slice(0, 200) })) };
  const bekleSec = (sel, o = {}) => IL.bekle({ ad: o.ad || String(sel), kosul: () => ev(l => l.find(s => document.querySelector(s)) || null, [].concat(sel)), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: o.durgunSn || 30 } }, kanit: I.ekran });
  const cek = async ad => { if (!KAN) return; const f = `${KAN}/${race}_${boyut}_${ad}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 55, scale: 'css' }).catch(() => {}); R.ekran.push(path.basename(f)); };
  const kapat = () => ev(async () => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } const C = await import('./js/ui-core.js'); C.closeWin(true); });
  const durum = () => C(`(C, A) => { const S = A.S; return S ? { ad: S.name, irk: S.faction, lvl: S.lvl, xp: S.xp, akce: S.akce, toz: S.toz, esya: S.items?.length, esya_arti: (S.items || []).map(x => x.id + ':' + x.p).sort().join(','), savas: S.stats?.battles, enerji: S.energy, tamam: Object.keys(S.stages || S.stage || {}).length } : null; }`).catch(e => ({ hata: e.message }));
  // Düğme ölçümü: açık penceredeki görünür düğmeler; viewport dışı (kısmen/tamamen) ve 44×44 altı
  const dugmeOlc = () => ev(() => { const vw = innerWidth, vh = innerHeight; const out = { vw, vh, toplam: 0, disari: [], kucuk: [] };
    for (const el of document.querySelectorAll('#win:not([hidden]) button, #win:not([hidden]) [role=button]')) { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') continue; out.toplam++;
      const ad = (el.innerText || el.getAttribute('aria-label') || el.dataset.a || '').replace(/\s+/g, ' ').trim().slice(0, 40); const k = { ad, a: el.dataset.a || '', x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      if (r.right > vw + 0.5 || r.bottom > vh + 0.5 || r.left < -0.5 || r.top < -0.5) out.disari.push(k);
      if (r.width < 44 || r.height < 44) out.kucuk.push(k); }
    // kaydırılabilir kapsayıcı içinde mi (kullanıcı kaydırıp erişebilir mi)
    out.disari = out.disari.map(k => k); return out; });
  try {
    await p.goto(TABAN + '/');
    await IL.bekle({ ad: 'çerçeve', kosul: async () => !!fr(), sinyaller: { ag: { oku: () => yanit, esikSn: 60 } } }); F = fr();
    // 1) Açılış
    const g = await bekleSec(['.sv-go', '.ld-go'], { ad: 'giriş düğmesi' }); R.adim.acilis = g.tamam ? { sn: sn(), sec: g.deger } : g;
    R.adim.ortam = await ev(() => ({ ortam: window.__KORANT_ORTAM, local: window.DD_LOCAL, depo: window.__KORANT_YAPIT?.depo, kimlik: document.querySelector('.yapit-satir')?.innerText?.replace(/\s+/g, ' ') || null, html: { lang: document.documentElement.lang, yon: document.documentElement.dataset.orient || null } }));
    await cek('01_acilis');
    await F.click(g.deger || '.sv-go', { force: true });
    // 2) Karakter oluşturma
    const ol = await bekleSec('[data-o="race"]', { ad: 'karakter oluşturma' }); R.adim.olustur_ekran = ol.tamam;
    await IL.bekle({ ad: 'ırk seçimi', kosul: () => ev(r => { const b = [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0]; if (!b) return false; b.click(); return true; }, race), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    await p.waitForTimeout(800); const AD = 'B0' + (race === 'ocak' ? 'Kragmir' : 'Elentha'); await F.fill('#olzname', AD); await cek('02_olustur');
    await F.click('#olzgo', { force: true }).catch(() => ev(() => document.querySelector('#olzgo')?.click()));
    const tk = await bekleSec(['#tkenter', '#hud', 'html[data-hub2d]'], { ad: 'tanıtım/başkent' }); if (tk.deger === '#tkenter') await F.click('#tkenter', { force: true }).catch(() => ev(() => document.querySelector('#tkenter')?.click()));
    await p.waitForTimeout(2000);
    await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1200);
    await ev(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(800);
    for (let i = 0; i < 5; i++) { await ev(() => { for (const b of [...document.querySelectorAll('button')].sort((x, y) => /^Evet, atla/.test(y.textContent.trim()) - /^Evet, atla/.test(x.textContent.trim()))) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)\s*›?$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(700); }
    await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
    // 3) Başkent
    const hub = await IL.bekle({ ad: 'başkent', kosul: () => ev(() => document.documentElement.dataset.hub2d || (document.querySelector('#hud:not([hidden])') ? 'hud' : null)), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    R.adim.baskent = hub.tamam ? { yer: hub.deger, sn: sn() } : hub; await p.waitForTimeout(2500);
    R.adim.baskent_durum = await durum(); await cek('03_baskent');
    // 4) Çanta
    await kapat(); await C(`C => C.ACT.bag()`); await p.waitForTimeout(1500);
    R.canta.pencere = await ev(() => document.querySelector('#win:not([hidden]) h2')?.innerText || null);
    R.canta.esya = await ev(() => document.querySelectorAll('#win .ivg .ivc:not(.nil)').length);
    const ilk = await ev(() => { const c = document.querySelector('#win .ivg .ivc:not(.nil)'); return c ? c.dataset.id : null; });
    if (ilk) { await F.click(`#win .ivg .ivc[data-id="${ilk}"]`, { force: true }).catch(() => C(`(C,A,id) => C.ACT.bagPick({ id })`, ilk)); await p.waitForTimeout(900); }
    R.canta.secili = ilk; R.canta.eylem = await ev(() => [...document.querySelectorAll('#win .ivacts button')].map(b => b.innerText.replace(/\s+/g, ' ').trim()));
    R.canta.olcum = await dugmeOlc(); await cek('04_canta');
    // Boşta eşya varsa onu da seç (Pazara koy/Parçala/Sat görünür)
    const bos = await ev(() => { const c = document.querySelector('#win .ivg .ivc:not(.nil):not(.eq)'); return c ? c.dataset.id : null; });
    if (bos) { await F.click(`#win .ivg .ivc[data-id="${bos}"]`, { force: true }).catch(() => {}); await p.waitForTimeout(900); R.canta.bosta = { id: bos, eylem: await ev(() => [...document.querySelectorAll('#win .ivacts button')].map(b => b.innerText.replace(/\s+/g, ' ').trim())), olcum: await dugmeOlc() }; await cek('04b_canta_bosta'); }
    // eylem düğmeleri kaydırarak erişilebilir mi: scrollIntoView sonrası görünür mü
    R.canta.kaydirinca = await ev(() => [...document.querySelectorAll('#win .ivacts button')].map(b => { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = b.getBoundingClientRect(); return { ad: b.innerText.trim(), gorunur: r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 && r.left >= -0.5 && r.top >= -0.5, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; }));
    await cek('04c_canta_kaydirma');
    // 5) Örs: Çanta'dan "Örs'te bas" ile (seçili eşya taşınır), sonra 1 basma
    const once5 = await durum();
    const orsDugme = await ev(() => { const b = [...document.querySelectorAll('#win .ivacts button')].find(x => x.dataset.to === 'anvil'); if (b) { b.click(); return true; } return false; });
    if (!orsDugme) await C(`C => C.ACT.anvil({ tab: 'up' })`);
    await p.waitForTimeout(1500);
    R.ors.pencere = await ev(() => document.querySelector('#win:not([hidden]) h2')?.innerText || null); R.ors.canta_dugmesiyle = orsDugme;
    R.ors.olcum = await dugmeOlc(); await cek('05_ors');
    const bas = await ev(() => { const b = document.querySelector('#win [data-a="upgrade"]'); return b ? { var: true, disabled: b.disabled, metin: b.innerText.replace(/\s+/g, ' ').trim() } : { var: false }; });
    R.ors.bas_dugmesi = bas; R.ors.maliyet = await ev(() => ({ satir: document.querySelector('#win .ors-line')?.innerText?.replace(/\s+/g,' '), maliyet: document.querySelector('#win .ors-cost')?.innerText?.replace(/\s+/g,' '), risk: document.querySelector('#win .arisk')?.innerText })); R.ors.depo = await C(`(C, A) => ({ taslar: A.S.stones, akce: A.S.akce, muska: A.S.charms, koz: A.S.embers })`).catch(e => e.message);
    if (bas.var && !bas.disabled) { await F.click('#win [data-a="upgrade"]', { force: true }).catch(() => ev(() => document.querySelector('#win [data-a="upgrade"]')?.click())); await p.waitForTimeout(4500); }
    R.ors.sonuc_metni = await ev(() => (document.querySelector('#win .upres, #win .up-res, #win .hint, #toast, .ddtoast')?.innerText || '').replace(/\s+/g, ' ').slice(0, 160));
    R.ors.once = once5; R.ors.sonra = await durum(); await cek('05b_ors_sonrasi');
    await kapat(); await p.waitForTimeout(800);
    // 6) İlk savaş 1-1
    await ev(() => { try { localStorage.setItem('dd_oto', '1'); } catch { } });
    const d0 = await durum();
    await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`);
    const vs = await bekleSec('#win .vs2, #win .stage-brief', { ad: 'VS ekranı' }); R.savas.vs = vs.tamam; await cek('06_vs');
    await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(5000); await cek('07_savas');
    const pv = await IL.bekle({ ad: 'savaş 1-1', kosul: () => ev(() => !!document.querySelector('.p25bres')),
      sinyaller: { kare: { oku: I.kare, esikSn: 30 }, motor_saati: { oku: () => ev(async () => +(await import('./js/engine3d.js')).clock.time.toFixed(2)), esikSn: 60 } }, kanit: I.ekran });
    await p.waitForTimeout(1500);
    R.savas.sonuc = pv.tamam; R.savas.sure_sn = pv.sure_sn; if (!pv.tamam) R.savas.bekleme = pv;
    R.savas.zafer = await ev(() => !!document.querySelector('.p25bres.zafer')); R.savas.once = d0; R.savas.sonra = await durum(); await cek('08_sonuc');
    await kapat(); await C(`C => { C.ACT.hub?.(); }`).catch(() => {}); await p.waitForTimeout(3000);
    // 7) Kayıt
    const onceYuk = await durum(); R.kayit.durum = onceYuk;
    R.kayit.depo = await ev(() => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = (localStorage.getItem(k) || '').length; } } catch (e) { return { hata: e.message }; } return o; });
    R.kayit.yapit_depo = await ev(() => window.__KORANT_YAPIT?.depo || null);
    // 8) Yeniden yükleme (kabuk sayfasıyla birlikte tam yenileme)
    await p.reload(); await IL.bekle({ ad: 'çerçeve2', kosul: async () => !!fr(), sinyaller: { ag: { oku: () => yanit, esikSn: 60 } } }); F = fr();
    const g2 = await bekleSec(['.sv-go', '.ld-go'], { ad: 'giriş düğmesi (yeniden)' }); R.yeniden.acilis = g2.tamam; await cek('09_yeniden_acilis');
    await F.click(g2.deger || '.sv-go', { force: true });
    const ks = await bekleSec(['#tkenter', 'html[data-hub2d]', '[data-o="race"]'], { ad: 'karakter seçimi (yeniden)' }); R.yeniden.ilk_ekran = ks.deger || ks;
    R.yeniden.kartlar = await ev(() => [...document.querySelectorAll('.ks-card:not(.ks-new)')].map(c => c.innerText.replace(/\s+/g, ' ').trim().slice(0, 60)));
    await cek('10_karakter_secimi');
    if (ks.deger === '#tkenter') await F.click('#tkenter', { force: true }).catch(() => ev(() => document.querySelector('#tkenter')?.click()));
    const hub2 = await IL.bekle({ ad: 'başkent (yeniden)', kosul: () => ev(() => document.documentElement.dataset.hub2d || (document.querySelector('#hud:not([hidden])') ? 'hud' : null)), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    await p.waitForTimeout(2500); R.yeniden.baskent = hub2.tamam ? hub2.deger : hub2;
    const sonraYuk = await durum(); R.yeniden.durum = sonraYuk; await cek('11_yeniden_baskent');
    const alanlar = ['ad', 'irk', 'lvl', 'xp', 'akce', 'toz', 'esya', 'esya_arti', 'savas', 'tamam'];
    R.yeniden.farklar = alanlar.filter(k => JSON.stringify(onceYuk?.[k]) !== JSON.stringify(sonraYuk?.[k])).map(k => ({ alan: k, once: onceYuk?.[k], sonra: sonraYuk?.[k] }));
    R.yeniden.kalici = R.yeniden.farklar.length === 0;
  } catch (e) { R.istisna = String(e && e.stack || e).slice(0, 800); }
  for (const f of p.frames()) { try { R.hata.csp.push(...(await f.evaluate(() => window.__cspIhlal || []))); } catch { } }
  try { const G = await (await fetch(TABAN + '/__gunluk')).json(); R.sunucu = { istek: G.length, hata: G.filter(x => x.durum >= 400).map(x => x.durum + ' ' + x.yol).slice(0, 30), sorgu: G.filter(x => x.sorgu).length, kok_disi: G.filter(x => x.kok_disi).map(x => x.yol).slice(0, 10) }; } catch { }
  R.sure_sn = sn();
  const say = k => R.hata[k].length;
  R.akis = { acilis: !!R.adim.acilis?.sn, olusturma: R.adim.olustur_ekran === true, baskent: !!R.adim.baskent?.yer, canta: R.canta.pencere === 'Çanta' || /Çanta/.test(R.canta.pencere || ''), ors: /Örs/.test(R.ors.pencere || ''),
    ilk_savas: R.savas.sonuc === true && R.savas.zafer === true, kayit: (R.kayit.depo?.dd_local_world_v2 || 0) > 0, yeniden_yukleme: R.yeniden.kalici === true && typeof R.yeniden.baskent === 'string' };
  R.temiz = { konsol: say('konsol'), js: say('js'), csp: say('csp'), ag: say('ag'), dis: say('dis'), http: say('http') };
  R.gecti = !R.istisna && Object.values(R.akis).every(Boolean) && Object.values(R.temiz).every(n => n === 0);
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ gecti: R.gecti, race, boyut, sure_sn: R.sure_sn, akis: R.akis, temiz: R.temiz, canta_disari: R.canta.olcum?.disari?.length, canta_kucuk: R.canta.olcum?.kucuk?.length, istisna: R.istisna?.slice(0, 200) }));
  await b.close(); process.exit(R.gecti ? 0 : 1);
})();
