// P8 (18.12.2026) · Sunucu kipi turunun yerine geçen KORUMA testi (geçti sayılan bir sunucu testi DEĞİLDİR).
// 14.12.2026 kullanıcı kararıyla istemci yalnız yereldir (js/api-temel.js LOCAL=true); çevrimiçi istemci↔sunucu turu ERTELENDİ.
// Bu test kararın paketli üründe uygulandığını ve yanlışlıkla uzak kipe dönüşü yakalar:
//   LOCAL === true · giriş/şifre formu (#giris form) yok · açılış → karakter oluşturma → öğretici girişi boyunca hiçbir /api/ isteği yok
//   (savaş, 1-2 Otomatik ve Sefer boyunca aynı denetimi test/tarayici/neon_v3_03.js yapar)
//   · aynı kökten başka sunucuya (localhost dışı) istek yok · JS hatası yok.
// Kullanım: PORT=8765 node test/tarayici/yerel_koruma.js <çıktı.json>   (paketli index.html sunulmalı)
const { chromium } = require('playwright'); const fs = require('fs');
const [, , out = 'yerel_koruma.json'] = process.argv; const PORT = process.env.PORT || 8765;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true });
  const p = await ctx.newPage(); const err = [], api = [], dis = [];
  p.on('pageerror', e => err.push(String(e.message).slice(0, 200)));
  p.on('request', r => { const u = new URL(r.url()); if (u.protocol === 'data:' || u.protocol === 'blob:') return;
    if (u.pathname.startsWith('/api')) api.push(r.method() + ' ' + u.pathname); if (!/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) dis.push(u.host); });
  await p.addInitScript(() => { try { localStorage.setItem('dd_oto', '1'); } catch {} });
  await p.route(/pk-oyun-.*\.js/, async r => { const res = await r.fetch(); const t = (await res.text()).replace('LOCAL:()=>Ue', 'LOCAL:()=>!1'); await r.fulfill({ response: res, body: t }); }); await p.route('**/index.html', r => r.continue()); await p.goto(`http://localhost:${PORT}/`); await p.evaluate(() => fetch('/api/deneme').catch(() => 0));
  const ev = (f, a) => p.evaluate(f, a);
  const bekle = async (f, ms = 40000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(f)) return true; await p.waitForTimeout(300); } return false; };
  const R = { adim: {} };
  R.adim.acilis = await bekle(() => !!document.querySelector('.ld-go, .sv-go'));
  await ev(() => document.querySelector('.ld-go, .sv-go')?.click());
  R.adim.olustur = await bekle(() => !!document.querySelector('[data-o="race"]'));
  await ev(() => document.querySelector('[data-o="race"]')?.click()); await p.waitForTimeout(400);
  await p.fill('#olzname', 'Koruma'); await ev(() => document.querySelector('#olzgo')?.click());
  R.adim.giris = await bekle(() => !!document.querySelector('#tkenter, #hud'));
  await ev(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(1500);
  await ev(() => [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Geç')?.click());
  await p.waitForTimeout(6000);
  R.LOCAL = await ev(async () => (await import('./js/api.js')).LOCAL);
  R.girisFormu = await ev(() => !!document.querySelector('#giris form, #giris [data-m="register"], .gr-go'));
  R.api = api; R.dis = [...new Set(dis)]; R.err = err;
  const ihlal = [];
  if (R.LOCAL !== true) ihlal.push('LOCAL true değil: ' + R.LOCAL);
  if (R.girisFormu) ihlal.push('giriş/şifre formu görünür');
  if (api.length) ihlal.push('/api isteği: ' + api.slice(0, 5).join(', '));
  if (R.dis.length) ihlal.push('dış sunucu isteği: ' + R.dis.join(', '));
  for (const [k, v] of Object.entries(R.adim)) if (!v) ihlal.push('akış adımı olmadı: ' + k);
  if (err.length) ihlal.push('JS hatası: ' + err.join(' | '));
  R.ihlal = ihlal; R.sonuc = ihlal.length ? 'KALDI' : 'GECTI';
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(R.sonuc, ihlal.join('; '));
  await b.close(); process.exit(ihlal.length ? 1 : 0);
})().catch(e => { console.log('KALDI istisna', e.message); process.exit(2); });
