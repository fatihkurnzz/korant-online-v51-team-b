// Kısa yük/başarım ölçümü (docs/fable/GUVENLIK_DENETIMI.md §Yük): ayrı süreçte TEK sunucu örneği (bellek deposu, yapay dünya açık,
// istek freni kapalı; kayıt freni için DD_PROXY + oyuncu başına X-Forwarded-For), N eşzamanlı oyuncu × karışık işlem. Çıktı JSON: p50/p95/p99 gecikme, hata oranı,
// sunucu sürecinin bellek (VmRSS) artışı, ölçüm sırasında load average.
//   node test/sunucu/guvenlik-yuk.mjs [oyuncu=50] [tur=40]
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
import { Battle } from '../../oyun-son/shared/battle.js';

if (process.argv[2] === '--sunucu') {
  const { createServer } = await import('../../sunucu/sunucu.mjs'); const { MemoryStore } = await import('../../oyun-son/shared/memstore.js');
  const S = createServer(new MemoryStore(), { bots: true, static: false, sweepMs: 30000, build: 'yuk', apiRps: 0, proxy: true });
  S.listen(0, '127.0.0.1', () => console.log('PORT ' + S.address().port));
} else {
  const N = +(process.argv[2] || 50), TUR = +(process.argv[3] || 40);
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), '--sunucu'], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise(ok => child.stdout.on('data', d => { const m = /PORT (\d+)/.exec(String(d)); if (m) ok(+m[1]); }));
  const rss = () => +(/VmRSS:\s+(\d+)/.exec(fs.readFileSync(`/proc/${child.pid}/status`, 'utf8'))?.[1] || 0) / 1024;
  const lat = [], kind = {}, kod = {}; let err = 0, ret = 0, n = 0;
  const call = async (path, body, tok, olc = true, ip = '10.9.0.1') => {
    const t0 = performance.now(); let st = 0, j = {};
    try { const r = await fetch(`http://127.0.0.1:${port}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip, ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body) }); st = r.status; j = await r.json(); } catch { st = -1; }
    const ms = performance.now() - t0;
    if (olc) { n++; lat.push(ms); const k = body.type || path; (kind[k] ||= []).push(ms); if (st >= 500 || st < 0) err++; else if (j.ok === false && st !== 200) { ret++; kod[st + ":" + j.code] = (kod[st + ":" + j.code] || 0) + 1; } }
    return { st, j };
  };
  // hazırlık (ölçülmez): kayıt + karakter; scrypt sunucuda 4 paralelle sınırlı
  const users = [];
  for (let i = 0; i < N; i += 8) await Promise.all(Array.from({ length: Math.min(8, N - i) }, async (_, k) => {
    const u = 'yuk' + (i + k), r = await call('/api/auth/register', { user: u, pass: 'gizli1234' }, null, false, '10.8.' + (i + k) + '.1'); // kayıt freni adres başına: oyuncu başına ayrı (vekil arkası) adres
    await call('/api/char', { type: 'char.create', name: 'Yuk' + (i + k), race: (i + k) % 2 ? 'ocak' : 'sancak', cls: ['warrior', 'rogue', 'priest', 'mage'][(i + k) % 4], gender: 'm' }, r.j.token, false);
    users.push(r.j.token);
  }));
  const la0 = os.loadavg(), m0 = rss(), t0 = performance.now();
  // her oyuncu: TUR adım; adım türü sırayla döner (okuma ağırlıklı karışım + kör savaş)
  const adimlar = ['ping', 'mail.list', 'daily.gift', 'market.list', 'rank.top', 'battle', 'anvil.craft', 'chat.list', 'quest.claim', 'online.tick'];
  await Promise.all(users.map(async (tok, u) => {
    for (let t = 0; t < TUR; t++) {
      const a = adimlar[(t + u) % adimlar.length];
      if (a !== 'battle') { await call('/api/act', { type: a, ...(a === 'anvil.craft' ? { g: 0, n: 1 } : a === 'quest.claim' ? { id: 'win' } : a === 'chat.list' ? { ch: 'g' } : {}) }, tok); continue; }
      const s = await call('/api/act', { type: 'battle.start', mode: 'stage', stage: '1-1' }, tok); const b = s.j.result?.battle; if (!b) continue;
      const bt = new Battle({ party: b.party, waves: b.waves, seed: b.seed, enrageTurn: b.enrageTurn, turnCap: b.turnCap, restoreOnWave: !!b.opts.restoreOnWave, lead: !!b.lead, v: b.eng || 1, bdw: b.opts.bdw || null, drawOnCap: b.opts.drawOnCap === true, bannerRounds: b.opts.bannerRounds === true });
      let r = bt.advance(), i = 0; while (!r.over && i < 8) { const c = bt.autoChoice(); const x = await call('/api/act', { type: 'battle.act', id: b.id, i, c }, tok); if (!x.j.ok) break; r = bt.advance(c, x.j.result.nz); i++; }
      await call('/api/act', { type: 'battle.abandon', id: b.id }, tok);
    }
  }));
  const sure = (performance.now() - t0) / 1000, m1 = rss(), la1 = os.loadavg();
  const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1); };
  console.log(JSON.stringify({ oyuncu: N, istek: n, sure_sn: +sure.toFixed(1), istek_sn: +(n / sure).toFixed(1), p50_ms: q(lat, 0.5), p95_ms: q(lat, 0.95), p99_ms: q(lat, 0.99), max_ms: +Math.max(...lat).toFixed(1),
    hata_5xx_ag: err, hata_orani: +(err / n).toFixed(4), red_4xx: ret, red_kod: kod, rss_mb: { once: +m0.toFixed(1), sonra: +m1.toFixed(1), artis: +(m1 - m0).toFixed(1) },
    loadavg: { once: la0.map(x => +x.toFixed(2)), sonra: la1.map(x => +x.toFixed(2)) }, cekirdek: os.cpus().length,
    tur: Object.fromEntries(Object.entries(kind).map(([k, a]) => [k, { n: a.length, p50: q(a, 0.5), p95: q(a, 0.95) }])) }, null, 1));
  child.kill();
}
