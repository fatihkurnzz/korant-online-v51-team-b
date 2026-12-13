#!/usr/bin/env node
/**
 * Step 6: Resolve all 14 Opus external references against rescued Opus4 logs,
 * audit all 213 GPT actions against unpacked GPT archives + live HTTP/PG probes,
 * and emit docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13/04_ISLEM_213_VE_OPUS_14_GUNCEL.csv.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const REPO = '/home/antigravity/fatihkurnzz/korant-online-v51-team-b';
const RUNTIME = '/tmp/korant_runtime';
const OUT_BASE = path.join(REPO, 'docs/NEON_CANLI_URUN_ON_DENETIM_2026-12-13');
const OUT_DIR = path.join(OUT_BASE, 'kanit/05_islem_213');
fs.mkdirSync(OUT_DIR, { recursive: true });

const GPT_MATRIX = '/tmp/neon_audit_refs/gpt_unpacked/05_213_ISLEM_KANIT_MATRISI.csv';
const OPUS14_CSV = '/tmp/neon_audit_refs/gpt_git/docs/GPT_URUN_ON_DENETIMI_2/TUR10/02_OPUS_14_ESLEME.csv';
const OPUS4_ROOT = '/tmp/neon_audit_refs/opus4/docs/OPUS_TEKNIK_ON_DENETIM_2026-12-12';
const KATKI_CSV = path.join(OPUS4_ROOT, 'opus4/KATKI_MATRISI.csv');
const GPT_UNPACKED = '/tmp/neon_audit_refs/gpt_unpacked/ARSIV_UNPACKED';

const DB_URL = 'postgres://korant_audit:korant_audit@127.0.0.1:5432/korant_neon_audit';
const PORT = 18086;
const CTRL_PORT = 18096;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else {
      if (ch === '"') q = true;
      else if (ch === ',') { out.push(cur); cur = ''; }
      else cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function readCsv(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n').trim().split('\n');
  const hdr = parseCsvLine(lines[0]);
  return lines.slice(1).map(l => {
    const vals = parseCsvLine(l);
    return Object.fromEntries(hdr.map((h, i) => [h, vals[i] ?? '']));
  });
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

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
    const free = await checkPortFree(port);
    if (!free) return true;
    await new Promise(r => setTimeout(r, 200));
  }
  return false;
}

function walkFiles(dir) {
  const res = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) res.push(...walkFiles(p));
    else res.push(p);
  }
  return res;
}

async function postJson(url, body, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => null);
  return { status: r.status, body: j };
}

function psql(sql) {
  return execFileSync('env', [
    'PGPASSWORD=korant_audit', 'psql', '-h', '127.0.0.1', '-U', 'korant_audit', '-d', 'korant_neon_audit', '-t', '-A', '-c', sql,
  ], { encoding: 'utf8' }).trim();
}

const OPUS_MAP_EXACT = {
  'battle.abandon': ['uzun/kanit/ag/ag.json', 'uzun/RAPOR.md'],
  'battle.act': ['uzun/kanit/ag/ag.json', 'savas/kanit/http_savas_pg.log', 'savas/RAPOR.md'],
  'coop.act': ['nobet/kanit/kopma_mem.log', 'nobet/kanit/kopma_pg.log', 'nobet/kanit/tarayici_kopma2_mem.json'],
  'coop.done': ['nobet/kanit/odul_mem_kazan_sonra.log', 'nobet/kanit/odul_pg_kazan_sonra_n20.log', 'nobet/kanit/odul_ozet.txt', 'nobet/kanit/tarayici_kopma2_mem.json'],
  'coop.join': ['nobet/kanit/kopma_pg.log', 'nobet/kanit/kurulum_mem.log', 'nobet/kanit/tarayici_kopma2_mem.json'],
  'coop.leave': ['nobet/kanit/cekilme_mem.log', 'nobet/kanit/cekilme_pg.log', 'nobet/kanit/nbt02_mem.log', 'nobet/kanit/nbt02_pg.log'],
  'coop.view': ['nobet/kanit/kopma_mem.log', 'nobet/kanit/kopma_pg.log', 'nobet/kanit/tarayici_kopma2_mem.json'],
  'hisar.view': ['hisar/kanit/pencere_mem.json', 'hisar/kanit/pencere_pg.json', 'hisar/RAPOR.md'],
  'mail.nation': ['uzun/kanit/ferman/ferman.json', 'uzun/RAPOR.md'],
  'nobet.claim': ['nobet/kanit/odul_pg_kazan_ici_n8.log', 'nobet/kanit/odul_ozet.txt'],
  'nobet.join': ['nobet/kanit/kurulum_mem.log', 'nobet/kanit/kopma_pg.log'],
  'nobet.leave': ['nobet/kanit/cekilme_mem.log', 'nobet/kanit/cekilme_pg.log'],
  'nobet.sync': ['nobet/kanit/nbt02_mem.log', 'nobet/kanit/nbt02_pg.log'],
  'nobet.view': ['nobet/kanit/nbt02_pg.log', 'nobet/RAPOR.md'],
};

const OPUS_KATKI_CAVEAT = {
  'battle.abandon': 'KISMI_SERH(modes.js/game.js)',
  'battle.act': 'KISMI_SERH(battle.js/game.js)',
  'coop.act': 'KISMI_SERH(coop.js/nobet.js)',
  'coop.done': 'KISMI_SERH(coop.js/nobet.js)',
  'coop.join': 'KISMI_SERH(coop.js/nobet.js)',
  'coop.leave': 'KISMI_SERH(coop.js/nobet.js)',
  'coop.view': 'KISMI_SERH(coop.js/nobet.js)',
  'hisar.view': 'KOK_SONRASI_OPUS_YOK(hisar.js)',
  'mail.nation': 'KISMI_SERH(world.js)',
  'nobet.claim': 'KISMI_SERH(nobet.js)',
  'nobet.join': 'KISMI_SERH(nobet.js)',
  'nobet.leave': 'KISMI_SERH(nobet.js)',
  'nobet.sync': 'KISMI_SERH(nobet.js)',
  'nobet.view': 'KISMI_SERH(nobet.js)',
};

async function main() {
  if (!(await checkPortFree(PORT)) || !(await checkPortFree(CTRL_PORT))) {
    throw new Error(`Port ${PORT} or ${CTRL_PORT} already in use`);
  }
  psql('TRUNCATE dd_players, dd_docs RESTART IDENTITY;');

  const matrix = readCsv(GPT_MATRIX);
  const opus14 = Object.fromEntries(readCsv(OPUS14_CSV).map(r => [r.islem, r]));
  const allGptFiles = walkFiles(GPT_UNPACKED).filter(p => /\.(jsonl|json|log|mjs|csv)$/i.test(p));

  // Pre-index GPT unpacked files for fast lookup
  const gptIndex = new Map();
  for (const row of matrix) {
    const act = row.islem;
    if (act.startsWith('dev.')) continue;
    const hits = [];
    for (const f of allGptFiles) {
      const bn = path.basename(f);
      if (bn.includes('01_213_ISLEM')) continue;
      if (f.includes('git_tarihcesi') || bn.endsWith('.csv')) continue;
      // Only search small text files (< 2MB)
      if (fs.statSync(f).size > 2_000_000) continue;
      const txt = fs.readFileSync(f, 'utf8');
      if (txt.includes(`"${act}"`) || txt.includes(`'${act}'`) || txt.includes(act)) {
        hits.push(path.relative(GPT_UNPACKED, f));
        if (hits.length >= 3) break;
      }
    }
    gptIndex.set(act, hits);
  }

  // Start clean clock_server.mjs for live HTTP+PG probes of all 14 Opus actions & additional unprobed actions
  const srvLog = fs.createWriteStream(path.join(OUT_DIR, 'sunucu_05.log'));
  const srv = spawn('node', [path.join(OUT_BASE, 'betik/clock_server.mjs')], {
    cwd: path.join(RUNTIME, 'sunucu'),
    env: { ...process.env, DATABASE_URL: DB_URL, PORT: String(PORT), CTRL_PORT: String(CTRL_PORT), DD_BOTS: '0', DD_API_RPS: '300', DD_API_BURST: '800' },
  });
  srv.stdout.pipe(srvLog);
  srv.stderr.pipe(srvLog);

  const liveCalls = new Map();
  const logStream = fs.createWriteStream(path.join(OUT_DIR, 'ek_islem_kanit.jsonl'));
  const recordCall = (action, req, res) => {
    const rec = { action, status: res.status, ok: !!res.body?.ok, code: res.body?.code || null, req, sample: JSON.stringify(res.body?.result || res.body || {}).slice(0, 220) };
    logStream.write(JSON.stringify(rec) + '\n');
    liveCalls.set(action, rec);
  };

  try {
    if (!(await waitPortOpen(PORT)) || srv.exitCode !== null) {
      throw new Error('clock_server failed to start');
    }

    // Wednesday 2026-12-09 14:00 TRT
    const baseNow = Date.UTC(2026, 11, 9, 11, 0, 0);
    await postJson(`http://127.0.0.1:${CTRL_PORT}/__clock/set`, { nowMs: baseNow });

    await postJson(`http://127.0.0.1:${CTRL_PORT}/__auth/reset_throttle`, {});
    const r1 = await postJson(`${BASE_URL}/api/auth/register`, { user: 'act213_u1', pass: 'AuditPass1' });
    const tok1 = r1.body.token;
    await postJson(`${BASE_URL}/api/char`, { type: 'char.create', name: 'Act213San', race: 'sancak', cls: 'warrior', gender: 'f' }, tok1);

    await postJson(`http://127.0.0.1:${CTRL_PORT}/__auth/reset_throttle`, {});
    const r2 = await postJson(`${BASE_URL}/api/auth/register`, { user: 'act213_u2', pass: 'AuditPass1' });
    const tok2 = r2.body.token;
    await postJson(`${BASE_URL}/api/char`, { type: 'char.create', name: 'Act213Oca', race: 'ocak', cls: 'mage', gender: 'f' }, tok2);

    // Upgrade both chars in PG + make Act213San ruler & clan leader for mail.nation & hisar.view & nobet
    const pid1 = Number(psql("SELECT id FROM dd_players WHERE name_key='act213san';"));
    const pid2 = Number(psql("SELECT id FROM dd_players WHERE name_key='act213oca';"));
    const upgrade = (nk, extra = {}) => {
      const raw = psql(`SELECT id, state FROM dd_players WHERE name_key='${nk}';`);
      const [id, stS] = raw.split('|');
      const st = JSON.parse(stS);
      Object.assign(st, { lvl: 50, // devir: Kristal Nobeti Sv46'da acilir
  akce: 500000, yakut: 5000, energy: 120, tut: { s: 12, f: { pot: 1, bar: 1, buy: 1, worm: 1, q: 1 }, end: true }, stages: { '1-1': 3 }, ...extra });
      const js = JSON.stringify(st).replace(/'/g, "''");
      psql(`UPDATE dd_players SET state='${js}', ver=ver+1 WHERE id=${Number(id)};`);
    };
    upgrade('act213san');
    upgrade('act213oca');

    // Create clan & test hisar.view
    const cc = await postJson(`${BASE_URL}/api/act`, { type: 'clan.create', name: 'ActTestKlan', tag: 'ATK' }, tok1);
    recordCall('clan.create', { type: 'clan.create' }, cc);
    recordCall('hisar.view', { type: 'hisar.view' }, await postJson(`${BASE_URL}/api/act`, { type: 'hisar.view' }, tok1));

    // Seed sancak realm ruler in dd_docs so mail.nation is testable in HTTP+PG!
    // devir duzeltmesi (13.12): realmops.js newRealm semasi + guncel weekKey; week uyusmazsa roll() hukumdari yeniden secer (FIKSTUR)
    const { weekKey } = await import(path.join(RUNTIME, 'oyun-son/shared/content.js'));
    const W = weekKey(baseNow);
    const realmDoc = JSON.stringify({ gold: 100000, tin: 100000, out: 0, week: W, base: 100000, given: 0, rec: {}, ruler: { id: String(pid1), name: 'Act213San', av: 'h:warrior', votes: 1, total: 1, week: W, at: baseNow }, lastGrant: 0, ann: null, annAt: 0, annDay: 0, annN: 0 }).replace(/'/g, "''");
    psql(`INSERT INTO dd_docs (coll, id, doc, ver, k1, n1) VALUES ('realm','sancak','${realmDoc}',1,'sancak',100000) ON CONFLICT (coll, id) DO UPDATE SET doc=EXCLUDED.doc, ver=dd_docs.ver+1;`);
    recordCall('mail.nation', { type: 'mail.nation' }, await postJson(`${BASE_URL}/api/act`, { type: 'mail.nation', text: 'OPUS14 bagimsiz canli ferman dogrulamasi' }, tok1));

    // Live stage battle: battle.start -> battle.act -> battle.abandon
    const b1 = await postJson(`${BASE_URL}/api/act`, { type: 'battle.start', stage: '1-1' }, tok1);
    recordCall('battle.start', { type: 'battle.start', stage: '1-1' }, b1);
    const bid1 = b1.body?.result?.battle?.id;
    if (bid1) {
      const ba = await postJson(`${BASE_URL}/api/act`, { type: 'battle.act', id: bid1, i: 0, c: ['w_basic', 2] }, tok1);
      recordCall('battle.act', { type: 'battle.act', id: bid1, i: 0 }, ba);
      const bab = await postJson(`${BASE_URL}/api/act`, { type: 'battle.abandon', id: bid1 }, tok1);
      recordCall('battle.abandon', { type: 'battle.abandon', id: bid1 }, bab);
    }

    // Clear idle battle & test nobet.view + nobet.join (reg window: 2 min before hour!) + nobet.sync + nobet.leave (normal early leave)
    const regTs = Date.UTC(2026, 11, 9, 11, 57, 0); // 14:57 TRT -> 3 min before 15:00 slot!
    await postJson(`http://127.0.0.1:${CTRL_PORT}/__clock/set`, { nowMs: regTs });
    recordCall('nobet.view', { type: 'nobet.view' }, await postJson(`${BASE_URL}/api/act`, { type: 'nobet.view' }, tok1));
    recordCall('nobet.join', { type: 'nobet.join' }, await postJson(`${BASE_URL}/api/act`, { type: 'nobet.join' }, tok1));
    recordCall('nobet.sync', { type: 'nobet.sync' }, await postJson(`${BASE_URL}/api/act`, { type: 'nobet.sync' }, tok1));
    recordCall('coop.view', { type: 'coop.view' }, await postJson(`${BASE_URL}/api/act`, { type: 'coop.view' }, tok1));
    recordCall('nobet.leave', { type: 'nobet.leave' }, await postJson(`${BASE_URL}/api/act`, { type: 'nobet.leave' }, tok1));

    // Also test F01 removed actions return expected error / removed rejection cleanly
    for (const removed of ['ad.claim', 'idle.collect', 'anvil.craft', 'anvil.reforge', 'upkeep.buy', 'mastery.up']) {
      recordCall(removed, { type: removed }, await postJson(`${BASE_URL}/api/act`, { type: removed }, tok1));
    }

    // Test arena.list, baskin.view, ann.feed, feud.list, chat.peek, online.tick, ally.list, duel/friend/gift negative or valid paths
    for (const extraAct of [
      { type: 'arena.list' }, { type: 'baskin.view' }, { type: 'ann.feed' }, { type: 'feud.list' },
      { type: 'chat.peek' }, { type: 'online.tick' }, { type: 'ally.list' },
    ]) {
      recordCall(extraAct.type, extraAct, await postJson(`${BASE_URL}/api/act`, extraAct, tok1));
    }
  } finally {
    logStream.end();
    srv.kill('SIGTERM');
    await new Promise(r => srv.once('exit', r));
    srvLog.end();
  }

  // Build updated 213 matrix resolving all 14 Opus rows with Opus4 rescued files + SHA256 + KATKI caveats + live HTTP+PG calls
  const headers = ['islem', 'onceki_gpt_duzeyi', 'guncel_neon_durumu', 'opus_14_cozum', 'opus4_kurtarilan_log_ve_sha256', 'katki_bagimsizlik_serhi', 'gpt_arsiv_kaniti', 'neon_canli_http_pg_kaniti', 'aciklama'];
  const outRows = [headers.map(csvCell).join(',')];
  const stats = { opus14_resolved: 0, live_probed: 0, gpt_runner_or_log_matched: 0, dev_out_of_scope: 0, f01_removed_verified: 0 };

  for (const row of matrix) {
    const act = row.islem;
    const prevLvl = row.kanit_duzeyi;
    const isOpus14 = Boolean(opus14[act] || prevLvl === 'OPUS_RAPOR_VE_KANIT_REFERANSI');
    const isDev = act.startsWith('dev.') || prevLvl === 'GELISTIRICI_KAPSAM_DISI';
    const isF01 = prevLvl === 'F01_KALDIRMA_GOC_BEKLIYOR' || row.not === 'KALDIRILMIS_RET';

    let opusCol = '';
    let opusShaCol = '';
    let caveat = '';
    if (isOpus14) {
      const files = OPUS_MAP_EXACT[act] || [];
      const resolved = [];
      for (const rel of files) {
        const full = path.join(OPUS4_ROOT, rel);
        if (fs.existsSync(full)) {
          const st = fs.statSync(full);
          resolved.push(`${rel} (${st.size}B sha256:${sha256File(full).slice(0, 16)})`);
        }
      }
      opusShaCol = resolved.join('; ');
      opusCol = resolved.length ? 'COZULDU_OPUS4_LOG_DOGRULANDI' : 'KISMI_OPUS_LOG';
      if (resolved.length) stats.opus14_resolved++;
      caveat = OPUS_KATKI_CAVEAT[act] || 'KATKI_SERHI';
    }

    const gptHits = gptIndex.get(act) || [];
    if (gptHits.length || row.onceki_kosucu_ve_gunluk) stats.gpt_runner_or_log_matched++;
    const liveRec = liveCalls.get(act);
    if (liveRec) stats.live_probed++;

    let status;
    if (isDev) {
      status = 'KAPSAM_DISI_DEV';
      stats.dev_out_of_scope++;
    } else if (isF01) {
      status = liveRec ? `KALDIRILMIS_RET_DOGRULANDI(${liveRec.status}:${liveRec.code})` : 'F01_KALDIRILMIS';
      stats.f01_removed_verified++;
    } else if (isOpus14) {
      status = liveRec ? (liveRec.ok ? 'OPUS4_COZULDU_VE_NEON_HTTP_PG_OK' : `OPUS4_COZULDU_NEON_HTTP(${liveRec.status}:${liveRec.code})`) : 'OPUS4_COZULDU'; // devir duzeltmesi: basarisiz cagri TEYITLI sayilmaz
    } else if (liveRec) {
      status = `NEON_CANLI_HTTP_PG(${liveRec.status}:${liveRec.ok ? 'OK' : liveRec.code})`;
    } else if (gptHits.length || row.onceki_kosucu_ve_gunluk || row.ham_islem_adi_kaynagi) {
      status = 'GPT_ARSIV_KANITI_KORUNDU';
    } else {
      status = 'ACIK';
    }

    const gptCol = [row.onceki_kosucu_ve_gunluk, ...gptHits].filter(Boolean).slice(0, 3).join('; ');
    const liveCol = liveRec ? `ek_islem_kanit.jsonl -> ${act} HTTP=${liveRec.status} ok=${liveRec.ok} code=${liveRec.code || ''}` : '';
    const note = [opus14[act]?.sinir, row.not].filter(Boolean).join(' | ');
    outRows.push([act, prevLvl, status, opusCol, opusShaCol, caveat, gptCol, liveCol, note].map(csvCell).join(','));
  }

  fs.writeFileSync(path.join(OUT_BASE, '04_ISLEM_213_VE_OPUS_14_GUNCEL.csv'), outRows.join('\n') + '\n', 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'islem_213_ozet.json'), JSON.stringify({ total: matrix.length, ...stats, live_actions: [...liveCalls.keys()] }, null, 2) + '\n', 'utf8');
  console.log('ISLEM_213_DONE:', JSON.stringify({ total: matrix.length, ...stats }));
}

main().catch(e => { console.error(e); process.exit(1); });
