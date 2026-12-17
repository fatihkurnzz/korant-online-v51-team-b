using Jint;
namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        // Görünüm yalnız kayıt kopyasından üretilir. Komutlar yine world.dispatch üzerinden yürür.
        const string MenuKaynagi = @"
import { mainHero, mainId, clsOf } from './roster.js';
import { SLOTS,itemBase,upOdds,upFee,UP_STONES,STONES,stoneGrade,maxPlusOf } from './items.js';
import { unlockedSkills } from './hero.js';
import { SKILLS } from './skills.js';
import { merchantShelves,npcLeft,npcPots,npcScrolls } from './npc.js';
import { TUT_STEPS,TUT_NEED,TUT_HUNT } from './meta.js';
import { MINE,QUESTS,BAG_LIMIT,freeSpinLeft } from './content.js';
import { fogNow } from './realm.js';
function panel(p,key,now) {
  let baslik=''; const rows=[], h=mainHero(p), t=p.tut, step=t && !t.end ? TUT_STEPS[t.s] : '';
  const row=(ad,etiket='',komut=null,hedef='',uyari='',son=0)=>rows.push({son,ad,etiket,komut:komut?JSON.stringify(komut):'',hedef,uyari});
  const link=(ad,k)=>row(ad,'Aç',null,k);
  const al=(ad,price,action,desc='')=>row(ad+'  ·  '+price+' Akçe','Satın al',action,'',ad+'  ·  '+price+' Akçe'+desc);
  const esya=it=>itemBase(it.b).name+' +'+it.p;
  const seviye=p.mine.lvl;
  switch(key) {
    case 'canta':
    case 'anvil':
      for(const it of [...p.items].sort((a,b)=>Number(b.id===t?.f?.buyId)-Number(a.id===t?.f?.buyId))){
        const slot=Object.keys(h.eq).find(k=>h.eq[k]===it.id);
        const ad=esya(it)+(slot?'  ·  '+SLOTS[slot]:'');
        if(key==='canta') row(ad,slot?'Çıkar':'Kuşan',slot?{type:'item.unequip',slot}:{type:'item.equip',id:it.id});
        else if(it.p>=maxPlusOf(it)) row(ad,'En yüksek');
        else {
          const g=stoneGrade(it), n=UP_STONES[it.p], odds=upOdds(it,{fog:fogNow(now)});
          row(ad,'Güçlendir',{type:'anvil.upgrade',id:it.id},'',ad+'  ·  '+upFee(it,p)+' Akçe  ·  '+n+' '+STONES[g].name+' ('+p.stones[g]+' var) · %'+Math.round(100*odds.ok)+' başarı'+(odds.drop?' · Seviye düşebilir':''));
        }
      }
      break;
    case 'merchant':
    case 'c_silah': {
      const shelf=merchantShelves(p,now);
      for(const x of [...shelf.weapons,...shelf.armors,...shelf.mats]){
        if(key==='merchant' && x.cls!==clsOf(p)) continue;
        const ad=x.b?itemBase(x.b).name:x.name;
        const n=npcLeft(p,x.id,x.max);
        if(n) al(ad,x.price,{type:'npc.buy',id:x.id}); else row(ad,'Tükendi');
      }
      break;
    }
    case 'iksir':
      for(const x of npcPots(p)) al(x.name+' ('+x.have+')',x.price,{type:'npc.pot',k:x.k,n:1});
      for(const x of npcScrolls(p)) if(x.left && !x.lock) al(x.name,x.price,{type:'npc.scroll',id:x.id},' · '+x.desc); else row(x.name,x.lock?'Sv. '+x.lock:'Tükendi');
      break;
    case 'mine': {
      const stock=CALC.mineStock(p,now);
      row('Maden Sv. '+seviye+'  ·  '+stock+' cevher','Topla',{type:'mine.collect'});
      if(seviye<MINE.max) row('Üretim  ·  '+CALC.mineRate(p,now)+'/saat','Yükselt',{type:'mine.upgrade'},'',MINE.upCost(seviye)+' Akçe · Sv. '+(seviye*6)+' gerekli');
      for(const [k,x] of Object.entries(MINE.trade)){
        const ad=x.ore+' cevher → '+x.give.n+' '+(k==='akce'?'Akçe':STONES[x.give.g].name);
        row(ad,'Takas',{type:'mine.trade',k,n:1},'',ad);
      }
      break;
    }
    case 'wheel':
      if(freeSpinLeft(p)) row('Günlük ücretsiz hak','Çevir',{type:'wheel.spin',k:'free'}); else row('Günlük ücretsiz hakkını kullandın.');
      break;
    case 'skills':
      for(const id of unlockedSkills(p,mainId(p))){
        const s=SKILLS[id];
        row(s.name,s.type==='basic'?'Temel':h.act.includes(id)||h.pas===id||h.ppas===id?'Takılı':'Açık');
      }
      row('Önerilen savaş düzeni','Uygula',{type:'loadout.auto'},'','Elle seçtiğin düzen önerilen becerilerle değişecek.');
      break;
    case 'quests':
      if(periodBonusReady(p,'daily') && !p.daily.qdone.all) row('Günlük toplu ödül','Al',{type:'quest.bonus'});
      row('Günlük giriş ödülü',p.daily.gift?'Alındı':'Al',p.daily.gift?null:{type:'daily.gift'});
      for(const q of QUESTS){
        const n=CALC.questProgress(p,q), done=p.daily.qdone[q.id];
        row(q.name+'  ·  '+n+'/'+q.need,done?'Alındı':n>=q.need?'Al':'Sürüyor',!done&&n>=q.need?{type:'quest.claim',id:q.id}:null);
      }
      break;
    case 'rehber': {
      if(!step) {row('Öğretici sona erdi.');break;}
      const need=TUT_NEED[step], hazir=!need||need.ok(p);
      if(step==='bar'||step==='hunt') {
        if(!hazir) row(step==='bar'?'Savaş çubuğunu kullan':'Zaferler  ·  '+p.stats.wins+'/'+TUT_HUNT,'Savaşa gir',{type:'battle.start',stage:'1-1'});
      }
      if(step==='carsi') link('Işınlanma Kapısı ile Yemin Pazarı’na git.','pazarYol');
      if(step==='merchant') link('Halvor’dan sınıfına uygun silah satın al.','merchant');
      if(step==='equip') link('Yeni silahını kuşan.','canta');
      if(step==='child') row('Küçük Bran  ·  Dev Solucan kardeşim Nessa’yı yuttu!','Yardım et',{type:'tut.next',s:t.s+1});
      if(step==='worm'&&!hazir) row('Nessa’yı kurtar.','Savaşa gir',{type:'battle.start',mode:'worm'});
      if(step==='rescue') row('Nessa kurtuldu. Bran kardeşine kavuştu.');
      if(step==='skills') link('Yeteneklerini ve savaş düzenini incele.','skills');
      if(step==='quests') link('Günlük görevlerden bir ödül al.','quests');
      if(step==='chat') row('Sohbet kanallarında diğer oyuncularla konuşabilirsin. Yerel oyunda çevrimiçi sohbet kapalı.');
      if(hazir && step!=='child' && step!=='carsi') row('Öğretici  ·  '+(t.s+1)+' / '+TUT_STEPS.length,step==='chat'?'Bitir':'İlerle',{type:'tut.next',s:t.s+1});
      break;
    }
    default: baslik=diyar(p,key,now,row,link,al);
  }
  return JSON.stringify({rows,step,baslik,ozet:p.energy+' Enerji · '+p.akce+' Akçe  ·  '+p.ore+' cevher  ·  Çanta '+p.items.length+'/'+BAG_LIMIT});
}
";
        public string Menu(string durum,string key,long now) =>
            Cagir("menu",new Jint.Native.JsString(durum),new Jint.Native.JsString(key),Jint.Native.JsNumber.Create((double)now)).AsString();
    }
}
