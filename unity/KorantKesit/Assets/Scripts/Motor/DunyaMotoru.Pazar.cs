namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string PazarKaynagi = @"
import { MARKET } from './content.js';
import { priceBounds,inBand } from './guard.js';
import { listFee,saleNet } from './sinks.js';
import { isTradable } from './items.js';

const pazarAcilis=p=>p.createdAt+MARKET.minAgeDays*86400000;
const pazarAd=it=>esyaAdi(it.b)+' +'+it.p;
const pazarNitelik=it=>GRADES[gradeOf(it.b,it.g)].name+(it.r?' · Su verilmiş':'');
const pazarOrnek=it=>pazarAd(it)+' · '+pazarNitelik(it)+' · #'+it.id;
const pazarKalan=p=>Math.max(0,MARKET.dailyTx-used(p,'tx'));
const pazarYuva=(p,now)=>MARKET.slots+perks(p,now).slots;
function pazarFiyat(it) {
  const b=priceBounds(it);
  if(!Number.isFinite(b.min) || !Number.isFinite(b.max)) return '';
  return b.min+'–'+b.max+' Akçe';
}

function pazarFiyatYok(it) {
  return it.p>maxPlusOf(it)?
    'Bu eşyanın artısı bugünkü güçlendirme sınırını aşıyor. İlan açılamaz. Eşyan ve artısı korunur.':
    'Bu eşya için geçerli fiyat aralığı yok. İlan açılamaz.';
}

// Aynı nesne, fiyat bandı ve ücretler gönderimde world.js tarafından yeniden doğrulanır.
function pazarTeklif(p,now,{id,price}) {
  const it=p.items.find(x=>x.id===id);
  if(!it || equippedIds(p).has(id) || !isTradable(it)) return {uyari:'Bu eşya artık satışa uygun değil.'};
  if(p.lvl<UNLOCK.market || now<pazarAcilis(p)) return {uyari:'Pazar henüz açılmadı.'};
  if(!inBand(it,price)){
    const aralik=pazarFiyat(it);
    return {uyari:aralik?'Geçerli aralık · '+aralik:pazarFiyatYok(it)};
  }
  if(p.market.ids.length>=pazarYuva(p,now)) return {uyari:'İlan yuvası dolu. İlanlarını ve postanı kontrol et.'};
  if(!pazarKalan(p)) return {uyari:'Günlük pazar işlemi hakkın bitti.'};
  const ucret=listFee(price), net=saleNet(price,p.faction);
  if(ucret>p.akce) return {uyari:'İlan için '+ucret+' Akçe gerekiyor.'};
  return {komut:JSON.stringify({type:'market.sell',id,price}),
    uyari:pazarOrnek(it)+'\n'+price+' Akçe · '+MARKET.hours+' saat · Şimdi '+ucret+' Akçe ilan ücreti'+
    '\nVergi sonrası '+net+' Akçe postana gelir. İlan açılsın mı?'};
}

function pazarMenusu(p,k,now,data,row,link) {
  if(k==='pazar') {
    const acilis=pazarAcilis(p);
    if(p.lvl<UNLOCK.market) row('Pazar · Sv. '+UNLOCK.market);
    else if(now<acilis) row('Pazar hesabın '+MARKET.minAgeDays+' günlük olunca açılır.','Kilitli');
    else {
      link('Oyuncu ilanları','ilan');
      link('İlanlarım · '+p.market.ids.length+'/'+pazarYuva(p,now)+' yuva','benim');
      row('Bugün kalan işlem · '+pazarKalan(p)+'/'+MARKET.dailyTx);
    }
    link('İskele','balik');
    return 'Pazar ve İskele';
  }
  if(k==='sat') {
    const takili=equippedIds(p);
    let adet=0;
    for(const it of p.items) if(!takili.has(it.id) && isTradable(it)){
      const aralik=pazarFiyat(it);
      if(aralik) row(pazarOrnek(it),'Fiyat gir',null,'fiyat:'+it.id,aralik);
      else row(pazarOrnek(it)+'\n'+pazarFiyatYok(it),'Bilgi',null,'oku:');
      adet++;
    }
    if(!adet) row('Satılabilir eşya yok. Bağlı ve kuşanılmış eşyalar listelenmez.');
    return 'Satışa çıkar';
  }
  const benim=k==='benim', dolu=p.items.length>=BAG_LIMIT;
  if(benim){
    const engel=data.used>=data.slots?'Yuva dolu':!pazarKalan(p)?'Hak bitti':'';
    row('İlan yuvası · '+data.used+'/'+data.slots,engel||'Eşya seç',null,engel?'':'sat');
    link('Satış bedelini al · Posta','posta');
    if(dolu) link('Çantada yer aç','canta');
  }
  for(const x of data.listings){
    const ad=pazarAd(x.item)+' · '+x.price+' Akçe';
    const engel=dolu?'Çanta dolu':x.exp<=now?'Süre doldu':x.mine?'':
      !isTradable(x.item)||!inBand(x.item,x.price)?'Kapalı':!pazarKalan(p)?'Hak bitti':p.akce<x.price?'Akçe eksik':'';
    const soru=x.mine?'İlan geri çekilsin mi? İlan ücreti iade edilmez.':
      'Satıcı · '+(x.name||'Oyuncu')+'\nKalan '+(p.akce-x.price)+' Akçe. Satın alınsın mı?';
    row(ad,engel||(x.mine?'Geri çek':'Satın al'),engel?null:{type:x.mine?'market.cancel':'market.buy',id:x.id},
      '',engel?'':ad+' · '+pazarNitelik(x.item)+'\n'+soru,x.exp);
  }
  if(!data.listings.length) row(benim?'Etkin ilanın yok.':'Henüz ilan yok.');
  return benim?'İlanlarım':'Pazar · '+pazarKalan(p)+' işlem kaldı';
}
";
    }
}
