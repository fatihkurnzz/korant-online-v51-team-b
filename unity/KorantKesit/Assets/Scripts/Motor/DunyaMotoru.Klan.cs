namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string KlanKaynagi = @"
import { RANKS,RANK_KEYS,PERMS,can,HQ_FAC,HQ_KEYS,HQ_MAX,hqLvl,hqCost,hqTime } from './clan.js';
import { BANNER_PAIRS,CAPE_COLORS,EMBLEMS,EMBLEM_KEYS,CAPE_STEPS,capeStep } from './clan.js';

function armaBilgisi(data) {
  const c=data.clan, b=c.banner, l=capeStep(c.lvl), sonraki=CAPE_STEPS[l+1];
  return {a:b.a,s:b.s,c:b.c,duzenle:can(data.me.rank,'banner'),boy:l,
    basamak:CAPE_STEPS[l].name, sonrakiSeviye:sonraki?.lvl||0,madalya:1.6*Math.round(12+9*CAPE_STEPS[l].len),
    anahtar:EMBLEM_KEYS,ad:EMBLEM_KEYS.map(k=>EMBLEMS[k]),zemin:BANNER_PAIRS.map(x=>x[0]),
    iplik:BANNER_PAIRS.map(x=>x[1]),pelerin:CAPE_COLORS};
}

function klanTesisleri(c,now,row,link) {
  const h=c.hq, u=h.up;
  row('Hazine · '+h.tre+' Akçe','Bağış',null,'k_hazine');
  if(u) row(HQ_FAC[u.id].name+' · Sv. '+u.to+' yapılıyor · '+u.by);
  if(!h.can) row('Reis veya Yardımcı yükseltme başlatabilir.');
  for(const id of HQ_KEYS) {
    const f=HQ_FAC[id], n=hqLvl(h.fac,id), to=n+1, tam=n>=HQ_MAX;
    const bonus=l=>f.unit==='%'?(f.per<0?'-%':'+%')+Math.abs(f.per)*l:'+'+f.per*l+' üye';
    const etki=f.desc+' · '+(n?bonus(n):'Yok')+(tam?'':' › '+bonus(to));
    const bedel=tam?0:hqCost(id,to), dakika=tam?0:hqTime(to)/60000;
    const engel=tam?'En yüksek':n>=h.cap?'Klan Sv. '+(2*to-1):!h.can?'Yetki yok':
      u?(u.id===id?'Yapılıyor':'Sıra dolu'):h.tre<bedel?'Akçe eksik':'';
    const ad=f.name+' · Sv. '+n;
    row(ad+(tam?'':' · '+bedel+' Akçe · '+dakika+' dk'),engel||'Yükselt',
      engel?null:{type:'clan.hqup',id},'',engel?'':ad+' › '+to+' · '+dakika+' dk\n'+etki+
      '\nKlan hazinesinden '+bedel+' Akçe harcansın mı? Kalan '+(h.tre-bedel)+' Akçe.');
    row(etki);
  }
  return {baslik:'Karargâh tesisleri',yenile:u?.end>now?u.end:0,sayac:'Yapım'};
}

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
  for(const x of d.invites) if(!d.clans.some(c=>c.id===x.id)) link(x.name+' · Tanıtım ve üyeler','klanKart:'+x.id);
  for(const x of d.clans) link(x.name+' · Tanıtım ve üyeler','klanKart:'+x.id);
  return 'Klan bul';
}

function klanMetni(metin,row) {
  if(!metin){row('Henüz metin yok.');return;}
  for(const satir of metin.split('\n')){
    let kalan=Array.from(satir);
    while(kalan.length){
      let n=26;
      if(kalan.length>n){
        const ara=kalan.lastIndexOf(' ',n);
        if(ara>0) n=ara+1;
      }
      row(kalan.splice(0,n).join('').trimEnd());
    }
  }
}

function klanKarti(data,row,link) {
  const c=data.clan, me=data.me;
  row(FACTIONS[c.faction].name+' · Sv. '+c.lvl+' · '+c.power+' güç');
  row('Üye '+c.members.length+'/'+c.max+' · En düşük güç '+c.minPower);
  if(c.mine) link('Klan karargâhım','k_hq');
  else if(me.clanless && me.same && !me.applied){
    const engel=c.members.length>=c.max?'Dolu':me.power<c.minPower?'Güç eksik':'';
    row(c.open?'Doğrudan katılım':'Başvuruyla katılım',engel||(c.open?'Katıl':'Başvur'),
      engel?null:{type:c.open?'clan.join':'clan.apply',id:c.id},'',
      c.name+' klanına '+(c.open?'katılmak':'başvurmak')+' istiyor musun?');
  }
  else if(me.applied) row('Başvurun bekliyor');
  row('Klan tanıtımı');
  klanMetni(c.promo,row);
  for(const x of c.members) row(x.name+' · '+RANKS[x.rank].name+' · Sv. '+x.lvl+' · '+x.power+' güç');
  return c.name;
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
  link('Klan içi duyuru · Yalnız üyeler','k_duyuru');
  link('Klan tanıtımı · Tüm oyuncular','k_tanitim');
  if(yetki) row('Başvuru için en düşük güç','Düzenle',null,'yaz:klanGuc',String(c.minPower));
  const uyari=rutbe!=='reis'?'':c.members.some(m=>!m.me&&!m.bot)?
    ' Reislik başka bir üyeye geçer.':' Son gerçek üyesin. Klan dağılır.';
  row('Klan üyeliğini sonlandır','Ayrıl',{type:'clan.leave'},'',c.name+' klanından ayrılmak istiyor musun?'+uyari+
    ' Pelerinini ve bugünkü Oba Avı sıralama ödülünü kaybedersin. Oba Nişanların sende kalır.');
  return 'Klan yönetimi';
}
";
    }
}
