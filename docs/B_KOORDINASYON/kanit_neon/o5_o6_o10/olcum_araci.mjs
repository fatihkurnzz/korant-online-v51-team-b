// O-5 / O-6 / O-10 gercek savas olcum ve cekim araci (salt kaynak: kaynak.html veya paketli: index.html)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/tmp/npm-tools/node_modules/playwright');

const ARGS = process.argv.slice(2);
const MODE = ARGS[0] || 'single'; // 'single' | 'boss_sweep' | 'o7_o8'
const OUT_DIR = ARGS[1] || '/tmp/o5_out';
const SAYFA = process.env.SAYFA || 'kaynak.html';
const PORT = process.env.PORT || '8765';
const BASE_URL = `http://127.0.0.1:${PORT}/${SAYFA}`;

fs.mkdirSync(OUT_DIR, { recursive: true });

async function launchBrowser() {
  return chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--no-sandbox',
    ],
  });
}

async function setupPlayer(page, race, lvl = 65) {
  const err = [], err404 = [];
  page.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 240)));
  page.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  page.on('response', r => { if (r.status() >= 400) err404.push(`${r.status()} ${r.url()}`); });
  const tk = async (sel, ms = 15000) => {
    try {
      await page.waitForSelector(sel, { timeout: ms });
      await page.evaluate(s => document.querySelector(s)?.click(), sel);
      return true;
    } catch { return false; }
  };
  await page.addInitScript(() => {
    try { localStorage.setItem('dd_dev', '1'); localStorage.setItem('dd_speed', '1'); } catch {}
  });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  await tk('.ld-go', 30000);
  await tk('.sv-go', 5000);
  await page.waitForTimeout(1000);
  await page.waitForSelector('[data-o="race"]', { timeout: 30000 });
  for (let i = 0; i < 20; i++) {
    const ok = await page.evaluate(r => {
      const b = [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0];
      if (!b) return false;
      b.click();
      return true;
    }, race);
    if (ok) break;
    await page.waitForTimeout(300);
  }
  await page.fill('#olzname', 'Neon' + (race === 'ocak' ? 'K' : 'E'));
  await tk('#olzgo');
  await page.waitForTimeout(2200);
  await tk('#tkenter', 30000);
  await page.waitForTimeout(2000);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click());
  await page.waitForTimeout(1200);
  await tk('.tskip', 3000);
  await tk('.p26o-x', 3000);
  await page.waitForTimeout(400);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /Evet, atla/.test(b.textContent))?.click());
  await page.waitForTimeout(1000);
  const kur = await page.evaluate(async lv => {
    const C = await import('/js/ui-core.js');
    const a = await C.run('dev.unlock');
    const b = await C.run('dev.level', { lvl: +lv });
    await C.run('dev.gear').catch(() => null);
    await C.run('dev.energy').catch(() => null);
    return [!!a, !!b];
  }, lvl);
  await page.evaluate(() => localStorage.setItem('dd_oto', '1'));
  return { kur, err, err404 };
}

async function startStage(page, stage) {
  const r = await page.evaluate(async id => {
    const C = await import('/js/ui-core.js');
    try { await C.ACT.stage({ id }); return 'ok'; } catch (x) { return 'istisna: ' + x.message; }
  }, stage);
  await page.waitForSelector('#win .vs2', { timeout: 20000 }).catch(() => null);
  await page.evaluate(async () => {
    const C = await import('/js/ui-core.js');
    C.ACT.vsStart();
  });
  return r;
}

async function inspectScene(page) {
  return page.evaluate(async () => {
    const E = await import('/js/engine3d.js');
    const SA = await import('/js/savas-arka.js');
    E.scene.updateMatrixWorld(true);
    E.camera.updateMatrixWorld(true);
    const W = innerWidth, H = innerHeight;
    const rot = document.documentElement.classList.contains('rot');
    const proj = SA.projector();
    let backdropR = null;
    E.scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === 'CylinderGeometry' && o.renderOrder === -10) {
        backdropR = o.geometry.parameters?.radiusTop ?? null;
      }
    });
    const units = [];
    E.scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && o.renderOrder === 2 && o.material?.transparent) {
        let rootVis = true;
        for (let x = o; x; x = x.parent) if (!x.visible) { rootVis = false; break; }
        const w = o.geometry.parameters.width, h = o.geometry.parameters.height;
        const pos = new E.THREE.Vector3(); o.getWorldPosition(pos);
        const sc = new E.THREE.Vector3(); o.getWorldScale(sc);
        const sx = Math.abs(sc.x), sy = Math.abs(sc.y);
        const right = new E.THREE.Vector3(1, 0, 0).applyQuaternion(E.camera.quaternion);
        const up = new E.THREE.Vector3(0, 1, 0);
        const foot = pos.clone();
        const top = pos.clone().addScaledVector(up, h * sy * 0.96);
        const left = pos.clone().addScaledVector(up, h * sy * 0.5).addScaledVector(right, -w * sx * 0.45);
        const rgt = pos.clone().addScaledVector(up, h * sy * 0.5).addScaledVector(right, w * sx * 0.45);
        const toPx = v => {
          const p = v.clone().project(E.camera);
          return { x: Math.round((p.x + 1) / 2 * W), y: Math.round((1 - p.y) / 2 * H), z: +p.z.toFixed(4) };
        };
        const pf = toPx(foot), pt = toPx(top), pl = toPx(left), pr = toPx(rgt);
        const pxH = Math.max(0, pf.y - pt.y);
        const pxW = Math.max(0, pr.x - pl.x);
        const distProj = Math.hypot(pos.x - proj.pos.x, pos.z - proj.pos.z);
        const distCam = pos.distanceTo(E.camera.position);
        const kind = Math.abs(w - 4.2) < 0.05 ? 'boss' : Math.abs(w - 3.0) < 0.05 ? 'mob' : 'hero';
        units.push({
          kind,
          geoW: +w.toFixed(2), geoH: +h.toFixed(2),
          vis: o.visible, rootVis,
          op: +o.material.opacity.toFixed(2),
          hasMap: !!o.material.map,
          img: o.material.map?.image ? [o.material.map.image.width, o.material.map.image.height] : null,
          pos: [pos.x, pos.y, pos.z].map(n => +n.toFixed(2)),
          sc: [sx, sy].map(n => +n.toFixed(2)),
          distProj: +distProj.toFixed(2),
          distCam: +distCam.toFixed(2),
          inFrontOfBackdrop: backdropR != null ? distProj < backdropR - 0.2 : null,
          bbox: { x1: pl.x, y1: pt.y, x2: pr.x, y2: pf.y, w: pxW, h: pxH, hPct: +(100 * pxH / (rot ? W : H)).toFixed(1) },
          clipped: pl.x < 0 || pr.x > W || pt.y < 0 || pf.y > H,
        });
      }
    });
    const rect = sel => {
      const e = document.querySelector(sel);
      if (!e || e.hidden || getComputedStyle(e).display === 'none') return null;
      const b = e.getBoundingClientRect();
      return b.width > 0 ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null;
    };
    const huds = [...document.querySelectorAll('.hud')].map(e => {
      const b = e.getBoundingClientRect();
      return { cls: e.className, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    }).filter(r => r.w > 0);
    const inter = (a, b) => {
      if (!a || !b) return 0;
      const ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
      const oy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      return ox * oy;
    };
    let hudOverlaps = 0;
    for (let i = 0; i < huds.length; i++) for (let j = i + 1; j < huds.length; j++) if (inter(huds[i], huds[j]) > 10) hudOverlaps++;
    const ui = {
      skills: rect('#skills'),
      bboss: rect('#bboss'),
      btgt: rect('#btgt'),
      bctl2: rect('#bctl2'),
      bopen: rect('.bopen'),
      bosscard: rect('.bosscard'),
      banner: rect('.banner'),
    };
    // Unit-to-UI overlap (especially feet into #skills or head into #bboss)
    const uiOverlaps = [];
    for (const u of units) {
      if (!u.rootVis) continue;
      const ub = { x: u.bbox.x1, y: u.bbox.y1, w: u.bbox.w, h: u.bbox.h };
      if (ui.skills && inter(ub, ui.skills) > 200) uiOverlaps.push({ kind: u.kind, ui: 'skills', area: inter(ub, ui.skills) });
      if (ui.bboss && inter(ub, ui.bboss) > 200) uiOverlaps.push({ kind: u.kind, ui: 'bboss', area: inter(ub, ui.bboss) });
    }
    // Boss vs escort mob screen bbox overlap
    const bossU = units.find(u => u.kind === 'boss' && u.rootVis);
    const escortUs = units.filter(u => u.kind === 'mob' && u.rootVis);
    let bossEscortOverlapPx2 = 0;
    if (bossU) {
      const bb = { x: bossU.bbox.x1, y: bossU.bbox.y1, w: bossU.bbox.w, h: bossU.bbox.h };
      for (const m of escortUs) {
        const mb = { x: m.bbox.x1, y: m.bbox.y1, w: m.bbox.w, h: m.bbox.h };
        bossEscortOverlapPx2 += inter(bb, mb);
      }
    }
    const bossArea = bossU ? Math.max(1, bossU.bbox.w * bossU.bbox.h) : 1;
    const bossEscortOverlapPct = bossU ? +(100 * bossEscortOverlapPx2 / bossArea).toFixed(1) : 0;
    return {
      vp: [W, H], rot,
      zemin: SA.ZEMIN.aktif,
      cam: E.camera.position.toArray().map(n => +n.toFixed(2)),
      projPos: proj.pos.toArray().map(n => +n.toFixed(2)),
      projLook: proj.look.toArray().map(n => +n.toFixed(2)),
      backdropR: backdropR != null ? +backdropR.toFixed(2) : null,
      units,
      hudsCount: huds.length,
      hudOverlaps,
      ui,
      uiOverlaps,
      bossEscortOverlapPx2,
      bossEscortOverlapPct,
      bopenBosscardOverlap: inter(ui.bopen, ui.bosscard) > 0,
    };
  });
}

// Pixel-exact boss visibility & real painted UI overlap check: pause battle clock, hide boss mesh briefly,
// and count changed pixels inside boss bbox AND separately inside #bboss and #skills rects.
async function checkBossPixelVisibility(page) {
  const info = await page.evaluate(async () => {
    const E = await import('/js/engine3d.js');
    let bossMesh = null;
    E.scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 4.2) < 0.05 && o.renderOrder === 2) {
        bossMesh = o;
      }
    });
    if (!bossMesh) return { found: false, vis: false, op: 0, box: null };
    const prevScale = E.clock.scale;
    E.clock.scale = 0;
    const W = innerWidth, H = innerHeight;
    const pos = new E.THREE.Vector3(); bossMesh.getWorldPosition(pos);
    const sc = new E.THREE.Vector3(); bossMesh.getWorldScale(sc);
    const w = bossMesh.geometry.parameters.width * Math.abs(sc.x);
    const h = bossMesh.geometry.parameters.height * Math.abs(sc.y);
    const right = new E.THREE.Vector3(1, 0, 0).applyQuaternion(E.camera.quaternion);
    const up = new E.THREE.Vector3(0, 1, 0);
    const toPx = v => { const p = v.clone().project(E.camera); return { x: Math.round((p.x + 1) / 2 * W), y: Math.round((1 - p.y) / 2 * H) }; };
    const pf = toPx(pos), pt = toPx(pos.clone().addScaledVector(up, h));
    const pl = toPx(pos.clone().addScaledVector(up, h * 0.5).addScaledVector(right, -w * 0.5));
    const pr = toPx(pos.clone().addScaledVector(up, h * 0.5).addScaledVector(right, w * 0.5));
    const x1 = Math.max(0, Math.min(W - 1, pl.x)), x2 = Math.max(0, Math.min(W, pr.x));
    const y1 = Math.max(0, Math.min(H - 1, pt.y)), y2 = Math.max(0, Math.min(H, pf.y));
    const getR = sel => {
      const e = document.querySelector(sel);
      if (!e || e.hidden || getComputedStyle(e).display === 'none') return null;
      const b = e.getBoundingClientRect();
      return b.width > 0 ? { x1: Math.max(0, Math.round(b.left)), y1: Math.max(0, Math.round(b.top)), x2: Math.min(W, Math.round(b.right)), y2: Math.min(H, Math.round(b.bottom)) } : null;
    };
    return { found: true, vis: bossMesh.visible, op: +bossMesh.material.opacity.toFixed(2), prevScale, box: { x1, y1, x2, y2 }, bbossR: getR('#bboss'), skillsR: getR('#skills') };
  });
  if (!info.found) return { ...info, pixelVisible: false, diffPx: 0, paintedBbossPx: 0, paintedSkillsPx: 0 };
  await page.waitForTimeout(80);
  const bufOn = await page.screenshot({ type: 'png' });
  await page.evaluate(async () => {
    const E = await import('/js/engine3d.js');
    E.scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 4.2) < 0.05 && o.renderOrder === 2) o.visible = false;
    });
  });
  await page.waitForTimeout(80);
  const bufOff = await page.screenshot({ type: 'png' });
  await page.evaluate(() => {
    const E_p = import('/js/engine3d.js');
    const b = document.getElementById('bboss'); if (b) b.style.visibility = 'hidden';
    return E_p.then(E => E.scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 4.2) < 0.05 && o.renderOrder === 2) o.visible = true;
    }));
  });
  await page.waitForTimeout(80);
  const bufOnNoUi = await page.screenshot({ type: 'png' });
  await page.evaluate(async () => {
    const E = await import('/js/engine3d.js');
    E.scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 4.2) < 0.05 && o.renderOrder === 2) o.visible = false;
    });
  });
  await page.waitForTimeout(80);
  const bufOffNoUi = await page.screenshot({ type: 'png' });
  await page.evaluate(async prev => {
    const b = document.getElementById('bboss'); if (b) b.style.visibility = '';
    const E = await import('/js/engine3d.js');
    E.scene.traverse(o => {
      if (o.isMesh && o.geometry?.type === 'PlaneGeometry' && Math.abs(o.geometry.parameters.width - 4.2) < 0.05 && o.renderOrder === 2) o.visible = true;
    });
    E.clock.scale = prev ?? 1;
  }, info.prevScale);

  const px = await page.evaluate(async ([b1, b2, b3, b4, box, bbossR, skillsR]) => {
    const load = b64 => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.src = 'data:image/png;base64,' + b64; });
    const [i1, i2, i3, i4] = await Promise.all([load(b1), load(b2), load(b3), load(b4)]);
    const data = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data; };
    const d1 = data(i1), d2 = data(i2), d3 = data(i3), d4 = data(i4), W = i1.width;
    const countRect = (a, b, r) => {
      if (!r) return 0;
      let n = 0;
      for (let y = r.y1; y < r.y2; y++) for (let x = r.x1; x < r.x2; x++) {
        const i = (y * W + x) * 4;
        if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 25) n++;
      }
      return n;
    };
    return {
      diffPx: countRect(d1, d2, box),
      paintedBbossPx: countRect(d3, d4, bbossR),
      paintedSkillsPx: countRect(d1, d2, skillsR),
    };
  }, [bufOn.toString('base64'), bufOff.toString('base64'), bufOnNoUi.toString('base64'), bufOffNoUi.toString('base64'), info.box, info.bbossR, info.skillsR]);
  return { found: info.found, vis: info.vis, op: info.op, box: info.box, ...px, pixelVisible: px.diffPx > 400 };
}

async function runSingle(race, stage, W, H, tag, lvl = 65) {
  const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const { kur, err, err404 } = await setupPlayer(page, race, lvl);
  const stRes = await startStage(page, stage);
  const t0 = Date.now();
  const snaps = [];
  for (const t of [1.5, 2.2, 2.6, 3.8]) {
    const w = t * 1000 - (Date.now() - t0);
    if (w > 0) await page.waitForTimeout(w);
    const sc = await inspectScene(page);
    const fname = `${tag}_t${String(t).replace('.', '_')}.png`;
    if (t === 2.2 || t === 3.8) await page.screenshot({ path: path.join(OUT_DIR, fname) });
    snaps.push({ t, ...sc });
  }
  const bossVis = stage.endsWith('-25') || ['2-15', '2-20', '3-5', '3-10', '3-15', '3-20', '4-5', '4-10', '4-15', '4-20'].includes(stage)
    ? await checkBossPixelVisibility(page) : null;
  await b.close();
  const out = { tag, race, stage, W, H, SAYFA, kur, stRes, err, err404, bossVis, snaps };
  fs.writeFileSync(path.join(OUT_DIR, `${tag}.json`), JSON.stringify(out, null, 2));
  const last = snaps.at(-1);
  const hero = last.units.find(u => u.kind === 'hero');
  const boss = last.units.find(u => u.kind === 'boss');
  const mobs = last.units.filter(u => u.kind === 'mob');
  console.log(JSON.stringify({
    tag, stage, vp: `${W}x${H}`, zemin: last.zemin, R: last.backdropR,
    heroHPct: hero?.bbox.hPct, mobHPcts: mobs.map(m => m.bbox.hPct), bossHPct: boss?.bbox.hPct,
    bossDistProj: boss?.distProj, bossInFront: boss?.inFrontOfBackdrop,
    bossPixelVis: bossVis?.pixelVisible, bossDiffPx: bossVis?.diffPx,
    paintedBbossPx: bossVis?.paintedBbossPx, paintedSkillsPx: bossVis?.paintedSkillsPx,
    bossEscortOverlapPct: last.bossEscortOverlapPct,
    hudOverlaps: last.hudOverlaps, uiOverlaps: last.uiOverlaps,
    err404,
  }));
  return out;
}

async function runO7O8(race, W, H, tag) {
  const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const { kur, err, err404 } = await setupPlayer(page, race, 25);
  await startStage(page, '1-3');
  const t0 = Date.now();
  const timeline = [];
  for (const t of [0.3, 0.9, 1.5, 2.2, 3.5]) {
    const w = t * 1000 - (Date.now() - t0);
    if (w > 0) await page.waitForTimeout(w);
    const sc = await inspectScene(page);
    if (t === 1.5 || t === 3.5) await page.screenshot({ path: path.join(OUT_DIR, `${tag}_t${String(t).replace('.', '_')}.png`) });
    timeline.push({ t, bopen: !!sc.ui.bopen, huds: sc.hudsCount, foes: sc.units.filter(u => u.kind !== 'hero' && u.rootVis).length, heroHPct: sc.units.find(u => u.kind === 'hero')?.bbox.hPct, uiOverlaps: sc.uiOverlaps });
  }
  const iz = [];
  for (let i = 0; i < 450; i++) {
    const s = await page.evaluate(() => {
      const e = document.querySelector('#btgt');
      const sonuc = !!document.querySelector('#modal .p25bres');
      const ban = document.querySelector('.banner')?.textContent?.slice(0, 40) || '';
      return { gizli: !e || e.hidden, txt: e?.textContent?.slice(0, 40) || '', sonuc, ban, foes: [...document.querySelectorAll('.hud.B')].length };
    });
    iz.push({ t: +((Date.now() - t0) / 1000).toFixed(2), ...s });
    if (s.sonuc) break;
    await page.waitForTimeout(100);
  }
  await b.close();
  const gizli = iz.filter(x => x.gizli && !x.sonuc);
  const out = { tag, race, stage: '1-3', W, H, SAYFA, kur, err, err404, timeline, btgtGizliSayisi: gizli.length, btgtGizliIlk: gizli.slice(0, 5), sonuc: iz.at(-1) };
  fs.writeFileSync(path.join(OUT_DIR, `${tag}.json`), JSON.stringify(out, null, 2));
  console.log(JSON.stringify({ tag, stage: '1-3', btgtGizliSayisi: gizli.length, timeline, err404 }));
  return out;
}

async function runBossSweep(race, W, H, stagesArg = null) {
  const BOSS_STAGES = stagesArg ? stagesArg.split(',') : ['1-25', '2-15', '2-20', '2-25', '3-5', '3-10', '3-15', '3-20', '3-25', '4-5', '4-10', '4-15', '4-20', '4-25'];
  const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const { kur, err, err404 } = await setupPlayer(page, race, 65);
  const results = [];
  for (const st of BOSS_STAGES) {
    await page.evaluate(async () => {
      const C = await import('/js/ui-core.js');
      try { await C.ACT.hub(); } catch {}
    });
    await page.waitForTimeout(400);
    await startStage(page, st);
    await page.waitForTimeout(5000);
    const sc = await inspectScene(page);
    const bossVis = await checkBossPixelVisibility(page);
    await page.screenshot({ path: path.join(OUT_DIR, `boss_${st}_${race}_${W}x${H}.png`) });
    const boss = sc.units.find(u => u.kind === 'boss');
    const hero = sc.units.find(u => u.kind === 'hero');
    const row = {
      stage: st, zemin: sc.zemin, R: sc.backdropR,
      bossPos: boss?.pos, bossDistProj: boss?.distProj, bossInFront: boss?.inFrontOfBackdrop,
      bossHPct: boss?.bbox.hPct, heroHPct: hero?.bbox.hPct,
      bossPixelVis: bossVis.pixelVisible, bossDiffPx: bossVis.diffPx,
      paintedBbossPx: bossVis.paintedBbossPx, paintedSkillsPx: bossVis.paintedSkillsPx,
      bossEscortOverlapPct: sc.bossEscortOverlapPct,
      bossClipped: boss?.clipped, hudOverlaps: sc.hudOverlaps, uiOverlaps: sc.uiOverlaps,
    };
    results.push(row);
    console.log(JSON.stringify(row));
    await page.evaluate(async () => {
      const C = await import('/js/ui-core.js');
      try { const ret = document.querySelector('[data-a="retreat"]'); if (ret) ret.click(); } catch {}
      try { await C.ACT.hub(); } catch {}
    });
    await page.waitForTimeout(300);
  }
  await b.close();
  fs.writeFileSync(path.join(OUT_DIR, `boss_sweep_${race}_${W}x${H}.json`), JSON.stringify({ race, W, H, SAYFA, kur, err, err404, results }, null, 2));
}

async function runBopenBosscard(race, stage, W, H, tag) {
  const b = await launchBrowser();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const { kur, err } = await setupPlayer(page, race, 65);
  await startStage(page, stage);
  const t0 = Date.now();
  const samples = [];
  let overlapShot = false, sawBossCard = false;
  for (let i = 0; i < 140; i++) {
    const s = await page.evaluate(() => {
      const r = sel => {
        const e = document.querySelector(sel);
        if (!e || e.hidden || getComputedStyle(e).display === 'none' || +getComputedStyle(e).opacity < 0.05) return null;
        const b = e.getBoundingClientRect();
        return b.width > 0 ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null;
      };
      const bo = r('.bopen'), bc = r('.bosscard');
      let inter = 0;
      if (bo && bc) {
        const ox = Math.max(0, Math.min(bo.x + bo.w, bc.x + bc.w) - Math.max(bo.x, bc.x));
        const oy = Math.max(0, Math.min(bo.y + bo.h, bc.y + bc.h) - Math.max(bo.y, bc.y));
        inter = ox * oy;
      }
      return { bopen: bo, bosscard: bc, bothVisible: !!(bo && bc), rectOverlapPx2: inter };
    });
    const t = +((Date.now() - t0) / 1000).toFixed(2);
    samples.push({ t, ...s });
    if (s.bosscard) sawBossCard = true;
    if (s.bothVisible && !overlapShot) {
      overlapShot = true;
      await page.screenshot({ path: path.join(OUT_DIR, `${tag}_overlap.png`) });
    }
    if (sawBossCard && !s.bosscard && !s.bopen) break;
    await page.waitForTimeout(100);
  }
  await b.close();
  const both = samples.filter(x => x.bothVisible);
  const rectOv = samples.filter(x => x.rectOverlapPx2 > 0);
  const out = {
    tag, race, stage, W, H, SAYFA, kur, err,
    bopenRange: [samples.find(x => x.bopen)?.t ?? null, [...samples].reverse().find(x => x.bopen)?.t ?? null],
    bosscardRange: [samples.find(x => x.bosscard)?.t ?? null, [...samples].reverse().find(x => x.bosscard)?.t ?? null],
    bothVisibleCount: both.length,
    bothVisibleMsApprox: both.length * 100,
    rectOverlapCount: rectOv.length,
    maxRectOverlapPx2: Math.max(0, ...samples.map(x => x.rectOverlapPx2)),
    samples,
  };
  fs.writeFileSync(path.join(OUT_DIR, `${tag}.json`), JSON.stringify(out, null, 2));
  console.log(JSON.stringify({
    tag, bopenRange: out.bopenRange, bosscardRange: out.bosscardRange,
    bothVisibleCount: out.bothVisibleCount, rectOverlapCount: out.rectOverlapCount,
    maxRectOverlapPx2: out.maxRectOverlapPx2, errCount: err.length,
  }));
}

if (MODE === 'single') {
  const [, , race = 'sancak', stage = '1-25', W = '880', H = '406', tag = 'run'] = ARGS;
  await runSingle(race, stage, +W, +H, tag);
} else if (MODE === 'o7_o8') {
  const [, , race = 'sancak', W = '880', H = '406', tag = 'o7_o8'] = ARGS;
  await runO7O8(race, +W, +H, tag);
} else if (MODE === 'boss_sweep') {
  const [, , race = 'sancak', W = '880', H = '406', stagesArg = null] = ARGS;
  await runBossSweep(race, +W, +H, stagesArg);
} else if (MODE === 'bopen_bosscard') {
  const [, , race = 'sancak', stage = '1-25', W = '880', H = '406', tag = 'bopen_bc'] = ARGS;
  await runBopenBosscard(race, stage, +W, +H, tag);
}
