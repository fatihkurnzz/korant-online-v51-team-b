namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string RaporKaynagi = @"
import { describe,sideStats,REPORT_DAYS,REPORT_KEEP,DEF_KEEP } from './report.js';
import { LEAGUES } from './content.js';
import { SEASON,seasonNo,seasonWeek,softWeek,softSeason,LEAGUE_REWARD,RANK_REWARD } from './pvp.js';

function raporSonucu(x) {
  if(x.draw) return 'Beraberlik';
  if(x.kind==='d') return x.win?'Savunman düştü':'Savunman tuttu';
  return x.mode==='clanboss'?'Av bitti':x.win?'Zafer':'Yenilgi';
}

function raporAdi(x) {
  if(x.kind==='d') return x.by+(x.mode==='live'?' · Canlı Meydan':' · Meydan');
  return x.title||'Savaş';
}

function raporListesi(savunma,data,row) {
  const liste=savunma?data.def:data.mine;
  row('Son '+(savunma?DEF_KEEP+' savunma':REPORT_KEEP+' savaş')+' · '+REPORT_DAYS+' gün');
  if(!liste.length) row(savunma?'Henüz savunmana saldırı yapılmadı.':'Henüz savaş raporun yok.');
  for(const x of liste){
    const tarih=new Date(x.at+10800000).toISOString();
    const an=tarih.slice(8,10)+'.'+tarih.slice(5,7)+' '+tarih.slice(11,16);
    const ad=Array.from(raporAdi(x));
    row((ad.length>30?ad.slice(0,29).join('')+'…':ad.join(''))+' · '+raporSonucu(x)+' · '+an,
      'Raporu aç',null,'rapor:'+x.at+':'+x.id);
  }
  return savunma?'Savunmalarım':'Savaşlarım';
}

// Aynı yuva başka bir savaş için kullanılabilir. Eski bir başlıkla yeni kaydı açma.
function raporDetayi(key,x,now,row,link) {
  const bolum=key.split(':')[0], ek=':'+x.at+':'+x.id;
  if(key!==bolum+ek || !x.rep || x.at<now-REPORT_DAYS*86400000){
    row('Bu kayıt değişti. Listeye geri dön.');
    return 'Rapor yenilendi';
  }
  const sav=x.kind==='d', biz=sav?'B':'A';
  if(bolum==='raporTur'||bolum==='raporBirim') return raporSatirlari(x.rep,biz,bolum,row);
  const yaz=raporYazici(row);
  yaz(raporAdi(x));
  row(raporSonucu(x)+' · '+x.turns+' tur');
  link('İki tarafın hasar ve iyileştirmesi','raporBirim'+ek);
  link('Savaşı tur tur incele','raporTur'+ek);
  if(sav && x.win && !x.draw && /^[0-9]{1,15}$/.test(x.byId))
    row(x.by+' · Kan Davası','Rakibi bul',null,'kanDavasi:'+x.byId);
  return 'Savaş raporu';
}

function raporYazici(row) {
  // Uzun çoklu vuruşların sonunu kesmeden, sözcük sınırlarında böl.
  return function yaz(metin) {
    let s='';
    for(const kelime of metin.replace(/→/g,'›').split(/\s+/)){
      if(s && s.length+kelime.length>47){row(s);s='';}
      s=s?s+' '+kelime:kelime;
    }
    if(s) row(s);
  };
}

function raporSatirlari(rep,biz,bolum,row) {
  const yaz=raporYazici(row), onlar=biz==='A'?'B':'A';
  if(bolum==='raporTur'){
    // Aynı İngilizce adı kullanan farklı sınıflar var. Yalnız hamle başlığını kimlikle çevir.
    const hamleler=rep.log.filter(e=>e[0]==='s');
    let i=0;
    for(const satir of describe(rep,biz)) {
      let metin=satir.x;
      if(satir.k==='skill') {
        const e=hamleler[i++], id=e?.[3], ad=SKILLS[id]?.name;
        if(!satir.pet && ad && e[1]===satir.n) {
          // Raporda o gün kullanılan silah yok. Bugünkü kuşanımdan geçmiş bir vuruşa ad verme.
          const tr=['w_basic','r_basic','p_basic'].includes(id)?'Temel saldırı':korantBeceriAdi(id,ad);
          if(tr!==ad) metin=metin.replace(' ('+ad+') →',' ('+tr+') →');
        }
      }
      yaz(metin);
    }
    return 'Tur kaydı';
  }
  if(bolum==='raporBirim'){
    for(const taraf of [biz,onlar]){
      const toplam=sideStats(rep,taraf,biz);
      row((taraf===biz?'Sen':'Rakip')+' · '+toplam.sum.d+' hasar · '+toplam.sum.h+' iyileştirme');
      for(const u of toplam.rows){
        yaz(u.name+' · Sv. '+u.l+(u.x?' · Düştü':''));
        yaz('Hasar '+u.d+' · Alınan '+u.t+' · İyileştirme '+u.h);
        yaz('Kalkan '+u.a+' · Alt edilen '+u.k);
        if(u.pd||u.ph) yaz('Yoldaş payı · Hasar '+(u.pd||0)+' · İyileştirme '+(u.ph||0));
      }
    }
    return 'Birim dökümü';
  }
}

// Henüz kapanmamış sonuç ekranı, arşiv yuvası değişse bile yalnız bu savaşın verisini okur.
function sonucDokumu(rep) {
  if(!Array.isArray(rep?.units) || !rep.units.length || !Array.isArray(rep.log)) return;
  const birimler=[], turlar=[];
  try {
    raporSatirlari(rep,'A','raporBirim',s=>birimler.push(s));
    raporSatirlari(rep,'A','raporTur',s=>turlar.push(s));
    return {birimler,turlar};
  } catch {
    // Eksik bir rapor ödenmiş ödülün gösterilmesini engellemesin.
    return;
  }
}

function sezonEkrani(key,p,now,d,row,link) {
  if(key==='sezonSira'||key==='sezonSon'){
    const once=key==='sezonSon', s=once?d.last:d;
    if(!s || !s.top.length) row('Sıralama kaydı yok.');
    else s.top.forEach((x,i)=>row((i+1)+'. '+x.name+(x.me?' (sen)':'')+' · '+
      (FACTIONS[x.faction]?.name||'')+' · '+x.rating+' puan'));
    return s?'Sezon '+s.no+' · İlk 10':'Geçen sezon';
  }
  const a=p.arena;
  if(key==='sezonGecmis'){
    if(!a.hist?.length) row('Henüz kapanmış sezonun yok.');
    for(const x of a.hist||[]){
      row('Sezon '+seasonNo(x.sn)+' · '+LEAGUES[x.lg].name+' · '+x.r+' puan'+(x.rank?' · '+x.rank+'. sıra':''));
      row(x.w+' zafer · '+x.l+' yenilgi · '+(x.paid?'Ödül postalandı':'Maç sayısı yetersiz'));
    }
    link('Ödül postalarını kontrol et','posta');
    return 'Sezon geçmişim';
  }
  if(key==='sezonOdul'){
    row('En az '+SEASON.minGames+' maç · Lig ve sıra ödülleri toplanır');
    row('Parça sayısı her bir tür için geçerli');
    const odul=(ad,x)=>{
      row(ad+' · '+x.yakut+' Yakut · '+x.shard+' parça'+(x.stone2?' · '+x.stone2+' '+STONES[2].name:''));
      if(x.title) row('Sezon unvanı · '+seasonTitle(x.title));
    };
    LEAGUE_REWARD.forEach((x,i)=>odul(LEAGUES[i].name,x));
    let ilk=1;
    for(const x of RANK_REWARD){
      odul((ilk===x.max?ilk:ilk+'–'+x.max)+'. sıra',x);
      ilk=x.max+1;
    }
    return 'Sezon ödülleri';
  }
  const eksik=SEASON.minGames-(a.sw||0)-(a.sl||0);
  const sonraki=LEAGUES.find(x=>x.min>a.rating);
  const hafta=SEASON.weeks-1-seasonWeek(now);
  let son=a.rating;
  for(let i=0;i<hafta;i++) son=softWeek(son);
  const bitis=new Date(d.end+10800000).toISOString();
  row(leagueOf(a.rating).name+' · '+a.rating+' puan'+(d.rank?' · '+d.rank+'. sıra':''));
  row((a.sw||0)+' zafer · '+(a.sl||0)+' yenilgi · '+(eksik>0?eksik+' maç kaldı':'Ödül hakkı var'));
  row(sonraki?sonraki.name+' ligine '+(sonraki.min-a.rating)+' puan kaldı':'En üst ligdesin');
  row('Sezon sonu · '+bitis.slice(8,10)+'.'+bitis.slice(5,7)+'.'+bitis.slice(0,4)+' · '+bitis.slice(11,16)+' TSİ');
  link('Bu sezonun ilk onu','sezonSira');
  link('Geçen sezonun ilk onu','sezonSon');
  link('Geçmişim ve ödül postaları','sezonGecmis');
  link('Lig ve sıralama ödülleri','sezonOdul');
  if(markTitles(a.mark,now).length) link('Kazanılan unvanları seç','unvan');
  row('Puanın değişmezse tahmini sonuçlar');
  if(hafta) row('Pazartesi · '+softWeek(a.rating)+' puan');
  row('Sezon sonunda '+son+' puan · '+leagueOf(son).name);
  row('Yeni sezona başlangıç · '+softSeason(son)+' puan');
  return 'Meydan · Sezon '+d.no;
}
";
    }
}
