using Jint;
namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        // Görünüm yalnız kayıt kopyasından üretilir. Komutlar yine world.dispatch üzerinden yürür.
        const string MenuKaynagi = @"
import { mainHero, mainId, clsOf } from './roster.js';
import * as ESYA from './items.js';
import { SLOT_KEYS,SLOTS,itemBase,sellPrice,upOdds,upFee,UP_STONES,STONES,stoneGrade,maxPlusOf,SAFE_PLUS,UP_CHANCE } from './items.js';
import { itemStats,fmtStat,STAT_LABEL,rqOf,meetsRq,gradeOf,GRADES,equipPlusCap,equipSlots } from './items.js';
import { CLASSES,PRIEST_NAME } from './content.js';
import { PATH,PATHS,pathsOf,pathOf,pathFee,specTrees } from './paths.js';
import { used } from './util.js';
import { MOBS,zoneMobs } from './zones.js';
import { STATS,xpNeed,ENERGY,SHOP,TREES,TREE_MAX,RESET_COST } from './content.js';
import { gearItems,itemLevel,partyPower,equippedIds,statTotals,statPointsFree,skillPointsFree,LOADOUT_ACTIVES,unlockedSkills,weaponClass,weaponType,weaponModel } from './hero.js';
import { rankIdx,rankName,sanTotal,nextRank } from './rutbe.js';
import { SKILLS,skillName,mpBase } from './skills.js';
import { mpCost } from './mana.js';
import { merchantStock,merchantShelves,npcLeft,npcPots,npcScrolls } from './npc.js';
import { TUT_STEPS,TUT_NEED,TUT_HUNT } from './meta.js';
import { MINE,BAG_LIMIT,freeSpinLeft } from './content.js';
import { fogNow,slotStart,slotOf } from './realm.js';
// Görünen adı değiştir. itemBase nesnesi kimlik, görünüş ve kural hesaplarıyla paylaşılır.
function esyaAdi(id) {
  return Object.hasOwn(turkceEsyaAdlari,id)?turkceEsyaAdlari[id]:itemBase(id)?.name;
}
// Kapasite tüm örneklere aittir. Filtre yalnız ızgarayı daraltır.
function cantaBilgileri(p,rows) {
  const adet=p.items.length, dolu=adet>=BAG_LIMIT;
  const malzeme=typeof ESYA.parcalaBeklenen==='function'?
    p.stones[0]+' '+STONES[0].name:(p.toz??0)+' Örs Tozu';
  const bos=rows.length===0?'Bu seçimde eşya yok.':'';
  return {
    cantaYer:(dolu?'Dolu ':'')+adet+'/'+BAG_LIMIT,
    cantaBakiye:p.akce+' Akçe · '+p.yakut+' Yakut · '+malzeme,
    cantaBilgi:dolu?(bos?bos+' ':'')+'Çanta dolu. Yer açmak için sat veya parçala.':
      bos||p.energy+' Enerji · '+p.ore+' cevher'
  };
}
// V7 F01 ve önceki kural aynı menüyü kullanır. Önizleme hiçbir rastgele sayı tüketmez.
function parcalaTeklifi(it) {
  if(typeof ESYA.parcalaBeklenen!=='function') return {toz:ESYA.dustYield(it)};
  const b=ESYA.parcalaBeklenen(it);
  return {kademe:b.g,tasAdi:STONES[b.g].name,alt:Math.floor(b.tas),ust:Math.ceil(b.tas),akce:b.akce};
}
function odulEsyaId(p,x) {
  if(x.t!=='item' || x.donustu || x.dusted!=null || !Number.isSafeInteger(x.id) || x.id<=0) return 0;
  const eslesen=p.items?.filter(y=>y.id===x.id);
  if(eslesen?.length!==1) return 0;
  const it=eslesen[0];
  return it.b===x.b && it.g===x.g && !!it.nt===!!x.nt?it.id:0;
}
// Yalnız sonuçta gösterilen silahı seç. Kuşanma komutu oyuncunun çantadaki kararına aittir.
function baslangicSilahi(p,data) {
  const a=data.starter;
  if(!a || clsOf(p)!=='warrior' || !Number.isSafeInteger(a.id) || a.id<=0) return null;
  if(a.action==='equip-gift') {
    if(data.loot.filter(x=>odulEsyaId(p,x)===a.id).length!==1) return null;
  } else if(a.action!=='equip-owned') return null;
  const liste=p.items.filter(x=>x.id===a.id);
  if(liste.length!==1 || itemBase(liste[0].b)?.kind!=='weapon') return null;
  return kusanmaPlani(p,a.id).yuvalar?.some(x=>x.yuva==='wr')?liste[0]:null;
}
function odulSatirlari(data) {
    const ad={dust:'Toz',charm:'Muska',ember:'Köz',akce:'Akçe',yakut:'Yakut',san:'Şan',
      ore:'Cevher',seal:'Mühür Taşı',energy:'Enerji',nisan:'Nişan',berat:'Yoldaş Beratı',
      mark:'Damga',shard:'Parça'};
    const satirlar=(data.loot||[]).map(x=>{
      if(x.t==='item'){
        if(x.donustu){
          const {g,tas,akce}=x.donustu;
          const ek=tas>0?' · '+STONES[g].name+' ×'+tas:'';
          return 'Çanta dolu · '+akce+' Akçe'+ek;
        }
        if(x.dusted) return x.dusted+' Toz (çanta dolu)';
        return (esyaAdi(x.b)||'Eşya')+(x.nt?' (Bağlı, pazara konamaz)':'');
      }
      const isim=x.t==='stone'?STONES[x.g]?.name:ad[x.t];
      return (isim||'Ödül')+' ×'+(x.n??1);
    });
    return satirlar;
}
// Başarıyla artan şartı onaydan önce göster. Uyarı komutu veya kuşanma kuralını değiştirmez.
function orsSarti(it,toplam,takili) {
  const yeni=rqOf({...it,p:it.p+1});
  if(!yeni) return '';
  const eksik=Object.keys(yeni).filter(k=>(toplam[k]||0)<yeni[k]);
  if(!eksik.length) return '';
  const gereken=eksik.map(k=>(STATS[k]?.name||k)+' '+yeni[k]+' (sende '+(toplam[k]||0)+')').join(' · ');
  const etki=takili?(meetsRq(it,toplam)?'Takılı eşya etkisiz olur.':'Takılı eşya etkisiz kalır.'):'Kuşanamazsın.';
  return '\n+'+(it.p+1)+' için '+gereken+' · '+etki;
}
// Yalnız kullanılabilen seçimleri sun. Bedel, olasılık ve komut aynı eşya örneğine aittir.
function orsTeklifi(p,it,ad,now,toplam,takili) {
  const g=stoneGrade(it), n=UP_STONES[it.p], fee=upFee(it,p), fog=fogNow(now);
  const muska=p.charms||0, koz=p.embers||0, tas=p.stones[g];
  const eksik=p.lvl<UNLOCK.anvil?'Örs Sv. '+UNLOCK.anvil+' ile açılır.':
    tas<n?(n-tas)+' '+STONES[g].name+' eksik.':p.akce<fee?(fee-p.akce)+' Akçe eksik.':'';
  const ozet=ad+' › +'+(it.p+1)+' · #'+it.id+'\n'+fee+' Akçe · '+n+' '+STONES[g].name+' (elde '+tas+')'+orsSarti(it,toplam,takili);
  const denemeler=[];
  // Sisli havada %15,75 gibi oranlar var. İki sonucu da onda bire yuvarlamak toplamı bozabilir.
  const yuzde=x=>'%'+String(Math.round(x*10000)/100).replace('.',',');
  for(const charm of [false,true]) {
    if(charm && (it.p<=SAFE_PLUS || muska<1)) continue;
    for(const ember of [false,true]) {
      if(ember && (UP_CHANCE[it.p]>=1 || koz<1)) continue;
      const o=upOdds(it,{charm,ember,fog});
      const normal=fog?upOdds(it,{charm,ember}).ok:o.ok;
      const olasilik=(fog?'Sis · ':'')+'Başarı '+yuzde(o.ok)+(o.drop?
        ' · Seviye kaybı '+yuzde(o.drop)+' (+'+Math.max(SAFE_PLUS,it.p-1)+')':
        o.stay?(o.safe?' · Muska koruması ':' · Aynı kalır ')+yuzde(o.stay)+' (+'+it.p+')':'');
      const bilgi=(o.ok>normal?'Sis olmasa başarı '+yuzde(normal)+'. ':'')+
        (o.drop?'Eşya yok olmaz. En fazla bir seviye kaybeder.':
         o.safe?'Muska harcanır ve seviye kaybını önler.':
         o.stay?'Başarısız denemede seviye düşmez.':'Başarı kesin.');
      const komut=JSON.stringify({type:'anvil.upgrade',id:it.id,charm,ember});
      denemeler.push({muska:charm,koz:ember,olasilik,bilgi,komut});
    }
  }
  return {muska,koz,eksik,ozet,denemeler,tasEksik:p.lvl>=UNLOCK.anvil && tas<n};
}
function yuvaAdi(slot) {
  return SLOTS[slot]+(/^(ear|ring)[12]$/.test(slot)?' '+slot.slice(-1):'');
}
// ui-envanter.js · Sıralama yalnız görünümde. Aynı puandaki eşyaların özgün sırasını koru.
function cantaGorunumu(p,eq,data) {
  const f=data.filtre;
  const uygun=x=>f==='free'?!eq.has(x.id):f==='eq'?eq.has(x.id):
    f==='weapon'?['weapon','shield'].includes(itemBase(x.b).kind):
    f==='armor'||f==='jewel'?itemBase(x.b).kind===f:true;
  // Örste başka türden bir parça seçildiyse dönüşte onu gizleme.
  const hepsi=p.items.some(x=>x.id===data.orsDonusu && !uygun(x));
  const liste=p.items.filter(x=>hepsi||uygun(x));
  const seviye=(a,b)=>itemBase(b.b).tier-itemBase(a.b).tier;
  if(data.sira==='yeni') liste.sort((a,b)=>b.id-a.id);
  else if(data.sira==='sv') liste.sort((a,b)=>seviye(a,b)||b.g-a.g||b.p-a.p);
  else liste.sort((a,b)=>eq.has(b.id)-eq.has(a.id)||b.g-a.g||seviye(a,b)||b.p-a.p);
  return {liste,hepsi};
}
function donanimDizisi(p,eq) {
  const sonuc=[];
  for(const yuva of SLOT_KEYS) {
    if(eq[yuva]==null) continue;
    const it=p.items.find(x=>x.id===eq[yuva]);
    if(!it) throw new Error('Donanım örneği bulunamadı.');
    sonuc.push({yuva,id:it.id,taban:it.b,arti:it.p,ad:esyaAdi(it.b)+' +'+it.p+' #'+it.id});
  }
  return sonuc;
}
// Örs sonrası şartı eksik bir parça yuvada görünür ama savaşta katkı vermez.
// Nitelik ve set karşılaştırmaları aynı iki etkin ekipman listesini kullanır.
function donanimFarklari(p,eq,degisen) {
  const h=mainId(p), deneme={...p,heroes:{...p.heroes,[h]:{...mainHero(p),eq}}};
  const once=gearItems(p,h), sonra=gearItems(deneme,h);
  const a=new Set(once.map(it=>it.id)), b=new Set(sonra.map(it=>it.id));
  const cikan=once.filter(it=>!b.has(it.id)), gelen=sonra.filter(it=>!a.has(it.id));
  const satirlar=[];
  for(const it of degisen) {
    if(a.has(it.id)||b.has(it.id)) continue;
    satirlar.push('#'+it.id+(Object.values(eq).includes(it.id)?' etkisiz olur.':' zaten etkisiz.'));
  }
  for(const it of cikan)
    if(Object.values(eq).includes(it.id)) satirlar.push('#'+it.id+' etkisiz olur.');
  for(const it of gelen)
    if(Object.values(mainHero(p).eq).includes(it.id)) satirlar.push('#'+it.id+' etkinleşir.');
  return {farklar:satirlar.concat(esyaFarklari(gelen,cikan)),setler:setKarsilastir(once,sonra,degisen)};
}
// Kahraman katsayısı ve set bonusu dahil değil.
function esyaFarklari(gelen,cikan) {
  function topla(liste) {
    const degerler={};
    for(const it of liste)
      for(const [k,v] of Object.entries(itemStats(it))) degerler[k]=(degerler[k]||0)+v;
    return degerler;
  }
  const yeni=topla(gelen), eski=topla(cikan), satirlar=[];
  for(const k of new Set([...Object.keys(yeni),...Object.keys(eski)])) {
    if(ESYA.isCoef(k)) continue;
    const d=Math.round(((yeni[k]||0)-(eski[k]||0))*10000);
    if(!d) continue;
    const etiket=STATS[k]?.name||STAT_LABEL[k]||k;
    const deger=fmtStat(k,Math.abs(d)/10000);
    satirlar.push(etiket+'  '+(d>0?'+':'-')+(deger==='%0'?'<%0,1':deger));
  }
  const bilinen=new Set();
  for(const it of cikan) for(const x of ESYA.subsOf(it)) bilinen.add(x.k);
  for(const it of gelen) for(const x of ESYA.subsOf(it)) {
    if(!bilinen.has(x.k)) satirlar.push('Yeni yan özellik · '+ESYA.SUBS[x.k].name);
    bilinen.add(x.k);
  }
  return satirlar.length?satirlar:['Gösterilen nitelikler aynı.'];
}
// Şartları sağlamayan takılı eşyalar sayılmaz. Aynı sınıf ve kademedeki
// farklı zırh adları için de ortak motorun tek bonus tablosu kullanılır.
function setKarsilastir(once,sonra,degisen) {
  const anahtar=s=>s.cls+':'+s.t;
  const say=liste=>new Map(ESYA.setsOf(liste).map(s=>[anahtar(s),s]));
  const a=say(once), b=say(sonra), adlar=new Map(), sonuc=[];
  function ekle(it) {
    const taban=itemBase(it.b), ad=zirhSeti(taban);
    if(!ad) return;
    const k=taban.cls[0]+':'+taban.tier;
    if(!adlar.has(k)) adlar.set(k,ad);
  }
  degisen.forEach(ekle);
  const dogrudan=new Set(adlar.keys());
  // Bir takı değişince başka bir eşyanın nitelik şartı da değişebilir.
  once.forEach(ekle);
  sonra.forEach(ekle);
  for(const [k,ad] of adlar) {
    const x=a.get(k), y=b.get(k);
    if((!x&&!y) || (!dogrudan.has(k) && x?.n===y?.n)) continue;
    const etkiler=ESYA.SET_PIECES.map(esik=>{
      const fx=(y||x).bonus[esik];
      return {esik,once:!!x?.on.includes(esik),sonra:!!y?.on.includes(esik),
        etki:fx.map(ESYA.fmtSetFx).join(' · '),askida:!!ESYA.HIZ_ASKIDA && fx.some(e=>e.k==='spd')};
    });
    sonuc.push({ad,once:x?.n||0,sonra:y?.n||0,etkiler});
  }
  return sonuc;
}
function yerelGorunus(p) {
  const c=p.char;
  if(!c || c.race!==p.faction || c.cls!==clsOf(p) || !['f','m'].includes(c.gender)) return null;
  const {race,cls,gender,face,hair,hairColor,eyeColor,skin,beard,body,height}=c;
  return {race,cls,gender,face,hair,hairColor,eyeColor,skin,beard,body,height};
}
// Savaş motoru yalnız setupOf(b) alır. Görsel verinin eksikliği eski bir savaşı engellemez.
function savasDonanimi(p,b) {
  if(!p.char || !p.heroes?.h0?.eq || !Array.isArray(b.party)) return null;
  const aday=b.party.filter(u=>u.key==='h0');
  if(aday.length!==1) return null;
  const u=aday[0], g=yerelGorunus(p);
  if(!g || u.ai || !u.name || u.name!==p.char.name || u.cls!==g.cls || u.faction!==g.race) return null;
  const eq=p.heroes.h0.eq;
  if(!Array.isArray(p.items) || SLOT_KEYS.some(k=>eq[k]!=null && !p.items.some(it=>it.id===eq[k]))) return null;
  // Sonradan takılmış bir silahı kayıtlı savaşın silahı yerine kullanma.
  try {
    if(u.wty!=null && u.wty!==weaponType(p,'h0')) return null;
    if(u.wm) {
      const simdi=weaponModel(p,'h0');
      if(['weapon','off','shield','glb','sglb','plus'].some(k=>u.wm[k]!=null && u.wm[k]!==simdi[k])) return null;
    }
    return JSON.stringify({halk:g.race,sinif:g.cls,cins:g.gender,gorunus:g,mevcut:donanimDizisi(p,eq),secimler:[]});
  } catch { return null; }
}
function donanimPlani(p,id) {
  if(!Number.isSafeInteger(id) || id<=0) return {};
  const it=p.items.find(x=>x.id===id);
  if(!it) return {};
  const eq=mainHero(p).eq, mevcut=donanimDizisi(p,eq);
  const takili=mevcut.find(x=>x.id===id);
  const plan={id,halk:p.faction,sinif:clsOf(p),cins:p.char?.gender,gorunus:yerelGorunus(p),mevcut,
    ad:esyaAdi(it.b)+' +'+it.p+' #'+id,takili:!!takili};
  if(takili) {
    const kopya={...eq};
    delete kopya[takili.yuva];
    plan.secimler=[{ad:yuvaAdi(takili.yuva),secili:true,once:takili.ad,sonra:'Boş yuva',
      ...donanimFarklari(p,kopya,[it]),parcalar:donanimDizisi(p,kopya)}];
  } else {
    const sonuc=kusanmaPlani(p,id,true);
    plan.engel=sonuc.engel;
    plan.secimler=sonuc.yuvalar;
  }
  return plan;
}
// Ekipmanın kendisine dokunmadan seçilen yuvada hangi örneklerin çıkarılacağını göster.
// Son karar ve bütün yetki kontrolleri game.js item.equip içinde kalır.
function kusanmaPlani(p,id,onizle=false) {
  const it=p.items.find(x=>x.id===id);
  if(!it || !Number.isSafeInteger(id) || id<=0) return {};
  const eq=mainHero(p).eq;
  if(Object.values(eq).includes(id)) return {};
  const slots=equipSlots(it,clsOf(p),p.lvl);
  if(!slots.length || !meetsRq(it,statTotals(p,mainId(p))) || it.p>equipPlusCap(it))
    return {id,engel:esyaAyrinti(p,id).durum};
  const sag=p.items.find(x=>x.id===eq.wr);
  const ikiEl=sag && itemBase(sag.b).hands===2;
  const cift=itemBase(it.b).hands===2;
  const secili=ikiEl && slots.includes('wr')?'wr':slots.find(s=>!eq[s])||slots[0];
  const yuvalar=slots.map(slot=>{
    const cikan=[slot];
    if(cift) cikan.push('wl');
    if(slot==='wl' && ikiEl) cikan.push('wr');
    const degisen=cikan.filter(s=>eq[s]!=null).map(s=>{
      const eski=p.items.find(x=>x.id===eq[s]);
      return yuvaAdi(s)+' · '+esyaAdi(eski.b)+' +'+eski.p+' #'+eski.id;
    });
    const ad=cift?'Çift el':yuvaAdi(slot);
    if(onizle) {
      const kopya={...eq};
      for(const s of cikan) delete kopya[s];
      kopya[slot]=id;
      const cikacak=cikan.filter(s=>eq[s]!=null).map(s=>p.items.find(x=>x.id===eq[s]));
      return {ad,secili:slot===secili,...donanimFarklari(p,kopya,[it,...cikacak]),
        once:degisen.join('\n')||'Boş yuva',
        sonra:esyaAdi(it.b)+' +'+it.p+' #'+id,parcalar:donanimDizisi(p,kopya)};
    }
    return {ad,yuva:slot,secili:slot===secili,bos:degisen.length===0,
      ozet:degisen.length?'Çantaya dönecek\n'+degisen.join('\n'):'Boş yuva',
      komut:JSON.stringify({type:'item.equip',id,slot})};
  });
  return {id,yuvalar,dogrudan:yuvalar.length===1 && yuvalar[0].bos};
}
function zirhSeti(b) {
  if(b.kind!=='armor' || !b.set) return '';
  return turkceSetAdlari[b.cls[0]+'|'+b.set]??b.set;
}
// Web setSection ile aynı gruplama. Seçili parçanın yuvası dolu olsa
// bile başka kademeden bir parça bu setin sayısına katkı sağlamaz.
function setYuvalari(p,b) {
  const takili=gearItems(p,mainId(p)).filter(it=>{
    const x=itemBase(it.b);
    return x.kind==='armor' && x.set && x.cls[0]===b.cls[0] && x.tier===b.tier;
  });
  return ESYA.ARMOR_SLOTS.map(slot=>{
    const parca=takili.find(it=>itemBase(it.b).slots.includes(slot));
    return {ad:yuvaAdi(slot),secili:b.slots.includes(slot),id:parca?.id||0,arti:parca?.p||0};
  });
}
// Geçmişi aynı eşya örneğinden oku. Takıların düşük artı tavanları
// nedeniyle her eşya ortak listedeki bir sonraki eşiğe ulaşamaz.
function yanAyrinti(it,tavan) {
  const satirlar=ESYA.subsOf(it).map(s=>{
    const ad=ESYA.SUBS[s.k].name;
    return {ad,deger:ESYA.fmtSub(s).slice(ad.length+1),esikler:s.at};
  });
  const siradaki=ESYA.SUB_UP.find(x=>it.p<x && x<=tavan)||0;
  return {satirlar,siradaki,tavan};
}
// Eşya başına istek. Dolu çantada yalnız açılan örneğin niteliklerini hesapla.
function esyaAyrinti(p,id) {
  if(!Number.isSafeInteger(id) || id<=0) return {};
  const it=p.items.find(x=>x.id===id);
  if(!it) return {};
  const b=itemBase(it.b);
  if(!b) return {};
  // Tohum, eski su verme ve nadirlik korunur. Artı tavanının üstündeki eski kayıt düşürülmez.
  const tavan=maxPlusOf(it), yeni=it.p<tavan?{...it,p:it.p+1}:null;
  const once=itemStats(it), sonra=yeni?itemStats(yeni):null;
  const toplam=statTotals(p,mainId(p)), sart=rqOf(it)||{}, gelecek=yeni?rqOf(yeni)||{}:null;
  const satirlar=[];
  for(const k of new Set([...Object.keys(sart),...Object.keys(gelecek||{})])) {
    const mevcut=toplam[k]||0, a=sart[k]||0, z=gelecek?.[k]||0;
    if(!a && !z) continue;
    satirlar.push({ad:'Gerekli '+STATS[k].name+' (sende '+mevcut+')',
      once:String(a),sonra:yeni?String(z):'',eksik:a>mevcut,sonraEksik:z>mevcut});
  }
  // Örs, webdeki sırayla ilk iki değişimi gösterir. Tam tabloyu kısaltma.
  const farklar=[];
  for(const k of new Set([...Object.keys(once),...Object.keys(sonra||{})])) {
    const a=once[k]||0, z=sonra?.[k]||0;
    if(!a && !z) continue;
    const satir={ad:STATS[k]?.name||STAT_LABEL[k]||k,once:fmtStat(k,a),sonra:yeni?fmtStat(k,z):''};
    satirlar.push(satir);
    if(yeni && farklar.length<2 && Object.hasOwn(once,k) && !ESYA.isCoef(k) && satir.once!==satir.sonra)
      farklar.push(satir.ad+' '+satir.once+' › '+satir.sonra);
  }
  const siniflar=b.cls?b.cls.map(c=>c==='priest'?PRIEST_NAME[p.faction]:CLASSES[c].name).join(' / '):'Tüm sınıflar';
  const takili=Object.values(mainHero(p).eq).includes(id);
  const durum=takili&&!meetsRq(it,toplam)?'Kuşanıldı ancak nitelik şartı eksik.':
    b.cls&&!b.cls.includes(clsOf(p))?'Sınıfın bu eşyaya uygun değil.':
    p.lvl<b.req?'Gerekli seviye '+b.req+'.':
    it.p>equipPlusCap(it)?'Bu seviye yeniden kuşanılamaz.':
    !meetsRq(it,toplam)?'Kuşanmak için niteliklerin yetersiz.':
    yeni&&!meetsRq(yeni,toplam)?'Güçlendirmeden sonra niteliklerin yetersiz kalacak.':
    takili?'Kuşanıldı':'Kuşanma şartları sağlandı.';
  const setAdi=zirhSeti(b), yan=ESYA.subCount(it);
  return {id,ad:esyaAdi(it.b)+' +'+it.p, derece:GRADES[gradeOf(it.b,it.g)].name+(it.r?' · Su verilmiş':''),
    siniflar, yuva:(b.hands===2?'Çift el':b.slots.map(yuvaAdi).join(' / '))+' · Sv. '+b.req,
    satisDegeri:sellPrice(it),parcalaBedeli:parcalaTeklifi(it),
    yanNitelikler:yan?yanAyrinti(it,tavan):undefined,
    setYuvalari:setAdi?setYuvalari(p,b):undefined,
    isaret:[setAdi?setAdi+' seti':'',yan?yan+' yan nitelik':'',
      it.nt?'Bağlı, pazara konamaz':''].filter(Boolean).join(' · '),
    durum, hedef:yeni?'Başarıda +'+yeni.p:'En yüksek',satirlar,orsFarki:farklar.join(' · ')};
}
function yetenekBilgisi(p,h,s,ad) {
  const pasif=s.type==='passive', aktif=s.type==='active';
  const tur=pasif?'Pasif':aktif?'Aktif':'Temel saldırı';
  // Hedef kapsamı, yaratık koşulu ve bekleme zaten savaşın kendi açıklamasında bulunur.
  const notlar=[ad+' · '+tur+(aktif?' · '+mpCost(mpBase(s),p.lvl)+' mana':'')];
  const agac=s.path?PATHS[s.path].tree:s.tree;
  if(agac) notlar.push((s.path?PATHS[s.path].name+' · ':'')+TREES[agac].name+
    ' · '+(s.path?s.plv:s.req)+' puan gerekli · Sende '+(h.tree[agac]||0));
  else if(s.lvl) notlar.push('Açılış · Sv. '+s.lvl);
  notlar.push('',yetenekAcikla(s));
  if(pasif) notlar.push('\nKendiliğinden etkin. Savaş düzeninde yuva kullanmaz.');
  if(aktif) {
    const i=h.act.indexOf(s.id);
    notlar.push('\n'+(i>=0?'Savaş düzeninde · '+(i+2)+'. yuva':h.act.length>=LOADOUT_ACTIVES?
      'Düzen dolu. Önce bir yetenek çıkar.':'Savaş düzenine ekleyebilirsin.'));
  }
  return notlar.join('\n');
}

function panel(p,key,now,data) {
  if(key==='cihazPlan') {
    // Eksik, eski bir zamanlayıcı oyun kaydını veya yazım kuyruğunu durdurmamalı.
    try { return cihazPlani(p,now,data.tz); } catch { return ''; }
  }
  if(key==='hatirlat'){
    if(!p.tut?.end) return '{}';
    const r=raidWindow(now),h=nextHisar(now);
    return JSON.stringify({baskin:now<r.start?r.start:raidWindow(r.end).start,
      hisar:p.clan?(now<h.start?h.start:nextHisar(h.end).start):0,sezon:seasonEndAt(now)});
  }
  if(key==='otagTeklif') return JSON.stringify(otagTeklifi(p,now,data));
  if(key==='pazarTeklif') return JSON.stringify(pazarTeklif(p,now,data));
  if(key==='donanim') return JSON.stringify(donanimPlani(p,data.id));
  if(key==='kusanma') return JSON.stringify(kusanmaPlani(p,data.id));
  if(key==='esyaAyrinti') return JSON.stringify(esyaAyrinti(p,data.id));
  if(key==='donemOdulu') {
    const satirlar=odulSatirlari(data);
    if(data.avTok) satirlar.push('Hızlı Av jetonu ×'+data.avTok);
    if(data.avTokCap) satirlar.push('Jeton sınırı dolu');
    return JSON.stringify({satirlar});
  }
  if(key==='savasOdulu') {
    const sun=odul=>JSON.stringify({...odul,dokum:sonucDokumu(data.report)});
    if(data.mode==='stage') {
      // Satır sırasını koru. Dönüşen ödül veya aynı adlı eski eşya için bağlantı kurma.
      const cantaKimlikleri=(data.loot||[]).map(x=>data.win?odulEsyaId(p,x):0);
      const cantaSimgeleri=cantaKimlikleri.map((id,i)=>id?data.loot[i].b.replace(/:/g,'_'):'');
      return sun({satirlar:odulSatirlari(data),cantaKimlikleri,cantaSimgeleri,...seferSonucu(p,data)});
    }
    let puan='';
    if(data.mode==='arena') puan='Meydan · '+(data.rating>0?'+':'')+data.rating+' puan · Toplam '+p.arena.rating;
    if(data.mode==='live') puan='Canlı · '+(data.rating>0?'+':'')+data.rating+' puan · Toplam '+(p.arena.live??1000);
    if(data.mode==='nobet' && data.nobet) puan='Nöbet · '+data.nobet.w+' dalga · '+data.nobet.d+' hasar';
    if(data.mode==='rift'||data.mode==='kule') return sun(zindanSonucu(p,data));
    if(data.mode==='depth') {
      return sun({satirlar:odulSatirlari(data),puan:'Yeraltı Ocağı · '+data.floor+'. kat',
        ayrinti:!data.win?'Bu katı tekrar deneyebilirsin.':p.depth>=CLIMB.floors?'Tüm katları geçtin.':'Sıradaki kat · '+(p.depth+1)});
    }
    if(data.mode==='yemin') {
      const ilk=data.frame===YEMIN.frame;
      return sun({satirlar:odulSatirlari(data),puan:ilk?'Taş Yemini çerçevesi kazanıldı':'Taş Yemini',
        ayrinti:!data.win?'Tekrar deneyebilirsin.':data.loot?.length?'Haftalık zafer ödülünü aldın.':'Bu savaş için yeni ödül yok.'});
    }
    if(data.mode==='anit' && data.anit) {
      const a=data.anit;
      puan='Puan '+a.pts.A+'–'+a.pts.B+' · Anıt payın %'+String(a.share).replace('.',',');
      return sun({satirlar:odulSatirlari(data),puan,berabere:false,
        ayrinti:(a.monDown?'Anıt yıkıldı':'Anıt ayakta')+' · Hasar '+a.dmg.A+' / '+a.dmg.B});
    }
    if(data.mode==='banner') {
      const ad={A:'Zafer',B:'Yenilgi',D:'Berabere'};
      puan='Sancak · '+data.points+'/3 nokta';
      return sun({satirlar:odulSatirlari(data),puan,berabere:data.draw===true,
        ayrinti:data.pointResults?.map((x,i)=>(i+1)+'. '+ad[x]).join(' · ')||'Sancak Savaşı'});
    }
    if(data.mode==='well') {
      const tur=avciResultKind(data.cleared);
      return sun({satirlar:odulSatirlari(data),puan:'Avcı Seferi · '+data.cleared+'/'+RULES.well.waves+' dalga',
        ayrinti:'Rekor '+p.wellBest+' dalga',kismi:tur==='kismi',kazanan:tur==='zafer'?'A':'B'});
    }
    if(data.mode==='baskin' && data.raid) {
      const r=data.raid;
      return sun({satirlar:odulSatirlari(data),puan:'Katkın '+r.d+' hasar',berabere:false,
        ayrinti:r.total==null?'Dünya Baskını':'Baraj '+r.tier+'/'+BASKIN.bars.length+' · Havuz %'+Math.floor(100*r.total/Math.max(1,r.target))});
    }
    if(data.mode==='akin') {
      // Akın puanla sonuçlanır. Son yaratığın kazanması etkinlikte yenilgi anlamına gelmez.
      return sun({satirlar:odulSatirlari(data),puan:'Akın · '+data.score+' puan',berabere:false,
        ayrinti:data.turns+' tur · '+data.deaths+' kayıp',kazanan:data.win?'A':'B'});
    }
    if(data.mode==='siege') puan='Hisar · '+data.score+' kuşatma puanı';
    return sun({satirlar:odulSatirlari(data),puan,berabere:data.draw===true});
  }
  let vs,etkinlik,avci,cantaHepsi,ogreticiEsya;
  let baslik=''; const rows=[], h=mainHero(p), t=p.tut, step=t && !t.end ? TUT_STEPS[t.s] : '';
  const row=(ad,etiket='',komut=null,hedef='',uyari='',son=0,yuz,kenar,hikaye)=>rows.push({son,hikaye,ad,etiket,yuz,kenar,komut:komut?JSON.stringify(komut):'',hedef,uyari});
  const link=(ad,k)=>row(ad,'Aç',null,k);
  const esya=it=>esyaAdi(it.b)+' +'+it.p;
  switch(key) {
    case 'hud': break;
    case 'zaferAniti':
      etkinlik=zaferPanosu(now,data.zafer,row);baslik='Zafer Anıtı';break;
    case 'monument': case 'anitSampiyon': case 'anitLider': case 'anitKrallar': case 'yeminBilgi':
      etkinlik=yeminPanosu(p,key,now,data,row,link);baslik=etkinlik.baslik;break;
    case 'hava': case 'havaTakvim':
      etkinlik=havaPanosu(key,now,row);baslik=etkinlik.baslik;break;
    case 'gorevOzet': baslik=gorevOzeti(p,rows,row);break;
    case 'quests': case 'weekly': case 'monthly':
      baslik=donemGorevleri(p,key==='quests'?'daily':key,row,rows);break;
    case 'sehirMenu':
      baslik='Şehir menüsü';
      link('Yetenekler','skills');link('Posta','posta');link('Başarımlar ve unvanlar','unvan');
      link('Topluluk','sosyal');link('Ses ve erişilebilirlik','sesAyarlari');row('Karakter seçimi','Dön',null,'karakterSec');
      break;
    case 'karakter':
      baslik=p.name+' · Sv. '+p.lvl;
      row('Güç '+partyPower(p)+' · Deneyim '+p.xp+' / '+xpNeed(p.lvl),'Profil',null,'profil');
      link('Nitelikler','nitelik');link('Yetenekler','skills');link('Eşya Çantası','canta');
      row('Karakter seçimi','Dön',null,'karakterSec');
      break;
    case 'kariyer': {
      const st=p.stats, siradaki=nextRank(p);
      const oran=(n,toplam)=>toplam?'%'+Math.round(n*100/toplam):'—';
      const kademe=ACH.reduce((a,x)=>a+achHeld(p,x.id),0),toplam=ACH.reduce((a,x)=>a+x.tiers.length,0);
      baslik=p.name+' · Kariyer';
      row(rankName(rankIdx(p)),sanTotal(p)+' Şan');
      row(siradaki?'Sonraki rütbe · '+rankName(siradaki.i):'En yüksek rütbe',siradaki?siradaki.need+' Şan kaldı':'Han');
      row('Savaş gücü · '+partyPower(p),'Eşya Sv. '+itemLevel(p),null,'ekipman');
      row('Zafer · '+st.wins+' / '+st.battles,oran(st.wins,st.battles),null,'raporlar');
      row('Meydan puanı',String(p.arena?.rating??0),null,p.lvl>=UNLOCK.arena?'sezon':'');
      row('Örs · '+st.upOk+' / '+(st.upOk+st.upFail),oran(st.upOk,st.upOk+st.upFail));
      row('Başarım kademeleri',kademe+' / '+toplam,null,'unvan');
      row('Çanta',p.items.length+' / '+BAG_LIMIT,null,'canta');
      break;
    }
    case 'ekipman': {
      baslik='Ekipman · Sv. '+itemLevel(p);
      for(const slot of SLOT_KEYS){
        const id=h.eq[slot],it=id==null?null:p.items.find(x=>x.id===id);
        row(yuvaAdi(slot),it?esya(it):'Boş',null,it?'profilEsya':'');
        if(it) Object.assign(rows[rows.length-1],{ikon:it.b.replace(/:/g,'_'),esyaId:id});
      }
      break;
    }
    case 'ansiklopedi':
      baslik='Ansiklopedi · '+KITAP.codexMobs().length+' yaratık';
      link('Eşya kataloğu · '+kitapKatalog().adet+' kayıt','kitapTur');
      for(const z of ZONES) link(z.name,'yaratiklar:'+z.id);
      break;
    case 'kervan':
      baslik='Kervan · '+p.yakut+' Yakut';
      for(const x of SHOP) {
        const n=used(p,'shop_'+x.id);
        const ad=x.name+' · '+x.cost+' Yakut · Bugün '+n+'/'+x.max;
        if(n>=x.max || p.yakut<x.cost) row(ad,n>=x.max?'Tükendi':'Yakut yetersiz');
        else row(ad,'Satın al',{type:'shop.buy',id:x.id},'',x.name+' · '+x.desc+' · '+x.cost+' Yakut harcansın mı?');
      }
      if(p.pay?.card?.end>dayKey(now)) link('Yakut Kartı · Günlük pay','yakutKarti');
      if(orsDonusumu(p)) link(p.f01.bakim?'Örs dönüşümü ve bakım iadesi':'Örs dönüşümü','bakim');
      else if(p.f01?.bakim || upkeepOf(p,now)) link(p.f01?.bakim?'Bakım iadesi':'Süren bakım','bakim');
      break;
    case 'canta':
    case 'anvil': {
      const equipped=equippedIds(p);
      if(key==='canta' && data.toplu) {
        if(p.lvl<UNLOCK.anvil) break;
        data={filtre:'free',sira:'deger',toplu:true};
      }
      const toplam=statTotals(p,mainId(p));
      const gorunum=key==='canta' && data.filtre ? cantaGorunumu(p,equipped,data) : null;
      // Örs tüm örnekleri webdeki değer sırasında açar. Çantanın filtresini taşıma.
      const liste=key==='anvil'?cantaGorunumu(p,equipped,{filtre:'all',sira:'deger'}).liste:
        gorunum?.liste??[...p.items].sort((a,b)=>Number(b.id===t?.f?.buyId)-Number(a.id===t?.f?.buyId));
      if(gorunum) {
        cantaHepsi=gorunum.hepsi;
        if(step==='equip') ogreticiEsya=t.f?.buyId;
      }
      for(const it of liste){
        const slot=Object.keys(h.eq).find(k=>h.eq[k]===it.id);
        const ad=esya(it)+(it.r?' · Su verilmiş':'')+(slot?'  ·  '+yuvaAdi(slot):'');
        if(key==='canta') row(ad,slot?'Çıkar':'Kuşan',slot?{type:'item.unequip',slot}:{type:'item.equip',id:it.id});
        else if(it.p>=maxPlusOf(it)) row(ad,'En yüksek');
        else {
          const ors=orsTeklifi(p,it,ad,now,toplam,!!slot), sade=ors.denemeler[0];
          row(ad,'Güçlendir',null,'',ors.ozet+'\n'+sade.olasilik);
          Object.assign(rows[rows.length-1],{ors,komut:sade.komut});
        }
        const secim=rows[rows.length-1];
        if(key==='canta' && !slot) secim.kusan=true;
        if(key==='canta' && !equipped.has(it.id)){
          if(data.toplu) {
            const hazir=ESYA.islenmemis(it) && it.g<=1 && gradeOf(it.b,it.g)<2;
            secim.coklu={id:it.id,sira:p.items.indexOf(it),grup:hazir?it.g+1:0,
              akce:sellPrice(it),bedel:parcalaTeklifi(it)};
          } else if(it.nt) {
            secim.ilanEngeli='Bağlı eşya pazara konamaz. Doğrudan satabilir veya parçalayabilirsin.';
          } else if(isTradable(it)) {
            secim.ilan=pazarFiyat(it);
            secim.ilanEngeli=p.lvl<UNLOCK.market||now<pazarAcilis(p)?'Pazar henüz açılmadı.':
              secim.ilan?'':pazarFiyatYok(it);
          }
          secim.sat=JSON.stringify({type:'item.sell',ids:[it.id]});
          secim.parcala=JSON.stringify({type:'item.dismantle',ids:[it.id]});
          secim.akce=sellPrice(it);
          secim.parcalaBedeli=parcalaTeklifi(it);
        }
        const derece=gradeOf(it.b,it.g), taban=itemBase(it.b);
        if(key==='canta' && !data.toplu) {
          // Yalnız mevcut değerler. Örs tahmini ve tam karşılaştırma ayrıntıda kalır.
          secim.arti=it.p;
          secim.ozetYan=ESYA.subsOf(it).map(x=>ESYA.fmtSub(x)).join('  ·  ');
          secim.setAdi=zirhSeti(taban)||'';
        }
        Object.assign(secim,{ikon:it.b.replace(/:/g,'_'),takili:equipped.has(it.id),esyaId:it.id,gerek:taban.req||0,
          etkisiz:!!slot && !meetsRq(it,toplam),bagli:!!it.nt,setParcasi:!!zirhSeti(taban),yanAdet:ESYA.subCount(it),
          derece,nadirlik:GRADES[derece].name});
      }
      break;
    }
    case 'merchant': case 'c_silah': case 'iksir': case 'mine': case 'madenTakas':
      etkinlik=dukkanMenusu(p,key,now,row,link,step);
      baslik=etkinlik.baslik;
      break;
    case 'kesif': case 'hizliAv':
      etkinlik=key==='kesif'?kesifPanosu(p,now,row,link):hizliAv(p,now,data,row,link);
      baslik=etkinlik.baslik;
      break;
    case 'avSonucu':
      baslik=avRaporu(p,data,row);
      break;
    case 'wheel': case 'carkGunluk': case 'carkParca':
      baslik=carkMenusu(p,key,row,link);
      break;
    case 'nitelik': {
      const puan=statPointsFree(p,mainId(p)), deger=statTotals(p,mainId(p));
      baslik='Nitelikler · '+puan+' puan';
      for(const [stat,x] of Object.entries(STATS))
        row(x.name+' · '+deger[stat],puan>0?'+1':'—',puan>0?{type:'stat.add',stat}:null,'',x.name+' +1 · '+x.desc);
      const bedel=p.freeReset?.stat?0:RESET_COST(p.lvl);
      row('Nitelik puanlarını geri al','Sıfırla',{type:'stat.reset'},'',bedel+' Akçe · Şartları sağlanmayan eşyalar etkisiz kalır.');
      break;
    }
    case 'uzman': {
      const puan=skillPointsFree(p,mainId(p)),yol=pathOf(h),bedel=yol?pathFee(p.lvl,h):0;
      baslik='Uzmanlık · '+puan+' puan';
      for(const path of pathsOf(clsOf(p))){
        const x=PATHS[path],acik=p.lvl>=PATH.level;
        row(x.name+' · '+x.role,!acik?'Sv. '+PATH.level:path===yol?'Etkin':'Seç',
          acik&&path!==yol?{type:'path.choose',path}:null,'',x.desc+' · '+bedel+' Akçe'+(yol?' · Eski yolun puanları iade edilir.':''));
      }
      if(p.lvl>=PATH.level){
        for(const tree of specTrees(clsOf(p),yol)){
          const n=h.tree[tree]||0;
          const dal=TREES[tree],ad=dal.name+' · '+n+'/'+TREE_MAX;
          for(const ek of [1,5]){
            const uygun=puan>=ek && n+ek<=TREE_MAX;
            row(ad,'+'+ek,uygun?{type:'skill.add',tree,n:ek}:null,'',
              dal.name+' · '+n+' › '+(n+ek)+' / '+TREE_MAX+' · '+dal.desc);
          }
        }
        const hak=p.freeReset?.skill||0;
        row('Yetenek puanlarını geri al','Sıfırla',{type:'skill.reset'},'',
          (hak>0?'Ücretsiz · Kalan hak '+hak:RESET_COST(p.lvl)+' Akçe')+' · Yetenek puanları sıfırlansın mı?');
      }
      break;
    }
    case 'skills': {
      baslik='Yetenekler · '+h.act.length+'/'+LOADOUT_ACTIVES+' aktif';
      link('Nitelikler','nitelik');link('Uzmanlık yolları','uzman');
      row('Önerilen savaş düzeni','Uygula',{type:'loadout.auto'},'','Elle seçtiğin düzen önerilen becerilerle değişecek.');
      const wt=weaponClass(p,mainId(p));
      for(const id of unlockedSkills(p,mainId(p))){
        const s=SKILLS[id],ad=s.type==='basic'?skillName(id,wt):korantBeceriAdi(id,s.name);
        function yetenek(ek,etiket,komut) {
          row(ad+ek,etiket,komut);
          rows[rows.length-1].metin=yetenekBilgisi(p,h,s,ad);
        }
        if(s.type==='basic'){yetenek('','Temel');continue;}
        // Açık pasifleri passiveMods birleştirir. Bunlar etkin yuvaya takılmaz.
        if(s.type==='passive'){yetenek(' · Pasif','Etkin');continue;}
        const secili=h.act.includes(id);
        if(!secili && h.act.length>=LOADOUT_ACTIVES){yetenek(' · Önce bir yetenek çıkar','Dolu');continue;}
        const act=secili?h.act.filter(x=>x!==id):[...h.act,id];
        yetenek(secili?' · '+(h.act.indexOf(id)+2)+'. yuva':'',secili?'Çıkar':'Tak',
          {type:'loadout.set',act,pas:h.pas??null,ppas:h.ppas??null});
      }
      break;
    }
    case 'kutlama': {
      if(t?.end==='skip' && !data.done && Array.isArray(data.loot) && data.loot.length) {
        baslik='Öğreticiyi atladın';
        const silah=baslangicSilahi(p,data);
        const esyalar=data.loot.filter(x=>x.t==='item');
        const hediyeler=esyalar.map(x=>x.donustu || x.dusted!=null?
          odulSatirlari({loot:[x]})[0]:esyaAdi(x.b)||'Eşya');
        row(hediyeler.join(' · '));
        const diger=odulSatirlari({loot:data.loot.filter(x=>x.t!=='item')});
        row(diger.slice(0,3).join(' · '));
        row(diger.slice(3).join(' · '));
        if(silah) {
          row('İlk sefer için '+esya(silah)+' kuşan.','Çantada aç',null,'canta');
          rows[rows.length-1].esyaId=silah.id;
        } else if(data.starter?.action==='free-bag-buy') {
          row('Çantanda yer açıp Halvor’dan silah alabilirsin.','Çantayı aç',null,'canta');
        } else row('İlk sefer için Savaş menüsünü aç.','Devam et',null,'kapat');
        break;
      }
      if(t?.end!=='done' || !data.done || !Array.isArray(data.loot)) break;
      baslik='Öğreticiyi tamamladın';
      const isim={akce:'Akçe',yakut:'Yakut',energy:'Enerji',charm:'Muska'};
      const oduller=data.loot.map(x=>x.n+' '+(x.t==='stone'?STONES[x.g].name:isim[x.t]||x.t));
      row('Çantana eklenen ödüller');
      row(oduller.join(' · '));
      row('Sıradaki sefer · '+ZONES[0].name+' · Savaş menüsünden Sefer’i aç.');
      row('Her gün Görevler’e uğrayarak yeni ödüller alabilirsin.','Maceraya devam',null,'kapat');
      break;
    }
    case 'rehber': {
      if(!step) {row('Öğretici sona erdi.');break;}
      const need=TUT_NEED[step], hazir=!need||need.ok(p);
      if(step==='bar'||step==='hunt') {
        if(!hazir) row(step==='bar'?'Bir savaş kazan ya da iksir kullan.':'Zaferler  ·  '+p.stats.wins+'/'+TUT_HUNT,'Savaşa gir',{type:'battle.start',stage:'1-1'});
      }
      // Görevin adı ve sıradaki eylem görünür kalır. Durum yalnız kayıtlı ilerlemeden okunur.
      if(hazir && step==='bar') row('Savaş çubuğu tamam. Şimdi avı bitir.');
      if(hazir && step==='hunt') row('Av tamamlandı. Yemin Pazarı’nda Halvor seni bekliyor.');
      if(hazir && step==='merchant') row('Halvor’dan silahını aldın. Çantandan kuşan.');
      if(hazir && step==='equip') row('Sırada Küçük Bran var. Yardımına ihtiyacı var.');
      if(hazir && step==='worm') row('Dev Solucan yenildi! Nessa’yı Bran’a götür.');
      if(step==='carsi') row('Işınlanma Kapısı ile Yemin Pazarı’na git.','Pazara git',{type:'tut.next',s:t.s+1});
      if(step==='merchant'&&!hazir) link('Halvor’dan sınıfına uygun silah satın al.','merchant');
      if(step==='equip'&&!hazir) link('Yeni silahını kuşan.','canta');
      if(step==='child') row('Küçük Bran  ·  Dev Solucan kardeşim Nessa’yı yuttu!','Yardım et',{type:'tut.next',s:t.s+1});
      if(step==='worm'&&!hazir) row('Nessa’yı kurtar.','Savaşa gir',{type:'battle.start',mode:'worm'});
      if(step==='rescue') {
        baslik='Kurtarma günlüğü';
        row('1. Halvor’dan sınıfına uygun silahı alıp kuşandın.');
        row('2. Dev Solucan’ı yendin. Nessa kurtuldu.');
        row('3. Bran ile Nessa Yemin Pazarı’nda kavuştu.');
      }
      if(step==='skills') link('Yeteneklerini ve savaş düzenini incele.','skills');
      if(step==='quests') link('Günlük görevlerden bir ödül al.','quests');
      if(step==='chat') link('Yerel sohbette Genel ve Halk kanallarını incele.','kanal');
      if(hazir && step!=='child' && step!=='carsi') row('Öğretici  ·  '+(t.s+1)+' / '+TUT_STEPS.length,step==='chat'?'Bitir':'İlerle',{type:'tut.next',s:t.s+1});
      break;
    }
    default:
      if(key==='seal'||key==='sealKurallar'||key==='sealBoss'||key==='rift'||key==='kule'||key==='riftKurallar'||key==='kuleKurallar'||key==='kuleOdul') {
        etkinlik=zindanPanosu(p,key,now,row,link);
        baslik=etkinlik.baslik;
        vs=etkinlik.vs;
      } else if(key==='yerAlti'||key==='ocakKatlar'||key==='ocakDuzen'||key==='inisSonucu'||key.startsWith('ocakKat:')||key.startsWith('ocakDizi:')) {
        etkinlik=ocakPanosu(p,key,now,data,row,link);baslik=etkinlik.baslik;
      } else if(key==='siralama'||key.startsWith('siralama:')||key.startsWith('siraSec:')||key==='halkYarisi') {
        etkinlik=siraPanosu(p,key,now,data,rows,row,link);
        baslik=etkinlik.baslik;
      } else if(key.startsWith('tezgah:')||key.startsWith('tuccarSat:')) {
        etkinlik=dukkanMenusu(p,key,now,row,link,step);
        baslik=etkinlik.baslik;
      } else if(key==='han'||key==='ahir'||key.startsWith('ahir:')||key==='karaborsa') {
        etkinlik=mekanMenusu(p,key,now,row);
        baslik=etkinlik.baslik;
      } else if(key==='diyarHarita'||key==='diyarDurum'||key==='diyarNufus') {
        etkinlik=diyarHaritasi(p,key,now,data,row,link);
        baslik=etkinlik.baslik;
      } else if(key==='otag'||key==='otagSecim'||key==='hazine'||key==='ulufe'||key.startsWith('ulufe:')) {
        etkinlik=otagMenusu(p,key,now,data,row,link);
        baslik=etkinlik.baslik;
      } else if(key==='k_tesis' && data.clan) {
        etkinlik=klanTesisleri(data.clan,now,row,link);
        baslik=etkinlik.baslik;
      } else if(key==='nobet') {
        etkinlik=kristalNobeti(p,now,data,row);
        baslik=etkinlik.baslik;
      } else if(key.startsWith('avci:')||key.startsWith('avciBilgi:')) {
        avci=avciPanosu(p,key,now,row);
        baslik=avci?'Avcı Seferi':'Av rotası';
      } else if(key==='canli') {
        etkinlik=canliMeydan(p,now,row,data);
        baslik=etkinlik.baslik;
      } else if(key==='baskin'||key==='baskinSira'||key==='baskinOdul') {
        etkinlik=baskinPanosu(p,key,now,data,row,link);
        baslik=etkinlik.baslik;
        vs=etkinlik.vs;
      } else if(key==='baskinKurallar') {
        baslik=baskinKurallari(p,row);
      } else if(key==='baskinSonuc') {
        baslik=baskinDokumu(data,row);
      } else if(key==='akin'||key==='akinSira') {
        etkinlik=akinPanosu(p,key,now,data,row,link);
        baslik=etkinlik.baslik;
      } else if(key==='anit'||key==='banner') {
        vs=halkKarsilasmasi(p,now,row,link,key);
        baslik=vs.baslik;
      } else if(key.startsWith('izTakas:')) {
        baslik=izSecimi(p,key,rows,row);
      } else if(key.startsWith('vs:')) {
        vs=seferOnizle(p,key,now,data,row,link);
        baslik=vs?.baslik||'Sefer kapalı';
      } else if(key.startsWith('dalgalar:')) {
        const d=seferTanimi(p,key)?.d;
        baslik=d?'Dalgalar · '+d.name:'Sefer kapalı';
        if(d) seferDalgalari(d).forEach((ad,i)=>row((i+1)+'. dalga · '+ad));
      } else if(key==='seriSonuc:5'||key==='seriSonuc:10') {
        baslik=seriRaporu(p,data,Number(key.split(':')[1]),row);
      } else if(key==='basarim' || key==='basarimBonus' || key.startsWith('basarimlar:') || key.startsWith('basarimHedef:')) {
        baslik=basarimYolu(p,key,rows,row);
      } else if(key==='koleksiyonOdul') {
        baslik=koleksiyonOdulleri(p,row);
      } else if(key==='kitapKoleksiyon' || key.startsWith('kitapGrup:') || key.startsWith('kitapRozet:')) {
        baslik=koleksiyon(p,key,rows,row);
      } else if(key.startsWith('yaratiklar:') || key.startsWith('kitap')) {
        baslik=kitapSayfasi(p,key,data,rows,row);
      } else baslik=diyar(p,key,now,row,link,data);
  }
  const hud={...portreBilgisi(p,now),ad:p.name,seviye:p.lvl,guc:partyPower(p),xp:p.xp,hedef:xpNeed(p.lvl),akce:p.akce,
    enerji:p.energy,azami:ENERGY.max,yakut:p.yakut,klan:!!p.clan,zaferSon:p.zafer?.claimDay===dayKey(now)?nextDayAt(now):0,gorevHazir:sehirGorevSayisi(p),takip:sehirTakibi(p,now),
    hava:p.tut?.end?forecast(now).map(d=>({ad:WEATHER[d.k].name,ilk:d.from,son:d.to})):null};
  const yenile=etkinlik?.yenile??yenilemeAni(key,now,p);
  const sayac=key==='bakim'?'Bakım sonu':key==='unvan'||key==='profil'?'Sezon sonu':key==='anvil'?'Hava':etkinlik?etkinlik.sayac:key==='arena' && yenile===ucretsizMeydan(p)?'Ücretsiz yenilemeye':'Yenilenme';
  const arma=key==='k_arma' && data.clan ? armaBilgisi(data) : undefined;
  return JSON.stringify({rows,step,baslik,hud,vs,avci,arma,
    ...(key==='canta' && !data.toplu?cantaBilgileri(p,rows):{}),
    zafer:etkinlik?.zafer,yenile,sayac,cantaHepsi,ogreticiEsya,okunmamis:key==='bildirimler'||key==='haberler'?data.unread:undefined,bolgeler:etkinlik?.bolgeler,vurusMs:key==='balik'?BITE_MS:undefined,ozet:p.energy+' Enerji · '+p.akce+' Akçe  ·  '+p.ore+' cevher  ·  Çanta '+p.items.length+'/'+BAG_LIMIT});
}
";
        public string Menu(string durum,string key,long now,string ek="{}") =>
            Cagir("menu",new Jint.Native.JsString(durum),new Jint.Native.JsString(key),Jint.Native.JsNumber.Create((double)now),new Jint.Native.JsString(ek??"{}")).AsString();
    }
}
