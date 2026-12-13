// Kaybeden oda yapılandırması arar (ön koşul seçimi). node kayip_prob.mjs
import { ortam, oyuncular, kaydol, odayaGir, oynat } from './nb.mjs';
for (const [lvl, q, n] of [[46, 0, 2], [46, 0, 4], [60, 0, 2], [60, 0, 4], [65, 0, 1]]) {
  const E = await ortam('mem'); try { const P = await oyuncular(E, ['warrior', 'mage', 'rogue', 'warrior'].slice(0, n).map((c, i) => ({ ad: 'Pr' + i, cls: c })), { lvl, q }); await kaydol(E, P); const J = await odayaGir(E, P); const R = await oynat(E, P, J.id); console.log(lvl, q, n, R.room.over?.winner, R.room.acts.length); } catch (e) { console.log(lvl, q, n, 'HATA', e.message); } finally { await E.kapat(); }
}
