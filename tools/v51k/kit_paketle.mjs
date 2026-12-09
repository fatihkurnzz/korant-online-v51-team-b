// Keşif / Savaş menüsü / Avantajlar arayüz kiti: 7 yüzey + ikon atlası tek ikili pakete (img/v51k/kit.bin) konur; dizin js/v51k-kit-dizin.js.
// Kaynak: oyun-son/_tasarim/v51k (nihai uygulama paketi 02_TEKNIK_HAZIRLIK/VARLIKLAR; baytlar değiştirilmez). Yayına +1 dosya.
//   node tools/v51k/kit_paketle.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const K = 'oyun-son/_tasarim/v51k/', AD = { atlas: 'KORANT_ORTAK_IKON_ATLAS', panel: 'Ortak_hud_avantajlar_panel_9slice', cubuk: 'Ortak_kesif_ilerleme_cubugu_cerceve', 'kart-kilitli': 'Ortak_kesif_sure_karti_kilitli', 'kart-normal': 'Ortak_kesif_sure_karti_normal', 'kart-secili': 'Ortak_kesif_sure_karti_secili', 'giris-kart': 'Ortak_zindan_giris_karti_cerceve', sekme: 'Ortak_zindan_sekme_aktif_9slice' };
const par = [], diz = {}; let off = 0;
for (const [k, ad] of Object.entries(AD)) { const b = readFileSync(K + ad + '.webp'); diz[k] = [off, b.length]; off += b.length; par.push(b); }
const bin = Buffer.concat(par), h = createHash('sha256').update(bin).digest('hex').slice(0, 10);
writeFileSync('oyun-son/img/v51k/kit.bin', bin);
const A = JSON.parse(readFileSync(K + 'IKON_ATLAS_KOORDINATLARI.json', 'utf8')), sp = {};
for (const [k, v] of Object.entries(A.sprites)) sp[k.replace(/^Ortak_/, '')] = [v.x, v.y, v.w, v.h];
writeFileSync('oyun-son/js/v51k-kit-dizin.js', `// OTOMATİK: tools/v51k/kit_paketle.mjs (elle düzenleme)\nexport const KIT_SURUM = '${h}';\nexport const KIT = ${JSON.stringify(diz)};\nexport const ATLAS = { w: ${A.width}, h: ${A.height}, s: ${JSON.stringify(sp)} };\n`);
console.log('kit.bin', bin.length, 'bayt', h, Object.keys(diz).length, 'parça');
