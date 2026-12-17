namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string TakvimKaynagi = @"
import { ONLINE,onlineOf,onlineNext,nextDayAt,nextWeekAt,nextMonthAt,CAL7,CAL28,monthDay,monthGot,cal7Ready,cal28Ready,
  WEEKLY,MONTHLY,WEEKLY_ALL,MONTHLY_ALL,weeklyProgress,monthlyProgress,
  periodRequired,periodDone,periodBonusReady,dailyClaimed,dailyBonusNeed } from './meta.js';
import { QUESTS,QUEST_ALL,havTokGain,hourOf } from './content.js';
import { RULES } from './rules.js';
import { blessDrops } from './nufus.js';

// Giriş saati TSİ, sıralama anahtarı world.js içindeki dört saatlik UTC dilimidir.
function akinPanosu(p,key,now,data,row,link) {
  const r=RULES.akin, saat=3600000, dilim=Math.floor(now/(4*saat));
  const acik=data.open===true, kalan=Math.max(0,3-data.used);
  const sinir=(Math.floor(now/saat)+(acik?1:4-hourOf(now)%4))*saat;
  const yeniSira=(dilim+1)*4*saat;
  const kesif=kesifActive(p,now), nobet=nobetLocked(p,now);
  let yenile=Math.min(sinir,yeniSira,nextDayAt(now));
  if(kesif) yenile=Math.min(yenile,p.kesif.end);
  if(nobet) yenile=Math.min(yenile,slotAt(p.nobet.br,p.nobet.start,now).end);
  const sayac=yenile===sinir?(acik?'Kapanışa':'Açılışa'):yenile===yeniSira?'Yeni sıralamaya':'Yenilenme';
  if(key==='akinSira') {
    row('Bu dönemin en iyi 10 puanı','Yenile',null,key);
    if(!data.top.length) row('Henüz puan kaydı yok.');
    data.top.forEach((x,i)=>row((i+1)+'. '+x.name+' · '+FACTIONS[x.faction].name+' · '+x.score+' puan'+(x.me?' · Sen':'')));
    return {baslik:'Akın sıralaması',yenile,sayac};
  }
  const engel=p.lvl<UNLOCK.arena?'Sv. '+UNLOCK.arena+' gerekli':p.battle?'Savaş sürüyor':
    nobet?'Nöbet sürüyor':kesif?'Keşif sürüyor':!kalan?'Hak bitti':!acik?'Kapalı':'';
  const hak='Günlük hak '+kalan+'/3 · 0 enerji';
  const acilis=String(hourOf(sinir)).padStart(2,'0')+':00 TSİ';
  row((acik?'Açık':'Açılış '+acilis)+' · '+hak,engel||'Katıl',engel?null:{type:'battle.start',mode:'akin'},'',
    'Akın · '+r.waves+' dalga · '+r.turnCap+' tur · '+hak+'\nBir hak kullanarak katılsın mı?');
  const a=p.pend?.akin;
  row(a && a.w===String(dilim)?'Dönem rekorun · '+a.s+' puan':'Bu dönemdeki en iyi puanlar','Sıralama',null,'akinSira');
  row(r.waves+' dalga · '+r.turnCap+' tur · Her yaratık +'+r.perKill+' puan · Tam zafer +'+r.win);
  row(r.stoneAt+' puanda İnce Taş · '+r.emberAt+' puanda ayrıca 1 Tav Közü');
  row('Her 20 puana 1 Şan · Her dört saatte bir, bir saat açık.');
  return {baslik:'Akın',yenile,sayac};
}

function yenilemeAni(key,now,p) {
  if(key.startsWith('kanDavasi:')) key='kanDavasi';
  if(key==='sezon'||key==='sezonSira'||key==='sezonSon'||key==='sezonGecmis')
    return Math.min(nextWeekAt(now),seasonEndAt(now));
  if(key.startsWith('asama:')) return nextDayAt(now);
  if(key==='anit'||key==='banner'||key.startsWith('avci:')||key.startsWith('avciBilgi:')||key.startsWith('vs:')) {
    let son=nextDayAt(now);
    if(kesifActive(p,now)) son=Math.min(son,p.kesif.end);
    if(key.startsWith('vs:') && havCd(p,now)>0) son=Math.min(son,p.hav.until);
    if(nobetLocked(p,now)) son=Math.min(son,slotAt(p.nobet.br,p.nobet.start,now).end);
    return son;
  }
  switch(key) {
    case 'profil': case 'unvan':
      return markTitles(p.arena?.mark,now).length?seasonEndAt(now):0;
    case 'anvil': return slotStart(slotOf(now)+1);
    case 'pazar': return pazarAcilis(p)>now?pazarAcilis(p):nextDayAt(now);
    case 'ilan': case 'benim': return nextDayAt(now);
    case 'balik': return p.premium?.until>now?Math.min(nextDayAt(now),p.premium.until):nextDayAt(now);
    case 'kanDavasi':
    case 'arena': {
      const bedelsiz=ucretsizMeydan(p), bitis=p.premium?.until;
      let son=nextDayAt(now);
      if(key==='arena'&&bedelsiz>now) son=Math.min(son,bedelsiz);
      if(bitis>now) son=Math.min(son,bitis);
      return son;
    }
    case 'hisar':
    case 'k_av': {
      const w=nextHisar(now);
      const son=Math.min(nextDayAt(now),now<w.start?w.start:w.end);
      if(key==='k_av') return son;
      const kesin=hisarWin(weekKey(now)).resolveAt;
      return now<kesin?Math.min(son,kesin):son;
    }
    case 'monthly': return nextMonthAt(now,p);
    case 'weekly': case 'k_dukkan': return nextWeekAt(now);
    case 'sandik': case 'quests': case 'takvim': case 'takvim:n7': case 'takvim:m28':
    case 'k_avSec': case 'k_avSira': case 'k_avSon':
    case 'k_gorev': case 'k_hazine': case 'meydanMarket': return nextDayAt(now);
    default: return 0;
  }
}

function odulMetni(drops) {
  const ad={akce:'Akçe',energy:'Enerji',yakut:'Yakut',seal:'Mühür Taşı',dust:'Örs Tozu',
    charm:'Muska',ember:'Köz',san:'Şan',avTok:'Hızlı Av jetonu'};
  return drops.map(d=>d.t==='gear'?'Rastgele ekipman':
    d.n+' '+(d.t==='stone'?STONES[d.g].name:ad[d.t]||'ödül')).join(' · ');
}

function sureSandiklari(p,now,row) {
  const o=onlineOf(p,now),siradaki=onlineNext(o);
  ONLINE.steps.forEach((s,i)=>{
    const ad=(i+1)+'. sandık · '+s.min+' dk · '+odulMetni(s.give);
    if(o.got.includes(i)) row(ad,'Alındı');
    else if(i!==siradaki) row(ad,'Sırada');
    else {
      const kalan=s.min*60000-o.ms;
      if(kalan<=0) row(ad,'Al',{type:'online.claim',i});
      else row(ad,'Sayılıyor',null,'','',(o.at||now)+kalan);
    }
  });
  return 'Oyun süresi sandıkları';
}

function takvim(p,now,secim,row,link) {
  const n=p.cal?.n7?.n||0,bugun=monthDay(now),alinan=monthGot(p,now);
  const hazir7=cal7Ready(p,now),hazir28=cal28Ready(p,now);
  const odul=(k,ad,veri,etiket)=>row(ad+' · '+odulMetni(veri),etiket||'Al',etiket?null:{type:'cal.claim',k});
  if(!secim) {
    if(n>=CAL7.length) row('İlk 7 gün','Tamamlandı');
    else {
      const i=hazir7?n:Math.max(0,n-1);
      odul('n7','İlk 7 gün · '+(i+1)+'. gün',CAL7[i],hazir7?'':'Alındı');
    }
    odul('m28','28 gün · '+(bugun+1)+'. gün',CAL28[bugun],hazir28?'':'Alındı');
    link('İlk 7 gün · '+n+'/'+CAL7.length+' ödül','takvim:n7');
    link('28 günlük takvim · '+alinan.length+'/'+CAL28.length+' ödül','takvim:m28');
    link('Oyun süresi sandıkları','sandik');
    link('Akın · Dört saatte bir','akin');
    link('Dünya Baskını · Cumartesi ve pazar','baskin');
    return 'Giriş takvimi';
  }
  if(secim==='n7') {
    row('Bir gün kaçırırsan sıradaki ödülünü kaybetmezsin.');
    CAL7.forEach((g,i)=>odul('n7',(i+1)+'. gün',g,i<n?'Alındı':i===n?(hazir7?'':'Yarın'):'Bekliyor'));
    return 'İlk 7 gün';
  }
  row('Yalnız bugünün ödülü alınabilir. Takvim 28 günde bir başa döner.');
  CAL28.forEach((g,i)=>odul('m28',(i+1)+'. gün',g,alinan.includes(i)?'Alındı':
    i<bugun?'Kaçtı':i===bugun&&hazir28?'':'Bekliyor'));
  return '28 günlük takvim';
}

function donemGorevleri(p,k,row) {
  const gun=k==='daily',hafta=k==='weekly',tur=gun?'quest':k;
  const zorunlu=periodRequired(p,k),biten=periodDone(p,k);
  const gereken=gun?dailyBonusNeed(p):zorunlu.length;
  const alinan=gun?dailyClaimed(p):zorunlu.filter(q=>biten[q.id]).length;
  const hazir=periodBonusReady(p,k)&&!biten.all;
  const toplu=blessDrops(p,gun?[QUEST_ALL]:hafta?WEEKLY_ALL:MONTHLY_ALL);
  if(gun&&!biten.all&&havTokGain(p)) toplu.push({t:'avTok',n:havTokGain(p)});
  row('Toplu ödül · '+alinan+'/'+gereken+' · '+odulMetni(toplu),
    biten.all?'Alındı':hazir?'Al':'Sürüyor',hazir?{type:tur+'.bonus'}:null);
  if(gun) {
    const g=RULES.gift;
    row('Günlük giriş · '+g.akce(p.lvl)+' Akçe · '+g.energy+' Enerji · '+g.yakut+' Yakut',
      p.daily.gift?'Alındı':'Al',p.daily.gift?null:{type:'daily.gift'});
  }
  for(const q of gun?QUESTS:hafta?WEEKLY:MONTHLY) {
    const n=(gun?CALC.questProgress:hafta?weeklyProgress:monthlyProgress)(p,q);
    const ek=!gun&&!zorunlu.includes(q)?'Ek · ':'';
    row(ek+q.name+' · '+n+'/'+q.need+' · '+odulMetni(blessDrops(p,[q.reward])),
      biten[q.id]?'Alındı':n>=q.need?'Al':'Sürüyor',
      !biten[q.id]&&n>=q.need?{type:tur+'.claim',id:q.id}:null);
  }
  return gun?'Günlük görevler':hafta?'Haftalık görevler':'Aylık görevler';
}
";
    }
}
