// Vahran çizimlerinin sırasını ve kaynak paketlerini mobil kopyaya bağlar.
import {strict as assert} from 'node:assert';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,unlinkSync,rmdirSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DESTAN_RESIM} from '../../oyun-son/js/destan-dizin.js';
import {paketDogrula} from './paket_dogrula.mjs';

const denetle=process.argv.includes('--denetle');
const dizin=new URL('../KorantKesit/Assets/_Korant/Destan/Resources/KorantDestan/',import.meta.url);
const liste=new URL('./destan_resimleri.json',import.meta.url);
const sha=b=>createHash('sha256').update(b).digest('hex');
const kayit=[];
if(!denetle) mkdirSync(dizin,{recursive:true});
for(const p of Object.values(DESTAN_RESIM)){
  const yol=p.u.split('?')[0];
  assert.match(yol,/^img\/r4\/destan[1357]\.bin$/);
  const b=readFileSync(new URL('../../oyun-son/'+yol,import.meta.url));
  assert.equal(b.length,p.n);
  paketDogrula(yol,b,p.h,p.v.map(([anahtar,ofs,len])=>({anahtar,ofs,len})));
  for(const [ad,ofs,len] of p.v){
    const id=kayit.length+1;
    assert.equal(ad,'destan:'+id);
    const kaynak=b.subarray(ofs,ofs+len);
    const hedef=new URL(id+'.jpg',dizin);
    if(!denetle){
      const gecici=mkdtempSync(join(tmpdir(),'korant-destan-'));
      const resim=join(gecici,id+'.webp');
      try{
        writeFileSync(resim,kaynak);
        const jpg=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',resim,
          '-vf','scale=1280:720:flags=lanczos','-frames:v','1','-c:v','mjpeg','-q:v','2','-f','image2pipe','pipe:1'],
          {stdio:['ignore','pipe','pipe'],timeout:15000,maxBuffer:4096*1024});
        assert.ok(jpg.length>0);
        writeFileSync(hedef,jpg);
      }finally{
        unlinkSync(resim);
        rmdirSync(gecici);
      }
    }
    const veri=readFileSync(hedef);
    kayit.push({id,paket:p.h,kaynak:sha(kaynak),jpg:sha(veri),bayt:veri.length});
  }
}
assert.equal(kayit.length,8);
assert.deepEqual(readdirSync(dizin).filter(x=>!x.endsWith('.meta')).sort(),kayit.map(x=>x.id+'.jpg'));
if(denetle) assert.deepEqual(kayit,JSON.parse(readFileSync(liste,'utf8')));
else writeFileSync(liste,JSON.stringify(kayit,null,2)+'\n');
console.log('Destan · 4 kaynak paketi, 8 çizim, toplam',kayit.reduce((s,x)=>s+x.bayt,0),'bayt');
