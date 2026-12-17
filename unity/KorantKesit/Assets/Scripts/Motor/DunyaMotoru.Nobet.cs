namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string NobetKaynagi = @"
import { NOBET } from './nobet.js';

function kristalNobeti(p,now,v,row) {
  const baslik=NOBET.name;
  if(!v.br) {
    row(NOBET.npc+' · '+NOBET.place);
    row('Nöbet '+v.min+'. seviyede açılır.','Kilitli');
    return {baslik,yenile:0};
  }
  const grup=NOBET.brackets[v.br].name;
  const kayit=v.phase==='reg', kosu=v.phase==='run';
  const benim=v.joined && !v.left && p.nobet?.key===v.key;
  const parti=v.parties.find(x=>x.id===v.mine);
  const durum= v.phase==='wait'?'Kayıt bekleniyor':kayit?'Kayıt açık':v.won?'Kristal korundu':
    v.over?'Nöbet sona erdi':'Kristal savunuluyor';
  row(grup+' · '+durum+' · '+v.regN+' katılımcı');
  const ayril=()=>row('Nöbetten ayrıl','Ayrıl',{type:'nobet.leave'},'',
    'Kayıt ücreti iade edilmez. Aynı nöbete yeniden katılamazsın. Ayrılmak istiyor musun?');
  if(v.left) row('Bu nöbetten ayrıldın.');
  else if(kayit && !benim) {
    const engel=p.akce<v.fee?'Akçe yetersiz':'';
    if(kesifActive(p,now)) row('Keşif bitene kadar savaşa giremezsin.');
    row('Katılım · '+v.fee+' Akçe',engel||'Kaydol',engel?null:{type:'nobet.join'},'',
      v.fee+' Akçe harcansın mı? Nöbet boyunca diğer savaşlar ve keşif kapanır. Ayrılırsan ücret iade edilmez.');
  } else if(kayit && benim) {
    row('Kaydın alındı. Başlangıçta bu ekran yenilenir.');
    ayril();
  } else if(!benim) row('Bir sonraki kayıt için nöbetin bitmesini bekle.');
  else if(v.over) {
    if(v.got) row('Sandık ödülünü aldın.');
    else if(v.chest?.chest) {
      const c=NOBET.chests[v.chest.chest];
      const odul=odulMetni(c.give.filter(x=>v.chest.full||x.t==='akce'));
      row(c.name+(v.chest.full?'':' · Haftalık sınır, yalnız Akçe'),'Al',{type:'nobet.claim'},'',c.name+' · '+odul);
    } else row(v.chest?.why||'Sandık kazanılmadı.');
    if(!v.chest?.chest || v.got) row('Sonuçtan çık','Devam et',{type:'nobet.leave'},'','Sıradaki nöbeti görmek için sonuçtan çıkılsın mı?');
  } else if(kosu) {
    if(parti && !parti.failed) {
      const muhafiz=NOBET.buffAt.some((dk,i)=>v.minute>=dk && v.buffs<=i);
      const ad=v.bossReady?MOBS[NOBET.boss].name:muhafiz?MOBS[NOBET.guard].name:'Dalga savaşı';
      row(ad+' · '+v.waves+'/'+v.of+' dalga','Savaş',{type:'battle.start',mode:'nobet'},'',
        ad+' · Partinin yenilgileri '+parti.lost+'/'+v.failAt+'. Savaşa girilsin mi?');
    } else row('Partin düştü.');
    ayril();
  }
  if(parti) row(parti.name+' · %'+parti.pct+' · '+parti.lost+'/'+v.failAt+' yenilgi');
  row('Haftalık tam sandık hakkı '+v.weekLeft+'/'+v.weekMax,'Yenile',null,'nobet');
  if(kosu||v.phase==='done') {
    row(NOBET.crystal+' · '+v.waves+'/'+v.of+' dalga · '+v.buffs+' güçlendirme');
    for(const x of v.parties) row(x.name+' · '+x.n+' kişi · '+(x.failed?'Düştü':'%'+x.pct)+' · '+x.dmg+' hasar');
  }
  // Menü yalnız zaman sınırında tazelenir. Yenileme kayıt, savaş ya da sandık komutu çalıştırmaz.
  let yenile=kayit?v.start:kosu?v.end:v.phase==='wait'?v.regAt:0;
  let sayac=kayit?'Başlamasına':kosu?'Bitmesine':'Kayıt açılışına';
  if(kosu && benim && !v.over && !v.bossReady) {
    const dakika=[...NOBET.buffAt,NOBET.bossAt].find(dk=>v.start+dk*60000>now);
    if(dakika!=null) {yenile=v.start+dakika*60000;sayac='Sonraki aşama';}
  }
  if(benim && v.over && !kayit) { yenile=0; sayac=''; }
  if(kayit && !benim && kesifActive(p,now) && p.kesif.end<yenile) {yenile=p.kesif.end;sayac='Keşif bitimine';}
  return {baslik,yenile,sayac};
}
";
    }
}
