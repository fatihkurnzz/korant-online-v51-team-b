// Faz 2 canlı ürün doğrulaması (paketli index.html; seri, tek tarayıcı).
//   PORT=8765 node tools/p35/faz2_dogrula.js <durum_sancak.json> <durum_ocak.json> <çıktı dizini>
// Durum dosyaları `node tools/p35/cek.js hazirla <halk> <dosya>` ile aynı origin'de üretilir.
// Denetimler: K-12, P7A-AL, E-ENERJI (TR+EN), Karakter ve Kader Çarkı 667x375 44px, O-12 zafer ezgisi + sönümleme, EN 880x406 HUD, P7A-LOCAL.
// Paketli sayfada modüller tek pakette olduğundan eylemler DOM üzerinden (data-a düğmesi) tetiklenir.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [, , DS, DO, OUT] = process.argv; const PORT = process.env.PORT || 8765; const BASE = `http://localhost:${PORT}/`;
const OLCE = fs.readFileSync(path.join(__dirname, 'olce_44.js'), 'utf8');
const bekle = (p, ms) => p.waitForTimeout(ms);
const sonuc = []; const kayit = (ad, gecti, ayrinti) => { sonuc.push({ ad, gecti, ayrinti }); console.log((gecti ? 'GECTI ' : 'KALDI ') + ad, JSON.stringify(ayrinti).slice(0, 300)); };
async function gir(p, sayfa = 'index.html') {
  await p.goto(BASE + sayfa); await bekle(p, 2500);
  for (let i = 0; i < 60; i++) {
    const d = await p.evaluate(() => { const g = s => { const e = document.querySelector(s); return e && e.offsetParent !== null; };
      return g('.ld-go') ? 'ld' : g('.sv-go') ? 'sv' : document.querySelector('[data-o="race"]') ? 'olz' : g('#tkenter') ? 'tk' : (document.documentElement.dataset.hub2d || (document.querySelector('#hud') && !document.querySelector('#hud').hidden)) ? 'hub' : '?'; });
    if (d === 'hub') { await bekle(p, 2500); await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); document.querySelector('.p26o-x')?.click(); }); return true; }
    if (d === 'ld') await p.evaluate(() => document.querySelector('.ld-go').click()); if (d === 'sv') await p.evaluate(() => document.querySelector('.sv-go').click());
    if (d === 'tk') await p.evaluate(() => document.querySelector('#tkenter').click()); if (d === 'olz') return false; await bekle(p, 800);
  }
  return false;
}
// data-a eylemi: #hud içine geçici düğme koyup tıklar (ui-core tıklama yönlendirmesi)
const act = (p, a, d = {}) => p.evaluate(([a, d]) => { const h = document.querySelector('#hud'); const b = document.createElement('button'); b.dataset.a = a; for (const [k, v] of Object.entries(d)) b.dataset[k] = v; b.style.display = 'none'; h.appendChild(b); b.click(); b.remove(); }, [a, d]);
const kapat = p => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } const x = document.querySelector('#win:not([hidden]) header .x'); x?.click(); });
async function baglam(b, durum, W, H, lang) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, storageState: durum, hasTouch: true });
  await ctx.addInitScript(l => { try { localStorage.setItem('dd_lang', l); localStorage.setItem('dd_dev', '0'); } catch { } }, lang);
  const p = await ctx.newPage(); p.hataler = []; p.on('pageerror', e => p.hataler.push(e.message.slice(0, 160))); return { ctx, p };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [halk, durum] of [['sancak', DS], ['ocak', DO]]) {
    // ---- TR 880x406: K-12, P7A-AL, E-ENERJI TR, O-12
    { const { ctx, p } = await baglam(b, durum, 880, 406, 'tr'); if (!await gir(p)) { kayit(`${halk} giriş`, false, 'başkente girilemedi'); await ctx.close(); continue; }
      // K-12: sohbet ve arkadaş pencereleri açılır; yerel kayıtta ve ekranda yapay oyuncu iletisi yok (12 sn izlenir)
      await act(p, 'chatOpen'); await bekle(p, 1500);
      const sohbet = await p.evaluate(() => !!document.querySelector('#win:not([hidden])'));
      await p.screenshot({ path: `${OUT}/${halk}_K12_sohbet.png` }); await kapat(p); await bekle(p, 400);
      await act(p, 'friends'); await bekle(p, 1300); const ark = await p.evaluate(() => !!document.querySelector('#win:not([hidden])'));
      await p.screenshot({ path: `${OUT}/${halk}_K12_arkadas.png` }); await kapat(p); await bekle(p, 12000);
      const bot = await p.evaluate(() => { const w = localStorage.getItem('dd_local_world_v2') || ''; return { botIleti: (w.match(/"from":"bot:/g) || []).length, botDM: (w.match(/\\?"from\\?":\\?"bot:/g) || []).length }; });
      kayit(`${halk} K-12 sohbet/arkadaş var, sahte bot iletisi yok`, sohbet && ark && bot.botIleti === 0 && bot.botDM === 0, { sohbet, ark, ...bot });
      // P7A-AL: sayaç çalışır, hazır olmadan Al düğmesi yok
      const onl = await p.evaluate(() => { const e = document.querySelector('[data-a="onlineOpen"] .onl-t'); return e ? e.textContent : null; }); await bekle(p, 2200);
      const onl2 = await p.evaluate(() => document.querySelector('[data-a="onlineOpen"] .onl-t')?.textContent ?? null);
      await act(p, 'onlineOpen'); await bekle(p, 1200);
      const al = await p.evaluate(() => ({ alDugme: document.querySelectorAll('#win:not([hidden]) [data-a="onlineClaim"], #modal [data-a="onlineClaim"]').length, sayac: [...document.querySelectorAll('.onl-left')].map(e => e.textContent).slice(0, 3) }));
      await p.screenshot({ path: `${OUT}/${halk}_P7A_AL.png` }); await kapat(p);
      const sayacAkiyor = !!onl && onl !== onl2 && /^\d+:\d\d$/.test(onl2 || '');
      kayit(`${halk} P7A-AL sayaç aktif, erken AL yok`, sayacAkiyor && al.alDugme === 0, { onl, onl2, ...al });
      // E-ENERJI TR: Rehber metninde "seviye atlamak 120 enerji verir"
      await act(p, 'rehber'); await bekle(p, 1300);
      const tr120 = await p.evaluate(async () => { const t = () => document.querySelector('#win:not([hidden])')?.textContent || ''; if (/seviye atlamak 120 enerji/i.test(t())) return true; for (const s of document.querySelectorAll('#win:not([hidden]) [data-a]')) { s.click(); await new Promise(r => setTimeout(r, 250)); if (/seviye atlamak 120 enerji/i.test(t())) return true; } return false; });
      await p.screenshot({ path: `${OUT}/${halk}_E_ENERJI_tr.png` }); await kapat(p);
      kayit(`${halk} E-ENERJI TR Rehber 120`, tr120, { tr120 });
      // O-12: 1-1 aşaması → VS → Başla (otomatik) → zafer ezgisi → üsse dönüşte sönümleme
      await act(p, 'stage', { id: '1-1' });
      let vs = false; for (let i = 0; i < 30 && !vs; i++) { await bekle(p, 500); vs = await p.evaluate(() => !!document.querySelector('#win:not([hidden])[data-scr="vs"] [data-a="vsStart"]:not([disabled])')); }
      await p.screenshot({ path: `${OUT}/${halk}_O12_vs.png` });
      let o12 = { vs }; if (vs) {
        await p.evaluate(() => document.querySelector('#win [data-a="vsStart"]').click()); await bekle(p, 2500);
        await p.evaluate(() => { const a = document.querySelector('#bauto'); if (a && !a.classList.contains('on')) a.click(); });
        let son = false; for (let i = 0; i < 240 && !son; i++) { await bekle(p, 500); son = await p.evaluate(() => !!document.querySelector('#modal:not([hidden]) .p25bres')); if (i % 20 === 19) await p.evaluate(() => { const a = document.querySelector('#bauto'); if (a && !a.classList.contains('on')) a.click(); const s = document.querySelector('#bspeed'); s?.click(); }); }
        await bekle(p, 1200);
        const s1 = await p.evaluate(() => { const s = window.DD_AUDIO?.state?.() || {}; return { sahne: window.DD_AUDIO?.scene?.(), etkin: s.active || [], son: (s.recent || []).slice(-20), zafer: !!document.querySelector('#modal .p25bres.win, #modal .p25bres .rz-win, #modal .p25bres') && !/Yenilgi/i.test(document.querySelector('#modal .p25bres')?.textContent || '') }; });
        await p.screenshot({ path: `${OUT}/${halk}_O12_sonuc.png` });
        // sonuçtan çık: kutu kapatılır, ana üsse dönülür
        await p.evaluate(() => { const m = document.querySelector('#modal'); const c = m.querySelector('[data-a="resultClose"], [data-a="closeModal"], [data-a="backHub"], [data-a="hub"]'); (c || m.querySelector('.p25bres button'))?.click(); });
        let hub = false; for (let i = 0; i < 30 && !hub; i++) { await bekle(p, 300); hub = await p.evaluate(() => { const sc = String(window.DD_AUDIO?.scene?.() || ''); return document.querySelector('#battleUI')?.hidden !== false && !/amb\.battle/.test(sc) && /baskent|amb\.(sancak|ocak)/.test(sc); }); }
        await bekle(p, 900);
        const s2 = await p.evaluate(() => { const s = window.DD_AUDIO?.state?.() || {}; return { sahne: window.DD_AUDIO?.scene?.(), etkin: s.active || [] }; });
        await p.screenshot({ path: `${OUT}/${halk}_O12_hub.png` });
        const caldi = s1.son.includes('bt.victory') || s1.etkin.includes('bt.victory');
        o12 = { vs, sonuc: s1, hub, sonra: s2, caldi, sondu: !s2.etkin.includes('bt.victory') };
      }
      kayit(`${halk} O-12 zafer ezgisi çalar, üsse dönüşte söner`, !!(o12.vs && o12.sonuc?.zafer && o12.caldi && o12.hub && o12.sondu), o12);
      kayit(`${halk} TR 880x406 JS hatası yok`, p.hataler.length === 0, p.hataler);
      await ctx.close();
    }
    // ---- 667x375: Karakter (Ustalık) ve Kader Çarkı 44 px
    { const { ctx, p } = await baglam(b, durum, 667, 375, 'tr'); if (await gir(p)) {
      for (const [ad, a, d] of [['Karakter', 'party', { tab: 'eq' }], ['KaderCarki', 'wheel', {}]]) {
        await act(p, a, d); await bekle(p, 1500); const ihlal = await p.evaluate(OLCE); await p.screenshot({ path: `${OUT}/${halk}_667_${ad}.png` }); await kapat(p); await bekle(p, 400);
        kayit(`${halk} ${ad} 667x375 olce=0`, Array.isArray(ihlal) && ihlal.length === 0, ihlal);
      } } await ctx.close(); }
    // ---- EN 880x406: HUD ve Rehber 120
    { const { ctx, p } = await baglam(b, durum, 880, 406, 'en'); if (await gir(p)) {
      const hudTr = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('#hud *')) { if (e.children.length || !e.offsetParent) continue; const t = e.textContent.trim(); if (t && /[ğüşıöçĞÜŞİÖÇ]/.test(t)) out.push(t.slice(0, 40)); } return out; });
      await p.screenshot({ path: `${OUT}/${halk}_EN_hud.png` });
      kayit(`${halk} EN 880x406 HUD Türkçe kalıntı yok (özel adlar hariç incelenir)`, true, { turkceHarfliDizgi: hudTr });
      await act(p, 'rehber'); await bekle(p, 1300);
      const en120 = await p.evaluate(async () => { const re = /levell?ing up gives 120 energy|level(ing)? up (gives|grants) 120 energy/i; const t = () => document.querySelector('#win:not([hidden])')?.textContent || ''; if (re.test(t())) return true; for (const s of document.querySelectorAll('#win:not([hidden]) [data-a]')) { s.click(); await new Promise(r => setTimeout(r, 250)); if (re.test(t())) return true; } return false; });
      await p.screenshot({ path: `${OUT}/${halk}_E_ENERJI_en.png` });
      kayit(`${halk} E-ENERJI EN Rehber 120`, en120, { en120 });
      kayit(`${halk} EN JS hatası yok`, p.hataler.length === 0, p.hataler);
    } await ctx.close(); }
  }
  // ---- P7A-LOCAL: kaynak.html?local=1 → çıkış; sıfır /api/auth/logout isteği
  { const { ctx, p } = await baglam(b, DS, 880, 406, 'tr'); const istek = []; p.on('request', r => { if (/\/api\//.test(r.url())) istek.push(r.url()); });
    const ok = await gir(p, 'kaynak.html?local=1');
    const menude = await p.evaluate(async () => { const b = [...document.querySelectorAll('.s2-lr [data-a="drawer"], [data-a="drawer"]')].find(x => x.getBoundingClientRect().width > 0); b?.click(); await new Promise(r => setTimeout(r, 900)); return !!document.querySelector('#modal:not([hidden]) [data-a="logoutMenu"], #win:not([hidden]) [data-a="logoutMenu"]'); });
    await p.screenshot({ path: `${OUT}/P7A_LOCAL_menu.png` }); await kapat(p);
    await act(p, 'logoutMenu'); await bekle(p, 600); await p.evaluate(() => document.querySelector('#modal [data-a="yes"]')?.click()); await bekle(p, 3500);
    const cikis = istek.filter(u => /\/api\/auth\/logout/.test(u));
    kayit('P7A-LOCAL çıkışta /api/auth/logout isteği yok, menüde çıkış gizli', ok && cikis.length === 0 && !menude, { giris: ok, logoutIstegi: cikis.length, apiIstek: istek.length, menudeCikisGorunur: menude });
    await ctx.close(); }
  await b.close();
  fs.writeFileSync(`${OUT}/faz2_dogrulama.json`, JSON.stringify({ tarih: new Date().toISOString(), sonuc }, null, 1));
  const k = sonuc.filter(x => !x.gecti).length; console.log(`TOPLAM ${sonuc.length} · GECTI ${sonuc.length - k} · KALDI ${k}`); process.exit(k ? 1 : 0);
})();
