// NBT kopma senaryoları (gerçek HTTP, iki sunucu örneği, mem|pg). node _opus_denetim/betik/kopma.mjs [mem|pg]
import { ortam, saat, oyuncular, kaydol, odayaGir, oynat, oda, nobetDoc, replay, START } from './nb.mjs';
import { sweepCoop } from '../../oyun-son/shared/world.js';
import { rng } from '../../oyun-son/shared/rng.js';
import { Battle } from '../../oyun-son/shared/battle.js';
const tur = process.argv[2] || 'mem'; const out = { tur };
const sinif = ['priest', 'warrior', 'mage', 'rogue'];
const yeniOturum = async (E, X, sid) => { const hdr = { 'X-DD-Session': sid }; const me = await E.call(X.k, '/api/me', {}, X.tok, hdr); return { me: me.j.ok, act: (type, a = {}, k = 0) => E.call(k, '/api/act', { type, ...a }, X.tok, hdr) }; };
async function senaryo(ad, n, f) { const E = await ortam(tur); try { const P = await oyuncular(E, sinif.slice(0, n).map((c, i) => ({ ad: ad + i + tur, cls: c }))); await kaydol(E, P); out[ad] = await f(E, P); } catch (e) { out[ad] = { HATA: e.stack }; } finally { out[ad].hatalar = E.hatalar.slice(0, 5); await E.kapat(); } console.log(ad, JSON.stringify(out[ad])); }

// K1: n oyunculu odada son oyuncu baştan kopuk (hiç istek yok). Oda yapay hamleyle bitiyor mu, kopan geri gelince ödülü eşit mi?
for (const n of [2, 3, 4]) await senaryo('K1_n' + n, n, async (E, P) => {
  const J = await odayaGir(E, P); const D = P[n - 1];
  const R = await oynat(E, P, J.id, { skip: new Set([String(D.pid)]) });
  const room = R.room; const D_turlari = room.acts.filter(a => a.by === 'auto').length;
  const once = await D.kayit();
  // kopan oyuncu aynı oturumla geri döner: istemci akışı coop.join → over görünümü (claimed yok) → coop.done
  const j = await D.act('coop.join', {}, 1); const dn = await D.act('coop.done', { id: J.id }, 0);
  const digerleri = await Promise.all(P.slice(0, -1).map(X => X.act('coop.done', { id: J.id })));
  return { status: room.status, winner: room.over?.winner, acts: room.acts.length, auto: D_turlari, takildi: R.takildi, kopanJoin: { ok: j.j.ok, status: j.j.result?.status, claimed: !!j.j.result?.claimed }, kopanDone: { ok: dn.j.ok, akce: dn.j.result?.akce, win: dn.j.result?.win }, digerleri: digerleri.map(r => r.j.result?.akce), akceFark: (await D.kayit()).akce - once.akce, by: (await nobetDoc(E, room.key)).by[String(D.pid)] };
});

// K2: savaş ortasında kopma → yapay hamle devralır → yeni oturum (yeni sekme) ile geri dönüş: görünüm/sıra/hamle numarası doğru mu
await senaryo('K2', 4, async (E, P) => {
  const J = await odayaGir(E, P); const D = P[3], sd = String(D.pid);
  // D'nin ilk hamlesine kadar oyna, D ilk hamlesini oynasın, sonra kopsun
  await oynat(E, P, J.id, { dur: (room, b) => String(b.pending.ctl) === sd });
  let room = await oda(E, J.id); const iD = room.acts.length; const a1 = await D.act('coop.act', { id: J.id, i: iD, c: replay(room).b.autoChoice() });
  // kopma: D'nin bir sonraki sırası zaman aşımıyla oynanana kadar ilerle
  let autoOnce = (await oda(E, J.id)).acts.filter(a => a.by === 'auto').length;
  await oynat(E, P, J.id, { skip: new Set([sd]), dur: r => r.acts.filter(a => a.by === 'auto').length > autoOnce });
  room = await oda(E, J.id); const nKopma = room.acts.length;
  // eski i ile hamle (istemcinin bildiği numara) → stale beklenir
  const eskiI = await D.act('coop.act', { id: J.id, i: iD + 1, c: [0, 0] });
  // yeni sekme: /api/me (oturum devri) → coop.join (oda kimliği bilinmiyor) → tam görünüm
  const Y = await yeniOturum(E, D, 's-yeni-' + D.user); const j = await Y.act('coop.join', {}, 1); const v = j.j.result;
  // görünümden istemci gibi yeniden kur: setup + acts + nz
  let tutarli = null; try { const b = new Battle(v.setup); let r = b.advance(); for (let i = 0; i < v.acts.length; i++) { if (r.over) break; r = b.advance(v.acts[i], v.nz?.[i]); } const s = replay(await oda(E, J.id)); tutarli = { pend_v: String(b.pending?.ctl), pend_s: String(s.b.pending?.ctl), hp_esit: JSON.stringify(b.units.map(u => u.hp)) === JSON.stringify(s.b.units.map(u => u.hp)), hp_v: b.units.map(u => u.hp).join(","), birim: b.units.length }; } catch (e) { tutarli = { HATA: e.message }; }
  // eski oturum artık reddedilmeli
  const eskiOturum = await D.act('coop.view', { id: J.id, from: 0 });
  // kısmi yoklama (istemci getAct: from = bildiği hamle sayısı)
  const vf = await Y.act('coop.view', { id: J.id, from: iD + 1 });
  // geri dönen D oynamaya devam eder (yeni oturumla); oynat'ın D çağrıları yeni oturumdan gitsin
  D.act = Y.act; const R = await oynat(E, P, J.id);
  const sonra = await oda(E, J.id); const dHamleleri = sonra.acts.filter(a => a.by === sd).length;
  const dn = await Promise.all(P.map(X => X.act('coop.done', { id: J.id })));
  return { ilkHamle: a1.j.ok, kopmaAni_n: nKopma, autoDevralan: sonra.acts.slice(iD + 1, nKopma).map(a => a.by), eskiI: { ok: eskiI.j.ok, code: eskiI.j.code }, yeniSekme: { me: Y.me, ok: j.j.ok, status: v?.status, n: v?.n, acts: v?.acts?.length, from: v?.from, setup: !!v?.setup, nz: v?.nz?.length, n_eq_oda: v?.n === nKopma }, tutarli, eskiOturum: { ok: eskiOturum.j.ok, code: eskiOturum.j.code }, kismi: { from: vf.j.result?.from, acts: vf.j.result?.acts?.length, beklenen: nKopma - iD - 1 }, sonuc: { status: sonra.status, winner: sonra.over?.winner, dHamleleri, toplam: sonra.acts.length }, done: dn.map(r => r.j.result?.akce ?? r.j.code) };
});

// K3: BÜTÜN gerçek oyuncular kopuk (ne yoklama ne hamle) → yalnız sunucu süpürmesi (sweepCoop, 30 sn) odayı ilerletiyor mu, takılıyor mu
await senaryo('K3', 4, async (E, P) => {
  const J = await odayaGir(E, P); let t = saat.T, sw = [], i = 0; let room;
  for (; i < 80; i++) { t += 30000; saat.T = t; const r = await sweepCoop(i % 2 ? E.stB : E.st, { now: t, rand: rng(i + 1), bots: false, dev: false }, 20); room = await oda(E, J.id); sw.push(room.acts.length); if (room.status === 'over') break; }
  const N = await nobetDoc(E, room.key);
  return { sweepSayisi: i + 1, dakika: (t - START) / 60000, acts: room.acts.length, auto: room.acts.filter(a => a.by === 'auto').length, status: room.status, winner: room.over?.winner, reason: room.over?.reason || null, credited: room.credited, ilerleme: sw.slice(0, 30), pw: N?.pw, pl: N?.pl };
});

// K4: kopan oyuncu dönmeden parti yeni odaya geçer → kopan geri gelince eski odanın payı ne olur (sonraki oda / nöbet sonu süpürmesi)
await senaryo('K4', 3, async (E, P) => {
  const J = await odayaGir(E, P); const D = P[2], sd = String(D.pid);
  await oynat(E, P, J.id, { skip: new Set([sd]) });
  for (const X of P.slice(0, 2)) await X.act('coop.done', { id: J.id });
  // diğerleri yeni odaya girer (indeks yeni odaya geçer), D yok
  saat.T += 5000; const j2 = []; for (const X of P.slice(0, 2)) j2.push((await X.act('coop.join')).j.result);
  saat.T += 9000; const v2 = await P[0].act('coop.view', { id: j2[0].id, from: 0 });
  const once = (await D.kayit()).akce;
  const dj = await D.act('coop.join'); // D döner: oda kimliğini bilmiyor
  const durumDonus = { ok: dj.j.ok, code: dj.j.code, id: dj.j.result?.id, status: dj.j.result?.status };
  const eskiOda1 = await oda(E, J.id);
  // nöbet bitmeden süpürme: ödül verilmez (k1 reward n1 = deadline)
  const sw1 = await sweepCoop(E.st, { now: saat.T, rand: rng(3), bots: false, dev: false }, 20);
  const akceAra = (await D.kayit()).akce - once;
  // nöbet sonu (+16 dk) süpürmesi
  saat.T = START + 16 * 60000; const sw2 = await sweepCoop(E.stB, { now: saat.T, rand: rng(4), bots: false, dev: false }, 20);
  const sw3 = await sweepCoop(E.st, { now: saat.T + 30000, rand: rng(5), bots: false, dev: false }, 20);
  const eskiOda = await oda(E, J.id);
  return { oda2: { id: j2[0].id, status: v2.j.result?.status }, donus: durumDonus, eskiOdaDone: eskiOda1.done, araSupurme: { awarded: sw1.awarded }, akceAra, sonSupurme: [sw2, sw3].map(s => ({ scanned: s.scanned, settled: s.settled, awarded: s.awarded, err: s.rewardErrors })), akceSon: (await D.kayit()).akce - once, eskiOdaDoneSon: eskiOda.done, dDoneEskiIdIle: (await D.act('coop.done', { id: J.id })).j.code };
});
console.log('OZET', JSON.stringify(out));
