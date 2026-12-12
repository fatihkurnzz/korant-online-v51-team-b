// Yük: node yuk.mjs <port> <faz.log>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const port = +process.argv[2], LOG = process.argv[3], OY = process.env.KOK + '/oyun-son';
const ag = new http.Agent({ keepAlive: true, maxSockets: 32 });
let ipn = 1000 + (+process.env.IPOFS||0);
const nextIp = () => { ipn++; return `10.${(ipn >> 16) & 255}.${(ipn >> 8) & 255}.${ipn & 255}`; };
function istek(method, url, { body, hdr = {} } = {}) {
  return new Promise(ok => {
    const r = http.request({ host: '127.0.0.1', port, path: url, method, agent: ag, headers: { 'X-Forwarded-For': nextIp(), ...(body ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } : {}), ...hdr } }, res => { res.resume(); res.on('end', () => ok(res.statusCode)); });
    r.on('error', () => ok(0)); r.setTimeout(20000, () => { r.destroy(); ok(-1); }); if (body) r.write(body); r.end();
  });
}
const sayac = {}; const say = (f, c) => { (sayac[f] ||= {})[c] = (sayac[f][c] || 0) + 1; };
async function havuz(n, f, k = 32) { let i = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < n) { const j = i++; await f(j); } })); }
const faz = ad => { fs.appendFileSync(LOG, `${Date.now()} ${ad}\n`); };
const rs = n => Array.from({ length: n }, () => Math.random().toString(36).slice(2, 10 + (Math.random() * 20 | 0))).join('');
const dosyalar = []; (function g(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/_tasarim/.test(p)) g(p); } else if (/\.(js|css|json|mp3|ogg|m4a|svg|html|webp)$/.test(p) && fs.statSync(p).size < 400000) dosyalar.push(p.slice(OY.length)); } })(OY);
fs.writeFileSync(LOG, '');
const post = (u, o, h) => istek('POST', u, { body: JSON.stringify(o), hdr: h });
// kayıt
const hesap = [];
for (let i = 0; i < 3; i++) {
  const user = 'yukhesap' + i;
  const r = await new Promise(ok => { const b = JSON.stringify({ user, pass: 'gizli1234' }); const q = http.request({ host: '127.0.0.1', port, path: '/api/auth/register', method: 'POST', agent: ag, headers: { 'X-Forwarded-For': nextIp(), 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, res => { let t = ''; res.on('data', c => t += c); res.on('end', () => ok(JSON.parse(t))); }); q.write(b); q.end(); });
  const tok = r.token; const hdr = { Authorization: 'Bearer ' + tok, 'X-DD-Session': 's-' + user, 'X-DD-Build': r.build };
  const c = await new Promise(ok => { const b = JSON.stringify({ type: 'char.create', name: 'Yuk' + i + 'Test', race: i % 2 ? 'ocak' : 'sancak', cls: 'warrior', gender: 'm' }); const q = http.request({ host: '127.0.0.1', port, path: '/api/char', method: 'POST', agent: ag, headers: { ...hdr, 'X-Forwarded-For': nextIp(), 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, res => { let t = ''; res.on('data', c => t += c); res.on('end', () => ok(t.slice(0, 120))); }); q.write(b); q.end(); });
  console.log('hesap', user, !!tok, c); hesap.push(hdr);
}
const TIPLER = ['ahir.equip','ahir.feed','anvil.craft','anvil.reforge','anvil.upgrade','arena.shop','boss.exchange','codex.dungeon','codex.get','codex.item','codex.stage','collection.claim','depth.sweep','farm.plan','farm.start','fish.cast','fish.sell','item.dismantle','item.equip','item.sell','item.unequip','karaborsa.buy','karaborsa.view','kesif.start','loadout.set','mine.trade','mine.upgrade','notif.set','npc.buy','npc.pot','npc.scroll','npc.sell','online.tick','path.choose','profil.avatar','promo.redeem','quest.claim','quick.info','settings.set','shop.buy','skill.add','stat.add','title.set','upkeep.buy','wheel.spin','battle.start','battle.abandon','chat.list','chat.send','mail.list','market.list','market.sell','market.buy','clan.page','rank.top','player.card','ping'];
const argv = () => { const a = {}; for (const k of ['b', 'id', 'name', 'item', 'to', 'text', 'kind', 'code', 'mode', 'slot', 'key']) if (Math.random() < 0.5) a[k] = Math.random() < .5 ? rs(1) : (Math.random() < .5 ? { b: rs(1), g: Math.random() * 5 | 0 } : Math.random() * 100 | 0); if (Math.random() < .5) a.g = Math.random() * 5 | 0; if (Math.random() < .3) a.b = 'w:' + rs(1) + ':' + (Math.random() * 9 | 0) + ':' + (Math.random() * 99 | 0); return a; };
const N = +(process.env.N || 5000);
for (let tur = 1; tur <= +(process.env.TUR||3); tur++) {
  faz(`tur${tur}_statik_basla`);
  await havuz(N, async i => { const r = Math.random(); let u, h = {};
    if (r < .3) u = dosyalar[Math.random() * dosyalar.length | 0] + (Math.random() < .5 ? '?v=' + Math.random().toString(16).slice(2, 12) : '');
    else if (r < .5) u = '/' + rs(1) + '/' + rs(1) + '.js';
    else if (r < .6) u = '/%zz' + rs(1);
    else if (r < .7) u = '/index.html?' + rs(1);
    else { u = dosyalar[Math.random() * dosyalar.length | 0]; h = { 'Accept-Encoding': Math.random() < .5 ? 'br' : 'gzip' }; if (/\.(mp3|ogg|m4a)$/.test(u)) h.Range = 'bytes=' + (Math.random() * 1000 | 0) + '-' + (1000 + Math.random() * 5000 | 0); }
    say('statik', await istek('GET', u, { hdr: h })); });
  faz(`tur${tur}_api_gecersiz_basla`);
  await havuz(N, async i => { const r = Math.random(); let c;
    if (r < .3) c = await post('/api/act', { type: TIPLER[i % TIPLER.length] });
    else if (r < .5) c = await istek('POST', '/api/act', { body: '{bozuk' + rs(1) });
    else if (r < .7) c = await post('/api/' + rs(1), {});
    else if (r < .85) c = await post('/api/auth/login', { user: rs(1).slice(0, 12), pass: 'x' });
    else c = await istek('GET', '/api/me');
    say('api_gecersiz', c); }, 32);
  faz(`tur${tur}_act_basla`);
  await havuz(N, async i => { const h = hesap[i % 3]; const tip = TIPLER[Math.random() * TIPLER.length | 0];
    const c = await post('/api/act', { type: tip, ...argv() }, { ...h, 'X-Forwarded-For': nextIp() }); say('act', c); }, 8);
  faz(`tur${tur}_xff_ayni_ip_429`);
  await havuz(1500, async () => { say('tek_ip', await istek('POST', '/api/act', { body: JSON.stringify({ type: 'ping' }), hdr: { ...hesap[0], 'X-Forwarded-For': '9.9.9.9' } })); }, 16);
  faz(`tur${tur}_bitti`);
}
faz('bitti'); console.log(JSON.stringify(sayac));
fs.writeFileSync(LOG + '.sayac.json', JSON.stringify(sayac, null, 1));
process.exit(0);
