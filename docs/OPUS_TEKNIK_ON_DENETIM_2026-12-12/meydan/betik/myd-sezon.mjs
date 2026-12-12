// MYD-S: Meydan sezonu ilk-100 sıra ödülü. Gerçek HTTP, iki sunucu (8851/8852), tek PG.
// Ön koşul yaması: oyuncunun p.arena alanları (puan, sezon, galibiyet/yenilgi sayısı); sonra kayıt HTTP arena.list ile yayımlanır.
// Gerçek savaşlar: son dakika zaferi, çekilme (g eskimesi), sınır yarışı. Yasak: guard.adminBan (yönetim işlevi).
import { ortam, paralel, oklar, kodlar, saat, defter, DAY } from './ortam.mjs';
import { hazir, oyna, setupOf } from './ortak.mjs';
import { weekKey } from '../../oyun-son/shared/content.js';
import { seasonOf, seasonStart, leagueIndex, seasonGive, SEASON, rankReward } from '../../oyun-son/shared/pvp.js';
import { adminBan } from '../../oyun-son/shared/guard.js';
import { Battle } from '../../oyun-son/shared/battle.js';
import fs from 'node:fs';

const D = defter('S');
const E = await ortam(process.argv[2] || 'pg');
for (const f of ['ocak', 'sancak']) { const r = await E.st.get('nufus', 'reg:' + f); await E.st.commit([{ t: 'put', coll: 'nufus', id: 'reg:' + f, doc: { n: 100000 }, ver: r ? r.ver : null }]); }
const kanit = {};
const env = () => ({ now: saat.T, rand: Math.random });
const yakutOf = give => (give || []).filter(g => g.t === 'yakut').reduce((a, g) => a + g.n, 0);
const mailsOf = async pid => (await E.st.query('mail', { k1: String(pid), limit: 200 })).map(r => r.doc);
try {
  const T0 = saat.T, cur = seasonOf(T0), W = weekKey(T0), END = seasonStart(cur + 1);
  // son haftada başlayalım (sezonun son günü, 13:15): dökümde hafta yumuşatması olmasın
  saat.T = END - DAY + 60000; if (seasonOf(saat.T) !== cur) throw new Error('saat');
  const Wl = weekKey(saat.T);
  { const M = await E.st.get('meta', 'pvp'); await E.st.commit([{ t: 'put', coll: 'meta', id: 'pvp', doc: { sn: cur, at: saat.T }, ver: M ? M.ver : null }]); }
  // ---- 124 oyuncu ----
  const N = 124, P = [];
  for (let i = 0; i < N; i++) P.push(await E.oyuncu('sz' + i, { race: i % 2 ? 'ocak' : 'sancak' }));
  const pidOf = i => P[i].pid;
  // puan: konuma göre 1600 - 3*k; eşitlikler: pid 9 ve pid 10 aynı puan (10./11. sıra sınırı), pid 100 ve 101 aynı puan (100./101.), pid 1 ve 2 aynı (1.)
  const R = new Map(); for (let i = 0; i < N; i++) R.set(P[i].pid, 1600 - 3 * i);
  const pi = pid => P.findIndex(p => p.pid === pid);
  R.set(2, R.get(1)); R.set(10, R.get(9)); R.set(101, R.get(100));
  // özel roller
  const BAN1 = P[N - 1], ZBAN = P[3], AZ = P[N - 2], CEK = P[N - 3], SON = P[N - 4], YARIS = P[N - 5];
  R.set(BAN1.pid, 1700);           // sezon içinde yasaklanan birinci (kaydı silinir)
  R.set(AZ.pid, 1650);             // 9 maç: eşiğin altında
  R.set(CEK.pid, 1500);            // 9 maç + bir çekilme (gerçek savaş) = 10 maç; yayınlanmış kaydın g'si 9 kalır
  R.set(SON.pid, 1452);           // son dakika gerçek zaferi (+3): dökümde güncel puan mı?
  R.set(98, 1000); R.set(99, 1000); // eşik üstü ama dipte: pid100/101 eşitliği tam 100./101. sıraya otursun
  R.set(YARIS.pid, 1451);          // sınır yarışı: bitiş isteği sezonun son milisaniyesinde (her iki durumda da ilk 100'de)
  const games = pid => (pid === AZ.pid || pid === CEK.pid) ? [5, 4] : [12, 4];
  for (const p of P) {
    await p.act('ping', {}, 0);
    const [sw, sl] = games(p.pid), r = R.get(p.pid);
    await p.yama(s => { hazir(p === SON || p === YARIS ? 70 : 30)(s); Object.assign(s.arena, { rating: r, sn: cur, wk: Wl, sw, sl, peak: r, vs: {}, defAt: saat.T }); });
    const a = await p.act('arena.list', {}, p.pid % 2); if (!a.j.ok) throw new Error('arena.list ' + JSON.stringify(a.j));
  }
  // yasak (sezon içinde): kaydı silinmeli
  await adminBan(E.st, BAN1.pid, { hours: 24 * 30, reason: 'MYD test' }, env());
  const banDoc = await E.st.get('arena', String(BAN1.pid));
  // çekilme: gerçek Meydan savaşı başlat, çekil (sl 4→5, maç 10; kayıt yazılmaz)
  const cs = await CEK.act('battle.start', { mode: 'arena', opp: 0 }, 0);
  const cab = cs.j.ok ? await CEK.act('battle.abandon', { id: cs.j.result.battle.id }, 1) : cs;
  const cekA = (await CEK.kayit()).arena, cekDoc = (await E.st.get('arena', String(CEK.pid))).doc;
  kanit.cekilme = { start: cs.j.ok || cs.j.code, abandon: cab.j.ok, A: { sw: cekA.sw, sl: cekA.sl, rating: cekA.rating }, docG: cekDoc.g };
  // son dakika: SON gerçek bir savaşı sezon bitiminden ~3 dk önce başlatır, bitimden önce bitirir
  saat.T = END - 200000;
  await SON.act('arena.list', { refresh: true }, 0);
  const ss = await SON.act('battle.start', { mode: 'arena', opp: 0 }, 0);
  const so = ss.j.ok ? await oyna(SON, ss.j.result.battle, 0, 1500) : { hata: ss.j };
  const sonBitis = saat.T;
  kanit.sonDakika = { start: ss.j.ok || ss.j.code, win: so.f?.result?.win, puan: so.f?.result?.rating, bitisOncesiMs: END - sonBitis, A: (await SON.kayit()).arena.rating, doc: (await E.st.get('arena', String(SON.pid))).doc.rating };
  // sınır yarışı: YARIS savaşı hazır; bitiş isteği END-1 anında gönderilir, hemen ardından saat END+1000 ve herkes ilk isteğini atar
  saat.T = Math.min(saat.T, END - 120000);
  await YARIS.act('arena.list', { refresh: true }, 1);
  const ys = await YARIS.act('battle.start', { mode: 'arena', opp: 0 }, 1);
  let yb = ys.j.result?.battle, ybt = new Battle(setupOf(yb)), yr = ybt.advance(), yi = 0;
  while (!yr.over) { const c = ybt.autoChoice(); const a = await YARIS.act('battle.act', { id: yb.id, i: yi, c }, 1); if (!a.j.ok) break; yr = ybt.advance(c, a.j.result.nz); yi++; saat.T += 1000; if (saat.T > END - 2000) saat.T = END - 2000; }
  const yKazanir = ybt.summary().winner === 'A';
  // ---- SEZON DÖNÜMÜ ----
  saat.T = END - 1;
  const yFin = YARIS.act('battle.finish', { id: yb.id }, 0);
  await new Promise(r => setTimeout(r, 4));
  saat.T = END + 1000; if (seasonOf(saat.T) !== cur + 1) throw new Error('sezon');
  const ilk = P.filter(p => p !== ZBAN && p !== YARIS);
  const rs = await paralel(ilk.length * 2, k => ilk[k % ilk.length].act(k < ilk.length ? 'ping' : (k % 3 ? 'arena.list' : 'season.view'), {}, k));
  const yF = await yFin;
  // yerleşme: dönüm isteği 'conflict' ile dönen oyuncular sonraki isteklerinde ödülünü alır (sırayla birer ping)
  const donumKod = kodlar(rs); for (const p of ilk) await p.act('ping', {}, p.pid % 2);
  // yasak dökümden SONRA (ödülünü almadan önce): ZBAN
  await adminBan(E.st, ZBAN.pid, { hours: 48, reason: 'MYD test 2' }, env());
  const zp = await ZBAN.act('ping', {}, 0), zc = await ZBAN.act('season.view', {}, 1);
  await YARIS.act('ping', {}, 1);
  // ---- ölçüm ----
  const snaps = await E.st.query('pvps', { limit: 50 }), snap = (await E.st.get('pvps', String(cur)))?.doc, meta = (await E.st.get('meta', 'pvp')).doc;
  const top = snap?.top || [];
  // beklenen: oyuncu kayıtlarının kapanış puanı (hist) ve maç sayısı; yasaklı-sezon-içi hariç
  const fin = [];
  for (const p of P) { const s = await p.kayit(); const h = (s.arena.hist || []).find(x => x.sn === cur); fin.push({ id: String(p.pid), r: h?.r ?? null, g: h ? h.w + h.l : null, ban: p === BAN1 }); }
  const bek = fin.filter(x => x.r !== null && x.g >= SEASON.minGames && !x.ban).sort((a, b) => b.r - a.r || (a.id < b.id ? -1 : 1)).slice(0, 100);
  const bekNum = fin.filter(x => x.r !== null && x.g >= SEASON.minGames && !x.ban).sort((a, b) => b.r - a.r || (+a.id - +b.id)).slice(0, 100);
  const farkli = []; for (let k = 0; k < Math.max(top.length, bek.length); k++) if (top[k]?.id !== bek[k]?.id || top[k]?.rating !== bek[k]?.r) farkli.push({ sira: k + 1, dokum: top[k] && { id: top[k].id, r: top[k].rating }, beklenen: bek[k] && { id: bek[k].id, r: bek[k].r } });
  // postalar
  const posta = []; let hataliOdul = [];
  for (const p of P) {
    const m = (await mailsOf(p.pid)).filter(x => x.season === cur), s = await p.kayit(), h = (s.arena.hist || []).find(x => x.sn === cur);
    const rank = top.findIndex(x => x.id === String(p.pid)) + 1;
    const exp = h && h.w + h.l >= SEASON.minGames ? yakutOf(seasonGive(leagueIndex(h.r), rank)) : 0;
    posta.push({ pid: p.pid, n: m.length, yakut: m.reduce((a, x) => a + yakutOf(x.give), 0), rank, exp });
    if (m.length > 1 || (m.length === 1 && yakutOf(m[0].give) !== exp)) hataliOdul.push(posta.at(-1));
  }
  const coklu = posta.filter(x => x.n > 1), sifir = posta.filter(x => x.n === 0);
  kanit.donum = { istekKodlari: donumKod, s500: rs.filter(r => r.status >= 500).length, pvpsBelge: snaps.length, metaSn: meta.sn, cur, topUzunluk: top.length, ilk12: top.slice(0, 12), sira95_105: top.slice(94, 100) };
  D.kayit('MYD-S1 döküm tek ve beklenen sıralamayla aynı (124 oyuncu, 2 sunucu, 248 eşzamanlı ilk istek)', snaps.length === 1 && meta.sn === cur + 1 && !farkli.length && top.length === 100 && kanit.donum.s500 === 0 ? 'PASS' : 'FAIL', { pvpsBelge: snaps.length, topUzunluk: top.length, farkliSira: farkli.slice(0, 8), farkliSayi: farkli.length, kodlar: kanit.donum.istekKodlari });
  D.kayit('MYD-S2 sıra ödülü postası: oyuncu başına tam 1, tutar = lig + sıra dilimi', !coklu.length && !hataliOdul.length ? 'PASS' : 'FAIL', { coklu, hataliOdul: hataliOdul.slice(0, 6), postaAlmayan: sifir.map(x => x.pid), ornek: posta.filter(x => [1, 2, 3, 9, 10, 11, 100, 101].includes(x.rank) || [1, 2, 9, 10, 100, 101].includes(x.pid)) });
  // eşitlik
  const sira = id => top.findIndex(x => x.id === String(id)) + 1;
  const es = { 'pid1_pid2(1600)': [sira(1), sira(2)], 'pid9_pid10': [sira(9), sira(10)], 'pid100_pid101': [sira(100), sira(101)] };
  const numFark = []; for (let k = 0; k < 100; k++) if (bek[k]?.id !== bekNum[k]?.id) numFark.push({ sira: k + 1, dokum: bek[k]?.id, sayisal: bekNum[k]?.id });
  D.kayit('MYD-S3 eşit puanda sıra (belirlenimci mi, adil mi)', 'BILGI', { siralar: es, kural: 'b.rating - a.rating, eşitlikte kimlik METİN olarak küçük olan önde', sayisalKimlikSirasiylaFark: numFark, odul: { pid9: posta.find(x => x.pid === 9), pid10: posta.find(x => x.pid === 10), pid100: posta.find(x => x.pid === 100), pid101: posta.find(x => x.pid === 101) } });
  // yasak
  const b1 = posta.find(x => x.pid === BAN1.pid), zb = posta.find(x => x.pid === ZBAN.pid);
  D.kayit('MYD-S4a sezon içinde yasaklanan oyuncu (kaydı silinir) dökümde yok', !banDoc && sira(BAN1.pid) === 0 ? 'PASS' : 'FAIL', { kayitSilindi: !banDoc, dokumSirasi: sira(BAN1.pid), sezonPostasi: b1, not: 'yasaklıyken ping kapıdan geçer; PVP.after payDue çalışır' });
  D.kayit('MYD-S4b yasaklı oyuncuya yasak sürerken sezon postası yazılıyor mu', (b1?.n || 0) + (zb?.n || 0) > 0 ? 'ACIK_RISK' : 'PASS', { BAN1: b1, ZBAN_dokumdenSonraYasak: { ...zb, ping: zp.j.ok, seasonView: zc.j.code || 'ok' } });
  // eşik altı, çekilme eskimesi, son dakika, sınır yarışı
  const az = posta.find(x => x.pid === AZ.pid), ck = posta.find(x => x.pid === CEK.pid), sn = posta.find(x => x.pid === SON.pid), yz = posta.find(x => x.pid === YARIS.pid);
  D.kayit('MYD-S5a 9 maçlık (eşik altı) yüksek puanlı oyuncu ödülsüz', sira(AZ.pid) === 0 && az.n === 0 ? 'PASS' : 'FAIL', az);
  const ckH = fin.find(x => x.id === String(CEK.pid));
  D.kayit('MYD-S5b çekilmeyle 10. maçı tamamlayan oyuncu: döküm vs posta', sira(CEK.pid) > 0 ? 'PASS' : 'FAIL', { ...kanit.cekilme, hist: ckH, dokumSirasi: sira(CEK.pid), beklenenSira: bek.findIndex(x => x.id === String(CEK.pid)) + 1, posta: ck });
  const snH = fin.find(x => x.id === String(SON.pid));
  D.kayit('MYD-S5c son dakika gerçek zaferi dökümde', kanit.sonDakika.win ? (top.find(x => x.id === String(SON.pid))?.rating === snH.r ? 'PASS' : 'FAIL') : 'BLOCKED', { ...kanit.sonDakika, hist: snH, dokum: top.find(x => x.id === String(SON.pid)) || null, sira: sira(SON.pid), posta: sn });
  const yzH = fin.find(x => x.id === String(YARIS.pid)), yDoc = top.find(x => x.id === String(YARIS.pid));
  D.kayit('MYD-S6 sınır yarışı: sezonun son ms\'sinde biten zafer', !yKazanir ? 'BLOCKED' : (yF.j.ok && yzH?.r !== null && (yDoc?.rating ?? null) !== yzH.r) ? 'FAIL' : 'BILGI', { kazanirdi: yKazanir, finish: yF.j.ok ? { win: yF.j.result?.win, puan: yF.j.result?.rating } : yF.j.code, histKapanisPuani: yzH, dokumdeki: yDoc || null, sira: sira(YARIS.pid), posta: yz });
  // season.view tutarlılığı
  const sv = await P[0].act('season.view', {}, 1);
  D.kayit('MYD-S7 season.view geçen sezon ilk 10 = döküm', JSON.stringify(sv.j.result?.last?.top?.map(x => x.rating)) === JSON.stringify(top.slice(0, 10).map(x => x.rating)) ? 'PASS' : 'FAIL', { last: sv.j.result?.last?.top?.slice(0, 3) });
  // tekrar istekler: çift posta yok
  const rs2 = await paralel(60, k => P[k % 30].act(k % 2 ? 'ping' : 'arena.list', {}, k));
  let cift = 0; for (const p of P.slice(0, 30)) if ((await mailsOf(p.pid)).filter(x => x.season === cur).length > 1) cift++;
  D.kayit('MYD-S8 dönümden sonra 60 tekrar istek: çift posta', cift === 0 ? 'PASS' : 'FAIL', { cift, kodlar: kodlar(rs2) });

  // ---- FAZ 2: 200'lük sorgu penceresi (eski sezon kayıtları) ----
  // Faz 1 oyuncularının çoğu yeni sezonda yalnız ping attı: kayıtları sn=cur ve eski puanla duruyor (gerçek). Üstüne 150 eski
  // sezon kaydı (ön koşul: doğrudan belge; biçim arena.list çıktısının kopyası) eklenir. Yeni sezonda 20 aktif oyuncu.
  const ornek = (await E.st.get('arena', String(P[5].pid))).doc, ops = [];
  for (let k = 0; k < 150; k++) ops.push({ t: 'put', coll: 'arena', id: String(900000 + k), doc: { ...ornek, name: 'eski' + k, rating: 1400 + k, sn: cur - 2, wk: (cur - 2) * 4 + 3, g: 30 }, ver: null, k1: ornek.faction, n1: 1400 + k });
  if (!(await E.st.commit(ops))) throw new Error('eski kayıt');
  const W2 = weekKey(seasonStart(cur + 2) - DAY);
  saat.T = seasonStart(cur + 2) - DAY + 60000;
  const Y2 = []; for (let i = 0; i < 20; i++) Y2.push(await E.oyuncu('yn' + i, { race: i % 2 ? 'ocak' : 'sancak' }));
  for (const [i, p] of Y2.entries()) { await p.act('ping', {}, 0); await p.yama(s => { hazir(30)(s); Object.assign(s.arena, { rating: 1150 - i, sn: cur + 1, wk: W2, sw: 12, sl: 4, peak: 1150, vs: {}, defAt: saat.T }); }); await p.act('arena.list', {}, 1); }
  const onSv = await Y2[0].act('season.view', {}, 0);
  saat.T = seasonStart(cur + 2) + 1000;
  await paralel(20, k => Y2[k].act('ping', {}, k));
  const snap2 = (await E.st.get('pvps', String(cur + 1)))?.doc;
  const rank2 = []; for (const p of Y2) { const m = (await mailsOf(p.pid)).filter(x => x.season === cur + 1); rank2.push({ pid: p.pid, posta: m.length, yakut: m.reduce((a, x) => a + yakutOf(x.give), 0), metin: m[0]?.text }); }
  const arenaSay = (await E.st.query('arena', { order: '-n1', limit: 200 })).length;
  D.kayit('MYD-S9 sorgu penceresi (limit 200, n1=yazıldığı andaki puan): aktif 20 oyuncu dökümde mi', (snap2?.top?.length || 0) === 20 ? 'PASS' : 'FAIL', { dokumUzunluk: snap2?.top?.length ?? null, beklenen: 20, sezonSonuOncesiSeasonViewSirasi: onSv.j.result?.rank, sezonSonuOncesiTop: onSv.j.result?.top?.length, eskiKayitlar: { faz1Kalan: 'yaklaşık 124 (sn=' + cur + ')', eskiSezon: 150 }, oyuncuPostalari: rank2.slice(0, 4) });
} catch (e) { D.kayit('HATA', 'HATA', String(e.stack || e).slice(0, 1200)); }
fs.writeFileSync(new URL('../kanit/03_sezon_kanit.json', import.meta.url), JSON.stringify({ satir: D.satir, kanit }, null, 1));
console.log('console.error:', E.hatalar.length, E.hatalar.slice(0, 3)); await E.kapat();
