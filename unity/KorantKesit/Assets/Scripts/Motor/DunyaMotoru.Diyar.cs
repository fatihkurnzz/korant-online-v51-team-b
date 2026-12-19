namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string DiyarKaynagi = @"
import { ZONES,zoneStages,stageId,STAGES_PER_ZONE } from './zones.js';
import { STAGE_TIERS,starsOf,validTier,CLIMB,markTitles,seasonTitle,seasonEndAt } from './pvp.js';
import { KESIF,kesifDone,kesifActive } from './kesif.js';
import { premTier } from './state.js';
import { UNLOCK } from './content.js';
import { KULE } from './kule.js';
import { MQ,MQ_BY,MQ_CHAPTERS,mqState,mqProg,mqNext,mqNextMain,mqReady,mqCanGo,mqMinLevel } from './anagorev.js';
import { DESTAN,chapterOpen,chapterDone,needsBattle,otherFaction,destanOf } from './destan.js';
import { ACH,achHeld,achTitle } from './meta.js';
import { FRAMES,frameOf } from './rankper.js';
import { TERR, zoneBonusText, zoneWinner } from './realm.js';
import { NUFUS, blessed } from './nufus.js';
// Seçim ham kayıtta kalır. Profil ve kendi sıralama satırında yalnız
// hâlâ hak edilen unvanı göster, diğer oyuncuların kaydını yorumlama.
function gorunenUnvan(p,now){
  const id=p.ach?.title;
  const etkin=id && (seasonTitle(id)?markTitles(p.arena?.mark,now).includes(id):achHeld(p,id)>0);
  return etkin && achTitle(id)||'';
}
function portreBilgisi(p,now){
  const secim=p.avatar, id=typeof secim==='string'?secim.slice(2):'';
  const yaratik=secim==='m:'+id && Object.hasOwn(MOBS,id) && Object.hasOwn(p.codex||{},id) && p.codex[id];
  const sinif=clsOf(p), kaplama=frameOf(p), unvan=p.ach?.title;
  const sezon=markTitles(p.arena?.mark,now).includes(unvan)?unvan:'';
  return {portre:yaratik?secim:'h:'+sinif,portreAdi:yaratik?MOBS[id].name:CLASSES[sinif].name,
    kaplama:kaplama && Object.hasOwn(FRAMES,kaplama)?kaplama:'',sezon,sezonSon:sezon?seasonEndAt(now):0,
    kademe:premTier(p,now),uyelikSon:p.premium?.until||0};
}

const seferKademesi=(p,t)=>validTier(t) && CALC.tierOpen(p,t)?t:0;
const diyarHalki=f=>FACTIONS[f]?.name || 'Sahipsiz';
function diyarHaritasi(p,key,now,data,row,link) {
  const m=data.harita?JSON.parse(data.harita):data;
  if(!m.zones || !m.endsAt) return {baslik:'Harita yüklenemedi',yenile:0};
  const sayfa={yenile:m.endsAt,sayac:'Hafta bitimi'};
  if(key==='diyarNufus') {
    const n=m.nufus;
    row('Denge ölçütü · '+(n.by==='act'?'Etkin oyuncular':'Kayıtlı oyuncular'));
    for(const f of ['sancak','ocak']) row(diyarHalki(f)+' · '+n.reg[f]+' kayıtlı · '+n.act[f]+' etkin');
    row(n.minor?'Bereket · '+diyarHalki(n.minor):'Halklar dengede · Bereket yok');
    row('Bereket · Deneyim +%'+NUFUS.xp+' · Akçe +%'+NUFUS.akce);
    row(blessed(p)?'Karakterinde Bereket etkin.':'Karakterinde Bereket etkin değil.');
    row('Yeni kayıt · '+(n.closed?diyarHalki(n.closed)+' dolu':'İki halk da açık'));
    row('Etkin oyuncu sayısı '+NUFUS.minTotal+' olunca denge etkin nüfusa göre hesaplanır.');
    const guncel=(p.nufus?.at||0)+NUFUS.refreshMs;
    if(guncel>now && guncel<m.endsAt) { sayfa.yenile=guncel; sayfa.sayac='Güncelleme'; }
    return {...sayfa,baslik:'Nüfus ve Bereket'};
  }
  if(key==='diyarDurum') {
    row('Bu hafta '+m.mine.wins+' zafer · '+(m.mine.active?'Etkin oyuncusun':TERR.activeWins+' zaferde etkin olursun'));
    row('Etkin savaşçı · Elentha '+m.act.sancak+' · Kragmir '+m.act.ocak);
    link('Nüfus ve Bereket','diyarNufus');
    for(const z of m.zones) {
      const s=z.score, lider=zoneWinner(s.ocak,s.sancak,z.owner);
      row(z.name+' · '+diyarHalki(z.owner)+'\n'+zoneBonusText(z.id)+(z.owner===p.faction?' · Sende etkin':''));
      row('Elentha '+s.sancak+' · Kragmir '+s.ocak+'\n'+
        (s.sancak===s.ocak?'Eşitlik · Hâkimiyet değişmez':'Önde · '+diyarHalki(lider)));
      if(z.last) row('Geçen hafta · Elentha '+z.last.sancak+' · Kragmir '+z.last.ocak);
    }
    row('Yaratık '+TERR.pts.mob+' · Kapı '+TERR.pts.gate+' · Boss '+TERR.pts.boss+' zafer puanı');
    row('Bölge puanı = 1000 × zafer puanı / etkin savaşçı sayısı (en az '+TERR.minPop+').');
    row('Hafta bittiğinde yüksek puanlı halk bölgeyi alır. Eşitlikte sahip değişmez.');
    return {...sayfa,baslik:'Bölge hâkimiyeti'};
  }
  const tier=seferKademesi(p,data.kademe), bolgeler=[];
  for(const z of ZONES) {
    const kayit=m.zones.find(a=>a.id===z.id);
    if(!kayit) continue;
    const acik=z.open && CALC.stageOpen(p,stageId(z.id,1),tier);
    const ad=z.name,sahip=kayit.owner||'',durum=diyarHalki(sahip),bonus=zoneBonusText(z.id);
    const hedef=acik?'asama:'+tier+':'+z.id:'';
    bolgeler.push({id:z.id,ad,sahip,durum,bonus,hedef});
    row(ad+' · '+durum+'\n'+bonus,acik?'Gir':'Kilitli',null,hedef);
  }
  link('Bölge hâkimiyeti','diyarDurum');
  link('Nüfus ve Bereket','diyarNufus');
  return {...sayfa,baslik:'Diyar Haritası · '+STAGE_TIERS[tier].name,bolgeler};
}

// Bölüm sırası yalnız görünüm içindir. Ön koşullar ve teslim hakkı ortak görev ağacındadır.
function esyaEldenCikar(n) { return n.id==='m06'||n.id==='m35'; }
function anaHedef(p,n) {
  if(!mqCanGo(p,n)) return '';
  if(n.go==='gate') {
    const z={m04:1,m12:1,m24:2,m25:2,m28:2,m33:3,m36:3,m40:3,m41:3,m45:4,m48:4,m50:4,m52:4,m56:4}[n.id];
    return z && CALC.stageOpen(p,stageId(z,1))?'asama:0:'+z:'sefer';
  }
  if(n.id==='m02'||esyaEldenCikar(n)) return 'canta';
  return {party:'karakter',anvil:'anvil',mine:'mine',quests:'quests',market:'pazar',wheel:'wheel',
    hall:'sanDukkan',meydan:'arena',clan:'klan',partyPath:'uzman',dungeons:'zindan',destan:'destan'}[n.go]||'';
}

function anaTakip(p,row) {
  const n=mqNext(p);
  if(!n) {row('Tüm ana görevlerin ödülleri alındı.');return;}
  const durum=mqState(p,n);
  const git=durum==='open'?anaHedef(p,n):'';
  row('Sıradaki · '+n.ad+' · '+mqProg(p,n)+'/'+n.need,durum==='ready'?'Ödül hazır':git?'Göreve git':'İncele',
      null,git||'anaAdim:'+n.id);
}

function anaGorevler(p,key,row,link) {
  const durum=n=>mqState(p,n);
  const adim=n=>'anaAdim:'+n.id;
  const bolum=c=>c.id+'. '+c.name;
  const adimSatiri=n=>{
    const st=durum(n);
    const ilerleme=st==='done'||st==='locked'?'':' · '+mqProg(p,n)+'/'+n.need;
    row(n.ad+ilerleme,{done:'Alındı',locked:'Kilitli',open:'İncele',ready:'Ödül hazır'}[st],null,adim(n));
  };
  if(key==='ana') {
    const alinan=MQ.filter(n=>durum(n)==='done').length;
    const sirada=mqNext(p),hazir=mqReady(p);
    if(sirada) row('Sıradaki · '+sirada.ad,'İncele',null,adim(sirada));
    else row('Bütün görevleri tamamladın.');
    row('Teslime hazır · '+hazir+' görev',hazir?'Göster':'Yok',null,hazir?'anaHazir':'');
    for(const c of MQ_CHAPTERS) {
      const liste=MQ.filter(n=>n.ch===c.id);
      const say=st=>liste.filter(n=>durum(n)===st).length;
      const kalan=say('ready');
      row(bolum(c)+' · '+say('done')+'/'+liste.length,kalan?kalan+' hazır':'Aç',null,'anaBolum:'+c.id);
    }
    return 'Ana görevler · '+alinan+'/'+MQ.length;
  }
  if(key==='anaHazir') {
    const liste=MQ.filter(n=>durum(n)==='ready');
    for(const n of liste) adimSatiri(n);
    if(!liste.length) row('Bekleyen ödülün yok.');
    return 'Hazır ödüller · '+liste.length;
  }
  const c=MQ_CHAPTERS.find(x=>key==='anaBolum:'+x.id);
  if(c) {
    row(c.desc);
    for(const n of MQ) if(n.ch===c.id) adimSatiri(n);
    return bolum(c);
  }
  const n=MQ.find(x=>key===adim(x));
  if(!n) return 'Geçersiz görev';
  const st=durum(n), gruplar={sefer:'Ana yol',rehber:'Rehber',istege_bagli:'İsteğe bağlı',destan_baglantisi:'Destan'};
  const ch=MQ_CHAPTERS.find(x=>x.id===n.ch);
  const odul=odulMetni(blessDrops(p,n.reward));
  row(bolum(ch)+' · '+gruplar[n.group],st==='done'?'Alındı':st==='locked'?'Kilitli':mqProg(p,n)+'/'+n.need);
  if(n.id==='m03') {
    row('2. seviyeden itibaren bir nitelik puanı dağıt.');
    row('10. seviyede açılan yetenek ağacına puan vermek de sayılır.');
  } else if(esyaEldenCikar(n)) {
    row('Çantadan toplam '+n.need+' eşya parçala ya da sat.');
    row(typeof ESYA.parcalaBeklenen==='function'
      ? 'Parçala ile akçe kazanırsın. Bileği taşı da çıkabilir.'
      : 'Parçala ile Örs Tozu kazanırsın.');
    row('Sat ile akçe kazanırsın.');
  } else row(n.acik.replace('Kapı → Zindanlar','Zindanlar'));
  row(st==='done'?'Ödül alındı · '+odulMetni(n.reward)+' (temel)':('Ödül · '+odul),st==='ready'?'Ödülü al':'',st==='ready'?{type:'mq.claim',id:n.id}:null);
  if(st==='done') {
    const sonra=mqNext(p);
    if(sonra) row('Sıradaki · '+sonra.ad,'İncele',null,adim(sonra));
    else row('Tüm görevlerin ödülleri alındı.');
  } else if(st==='locked') {
    for(const id of n.pre) if(durum(MQ_BY[id])!=='done') link('Önce · '+MQ_BY[id].ad,'anaAdim:'+id);
  } else {
    const hedef=anaHedef(p,n);
    if(hedef) row('Görev hedefine git','Git',null,hedef);
    else if(p.lvl<mqMinLevel(n)) row('Görev hedefi '+mqMinLevel(n)+'. seviyede açılır.');
    else if(n.go==='destan') row('Önceki Destan bölümlerini bitir.');
  }
  return n.ad;
}

function destanMenusu(p,key,row,link) {
  const d=destanOf(p);
  if(key==='destan'){
    for(const c of DESTAN){
      const ad=c.roman+' · '+c.name;
      if(chapterOpen(p,c.id)) link(ad+(chapterDone(p,c.id)?' · Tamamlandı':''),'bolum:'+c.id);
      else row(ad,p.lvl<c.lvl?'Sv. '+c.lvl+' · Kilitli':'Önce '+DESTAN[c.id-2].roman+'. bölüm');
    }
    return 'Destan · '+DESTAN.filter(c=>chapterDone(p,c.id)).length+' / '+DESTAN.length;
  }
  const [k,id,b]=key.split(':'), c=DESTAN.find(x=>String(x.id)===id);
  if(!c || !chapterOpen(p,c.id)) return 'Kilitli bölüm';
  const done=chapterDone(p,c.id), ani=k==='ani', son=k==='destanSon';
  if(k==='bilmece'){
    const iz=c.kind==='trail';
    if(!c.puzzle || b===undefined || key!=='bilmece:'+id+':'+b || b.length>=c.puzzle.length ||
        [...b].some((x,i)=>!c.puzzle[i].opts.some((_,j)=>String(j)===x) || (iz && +x!==c.puzzle[i].a)))
      return 'Geçersiz adım';
    const q=c.puzzle[b.length];
    row(q.q);
    q.opts.forEach((text,i)=>{
      const picks=b+i;
      if(iz && i!==q.a) row(text,'Seç',null,'izYanlis');
      else if(picks.length<c.puzzle.length) row(text,'Seç',null,'bilmece:'+id+':'+picks);
      else row(text,'Seç',{type:'destan.solve',id:c.id,picks:[...picks].map(Number)});
    });
    return c.name+' · '+(b.length+1)+' / '+c.puzzle.length;
  }
  if(key!==k+':'+id || (!done && (ani||son))) return 'Anı kilitli';
  const f=ani?otherFaction(p.faction):p.faction, tale=c.tale[f];
  const lines=son?tale.outro:done?[...tale.intro,...tale.outro]:tale.intro;
  const hikaye={resim:c.id,ani:done&&!ani?'ani:'+id:'',
    alt:ani?'Öteki halkın anısı':done?'Tamamlandı · Ödül alındı':'İlk bitiriş · '+odulMetni(c.reward)};
  lines.forEach((line,i)=>{
    const sayfa=(etiket,hedef='',komut=null,uyari='')=>row(line,etiket,komut,hedef,uyari,0,undefined,undefined,hikaye);
    if(i+1<lines.length) sayfa('İlerle','destanIleri');
    else if(ani || son) sayfa('Bölümlere dön','destanaDon');
    else if(c.puzzle && (!needsBattle(c) || !d.pz[id]))
      sayfa(done?'Yeniden çöz':c.kind==='trail'?'İz sür':c.kind==='runes'?'Rünleri oku':'Bulmacayı çöz','bilmece:'+id+':');
    else sayfa(done?'Yeniden savaş':'Savaşa gir','',{type:'battle.start',mode:'destan',ch:c.id},
      done?'Bu savaşta tekrar ödül verilmez. Başlansın mı?':c.name+' · Savaşa girilsin mi?');
  });
  return c.roman+' · '+c.name+' · '+FACTIONS[f].name;
}
function diyar(p,key,now,row,link,data) {
  const [k,a,b]=key.split(':'), tier=Number(a), z=Number(b);
  switch(k){
    case 'yol':
      link('Sefer','sefer');link('Keşif','kesif');link('Zindanlar','zindan');link('Meydan','arena');
      return 'Yolculuk';
    case 'sefer': {
      const secili=seferKademesi(p,data.kademe);
      for(const t of STAGE_TIERS) {
        if(CALC.tierOpen(p,t.id)) {
          const yildiz=starsOf(p,t.id);
          let puan=0;
          for(const z of ZONES) for(let i=1;i<=STAGES_PER_ZONE;i++) {
            const n=yildiz[stageId(z.id,i)];
            if(Number.isInteger(n)&&n>0&&n<=3) puan+=n;
          }
          row(t.name+' · '+puan+'/'+(ZONES.length*STAGES_PER_ZONE*3)+' yıldız',t.id===secili?'Devam et':'Aç',null,'bolge:'+t.id);
        }
        else {
          const onceki=STAGE_TIERS[t.id-1], son=stageId(ZONES[ZONES.length-1].id,STAGES_PER_ZONE);
          const bitmis=onceki && starsOf(p,onceki.id)[son];
          row(t.name+' · '+(bitmis?'Sv. '+t.lvl+' gerekli':onceki.name+' zorluğunu tamamla'),'Kilitli');
        }
      }
      link('Hızlı Av','hizliAv');
      link('Diyar Haritası · '+STAGE_TIERS[secili].name,'diyarHarita');
      return 'Sefer · '+STAGE_TIERS[secili].name;
    }
    case 'bolge':
      if(!validTier(tier)||key!=='bolge:'+tier) return 'Geçersiz zorluk';
      for(const x of ZONES){
        const acik=x.open && CALC.stageOpen(p,stageId(x.id,1),tier);
        const yildiz=starsOf(p,tier);
        let n=0;
        for(let i=1;i<=STAGES_PER_ZONE;i++) if(yildiz[stageId(x.id,i)]) n++;
        row(x.name+' · '+n+'/'+STAGES_PER_ZONE,acik?'Gir':'Kilitli',null,acik?'asama:'+tier+':'+x.id:'');
      }
      return STAGE_TIERS[tier].name+' · Bölgeler';
    case 'asama': {
      const zone=ZONES.find(x=>x.id===z);
      if(!zone?.open || !validTier(tier) || key!=='asama:'+tier+':'+z) return 'Geçersiz sefer';
      const yildiz=starsOf(p,tier);
      for(const d of zoneStages(z,tier)){
        const s=yildiz[d.id]||0, boss=d.kind==='boss', acik=CALC.stageOpen(p,d.id,tier);
        const bitti=boss && !CALC.bossAvailable(p,d.id,tier);
        const tur=boss?'Boss · ':d.kind==='gate'?'Kapı · ':'';
        const ad=d.n+'. '+tur+d.name+' · '+d.energy+' enerji'+(s?' · '+s+' yıldız':'');
        if(!acik || bitti) {
          const takas=acik && (p.marks[d.gate]||0)>=BOSS_PITY && MOBS[d.gate]?.uniques?.length;
          row(ad,!acik?'Kilitli':takas?'İz Takası':'Hak bitti',null,takas?'vs:'+tier+':'+d.id:'');
          continue;
        }
        row(ad,'Karşılaş',null,'vs:'+tier+':'+d.id);
      }
      return zone.name+' · '+STAGE_TIERS[tier].name;
    }
    case 'zindan':
      if(p.lvl<UNLOCK.seal) row('Mühürlü Oda','Sv. '+UNLOCK.seal);
      else link('Mühürlü Oda · '+(p.seals||0)+' Mühür Taşı','seal');
      if(p.lvl<UNLOCK.well) row('Avcı Seferi','Sv. '+UNLOCK.well);
      else link('Avcı Seferi · Rota seç','avci:000');
      link('Yeraltı Ocağı · '+CLIMB.floors+' kat · Kat başına '+CLIMB.energy+' enerji','yerAlti');
      link('Gök Yarığı · Cumartesi ve pazar','rift');
      link('Kül Kulesi · Kat '+((p.kule||0)+1)+' · '+KULE.energy+' enerji','kule');
      link('Şaman Yashka · Kristal Nöbeti','nobet');
      link('Şaman Yashka · '+ANIT.name,'anit');
      link('Akın · Dalga yarışı','akin');
      link('Dünya Baskını · Hafta sonu','baskin');
      link('Taş Yemini · Haftalık ortak baskın','monument');
      return 'Zindanlar';
    case 'yashka':
      link(NOBET.name+' · Kül Kristali’ni koru','nobet');
      link(ANIT.name+' · '+ANIT.mon,'anit');
      return 'Şaman Yashka';
    case 'bannerKurallar':
      row('Her iki takımda dört sınıftan birer kahraman bulunur. Üç müttefikin otomatik oynar.');
      row('Üç kontrol noktasının her biri için ayrı bir raunt oynanır. İki nokta alan kazanır.');
      row('Raunt en fazla 80 hamle sürer. Süre dolduğunda ortalama kalan can oranı yüksek olan taraf kazanır.');
      row('Eşitlikte nokta iki tarafa da yazılmaz. İki nokta alan olmazsa savaş berabere biter.');
      row('Yeni rauntta takımın yenilenir. Düşenler geri döner ve beceriler hazır olur.');
      row('Savaş sonunda 10 Şan ve aldığın her nokta için 20 Şan daha kazanırsın.');
      return 'Sancak Savaşı · Kurallar';
    case 'anitKurallar':
      row(ANIT.side+' kişilik iki takım · '+ANIT.rounds+' raunt. Her canlı kahraman rauntta bir kez oynar.');
      row('İki taraf da anıta saldırabilir. Diğer kahramanları yapay zekâ yönetir.');
      row('Rakip başına 1 puan ve +'+ANIT.reward.perKill+' Şan. Düşen kahraman '+ANIT.respawn+' raunt sonra tam canla döner.');
      row('Anıt her '+ANIT.regenEvery+' rauntta canının %'+Math.round(ANIT.regenPct*100)+'’ini yeniler.');
      row('Anıt yıkılırsa toplam anıt hasarının en az %50,1’ini veren taraf kazanır.');
      row('Bu eşik aşılmazsa veya anıt ayaktaysa önce puana, eşitlikte anıt hasarına bakılır.');
      row('Hasar da eşitse savunan takım kazanır.');
      return ANIT.mon+' · Kurallar';
    case 'destan': case 'bolum': case 'bilmece': case 'ani': case 'destanSon':
      return destanMenusu(p,key,row,link);
    case 'gunluk':
      anaTakip(p,row);
      link('Tüm görevler','gorevOzet');
      link('Ana görevler · '+mqReady(p)+' ödül hazır','ana');
      link('Günlük görevler · '+gunlukHazir(p)+' ödül hazır','quests');
      link('Haftalık görevler · '+weeklyReady(p)+' ödül hazır','weekly');
      link('Aylık görevler · '+monthlyReady(p)+' ödül hazır','monthly');
      link('Giriş takvimi','takvim');link('Oyun süresi sandıkları','sandik');link('Başarımlar ve unvanlar','unvan');link('Topluluk','sosyal');
      return 'Görev Defteri';
    case 'ana': case 'anaHazir': case 'anaAdim': case 'anaBolum':
      return anaGorevler(p,key,row,link);

    case 'sandik': return sureSandiklari(p,now,row);
    case 'takvim': return takvim(p,now,a,row,link);
    case 'profil': {
      const cerceve=frameOf(p);
      const ad=cerceve && (Object.hasOwn(FRAMES,cerceve)?FRAMES[cerceve]:'Kayıtlı çerçeve');
      link('Portre · '+portreBilgisi(p,now).portreAdi,'portre');
      link('Unvan · '+(gorunenUnvan(p,now)||'Yok'),'unvan');
      link('Çerçeve · '+(ad||'Otomatik'),'cerceve');
      link('Ekipman · Sv. '+itemLevel(p),'ekipman');
      link('Kariyer · '+rankName(rankIdx(p)),'kariyer');
      link('Yetenekler ve savaş düzeni','skills');
      link('Uzmanlık yolları','uzman');
      link('Nitelikler','nitelik');
      return p.name+' · Profil';
    }
    case 'portre': {
      const secili=portreBilgisi(p,now).portre;
      const ekle=(id,ad)=>row(ad,id===secili?'Seçili':'Seç',id===secili?null:{type:'profile.avatar',id},'','',0,id);
      ekle('h:'+clsOf(p),CLASSES[clsOf(p)].name);
      for(const id of Object.keys(p.codex||{}))
        if(p.codex[id] && Object.hasOwn(MOBS,id)) ekle('m:'+id,MOBS[id].name);
      return 'Portre seçimi';
    }
    case 'cerceve': {
      const secili=frameOf(p),haklar=p.rk?.fr||[];
      // Mevcut haklar önce gelir. Arşivdeki kaplamalar yalnızca önizlenir.
      for(const varMi of [true,false]) for(const [id,ad] of Object.entries(FRAMES)){
        if(haklar.includes(id)!==varMi) continue;
        const etkin=id===secili;
        const etiket=varMi?(etkin?'Kaldır':'Seç'):(id==='ty'?'Kilitli':'Arşiv');
        row(ad,etiket,varMi?{type:'rank.frame',id:etkin?null:id}:null,'','',0,'',id);
      }
      if(secili && !Object.hasOwn(FRAMES,secili))
        row('Kayıtlı çerçeve','Kaldır',{type:'rank.frame',id:null});
      if(haklar.some(id=>id!==secili && !Object.hasOwn(FRAMES,id)))
        row('Bu sürümde gösterilemeyen çerçeve','Kayıtlı');
      return 'Profil çerçeveleri';
    }
    case 'unvan': {
      row('Başarımlar · '+basarimToplam(p,ACH).ad,'Hedefler',null,'basarim');
      link('Kalıcı bonuslar','basarimBonus');
      link('Vahran Koleksiyonu','kitapKoleksiyon');
      row('Koleksiyon ödülleri',KOL.collectionRewardReady(p)+' hazır',null,'koleksiyonOdul');
      for(const id of markTitles(p.arena?.mark,now)){
        const aktif=id===p.ach?.title;
        row(seasonTitle(id)+' · Bu sezon',aktif?'Kaldır':'Seç',{type:'season.title',id:aktif?null:id});
      }
      const acik=ACH.filter(x=>achHeld(p,x.id)>0);
      for(const x of acik){
        const aktif=x.id===p.ach?.title;
        row(x.title+' · '+achHeld(p,x.id)+'/'+x.tiers.length,aktif?'Kaldır':'Seç',{type:'title.set',id:aktif?null:x.id});
      }
      for(const x of ACH) if(!achHeld(p,x.id)) row(x.title+' · Kilitli','Hedefi gör',null,'basarimHedef:'+x.id);
      return 'Başarımlar ve unvanlar · '+acik.length+'/'+ACH.length;
    }
    default: return topluluk(p,key,now,row,link,data);
  }
}
";
    }
}
