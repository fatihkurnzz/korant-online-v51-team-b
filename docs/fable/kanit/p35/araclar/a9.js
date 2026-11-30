(async (p, C, shot) => {
  await p.evaluate(() => document.querySelector('#tkenter')?.click()); await p.waitForTimeout(6000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(6000);
  await shot('orman_880');
  console.log(await p.evaluate(() => document.documentElement.dataset.place + ' | ' + [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim().slice(0,20)).slice(0,12).join(' / ')));
  await p.setViewportSize({ width: 667, height: 375 }); await p.waitForTimeout(2500); await shot('orman_667');
})
