// Bağımsız görsel/geometri probu: Çanta (P35-009/010) ve Büyük Örs (P35-019/020) canlı DOM ölçümü + ekran görüntüsü
const { chromium, fs, serve } = require('./lib.cjs');
const ROOT = process.argv[2], OUT = process.argv[3];
const [race, W, H, lang] = [process.argv[4], +process.argv[5], +process.argv[6], process.argv[7]];
fs.mkdirSync(OUT, { recursive: true });
const TR_LEAK = /[ğüşıöçĞÜŞİÖÇ]|\b(Saldırı|Savunma|Hız|Akçe|Eşya|Çanta|Örs|Kuşan|Parçala|Sat|Güçlendir|Başarı|Seviye|Yükselt|Bağlı|Pazara|Kritik)\b/;
(async () => {
  const { srv, port } = await serve(ROOT);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  const ctx=await browser.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const p=await ctx.newPage();
  const errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  const {fixture}=await import('./delta/dalga1-fikstur.mjs');
  const {ui}=await import('./delta/dalga1-akis.mjs');
  const {default:progress}=await import('./ilerleme.js');
  const {pathToFileURL}=require('node:url');
  const initial=await fixture(process.env.B3_SOURCE,race,'bag');
  const {MemoryStore}=await import(pathToFileURL(process.env.B3_SOURCE+'/shared/memstore.js'));
  const {addItem}=await import(pathToFileURL(process.env.B3_SOURCE+'/shared/util.js'));
  const item=initial.starting.items.find(i=>i.id===initial.itemId);
  item.b='w:dagger:3:1'; item.p=7; item.g=1; item.nt=false;
  initial.starting.akce=5051500; initial.starting.stones=[230,230,230];
  const bound=addItem(initial.starting,item.b,1,{p:7,nt:true});
  const store=new MemoryStore();
  await store.create('local',initial.starting);
  initial.save={v:2,dump:store.dump()};
  const tracker=progress.kur(p);
  await tracker.hazir;
  const trace={checks:[],steps:[]};
  await ui(p,tracker,trace,{language:lang}).enter('http://127.0.0.1:'+port,initial);
  const dismiss=async()=>{};
  const press=async selector => p.locator(selector).first().tap({timeout:12000});
  const out = { race, W, H, lang, errs, screens: {}, chromium:browser.version(), page:await p.evaluate(() => ({
    viewport:[innerWidth,innerHeight], faction:document.documentElement.dataset.faction,
    language:document.documentElement.lang, rot:document.documentElement.classList.contains('rot'),
    p35:document.documentElement.classList.contains('p35')
  })) };
  if (!out.page.p35 || out.page.faction!==race || out.page.language!==lang || out.page.viewport.join()!==[W,H].join()) {
    throw new Error('Beklenmeyen aday oturumu: '+JSON.stringify(out.page));
  }
  const geometry = require('./geometry.cjs');
  const measure = (sel, negative=false) => p.evaluate(geometry,{sel, lang, negative, leakPattern:TR_LEAK.source});
  // --- Çanta
  await press('button[data-a="bag"]:visible');
  const pick=id=>press('#win .ivbag [data-a="bagPick"][data-id="'+id+'"]');
  await pick(bound.id);
  await p.waitForTimeout(1200); await dismiss();
  out.screens.bound = await measure('#win:not([hidden]) .ivacts');
  await pick(initial.itemId);
  out.screens.canta = await measure('#win:not([hidden])', W === 412);
  // kaydırma: gerçek dokunma kaydırma (gövde)
  out.screens.cantaScroll = await p.evaluate(() => { const b = document.querySelector('#win .ivbody') || document.querySelector('#win .invbody') || document.querySelector('#win [class*=body]'); return b ? { cls: b.className, sh: b.scrollHeight, ch: b.clientHeight, oy: getComputedStyle(b).overflowY } : null; });
  // --- Örs
  await press('#win .ivbag [data-to="anvil"]');
  await p.locator('#win .ors-cost').waitFor({timeout:12000});
  await p.waitForTimeout(1500); await dismiss();
  await p.screenshot({ path: `${OUT}/ors_${race}_${W}x${H}_${lang}.png` });
  out.screens.ors = await measure('#win');
  fs.writeFileSync(`${OUT}/vis_${race}_${W}x${H}_${lang}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ race, W, H, lang, errs, canta: { small: out.screens.canta.smallTargets?.length, clip: out.screens.canta.clippedOutOfViewport?.length, tclip: out.screens.canta.textClipped?.length, leak: out.screens.canta.leak }, ors: { small: out.screens.ors.smallTargets?.length, clip: out.screens.ors.clippedOutOfViewport?.length, tclip: out.screens.ors.textClipped?.length, leak: out.screens.ors.leak } }));
  await browser.close(); srv.close();
})().catch(e => { console.log('HATA', e.message.slice(0, 300)); process.exit(1); });
