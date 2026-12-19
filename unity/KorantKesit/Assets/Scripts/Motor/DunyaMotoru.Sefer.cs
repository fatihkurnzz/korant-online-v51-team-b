namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string SeferKaynagi = @"
import { stageDef } from './zones.js';
import { soloWaves } from './solo.js';
import { farmRuns,bagFull } from './modes.js';
import { havCd } from './kesif.js';
import { nobetLocked,slotAt } from './nobet.js';

import { ANIT,bracketOf } from './anit.js';
import { FACTIONS,factionBonus,withPct } from './content.js';
import { blessAkcePct } from './nufus.js';

import { BASKIN,baskinOfke,raidWindow } from './baskin.js';
import { KOZ_MILLI_UNITS,KOZ_WHOLE_UNITS } from './katki.js';

import { avciPreviewV3,avciResultKind,avciRoute } from './avci.js';
import { modNow,modLines,modBonusLines } from './pvp.js';

import { HAV,havFreeLeft } from './kesif.js';
import { kesifReward } from './kesifops.js';

function kesifPanosu(p,now,row,link) {
  const k=p.kesif, baslik='Keşif';
  const miktar=x=>x.akce+' Akçe · '+x.xp+' XP';
  if(k) {
    const bitti=kesifDone(p,now);
    row('Aşama '+k.stage+' · Ödül ×'+k.mult+' · '+miktar(k));
    if(bitti) row('Keşif tamamlandı','Ödülü al',{type:'kesif.claim',id:k.id});
    else {
      row('Keşif sürerken savaşa giremezsin.');
      // Web istemcisi gibi etkin keşfin kimliğini gönder: eski ekrandan kalan komut sonraki keşfi bitirmez (kesifops V7 F02).
      row('Keşfi sonlandır','Erken dön',{type:'kesif.cancel',id:k.id},'','Erken dönüşte ödül alamazsın. Dönülsün mü?');
    }
    return {baslik,yenile:bitti?0:k.end,sayac:'Kalan'};
  }
  const uye=premTier(p,now), carpan=uye?KESIF.premMult:1, nobet=nobetLocked(p,now);
  let yenile=0,sayac='';
  if(uye) {yenile=p.premium.until;sayac='Üyelik sonu';}
  if(nobet) {
    const bitis=slotAt(p.nobet.br,p.nobet.start,now).end;
    if(!yenile||bitis<yenile) {yenile=bitis;sayac='Nöbet';}
  }
  for(const [dur,x] of Object.entries(KESIF.durs)){
    const sure=x.ms<3600000?x.ms/60000+' dakika':x.ms/3600000+' saat';
    const kilit=p.battle?'Savaş sürüyor':nobet?'Nöbet sürüyor':x.prem&&!uye?'Premium':'';
    if(x.prem&&!uye) {row(sure+' · Üyelere özel',kilit);continue;}
    const odul=kesifReward(p,dur,carpan);
    const ad=sure+' · '+miktar(odul);
    row(ad,kilit||'Keşfe çık',kilit?null:{type:'kesif.start',dur},'',
        kilit?'':ad+' · Keşifteyken savaşa giremezsin. Başlansın mı?');
  }
  row('Kısa keşiflerin saatlik verimi daha yüksek.'+(uye?' Üyelik bonusu ×'+carpan+' dahil.':''));
  link('Hızlı Av','hizliAv');
  return {baslik,yenile,sayac};
}

function hizliAv(p,now,bilgi,row,link) {
  let yenile=nextDayAt(now),sayac='Yenilenme';
  function sinir(t,ad) {
    if(t>now && t<yenile) { yenile=t;sayac=ad; }
  }
  const bekle=havCd(p,now)>0, uye=premTier(p,now);
  const kalan=havFreeLeft(p,uye),jeton=p.avTok||0;
  sinir(p.hav?.until,'Bekleme');
  sinir(p.premium?.until,'Üyelik sonu');
  sinir(p.kesif?.end,'Keşif');
  if(nobetLocked(p,now)) sinir(slotAt(p.nobet.br,p.nobet.start,now).end,'Nöbet');
  const tanim=seferTanimi(p,'vs:0:'+bilgi.stage);
  const d=tanim?.d;
  const guncel=bilgi.cdUntil===(p.hav?.until||0) && bilgi.tok===jeton && bilgi.free===kalan && bilgi.prem===uye;
  if(!guncel) row('Av bilgilerini güncelle.','Yenile',null,'hizliAv');
  else if(p.tut && !p.tut.end) link('Önce öğreticiyi tamamla.','rehber');
  else if(!d || d.kind!=='mob'||d.energy!==bilgi.energy) row('Uygun av bulunamadı.','Yenile',null,'hizliAv');
  else {
    const ad=d.id+' · '+d.name+' · '+d.energy+' enerji';
    if(bekle) {
      row(ad,'Beklemede');
      row('Hızlı Av ve sefer savaşı aynı süreyi bekler.');
      row('Hızlı Av jetonu · '+jeton,jeton?'Jeton kullan':'Jeton yok',jeton?{type:'quick.skip',via:'tok'}:null,'',
          jeton?'Beklemeyi kaldırmak için 1 Hızlı Av jetonu kullanılsın mı?':'');
      if(uye) row('Günlük üyelik hakkı · '+kalan+'/'+HAV.premFree,kalan?'Hakkı kullan':'Hak bitti',
          kalan?{type:'quick.skip',via:'prem'}:null,'',kalan?'Beklemeyi kaldırmak için 1 üyelik hakkı kullanılsın mı?':'');
    } else {
      const uygun=bilgi.ok===true && !bilgi.why && !p.battle && !kesifActive(p,now) && !nobetLocked(p,now) && p.energy>=d.energy && !bagFull(p);
      row(ad,uygun?'Avı başlat':'Kapalı',uygun?{type:'quick.run',stage:d.id}:null,'',
        uygun?ad+' · Yenilgi halinde enerji iade edilmez. Av başlasın mı?':'');
      if(uygun) row('Zaferden sonra sefer ve av için '+(HAV.cdMs/60000)+' dakika beklersin.');
      else {
        if(bilgi.why==='no-energy') sinir(p.energyAt+(d.energy-p.energy)*ENERGY.regenMs,'Enerji');
        if(kesifActive(p,now)) link('Önce keşiften dönmelisin.','kesif');
        else if(bagFull(p)) link('Çantada yer aç.','canta');
        else row(bilgi.msg||'Şu anda ava çıkamazsın.');
      }
      row('Hızlı Av jetonu · '+jeton+(uye?' · Üyelik hakkı '+kalan+'/'+HAV.premFree:''));
    }
    if(!bekle) link('Aşama önizlemesi','vs:0:'+d.id);
  }
  return {baslik:'Hızlı Av',yenile,sayac};
}

function avRaporu(p,r,row) {
  if(r.hunt!==1||typeof r.win!=='boolean'||!r.stage) return 'Hızlı Av';
  row(r.stage+' · '+r.title,r.win?r.stars+' yıldız':'Yenilgi');
  row('+'+r.akce+' Akçe · +'+r.xp+' XP'+(r.levels?' · +'+r.levels+' seviye':''));
  row(p.energy+' enerji kaldı.');
  if(r.win) {
    row('Sefer ve av için '+(HAV.cdMs/60000)+' dakika bekleme başladı.');
    for(const ad of odulSatirlari(r)) row(ad);
    if(!r.loot?.length) row('Eşya düşmedi.');
  } else row('Bekleme başlamadı.');
  return r.win?'Hızlı Av · Zafer':'Hızlı Av · Yenilgi';
}

function avciPanosu(p,key,now,row) {
  const kod=key.split(':')[1], w=RULES.well;
  if(!/^avci(Bilgi)?:[01]{3}$/.test(key)||p.lvl<UNLOCK.well) return null;
  const rota=avciRoute([...kod].map(Number)), aralik=['1–3','4–5','6–10'], mod=modNow(now);
  const ek=rota[2] && w.deepBonus>0 ? w.waves+'/'+w.waves+' bitirince +'+w.deepBonus+' Usta Bileği Taşı' : '';
  if(key.startsWith('avciBilgi:')) {
    row('Haftanın etkisi · '+mod.name);
    for(const metin of [...modLines(mod),...modBonusLines(mod)]) row(metin);
    for(const [i,j] of rota.entries()) {
      const sec=avciPreviewV3(p.lvl,i,j);
      row(aralik[i]+'. dalga · İz '+(j+1)+' · '+sec.label);
      const adlar=sec.mobs.map(x=>x.name);
      while(adlar.length) row(adlar.splice(0,3).join(' · '));
    }
    row('10. dalgada Av Kaptanı · Geçilen dalgaların ödülü korunur.');
    if(ek) row(ek);
    row('Dalga başına '+w.stonePerWave+' Bileği Taşı · İlk 4 dalga kaba, sonraki 4 ince, son 2 usta.');
    return null;
  }
  const izler=[];
  for(let i=0;i<3;i++) for(let j=0;j<2;j++) {
    const v=avciPreviewV3(p.lvl,i,j), r=rota.slice(), ornek=v.mobs[(i*2)%v.mobs.length];
    r[i]=j;
    izler.push({hedef:'avci:'+r.join(''),kimlik:ornek.id,secili:rota[i]===j,
      ad:'İz '+(j+1)+' · '+(v.deep?v.badge:ornek.name)});
  }
  const kalan=Math.max(0,w.daily-used(p,'well'));
  const engel=p.battle?'Savaş sürüyor':kesifActive(p,now)?'Keşif sürüyor':
    nobetLocked(p,now)?'Nöbet sürüyor':kalan===0?'Hak bitti':'';
  const hak='Hak '+kalan+'/'+w.daily+' · Rekor '+(p.wellBest||0)+'/'+w.waves;
  const risk=rota[2]?'Derin av · 9–10. dalgada zırh delme · '+(ek||'Ödül aynı'):'Son dalgada Av Kaptanı';
  row('Avcı Seferi',engel||'Avı başlat',engel?null:{type:'battle.start',mode:'well',route:rota},'',
    hak+' · İzler '+rota.map(x=>x+1).join(' / ')+'\n'+risk+'\nBir hak kullanılsın mı?');
  row('Seçili izler','Ayrıntılar',null,'avciBilgi:'+kod);
  return {izler,aralik,hak,etki:mod.name,bilgi:'Dalga başına '+w.stonePerWave+' Bileği Taşı · '+risk};
}

function baskinPanosu(p,key,now,d,row,link) {
  const ad=MOBS[BASKIN.boss].name, hak=Math.max(0,d.tries-d.used);
  const kesif=kesifActive(p,now), nobet=nobetLocked(p,now);
  let yenile=d.open?Math.min(d.end,nextDayAt(now)):d.start;
  if(kesif) yenile=Math.min(yenile,p.kesif.end);
  if(nobet) yenile=Math.min(yenile,slotAt(p.nobet.br,p.nobet.start,now).end);
  const sayac=yenile===d.start?'Açılışa':yenile===d.end?'Kapanışa':'Yenilenme';
  const havuz='Ortak hasar '+d.total+' / '+d.target+' · Baraj '+d.tier+'/'+d.bars.length;
  if(key==='baskinSira') {
    row(havuz,'Yenile',null,key);
    for(const h of ['sancak','ocak']) row(FACTIONS[h].name+' · '+d.n[h]+' kişi · '+d.dmg[h]+' hasar');
    row(d.me?'Sen · '+d.me.rank+'. sıra · '+d.me.hits+' saldırı · '+d.me.dmg+' hasar':'Henüz saldırmadın.');
    d.top.forEach((x,i)=>row((i+1)+'. '+x.name+' · '+FACTIONS[x.faction].name+' · '+x.dmg+' hasar'+(x.me?' · Sen':'')));
    return {baslik:'Ortak havuz',yenile,sayac};
  }
  if(key==='baskinOdul') {
    row('Bir kez saldırırsan açılan tüm barajların ödülleri hafta bitince postana gelir.','Posta',null,'posta');
    d.bars.forEach((y,i)=>row('%'+y+' · '+odulMetni(BASKIN.gifts[i]),i<d.tier?'Açıldı':'Bekliyor'));
    return {baslik:'Baskın ganimeti',yenile,sayac};
  }
  const engel=p.lvl<BASKIN.lvl?'Sv. '+BASKIN.lvl+' gerekli':!d.open?'Hafta sonu':!hak?'Hak bitti':
    p.battle?'Savaş sürüyor':kesif?'Keşif sürüyor':nobet?'Nöbet sürüyor':'';
  const bilgi='Günlük hak '+hak+'/'+d.tries+' · '+BASKIN.turns+' tur';
  row(ad,engel||'Saldır',engel?null:{type:'battle.start',mode:'baskin'},'',
    ad+' · '+bilgi+'\nBir hak kullanarak ortak baskına katılsın mı?');
  link('Karakter','karakter');
  row('Ortak havuz','Katkılar',null,'baskinSira');
  row('Baskın ganimeti','Ödüller',null,'baskinOdul');
  return {baslik:'Dünya Baskını',yenile,sayac,vs:{kimlik:BASKIN.boss,rakip:ad,hak:bilgi,
    ek:d.me?'Katkın '+d.me.dmg:'İki halk birlikte',odul:havuz}};
}

function baskinKurallari(p,row) {
  row('Cumartesi ve pazar · Sv. '+BASKIN.lvl+' ve üzeri · Günde '+BASKIN.tries+' saldırı');
  row('En fazla '+BASKIN.turns+' tur savaş. Düşsen bile verdiğin hasar iki halkın ortak havuzuna eklenir.');
  row('Şifa, kalkan, hasar, önleme ve denetim Köz katkısına sayılır.');
  const k=baskinOfke(p.lvl);
  if(k) {
    row('Kül Öfkesi · '+k.e+'. turdan sonra her rakip turunda hasar %'+String(Math.round(k.s*10000)/100).replace('.',',')+' artar.');
    row('En çok '+k.c+' basamak · Öfkeli vuruş en fazla azami canının %'+Math.round(k.h*100)+'’ini alır.');
  } else row('Bu seviyede Kül Öfkesi yok.');
  return 'Dünya Baskını · Kurallar';
}

function baskinDokumu(d,row) {
  const r=d.raid,k=d.katki;
  if(!r) return 'Baskın kaydı yok';
  row('Katkın '+r.d+' hasar'+(r.rank?' · '+r.rank+'. sıra':''));
  if(r.total!=null) row('Havuz '+r.total+' / '+r.target+' · Baraj '+r.tier+'/'+BASKIN.bars.length+(r.tier>r.was?' · Yeni baraj açıldı':''));
  else row('Haftanın ödülleri dağıtıldı. Ortak havuz kapalı.');
  if(k) {
    row('Hasar '+k.D+' · Şifa '+k.H+' · Kalkan '+k.A);
    row('Önlenen '+k.M+' · Denetim '+k.C);
    const pay=n=>String(Number((n/KOZ_WHOLE_UNITS).toFixed(6))).replace('.',',');
    const ret={acts:'Çok az hamle',eff:'Etkisiz hamleler',low:'Katkı çok düşük'};
    row(k.ok?'Köz payı +'+pay(k.payUnits)+' · Taban '+pay(k.base*KOZ_MILLI_UNITS)+' · Katkı '+pay(k.bonus*KOZ_MILLI_UNITS):
      'Köz payı 0 · '+(ret[k.why]||'Geçersiz katılım'));
    row('Köz birikimi '+pay(k.kozp*KOZ_MILLI_UNITS+(k.kozr||0))+' / 1');
  }
  return 'Baskın katkısı';
}

function halkKarsilasmasi(p,now,row,link,kip) {
  const sancak=kip==='banner', ad=sancak?'Sancak Savaşı':ANIT.name;
  const seviyeSiniri=sancak?UNLOCK.banner:ANIT.minLevel, gunluk=sancak?5:ANIT.daily;
  const kalan=Math.max(0,gunluk-used(p,kip));
  const engel=p.lvl<seviyeSiniri?'Sv. '+seviyeSiniri+' gerekli':p.battle?'Savaş sürüyor':
    nobetLocked(p,now)?'Nöbet sürüyor':kesifActive(p,now)?'Keşif sürüyor':kalan===0?'Hak bitti':'';
  const rakip=p.faction==='ocak'?'sancak':'ocak';
  const br=bracketOf(p.lvl);
  const seviye=br?br.min+'–'+br.max:ANIT.minLevel+'+';
  const oran=factionBonus(p.faction).battleAkce+blessAkcePct(p);
  const odul=r=>Math.round(withPct(p.lvl*r.akcePer,oran))+' Akçe · '+r.san+' Şan';
  const hak='Günlük hak '+kalan+'/'+gunluk+' · '+(sancak?'4 × 4 · 3 raunt · 80 hamle/raunt':
    ANIT.side+' × '+ANIT.side+' · '+ANIT.rounds+' raunt · Sv. '+seviye);
  row(ad,engel||'Savaşa gir',engel?null:{type:'battle.start',mode:kip},'',
    ad+' · '+hak+'\nGirişte bir hak kullanılır. Savaşa girilsin mi?');
  link('Karakter','karakter');
  row(ad,'Kurallar',null,kip+'Kurallar');
  return {baslik:ad,kimlik:'anit_'+rakip,dost:'anit_'+p.faction,
    ordu:FACTIONS[p.faction].name,rakip:FACTIONS[rakip].name,hak,kalan,
    odul:sancak?'Savaş sonu 10 Şan · Alınan nokta başına +20 Şan':
      'Zafer '+odul(ANIT.reward.win)+'     Yenilgi '+odul(ANIT.reward.lose),
    ek:sancak?'2 nokta ile zafer':'Rakip başına +'+ANIT.reward.perKill+' Şan'};
}

function olasiGanimet(x) {
  if(!x || typeof x.id!=='string') return null;
  if(x.tip==='essiz') {
    const b=itemBase(x.id);
    return b?.unique ? {ad:esyaAdi(x.id),ikon:'KorantEsya/'+x.id.replace(/:/g,'_'),derece:2} : null;
  }
  let ad;
  if(x.tip==='tas' && x.id==='stone'+x.derece) ad=STONES[x.derece]?.name;
  if(x.tip==='muhur' && x.id==='seal') ad='Mühür Taşı';
  if(x.tip==='esya' && x.id==='gear') ad='Kademe eşyası';
  return ad ? {ad,ikon:'KorantSefer/'+x.id,derece:x.tip==='esya'?x.derece:-1} : null;
}

// Açık seferi okurken yeniden giriş veya ganimet sorgusu yapma.
// Öğretici de normal sefer de small_bandicoot kullanır. Kayıt ve motor girdisi değişmez.
function kulKurduGorunumu(p,b) {
  return b.mode==='stage' && b.ref==='1-1' && !b.opts?.tier &&
    !!p.tut && !p.tut.end && p.tut.s===1 && b.waves?.length===1 &&
    b.waves[0]?.length===1 && b.waves[0][0]?.mob==='small_bandicoot';
}
function kayitliSefer(p,b) {
  if(b.mode!=='stage' || (p.tut && !p.tut.end && p.tut.s<2)) return null;
  const tier=b.opts?.tier??0;
  if(!validTier(tier) || typeof b.ref!=='string' || !/^[1-9][0-9]?-[1-9][0-9]?$/.test(b.ref)) return null;
  const d=stageDef(b.ref,tier);
  if(!d || d.id!==b.ref) return null;
  return {baslik:'Sefer · '+d.id+' · '+STAGE_TIERS[tier].name,
    bolge:ZONES.find(z=>z.id===d.zone).name,rakip:d.name,simge:d.gate||d.mob,
    bolgeNo:d.zone,bolgeBossu:d.kind==='boss'};
}

// Sadece önizleme yolları. Giriş bedeli ve günlük hak kontrolü yeni seçimde yapılır.
function seferSonucu(p,r) {
  if(p.battle || (p.tut && !p.tut.end && p.tut.s<2) || !validTier(r.tier) ||
     typeof r.stage!=='string' || typeof r.win!=='boolean') return {};
  const yol='vs:'+r.tier+':'+r.stage;
  const d=seferTanimi(p,yol)?.d;
  if(!d) return {};
  const next=r.win && d.n<STAGES_PER_ZONE && stageDef(stageId(d.zone,d.n+1),r.tier);
  return {tekrar:d.kind==='boss'?'':yol,
    devam:next && CALC.stageOpen(p,next.id,r.tier)?'vs:'+r.tier+':'+next.id:''};
}

function seferTanimi(p,key) {
  const [tur,a,id]=key.split(':'), tier=Number(a);
  if(!validTier(tier) || !/^[1-9][0-9]?-[1-9][0-9]?$/.test(id) || key!==tur+':'+tier+':'+id) return null;
  const d=stageDef(id,tier);
  if(!d || d.id!==id || !CALC.stageOpen(p,id,tier)) return null;
  return {d,id,tier};
}

// Aşama ve düşman kimliğini kayıtlı ilerlemeden çöz. Ansiklopediden gelen kimlikle takas yapılamaz.
function izSecimi(p,key,rows,row) {
  const d=seferTanimi(p,key)?.d;
  const m=d?.kind==='boss'?MOBS[d.gate]:null;
  if(!m?.boss || !m.uniques?.length) return 'Takas kapalı';
  const boss=d.gate, adet=p.marks[boss]||0;
  const engel=adet<BOSS_PITY?(BOSS_PITY-adet)+' iz eksik':bagFull(p)?'Çanta dolu':'';
  for(const b of m.uniques) {
    const ad=esyaAdi(b), B=itemBase(b);
    const metin=m.name+' · '+BOSS_PITY+' iz karşılığında '+ad+' alınsın mı? Kalan iz '+(adet-BOSS_PITY)+'.';
    row(ad,engel||'Eşsiz · Sv. '+B.req+' · Seç',engel?null:{type:'boss.exchange',boss,b},'',engel?'':metin);
    rows[rows.length-1].ikon=kitapResim(b);
  }
  return 'İz Takası · '+m.name+' · '+adet+' / '+BOSS_PITY;
}

function seferDalgalari(d) {
  return soloWaves(d.waves,'stage').map(w=>w.map(x=>x.name).join(' · '));
}

function seferOnizle(p,key,now,data,row,link) {
  const secim=seferTanimi(p,key);
  if(!secim) return null;
  const {d,id,tier}=secim;
  const boss=d.kind==='boss', yildiz=starsOf(p,tier)[id]||0;
  const kalan=Math.max(0,ENERGY.dailyBattleCap-farmRuns(p));
  const engel=p.battle?'Savaş sürüyor':boss && !CALC.bossAvailable(p,id,tier)?'Hak bitti':
    !kalan?'Günlük sınır':bagFull(p)?'Çanta dolu':kesifActive(p,now)?'Keşif sürüyor':
    havCd(p,now)>0?'Av beklemesi':nobetLocked(p,now)?'Nöbet sürüyor':'';
  const hak=boss?(yildiz?'Günlük tek hak girişte kullanılır.':'İlk zafere kadar serbest deneme.'):
    yildiz!==3?'Seri savaş için 3 yıldız kazan.':p.lvl<UNLOCK.sweep?'Seri savaş Sv. '+UNLOCK.sweep+' ile açılır.':'';
  const bilgi=d.title+(hak?' · '+hak:'')+' · Sv. '+d.lvl+' · '+d.waves.length+' dalga · '+d.energy+' enerji';
  if(engel==='Av beklemesi') row(d.name,'Av beklemesi',null,'hizliAv');
  else row(d.name,engel||'Savaşa gir',engel?null:{type:'battle.start',stage:id,tier},'',bilgi);
  link('Karakter','karakter');
  if(boss && MOBS[d.gate]?.uniques?.length) {
    const adet=p.marks[d.gate]||0;
    row('İz Takası','İz Takası · '+adet+'/'+BOSS_PITY,null,adet>=BOSS_PITY?'izTakas:'+tier+':'+id:'');
  }
  if(!engel && !boss && yildiz===3 && p.lvl>=UNLOCK.sweep) {
    for(const n of [5,10]) row(d.name,'Seri ×'+n,{type:'battle.sweep',stage:id,tier,n},'',
      d.title+' · En çok '+n+' savaş. Her giriş '+d.energy+' enerji harcar. Kalan günlük hak '+kalan+'.');
  }
  // Veriyi yalnız isteğiyle aynı aşamadaysa göster. Olası düşüşleri kazanılmış eşyalara ekleme.
  const ganimet=data.stage===id && data.tier===tier && Array.isArray(data.loot)
    ? data.loot.slice(0,4).map(olasiGanimet).filter(Boolean):[];
  return {baslik:STAGE_TIERS[tier].name+' · '+id,rakip:d.name,kimlik:d.gate||d.mob,
    bilgi:'Sv. '+d.lvl+' · '+d.energy+' enerji',hak,yildiz,kalan,ganimet,
    dalgalar:seferDalgalari(d)};
}

function seriRaporu(p,r,n,row) {
  if(![5,10].includes(n) || !Number.isInteger(r.runs) || r.runs<1 || r.runs>n) return 'Seri savaş';
  const yuzde=100*r.xp/Math.max(1,xpNeed(p.lvl-r.levels));
  const xp=yuzde>=10?Math.floor(yuzde):yuzde.toFixed(yuzde>=1?1:2).replace('.',',');
  row(r.wins+' zafer · '+(r.runs-r.wins)+' yenilgi · '+p.energy+' enerji kaldı');
  row('+'+r.akce+' Akçe · +%'+xp+' XP'+(r.levels?' · +'+r.levels+' seviye':''));
  if(r.dailyCap) row('Günlük sefer hakkın bitti.');
  else if(r.bagFull) row('Çantan doldu.');
  else if(r.runs<n) row('Kalan savaşlar için enerjin yetmedi.');
  const oduller=odulSatirlari(r);
  for(const ad of oduller) row(ad);
  if(!oduller.length) row('Bu seride eşya düşmedi.');
  return 'Seri savaş · '+r.runs+'/'+n;
}
";
    }
}
