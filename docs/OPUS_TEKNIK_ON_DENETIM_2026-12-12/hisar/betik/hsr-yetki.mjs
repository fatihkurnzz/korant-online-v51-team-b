// HSR Görev 2: Hisar savaşı / vergi payı / havuz / ittifak paylaşımı YETKİ yönü (rütbe × işlem, gerçek HTTP, iki sunucu).
// Aktörler: X klanı R Y K U · X'in müttefiki C: RC UC · yabancı B: R2 U2 · N klansız · KK X'ten atılmış (bayat p.clan, ping yok)
// Kullanım: node hsr-yetki.mjs [mem|pg]
import { ortam, saat, hazir, kusatma, defter, MIN } from './hsr-ortam.mjs';
import { hisarWin } from '../../oyun-son/shared/hisar.js';
import { weekKey } from '../../oyun-son/shared/content.js';
const tur = process.argv[2] || 'mem';
const D = defter('HSR-Y-' + tur, `../kanit/yetki_${tur}.json`);
const W = weekKey(Date.parse('2026-12-12T12:00:00+03:00')), WIN = hisarWin(W);
const must = (r, m) => { if (!r.j.ok) throw new Error(m + ' ' + JSON.stringify(r.j).slice(0, 200)); return r.j.result; };
const kod = r => (r.j.ok ? 'İ' : 'r:' + r.j.code);
const E = await ortam(tur);
try {
  saat.T = WIN.start - 3 * 3600000;
  const A = {};
  const mk = async k => (A[k] = await E.oyuncu('Yt' + k, { yama: hazir() }));
  await mk('R'); const X = must(await A.R.act('clan.create', { name: 'YetkiX' }), 'cx').id;
  for (const k of ['Y', 'K', 'U', 'KK']) { await mk(k); must(await A[k].act('clan.join', { id: X }), 'j' + k); }
  must(await A.R.act('clan.rank', { id: A.Y.pid, rank: 'yardimci' }), 'rY'); must(await A.R.act('clan.rank', { id: A.K.pid, rank: 'kidemli' }), 'rK');
  await mk('RC'); const C = must(await A.RC.act('clan.create', { name: 'YetkiC' }), 'cc').id; await mk('UC'); must(await A.UC.act('clan.join', { id: C }), 'jUC');
  await mk('R2'); const B = must(await A.R2.act('clan.create', { name: 'YetkiB' }), 'cb').id; await mk('U2'); must(await A.U2.act('clan.join', { id: B }), 'jU2');
  await mk('N');
  must(await A.Y.act('ally.invite', { id: C }), 'ai'); must(await A.RC.act('ally.accept', { id: X }), 'aa');
  must(await A.R.act('clan.kick', { id: A.KK.pid }), 'kick');
  const aktor = ['R', 'Y', 'K', 'U', 'RC', 'UC', 'R2', 'U2', 'N', 'KK'];
  const klanOf = { R: X, Y: X, K: X, U: X, RC: C, UC: C, R2: B, U2: B, N: null, KK: null };
  const hs = async id => { const d = (await E.st.get('clan', id))?.doc; return d?.hisar?.week === W ? d.hisar.score : 0; };
  const M = {}; const sap = [];
  // 1) Pencere içinde kuşatma savaşı: başlatma + bitiş; puan yalnız kendi klanına
  saat.T = WIN.start + MIN;
  for (const k of aktor) {
    const once = { X: await hs(X), C: await hs(C), B: await hs(B) };
    const kk = await kusatma(A[k]); let f = null;
    if (!kk.start) { f = await kk.bitir(); saat.T += 1000; }
    const sonra = { X: await hs(X), C: await hs(C), B: await hs(B) };
    const fark = Object.fromEntries(Object.keys(sonra).map(c => [c, sonra[c] - once[c]]));
    const hedef = klanOf[k] === X ? 'X' : klanOf[k] === C ? 'C' : klanOf[k] === B ? 'B' : null;
    const s = await A[k].kayit();
    M[k] = { start: kk.start ? 'r:' + kk.start : 'İ', ref: kk.ref, finish: f?.kod, score: f?.score, fark, pendHisar: s.pend?.hisar, pclan: s.clan };
    const beklenenStart = k === 'N' ? 'r:no-clan' : 'İ';
    const yanlis = Object.entries(fark).filter(([c, v]) => v !== 0 && c !== hedef).length || (hedef && f?.score > 0 && fark[hedef] !== f.score) || (!hedef && Object.values(fark).some(v => v));
    if (M[k].start !== beklenenStart || yanlis) sap.push(k);
  }
  D.kayit('Y1 kuşatma savaşı rütbe×klan (puan yalnız kendi klanına; klansız ret; atılmış üye puan yazamaz)', sap.length ? 'FAIL' : 'PASS', { M, sapma: sap });
  // 2) dev.hisar (test sürümü) — gerçek sunucuda herkes için ret
  const dv = {}; let dvSap = 0;
  for (const k of aktor) { dv[k] = []; for (const op of ['score', 'resolve', 'pay']) { const r = await A[k].act('dev.hisar', { op }, dv[k].length); dv[k].push(kod(r)); if (r.j.ok) dvSap++; } }
  D.kayit('Y2 dev.hisar score/resolve/pay sunucu kipinde herkese kapalı', dvSap ? 'FAIL' : 'PASS', dv);
  // 3) Çözüm: X sahip, C müttefik. Vergi sweep'i (realm.view) herhangi bir oyuncu tetikler; paylar klanlara due olarak yazılır
  saat.T = WIN.resolveAt + 1000;
  const v = {}; for (const k of aktor) { const r = await A[k].act('hisar.view'); v[k] = r.j.ok ? { owner: r.j.result.owner?.name, mine: r.j.result.owner?.mine, ally: r.j.result.owner?.ally, canAlly: r.j.result.ally?.can } : 'r:' + r.j.code; }
  const h1 = (await E.st.get('hisar', 'sancak')).doc;
  D.kayit('Y3 hisar.view rütbe×klan görünümü ve çözüm', h1.owner?.id === X ? 'PASS' : 'FAIL', { owner: h1.owner?.name, v });
  for (const [i, n] of [30000, 30001].entries()) await E.st.commit([{ t: 'put', coll: 'tax', id: 'ytax' + i, doc: { f: 'sancak', n, at: saat.T, src: 'hsr' }, ver: null, k1: 'sancak', n1: saat.T + i }]);
  const rv = await A.N.act('realm.view');
  const h2 = (await E.st.get('hisar', 'sancak')).doc;
  D.kayit('Y4 vergi bölüşümü: klansız oyuncunun realm.view sweep tetiklemesi paylaşımı değiştirmiyor (sistem işi)', rv.j.ok && h2.due[X] > 0 && h2.due[C] > 0 && !h2.due[B] ? 'PASS' : 'FAIL', { realmView: kod(rv), due: h2.due, pool: h2.pool, inc: h2.inc });
  // 4) Pay tahsili: clan.view rütbe×klan; akçe oyuncuya değil klan hazinesine; yabancı/klansız/atılmış alamaz
  const tre = async id => (await E.st.get('clan', id))?.doc?.hq?.tre || 0;
  const t = {}; let tSap = 0; const dueX = h2.due[X], dueC = h2.due[C];
  for (const k of ['U', 'UC', 'U2', 'N', 'KK', 'R', 'RC']) {
    const t0 = { X: await tre(X), C: await tre(C), B: await tre(B) }, a0 = (await A[k].kayit()).akce;
    const r = await A[k].act('clan.view');
    const t1 = { X: await tre(X), C: await tre(C), B: await tre(B) }, a1 = (await A[k].kayit()).akce;
    t[k] = { kod: kod(r), gone: r.j.result?.gone, hazineFark: { X: t1.X - t0.X, C: t1.C - t0.C, B: t1.B - t0.B }, akceFark: a1 - a0 };
    if (a1 !== a0) tSap++;
  }
  const pass4 = !tSap && t.U.hazineFark.X === dueX && t.UC.hazineFark.C === dueC && t.R.hazineFark.X === 0 && t.U2.hazineFark.B === 0 && !Object.values(t.N.hazineFark).some(x => x) && !Object.values(t.KK.hazineFark).some(x => x);
  D.kayit('Y5 pay tahsili clan.view: her üye kendi klanının payını hazineye alır, kişiye akçe yok, başkası alamaz', pass4 ? 'PASS' : 'FAIL', { dueX, dueC, t });
  // 5) İttifaktan ayrılınca: yeni vergi müttefike yazılmaz; ayrılmadan önce yazılan pay tahsil edilebilir
  await E.st.commit([{ t: 'put', coll: 'tax', id: 'ytax9', doc: { f: 'sancak', n: 9000, at: saat.T, src: 'hsr' }, ver: null, k1: 'sancak', n1: saat.T + 9 }]);
  must(await A.N.act('realm.view'), 'rv2'); const dueC2 = (await E.st.get('hisar', 'sancak')).doc.due[C] || 0;
  const al = await A.UC.act('ally.leave'); const al2 = await A.RC.act('ally.leave');
  await E.st.commit([{ t: 'put', coll: 'tax', id: 'ytax10', doc: { f: 'sancak', n: 9000, at: saat.T, src: 'hsr' }, ver: null, k1: 'sancak', n1: saat.T + 10 }]);
  must(await A.N.act('realm.view'), 'rv3'); const h3 = (await E.st.get('hisar', 'sancak')).doc;
  const c0 = await tre(C); await A.UC.act('clan.view'); const c1 = await tre(C);
  D.kayit('Y6 ittifak bozulduktan sonra pay yönü', kod(al) === 'r:no-perm' && al2.j.ok && (h3.due[C] || 0) === dueC2 && c1 - c0 === dueC2 ? 'PASS' : 'FAIL', { UCayrilma: kod(al), RCayrilma: kod(al2), dueCOnce: dueC2, dueCSonra: h3.due[C] || 0, tahsil: c1 - c0, dueX: h3.due[X] });
  // 6) Hisar sahibi klanın vergi payını harcama: clan.hqup yetkisi (hq ≥ Yardımcı) — hazine kaynağı vergi
  await E.yama(A.R.pid, () => {}); const dX = (await E.st.get('clan', X)); dX.doc.lvl = 5; await E.st.commit([{ t: 'put', coll: 'clan', id: X, doc: dX.doc, ver: dX.ver, k1: 'sancak', n1: 1, n2: 0 }]);
  const hq = {}; for (const k of ['U', 'K', 'Y']) { const r = await A[k].act('clan.hqup', { id: 'talim' }); hq[k] = kod(r); }
  D.kayit('Y7 vergi gelirini (hazine) harcama: clan.hqup', hq.U === 'r:no-perm' && hq.K === 'r:no-perm' && (hq.Y === 'İ' || hq.Y.startsWith('r:') && hq.Y !== 'r:no-perm') ? 'PASS' : 'FAIL', hq);
} catch (e) { D.kayit('BETIK', 'HATA', String(e?.stack || e).slice(0, 500)); }
console.log('say', E.say, 'hata', E.hatalar.length, E.hatalar.slice(0, 2));
await E.kapat(); process.exit(0);
