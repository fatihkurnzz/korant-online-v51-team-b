// MYD-L: Canlı Meydan iki istemcili eşleşme, gerçek HTTP, iki sunucu örneği (8851/8852) tek PG.
//   cd k2-meydan && DATABASE_URL=... node _opus_denetim/betik/myd-canli.mjs pg
import { ortam, paralel, oklar, kodlar, saat, defter, DAY } from './ortam.mjs';
import { hazir, pencere, oyna, sub } from './ortak.mjs';

const tur = process.argv[2] || 'pg';
const D = defter('L-' + tur);
const E = await ortam(tur);
{ for (const f of ['ocak', 'sancak']) { const r = await E.st.get('nufus', 'reg:' + f); await E.st.commit([{ t: 'put', coll: 'nufus', id: 'reg:' + f, doc: { n: 100000 }, ver: r ? r.ver : null }]); } }
const t = Math.random().toString(36).slice(2, 5);
const ar = async P => (await P.kayit()).arena;
const durum = async P => { const a = await ar(P); return { live: a.live ?? 1000, rating: a.rating, sw: a.sw, sl: a.sl, wins: a.wins, losses: a.losses, vs: (await P.kayit()).daily.vs, used: (await P.kayit()).daily.arena }; };
const defDocs = async P => (await E.st.query('brep', { k1: 'd:' + P.pid, limit: 50 })).map(r => ({ by: r.doc.byId, mode: r.doc.mode, win: r.doc.win, draw: r.doc.draw }));
const yeni = async (ad, race, lvl) => { const P = await E.oyuncu(ad + t, { race }); await P.act('ping'); await P.yama(hazir(lvl)); return P; };

try {
  // ---------- L1: iki gerçek oyuncu aynı anda Canlı Meydan'a girer ----------
  const A = await yeni('canA', 'sancak', 40), B = await yeni('canB', 'ocak', 40);
  const pa = await A.act('arena.list', {}, 0), pb = await B.act('arena.list', {}, 1); // savunma kaydı + dizin
  const A0 = await durum(A), B0 = await durum(B);
  pencere();
  const [fa, fb] = await Promise.all([A.act('live.find', {}, 0), B.act('live.find', {}, 1)]);
  const oppA = (await ar(A)).liveOpp?.id, oppB = (await ar(B)).liveOpp?.id;
  D.kayit('MYD-L1a eşzamanlı live.find iki istemci', 'BILGI', { arenaList: [pa.j.ok, pb.j.ok], findOk: [fa.j.ok, fb.j.ok, fa.j.code, fb.j.code], A_rakip: oppA, B_rakip: oppB, A_pid: A.pid, B_pid: B.pid, karsilikli: oppA === String(B.pid) && oppB === String(A.pid) });
  const [sa, sb] = await Promise.all([A.act('battle.start', { mode: 'live' }, 0), B.act('battle.start', { mode: 'live' }, 1)]);
  const ba = sa.j.result?.battle, bb = sb.j.result?.battle;
  D.kayit('MYD-L1b iki savaşın rakip tarafı', 'BILGI', { startOk: [sa.j.ok, sb.j.ok, sa.j.code, sb.j.code], A_dalga_ai: ba?.waves?.[0]?.map(u => ({ ai: u.ai, ad: u.name })), A_savas_timer: ba?.opts?.timer, B_savas_ayri_id: bb?.id, ayni_tohum: ba?.seed !== undefined && ba?.seed === bb?.seed });
  const [ra, rb] = await Promise.all([oyna(A, ba, 0), oyna(B, bb, 1)]);
  const A1 = await durum(A), B1 = await durum(B);
  const dA = await defDocs(A), dB = await defDocs(B);
  // savunma puanları bir sonraki arena.list'te işlenir
  const ga = await A.act('arena.list', {}, 1), gb = await B.act('arena.list', {}, 0);
  const A2 = await durum(A), B2 = await durum(B);
  const winA = ra.f?.result?.win, winB = rb.f?.result?.win;
  const sonuc = { A: { win: winA, draw: ra.f?.result?.draw, ratingFark: ra.f?.result?.rating, live: [A0.live, A1.live, A2.live], arenaRating: [A0.rating, A1.rating, A2.rating], defGain: ga.j.result?.defGain }, B: { win: winB, draw: rb.f?.result?.draw, ratingFark: rb.f?.result?.rating, live: [B0.live, B1.live, B2.live], arenaRating: [B0.rating, B1.rating, B2.rating], defGain: gb.j.result?.defGain }, savunmaKayitlariA: dA, savunmaKayitlariB: dB, hatalar: [ra.hata, rb.hata] };
  const ikisiKazandi = winA && winB, toplamLive = (A2.live - A0.live) + (B2.live - B0.live), toplamTum = toplamLive + (A2.rating - A0.rating) + (B2.rating - B0.rating);
  D.kayit('MYD-L1c sonuç simetrisi / puan korunumu', ikisiKazandi || (!winA && !winB) ? 'FAIL' : 'BILGI', { ...sonuc, ikisiDeKazandi: !!ikisiKazandi, ikisiDeKaybetti: !winA && !winB, toplamLiveDegisim: toplamLive, toplamTumPuanDegisim: toplamTum });

  // ---------- L2: aynı rakiple günlük sınır (GUARD.arenaSameOpp = 3) Canlı Meydan'da; çekilme (RATED_ABANDON live) ----------
  const C = await yeni('canC', 'sancak', 40), Dd = await yeni('canD', 'ocak', 40);
  await Dd.act('arena.list', {}, 0); await C.act('arena.list', {}, 1);
  // C'nin bandında başka gerçek ocak kaydı: B ve Dd. B'nin kaydını sınır testinden çıkarmak için C'ye B'yi 3 kez "kullanılmış" yazmak yerine
  // gerçek akış: her tur live.find → start → (çekil) ve rakip kimliğini kaydet
  const turlar = [];
  for (let n = 0; n < 9; n++) {
    pencere();
    const f = await C.act('live.find', {}, n % 2); if (!f.j.ok) { turlar.push({ n, find: f.j.code }); break; }
    const opp = (await ar(C)).liveOpp?.id;
    const s = await C.act('battle.start', { mode: 'live' }, (n + 1) % 2); if (!s.j.ok) { turlar.push({ n, opp, start: s.j.code }); continue; }
    const once = await durum(C);
    const ab = await C.act('battle.abandon', { id: s.j.result.battle.id }, n % 2);
    const sonra = await durum(C);
    turlar.push({ n, opp, cekilme: ab.j.ok, forfeit: ab.j.result?.forfeit, win: ab.j.result?.win, puanFark: ab.j.result?.rating, live: [once.live, sonra.live], sl: [once.sl, sonra.sl], losses: [once.losses, sonra.losses], used: sonra.used });
  }
  const sayac = {}; for (const x of turlar) if (x.opp && x.cekilme) sayac[x.opp] = (sayac[x.opp] || 0) + 1;
  const asim = Object.entries(sayac).filter(([id, n]) => !id.startsWith('bot') && n > 3);
  const dDef = await defDocs(Dd), bDef = (await defDocs(B)).filter(x => x.by === String(C.pid));
  D.kayit('MYD-L2a aynı rakiple günlük sınır (live, 3)', asim.length ? 'FAIL' : 'PASS', { rakipSayaci: sayac, asim, turlar: turlar.map(x => sub(x, ['n', 'opp', 'find', 'start', 'cekilme', 'used'])) });
  const cek = turlar.filter(x => x.cekilme);
  D.kayit('MYD-L2b çekilme = yenilgi (live)', cek.length && cek.every(x => x.forfeit && x.win === false) ? 'PASS' : 'FAIL', { ornek: cek.slice(0, 2), puanDususu: cek.map(x => x.live[1] - x.live[0]), savunanaKayit_D: dDef.length, savunanaKayit_B_Cden: bDef.length, not: 'kLive=0: çekilmenin puan bedeli 0 (yalnız hak); savunana savunma kaydı/+3 düşmez' });
  // 10 hak bitti mi
  pencere();
  const fz = await C.act('live.find', {}, 0);
  D.kayit('MYD-L2c günlük hak (10) bitince live.find', fz.j.code === 'no-ticket' ? 'PASS' : 'BILGI', { kod: fz.j.code, used: (await durum(C)).used });

  // ---------- L3: hedefli rakip (feud.revenge herhangi bir kimlikle) ve yan hesap ----------
  const M = await yeni('anaM', 'sancak', 40), Y = await yeni('yanY', 'ocak', 12); // Y: M'nin sahibine ait zayıf yan hesap (ayrı hesap)
  await Y.act('arena.list', {}, 0); await M.act('arena.list', {}, 1);
  const rv = await M.act('feud.revenge', { id: String(Y.pid) }, 0); // M ile Y hiç dövüşmedi
  const k0 = await durum(M), ys = [];
  for (let n = 0; n < 4; n++) {
    const r = n === 0 ? rv : await M.act('feud.revenge', { id: String(Y.pid) }, n % 2);
    const s = await M.act('battle.start', { mode: 'arena', opp: 0 }, n % 2);
    if (!s.j.ok) { ys.push({ n, revenge: r.j.ok, start: s.j.code }); continue; }
    const o = await oyna(M, s.j.result.battle, n % 2, 2000);
    ys.push({ n, revenge: r.j.ok, win: o.f?.result?.win, puan: o.f?.result?.rating, hata: o.hata?.code });
  }
  const k1 = await durum(M);
  D.kayit('MYD-L3a feud.revenge ile hiç karşılaşılmamış yan hesabı hedefleme', rv.j.ok ? 'FAIL' : 'PASS', { revengeIlk: rv.j.ok ? 'kabul' : rv.j.code, turlar: ys, puan: [k0.rating, k1.rating], not: 'sınır: aynı rakibe günde 3 (countVs)' });
  // Yan hesap kasıtlı kaybeder: Y (lvl 12 ocak) M'ye saldırır; M her yenilgide +3 savunma puanı alır
  const yz = [];
  for (let n = 0; n < 4; n++) {
    const r = await Y.act('feud.revenge', { id: String(M.pid) }, n % 2);
    const s = await Y.act('battle.start', { mode: 'arena', opp: 0 }, n % 2);
    if (!s.j.ok) { yz.push({ n, revenge: r.j.ok ? 'ok' : r.j.code, start: s.j.code }); continue; }
    const o = await oyna(Y, s.j.result.battle, n % 2, 2000);
    yz.push({ n, win: o.f?.result?.win, hata: o.hata?.code });
  }
  const g = await M.act('arena.list', {}, 0); const k2 = await durum(M);
  D.kayit('MYD-L3b yan hesabın kasıtlı yenilgisi → ana hesaba savunma puanı', (g.j.result?.defGain || 0) > 0 ? 'FAIL' : 'PASS', { yanTurlar: yz, defGain: g.j.result?.defGain, puan: [k1.rating, k2.rating], gunlukKazanimAnaHesap: k2.rating - k0.rating });
  // Aynı hesap, ikinci karakter (karşı ırk) mümkün mü? Mümkünse ana karakter kendi yan karakterine saldırabilir mi?
  const c2 = await E.call(0, '/api/char', { type: 'char.create', name: ('Ikinci' + t).slice(0, 12), race: 'ocak', cls: 'warrior', gender: 'm' }, M.tok, M.hdr);
  const liste = await E.call(1, '/api/char', { type: 'char.list' }, M.tok, M.hdr);
  D.kayit('MYD-L3c aynı hesapta ikinci karakter', 'BILGI', { olustur: c2.j.ok ? 'ok' : c2.j.code, mesaj: c2.j.message, liste: liste.j.ok ? (liste.j.result?.chars || liste.j.chars || liste.j.result)?.length ?? JSON.stringify(liste.j).slice(0, 200) : liste.j.code });

  // ---------- L4: iki sunucu, aynı oyuncu: çift eşleşme / çift başlat / çift bitir; savunma puanı yarışı ----------
  const R = await yeni('yarR', 'sancak', 40), Q = await yeni('yarQ', 'ocak', 40);
  await Q.act('arena.list', {}, 0); await R.act('arena.list', {}, 1);
  pencere();
  const ff = await paralel(12, k => R.act('live.find', {}, k));
  const ss = await paralel(12, k => R.act('battle.start', { mode: 'live' }, k));
  const okS = oklar(ss);
  const R0 = await durum(R);
  let fin = null;
  if (okS.length === 1) {
    const b = okS[0].j.result.battle; const { Battle } = await import('../../oyun-son/shared/battle.js'); const { setupOf } = await import('./ortak.mjs');
    const bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0;
    while (!r.over) { const c = bt.autoChoice(); const a = await R.act('battle.act', { id: b.id, i, c }, i % 2); if (!a.j.ok) break; r = bt.advance(c, a.j.result.nz); i++; saat.T += 2000; }
    fin = await paralel(16, k => R.act(k < 12 ? 'battle.finish' : 'battle.abandon', { id: b.id }, k));
  }
  const R1 = await durum(R);
  D.kayit('MYD-L4a iki sunucu x12 live.find + x12 battle.start + x12 finish/x4 abandon', okS.length === 1 && fin && oklar(fin).length === 1 && (R1.live - R0.live) <= 3 && R1.used - R0.used === 0 ? 'PASS' : 'FAIL',
    { find: kodlar(ff), start: kodlar(ss), bitir: fin && kodlar(fin), liveFark: R1.live - R0.live, hakOnce: R0.used, hakSonra: R1.used, s500: [...ff, ...ss, ...(fin || [])].filter(r => r.status >= 500).length });
  // Savunma puanı yarışı: 4 saldırgan (ocak, lvl 30) Canlı Meydan'da S (sancak, lvl 70) kaydına; S'nin kaydı liveOpp yamasıyla verilir (ön koşul)
  const S = await yeni('savS', 'sancak', 70); await S.act('arena.list', {}, 0);
  const Sdoc = (await E.st.get('arena', String(S.pid))).doc;
  const X = []; for (let i = 0; i < 4; i++) { const x = await yeni('sal' + i, 'ocak', 30); await x.act('arena.list', {}, 1); X.push(x); }
  pencere();
  const sonX = await Promise.all(X.map(async (x, i) => {
    await x.act('live.find', {}, i);
    await x.yama(s => { s.arena.liveOpp = { id: String(S.pid), ...Sdoc, rating: Sdoc.rating }; }); // ön koşul: eşleşmenin S'ye düşmesi
    const s = await x.act('battle.start', { mode: 'live' }, i);
    if (!s.j.ok) return { start: s.j.code };
    const o = await oyna(x, s.j.result.battle, i, 1500); return { win: o.f?.result?.win, draw: o.f?.result?.draw, hata: o.hata?.code };
  }));
  const kayip = sonX.filter(x => x.win === false && !x.draw).length;
  const S0 = await durum(S);
  const gl = await paralel(14, k => S.act('arena.list', {}, k));
  const S1 = await durum(S), toplamGain = oklar(gl).reduce((a, r) => a + (r.j.result?.defGain || 0), 0);
  D.kayit('MYD-L4b savunma puanı: 14 paralel arena.list iki sunucu (çift sayım?)', S1.rating - S0.rating === kayip * 3 && toplamGain === kayip * 3 ? 'PASS' : 'FAIL', { saldirganSonuc: sonX, kaybedenSaldirgan: kayip, puanFark: S1.rating - S0.rating, yanitlardakiDefGainToplami: toplamGain, kodlar: kodlar(gl) });

  // ---------- L5: kopma: savaş ortasında istemci gider ----------
  const K = await yeni('kopK', 'sancak', 40), Kd = await yeni('kopD', 'ocak', 40); await Kd.act('arena.list', {}, 0); await K.act('arena.list', {}, 1);
  pencere();
  await K.act('live.find', {}, 0); const ks = await K.act('battle.start', { mode: 'live' }, 1);
  const kb = ks.j.result?.battle; const kd0 = await durum(Kd), kk0 = await durum(K);
  // iki hamle, sonra sessizlik: 3 saat
  { const { Battle } = await import('../../oyun-son/shared/battle.js'); const { setupOf } = await import('./ortak.mjs'); const bt = new Battle(setupOf(kb)); let r = bt.advance(); for (let i = 0; i < 2 && !r.over; i++) { const c = bt.autoChoice(); const a = await K.act('battle.act', { id: kb.id, i, c }, 0); r = bt.advance(c, a.j.result.nz); saat.T += 2000; } }
  saat.T += 3 * 3600000;
  const kping = await K.act('ping', {}, 0), kbusy = await K.act('arena.list', {}, 1), kst = await K.kayit();
  const kfind = await K.act('battle.start', { mode: 'stage', stage: '1-1' }, 0);
  const kab = await K.act('battle.abandon', { id: kb.id }, 1); const kk1 = await durum(K), kd1 = await durum(Kd);
  D.kayit('MYD-L5 kopma: 3 saat sonra savaş durumu', 'BILGI', { pingOk: kping.j.ok, arenaListOk: kbusy.j.ok ? 'ok' : kbusy.j.code, savasHalaAcik: !!kst.battle, yeniSavas: kfind.j.ok ? 'ok' : kfind.j.code, sonraCekilme: kab.j.ok ? { forfeit: kab.j.result?.forfeit, win: kab.j.result?.win } : kab.j.code, kopanLive: [kk0.live, kk1.live], savunanEtkilenmedi: kd0.live === kd1.live && kd0.rating === kd1.rating });
} catch (e) { D.kayit('HATA', 'HATA', String(e.stack || e).slice(0, 800)); }
console.log(`[L] sunucu console.error satırı: ${E.hatalar.length}`); for (const h of E.hatalar.slice(0, 5)) console.log('  ', h.slice(0, 300));
await E.kapat();
