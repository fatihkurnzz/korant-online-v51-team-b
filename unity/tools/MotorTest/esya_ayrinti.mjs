// Web motorunda farklı tohum, nadirlik ve seviyelerle nitelik referansı hazırla.
import {allBases,starterBases,itemBase,gradeOf,subCount,GRADES,itemStats,maxPlusOf,rqOf,fmtStat,STAT_LABEL} from '../../../oyun-son/shared/items.js';
import {subsOf,fmtSub,SUB_UP} from '../../../oyun-son/shared/items.js';
import * as esya from '../../../oyun-son/shared/items.js';
import {STATS} from '../../../oyun-son/shared/content.js';
import '../../../oyun-son/js/adlar-tr.js';

const ornekler=[...allBases(),...starterBases()].map((b,i)=>{
  const it={b,id:i+1,p:Math.min(1+i%10,maxPlusOf({b})),g:i%2,x:1709+i*41};
  if(i%7===0) it.r=1;
  if(i%3===0) it.nt=1;
  const hedef=it.p<maxPlusOf(it)?it.p+1:null;
  function Sutun(p){
    if(p===null) return null;
    const ornek={...it,p};
    const degerler=itemStats(ornek);
    return Object.entries(degerler).filter(([,v])=>v!==0).map(([k,v])=>[
      STATS[k]?.name??STAT_LABEL[k],fmtStat(k,v)
    ]);
  }
  // ui-esya.js içindeki gains sırası. Türkçe etiketler ayrıntı ekranıyla ortaktır.
  const c=itemStats(it), nxt=hedef===null?c:itemStats({...it,p:hedef});
  const farklar=Object.keys(c).filter(k=>!esya.isCoef(k) && c[k]!==nxt[k])
    .map(k=>[STATS[k]?.name??STAT_LABEL[k],fmtStat(k,c[k]),fmtStat(k,nxt[k])]);
  const base=itemBase(b);
  const yanlar=ornek=>subsOf(ornek).map(s=>[fmtSub(s),s.at]);
  const tavan=maxPlusOf(it);
  const sonraki=SUB_UP.filter(x=>x<=tavan && x>it.p)[0]||0;
  const sonuc=esya.parcalaBeklenen?.(it);
  const tas=sonuc && (Number.isInteger(sonuc.tas)?sonuc.tas:Math.floor(sonuc.tas)+' veya '+Math.ceil(sonuc.tas));
  const parcala=sonuc?sonuc.akce+' Akçe · '+tas+' '+esya.STONES[sonuc.g].name:esya.dustYield(it)+' Örs Tozu';
  const bedel='Satış '+esya.sellPrice(it)+' Akçe · Parçalama '+parcala;
  return {it,bedel,farklar,ad:base.name,setAdi:base.kind==='armor' && base.set || '',yan:subCount(it),derece:GRADES[gradeOf(b,it.g)].name,
    tavan,sonraki,gecmis:yanlar(it),gecmisV2:yanlar({...it,sv:2}),
    sart:Object.keys(rqOf(it)||{}).length,once:Sutun(it.p),sonra:Sutun(hedef)};
});
process.stdout.write(JSON.stringify(ornekler));
