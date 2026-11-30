(async (p, C, shot) => {
  await p.setViewportSize({ width: 667, height: 375 }); await p.waitForTimeout(1500);
  await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`); await p.waitForTimeout(3000); await shot('vs_667');
})
