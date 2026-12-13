// NBT-02 katkı ölçümü: lobiden coop.leave eden oyuncu (L) partisi onun yerine yapay müttefikle oynarken tekli nöbet savaşları açarsa
// partinin dalga sayacına (pw) ve L'nin kişisel kaydına (by) ne yazılıyor? Aynı süre/aynı oyuncularla dürüst taban ile karşılaştırma.
// node _opus_denetim/betik/nbt02.mjs [mem|pg] [tekliSayisi=3]
import { ortam, saat, oyuncular, kaydol, oynat, oda, nobetDoc, START } from './nb.mjs';
import { Battle } from '../../oyun-son/shared/battle.js';
import { setupOf } from '../../oyun-son/shared/modes.js';
import { minBattleMs } from '../../oyun-son/shared/guard.js';
const tur = process.argv[2] || 'mem', NT = +(process.argv[3] || 3); const out = { tur, NT };
const kod = r => r.j.ok ? 'ok' : r.j.code;
// Gerçek kör tohumlu tekli nöbet savaşı: battle.start → yerel motor + battle.act (sunucu nonce) → battle.finish (asgari süre sonra)
async function tekli(X) {
  const e0 = (await X.kayit()).energy;
  const s = await X.act('battle.start', { mode: 'nobet' }, X.k); if (!s.j.ok) return { start: s.j.code };
  const b = s.j.result.battle, bt = new Battle(setupOf(b)); let r = bt.advance(), i = 0;
  while (!r.over) { const c = bt.autoChoice(); const a = await X.act('battle.act', { id: b.id, i, c }, X.k); if (!a.j.ok) return { act: a.j.code, i }; r = bt.advance(c, a.j.result.nz); i++; }
  saat.T = Math.max(saat.T, b.at + minBattleMs(bt.summary().turns) + 1);
  const f = await X.act('battle.finish', { id: b.id }, X.k);
  return { start: 'ok', finish: kod(f), win: f.j.result?.win, w: f.j.result?.nobet?.w, d: f.j.result?.nobet?.d, hamle: i, enerji: (await X.kayit()).energy - e0, akce: f.j.result?.akce, title: b.title || null };
}
async function senaryo(ad, f) {
  const E = await ortam(tur); try {
    const P = await oyuncular(E, ['warrior', 'mage', 'rogue'].map((c, i) => ({ ad: ad + i + tur, cls: c })));
    await kaydol(E, P); out[ad] = await f(E, P);
  } catch (e) { out[ad] = { HATA: e.stack }; } finally { out[ad].hatalar = E.hatalar.slice(0, 5); await E.kapat(); }
  console.log(ad, JSON.stringify(out[ad]));
}
const ozet = (N, pids) => ({ pw: { ...(N?.pw || {}) }, pl: { ...(N?.pl || {}) }, by: Object.fromEntries(pids.map(k => [k, N?.by?.[k] || null])) });

// T: dürüst taban — 3 oyuncu aynı odada, oda sonuna kadar oynanır (tek oda = 3 dalga beklenir)
await senaryo('T', async (E, P) => {
  saat.T = START + 1000; let id; for (const X of P) { const r = await X.act('coop.join', {}, X.k); id ??= r.j.result?.id; }
  const R = await oynat(E, P, id); const N = await nobetDoc(E, R.room.key);
  return { oda: { winner: R.room.over?.winner, acts: R.room.acts.length, insan: R.insan, auto: R.auto, dakika: +((saat.T - START) / 60000).toFixed(2) }, ...ozet(N, P.map(x => String(x.pid))) };
});

// S: istismar — L lobiye girer + çıkar; öbür ikisi girer; lobi süresi dolunca oda L'nin birimi YAPAY olarak başlar.
// Oda koşarken L ardışık NT tekli nöbet savaşı oynar; sonra oda bitirilir. pw = oda dalgası + tekli dalgalar mı?
await senaryo('S', async (E, P) => {
  const L = P[0], sl = String(L.pid);
  saat.T = START + 1000; const j0 = await L.act('coop.join', {}, L.k); const id = j0.j.result.id; const lv = await L.act('coop.leave', { id }, L.k);
  for (const X of P.slice(1)) await X.act('coop.join', {}, X.k);
  saat.T += 9000; await P[1].act('coop.view', { id, from: 0 }, 1); const r0 = await oda(E, id);
  const birimler = r0.setup?.party.map(u => ({ ctl: u.ctl || null, ai: !!u.ai, cls: u.cls, key: u.key || null, name: u.name || null, atk: u.atk, hp: u.maxHp }));
  const Lk = await L.kayit(); const Lhero = Lk.heroes?.[Object.keys(Lk.heroes)[0]];
  // Odayı yarısına kadar oynat (L'nin birimi yapay)
  const R1 = await oynat(E, P.slice(1), id, { max: 6 }); const Nyari = await nobetDoc(E, r0.key);
  // L'nin tekli savaşları (oda hâlâ koşarken)
  const tekliler = []; for (let k = 0; k < NT; k++) { const o0 = await oda(E, id); tekliler.push({ ...(await tekli(L)), odaDurumu: o0.status, odaHamle: o0.acts.length }); }
  const Narada = await nobetDoc(E, r0.key);
  const R = await oynat(E, P.slice(1), id); const N = await nobetDoc(E, R.room.key);
  const done = []; for (const X of P) done.push([String(X.pid), kod(await X.act('coop.done', { id }, X.k))]);
  // Aynı anda iki savaşta mı? L'nin birimi oda kurulumunda var mı (ad/sınıf), oda bittiğinde L kişisel kaydı
  return { leave: kod(lv), humans: Object.keys(r0.humans), status: r0.status, birimler, Lsinif: Lk.heroes && Object.values(Lk.heroes).map(h => h.cls),
    odaYariHamle: R1.room.acts.length, pwYari: { ...(Nyari?.pw || {}) }, tekliler, pwTekliSonrasi: { ...(Narada?.pw || {}) },
    oda: { winner: R.room.over?.winner, acts: R.room.acts.length, auto: R.room.acts.filter(a => a.by === 'auto').length, credited: R.room.credited, dakika: +((saat.T - START) / 60000).toFixed(2) },
    done, ...ozet(N, P.map(x => String(x.pid))), Lchest: N?.by?.[sl]?.wins ?? null };
});
console.log('OZET', JSON.stringify(out));
