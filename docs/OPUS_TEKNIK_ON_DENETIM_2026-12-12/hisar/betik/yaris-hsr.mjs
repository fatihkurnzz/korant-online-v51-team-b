// YTK yarış ve yaşam döngüsü senaryoları (gerçek HTTP, iki sunucu örneği). Kullanım: node yaris.mjs [mem|file|pg]
import { ortam } from './hsr-ortam.mjs';
// klan_fren/betik/yaris.mjs'nin HSR uyarlaması: hsr-ortam (nüfus sayacı silme pg/file'da da çalışır; conflict sayımı)
const DAY = 86400000;
const zengin = (o = {}) => s => { s.createdAt -= 10 * DAY; s.lvl = o.lvl ?? 30; s.akce = o.akce ?? 1000000; s.yakut = o.yakut ?? 0; s.stones = o.stones ?? [100, 100, 100]; s.toz = o.toz ?? 100000; };
import fs from 'node:fs';
const tur = process.argv[2] || 'mem';
const E = await ortam(tur); const st = E.st;
const W = {}; let seq = 0;
const ok = r => r.j.ok === true;
const must = (r, m) => { if (!ok(r)) throw new Error(m + ' ' + JSON.stringify(r.j).slice(0, 200)); return r; };
const mk = async (k, o = {}) => (W[k] = await E.oyuncu('Yr' + k + (++seq), { yama: zengin(), ...o }));
const log = []; const kayit = (id, durum, x) => { log.push({ id, durum, x }); console.log(durum.padEnd(5), id, '::', JSON.stringify(x)); };
async function docYama(coll, id, fn) { const r = await st.get(coll, id); fn(r.doc); if (!(await st.commit([{ t: 'put', coll, id, doc: r.doc, ver: r.ver }]))) throw new Error('doc yama'); }
const clan = async id => (await st.get('clan', id))?.doc;
const rk = (d, P) => d?.members.find(m => String(m.id) === String(P.pid))?.rank ?? '-';
let cn = 0;
async function kur(uyeler = ['Y', 'K', 'U'], o = {}) {
  const t = ++cn, R = await mk('R' + t); const id = (await must(await R.act('clan.create', { name: 'Klan' + t + 'x' }), 'create')).j.result.id;
  const P = { R };
  for (const k of uyeler) { P[k] = await mk(k + t); must(await P[k].act('clan.join', { id }), 'join'); }
  if (P.Y) must(await R.act('clan.rank', { id: P.Y.pid, rank: 'yardimci' }), 'rankY');
  if (P.Y2) must(await R.act('clan.rank', { id: P.Y2.pid, rank: 'yardimci' }), 'rankY2');
  if (P.K) must(await R.act('clan.rank', { id: P.K.pid, rank: 'kidemli' }), 'rankK');
  return { id, P };
}
const N = +(process.env.TEKRAR || 15);
const kodlar = rs => rs.map(r => r.j.ok ? 'ok' : r.j.code);
// S1: Reis iki ayrı üyeye aynı anda devreder → iki reis olmamalı
{ let ihlal = 0, dag = {};
  for (let i = 0; i < N; i++) { const { id, P } = await kur(['Y', 'K']);
    const rs = await Promise.all([P.R.act('clan.transfer', { id: P.Y.pid }, 0), P.R.act('clan.transfer', { id: P.K.pid }, 1)]);
    const d = await clan(id), reis = d.members.filter(m => m.rank === 'reis').length, k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    if (reis !== 1 || rs.filter(ok).length > 1 || !d.members.some(m => String(m.id) === String(d.leader) && m.rank === 'reis')) ihlal++; }
  kayit('S1 çift devir', ihlal ? 'FAIL' : 'PASS', { N, ihlal, dag }); }
// S2: Reis Y'ye devrederken aynı anda Y'yi atar → ikisi birden başarılı olmamalı; klan reissiz kalmamalı
{ let ihlal = 0, dag = {};
  for (let i = 0; i < N; i++) { const { id, P } = await kur(['Y', 'U']);
    const rs = await Promise.all([P.R.act('clan.transfer', { id: P.Y.pid }, 0), P.R.act('clan.kick', { id: P.Y.pid }, 1)]);
    const d = await clan(id), k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    const L = d.members.find(m => String(m.id) === String(d.leader));
    if (rs.every(ok) || !L || L.rank !== 'reis') ihlal++; }
  kayit('S2 devir+atma', ihlal ? 'FAIL' : 'PASS', { N, ihlal, dag }); }
// S3: Reis Y'yi üyeye düşürürken Y aynı anda K'yı atar → kayıp güncelleme olmamalı (başarılı her işlemin etkisi son belgede)
{ let ihlal = 0, dag = {};
  for (let i = 0; i < N; i++) { const { id, P } = await kur(['Y', 'K', 'U']);
    const rs = await Promise.all([P.R.act('clan.rank', { id: P.Y.pid, rank: 'uye' }, 0), P.Y.act('clan.kick', { id: P.K.pid }, 1)]);
    const d = await clan(id), k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    if ((ok(rs[0]) && rk(d, P.Y) !== 'uye') || (ok(rs[1]) && rk(d, P.K) !== '-') || (!ok(rs[1]) && rk(d, P.K) === '-')) ihlal++; }
  kayit('S3 düşür+atma', ihlal ? 'FAIL' : 'PASS', { N, ihlal, dag }); }
// S4: Son yardımcı yuvası için eşzamanlı iki terfi → yardımcı sayısı 2'yi aşmamalı
{ let ihlal = 0, dag = {};
  for (let i = 0; i < N; i++) { const { id, P } = await kur(['Y', 'U', 'K']);
    const rs = await Promise.all([P.R.act('clan.rank', { id: P.U.pid, rank: 'yardimci' }, 0), P.R.act('clan.rank', { id: P.K.pid, rank: 'yardimci' }, 1)]);
    const d = await clan(id), n = d.members.filter(m => m.rank === 'yardimci').length, k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    if (n > 2) ihlal++; }
  kayit('S4 yuva yarışı', ihlal ? 'FAIL' : 'PASS', { N, ihlal, dag }); }
// S5: Aynı başvuruyu iki yetkili aynı anda kabul eder → üye bir kez eklenmeli
{ let ihlal = 0, dag = {};
  for (let i = 0; i < N; i++) { const { id, P } = await kur(['Y']); must(await P.R.act('clan.settings', { open: false }), 'kapa');
    const A = await mk('Ap' + i); must(await A.act('clan.apply', { id }), 'apply');
    const rs = await Promise.all([P.R.act('clan.accept', { id: A.pid }, 0), P.Y.act('clan.accept', { id: A.pid }, 1)]);
    const d = await clan(id), n = d.members.filter(m => String(m.id) === String(A.pid)).length, k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    if (n !== 1) ihlal++; }
  kayit('S5 çift kabul', ihlal ? 'FAIL' : 'PASS', { N, ihlal, dag }); }
// S6: Reis ayrılırken aynı anda Y'ye devreder → klan reissiz/çift reisli kalmamalı; ayrılan reis üyelikte kalmamalı
{ let ihlal = 0, dag = {}, ornek = null;
  for (let i = 0; i < N; i++) { const { id, P } = await kur(['Y', 'K', 'U']);
    const rs = await Promise.all([P.R.act('clan.leave', {}, 0), P.R.act('clan.transfer', { id: P.K.pid }, 1)]);
    const d = await clan(id), k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    const reisler = d.members.filter(m => m.rank === 'reis'), L = d.members.find(m => String(m.id) === String(d.leader));
    const Rk = await P.R.kayit();
    if (reisler.length !== 1 || !L || L.rank !== 'reis' || rk(d, P.R) !== '-' || Rk.clan) { ihlal++; ornek ||= { k, ranks: d.members.map(m => m.rank), leader: d.leader, Rclan: Rk.clan }; } }
  kayit('S6 ayrıl+devir', ihlal ? 'FAIL' : 'PASS', { N, ihlal, dag, ornek }); }
// S7: Reis ayrılınca devir: en yüksek rütbeli (Y) reis olmalı (arayüz metni: 'en yüksek rütbeli')
{ const { id, P } = await kur(['U', 'K', 'Y']); must(await P.R.act('clan.leave'), 'leave'); const d = await clan(id);
  kayit('S7 ayrılan reis devri', rk(d, P.Y) === 'reis' && String(d.leader) === String(P.Y.pid) ? 'PASS' : 'FAIL', { ranks: d.members.map(m => m.rank), log: d.log.slice(-2) }); }
// S8: Devirde yardımcı yuvaları doluysa eski reis Kıdemli olur; arayüz 'sen Yardımcı olacaksın' der
{ const { id, P } = await kur(['Y', 'Y2', 'U']); must(await P.R.act('clan.transfer', { id: P.U.pid }), 'tr'); const d = await clan(id);
  kayit('S8 devir sonrası eski reis rütbesi', rk(d, P.R) === 'yardimci' ? 'PASS' : 'FAIL', { eskiReis: rk(d, P.R), not: 'ui-klan.js:189 metni "sen Yardımcı olacaksın"' }); }
// S9: Son üye ayrılınca klan + ad kilidi silinir; aynı ad yeniden alınabilir; eski üyenin bayat kaydı yeni klana bağlanmaz; ittifak belgesi temizlenir mi
{ const { id, P } = await kur([]); const C2 = await kur(['U']);
  must(await P.R.act('ally.invite', { id: C2.id }), 'ai'); must(await C2.P.R.act('ally.accept', { id }), 'aa');
  const ad = (await clan(id)).name, allyId = (await clan(id)).ally;
  const kc = await mk('KC'); const t = await kur([]); // davet: t klanından değil, eski klandan KC'ye davet
  must(await P.R.act('clan.invite', { id: kc.pid }), 'inv');
  must(await P.R.act('clan.leave'), 'leave');
  const gone = !(await clan(id)), nameFree = !(await st.get('clanname', ad.toLocaleLowerCase('tr-TR')));
  const Z = await mk('Z'); const r = await Z.act('clan.create', { name: ad }); const nid = r.j.result?.id;
  const A = (await st.get('ally', allyId))?.doc;
  const jr = await kc.act('clan.join', { id }); const srch = await kc.act('clan.search');
  // müttefik klan C2: ittifakta ölü klan yeri kaplıyor mu? iki yeni klanı davet edip kabul ettir
  const D1 = await kur([]), D2 = await kur([]);
  const i1 = await C2.P.R.act('ally.invite', { id: D1.id }), a1 = await D1.P.R.act('ally.accept', { id: C2.id });
  const i2 = await C2.P.R.act('ally.invite', { id: D2.id }), a2 = await D2.P.R.act('ally.accept', { id: C2.id });
  const A2 = (await st.get('ally', allyId))?.doc;
  kayit('S9 dağılma: belge+ad silindi, ad yeniden', gone && nameFree && ok(r) && nid !== id ? 'PASS' : 'FAIL', { gone, nameFree, yeniAd: ok(r), ayniId: nid === id });
  kayit('S9b eski klana katılım/davet', !ok(jr) && !(srch.j.result?.invites || []).length ? 'PASS' : 'FAIL', { join: jr.j.code, davetler: srch.j.result?.invites });
  kayit('S9c ölü klan ittifak yuvası', A2 && A2.clans.includes(id) ? 'FAIL' : 'PASS', { dagilmaSonrasiAlly: A?.clans, olu: id, inv1: kodlar([i1, a1]), inv2: kodlar([i2, a2]), son: A2?.clans, allyMax: 3 }); }
// S10: Atılan üyenin bayat kaydıyla klan işlemleri (bağış, yardım, sohbet üyeliği)
{ const { id, P } = await kur(['Y', 'U']); must(await P.R.act('clan.kick', { id: P.U.pid }), 'kick');
  const d1 = await P.U.act('clan.donate', { n: 1000 }), h = await P.U.act('hisar.view'), kU = await P.U.kayit();
  kayit('S10 atılan üye', !ok(d1) && !ok(h) && !kU.clan ? 'PASS' : 'FAIL', { donate: d1.j.code, hisar: h.j.code, clan: kU.clan }); }
// S11: Yardım: süren yükseltme + help.ask; kendi klanı, müttefik, yabancı, klansız help.give; ittifak bozulduktan sonra
{ const A = await kur(['Y', 'U']), B = await kur(['U']), X = await kur(['U']); const Nk = await mk('Nk');
  await docYama('clan', A.id, d => { d.lvl = 5; d.hq = { ...(d.hq || {}), tre: 100000, fac: {} }; });
  must(await A.P.R.act('ally.invite', { id: B.id }), 'ai'); must(await B.P.R.act('ally.accept', { id: A.id }), 'aa');
  must(await A.P.Y.act('clan.hqup', { id: 'talim' }), 'hqup'); must(await A.P.U.act('help.ask'), 'ask');
  const r = {};
  for (const [k, p] of [['A.U(isteyen)', A.P.U], ['A.R', A.P.R], ['B.U(müttefik)', B.P.U], ['X.U(yabancı)', X.P.U], ['N(klansız)', Nk]]) { const x = await p.act('help.give', { id: A.id }); r[k] = x.j.ok ? 'ok' : x.j.code; }
  const r2 = await A.P.R.act('help.give', { id: A.id });
  must(await B.P.R.act('ally.leave'), 'al'); const r3 = await B.P.R.act('help.give', { id: A.id });
  const bek = { 'A.U(isteyen)': 'self', 'A.R': 'ok', 'B.U(müttefik)': 'ok', 'X.U(yabancı)': 'not-ally', 'N(klansız)': 'no-clan' };
  const pass = JSON.stringify(r) === JSON.stringify(bek) && r2.j.code === 'helped' && r3.j.code === 'not-ally';
  kayit('S11 yardım yetkisi', pass ? 'PASS' : 'FAIL', { r, ikinci: r2.j.code, ittifakSonrasi: r3.j.code }); }
// S12: İttifak dolu yarışı: A-B ittifakı (2/3), C ve D aynı anda A'nın teklifini kabul eder → 4 klan olmamalı
{ let ihlal = 0, dag = {};
  for (let i = 0; i < Math.min(N, 8); i++) { const A = await kur([]), B = await kur([]), C = await kur([]), D = await kur([]);
    must(await A.P.R.act('ally.invite', { id: B.id }), 'ab'); must(await B.P.R.act('ally.accept', { id: A.id }), 'ba');
    must(await A.P.R.act('ally.invite', { id: C.id }), 'ac'); must(await A.P.R.act('ally.invite', { id: D.id }), 'ad');
    const rs = await Promise.all([C.P.R.act('ally.accept', { id: A.id }, 0), D.P.R.act('ally.accept', { id: A.id }, 1)]);
    const al = (await st.get('ally', (await clan(A.id)).ally)).doc, k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    const dC = await clan(C.id), dD = await clan(D.id);
    const sahte = [dC, dD].filter(d => d.ally && !al.clans.includes(d === dC ? C.id : D.id)).length;
    if (al.clans.length > 3 || sahte) ihlal++; }
  kayit('S12 ittifak dolu yarışı', ihlal ? 'FAIL' : 'PASS', { ihlal, dag }); }
// S13: Atma + kendi isteğiyle ayrılma + aynı anda rütbe (aynı hedef U) → U belgede tek durumda, kaydı tutarlı
{ let ihlal = 0, dag = {};
  for (let i = 0; i < N; i++) { const { id, P } = await kur(['Y', 'U']);
    const rs = await Promise.all([P.R.act('clan.kick', { id: P.U.pid }, 0), P.Y.act('clan.rank', { id: P.U.pid, rank: 'kidemli' }, 1), P.U.act('clan.leave', {}, 0)]);
    const d = await clan(id), k = kodlar(rs).join('/'); dag[k] = (dag[k] || 0) + 1;
    const v = await P.U.act('clan.view'); const kU = await P.U.kayit();
    if (rk(d, P.U) !== '-' || kU.clan) ihlal++; }
  kayit('S13 atma+rütbe+ayrılma', ihlal ? 'FAIL' : 'PASS', { N, ihlal, dag }); }
// S14: İttifak teklifi bayatlığı: A, C'ye teklif atar; sonra A başka ittifaka (B ile) girer ve B ittifakı doluysa C kabul edince ne olur
{ const A = await kur([]), B = await kur([]), Cx = await kur([]), Dx = await kur([]), Cc = await kur([]);
  must(await A.P.R.act('ally.invite', { id: Cc.id }), 'a->c teklif');
  must(await B.P.R.act('ally.invite', { id: Cx.id }), 'b-cx'); must(await Cx.P.R.act('ally.accept', { id: B.id }), 'cx');
  must(await B.P.R.act('ally.invite', { id: A.id }), 'b->a'); must(await A.P.R.act('ally.accept', { id: B.id }), 'a kabul'); // B ittifakı artık 3/3 (B,Cx,A)
  const r = await Cc.P.R.act('ally.accept', { id: A.id });
  const al = (await st.get('ally', (await clan(A.id)).ally)).doc;
  kayit('S14 bayat teklif → dolu ittifak', !ok(r) && al.clans.length <= 3 ? 'PASS' : 'FAIL', { kod: r.j.ok ? 'ok' : r.j.code, ittifak: al.clans.length }); }
fs.writeFileSync(`../kanit/yaris_${tur}.json`, JSON.stringify({ log, say: E.say, hatalar: E.hatalar }, null, 1));
console.log('say', JSON.stringify(E.say));
console.log('hatalar', E.hatalar.length, E.hatalar.slice(0, 3));
await E.kapat();
