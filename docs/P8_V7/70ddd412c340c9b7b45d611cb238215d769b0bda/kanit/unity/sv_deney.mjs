// Aynı sv:2 eşyanın yan statlarını web (e9ad90a2) ve Unity StreamingAssets items.js ile karşılaştır.
const [web, uni] = process.argv.slice(2);
const W = await import(web + '/items.js'), U = await import(uni + '/items.js');
let fark = 0, toplam = 0, ornek = null;
const tabanlar = ['w:sword:0', 'w:sword:3', 'a:warrior:2:helm', 'j:ring:2'].filter(b => W.itemBase(b));
const hepsi = Object.keys(W.ITEMS || {}).length ? Object.keys(W.ITEMS) : tabanlar;
for (const b of tabanlar.length ? tabanlar : hepsi) for (let g = 0; g < 3; g++) for (let id = 1; id <= 200; id++) {
  const it = { id, b, p: 0, sv: 2, g };
  const a = JSON.stringify(W.subsOf(it)), c = JSON.stringify(U.subsOf(it));
  if (!a || a === '[]') continue;
  toplam++; if (a !== c) { fark++; ornek ??= { b, g, id, web: a, unity: c }; }
}
console.log(JSON.stringify({ tabanlar, toplam, fark, ornek }));
