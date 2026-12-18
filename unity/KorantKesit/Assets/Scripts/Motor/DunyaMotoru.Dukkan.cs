namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string DukkanKaynagi = @"
import { POT_PACKS,NPC_DAILY } from './npc.js';
import { POT } from './mana.js';
import { weatherAt,WEATHER,forecast,clockOf } from './realm.js';

// Takvim ve etkiler ortak kurallardan gelir. Bu görünüm oyun kaydına yazmaz.
function havaPanosu(key,now,row) {
  const dilimler=forecast(now), ilk=dilimler[0], sonra=dilimler[1];
  const hava=WEATHER[ilk.k];
  const aralik=d=>clockOf(d.from)+'–'+clockOf(d.to);
  const ozet=d=>WEATHER[d.k].name+' · '+(WEATHER[d.k].short||'Etkisi yok');
  if(key==='hava') {
    row('Şimdi · '+hava.name+' · '+aralik(ilk)+' TSİ','Tüm tahmin',null,'havaTakvim');
    row(hava.bonus?'Kazanç · '+hava.bonus:'Ek kazanç yok.');
    row(hava.cost?'Bedel · '+hava.cost:'Kayıp yok.');
    row('Sonraki · '+aralik(sonra)+'\n'+ozet(sonra));
  } else {
    const gece=nextDayAt(now);
    for(const d of dilimler)
      row((d.now?'Şimdi':d.from<gece?'Bugün':'Yarın')+' · '+aralik(d)+' TSİ\n'+ozet(d));
  }
  return {baslik:key==='hava'?'Hava durumu':'Hava tahmini',yenile:ilk.to,sayac:'Yeni dilim'};
}

function dukkanMenusu(p,key,now,row,link,step) {
  const gun=nextDayAt(now);
  const raf=baslik=>({baslik,yenile:gun,sayac:'Yeni gün'});
  function sat(ad,fiyat,komut,bilgi,engel=''){
    const satir=ad+' · '+fiyat+' Akçe';
    const ret=engel || (p.akce<fiyat?'Akçe yetersiz':'');
    if(ret) row(satir,ret);
    else row(satir,'Satın al',komut,'',satir+'\n'+bilgi,gun);
  }
  if(key==='iksir'){
    for(const x of npcPots(p)) for(const n of POT_PACKS){
      const etki='Her biri %'+Math.round(x.pct*100)+(x.k==='hp'?' Can':' Mana')+' yeniler.';
      const ad=x.name+' ×'+n+' · '+x.have+'/'+POT.max;
      sat(ad,x.price*n,{type:'npc.pot',k:x.k,n},etki+'\nSatın alınca '+(x.have+n)+'/'+POT.max,
        x.have+n>POT.max?'Sığmıyor':'');
    }
    for(const x of npcScrolls(p)){
      const ad=x.name+' · Kalan '+x.left+'/'+x.max;
      sat(ad,x.price,{type:'npc.scroll',id:x.id},x.desc,x.lock?'Sv. '+x.lock:!x.left?'Tükendi':'');
    }
    return raf('İksirci Maelis');
  }
  if(key==='mine'||key==='madenTakas') return madenMenusu(p,key,now,row,link);
  if(key.startsWith('tuccarSat:')) return tuccarSatis(p,key,row);
  function urun(x) {
    const n=npcLeft(p,x.id,x.max), ad=x.b?esyaAdi(x.b):x.name;
    let bilgi=x.desc||'', etiket='';
    if(x.b){
      const b=itemBase(x.b);
      const sinif=(b.cls||[]).map(c=>c==='priest'?PRIEST_NAME[p.faction]:CLASSES[c].name);
      etiket=(b.hands===2?'Çift el · ':'')+'Sv. '+b.req;
      const stats=Object.entries(mainStats({b:x.b,g:0,p:1})).filter(([k])=>!isCoef(k))
        .map(([k,v])=>(STATS[k]?.name||STAT_LABEL[k]||k)+' '+fmtStat(k,v));
      bilgi=[sinif.join(' / '),stats.join(' · ')].filter(Boolean).join('\n');
    }
    const stok='Kalan '+n+'/'+(x.max||NPC_DAILY);
    sat(ad+'\n'+stok+(etiket?' · '+etiket:''),x.price,{type:'npc.buy',id:x.id},bilgi,
      !n?'Tükendi':x.b && p.items.length>=BAG_LIMIT?'Çanta dolu':'');
  }
  if(key==='merchant'){
    // Bran'dan önce yalnız sınıf anahtarıyla yapılan alışveriş sayılır.
    if(step==='merchant' && !p.tut.f.buy){
      for(const x of merchantStock(p)) if(x.cls===clsOf(p)) urun(x);
      row('Silahını satın al, sonra çantandan kuşan.');
    } else {
      for(const x of merchantShelves(p,now).mats) urun(x);
      link('Genel satış · Çantadan seç','tuccarSat:genel:');
      link('Diğer tezgâhlar','c_silah');
    }
    return raf('Tüccar Halvor');
  }
  if(key==='c_silah'){
    link('Demirhan · Silah ve kalkan','tezgah:silah');
    link('Korhan · Zırh','tezgah:zirh');
    link('Selin · Takı','tezgah:taki');
    link('Halvor · Malzeme ve genel satış','merchant');
    return {baslik:'Tezgâhlar'};
  }
  const [,tur,filtre]=key.split(':');
  if(key==='tezgah:taki'){
    if(p.lvl>=UNLOCK.market && now>=pazarAcilis(p)) link('Oyuncu ilanları · Takı','takiIlan');
    else link('Takı ilanları · Pazar koşulları','pazar');
    link('Takılarını sat','tuccarSat:taki:');
    return {baslik:'Mücevherci Selin',yenile:pazarAcilis(p)>now?pazarAcilis(p):0,sayac:'Pazar açılışı'};
  }
  const adlar={silah:'Silah ve kalkan',zirh:'Zırh'};
  if(!Object.hasOwn(adlar,tur) || (key!=='tezgah:'+tur && (!CLASS_KEYS.includes(filtre)||key!=='tezgah:'+tur+':'+filtre)))
    return {baslik:'Geçersiz tezgâh'};
  const sinif=filtre||'', siniflar=['',...CLASS_KEYS];
  const siradaki=siniflar[(siniflar.indexOf(sinif)+1)%siniflar.length];
  const ad=sinif==='priest'?PRIEST_NAME[p.faction]:sinif?CLASSES[sinif].name:'Tümü';
  row('Sınıf · '+ad,'Değiştir',null,'tezgah:'+tur+(siradaki?':'+siradaki:''));
  link('Çantadan sat','tuccarSat:'+tur+':');
  const s=merchantShelves(p,now);
  const mallar=(tur==='zirh'?s.armors:s.weapons).filter(x=>{
    const b=itemBase(x.b);
    return !sinif||!b.cls||b.cls.includes(sinif);
  });
  for(const x of mallar) urun(x);
  if(!mallar.length) row('Bu sınıf için bugün ürün yok.');
  return raf(adlar[tur]);
}

function tuccarSatis(p,key,row) {
  const [,tur,ham]=key.split(':');
  const turler={genel:null,silah:['weapon','shield'],zirh:['armor'],taki:['jewel']};
  if(!Object.hasOwn(turler,tur)||ham===undefined||key!=='tuccarSat:'+tur+':'+ham||
     (ham!==''&&!/^[1-9][0-9]*(,[1-9][0-9]*)*$/.test(ham))) return {baslik:'Geçersiz seçim'};
  const gerekli=turler[tur], takili=equippedIds(p);
  const mallar=p.items.filter(it=>!takili.has(it.id)&&(!gerekli||gerekli.includes(itemBase(it.b).kind)));
  const ids=ham?ham.split(',').map(Number):[], istenen=new Set(ids);
  const secili=mallar.filter(it=>istenen.has(it.id));
  const yol=a=>'tuccarSat:'+tur+':'+a.join(',');
  const tutar=a=>a.reduce((n,it)=>n+sellPrice(it),0);
  const sade=mallar.filter(it=>gradeOf(it.b,it.g)===0&&!it.p&&!it.r);
  if(secili.length!==ids.length) {
    row('Seçim artık geçerli değil.','Temizle',null,yol([]));
    return {baslik:'Satış değişti'};
  }
  if(ids.length){
    const ozet=ids.length+' eşya · '+tutar(secili)+' Akçe';
    const ozel=secili.filter(it=>it.r||it.p||gradeOf(it.b,it.g)!==0).length;
    const uyari=ozel?'\n'+ozel+' gelişmiş veya değerli eşya seçildi.':'';
    row(ozet,'Sat',{type:'npc.sell',ids},'',ozet+uyari+'\nSatış geri alınamaz. Onaylıyor musun?');
    row('Seçimi kaldır','Temizle',null,yol([]));
  } else if(mallar.length) {
    // İlk seçimden sonra eşya satırları parmağın altından kaymasın.
    row('Satmak istediğin eşyaları seç.','Sat');
    row('Henüz seçim yok.','Temizle');
  }
  if(sade.length) row('Standart, artısız · '+sade.length+' eşya\n'+tutar(sade)+' Akçe','Seç',null,yol(sade.map(it=>it.id)));
  for(const it of mallar){
    const al=istenen.has(it.id);
    const bilgi=pazarAd(it)+' · #'+it.id+'\n'+pazarNitelik(it)+' · '+sellPrice(it)+' Akçe';
    row(bilgi,al?'Seçildi · Çıkar':'Ekle',null,yol(al?ids.filter(i=>i!==it.id):[...ids,it.id]));
  }
  if(!mallar.length) row('Bu tezgâhta satılabilir eşyan yok.');
  return {baslik:'Tüccara sat · '+ids.length+' seçili'};
}

function madenMenusu(p,key,now,row,link) {
  if(p.lvl<UNLOCK.mine) return {baslik:'Maden · Sv. '+UNLOCK.mine};
  if(key==='madenTakas'){
    for(const [k,x] of Object.entries(MINE.trade)){
      const adet=Math.min(100000,Math.floor(p.ore/x.ore)), ad=k==='akce'?'Akçe':STONES[x.give.g].name;
      const secenek=k==='akce'?[1,100,adet]:[1,adet];
      for(const n of new Set(secenek)){
        if(!n) continue;
        const metin=x.ore*n+' cevher karşılığı '+x.give.n*n+' '+ad;
        if(adet<n) row(metin,'Cevher eksik');
        else row(metin,'Takas',{type:'mine.trade',k,n},'',metin);
      }
    }
    return {baslik:'Takas · '+p.ore+' cevher'};
  }
  const seviye=p.mine.lvl, stok=Math.max(0,CALC.mineStock(p,now)), hava=WEATHER[weatherAt(now)];
  const hiz=l=>String(Math.round(CALC.mineRate(p,now,l)*100)/100).replace('.',',');
  const etki=hava.minePct?' '+(hava.minePct>0?'+':'-')+'%'+Math.abs(hava.minePct):'';
  const dolum=p.mine.at+MINE.capHours*3600000;
  const ad='Maden Sv. '+seviye+' · '+stok+' cevher\n'+hiz(seviye)+'/saat · '+hava.name+etki;
  if(stok) row(ad,'Topla',{type:'mine.collect'});
  else row(ad,'Birikiyor');
  link('Madenci takası · '+p.ore+' cevher','madenTakas');
  if(seviye<MINE.max){
    const fiyat=MINE.upCost(seviye), gerekli=seviye*6;
    const bilgi='Maden Sv. '+(seviye+1)+' · '+hiz(seviye+1)+'/saat\n'+fiyat+' Akçe · Sv. '+gerekli+' gerekli';
    if(p.lvl<gerekli || p.akce<fiyat) row(bilgi,p.lvl<gerekli?'Kilitli':'Akçe yetersiz');
    else row(bilgi,'Yükselt',{type:'mine.upgrade'},'',bilgi);
  } else row('En yüksek maden seviyesindesin.');
  row(MINE.capHours+' saatlik birikim'+(now>=dolum?' · Dolu':''),'Yenile',null,'mine');
  let yenile=slotStart(slotOf(now)+1),sayac='Yeni hava';
  if(dolum>now && dolum<yenile) { yenile=dolum; sayac='Dolum'; }
  if(p.premium?.until>now && p.premium.until<yenile) { yenile=p.premium.until; sayac='Üyelik sonu'; }
  // Hava ve halk çarpanlarını tekrar hesaplamak yerine ilk dolu anı motorun stok işlevinde ara.
  if(!stok && CALC.mineStock(p,yenile-1)>0){
    let lo=now,hi=yenile-1;
    while(hi-lo>1) {
      const orta=Math.floor((lo+hi)/2);
      if(CALC.mineStock(p,orta)>0) hi=orta; else lo=orta;
    }
    yenile=hi; sayac='İlk cevher';
  }
  return {baslik:'Maden',yenile,sayac};
}
";
    }
}
