// cek.js ekran listesi: VS → savaş içi → sonuç (1-1, OTO). Kullanım: node tools/p35/cek.js cek <durum> <dizin> @tools/p35/savas.js
const stage = process.env.STAGE || '1-1';
module.exports = [
  { ad: 'vs', act: 'hub', js: `(async () => { localStorage.setItem('dd_oto', '1'); const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: '${stage}' }); })()`, bekle: 1800 },
  { ad: 'savas', js: `(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); })()`, bekle: +(process.env.SAVAS_MS || 7000), kapatma: true },
  { ad: 'sonuc', js: `(async () => { for (let i = 0; i < 240 && !document.querySelector('.p25bres'); i++) await new Promise(r => setTimeout(r, 500)); })()`, bekle: 2500, kapatma: true },
];
