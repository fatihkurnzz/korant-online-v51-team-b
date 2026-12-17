// Özetli dizinlerde önce tüm paketi doğrula. Buffer.subarray negatif
// konumları sondan sayar, sınırı aşan parçayı ise sessizce kısaltır.
import { createHash } from 'node:crypto';
const sha = b => createHash('sha256').update(b).digest('hex');

export function paketDogrula(yol, veri, beklenen, kayitlar) {
  const p24 = /(?:^|\/)img\/ik\/p24-[^/]+\.bin$/.test(yol);
  const uzunluk = p24 ? 10 : 64;
  if (typeof beklenen !== 'string' || beklenen.length !== uzunluk ||
      !/^[0-9a-f]+$/.test(beklenen) || !sha(veri).startsWith(beklenen))
    throw Error(yol+' paket SHA256 uyuşmuyor');

  let son=0;
  const adlar=new Set();
  for (const {anahtar,ofs,len,hash} of [...kayitlar].sort((a,b)=>a.ofs-b.ofs)) {
    const ad=yol+' / '+anahtar;
    if (!anahtar || adlar.has(anahtar)) throw Error(ad+' geçersiz veya yinelenen anahtar');
    adlar.add(anahtar);
    if (!Number.isSafeInteger(ofs) || !Number.isSafeInteger(len) ||
        ofs!==son || len<=0 || len>veri.length-ofs)
      throw Error(ad+' geçersiz ofset veya uzunluk '+ofs+'+'+len);
    son=ofs+len;
    if ((hash!=null || yol.endsWith('/r4/kit.bin')) && sha(veri.subarray(ofs,son))!==hash)
      throw Error(ad+' parça SHA256 uyuşmuyor');
  }
  if (son!==veri.length) throw Error(yol+' eksik paket dizini');
}
