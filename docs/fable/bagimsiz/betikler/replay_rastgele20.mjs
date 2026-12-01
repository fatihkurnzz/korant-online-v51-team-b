// Bağımsız doğrulayıcı: her kayıt sürümünden rastgele 20 kayıt, KENDİ özet karşılaştırmasıyla (assert.deepStrictEqual) yeniden oynatılır.
// kullanım: node replay_rastgele20.mjs <oyun-son> <kayit_klasoru> <tohum>
import {resolve,join} from 'node:path';import {pathToFileURL} from 'node:url';import fs from 'node:fs';import zlib from 'node:zlib';import assert from 'node:assert/strict';
const kok=resolve(process.argv[2]),kl=resolve(process.argv[3]);let s=Number(process.argv[4]||12345)>>>0;const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const B=await import(pathToFileURL(resolve(kok,'shared','battle.js')));
const out={tohum:Number(process.argv[4]),guncel_motor:B.ENGINE_V,surumler:{}};let hepsi=0,esit=0;
for(const f of fs.readdirSync(kl).filter(f=>f.endsWith('.json.gz')).sort()){
  const D=JSON.parse(zlib.gunzipSync(fs.readFileSync(join(kl,f))).toString());const idx=D.kayitlar.map((_,i)=>i);
  for(let i=idx.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}
  const pick=idx.slice(0,20);let ok=0;const bad=[];
  for(const i of pick){const k=D.kayitlar[i];hepsi++;try{const r=B.replay(structuredClone(k.setup),k.actions);assert(r.ok,'reddedildi');assert.deepEqual(JSON.parse(JSON.stringify(r.summary)),k.summary);ok++;esit++}catch(e){bad.push({i,mode:k.mode,L:k.level,hata:String(e.message).slice(0,120)})}}
  out.surumler[f]={motor:D.motor,toplam_kayit:D.kayitlar.length,secilen:pick.length,ozet_esit:ok,hatalar:bad};
}
out.toplam=hepsi;out.esit=esit;console.log(JSON.stringify(out,null,1));process.exit(esit===hepsi?0:1);
