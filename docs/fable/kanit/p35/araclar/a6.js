(async (p, C, shot) => {
  for (const [w,h] of [[667,375],[880,406]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1500);
    await C(`C => C.ACT.yakutMenu()`); await p.waitForTimeout(2500); await shot('yakut_'+w); await C(`C => C.closeWin(true)`); }
})
