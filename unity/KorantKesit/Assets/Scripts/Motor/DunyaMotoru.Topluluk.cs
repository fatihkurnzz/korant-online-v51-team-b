namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string ToplulukKaynagi = @"
import { CLAN_QUESTS,CLAN_SHOP,CLAN_DONATE,CLAN_XP,NISAN,donateCap,HUNT_CHESTS,HUNT_DIFF,huntRankReward } from './clan.js';
import { CLAN,ARENA,ARENA_SHOP,HALL,HISAR,leagueOf,weekKey,dayKey } from './content.js';
import { perks } from './state.js';
import { GUARD,vsUsed } from './guard.js';
import { hisarOpen,nextHisar,hisarWin } from './hisar.js';
import { sameRace,ARENA_PTS,RACE_DAY,raceGive,raceWinner } from './pvp.js';
import { partyUnits } from './hero.js';
import { RODS,FISH,FISH_RAR,BITE_MS,fishOf,fishLeft,fishMax,fishPrice,fishBagValue } from './balik.js';

const kilo=n=>n.toFixed(2).replace('.',',')+' kg';
function iskele(p,key,now,row,link,data) {
  const f=fishOf(p), turler=Object.entries(FISH);
  const kesif=turler.filter(([id])=>f.n?.[id]>0).length+'/'+turler.length;
  if(key==='balikDefteri') {
    if(f.top && FISH[f.top.id]) row('En ağır · '+FISH[f.top.id].name+' · '+kilo(f.top.w/1000));
    for(const [id,t] of turler) {
      const n=f.n?.[id]||0, adet=f.c?.[id]||0, derece=FISH_RAR[t.r].name;
      if(!n) row('Keşfedilmedi · '+derece+' · '+t.kg.join('–').replace(/\./g,',')+' kg');
      else row(t.name+' · '+derece+' · '+n+' yakalama\nEn ağır '+kilo(f.w[id]/1000)+' · Kovada '+adet);
    }
    return 'Balık defteri · '+kesif;
  }
  const kalan=fishLeft(p,now), azami=fishMax(p,now), yeni=RODS[f.rod+1];
  if(data.ok && FISH[data.id]) {
    const t=FISH[data.id];
    row(t.name+' · '+kilo(data.kg)+' · '+FISH_RAR[t.r].name+' · '+fishPrice(data.id)+' Akçe'+(data.rec?' · Yeni rekor!':''));
    for(const s of odulSatirlari(data)) row('Ek ödül · '+s);
  } else if(data.ok===false) row('Balık kaçtı · '+FISH_RAR[data.r].name);
  else if(data.n && data.akce) row(data.n+' balık satıldı · +'+data.akce+' Akçe');
  else if(data.rod) row(RODS[data.rod].name+' hazır.');
  row(RODS[f.rod].name+' · '+kalan+'/'+azami+' atış',kalan?'Olta at':'Hak bitti',kalan?{type:'fish.cast'}:null);
  link('Balık defteri · '+kesif+' tür','balikDefteri');
  if(yeni) {
    const uygun=p.akce>=yeni.cost;
    row(yeni.name+' · '+yeni.cost+' Akçe',uygun?'Yükselt':'Akçe eksik',uygun?{type:'fish.rod'}:null,'',
      yeni.name+' ile bekleme kısalır, yeşil alan genişler. '+yeni.cost+' Akçeye yükseltilsin mi?');
  }
  const kova=turler.filter(([id])=>f.c?.[id]>0), toplam=fishBagValue(p);
  if(kova.length) {
    const adet=kova.reduce((a,[id])=>a+f.c[id],0);
    row('Kova · '+adet+' balık · '+toplam+' Akçe','Tümünü sat',{type:'fish.sell'},'',
        'Kovadaki '+adet+' balığın tümü '+toplam+' Akçeye satılsın mı? Defter kayıtların korunur.');
    for(const [id,t] of kova) {
      const s=t.name+' × '+f.c[id]+' · '+fishPrice(id)*f.c[id]+' Akçe';
      row(s,'Sat',{type:'fish.sell',id},'',s+'\nBu türün tamamı satılsın mı?');
    }
  } else row('Kova boş.');
  return 'İskele';
}
function ucretsizMeydan(p) {
  return p.arena.opp.length ? p.arena.oppAt+ARENA.refreshMs : 0;
}
function meydanHakki(p,now) {
  return Math.max(0,ARENA.tickets+(p.daily.arenaBonus||0)+perks(p,now).tickets-used(p,'arena'));
}
function canliMeydan(p,now,row,data) {
  const h=hourOf(now), acik=h===13||h===21, hak=meydanHakki(p,now), o=p.arena.liveOpp;
  const sure=RULES.live.timer*(data.uzun?2:1), kesif=kesifActive(p,now), nobet=nobetLocked(p,now);
  const premium=p.premium?.until, gece=nextDayAt(now), saat=3600000;
  const pencere=gece-24*saat+(acik?h+1:h<13?13:h<21?21:37)*saat;
  let yenile=Math.min(gece,pencere);
  if(premium>now) yenile=Math.min(yenile,premium);
  if(kesif) yenile=Math.min(yenile,p.kesif.end);
  if(nobet) yenile=Math.min(yenile,slotAt(p.nobet.br,p.nobet.start,now).end);
  const engel=p.lvl<UNLOCK.live?'Sv. '+UNLOCK.live+' gerekli':p.battle?'Savaş sürüyor':
    nobet?'Nöbet sürüyor':kesif?'Keşif sürüyor':!acik?'Kapalı':!hak?'Hak bitti':'';
  const ad='Canlı puan '+(p.arena.live??1000)+' · Meydan hakkı '+hak;
  row(ad,engel||(o?'Yeni rakip ara':'Rakip ara'),engel?null:{type:'live.find'});
  if(o) {
    const ret=engel||(!FACTIONS[o.faction]?'Yeni rakip ara':sameRace(o.faction,p.faction)?'Aynı halk':
      o.id!=null&&vsUsed(p,o.id)>=GUARD.arenaSameOpp?'Rakip sınırı':'');
    row(o.name+' · '+(FACTIONS[o.faction]?.name||'Halk bilinmiyor')+' · Sv. '+o.lvl+' · '+o.rating+' puan',ret||'Düello',ret?null:{type:'battle.start',mode:'live'},'',
      o.name+' · '+sure+' sn/hamle · 1 Meydan hakkı kullanılsın mı?');
  }
  row('Hamle süresi '+sure+' sn · Süre dolunca otomatik hamle',data.uzun?'Normal süre':'Süreyi uzat',null,'canliSure');
  row('Her gün 13.00–14.00 ve 21.00–22.00 TSİ · Yerel eşleşme');
  row(ARENA.turnCap+' turda kazanan çıkmazsa beraberlik · Hız 1×');
  row('Zafer +'+ARENA_PTS.win+' puan ve '+RULES.live.san[0]+' Şan · Yenilgi '+RULES.live.san[1]+' Şan');
  return {baslik:'Canlı Meydan',yenile,sayac:yenile===pencere?(acik?'Kapanışa':'Açılışa'):'Yenilenme'};
}
function rakipEngeli(p,o,hak) {
  return sameRace(o.faction,p.faction)?'Aynı halk':!hak?'Hak bitti':
    o.id!=null&&vsUsed(p,o.id)>=GUARD.arenaSameOpp?'Rakip sınırı':'';
}
function kanDavasi(p,now,row,data,id) {
  const hak=meydanHakki(p,now);
  row(hak+' hak · Savaşa girince 1 hak kullanılır');
  const liste=id?data.feud.filter(x=>x.id===id):data.feud;
  if(!liste.length) row(id?'Bu rakip artık Kan Davası listesinde yok.':'Rövanş bekleyen rakip yok');
  for(const x of liste){
    const engel=x.gone?'Kaydı yok':rakipEngeli(p,x,hak);
    const neden=x.src==='def'?'Savunmanı aştı':'Seni yendi';
    const zaman=new Date(x.at+3*3600000);
    const tarih=Number.isFinite(+zaman)?' · '+zaman.getUTCDate()+'.'+(zaman.getUTCMonth()+1):'';
    row(x.name+' · '+(x.ok?'Öç alındı':neden)+(x.n>1?' ×'+x.n:'')+tarih,
      engel||'Rövanş',engel?null:{type:'feud.revenge',id:x.id});
  }
  return 'Kan Davası';
}
function savunmaKahramani(p,row,link) {
  row('Savunma gücü '+partyPower(p,'def')+' · Eşya Sv. '+itemLevel(p,'def'));
  for(const u of partyUnits(p,'def')){
    const sinif=u.cls==='priest'?PRIEST_NAME[p.faction]:CLASSES[u.cls].name;
    row(p.name+' · '+sinif+' · Sv. '+u.lvl);
    row('Can '+u.maxHp+' · Saldırı '+u.atk+' · Büyü '+u.mag);
    row('Savunma '+u.def+' · Hız '+u.spd);
  }
  row('Savunmada kahramanın otomatik savaşır.');
  link('Ekipmanı düzenle','canta');
  link('Savunma raporlarım','savunmalar');
  return 'Meydan savunması';
}

function halkYarisi(r,row) {
  const puan=t=>FACTIONS.sancak.name+' '+t.sancak+' · '+FACTIONS.ocak.name+' '+t.ocak;
  const onde=raceWinner(r.t);
  row('Bugün · '+puan(r.t),'Ödüller',null,'yarisOdul');
  row(onde?FACTIONS[onde].name+' önde':r.t.ocak?'Puanlar eşit':'Henüz puan yok');
  row(r.n?'Bugün '+r.n+' savaş · Ödül yarın postada':'Katılmak için bugün Meydan’da savaş.');
  row('Dün · '+puan(r.y));
  row(r.yw?FACTIONS[r.yw].name+' kazandı':r.y.ocak?'Dün berabere bitti':'Dün puan yazılmadı');
}

function yarisOdulleri(row,link) {
  row('Katılım için günde en az bir Meydan savaşı');
  row('Zafer +'+ARENA_PTS.win+' · Başarılı savunma +'+ARENA_PTS.def+' halk puanı');
  for(const [ad,m] of [['Zafer',RACE_DAY.top],['Beraberlik',RACE_DAY.tie],['Yenilgi',RACE_DAY.low]])
    row(ad+' · '+odulSatirlari({loot:raceGive(m)}).join(' · '));
  link('Ertesi gün ödülünü postadan al','posta');
  return 'Günlük halk yarışı';
}

function meydan(p,now,row,data) {
  const a=p.arena;
  const hak=meydanHakki(p,now);
  row(leagueOf(a.rating).name+' · '+a.rating+' puan · '+hak+' hak'+(data.defGain?' · Savunma +'+data.defGain:''));
  for(const [opp,x] of data.opp.entries()){
    const o=a.opp[opp];
    const engel=!o||o.name!==x.name||o.rating!==x.rating||o.faction!==x.faction?'Liste değişti':
      rakipEngeli(p,o,hak);
    const rovans=data.i===0 && opp===0;
    row(x.name+' · Sv. '+x.lvl+' · '+x.power+' güç · '+x.rating+' puan',
      engel||(rovans?'Rövanş':'Savaş'),engel?null:{type:'battle.start',mode:'arena',opp},'',
      x.name+' ile savaşmak için 1 Meydan hakkı kullanılsın mı? Kalan hak '+hak+'.');
  }
  const bedel=now<ucretsizMeydan(p)?ARENA.refreshCost:0;
  row('Rakipleri yenile · '+(bedel?bedel+' Akçe':'Ücretsiz'),p.akce<bedel?'Akçe yetersiz':'Yenile',
    p.akce<bedel?null:{type:'arena.list',refresh:true},'',
    bedel?'Listeyi şimdi yenilemek için '+bedel+' Akçe harcansın mı?':'Rakip listesi ücretsiz yenilensin mi?');
  row('Sancak Savaşı · 3 kontrol noktası','Karşılaşma',null,'banner');
  row('Canlı Meydan · Süreli düello','Aç',null,'canli');
  row('Kan Davası · Seni yenenler','Aç',null,'kanDavasi');
  row('Savunmana yapılan saldırılar','Raporlar',null,'savunmalar');
  row('Savunma kahramanın','İncele',null,'savunmaBilgi');
  row('Sezon sonuçları ve ödüller','Sezon',null,'sezon');
  row('Meydan Marketi · '+p.san+' Şan','Aç',null,'meydanMarket');
  const kilit=p.lvl<UNLOCK.hall;
  row('Şan Dükkânı · Kalıcı bonuslar',kilit?'Sv. '+UNLOCK.hall:'Aç',null,kilit?'':'sanDukkan');
  row('Puan, Şan ve günlük sınırlar','Kurallar',null,'meydanKural');
  // Rövanş hazırlığı yarış verisi döndürmez. İkinci bir arena.list ile rakip seçimini değiştirme.
  if(data.race) halkYarisi(data.race,row);
  return 'Meydan';
}

function sanAlisverisi(p,key,row) {
  const market=key==='meydanMarket';
  const baslik=market?'Meydan Marketi':'Şan Dükkânı';
  const seviye=market?UNLOCK.arena:UNLOCK.hall;
  if(p.lvl<seviye){row('Sv. '+seviye+' gerekli');return baslik;}
  row(p.san+' Şan · '+(market?'Ürünler her gün yenilenir':'Bonuslar kalıcıdır'));
  function teklif(ad,bedel,engel,komut,aciklama){
    const ret=engel||(p.battle?'Savaş sürüyor':p.san<bedel?'Şan eksik':'');
    row(ad+(engel?'':' · '+bedel+' Şan'),ret||(market?'Al':'Yükselt'),ret?null:komut,'',
      ret?'':aciklama+'\n'+bedel+' Şan harcansın mı? Kalan '+(p.san-bedel)+' Şan.');
  }
  if(market) {
    for(const x of ARENA_SHOP){
      const n=used(p,'ashop_'+x.id);
      teklif(x.name+' · '+n+'/'+x.max,x.cost,n>=x.max?'Tükendi':'',
        {type:'arena.shop',id:x.id},x.name+' · '+x.desc);
    }
  } else {
    const yuzde=l=>'+%'+Math.round(l*HALL.pct*100);
    for(const [stat,ad] of Object.entries(HALL.stats)){
      const n=p.hall[stat], son=n>=HALL.max;
      const bonus=ad+' · '+yuzde(n)+(son?'':' › '+yuzde(n+1));
      teklif(bonus,son?0:HALL.cost(n),son?'En yüksek':'',{type:'hall.up',stat},
        bonus+' · Sv. '+(n+1)+'/'+HALL.max);
    }
  }
  return baslik;
}

function meydanKurallari(row) {
  const a=RULES.arena;
  row('Zafer · +'+ARENA_PTS.win+' puan · '+a.san[0]+' Şan');
  row('Günün ilk zaferi · Ayrıca '+a.firstWinYakut+' Yakut');
  row('Yenilgi · '+a.san[1]+' Şan'+(ARENA_PTS.kLoss===0?' · Puan düşmez':''));
  row('Başarılı savunma · Meydan açılınca +'+ARENA_PTS.def+' puan');
  row(ARENA.turnCap+' turda sonuç çıkmazsa beraberlik');
  row('Aynı rakiple günde en çok '+GUARD.arenaSameOpp+' savaş');
  row('Canlı Meydan ile haklar ortak, puanlar ayrı');
  return 'Meydan kuralları';
}

function kusatma(p,c,now,row) {
  // modes.siege iki farklı sayaç kullanır. Pencere değişince onay da yenilenir.
  const acik=hisarOpen(now)!=null;
  const hak=Math.max(0,acik?HISAR.tries-(p.weekly.hisar||0):3-(p.weekly.siege||0));
  const tur=acik?'Hisar kuşatması':'Haftalık saldırı';
  // Diğer etkinlik girişleriyle aynı kilit gerekçeleri: savaş, nöbet ve keşif sürerken kural girişi reddeder.
  const engel=p.lvl<UNLOCK.siege?'Sv. '+UNLOCK.siege:p.battle?'Savaş sürüyor':nobetLocked(p,now)?'Nöbet sürüyor':
    kesifActive(p,now)?'Keşif sürüyor':!hak?'Hak bitti':'';
  row(tur+' · '+hak+' hak',engel||'Savaş',engel?null:{type:'battle.start',mode:'siege'},'',
    tur+' için 1 hak kullanılsın mı? Kalan hak '+hak+'.');
  row('Hisar · '+c.siege+' klan puanı · '+RULES.siege.waves+' dalga');
}

function hisarTablosu(data,now,row) {
  const w=data.win;
  const gun=new Date(w.start+3*3600000);
  const saat=t=>new Date(t+3*3600000).toISOString().slice(11,16);
  const zaman=gun.getUTCDate()+'.'+(gun.getUTCMonth()+1)+' · '+saat(w.start)+'–'+saat(w.end)+' TSİ';
  const haftalik=hisarWin(weekKey(now));
  const bekle=now>=haftalik.end && now<haftalik.resolveAt;
  row(bekle?'Kuşatma bitti · Sonuç '+saat(haftalik.resolveAt)+' TSİ':
    (w.open?'Kuşatma sürüyor':'Sıradaki kuşatma')+' · '+zaman);
  row('Hisar sahibi · '+(data.owner?.name||'Henüz yok'));
  row('Kuşatma puanı '+data.myScore+' · Katkın '+data.myPart);
  if(w.open) row('Kalan saldırı '+(data.tries.max-data.tries.used)+' · Sonuç '+saat(w.resolveAt)+' TSİ');
  const liste=data.live||data.last?.top||[];
  row(data.live?'Güncel sıralama':'Son kuşatma', 'Yenile',null,'hisar');
  if(!liste.length) row('Henüz puan kaydı yok.');
  liste.forEach((x,i)=>row((i+1)+'. '+x.name+' · '+x.score+' puan'+(x.mine?' · Klanım':'')));
  return data.name;
}

// clan.view yapay üyelere av hasarı yazabilir. İlk seçimde ping ile eşitlenen
// kayıt okunur. Yetki, seviye ve ilk hasar kontrolünü clan.hunt tekrar yapar.
function avKademesi(p,now,row,link) {
  const kayit=p.clan && store.docs.get('clan')?.get(String(p.clan));
  const d=kayit && JSON.parse(kayit.json);
  if(!d || !p.clanTag || d.day!==dayKey(now)){
    link('Klan durumunu yenile','klan');
    return 'Av kademesi';
  }
  const secim=d.hunt?.diff||0, yetki=can(p.clanTag.r,'hunt');
  row(HUNT_DIFF[secim].name+(d.hunt?.by?' · Başlatan '+d.hunt.by:'')+' · '+d.dmg+' hasar');
  row(secim || d.dmg?'Av başladı. Yarın yeniden seçebilirsin.':
    'Kıdemli ve üstü ilk hasardan önce bir kez seçim yapabilir.');
  const kat=n=>String(n).replace('.',',');
  HUNT_DIFF.forEach((h,i)=>{
    const engel=i===secim?'Bugünkü av':secim || d.dmg?'Kilitli':d.lvl<h.lvl?'Klan Sv. '+h.lvl:!yetki?'Yetki yok':'';
    const etki='Can ×'+kat(h.hp)+' · Saldırı ×'+kat(h.atk)+' · Katkı %'+h.credit;
    row(h.name+' · '+etki,engel||'Başlat',engel?null:{type:'clan.hunt',diff:i},'',
      engel?'':h.name+' başlasın mı?\n'+etki+'\nBugünkü seçim değiştirilemez.');
  });
  link('Oba Avı ve Hisar','k_av');
  return 'Av kademesi';
}

function avSirasi(data,row,link,onceki) {
  // clan.view ve gün sonu ödemesi aynı hasar sırasını kullanır. Eşitlikte sırayı koru.
  const uyeler=data.clan.members, vuran=uyeler.filter(m=>m.dmg>0);
  const ben=uyeler.find(m=>m.me), son=data.hunt.last;
  if(onceki){
    if(son){
      row('Önceki av · '+son.dmg+' hasar · '+son.tier+' sandık');
      son.top.slice(0,5).forEach((m,i)=>row((i+1)+'. '+m.name+' · '+m.dmg+' hasar',
        ben && String(m.id)===String(ben.id)?'Sen':''));
    } else row('Önceki av kaydı yok.');
    link('Ödül postası','posta');
    return 'Önceki av';
  }
  row('Bugün · '+vuran.length+' katılımcı · '+data.clan.dmg+' hasar');
  const yer=vuran.indexOf(ben)+1;
  if(ben) row(yer?'Sıran '+yer+' · '+ben.dmg+' hasar':'Bugün henüz hasar vermedin.');
  if(son) link('Önceki av · İlk beş','k_avSon');
  link('Sıralama ödülleri · Posta','posta');
  row('Ödül katılıma göre değişir. Gün sonunda klanda kalmalısın.');
  if(!vuran.length) row('Henüz hasar veren yok.');
  vuran.forEach((m,i)=>{
    const r=huntRankReward(i+1,vuran.length);
    row((i+1)+'. '+m.name+' · '+m.dmg+' hasar',m.me?'Sen':'');
    if(r) row(r.nisan+' nişan · '+odulMetni(r.give),(i+1)+'. ödülü');
  });
  return 'Av sıralaması';
}

import { NOTIF_CATS,NOTIF_KIND,notifCatOn,notifQuietOn,shapeDevicePlan,hypeLine,energyFullAt,mineFullAt } from './meta.js';
import { upkeepOf } from './sinks.js';

// Cihaza yalnız sabit kimlik, zaman ve ortak içerikten gelen Türkçe metinler çıkar.
function cihazPlani(p,now,tzMin) {
  if(p.notif?.dev!==true || !Number.isInteger(tzMin) || Math.abs(tzMin)>840) return '';
  const liste=[], sessiz=notifQuietOn(p.notif);
  function ekle(k,id,at) {
    const tur=NOTIF_KIND[k];
    if(!Number.isSafeInteger(at) || at<=now+5000 || !notifCatOn(p.notif,tur.cat)) return;
    liste.push({id,at,title:tur.head,body:hypeLine(k,k+':'+at,p.faction).text});
  }
  ekle('energy',7101,energyFullAt(p));
  ekle('mine',7102,mineFullAt(p));
  ekle('upkeep',7107,upkeepOf(p,now)?.until);
  const gun=nextDayAt(now),hafta=nextWeekAt(now);
  if(gun!==hafta) ekle('daily',7104,gun+60000);
  ekle('week',7105,hafta+60000);
  ekle('kesif',7108,p.kesif?.end);
  if(p.lvl>=UNLOCK.arena) ekle('season',7109,seasonEndAt(now)-86400000);
  if(p.lvl>=UNLOCK.rift) ekle('rift',7110,yarikAcilisi(now));
  return JSON.stringify({sessiz,liste:shapeDevicePlan(liste,{quiet:sessiz,tzMin})});
}

// Yalnızca bu tabloda tanınan oyun içi ekranlar açılır. Bildirim metni komut değildir.
const bildirimYollari={
  gate:'sefer',mine:'mine',mail:'posta',deflog:'savunmalar',clan:'klan',weekly:'weekly',
  calendar:'takvim',quests:'quests',ach:'unvan',friends:'arkadas',otag:'otag',irk:'sohbet:f',
  map:'diyarHarita',paycard:'yakutKarti',bakim:'bakim',kesif:'kesif',yol:'uzman',arena:'arena',rift:'rift'
};
function bildirimListesi(data,now,row,link) {
  link('Bildirim türlerini yönet','bildirimTurleri');
  if(!data.list.length) row('Henüz bildirimin yok.');
  for(const x of data.list){
    const tur=Object.hasOwn(NOTIF_KIND,x.k)?NOTIF_KIND[x.k]:null;
    const hedef=tur && x.go===tur.go && Object.hasOwn(bildirimYollari,x.go)?bildirimYollari[x.go]:'';
    const dk=Math.max(0,Math.floor((now-x.at)/60000));
    const sure=dk<1?'Şimdi':dk<60?dk+' dk önce':dk<1440?Math.floor(dk/60)+' saat önce':Math.floor(dk/1440)+' gün önce';
    const ad=(x.muted?'Sessiz · ':x.unread?'Yeni · ':'')+(tur?.head||'Bildirim');
    const metin=ad+' · '+sure+'\n'+(x.title?x.title+'\n':'')+x.text;
    row(metin,'Oku',null,'oku:'+hedef);
  }
  return 'Bildirimler'+(data.unread?' · '+data.unread+' yeni':'');
}
function haberTuru(x) {
  const s=(x.title+' '+x.body).replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase();
  return /bakım|kesinti/.test(s)?'Bakım':/etkinlik|turnuva|hafta sonu/.test(s)?'Etkinlik':
    /sürüm|güncelleme|yeni/.test(s)?'Güncelleme':/kod|hediye|ödül/.test(s)?'Hediye':'Duyuru';
}
function haberTarihi(an) {
  if(!Number.isFinite(an) || an<0 || an>8640000000000000-10800000) return '';
  const t=new Date(an+10800000).toISOString();
  return t.slice(8,10)+'.'+t.slice(5,7)+'.'+t.slice(0,4)+' · '+t.slice(11,16)+' TSİ';
}
function diyarIletisi(x,sabit=false) {
  const tur={plus:'Basma',unique:'Eşsiz',terr:'Bölge',ruler:'Kral',event:'Etkinlik',bot:'Diyar'};
  const ad=x.plus?'+'+x.plus+' basma':Object.hasOwn(tur,x.k)?tur[x.k]:'Diyar';
  const halk=Object.hasOwn(FACTIONS,x.f)?' · '+FACTIONS[x.f].name:'';
  return (sabit?'Sabit · ':'')+ad+halk+' · '+x.text+'\n'+haberTarihi(x.at);
}
// Yalnız göçte kaydedilen miktarı göster. Güncel taş bakiyesi sonradan değişebilir.
function orsDonusumu(p) {
  const f=p.f01;
  return f?.v===1 && Number.isSafeInteger(f.toz) && f.toz>0 &&
    Number.isSafeInteger(f.tas) && f.tas>0;
}
function topluluk(p,key,now,row,link,data) {
  const [k,a]=key.split(':');
  switch(k){
    case 'yakutKarti': {
      const kart=data.card, gunluk=data.products.find(x=>x.sku==='kart30')?.daily;
      if(!kart.active) row('Etkin Yakut Kartın yok.');
      else {
        row('Kart süresi · '+kart.days+' gün');
        if(kart.claimed) row('Bugünkü kart yakutunu aldın.');
        else row('Bugünkü payın'+(gunluk?' · '+gunluk+' Yakut':''),'Teslim al',{type:'pay.card'});
      }
      return 'Yakut Kartı · '+p.yakut+' Yakut';
    }
    case 'bakim': {
      const aktif=upkeepOf(p,now), donusum=orsDonusumu(p);
      if(p.f01?.bakim) row('Eski bakım için hesabına iade edilen tutar · '+p.f01.bakim.iade+' Akçe');
      else if(aktif) row(aktif.name+' · Eşya düşme +%'+aktif.drop);
      else if(!donusum) row('Etkin bakım yok.');
      if(donusum) row('Kayıt güncellenirken '+p.f01.toz+' Örs Tozu, '+p.f01.tas+' '+STONES[0].name+' oldu.');
      link('Büyük Örs','anvil');
      return donusum?'Örs dönüşümü':'Eşya bakımı';
    }
    case 'haberler': {
      link('Diyar akışı','diyarAkisi');
      if(!data.items.length) row('Henüz duyuru yok.');
      for(const x of data.items) {
        const ad=(x.at>data.seen?'Yeni · ':'')+x.title;
        row(ad+'\n'+haberTuru(x)+' · '+haberTarihi(x.at)+(x.edited?' · Güncellendi':'')+'\n\n'+x.body,'Oku',null,'oku:');
      }
      return 'Duyurular'+(data.unread?' · '+data.unread+' yeni':'');
    }
    case 'diyarAkisi':
      link('Oyun duyuruları','haberler');
      if(!data.list.length) row('Diyar sakin. Henüz bir olay yok.');
      for(const x of [...data.list].sort((a,b)=>b.at-a.at))
        row(diyarIletisi(x,data.pin?.id===x.id),'Oku',null,'oku:');
      return 'Diyar akışı';
    case 'bildirimler': return bildirimListesi(data,now,row,link);
    case 'cihazBildirim': {
      const acik=p.notif?.dev===true && data.etkin===true;
      const izin=data.izin===true;
      if(!data.android) row('Cihaz bildirimleri Android uygulamasında kullanılabilir.');
      else {
        if(acik && izin) row('Bu karakterin cihaz bildirimleri açık.','Kapat',null,'cihazKapat');
        else {
          row(izin?'Bu karakterin cihaz bildirimleri kapalı.':'Android bildirim izni gerekiyor. İzin kapalıysa cihaz ayarlarından açabilirsin.',
            izin?'Aç':'İzin ver',null,'cihazAc');
          if(acik) row('Bu karakterin hatırlatmalarını iptal et.','Kapat',null,'cihazKapat');
        }
      }
      const sessiz=notifQuietOn(p.notif),etkinlik=notifCatOn(p.notif,'event');
      row('Sessiz saatler · 23.00–08.00 · '+(sessiz?'Açık':'Kapalı'),sessiz?'Kapat':'Aç',{type:'notif.set',cat:'quiet',on:!sessiz});
      row('Meydan ve Gök Yarığı · '+(etkinlik?'Açık':'Kapalı'),etkinlik?'Kapat':'Aç',{type:'notif.set',cat:'event',on:!etkinlik});
      row('Günde en çok dört bildirim gelir. Sessiz saatlerdeki bildirimler sabaha ertelenir.');
      return 'Cihaz bildirimleri';
    }
    case 'bildirimTurleri':
      link('Cihaz bildirimleri','cihazBildirim');
      row('Sessiz bildirimler listede kalır. Yeni sayısına eklenmez.');
      for(const [cat,t] of Object.entries(NOTIF_CATS)){
        if(cat==='event') continue; // Yalnız işletim sistemi bildirimlerinde kullanılır.
        const on=!!p.notif?.off?.[cat];
        row(t.name+(on?' · Sessiz':' · Açık'),on?'Aç':'Sustur',{type:'notif.set',cat,on});
      }
      return 'Bildirim türleri';
    case 'sosyal':
      link('Bildirimler','bildirimler');
      link('Duyurular','haberler');
      link('Diyar akışı','diyarAkisi');
      link('Otağ ve Irk Hazinesi','otag');
      link('Posta','posta');link('Arkadaşlar','arkadas');link('Sohbet','kanal');
      link(p.clan?'Klanım':'Klan bul',p.clan?'k_hq':'klan');
      if(p.clan && can(p.clanTag?.r,'hunt')) link('Oba Avı · İlk hasardan önce kademe seç','k_avSec');
      if(!p.clan&&p.lvl>=UNLOCK.clan) row('Klan kur · '+CLAN.cost+' Akçe','Ad seç',null,'yaz:klan',CLAN.cost+' Akçe karşılığında klan kurulsun mu?');
      link('Sıralama · Oyuncular, klanlar ve halklar','siralama');
      return 'Topluluk';
    case 'k_avSec': return avKademesi(p,now,row,link);
    case 'posta':
      for(const x of data.mail){
        const alma=x.item||x.give.length>0;
        row((x.from?x.from+' · ':'')+x.text,alma?'Teslim al':'',alma?{type:'mail.claim',id:x.id}:null);
      }
      if(!data.mail.length) row('Posta kutusu boş.');
      link('Savaş raporlarım','raporlar');
      link('Savunma raporlarım','savunmalar');
      return 'Posta';
    case 'arkadas':
      for(const x of data.in) {
        row(x.name+' · Arkadaşlık isteği','Kabul et',{type:'friend.accept',id:x.id});
        row(x.name,'Reddet',{type:'friend.decline',id:x.id},'',x.name+' reddedilsin mi?');
      }
      for(const x of data.friends) link(x.name+' · '+(String(x.id).startsWith('bot:')?'Yapay oyuncu':'Yerel karakter'),'kart:'+x.id);
      for(const x of data.blocked) row(x.name+' · Engelli','Engeli kaldır',{type:'social.unblock',id:x.id},'',x.name+' için engel kaldırılsın mı?');
      for(const x of data.out) row(x.name+' · Bekliyor','Geri çek',{type:'friend.cancel',id:x.id},'','İstek geri çekilsin mi?');
      if(!data.in.length&&!data.out.length&&!data.friends.length&&!data.blocked.length) row('Henüz arkadaş veya bekleyen istek yok.');
      return 'Arkadaşlar';
    case 'kart': {
      const x=data.card,id=x.id,r=x.rel,bot=String(id).startsWith('bot:');
      row((bot?'Yapay oyuncu':x.me?'Sen':'Yerel karakter')+' · Sv. '+x.lvl+' · Güç '+x.power);
      if(x.clan) row('Klan · '+x.clan);
      if(x.me || !r) return x.name;
      if(r.blocked) {
        row('Engelli','Engeli kaldır',{type:'social.unblock',id},'',x.name+' için engel kaldırılsın mı?');
        return x.name;
      }
      if(data.ulufe && !bot && x.faction===p.faction) link('Ulufe ver','ulufe:'+id);
      if(!bot) link('Özel mesaj','sohbet:p:'+id+':'+x.name);
      if(!bot && p.clan && can(p.clanTag?.r,'invite') && !x.clan && x.faction===p.faction && x.lvl>=UNLOCK.clan)
        row(p.clanName+' · Üyelik','Davet et',{type:'clan.invite',id},'',x.name+' klana davet edilsin mi?');
      if(r.friend) row('Arkadaşın','Çıkar',{type:'friend.remove',id},'',x.name+' arkadaşlarından çıkarılsın mı?');
      else if(r.out) row('İstek bekliyor','Geri çek',{type:'friend.cancel',id},'','İstek geri çekilsin mi?');
      else if(r.in) row('Arkadaşlık isteği','Kabul et',{type:'friend.accept',id});
      else row('Arkadaşlık isteği','Ekle',{type:'friend.add',id});
      row('Mesaj ve istekleri kes','Engelle',{type:'social.block',id},'',x.name+' engellensin mi? Arkadaşlık ve bekleyen istekler silinir.');
      return x.name;
    }
    case 'kanal':
      link('Genel','sohbet:g');link('Halk','sohbet:f');if(p.clan)link('Klan','sohbet:c');
      link('Özel mesajlar','ozel');
      return 'Yerel sohbet';
    case 'ozel':
      link('Arkadaşlar','arkadas');
      for(const x of data.convs) link(x.name+(x.unread?' · '+x.unread+' yeni':'')+' · '+x.last,'sohbet:p:'+x.id+':'+x.name);
      if(!data.convs.length) row('Bir yerel karakterin kartından konuşma başlat.');
      return 'Özel mesajlar';
    case 'sohbet': {
      const ozel=a==='p';
      if(a==='g' && data.ann) row(diyarIletisi(data.ann,true),'Oku',null,'oku:');
      if(a==='f' && data.pin) {
        const x=data.pin;
        row('Sabit · '+(x.k==='grant'?'Ulufe':'Ferman')+(x.by?' · '+x.by:'')+'\n'+x.text+'\n'+haberTarihi(x.at),'Oku',null,'oku:');
      }
      if(data.mute) row('Susturuldun · '+data.mute.end+' · '+data.mute.why);
      else if(ozel && p.social?.block?.some(x=>String(x.id)===String(data.to))) row('Bu oyuncu engelli.');
      else link('Mesaj yaz','yaz:'+a+(ozel?':'+data.to:''));
      if(ozel) link('Oyuncu kartı','kart:'+data.to);
      for(const x of [...data.msgs].reverse()) {
        const metin=(x.me?'Sen':x.name)+' · '+x.text;
        row(metin,'Oku',null,!x.me&&!ozel?'oku:kart:'+x.from:'oku:');
      }
      return ozel?'Özel · '+key.split(':').slice(3).join(':'):'Yerel · '+({g:'Genel',f:'Halk',c:'Klan'})[a];
    }
    case 'pazar': case 'ilan': case 'benim': case 'sat':
      return pazarMenusu(p,k,now,data,row,link);
    case 'balik': case 'balikDefteri': return iskele(p,k,now,row,link,data);
    case 'hisar': return hisarTablosu(data,now,row);
    case 'arena': return meydan(p,now,row,data);
    case 'savunmaBilgi': return savunmaKahramani(p,row,link);
    case 'yarisOdul': return yarisOdulleri(row,link);
    case 'kanDavasi': return kanDavasi(p,now,row,data,a);
    case 'raporlar': case 'savunmalar': return raporListesi(k==='savunmalar',data,row);
    case 'rapor': case 'raporTur': case 'raporBirim': return raporDetayi(key,data,now,row,link);
    case 'sezon': case 'sezonSira': case 'sezonSon': case 'sezonGecmis': case 'sezonOdul':
      return sezonEkrani(k,p,now,data,row,link);
    case 'meydanMarket': case 'sanDukkan': return sanAlisverisi(p,key,row);
    case 'meydanKural': return meydanKurallari(row);
    case 'klan': return klanBul(p,data,row,link);
    case 'klanKart': return klanKarti(data,row,link);
  }
  const c=data.clan;
  if(!c) {link('Klan üyeliği gerekli. Klan bul','klan');return 'Klan Obası';}
  switch(k){
    case 'k_hq':
      row(c.name+' · Sv. '+c.lvl+' · '+c.xp+' XP');
      link('Üyeler','uyeler');link('Görev panosu','k_gorev');link('Klan dükkânı','k_dukkan');link('Klan hazinesi','k_hazine');
      link('Karargâh tesisleri','k_tesis');
      link('Klan sohbeti','sohbet:c');link('Oba Avı ve Hisar','k_av');link('Sancak Direği','k_sancak');
      link('Klan yönetimi · '+RANKS[data.me.rank].name,'k_yonetim');
      link('Bağış sıralaması','k_bagis');link('Seviye ayrıcalıkları','k_seviye');link('Klan günlüğü','k_gunluk');
      if(can(data.me.rank,'invite')) link('Başvurular · '+c.apps.length,'k_basvuru');
      return 'Karargâh ve Salon';
    case 'uyeler':
      for(const x of c.members) link(x.name+' · '+RANKS[x.rank].name+' · Sv. '+x.lvl+(x.me?' · Sen':''),'k_uye:'+x.id);
      return c.name;
    case 'k_uye': return klanUyeKarti(c,data.me.rank,key.slice(6),row,link);
    case 'k_basvuru': return klanBasvurulari(c,data.me.rank,row);
    case 'k_yonetim': return klanYonetimi(c,data.me.rank,row,link);
    case 'k_bagis': return klanBagislari(c,row);
    case 'k_seviye': return klanSeviyeleri(c,row);
    case 'k_gunluk': return klanGunlugu(c,row);
    case 'k_duyuru': case 'k_tanitim': {
      const ic=k==='k_duyuru', metin=(ic?c.notice:c.promo)||'';
      if(can(data.me.rank,'notice')) row('En çok 400 karakter ve 6 satır','Düzenle',null,
        ic?'yaz:klanDuyuru':'yaz:klanTanitim',metin);
      klanMetni(metin,row);
      return ic?'Duyuru · Yalnız üyeler':'Tanıtım · Tüm oyuncular';
    }
    case 'k_yetki':
      for(const [id,izin] of Object.entries(PERMS)) row(izin.name,can(data.me.rank,id)?'Yetkin var':'Yetkin yok');
      return 'Yetkilerin · '+RANKS[data.me.rank].name;
    case 'k_hazine': {
      const cap=donateCap(p.lvl),kalan=Math.max(0,cap-(p.daily.cdon||0));
      row('Hazine · '+c.hq.tre+' Akçe');
      row('Bugün kalan bağış · '+kalan+' / '+cap+' Akçe');
      link('Bağış sıralaması','k_bagis');
      for(const n of CLAN_DONATE.steps) {
        const kilit=n>kalan?(kalan?'Sınırı aşar':'Sınır dolu'):n>p.akce?'Akçe eksik':'';
        const kazanc=Math.floor(n/NISAN.donatePer)+' nişan · '+Math.floor(n/CLAN_XP.donatePer)+' klan XP';
        row(n+' Akçe · '+kazanc,kilit||'Bağışla',kilit?null:{type:'clan.donate',n},'',
          c.name+' için '+n+' Akçe bağışlansın mı? '+kazanc);
      }
      return 'Klan hazinesi';
    }
    case 'k_dukkan':
      for(const x of CLAN_SHOP){
        const kalan=Math.max(0,x.max-(p.weekly.cshop?.[x.id]||0));
        const kilit=c.lvl<x.lvl?'Klan Sv. '+x.lvl:!kalan?'Hak bitti':(p.nisan||0)<x.cost?'Nişan eksik':'';
        const ad=x.name+' · '+x.cost+' nişan';
        row(ad+' · Hafta '+kalan+'/'+x.max,kilit||'Satın al',kilit?null:{type:'clan.buy',id:x.id},'',
          ad+' karşılığında alınsın mı? Bu hafta kalan hak '+kalan+'.');
      }
      return 'Klan dükkânı · '+(p.nisan||0)+' nişan';
    case 'k_gorev':
      if(data.me.fresh) row('Ödül hakkın yarın başlar. Günlük görevler gece yenilenir.');
      for(const x of data.quests){
        const q=CLAN_QUESTS.find(y=>y.id===x.id);
        const kilit=x.claimed?'Alındı':!x.done?'Sürüyor':data.me.fresh?'Bugün kilitli':'';
        const odul=q.nisan+' nişan'+(q.give||[]).map(g=>' + '+g.n+' '+(g.t==='stone'?STONES[g.g].name:g.t==='charm'?'Muska':'ödül')).join('');
        row((q.per==='day'?'Günlük':'Haftalık')+' · '+q.name+' · '+x.have+'/'+q.need+' · '+odul,
          kilit||'Al',kilit?null:{type:'clan.quest',id:x.id});
      }
      return 'Klan görevleri';
    case 'k_av': {
      const av=HUNT_DIFF[data.hunt.diff];
      // Kuşatma satırıyla aynı kilit gerekçeleri. Kural savaş, nöbet ve keşif sürerken girişi reddeder.
      const obaEngel=p.battle?'Savaş sürüyor':nobetLocked(p,now)?'Nöbet sürüyor':kesifActive(p,now)?'Keşif sürüyor':
        data.bossUsed?'Hak bitti':'';
      row('Oba Avı · '+av.name,obaEngel||'Savaş',obaEngel?null:{type:'battle.start',mode:'clanboss'},'',
        av.name+' · Tepegöz için günlük av hakkı kullanılsın mı?');
      const {tier,claimed}=data, kilit=data.me.fresh && !(c.members.find(m=>m.me)?.dmg>0);
      const kalan=CLAN.tiers[tier];
      row('Klan hasarı · '+c.dmg+' · '+tier+'/'+CLAN.tiers.length+' sandık',
        tier>claimed && !kilit?'Sandık al':'',tier>claimed && !kilit?{type:'clan.claim'}:null);
      if(kilit) row('Yeni üyesin. Sandık için bugün hasar ver veya yarını bekle.');
      link('Av kademesi · Klan katkısı %'+av.credit,'k_avSec');
      link('Bugünkü hasar sıralaması ve önceki av','k_avSira');
      kusatma(p,c,now,row);
      link('Hisar takvimi ve sıralama','hisar');
      row(kalan?'Sonraki sandığa '+(kalan-c.dmg)+' hasar kaldı.':'Tüm sandıklar açıldı.');
      CLAN.tiers.forEach((esik,i)=>row((i+1)+'. sandık · '+esik+' hasar · '+odulMetni(HUNT_CHESTS[i]),
        i<claimed?'Alındı':i>=tier?'Kilitli':kilit?'Hasar ver':'Hazır'));
      return 'Oba Avı ve Hisar';
    }
    case 'k_avSira': case 'k_avSon': return avSirasi(data,row,link,k==='k_avSon');
    case 'k_sancak':
      row(c.name+' · '+c.members.length+'/'+c.cap+' üye');
      link('Sancak ve pelerin · '+EMBLEMS[c.banner.s],'k_arma');
      if(c.notice) link('Klan duyurusunu oku','k_duyuru');
      else row('Klan duyurusu yok.');
      link('Amblem kaynakları','k_armaKaynak');
      return 'Sancak Direği';
    case 'k_arma': return 'Sancak ve pelerin';
    case 'k_armaKaynak':
      row('Amblemler · https://game-icons.net');
      row('Lorc, Delapouite ve Carl Olsen · CC BY 3.0');
      row('https://creativecommons.org/licenses/by/3.0/');
      row('Amblemler tek renkli dokuya çevrildi ve klan renkleriyle boyandı.');
      return 'Amblem kaynakları';
    default: throw Error('Bilinmeyen pencere: '+key);
  }
}
";
    }
}
