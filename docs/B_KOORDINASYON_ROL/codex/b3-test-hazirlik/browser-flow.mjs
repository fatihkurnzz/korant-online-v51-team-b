import assert from 'node:assert/strict';
import progress from './ilerleme.js';

export function domIdentity() {
  return {faction:document.documentElement.dataset.faction, language:document.documentElement.lang,
    viewport:[innerWidth,innerHeight], rot:document.documentElement.classList.contains('rot'),
    place:document.documentElement.dataset.place ?? '', time:performance.now()};
}

export function session(page, steps, fixture) {
  const find = selector => page.locator(selector).filter({visible:true}).first();
  const wait = async selector => { const el=find(selector); await el.waitFor({state:'visible',timeout:15000}); return el; };
  async function tap(selector, {guard=false, allowDisabled=false} = {}) {
    await wait(selector);
    if (guard) await page.waitForTimeout(450);
    const handle=await page.waitForFunction(({selector,allowDisabled})=>{
      for (const e of document.querySelectorAll(selector)) {
        if (!e.checkVisibility({visibilityProperty:true})||(e.disabled&&!allowDisabled)) continue;
        const r=e.getBoundingClientRect();
        if (!r.width||!r.height) continue;
        const point=(a,b)=>({x:r.left+r.width*a,y:r.top+r.height*b});
        for (const [a,b] of [[.5,.5],[.35,.5],[.65,.5],[.5,.35],[.5,.65]]) {
          const p=point(a,b);
          if (e.contains(document.elementFromPoint(p.x,p.y))) return {...p,hit:true,at:performance.now()};
        }
        e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
      }
      return false;
    },{selector,allowDisabled},{timeout:10000});
    const point=await handle.jsonValue();
    await handle.dispose();
    const offset=await page.evaluate(()=>window.__b3Pointer.length);
    await page.touchscreen.tap(point.x,point.y);
    const events=await page.evaluate(i=>window.__b3Pointer.slice(i),offset);
    assert(events.some(x=>x.trusted && x.pointerType==='touch'), 'Güvenilir dokunma kaydı yok');
    steps.push({type:'touch',selector,...point,events});
  }
  async function act(action, args={}) {
    await page.evaluate(async ({action,args})=>{
      const {ACT}=await import('/js/ui-core.js');
      if (typeof ACT[action]!=='function') throw new Error('Aday eylemi bulunamadı: '+action);
      await ACT[action](args);
    },{action,args});
    steps.push({type:'state-setup',action,args});
  }
  async function enter(origin, cell, route) {
    await page.addInitScript(({save,lang})=>{
      window.__b3Pointer=[];
      addEventListener('pointerdown',e=>window.__b3Pointer.push({
        trusted:e.isTrusted,pointerType:e.pointerType,x:e.clientX,y:e.clientY,
        action:e.target?.closest?.('[data-a],[data-o]')?.dataset,at:performance.now()
      }),true);
      if (!sessionStorage.getItem('b3-fixture-loaded')) {
        if (save) localStorage.setItem('dd_local_world_v2',JSON.stringify(save));
        localStorage.setItem('dd_oto','1');
        if (save?.dump?.players?.[0]?.state?.tut?.end) localStorage.setItem('dd_oto_intro','1');
        localStorage.setItem('dd_speed','1');
        localStorage.setItem('dd_lang',lang);
        sessionStorage.setItem('b3-fixture-loaded','1');
      }
    },{save:fixture.save,lang:cell.language});
    await page.goto(origin+'/?lang='+cell.language,{waitUntil:'commit'});
    if (route.opening==='loading') return;
    const start='.ld-go, .sv-go';
    await wait(start);
    if (route.opening==='server') return;
    if (await find('.ld-go').isVisible()) await tap('.ld-go');
    if (await find('.sv-go').isVisible()) await tap('.sv-go');
    if (['create','created','first-hub'].includes(route.opening)) {
      await tap('[data-o="race"][data-v="'+cell.faction+'"]');
      if (route.opening==='create') return;
      await page.locator('#olzname').fill('Dalga Bir');
      await tap('#olzgo');
      if (route.opening==='created') return;
    }
    if (route.opening==='roster') return;
    await tap('#tkenter');
    if (route.opening==='forest') return;
    if (route.opening==='first-hub') {
      await wait('#p26orman:not(.yukleniyor)');
      // Skip is deliberately scoped to the game's tutorial and keeps its normal settlement.
      const skip=find('#p26orman .p26o-x, #p26orman [data-o="skip"]');
      if (await skip.isVisible()) {
        await tap('#p26orman .p26o-x, #p26orman [data-o="skip"]');
        await tap('#p26orman [data-o="skipYes"]');
      }
    }
    await wait('#hud:not([hidden]) button[data-a="bag"], #hud:not([hidden]) [data-a="bag"]');
    if (await find('#modal:not([hidden]) [data-a="closeModal"]').isVisible())
      await tap('#modal:not([hidden]) [data-a="closeModal"]',{guard:true});
  }

  const readSave = () => page.evaluate(()=>{
    const world=JSON.parse(localStorage.getItem('dd_local_world_v2') || 'null');
    const state=world?.dump?.players[0]?.state;
    return state&&{lastStage:state.lastStage,lvl:state.lvl,gold:state.akce,xp:state.xp,items:state.items,stats:state.stats,battle:state.battle};
  });
  async function battle(route, cell) {
    const ref=route.stage ?? '1-1';
    await tap('#hud [data-a="savas"]');
    await tap('#modal [data-a="svGo"]',{guard:true});
    const stage='[data-a="stage"][data-id="'+ref+'"]:not(.lock)';
    await tap(stage);
    if (route.battle==='vs') return;
    const auto=await wait('[data-a="vsAuto"]');
    if (await auto.getAttribute('aria-pressed')!=='true') await tap('[data-a="vsAuto"]');
    const before=await readSave();
    if (route.battle==='hud') await page.evaluate(()=>{
      window.__b3BattleLayers=[];
      let last;
      const sample=()=>{
        const visible=sel=>[...document.querySelectorAll(sel)].filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true}));
        const bounds=sel=>visible(sel).map(e=>e.getBoundingClientRect().toJSON());
        const intro=bounds('.bopen'), banner=bounds('.banner');
        const overlap=Math.max(0,...intro.flatMap(a=>banner.map(b=>
          Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)) *
          Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)))));
        const key=JSON.stringify({intro,banner,overlap});
        if (last!==key) window.__b3BattleLayers.push({t:performance.now(),intro,banner,overlap});
        last=key;
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await tap('[data-a="vsStart"]',{guard:true});
    await page.waitForFunction(()=>{
      try { return JSON.parse(localStorage.getItem('dd_local_world_v2')).dump.players[0].state.battle!=null; }
      catch {return false;}
    },null,{timeout:15000});
    const active=await readSave();
    if (route.at) {
      await wait('#battleUI:not([hidden])');
      await page.waitForTimeout(route.at);
    }
    if (route.battle==='hud') return {ref,before,active};
    const end='#modal:not([hidden]) .p25bres';
    const progressData=await progress.bekle({ad:ref,aralikMs:120,kosul:()=>find(end).isVisible(),sinyaller:{
      actual:{oku:()=>page.evaluate(()=>[document.querySelector('#bwave')?.textContent,
        document.querySelector('#bwho')?.textContent,document.querySelector('#overlay')?.textContent,
        document.querySelector('#battleUI')?.innerText].join('|')),esikSn:60}}});
    assert(progressData.tamam,progressData.hukum);
    await page.waitForFunction(ref=>{
      const state=JSON.parse(localStorage.getItem('dd_local_world_v2')).dump.players[0].state;
      return state.battle==null&&state.lastStage===ref;
    },ref,{timeout:10000});
    const after=await readSave();
    assert.equal(after.stats.battles,before.stats.battles+1);
    if (route.battle==='return') {
      await tap(end+' [data-a="hub"]',{guard:true});
      await page.reload({waitUntil:'commit'});
      await tap('.sv-go, .ld-go');
      if (await find('.sv-go').isVisible()) await tap('.sv-go');
      await tap('#tkenter');
      await wait('#hud:not([hidden])');
      assert.equal((await readSave()).lastStage,ref);
    } else if (route.battle==='notice') {
      await tap(end+' [data-a="hub"]',{guard:true});
      await tap('#hud [data-a="bag"]');
      await wait('.p33-serit.basarim');
    }
    return {ref,before,active,after};
  }
  return {find,wait,tap,act,enter,battle,readSave};
}
