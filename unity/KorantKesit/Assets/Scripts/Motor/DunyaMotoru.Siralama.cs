namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string SiralamaKaynagi = @"
import { PERIODS,perKey } from './rankper.js';
import { WAR_BONUS,warBonusLine,bonusLines,TITLES } from './content.js';

// rankper.js dönemleri UTC ile başlar. Büyük Sefer ayrı bir TSİ haftası kullanır.
function siraBitis(per,now) {
  if(per==='now') return 0;
  const yeni=perKey(per,now)+1;
  if(per==='d') return yeni*86400000;
  if(per==='w') return (yeni*7-3)*86400000;
  return Date.UTC(Math.floor(yeni/12),yeni%12,1);
}

function buyukSeferSirasi(now,d,row,link) {
  const fark=d.now.ocak-d.now.sancak;
  for(const k of ['ocak','sancak'])
    row(FACTIONS[k].name+' · '+d.now[k]+' puan'+(d.holder===k?' · '+WAR_BONUS.name:'')+
      '\n'+bonusLines(k).join(' · '));
  row((!fark?'İki halk eşit':FACTIONS[fark>0?'ocak':'sancak'].name+' '+Math.abs(fark)+' puan önde')+
      ' · Katkın '+d.mine+' puan','Yenile',null,'halkYarisi');
  row('Geçen hafta · '+(d.winner?FACTIONS[d.winner].name+' kazandı':'Berabere')+
      '\n'+FACTIONS.ocak.name+' '+d.last.ocak+' · '+FACTIONS.sancak.name+' '+d.last.sancak);
  row(WAR_BONUS.name+' · '+(d.holder?FACTIONS[d.holder].name:'Etkin değil')+
      '\nHaftanın galibi '+warBonusLine+' düşürür.');
  row('Pazartesi 00.00 TSİ · Aşama 1, Boss 5, Meydan 2 ve Sancak Savaşı turu 3 puan.');
  link('Bölge hâkimiyeti','diyarHarita');
  const hafta=nextWeekAt(now);
  return {baslik:'Büyük Sefer',yenile:d.holder?Math.min(hafta,d.buffUntil):hafta,sayac:d.holder?'Bonus sonu':'Hafta sonu'};
}

function siraPanosu(p,key,now,data,rows,row,link) {
  if(key==='halkYarisi') return buyukSeferSirasi(now,data,row,link);
  const [ekran,tur='p',per='now',fac='0']=key.split(':');
  const oyuncu=tur==='p', genel=per==='now', halk=fac==='1';
  const baslik=(oyuncu?'Oyuncular':'Klanlar')+' · '+(genel?'Genel':PERIODS[per]);
  const suz=halk?'Halkım':'Tümü';
  if(ekran==='siraSec') {
    link(oyuncu?'Klan sıralaması':'Oyuncu sıralaması','siralama:'+(oyuncu?'c':'p')+':'+per+':'+fac);
    link(halk?'İki halkı da göster':'Yalnız halkımı göster','siralama:'+tur+':'+per+':'+(halk?'0':'1'));
    link('Halklar · Büyük Sefer','halkYarisi');
    for(const [id,ad] of Object.entries({now:'Genel',...PERIODS}))
      row(ad+(id==='now'?(oyuncu?' · Meydan puanı':' · Klan gücü'):' · Kazanç (UTC)'),
        per===id?'Seçili':'Seç',null,per===id?'':'siralama:'+tur+':'+id+':'+fac);
    return {baslik:baslik+' · '+suz};
  }
  row(suz+' · '+(genel?(oyuncu?'Meydan puanı':'Toplam klan gücü'):'Dönem kazancı (UTC)'),
    'Seçenekler',null,'siraSec:'+tur+':'+per+':'+fac);
  const ben=data.top.findIndex(x=>oyuncu?x.me:x.mine);
  if(ben>=0) row((oyuncu?'Sıran':'Klanının sırası')+' · #'+(ben+1),oyuncu?'Sırama git':'Klanıma git',null,'siramiBul');
  if(!data.top.length) row(oyuncu?'Henüz sıralamada oyuncu yok.':'Henüz sıralamada klan yok.');
  data.top.forEach((x,i)=>{
    const puan=genel?(oyuncu?x.rating:x.power):x.score;
    const paye=oyuncu?TITLES[x.title]?.name:x.lead?TITLES.clan.name:'';
    const unvan=oyuncu && (x.me?gorunenUnvan(p,now):achTitle(x.ti));
    const rutbe=oyuncu && x.rk!=null?rankName(x.rk)+' ':'';
    const ad='#'+(i+1)+' · '+rutbe+(unvan?'['+unvan+'] ':'')+x.name+
      (i===ben?(oyuncu?' · Sen':' · Klanın'):'')+(paye?' · '+paye:'');
    const bilgi=oyuncu && x.il!=null?' · Eşya Sv. '+x.il:!oyuncu && genel?' · '+x.members+'/'+x.max+' üye':'';
    row(ad+'\n'+FACTIONS[x.faction].name+' · Sv. '+x.lvl+bilgi+' · '+(genel?'':'+')+puan+(oyuncu?' puan':' güç'),
      oyuncu?'Profil':'Klan',null,(oyuncu?'kart:':'klanKart:')+x.id);
    if(i===ben) rows[rows.length-1].benimSiram=true;
  });
  return {baslik,yenile:siraBitis(per,now),sayac:'Dönem sonu'};
}
";
    }
}
