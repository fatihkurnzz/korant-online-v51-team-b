// Yalnız doğrulanmış Unity çalışma kopyası. Web arşivi ve kaynak
// parmak izleri değişmez. Başarı, yükseliş ve tek seferlik sesleri atla.
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';

export function donguMu(k) {
  return (k.tur==='ambiyans' || k.tur==='muzik') &&
    /^ses\/v51\/(amb\/amb_[a-z0-9_]+|muzik\/m[0-9]{2}_[a-z0-9_]+)\.wav$/.test(k.cikti);
}

export function yumusat(b) {
  // PCM16 öncesindeki LIST ve bilinmeyen blokları, tek baytlık dolguyu koru.
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WAVE');
  assert.equal(b.readUInt32LE(4)+8,b.length);
  let kanal=0,hz=0,ilk=0,son=0;
  for(let p=12;p+8<=b.length;) {
    const ad=b.toString('ascii',p,p+4), n=b.readUInt32LE(p+4);
    p+=8;
    assert.ok(p+n<=b.length);
    if(ad==='fmt ') {
      assert.ok(n>=16 && !kanal);
      assert.equal(b.readUInt16LE(p),1);
      assert.equal(b.readUInt16LE(p+14),16);
      kanal=b.readUInt16LE(p+2);
      hz=b.readUInt32LE(p+4);
      assert.ok((kanal===1 || kanal===2) && hz>=8000 && hz<=192000);
    } else if(ad==='data') {
      assert.ok(!ilk);
      ilk=p; son=p+n;
    }
    p+=n+(n&1);
  }
  const adim=2*kanal, r=Math.round(hz*.006);
  assert.ok(kanal && ilk && son-ilk>2*r*adim && (son-ilk)%adim===0);
  let fark=0;
  for(let c=0;c<adim;c+=2)
    fark=Math.max(fark,Math.abs(b.readInt16LE(ilk+c)-b.readInt16LE(son-adim+c)));
  // En az bir kanalda -35 dBFS üzerinde sıçrama varsa iki kanala da
  // aynı 6 ms yarım kosinüsü uygula. Uzunluk, faz ve iç bölüm değişmez.
  if(fark<=32768*10**(-35/20))return false;
  for(let i=0;i<r;i++){
    const w=.5-.5*Math.cos(Math.PI*i/r);
    for(let c=0;c<adim;c+=2) {
      for(const p of [ilk+i*adim+c,son-(i+1)*adim+c])
        b.writeInt16LE(Math.round(w*b.readInt16LE(p)),p);
    }
  }
  return true;
}

const sha=b=>createHash('sha256').update(b).digest('hex');
export function donguleriHazirla(kok,beklenen) {
  let sayi=0;
  const liste=beklenen.filter(donguMu);
  for(const k of liste) {
    const yol=join(kok,k.cikti), b=readFileSync(yol);
    assert.equal(sha(b),k.sha256,k.cikti);
    if(!yumusat(b))continue;
    const gecici=yol+'.yaziliyor';
    writeFileSync(gecici,b);
    assert.equal(sha(readFileSync(gecici)),sha(b),k.cikti);
    renameSync(gecici,yol);
    sayi++;
  }
  console.log('Unity döngü geçişleri • '+sayi+' yumuşatıldı, '+liste.length+' kayıt incelendi');
}
