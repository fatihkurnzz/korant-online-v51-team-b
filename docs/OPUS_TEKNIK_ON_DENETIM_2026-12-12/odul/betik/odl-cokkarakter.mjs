// ODL-02: "hesap başına haftada tek oy" (realm.js:18, realmops.js:297) iddiası: aynı hesabın 3 karakteriyle oy.
// node _opus_denetim/betik/odl-cokkarakter.mjs <mem|pg>
import { ortam, zengin, saat, DAY } from './ortam.mjs';
import { charCurrent } from '../../oyun-son/shared/account.js';
import { weekKey } from '../../oyun-son/shared/content.js';
const tur = process.argv[2] || 'mem';
const E = await ortam(tur);
{ const r = await E.st.get('nufus', 'reg:ocak'); await E.st.commit([{ t: 'put', coll: 'nufus', id: 'reg:ocak', doc: { n: 100000 }, ver: r ? r.ver : null }]); }
const A = await E.oyuncu('adayck', { yama: s => { zengin({ lvl: 45 })(s); s.san = 1000; } });
const r0 = await A.act('realm.run', { slogan: 'x' }); console.log('aday:', r0.j.ok, r0.j.code || '');
const V = await E.oyuncu('secmenck', { yama: zengin({ lvl: 25 }) });
const oylar = [];
for (let i = 0; i < 3; i++) {
  if (i > 0) {
    const c = await V.call(i, '/api/char', { type: 'char.create', name: 'Secmen' + i, race: 'sancak', cls: 'warrior', gender: 'm' });
    if (!c.j.ok) { console.log('char.create', i, JSON.stringify(c.j)); break; }
    const pid = await charCurrent(E.st, 'u:' + V.user);
    await E.yama(pid, zengin({ lvl: 25 })); // ön koşul: seviye 20+, 7 gün (zengin: createdAt −10 gün)
    console.log('yeni karakter pid', pid);
  }
  const v = await V.act('realm.vote', { id: String(A.pid) }, i);
  oylar.push(v.j.ok ? 'ok' : v.j.code);
}
const El = (await E.st.get('elect', `${weekKey(saat.T)}:sancak`)).doc;
console.log(`[${tur}] SONUÇ: aynı hesap 3 karakter oy sonuçları ${JSON.stringify(oylar)}; adayın oyu ${El.cands[0].votes}, toplam ${El.total}`);
await E.kapat();
