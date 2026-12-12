// EKO-01 ayrıştırma: hayalet üyelik yarış değil, SIRALI akışta da oluşuyor mu? Sonuçları: reislik hayalete geçer mi?
// node _opus_denetim/betik/eko-s5-sirali.mjs <mem|pg>
import { ortam, zengin } from './ortam.mjs';
const E = await ortam(process.argv[2] || 'mem');
try {
  const L1 = await E.oyuncu('sxreis', { yama: zengin() }), L2 = await E.oyuncu('syreis', { yama: zengin() });
  const X = (await L1.act('clan.create', { name: 'SiraliX' })).j.result.id, Y = (await L2.act('clan.create', { name: 'SiraliY' })).j.result.id;
  await L1.act('clan.settings', { open: false }); await L2.act('clan.settings', { open: true });
  const Q = await E.oyuncu('sxaday', { yama: zengin() });
  console.log('apply', (await Q.act('clan.apply', { id: X })).j.ok);
  console.log('accept (Q çevrimdışı)', JSON.stringify((await L1.act('clan.accept', { id: Q.pid })).j.result));
  console.log('Q clan.join Y (sıralı, arada başka işlem yok)', JSON.stringify((await Q.act('clan.join', { id: Y }, 1)).j));
  const uye = async id => (await E.st.get('clan', id)).doc.members.map(m => `${m.name}:${m.rank}`);
  let q = await Q.kayit();
  console.log('Q.clan =', q.clan === X ? 'X' : q.clan === Y ? 'Y' : q.clan, ' clanApps =', JSON.stringify(q.clanApps));
  console.log('X üyeleri', JSON.stringify(await uye(X)), ' Y üyeleri', JSON.stringify(await uye(Y)));
  for (const t of ['clan.view', 'clan.search', 'ping']) await Q.act(t);
  console.log('Q olağan işlemlerden sonra: X üyeleri', JSON.stringify(await uye(X)));
  // Sonuç 1: Q Y'den ayrılıp X'e dönmek isterse
  await Q.act('clan.leave'); console.log('Q Y\'den ayrıldı; clan.join X →', JSON.stringify((await Q.act('clan.join', { id: X })).j.code), ' clan.apply X →', JSON.stringify((await Q.act('clan.apply', { id: X })).j.code));
  await Q.act('clan.join', { id: Y });
  // Sonuç 2: X'in reisi ayrılırsa reislik kime geçer
  console.log('L1 X\'ten ayrıldı:', (await L1.act('clan.leave')).j.ok);
  const dx = (await E.st.get('clan', X))?.doc;
  console.log('X belgesi:', dx ? JSON.stringify({ leader: dx.leader, Qpid: Q.pid, uyeler: dx.members.map(m => m.name) }) : 'silindi');
  q = await Q.kayit(); console.log('Q.clan =', q.clan === X ? 'X' : q.clan === Y ? 'Y' : q.clan);
  const r = await Q.act('clan.settings', { notice: 'deneme' }); console.log('Q (X reisi görünüyor) X yönetebilir mi? clan.settings →', r.j.ok ? 'ok (Y üzerinde)' : r.j.code);
} finally { if (E.hatalar.length) console.log('console.error', E.hatalar); await E.kapat(); }
