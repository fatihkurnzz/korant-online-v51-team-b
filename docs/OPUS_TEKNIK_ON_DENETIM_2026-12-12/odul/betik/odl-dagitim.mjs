// ODL B: paylaşılan belgeden yapılan tek seferlik dağıtımlar (ulufe, Irk Hazinesi hafta dönümü, Meydan sezonu, hisar havuzu).
// Gerçek HTTP, iki sunucu örneği, tek depo. node _opus_denetim/betik/odl-dagitim.mjs <mem|pg> [senaryo,...]
import { ortam, paralel, oklar, kodlar, zengin, saat, defter, DAY } from './ortam.mjs';
import { weekKey } from '../../oyun-son/shared/content.js';
import { seasonOf, seasonStart } from '../../oyun-son/shared/pvp.js';

const tur = process.argv[2] || 'mem';
const D = defter(tur);
const T0 = saat.T;
const mailsOf = async (E, pid) => (await E.st.query('mail', { k1: String(pid), limit: 500 }));
const akceMail = rows => rows.reduce((a, r) => a + (r.doc.give || []).filter(g => g.t === 'akce').reduce((x, g) => x + g.n, 0), 0);
const s500 = rs => rs.filter(r => r.status >= 500).length;
const tag = () => Math.random().toString(36).slice(2, 6);

const S = {
  // ---- Ulufe: Başbuğ iki sunucudan aynı anda farklı alıcılara ----
  async ulufe(E) {
    saat.T = T0;
    const t = tag(), B = await E.oyuncu('ubas' + t, { yama: zengin({ lvl: 45 }) });
    const X = []; for (let i = 0; i < 24; i++) X.push(await E.oyuncu(`ual${i}${t}`, { yama: zengin({ lvl: 25 }) }));
    await B.act('realm.view', {}, 0);
    const W = weekKey(saat.T);
    const yamaRealm = async fn => { for (let k = 0; k < 8; k++) { const r = await E.st.get('realm', 'sancak'); fn(r.doc); if (await E.st.commit([{ t: 'put', coll: 'realm', id: 'sancak', doc: r.doc, ver: r.ver, k1: 'sancak', n1: r.doc.gold }])) return r.doc; } throw new Error('realm yaması'); };
    const durum = async () => (await E.st.get('realm', 'sancak')).doc;
    // Tur 1: hazine 10M, sınırlar bol; 24 paralel ulufe (her biri tek ulufe tavanı = binde 3)
    await yamaRealm(R => { R.gold = 10_000_000; R.base = 10_000_000; R.given = 0; R.rec = {}; R.lastGrant = 0; R.week = W; R.ruler = { id: String(B.pid), name: 'B', votes: 3, total: 3, week: W, at: saat.T }; });
    const n1 = 30_000;
    const g0 = (await durum()).gold;
    const rs = await paralel(24, k => B.act('realm.grant', { to: String(X[k].pid), n: n1 }, k));
    const R1 = await durum(), mails = []; for (const x of X) mails.push(...(await mailsOf(E, x.pid)).filter(m => m.doc.grant));
    const grants = (await E.st.query('grant', { k1: 'sancak', limit: 100 })).length;
    const ok = oklar(rs).length;
    D.kayit('ULF-1 24 paralel ulufe (60 sn arası kuralı)', ok === 1 && g0 - R1.gold === n1 && akceMail(mails) === n1 && R1.given === n1 && s500(rs) === 0 ? 'PASS' : 'FAIL',
      { ok, hazineDusus: g0 - R1.gold, given: R1.given, postaAkce: akceMail(mails), posta: mails.length, grantBelge: grants, kodlar: kodlar(rs), s500: s500(rs) });
    // Tur 2: haftalık sınırın son dilimi: kalan 40k, her ulufe 30k; 60 sn aralık kuralı her turda saat ilerletilerek aşılır
    let toplam = 0, okT = 0, sorun = [];
    await yamaRealm(R => { R.gold = 10_000_000; R.base = 10_000_000; R.given = 2_000_000 - 40_000; R.rec = {}; R.lastGrant = 0; });
    for (let tur2 = 0; tur2 < 3; tur2++) {
      saat.T += 61_000;
      const a = await durum();
      const r2 = await paralel(24, k => B.act('realm.grant', { to: String(X[(k + tur2 * 7) % 24].pid), n: 30_000 }, k));
      const b = await durum(); const o = oklar(r2).length; okT += o; toplam += a.gold - b.gold;
      if (o > 1 || b.given > 2_000_000 || b.gold < 0) sorun.push({ tur2, o, given: b.given, gold: b.gold });
    }
    const R2 = await durum();
    D.kayit('ULF-2 haftalık sınır sonu, 3 tur x 24 paralel', !sorun.length && R2.given <= 2_000_000 && okT === 1 ? 'PASS' : 'FAIL', { okToplam: okT, hazineDusus: toplam, givenSon: R2.given, tavan: 2_000_000, sorun });
    // Tur 3: hazine neredeyse boş (gold 50k, tek ulufe tavanı binde 3 = 150 → min 100) 24 paralel ulufe → eksiye düşmemeli
    saat.T += 61_000;
    await yamaRealm(R => { R.gold = 50_000; R.base = 10_000_000; R.given = 0; R.rec = {}; R.lastGrant = 0; });
    const r3 = await paralel(24, k => B.act('realm.grant', { to: String(X[k].pid), n: 150 }, k));
    const R3 = await durum();
    D.kayit('ULF-3 neredeyse boş hazine x24', R3.gold >= 0 && oklar(r3).length <= 1 ? 'PASS' : 'FAIL', { ok: oklar(r3).length, gold: R3.gold, kodlar: kodlar(r3) });
  },

  // ---- Irk Hazinesi hafta dönümü: depozito iadesi + vergi süpürmesi, çok oyuncunun ilk isteği aynı anda ----
  async hafta(E) {
    saat.T = T0;
    const t = tag();
    const A = []; for (let i = 0; i < 3; i++) A.push(await E.oyuncu(`hady${i}${t}`, { yama: s => { zengin({ lvl: 45, akce: 200000 })(s); s.san = 1000; } }));
    const V = []; for (let i = 0; i < 24; i++) V.push(await E.oyuncu(`hsec${i}${t}`, { yama: zengin({ lvl: 25 }) }));
    const W0 = weekKey(saat.T);
    for (const a of A) { const r = await a.act('realm.run', { slogan: 'test' }); if (!r.j.ok) return D.kayit('HFT', 'BLOCK', r.j); }
    for (let i = 0; i < V.length; i++) await V[i].act('realm.vote', { id: String(A[i % 2 ? 0 : 1].pid) }, i); // A1 çok, A0 az; A2 0 oy (%10 altı → hazineye)
    const rv0 = (await E.st.get('realm', 'sancak')).doc, E0 = (await E.st.get('elect', `${W0}:sancak`)).doc;
    // 12 vergi payı (ön koşul: pazar vergisi kaydı)
    const tax = []; for (let i = 0; i < 12; i++) tax.push({ t: 'put', coll: 'tax', id: `odltax-${t}-${i}`, doc: { f: 'sancak', n: 1000, at: saat.T, src: 'odl' }, ver: null, k1: 'sancak', n1: saat.T + i });
    if (!(await E.st.commit(tax))) throw new Error('tax');
    // saat hafta dönümünün 1 sn sonrasına
    const next = (W0 + 1) * 7 - 3; saat.T = (next) * DAY - 3 * 3600000 + 1000; if (weekKey(saat.T) !== W0 + 1) throw new Error('hafta hesap ' + weekKey(saat.T));
    const herkes = [...A, ...V];
    const rs = await paralel(herkes.length * 2, k => herkes[k % herkes.length].act('ping', {}, k));
    const R = (await E.st.get('realm', 'sancak')).doc;
    const dep = []; for (const a of A) { const m = (await mailsOf(E, a.pid)).filter(x => x.doc.realm); dep.push({ n: m.length, akce: akceMail(m) }); }
    const kalanTax = (await E.st.query('tax', { k1: 'sancak', limit: 200 })).length;
    const goldArtis = R.gold - rv0.gold;
    const beklenenHazine = 12000 + dep.filter(d => d.akce === 0).length * 20000; // vergi + iade edilmeyen depozito
    const ok = R.week === W0 + 1 && dep.every(d => d.n === 1) && goldArtis === beklenenHazine && kalanTax === 0 && s500(rs) === 0;
    D.kayit('HFT-1 hafta dönümü 54 eşzamanlı ilk istek', ok ? 'PASS' : 'FAIL', { week: [rv0.week, R.week], ruler: R.ruler?.id, adaylar: A.map(a => String(a.pid)), oylar: E0.cands.map(c => c.votes), depozitoPostasi: dep, goldArtis, beklenenHazine, base: R.base, kalanTax, kodlar: kodlar(rs), s500: s500(rs) });
  },

  // ---- Meydan sezon dönümü: sezon ödül postası ----
  async sezon(E) {
    saat.T = T0;
    const t = tag(), cur = seasonOf(saat.T), W = weekKey(saat.T);
    const P = []; for (let i = 0; i < 12; i++) P.push(await E.oyuncu(`msz${i}${t}`, { yama: zengin({ lvl: 30 }) }));
    for (const p of P) { await p.act('ping', {}, 0); await p.yama(s => { Object.assign(s.arena, { rating: 1400 + 10 * P.indexOf(p), sn: cur, wk: W, sw: 12, sl: 3, peak: 1500, vs: {} }); }); }
    // ön koşul: meta/pvp belgesi bu sezonda (sunucu daha önce açılmış gibi)
    const M = await E.st.get('meta', 'pvp'); await E.st.commit([{ t: 'put', coll: 'meta', id: 'pvp', doc: { sn: cur, at: saat.T }, ver: M ? M.ver : null }]);
    saat.T = seasonStart(cur + 1) + 1000; if (seasonOf(saat.T) !== cur + 1) throw new Error('sezon hesap');
    const rs = await paralel(P.length * 3, k => P[k % P.length].act(k < P.length ? 'ping' : k < 2 * P.length ? 'arena.list' : 'season.view', {}, k));
    const say = []; for (const p of P) { const m = (await mailsOf(E, p.pid)).filter(x => x.doc.season === cur); say.push(m.length); }
    const snaps = await E.st.get('pvps', String(cur)), meta = (await E.st.get('meta', 'pvp')).doc;
    const ok = say.every(n => n === 1) && !!snaps && meta.sn === cur + 1 && s500(rs) === 0;
    D.kayit('SZN-1 sezon dönümü 12 oyuncu x3 eşzamanlı istek', ok ? 'PASS' : 'FAIL', { sezonPostasiOyuncuBasi: say, dokum: snaps ? snaps.doc.top.length : null, metaSn: meta.sn, kodlar: kodlar(rs), s500: s500(rs) });
    // aynı oyuncu: ikinci tur (tekrar yok)
    const rs2 = await paralel(24, k => P[0].act('ping', {}, k));
    const m2 = (await mailsOf(E, P[0].pid)).filter(x => x.doc.season === cur).length;
    D.kayit('SZN-2 aynı oyuncu sonraki 24 istek', m2 === 1 ? 'PASS' : 'FAIL', { posta: m2, kodlar: kodlar(rs2) });
  },

  // ---- Hisar havuzu dağıtımı (Büyük Sefer galibi ırkın katılımcılarına posta) ----
  async havuz(E) {
    const t = tag();
    saat.T = T0 - 7 * DAY; // önce bir önceki haftada hisar belgeleri doğsun (payout W-2'yi kapatır)
    const L = await E.oyuncu('hvl' + t, { yama: zengin({ lvl: 30, akce: 10_000_000 }) });
    const c = await L.act('clan.create', { name: 'Havuz' + t, open: true }); if (!c.j.ok) return D.kayit('HVZ', 'BLOCK', c.j);
    const cid = (await L.kayit()).clan;
    const M = [L]; for (let i = 0; i < 9; i++) { const x = await E.oyuncu(`hvm${i}${t}`, { yama: zengin({ lvl: 30 }) }); const r = await x.act('clan.join', { id: cid }); if (!r.j.ok) return D.kayit('HVZ', 'BLOCK', { join: r.j }); M.push(x); }
    const v0 = await L.act('hisar.view', {}, 0); if (!v0.j.ok) return D.kayit('HVZ', 'BLOCK', { view: v0.j });
    const Wp = weekKey(saat.T); // geçen hafta (dağıtılacak hafta)
    // ön koşul: geçen haftanın sefer puanı (sancak galip), katılımcı kayıtları ve iki ırk belgesinde havuz
    const ops = [];
    const war = await E.st.get('war', String(Wp)); ops.push({ t: 'put', coll: 'war', id: String(Wp), doc: { ocak: 10, sancak: 500 }, ver: war ? war.ver : null });
    for (const x of M) ops.push({ t: 'put', coll: 'warp', id: `${Wp}:${x.pid}`, doc: { f: 'sancak', name: x.user, at: saat.T }, ver: null, k1: `${Wp}:sancak`, n1: saat.T });
    for (const f of ['ocak', 'sancak']) { const h = await E.st.get('hisar', f); const d = h ? h.doc : { f, week: 0, owner: null, last: null, due: {}, pool: 0, inc: null, prev: null }; d.pool = f === 'sancak' ? 70_000 : 30_000; ops.push({ t: 'put', coll: 'hisar', id: f, doc: d, ver: h ? h.ver : null }); }
    if (!(await E.st.commit(ops))) throw new Error('havuz yaması');
    const P0 = (await E.st.get('hisar', 'pool'))?.doc;
    saat.T = T0;
    const rs = await paralel(30, k => M[k % M.length].act('hisar.view', {}, k));
    const say = []; let akce = 0; for (const x of M) { const m = (await mailsOf(E, x.pid)).filter(r => r.id.startsWith(`hpool-${Wp}-`)); say.push(m.length); akce += akceMail(m); }
    const hs = (await E.st.get('hisar', 'sancak')).doc.pool + (await E.st.get('hisar', 'ocak')).doc.pool, P1 = (await E.st.get('hisar', 'pool')).doc;
    const each = Math.floor(100_000 / M.length);
    const ok = say.every(n => n === 1) && akce === 100_000 - hs && P1.paid === Wp && s500(rs) === 0;
    D.kayit('HVZ-1 hisar havuzu 10 katılımcı x30 eşzamanlı hisar.view', ok ? 'PASS' : 'FAIL', { postaKisiBasi: say, postaAkce: akce, havuzKalan: hs, beklenenPay: each, paidOnce: P0?.paid, paidSon: P1.paid, last: P1.last, kodlar: kodlar(rs), s500: s500(rs) });
  },
};

const E = await ortam(tur);
// ön koşul: ırk dengesi kapısı (nufus.js) test için çok oyuncu açabilsin: karşı ırkın kayıt sayacı yüksek (sancak açık kalır)
{ const r = await E.st.get('nufus', 'reg:ocak'); await E.st.commit([{ t: 'put', coll: 'nufus', id: 'reg:ocak', doc: { n: 100000 }, ver: r ? r.ver : null }]); }
const sec = process.argv[3] ? process.argv[3].split(',') : Object.keys(S);
for (const k of sec) { try { await S[k](E); } catch (e) { D.kayit(k, 'HATA', String(e.stack || e).slice(0, 500)); } }
console.log(`[${tur}] sunucu console.error satırı: ${E.hatalar.length}`); for (const h of E.hatalar.slice(0, 5)) console.log('  ', h.slice(0, 300));
await E.kapat();
