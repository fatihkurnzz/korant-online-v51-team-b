namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string ToplulukKaynagi = @"
import { CLAN_QUESTS,CLAN_SHOP,CLAN_DONATE,CLAN_XP,NISAN,donateCap } from './clan.js';
import { CLAN,ARENA,dayKey,weekDay } from './content.js';
import { RODS,FISH,fishOf,fishLeft,fishPrice } from './balik.js';
function klanYenileme(key,now) {
  if(key!=='k_dukkan'&&key!=='k_gorev'&&key!=='k_hazine') return 0;
  const gun=key==='k_dukkan'?7-weekDay(now):1;
  return (dayKey(now)+gun)*86400000-10800000;
}
function topluluk(p,key,now,row,link,data) {
  const [k,a]=key.split(':');
  switch(k){
    case 'sosyal':
      link('Posta','posta');link('Arkadaşlar','arkadas');link('Sohbet','kanal');
      link(p.clan?'Klanım':'Klan bul',p.clan?'k_hq':'klan');
      if(!p.clan&&p.lvl>=UNLOCK.clan) row('Klan kur · '+CLAN.cost+' Akçe','Ad seç',null,'yaz:klan',CLAN.cost+' Akçe karşılığında klan kurulsun mu?');
      link('Oyuncu sıralaması','siralama');
      return 'Topluluk';
    case 'posta':
      for(const x of data.mail){
        const alma=x.item||x.give.length>0;
        row((x.from?x.from+' · ':'')+x.text,alma?'Teslim al':'',alma?{type:'mail.claim',id:x.id}:null);
      }
      if(!data.mail.length) row('Posta kutusu boş.');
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
    case 'siralama':
      data.top.forEach((x,i)=>link((i+1)+'. '+x.name+' · '+x.rating+' puan'+(x.me?' · Sen':''),'kart:'+x.id));
      if(!data.top.length) row('Sıralama henüz boş.');
      return 'Yerel sıralama';
    case 'kart': {
      const x=data.card,id=x.id,r=x.rel,bot=String(id).startsWith('bot:');
      row((bot?'Yapay oyuncu':x.me?'Sen':'Yerel karakter')+' · Sv. '+x.lvl+' · Güç '+x.power);
      if(x.clan) row('Klan · '+x.clan);
      if(x.me || !r) return x.name;
      if(r.blocked) {
        row('Engelli','Engeli kaldır',{type:'social.unblock',id},'',x.name+' için engel kaldırılsın mı?');
        return x.name;
      }
      if(!bot) link('Özel mesaj','sohbet:p:'+id+':'+x.name);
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
    case 'pazar':
      link('Pazar','ilan');link('İlanlarım','benim');link('İskele','balik');
      return 'Pazar ve İskele';
    case 'ilan':case 'benim':
      if(k==='benim') link('Eşya seç','sat');
      for(const x of data.listings){
        const ad=itemBase(x.item.b).name+' +'+x.item.p+' · '+x.price+' Akçe';
        row(ad,x.mine?'Geri çek':'Satın al',{type:x.mine?'market.cancel':'market.buy',id:x.id},'',ad+(x.mine?' · İlanı geri çek?':''),x.exp);
      }
      if(!data.listings.length) row('Henüz ilan yok.');
      return k==='ilan'?'Pazar':'İlanlarım';
    case 'sat':
      for(const x of p.items) if(!Object.values(mainHero(p).eq).includes(x.id)&&!x.nt)
        link(itemBase(x.b).name+' +'+x.p,'fiyat:'+x.id);
      return 'Satışa çıkar';
    case 'balik': {
      const f=fishOf(p),r=RODS[f.rod+1];
      row(RODS[f.rod].name+' · '+fishLeft(p,now)+' hak','Olta at',{type:'fish.cast'});
      if(r) row(r.name+' · '+r.cost+' Akçe','Yükselt',{type:'fish.rod'},'',r.name+' · '+r.cost+' Akçe');
      for(const [id,n] of Object.entries(f.c)) if(n&&FISH[id]){
        const s=FISH[id].name+' × '+n+' · '+fishPrice(id)*n+' Akçe';
        row(s,'Sat',{type:'fish.sell',id},'',s);
      }
      return 'İskele';
    }
    case 'arena':
      for(const [opp,x] of data.opp.entries()){
        row(x.name+' · '+x.rating+' puan','Savaş',{type:'battle.start',mode:'arena',opp},'',x.name+' · Bir meydan hakkı kullanılsın mı?');
      }
      row('Rakipleri yenile','Yenile',{type:'arena.list',refresh:true},'','Bekleme süresinde '+ARENA.refreshCost+' Akçe alınır.');
      return 'Meydan · Yerel rakipler';
    case 'klan':
      for(const x of data.clans){
        const ad=x.name+' · Sv. '+x.lvl+' · '+x.members+'/'+x.max;
        row(ad,x.applied?'Bekliyor':x.open?'Katıl':'Başvur',x.applied?null:{type:x.open?'clan.join':'clan.apply',id:x.id},'',ad);
      }
      return 'Klan bul';
  }
  const c=data.clan;
  if(!c) {row('Klan üyeliği gerekli.');return 'Klan Obası';}
  switch(k){
    case 'k_hq':
      row(c.name+' · Sv. '+c.lvl+' · '+c.xp+' XP');
      link('Üyeler','uyeler');link('Görev panosu','k_gorev');link('Klan dükkânı','k_dukkan');link('Klan hazinesi','k_hazine');
      link('Klan sohbeti','sohbet:c');link('Oba Avı ve Hisar','k_av');link('Sancak Direği','k_sancak');
      return 'Karargâh ve Salon';
    case 'uyeler':
      for(const x of c.members) row(x.name+' · Sv. '+x.lvl+' · '+x.power+' güç');
      return c.name;
    case 'k_hazine': {
      const cap=donateCap(p.lvl),kalan=Math.max(0,cap-(p.daily.cdon||0));
      row('Hazine · '+c.hq.tre+' Akçe');
      row('Bugün kalan bağış · '+kalan+' / '+cap+' Akçe');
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
    case 'k_av':
      row('Oba Avı',data.bossUsed?'Hak bitti':'Savaş',data.bossUsed?null:{type:'battle.start',mode:'clanboss'},'','Günlük av hakkı kullanılsın mı?');
      row('Hisar · '+c.siege+' puan','Savaş',{type:'battle.start',mode:'siege'},'','Hisar hakkı kullanılsın mı?');
      if(data.tier>data.claimed) row('Av sandığı','Al',{type:'clan.claim'});
      return 'Oba Avı ve Hisar';
    case 'k_sancak':
      row(c.name+' · '+c.members.length+'/'+c.cap+' üye');
      row(c.notice||'Klan duyurusu yok.');
      return 'Sancak Direği';
    default: throw Error('Bilinmeyen pencere: '+key);
  }
}
";
    }
}
