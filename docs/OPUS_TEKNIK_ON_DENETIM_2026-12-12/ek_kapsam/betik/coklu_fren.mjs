// Çok sunucu örneğinde fren (OKU.md: "Frenler sunucu örneği başınadır"). İki AYRI süreç, aynı PG. Değişmemiş sunucu.mjs.
// node coklu_fren.mjs <kopya_kök> <DATABASE_URL> <çıktı.json>
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const [KOK, DB, OUT] = process.argv.slice(2); const P = [8871, 8872]; const out = { kok: KOK, portlar: P };
const bekle = ms => new Promise(r => setTimeout(r, ms));
const sv = P.map(port => spawn(process.execPath, [path.join(KOK, 'sunucu/sunucu.mjs')], { env: { ...process.env, DATABASE_URL: DB, PORT: String(port), DD_BOTS: '0', DD_STATIC: '0' }, stdio: ['ignore', 'pipe', 'pipe'] }));
sv.forEach((s, i) => { s.stdout.on('data', d => (out['log' + i] ||= []).push(String(d).trim())); s.stderr.on('data', d => (out['err' + i] ||= []).push(String(d).trim().slice(0, 300))); });
const req = async (port, p, body, tok) => { try { const r = await fetch(`http://127.0.0.1:${port}${p}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); let j = null; try { j = await r.json(); } catch { } return { s: r.status, j }; } catch (e) { return { s: 0, e: e.message }; } };
try {
  for (let k = 0; k < 60; k++) { await bekle(500); const a = await Promise.all(P.map(p => req(p, '/api/nufus'))); if (a.every(x => x.s && x.s !== 0)) break; }
  // 1) Kayıt freni: adres başına saatte 6 (örnek başına)
  const kayit = []; for (let i = 0; i < 16; i++) { const port = P[i % 2]; const r = await req(port, '/api/auth/register', { user: 'cokfren' + i, pass: 'Deneme123' }); kayit.push([port, r.s, r.j?.code || (r.j?.ok ? 'ok' : null)]); }
  out.kayit = { basarili: kayit.filter(x => x[1] === 200).length, dizi: kayit };
  const user = 'cokfren0';
  // 2) Giriş freni: kullanıcı+adres 8 hatalı deneme / 15 dk (örnek başına). Önce örnek A'da 429'a kadar, sonra örnek B'de
  const giris = { A: [], B: [] };
  for (const [ad, port] of [['A', P[0]], ['B', P[1]]]) for (let i = 0; i < 12; i++) { const r = await req(port, '/api/auth/login', { user, pass: 'Yanlis999' + i }); giris[ad].push(r.s); }
  const dogruA = await req(P[0], '/api/auth/login', { user, pass: 'Deneme123' }), dogruB = await req(P[1], '/api/auth/login', { user, pass: 'Deneme123' });
  out.giris = { A_ilk429: giris.A.indexOf(429), B_ilk429: giris.B.indexOf(429), toplamYanlisDenemeKabul: giris.A.filter(s => s === 400 || s === 401 || s === 403).length + giris.B.filter(s => s === 400 || s === 401 || s === 403).length, A: giris.A, B: giris.B, dogruA: dogruA.s, dogruB: dogruB.s };
  // 3) API freni: 25 rps / 80 patlama (örnek başına). Aynı anda 200'er istek her örneğe
  await bekle(4000);
  const sel = async port => { const st = await Promise.all(Array.from({ length: 200 }, () => req(port, '/api/nufus').then(r => r.s))); return { ok: st.filter(s => s === 200).length, k429: st.filter(s => s === 429).length, diger: st.filter(s => s !== 200 && s !== 429).length }; };
  const tekA = await sel(P[0]); await bekle(4000);
  const [ciftA, ciftB] = await Promise.all([sel(P[0]), sel(P[1])]);
  out.api = { tekOrnek: tekA, ikiOrnek: { A: ciftA, B: ciftB, toplamOk: ciftA.ok + ciftB.ok } };
  // 4) 5 sn sürekli yük: her örneğe saniyede 40 istek → kabul hızı
  await bekle(4000); const t0 = Date.now(); let ok = [0, 0], k = [0, 0];
  while (Date.now() - t0 < 5000) { const st = await Promise.all(P.flatMap((p, i) => Array.from({ length: 4 }, () => req(p, '/api/nufus').then(r => [i, r.s])))); for (const [i, s] of st) { if (s === 200) ok[i]++; else if (s === 429) k[i]++; } await bekle(100); }
  out.surekli5sn = { ok, k429: k, toplamOkSaniyede: +((ok[0] + ok[1]) / 5).toFixed(1) };
} catch (e) { out.HATA = String(e.stack); } finally { sv.forEach(s => s.kill('SIGTERM')); }
fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(JSON.stringify({ ...out, log0: undefined, log1: undefined }, null, 1));
