// EKO saldırı bataryası: node _opus_denetim/betik/eko-saldiri.mjs <mem|file|pg> [senaryo,...]
// Her senaryo gerçek HTTP ile, iki sunucu örneğine dağıtılmış eşzamanlı isteklerle yürür.
import { ortam, paralel, oklar, kodlar, zengin, esya, saat, defter, DAY } from './ortam.mjs';
import { fairValue } from '../../oyun-son/shared/guard.js';
import { saleNet } from '../../oyun-son/shared/sinks.js';

const tur = process.argv[2] || 'mem';
const sec = (process.argv[3] || 'S1,S2,S3,S4,S5,S6,S7,S8').split(',');
const D = defter(tur);
const say = (st, it) => st.items.filter(x => x.b === it.b && x.p === it.p && x.g === it.g).length;

const S = {
  async S1(E) { // Pazar: iki alıcı + satıcı iptali + satıcı market.mine aynı ilan üzerinde, iki sunucuda
    const Sa = await E.oyuncu('s1satici', { yama: s => { zengin()(s); esya('w:sword:2', 1, 5)(s); } });
    const B = await E.oyuncu('s1alici', { yama: zengin() }), C = await E.oyuncu('s1alici2', { yama: zengin() });
    const it = (await Sa.kayit()).items.at(-1), price = Math.ceil(fairValue(it) * 0.6);
    const r0 = await Sa.act('market.sell', { id: it.id, price }); if (!r0.j.ok) return D.kayit('S1', 'BLOCK', r0.j);
    const lid = r0.j.result.id, b0 = (await B.kayit()).akce, c0 = (await C.kayit()).akce;
    const rs = await paralel(40, k => [() => B.act('market.buy', { id: lid }, k), () => C.act('market.buy', { id: lid }, k), () => Sa.act('market.cancel', { id: lid }, k), () => Sa.act('market.mine', {}, k)][k % 4]());
    const tipli = t => oklar(rs.filter((_, k) => k % 4 === t)).length;
    const [ss, sb, sc] = [await Sa.kayit(), await B.kayit(), await C.kayit()];
    const L = await E.st.get('market', lid);
    const kopya = say(ss, it) + say(sb, it) + say(sc, it) + (L ? 1 : 0);
    const odenen = (b0 - sb.akce) + (c0 - sc.akce), alan = say(sb, it) + say(sc, it);
    const mails = (await Sa.act('market.mine')).j; // tetikleyici değil, yalnız okuma amaçlı
    const ml = (await Sa.act('mail.list')).j.result.mail.filter(m => /Satıldı/.test(m.text));
    const ok = kopya === 1 && odenen === alan * price && ml.length === alan && tipli(0) + tipli(1) + tipli(2) === 1;
    D.kayit('S1 pazar alım/iptal/mine yarışı', ok ? 'PASS' : 'FAIL', { buyB: tipli(0), buyC: tipli(1), cancel: tipli(2), mine: tipli(3), kopya, odenen, alan, price, satisPostasi: ml.length, kodlar: kodlar(rs) });
    if (ml.length === 1) { // satış postası 24 paralel talep (iki sunucu)
      const a0 = (await Sa.kayit()).akce; const rm = await paralel(24, k => Sa.act('mail.claim', { id: ml[0].id }, k));
      const d = (await Sa.kayit()).akce - a0;
      D.kayit('S1b satış postası 24 paralel claim', oklar(rm).length === 1 && d === ml[0].give[0].n ? 'PASS' : 'FAIL', { ok: oklar(rm).length, akceArtis: d, beklenen: ml[0].give[0].n, net: saleNet(price, 'sancak'), kodlar: kodlar(rm) });
    }
  },
  async S2(E) { // Posta talep ile silme yarışı (O-11), iki sunucu
    const A = await E.oyuncu('s2posta', { yama: zengin() });
    let tamam = 0, hata = [];
    for (let tur2 = 0; tur2 < 6; tur2++) {
      const id = 'eko-hediye-' + tur2;
      await E.st.commit([{ t: 'put', coll: 'mail', id, doc: { to: A.pid, text: 'hediye', give: [{ t: 'akce', n: 777 }], at: saat.T }, ver: null, k1: String(A.pid), n1: saat.T }]);
      const a0 = (await A.kayit()).akce;
      const rs = await paralel(40, k => (k % 2 ? A.act('mail.claim', { id }, k >> 1) : A.act('mail.delete', { id }, k >> 1)));
      const claimOk = oklar(rs.filter((_, k) => k % 2)).length, delOk = oklar(rs.filter((_, k) => !(k % 2))).length, d = (await A.kayit()).akce - a0;
      const kalan = await E.st.get('mail', id);
      if (claimOk + delOk === 1 && d === claimOk * 777 && !kalan) tamam++; else hata.push({ claimOk, delOk, d, kalan: !!kalan, kodlar: kodlar(rs) });
    }
    D.kayit('S2 posta claim/delete yarışı (6 tur x 40)', hata.length ? 'FAIL' : 'PASS', { tamam, hata });
  },
  async S3(E) { // Aynı eşya üzerinde tüketen işlemler (iki sunucu): sat, parçala, pazara koy, Tüccar'a sat, kuşan, Örs
    const A = await E.oyuncu('s3kopya', { yama: s => { zengin()(s); for (let k = 0; k < 4; k++) esya('w:sword:2', 1, 5)(s); } });
    const ids = (await A.kayit()).items.slice(-4).map(x => x.id), sorun = [];
    for (const id of ids) {
      const ops = [() => A.act('item.sell', { ids: [id] }), () => A.act('item.dismantle', { ids: [id] }), () => A.act('market.sell', { id, price: Math.ceil(fairValue({ b: 'w:sword:2', g: 1, p: 5 }) * 0.6) }), () => A.act('npc.sell', { ids: [id] }), () => A.act('item.equip', { id }), () => A.act('anvil.upgrade', { id })];
      const rs = await paralel(36, k => { const f = ops[k % 6]; return f.call(null); });
      const s = await A.kayit(), bagda = s.items.filter(x => x.id === id).length, tuketen = oklar(rs.filter((_, k) => k % 6 < 4)).length;
      if (tuketen > 1 || bagda > 1 || (tuketen === 1 && bagda)) sorun.push({ id, tuketen, bagda, kodlar: kodlar(rs) });
    }
    D.kayit('S3 eşya tüketim yarışı', sorun.length ? 'FAIL' : 'PASS', { sorun, ids });
  },
  async S4(E) { // Klan hazinesi: iki üye bağışı + reisin Karargâh yükseltmesi, iki sunucu → korunum
    const A = await E.oyuncu('s4reis', { yama: zengin() }), B = await E.oyuncu('s4uye', { yama: zengin() });
    const c = await A.act('clan.create', { name: 'EkoKurt' + tur }); if (!c.j.ok) return D.kayit('S4', 'BLOCK', c.j);
    const cid = c.j.result.id; await A.act('clan.settings', { open: true }); const j = await B.act('clan.join', { id: cid }, 1);
    if (!j.j.ok) return D.kayit('S4', 'BLOCK', j.j);
    // hazineye ön koşul akçesi (yükseltme bedeli için) — doğrudan belge yaması
    for (let k = 0; k < 5; k++) { const C0 = await E.st.get('clan', cid); C0.doc.hq ||= {}; C0.doc.hq.tre = 2000000; if (await E.st.commit([{ t: 'put', coll: 'clan', id: cid, doc: C0.doc, ver: C0.ver, k1: C0.doc.faction, n1: 0 }])) break; }
    const t0 = (await E.st.get('clan', cid)).doc.hq.tre, ak0 = (await A.kayit()).akce + (await B.kayit()).akce;
    const fac = ['gozcu', 'hazine', 'kisla', 'demirci', 'ambar'];
    const rs = await paralel(30, k => (k % 6 === 5 ? A.act('clan.hqup', { id: fac[k % 5] }, k) : (k % 2 ? A : B).act('clan.donate', { n: 1000 }, k)));
    const C1 = (await E.st.get('clan', cid)).doc, don = oklar(rs.filter((_, k) => k % 6 !== 5)).length, up = oklar(rs.filter((_, k) => k % 6 === 5));
    const maliyet = up.reduce((a, r) => a + (t0 - 0) * 0 + 0, 0);
    const ak1 = (await A.kayit()).akce + (await B.kayit()).akce;
    // hqup sonucundan bedeli: tre farkı = don*1000 - bedel
    const bedel = up.length ? (t0 + don * 1000 - C1.hq.tre) : 0;
    const ok = ak0 - ak1 === don * 1000 && up.length <= 1 && (up.length ? bedel > 0 : C1.hq.tre === t0 + don * 1000);
    D.kayit('S4 klan bağış + hqup yarışı', ok ? 'PASS' : 'FAIL', { don, hqup: up.length, t0, t1: C1.hq.tre, bedel, akceDusen: ak0 - ak1, kodlar: kodlar(rs), hqKodlar: rs.filter((_, k) => k % 6 === 5).map(r => r.j.code || 'ok') });
  },
  async S5(E) { // Klan başvuru kabulü ile başvuranın başka klana katılması yarışı → iki klanda üyelik (hayalet üye)
    const L1 = await E.oyuncu('s5reisx', { yama: zengin() }), L2 = await E.oyuncu('s5reisy', { yama: zengin() });
    const X = (await L1.act('clan.create', { name: 'KapaliX' + tur })).j.result.id, Y = (await L2.act('clan.create', { name: 'AcikY' + tur })).j.result.id;
    await L1.act('clan.settings', { open: false }); await L2.act('clan.settings', { open: true });
    const sonuc = [];
    for (let i = 0; i < 8; i++) {
      const Q = await E.oyuncu('s5aday' + i, { yama: zengin() });
      const ap = await Q.act('clan.apply', { id: X }); if (!ap.j.ok) { sonuc.push({ i, apply: ap.j.code }); continue; }
      const [ra, rj] = await Promise.all([L1.act('clan.accept', { id: Q.pid }, 0), Q.act('clan.join', { id: Y }, 1)]);
      // adayın sonraki olağan işlemleri: klan ekranı ve arama (resolveApps tetiklenir)
      await Q.act('clan.view'); await Q.act('clan.view');
      const dx = (await E.st.get('clan', X)).doc, dy = (await E.st.get('clan', Y)).doc, q = await Q.kayit();
      const inX = dx.members.some(m => String(m.id) === String(Q.pid)), inY = dy.members.some(m => String(m.id) === String(Q.pid));
      sonuc.push({ i, accept: ra.j.ok ? (ra.j.result?.gone ? 'gone' : 'ok') : ra.j.code, join: rj.j.ok ? 'ok' : rj.j.code, pClan: q.clan === X ? 'X' : q.clan === Y ? 'Y' : q.clan, inX, inY, hayalet: inX && inY });
      // sonraki tur için kapasite: Y'den ayrıl
      if (inY && q.clan === Y) await Q.act('clan.leave');
    }
    const hayalet = sonuc.filter(x => x.hayalet || (x.inX && x.pClan !== 'X'));
    D.kayit('S5 clan.accept vs clan.join (hayalet üyelik)', hayalet.length ? 'FAIL' : 'PASS', { hayalet: hayalet.length, sonuc });
  },
  async S6(E) { // Günlük/tek seferlik ödüller iki sunucuda 30 paralel
    const A = await E.oyuncu('s6odul', { yama: s => { zengin({ akce: 0 })(s); s.shards = { kor: 1000, ayaz: 0, simsek: 0 }; } });
    const tek = [['daily.gift', {}], ['zafer.claim', {}], ['mail.claim', { id: 'welcome' }], ['cal.claim', { k: 'n7' }], ['quick.claim', {}], ['monthly.claim', {}], ['weekly.claim', {}]];
    for (const [t, a] of tek) {
      const s0 = await A.kayit(); const rs = await paralel(30, k => A.act(t, a, k)); const s1 = await A.kayit();
      const n = oklar(rs).length;
      D.kayit(`S6 ${t} 30 paralel`, n <= 1 ? (n === 1 ? 'PASS' : 'BILGI') : 'FAIL', { ok: n, akce: s1.akce - s0.akce, yakut: s1.yakut - s0.yakut, energy: s1.energy - s0.energy, kodlar: kodlar(rs) });
    }
  },
  async S7(E) { // Tam bakiyeyle iki farklı ilanı eşzamanlı alma (çift harcama) — iki sunucu
    const Sa = await E.oyuncu('s7satici', { yama: s => { zengin()(s); esya('w:sword:2', 1, 5)(s); esya('w:sword:2', 1, 5)(s); } });
    const its = (await Sa.kayit()).items.slice(-2), price = Math.ceil(fairValue(its[0]) * 0.6);
    const l = []; for (const it of its) l.push((await Sa.act('market.sell', { id: it.id, price })).j.result.id);
    const B = await E.oyuncu('s7alici', { yama: zengin({ akce: price }) });
    const rs = await paralel(20, k => B.act('market.buy', { id: l[k % 2] }, k));
    const sb = await B.kayit();
    D.kayit('S7 tam bakiyeyle iki ilan paralel', oklar(rs).length === 1 && sb.akce === 0 ? 'PASS' : 'FAIL', { ok: oklar(rs).length, akce: sb.akce, kodlar: kodlar(rs) });
  },
  async S8(E) { // Süresi dolmuş ilan: iptal ile market.mine geri dönüşü yarışı → eşya tek kez geri gelir
    const Sa = await E.oyuncu('s8satici', { yama: s => { zengin()(s); esya('w:sword:2', 1, 5)(s); } });
    const it = (await Sa.kayit()).items.at(-1), price = Math.ceil(fairValue(it) * 0.6);
    const lid = (await Sa.act('market.sell', { id: it.id, price })).j.result.id;
    const T = saat.T; saat.T += 3 * DAY;
    const rs = await paralel(30, k => (k % 2 ? Sa.act('market.cancel', { id: lid }, k) : Sa.act('market.mine', {}, k)));
    const n = say(await Sa.kayit(), it); saat.T = T + 3 * DAY;
    D.kayit('S8 süresi dolan ilan cancel/mine yarışı', n === 1 && !(await E.st.get('market', lid)) ? 'PASS' : 'FAIL', { esyaSayisi: n, kodlar: kodlar(rs) });
  },
};

const E = await ortam(tur);
try {
  for (const k of sec) { try { await S[k](E); } catch (e) { D.kayit(k, 'HATA', String(e?.stack || e).slice(0, 500)); } }
} finally {
  if (E.hatalar.length) console.log(`[${tur}] sunucu console.error (${E.hatalar.length}):`, E.hatalar.slice(0, 5));
  await E.kapat();
}
