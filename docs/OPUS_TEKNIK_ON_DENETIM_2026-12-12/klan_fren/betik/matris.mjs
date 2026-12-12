// YTK yetki matrisi: gerçek HTTP (iki sunucu örneği, MemoryStore). Her (işlem × aktör) için dünya anlık görüntüden geri yüklenir.
import { ortam, zengin, DAY } from './ortam.mjs';
import fs from 'node:fs';
const E = await ortam('mem');
const st = E.st;
const W = {};
const mk = async (k, o = {}) => (W[k] = await E.oyuncu('Oyu' + k , { yama: zengin(), ...o }));
const ok = r => r.j.ok === true;
const must = async (p, r, msg) => { if (!ok(r)) throw new Error(msg + ' ' + JSON.stringify(r.j).slice(0, 300)); return r; };
async function docYama(coll, id, fn) { const r = await st.get(coll, id); fn(r.doc); if (!(await st.commit([{ t: 'put', coll, id, doc: r.doc, ver: r.ver }]))) throw new Error('doc yama'); }
for (const k of ['R', 'Y', 'K', 'U', 'R2', 'U2', 'RC', 'UC', 'N', 'N2', 'N3', 'T']) await mk(k);
await mk('O', { race: 'ocak' });
const A = (await must(0, await W.R.act('clan.create', { name: 'Kurtlar' }), 'A')).j.result.id;
const B = (await must(0, await W.R2.act('clan.create', { name: 'Sahinler' }), 'B')).j.result.id;
const Cc = (await must(0, await W.RC.act('clan.create', { name: 'Ayilar' }), 'C')).j.result.id;
for (const k of ['Y', 'K', 'U']) await must(0, await W[k].act('clan.join', { id: A }), 'join ' + k);
await must(0, await W.U2.act('clan.join', { id: B }), 'join U2');
await must(0, await W.UC.act('clan.join', { id: Cc }), 'join UC');
await must(0, await W.R.act('clan.rank', { id: W.Y.pid, rank: 'yardimci' }), 'rank Y');
await must(0, await W.R.act('clan.rank', { id: W.K.pid, rank: 'kidemli' }), 'rank K');
await must(0, await W.R.act('ally.invite', { id: Cc }), 'ally inv');
await must(0, await W.RC.act('ally.accept', { id: A }), 'ally acc');
await must(0, await W.R.act('clan.settings', { open: false }), 'A closed');
await must(0, await W.R2.act('clan.settings', { open: false }), 'B closed');
await must(0, await W.N2.act('clan.apply', { id: A }), 'N2 apply A');
await must(0, await W.N3.act('clan.apply', { id: B }), 'N3 apply B');
// hazine + seviye (ön koşul): A ve B'ye 1e6 hazine, lvl 9
for (const id of [A, B, Cc]) await docYama('clan', id, d => { d.lvl = 9; d.hq = { ...(d.hq || {}), tre: 1000000, fac: {} }; });
// B'den A'ya ittifak teklifi bekliyor (accept/decline testleri için); C ittifakında 2 klan var, 3. olabilir
const snap = () => structuredClone({ players: st.players, tokens: st.tokens, names: st.names, docs: st.docs, nextId: st.nextId });
const restore = s => { const c = structuredClone(s); Object.assign(st, c); };
const S0 = snap();
const AKT = ['R', 'Y', 'K', 'U', 'R2', 'U2', 'RC', 'UC', 'N'];
const P = k => W[k].pid;
// beklenen: izinli aktörler kümesi (kaynak PERMS + handler mantığı + arayüz metni)
const CASES = [
  ['clan.kick U(A)', 'clan.kick', () => ({ id: P('U') }), ['R', 'Y']],
  ['clan.kick K(A)', 'clan.kick', () => ({ id: P('K') }), ['R', 'Y']],
  ['clan.kick Y(A)', 'clan.kick', () => ({ id: P('Y') }), ['R']],
  ['clan.kick R(A)', 'clan.kick', () => ({ id: P('R') }), []],
  ['clan.kick U2(B)', 'clan.kick', () => ({ id: P('U2') }), ['R2']],
  ['clan.kick UC(C,müttefik)', 'clan.kick', () => ({ id: P('UC') }), ['RC']],
  ['clan.rank U→kidemli', 'clan.rank', () => ({ id: P('U'), rank: 'kidemli' }), ['R', 'Y']],
  ['clan.rank U→yardimci', 'clan.rank', () => ({ id: P('U'), rank: 'yardimci' }), ['R']],
  ['clan.rank U→reis', 'clan.rank', () => ({ id: P('U'), rank: 'reis' }), []],
  ['clan.rank Y→uye', 'clan.rank', () => ({ id: P('Y'), rank: 'uye' }), ['R']],
  ['clan.rank R→uye (reisi düşür)', 'clan.rank', () => ({ id: P('R'), rank: 'uye' }), []],
  ['clan.rank kendini→yardimci', 'clan.rank', k => ({ id: P(k), rank: 'yardimci' }), []],
  ['clan.rank U2(B)→kidemli', 'clan.rank', () => ({ id: P('U2'), rank: 'kidemli' }), ['R2']],
  ['clan.transfer →U(A)', 'clan.transfer', () => ({ id: P('U') }), ['R']],
  ['clan.transfer →kendisi', 'clan.transfer', k => ({ id: P(k) }), []],
  ['clan.transfer →U2(B)', 'clan.transfer', () => ({ id: P('U2') }), ['R2']],
  ['clan.settings open', 'clan.settings', () => ({ open: true }), ['R', 'Y', 'R2', 'RC']],
  ['clan.settings notice', 'clan.settings', () => ({ notice: 'Selam' }), ['R', 'Y', 'R2', 'RC']],
  ['clan.banner', 'clan.banner', () => ({ a: 1, s: 'yaprak', c: 2 }), ['R', 'R2', 'RC']],
  ['clan.hqup talim', 'clan.hqup', () => ({ id: 'talim' }), ['R', 'Y', 'R2', 'RC']],
  ['clan.hunt diff1', 'clan.hunt', () => ({ diff: 1 }), ['R', 'Y', 'K', 'R2', 'RC']],
  ['clan.accept N2 (A başvurusu)', 'clan.accept', () => ({ id: P('N2') }), ['R', 'Y', 'K']],
  ['clan.accept N3 (B başvurusu)', 'clan.accept', () => ({ id: P('N3') }), ['R2']],
  ['clan.reject N2', 'clan.reject', () => ({ id: P('N2') }), ['R', 'Y', 'K']],
  ['clan.invite T', 'clan.invite', () => ({ id: P('T') }), ['R', 'Y', 'K', 'R2', 'RC']],
  ['clan.invite O (öbür ırk)', 'clan.invite', () => ({ id: P('O') }), []],
  ['clan.mail', 'clan.mail', () => ({ text: 'Toplanalim' }), ['R', 'R2', 'RC']],
  ['clan.donate 1000', 'clan.donate', () => ({ n: 1000 }), ['R', 'Y', 'K', 'U', 'R2', 'U2', 'RC', 'UC']],
  ['clan.leave', 'clan.leave', () => ({}), ['R', 'Y', 'K', 'U', 'R2', 'U2', 'RC', 'UC', 'N']],
  ['clan.view', 'clan.view', () => ({}), ['R', 'Y', 'K', 'U', 'R2', 'U2', 'RC', 'UC']],
  ['clan.unapply A (N2 değil)', 'clan.unapply', () => ({ id: A }), []],
  ['clan.decline B-daveti (davet yok)', 'clan.decline', () => ({ id: B }), []],
  ['ally.invite B', 'ally.invite', () => ({ id: B }), ['R', 'Y', 'RC']], // A'nın ittifakına B'yi çağır (A-C ittifakı, 3. yer boş)
  ['ally.accept B (teklif yok)', 'ally.accept', () => ({ id: B }), []],
  ['ally.decline B', 'ally.decline', () => ({ id: B }), ['R', 'Y', 'R2', 'RC']],
  ['ally.leave', 'ally.leave', () => ({}), ['R', 'Y', 'RC']],
  ['hisar.view', 'hisar.view', () => ({}), ['R', 'Y', 'K', 'U', 'R2', 'U2', 'RC', 'UC']],
  ['help.ask (iş yok)', 'help.ask', () => ({}), []],
];
const out = [], sapma = [];
for (const [ad, type, argf, izin] of CASES) {
  for (const k of AKT) {
    restore(S0);
    const pre = { akce: (await W[k].kayit()).akce };
    const preA = (await st.get('clan', A)).doc, preB = (await st.get('clan', B)).doc;
    const r = await W[k].act(type, argf(k), AKT.indexOf(k) % 2);
    const gercek = ok(r), bek = izin.includes(k);
    const postA = (await st.get('clan', A))?.doc, post = await W[k].kayit();
    const row = { ad, k, bek, gercek, status: r.status, code: r.j.code || null, msg: (r.j.msg || r.j.error || '').slice(0, 80), dAkce: post.akce - pre.akce, treA: [preA.hq?.tre, postA?.hq?.tre] };
    out.push(row);
    if (bek !== gercek) sapma.push(row);
  }
}
fs.writeFileSync('../kanit/01_matris.json', JSON.stringify({ A, B, C: Cc, out, sapma }, null, 1));
const tab = {};
for (const r of out) { (tab[r.ad] ||= {})[r.k] = (r.gercek ? 'İ' : 'r') + (r.bek !== r.gercek ? '!' : ''); }
console.log('işlem'.padEnd(34), AKT.map(k => k.padEnd(4)).join(''));
for (const [ad, m] of Object.entries(tab)) console.log(ad.padEnd(34), AKT.map(k => (m[k] || '').padEnd(4)).join(''));
console.log('SAPMA', sapma.length); for (const s of sapma) console.log(JSON.stringify(s));
console.log('5xx/çökme:', out.filter(r => r.status >= 500).length, 'hatalar:', E.hatalar.length, E.hatalar.slice(0, 3));
await E.kapat();
