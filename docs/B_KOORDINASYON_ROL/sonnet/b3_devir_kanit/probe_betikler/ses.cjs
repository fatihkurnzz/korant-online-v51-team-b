// Bağımsız ses probu: zafer/yenilgi ezgisi sonuç ekranından ERKEN çıkışta gerçekten durur mu? (doğal bitiş başarı sayılmaz)
const { chromium, fs, serve, boot } = require('./lib.cjs');
const ROOT = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const mode = process.argv[4] || 'win', race = process.argv[5] || 'sancak', W = +(process.argv[6] || 880), H = +(process.argv[7] || 406), exitAfterMs = +(process.argv[8] || 600), lang = process.argv[9] || 'tr';
(async () => {
  const { srv, port } = await serve(ROOT);
  const browser = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const { ctx, p, errs, dismiss } = await boot(browser, port, { race, W, H, lang });
  const out = { mode, race, W, H, lang, exitAfterMs, errs };
  const tap = async s => { console.error('tap',s); try { await tap0(s); } catch (e) { const m = await p.evaluate(() => ({ modal: document.querySelector('#modal')?.hidden === false ? document.querySelector('#modal').innerText.slice(0,300) : null, win: document.querySelector('#win:not([hidden])')?.innerText.slice(0,200) })); console.error('TAPFAIL', s, JSON.stringify(m)); await p.screenshot({ path: `${OUT}/fail.png` }); throw e; } };
  const tap0 = async s => { const l = p.locator(s + ':visible').first(); await l.waitFor({ state: 'visible', timeout: 30000 }); await l.tap({ timeout: 25000 }); await p.waitForTimeout(1200); };
  // kimliği sabitle: audio.js örneği oyunla aynı mı?
  await p.evaluate(() => {
    window.__S = { samples: [], t0: performance.now() };
    import('/js/audio.js').then(A => { window.__A = A; setInterval(() => { const s = A.audioState(); window.__S.samples.push({ t: Math.round(performance.now()), a: s.active.filter(n => /^bt\.(victory|defeat)$/.test(n)), all: s.active.length, res: !!document.querySelector('#modal:not([hidden]) .p25bres'), scene: window.DD_AUDIO?.scene?.() }); }, 40); });
  });
  try { await tap('[data-a="savas"]'); } catch { await dismiss(); await tap('[data-a="savas"]'); }
  await tap('#modal [data-a="svGo"]');
  await tap(`[data-a="stage"][data-id="${mode === 'win' ? '1-1' : '1-25'}"]`); if (await p.locator('[data-a="vsAuto"]:visible').first().getAttribute('aria-pressed') !== 'true') await tap('[data-a="vsAuto"]');
  out.autoOn = await p.locator('[data-a="vsAuto"]:visible').first().getAttribute('aria-pressed');
  await tap('[data-a="vsStart"]');
  const t0 = Date.now();
  await p.waitForSelector('#modal:not([hidden]) .p25bres', { timeout: 120000 });
  out.resultAfterMs = Date.now() - t0;
  out.resultClass = await p.evaluate(() => document.querySelector('#modal .p25bres')?.className);
  const tRes = await p.evaluate(() => Math.round(performance.now()));
  if (exitAfterMs > 0) await p.waitForTimeout(exitAfterMs);
  if (exitAfterMs > 300 || exitAfterMs < 0) await p.screenshot({ path: `${OUT}/${mode}_${race}_${W}x${H}_${lang}_exit${exitAfterMs}.png` });
  const hubSel = await p.evaluate(() => { const b = document.querySelector('#modal .p25bres .mbtns [data-a="hub"]'); return b ? 'hub' : (document.querySelector('#modal .p25bres .mbtns [data-a="next"]') ? 'next' : null); });
  out.exitBtn = hubSel;
  const tExit = await p.evaluate(() => Math.round(performance.now()));
  if (exitAfterMs >= 0) await tap0(`#modal .p25bres .mbtns [data-a="${hubSel}"]`);
  await p.waitForTimeout(5500);
  const S = await p.evaluate(() => window.__S.samples);
  const cueS = S.filter(s => s.a.length);
  const first = cueS[0], last = cueS[cueS.length - 1];
  out.cueFirstMs = first && first.t - tRes; out.exitBtnMs = tExit - tRes;
  out.cueLastActiveMsFromResult = last && last.t - tRes;
  out.cueStoppedMsAfterExitTap = last && last.t - tExit;
  out.sampleCount = S.length; out.cueSamples = cueS.length;
  out.cueActiveAtExitTap = S.some(s => s.t <= tExit && s.t >= tExit - 80 && s.a.length);
  fs.writeFileSync(`${OUT}/audio_${mode}_${race}_${W}x${H}_${lang}_exit${exitAfterMs}.json`, JSON.stringify({ out, timeline: S.filter((s, i) => i % 5 === 0 || s.a.length !== (S[i - 1] || {a:[]}).a.length) }, null, 1));
  console.log(JSON.stringify(out));
  await browser.close(); srv.close();
})().catch(e => { console.log('HATA', e.message); process.exit(1); });
