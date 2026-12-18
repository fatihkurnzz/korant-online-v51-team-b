namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string ZindanKaynagi = @"
import { adsizName,isBossFloor,kuleRewards,kuleCcRes } from './kule.js';
import { weekDay } from './content.js';
import { REWARD_GRADE } from './drops.js';
import { allBosses,zoneNormals,zoneForLevel } from './zones.js';

function zindanOdulu(d) {
  if(d.t==='gear') return GRADES[d.g??REWARD_GRADE].name+' eşya';
  if(d.t==='shard' && SHARDS[d.k]) return SHARDS[d.k]+' ×'+d.n;
  return odulSatirlari({loot:[d]})[0];
}

// Girişte ve hatırlatmada aynı cumartesi 00.00 TSİ sınırını kullan.
function yarikAcilisi(now) {
  const n=weekDay(now);
  return n>=5?nextWeekAt(now)+5*86400000:nextDayAt(now)+(4-n)*86400000;
}

function muhurPanosu(p,key,now,row,link) {
  const m=modNow(now),hafta=nextWeekAt(now),adet=p.seals||0;
  if(key==='sealKurallar') {
    row('Bir giriş 1 Mühür Taşı harcar. Günlük sınır yoktur.');
    row('Enerji ve sefer hakkı harcanmaz. Çantada yer gerekir.');
    row('7×7 tahtada yan yana veya alt alta iki taşı değiştir.');
    row('Aynı renkten en az üç taşı bir sıraya diz.');
    row('Dörtlü tüm çizgiyi, beşli aynı renkteki tüm taşları siler.');
    row('Kırmızı saldırıyı güçlendirir. Yeşil can, mavi mana verir.');
    row('Altın kalkan verir. Mor beceri bekleme süresini kısaltır.');
    row('İpucu, oynanabilir iki taşı gösterir.');
    row('Zafer · '+zindanOdulu({t:'stone',g:1,n:1})+' · Boss izi düşmez.');
    row('Haftanın düzeni · '+m.name);
    for(const s of [...modLines(m),...modBonusLines(m)]) row(s);
    return {baslik:'Mühürlü Oda · Kurallar',yenile:hafta,sayac:'Yeni düzen'};
  }
  // Adayları listelemek seçim zarını tüketmez. Bossu savaş başlangıcında ortak motor seçer.
  const havuz=allBosses().filter(id=>ZONES[MOBS[id].zone-1].lv[0]<=p.lvl && !MOBS[id].event);
  if(key==='sealBoss') {
    row('Bir boss ve iki muhafızla karşılaşırsın.');
    row('Portre örnektir. Boss girişte rastgele seçilir.');
    for(const id of havuz) row(MOBS[id].name+' · '+ZONES[MOBS[id].zone-1].name);
    return {baslik:'Olası bosslar · '+havuz.length,yenile:0};
  }
  const kesif=kesifActive(p,now),nobet=nobetLocked(p,now);
  const engel=p.lvl<UNLOCK.seal?'Sv. '+UNLOCK.seal:!adet?'Taş gerekli':p.battle?'Savaş sürüyor':
    bagFull(p)?'Çanta dolu':kesif?'Keşif sürüyor':nobet?'Nöbet sürüyor':'';
  let yenile=hafta,sayac='Yeni düzen';
  if(kesif && p.kesif.end<yenile) { yenile=p.kesif.end;sayac='Keşif'; }
  if(nobet) {
    const bitis=slotAt(p.nobet.br,p.nobet.start,now).end;
    if(bitis>now && bitis<yenile) { yenile=bitis;sayac='Nöbet'; }
  }
  const baslik='Mühürlü Oda',hak=adet+' Mühür Taşı';
  const uyari=baslik+' · '+hak+'\n1 Mühür Taşı harcanacak. Mühür kırılsın mı?';
  row(baslik,engel||'Mührü kır',engel?null:{type:'battle.start',mode:'seal'},'',engel?'':uyari,yenile);
  link('Karakter','karakter');
  row('Kurallar','Kurallar',null,'sealKurallar');
  row('Olası bosslar','Olası bosslar',null,'sealBoss');
  return {baslik,yenile,sayac,vs:{kimlik:havuz[0],rakip:'Rastgele boss',bilgi:'2 muhafız',
    hak,ek:'Giriş 1 taş · Günlük sınır yok',kalan:adet,ganimet:[],dalgalar:[],
    odul:'Eşsiz şansı '+RULES.seal.unique+' kat · Düzen · '+m.name}};
}

function zindanPanosu(p,key,now,row,link) {
  if(key==='seal'||key==='sealKurallar'||key==='sealBoss') return muhurPanosu(p,key,now,row,link);
  const kat=(p.kule||0)+1,boss=isBossFloor(kat),yarik=key==='rift',r=RULES.rift;
  const gun=nextDayAt(now),hafta=nextWeekAt(now);
  if(key==='kuleOdul') {
    row(kat+'. kat · İlk geçiş ödülleri');
    for(const d of kuleRewards(kat)) row(zindanOdulu(d));
    row('Yaratıklardan düşen ganimet ayrıca eklenir.');
    if(bagFull(p)) link('Çantada yer aç.','canta');
    return {baslik:'Kül Kulesi · Ödüller',yenile:0};
  }
  if(key==='kuleKurallar') {
    const siradaki=Math.ceil(kat/KULE.bossEvery)*KULE.bossEvery;
    row('Geçtiğin katlar kalıcıdır. Kat ödülünü bir kez alırsın.');
    row(siradaki+'. katta '+adsizName(siradaki)+' bekliyor.');
    row('Her katta can artışı %'+Math.round(100*KULE.hpStep)+' · '+kat+'. katta denetim direnci %'+String(Math.round(10000*kuleCcRes(kat))/100).replace('.',','));
    row('Denetim direnci sersemletme ve dondurma şansını azaltır.');
    row('Her deneme '+KULE.energy+' enerji ve bir sefer hakkı harcar.');
    row('Günlük hak Sefer ve Yeraltı Ocağı ile ortaktır.');
    return {baslik:'Kül Kulesi · Kurallar',yenile:0};
  }
  if(key==='riftKurallar') {
    const m=modNow(now);
    row('Cumartesi ve pazar · Günde '+r.daily+' giriş · 00.00 TSİ');
    row('Girişte bir hak kullanırsın. Enerji harcanmaz.');
    row('Zaferde '+r.shards.join('–')+' parça. Yenilgide ulaştığın dalgaya göre parça kazanırsın.');
    row('Haftanın düzeni · '+m.name);
    for(const s of [...modLines(m),...modBonusLines(m)]) row(s);
    for(const [k,ad] of Object.entries(SHARDS)) row(ad+' · '+(p.shards?.[k]||0));
    link('Aynı türden '+WHEEL.cost+' parça ile çevir.','wheel');
    return {baslik:'Gök Yarığı',yenile:hafta,sayac:'Yeni düzen'};
  }
  const baslik=yarik?'Gök Yarığı':'Kül Kulesi · '+kat+'. kat';
  const acik=!yarik||weekDay(now)>=5;
  const kalan=Math.max(0,yarik?r.daily-used(p,'rift'):ENERGY.dailyBattleCap-farmRuns(p));
  const kesif=kesifActive(p,now),nobet=nobetLocked(p,now);
  const sv=yarik?UNLOCK.rift:KULE.unlock;
  const engel=p.lvl<sv?'Sv. '+sv+' gerekli':!acik?'Hafta sonu':p.battle?'Savaş sürüyor':
    kesif?'Keşif sürüyor':nobet?'Nöbet sürüyor':!kalan?'Hak bitti':
    !yarik&&bagFull(p)?'Çanta dolu':!yarik&&p.energy<KULE.energy?'Enerji eksik':'';
  let yenile=acik?gun:yarikAcilisi(now);
  let sayac=!acik?'Açılış':yarik&&gun===hafta?'Kapanış':'Yeni gün';
  function sinir(t,ad) { if(t>now && t<yenile) { yenile=t;sayac=ad; } }
  if(acik && kesif) sinir(p.kesif.end,'Keşif');
  if(acik && nobet) sinir(slotAt(p.nobet.br,p.nobet.start,now).end,'Nöbet');
  if(!yarik && p.energy<KULE.energy) sinir(p.energyAt+(KULE.energy-p.energy)*ENERGY.regenMs,'Enerji');
  const hak=yarik?(acik?'Günlük hak '+kalan+'/'+r.daily:'Cumartesi ve pazar'):
    kalan+'/'+ENERGY.dailyBattleCap+' sefer hakkı';
  const ek=yarik?'Düzen · '+modNow(now).name:KULE.energy+' enerji · 2 dalga';
  const odul=yarik?'Temel zafer ödülü · '+r.shards.join('–')+' parça · Enerji harcanmaz':
    'İlk geçiş · '+kuleRewards(kat).map(d=>d.t==='stone'?STONES[d.g].name.replace(' Bileği Taşı',' taş')+' ×'+d.n:zindanOdulu(d)).join(' · ');
  const uyari=baslik+' · '+hak+'\n'+(yarik?'Bugünkü haklarından biri kullanılacak.':
    KULE.energy+' enerji ve bir sefer hakkı kullanılacak.')+'\nSavaşa girilsin mi?';
  row(baslik,engel||'Savaşa gir',engel?null:{type:'battle.start',mode:key},'',engel?'':uyari,yenile);
  link('Karakter','karakter');
  row('Kurallar','Kurallar',null,key+'Kurallar');
  if(yarik) row('Kader Çarkı','Kader Çarkı',null,'wheel');
  else row('Kat ödülleri','Ödüller',null,'kuleOdul');
  // Simgeler temsili. Gerçek dalgalar yalnız battle.start tarafından seçilir.
  const kimlik=yarik?zoneNormals(zoneForLevel(p.lvl))[0]:boss?'bozdag':'black_guard';
  const rakip=yarik?'Yarık yaratıkları':boss?adsizName(kat):'Küllerin Tarikatı';
  const bilgi=yarik?r.waves+' dalga':'Sv. '+KULE.unlock;
  return {baslik,yenile,sayac,vs:{kimlik,rakip,bilgi,hak,ek,odul,kalan,ganimet:[],dalgalar:[]}};
}

function zindanSonucu(p,d) {
  if(d.mode==='kule') {
    const ek=isBossFloor(d.floor)?' · '+adsizName(d.floor):'';
    return {puan:'Kül Kulesi · '+d.floor+'. kat'+ek,satirlar:odulSatirlari(d),
      ayrinti:d.win?'Geçilen kat kaydedildi · Sıradaki kat '+(p.kule+1):'Bu katı tekrar deneyebilirsin.'};
  }
  const sayilar=new Map(),satirlar=[];
  for(const x of d.loot||[]) {
    if(x.t==='shard' && SHARDS[x.k]) sayilar.set(x.k,(sayilar.get(x.k)||0)+x.n);
    else satirlar.push(zindanOdulu(x));
  }
  let adet=0;
  for(const [k,n] of sayilar) { adet+=n;satirlar.push(SHARDS[k]+' ×'+n); }
  return {puan:'Gök Yarığı · '+adet+' parça',satirlar,
    ayrinti:adet?'Parçalarını Kader Çarkı’nda kullanabilirsin.':'Bu savaşta parça kazanmadın.'};
}
";
    }
}
