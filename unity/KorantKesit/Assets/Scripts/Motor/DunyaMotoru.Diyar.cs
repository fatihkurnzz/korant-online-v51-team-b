namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string DiyarKaynagi = @"
import { ZONES,zoneStages,stageId,STAGES_PER_ZONE } from './zones.js';
import { STAGE_TIERS,starsOf,tierKey,CLIMB } from './pvp.js';
import { KESIF,kesifDone } from './kesif.js';
import { UNLOCK } from './content.js';
import { KULE } from './kule.js';
import { YEMIN } from './yemin.js';
import { DRINKS,hanOf } from './han.js';
import { COMPANIONS,ahirOf,feedCost,MAX_LV } from './ahir.js';
import { kbOffers,kbPeriod,kbEnds } from './karaborsa.js';
import { MQ,mqState,mqProg } from './anagorev.js';
import { DESTAN,chapterOpen,chapterDone,needsBattle } from './destan.js';
import { WEEKLY,MONTHLY,weeklyProgress,monthlyProgress,periodBonusReady,cal7Ready,cal28Ready,ACH,achHeld } from './meta.js';
function diyar(p,key,now,row,link,al,data) {
  const [k,a,b]=key.split(':'), tier=Number(a), z=Number(b);
  const savas=(ad,mode,level,arg={})=>{
    if(p.lvl<level) row(ad,'Sv. '+level);
    else row(ad,'Savaşa gir',{type:'battle.start',mode,...arg},'',ad+' · Savaşa girilsin mi?');
  };
  switch(k){
    case 'yol':
      link('Sefer','sefer');link('Keşif','kesif');link('Zindanlar','zindan');link('Meydan','arena');
      return 'Yolculuk';
    case 'sefer':
      for(const t of STAGE_TIERS) {
        if(CALC.tierOpen(p,t.id)) link(t.name,'bolge:'+t.id);
        else row(t.name+' · Önceki zorluğu tamamla','Kilitli');
      }
      return 'Sefer · Zorluk';
    case 'bolge':
      for(const x of ZONES){
        const acik=x.open && CALC.stageOpen(p,stageId(x.id,1),tier);
        const n=Object.keys(starsOf(p,tier)).filter(s=>s.startsWith(x.id+'-')).length;
        row(x.name+' · '+n+'/'+STAGES_PER_ZONE,acik?'Gir':'Kilitli',null,acik?'asama:'+tier+':'+x.id:'');
      }
      return STAGE_TIERS[tier].name+' · Bölgeler';
    case 'asama': {
      const zone=ZONES.find(x=>x.id===z);
      for(const d of zoneStages(z,tier)){
        const s=starsOf(p,tier)[d.id]||0, hak=d.kind==='boss'&&s&&p.daily.boss[tierKey(d.id,tier)];
        const acik=zone.open&&CALC.stageOpen(p,d.id,tier)&&!hak;
        row(d.n+'. '+d.name+' · '+d.energy+' enerji'+(s?' · '+s+' yıldız':''),hak?'Hak bitti':acik?'Savaş':'Kilitli',
          acik?{type:'battle.start',stage:d.id,tier}:null,'',d.title+' · '+d.energy+' enerji');
      }
      return zone.name+' · '+STAGE_TIERS[tier].name;
    }
    case 'kesif':
      if(!p.kesif) {
        for(const [dur,x] of Object.entries(KESIF.durs)){
          const ad=(x.ms<3600000?x.ms/60000+' dakika':x.ms/3600000+' saat')+(x.prem?' · Premium':'');
          row(ad,'Keşfe çık',{type:'kesif.start',dur},'',ad+' · Keşifteyken savaşa giremezsin.');
        }
      } else if(kesifDone(p,now)) row('Keşif tamamlandı','Ödülü al',{type:'kesif.claim',id:p.kesif.id});
      else {
        row('Kalan süre · '+Math.ceil((p.kesif.end-now)/60000)+' dakika','Yenile',null,'kesif');
        row('Keşfi sonlandır','Erken dön',{type:'kesif.cancel'},'','Erken dönüşte ödül alamazsın. Dönülsün mü?');
      }
      return 'Keşif';
    case 'zindan':
      if(p.lvl<UNLOCK.seal || !p.seals) row('Mühürlü Oda',p.lvl<UNLOCK.seal?'Sv. '+UNLOCK.seal:'Taş gerekli');
      else savas('Mühürlü Oda · 1 Mühür Taşı','seal',UNLOCK.seal);
      savas('Avcı Kuyusu','well',UNLOCK.well);
      savas('Derin Ocak · Kat '+(p.depth+1)+' · '+CLIMB.energy+' enerji','depth',UNLOCK.depth);
      savas('Gök Yarığı · Hafta sonu','rift',UNLOCK.rift);
      savas('Kül Kulesi · Kat '+((p.kule||0)+1)+' · '+KULE.energy+' enerji','kule',KULE.unlock);
      return 'Zindanlar';
    case 'monument':
      savas('Haftalık Taş Yemini','yemin',YEMIN.unlock);
      return 'Taş Yemini';
    case 'destan':
      for(const c of DESTAN) {
        const ad=c.roman+' · '+c.name;
        if(chapterOpen(p,c.id)) link(ad+(chapterDone(p,c.id)?' · Tamamlandı':''),'bolum:'+c.id);
        else row(ad,'Sv. '+c.lvl+' · Kilitli');
      }
      return 'Destan';
    case 'bolum': {
      const c=DESTAN.find(x=>x.id===tier);
      if(!chapterOpen(p,c.id)) throw Error('Kilitli bölüm');
      const tale=c.tale[p.faction];
      for(const line of tale.intro) row(line);
      if(chapterDone(p,c.id)) {for(const line of tale.outro) row(line);}
      else if(c.puzzle && !p.destan.pz[c.id]) link('İpuçlarını değerlendir','bilmece:'+c.id+':');
      else if(needsBattle(c)) savas(c.name,'destan',c.lvl,{ch:c.id});
      return c.name;
    }
    case 'bilmece': {
      const c=DESTAN.find(x=>x.id===tier),q=c.puzzle[b.length];
      if(!chapterOpen(p,c.id)) throw Error('Kilitli bölüm');
      row(q.q);
      q.opts.forEach((text,i)=>{
        const picks=b+i;
        if(picks.length<c.puzzle.length) link(text,'bilmece:'+c.id+':'+picks);
        else row(text,'Seç',{type:'destan.solve',id:c.id,picks:[...picks].map(Number)});
      });
      return c.name+' · '+(b.length+1)+' / '+c.puzzle.length;
    }
    case 'han': {
      const h=hanOf(p,now);
      for(const [id,x] of Object.entries(DRINKS)){
        const u=x.effect&&h.buff?' · '+DRINKS[h.buff.id].name+' etkisi silinecek.':'';
        al(x.name,x.cost,{type:'han.drink',id,confirm:!!u},' · '+x.desc+u);
      }
      return 'Han';
    }
    case 'ahir': {
      const h=ahirOf(p,now);
      for(const [id,x] of Object.entries(COMPANIONS)){
        if(x.faction!==p.faction) continue;
        const c=h.own[id];
        if(p.lvl<x.lvReq) row(x.name,'Sv. '+x.lvReq);
        else if(!c) {
          for(const [pay,n] of Object.entries(x.cost)){
            const ad=x.name+' · '+n+(pay==='akce'?' Akçe':' Yakut');
            row(ad,'Aç',{type:'ahir.unlock',id,pay},'',ad);
          }
        } else {
          row(x.name+' · Sv. '+c.lv,h.active===id?'Çıkar':'Kuşan',{type:'ahir.equip',id});
          if(c.lv<MAX_LV) al(x.name+' · Yem',feedCost(c.lv),{type:'ahir.feed',id});
        }
      }
      return 'Ahır';
    }
    case 'karaborsa':
      for(const x of kbOffers(p,now)){
        const ad=(x.name||itemBase(x.give.b).name)+' · '+x.price+' Yakut';
        if(p.kb?.per===kbPeriod(now)&&p.kb.got.includes(x.i)) row(ad,'Alındı');
        else row(ad,'Satın al',{type:'karaborsa.buy',i:x.i},'',ad,kbEnds(now));
      }
      return 'Karaborsa · '+p.yakut+' Yakut';
    case 'gunluk':
      link('Ana görevler','ana');link('Günlük görevler','quests');link('Haftalık görevler','weekly');
      link('Aylık görevler','monthly');link('Giriş takvimi','takvim');link('Başarımlar ve unvanlar','unvan');link('Topluluk','sosyal');
      return 'Görev Defteri';
    case 'ana':
      for(const n of MQ){
        const st=mqState(p,n);
        if(st==='locked'||st==='done') continue;
        row(n.ad+' · '+n.acik+' · '+mqProg(p,n)+'/'+n.need,st==='ready'?'Al':'Sürüyor',st==='ready'?{type:'mq.claim',id:n.id}:null);
      }
      return 'Ana görevler';
    case 'weekly':case 'monthly':{
      const w=k==='weekly';
      for(const q of w?WEEKLY:MONTHLY){
        const n=(w?weeklyProgress:monthlyProgress)(p,q),done=p[k]?.done?.[q.id];
        row(q.name+' · '+n+'/'+q.need,done?'Alındı':n>=q.need?'Al':'Sürüyor',!done&&n>=q.need?{type:k+'.claim',id:q.id}:null);
      }
      if(periodBonusReady(p,k)&&!p[k]?.done?.all) row('Dönem ödülü','Al',{type:k+'.bonus'});
      return w?'Haftalık görevler':'Aylık görevler';
    }
    case 'takvim':
      for(const [id,ad,ok] of [['n7','İlk 7 gün',cal7Ready],['m28','28 günlük takvim',cal28Ready]]){
        const varMi=ok(p,now);
        row(ad,varMi?'Al':'Alındı',varMi?{type:'cal.claim',k:id}:null);
      }
      return 'Giriş takvimi';
    case 'unvan':
      for(const x of ACH){
        const n=achHeld(p,x.id),aktif=x.id===p.ach?.title;
        row(x.title+' · '+n,n?aktif?'Kaldır':'Seç':'Kilitli',n?{type:'title.set',id:aktif?null:x.id}:null);
      }
      return 'Başarımlar ve unvanlar';
    default: return topluluk(p,key,now,row,link,data);
  }
}
";
    }
}
