// NBT-0: oda kurulumu duman koşusu. node _opus_denetim/betik/kurulum.mjs [mem|pg] [n=4]
import { ortam, saat, oyuncular, kaydol, odayaGir, oynat, oda, nobetDoc, START } from './nb.mjs';
const tur = process.argv[2] || 'mem', n = +(process.argv[3] || 4);
const E = await ortam(tur); const out = { tur, n };
try {
  const cls = ['priest', 'warrior', 'mage', 'rogue'].slice(0, n);
  const P = await oyuncular(E, cls.map((c, i) => ({ ad: 'Kur' + i + tur, cls: c })));
  out.siniflar = P.map(x => x.cls);
  out.akce0 = (await P[0].kayit()).akce;
  out.kayit = await kaydol(E, P);
  out.akce1 = (await P[0].kayit()).akce;
  const J = await odayaGir(E, P); out.join = J.out;
  let room = await oda(E, J.id); out.oda0 = { id: room.id, status: room.status, humans: Object.keys(room.humans), party: room.setup?.party.map(u => ({ ctl: u.ctl || null, ai: !!u.ai, cls: u.cls })), dalga: room.setup?.waves.length };
  const t0 = Date.now(); const R = await oynat(E, P, J.id); out.oyna = { adim: R.adim, insan: R.insan, auto: R.auto, ms: Date.now() - t0, status: R.room.status, winner: R.room.over?.winner, credited: R.room.credited };
  const N = await nobetDoc(E, room.key); out.nobet = { pw: N.pw, pl: N.pl, by: N.by };
  const d = await Promise.all(P.map(X => X.act('coop.done', { id: J.id }))); out.done = d.map(r => ({ ok: r.j.ok, akce: r.j.result?.akce, win: r.j.result?.win, code: r.j.code }));
  out.hatalar = E.hatalar;
} catch (e) { out.HATA = e.stack; } finally { await E.kapat(); }
console.log(JSON.stringify(out, null, 1));
