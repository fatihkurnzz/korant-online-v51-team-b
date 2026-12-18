namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        // Kazanılmış kademeler kayıttan, sonraki hedefin sayacı etkin kural sürümünden gelir.
        const string BasarimKaynagi = @"
import { ACH_CATS,ACH_STAT,ACH_CAP_STEPS,achValue,achBonus,stepPct } from './meta.js';
const basarimSayi=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function basarimDurumu(p,a) {
  const n=achHeld(p,a.id), son=a.tiers.length, tam=n>=son;
  const hedef=a.tiers[tam?son-1:n], sayi=tam?hedef:Math.min(hedef,achValue(p,a));
  return {a,n,son,tam,hedef,sayi,oran:sayi/hedef};
}
function basarimToplam(p,liste) {
  const n=liste.reduce((s,a)=>s+achHeld(p,a.id),0), son=liste.reduce((s,a)=>s+a.tiers.length,0);
  return {ad:n+' / '+son+' kademe',oran:son?n/son:0};
}
function basarimYolu(p,key,rows,row) {
  function kart(ad,bilgi,oran,hedef='') {
    row(ad,bilgi,null,hedef);
    rows[rows.length-1].ilerleme=oran;
  }
  if(key==='basarim') {
    const tumu=basarimToplam(p,ACH);
    kart('Tüm başarımlar','En yakın hedefler',tumu.oran,'basarimlar:all');
    const etkin=Object.values(achBonus(p).steps).reduce((a,n)=>a+Math.min(ACH_CAP_STEPS,n),0);
    kart('Kalıcı bonuslar','Kademe başına +'+stepPct(1),etkin/(Object.keys(ACH_STAT).length*ACH_CAP_STEPS),'basarimBonus');
    for(const [k,ad] of Object.entries(ACH_CATS)){
      const t=basarimToplam(p,ACH.filter(x=>x.cat===k));
      kart(ad,t.ad,t.oran,'basarimlar:'+k);
    }
    return 'Başarımlar · '+tumu.ad;
  }
  if(key==='basarimBonus'){
    const b=achBonus(p);
    for(const [k,ad] of Object.entries(ACH_STAT)){
      const n=b.steps[k], etkin=Math.min(ACH_CAP_STEPS,n);
      kart(ad+'  +'+stepPct(etkin),n+' kademe · '+etkin+' etkin',etkin/ACH_CAP_STEPS);
    }
    return 'Kalıcı bonuslar · Nitelik başına en çok +'+stepPct(ACH_CAP_STEPS);
  }
  if(key.startsWith('basarimlar:')){
    const k=key.slice('basarimlar:'.length), tum=k==='all';
    if(!tum && !Object.hasOwn(ACH_CATS,k)) return 'Grup bulunamadı';
    const grup=ACH.filter(x=>tum || x.cat===k);
    const liste=grup.map(a=>basarimDurumu(p,a));
    if(tum) liste.sort((a,b)=>(b.tam?-1:b.oran)-(a.tam?-1:a.oran));
    for(const x of liste) {
      const ilerleme=x.tam?'Tamamlandı':basarimSayi(x.sayi)+' / '+basarimSayi(x.hedef);
      kart(x.a.name,ilerleme+' · Kademe '+x.n+'/'+x.son,x.oran,'basarimHedef:'+x.a.id);
    }
    return (tum?'Tüm başarımlar':ACH_CATS[k])+' · '+basarimToplam(p,grup).ad;
  }
  const a=ACH.find(x=>key==='basarimHedef:'+x.id);
  if(!a) return 'Başarım bulunamadı';
  const x=basarimDurumu(p,a), secili=p.ach?.title===a.id;
  row('Unvan · '+a.title,x.n?(secili?'Kaldır':'Seç'):'Kilitli',x.n?{type:'title.set',id:secili?null:a.id}:null);
  for(const [i,n] of a.tiers.entries()) {
    // Değişmez kültürde de Türkçe binlik ayırıcıyı koru.
    const metin=a.text(n).replace(/\d{1,3}(?:[,.\u00a0\u202f]\d{3})+|\d{4,}/g,s=>basarimSayi(Number(s.replace(/\D/g,''))));
    const durum=i<x.n?'Tamamlandı':i===x.n?basarimSayi(x.sayi)+' / '+basarimSayi(n):'Sırada';
    row((i+1)+'. '+metin,durum);
  }
  row(ACH_STAT[a.stat]+' · Kademe başına +'+stepPct(1),'Bonuslar',null,'basarimBonus');
  return a.name+' · '+x.n+' / '+x.son+' kademe';
}
";
    }
}
