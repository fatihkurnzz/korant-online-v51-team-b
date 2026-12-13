// OPUS2: kişisel posta (mail.send) susturma/engel/yeni hesap sözleşmesi — sohbet (chat.send p) ile karşılaştırma. Gerçek HTTP, 2 sunucu.
// node mail_susturma.mjs [mem|pg]
import { ortam, saat } from './ortam.mjs';
import { adminSocial } from '../../oyun-son/shared/social.js';
const tur = process.argv[2] || 'mem'; const E = await ortam(tur); const out = { tur }; const kod = r => (saat.T += 61000, r.j.ok ? 'ok' : r.j.code); // her istekten sonra saat 61 sn ilerler (sohbet hız sınırı ayrışsın)
const DAY = 86400000;
try {
  const eski = s => { s.createdAt = saat.T - 30 * DAY; s.lvl = 30; s.tut = s.tut || {}; s.tut.end = 'skip'; };
  const A = await E.oyuncu('MsA' + tur, { yama: eski }), B = await E.oyuncu('MsB' + tur, { yama: eski }), C = await E.oyuncu('MsC' + tur, { yama: eski });
  const Y = await E.oyuncu('MsYeni' + tur, { yama: s => { s.createdAt = saat.T - 60000; s.tut = s.tut || {}; s.tut.end = 'skip'; } });
  const say = async X => { saat.T += 1000; return 0; } ; const say2 = async X => ((await X.act('mail.list', {}, 0)).j.result?.mail || []).filter(m => m.kind === 'p').length;
  // 1) Taban: A → B posta ve özel mesaj
  out.taban = { mail: kod(await A.act('mail.send', { to: B.pid, text: 'taban posta' }, 0)), pm: kod(await A.act('chat.send', { ch: 'p', to: B.pid, text: 'taban pm' }, 1)), Bposta: await say2(B) };
  // 2) A yönetici tarafından susturulur (social.adminSocial 'mute', sunucunun yönetici yolu)
  const m = await adminSocial(E.st, 'mute', { id: A.pid, hours: 24, reason: 'denetim' }, { now: saat.T });
  out.susturma = { admin: m?.status, chatF: kod(await A.act('chat.send', { ch: 'f', text: 'susturulmuşken ırk' }, 0)), pm: kod(await A.act('chat.send', { ch: 'p', to: B.pid, text: 'susturulmuşken pm' }, 1)) };
  const n0 = await say2(B); const ms = await A.act('mail.send', { to: B.pid, text: 'susturulmuşken posta' }, 0); const n1 = await say2(B);
  out.susturma.mail = kod(ms); out.susturma.Bpostaya_ulasti = n1 - n0;
  // 20/gün sınırı içinde toplu gönderim: susturulmuş oyuncu kaç kişiye ulaşabiliyor (B ve C'ye 10'ar)
  const seri = []; for (let i = 0; i < 12; i++) seri.push(kod(await A.act('mail.send', { to: (i % 2 ? B : C).pid, text: 'susturulmuş seri ' + i }, i % 2)));
  out.susturma.seri = seri.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {});
  // 3) Engel: B, C'yi engeller → C'nin özel mesajı ve postası
  out.engel = { block: kod(await B.act('social.block', { id: C.pid }, 0)), pm: kod(await C.act('chat.send', { ch: 'p', to: B.pid, text: 'engelliyken pm' }, 1)) };
  const e0 = await say2(B); const em = await C.act('mail.send', { to: B.pid, text: 'engelliyken posta' }, 0); const e1 = await say2(B);
  out.engel.mail = kod(em); out.engel.Bpostaya_ulasti = e1 - e0;
  // B listesinde C'den posta görünüyor mu (gönderen kimliği)
  const lst = (await B.act('mail.list', {}, 0)).j.result?.mail || []; out.engel.Blistede_Cden = lst.filter(x => String(x.fid) === String(C.pid)).length;
  // 4) Yeni hesap (1 dk): sohbet sınırı vs posta
  const yr = []; for (let i = 0; i < 6; i++) { yr.push(['chatP', kod(await Y.act('chat.send', { ch: 'p', to: B.pid, text: 'yeni ' + i }, 0))]); yr.push(['mail', kod(await Y.act('mail.send', { to: B.pid, text: 'yeni posta ' + i }, 1))]); }
  out.yeniHesap = yr.reduce((o, [t, k]) => { (o[t] ||= {}); o[t][k] = (o[t][k] || 0) + 1; return o; }, {});
  // 5) Spam: aynı metin art arda (sohbette yinelenen mesaj susturur) — postada
  const sp = []; for (let i = 0; i < 8; i++) sp.push(kod(await C.act('mail.send', { to: A.pid, text: 'aynı metin' }, i % 2)));
  out.spamPosta = { kodlar: sp, sonraChatF: kod(await C.act('chat.send', { ch: 'f', text: 'spam sonrası' }, 0)) };
  out.hatalar = E.hatalar.slice(0, 5);
} catch (e) { out.HATA = e.stack; } finally { await E.kapat(); }
console.log(JSON.stringify(out, null, 1));
