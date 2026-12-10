// Hedefli arayüz doğrulaması (toplu çekim DEĞİL): UI-01/02/03/04/06, TECH-05/06, I18N-01, Zafer Anıtı katman şüphesi.
// Paketli yayın (index.html), 880×406. Eylemler oyunun kendi data-a yönlendirmesiyle (geçici düğme + click) tetiklenir.
// node ui_hedefli.js <port> <çıktı dizini> <ırk>
const { chromium } = require('playwright'); const fs = require('fs');
const [, , PORT = '8790', DIR = '.', RACE = 'sancak'] = process.argv;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 1, hasTouch: true });
  const p = await ctx.newPage(); const err = [], ag = [], d404 = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  p.on('response', r => { if (r.status() >= 400) d404.push(r.status() + ' ' + r.url().replace(/^.*?:\d+\//, '')); });
  p.on('requestfinished', async r => { try { const s = await r.sizes(); ag.push({ u: r.url().replace(/^.*?:\d+\//, ''), b: s.responseBodySize, t: Date.now() }); } catch { } });
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const act = (a, data = {}) => ev(([a, data]) => { const x = document.createElement('button'); x.dataset.a = a; for (const [k, v] of Object.entries(data)) x.dataset[k] = v; x.style.cssText = 'position:fixed;left:-50px;top:-50px'; (document.getElementById('hud') || document.body).appendChild(x); x.click(); x.remove(); }, [a, data]);
  const temizle = async () => { for (let i = 0; i < 4; i++) { const v = await ev(() => { const m = document.getElementById('modal'); if (m && !m.hidden) { const t = (m.querySelector('h2,.mt,.ttl')?.textContent || m.innerText).trim().slice(0, 40); (m.querySelector('[data-a="closeModal"]') || m.querySelector('.x, .close, button[aria-label*="Kapat"]'))?.click(); return t; } const wn = document.getElementById('win'); if (wn && !wn.hidden) { const t = (wn.querySelector('h2,.wt')?.textContent || '').trim(); (wn.querySelector('[data-a="closeWin"]') || wn.querySelector('.x'))?.click(); return 'win:' + t; } return null; }); if (!v) break; (R.kapatilan ||= []).push(v); await w(700); } };
  const shot = async n => p.screenshot({ path: `${DIR}/${RACE}_${n}.png` });
  const R = { race: RACE, port: PORT };
  const t0 = Date.now(); await p.goto(`http://127.0.0.1:${PORT}/index.html`); await w(2500);
  // UI-03: açılış ekranında kullanılan görseller (güvercin/güneş/eski açılış)
  const gorseller = () => ev(() => { const s = new Set(); for (const el of document.querySelectorAll('*')) { const cs = getComputedStyle(el); for (const v of [cs.backgroundImage, el.src || '']) for (const m of String(v).matchAll(/url\("?([^")]+)"?\)|^(http[^ ]+)$/g)) { const u = (m[1] || m[2] || ''); if (u && !u.startsWith('data:')) s.add(u.replace(/^.*?:\d+\//, '')); } } return [...s]; });
  R.acilis_gorsel = await gorseller(); R.acilis_metin = await ev(() => document.body.innerText.slice(0, 300));
  await shot('01_acilis');
  await ev(() => document.querySelector('.ld-go')?.click()); await w(800); await ev(() => document.querySelector('.sv-go')?.click());
  await p.waitForSelector('[data-o="race"]', { timeout: 40000 }).catch(() => null); await w(1500);
  await ev(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), RACE); await w(800);
  // UI-04: rastgele ad zarı boyu; UI-03: oluşturma ekranı görselleri
  R.olzdice = await ev(() => { const e = document.querySelector('#olzdice'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; });
  R.olustur_gorsel = (await gorseller()).filter(u => /amblem|arma|crest|kus|gunes|guvercin|sun|dove|bayrak|ribbon/i.test(u));
  await shot('02_olustur');
  await p.fill('#olzname', 'Ui' + (RACE === 'ocak' ? 'Ork' : 'Ins') + 'x'); await ev(() => document.querySelector('#olzgo')?.click()); await w(2500);
  for (let i = 0; i < 30 && !(await ev(() => !!document.querySelector('#tkenter'))); i++) await w(500);
  await ev(() => document.querySelector('#tkenter')?.click()); await w(2500);
  await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await w(1500);
  await ev(() => document.querySelector('.tskip')?.click()); await w(1000);
  for (let i = 0; i < 4; i++) { await ev(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await w(1500); }
  await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  const tHub = Date.now(); await w(3000); R.hub_acilir_pencere = await ev(() => { const m = document.getElementById('modal'); return m && !m.hidden ? (m.querySelector('h2')?.textContent || m.innerText.slice(0, 60)) : null; }); if (R.hub_acilir_pencere) await shot('02b_hub_acilir'); await temizle();
  // TECH-06: HUD V2.1 / v11 paketleri indi mi, html sınıfları, giyinik bekleyicisi (savaş ön yüklemesi ne zaman başlıyor)
  await w(26000);
  R.hud_paket = { indirilen: ag.filter(x => /v51-hud(21|11)/.test(x.u)).map(x => ({ u: x.u, kb: Math.round(x.b / 1024), sn_hubdan: +((x.t - tHub) / 1000).toFixed(1) })), html_k11: await ev(() => document.documentElement.classList.contains('k11')), html_h21: await ev(() => document.documentElement.classList.contains('h21')), hub2d: await ev(() => document.documentElement.dataset.hub2d || null) };
  const sav = ag.filter(x => x.t > tHub && /vfx|b2d|savas-arka|yaratik|pk-savas|combat/i.test(x.u)); R.savas_onyukleme = { ilk_istek_sn_hubdan: sav.length ? +((Math.min(...sav.map(x => x.t)) - tHub) / 1000).toFixed(1) : null, n: sav.length, ornek: sav.slice(0, 5).map(x => x.u) };
  // TECH-05: profil penceresinde test araçları
  await temizle();
  await act('profile'); await w(1500); R.profil_test_araclari = await ev(() => /Test araçları|TEST ARAÇLARI/i.test(document.body.innerText)); await shot('03_profil');
  await act('closeWin'); await ev(() => document.querySelector('#win [data-a="closeWin"], #win .x')?.click()); await w(700);
  // UI-02: Menü → Başarımlar (menü kapanıyor mu, üstte ne var), boş simgeler, sunucu bilgisi, kesik düğmeler
  await temizle();
  await act('drawer'); await w(1200);
  R.menu = await ev(() => { const m = document.getElementById('modal'); const kart = [...m.querySelectorAll('button, [data-a]')].map(e => { const r = e.getBoundingClientRect(); const i = e.querySelector('i, svg, img, .ic'); const ir = i?.getBoundingClientRect(); const bg = i ? getComputedStyle(i).backgroundImage + getComputedStyle(i).maskImage : ''; return { t: e.innerText.trim().slice(0, 30), a: e.dataset.a, alt: Math.round(r.bottom), sag: Math.round(r.right), ikon: i ? (ir.width > 0 && ((i.tagName === 'svg' && i.innerHTML.length > 20) || (i.tagName === 'IMG' && i.complete && i.naturalWidth) || /url\(/.test(bg) || i.innerHTML.trim().length > 0)) : null }; }); return { acik: !m.hidden, sunucu_bilgisi: /Sunucu bilgileri/i.test(m.innerText), kesik: kart.filter(k => k.alt > innerHeight || k.sag > innerWidth).map(k => k.t), ikonsuz: kart.filter(k => k.ikon === false).map(k => k.t), kart: kart.length }; });
  await shot('04_menu');
  R.menu.tiklama = await ev(() => { const e = [...document.querySelectorAll('#modal [data-a]')].find(x => /Başarım/i.test(x.innerText)); if (!e) return 'başarım kartı yok'; e.click(); return e.dataset.a; }); await w(1500);
  R.menu.sonra = await ev(() => { const m = document.getElementById('modal'), wn = document.getElementById('win'); const top = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return { modal_acik: !m.hidden, win_acik: !wn.hidden, ortadaki: (top?.closest('#modal') ? 'modal' : top?.closest('#win') ? 'win' : top?.tagName) }; });
  await shot('05_menu_basarim');
  await ev(() => { document.querySelector('#modal [data-a="closeModal"]')?.click(); }); await w(500); await act('closeWin'); await w(800);
  // UI-01 / UI-06: VS ekranı 1-1
  await temizle();
  await act('stage', { id: '1-1' }); await w(2500);
  R.vs = await ev(() => { const q = s => document.querySelector(s); const rr = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]; };
    const oto = [...document.querySelectorAll('#win button, #modal button')].find(b => /^OTO|Oto/.test(b.textContent.trim())); const gnm = q('.gnm-serit'); const ust = (a, b2) => a && b2 && !(a[2] <= b2[0] || b2[2] <= a[0] || a[3] <= b2[1] || b2[3] <= a[1]);
    return { oto: rr(oto), ganimet: rr(gnm), cakisma: ust(rr(oto), rr(gnm)), uc_yildiz_metni: /3 yıldızla geçersen/i.test(document.body.innerText), guc: (document.body.innerText.match(/Güç\s*[\d.]+/g) || []).slice(0, 4), dusman_kart: (document.body.innerText.match(/Can\s*\d+\s*·\s*Saldırı\s*\d+/g) || []).slice(0, 3) }; });
  await shot('06_vs');
  await act('closeWin'); await w(800);
  // Zafer Anıtı iç mekânı açıkken başka pencere açma (Opus şüphesi)
  await temizle();
  await act('building', { id: 'monument' }); await w(2500); const z1 = await ev(() => ({ win: !document.getElementById('win').hidden, icm: !!document.querySelector('.icm, #icm, [data-icm]') }));
  await act('bag'); await w(1500);
  R.zafer_katman = { once: z1, sonra: await ev(() => { const top = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return { ortadaki: top?.closest('#win') ? 'win:' + (document.querySelector('#win h2, #win .wt')?.textContent || '') : top?.closest('.icm,#icm,[data-icm]') ? 'ic-mekan' : (top?.id || top?.className || top?.tagName), win_baslik: document.querySelector('#win h2, #win .wt')?.textContent || '' }; }) };
  await shot('07_zafer_sonra_canta');
  await act('closeWin'); await w(800);
  // I18N-01: EN'de HUD v11 dizeleri
  await ev(async () => { try { localStorage.setItem('dd_lang', 'en'); } catch { } }); await p.reload(); await w(4000);
  await ev(() => { document.querySelector('.ld-go')?.click(); }); await w(1200); await ev(() => document.querySelector('.sv-go')?.click()); await w(1500);
  for (let i = 0; i < 20 && !(await ev(() => !!document.querySelector('#tkenter'))); i++) await w(500);
  await ev(() => document.querySelector('#tkenter')?.click()); await w(6000);
  R.en_hud = await ev(() => { const t = document.body.innerText; const tr = ['Kısayollar', 'Sohbet kanalı', 'Arkadaşlar ve avantajlar', 'Haberler ve güncellemeler', 'Bölgeler ve hâkimiyet', 'Sohbeti aç', 'Çevrimiçi ödülleri', 'Yakut al', 'SAVAŞ'];
    const attr = [...document.querySelectorAll('[title],[aria-label]')].map(e => (e.getAttribute('title') || '') + '|' + (e.getAttribute('aria-label') || '')).join('\n');
    return { dil: document.documentElement.lang, metinde_tr: tr.filter(s => t.includes(s)), ozniteliklerde_tr: tr.filter(s => attr.includes(s)) }; });
  await shot('08_en_hub');
  R.err = err; R.d404 = [...new Set(d404)]; fs.writeFileSync(`${DIR}/ui_hedefli_${RACE}.json`, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1).slice(0, 5000)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
