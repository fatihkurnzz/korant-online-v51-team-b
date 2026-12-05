import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve, join, basename } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, renameSync, existsSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { routeFor } from './routes.mjs';
import { createFixture } from './fixtures.mjs';
import { session,domIdentity } from './browser-flow.mjs';
import { measure } from './measure.mjs';
import { sha,treeHashes,publication,serve } from './transport.mjs';
import { attachAV } from './av.mjs';

const home=fileURLToPath(new URL('.',import.meta.url));
const inventory=JSON.parse(readFileSync(join(home,'kapsam.json'),'utf8'));
const options=parseArgs({options:{tree:{type:'string'},publication:{type:'string'},out:{type:'string'},
  browser:{type:'string'},case:{type:'string'},kind:{type:'string'},wave:{type:'string'},list:{type:'boolean'},
  pilot:{type:'boolean'},retry:{type:'boolean'},av:{type:'boolean'},'av-id':{type:'string'},'av-seconds':{type:'string'},fixture:{type:'string'},class:{type:'string'},stage:{type:'string'},help:{type:'boolean'}}}).values;
if (options.help) {
  console.log('node run.mjs --list | --tree ADAY --publication YAYIN --out KANIT --case REGEX [--wave 1|2|3] [--kind TIP] [--pilot] [--retry] [--av]');
  process.exit(0);
}
const avItem=options['av-id']&&inventory.av.find(row=>row.id===options['av-id']);
if (options['av-id']) assert(avItem,'Ses/animasyon kimliği bulunamadı');
const avMode=!!options.av||!!avItem;
const avSeconds=Number(options['av-seconds']??0);
assert(Number.isFinite(avSeconds)&&avSeconds>=0&&(!avSeconds||avMode),'--av-seconds için kayıt kipi gerekli');
const idOf=x=>x.history?.yerel_fis_id??[x.id,x.faction,x.size,x.language,x.state].join('/');
const selected=inventory.matrix.filter(x=>(!options.wave||String(x.wave)===options.wave) &&
  (!options.kind||x.kind===options.kind)&&(!options.case||new RegExp(options.case).test(idOf(x))));
assert(selected.length>0,'Seçilen bağlam bulunamadı');
for (const cell of selected) routeFor(cell);
if (options.list) {
  console.log(JSON.stringify(selected.map(cell=>({case:idOf(cell),...cell,route:routeFor(cell)})),null,2));
  process.exit(0);
}
assert(options.case&&options.tree&&options.publication&&options.out,'Aday, yayın, çıktı ve açık bağlam filtresi gerekli. --help');
const tree=resolve(options.tree);
const source=publication(tree,options.publication);
const srcRoot=join(tree,'oyun-son');
const out=resolve(options.out);
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const chromiumPath=options.browser||process.env.CHROMIUM||chromium.executablePath();
const browserDigest=sha(readFileSync(chromiumPath));
const code=treeHashes(home,p=>/\.(?:mjs|cjs|js)$/.test(p)||p==='kapsam.json');
const runtime={node:process.version,playwright:require('playwright/package.json').version,
  binary:browserDigest,platform:process.platform,arch:process.arch};
const mode=options.pilot?'PILOT':'ADAY_OLCUMU';
const aud=await serve(source);
const browser=await chromium.launch({executablePath:chromiumPath,args:['--no-sandbox','--enable-unsafe-swiftshader']});
runtime.chromium=browser.version();

async function fixtureFor(cell,route) {
  const preset=options.fixture || route.fixture || (['create','created','first-hub'].includes(route.opening)?'empty':
    route.opening==='forest'?'tutorial':cell.family==='Bagimsiz_Canta'||cell.family==='Buyuk_Ors'?'bag':'standard');
  return createFixture(srcRoot,cell.faction,preset,options.class);
}

async function openScreen(page,flow,cell,route,fixture) {
  let state;
  if (route.battle) state=await flow.battle(route,cell);
  else if (route.action) {
    const args=route.action==='pcard'?{id:fixture.socialId}:route.args??{};
    const trigger='#hud [data-a="'+route.action+'"]';
    const canUseTap=!Object.keys(args).length&&await flow.find(trigger).isVisible();
    if (canUseTap) await flow.tap(trigger);
    else await flow.act(route.action,args);
  }
  if ((cell.family==='Bagimsiz_Canta'||cell.family==='Buyuk_Ors')&&!route.battle&&fixture.itemId) {
    const selector=cell.family==='Bagimsiz_Canta'?'bagPick':'pickUp';
    await flow.tap('#win [data-a="'+selector+'"][data-id="'+fixture.itemId+'"]');
  }
  if (route.after==='reward-mail') await flow.tap('#win [data-a="mailOpen"][data-id="audit-reward"]');
  if (route.after==='skill') {
    await flow.wait('#win [data-a="skv"][data-id="tree"], #win [data-a="ytSel"]');
    if (await flow.find('#win [data-a="skv"][data-id="tree"]').isVisible())
      await flow.tap('#win [data-a="skv"][data-id="tree"]');
    const system=await flow.wait('#win [data-a="ytSel"], #win .node[data-a="skill"]');
    const action=await system.getAttribute('data-a');
    if (action==='ytSel') {
      const direct='#win .yt-base .yt-b.on[data-a="ytSel"], #win .yt-n.on[data-a="ytSel"]';
      await flow.tap(direct);
      await flow.wait('#win .yt-b.sel, #win .yt-n.sel');
      await flow.wait('#win .yt-n.lock');
    } else {
      await flow.tap('#win [data-a="skv"][data-id="tree"]');
      await flow.tap('#win .node:not(.lock)[data-a="skill"]');
      await flow.wait('#win .node.lock');
    }
  }
  if (route.after==='battle-entry') await flow.tap('#hud [data-a="savas"]');
  if (route.after==='stage2-locked') {
    await flow.tap('[data-a="stage"][data-id="1-2"].lock');
    state={save:await flow.readSave(),feedback:await page.locator('#toast').textContent().catch(()=>null)};
  }
  if (route.marker) {
    const marker=await flow.wait(route.marker);
    assert(await marker.isVisible());
  }
  await flow.wait(route.root);
  let identity;
  if (route.title!==undefined || route.args?.tab) {
    identity=await page.evaluate(async ()=>{
      const {cur}=await import('/js/ui-core.js');
      const cfg=cur();
      const markup=cfg?.title??'';
      const heading=document.querySelector('#modal:not([hidden]) h2')?.textContent??'';
      return {title:new DOMParser().parseFromString(String(markup),'text/html').body.textContent.trim(),tab:cfg?.tab,heading};
    });
    if (route.title) {
      const actual=[identity.title,identity.heading].filter(Boolean).join(' ');
      if (!actual.includes(route.title)&&!route.root.startsWith('#modal')) throw new Error('Yanlış pencere: '+actual);
    }
    if (route.args?.tab&&identity.tab!==route.args.tab) throw new Error('Yanlış sekme: '+identity.tab);
  }
  return {state,identity};
}

function verifyResume(target,key) {
  try {
    const saved=JSON.parse(readFileSync(join(target,'checkpoint.json'),'utf8'));
    if (saved.inputSha!==key||saved.status==='INCOMPLETE'||!saved.files['measurement.json']||!saved.files['screen.png']) return false;
    return Object.entries(saved.files).every(([file,h])=>!file.startsWith('/')&&!file.split('/').includes('..')&&
      existsSync(join(target,file))&&sha(readFileSync(join(target,file)))===h);
  } catch { return false; }
}

async function run(cell) {
  const route={...routeFor(cell)};
  if (options.stage) {
    assert(route.battle&&/^\d+-\d+$/.test(options.stage),'--stage, savaş rotası ve bölge-aşama kimliği ister');
    route.stage=options.stage;
  }
  const fixture=await fixtureFor(cell,route);
  const input={cell,route,mode,av:avMode,avItem,avSeconds,candidate:source.candidate,sourceTree:source.sourceTree,
    publication:source.manifest,fixture:sha(JSON.stringify(fixture)),runtime,code};
  const inputSha=sha(JSON.stringify(input));
  const parent=join(out,mode,idOf(cell).replaceAll('/','_'));
  const target=join(parent,inputSha);
  mkdirSync(parent,{recursive:true});
  const runs=readdirSync(parent).filter(name=>name===inputSha||name.startsWith(inputSha+'-retry-'));
  if (!options.retry&&runs.some(name=>verifyResume(join(parent,name),inputSha)))
    return {id:idOf(cell),status:'RESUME_VERIFIED',inputSha};
  const tmp=mkdtempSync(join(parent,'.attempt-'));
  const [width,height]=cell.size.split('x').map(Number);
  const settings={viewport:{width,height},deviceScaleFactor:cell.dpr,isMobile:true,hasTouch:true,
    locale:cell.language==='en'?'en-US':'tr-TR',serviceWorkers:'block'};
  const ctx=await browser.newContext(settings);
  const e={input,inputSha,checks:{},steps:[],errors:[],assets:{},blockedRequests:[]};
  let status='CAPTURED';
  await ctx.route('**/*',route=>{
    const url=new URL(route.request().url());
    if (url.origin===aud.origin || ['data:','blob:'].includes(url.protocol)) return route.continue();
    e.blockedRequests.push({url:url.origin+url.pathname,type:route.request().resourceType()});
    return route.abort();
  });
  const page=await ctx.newPage();
  const cdp=await ctx.newCDPSession(page);
  page.on('pageerror',error=>e.errors.push({type:'page',message:error.message}));
  page.on('response',r=>{
    const url=new URL(r.url());
    if (url.origin!==aud.origin) return;
    const path=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);
    e.assets[path]={status:r.status(),sha256:source.assets.get(path)??null};
    if (r.status()>=400&&path!=='/favicon.ico') e.errors.push({type:'http',path,status:r.status()});
  });
  await page.clock.setFixedTime(new Date(fixture.now));
  const av=await attachAV(page,cdp,tmp,avMode);
  try {
    const flow=session(page,e.steps,fixture);
    await flow.enter(aud.origin,cell,route);
    e.opened=await openScreen(page,flow,cell,route,fixture);
    e.identity=await page.evaluate(domIdentity);
    if (avSeconds) await page.waitForTimeout(avSeconds*1000);
    assert.equal(e.identity.viewport.join('x'),cell.size,'Viewport');
    if (!['server','loading'].includes(route.opening)) {
      if (e.identity.faction) assert.equal(e.identity.faction,cell.faction,'Halk');
      else assert(['create','created','roster'].includes(route.opening),'Halk kimliği eksik');
    }
    if (route.opening!=='loading') assert.equal(e.identity.language,cell.language,'Dil');
    if (route.place) assert(route.place.includes(e.identity.place),'Yanlış sahne: '+e.identity.place);
    const reserve=route.opening==='loading'||route.battle==='hud';
    await page.screenshot({path:join(tmp,'screen.png'),timeout:18000});
    e.measurement=await measure(page,cdp,route.root,cell.language,reserve);
    if (route.battle==='hud'&&!cell.history) {
      if (await flow.find('.bopen').isVisible()) await page.screenshot({path:join(tmp,'battle-opening.png')});
      try {
        await page.waitForFunction(()=>window.__b3BattleLayers.some(x=>x.banner.length),null,{timeout:8000});
        if (await flow.find('.banner').isVisible()) await page.screenshot({path:join(tmp,'battle-banner.png')});
      } catch { /* The timeline records a missing layer as an open check. */ }
      e.battleLayers=await page.evaluate(()=>window.__b3BattleLayers);
      e.measurement.checks.battleOpeningOverlap=e.battleLayers.some(x=>x.intro.length)&&
        e.battleLayers.some(x=>x.banner.length)&&e.battleLayers.every(x=>x.overlap===0);
    }
    // A safe post-capture action can demonstrate that the panel is interactive.
    const action=route.probe || ['#win header .x','.box > .x','[data-a="closeModal"]']
      .map(sel=>route.root.split(',')[0]+' '+sel.replace(/^#win /,'')).find(sel=>e.measurement.extra.targets.some(x=>x.a==='closeWin'||x.a==='closeModal')&&sel.includes('.x'));
    if (!reserve&&action&&await flow.find(action).isVisible()) {
      await flow.tap(action,{guard:route.root.startsWith('#modal')});
      if (route.probe) {
        e.afterTouch=await page.evaluate(domIdentity);
        await page.screenshot({path:join(tmp,'after-touch.png'),timeout:18000});
      } else {
        await flow.find(route.root).waitFor({state:'hidden',timeout:5000});
      }
    }
    e.checks={...e.measurement.checks,viewportRotation:cell.size!=='412x915'||e.identity.rot,
      effectiveActionsObserved:e.measurement.extra.targets.length>0||route.opening==='loading',
      realTouchAfterLaunch:e.steps.some(x=>x.type==='touch'&&!x.selector?.match(/^\.(sv|ld)-go|^#tkenter/)),
      trustedTouch:e.steps.some(x=>x.type==='touch'),observedLanguage:e.identity.language===cell.language,routeHasComparison:!route.comparison};
    const needsReview=Object.entries(e.checks).some(([name,ok])=>name==='languageNeedsReview'?ok:!ok);
    if (needsReview||e.errors.length) status='REVIEW';
  } catch (error) {
    e.exception=error.stack;
    status='INCOMPLETE';
    if (!existsSync(join(tmp,'screen.png'))) await page.screenshot({path:join(tmp,'screen.png'),timeout:8000}).catch(()=>{});
  } finally {
    try { e.av=await av.finish(); }
    catch(error) {e.av={error:error.message};if (status==='CAPTURED') status='REVIEW';}
    await ctx.close();
  }
  e.effectiveCaptureSha=sha(JSON.stringify({inputSha,assets:e.assets,battle:e.opened?.state?.active?.battle}));
  e.status=status;
  writeFileSync(join(tmp,'measurement.json'),JSON.stringify(e,null,2)+'\n');
  const files=treeHashes(tmp);
  writeFileSync(join(tmp,'checkpoint.json'),JSON.stringify({inputSha,mode,status,files},null,2)+'\n');
  // Atomic publish; keep earlier attempts intact even when retrying.
  try { renameSync(tmp,target); }
  catch(error) {
    if (!existsSync(target)) throw error;
    renameSync(tmp,join(parent,inputSha+'-retry-'+basename(tmp).slice('.attempt-'.length)));
  }
  return {id:idOf(cell),status,inputSha};
}

try {
  const rows=[];
  for (const cell of selected) {
    const row=await run(cell);
    rows.push(row);
    console.log(JSON.stringify(row));
  }
  mkdirSync(out,{recursive:true});
  const summary=join(out,'run-'+Date.now()+'-'+process.pid+'.json');
  writeFileSync(summary,JSON.stringify({mode,candidate:source.candidate,rows},null,2)+'\n');
  process.exitCode=rows.some(r=>r.status==='INCOMPLETE')?1:0;
} finally {
  await browser.close();
  await aud.close();
}
