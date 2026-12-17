// Oyun paketlerinden karakter sahnesi için gereken küçük alt kümeyi kayıpsız açar.
import {readFileSync, mkdirSync, writeFileSync, renameSync, existsSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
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
const paketler = [veri('astra','ASTRA'),veri('rev04','R4').p.kahraman,veri('sunum','SUNUM').form,veri('rev04','R4').p.simge,vahran,
  {u:'img/r4/kit.bin',h:kit.h,v:kit.parts.map(([k,...d])=>['kit:'+k,...d])}];
const dosyalar = new Map();
const astraAnahtarlari = new Set(paketler[0].v.map(([k]) => k));
for (const p of paketler) {
  const yol = p.u.split('?')[0];
  if (!/^img\/r4\/[a-z0-9_-]+\.bin$/.test(yol)) throw Error(yol);
  const veri = oku(yol);
  if (hash(veri)!==p.h) throw Error(yol+' SHA256');
  for (const [k,a,n,h] of p.v) {
    if (p !== paketler[0] && astraAnahtarlari.has(k)) continue; // rev04.js ile aynı öncelik
    const b = veri.subarray(a,a+n);
    if (b.length!==n || (h && h!==hash(b)) || dosyalar.has(k)) throw Error(k);
    dosyalar.set(k,b);
  }
}
const liste = [];
for (const [ad,k] of Object.entries({sefer:'ui-icon-sefer',kesif:'bildirim-kesif-ikon',zindan:'simge-zindan',arena:'icon_arena_meydan'}))
  yaz('yol_'+ad,'ui:'+k+'_256');
function yaz(ad,k) {
  const b = dosyalar.get(k);
  if (!b) throw Error('Eksik '+k);
  const f = resolve(hedef,ad+'.png');
  const png = kontrol ? readFileSync(f) : execFileSync(process.env.FFMPEG || 'ffmpeg',
    ['-v','error','-f',b.readUInt32BE(0)===0x89504e47?'png_pipe':'webp_pipe','-i','pipe:0','-frames:v','1','-pix_fmt','rgba','-c:v','png','-f','image2pipe','pipe:1'],
    {input:b,maxBuffer:64*1024*1024});
  if (png.readUInt32BE(0)!==0x89504e47) throw Error(ad);
  if (!kontrol) {
    mkdirSync(dirname(f),{recursive:true});
    if (!existsSync(f) || hash(readFileSync(f))!==hash(png)) {
      writeFileSync(f+'.tmp',png);
      renameSync(f+'.tmp',f);
    }
  }
  liste.push({ad,k,kaynak:hash(b),png:hash(png),en:png.readUInt32BE(16),boy:png.readUInt32BE(20)});
}
for (const [h,ad,kod] of [['sancak','elentha','E'],['ocak','kragmir','K']]) {
  const yol = 'sahneler/'+(h==='ocak'?'k04':'k03')+'.webp';
  dosyalar.set(yol,oku(yol));
  yaz(h+'_sehir',yol);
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
for(const [i,f] of ['01-kor.png','02-ay.png','03-can.png','04-sur.png','05-yildiz.png','06-yuva.png','07-tabla.png','08-mahzen.webp'].entries()){
  const k='img/muhur/'+f; dosyalar.set(k,oku(k)); yaz(i===7?'mahzen':'tas'+i,k);
}
yaz('pazar','kit:map_yemin_pazari');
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
const manifest = resolve(hedef,'liste.json');
const json = JSON.stringify(liste,null,2)+'\n';
if (kontrol && readFileSync(manifest,'utf8')!==json) throw Error('Karakter sahnesi değişti');
if (!kontrol) writeFileSync(manifest,json);
console.log(liste.length+' karakter sahnesi girdisi '+(kontrol?'doğrulandı':'hazır'));
