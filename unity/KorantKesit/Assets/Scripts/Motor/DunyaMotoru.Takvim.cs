namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string TakvimKaynagi = @"
import { ONLINE,onlineOf,onlineNext,nextDayAt,nextWeekAt,nextMonthAt,CAL7,CAL28,monthDay,monthGot,cal7Ready,cal28Ready,
  WEEKLY,MONTHLY,WEEKLY_ALL,MONTHLY_ALL,weeklyProgress,monthlyProgress,dailyBonusReady,weeklyReady,monthlyReady,
  periodRequired,periodDone,periodBonusReady,dailyClaimed,dailyBonusNeed } from './meta.js';
import { QUESTS,QUEST_ALL,HIZLI_AV_JETON,havTokGain,hourOf,WHEEL_FREE,WHEEL,SHARDS } from './content.js';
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
      let son=Math.min(nextDayAt(now),now<w.start?w.start:w.end);
      if(key==='k_av') {
        // Kuşatma satırının keşif/nöbet kilidi bitince menü yeniden çizilir.
        if(kesifActive(p,now)) son=Math.min(son,p.kesif.end);
        if(nobetLocked(p,now)) son=Math.min(son,slotAt(p.nobet.br,p.nobet.start,now).end);
        return son;
      }
      const kesin=hisarWin(weekKey(now)).resolveAt;
      return now<kesin?Math.min(son,kesin):son;
    }
    case 'bakim': return upkeepOf(p,now)?.until||0;
    case 'yakutKarti': return nextDayAt(now);
    case 'monthly': return nextMonthAt(now,p);
    case 'weekly': case 'k_dukkan': return nextWeekAt(now);
    case 'gunluk': case 'gorevOzet':
    case 'wheel': case 'sandik': case 'quests': case 'takvim': case 'takvim:n7': case 'takvim:m28':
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

function carkMenusu(p,key,row,link) {
  if(key!=='wheel') {
    const ucretsiz=key==='carkGunluk', liste=(ucretsiz?WHEEL_FREE:WHEEL).pool;
    const toplam=liste.reduce((a,x)=>a+x.w,0);
    if(ucretsiz) row('Hak birikmez. Çıkan eşya satılamaz.');
    else row('Bir çevirme için aynı türden '+WHEEL.cost+' parça gerekir.');
    for(const x of liste) {
      const oran=100*x.w/toplam;
      row(x.name,'%'+(Number.isInteger(oran)?oran:oran.toFixed(1).replace('.',',')));
    }
    return ucretsiz?'Günlük çark oranları':'Parça çarkı oranları';
  }
  const kalan=freeSpinLeft(p);
  const kilit=p.lvl<UNLOCK.wheel?'Sv. '+UNLOCK.wheel:p.items.length>=BAG_LIMIT?'Çanta dolu':'';
  const cevir=(ad,k,engel,uyari='')=>row(ad,engel||'Çevir',engel?null:{type:'wheel.spin',k},'',engel?'':uyari);
  cevir('Günlük ücretsiz hak · '+kalan+'/'+WHEEL_FREE.perDay,'free',kalan?kilit:'Kullanıldı');
  link('Ücretsiz ödüller ve oranlar','carkGunluk');
  for(const [k,ad] of Object.entries(SHARDS)) {
    const n=p.shards?.[k]||0,eksik=WHEEL.cost-n;
    cevir(ad+' · '+n+' adet',k,kilit||(eksik>0?eksik+' eksik':''),
      WHEEL.cost+' '+ad+' harcayarak çarkı çevirmek istiyor musun?');
  }
  link('Parça ödülleri ve oranlar','carkParca');
  if(p.items.length>=BAG_LIMIT) link('Çantada bir yer aç','canta');
  return 'Kader Çarkı';
}

// Hedef yalnız bir görünüm açar. Savaş ve eşya işlemleri kendi ekranlarında onaylanır.
function gorevYolu(p,id) {
  if(id==='win'||id==='boss') {
    for(const z of ZONES) if(z.open) for(let n=1;n<=STAGES_PER_ZONE;n++) {
      const asama=stageId(z.id,n);
      if(id==='win' && p.stages?.[asama]) continue;
      if(!CALC.stageOpen(p,asama)) continue;
      // Yalnız açık aşamalarda dalga tanımına bak.
      if(id==='boss' && (stageDef(asama).kind!=='boss' || !CALC.bossAvailable(p,asama))) continue;
      return ['Git','vs:0:'+asama];
    }
    if(id==='win' && p.lastStage && seferTanimi(p,'vs:0:'+p.lastStage)) return ['Git','vs:0:'+p.lastStage];
    return ['Sefer','sefer'];
  }
  const k={up:'anvil',break:'canta',arena:'arena',collect:'mine',spin:'wheel',chest:'sandik',
           fish:'balik',kesif:'kesif'}[id];
  if(!k) return ['Sürüyor',''];
  if(p.lvl<UNLOCK[k]) return ['Sv. '+UNLOCK[k],''];
  if(k==='kesif' && p.tut && !p.tut.end) return ['Öğretici','rehber'];
  return ['Git',k];
}

function gunlukHazir(p) {
  return QUESTS.filter(q=>CALC.questProgress(p,q)>=q.need && !p.daily.qdone?.[q.id]).length+
    (p.daily.gift?0:1)+(dailyBonusReady(p)?1:0);
}
// Şehirdeki rozet ana ve günlük teslimleri gösterir. Diğer dönemler defterde ayrı sayılır.
function sehirGorevSayisi(p) {
  return p.tut?.end && p.daily?.q?mqReady(p)+gunlukHazir(p):0;
}
// İzleyicide sıra sayıları bölünmez. Uzun anlatımlarda yapılacak işi göster.
function anaIstek(n) {
  const kisa={m04:'Vahran Ovası’nın 5. aşamasında kaptanı yen',
    m12:'Vahran Ovası’nın son Boss’unu yen',m13:'Meydan’da bir dövüş yap',
    m24:'Kül Geçidi’nin son Boss’unu yen',m25:'Kül Geçidi’nin 5. aşamasına ulaş',
    m26:'Toplam 100 düşman devir',m33:'Kızıl Bahar Meydanı’nın 1. aşamasını geç',
    m41:'Kızıl Bahar Meydanı’nı bitir',m56:'Sisli Çukur’da Adsız’ı yen'};
  return kisa[n.id]||String(n.acik||n.ad).split(';')[0].replace(/\.$/,'');
}
function sehirTakibi(p,now) {
  if(!p.tut?.end || !p.daily?.q) return null;
  const n=mqNextMain(p);
  function kart(ad,c,need,hazir,hedef,gorev='') {
    return {ad,etiket:hazir?'Ödül hazır':c+'/'+need,hazir,ilerleme:c/need,hedef,gorev};
  }
  const durum=n && mqState(p,n);
  const ana=n?kart(anaIstek(n),mqProg(p,n),n.need,durum==='ready',
    (durum==='open' && anaHedef(p,n))||'anaAdim:'+n.id):
    {ad:'Ana sefer tamam',etiket:'',ilerleme:1,hedef:'ana'};
  const liste=QUESTS.filter(q=>!p.daily.qdone?.[q.id]).map(q=>{
    const c=CALC.questProgress(p,q);
    return {q,c,hazir:c>=q.need};
  });
  liste.sort((a,b)=>b.hazir-a.hazir||b.c/b.q.need-a.c/a.q.need);
  const gunluk=liste.slice(0,4).map(({q,c,hazir})=>{
    const yol=hazir?'':gorevYolu(p,q.id)[1];
    return kart(q.name,c,q.need,hazir,yol||'quests',q.id);
  });
  return {ana,gunluk,hazir:liste.filter(x=>x.hazir).length,son:nextDayAt(now)};
}
function gorevOzeti(p,rows,row) {
  function kart(tur,ad,n,hedef,alindi,yol,id) {
    const durum=alindi?'Alındı':n>=hedef?'Ödül hazır':n+'/'+hedef;
    row(ad,tur+' · '+durum,null,yol);
    const satir=rows[rows.length-1];
    satir.ilerleme=alindi?1:Math.min(1,n/hedef);
    if(id) satir.gorev=id;
  }
  const ana=mqNextMain(p);
  if(ana) {
    const git=mqState(p,ana)==='open'?anaHedef(p,ana):'';
    kart('Ana görev',ana.ad,mqProg(p,ana),ana.need,false,git||'anaAdim:'+ana.id);
  } else kart('Ana görev','Ana sefer tamamlandı',1,1,true,'ana');
  for(const [k,ad,liste,ilerleme] of [
    ['daily','Günlük',QUESTS,CALC.questProgress],
    ['weekly','Haftalık',WEEKLY,weeklyProgress],
    ['monthly','Aylık',MONTHLY,monthlyProgress]
  ]) {
    const bitti=periodDone(p,k);
    for(const q of liste) {
      // Günlük bonus zinciri kendi dönem panosunda kalır.
      if(k!=='daily' && q.id==='daily') continue;
      kart(ad,q.name,ilerleme(p,q),q.need,!!bitti[q.id],k==='daily'?'quests':k,q.id);
    }
  }
  return 'Görev Defteri · Tüm görevler';
}

function donemGorevleri(p,k,row,rows) {
  const gun=k==='daily',hafta=k==='weekly',tur=gun?'quest':k;
  const zorunlu=periodRequired(p,k),biten=periodDone(p,k);
  const gereken=gun?dailyBonusNeed(p):zorunlu.length;
  const alinan=gun?Math.min(gereken,dailyClaimed(p)):zorunlu.filter(q=>biten[q.id]).length;
  const hazir=periodBonusReady(p,k)&&!biten.all;
  const toplu=blessDrops(p,gun?[QUEST_ALL]:hafta?WEEKLY_ALL:MONTHLY_ALL);
  if(gun&&!biten.all&&havTokGain(p)) toplu.push({t:'avTok',n:havTokGain(p)});
  row('Toplu ödül · '+alinan+'/'+gereken+' · '+odulMetni(toplu),
    biten.all?'Alındı':hazir?'Al':'Sürüyor',hazir?{type:tur+'.bonus'}:null);
  if(gun) {
    const g=RULES.gift;
    row('Günlük giriş · '+g.akce(p.lvl)+' Akçe · '+g.energy+' Enerji · '+g.yakut+' Yakut',
      p.daily.gift?'Alındı':'Al',p.daily.gift?null:{type:'daily.gift'});
    const jeton=(p.avTok||0)+'/'+HIZLI_AV_JETON.tavan;
    const aciklama=!biten.all&&!havTokGain(p)?' · Jeton dolu, yalnız Yakut alırsın.':'';
    row('Hızlı Av jetonu · '+jeton+aciklama,'Hızlı Av',null,'hizliAv');
    row(QUESTS.length+' görevden '+gereken+' ödül alman yeterli. Giriş ödülü sayılmaz.');
  } else if(zorunlu.length!==(hafta?WEEKLY:MONTHLY).length) {
    row('Ek görevler toplu ödül için gerekli değildir.');
  }
  for(const q of gun?QUESTS:hafta?WEEKLY:MONTHLY) {
    const n=(gun?CALC.questProgress:hafta?weeklyProgress:monthlyProgress)(p,q);
    const ek=!gun&&!zorunlu.includes(q)?'Ek · ':'';
    const ad=ek+q.name+' · '+n+'/'+q.need+' · '+odulMetni(blessDrops(p,[q.reward]));
    if(biten[q.id]) row(ad,'Alındı');
    else if(n>=q.need) row(ad,'Al',{type:tur+'.claim',id:q.id});
    else if(q.id==='daily') row(ad,(q.need-n)+' gün kaldı');
    else {
      const [etiket,hedef]=gorevYolu(p,q.id);
      row(ad,etiket,null,hedef);
    }
    rows[rows.length-1].gorev=q.id;
  }
  return gun?'Günlük görevler':hafta?'Haftalık görevler':'Aylık görevler';
}
";
    }
}
