// KAY yerel kip tarayıcı senaryoları (değişmemiş kod). Kullanım: PORT=18434 node t2_yerel.js <çıktı.json>
const { chromium } = require('playwright'); const fs = require('fs');
const out = process.argv[2] || 't2.json'; const PORT = process.env.PORT || 18434; const URL = `http://localhost:${PORT}/?gfx=low`;
const K = 'dd_local_world_v2'; const R = {}; const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const tk = async (pg, sel, ms = 8000) => { try { await pg.waitForSelector(sel, { timeout: ms }); await pg.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
const ac = async pg => { await pg.goto(URL); await pg.waitForTimeout(1500); await tk(pg, '.ld-go', 15000); await tk(pg, '.sv-go', 5000); await pg.waitForTimeout(2000); };
const olustur = async (pg, ad) => { await ac(pg); await pg.waitForSelector('[data-o="race"]', { timeout: 20000 }); await pg.fill('#olzname', ad); await tk(pg, '#olzgo'); await pg.waitForTimeout(3000);
  for (let i = 0; i < 3; i++) { await pg.evaluate(() => document.querySelector('.tskip, .p26o-x')?.click()); await pg.waitForTimeout(600); } };
const sec = pg => pg.evaluate(async () => { const A = await import('/js/api.js'); const a = A.accountInfo(); if (a?.chars?.[0]) { await A.act('char.select', { id: a.chars[0].id }); return true; } return false; });
const pots = pg => pg.evaluate(async () => (await import('/js/api.js')).S?.pots?.hp ?? null);
const kayitPots = (pg) => pg.evaluate(k => { try { const d = JSON.parse(localStorage.getItem(k)); return d.dump.players.map(x => x.state.pots.hp); } catch (e) { return 'okunamadı ' + e.message; } }, K);
const anahtarlar = pg => pg.evaluate(k => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const x = localStorage.key(i); if (x.startsWith(k)) o[x] = localStorage.getItem(x).length; } return o; }, K);
const yeni = async b => { const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 200))); return { ctx, p, err }; };
const kos = (ad) => !only || only.includes(ad);
(async () => {
  const b = await chromium.launch();
  // S1: işlemden hemen sonra sekme kapanırsa (250 ms erteleme) ilerleme kaybı
  if (kos('s1')) { const { ctx, p, err } = await yeni(b); await olustur(p, 'Kapanan'); await p.waitForTimeout(1500);
    const once = await pots(p); const kOnce = await kayitPots(p);
    await p.evaluate(async () => { const A = await import('/js/api.js'); await A.act('npc.pot', { k: 'hp', n: 5 }); });
    const ekranda = await pots(p); await p.close({ runBeforeUnload: true }); // yanıt göründükten hemen sonra kapat
    const p2 = await ctx.newPage(); await ac(p2); await sec(p2); await p2.waitForTimeout(800);
    R.s1 = { once, kayit_once: kOnce, ekranda_sonra: ekranda, yeniden_acinca: await pots(p2), kayit_sonra: await kayitPots(p2), err };
    R.s1.kayip = R.s1.yeniden_acinca !== ekranda; await ctx.close(); }
  // S2: ikinci sekme karakter seçme ekranında beklerken birinci sekme ilerler; ikinci sekme sonra seçerse ne olur
  if (kos('s2')) { const { ctx, p, err } = await yeni(b); await olustur(p, 'Ikisekme'); await p.waitForTimeout(1500);
    const p2 = await ctx.newPage(); const err2 = []; p2.on('pageerror', e => err2.push(e.message.slice(0, 200))); await ac(p2); // p2 açılışta kaydı okudu, seçmedi
    const a0 = await pots(p);
    for (let i = 0; i < 3; i++) await p.evaluate(async () => { const A = await import('/js/api.js'); await A.act('npc.pot', { k: 'hp', n: 10 }); });
    await p.waitForTimeout(1200); const a1 = await pots(p), kA = await kayitPots(p);
    await sec(p2); await p2.waitForTimeout(1500); // ikinci sekme şimdi devralır (açılıştaki eski dünyayla)
    const b1 = await pots(p2); const kB = await kayitPots(p2);
    const p3 = await ctx.newPage(); await ac(p3); await sec(p3); await p3.waitForTimeout(800);
    R.s2 = { sekme1_baslangic: a0, sekme1_sonra: a1, kayit_sekme1_sonrasi: kA, sekme2_secince_gordugu: b1, kayit_sekme2_devirden_sonra: kB, ucuncu_acilis: await pots(p3), err, err2 };
    R.s2.kayip = R.s2.ucuncu_acilis !== a1; await ctx.close(); }
  // S3: bozuk kayıtla her yeniden açılış yeni bir _bozuk_ kopyası mı yazıyor (kota birikimi)
  if (kos('s3')) { const { ctx, p, err } = await yeni(b); await olustur(p, 'Bozukcu'); await p.waitForTimeout(1500);
    const sag = await p.evaluate(k => localStorage.getItem(k), K); await p.evaluate(([k, v]) => localStorage.setItem(k, v), [K, sag.slice(0, sag.length - 10)]);
    const say = []; for (let i = 0; i < 4; i++) { await ac(p); await p.waitForTimeout(800); const a = await anahtarlar(p); say.push(Object.keys(a).filter(x => x.includes('_bozuk_')).length); }
    R.s3 = { tam_kayit_bayt: sag.length, acilis_basina_bozuk_kopya: say, son_anahtarlar: await anahtarlar(p), err }; await ctx.close(); }
  // S4: kota aşımı: K_WORLD yazımı QuotaExceededError → uyarı olayı, ilerleme ve yedek davranışı
  if (kos('s4')) { const { ctx, p, err } = await yeni(b); await olustur(p, 'Kotaci'); await p.waitForTimeout(1500);
    await p.evaluate(() => { window.__olay = 0; window.addEventListener('dd-kayit-yazilamadi', () => window.__olay++); const org = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k.startsWith('dd_local_world_v2') ) throw new DOMException('kota', 'QuotaExceededError'); return org.call(this, k, v); }; });
    const k0 = await kayitPots(p);
    for (let i = 0; i < 2; i++) { await p.evaluate(async () => { const A = await import('/js/api.js'); await A.act('npc.pot', { k: 'hp', n: 1 }); }); await p.waitForTimeout(500); }
    await p.waitForTimeout(800);
    const tost = await p.evaluate(() => document.body.innerText.match(/Kayıt yazılamadı[^\n]*/)?.[0] || null);
    R.s4 = { kayit_once: k0, ekranda: await pots(p), kayit_sonra: await kayitPots(p), olay_sayisi: await p.evaluate(() => window.__olay), uyari_metni: tost, err };
    await ctx.close(); }
  // S5: kayıt şekli geçerli ama oyuncu durumu bozuk (kuşanılı eşyanın tabanı artık yok) → açılış davranışı
  if (kos('s5')) { const { ctx, p, err } = await yeni(b); await olustur(p, 'Kusanan'); await p.waitForTimeout(1500);
    await p.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); const s = d.dump.players[0].state; s.items.push({ id: 9999, b: 'w:kaldirildi:0', g: 0, p: 1 }); s.heroes.h0.eq.wr = 9999; localStorage.setItem(k, JSON.stringify(d)); }, K);
    const ham = await p.evaluate(k => localStorage.getItem(k), K);
    await ac(p); let secHata = null; try { await sec(p); } catch (e) { secHata = e.message.slice(0, 200); }
    await p.waitForTimeout(1500);
    R.s5 = { secim_hatasi: secHata, S_var: await p.evaluate(async () => !!(await import('/js/api.js')).S), kart: !!(await p.$('#kayit-kurtar')), ekran_metni: (await p.evaluate(() => document.body.innerText)).slice(0, 300), kayit_degismedi: (await p.evaluate(k => localStorage.getItem(k), K)) === ham, err };
    await ctx.close(); }
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R, null, 1)); await b.close();
})().catch(e => { console.error(e); fs.writeFileSync(out, JSON.stringify({ ...R, hata: String(e.stack) }, null, 1)); process.exit(2); });
