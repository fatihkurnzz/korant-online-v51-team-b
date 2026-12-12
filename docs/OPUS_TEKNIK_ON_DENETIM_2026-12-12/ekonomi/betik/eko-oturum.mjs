// BILGI: tek-cihaz oturum kilidi (clientGate) X-DD-Session başlığı gönderilmezse uygulanmıyor mu?
import { ortam } from './ortam.mjs';
const E = await ortam('mem');
try {
  const A = await E.oyuncu('oturumcu');
  const r1 = await E.call(0, '/api/act', { type: 'daily.gift' }, A.tok, { 'X-DD-Session': 'baska-cihaz' });
  const r2 = await E.call(0, '/api/act', { type: 'daily.gift' }, A.tok, {});
  const r3 = await A.act('ping');
  console.log(JSON.stringify({ baskaSid: r1.j.code ?? 'ok', sidYok: r2.j.ok ? 'ok' : r2.j.code, asilSekme: r3.j.ok ? 'ok' : r3.j.code }));
} finally { await E.kapat(); }
