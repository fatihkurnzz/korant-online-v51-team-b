// Sesleri çalışma anında aramaya gerek kalmadan gerçek web anahtarlarıyla eşleştir.
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync,copyFileSync,readdirSync} from 'node:fs';
import {basename,join} from 'node:path';
import {donguleriHazirla} from './ses_dongu.mjs';
import {createHash} from 'node:crypto';

export async function sesleriDogrula({kok,ffmpeg,calistir,beklenen,esleme,ezgi,duzelt,replik,lisans}) {
  const dizin=join(kok,'ses');
  const yollar=new Set(beklenen.map(k=>k.anahtar));
  assert.ok(yollar.size>0);
  assert.equal(yollar.size,beklenen.length);
  const dosyalar=readdirSync(dizin,{recursive:true}).filter(x=>/\.(mp3|wav)$/i.test(x)).map(x=>'ses/'+x.replaceAll('\\','/'));
  assert.deepEqual(dosyalar.sort(),beklenen.map(k=>k.cikti).sort(),'Eksik veya artık ses dosyası');
  let fark=0;
  for(const k of beklenen) {
    const yol=join(kok,k.cikti);
    const b=readFileSync(yol);
    if(createHash('sha256').update(b).digest('hex')!==k.sha256) {
      // FFmpeg sürümleri farklı çıktı üretebilir. Yalnızca sınanan tabanla aynıysa geçer.
      console.error('Ses özeti değişti',k.cikti);
      fark++;
    }
    const {out:pcm}=await calistir(ffmpeg,['-v','error','-xerror','-i',yol,'-vn','-ac','1','-ar','16000','-f','s16le','pipe:1']);
    assert.ok(pcm.length>0 && pcm.length%2===0,k.cikti);
    if(k.sure_sn!=null) assert.ok(Math.abs(pcm.length/32000-k.sure_sn)<.002,'Süre '+k.cikti);
    let tepe=0;
    for(let i=0;i<pcm.length;i+=2) tepe=Math.max(tepe,Math.abs(pcm.readInt16LE(i)));
    assert.ok(tepe>0,'Sessiz kayıt '+k.cikti);
  }
  console.log('Ses çıktısı SHA-256 eşleşmesi '+(beklenen.length-fark)+'/'+beklenen.length);
  assert.equal(fark,0,'Ses çıktısını kaynak ve araç sürümüyle karşılaştırın.');
  const olaylar=[],adlar=new Set();
  function ekle(ad,yol,kazanc=1,metin='') {
    assert.ok(yollar.has(yol),yol);
    assert.ok(!adlar.has(ad),ad);
    assert.ok(Number.isFinite(kazanc) && kazanc>0,ad);
    adlar.add(ad);
    olaylar.push({ad,yol,kazanc,metin});
  }
  for(const [ad,id] of Object.entries(esleme)) ekle(ad,'ses/sfx/'+id,duzelt[ad]??1);
  for(const [ad,id] of Object.entries(ezgi)) ekle(ad,'ses/v51/muzik/'+id,.8);
  for(const [ad,metin] of Object.entries(replik)) {
    const halk=ad.split('_')[1];
    assert.ok(metin.trim().length>0,ad);
    ekle(ad,'ses/npc/'+halk+'/'+ad,1,metin);
  }
  const eslenen=new Set(olaylar.map(o=>o.yol));
  for(const k of beklenen) {
    if(eslenen.has(k.anahtar)) continue;
    // Dört zemin sesi web'de tetiklenmiyor, ayrı anahtarlarıyla hazır tut.
    if(k.tur==='sfx-klip') assert.ok(basename(k.anahtar).startsWith('sfx_ayak_'),k.anahtar);
    assert.notEqual(k.tur,'npc-klip',k.anahtar);
    ekle(basename(k.anahtar),k.anahtar);
  }
  donguleriHazirla(kok,beklenen);
  copyFileSync(lisans,join(dizin,basename(lisans)));
  writeFileSync(join(dizin,'olaylar.json'),JSON.stringify({olaylar},null,2)+'\n');
  console.log(olaylar.length+' ses anahtarı, '+Object.keys(replik).length+' Türkçe replik, '+yollar.size+' çözülebilen ses.');
}
