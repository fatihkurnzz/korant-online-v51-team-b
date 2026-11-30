(async (p, C, shot) => {
  const info = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].slice(0,8).map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return e.tagName+'.'+e.className.toString().slice(0,30)+' '+[r.left,r.top,r.width,r.height].map(Math.round)+' ov='+c.overflowY+' sh='+e.scrollHeight+' ch='+e.clientHeight+' pos='+c.position; }).join('\n'), sel);
  await p.setViewportSize({ width: 667, height: 375 }); await p.waitForTimeout(1500);
  await C(`C => C.ACT.anvil()`); await p.waitForTimeout(3000);
  await p.evaluate(() => document.querySelector('#win [data-a="pickUp"]')?.click()); await p.waitForTimeout(1500);
  await shot('ors667');
  console.log(await info('#win .frame, #win .wbody, #win .page, #win .ors-l, #win .ors-l .anvil, #win [data-a="upgrade"]'));
  await C(`C => C.closeWin(true)`);
  await C(`C => C.ACT.season()`); await p.waitForTimeout(2500);
  console.log(await info('#win .wbody, #win .wbody > nav.tabs, #win nav.tabs > button, #win .frame > .bk, #win [data-a="seasonBack"]'));
  console.log(await p.evaluate(() => { const n = document.querySelector('#win nav.tabs'); const c = getComputedStyle(n); return c.cssText || ['display','gridTemplateColumns','paddingLeft','marginLeft','width','flexDirection'].map(k=>k+':'+c[k]).join(' '); }));
})
