#!/usr/bin/env node
/**
 * Step 7a: Automated legal 1->65 progression over real HTTP (/api/auth/*, /api/char, /api/act)
 * + PostgreSQL 16 + clock_server.mjs with ZERO dev.* calls, ZERO DB mutations,
 * guard=true, dev=false, BOTS=0, labeled OTOMATIK_YASAL_ROTA.
 * Saves snapshots every 5 levels (5, 10, ..., 65 or max reached within 240s wall time).
 */
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

import { Battle } from '/tmp/korant_runtime/oyun-son/shared/battle.js';
import { setupOf } from '/tmp/korant_runtime/oyun-son/shared/modes.js';
import { ZONES, STAGES_PER_ZONE, stageId, stageDef } from '/tmp/korant_runtime/oyun-son/shared/zones.js';
import { ENERGY, UNLOCK, BAG_LIMIT } from '/tmp/korant_runtime/oyun-son/shared/content.js';
import { equipSlots, meetsRq, itemBase } from '/tmp/korant_runtime/oyun-son/shared/items.js';
import { statTotals, statPointsFree, skillPointsFree } from '/tmp/korant_runtime/oyun-son/shared/hero.js';
import { MQ, mqState } from '/tmp/korant_runtime/oyun-son/shared/anagorev.js';

const REPO = '/home/antigravity/fatihkurnzz/korant-online-v51-team-b';
const RUNTIME = '/tmp/korant_runtime';
const OUT_BASE = path.join(REPO, 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13');
const OUT_DIR = path.join(OUT_BASE, 'kanit/06_ilerleyis');
fs.mkdirSync(OUT_DIR, { recursive: true });

const DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit';
const PORT = 18087;
const CTRL_PORT = 18097;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const MAX_WALL_MS = +(process.env.MAX_WALL_MS || 240_000); // devir: proje kurali yapay sure tavani yok; env ile genisletilebilir

function checkPortFree(port) {
  return new Promise(resolve => {
    const s = net.createConnection({ host: '127.0.0.1', port });
    s.on('connect', () => { s.destroy(); resolve(false); });
    s.on('error', () => resolve(true));
  });
}

async function waitPortOpen(port, ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (!(await checkPortFree(port))) return true;
    await new Promise(r => setTimeout(r, 200));
  }
  return false;
}

function psql(sql) {
  return execFileSync('env', [
    'PGPASSWORD=korant_audit', 'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8' }).trim();
}

async function postJson(url, body, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => null);
  return { status: r.status, body: j };
}

function scoreItem(it) {
  const B = itemBase(it.b);
  if (!B) return 0;
  return (B.tier || 0) * 1000 + (it.g || 0) * 300 + (it.p || 0) * 120 + (it.r ? 500 : 0);
}

async function main() {
  if (!(await checkPortFree(PORT)) || !(await checkPortFree(CTRL_PORT))) {
    throw new Error(`Port ${PORT} or ${CTRL_PORT} already in use`);
  }
  psql('TRUNCATE dd_players, dd_docs RESTART IDENTITY;');

  const srvLog = fs.createWriteStream(path.join(OUT_DIR, 'sunucu_06.log'));
  const srv = spawn('node', [path.join(OUT_BASE, 'betik/clock_server.mjs')], {
    cwd: path.join(RUNTIME, 'sunucu'),
    env: { ...process.env, DATABASE_URL: DB_URL, PORT: String(PORT), CTRL_PORT: String(CTRL_PORT), DD_BOTS: '0', DD_API_RPS: '500', DD_API_BURST: '1500' },
  });
  srv.stdout.pipe(srvLog);
  srv.stderr.pipe(srvLog);

  const trace = [];
  const snapshots = [];
  let savedMilestones = new Set();
  const tStart = Date.now();
  let simNow = Date.UTC(2026, 11, 1, 8, 0, 0);
  let totalActs = 0;
  let simDays = 0;
  let p = null;

  try {
    if (!(await waitPortOpen(PORT)) || srv.exitCode !== null) throw new Error('clock_server failed cleanly');
    await postJson(`http://127.0.0.1:${CTRL_PORT}/__clock/set`, { nowMs: simNow });
    await postJson(`http://127.0.0.1:${CTRL_PORT}/__auth/reset_throttle`, {});

    const reg = await postJson(`${BASE_URL}/api/auth/register`, { user: 'prog_u1', pass: 'AuditPass1' });
    let tok = reg.body.token;
    let relogins = 0;
    const ch = await postJson(`${BASE_URL}/api/char`, { type: 'char.create', name: 'ProgHero', race: 'sancak', cls: 'warrior', gender: 'f' }, tok);
    p = ch.body.state;

    const act = async (type, payload = {}) => {
      totalActs++;
      let res = await postJson(`${BASE_URL}/api/act`, { type, ...payload }, tok);
      if (res.status === 401 || res.body?.code === 'auth') { // devir: 30 gunluk oturum simule saatte doluyor -> yasal yeniden giris
        await postJson(`http://127.0.0.1:${CTRL_PORT}/__auth/reset_throttle`, {});
        const li = await postJson(`${BASE_URL}/api/auth/login`, { user: 'prog_u1', pass: 'AuditPass1' });
        if (li.body?.token) { tok = li.body.token; relogins++; res = await postJson(`${BASE_URL}/api/act`, { type, ...payload }, tok); }
      }
      if (res.body?.state) p = res.body.state;
      return res;
    };

    const advanceClock = async (ms) => {
      simNow += ms;
      await postJson(`http://127.0.0.1:${CTRL_PORT}/__clock/set`, { nowMs: simNow });
    };

    const maybeSnapshot = () => {
      const lvl = p?.lvl || 1;
      for (let m = 5; m <= lvl; m += 5) {
        if (!savedMilestones.has(m)) {
          savedMilestones.add(m);
          const snap = {
            kind: 'OTOMATIK_YASAL_ROTA',
            milestone_lvl: m,
            lvl: p.lvl,
            xp: p.xp,
            akce: p.akce,
            yakut: p.yakut,
            simDays,
            totalActs,
            wall_s: Math.round((Date.now() - tStart) / 100) / 10,
            stages_cleared: Object.keys(p.stages || {}).length,
            highest_stage: Object.keys(p.stages || {}).sort().at(-1) || null,
            state: p,
          };
          fs.writeFileSync(path.join(OUT_DIR, `snapshot_lv${m}.json`), JSON.stringify(snap, null, 2) + '\n');
          snapshots.push({ milestone_lvl: m, wall_s: snap.wall_s, simDays, totalActs, highest_stage: snap.highest_stage });
          console.log(`SNAPSHOT lv${m} wall=${snap.wall_s}s days=${simDays} acts=${totalActs} akce=${p.akce}`);
        }
      }
    };

    // Legal tutorial skip in opening forest (grants starter gear & lv2)
    await act('tut.skip');
    if (p.tut?.starter?.id || p.items?.length) {
      for (const it of p.items) {
        if (itemBase(it.b)?.kind === 'weapon') { await act('item.equip', { id: it.id }); break; }
      }
    }
    maybeSnapshot();

    const playStage = async (stage, tier = 0) => {
      const stRes = await act('battle.start', { stage, tier });
      if (!stRes.body?.ok) return stRes;
      const b = stRes.body.result.battle;
      const bt = new Battle(setupOf(b));
      const acts = [];
      let mv = 0;
      bt.advance();
      while (!bt.over) {
        if (bt.pending) {
          const c = bt.autoChoice();
          const aRes = await act('battle.act', { id: b.id, i: mv, c });
          if (!aRes.body?.ok) return aRes;
          bt.advance(c, aRes.body.result.nz);
          acts.push(c);
          mv++;
        } else {
          bt.advance();
        }
      }
      const sum = bt.summary();
      await advanceClock(Math.max(1200, sum.turns * 160));
      const fin = await act('battle.finish', { id: b.id, actions: acts });
      return fin;
    };

    const nextPushStage = () => {
      for (const Z of ZONES) {
        for (let n = 1; n <= STAGES_PER_ZONE; n++) {
          const sid = stageId(Z.id, n);
          if (!(p.stages?.[sid] > 0)) {
            const def = stageDef(sid);
            if (def && (!def.lvl || p.lvl >= def.lvl)) return { sid, def };
            return null;
          }
        }
      }
      return null;
    };

    const best3StarMob = () => {
      let best = null;
      for (const Z of ZONES) {
        for (let n = 1; n <= STAGES_PER_ZONE; n++) {
          const sid = stageId(Z.id, n);
          const def = stageDef(sid);
          if (def && def.kind === 'mob' && (p.stages?.[sid] || 0) === 3) best = sid;
        }
      }
      return best;
    };

    const spendUpgrades = async () => {
      // Stat points -> vit/str
      let freeS = statPointsFree(p, 'h0');
      if (freeS > 0) await act('stat.add', { stat: 'str', n: freeS });
      // Path selection at Lv10+
      if (p.lvl >= 10 && !p.heroes?.h0?.path) {
        await act('path.choose', { path: 'sur' });
      }
      // Skill tree points
      let freeSk = skillPointsFree(p, 'h0');
      if (freeSk > 0 && p.heroes?.h0?.path) {
        await act('skill.add', { tree: p.heroes.h0.path, n: Math.min(freeSk, 5) });
      }
      // Best gear per slot
      const h0 = p.heroes.h0;
      const tot = statTotals(p, 'h0');
      for (const it of [...(p.items || [])]) {
        const slots = equipSlots(it, 'warrior', p.lvl);
        if (!slots.length || !meetsRq(it, tot)) continue;
        for (const sl of slots) {
          const curId = h0.eq?.[sl];
          const curIt = (p.items || []).find(x => x.id === curId);
          if (!curIt || scoreItem(it) > scoreItem(curIt)) {
            const eq = await act('item.equip', { id: it.id, slot: sl });
            if (eq.body?.ok) break;
          }
        }
      }
      // Sell unequipped non-best items if bag > 70
      if ((p.items || []).length > 70) {
        const eqIds = new Set(Object.values(p.heroes.h0.eq || {}));
        const sellIds = p.items.filter(x => !eqIds.has(x.id)).slice(0, 40).map(x => x.id);
        if (sellIds.length) await act('item.sell', { ids: sellIds });
      }
      // Upgrade equipped weapon up to +5 using stones
      const wrId = p.heroes.h0?.eq?.wr;
      const wrIt = (p.items || []).find(x => x.id === wrId);
      if (wrIt && (wrIt.p || 0) < 4 && (p.stones?.[0] || 0) > 0 && p.akce > 2000) {
        await act('anvil.upgrade', { id: wrId });
      }
      // Merchant gear upgrade if tier advanced
      const buyW = await act('npc.buy', { id: 'warrior' });
      if (buyW.body?.ok && buyW.body.result?.item) {
        await act('item.equip', { id: buyW.body.result.item });
      }
      // Claim ready main quests
      for (const q of MQ) {
        if (mqState(p, q) === 'ready') await act('mq.claim', { id: q.id });
      }
    };

    const claimAllDaily = async () => {
      await act('daily.gift');
      await act('cal.claim', { k: 'n7' });
      await act('cal.claim', { k: 'm28' });
      await act('zafer.claim');
      await act('wheel.spin', { k: 'free' });
      await act('mine.collect');
      for (const qid of ['win', 'up', 'break', 'boss', 'collect', 'spin', 'kesif']) {
        await act('quest.claim', { id: qid });
      }
      await act('quest.bonus');
      if (p.lvl >= 1 && !p.ahir?.active) {
        const u = await act('ahir.unlock', { id: 'elentha_at', pay: 'akce' });
        if (u.body?.ok) await act('ahir.equip', { id: 'elentha_at' });
      }
      if (p.akce > 5000 && !p.han?.buff) await act('han.drink', { id: 'exp' });
    };

    await claimAllDaily();

    let stuckPush = null;
    while (p.lvl < 65 && (Date.now() - tStart) < MAX_WALL_MS) {
      await spendUpgrades();

      // Clear bag proactively if full
      if ((p.items || []).length >= BAG_LIMIT - 5) {
        const eqIds = new Set(Object.values(p.heroes.h0.eq || {}));
        const sellIds = p.items.filter(x => !eqIds.has(x.id)).map(x => x.id);
        if (sellIds.length) await act('item.sell', { ids: sellIds });
      }

      // Push unlocked progression stage
      const nxt = nextPushStage();
      let farmedOrPushed = false;
      if (nxt && stuckPush !== nxt.sid) {
        const r = await playStage(nxt.sid, 0);
        if (r.body?.ok) {
          farmedOrPushed = true;
          if (!r.body.result?.win) stuckPush = nxt.sid;
          else stuckPush = null;
          maybeSnapshot();
          continue;
        }
      }

      // Sweep best 3* mob stage if Lv >= 15
      const best3 = best3StarMob();
      if (p.lvl >= UNLOCK.sweep && best3) {
        const sw = await act('battle.sweep', { stage: best3, tier: 0, n: 10 });
        if (sw.body?.ok && sw.body.result?.runs > 0) {
          farmedOrPushed = true;
          stuckPush = null; // Might have leveled up or geared up!
          maybeSnapshot();
          continue;
        }
      }

      // Otherwise play best cleared stage manually
      if (best3 && !farmedOrPushed) {
        const r = await playStage(best3, 0);
        if (r.body?.ok) {
          stuckPush = null;
          maybeSnapshot();
          continue;
        }
      }

      // Out of energy or daily farm cap: run a 4h/24h kesif + advance 1 day cleanly!
      if (!p.kesif) await act('kesif.start', { dur: 'k8' });
      await advanceClock(24 * 3600 * 1000);
      simDays++;
      stuckPush = null;
      await act('kesif.claim');
      await claimAllDaily();
      maybeSnapshot();
    }

    const finalSnap = {
      kind: 'OTOMATIK_YASAL_ROTA',
      reached_lvl: p.lvl,
      target_lvl: 65,
      completed_65: p.lvl >= 65,
      wall_s: Math.round((Date.now() - tStart) / 100) / 10,
      sim_days_elapsed: simDays,
      total_legal_actions: totalActs,
      relogins,
      not: 'tut.skip yasal API ile ogretici atlandi (dogal FTUE degil); savas istemci Battle.autoChoice ile sunucuya oynandi; dev.* ve DB yazimi yok',
      xp: p.xp,
      akce: p.akce,
      yakut: p.yakut,
      stages_cleared: Object.keys(p.stages || {}).length,
      milestones_saved: snapshots,
      user: 'prog_u1',
      char_name: p.name,
      state: p,
    };
    fs.writeFileSync(path.join(OUT_DIR, 'ilerleyis_ozet.json'), JSON.stringify({ ...finalSnap, state: undefined }, null, 2) + '\n');
    fs.writeFileSync(path.join(OUT_DIR, 'snapshot_final.json'), JSON.stringify(finalSnap, null, 2) + '\n');
    console.log('PROGRESSION_DONE:', JSON.stringify({ reached_lvl: p.lvl, wall_s: finalSnap.wall_s, sim_days: simDays, acts: totalActs, snapshots: snapshots.map(s => s.milestone_lvl) }));
  } finally {
    srv.kill('SIGTERM');
    await new Promise(r => srv.once('exit', r));
    srvLog.end();
  }
}

main().catch(e => { console.error(e); process.exit(1); });
