// Çevrimdışı üretim: Node 22 ve sharp 0.35.5. Unity çalışma anında SVG ayrıştırmaz.
// Amblemler Lorc, Delapouite, Carl Olsen · https://game-icons.net · CC BY 3.0
// https://creativecommons.org/licenses/by/3.0/ · svg-veri.js yolları tek renk maskeye dönüştürüldü.
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';
import assert from 'node:assert/strict';
import {EMBLEM_KEYS,CAPE_STEPS,BANNER_PAIRS,CAPE_COLORS} from '../../oyun-son/shared/clan.js';
import {regaliaSvg,emblemSvg} from '../../oyun-son/js/banner.js';
const sharp=createRequire(import.meta.url)('sharp');
const target=fileURLToPath(new URL('../KorantKesit/Assets/_Korant/Arma/Resources/KorantArma.png',import.meta.url));
const [base,thread]=BANNER_PAIRS[0], cape=CAPE_COLORS[0];
const pieces=[];
function layer(n,x,defs,body){
  assert.equal(n,pieces.length);
  const input=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="190" height="260" viewBox="${x} 0 190 260">${defs}${body}</svg>`);
  pieces.push({input,left:5+n%10*200,top:4+Math.floor(n/10)*268});
}
function split(s,key){
  const i=s.indexOf(key);
  assert.ok(i>=0,'Beklenen SVG katmanı yok '+key);
  return [s.slice(0,i),s.slice(i)];
}
assert.equal(CAPE_STEPS.length,6);
assert.equal(EMBLEM_KEYS.length,32);
for(const l of CAPE_STEPS.keys()){
  const source=regaliaSvg({a:0,s:EMBLEM_KEYS[0],c:0},l);
  const defs=source.match(/<defs>[\s\S]*?<\/defs>/)[0];
  const [left,right]=split(source.split('</defs>')[1].split('</svg>')[0],'<g transform="translate(276 0)"');
  if(!l){
    const [pole,cloth]=split(left,'<rect');
    const [flags,edge]=split(cloth,'<path d="M-54');
    const [trim,folds]=split(edge,'<path d="M-62');
    const group='<g transform="translate(99 0)" stroke-linejoin="round">';
    const mask=s=>s.replace(/stroke="[^"]+"/g,'stroke="none"').replaceAll(base,'white');
    layer(0,0,defs,pole+'</g>');
    layer(1,0,defs,group+mask(flags)+'</g>');
    const border=trim.slice(0,trim.indexOf('/>')+2)+folds.slice(folds.lastIndexOf('<path'));
    layer(2,0,defs,group+border.replaceAll(thread,'white'));
    layer(3,0,defs,group+flags.replaceAll(base,'none')+folds.replaceAll(thread,'none'));
  }
  const [stand,fabric]=split(right,'<path d="M-35 70');
  if(!l) layer(4,190,defs,left.split('<g transform=')[0]+stand+'</g>');
  const [hem,crest]=split(fabric,'<circle');
  const [medal,emblem]=split(crest,'<path');
  const folds=split(emblem,'<path d="M-35 70')[1];
  const group='<g transform="translate(276 0)" stroke-linejoin="round">';
  const part=(i,s)=>layer(5+l*4+i,190,defs,group+s+'</g>');
  part(0,hem.replace(cape,'white').replace(thread,'none'));
  part(1,medal.replace(base,'white').replace(thread,'none'));
  part(2,(hem+medal).replace(cape,'none').replace(base,'none').replaceAll(thread,'white'));
  part(3,folds.slice(0,folds.lastIndexOf('</g>')));
}
for(const [i,key] of EMBLEM_KEYS.entries()){
  const svg=emblemSvg(key,'white').replace('<svg ','<svg width="96" height="96" ');
  pieces.push({input:Buffer.from(svg),left:16+i%16*128,top:810+Math.floor(i/16)*108});
}
const png=await sharp({create:{width:2048,height:1024,channels:4,background:'#00000000'}})
  .composite(pieces).png({compressionLevel:9}).toBuffer();
const alpha=await sharp(png).extractChannel(3).raw().toBuffer();
for(const [i,{left,top}] of pieces.entries()){
  const w=i<29?190:96,h=i<29?260:96;
  let ink=0;
  for(let y=top;y<top+h;y++) for(let x=left;x<left+w;x++) if(alpha[y*2048+x]>64) ink++;
  assert(ink>60,'Eksik arma parçası '+i);
}
if(process.argv.includes('--denetle')) assert((await readFile(target)).equals(png),'KorantArma.png güncel değil');
else {await mkdir(dirname(target),{recursive:true});await writeFile(target,png);}
console.log('Klan arması · 29 katman, 32 amblem · '+png.length+' bayt');
