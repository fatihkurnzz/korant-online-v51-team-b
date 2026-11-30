(async (p, C, shot) => {
  for (const [w,h] of [[667,375],[880,406]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1500);
    await C(`C => C.ACT.profile()`); await p.waitForTimeout(2500); await shot('profil_'+w);
    await C(`C => { const m = document.querySelector('#modal'); m.hidden = true; m.innerHTML=''; }`);
    await C(`C => C.ACT.season()`); await p.waitForTimeout(2500); await shot('sezon_'+w);
    await C(`C => C.closeWin(true)`);
  }
  await p.setViewportSize({ width: 667, height: 375 });
  await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`); await p.waitForTimeout(2500);
  await C(`C => C.ACT.party({ tab: 'eq', back: 'vsReturn' })`); await p.waitForTimeout(2500); await shot('karakter_vsgeri_667');
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(2000); await shot('karakter_1440');
  await C(`C => C.ACT.party({ tab: 'skill' })`); await p.waitForTimeout(2000); await shot('yetenek_1440');
})
