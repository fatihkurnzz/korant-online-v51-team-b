namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string YeminKaynagi = @"
import { YEMIN,yeminDone,yeminLevel,yeminRewards } from './yemin.js';
import { CHAMP_REFRESH_MS } from './content.js';

// Unvanlar monument.view önbelleğinden, haftalık hak oyuncunun savaş kaydından gelir.
function yeminPanosu(p,key,now,d,row,link) {
  const hafta=nextWeekAt(now), tazele=d.next>now?Math.min(hafta,d.next):hafta;
  const hak=yeminDone(p,weekKey(now)), ilk=!p.rk?.fr?.includes(YEMIN.frame);
  const odul=yeminRewards(yeminLevel(p)).map(x=>x.n+' '+(x.t==='akce'?'Akçe':STONES[x.g].name)).join(' · ');
  const c=d.champ, k=d.clan;
  const sure=CHAMP_REFRESH_MS/60000+' dakikada bir güncellenir.';
  const pano=(baslik,yenile=tazele)=>({baslik,yenile,sayac:yenile===hafta?'Hafta sonu':'Yenilenme'});
  if(key==='anitSampiyon') {
    if(!c) row('Henüz şampiyon yok. Meydan Sv. '+UNLOCK.arena+' ile açılır.');
    else {
      row(c.name+(c.me?' · Sen':'')+' · '+diyarHalki(c.faction)+' · Sv. '+c.lvl,'Profil',null,'kart:'+c.id);
      row('Güç '+c.power+' · Klan · '+(c.clan||'Yok'));
      row(c.rating==null?'Meydan puanı yok.':c.rating+' Meydan puanı · '+leagueOf(c.rating).name);
    }
    row('Meydan birincisi · Unvan ve çerçeve '+sure,'Sıralama',null,'siralama');
    return pano(TITLES.champ.name);
  }
  if(key==='anitLider') {
    if(!k) row('Henüz klan yok. Klanlar Sv. '+UNLOCK.clan+' ile açılır.');
    else {
      row(k.name+(k.mine?' · Klanın':'')+' · '+diyarHalki(k.faction),'Klan',null,'klanKart:'+k.id);
      row('Sv. '+k.lvl+' · Güç '+k.power+' · '+k.members+'/'+k.max+' üye');
      row('Lider · '+(k.leader||'Yok'),k.leaderId?'Profil':'',null,k.leaderId?'kart:'+k.leaderId:'');
    }
    row('En güçlü klanın üyeleri · Unvan ve çerçeve '+sure,'Sıralama',null,'siralama:c:now:0');
    return pano(TITLES.clan.name);
  }
  if(key==='anitKrallar') {
    for(const f of ['sancak','ocak']) {
      const r=d.rulers?.[f], halk=diyarHalki(f);
      if(!r) row(halk+' · Taht boş');
      else row(halk+' · '+r.name+(r.me?' · Sen':'')+'\nSv. '+r.lvl+' · '+r.votes+'/'+r.total+' oy','Profil',null,'kart:'+r.id);
    }
    link('Bu haftanın seçimi · Pazartesi 00.00 TSİ','otagSecim');
    link('Kral Otağı ve Irk Hazinesi','otag');
    return pano('İki halkın kralları',hafta);
  }
  if(key==='yeminBilgi') {
    row('Küllerin Tarikatı · '+YEMIN.waves+' dalga · Yemin Bozan');
    row('Seninle birlikte kendi halkından '+YEMIN.allies.own+', diğer halktan '+YEMIN.allies.other+' yoldaş.');
    row('Haftanın ilk zaferi · '+odul);
    row(ilk?'İlk zaferde Taş Yemini çerçevesi kazanırsın.':'Taş Yemini çerçeven var.','Çerçeveler',null,'cerceve');
    row((hak?'Bu hafta kazandın.':'Yenilirsen tekrar deneyebilirsin.')+' Pazartesi 00.00 TSİ yenilenir.');
    return pano('Yemin ve ödüller',hafta);
  }
  const kesif=kesifActive(p,now),nobet=nobetLocked(p,now);
  const engel=p.lvl<YEMIN.unlock?'Sv. '+YEMIN.unlock+' gerekli':hak?'Haftalık zafer alındı':
    p.battle?'Savaş sürüyor':nobet?'Nöbet sürüyor':kesif?'Keşif sürüyor':'';
  let yenile=tazele;
  if(kesif) yenile=Math.min(yenile,p.kesif.end);
  if(nobet) yenile=Math.min(yenile,slotAt(p.nobet.br,p.nobet.start,now).end);
  row('Haftalık Taş Yemini',engel||'Yemin et',engel?null:{type:'battle.start',mode:'yemin'},'',
    engel?'':'Elentha ile Kragmir aynı taşa el basar.\n'+YEMIN.waves+' dalga · '+odul+'\nSavaşa girilsin mi?',hafta);
  row('Zafer ödülleri',ilk?'İlk zaferde çerçeve':'Kuralları gör',null,'yeminBilgi');
  row(TITLES.champ.name,c?.name||'Henüz yok',null,'anitSampiyon');
  row(TITLES.clan.name,k?.name||'Henüz yok',null,'anitLider');
  row('İki halkın kralları','Tahtları gör',null,'anitKrallar');
  row('Büyük Sefer','Halk puanları',null,'halkYarisi');
  return pano('Taş Yemini',yenile);
}
";
    }
}
