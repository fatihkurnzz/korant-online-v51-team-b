// DS-14 / OPUS2: Kristal Nöbeti ücretli katılım ve yeniden katılma sınırları (ölçülmemiş kısım).
// U1: 12 paralel nobet.join (2 sunucu) → ücret ve kayıt tek mi
// U2: kayıt dönemi içinde leave → aynı dilime yeniden join; görünüm 'joined'; iade yok (sözleşme ui-nobet.js:64)
// U3: S1 gerçekten KAZANILIR; A sandığını ALMADAN S2 kayıt döneminde nobet.join → A'nın S1 sandığı ne olur; B denetim (alır)
// U4: S1'i bitiren (sandığını alan) oyuncunun S2 kayıt döneminde nobet.view'u (arayüzün dayandığı görünüm) hangi dilimi gösteriyor
// node nbt_ucret.mjs [mem|pg]
import { ortam, saat, oyuncular, kaydol, oynat, oda, nobetDoc, START } from './nb.mjs';
import { NOBET } from '../../oyun-son/shared/nobet.js';
const tur = process.argv[2] || 'mem'; const out = { tur }; const kod = r => r.j.ok ? 'ok' : r.j.code; const MIN = 60000;
const sayKod = rs => rs.reduce((m, r) => (m[kod(r)] = (m[kod(r)] || 0) + 1, m), {});
async function senaryo(ad, f) { const E = await ortam(tur); try { out[ad] = await f(E); } catch (e) { out[ad] = { HATA: e.stack }; } finally { out[ad].hatalar = E.hatalar.slice(0, 5); await E.kapat(); } console.log(ad, JSON.stringify(out[ad])); }

await senaryo('U1', async E => {
  const [A] = await oyuncular(E, [{ ad: 'U1a' + tur, cls: 'warrior' }]); saat.T = START - 60000; const a0 = (await A.kayit()).akce;
  const rs = await Promise.all(Array.from({ length: 12 }, (_, j) => A.act('nobet.join', {}, j % 2)));
  const N = await nobetDoc(E, (await A.kayit()).nobet?.key); const a1 = (await A.kayit()).akce;
  return { kodlar: sayKod(rs), akceFark: a1 - a0, beklenen: -NOBET.fee, reg: Object.keys(N?.reg || {}).length };
});

await senaryo('U2', async E => {
  const [A] = await oyuncular(E, [{ ad: 'U2a' + tur, cls: 'warrior' }]); saat.T = START - 60000; const a0 = (await A.kayit()).akce;
  const j1 = await A.act('nobet.join', {}, 0); const v1 = await A.act('nobet.view', {}, 0);
  const l = await A.act('nobet.leave', {}, 1); const v2 = await A.act('nobet.view', {}, 1);
  const j2 = await A.act('nobet.join', {}, 0); const a1 = (await A.kayit()).akce;
  const st = await A.act('battle.start', { mode: 'stage', stage: '1-1' }, 0); // kilit kalktı mı
  if (st.j.ok) await A.act('battle.abandon', { id: st.j.result?.battle?.id }, 0);
  saat.T = START + 1000; const cj = await A.act('coop.join', {}, 0); const sn = await A.act('battle.start', { mode: 'nobet' }, 0);
  return { join1: kod(j1), view1: { joined: v1.j.result?.joined, left: v1.j.result?.left }, leave: kod(l), view2: { joined: v2.j.result?.joined, left: v2.j.result?.left, phase: v2.j.result?.phase },
    rejoin: kod(j2), rejoinMsg: j2.j.message, akceFark: a1 - a0, baskaSavas: kod(st), baslangictaCoopJoin: kod(cj), baslangictaTekliNobet: kod(sn) };
});

await senaryo('U3', async E => {
  const P = await oyuncular(E, [['priest'], ['warrior'], ['mage'], ['rogue']].map(([c], i) => ({ ad: 'U3' + i + tur, cls: c })));
  await kaydol(E, P); const A = P[0], B = P[1];
  saat.T = START + 1000; let key, odaSay = 0;
  for (let k = 0; k < 30; k++) { let id; for (const Y of P) { const r = await Y.act('coop.join', {}, Y.k); if (!r.j.ok) return { join: r.j.code, k }; id ??= r.j.result.id; }
    const R = await oynat(E, P, id); key = R.room.key; odaSay++; for (const Y of P) await Y.act('coop.done', { id }, Y.k);
    const N = await nobetDoc(E, key); if (N.boss || N.end) break; saat.T += 1000; }
  const vw = v => ({ start: v.j.result?.start, phase: v.j.result?.phase, over: v.j.result?.over, joined: v.j.result?.joined, chest: v.j.result?.chest?.chest || v.j.result?.chest?.why || null });
  const N1 = await nobetDoc(E, key); const s1 = { boss: N1.boss, end: N1.end ? 1 : 0, pw: N1.pw, odaSay, dakika: +((saat.T - START) / MIN).toFixed(2) };
  // S2 kayıt dönemi: START + 20 dk − 60 sn (S1 bitişinden sonra)
  saat.T = START + NOBET.every * MIN - 60000;
  const vA0 = await A.act('nobet.view', {}, 0); const vB0 = await B.act('nobet.view', {}, 0);
  const aOnce = await A.kayit(); const jA = await A.act('nobet.join', {}, 0); const aSonra = await A.kayit();
  const cA = await A.act('nobet.claim', {}, 1); const cB = await B.act('nobet.claim', {}, 1);
  const vB1 = await B.act('nobet.view', {}, 0); const jB = await B.act('nobet.join', {}, 0);
  // S2 bittikten sonra A tekrar dener (S2'de hiç oynamadı)
  saat.T = START + NOBET.every * MIN + 16 * MIN; const cA2 = await A.act('nobet.claim', {}, 0);
  // U4: C ve D sandığını hiç almadı. S1 başlangıcı + 15 dk + 6 sa + 2 dk (mySlot penceresi bitti) → görünüm; D yeni dilime katılır
  const C = P[2], D = P[3], HOUR = 3600000; const S1son = START + NOBET.runMin * MIN; saat.T = S1son + 6 * HOUR + 2 * MIN;
  // kayıt dönemine denk getir: bir sonraki dilimin start − 60 sn
  const sonraki = Math.ceil((saat.T + 5 * MIN) / (NOBET.every * MIN)) * NOBET.every * MIN; saat.T = sonraki - 60000;
  const vC = await C.act('nobet.view', {}, 0); const vD = await D.act('nobet.view', {}, 1);
  const cC = await C.act('nobet.claim', {}, 0); const cCchest = cC.j.result?.chest || null;
  const jD = await D.act('nobet.join', {}, 1); const cD = await D.act('nobet.claim', {}, 0); const vD2 = await D.act('nobet.view', {}, 0);
  const U4 = { an: new Date(saat.T).toISOString(), C_gorunum: vw(vC), D_gorunum: vw(vD), C_apiClaim: [kod(cC), cCchest], D_join: kod(jD), D_claim: [kod(cD), cD.j.message], D_gorunumSonra: vw(vD2) };
  const aSon = await A.kayit(), bSon = await B.kayit();
    return { s1, s1Start: START, s2Start: START + NOBET.every * MIN,
    A_S2kayitAniGorunum: vw(vA0), B_S2kayitAniGorunum: vw(vB0),
    A_S2join: kod(jA), A_nobetOnce: aOnce.nobet, A_nobetSonra: aSonra.nobet, A_akceFark_join: aSonra.akce - aOnce.akce,
    A_claim_S2kayitta: [kod(cA), cA.j.message], B_claim: [kod(cB), cB.j.result?.chest], B_claimSonrasiGorunum: vw(vB1), B_S2join: kod(jB),
    A_claim_S2sonu: [kod(cA2), cA2.j.message], A_nobetW: aSon.nobetW || null, B_nobetW: bSon.nobetW || null, A_S1by: N1.by[String(A.pid)], U4 };
});
console.log('OZET', JSON.stringify(out));
