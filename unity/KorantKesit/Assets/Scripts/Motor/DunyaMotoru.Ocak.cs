namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string OcakKaynagi = @"
import { climbLevel,climbRewards } from './pvp.js';

function ocakOdulu(d) {
  if(d.t==='gear') return GRADES[d.g].name+' eşya';
  if(d.t==='shard' && SHARDS[d.k]) return SHARDS[d.k]+' ×'+d.n;
  return odulSatirlari({loot:[d]})[0];
}

function ocakPanosu(p,key,now,data,row,link) {
  const son=CLIMB.floors, gelecek=p.depth+1, onceki=p.depthPrev||0;
  const bilgi=f=>f+'. kat · Sv. '+climbLevel(f)+(f%CLIMB.bossEvery===0?' · Boss':'')+(f>CLIMB.deep?' · Kor':'');
  const durum=f=>f<=p.depth?'Geçildi':f===gelecek?'Sıradaki':'İleride';
  const sezon=seasonEndAt(now),hafta=nextWeekAt(now),gun=nextDayAt(now);
  const pano=(baslik,yenile=sezon,sayac='Sezon sonu')=>({baslik,yenile,sayac});
  if(key==='inisSonucu') {
    const r=data;
    if(!Number.isInteger(r.runs) || r.runs<1 || r.runs>CLIMB.sweepMax || r.floor!==r.from+r.wins ||
        r.wins<r.runs-1 || r.wins>r.runs || r.floor!==p.depth) throw Error('Seri iniş kaydı');
    if(!r.wins) row((r.from+1)+'. kat geçilemedi.');
    else if(r.wins===1) row(r.floor+'. kat geçildi.');
    else row((r.from+1)+'. kattan '+r.floor+'. kata inildi.');
    row('+'+r.akce+' Akçe · +'+r.xp+' XP'+(r.levels?' · +'+r.levels+' seviye':''));
    row(r.runs*CLIMB.energy+' enerji harcandı · '+p.energy+' kaldı');
    if(r.wins<r.runs) row((r.floor+1)+'. katta yenildin. Seri sona erdi.');
    else if(r.dailyCap) row('Günlük sefer hakkın bitti.');
    else if(r.bagFull) row('Çantan doldu.');
    else if(r.floor>=onceki) row('Önceki sezonun son katına ulaştın.');
    else if(r.runs<CLIMB.sweepMax) row('Sonraki kat için enerjin yetmedi.');
    for(const d of r.loot) row(ocakOdulu(d));
    return pano('Seri iniş · '+r.wins+'/'+r.runs+' zafer',0,'');
  }
  if(key==='ocakDuzen') {
    const m=modNow(now);
    row('Haftanın düzeni · '+m.name);
    for(const ad of [...modLines(m),...modBonusLines(m)]) row(ad);
    row('Her '+CLIMB.bossEvery+' katta bir kapı boss’u var. '+CLIMB.deep+'. kattan sonra düşmanlar güçlenir.');
    row('Seri iniş önceki sezonda ulaştığın kata kadar sürer. Bir kerede en çok '+CLIMB.sweepMax+' kat inersin.');
    row('Her deneme '+CLIMB.energy+' enerji ve bir sefer hakkı harcar. Seri inişte iksir kullanılmaz.');
    row('Sezon değişince başa dönersin. Kat ödüllerini yeniden alabilirsin.');
    return pano('Ocak kuralları',hafta,'Yeni düzen');
  }
  if(key==='ocakKatlar') {
    for(let i=1;i<=son;i+=10) {
      const bitis=Math.min(i+9,son);
      row(i+'–'+bitis+'. katlar',bitis<=p.depth?'Geçildi':gelecek>=i?'Sıradaki':'İncele',null,'ocakDizi:'+i);
    }
    return pano('Katlar · '+p.depth+'/'+son);
  }
  if(key.startsWith('ocakDizi:')||key.startsWith('ocakKat:')) {
    const [tur,no]=key.split(':'), f=Number(no);
    if(!Number.isInteger(f)||f<1||f>son||key!==tur+':'+f) throw Error('Kat numarası');
    if(tur==='ocakDizi') {
      if((f-1)%10) throw Error('Kat aralığı');
      for(let i=f;i<=Math.min(f+9,son);i++) row(bilgi(i),durum(i),null,'ocakKat:'+i);
      return pano('Kat seç');
    }
    row(durum(f)+' · '+bilgi(f));
    for(const d of climbRewards(f)) row(ocakOdulu(d));
    return pano('Kat ödülleri');
  }
  const kalan=Math.max(0,ENERGY.dailyBattleCap-farmRuns(p)),m=modNow(now);
  const kesif=kesifActive(p,now),nobet=nobetLocked(p,now);
  const engel=gelecek>son?'Tamamlandı':p.lvl<UNLOCK.depth?'Sv. '+UNLOCK.depth+' gerekli':
    p.battle?'Savaş sürüyor':kesif?'Keşif sürüyor':nobet?'Nöbet sürüyor':
    !kalan?'Günlük sınır':bagFull(p)?'Çanta dolu':p.energy<CLIMB.energy?'Enerji eksik':'';
  let yenile=gun,sayac=gun===sezon?'Sezon sonu':gun===hafta?'Yeni düzen':'Yeni gün';
  function bekle(t,ad) { if(t>now && t<yenile) { yenile=t;sayac=ad; } }
  if(kesif) bekle(p.kesif.end,'Keşif');
  if(nobet) bekle(slotAt(p.nobet.br,p.nobet.start,now).end,'Nöbet');
  if(p.energy<CLIMB.energy) bekle(p.energyAt+(CLIMB.energy-p.energy)*ENERGY.regenMs,'Enerji');
  const ad=gelecek>son?son+' kat tamamlandı':bilgi(gelecek)+' · '+CLIMB.energy+' enerji';
  row(ad,engel||'Savaşa gir',engel?null:{type:'battle.start',mode:'depth'},'',
    engel?'':ad+'\n2 dalga · '+m.name+'\nBu kata inilsin mi?',yenile);
  if(onceki>=gelecek && gelecek<=son) {
    const adet=Math.min(onceki-p.depth,CLIMB.sweepMax,son-p.depth);
    row('Önceki sezon · '+onceki+'. kat',engel||'Seri iniş',engel?null:{type:'depth.sweep',n:CLIMB.sweepMax},'',
        engel?'':'En çok '+adet+' kat · Her deneme '+CLIMB.energy+' enerji.\nYenilgide, çanta dolunca veya hak ya da enerji bitince durur.\nSeri iniş başlasın mı?',yenile);
  }
  if(bagFull(p)) link('Çantada yer aç.','canta');
  if(kesif) link('Keşfe dön.','kesif');
  if(gelecek<=son) link('Sıradaki katın ödülleri','ocakKat:'+gelecek);
  link('Katlar · '+p.depth+'/'+son+' · Rekor '+Math.max(p.depth,p.depthBest||0),'ocakKatlar');
  link('Düzen · '+m.name,'ocakDuzen');
  row('Günlük sefer hakkı · '+kalan+'/'+ENERGY.dailyBattleCap);
  return pano('Yeraltı Ocağı',yenile,sayac);
}
";
    }
}
