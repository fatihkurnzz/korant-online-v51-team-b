// HSR Görev 1: Hisar Kuşatması gerçek etkinlik penceresi (gerçek HTTP, iki sunucu örneği, sahte saat, kör tohumlu gerçek savaş).
// Kullanım: node hsr-pencere.mjs [mem|file|pg]
import { ortam, saat, gec, hazir, kusatma, paralel, kodlar, defter, MIN } from './hsr-ortam.mjs';
import { hisarWin } from '../../oyun-son/shared/hisar.js';
import { weekKey, HISAR } from '../../oyun-son/shared/content.js';
import { CHAR } from '../../oyun-son/shared/roster.js';
import fs from 'node:fs';
const tur = process.argv[2] || 'mem';
const D = defter('HSR-P-' + tur, `../kanit/pencere_${tur}.json`);
const T0 = Date.parse('2026-12-12T12:00:00+03:00'), W = weekKey(T0), WIN = hisarWin(W);
const ok = r => r.j.ok === true;
const must = (r, m) => { if (!ok(r)) throw new Error(m + ' ' + JSON.stringify(r.j).slice(0, 200)); return r.j.result; };
const ozet = { tur, W, win: { start: new Date(WIN.start).toISOString(), end: new Date(WIN.end).toISOString(), resolveAt: new Date(WIN.resolveAt).toISOString() } };
console.log(ozet);
async function klanKur(E, ad, uyeN, race = 'sancak') {
  saat.T = WIN.start - 3 * 3600000;
  const R = await E.oyuncu(ad + 'R', { race, yama: hazir() });
  const id = must(await R.act('clan.create', { name: ad + 'Kl' }), 'create').id;
  const U = [];
  for (let i = 0; i < uyeN; i++) { const P = await E.oyuncu(ad + 'U' + i, { race, yama: hazir() }); must(await P.act('clan.join', { id }), 'join'); U.push(P); }
  return { id, R, U, all: [R, ...U] };
}
const klan = async (E, id) => (await E.st.get('clan', id))?.doc;
const hs = async (E, id) => { const d = await klan(E, id); return d?.hisar?.week === W ? d.hisar.score : 0; };
const uyeHs = async (E, id, P) => { const d = await klan(E, id); const m = d?.members.find(x => String(x.id) === String(P.pid)); return m ? (m.hw === W ? m.hs || 0 : 0) : null; };
const yerelSkor = r => r.score;

try {
  // ============ Ana ortam (sancak): P1–P6, P8, P9 ============
  const E = await ortam(tur);
  const X = await klanKur(E, 'Xa', 3), Y = await klanKur(E, 'Ya', 3);
  // P1: pencere öncesi kuşatma (start-10dk): ref 'siege', haftalık siege hakkı, hisar puanı YOK
  { saat.T = WIN.start - 10 * MIN; const v = must(await X.R.act('hisar.view'), 'view');
    const k = await kusatma(X.R); const f = await k.bitir(WIN.start - 9 * MIN); const s = await X.R.kayit();
    const pass = k.ref === 'siege' && f.kod === 'ok' && (await hs(E, X.id)) === 0 && s.weekly.siege === 1 && !(s.weekly.hisar > 0) && v.win.open === false;
    D.kayit('P1 pencere öncesi kuşatma hisar puanı yazmaz', pass ? 'PASS' : 'FAIL', { ref: k.ref, finish: f.kod, score: f.score, klanHisar: await hs(E, X.id), weekly: s.weekly && { siege: s.weekly.siege, hisar: s.weekly.hisar }, viewOpen: v.win.open }); }
  // P2: pencereden 20 sn önce başla, pencere içinde bitir → hisar puanı yok (başlangıç anı belirler)
  { saat.T = WIN.start - 20000; const k = await kusatma(X.U[0]); const f = await k.bitir(WIN.start + 60000);
    D.kayit('P2 pencere öncesi başlayıp içinde biten savaş sayılmaz', k.ref === 'siege' && f.kod === 'ok' && (await hs(E, X.id)) === 0 ? 'PASS' : 'FAIL', { ref: k.ref, score: f.score, klanHisar: await hs(E, X.id) }); }
  // P3: pencere içinde 5 hak; 6. başlangıç reddi; klan puanı = Σ skor, üye payı
  { saat.T = WIN.start + MIN; const M = X.U[1], skorlar = []; let ret = null;
    for (let i = 0; i < 6; i++) { const k = await kusatma(M); if (k.start) { ret = k.start; break; } const f = await k.bitir(); skorlar.push(f.score); saat.T += 1000; }
    const sum = skorlar.reduce((a, b) => a + b, 0), kh = await hs(E, X.id), mh = await uyeHs(E, X.id, M), s = await M.kayit(), v = must(await M.act('hisar.view'), 'v');
    const pass = skorlar.length === HISAR.tries && ret === 'weekly-limit' && kh === sum && mh === sum && s.weekly.hisar === 5 && v.tries.used === 5 && v.win.open === true && v.myScore === sum;
    D.kayit('P3 pencere içi 5 hak, 6. ret, klan puanı = Σ skor', pass ? 'PASS' : 'FAIL', { skorlar, sum, klanHisar: kh, uyeHs: mh, ret, weeklyHisar: s.weekly.hisar, viewTries: v.tries, myScore: v.myScore, myPart: v.myPart }); }
  // P4: 4 hak kullanılmışken 6 eşzamanlı battle.start (iki sunucu) → tam 1 başarı, hak 5
  { const M = X.U[2]; const before = await hs(E, X.id); let sum = 0;
    for (let i = 0; i < 4; i++) { const k = await kusatma(M); const f = await k.bitir(); sum += f.score; saat.T += 1000; }
    const rs = await paralel(6, j => M.act('battle.start', { mode: 'siege' }, j));
    const oks = rs.filter(ok), s = await M.kayit();
    let f5 = null; if (oks.length === 1) { const k = await kusatma(M, { basla: false, b0: oks[0].j.result.battle }); f5 = await k.bitir(); sum += f5.score; }
    const after = await hs(E, X.id);
    const pass = oks.length === 1 && s.weekly.hisar === 5 && after - before === sum;
    D.kayit('P4 son hak için 6 eşzamanlı başlangıç', pass ? 'PASS' : 'FAIL', { kodlar: kodlar(rs), weeklyHisar: s.weekly.hisar, klanFark: after - before, sum }); }
  // P9: klan değiştirme: Z X adına 2 savaş, ayrılır, Y'ye katılır, 3 savaş, 6. ret. X Z'nin puanını tutar mı? Toplam hak 5 aşılmaz.
  { const Z = await E.oyuncu('Zg', { yama: hazir() }); must(await Z.act('clan.join', { id: X.id }), 'zjoin');
    const x0 = await hs(E, X.id), y0 = await hs(E, Y.id); let sx = 0, sy = 0;
    for (let i = 0; i < 2; i++) { const k = await kusatma(Z); sx += (await k.bitir()).score; saat.T += 1000; }
    const x1 = await hs(E, X.id);
    // savaş sürerken ayrılma / katılma denemesi (busy)
    const s6 = await Z.act('battle.start', { mode: 'siege' }); const busyLeave = await Z.act('clan.leave'); const k6 = await kusatma(Z, { basla: false, b0: s6.j.result.battle }); sx += (await k6.bitir()).score; saat.T += 1000;
    must(await Z.act('clan.leave'), 'leave'); must(await Z.act('clan.join', { id: Y.id }), 'join2');
    const x2 = await hs(E, X.id);
    let ret = null, nY = 0; for (let i = 0; i < 4; i++) { const k = await kusatma(Z); if (k.start) { ret = k.start; break; } sy += (await k.bitir()).score; nY++; saat.T += 1000; }
    const y1 = await hs(E, Y.id), dX = await klan(E, X.id);
    const pass = busyLeave.j.code === 'in-battle' && x2 - x0 === sx && y1 - y0 === sy && nY === 2 && ret === 'weekly-limit';
    D.kayit('P9 klan değiştirme: toplam hak 5, savaşta ayrılma yok, puan ilk klanda kalır', pass ? 'PASS' : 'FAIL', { busyLeave: busyLeave.j.code, xKazanc: x2 - x0, sx, yKazanc: y1 - y0, sy, YadinaSavas: nY, ret, ZhalaXuyesi: dX.members.some(m => String(m.id) === String(Z.pid)), not: 'X, ayrılan üyenin puanını tutar (tasarım)' });
    // çok karakter: aynı hesap ikinci karakter açar, X'e katılır, 5 hak daha
    const c2 = await Z.call(1, '/api/char', { type: 'char.create', name: 'Zikinci' + Z.pid, race: 'sancak', cls: 'mage', gender: 'f' });
    if (c2.j.ok) {
      const { charCurrent } = await import('../../oyun-son/shared/account.js'); const pid2 = await charCurrent(E.st, 'u:' + Z.user);
      await E.yama(pid2, hazir()); must(await Z.act('clan.join', { id: X.id }), 'z2join');
      const xa = await hs(E, X.id); let s2 = 0, n2 = 0; for (let i = 0; i < 5; i++) { const k = await kusatma(Z); if (k.start) break; s2 += (await k.bitir()).score; n2++; saat.T += 1000; }
      D.kayit('P9b aynı hesabın ikinci karakteri aynı pencerede +5 hak', n2 === 5 ? 'BILGI' : 'PASS', { slots: CHAR.slots, pid2, ikinciKarakterSavas: n2, xKazanc: (await hs(E, X.id)) - xa, s2 });
    } else D.kayit('P9b ikinci karakter', 'BLOCKED', c2.j);
  }
  // P5: end-1ms başla (ref hisar:W), grace içinde (end+5dk) bitir → sayılır; end+1ms başlangıç → 'siege'
  { saat.T = WIN.end - 1; const y0 = await hs(E, Y.id); const k = await kusatma(Y.R); const f = await k.bitir(WIN.end + 5 * MIN);
    const y1 = await hs(E, Y.id);
    saat.T = WIN.end + 1; const k2 = await kusatma(Y.U[0]); const f2 = await k2.bitir(WIN.end + 2 * MIN); const y2 = await hs(E, Y.id);
    const pass = k.ref === `hisar:${W}` && y1 - y0 === f.score && k2.ref === 'siege' && y2 === y1;
    D.kayit('P5 son milisaniyede başlayan savaş grace içinde sayılır; kapanıştan sonra başlayan sayılmaz', pass ? 'PASS' : 'FAIL', { ref1: k.ref, score1: f.score, fark1: y1 - y0, ref2: k2.ref, fark2: y2 - y1 }); }
  // P6: pencere içinde başla, çözüm anından 1 ms sonra bitir → sayılmaz (ödül/siege yazılır)
  let p6;
  { saat.T = WIN.end - 2; const y0 = await hs(E, Y.id); const k = await kusatma(Y.U[1]); const f = await k.bitir(WIN.resolveAt + 1); const y1 = await hs(E, Y.id); const s = await Y.U[1].kayit();
    p6 = { ref: k.ref, kod: f.kod, score: f.score, fark: y1 - y0, pendHisar: s.pend.hisar };
    D.kayit('P6 çözüm anından sonra biten pencere savaşı sayılmaz', k.ref === `hisar:${W}` && f.kod === 'ok' && y1 === y0 ? 'PASS' : 'FAIL', p6); }
  // P8: çözüm anında eşzamanlı ilk istekler (hisar.view + clan.view + realm.view) iki sunucuda; vergi paylaşımı korunumu
  { const h0 = (await E.st.get('hisar', 'sancak'))?.doc;
    const vergi = [9001, 9002, 9003]; for (const [i, n] of vergi.entries()) await E.st.commit([{ t: 'put', coll: 'tax', id: 'hsrtax' + i, doc: { f: 'sancak', n, at: WIN.end, src: 'hsr' }, ver: null, k1: 'sancak', n1: WIN.end + i }]);
    const r0 = (await E.st.get('realm', 'sancak'))?.doc;
    const xs = await hs(E, X.id), ys = await hs(E, Y.id), beklenen = xs > ys ? X.id : xs < ys ? Y.id : null;
    saat.T = WIN.resolveAt + 5;
    const ak = [...X.all, ...Y.all], tipler = ['hisar.view', 'clan.view', 'realm.view'];
    const isler = []; ak.forEach((P, i) => tipler.forEach((t, j) => isler.push({ P, t, k: i + j })));
    const rs = await Promise.all(isler.map(x => x.P.act(x.t, {}, x.k)));
    const h = (await E.st.get('hisar', 'sancak')).doc, r1 = (await E.st.get('realm', 'sancak'))?.doc;
    const views = rs.filter((r, i) => isler[i].t === 'hisar.view' && ok(r)).map(r => r.j.result.owner?.id || null);
    const dueSum = Object.values(h.due || {}).reduce((a, b) => a + b, 0);
    const trX = (await klan(E, X.id)).hq?.tre || 0, trY = (await klan(E, Y.id)).hq?.tre || 0;
    const gold = (r1?.gold || 0) - (r0?.gold || 0), toplam = dueSum + h.pool + gold + trX + trY - 0;
    const tumGorus = new Set(views);
    const pass = h.week === W && h.owner?.id === beklenen && h.last?.week === W && toplam === vergi.reduce((a, b) => a + b, 0) && rs.every(r => r.status < 500);
    D.kayit('P8 çözüm anı eşzamanlı ilk istekler: tek sahip, tek sonuç, vergi korunumu', pass ? 'PASS' : 'FAIL', { onceHisarWeek: h0?.week ?? null, sonuc: { week: h.week, owner: h.owner?.id, since: h.owner?.since === WIN.resolveAt ? 'resolveAt' : h.owner?.since, last: h.last }, beklenen, xs, ys, kodlar: kodlar(rs), gorusSahipleri: [...tumGorus], due: h.due, pool: h.pool, realmGoldFark: gold, treX: trX, treY: trY, toplam, vergi: vergi.reduce((a, b) => a + b, 0) });
    // vergi payı toplama yarışı: sahip klanın iki üyesi aynı anda clan.view (iki sunucu) → pay hazineye bir kez
    const O = h.owner?.id === X.id ? X : Y; await E.st.commit([{ t: 'put', coll: 'tax', id: 'hsrtax9', doc: { f: 'sancak', n: 30000, at: saat.T, src: 'hsr' }, ver: null, k1: 'sancak', n1: saat.T }]);
    saat.T += 60000; must(await O.R.act('realm.view'), 'rv'); const hb = (await E.st.get('hisar', 'sancak')).doc, due = hb.due[O.id] || 0, t0 = (await klan(E, O.id)).hq?.tre || 0;
    const rs2 = await Promise.all(O.all.map((P, i) => P.act('clan.view', {}, i)));
    const t1 = (await klan(E, O.id)).hq?.tre || 0, ha = (await E.st.get('hisar', 'sancak')).doc;
    D.kayit('P8b sahip klan payını eşzamanlı clan.view ile toplama (çift tahsil yok)', t1 - t0 === due && !(ha.due[O.id] > 0) ? 'PASS' : 'FAIL', { due, hazineFark: t1 - t0, kalanDue: ha.due[O.id] || 0, kodlar: kodlar(rs2) });
  }
  ozet.ana = { say: E.say, hatalar: E.hatalar.slice(0, 5), hataN: E.hatalar.length };
  await E.kapat();

  // ============ P7: çözüm anı sınır yarışı (ayrı ortam, ocak) ============
  { const E2 = await ortam(tur); const A = await klanKur(E2, 'Aa', 1, 'ocak'), B = await klanKur(E2, 'Bb', 1, 'ocak'), Zv = await klanKur(E2, 'Zv', 0, 'ocak');
    saat.T = WIN.start + MIN;
    let sa = 0; for (let i = 0; i < 2; i++) { const k = await kusatma(A.R); sa += (await k.bitir()).score; saat.T += 1000; }
    let sb = 0; { const k = await kusatma(B.R); sb += (await k.bitir()).score; saat.T += 1000; }
    // B'nin geç savaşı: pencerede başlar, hamleler biter, finish çözüm anından 1 ms önce gelir ama commit'i (sunucu A) yavaş
    saat.T = WIN.end - 1000; const kl = await kusatma(B.U[0], { k: 0 });
    saat.T = Math.max(WIN.resolveAt - 1, kl.taban); const tFinish = saat.T;
    gec.A = 1500;
    const pF = B.U[0].act('battle.finish', { id: kl.b.id }, 0);
    await new Promise(r => setTimeout(r, 300));
    saat.T = WIN.resolveAt + 1; const v = await Zv.R.act('hisar.view', {}, 1);
    const f = await pF; gec.A = 0;
    const h = (await E2.st.get('hisar', 'ocak')).doc; const aS = (await E2.st.get('clan', A.id)).doc.hisar, bS = (await E2.st.get('clan', B.id)).doc.hisar;
    const lastB = h.last?.top.find(t => t.id === B.id)?.score ?? 0, sonB = bS?.week === W ? bS.score : 0, sonA = aS?.week === W ? aS.score : 0;
    const kayip = sonB - lastB;
    const dogruSahip = sonA > sonB ? A.id : sonB > sonA ? B.id : (h.owner?.id ?? null);
    D.kayit('P7 çözüm anı sınırı: now<resolveAt ile başlayan finish, settle sonrası commit olursa puan sonuca girmez', kayip > 0 ? 'FAIL' : 'PASS', { tFinish: tFinish === WIN.resolveAt - 1 ? 'resolveAt-1ms' : tFinish - WIN.resolveAt, finish: f.j.ok ? { score: f.j.result.score } : f.j.code, viewOwner: v.j.result?.owner?.id, settleTop: h.last?.top, sonA, sonB, settleSonrasiYazilanB: kayip, hisarSahibi: h.owner?.id, sonPuanlaraGoreSahip: dogruSahip, sahiplikYanlis: dogruSahip !== h.owner?.id, sa, sb, gecikmeMs: 1500 });
    ozet.p7 = { say: E2.say, hataN: E2.hatalar.length, hatalar: E2.hatalar.slice(0, 3) };
    // finish yeniden oynatma süresi (gerçek pencere genişliği ölçüsü): aynı ortamda gecikmesiz 3 kuşatma finish süresi
    await E2.kapat();
  }
} catch (e) { console.error('HATA', e); D.kayit('BETIK', 'HATA', String(e?.stack || e).slice(0, 500)); process.exitCode = 1; }
fs.writeFileSync(`../kanit/pencere_${tur}_ozet.json`, JSON.stringify({ ozet, satir: D.satir }, null, 1));
process.exit(process.exitCode || 0);
