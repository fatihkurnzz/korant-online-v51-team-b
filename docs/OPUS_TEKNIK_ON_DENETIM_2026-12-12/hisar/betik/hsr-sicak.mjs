// HSR P11: pencere içinde aynı klanın N üyesi kuşatma savaşını AYNI ANDA bitirir (klan belgesi sıcak; iki sunucu).
// Ölçülen: conflict oranı (EKO-02 ailesi; yeniden bulgu açılmaz), reddedilen finish'in yeniden denenebilirliği, puan korunumu
// (klan hisar puanı = başarılı finish skorlarının toplamı; çift sayım yok). Kullanım: node hsr-sicak.mjs [mem|file|pg] [N]
import { ortam, saat, hazir, kusatma, defter, kodlar, MIN } from './hsr-ortam.mjs';
import { hisarWin } from '../../oyun-son/shared/hisar.js';
import { weekKey } from '../../oyun-son/shared/content.js';
const tur = process.argv[2] || 'mem', N = +(process.argv[3] || 20), ISTEMCI = process.argv[4] === 'istemci'; // istemci: conflict sonrası istemci davranışı (ui-battle.js:303 break → ui-hub.js:283 battle.abandon)
const D = defter('HSR-H-' + tur, `../kanit/sicak_${tur}_${N}${ISTEMCI ? '_istemci' : ''}.json`);
const W = weekKey(Date.parse('2026-12-12T12:00:00+03:00')), WIN = hisarWin(W);
const must = (r, m) => { if (!r.j.ok) throw new Error(m + ' ' + JSON.stringify(r.j).slice(0, 200)); return r.j.result; };
const E = await ortam(tur);
try {
  saat.T = WIN.start - 3600000;
  const R = await E.oyuncu('Sc', { yama: hazir() }); const id = must(await R.act('clan.create', { name: 'SicakKl' }), 'c').id;
  await E.st.get('clan', id).then(async c => { c.doc.lvl = 10; await E.st.commit([{ t: 'put', coll: 'clan', id, doc: c.doc, ver: c.ver, k1: 'sancak', n1: 1, n2: 0 }]); });
  const U = [R]; for (let i = 1; i < N; i++) { const P = await E.oyuncu('Sc' + i, { yama: hazir() }); const j = await P.act('clan.join', { id }); if (!j.j.ok) { console.log('join', j.j.code); break; } U.push(P); }
  saat.T = WIN.start + MIN; const hazirlar = [];
  for (const P of U) hazirlar.push(await kusatma(P));
  saat.T = Math.max(...hazirlar.map(k => k.taban)) + 1000;
  const c0 = E.say.conflict;
  const rs = await Promise.all(hazirlar.map((k, i) => U[i].act('battle.finish', { id: k.b.id }, i)));
  const conf1 = rs.filter(r => r.j.code === 'conflict').length;
  // reddedilenler bir kez yeniden dener
  const tekrar = await Promise.all(rs.map((r, i) => r.j.ok ? null : U[i].act(ISTEMCI ? 'battle.abandon' : 'battle.finish', { id: hazirlar[i].b.id }, i + 1)));
  if (ISTEMCI) { const kayb = rs.map((r, i) => r.j.ok ? null : i).filter(x => x != null); const st = await Promise.all(kayb.map(i => U[i].kayit())); const d0 = (await E.st.get('clan', id)).doc; const ok = rs.filter(r => r.j.ok).reduce((a, r) => a + r.j.result.score, 0);
    D.kayit(`P11i ${U.length} üye aynı anda finish; conflict alanlar istemci gibi terk eder`, kayb.length ? 'FAIL' : 'PASS', { ilkTur: kodlar(rs), terk: kodlar(tekrar.filter(Boolean)), kaybedenSavas: kayb.length, kaybedenHakKullanildi: st.map(s => s.weekly.hisar), kaybedenAcikSavas: st.filter(s => s.battle).length, klanHisar: d0.hisar?.score || 0, okSkorToplam: ok }); throw Object.assign(new Error('istemci-bitti'), { tamam: 1 }); }
  const sk = rs.map((r, i) => r.j.ok ? r.j.result.score : tekrar[i]?.j.ok ? tekrar[i].j.result.score : 0);
  const toplam = sk.reduce((a, b) => a + b, 0);
  const d = (await E.st.get('clan', id)).doc, kh = d.hisar?.week === W ? d.hisar.score : 0, uyeTop = d.members.reduce((a, m) => a + (m.hw === W ? m.hs || 0 : 0), 0);
  const pass = kh === toplam && uyeTop === toplam && tekrar.every(t => !t || t.j.ok);
  D.kayit(`P11 ${U.length} üye aynı anda finish (sıcak klan belgesi)`, pass ? 'PASS' : 'FAIL', { uye: U.length, ilkTur: kodlar(rs), conflictIlk: conf1, conflictOrani: +(conf1 / U.length).toFixed(3), tekrar: kodlar(tekrar.filter(Boolean)), klanHisar: kh, uyeHsToplam: uyeTop, basariliSkorToplam: toplam });
} catch (e) { if (!e.tamam) D.kayit('BETIK', 'HATA', String(e?.stack || e).slice(0, 500)); }
console.log('say', E.say, 'hata', E.hatalar.length);
await E.kapat(); process.exit(0);
