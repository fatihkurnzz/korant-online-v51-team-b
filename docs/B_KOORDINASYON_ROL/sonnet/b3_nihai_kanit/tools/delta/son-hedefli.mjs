import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fixture } from './dalga1-fikstur.mjs';
import { ui } from './dalga1-akis.mjs';
import progress from '../ilerleme.js';

const [tree, publicDir, origin, out, filter = ''] = process.argv.slice(2);
const root = join(resolve(tree), 'oyun-son');
const candidate = '3092e1cbd12829c1bcfb8f3c4077fbc9c635b2ea';
const sha = data => createHash('sha256').update(data).digest('hex');
assert.equal(execFileSync('git', ['-C', tree, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), candidate);
execFileSync('sha256sum', ['--quiet', '-c', 'PUBLICATION.sha256'], { cwd: publicDir });
const publication = sha(readFileSync(join(publicDir, 'PUBLICATION.sha256')));
const entry = '/'+readFileSync(join(publicDir, 'index.html'),'utf8').match(/js\/pk-giris-[a-f0-9]+\.js/)[0];
const code = Object.fromEntries(['son-hedefli.mjs', 'dalga1-fikstur.mjs', 'dalga1-akis.mjs',
  'dalga1-olcum.mjs', '../ilerleme.js'].map(path => [path, sha(readFileSync(new URL(path, import.meta.url)))]));
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined,
  headless: true, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const metadata = { candidate, publication, code, node: process.version,
  chromium: browser.version(), playwright: require('playwright/package.json').version,
  command: process.argv.slice(1), mode: 'Chromium CDP touch emulation, DPR 1' };
const screens = { notice: ['P35-009','P35-010'], bag: ['P35-009','P35-010'],
  anvil: ['P35-019','P35-020'], loss: ['P35-089','P35-090'], win: ['P35-089','P35-090'],
  query: ['P35-009','P35-010'], storage: ['P35-009','P35-010'] };
const sizes = [[667,375],[880,406],[412,915]];
const factionList = ['sancak','ocak'];
const cases = [];
for (const faction of factionList) for (const viewport of sizes) {
  for (const language of ['tr','en']) cases.push({ mode:'notice', faction, viewport, language });
  cases.push({ mode:'anvil', faction, viewport, language:'en' });
  for (const language of ['tr','en']) for (const mode of ['win','loss'])
    cases.push({mode,faction,viewport,language});
  if (viewport[0] === 667) {
    for (const language of ['tr','en']) for (const mode of ['bag']) cases.push({ mode, faction, viewport, language });
    for (const mode of ['query','storage']) cases.push({ mode, faction, viewport, language:mode==='query'?'tr':'en' });
  }
}
const audit = cases.filter(it => !filter || new RegExp(filter).test([it.mode,it.faction,it.viewport.join('x'),it.language].join('/')));
assert(audit.length > 0);

function geometry(selectors) {
  return selectors.map(selector => Array.from(document.querySelectorAll(selector), el => {
    const rect = el.getBoundingClientRect().toJSON();
    const style = getComputedStyle(el);
    const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const lines = [];
    for (let node; (node=nodes.nextNode());) {
      if (!node.textContent.trim()) continue;
      const range=document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) lines.push(r.toJSON());
    }
    const bounds={left:0,top:0,right:innerWidth,bottom:innerHeight};
    for (let p=el.parentElement;p;p=p.parentElement) {
      const s=getComputedStyle(p), r=p.getBoundingClientRect();
      if (['auto','hidden','clip','scroll'].includes(s.overflowX)) {
        bounds.left=Math.max(bounds.left,r.left); bounds.right=Math.min(bounds.right,r.right);
      }
      if (['auto','hidden','clip','scroll'].includes(s.overflowY)) {
        bounds.top=Math.max(bounds.top,r.top); bounds.bottom=Math.min(bounds.bottom,r.bottom);
      }
    }
    const hit=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
    const clipped=lines.filter(r=>r.left<bounds.left-.75 || r.top<bounds.top-.75 || r.right>bounds.right+.75 || r.bottom>bounds.bottom+.75);
    return {selector,text:el.innerText.trim(),rect,bounds,lines,clipped,hit:el.contains(hit),
      hitTarget:hit?.outerHTML.slice(0,180), visible:el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
        rect.width>0&&rect.height>0&&Math.min(rect.right,bounds.right)>Math.max(rect.left,bounds.left)&&Math.min(rect.bottom,bounds.bottom)>Math.max(rect.top,bounds.top),
      scroll:[el.scrollTop,el.scrollHeight,el.clientHeight,el.scrollWidth,el.clientWidth],
      opacity:Number(style.opacity),overflow:[style.overflowX,style.overflowY],disabled:!!el.disabled};
  }));
}
function area(a,b,clipped=true) {
  if(!a?.visible||!b?.visible)return null;
  const ar=a.rect, br=b.rect;
  const ab=clipped?(a.bounds||ar):ar, bb=clipped?(b.bounds||br):br;
  return Math.max(0,Math.min(ar.right,br.right,ab.right,bb.right)-Math.max(ar.left,br.left,ab.left,bb.left))*
    Math.max(0,Math.min(ar.bottom,br.bottom,ab.bottom,bb.bottom)-Math.max(ar.top,br.top,ab.top,bb.top));
}
const usable = a => a?.visible && a.hit && Math.min(a.rect.width,a.rect.height)>=44-.05;
const hasText = a => a?.visible && a.text && a.lines.length && !a.clipped.length;
const bag = '#win:not([hidden]) .ivbag';
const result = '#modal:not([hidden]) .p25bres';
const save = page => page.evaluate(() => JSON.parse(localStorage.getItem('dd_local_world_v2')).dump.players[0].state);
const select = (name) => '[data-a="' + name + '"]';

async function run(it) {
  const {mode,faction,viewport,language} = it;
  const identity={...it,screen:screens[mode][factionList.indexOf(faction)]};
  const id=[mode,faction,viewport.join('x'),language].join('-');
  const dir=join(out,id);
  mkdirSync(dir,{recursive:true});
  const ctx=await browser.newContext({viewport:{width:viewport[0],height:viewport[1]},hasTouch:true,isMobile:true,
    locale:language==='en'?'en-US':'tr-TR',deviceScaleFactor:1, serviceWorkers:'block'});
  const page=await ctx.newPage();
  const e={identity,metadata,checks:[],steps:[],dom:{},assets:{},errors:[],media:[],started:new Date().toISOString()};
  const check=(name,ok,actual)=>e.checks.push({name,ok:!!ok,actual});
  const shot=(name)=>page.screenshot({path:join(dir,name+'.png'),timeout:10000});
  const measure=async (name,sel)=>{
    const rows=await page.evaluate(geometry,sel);
    e.dom[name]=rows;
    return rows;
  };
  page.on('pageerror',err=>e.errors.push({js:err.message}));
  page.on('requestfailed',req=>{if(req.failure()?.errorText!=='net::ERR_ABORTED')e.errors.push({http:req.url(),error:req.failure()?.errorText});});
  page.on('response',res=>{
    const path=new URL(res.url()).pathname;
    if(res.status()>=400)e.errors.push({path,status:res.status()});
    if(res.ok()) e.assets[path]=res.status();
  });
  const cdp=await ctx.newCDPSession(page);
  cdp.on('Media.playerEventsAdded',({playerId,events})=>{
    for(const ev of events) { try { e.media.push({playerId,...JSON.parse(ev.value)}); } catch {} }
  });
  await cdp.send('Media.enable');
  const loc=s=>page.locator(s).first();
  const tap=async s=>{
    const target=loc(s);
    const b=await target.boundingBox({timeout:8000});
    assert(b?.width && b.height,s+' visible box');
    await target.tap({timeout:8000});
    e.steps.push({action:'touch tap',selector:s,rect:b});
  };
  const fastTap=async selector=>{
    const handle=await page.waitForFunction(s=>{
      for(const el of document.querySelectorAll(s)){
        if(el.disabled||!el.checkVisibility({visibilityProperty:true}))continue;
        const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        if (el.contains(document.elementFromPoint(x,y))) return {x,y,at:performance.now()};
      }
      return false;
    },selector,{timeout:8000});
    const point=await handle.jsonValue();
    await page.touchscreen.tap(point.x,point.y);
    e.steps.push({action:'touchscreen coordinates',selector,...point});
  };
  const wait=s=>loc(s).waitFor({state:'visible',timeout:15000});
  const showBag=async id=>{
    await tap('button[data-a="bag"]:visible');
    await wait(bag);
    if (id) await tap(bag+' [data-a="bagPick"][data-id="'+id+'"]');
  };
  const played=(name)=>e.media.some(m=>m.event==='kPlay' && e.media.some(a=>a.event==='kLoad' && a.playerId===m.playerId && name.test(a.url||'')));
  const phrase=()=>page.evaluate(async path=>{
    const audio=await import(path);
    const {ctx,state,active,recent,time}=audio.js_audio$audioState();
    return {ctx,state,active,recent,time,scene:window.DD_AUDIO?.scene()};
  },entry);
  const fight=async (win,early=null)=>{
    const stage=win?'1-1':'1-25';
    await fastTap(select('savas'));
    await wait('#modal '+select('svGo'));
    await page.waitForTimeout(450);
    await fastTap('#modal '+select('svGo'));
    await wait(select('stage')+'[data-id="'+stage+'"]:not(.lock):visible');
    await loc(select('stage')+'[data-id="'+stage+'"]:not(.lock)').evaluate(el=>el.click());
    e.steps.push({action:'existing stage UI action',stage});
    const before=await save(page);
    await page.evaluate(() => {
      window.auditBattleProgress=[];
      const ui=document.querySelector('#battleUI');
      let last='';
      window.auditBattleTimer=setInterval(()=>{
        if (!ui?.checkVisibility()) return;
        const frame={wave:document.querySelector('#bwave')?.textContent,
          log:document.querySelector('#blog')?.innerText,
          hp:[...document.querySelectorAll('#battleUI .hp-bar')].map(x=>x.style.width)};
        const key=JSON.stringify(frame);
        if (key!==last) window.auditBattleProgress.push({t:performance.now(),...frame});
        last=key;
      },100);
    });
    const earlyAction=early?.().then(()=>null,error=>error);
    await wait(select('vsStart')+':visible');
    await page.waitForTimeout(450);
    await fastTap(select('vsStart'));
    const progressResult=await progress.bekle({ad:stage,aralikMs:120,kosul:()=>loc(result).isVisible(),
      sinyaller:{kare:{oku:tracker.kare,esikSn:30},savas:{oku:()=>page.evaluate(()=>[document.querySelector('#btitle')?.textContent,document.querySelector('#bwave')?.textContent,document.querySelector('#blog')?.innerText,document.querySelector('#bwho')?.innerText,...[...document.querySelectorAll('#battleUI .hp-bar, #battleUI [style*=width]')].map(e=>e.style.width)].join('|')),esikSn:60}}});
    assert(progressResult.tamam,progressResult.hukum);
    const resultClass=await loc(result).getAttribute('class');
    e.battleProgress=await page.evaluate(()=>{clearInterval(window.auditBattleTimer);return window.auditBattleProgress;});
    await page.waitForFunction(()=>{try{return JSON.parse(localStorage.getItem('dd_local_world_v2')).dump.players[0].state.battle==null;}catch{return false;}},{timeout:3000}).catch(()=>{}); const after=await save(page);
    const reward = state => ({gold:state.akce, xp:state.xp, level:state.lvl,
      items:state.items.map(({id,b,q,n})=>({id,b,q,n}))});
    const beforeReward = reward(before), afterReward = reward(after);
    const earned = afterReward.items.filter(i=>!beforeReward.items.some(j=>j.id===i.id));
    check('terminal-stage-and-reward', after.battle==null && after.lastStage===stage &&
      (win ? after.akce>before.akce && (after.lvl>before.lvl || after.xp>before.xp) :
        after.akce>=before.akce && after.xp===before.xp && earned.length===0),
      {stage,before:beforeReward,after:afterReward,earned,lastStage:after.lastStage,battle:after.battle});
    const savedWin=after.stats.wins===before.stats.wins+Number(win);
    check('battle-real-settlement',after.battle==null&&after.stats.battles===before.stats.battles+1 &&
      savedWin && resultClass?.split(/\s+/).includes(win?'zafer':'yenilgi'),
      {stage,before:before.stats.battles,after:after.stats.battles,wins:[before.stats.wins,after.stats.wins],
        last:after.lastStage,battle:after.battle??null,resultClass});
    const earlyError=await earlyAction;
    if(earlyError)throw earlyError;
  };
  const tracker=progress.kur(page);
  await tracker.hazir;
  const watchAudio=()=>page.evaluate(async path=>{
    const audio=await import(path);
    window.auditAudio=[];
    let last='';
    const sample=()=>{
      const s=audio.js_audio$audioState();
      const active=s.active.filter(x=>x==='bt.victory'||x==='bt.defeat');
      const result=!!document.querySelector('#modal:not([hidden]) .p25bres');
      const sig=JSON.stringify({active,result});
      if(sig!==last){window.auditAudio.push({at:performance.now(),active,result,scene:window.DD_AUDIO?.scene()});last=sig;}
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  },entry);
  const swipe=async (p,up)=>{
    const x=Math.round(p.rect.left+p.rect.width/2);
    const top=Math.round(Math.max(p.rect.top,p.bounds.top)+12);
    const bottom=Math.round(Math.min(p.rect.bottom,p.bounds.bottom)-12);
    assert(bottom-top>18,'gesture area');
    const from=up?bottom:top, to=up?top:bottom;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:from}]});
    for(let i=1;i<=8;i++) {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:Math.round(from+(to-from)*i/8)}]});
      await new Promise(r=>setTimeout(r,17));
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await new Promise(r=>setTimeout(r,180));
    e.steps.push({action:'CDP touch swipe',x,from,to});
  };
  let initial;
  try {
    const state=mode==='loss'?'loss':mode==='notice'?'bag-notice':['bag','anvil'].includes(mode)?'bag':'win';
    initial=await fixture(root,faction,state);
    const { MemoryStore }=await import(pathToFileURL(join(root,'shared/memstore.js')));
    const { addItem }=await import(pathToFileURL(join(root,'shared/util.js')));
    if (mode==='loss') {
      const {weekKey}=await import(pathToFileURL(join(root,'shared/content.js')));
      initial.starting.terr.own={week:weekKey(Date.now()),z:[faction,null,null,null]};
    }
    if (['bag','anvil'].includes(mode)) {
      const it=initial.starting.items.find(i=>i.id===initial.itemId);
      it.b='w:dagger:3:1'; it.p=7; it.g=1; it.nt=false;
      initial.starting.akce=5051500; initial.starting.stones=[230,230,230];
      if (mode==='bag') {
        const bound=addItem(initial.starting,it.b,1,{p:7,nt:true});
        initial.bound=bound.id;
      }
    }
    if (mode==='notice') {
      const selected=initial.starting.items.find(item=>item.id===initial.itemId);
      selected.b='w:dagger:3:1'; selected.p=7;
    }
    const store=new MemoryStore();
    await store.create('local',initial.starting);
    initial.save={v:2,dump:store.dump()};
    const helper=ui(page,tracker,e,identity);
    await helper.enter(origin,initial,['query','storage'].includes(mode)?mode:null);
    const session=await page.evaluate(()=>({faction:document.documentElement.dataset.faction,
      language:document.documentElement.lang, viewport:[innerWidth,innerHeight]}));
    check('identity',session.faction===faction && session.language===language && session.viewport.join()===viewport.join(),session);

    if (['notice','win','loss'].includes(mode)) await watchAudio();
    if (mode==='bag') {
      await showBag(initial.bound);
      for(const [item,count] of [[initial.bound,4],[initial.itemId,5]]) {
        await tap(bag+' [data-a="bagPick"][data-id="'+item+'"]');
        const panel=bag+' .ivbody', buttons=bag+' .ivacts button';
        const [[head],[body],[acts],all]=await measure('bag-'+count,[panel+' .ivhead .grow',panel,bag+' .ivacts',buttons]);
        check('bag-layout-'+count,head?.visible&&body?.visible&&acts?.visible&&all.length===count &&
          all.every(a=>usable(a)&&hasText(a)&&a.scroll[3]<=a.scroll[4]+1)&&area(head,acts)===0&&area(body,acts)===0,
          {overlap:[area(head,acts),area(body,acts)],unclippedHeadOverlap:area(head,acts,false),actions:all.map(a=>[a.text,a.hit]),market:await page.locator(buttons+'[data-to="market"]').count()});
        check('bag-bound-state-'+count,(await page.locator(buttons+'[data-to="market"]').count())===Number(count===5)&&
          await page.locator(bag+' .ntc').count()===Number(count===4));
        await shot('bag-'+count+'-before');
        for(let i=0;i<8;i++){
          const [now]=(await page.evaluate(geometry,[panel]))[0];
          if(now.scroll[0]>=now.scroll[1]-now.scroll[2]-1)break;
          await swipe(now,true);
        }
        const [[bottom],[line]]=await measure('bag-bottom-'+count,[panel,panel+' .cmpl']);
        check('touch-scroll-down-'+count,bottom?.scroll[0]>body.scroll[0]&&
          bottom.scroll[0]>=bottom.scroll[1]-bottom.scroll[2]-1&&hasText(line),{before:body.scroll,bottom:bottom?.scroll,last:line});
        await shot('bag-'+count+'-bottom');
        for(let i=0;i<8;i++){
          const [now]=(await page.evaluate(geometry,[panel]))[0];
          if(now.scroll[0]<=1)break;
          await swipe(now,false);
        }
        const [top]=(await page.evaluate(geometry,[panel]))[0];
        check('touch-scroll-return-'+count,top.scroll[0]<=1,top.scroll);
      }
      await tap(bag+' [data-a="bagF"][data-id="weapon"]');
      check('bag-filter-touch',await loc(bag+' [data-a="bagF"][data-id="weapon"].on').isVisible());
      await tap(bag+' [data-to="anvil"]');
      await wait('#win:not([hidden]) .ors-wrap');
      check('bag-anvil-touch',true);
    } else if (mode==='notice') {
      await page.evaluate(() => {
        window.auditFrames=[];
        const sel=['.p33-serit','#win:not([hidden])[data-scr="canta"] header h2',
          '#win:not([hidden])[data-scr="canta"] .ivhead .grow',
          '#win:not([hidden])[data-scr="canta"] .ivacts button','#win:not([hidden])[data-scr="canta"] header .x'];
        const sample=t=>{
          const rows=sel.map(s=>[...document.querySelectorAll(s)].map(el=>{
            const r=el.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
            return {rect:r.toJSON(),text:el.innerText,cls:el.className,hit:el.contains(hit),
              visible:r.width>0&&r.height>0&&el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&
                Number(getComputedStyle(el).opacity)>.2};
          }));
          window.auditFrames.push({t,rows});
          if(!window.auditStop)requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      let beforeHub;
      await fight(true,async()=>{
        await page.waitForFunction(()=>performance.now()-(window.__b3ModalOpened||0)>=420 &&
          !!document.querySelector('#modal:not([hidden]) .p25bres.zafer [data-a="hub"]'),null,{timeout:90000});
        beforeHub=await phrase();
        await fastTap(result+' .mbtns '+select('hub'));
        await fastTap('button[data-a="bag"]');
      });
      await page.waitForFunction(()=>[...document.querySelectorAll('#win:not([hidden]) .ivbag .ivacts button')].length>=2);
      const afterHub=await phrase();
      e.audioTimeline=await page.evaluate(()=>window.auditAudio);
      check('victory-cue-played',e.audioTimeline.some(x=>x.active.includes('bt.victory'))||beforeHub.recent.includes('bt.victory'),e.audioTimeline);
      check('victory-cue-after-hub',!afterHub.active.includes('bt.victory'),{before:beforeHub.active,after:afterHub.active});
      await page.waitForFunction(()=>{const x=document.querySelector('.p33-serit.basarim');
        return x&&x.checkVisibility({opacityProperty:true})&&Number(getComputedStyle(x).opacity)>.25;},null,{timeout:2500}).catch(()=>{});
      const notice='.p33-serit.basarim';
      const [[ribbon],[head],[grow],acts,[close]]=await measure('notice-live',[notice,'#win header h2',bag+' .ivhead .grow',bag+' .ivacts button','#win header .x']);
      const live = ribbon?.visible&&ribbon.opacity>.2 && head?.visible && grow?.visible&&acts.length>=2 && close?.visible;
      check('live-achievement-and-bag',live,{ribbon:ribbon?.text,head:head?.text,grow:grow?.text,actions:acts.length});
      await shot(live?'notice-live':'notice-attempt');
      await page.waitForFunction(()=>!document.querySelector('.p33-serit.basarim'),null,{timeout:8000});
      const frames=await page.evaluate(()=>{window.auditStop=true;return window.auditFrames;});
      e.frames=frames;
      const sampled=frames.filter(f=>f.rows[0].some(n=>n.visible&&String(n.cls).includes('basarim')) &&
        f.rows[1][0]?.visible && f.rows[2][0]?.visible && f.rows[3].length>=2 && f.rows[4][0]?.visible);
      const overlap=sampled.flatMap(f=>f.rows[0].filter(n=>n.visible).flatMap(n=>f.rows.slice(1).flat().map(a=>area(n,a)))).filter(a=>a!==null);
      check('live-geometry',sampled.length>=2&&overlap.length>0&&overlap.every(v=>v===0)&&
        sampled.every(f=>f.rows[0].filter(n=>n.visible).length===1&&f.rows[3].every(usable)&&usable(f.rows[4][0])),
        {sampled:sampled.length,count:overlap.length,maxOverlap:overlap.length?Math.max(...overlap):null,
          blockedFrames:sampled.filter(f=>!(f.rows[3].every(usable)&&usable(f.rows[4][0]))).length});
    } else if (mode==='anvil') {
      await showBag(initial.itemId);
      await tap(bag+' [data-to="anvil"]');
      await wait('#win:not([hidden]) .ors-wrap .ors-cost');
      await page.waitForFunction(()=>/Gold/i.test(document.querySelector('.ors-cost')?.textContent||''));
      const [[cost],[tip],[panel],[modal],buttons]=await measure('anvil',['#win .ors-cost','#tut,#tutorial,#tutLayer','#win .ors-l','#modal:not([hidden])','#win .ors-btns button']);
      const unobscured=await loc('#win .ors-cost').evaluate(el=>{
        const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
      });
      check('visible-english-gold',hasText(cost)&&/\bGold\b/i.test(cost.text)&&!/[Aa][Kk][Çç][Ee]/.test(cost.text)&&
        unobscured&&!modal?.visible&&!tip?.visible&&panel?.visible&&buttons.length>=2, {cost,tip,modal,unobscured});
      await shot('anvil-cost');
      await tap('#win '+select('upPrev'));
      await wait('#modal:not([hidden]) h2');
      const [[preview]]=await measure('preview',['#modal:not([hidden]) h2']);
      check('preview-touch',hasText(preview)&&/Preview/i.test(preview.text));
      await shot('anvil-preview');
      await tap('#modal '+select('closeModal'));
      const before=await save(page);
      await tap('#win '+select('upgrade'));
      await wait('#win .ares');
      const after=await save(page);
      check('anvil-settled',after.akce<before.akce&&after.stats.upOk+after.stats.upFail===before.stats.upOk+before.stats.upFail+1,
        {gold:[before.akce,after.akce],levels:[before.items.find(i=>i.id===initial.itemId).p,after.items.find(i=>i.id===initial.itemId).p]});
      await shot('anvil-upgrade');
    } else if (mode==='loss'||mode==='win') {
      await fight(mode==='win');
      const theme=new RegExp(mode==='win'?'s01_zafer':'s02_yenilgi');
      const cue=mode==='win'?'bt.victory':'bt.defeat';
      await measure('result-actions',[result+' .mbtns button']);
      if(mode==='loss' && language==='en'){
        const [[head],[extra],lines,[buttons],actual,[gold]]=await measure('defeat',[result+' .p25r-t',result+' .p25r-ek',
          result+' .p25r-ek p',result+' .mbtns',result+' .mbtns button',result+' .p25r-card.ak small']);
        check('english-defeat-geometry',hasText(head)&&/Defeat/i.test(head.text)&&extra?.visible&&lines.length>=2&&
          lines.every(hasText)&&lines.some(x=>/Strengthen your character/i.test(x.text))&&
          lines.some(x=>/Zone control:\s*Gold \+15%/i.test(x.text))&& !/akçe/i.test(lines.map(l=>l.text).join(' '))&&
          /^Gold$/i.test(gold?.text)&&area(extra,buttons)===0&&actual.length>=2&&actual.every(usable),
          {overlap:area(extra,buttons),lines:lines.map(x=>({text:x.text,clips:x.clipped.length})),gold:gold?.text});
      }
      await shot('result');
      if(mode==='win') await page.waitForFunction(()=>[...document.querySelectorAll('.p33-serit.basarim')].some(n=>
        n.checkVisibility({opacityProperty:true})&&Number(getComputedStyle(n).opacity)>.2),null,{timeout:6000});
      if (mode==='win') await shot('result-notice');
      const beforeAudio=await phrase();
      e.audioTimeline=await page.evaluate(()=>window.auditAudio);
      check('result-music-played',beforeAudio.recent.includes(cue)||e.audioTimeline.some(x=>x.active.includes(cue))||played(theme),
        {beforeAudio,timeline:e.audioTimeline,media:played(theme)});
      await tap(result+' '+select('repLog'));
      await wait('#modal:not([hidden]) .dokum');
      const [[log]]=await measure('breakdown',['#modal:not([hidden]) .dokum']);
      check('breakdown-touch',log?.visible&&log.text.length>20&&!(await loc(result).isVisible()));
      await shot('breakdown');
      await tap('#modal '+select('repBack'));
      await wait(result+(mode==='win'?'.zafer':'.yenilgi'));
      check('breakdown-return',!(await loc('#modal .dokum').isVisible()));
      if(mode==='win'){
        await tap(result+' .mbtns '+select('next'));
        await page.waitForFunction(()=>{const p=JSON.parse(localStorage.getItem('dd_local_world_v2')).dump.players[0].state;
          return p.battle?.ref==='1-2';},null,{timeout:12000});
        const next=await save(page);
        check('continue-real-next',next.battle?.ref==='1-2'&&!(await loc(result).isVisible()),
          {ref:next.battle?.ref,battle:!!next.battle});
        await shot('continue');
      } else {
        await tap(result+' .mbtns '+select('hub'));
        await wait('button[data-a="bag"]:visible');
        check('defeat-hub-touch',!(await loc(result).isVisible()));
      }
      await page.waitForFunction(async ({cue,path})=>{
        const audio=await import(path);
        return !audio.js_audio$audioState().active.includes(cue);
      },{cue,path:entry},{timeout:4000});
      const afterAudio=await phrase();
      e.audioTimeline=await page.evaluate(()=>window.auditAudio);
      check('result-music-after-exit',!afterAudio.active.includes(cue),
        {before:beforeAudio.active,after:afterAudio.active,exitScene:afterAudio.scene,timeline:e.audioTimeline});
    } else {
      const isP35=await page.locator('html').evaluate(el=>el.classList.contains('p35'));
      await showBag();
      const [[body],[close]]=await measure('rollback',[bag,'#win header .x']);
      check('rollback-bag',!isP35&&body?.visible&&usable(close),
        {p35:isP35,query:new URL(page.url()).search,storage:await page.evaluate(()=>localStorage.getItem('dd_p35'))});
      await shot('rollback');
      await tap('#win header .x');
      await loc(bag).waitFor({state:'hidden'});
      check('rollback-return',true);
    }
  } catch(err) {
    check('flow',false,err.stack);
    await shot('failure').catch(()=>{});
  } finally {
    check('opening-music-played',played(/\/audio\/intro\.(ogg|mp3)$/),e.media.filter(x=>x.event==='kPlay'||x.url?.includes('/intro.')));
    check('browser-errors',e.errors.length===0,e.errors);
    e.inputSha=sha(JSON.stringify({identity,initial,publication,code,chromium:metadata.chromium,playwright:metadata.playwright}));
    e.ok=e.checks.every(c=>c.ok);
    e.finished=new Date().toISOString();
    for (const path of Object.keys(e.assets)) {
      try { e.assets[path]={status:e.assets[path],sha256:sha(readFileSync(join(publicDir,decodeURIComponent(path))))}; } catch {}
    }
    writeFileSync(join(dir,'measurement.json'),JSON.stringify(e,null,2)+'\n');
    console.log(id,e.ok?'PASS':'FAIL',e.checks.filter(c=>!c.ok).map(c=>c.name).join(','));
    await ctx.close();
  }
  return e.ok;
}

try {
  const count=Number(process.env.B3_WORKERS||3);
  const queue=[...audit];
  const results=[];
  await Promise.all(Array.from({length:Math.min(count,queue.length)},async()=>{
    while(queue.length)results.push(await run(queue.shift()));
  }));
  console.log(JSON.stringify({count:results.length,passed:results.filter(Boolean).length,failed:results.filter(x=>!x).length}));
  process.exitCode=results.every(Boolean)?0:1;
} finally {
  await browser.close();
}
