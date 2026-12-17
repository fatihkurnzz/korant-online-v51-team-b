// Yerel önizleme verisini kahraman-renk.js ile aynı kaynaklardan hazırla.
// Web arayüzünü yürütme. Yalnız sabit yerleşim tablolarını ve SVG yollarını oku.
import {readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lookOptions} from '../../oyun-son/shared/gorunus.js';

const hash=b=>createHash('sha256').update(b).digest('hex');
const sinir=x=>Math.max(0,Math.min(1,x));
const W=512,H=768;
const surum=hash(readFileSync(new URL(import.meta.url)));
function tablo(js,ad) {
  const d=js.split('const '+ad+' = ')[1]?.split(';')[0];
  if(!d) throw Error(ad+' yerleşimi bulunamadı');
  return JSON.parse(d.replaceAll("'",'"').replace(/([\[,])\s*\./g,(_,ayrac)=>ayrac+'0.'));
}
function ham(yol,en=W,boy=H) {
  const veri=execFileSync(process.env.FFMPEG||'ffmpeg',
    ['-nostdin','-v','error','-i',yol,'-frames:v','1','-pix_fmt','rgba','-f','rawvideo','pipe:1'],
    {stdio:['ignore','pipe','pipe'],timeout:30000,maxBuffer:8*1024*1024});
  if(veri.length!==en*boy*4) throw Error("RGBA boyutu farklı "+yol);
  return veri;
}
function maske(kok,icerik,sigma) {
  if(!icerik) return Buffer.alloc(W*H);
  const dosya=join(kok,'maske.svg');
  writeFileSync(dosya,`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="black"/><g fill="white">${icerik}</g></svg>`);
  const b=execFileSync(process.env.FFMPEG||'ffmpeg',
    ['-nostdin','-v','error','-i',dosya,'-vf','gblur=sigma='+sigma,'-frames:v','1','-pix_fmt','gray','-f','rawvideo','pipe:1'],
    {stdio:['ignore','pipe','pipe'],timeout:30000});
  if(b.length!==W*H || !b.some(x=>x>100)) throw Error('Boş görünüş maskesi');
  return b;
}
function baslik(w,h,noktalar) {
  if(noktalar.length!==4 || !noktalar.every(Number.isFinite)) throw Error('Geçersiz bağlantı noktaları');
  const b=Buffer.alloc(24);
  b.write('KGR1');
  b.writeUInt16LE(w,4);
  b.writeUInt16LE(h,6);
  noktalar.forEach((n,i)=>b.writeFloatLE(n,8+i*4));
  return b;
}
function bolgeler(kok,id,veri,sac,ten,gozler,ox,oy) {
  const yol=d=>{
    if(!d) return null;
    if(!/^[MLHVQZ0-9 .,-]+$/.test(d)) throw Error('Beklenmeyen SVG komutu '+id);
    return `<path transform="translate(${ox} ${oy})" d="${d}"/>`;
  };
  const [x,y,u,v]=gozler;
  const a=maske(kok,yol(sac),2.2), b=maske(kok,yol(ten),2.2);
  const c=maske(kok,[[x,y],[u,v]].map(([cx,cy])=>`<ellipse cx="${cx}" cy="${cy}" rx="3.3" ry="1.95"/>`).join(''),.6);
  const orc=id.startsWith('ocak.'), kas=id.endsWith('.rogue.m')||id==='ocak.warrior.m';
  const alan=Buffer.alloc(W*H*3);
  for(let i=0;i<W*H;i++){
    const j=i*4;
    if(!veri[j+3]) continue;
    const r=veri[j],g=veri[j+1],m=veri[j+2], L=.27*r+.62*g+.11*m;
    const cene=id==='ocak.mage.m' && i>=162*W && i<251*W && i%W>=258 && i%W<301;
    const goz=c[i]/255, kil=cene?0:a[i]/255*(1-goz);
    const deri=orc?sinir((g-.84*r)/18)*sinir((r-m-4)/20)*sinir((g-m-6)/26)*(1-kil-goz)
      :b[i]/255*(1-a[i]/255)*(1-goz)*sinir((r-m-4)/27)*sinir((L-17)/36);
    const agirlik=255*sinir((254-L)/45);
    alan[i*3]=Math.round(agirlik*kil*(kas ? .32 : .72)*sinir((L-7)/37));
    alan[i*3+1]=Math.round(agirlik*deri*.93);
    alan[i*3+2]=Math.round(agirlik*goz*.65);
  }
  return alan;
}

export function gorunusKatmanlari({hedef,oku,yaz,liste,kontrol}) {
  const js=oku('js/kahraman-renk.js').toString();
  const alanlar=tablo(js,'areas'), yama=tablo(js,'repairs');
  const [,ox,oy]=js.match(/const ox = (\d+), oy = (\d+);/).map(Number);
  const dizin=join(hedef,'Resources/KorantFigur');
  const indeks=join(hedef,'gorunus.json');
  const once=existsSync(indeks)?JSON.parse(readFileSync(indeks,'utf8')):{};
  const cikti={};
  const gecici=mkdtempSync(join(tmpdir(),'korant-figur-'));
  if(!kontrol) mkdirSync(dizin,{recursive:true});
  function paket(ad,kaynaklar,uret) {
    const yol=join(dizin,ad+'.bytes');
    const girdiler=kaynaklar.map(k=>liste.find(r=>r.ad===k).png);
    const girdi=hash(JSON.stringify([surum,hash(js),...girdiler]));
    const kayit=once[ad];
    if(kayit?.girdi===girdi && existsSync(yol) && hash(readFileSync(yol))===kayit.ozet) {
      cikti[ad]=kayit;
      return;
    }
    if(kontrol) throw Error('Görünüş paketi eksik veya farklı '+ad);
    const hamVeri=gzipSync(Buffer.concat(uret()),{level:6});
    writeFileSync(yol,hamVeri);
    cikti[ad]={girdi,ozet:hash(hamVeri)};
  }
  const png=ad=>join(hedef,ad+'.png');
  try {
    for(const [tur,tab] of [['hair','strands'],['beard','facial']]) {
      const noktalar=tablo(js,tab);
      const izin=new Set();
      for(const h of ['sancak','ocak']) for(const c of ['m','f'])
        for(const n of lookOptions(h,c)[tur]) if(n) izin.add(n);
      for(const n of izin) {
        const ad=tur+'_'+n;
        yaz(ad,'kit:nb3_'+ad);
        const {en,boy}=liste.at(-1);
        if(en!==384 || boy!==384) throw Error('Katman boyutu değişti '+ad);
        paket(ad,[ad],()=>[baslik(en,boy,noktalar[n]),ham(png(ad),en,boy)]);
      }
    }
    for(const [id,[goz,sac,ten]] of Object.entries(alanlar)) {
      const ad=id.replaceAll('.','_'), ek='nb4_'+ad;
      const kaynak=liste.find(r=>r.ad===ad);
      if(kaynak?.k!=='kahraman:'+id || kaynak.en!==W || kaynak.boy!==H)
        throw Error('Beklenmeyen kahraman '+id);
      const noktalar=goz.map((k,i)=>k+(i%2?oy:ox));
      if(yama[id]) yaz(ek,'kit:'+ek);
      paket(ad,yama[id]?[ad,ek]:[ad],()=>{
        const veri=ham(png(ad));
        if(yama[id]) {
          const [sol,ust]=yama[id], {en,boy}=liste.at(-1);
          if(sol<0 || ust<0 || sol+en>W || ust+boy>H) throw Error('Düzeltme alanı '+id);
          const duzeltme=ham(png(ek),en,boy);
          for(let i=0;i<boy;i++)
            duzeltme.copy(veri,4*((ust+i)*W+sol),4*i*en,4*(i+1)*en);
        }
        return [baslik(W,H,noktalar),veri,bolgeler(gecici,id,veri,sac,ten,noktalar,ox,oy)];
      });
    }
    if(Object.keys(cikti).length!==31 || Object.keys(yama).length!==4) throw Error('Görünüş kapsamı değişti');
    const json=JSON.stringify(cikti,null,2)+'\n';
    if(kontrol && readFileSync(indeks,'utf8')!==json) throw Error('Görünüş dizini farklı');
    if(!kontrol) writeFileSync(indeks,json);
    console.log('T11 · 16 karakter, 4 düzeltme, 9 saç ve 6 sakal katmanı');
  } finally { rmSync(gecici,{recursive:true,force:true}); }
}
