namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string MekanKaynagi = @"
import { DRINKS,hanOf } from './han.js';
import { COMPANIONS,ahirOf,feedCost,MAX_LV,FEED_XP,FEEDS_PER_DAY,statsAt,xpNeed as yoldasHedefi } from './ahir.js';
import { kbOffers,kbPeriod,kbEnds } from './karaborsa.js';
import { mainStats,isCoef } from './items.js';

function mekanMenusu(p,key,now,row) {
  const gun=nextDayAt(now);
  if(key==='han') {
    const h=hanOf(p,now), etkin=h.buff && DRINKS[h.buff.id];
    if(etkin) row(etkin.name+' · '+h.buff.left+' savaş kaldı\n'+etkin.desc,'Etkin');
    for(const [id,x] of Object.entries(DRINKS)){
      const ad=x.name+' · '+x.cost+' Akçe';
      if(x.effect){
        const sure=x.minutes+' dk veya '+x.battles+' PvE savaşı';
        const degisim=etkin?'\n'+etkin.name+' etkisi silinecek.':'';
        row(ad+'\n'+x.desc,'İç',{type:'han.drink',id,confirm:!!etkin},'',ad+'\n'+x.desc+' · '+sure+degisim);
      } else {
        const kalan=Math.max(0,x.perDay-h.soups), artis=Math.max(0,Math.min(x.energy,ENERGY.max-p.energy));
        const bilgi=ad+'\n+'+artis+' Enerji · Kalan hak '+kalan+'/'+x.perDay;
        if(!kalan || !artis) row(bilgi,kalan?'Enerji dolu':'Hak bitti');
        else row(bilgi,'İç',{type:'han.drink',id},'',bilgi+'\nİçecek etkisi korunur.');
      }
    }
    const bitiyor=etkin && h.buff.exp<=gun;
    return {baslik:'Han',yenile:bitiyor?h.buff.exp:gun,sayac:bitiyor?'Etki sonu':'Yeni gün'};
  }
  if(key==='karaborsa') {
    const son=kbEnds(now), alinan=p.kb?.per===kbPeriod(now)?p.kb.got:[];
    for(const x of kbOffers(p,now)){
      const g=x.give, esya=g.t==='item', ad=esya?esyaAdi(g.b):x.name;
      const fiyat=x.base+' yerine '+x.price+' Yakut · %'+x.disc+' indirim';
      const baslik=(x.i+1)+'. '+ad+'\n'+fiyat;
      let bilgi='Malzeme';
      if(esya) {
        const b=itemBase(g.b), derece=GRADES[gradeOf(g.b,g.g)].name;
        const deger=Object.entries(mainStats({b:g.b,g:g.g,p:1})).filter(([k])=>!isCoef(k))
          .map(([k,n])=>(STATS[k]?.name||STAT_LABEL[k]||k)+' '+fmtStat(k,n));
        bilgi=[derece,b.req>1?'Sv. '+b.req:'Seviye şartı yok',...deger].join(' · ');
      }
      if(alinan.includes(x.i)) row(baslik,'Alındı');
      else if(esya && p.items.length>=BAG_LIMIT) row(baslik,'Çanta dolu');
      else row(baslik,'Satın al',{type:'karaborsa.buy',i:x.i},'',ad+'\n'+bilgi+'\n'+fiyat,son);
    }
    return {baslik:'Karaborsa · '+p.yakut+' Yakut',yenile:son,sayac:'Yeni raf'};
  }
  const h=ahirOf(p,now), kalan=Math.max(0,FEEDS_PER_DAY-h.feeds);
  const hak='Besleme hakkı '+kalan+'/'+FEEDS_PER_DAY;
  const sayfa={baslik:'Ahır',yenile:gun,sayac:'Yeni gün'};
  if(key==='ahir'){
    for(const [id,x] of Object.entries(COMPANIONS)){
      if(x.faction!==p.faction) continue;
      const c=h.own[id], durum=c?'Sv. '+c.lv:'Sv. '+x.lvReq+' gerekli';
      row(x.name+' · '+durum+'\n'+yoldasNiteligi(id,c?.lv||1),h.active===id?'Etkin':'İncele',null,'ahir:'+id);
    }
    row(hak+' · Tüm yoldaşlar için ortak');
    return sayfa;
  }
  const id=key.slice(5), x=Object.hasOwn(COMPANIONS,id)?COMPANIONS[id]:null;
  if(!x || x.faction!==p.faction) return {...sayfa,baslik:'Yoldaş bulunamadı'};
  const c=h.own[id], seviye=c?.lv||1;
  sayfa.baslik=x.name+(c?' · Sv. '+seviye:'');
  if(!c) {
    if(p.lvl<x.lvReq) row('Bu yoldaş için Sv. '+x.lvReq+' gerekli','Kilitli');
    else for(const [pay,n] of Object.entries(x.cost)){
      const ad=x.name+' · '+n+(pay==='akce'?' Akçe':' Yakut');
      row(ad,'Aç',{type:'ahir.unlock',id,pay},'',ad+'\nYoldaşını ahırına eklemek istiyor musun?');
    }
  } else {
    row(x.name,h.active===id?'Çıkar':'Kuşan',{type:'ahir.equip',id});
    if(seviye<MAX_LV) {
      const bedel=feedCost(seviye), deneyim=c.xp+'/'+yoldasHedefi(seviye)+' deneyim';
      const bilgi=deneyim+' · '+bedel+' Akçe\n'+hak;
      if(kalan) row(bilgi,'Besle',{type:'ahir.feed',id},'',x.name+' · +'+FEED_XP+' deneyim\n'+bilgi);
      else row(bilgi,'Hak bitti');
    } else row('En yüksek seviyeye ulaştı.','Sv. '+MAX_LV);
  }
  row(yoldasNiteligi(id,seviye),'Pasif');
  row(x.skill.desc,'Destek');
  return sayfa;
}
function yoldasNiteligi(id,lv) {
  const s=statsAt(id,lv), ad={hp:'Can',atkPct:'Saldırı',defPct:'Savunma',critPct:'Kritik'};
  return Object.keys(ad).filter(k=>s[k]).map(k=>ad[k]+(k==='hp'?' +':' +%')+String(s[k]).replace('.',',')).join(' · ');
}
";
    }
}
