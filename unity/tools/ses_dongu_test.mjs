import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {donguMu,yumusat} from './ses_dongu.mjs';

const kok=new URL('../KorantKesit/Assets/_Korant/Ses/Resources/',import.meta.url);
const liste=JSON.parse(readFileSync(new URL('varlik_listesi.json',import.meta.url))).varliklar;
let adet=0, ayni=0;
for(const k of liste.filter(k=>k.cikti?.startsWith('ses/v51/'))) {
  const b=readFileSync(new URL(k.cikti,kok));
  const sha=buf=>createHash('sha256').update(buf).digest('hex');
  if(!donguMu(k)) {
    assert.equal(sha(b),k.sha256,k.cikti);
    continue;
  }
  adet++;
  const ilk=b.indexOf('data')+8;
  assert.ok(ilk>8);
  const son=ilk+b.readUInt32LE(ilk-4);
  const c=Buffer.from(b);
  const degisti=yumusat(c);
  const parca=Math.round(k.ornek_hizi*.006)*k.kanal*2;
  assert.ok(c.subarray(0,ilk).equals(b.subarray(0,ilk)));
  assert.ok(c.subarray(ilk+parca,son-parca).equals(b.subarray(ilk+parca,son-parca)));
  assert.ok(c.subarray(son).equals(b.subarray(son)));
  if(process.argv.includes('--kaynak'))assert.equal(sha(b),k.sha256);
  else assert.ok(!degisti,'İşlenmemiş geçiş '+k.anahtar);
  if(sha(c)===k.sha256)ayni++;
  else for(let no=0;no<k.kanal;no++) {
    assert.equal(c.readInt16LE(ilk+2*no),0);
    assert.equal(c.readInt16LE(son-2*k.kanal+2*no),0);
  }
  assert.equal(yumusat(c),false);
  if(adet===1) {
    assert.throws(()=>yumusat(c.subarray(0,c.length-1)));
    const sahte=Buffer.from(c);
    sahte.writeUInt16LE(3,sahte.indexOf('fmt ')+8);
    assert.throws(()=>yumusat(sahte));
  }
}
assert.equal(adet,36);
assert.equal(ayni,13);
console.log('36 döngü, 23 yumuşak uç çifti, 13 özgün geçiş, 4 ayrı tek seferlik müzik. Uçlar ve yinelenebilirlik doğrulandı.');
