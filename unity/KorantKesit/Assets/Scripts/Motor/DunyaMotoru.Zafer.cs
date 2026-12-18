namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string ZaferKaynagi = @"
import { ZAFER } from './zafer.js';

// Büyük Sefer'in güncel sıralamasından ayrı, son tamamlanan haftanın belgesi.
function zaferPanosu(now,z,row) {
  const w=z.war, galip=w.winnerFaction, s=w.scores.sancak, o=w.scores.ocak;
  const odul=z.won?ZAFER.win:ZAFER.lose, gun=now+z.msToReset;
  const yenile=z.buffActive?Math.min(gun,z.buffUntil):gun;
  const kahramanlar=w.mvps.slice(0,3).map((m,i)=>({
    ad:(i+1)+'. '+m.name, bilgi:diyarHalki(m.faction)+' · Sv. '+m.level, puan:String(m.points)
  }));
  const zafer={
    sonuc:galip?diyarHalki(galip)+' galip':'Berabere',
    tarih:(w.source==='default'?'Örnek savaş':'Son Büyük Sefer')+' · '+w.warDate.split('-').reverse().join('.'),
    sol:'Elentha · '+s, sag:'Kragmir · '+o, oran:s+o>0?s/(s+o):.5, kahramanlar,
    ad:odul.name, miktar:'+'+odul.akce+' Akçe · +'+odul.energy+' Enerji',
    etki:z.won?odul.buffHours+' saat · +%'+odul.xpPct+' XP ve +%'+odul.akcePct+' Akçe':'',
    lutuf:z.buffActive?z.buffUntil:0, gun
  };
  row(odul.name,z.claimedToday?'Bugün alındı':'Ödülü al',z.claimedToday?null:{type:'zafer.claim'},'','',gun);
  row('Bu haftanın Büyük Sefer puanları','Büyük Sefer',null,'halkYarisi');
  return {zafer,yenile,sayac:'Yeni ödül'};
}
";
    }
}
