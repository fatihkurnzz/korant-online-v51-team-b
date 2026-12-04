// Bağımsız ses probu: zafer/yenilgi ezgisi sonuç ekranından ERKEN çıkışta gerçekten durur mu? (doğal bitiş başarı sayılmaz)
const { chromium, fs, serve } = require('./lib.cjs');
const ROOT = process.argv[2], OUT = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const mode = process.argv[4] || 'win', race = process.argv[5] || 'sancak', W = +(process.argv[6] || 880), H = +(process.argv[7] || 406), exitAfterMs = +(process.argv[8] || 600), lang = process.argv[9] || 'tr';
(async () => {
  const { srv, port } = await serve(ROOT);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'});
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', error => errs.push(error.message));
  const {fixture} = await import('./delta/dalga1-fikstur.mjs');
  const {ui} = await import('./delta/dalga1-akis.mjs');
  const {default:progress} = await import('./ilerleme.js');
  const initial = await fixture(process.env.B3_SOURCE, race, mode);
  const tracker = progress.kur(p);
  await tracker.hazir;
  const entry = {checks:[],steps:[]};
  await ui(p,tracker,entry,{language:lang}).enter('http://127.0.0.1:'+port,initial);
  const save = () => p.evaluate(() => JSON.parse(localStorage.getItem('dd_local_world_v2')).dump.players[0].state);
  const before = await save();
  if (mode === 'loss' && (before.stages['1-24'] !== 1 || before.stages['1-25'] || before.lvl !== 1)) throw new Error('Yenilgi fikstürü uyuşmuyor');
  const dismiss = async () => {};
  const out = { mode, race, W, H, lang, exitAfterMs, errs, chromium:browser.version(),
    publication:require('node:crypto').createHash('sha256').update(fs.readFileSync(ROOT+'/PUBLICATION.sha256')).digest('hex') };
  const tap = async s => { console.error('tap',s); try { await tap0(s); } catch (e) { const m = await p.evaluate(() => ({ modal: document.querySelector('#modal')?.hidden === false ? document.querySelector('#modal').innerText.slice(0,300) : null, win: document.querySelector('#win:not([hidden])')?.innerText.slice(0,200) })); console.error('TAPFAIL', s, JSON.stringify(m)); await p.screenshot({ path: `${OUT}/fail.png` }); throw e; } };
  const tap0 = async s => { const l = p.locator(s + ':visible').first(); await l.waitFor({ state: 'visible', timeout: 30000 }); await l.tap({ timeout: 25000 }); await p.waitForTimeout(1200); };
  // kimliği sabitle: audio.js örneği oyunla aynı mı?
  await p.evaluate(async fileCheck => {
    window.__S = { samples: [], exitEvents: [], nodes: [] };
    document.addEventListener('click', ev => {
      const action = ev.target.closest('.p25bres .mbtns [data-a="hub"]');
      if (action) window.__S.exitEvents.push({t:performance.now(), trusted:ev.isTrusted,
        active:window.__A.js_audio$audioState().active.includes('bt.defeat')});
    },true);
    window.__A = await import(document.querySelector('script[src*="pk-giris-"]').src);
    if (fileCheck) {
      const file = await window.__A.js_audio$loadFile('audio/v51/muzik/s02_yenilgi');
      if (!file) throw new Error('Yenilgi ses tamponu yüklenemedi');
      const duration=file.duration;
      window.__S.preloadedSeconds=duration;
      const prototype=AudioBufferSourceNode.prototype;
      const start=prototype.start, stop=prototype.stop;
      const started=new WeakMap();
      prototype.start=function (...args) {
        const result=start.apply(this,args);
        if (!this.loop && Math.abs((this.buffer?.duration??0)-duration)<.0001) {
          const row={event:'start', t:performance.now(), context:this.context.currentTime, args,
            duration, rate:this.playbackRate.value};
          started.set(this,row);
          window.__S.nodes.push(row);
          this.addEventListener('ended',()=>{
            window.__S.nodes.push({event:'ended', t:performance.now(), context:this.context.currentTime});
          },{once:true});
        }
        return result;
      };
      prototype.stop=function (...args) {
        const result=stop.apply(this,args);
        if (started.has(this)) window.__S.nodes.push({event:'stop',t:performance.now(),context:this.context.currentTime,args});
        return result;
      };
    }
    setInterval(() => {
      const s=window.__A.js_audio$audioState();
      window.__S.samples.push({ t: Math.round(performance.now()), a: s.active.filter(n => /^bt\.(victory|defeat)$/.test(n)), all: s.active.length, res: !!document.querySelector('#modal:not([hidden]) .p25bres'), scene: window.DD_AUDIO?.scene?.() });
    },40);
  }, process.env.B3_FILE_CHECK==='1');
  try { await tap('[data-a="savas"]'); } catch { await dismiss(); await tap('[data-a="savas"]'); }
  await tap('#modal [data-a="svGo"]');
  const stage = mode==='loss'?'1-25':'1-1';
  const unlocked = p.locator(`[data-a="stage"][data-id="${stage}"]:not(.lock)`).first();
  await unlocked.waitFor({state:'attached',timeout:12000});
  await unlocked.evaluate(el=>el.click());
  if (await p.locator('[data-a="vsAuto"]:visible').first().getAttribute('aria-pressed') !== 'true') await tap('[data-a="vsAuto"]');
  out.autoOn = await p.locator('[data-a="vsAuto"]:visible').first().getAttribute('aria-pressed');
  await p.locator('[data-a="vsStart"]:visible').first().tap({timeout:8000});
  const t0 = Date.now();
  await p.waitForSelector('#modal:not([hidden]) .p25bres', { timeout: 120000 });
  out.resultAfterMs = Date.now() - t0;
  out.resultClass = await p.evaluate(() => document.querySelector('#modal .p25bres')?.className);
  const tRes = await p.evaluate(() => Math.round(performance.now()));
  if (exitAfterMs >= 0) await p.waitForTimeout(Math.max(430,exitAfterMs));
  if (exitAfterMs > 300 || exitAfterMs < 0) await p.screenshot({ path: `${OUT}/${mode}_${race}_${W}x${H}_${lang}_exit${exitAfterMs}.png` });
  const hubSel = await p.evaluate(() => { const b = document.querySelector('#modal .p25bres .mbtns [data-a="hub"]'); return b ? 'hub' : (document.querySelector('#modal .p25bres .mbtns [data-a="next"]') ? 'next' : null); });
  out.exitBtn = hubSel;
  if (exitAfterMs >= 0) {
    const point = await p.waitForFunction(sel => {
      const el=document.querySelector(sel);
      if (!el) return false;
      const r=el.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
      return el.contains(document.elementFromPoint(x,y)) ? {x,y} : false;
    }, `#modal .p25bres .mbtns [data-a="${hubSel}"]`,{timeout:4000}).then(h=>h.jsonValue());
    await p.touchscreen.tap(point.x,point.y);
  }
  if (process.env.B3_FILE_CHECK==='1' && exitAfterMs<0) {
    await p.waitForFunction(()=>window.__S.nodes.some(n=>n.event==='ended'),null,{timeout:40000});
  } else {
    await p.waitForTimeout(5500);
  }
  const {samples:S,exitEvents,nodes,preloadedSeconds} = await p.evaluate(() => window.__S);
  Object.assign(out,{nodes,preloadedSeconds});
  const tExit = exitEvents.find(ev=>ev.trusted)?.t ?? null;
  const after = await save();
  const reward = s => ({gold:s.akce,xp:s.xp,level:s.lvl,items:s.items.map(({id,b,n})=>({id,b,n})),
    stages:s.stages,lastStage:s.lastStage,battle:s.battle??null,wins:s.stats.wins,battles:s.stats.battles});
  out.terminal = {before:reward(before),after:reward(after)};
  if (!out.resultClass?.includes('yenilgi') || after.battle || after.lastStage!=='1-25' ||
    after.stats.battles!==before.stats.battles+1 || after.stats.wins!==before.stats.wins) {
    throw new Error('Kalıcı gerçek yenilgi gözlenmedi');
  }
  out.exitEvents = exitEvents;
  out.resultTime = tRes;
  const cueS = S.filter(s => s.a.length);
  const first = cueS[0], last = cueS[cueS.length - 1];
  out.cueFirstMs = first && first.t - tRes; out.exitBtnMs = tExit===null ? null : tExit - tRes;
  out.cueLastActiveMsFromResult = last && last.t - tRes;
  out.cueStoppedMsAfterExitTap = tExit===null ? null : S.find(s=>s.t>last?.t && !s.a.length)?.t-tExit;
  out.sampleCount = S.length; out.cueSamples = cueS.length;
  out.cueActiveAtExitTap = exitEvents.some(ev=>ev.trusted&&ev.active);
  fs.writeFileSync(`${OUT}/audio_${mode}_${race}_${W}x${H}_${lang}_exit${exitAfterMs}.json`, JSON.stringify({ out, timeline: S }, null, 1));
  console.log(JSON.stringify(out));
  await browser.close(); srv.close();
})().catch(e => { console.log('HATA', e.message); process.exit(1); });
