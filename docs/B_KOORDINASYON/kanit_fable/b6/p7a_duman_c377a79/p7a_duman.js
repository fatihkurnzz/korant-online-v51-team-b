// P7-A iki halk kısa oynanabilirlik dumanı (paketli index.html, doğrudan sayfa; tools/yapit/b0_rota_guncel.js akışından uyarlandı).
// Kullanım: node p7a_duman.js <sancak|ocak> <WxH> <çıktı.json> <ekran_dizini>   (PORT=8791, CEVRIMICI_BEKLE=1 ilk çevrimiçi sandığı bekler)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const IL = require('/home/user/korant-online-v51-team-b/test/tarayici/ilerleme.js');
const [, , race = 'sancak', boyut = '667x375', out = '/tmp/p7a.json', KAN = ''] = process.argv;
const [W, H] = boyut.split('x').map(Number); const PORT = +(process.env.PORT || 8791), TABAN = `http://127.0.0.1:${PORT}`;
if (KAN) fs.mkdirSync(KAN, { recursive: true });
(async () => {
  const R = { race, boyut, adim: {}, hata: [], ekran: [] }; let ADIM = 'acilis';
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  await ctx.addInitScript(() => { globalThis.__ddMut = 0; const bas = () => { try { new MutationObserver(l => { globalThis.__ddMut += l.length; }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); } catch { } };
    if (document.documentElement) bas(); else addEventListener('DOMContentLoaded', bas); });
  const p = await ctx.newPage(); let yanit = 0;
  const hk = (tur, x) => R.hata.push({ adim: ADIM, tur, x: String(x).slice(0, 300) });
  p.on('console', m => { if (m.type() === 'error') hk('konsol', m.text()); });
  p.on('pageerror', e => hk('js', e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  p.on('requestfinished', () => yanit++);
  p.on('requestfailed', q => { yanit++; const e = q.failure()?.errorText || ''; if (/\/audio\//.test(q.url()) && /ERR_ABORTED/.test(e)) return; hk('ag', q.url().replace(TABAN, '') + ' ' + e); });
  p.on('response', r => { if (r.status() >= 400) hk('http', r.status() + ' ' + r.url().replace(TABAN, '')); });
  p.on('dialog', d => { hk('dialog', d.message()); d.dismiss().catch(() => {}); });
  const t0 = Date.now(); const sn = () => +((Date.now() - t0) / 1000).toFixed(1);
  const ev = (f, a) => p.evaluate(f, a);
  const C = (src, arg) => p.evaluate(`(async () => { const C = await import('./js/ui-core.js'); const A = await import('./js/api.js'); return await (${src})(C, A, ${JSON.stringify(arg ?? null)}); })()`);
  const I = { etkinlik: async () => `${yanit}|${await ev(() => `${globalThis.__ddMut || 0}|${window.DD_GFX?.frameNo?.() ?? '-'}`)}`, kare: () => ev(() => window.DD_GFX?.frameNo?.() ?? null),
    ekran: () => ev(() => ({ hub: document.documentElement.dataset.hub2d || '', pencere: document.querySelector('#win:not([hidden]) h2')?.innerText?.slice(0, 60) || '', modal: document.querySelector('#modal:not([hidden])')?.innerText?.slice(0, 120) || '', govde: document.body.innerText.slice(0, 200) })) };
  const bekleSec = (sel, o = {}) => IL.bekle({ ad: o.ad || String(sel), kosul: () => ev(l => l.find(s => document.querySelector(s)) || null, [].concat(sel)), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: o.durgunSn || 30 } }, kanit: I.ekran });
  const cek = async ad => { if (!KAN) return; const f = `${KAN}/${race}_${boyut}_${ad}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 55, scale: 'css' }).catch(() => {}); R.ekran.push(f); };
  const kapat = () => ev(async () => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } const C = await import('./js/ui-core.js'); C.closeWin(true); });
  const pencere = () => ev(() => ({ win: document.querySelector('#win:not([hidden]) h2')?.innerText?.trim() || null, modal: !!document.querySelector('#modal:not([hidden])'), modalMetin: document.querySelector('#modal:not([hidden])')?.innerText?.replace(/\s+/g, ' ').slice(0, 160) || null }));
  const durum = () => C(`(C, A) => { const S = A.S; if (!S) return null; const eq = []; for (const [hid, h] of Object.entries(S.heroes || {})) for (const [s, id] of Object.entries(h.eq || {})) if (id != null) eq.push(hid + '.' + s + '=' + id);
    return { ad: S.name, irk: S.faction, lvl: S.lvl, xp: S.xp, akce: S.akce, toz: S.toz, enerji: S.energy, esya: S.items?.length, esya_arti: (S.items || []).map(x => x.id + ':' + x.p).sort().join(','), kusanili: eq.sort().join(','), savas: S.stats?.battles,
      tamam: Object.keys(S.stages || S.stage || {}).length, cal_n7: S.cal?.n7?.n, cal_m: (S.cal?.m?.got || []).length, cevrimici: JSON.stringify(S.online?.got || S.onl?.got || null) }; }`).catch(e => ({ hata: e.message }));
  const sonuc = (ad, gecti, not, ek = {}) => { R.adim[ad] = { gecti: !!gecti, not, sn: sn(), ...ek }; console.error(`[${race} ${boyut}] ${ad}: ${gecti ? 'GEÇTİ' : 'KALDI'} — ${not}`); };
  const adimBas = ad => { ADIM = ad; };
  const hubVar = () => ev(() => !!(document.documentElement.dataset.hub2d || document.documentElement.dataset.place) && !!document.querySelector('#hud:not([hidden])') && !document.querySelector('#tksel'));
  const atlaOgretici = async () => {
    await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1200);
    await ev(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(800);
    for (let i = 0; i < 5; i++) { await ev(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(700); }
    await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  };
  try {
    // 1) Açılış + yeni hesap (DD_LOCAL=true paket: yerel kayıt; sunucu hesabı yok)
    await p.goto(TABAN + '/');
    const g = await bekleSec(['.sv-go', '.ld-go'], { ad: 'giriş düğmesi' });
    R.ortam = await ev(() => ({ local: window.DD_LOCAL, paket: !!window.DD_PAKET, ls: localStorage.length }));
    await cek('01_acilis');
    sonuc('1_acilis_yeni_hesap', g.tamam, g.tamam ? `giriş düğmesi ${g.deger} ${g.sure_sn} sn; DD_LOCAL=${R.ortam.local}, boş localStorage=${R.ortam.ls === 0}` : 'giriş düğmesi gelmedi', g.tamam ? {} : { bekleme: g });
    await p.click(g.deger || '.sv-go', { timeout: 10000 }).catch(() => ev(s => document.querySelector(s)?.click(), g.deger || '.sv-go'));
    // 2) Karakter oluşturma
    adimBas('2_karakter_olusturma');
    const ol = await bekleSec('[data-o="race"]', { ad: 'karakter oluşturma' });
    await IL.bekle({ ad: 'ırk seçimi', kosul: () => ev(r => { const b = [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0]; if (!b) return false; b.click(); return true; }, race), sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    await p.waitForTimeout(800); const AD = 'P7' + (race === 'ocak' ? 'Kragmir' : 'Elentha'); await p.fill('#olzname', AD); await cek('02_olustur');
    await p.click('#olzgo', { timeout: 10000 }).catch(() => ev(() => document.querySelector('#olzgo')?.click()));
    const tk = await bekleSec(['#tkenter', '#hud:not([hidden])', 'html[data-hub2d]'], { ad: 'tanıtım/başkent' });
    sonuc('2_karakter_olusturma', ol.tamam && tk.tamam, ol.tamam ? `ırk ekranı açıldı, ad ${AD}; sonraki: ${tk.deger || 'YOK'}` : 'ırk ekranı gelmedi', tk.tamam ? {} : { bekleme: tk });
    if (tk.deger === '#tkenter') await p.click('#tkenter', { timeout: 10000 }).catch(() => ev(() => document.querySelector('#tkenter')?.click()));
    await p.waitForTimeout(2000); await atlaOgretici();
    // 3) Başkent HUD
    adimBas('3_baskent_hud');
    const hub = await IL.bekle({ ad: 'başkent', kosul: hubVar, sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    await p.waitForTimeout(2500); await atlaOgretici();
    const d3 = await durum(); R.durum_baskent = d3;
    const hud = await ev(() => { const h = document.querySelector('#hud'); const bs = [...h.querySelectorAll('button,[data-a]')].filter(e => e.getClientRects().length); return { dugme: bs.length, yer: document.documentElement.dataset.hub2d || document.documentElement.dataset.place }; });
    await cek('03_baskent');
    sonuc('3_baskent_hud', hub.tamam && d3?.irk && hud.dugme > 5, `HUD görünür, yer=${hud.yer}, görünür HUD düğmesi ${hud.dugme}, ırk=${d3?.irk} lvl=${d3?.lvl}`, hub.tamam ? {} : { bekleme: hub });
    // 4) PVE aşaması 1-1: VS → savaş → zafer → ganimet
    adimBas('4_pve_1-1');
    await kapat(); await ev(() => { try { localStorage.setItem('dd_oto', '1'); } catch { } });
    const d4 = await durum();
    await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`);
    const vs = await bekleSec('#win .vs2', { ad: 'VS ekranı' }); await cek('04a_vs');
    await C(`C => C.ACT.vsStart()`); await p.waitForTimeout(5000); await cek('04b_savas');
    const bui = await ev(() => !!document.querySelector('#battleUI') && !document.querySelector('#battleUI').hidden);
    const pv = await IL.bekle({ ad: 'savaş 1-1', kosul: () => ev(() => !!document.querySelector('.p25bres')),
      sinyaller: { kare: { oku: I.kare, esikSn: 30 }, motor_saati: { oku: () => ev(async () => +(await import('./js/engine3d.js')).clock.time.toFixed(2)), esikSn: 60 } }, kanit: I.ekran });
    await p.waitForTimeout(1500);
    const zafer = await ev(() => !!document.querySelector('.p25bres.zafer'));
    const ganimetMetin = await ev(() => document.querySelector('.p25bres')?.innerText?.replace(/\s+/g, ' ').slice(0, 220) || null);
    await cek('04c_sonuc');
    const d4s = await durum();
    const kazanc = { akce: (d4s?.akce ?? 0) - (d4?.akce ?? 0), xp: [d4?.xp, d4s?.xp], lvl: [d4?.lvl, d4s?.lvl], esya: (d4s?.esya ?? 0) - (d4?.esya ?? 0), savas: [d4?.savas, d4s?.savas] };
    sonuc('4_pve_1-1', vs.tamam && pv.tamam && zafer && (kazanc.akce > 0 || kazanc.esya > 0 || d4s?.xp !== d4?.xp), `VS=${vs.tamam} savaşUI=${bui} sonuç=${pv.tamam} (${pv.sure_sn} sn) zafer=${zafer}; ganimet farkı akçe ${kazanc.akce}, eşya ${kazanc.esya}, xp ${kazanc.xp.join('→')}; ekran: ${ganimetMetin}`, { kazanc, ...(pv.tamam ? {} : { bekleme: pv }) });
    await kapat(); await C(`C => { C.ACT.hub?.(); }`).catch(() => {}); await p.waitForTimeout(3000);
    // 5) Çanta + ekipman kuşanma (Çanta → boşta eşya → "Karakter"e git → yuva → Kuşan)
    adimBas('5_canta_kusanma');
    await kapat(); await C(`C => C.ACT.bag()`); await p.waitForTimeout(1500);
    const cw = await pencere(); const ces = await ev(() => document.querySelectorAll('#win .ivg .ivc:not(.nil)').length);
    const bos = await ev(() => [...document.querySelectorAll('#win .ivg .ivc:not(.nil):not(.eq)')].map(c => c.dataset.id));
    let kus = { denenen: null, tik: false };
    const d5 = await durum();
    if (bos.length) {
      await p.click(`#win .ivg .ivc[data-id="${bos[0]}"]`, { timeout: 5000 }).catch(() => ev(id => document.querySelector(`#win .ivg .ivc[data-id="${id}"]`)?.click(), bos[0]));
      await p.waitForTimeout(900); await cek('05a_canta_secili');
      kus.eylem = await ev(() => [...document.querySelectorAll('#win .ivacts button')].map(b => b.innerText.replace(/\s+/g, ' ').trim()));
      const git = await ev(() => { const b = [...document.querySelectorAll('#win .ivacts button')].find(x => x.dataset.to === 'party'); if (b) { b.click(); return true; } return false; });
      kus.karaktere_git = git; if (!git) await C(`C => C.ACT.party()`);
      await p.waitForTimeout(1500); kus.pencere = (await pencere()).win;
      // P35 Karakter ekranı (ui-kahraman.js): envanter hücresi kxPick → bilgi kartı (modal) → "Kuşan" (kxEquip)
      const hucreler = await ev(() => [...document.querySelectorAll('#win .ivc[data-a="kxPick"]:not(.eq)')].map(x => x.dataset.id));
      kus.yuva_sayisi = hucreler.length; kus.kart = [];
      for (const id of hucreler) {
        await p.click(`#win .ivc[data-a="kxPick"][data-id="${id}"]`, { timeout: 5000 }).catch(() => ev(id => document.querySelector(`#win .ivc[data-a="kxPick"][data-id="${id}"]`)?.click(), id)); await p.waitForTimeout(800);
        const e = await ev(() => { const b = document.querySelector('#modal:not([hidden]) [data-a="kxEquip"]:not([disabled])'); return b ? { id: b.dataset.id } : { yok: document.querySelector('#modal:not([hidden])')?.innerText?.replace(/\s+/g, ' ').slice(-80) || null }; });
        kus.kart.push(e);
        if (e.id) { kus.denenen = { s: 'kxEquip', id: e.id }; await cek('05b_karakter_kart'); await p.click('#modal:not([hidden]) [data-a="kxEquip"]', { timeout: 5000 }).catch(() => ev(() => document.querySelector('#modal:not([hidden]) [data-a="kxEquip"]')?.click())); kus.tik = true; await p.waitForTimeout(1500); break; }
        await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.querySelector('[data-a="closeModal"]')?.click(); } }); await p.waitForTimeout(400);
      }
    }
    const d5s = await durum(); await cek('05c_kusandi');
    kus.once = d5?.kusanili; kus.sonra = d5s?.kusanili; const kusDegisti = kus.once !== kus.sonra;
    sonuc('5_canta_kusanma', /Çanta/.test(cw.win || '') && kusDegisti, `Çanta penceresi="${cw.win}", eşya ${ces}, boşta ${bos.length}; Karakter'e git=${kus.karaktere_git}, yuva ${kus.yuva_sayisi}, kuşan ${kus.denenen ? kus.denenen.s + '#' + kus.denenen.id : 'uygun eşya yok'}; kuşanılı değişti=${kusDegisti}`, { kus });
    // 6) Örs + Tüccar
    adimBas('6_ors_tuccar');
    await kapat(); await C(`C => C.ACT.bag()`); await p.waitForTimeout(1000);
    const ilk = await ev(() => { const c = document.querySelector('#win .ivg .ivc:not(.nil)'); return c ? c.dataset.id : null; });
    if (ilk) { await ev(id => document.querySelector(`#win .ivg .ivc[data-id="${id}"]`)?.click(), ilk); await p.waitForTimeout(800); }
    const orsD = await ev(() => { const b = [...document.querySelectorAll('#win .ivacts button')].find(x => x.dataset.to === 'anvil'); if (b) { b.click(); return true; } return false; });
    if (!orsD) await C(`C => C.ACT.anvil({ tab: 'up' })`);
    await p.waitForTimeout(1500); const ow = await pencere(); await cek('06a_ors');
    const bas = await ev(() => { const b = document.querySelector('#win [data-a="upgrade"]'); return b ? { disabled: b.disabled, metin: b.innerText.replace(/\s+/g, ' ').trim() } : null; });
    const d6 = await durum();
    if (bas && !bas.disabled) { await p.click('#win [data-a="upgrade"]', { timeout: 5000 }).catch(() => ev(() => document.querySelector('#win [data-a="upgrade"]')?.click())); await p.waitForTimeout(4500); }
    const d6s = await durum(); await cek('06b_ors_sonrasi');
    const orsIslem = d6?.akce !== d6s?.akce || d6?.esya_arti !== d6s?.esya_arti || d6?.toz !== d6s?.toz;
    // Tüccar
    await kapat(); await p.waitForTimeout(500); await C(`C => C.ACT.tuccar()`); await p.waitForTimeout(1800);
    const tw = await pencere(); await cek('06c_tuccar');
    const alDugmeleri = await ev(() => [...document.querySelectorAll('#win [data-a], #page [data-a], #modal:not([hidden]) [data-a]')].filter(b => /buy|Buy|al$/i.test(b.dataset.a) && b.getClientRects().length).map(b => ({ a: b.dataset.a, id: b.dataset.id || b.dataset.i || '', dis: !!b.disabled, t: b.innerText.replace(/\s+/g, ' ').trim().slice(0, 40) })));
    const d6t = await durum(); let tuccarIslem = false, tuccarNot = 'alım düğmesi yok';
    const al = alDugmeleri.find(x => !x.dis);
    if (al) { await ev(x => { const b = [...document.querySelectorAll(`[data-a="${x.a}"]`)].find(e => (e.dataset.id || e.dataset.i || '') === x.id && !e.disabled); b?.click(); }, al); await p.waitForTimeout(1200);
      await ev(() => { const y = document.querySelector('#modal:not([hidden]) [data-a="yes"], #modal:not([hidden]) .btn.green'); y?.click(); }); await p.waitForTimeout(1500);
      const d6u = await durum(); tuccarIslem = d6t?.akce !== d6u?.akce || d6t?.esya !== d6u?.esya; tuccarNot = `${al.a}(${al.t}) → akçe ${d6t?.akce}→${d6u?.akce}, eşya ${d6t?.esya}→${d6u?.esya}`; }
    await cek('06d_tuccar_sonrasi');
    sonuc('6_ors_tuccar', /Örs/.test(ow.win || '') && (orsIslem || tuccarIslem), `Örs penceresi="${ow.win}", bas düğmesi=${JSON.stringify(bas)}, Örs işlemi=${orsIslem} (akçe ${d6?.akce}→${d6s?.akce}, toz ${d6?.toz}→${d6s?.toz}); Tüccar penceresi="${tw.win}"${tw.modal ? ' (modal)' : ''}, alım düğmesi ${alDugmeleri.length} (etkin ${alDugmeleri.filter(x => !x.dis).length}); ${tuccarNot}`, { ors: { bas, orsIslem }, tuccar: { pencere: tw, alDugmeleri: alDugmeleri.slice(0, 8), tuccarIslem } });
    // 7) Zindan + Etkinlik ekranı
    adimBas('7_zindan_etkinlik');
    await kapat(); await p.waitForTimeout(500); await C(`C => C.ACT.gate({ tab: 'dungeons' })`); await p.waitForTimeout(2500);
    const zw = await pencere(); const zk = await ev(() => ({ kart: document.querySelectorAll('#win [data-a="zSec"]').length, metin: document.querySelector('#win:not([hidden])')?.innerText?.replace(/\s+/g, ' ').slice(0, 160) || null }));
    await cek('07a_zindan');
    await kapat(); await p.waitForTimeout(500); await C(`C => C.ACT.gateEvents()`); await p.waitForTimeout(2000);
    const ew = await pencere(); const ek = await ev(() => document.querySelector('#win:not([hidden])')?.innerText?.replace(/\s+/g, ' ').slice(0, 160) || null);
    await cek('07b_etkinlik');
    sonuc('7_zindan_etkinlik', !!zw.win && zk.kart > 0 && !!ew.win, `Zindan penceresi="${zw.win}" zindan kartı ${zk.kart}; Etkinlik penceresi="${ew.win}" — ${String(ek).slice(0, 90)}`, { zindan: zk });
    // 8) Takvim + çevrimiçi ödül
    adimBas('8_takvim_cevrimici');
    await kapat(); await p.waitForTimeout(500); await C(`C => C.ACT.calendar({ tab: 'n7' })`); await p.waitForTimeout(1500);
    const kw = await pencere(); await cek('08a_takvim');
    const d8 = await durum();
    const calBtn = await ev(() => { const b = document.querySelector('#win [data-a="calClaim"]:not([disabled])'); return b ? b.dataset.k : null; });
    if (calBtn) { await p.click(`#win [data-a="calClaim"][data-k="${calBtn}"]`, { timeout: 5000 }).catch(() => ev(() => document.querySelector('#win [data-a="calClaim"]:not([disabled])')?.click())); await p.waitForTimeout(1500); }
    const d8s = await durum(); await cek('08b_takvim_alindi');
    const calOk = d8s?.cal_n7 > d8?.cal_n7 || d8s?.cal_m > d8?.cal_m;
    await kapat(); await p.waitForTimeout(500); await C(`C => C.ACT.onlineOpen()`); await p.waitForTimeout(1200);
    const onl = await pencere(); let onlNot = 'bekleme yok';
    let onlHazir = await ev(() => !!document.querySelector('#modal:not([hidden]) [data-a="onlineClaim"]'));
    if (!onlHazir && process.env.CEVRIMICI_BEKLE === '1') {
      const tb = Date.now(); await kapat();
      while (Date.now() - tb < 420000) { await p.waitForTimeout(15000); await C(`C => C.ACT.onlineOpen()`).catch(() => {}); await p.waitForTimeout(500); onlHazir = await ev(() => !!document.querySelector('#modal:not([hidden]) [data-a="onlineClaim"]')); if (onlHazir) break; await kapat(); }
      onlNot = `ilk sandık için ${Math.round((Date.now() - tb) / 1000)} sn beklendi`;
    }
    await cek('08c_cevrimici');
    const d8o = await durum(); let onlOk = false;
    if (onlHazir) { await p.click('#modal:not([hidden]) [data-a="onlineClaim"]', { timeout: 5000 }).catch(() => ev(() => document.querySelector('#modal:not([hidden]) [data-a="onlineClaim"]')?.click())); await p.waitForTimeout(1500);
      const d8p = await durum(); onlOk = d8p?.akce > d8o?.akce || d8p?.enerji !== d8o?.enerji; onlNot += `; Al → akçe ${d8o?.akce}→${d8p?.akce}, enerji ${d8o?.enerji}→${d8p?.enerji}`; await cek('08d_cevrimici_alindi'); }
    const sayac = await ev(() => document.querySelector('#modal:not([hidden]) .onl-left')?.innerText || null);
    sonuc('8_takvim_cevrimici', /Takvim/.test(kw.win || '') && calOk && onl.modal, `Takvim="${kw.win}", Al düğmesi=${calBtn || 'yok'}, n7 ${d8?.cal_n7}→${d8s?.cal_n7} (m28 ${d8?.cal_m}→${d8s?.cal_m}); Çevrimiçi modal=${onl.modal}, sandık hazır=${onlHazir}${sayac ? ', sayaç ' + sayac : ''}; ${onlNot}; çevrimiçi alındı=${onlOk}`, { takvimAlindi: calOk, cevrimiciAlindi: onlOk, cevrimiciHazir: onlHazir });
    // 9) Çıkış (Ana menü → Çıkış yap → onay) ve yeniden giriş; kalıcılık
    adimBas('9_cikis_yeniden_giris');
    await kapat(); await p.waitForTimeout(800);
    const once9 = await durum(); R.durum_cikis_oncesi = once9;
    await C(`C => C.ACT.logoutMenu()`); await p.waitForTimeout(800); await cek('09a_cikis_onay');
    const onay = await ev(() => { const m = document.querySelector('#modal:not([hidden])'); const b = m && ([...m.querySelectorAll('button')].find(x => /Çıkış yap/.test(x.innerText)) || m.querySelector('[data-a="yes"]')); if (b) { b.click(); return b.innerText.trim(); } return null; });
    await p.waitForLoadState('load').catch(() => {}); await p.waitForTimeout(2500);
    const g2 = await bekleSec(['.sv-go', '.ld-go'], { ad: 'giriş düğmesi (yeniden)' }); await cek('09b_yeniden_acilis');
    await p.click(g2.deger || '.sv-go', { timeout: 10000 }).catch(() => ev(s => document.querySelector(s)?.click(), g2.deger || '.sv-go'));
    const ks = await bekleSec(['#tkenter', 'html[data-hub2d]', '[data-o="race"]'], { ad: 'karakter seçimi (yeniden)' });
    const kartlar = await ev(() => [...document.querySelectorAll('.ks-card:not(.ks-new)')].map(c => c.innerText.replace(/\s+/g, ' ').trim().slice(0, 60)));
    await cek('09c_karakter_secimi');
    if (ks.deger === '#tkenter') await p.click('#tkenter', { timeout: 10000 }).catch(() => ev(() => document.querySelector('#tkenter')?.click()));
    const hub2 = await IL.bekle({ ad: 'başkent (yeniden)', kosul: hubVar, sinyaller: { etkinlik: { oku: I.etkinlik, esikSn: 30 } }, kanit: I.ekran });
    await p.waitForTimeout(2500); const sonra9 = await durum(); R.durum_yeniden = sonra9; await cek('09d_yeniden_baskent');
    const alanlar = ['ad', 'irk', 'lvl', 'xp', 'akce', 'toz', 'esya', 'esya_arti', 'kusanili', 'savas', 'tamam', 'cal_n7', 'cal_m'];
    const farklar = alanlar.filter(k => JSON.stringify(once9?.[k]) !== JSON.stringify(sonra9?.[k])).map(k => ({ alan: k, once: once9?.[k], sonra: sonra9?.[k] }));
    sonuc('9_cikis_yeniden_giris', !!onay && g2.tamam && ks.deger === '#tkenter' && hub2.tamam && farklar.length === 0, `onay="${onay}", yeniden açılış=${g2.tamam}, ilk ekran=${ks.deger || 'YOK'}, karakter kartları=${JSON.stringify(kartlar)}, başkent=${hub2.tamam}; durum farkı: ${farklar.length ? JSON.stringify(farklar).slice(0, 300) : 'yok'}`, { farklar });
  } catch (e) { R.istisna = String(e && e.stack || e).slice(0, 800); sonuc(ADIM + '_istisna', false, R.istisna.slice(0, 200)); }
  R.sure_sn = sn();
  R.hata_ozet = {}; for (const h of R.hata) { const k = h.adim + '|' + h.tur; R.hata_ozet[k] = (R.hata_ozet[k] || 0) + 1; }
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  console.log(JSON.stringify({ race, boyut, sure_sn: R.sure_sn, adim: Object.fromEntries(Object.entries(R.adim).map(([k, v]) => [k, v.gecti])), hata: R.hata.length, istisna: R.istisna?.slice(0, 200) }));
  await b.close();
})();
