// 03 ve 04'teki yazısız simge hücreleri. Kaynak boyutu ve renkleri korunur.
// node tools/astra/hud-simgeleri.mjs <onaylı jpg dizini>
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const sheets = [{
  name: '03_Elentha_Baskenti_HD_3872.jpg',
  sha: 'dae11611cf38e2f7a3b1ef6a157128923c1e751479edb8313c17a12c1b2ab845',
  nav: [840,1360,46,[137,290,443,596,749,902]],
  wallet: [2094,140,[[46,42],[246,42],[451,42],[107,111],[243,111],[425,111]]]
}, {
  name: '04_Kragmir_Baskenti_HD_3871.jpg',
  sha: '1cd419d522093ea6b5bfc8c08bc3dd280fda4ffa3f42c50abf166f59f2c332f0',
  nav: [860,1368,40,[171,299,431,571,700,828]],
  wallet: [2096,152,[[44,50],[246,50],[449,50],[104,114],[241,114],[422,114]]]
}];
const args = [];
for (const sheet of sheets) {
  const src = join(process.argv[2],sheet.name);
  if (createHash('sha256').update(readFileSync(src)).digest('hex') !== sheet.sha) throw Error(sheet.name);
  const [x,y,dy,centers] = sheet.nav, [wx,wy,icons] = sheet.wallet;
  args.push('(',src,'-write','mpr:art','+delete',')');
  args.push('(');
  for (const cx of centers) args.push('(','mpr:art','-gravity','NorthWest','-crop',`104x82+${x+cx-52}+${y+dy}`,'+repage',')');
  args.push('+append',')','(');
  for (const [cx,cy] of icons) args.push('(','mpr:art','-gravity','NorthWest','-crop',`40x40+${wx+cx-20}+${wy+cy-20}`,'+repage','-alpha','set','-gravity','center','-background','none','-extent','104x82',')');
  args.push('+append',')');
}
execFileSync('convert',[...args,'-append','-define','webp:lossless=true','oyun-son/img/diyar-simgeleri.webp'], {stdio:'inherit'});

// Yalnız çerçevenin yazısız taç ve etek şeritleri. Orta alanlar ve harfler atlas dışında.
const trim = [
  [1,2078,22,620,36], [1,2078,109,620,39],
  [0,2278,1372,424,44], [0,2278,1488,424,30],
  [1,2292,1378,412,44], [1,2292,1488,412,30]
];
const tiles = trim.flatMap(([sheet,x,y,w,h]) => [
  '(',join(process.argv[2],sheets[sheet].name),'-gravity','NorthWest','-crop',`${w}x${h}+${x}+${y}`,'+repage',')'
]);
execFileSync('convert',[...tiles,'-background','none','-gravity','NorthWest','-append','-define','webp:lossless=true','oyun-son/img/diyar-oyma.webp'], {stdio:'inherit'});
