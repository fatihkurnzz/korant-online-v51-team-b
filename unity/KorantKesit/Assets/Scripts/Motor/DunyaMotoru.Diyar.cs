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
import { YEMIN } from './yemin.js';
import { DRINKS,hanOf } from './han.js';
import { COMPANIONS,ahirOf,feedCost,MAX_LV } from './ahir.js';
import { kbOffers,kbPeriod,kbEnds } from './karaborsa.js';
import { MQ,mqState,mqProg } from './anagorev.js';
import { DESTAN,chapterOpen,chapterDone,needsBattle } from './destan.js';
import { ACH,achHeld,achTitle } from './meta.js';
import { FRAMES,frameOf } from './rankper.js';
import { TERR, zoneBonusText, zoneWinner } from './realm.js';
import { NUFUS, blessed } from './nufus.js';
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
        if(!acik || bitti) { row(ad,!acik?'Kilitli':'Hak bitti'); continue; }
        row(ad,'Karşılaş',null,'vs:'+tier+':'+d.id);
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
      if(p.lvl<UNLOCK.well) row('Avcı Seferi','Sv. '+UNLOCK.well);
      else link('Avcı Seferi · Rota seç','avci:000');
      savas('Derin Ocak · Kat '+(p.depth+1)+' · '+CLIMB.energy+' enerji','depth',UNLOCK.depth);
      savas('Gök Yarığı · Hafta sonu','rift',UNLOCK.rift);
      savas('Kül Kulesi · Kat '+((p.kule||0)+1)+' · '+KULE.energy+' enerji','kule',KULE.unlock);
      link('Şaman Yashka · Kristal Nöbeti','nobet');
      link('Şaman Yashka · '+ANIT.name,'anit');
      link('Akın · Dalga yarışı','akin');
      link('Dünya Baskını · Hafta sonu','baskin');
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
        const ad=(x.name||esyaAdi(x.give.b))+' · '+x.price+' Yakut';
        if(p.kb?.per===kbPeriod(now)&&p.kb.got.includes(x.i)) row(ad,'Alındı');
        else row(ad,'Satın al',{type:'karaborsa.buy',i:x.i},'',ad,kbEnds(now));
      }
      return 'Karaborsa · '+p.yakut+' Yakut';
    case 'gunluk':
      link('Ana görevler','ana');link('Günlük görevler','quests');link('Haftalık görevler','weekly');
      link('Aylık görevler','monthly');link('Giriş takvimi','takvim');link('Oyun süresi sandıkları','sandik');link('Başarımlar ve unvanlar','unvan');link('Topluluk','sosyal');
      return 'Görev Defteri';
    case 'ana':
      for(const n of MQ){
        const st=mqState(p,n);
        if(st==='locked'||st==='done') continue;
        row(n.ad+' · '+n.acik+' · '+mqProg(p,n)+'/'+n.need,st==='ready'?'Al':'Sürüyor',st==='ready'?{type:'mq.claim',id:n.id}:null);
      }
      return 'Ana görevler';
    case 'quests': return donemGorevleri(p,'daily',row);
    case 'weekly':case 'monthly': return donemGorevleri(p,k,row);
    case 'sandik': return sureSandiklari(p,now,row);
    case 'takvim': return takvim(p,now,a,row,link);
    case 'profil': {
      const id=p.ach?.title,cerceve=frameOf(p);
      const etkin=id && (seasonTitle(id)?markTitles(p.arena?.mark,now).includes(id):achHeld(p,id)>0);
      const ad=cerceve && (Object.hasOwn(FRAMES,cerceve)?FRAMES[cerceve]:'Kayıtlı çerçeve');
      link('Portre · '+portreBilgisi(p,now).portreAdi,'portre');
      link('Unvan · '+(etkin && achTitle(id)||'Yok'),'unvan');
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
    case 'unvan':
      for(const id of markTitles(p.arena?.mark,now)){
        const aktif=id===p.ach?.title;
        row(seasonTitle(id)+' · Bu sezon',aktif?'Kaldır':'Seç',{type:'season.title',id:aktif?null:id});
      }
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
