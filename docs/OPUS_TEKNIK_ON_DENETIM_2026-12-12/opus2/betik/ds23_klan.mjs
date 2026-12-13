// DS-23: çift (hayalet) klan üyeliği (EKO-01 sıralı yolu) ile klan gücü / sıralama / sezon arasında gerçek veri bağı var mı?
// node ds23_klan.mjs [mem|pg]
import { ortam, zengin } from './ortam.mjs';
import { clanPower } from '../../oyun-son/shared/clanrules.js';
const tur = process.argv[2] || 'mem'; const E = await ortam(tur); const out = { tur }; const kod = r => r.j.ok ? 'ok' : r.j.code;
try {
  const L1 = await E.oyuncu('dsreisx' + tur, { yama: zengin() }), L2 = await E.oyuncu('dsreisy' + tur, { yama: zengin() });
  const X = (await L1.act('clan.create', { name: 'HayX' + tur })).j.result.id, Y = (await L2.act('clan.create', { name: 'HayY' + tur })).j.result.id;
  await L1.act('clan.settings', { open: false }); await L2.act('clan.settings', { open: true });
  const Q = await E.oyuncu('dsaday' + tur, { yama: zengin({ lvl: 60 }) });
  const gucX0 = clanPower((await E.st.get('clan', X)).doc), gucY0 = clanPower((await E.st.get('clan', Y)).doc);
  out.adimlar = { apply: kod(await Q.act('clan.apply', { id: X })), accept: kod(await L1.act('clan.accept', { id: Q.pid })), joinY: kod(await Q.act('clan.join', { id: Y }, 1)) };
  for (const t of ['clan.view', 'ping']) await Q.act(t);
  const dX = (await E.st.get('clan', X)).doc, dY = (await E.st.get('clan', Y)).doc, q = await Q.kayit();
  const qRow = d => d.members.find(m => String(m.id) === String(Q.pid));
  out.hayalet = { Qclan: q.clan === X ? 'X' : q.clan === Y ? 'Y' : q.clan, Xte: !!qRow(dX), Yde: !!qRow(dY), QgucSatiri: qRow(dX)?.power ?? null };
  out.guc = { X: [gucX0, clanPower(dX)], Y: [gucY0, clanPower(dY)], Q_X_katkisi: clanPower(dX) - gucX0, Q_Y_katkisi: clanPower(dY) - gucY0 };
  // depo dizini (sıralama ve Hisar aday sorgusu bunu kullanır: hisarops.js:71 order '-n1')
  const rows = await E.st.query('clan', { k1: dX.faction, order: '-n1', limit: 200 });
  out.dizin = rows.filter(r => [X, Y].includes(r.id)).map(r => ({ id: r.id === X ? 'X' : 'Y', n1: r.n1 ?? r.idx?.n1 ?? null }));
  // görünür sıralama: clan.search ve clan.view gücü
  const vX = (await L1.act('clan.view', { id: X })).j.result, s = (await L2.act('clan.search', {})).j.result;
  out.gorunum = { X_clanView_guc: vX?.clan?.power ?? vX?.power ?? null, search: (s?.list || s?.clans || s || []).filter?.(c => [X, Y].includes(c.id)).map(c => ({ id: c.id === X ? 'X' : 'Y', power: c.power })) };
  // Meydan sezon puanı nereye yazılıyor (bireysel arena dizini mi): Q'nun arena kaydı
  const ar = await E.st.get('arena', String(Q.pid)); out.sezon = { arenaBelgesiBireysel: !!ar, arenaAlanlari: ar ? Object.keys(ar.doc).slice(0, 12) : null, klanAlaniVarMi: ar ? Object.keys(ar.doc).some(k => /clan/i.test(k)) : null };
  out.hatalar = E.hatalar.slice(0, 5);
} catch (e) { out.HATA = e.stack; } finally { await E.kapat(); }
console.log(JSON.stringify(out));
