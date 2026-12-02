// İÇERİK KAPANIŞI (1 Ara 2026) tarayıcı turu. Tek tarayıcı, tek sayfa; yerel kip (statik sunucu).
// Kullanım: python3 -m http.server 8805 -d oyun-son &  ;  PORT=8805 node test/tarayici/kapanis.js <evre> <sancak|ocak> <çıktı_dizini>
//   evre dil   : EN kipinde Sv.60 kayıtla geç oyun ekranları (+ sekmeleri) ve bir savaş + savaş kaydı (rapor) dolaşımı;
//                görünen her Türkçe harfli metin toplanır (korunan adlar ayrıca süzülür: test/dil/suz.py kuralı). JPEG + JSON.
<<<<<<< HEAD
//   evre yashka: TR kipinde Şaman Yashka'nın göründüğü yerler: öğretici orman, çarşı figürü (varsayılan fotoğraf .s2-npc + yedek sahne
//                .h2-npc), diyalog, Destan VII yoldaşı (savaş). DPR=2.66 ile telefon yoğunluğunda çeker.
=======
//   evre yashka: TR kipinde Şaman Yashka'nın göründüğü yerler: öğretici orman, çarşı figürü, diyalog, Destan VII yoldaşı (savaş).
//   evre dil3  : İNGİLİZCE TAMAMLAMA (2 Ara 2026): EN kipinde yükleme metinleri, NPC diyalogları, altyazı, Rehber, geç oyun, menüler,
//                savaş sonu + Köz katkı dökümü; her ekranda taşma ölçümü (kapanis_dil3.js). W/H ortamdan (667×375, 390×844, 880×406).
>>>>>>> f4/m_en
//   evre hud   : TR kipinde HUD kısa regresyonu (başkent HUD, kompakt menü, Klan/sancak, Karakter portresi) + P35 DOM denetimi.
const { chromium } = require('playwright'); const fs = require('fs');
const [, , EVRE = 'dil', race = 'sancak', OUT = './kapanis'] = process.argv;
const PORT = process.env.PORT || 8805, W = +(process.env.W || 880), H = +(process.env.H || 406), LVL = +(process.env.LVL || 60);
fs.mkdirSync(OUT, { recursive: true });
const KORUNAN = /Akçe|Yakut|Başbuğ\p{L}*|Otağ\p{L}*|Elentha|Kragmir|Vahran|Demirdiş|Tepegöz|Türkçe|Dağ Salonları|Ak Kuleleri|Ak Kuleler|Yerkıran|Ovası|Kül Geçidi|Kızıl Bahar Meydanı|Kızıl Bahar|Sisli Çukur|Yalın|Onbaşı|Çavuş|Yüzbaşı|Binbaşı|Şaman Yashka|Ugrath|Volgar|Edran|Marven|Yashka|Korant|Ares|Kağan|Hatun/gu;
const AUDIT = () => { // P35 p35_cek.js denetiminin kısaltılmışı (aynı ölçütler)
  const vw = innerWidth, vh = innerHeight, o = { tasan: 0, kirikResim: 0, kucukYazi: 0, ortulu: 0, kesik: 0 };
  const vis = e => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0; };
  const root = [...document.querySelectorAll('#win:not([hidden]), #modal:not([hidden]), #p28bina, .p25bres, #hud')].filter(vis);
  const sp = e => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p; } return null; };
  for (const r of root) for (const e of r.querySelectorAll('img')) if (vis(e) && e.complete && e.naturalWidth === 0 && e.getAttribute('src')) o.kirikResim++;
  for (const r of root) for (const e of r.querySelectorAll('button, [data-a]')) {
    if (!vis(e)) continue; const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    const p = sp(e); if (p) { const s = p.getBoundingClientRect(); const cy = (b.top + b.bottom) / 2; if (b.bottom < s.top || b.top > s.bottom || cy < s.top || cy > s.bottom) continue; }
    if (b.right > vw + 1 || b.bottom > vh + 1 || b.left < -1 || b.top < -1) { o.tasan++; continue; }
    const t = document.elementFromPoint(Math.min(vw - 1, Math.max(0, (b.left + b.right) / 2)), Math.min(vh - 1, Math.max(0, (b.top + b.bottom) / 2))); if (t && t !== e && !e.contains(t) && !t.contains(e)) o.ortulu++;
  }
  for (const r of root) for (const e of r.querySelectorAll('*')) { if (!vis(e)) continue; if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; const s = getComputedStyle(e);
    if (vw < 1000 && parseFloat(s.fontSize) < 11) o.kucukYazi++; if ((s.overflowX === 'hidden' || s.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0) o.kesik++; }
  return o;
};
const TRTOPLA = () => { const TRS = /(^|[^\p{L}])(ve|ile|bir|daha|veya|gibi|kadar|sonra|yok|olur|yani|ama|seviye|seviyede|savaş|tur|dalga|hak|puan|dakika|dakikada|saat|saatte|kez|kat|raunt|kademe)(?=$|[^\p{L}])/iu; const out = new Set(); const kok = document.querySelector('#win:not([hidden]) .frame, #modal:not([hidden]) .box, .p25bres') || document.querySelector('#hud'); if (!kok) return [];
  const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.replace(/\s+/g, ' ').trim(); const el = n.parentElement; if (!t || !(/[çğıöşüÇĞİÖŞÜ]/.test(t) || TRS.test(t)) || !el || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue; if (el.closest('[translate="no"], .cm, .cb-msgs')) continue; const k = globalThis.DD_I18N?.srcText?.(el); out.add(t.slice(0, 200) + (k && k !== t ? '  ⟵ ' + k.replace(/\s+/g, ' ').trim().slice(0, 200) : '')); }
  for (const el of kok.querySelectorAll('[title],[placeholder],[aria-label]')) for (const a of ['title', 'placeholder', 'aria-label']) { const t = el.getAttribute(a); if (t && /[çğıöşüÇĞİÖŞÜ]/.test(t)) out.add('@' + a + ': ' + t.slice(0, 200)); }
  return [...out]; };
(async () => {
<<<<<<< HEAD
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(process.env.DPR || 1) });
=======
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, ...(process.env.MOBIL ? { hasTouch: true, isMobile: true } : {}) }); // MOBIL=1: dokunmatik telefon (dik ekranda oyun döndürülür, orient.js)
>>>>>>> f4/m_en
  const p = await ctx.newPage(); p.setDefaultTimeout(60000); const err = []; let cur = 'acilis';
  p.on('pageerror', e => err.push(cur + ' JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push(cur + ' C: ' + m.text().slice(0, 200)); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const C = (fn, arg) => p.evaluate(async ([fn, arg]) => { const C = await import('/js/ui-core.js'); try { const r = await (new Function('C', 'arg', 'return (' + fn + ')(C, arg)'))(C, arg); return r === undefined ? 'ok' : r; } catch (x) { return 'istisna: ' + String(x.message).slice(0, 120); } }, [fn, arg]);
  const kapat = async () => { await C(`async C => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } if (document.querySelector('#p28bina')) C.ACT.binaKapat?.(); C.closeWin(true); C.hooks.hud?.(); }`); await p.waitForTimeout(500); };
  const cek = async ad => { await p.screenshot({ path: `${OUT}/${ad}_${race}.jpg`, type: 'jpeg', quality: 55 }).catch(x => err.push('çekim ' + x.message)); };
  const EN = EVRE === 'dil' || EVRE === 'dil3'; const D3 = EVRE === 'dil3' ? require('./kapanis_dil3.js') : null; const rap0 = {};
  await p.addInitScript(en => { try { localStorage.setItem('dd_lang', en ? 'en' : 'tr'); } catch { } }, EN);
  await p.goto(`http://localhost:${PORT}/`); if (D3) await D3.yukleme(p, { cek, rap: rap0, W, H }); else await p.waitForTimeout(5000);
  await tk('.ld-go', 60000); await p.waitForTimeout(2000); await tk('.sv-go', 10000); await p.waitForTimeout(1500);
  await p.waitForSelector('[data-o="race"]', { timeout: 90000 });
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race); await p.waitForTimeout(1500);
  await p.fill('#olzname', race === 'ocak' ? 'Thrak' : 'Ardanver'); await tk('#olzgo'); await p.waitForTimeout(3000);
  await tk('#tkenter', 30000); await p.waitForTimeout(7000);
  const rap = { evre: EVRE, race, W, H, ekran: {}, err, ...rap0 };
  if (EVRE === 'yashka') { // 1) öğretici orman (yalnız ilk açılış): Yashka portresi
    cur = 'orman'; for (let i = 0; i < 40; i++) { if (await p.$('.p26o-yashka')) break; await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç' && b.offsetParent)?.click()); await p.waitForTimeout(1500); } await p.waitForTimeout(2500);
    rap.ekran.orman = await p.evaluate(() => { const i = document.querySelector('.p26o-yashka'); return { var: !!i, yuklendi: !!(i && i.naturalWidth), kaynak: (i?.src || '').slice(0, 40), ad: document.querySelector('#p26orman')?.textContent.match(/ŞAMAN YASHKA|Şaman Yashka/)?.[0] || '' }; });
    await cek('1_ogretici_orman');
  }
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /^(Geç|Skip)$/.test(b.textContent.trim()))?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla|Skip|Yes|OK|Confirm|Yes, skip|Skip tutorial)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
  await kapat(); await p.waitForTimeout(3000);
  const hz = await C(`async (C, lvl) => { const out = []; for (const [t, a] of [['dev.level', { lvl }], ['dev.give'], ['dev.gear'], ['dev.unlock']]) out.push(t + ':' + (await C.run(t, a || {}) ? 'ok' : 'yok')); return out.join(' '); }`, LVL);
  rap.hazirlik = hz; await p.waitForTimeout(1500); await kapat(); await C(`C => C.ACT.hub()`); await p.waitForTimeout(4000); await kapat();
  const klan = await C(`async (C, ad) => { const r = await C.run('clan.create', { name: ad }); return r ? 'ok' : 'yok'; }`, race === 'ocak' ? 'Kara Ocak' : 'Ak Sancak');
  rap.klan = klan; await p.waitForTimeout(1500); await kapat();

  if (EVRE === 'dil') {
    const EK = [['Rehber', 'rehber'], ['Sancak_Savasi', 'mode', { m: 'banner' }], ['Anit_Savasi', 'anit'], ['Hisar_Kusatmasi', 'mode', { m: 'siege' }], ['Hisar_Klan', 'clanHisar'],
      ['Kristal_Nobeti', 'nobet'], ['Kul_Kulesi', 'mode', { m: 'kule' }], ['Gok_Yarigi', 'mode', { m: 'rift' }], ['Avci_Seferi', 'mode', { m: 'well' }], ['Dunya_Baskini', 'baskin'],
      ['Kapi_Etkinlikler', 'gate', { tab: 'events' }], ['Kapi_Zindanlar', 'gate', { tab: 'dungeons' }], ['Ors', 'anvil'], ['Premium', 'premium'], ['Klan', 'clan'], ['Sezon', 'season'],
      ['Meydan', 'meydan', { tab: 'fight' }], ['Destan', 'destan'], ['Takvim', 'calendar'], ['Han', 'han'], ['Ahir', 'ahir']];
    for (const [ad, act, arg] of EK) {
      cur = ad; const r = await C(`async (C, a) => { if (!C.ACT[a[0]]) return 'tanımsız'; await C.ACT[a[0]](a[1] || {}); }`, [act, arg]); await p.waitForTimeout(2200);
      const tr = new Set(await p.evaluate(TRTOPLA));
      const sek = await p.evaluate(() => [...document.querySelectorAll('#win:not([hidden]) nav.tabs button')].map(x => x.dataset.id).filter(Boolean));
      await cek(ad);
      for (const t of sek.slice(1)) { await C(`(C, t) => C.ACT.tab({ id: t })`, t); await p.waitForTimeout(1200); for (const x of await p.evaluate(TRTOPLA)) tr.add(x); }
      rap.ekran[ad] = { r, sekme: sek, tr: [...tr] }; await kapat();
      const yer = await p.evaluate(() => document.documentElement.dataset.place || ''); if (yer && yer !== 'baskent' && yer !== 'capital') { await C(`C => C.ACT.hub()`); await p.waitForTimeout(2500); }
    }
    // Savaş (OTO, 1-1) → sonuç ekranı → savaş kaydı (Raporlar → ilk rapor → kayıt)
    cur = 'savas'; await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
    await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`); await p.waitForTimeout(3000);
    rap.ekran.Savas_VS = { tr: await p.evaluate(TRTOPLA) }; await cek('Savas_VS');
    await C(`C => C.ACT.vsStart()`);
    let son = false; for (let i = 0; i < 240 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); if (i === 6) await cek('Savas_Ici'); }
    await p.waitForTimeout(2500); rap.savasSonuc = son; rap.ekran.Savas_Sonuc = { tr: await p.evaluate(TRTOPLA) }; await cek('Savas_Sonuc');
    // savaş kaydı: sonuç ekranının "Savaş dökümü" (ACT.repLog; reportAside'ın hazırladığı son savaş) — tur tur olay satırları
    cur = 'dokum'; rap.ekran.Savas_Dokumu = { r: await C(`C => C.ACT.repLog()`) }; await p.waitForTimeout(2500);
    rap.ekran.Savas_Dokumu.tr = await p.evaluate(TRTOPLA); rap.ekran.Savas_Dokumu.satir = await p.evaluate(() => (document.querySelector('#modal:not([hidden]) .dokum')?.innerText || '').split('\n').filter(x => x.trim()).length);
    rap.ekran.Savas_Dokumu.ornek = await p.evaluate(() => (document.querySelector('#modal:not([hidden]) .dokum')?.innerText || '').split('\n').filter(x => x.trim()).slice(0, 25));
    await cek('Savas_Dokumu'); await C(`C => C.ACT.repBack()`); await p.waitForTimeout(800);
    await p.evaluate(() => [...document.querySelectorAll('.p25bres button, .p25bres [data-a]')].find(b => /devam|continue|tamam|ok/i.test(b.textContent))?.click()); await p.waitForTimeout(3000); await kapat();
    cur = 'rapor'; await C(`async C => { await C.ACT.reports({}); }`); await p.waitForTimeout(2500);
    const rt = new Set(await p.evaluate(TRTOPLA)); await cek('Raporlar');
    const ilk = await p.evaluate(() => { const e = document.querySelector('#win:not([hidden]) [data-a="repOpen"]'); if (e) { e.click(); return e.dataset.id || 'ok'; } return null; }); await p.waitForTimeout(2500);
    for (const x of await p.evaluate(TRTOPLA)) rt.add(x); await cek('Rapor_Ayrinti');
    const log = await p.evaluate(() => { const e = document.querySelector('#win:not([hidden]) [data-a="repLog"], #modal:not([hidden]) [data-a="repLog"]'); if (e) { e.click(); return true; } return false; }); await p.waitForTimeout(2500);
    for (const x of await p.evaluate(TRTOPLA)) rt.add(x); await cek('Savas_Kaydi');
    rap.ekran.Savas_Kaydi = { ilkRapor: ilk, kayitAcildi: log, satir: await p.evaluate(() => document.querySelectorAll('#win:not([hidden]) .rp-log li, #win:not([hidden]) .replog li, #modal:not([hidden]) li, #win:not([hidden]) li').length), tr: [...rt] };
    // süzgeç: korunan adlar çıkarılınca Türkçe harf kalan metinler
    const hepsi = {}; for (const [ad, e] of Object.entries(rap.ekran)) for (const t of e.tr || []) { const gor = t.split('  ⟵ ')[0]; const g = gor.startsWith('@') ? gor.split(': ').slice(1).join(': ') : gor; const g2 = g.replace(KORUNAN, ''); const kalan = /[çğıöşüÇĞİÖŞÜ]/.test(g2) || /(^|[^\p{L}])(ve|ile|bir|daha|veya|gibi|kadar|sonra|yok|olur|yani|ama|seviye|seviyede|tur|dalga|hak|puan|dakika|dakikada|saat|saatte|kez|kat|raunt|kademe)(?=$|[^\p{L}])/iu.test(g2); (hepsi[t] ||= { ekran: [], kalan }).ekran.push(ad); }
    rap.ozet = { ekran: Object.keys(rap.ekran).length, turkceMetin: Object.keys(hepsi).length, korunanDisiKalan: Object.entries(hepsi).filter(([, v]) => v.kalan).map(([k, v]) => k + '  [' + v.ekran.join(',') + ']') };
  }
  if (D3) await D3.tur(p, { C, kapat, cek, rap, W, H, race, err, setCur: x => { cur = x; console.error('[dil3]', W + 'x' + H, race, x, new Date().toISOString().slice(11, 19)); }, TRTOPLA });
  if (EVRE === 'yashka') {
    cur = 'carsi'; await C(`C => C.ACT.goCarsi()`); await p.waitForTimeout(7000); await kapat(); await p.waitForTimeout(2500);
    rap.ekran.carsi = await p.evaluate(() => { const n = document.querySelector('.h2-npc[data-id="yashka"], .s2-npc[data-id="yashka"]'); const im = n?.querySelector('img.a'); const r = n?.getBoundingClientRect(); return { figur: !!n, anahtar: n?.dataset.k || '', yuklendi: !!(im && im.naturalWidth), kutu: r ? [r.x, r.y, r.width, r.height].map(Math.round) : null, etiket: document.querySelector('.blabel[data-id="yashka"]')?.textContent.trim() || '' }; });
    await cek('2_carsi_varsayilan_foto');
    { const k = rap.ekran.carsi.kutu; if (k) await p.screenshot({ path: `${OUT}/2a_carsi_foto_figur_yakin_${race}.jpg`, type: 'jpeg', quality: 80, clip: { x: Math.max(0, k[0] - 110), y: Math.max(0, k[1] - 60), width: Math.min(W - Math.max(0, k[0] - 110), k[2] + 220), height: Math.min(H - Math.max(0, k[1] - 60), k[3] + 80) } }).catch(() => {}); }
    // Eski/yedek çarşı sahnesi (?sehir=0 / dd_sehir='0'): NPC_HAR dünya figürleri yalnız bu yolda çizilir
    await p.evaluate(() => localStorage.setItem('dd_sehir', '0')); await C(`C => C.ACT.goCapital?.()`); await p.waitForTimeout(4000); await kapat();
    await C(`C => C.ACT.goCarsi()`); await p.waitForTimeout(9000); await kapat(); await p.waitForTimeout(3000);
    rap.ekran.carsiYedek = await p.evaluate(() => { const n = document.querySelector('.h2-npc[data-id="yashka"]'); const im = n?.querySelector('img.a'); return { figur: !!n, yuklendi: !!(im && im.naturalWidth), npcSayisi: document.querySelectorAll('.h2-npc').length }; });
    await cek('2_carsi_dunya_figuru');
    // figür yakın çekim
    const box = await p.evaluate(() => { const n = document.querySelector('.h2-npc[data-id="yashka"]'); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    if (box) await p.screenshot({ path: `${OUT}/2b_carsi_figur_yakin_${race}.jpg`, type: 'jpeg', quality: 70, clip: { x: Math.max(0, box.x - 40), y: Math.max(0, box.y - 30), width: Math.min(W, box.w + 80), height: Math.min(H, box.h + 50) } }).catch(() => {});
    cur = 'diyalog'; await C(`async C => { await C.ACT.yashka({}); }`); await p.waitForTimeout(3500);
    rap.ekran.diyalog = await p.evaluate(() => ({ metin: (document.querySelector('#modal:not([hidden])')?.textContent || '').replace(/\s+/g, ' ').slice(0, 160), resim: [...document.querySelectorAll('#modal:not([hidden]) img')].map(i => !!i.naturalWidth) }));
    await cek('3_diyalog_portresi'); await kapat(); await C(`C => C.ACT.goCarsi()`); await p.waitForTimeout(4000); await kapat();
    // Destan VII: önceki bölümler ve VII bulmacası kayıtta çözülmüş sayılır (yalnız deneme kaydı), savaş açılır
    cur = 'destan7'; await p.waitForTimeout(1500);
    // kayıt yaması bir sonraki açılışın EN BAŞINDA (oyun betikleri çalışmadan) yapılır; açık sayfanın 250 ms'lik kayıt zamanlayıcısı ezmesin
    await p.addInitScript(() => { try { if (sessionStorage.getItem('kp_destan') !== '1') return; sessionStorage.removeItem('kp_destan'); const k = 'dd_local_world_v2', d = JSON.parse(localStorage.getItem(k)); let n = 0;
      for (const x of d.dump.players) { const o = x && typeof x === 'object' && x.state && typeof x.state === 'object' ? x.state : x; if (o && typeof o === 'object' && 'lvl' in o) { o.destan = { done: { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }, pz: {} }; n++; } }
      localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem('kp_destan_n', String(n)); } catch (e) { localStorage.setItem('kp_destan_n', 'hata ' + e.message); } });
    await p.evaluate(() => sessionStorage.setItem('kp_destan', '1'));
    await p.reload(); const kay = await p.evaluate(() => localStorage.getItem('kp_destan_n'));
    rap.destanKayit = kay; await p.waitForTimeout(5000); await tk('.ld-go', 60000); await p.waitForTimeout(1500); await tk('.sv-go', 8000); await tk('#tkenter', 40000); await p.waitForTimeout(7000); await kapat();
    await p.evaluate(() => localStorage.setItem('dd_oto', '0'));
    await p.evaluate(() => localStorage.removeItem('dd_sehir'));
    const g = await C(`async C => { await C.ACT.destanGo({ id: 7 }); }`); rap.destanGo = g; await p.waitForTimeout(3000);
    for (const i of [1, 0, 1]) { await C(`async (C, i) => { await C.ACT.destanPick({ i }); }`, i); await p.waitForTimeout(2000); }
    await p.waitForTimeout(4000); await cek('4a_destan7_vs'); await C(`C => C.ACT.vsStart?.()`); await p.waitForTimeout(12000);
    rap.ekran.destan7 = await p.evaluate(() => ({ yashkaYazisi: (document.body.innerText.match(/[^\n]*Yashka[^\n]*/g) || []).slice(0, 4), savasUI: !!document.querySelector('#battleUI, .bui, #bar, .sbar') }));
    await cek('4b_destan7_savas_yoldas');
    rap.ekran.destan7.cozum = await p.evaluate(async () => { try { const M = await import('/js/savas-birim2d.js'), Y = await import('/js/yaratik2d.js'); const s = M.cozum({ cls: 'priest', faction: 'ocak', ai: true, name: 'Şaman Yashka', lvl: 60 }); const P = s && await Y.paket(s.ad); return { ...s, asilVar: !!P?.[s.anahtar], cizilen: P?.[s.anahtar] ? s.anahtar : s?.yedek }; } catch (e) { return { hata: e.message }; } });
  }
  if (EVRE === 'hud') {
    const H21 = await p.evaluate(() => ({ h21: document.documentElement.classList.contains('h21'), s2hud: !!document.querySelector('.s2hud'), faction: document.documentElement.dataset.faction }));
    rap.hud = H21;
    const EK = [['Hud_Baskent', null], ['Hud_Menu_Cekmece', 'drawer'], ['Hud_Klan_Sancak', 'clan'], ['Hud_Karakter_Portre', 'party', { tab: 'eq' }], ['Hud_Profil', 'profile']];
    for (const [ad, act, arg] of EK) { cur = ad; if (act) { await C(`async (C, a) => { await C.ACT[a[0]](a[1] || {}); }`, [act, arg]); await p.waitForTimeout(2500); }
      const au = await p.evaluate(AUDIT); const im = await p.evaluate(() => [...document.querySelectorAll('#win:not([hidden]) img, #modal:not([hidden]) img, #hud img')].filter(i => i.getClientRects().length).map(i => i.naturalWidth > 0));
      rap.ekran[ad] = { audit: au, resim: im.length, kirik: im.filter(x => !x).length }; await cek(ad); if (act) await kapat(); }
    for (const [ad, sz] of [['Hud_Baskent_667', [667, 375]]]) { await p.setViewportSize({ width: sz[0], height: sz[1] }); await p.waitForTimeout(2500); rap.ekran[ad] = { audit: await p.evaluate(AUDIT) }; await cek(ad); await p.setViewportSize({ width: W, height: H }); }
  }
  fs.writeFileSync(`${OUT}/${EVRE}_${race}.json`, JSON.stringify(rap, null, 1));
  console.log(JSON.stringify({ evre: EVRE, race, hz: rap.hazirlik, klan: rap.klan, ozet: rap.ozet && { ekran: rap.ozet.ekran, tr: rap.ozet.turkceMetin, kalan: rap.ozet.korunanDisiKalan.length }, dil3: rap.dil3?.ozet, err: err.length }));
  await b.close();
})().catch(e => { console.error('BETİK HATASI', e); process.exit(1); });
