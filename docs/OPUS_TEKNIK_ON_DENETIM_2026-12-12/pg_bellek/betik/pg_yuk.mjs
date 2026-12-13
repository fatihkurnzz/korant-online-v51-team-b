// Yük: N oyuncu, karışık işlem (ping, sohbet, pazar görünümü, sıralama, savaş başlat/act/abandon, posta, günlük), süre dakika
const port = +process.argv[2], N = +(process.argv[3] || 40), DK = +(process.argv[4] || 25);
const call = async (path, body, tok, ip) => { try { const r = await fetch(`http://127.0.0.1:${port}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip, ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => ({})) }; } catch (e) { return { s: 0, j: { code: 'net' } }; } };
const P = [];
for (let i = 0; i < N; i++) { const ip = '10.77.' + (i >> 8) + '.' + (i & 255), user = 'pgb' + i;
  const r = await call('/api/auth/register', { user, pass: 'gizli1234' }, null, ip); const tok = r.j.token;
  const ad = 'Pgb' + String.fromCharCode(97 + i % 26) + String.fromCharCode(97 + Math.floor(i / 26) % 26) + 'q';
  await call('/api/char', { type: 'char.create', name: ad, race: i % 2 ? 'ocak' : 'sancak', cls: ['warrior', 'mage', 'priest', 'rogue'][i % 4], gender: 'm' }, tok, ip); P.push({ tok, ip }); }
const stat = { n: 0, ok: 0, red: {}, s5: 0, net: 0 }, bitis = Date.now() + DK * 60000;
const islem = [['ping'], ['chat.peek'], ['market.list'], ['rank.top'], ['mail.list'], ['daily.gift'], ['arena.list'], ['quick.info'], ['chat.list', { ch: 'g' }]];
async function oyna(p, k) { let i = k; while (Date.now() < bitis) { i++;
  let r;
  if (i % 7 === 0) { r = await call('/api/act', { type: 'chat.send', ch: 'g', text: 'yuk ' + i }, p.tok, p.ip); }
  else if (i % 5 === 0) { const b = await call('/api/act', { type: 'battle.start', mode: 'stage', stage: '1-1' }, p.tok, p.ip); r = b; const id = b.j.result?.battle?.id ?? b.j.state?.battle?.id; if (id != null) { for (let s = 0; s < 3; s++) await call('/api/act', { type: 'battle.act', id, i: s, c: ['attack', 0] }, p.tok, p.ip); await call('/api/act', { type: 'battle.abandon', id }, p.tok, p.ip); } }
  else { const [type, a] = islem[i % islem.length]; r = await call('/api/act', { type, ...(a || {}) }, p.tok, p.ip); }
  stat.n++; if (r.j.ok) stat.ok++; else stat.red[r.j.code] = (stat.red[r.j.code] || 0) + 1; if (r.s >= 500) stat.s5++; if (!r.s) stat.net++;
  await new Promise(z => setTimeout(z, 150 + Math.random() * 250)); } }
await Promise.all(P.map((p, k) => oyna(p, k)));
console.log(JSON.stringify({ N, dk: DK, ...stat }));
