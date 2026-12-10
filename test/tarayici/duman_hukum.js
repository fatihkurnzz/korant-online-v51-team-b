// Tarayıcı duman turunun hükmü (test/tarayici/duman_kos.sh çağırır). Çıkış 0 yalnız şu koşulların TAMAMINDA:
// dosya okunur ve geçerli JSON; halk ve ölçü istenenle aynı; hata dizisi gerçekten dizi ve boş; savaş sonucu tam olarak
// true (dizge "true" ya da 1 değil); merkez adımı istenen halkın merkezine ulaşmış. Eksik/bozuk/yanlış her durumda 1.
//   node test/tarayici/duman_hukum.js <duman.json> <halk> [W=880] [H=406]
const fs = require('node:fs');
const [f, r, W = '880', H = '406'] = process.argv.slice(2);
let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.error('duman hükmü: çıktı okunamadı/bozuk: ' + e.message); process.exit(1); }
const kusur = [];
if (!j || typeof j !== 'object' || Array.isArray(j)) kusur.push('kök nesne değil');
else {
  if (j.race !== r) kusur.push(`halk ${JSON.stringify(j.race)} ≠ ${r}`);
  if (j.W !== +W || j.H !== +H) kusur.push(`ölçü ${j.W}×${j.H} ≠ ${W}×${H}`);
  if (!Array.isArray(j.err)) kusur.push('err dizi değil'); else if (j.err.length) kusur.push(`${j.err.length} sayfa hatası`);
  if (j.savas?.sonuc !== true) kusur.push(`savaş sonucu ${JSON.stringify(j.savas?.sonuc)} (true olmalı)`);
  if (typeof j.adim?.hub !== 'string' || j.adim.hub !== r) kusur.push(`merkez adımı ${JSON.stringify(j.adim?.hub)} (${r} olmalı)`);
}
if (kusur.length) { console.error('duman hükmü KALDI: ' + kusur.join('; ')); process.exit(1); }
