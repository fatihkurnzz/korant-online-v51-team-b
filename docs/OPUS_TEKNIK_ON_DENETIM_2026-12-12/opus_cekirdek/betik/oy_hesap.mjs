// Aynı hesabın iki karakteri aynı haftada ayrı ayrı oy verebiliyor mu (açıklama: "hesap başına haftada bir")
import { kur, saat } from '../test/sunucu/guvenlik-yardim.mjs';
import { charCurrent } from '../oyun-son/shared/account.js';
const K = await kur({ srv: { proxy: true } });
const aday = await K.oyuncu('Adayx', { yama: s => { s.lvl = 60; s.createdAt = saat.T - 60 * 864e5; s.akce = 1e8; s.san = 1e7; } });
const run = await aday.act('realm.run', { slogan: 'test' }); console.log('aday:', run.j.ok, run.j.code || '');
const sec = await K.oyuncu('Secmena', { yama: s => { s.lvl = 60; s.createdAt = saat.T - 60 * 864e5; } });
const v1 = await sec.act('realm.vote', { id: String(aday.pid) }); console.log('karakter1 oy:', v1.j.ok, v1.j.code || '');
const c2 = await K.call('/api/char', { type: 'char.create', name: 'Secmenb', race: 'sancak', cls: 'mage', gender: 'f' }, sec.tok, sec.hdr); console.log('karakter2 oluştur:', c2.j.ok, c2.j.code || '');
const pid2 = await charCurrent(K.st, 'u:' + sec.user);
await K.yama(pid2, s => { s.lvl = 60; s.createdAt = saat.T - 60 * 864e5; });
const v2 = await sec.act('realm.vote', { id: String(aday.pid) }); console.log('karakter2 oy (aynı hesap):', v2.j.ok, v2.j.code || '');
const E = (await K.st.query('elect', { limit: 5 })).map(r => r.doc.cands.map(c => ({ ad: c.name, oy: c.votes })));
console.log('seçim belgesi:', JSON.stringify(E));
await K.close();
