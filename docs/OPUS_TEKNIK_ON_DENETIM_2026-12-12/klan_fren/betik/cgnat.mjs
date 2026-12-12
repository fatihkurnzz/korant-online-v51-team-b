// YTK Görev 2b: tek adres (127.0.0.1) arkasında N sanal istemci, ölçülen gerçek istek desenini (04_istek_olcum.json) oynatır.
// Fren varsayılan değerlerle (25 rps, patlama 80). Hesaplar frensiz ikinci bir sunucu örneğinden açılır (aynı depo).
// Kullanım: node cgnat.mjs <N> <saniye> [desen=bosta|tipik]
import { createServer } from '../../sunucu/sunucu.mjs';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
import fs from 'node:fs';
const AUTHM = await import('../../sunucu/auth.mjs'); AUTHM._resetThrottle(); AUTHM.AUTH.maxRegIp = 1e9;
const N = +process.argv[2] || 10, SURE = (+process.argv[3] || 30) * 1000, DESEN = process.argv[4] || 'tipik';
const st = new MemoryStore(), listen = s => new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s.address().port)));
const eskiErr = console.error; const hatalar = []; console.error = (...a) => hatalar.push(String(a[0]).slice(0, 200));
const base = { bots: false, static: false, sweepMs: 0, build: 'cg' };
const SA = createServer(st, { ...base, apiRps: 0 }), SB = createServer(st, { ...base, apiRps: 25, apiBurst: 80 });
const pA = await listen(SA), pB = await listen(SB);
const call = async (port, p, body, tok, hdr = {}) => { const r = await fetch(`http://127.0.0.1:${port}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-DD-Build': 'cg', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body || {}) }); const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { } return { status: r.status, j }; };
// desen: ölçülen istek dizisinden (fazlara göre) zaman çizelgesi
const O = JSON.parse(fs.readFileSync(new URL('../kanit/04_istek_olcum.json', import.meta.url)));
const fazlar = DESEN === 'bosta' ? ['bosta_anaekran_60s'] : ['bosta_anaekran_60s', 'serit_klan_sekmesi_30s', 'pencere_ac_kapa_40s', 'sohbet_penceresi_30s', 'savas_1-1_oto', 'savas_sonrasi_bosta_20s'];
const sec = O.REQ.filter(x => fazlar.includes(x.faz)); const t0 = sec[0]?.t ?? 0, tSon = Math.max(...sec.map(x => x.t)) - t0 + 1000;
const cizelge = sec.map(x => ({ t: x.t - t0, yol: x.yol, ty: x.ty }));
console.log('desen', DESEN, 'istek/döngü', cizelge.length, 'döngü sn', (tSon / 1000).toFixed(1), 'ort rps/istemci', (cizelge.length / tSon * 1000).toFixed(3));
// hesaplar
const U = [];
for (let i = 0; i < N; i++) { const u = 'cg' + i + 'x' + Date.now() % 1e6; const r = await call(pA, '/api/auth/register', { user: u, pass: 'gizli12345' }); const tok = r.j.token, hdr = { 'X-DD-Session': 's' + i };
  st.docs.get('nufus')?.clear();
  const c = await call(pA, '/api/char', { type: 'char.create', name: 'Cg' + i + 'k' + (Date.now() % 1000), race: i % 2 ? 'ocak' : 'sancak', cls: 'warrior', gender: 'm' }, tok, hdr); if (!c.j.ok) throw new Error(JSON.stringify(c.j)); U.push({ tok, hdr }); }
const say = { ok: 0, kural: 0, r429: 0, diger: 0 }, ilk429 = { t: null }; const zaman = []; const T = Date.now();
async function istemci(k) { const { tok, hdr } = U[k]; const ofs = Math.random() * tSon; // her istemci döngünün rastgele bir yerinden başlar
  let tur = 0;
  while (Date.now() - T < SURE) {
    for (const x of cizelge) {
      const hedef = T + tur * tSon + x.t - ofs; if (hedef - T >= SURE) return; const bek = hedef - Date.now(); if (bek > 0) await new Promise(r => setTimeout(r, bek)); if (hedef < T) continue;
      const body = x.yol === '/api/act' ? { type: x.ty || 'ping' } : {};
      const r = await call(pB, x.yol, body, tok, hdr);
      if (r.status === 429) { say.r429++; ilk429.t ??= Date.now() - T; zaman.push(Date.now() - T); } else if (r.status === 200 && r.j.ok) say.ok++; else if (r.status === 200) say.kural++; else say.diger++;
    }
    tur++;
  } }
await Promise.all(U.map((_, k) => istemci(k)));
const top = say.ok + say.kural + say.r429 + say.diger;
const sonuc = { N, desen: DESEN, sure_sn: SURE / 1000, istek: top, gercek_rps: +(top / (SURE / 1000)).toFixed(2), ...say, oran429: +(say.r429 / Math.max(1, top)).toFixed(4), ilk429_ms: ilk429.t, hata: hatalar.length };
console.log(JSON.stringify(sonuc));
fs.appendFileSync(new URL('../kanit/05_cgnat.jsonl', import.meta.url), JSON.stringify(sonuc) + '\n');
console.error = eskiErr; SA.close(); SB.close(); process.exit(0);
