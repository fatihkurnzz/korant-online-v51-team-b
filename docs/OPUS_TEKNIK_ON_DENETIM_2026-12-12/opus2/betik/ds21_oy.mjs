// DS-21: eşzamanlı oy (realm.vote → elect/<W>:<ırk> ortak belgesi), haftanın ilk isteğinde nüfus sayacı (nufus/w<W>:<ırk>) ve yaptırım (guard.adminBan → oyuncu kaydı).
// Ölçüt: kayıp güncelleme yok (elect.total = Σ aday oyu = başarılı oy sayısı = K.vote yazılmış oyuncu sayısı); conflict oranı; yasak ↔ oy tutarlılığı.
// node ds21_oy.mjs [mem|pg] [N=30]
import { ortam, saat } from './ortam.mjs';
import { adminBan } from '../../oyun-son/shared/guard.js';
import { weekKey } from '../../oyun-son/shared/content.js';
const tur = process.argv[2] || 'mem', N = +(process.argv[3] || 30); const E = await ortam(tur); const out = { tur, N }; const kod = r => r.j.ok ? 'ok' : r.j.code;
const say = rs => rs.reduce((m, r) => (m[kod(r)] = (m[kod(r)] || 0) + 1, m), {}); const DAY = 86400000;
try {
  saat.T = Date.parse('2026-12-16T12:00:00+03:00'); // Çarşamba
  const hazir = s => { s.createdAt = saat.T - 40 * DAY; s.lvl = 45; s.tut = s.tut || {}; s.tut.end = 'skip'; s.akce = 1e6; s.sp = 5000; s.san = 5000; };
  const IRK = ['sancak', 'ocak'];
  const AD = {}; for (const r of IRK) { AD[r] = await E.oyuncu('OyAday' + r + tur, { race: r, yama: hazir }); }
  const run = await Promise.all(IRK.map(r => AD[r].act('realm.run', { slogan: 'aday' }, 0))); out.adaylik = run.map(kod);
  const V = []; for (let i = 0; i < 3 * N + 12; i++) { const X = await E.oyuncu('Oy' + i + tur, { race: IRK[i % 2], yama: hazir }); X.irk = IRK[i % 2]; V.push(X); }
  const aday = X => String(AD[X.irk].pid);
  for (const X of V) await X.act('ping', {}, 0); // nüfus haftalık sayımı bu hafta yapılmış olsun
  const W = weekKey(saat.T);
  const tally = async (w = W) => { let total = 0, ad = 0; for (const f of IRK) { const d = (await E.st.get('elect', `${w}:${f}`))?.doc; total += d?.total || 0; ad += (d?.cands || []).reduce((a, c) => a + (c.votes || 0), 0); } return { total, aday: ad }; };
  const kvote = async (L, w = W) => { let n = 0; for (const X of L) { const k = await X.kayit(); if (k.realm?.vote?.week === w) n++; } return n; };
  // V1: hafta ortası N eşzamanlı oy (iki sunucu)
  const G1 = V.slice(0, N); const r1 = await Promise.all(G1.map((X, i) => X.act('realm.vote', { id: aday(X) }, i % 2)));
  out.V1 = { kodlar: say(r1), ...(await tally()), kvote: await kvote(G1) };
  // V1b: reddedilenler bir kez yeniden dener (kullanıcı tekrar basar)
  const red = G1.filter((X, i) => !r1[i].j.ok); const r1b = await Promise.all(red.map((X, i) => X.act('realm.vote', { id: aday(X) }, i % 2)));
  out.V1b = { tekrar: red.length, kodlar: say(r1b), ...(await tally()), kvote: await kvote(G1) };
  // V2: hafta dönümü — yeni haftanın ilk isteği realm.vote (nüfus haftalık sayacı + oyuncu syncWeek + elect aynı anda); önce yeni haftaya aday
  saat.T = Date.parse('2026-12-21T00:00:05+03:00'); const W2 = weekKey(saat.T);
  const run2 = await Promise.all(IRK.map(r => AD[r].act('realm.run', { slogan: 'aday2' }, 0))); out.adaylik2 = run2.map(kod);
  const G2 = V.slice(N, 2 * N); const r2 = await Promise.all(G2.map((X, i) => X.act('realm.vote', { id: aday(X) }, i % 2)));
  out.V2 = { hafta: W2, kodlar: say(r2), ...(await tally(W2)), kvote: await kvote(G2, W2) };
  // V3: yasak ↔ oy yarışı: 12 seçmen için aynı anda adminBan (depo yolu) ve realm.vote
  const G3 = V.slice(2 * N, 2 * N + 12); const t0 = await tally(W2);
  const r3 = await Promise.all(G3.flatMap((X, i) => [X.act('realm.vote', { id: aday(X) }, i % 2).then(r => ['vote', kod(r)]), Promise.resolve(adminBan(E.st, X.pid, { hours: 24, reason: 'ds21' }, { now: saat.T, rand: Math.random })).then(() => ['ban', 'ok'], e => ['ban', 'HATA:' + (e.code || e.message)])]));
  const t1 = await tally(W2); let banli = 0, banliOyu = 0, oyOk = 0;
  for (const X of G3) { const k = await X.kayit(); const b = !!(k.guard && (k.guard.perm || (k.guard.until || 0) > saat.T)); const v = k.realm?.vote?.week === W2; banli += b; banliOyu += b && v; oyOk += v; }
  out.V3 = { kodlar: r3.reduce((m, [t, k]) => (m[t + ':' + k] = (m[t + ':' + k] || 0) + 1, m), {}), oyArtisi: t1.total - t0.total, kvote: oyOk, banli, banliVeOyuSayilan: banliOyu };
  out.butunluk = { V1: out.V1b.total === out.V1b.aday && out.V1b.total === out.V1b.kvote, V2: out.V2.total === out.V2.aday && out.V2.total === out.V2.kvote, V3: out.V3.oyArtisi === out.V3.kvote };
  out.hatalar = E.hatalar.slice(0, 5);
} catch (e) { out.HATA = e.stack; } finally { await E.kapat(); }
console.log(JSON.stringify(out));
