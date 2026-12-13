// External clock-controlled wrapper for unmodified /tmp/korant_runtime/sunucu/sunucu.mjs
// Never edits any product file. Exposes a separate control port for clock shifting & PG test reset/inspection.
import http from 'node:http';
import { createServer, makeStore } from '/tmp/korant_runtime/sunucu/sunucu.mjs';
import { _resetThrottle } from '/tmp/korant_runtime/sunucu/auth.mjs';

const PORT = +(process.env.PORT || 18082);
const CTRL_PORT = +(process.env.CTRL_PORT || 18092);
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

let clockOffsetMs = 0;
let fixedNow = null;
const clock = () => (fixedNow !== null ? fixedNow : Date.now() + clockOffsetMs);

const store = await makeStore({ databaseUrl: DATABASE_URL });
const server = createServer(store, {
  now: clock,
  bots: process.env.DD_BOTS !== '0',
  apiRps: +(process.env.DD_API_RPS ?? 25),
  apiBurst: +(process.env.DD_API_BURST ?? 80),
  sweepMs: +(process.env.DD_SWEEP_MS ?? 30000),
});

const ctrl = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8');
  let body = {};
  try { body = raw ? JSON.parse(raw) : {}; } catch {}
  const send = (code, obj) => {
    const b = JSON.stringify(obj);
    res.writeHead(code, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) });
    res.end(b);
  };
  if (req.url === '/__clock/get') {
    return send(200, { ok: true, now: clock(), fixedNow, clockOffsetMs });
  }
  if (req.url === '/__clock/set') {
    const fn = body.fixedNow !== undefined ? body.fixedNow : body.nowMs;
    if (fn !== undefined) fixedNow = fn === null ? null : Number(fn);
    if (body.offsetMs !== undefined) clockOffsetMs = Number(body.offsetMs);
    if (body.advanceMs !== undefined) {
      if (fixedNow !== null) fixedNow += Number(body.advanceMs);
      else clockOffsetMs += Number(body.advanceMs);
    }
    return send(200, { ok: true, now: clock(), fixedNow, clockOffsetMs });
  }
  if (req.url === '/__auth/reset_throttle') {
    _resetThrottle();
    return send(200, { ok: true });
  }
  send(404, { ok: false });
});

server.listen(PORT, '127.0.0.1', () => {
  ctrl.listen(CTRL_PORT, '127.0.0.1', () => {
    console.log(JSON.stringify({ ready: true, port: PORT, ctrlPort: CTRL_PORT, build: server.build, now: clock() }));
  });
});

const stop = async () => {
  server.close();
  ctrl.close();
  await store.close?.();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
