namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string KlanKaynagi = @"
import { RANKS,RANK_KEYS,PERMS,can } from './clan.js';

function klanBul(p,d,row,link) {
  if(p.clan){
    link((p.clanName||'Klanım')+' · Karargâh','k_hq');
    return 'Klan üyeliğin';
  }
  const guc=partyPower(p);
  const ad=x=>x.name+' · Sv. '+x.lvl+' · '+x.members+'/'+x.max;
  const dolu=x=>x.members>=x.max;
  const davetli=new Set(d.invites.map(x=>x.id));
  for(const x of d.invites){
    row(ad(x)+' · Davet',dolu(x)?'Dolu':'Katıl',dolu(x)?null:{type:'clan.join',id:x.id},'',
      x.by+' seni '+x.name+' klanına davet etti. Katılmak istiyor musun?');
    row(x.name+' · Daveti geri çevir','Reddet',{type:'clan.decline',id:x.id},'',
      x.name+' klanının daveti reddedilsin mi?');
  }
  for(const id of d.apps){
    const x=d.clans.find(c=>c.id===id)||d.invites.find(c=>c.id===id);
    const isim=x?x.name:'Klan #'+id;
    row(isim+' · Başvuru bekliyor','Geri çek',{type:'clan.unapply',id},'',
      isim+' için başvurun geri çekilsin mi?');
  }
  for(const x of d.clans){
    if(davetli.has(x.id) || x.applied) continue;
    const engel=dolu(x)?'Dolu':guc<x.minPower?'Güç eksik':'';
    const esik=x.minPower?' · '+x.minPower+' güç':'';
    row(ad(x)+esik,engel||(x.open?'Katıl':'Başvur'),engel?null:{type:x.open?'clan.join':'clan.apply',id:x.id},'',
      x.name+' klanına '+(x.open?'katılmak':'başvurmak')+' istiyor musun?');
  }
  if(!d.clans.length && !d.apps.length && !d.invites.length) row('Henüz kendi halkından bir klan yok.');
  return 'Klan bul';
}

function klanBasvurulari(c,rutbe,row) {
  if(!can(rutbe,'invite')) row('Başvuruları görmek için yetkin yok.');
  else if(!c.apps.length) row('Bekleyen başvuru yok.');
  else for(const a of c.apps){
    const dolu=c.members.length>=c.cap;
    row(a.name+' · Sv. '+a.lvl+' · '+a.power+' güç',dolu?'Dolu':'Kabul et',
      dolu?null:{type:'clan.accept',id:a.id},'',a.name+' klana kabul edilsin mi?');
    row(a.name+' · Başvuruyu geri çevir','Reddet',{type:'clan.reject',id:a.id},'',
      a.name+' adlı oyuncunun başvurusu reddedilsin mi?');
  }
  return 'Klan başvuruları';
}

function klanUyeKarti(c,rutbe,id,row,link) {
  const m=c.members.find(x=>String(x.id)===id);
  if(!m){row('Bu üye artık klanda değil.');return 'Üye bilgisi';}
  const ad=m.name, unvan=RANKS[m.rank].name;
  row(unvan+' · Sv. '+m.lvl+' · '+m.power+' güç');
  row('Av hasarı '+m.dmg+' · Bağış '+m.don+' Akçe');
  if(!m.bot && !m.me) link('Oyuncu kartı','kart:'+m.id);
  if(m.me || RANKS[m.rank].order>=RANKS[rutbe].order) return ad;
  if(can(rutbe,'rank')) for(const rank of RANK_KEYS){
    const r=RANKS[rank];
    if(rank===m.rank || r.order>=RANKS[rutbe].order) continue;
    const dolu=c.members.filter(x=>x.rank===rank).length>=r.max;
    row(unvan+' › '+r.name,dolu?'Dolu':'Değiştir',dolu?null:{type:'clan.rank',id:m.id,rank},'',
      ad+' için rütbe değiştirilsin mi? '+unvan+' › '+r.name);
  }
  if(can(rutbe,'kick')) row('Üyeliği sonlandır','Çıkar',{type:'clan.kick',id:m.id},'',
    ad+' adlı üye '+c.name+' klanından çıkarılsın mı? Bugünkü av hasarı klan toplamında kalır, üye sıralamadan çıkar.');
  if(can(rutbe,'transfer') && !m.bot) row('Reisliği devret','Devret',{type:'clan.transfer',id:m.id},'',
    c.name+' klanının reisliğini '+ad+' adlı üyeye devretmek istiyor musun? Reisliği sana yalnızca yeni reis geri verebilir.');
  return ad;
}

function klanYonetimi(c,rutbe,row,link) {
  const yetki=can(rutbe,'notice');
  row('Rütben · '+RANKS[rutbe].name,'Yetkiler',null,'k_yetki');
  row(c.open?'Üye alımı açık':'Üye alımı başvuruyla',yetki?(c.open?'Başvuruya geç':'Doğrudan al'):'',
    yetki?{type:'clan.settings',open:!c.open}:null,'',c.name+' için '+(c.open?'başvuruyla üye alımına geçilsin mi?':'doğrudan katılım açılsın mı?'));
  row('Üye '+c.members.length+'/'+c.cap+' · En düşük güç '+c.minPower);
  if(can(rutbe,'invite')) link('Başvurular · '+c.apps.length,'k_basvuru');
  if(c.notice) row(c.notice,'Duyuru',null,'oku:');
  if(c.promo) row(c.promo,'Tanıtım',null,'oku:');
  const uyari=rutbe!=='reis'?'':c.members.some(m=>!m.me&&!m.bot)?
    ' Reislik başka bir üyeye geçer.':' Son gerçek üyesin. Klan dağılır.';
  row('Klan üyeliğini sonlandır','Ayrıl',{type:'clan.leave'},'',c.name+' klanından ayrılmak istiyor musun?'+uyari+
    ' Pelerinini ve bugünkü Oba Avı sıralama ödülünü kaybedersin. Oba Nişanların sende kalır.');
  return 'Klan yönetimi';
}
";
    }
}
