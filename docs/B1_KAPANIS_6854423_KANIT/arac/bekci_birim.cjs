// ilerleme.js IL.bekle/IL.savasSonu mantığının tarayıcısız, sahte sayfayla doğrulaması (ham sürüm: worktree 6854423)
const IL = require(process.argv[2] + '/test/tarayici/ilerleme.js');
(async () => {
  // 1) ilerleme sürüyor, 7 sn (esik 2 sn) → tamam olmalı (sabit tavan yok)
  let t0 = Date.now(), n = 0;
  let r = await IL.bekle({ ad: 'ilerleyen', kosul: async () => Date.now() - t0 > 7000, sinyaller: { s: { oku: async () => ++n, esikSn: 2 } } });
  console.log('1 ilerleyen (7 sn, esik 2 sn):', JSON.stringify({ tamam: r.tamam, sure_sn: r.sure_sn }));
  // 2) sinyal donuyor → ~esik sonra ASKI
  r = await IL.bekle({ ad: 'askida', kosul: async () => false, sinyaller: { s: { oku: async () => 5, esikSn: 2 } } });
  console.log('2 askida:', JSON.stringify({ tamam: r.tamam, aski: r.aski, tavan: r.tavan, sure_sn: r.sure_sn, hukum: r.hukum }));
  // 3) sayfa tümüyle yanıtsız (oku asla dönmez) → yanıtsız = ilerleme yok → ASKI
  r = await IL.bekle({ ad: 'yanitsiz', kosul: async () => false, sinyaller: { s: { oku: () => new Promise(() => {}), esikSn: 3 } } });
  console.log('3 yanitsiz sayfa:', JSON.stringify({ tamam: r.tamam, aski: r.aski, sure_sn: r.sure_sn, hukum: r.hukum }));
  // 4) savasSonu: sahte p ile (kare ilerliyor, .p25bres 5. sn'de geliyor) ve (kare donuk)
  const mk = (kareIlerler, sonucSn) => { const t = Date.now(); let k = 0; return { evaluate: async (f) => { const s = String(f); if (s.includes('p25bres')) return Date.now() - t > sonucSn * 1000; if (s.includes('engine3d')) return kareIlerler ? (Date.now() - t) / 1000 : 1; return 0; } }; };
  const I = (kareIlerler) => { let k = 0; return { kare: async () => kareIlerler ? ++k : 7, ekran: async () => ({ sahte: true }) }; };
  r = await IL.savasSonu(mk(true, 5), I(true), { ad: 'sahte savas ilerliyor', kareEsik: 2, saatEsik: 3 });
  console.log('4a savasSonu ilerliyor:', JSON.stringify({ tamam: r.tamam, sure_sn: r.sure_sn }));
  r = await IL.savasSonu(mk(false, 9999), I(false), { ad: 'sahte savas donuk', kareEsik: 2, saatEsik: 3 });
  console.log('4b savasSonu donuk:', JSON.stringify({ tamam: r.tamam, aski: r.aski, sure_sn: r.sure_sn, hukum: r.hukum }));
})();
