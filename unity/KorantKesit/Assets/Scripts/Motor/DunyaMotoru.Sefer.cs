namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string SeferKaynagi = @"
import { stageDef } from './zones.js';
import { soloWaves } from './solo.js';
import { farmRuns,bagFull } from './modes.js';
import { havCd } from './kesif.js';
import { nobetLocked,slotAt } from './nobet.js';

import { ANIT,bracketOf } from './anit.js';
import { FACTIONS,factionBonus,withPct } from './content.js';
import { blessAkcePct } from './nufus.js';

function halkKarsilasmasi(p,now,row,link,kip) {
  const sancak=kip==='banner', ad=sancak?'Sancak Savaşı':ANIT.name;
  const seviyeSiniri=sancak?UNLOCK.banner:ANIT.minLevel, gunluk=sancak?5:ANIT.daily;
  const kalan=Math.max(0,gunluk-used(p,kip));
  const engel=p.lvl<seviyeSiniri?'Sv. '+seviyeSiniri+' gerekli':p.battle?'Savaş sürüyor':
    nobetLocked(p,now)?'Nöbet sürüyor':kesifActive(p,now)?'Keşif sürüyor':kalan===0?'Hak bitti':'';
  const rakip=p.faction==='ocak'?'sancak':'ocak';
  const br=bracketOf(p.lvl);
  const seviye=br?br.min+'–'+br.max:ANIT.minLevel+'+';
  const oran=factionBonus(p.faction).battleAkce+blessAkcePct(p);
  const odul=r=>Math.round(withPct(p.lvl*r.akcePer,oran))+' Akçe · '+r.san+' Şan';
  const hak='Günlük hak '+kalan+'/'+gunluk+' · '+(sancak?'4 × 4 · 3 raunt · 80 hamle/raunt':
    ANIT.side+' × '+ANIT.side+' · '+ANIT.rounds+' raunt · Sv. '+seviye);
  row(ad,engel||'Savaşa gir',engel?null:{type:'battle.start',mode:kip},'',
    ad+' · '+hak+'\nGirişte bir hak kullanılır. Savaşa girilsin mi?');
  link('Karakter','karakter');
  row(ad,'Kurallar',null,kip+'Kurallar');
  return {baslik:ad,kimlik:'anit_'+rakip,dost:'anit_'+p.faction,
    ordu:FACTIONS[p.faction].name,rakip:FACTIONS[rakip].name,hak,kalan,
    odul:sancak?'Savaş sonu 10 Şan · Alınan nokta başına +20 Şan':
      'Zafer '+odul(ANIT.reward.win)+'     Yenilgi '+odul(ANIT.reward.lose),
    ek:sancak?'2 nokta ile zafer':'Rakip başına +'+ANIT.reward.perKill+' Şan'};
}

function olasiGanimet(x) {
  if(!x || typeof x.id!=='string') return null;
  if(x.tip==='essiz') {
    const b=itemBase(x.id);
    return b?.unique ? {ad:esyaAdi(x.id),ikon:'KorantEsya/'+x.id.replace(/:/g,'_'),derece:2} : null;
  }
  let ad;
  if(x.tip==='tas' && x.id==='stone'+x.derece) ad=STONES[x.derece]?.name;
  if(x.tip==='muhur' && x.id==='seal') ad='Mühür Taşı';
  if(x.tip==='esya' && x.id==='gear') ad='Kademe eşyası';
  return ad ? {ad,ikon:'KorantSefer/'+x.id,derece:x.tip==='esya'?x.derece:-1} : null;
}

function seferTanimi(p,key) {
  const [tur,a,id]=key.split(':'), tier=Number(a);
  if(!validTier(tier) || !/^[1-9][0-9]?-[1-9][0-9]?$/.test(id) || key!==tur+':'+tier+':'+id) return null;
  const d=stageDef(id,tier);
  if(!d || d.id!==id || !CALC.stageOpen(p,id,tier)) return null;
  return {d,id,tier};
}

function seferDalgalari(d) {
  return soloWaves(d.waves,'stage').map(w=>w.map(x=>x.name).join(' · '));
}

function seferOnizle(p,key,now,data,row,link) {
  const secim=seferTanimi(p,key);
  if(!secim) return null;
  const {d,id,tier}=secim;
  const boss=d.kind==='boss', yildiz=starsOf(p,tier)[id]||0;
  const kalan=Math.max(0,ENERGY.dailyBattleCap-farmRuns(p));
  const engel=p.battle?'Savaş sürüyor':boss && !CALC.bossAvailable(p,id,tier)?'Hak bitti':
    !kalan?'Günlük sınır':bagFull(p)?'Çanta dolu':kesifActive(p,now)?'Keşif sürüyor':
    havCd(p,now)>0?'Av beklemesi':nobetLocked(p,now)?'Nöbet sürüyor':'';
  const hak=boss?(yildiz?'Günlük tek hak girişte kullanılır.':'İlk zafere kadar serbest deneme.'):
    yildiz!==3?'Seri savaş için 3 yıldız kazan.':p.lvl<UNLOCK.sweep?'Seri savaş Sv. '+UNLOCK.sweep+' ile açılır.':'';
  const bilgi=d.title+(hak?' · '+hak:'')+' · Sv. '+d.lvl+' · '+d.waves.length+' dalga · '+d.energy+' enerji';
  row(d.name,engel||'Savaşa gir',engel?null:{type:'battle.start',stage:id,tier},'',bilgi);
  link('Karakter','karakter');
  if(!engel && !boss && yildiz===3 && p.lvl>=UNLOCK.sweep) {
    for(const n of [5,10]) row(d.name,'Seri ×'+n,{type:'battle.sweep',stage:id,tier,n},'',
      d.title+' · En çok '+n+' savaş. Her giriş '+d.energy+' enerji harcar. Kalan günlük hak '+kalan+'.');
  }
  // Veriyi yalnız isteğiyle aynı aşamadaysa göster. Olası düşüşleri kazanılmış eşyalara ekleme.
  const ganimet=data.stage===id && data.tier===tier && Array.isArray(data.loot)
    ? data.loot.slice(0,4).map(olasiGanimet).filter(Boolean):[];
  return {baslik:STAGE_TIERS[tier].name+' · '+id,rakip:d.name,kimlik:d.gate||d.mob,
    bilgi:'Sv. '+d.lvl+' · '+d.energy+' enerji',hak,yildiz,kalan,ganimet,
    dalgalar:seferDalgalari(d)};
}

function seriRaporu(p,r,n,row) {
  if(![5,10].includes(n) || !Number.isInteger(r.runs) || r.runs<1 || r.runs>n) return 'Seri savaş';
  const yuzde=100*r.xp/Math.max(1,xpNeed(p.lvl-r.levels));
  const xp=yuzde>=10?Math.floor(yuzde):yuzde.toFixed(yuzde>=1?1:2).replace('.',',');
  row(r.wins+' zafer · '+(r.runs-r.wins)+' yenilgi · '+p.energy+' enerji kaldı');
  row('+'+r.akce+' Akçe · +%'+xp+' XP'+(r.levels?' · +'+r.levels+' seviye':''));
  if(r.dailyCap) row('Günlük sefer hakkın bitti.');
  else if(r.bagFull) row('Çantan doldu.');
  else if(r.runs<n) row('Kalan savaşlar için enerjin yetmedi.');
  const oduller=odulSatirlari(r);
  for(const ad of oduller) row(ad);
  if(!oduller.length) row('Bu seride eşya düşmedi.');
  return 'Seri savaş · '+r.runs+'/'+n;
}
";
    }
}
