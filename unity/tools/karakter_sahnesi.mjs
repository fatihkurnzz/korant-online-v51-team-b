// Oyun paketlerinden karakter sahnesi için gereken küçük alt kümeyi kayıpsız açar.
import {tmpdir} from 'node:os';
import {mkdtempSync,rmSync,readFileSync, mkdirSync, writeFileSync, renameSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {paketDogrula} from './paket_dogrula.mjs';
import {gorunusKatmanlari} from './gorunus_katmanlari.mjs';
import {MOBS,ZONES,zoneStages} from '../../oyun-son/shared/zones.js';
import {STAGE_TIERS} from '../../oyun-son/shared/pvp.js';
import {allBases,starterBases} from '../../oyun-son/shared/items.js';
const kok = fileURLToPath(new URL('../../', import.meta.url));
const oyun = resolve(kok, 'oyun-son');
const hedef = resolve(kok, 'unity/KorantKesit/Assets/_Korant/Karakter');
const kontrol = process.argv.includes('--denetle');
const hash = b => createHash('sha256').update(b).digest('hex');
const oku = f => readFileSync(resolve(oyun,f));
function veri(dosya,ad) {
  const satir = oku('js/'+dosya+'-dizin.js').toString().split('export const '+ad+' = ')[1];
  return JSON.parse(satir.split(';')[0]);
}
const kit = veri('kit','KIT');
const vahran = JSON.parse(oku('js/rev04.js').toString().split('const vahran = ')[1].split(';')[0]);
const r4 = veri('rev04','R4').p, esyalar=r4.esya;
const paketler = [veri('astra','ASTRA'),esyalar,r4.kahraman,veri('sunum','SUNUM').form,r4.simge,vahran,
  r4.yaratik1,r4.yaratik2,r4.yaratik3,r4.yaratik4,
  {u:'img/r4/kit.bin',h:kit.h,v:kit.parts.map(([k,...d])=>['kit:'+k,...d])}];
const dosyalar = new Map();
const astraAnahtarlari = new Set(paketler[0].v.map(([k]) => k));
for (const p of paketler) {
  const yol = p.u.split('?')[0];
  if (!/^img\/r4\/[a-z0-9_-]+\.bin$/.test(yol)) throw Error(yol);
  const veri = oku(yol);
  paketDogrula(yol,veri,p.h,p.v.map(([anahtar,ofs,len,hash])=>({anahtar,ofs,len,hash})));
  for (const [k,a,n] of p.v) {
    if (p !== paketler[0] && astraAnahtarlari.has(k)) continue; // rev04.js ile aynı öncelik
    const b = veri.subarray(a,a+n);
    if (dosyalar.has(k)) throw Error(k);
    dosyalar.set(k,b);
  }
}
const liste = [];
const manifest = resolve(hedef,'liste.json');
const eski = new Map();
if (!kontrol && existsSync(manifest) && !process.argv.includes('--yeniden')) {
  try {
    for(const parca of JSON.parse(readFileSync(manifest,'utf8'))) eski.set(parca.ad,parca);
  } catch { eski.clear(); }
}
// item-icons.js ile aynı öncelik. Yalnız tam eşleşme, varyantı tabanla değiştirme.
const adlar=new Set();
for(const [k] of esyalar.v) {
  const ad=k.slice(5).replaceAll(':','_');
  if(!k.startsWith('esya:') || !/^[a-z0-9_]+$/i.test(ad) || adlar.has(ad.toLowerCase())) throw Error(k);
  adlar.add(ad.toLowerCase());
  const nb='kit:nb3_'+ad;
  yaz('Resources/KorantEsya/'+ad,dosyalar.has(nb)?nb:k);
}
for(const [k] of kit.parts) {
  if(!/^nb3_[awj]_/.test(k)) continue;
  const ad=k.slice(4);
  if(!/^[a-z0-9_]+$/i.test(ad)) throw Error(k);
  if(!adlar.has(ad.toLowerCase())) yaz('Resources/KorantEsya/'+ad,'kit:'+k);
}
// W046 Meşe Asa, s:asa Kahraman Asası ile aynı kimlik değildir.
const korunan=[
  ['w:staff:0','W046','3726f125a51a4c20476b339372998b69c81804771828c69b03425ac463ff7981'],
  ['u:kurtcekici','W041','38157e5d15f67d2403b997f25c90677a9f2f75077cf7caa824d145d1e1b04f1f'],
  ['u:bozkurtcekici','W042','144610c6b5a911a4948d43fee5e9d029110434ceefd11e109f6e21f6106630fe']
];
const kaynaklar=oku('js/esya2.js').toString().split(/\r?\n/);
for(const [id,kod,sha] of korunan) {
  const satir=kaynaklar.filter(x=>x.startsWith('"'+id+'":'));
  if(satir.length!==1) throw Error(kod+' '+id);
  const b=Buffer.from(satir[0].split('"')[3],'base64');
  if(hash(b)!==sha) throw Error(kod+' SHA256');
  const k='korunan:'+kod+':'+id;
  dosyalar.set(k,b);
  yaz('Resources/KorantEsya/'+id.replaceAll(':','_'),k);
}
const tabanlar=[...allBases(),...starterBases()];
const yollar=new Set(liste.map(x=>x.ad.toLowerCase()));
const rev=liste.filter(x=>x.k.startsWith('esya:')).length;
const nb=liste.filter(x=>x.k.startsWith('kit:nb3_')).length;
if(rev!==683 || nb!==16 || yollar.size!==702 || liste.length!==702 || new Set(tabanlar).size!==702)
  throw Error('T54 simge kapsamı '+rev+' REV04, '+nb+' NB3, '+yollar.size+' yol');
for(const id of tabanlar)
  if(!yollar.has('resources/korantesya/'+id.replaceAll(':','_').toLowerCase())) throw Error('Eksik simge '+id);
console.log('T54 · 683 REV04 + 16 NB3 + W041, W042, W046 doğrulandı');
for (const [ad,k] of Object.entries({sefer:'ui-icon-sefer',kesif:'bildirim-kesif-ikon',zindan:'simge-zindan',arena:'icon_arena_meydan'}))
  yaz('yol_'+ad,'ui:'+k+'_256');
// Aynı rakibin bütün zorlukları tek resmi kullanır. Kaynakta ASTRA önceliğini koru.
const rakipler=new Set();
for(const t of STAGE_TIERS) for(const z of ZONES) if(z.open)
  for(const d of zoneStages(z.id,t.id)) rakipler.add(d.gate||d.mob);
// Ansiklopedi ve sefer aynı yaratık için aynı kaynağa başvurur.
for(const id of rakipler) if(!Object.hasOwn(MOBS,id)) throw Error('Sefer rakibi bulunamadı '+id);
const portreler=Object.keys(MOBS).sort();
for(const id of portreler) {
  if(!/^[a-z0-9_]+$/.test(id)) throw Error('Sefer kimliği '+id);
  yaz('Resources/KorantSefer/'+id,'yaratik:'+id);
}
for(const [h,ad] of [['sancak','elentha'],['ocak','kragmir']])
  yaz('Resources/KorantSefer/anit_'+h,'ui:prop_banner_'+ad+'_512');
for(const ad of ['vs_amblem','vs_bg_ally','vs_bg_enemy']) {
  const yol='img/p27/'+ad+'.webp';
  dosyalar.set(yol,oku(yol));
  yaz(ad,yol);
}
function seferSimgeleri(p,sha,adlar) {
  const yol=p.u.split('?')[0];
  if(!/^img\/p35\/v(13-ek|15-ortak)\.bin$/.test(yol)) throw Error(yol);
  const b=oku(yol);
  paketDogrula(yol,b,sha,p.v.map(([anahtar,ofs,len])=>({anahtar,ofs,len})));
  for(const [ad,k] of Object.entries(adlar)) {
    const [,a,n]=p.v.find(([id])=>id===k) || [];
    if(!n) throw Error('Eksik simge '+k);
    dosyalar.set(k,b.subarray(a,a+n));
    yaz('Resources/KorantSefer/'+ad,k);
  }
}
seferSimgeleri(veri('p35-v15','V15').ortak,'3a770f2ab2b89f39504d39817ca2b0931ca02cca81fbed44cf7dc691b72d11bf',{
  stone0:'ikon-kaba-bilegi-tasi',stone1:'ikon-ince-bilegi-tasi',stone2:'ikon-usta-bilegi-tasi'});
seferSimgeleri(veri('p35-v13','V13').ek,'12d37df170a79c91644f75587ec601cc7658c5debd0843bd8e2aed9c4f01152a',{seal:'tas-yemini-muhur'});
yaz('Resources/KorantSefer/gear','kit:odul_sandigi_acik_v12');
console.log('T21 · '+portreler.length+' yaratık portresi');
console.log('T25 · '+rakipler.size+' sefer rakibi, VS amblemi, iki sancak, iki zemin ve beş ganimet simgesi');
// Node 24'te eşzamanlı stdin soketi FFmpeg'in EOF beklemesine yol açabiliyor.
function donustur(b) {
  const gecici=mkdtempSync(resolve(tmpdir(),'korant-resim-'));
  try {
    const girdi=resolve(gecici,b.readUInt32BE(0)===0x89504e47?'kaynak.png':'kaynak.webp');
    writeFileSync(girdi,b);
    return execFileSync(process.env.FFMPEG || 'ffmpeg',
      ['-nostdin','-v','error','-i',girdi,'-frames:v','1','-pix_fmt','rgba','-c:v','png','-f','image2pipe','pipe:1'],
      {stdio:['ignore','pipe','pipe'],timeout:30000,maxBuffer:64*1024*1024});
  } finally { rmSync(gecici,{recursive:true,force:true}); }
}
function yaz(ad,k) {
  const b = dosyalar.get(k);
  if (!b) throw Error('Eksik '+k);
  const f = resolve(hedef,ad+'.png');
  const once=eski.get(ad);
  const kaynak=hash(b);
  if(once?.k===k && once.kaynak===kaynak && existsSync(f) && hash(readFileSync(f))===once.png) {
    liste.push(once);
    return;
  }
  const png = kontrol ? readFileSync(f) : donustur(b);
  if (png.readUInt32BE(0)!==0x89504e47) throw Error(ad);
  if (!kontrol) {
    mkdirSync(dirname(f),{recursive:true});
    if (!existsSync(f) || hash(readFileSync(f))!==hash(png)) {
      writeFileSync(f+'.tmp',png);
      renameSync(f+'.tmp',f);
    }
  }
  liste.push({ad,k,kaynak,png:hash(png),en:png.readUInt32BE(16),boy:png.readUInt32BE(20)});
}
for (const [h,ad,kod] of [['sancak','elentha','E'],['ocak','kragmir','K']]) {
  const yol = 'sahneler/'+(h==='ocak'?'k04':'k03')+'.webp';
  dosyalar.set(yol,oku(yol));
  yaz(h+'_sehir',yol);
  for(const bolum of ['karakter_karti','sehir_basligi','kaynak_grubu','sohbet_cercevesi',
    'alt_kisayol_bari','savas_butonu','savas_butonu_hover','savas_butonu_pressed'])
    yaz(h+'_'+bolum,'kit:'+ad+'_'+bolum);
  yaz(h+'_cerceve','kit:'+ad+'_ana_cerceve_v13_9slice');
  yaz(h+'_kemer','kit:'+ad+'_baslik_kemer_v13_9slice');
  yaz(h+'_oba','kit:map_'+ad+'_klan_obasi');
  yaz(h+'_kral','npc:'+(h==='ocak'?'volgar':'edran'));
  yaz(h+'_koru','sahne:koru-'+h);
  yaz(h+'_secim','sahne:secim-'+ad);
  yaz(h+'_kur', 'form:'+kod+'01');
  yaz(h+'_dugme','kit:'+ad+'_buton_birincil_v9_9slice');
  yaz(h+'_satir','kit:'+ad+'_liste_satiri_v10_9slice');
  for(const c of ['warrior','rogue','mage','priest']) for(const g of ['m','f'])
    yaz(h+'_'+c+'_'+g,'kahraman:'+h+'.'+c+'.'+g);
}
const simgeler='img/diyar-simgeleri.webp';
dosyalar.set(simgeler,oku(simgeler));
yaz('diyar_simgeleri',simgeler);
if(liste.at(-1).en!==624 || liste.at(-1).boy!==328) throw Error('Başkent simge hücreleri değişti');
console.log('T37 · 12 HUD parçası, 4 savaş durumu ve 24 simge hücresi');
// CSS sırası üst, sağ, alt, sol. Unity sırası sol, alt, sağ, üst.
// UV oranları, içe aktarıcı dokuyu küçültse de aynı sınırları korur.
const stil=oku('css/astra.css').toString();
function dilim(h,ad) {
  const secici=h==='ocak'?'html.r4-astra[data-faction=ocak]':'html.r4-astra';
  const kod=ad==='cerceve'?'rim':'arch';
  const blok=stil.split(secici+' {').slice(1).map(x=>x.split('}')[0])
    .filter(x=>x.includes('--'+kod+'-cut:'));
  if(blok.length!==1) throw Error(secici+' '+kod+' kesim kuralı değişti');
  const n=blok[0].split('--'+kod+'-cut:')[1].split(';')[0].trim().split(/\s+/).map(Number);
  const [ust,sag=ust,alt=ust,sol=sag]=n;
  const {en,boy}=liste.find(x=>x.ad===h+'_'+ad);
  if(n.length>4 || !n.every(v=>Number.isInteger(v) && v>0) || sol+sag>=en || alt+ust>=boy)
    throw Error(h+' '+ad+' kesim sınırları geçersiz');
  return {x:sol/en,y:alt/boy,z:sag/en,w:ust/boy};
}
const pencere=['cerceve','kemer'].flatMap(ad=>['sancak','ocak'].map(h=>[h,ad]));
const parcalar=pencere.map(([h,ad])=>h+'_'+ad);
const kenarlar=pencere.map(([h,ad])=>dilim(h,ad));
const dilimYolu=resolve(hedef,'dilimler.json');
const dilimJson=JSON.stringify({parcalar,kenarlar},null,2)+'\n';
if(kontrol && readFileSync(dilimYolu,'utf8')!==dilimJson) throw Error('Çerçeve kesimleri değişti');
if(!kontrol) writeFileSync(dilimYolu,dilimJson);
for(const [i,f] of ['01-kor.png','02-ay.png','03-can.png','04-sur.png','05-yildiz.png','06-yuva.png','07-tabla.png','08-mahzen.webp'].entries()){
  const k='img/muhur/'+f; dosyalar.set(k,oku(k)); yaz(i===7?'mahzen':'tas'+i,k);
}
yaz('pazar','kit:map_yemin_pazari');
// KOR-SAH-049. Dört dokunma merkezinin dayandığı kaynak boyutu değişirse ayrıca denetle.
const harita='sahneler/diyar_haritasi.webp';
dosyalar.set(harita,oku(harita));
yaz('diyar_haritasi',harita);
const haritaKaydi=liste.at(-1);
if(haritaKaydi.en!==2336 || haritaKaydi.boy!==1752) throw Error('Vahran haritasının işaret konumlarını denetle.');
yaz('yashka','vahran:yashka');
yaz('izci','vahran:izci');
yaz('diyalog','kit:diyalog_paneli_v10_9slice');
// Yalnızca metin dizilerini oku. Arayüz modülünü Node içinde çalıştırma.
const hub=oku('js/ui-hub.js').toString();
const krallar=hub.split('export const KINGS = {')[1].split('};')[0];
function sozler(h) {
  const alan=krallar.split(h+': {')[1].split('lines: [')[1].split(']')[0];
  const sonuc=Array.from(alan.matchAll(/'([^']*)'/g),m=>m[1]);
  if (!sonuc.length || sonuc.map(s=>"'"+s+"'").join(', ')!==alan) throw Error('Kral metni: '+h);
  return sonuc;
}
const metin=JSON.stringify({edran:sozler('sancak'),volgar:sozler('ocak')},null,2)+'\n';
const kralYolu=resolve(hedef,'krallar.json');
if (kontrol && readFileSync(kralYolu,'utf8')!==metin) throw Error('Kral metinleri değişti');
if (!kontrol) writeFileSync(kralYolu,metin);
gorunusKatmanlari({hedef,oku,yaz,liste,kontrol});
const json = JSON.stringify(liste,null,2)+'\n';
if (kontrol && readFileSync(manifest,'utf8')!==json) throw Error('Karakter sahnesi değişti');
if (!kontrol) writeFileSync(manifest,json);
console.log(liste.length+' karakter sahnesi girdisi '+(kontrol?'doğrulandı':'hazır'));
