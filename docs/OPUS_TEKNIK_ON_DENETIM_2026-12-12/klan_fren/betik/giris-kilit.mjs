// YTK: paylaşılan adreste giriş/kayıt frenleri (auth.mjs varsayılan değerleri). Gerçek HTTP, tek sunucu örneği.
import { createServer } from '../../sunucu/sunucu.mjs';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
const AUTHM = await import('../../sunucu/auth.mjs'); AUTHM._resetThrottle();
console.log('AUTH', JSON.stringify({ maxFail: AUTHM.AUTH.maxFail, maxFailIp: AUTHM.AUTH.maxFailIp, failWindowMs: AUTHM.AUTH.failWindowMs, maxRegIp: AUTHM.AUTH.maxRegIp, regWindowMs: AUTHM.AUTH.regWindowMs }));
const st = new MemoryStore(); const S = createServer(st, { bots: false, static: false, sweepMs: 0, build: 'gk', apiRps: 0 });
const port = await new Promise(ok => S.listen(0, '127.0.0.1', () => ok(S.address().port)));
const call = async (p, b) => { const r = await fetch(`http://127.0.0.1:${port}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return { s: r.status, j: await r.json() }; };
// Kayıt: aynı adresten 7 farklı kişi
const reg = []; for (let i = 0; i < 8; i++) { const r = await call('/api/auth/register', { user: 'kisi' + i, pass: 'gizli12345' }); reg.push(r.s + ':' + (r.j.ok ? 'ok' : r.j.code)); }
console.log('kayıt (aynı adres, 8 farklı kişi):', reg.join(' '));
// Giriş: meşru kullanıcı kisi0 doğru şifreyle girebiliyor
console.log('meşru giriş (önce):', (await call('/api/auth/login', { user: 'kisi0', pass: 'gizli12345' })).s);
// Aynı adresteki başka biri 60 farklı kullanıcı adıyla yanlış şifre dener (her ad için 1 deneme: kullanıcı+adres kilidi tetiklenmez)
const kod = {}; for (let i = 0; i < 61; i++) { const r = await call('/api/auth/login', { user: 'yok' + i, pass: 'yanlis1234' }); kod[r.s] = (kod[r.s] || 0) + 1; }
console.log('saldırgan 61 deneme:', JSON.stringify(kod));
const m = await call('/api/auth/login', { user: 'kisi1', pass: 'gizli12345' });
console.log('meşru giriş (sonra, doğru şifre, başka kullanıcı):', m.s, m.j.code, m.j.message);
S.close(); process.exit(0);
