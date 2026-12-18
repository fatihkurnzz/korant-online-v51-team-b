namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string KitapKaynagi = @"
import * as KITAP from './zones.js';
import { describe as yetenekAcikla } from './skills.js';
import { BOSS_PITY } from './content.js';

const kitapSinif=(p,c)=>c==='priest'?PRIEST_NAME[p.faction]:CLASSES[c].name;
const kitapOran=r=>[ESYA.fmtRate(r),ESYA.oneIn(r)].filter(Boolean).join(' · ');
// ICU bulunmayan Android ve değişmez .NET kültüründe NFD tek başına yeterli olmayabilir.
const kitapAra=s=>turkceAramaAdi(s).replace(/[ıî]/g,'i').replace(/ç/g,'c').replace(/ğ/g,'g')
  .replace(/ö/g,'o').replace(/ş/g,'s').replace(/[üû]/g,'u').replace(/â/g,'a')
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const kitapTur=k=>ESYA.WEAPONS[k]?.name||ESYA.JEWELS[k]?.name||SLOTS[k];
const kitapResim=b=>b.replace(/:/g,'_');
const kitapEsya=(b,g)=>'kitapEsya:'+g+':'+b;
const kitapRutbe={n:'Yaratık',e:'Azılı',c:'Kapı kaptanı',b:'Günlük Boss'};
let kitapDizin;
function kitapKatalog() {
  if(kitapDizin) return kitapDizin;
  const turler=[...Object.keys(ESYA.WEAPONS),...ESYA.ARMOR_SLOTS,...Object.keys(ESYA.JEWELS)];
  const dizin=new Map(turler.map(k=>[k,[]]));
  let adet=0;
  for(const b of ESYA.allBases()) {
    const B=itemBase(b);
    for(const g of B.unique?[ESYA.G_UNIQUE]:[1,0]){
      dizin.get(B.type).push({b,g,B});
      adet++;
    }
  }
  for(const liste of dizin.values()) liste.sort((a,b)=>b.g-a.g||a.B.req-b.B.req);
  return kitapDizin={dizin,adet};
}
function kitapKaynak(x,B) {
  const ad=MOBS[x.mob]?.name, oran=kitapOran(x.rate), asama=n=>n.replace('-','.');
  const sv='Sv. '+B.req+'–'+((ESYA.TIERS[B.tier+1]?.req||81)-1);
  switch(x.t) {
    case 'mob': return ad+' · '+kitapRutbe[x.rank]+' · '+asama(x.from)+(x.to===x.from?'':'–'+asama(x.to))+' · '+oran;
    case 'boss': return ad+' · Günlük Boss · '+asama(x.stage)+' · '+oran+'\nMühürlü Oda · '+kitapOran(x.seal);
    case 'pity': return 'İz Takası · '+ad+' · '+x.marks+' iz';
    case 'tieru': return STAGE_TIERS[x.tier].name+' · Eşsiz düşme çarpanı ×'+String(x.mult).replace('.',',');
    case 'tier': return STAGE_TIERS[x.tier].name+' · '+kitapRutbe[x.rank]+' · '+oran;
    case 'sealmob': return ad+' · Mühürlü Oda · Sv. '+x.lvl+' ve üstü · '+oran;
    case 'npc': return 'Yemin Pazarı · Zırhçı Korhan · '+x.price+' Akçe';
    case 'depth': return 'Yeraltı Ocağı · '+sv+' · Kat başına '+oran;
    case 'cal': return 'Giriş takvimi · Yedi Gün’de 7. gün, aylık takvimde 28. gün · '+sv+' · Eşya ödülü başına '+oran;
    case 'wheel': return 'Kader Çarkı · '+(x.rate>0?(B.unique?'':sv+' · ')+'Çevirme başına '+oran:'Sv. '+x.lvl+' ve üstü');
    default: return 'Kaynak bilgisi alınamadı.';
  }
}
function kitapEsyaBilgi(p,d,kart) {
  const {b,g}=d, B=itemBase(b), it={b,g,p:ESYA.minPlus(b)};
  const ust=maxPlusOf(it), ad=esyaAdi(b), ikon=kitapResim(b);
  const kim=B.cls?B.cls.map(c=>kitapSinif(p,c)).join(', '):'Tüm sınıflar';
  const el=B.hands===2?' · Çift el':B.kind==='weapon'?' · Tek el':'';
  const bas=GRADES[g].name+' · '+kitapTur(B.type)+el+' · Sv. '+B.req;
  const bilgi=[ad,bas,kim];
  const setAdi=zirhSeti(B);
  if(setAdi) bilgi.push(setAdi+' seti');
  for(const arti of new Set([it.p,ust])) {
    const ornek={...it,p:arti};
    bilgi.push('\n+'+arti+' nitelikleri');
    for(const [k,v] of Object.entries(itemStats(ornek))) if(v)
      bilgi.push((STATS[k]?.name||STAT_LABEL[k]||k)+'  '+fmtStat(k,v));
    for(const [k,v] of Object.entries(rqOf(ornek)||{})) if(v)
      bilgi.push('Gerekli '+(STATS[k]?.name||k)+'  '+v);
  }
  bilgi.push('\n'+STONES[stoneGrade(it)].name);
  kart(ad,bas,'oku:',ikon,null,bilgi.join('\n'));
  const kaynaklar=d.rows.map(x=>kitapKaynak(x,B));
  kaynaklar.push('Yemin Pazarı · Oyuncu ilanları');
  kart('Eşya kaynakları','Düşme oranları','oku:',null,null,
    ad+' · '+GRADES[g].name+'\nYaratık oranları kesim başınadır. Premium üyelik ve Üstün Irk bonusu kademe eşyası düşme oranını artırır.\n\n'+kaynaklar.join('\n\n'));
  return ad+' · '+GRADES[g].name;
}
function kitapYaratikTuru(id) {
  const m=MOBS[id];
  if(id===NOBET.boss||id===NOBET.guard) return NOBET.name+' · '+(id===NOBET.boss?'Boss':'Muhafız');
  if(id===BASKIN.boss) return 'Dünya Baskını';
  if(id==='tepegoz') return 'Oba Avı';
  return m.event?'Etkinlik yaratığı':m.boss?kitapRutbe.b:m.captain?kitapRutbe.c:kitapRutbe.n;
}
function kitapGanimet(x) {
  const k=x.key;
  const ad={gear:'Rastgele kademe eşyası',dust:'Örs Tozu',ember:'Tav Közü',charm:'Uğur Muskası',mark:'Boss izi',seal:'Mühür Taşı'}[k]||
    (k.startsWith('stone')?STONES[Number(k.slice(5))]?.name:esyaAdi(k));
  return (ad||'Bilinmeyen ganimet')+' · '+kitapOran(x.rate)+(x.got==null?'':' · '+x.got+' kez düştü');
}
function kitapCanliBilgi(p,d,kart) {
  const id=d.mob,m=MOBS[id],yuz='m:'+id, asamalar=KITAP.mobStages(id);
  const tur=kitapYaratikTuru(id)+' · '+d.kills+' kesim';
  const el=KITAP.mobElements(id).map(k=>ESYA.ELEMENTS[k]);
  const sav=KITAP.mobRes(id,99);
  const direnc=ESYA.RES_KEYS.filter(k=>sav[k]).map(k=>STAT_LABEL[ESYA.resKey(k)]+' '+ESYA.fmtPct(sav[k]));
  const ozet=[m.name,tur,'Saldırı türü · '+ESYA.WEAPON_CLASS[KITAP.mobClass(id)],
    'Elementler · '+(el.join(', ')||'Yok'),
    'Zayıflık · '+(m.weak?ESYA.ELEMENTS[m.weak]+' (+'+ESYA.fmtPct(RULES.weak/100)+' hasar)':'Yok'),
    'Dirençler · Sv. '+KITAP.MOB_RES_LEVEL+' ve üstü · '+(direnc.join(', ')||'Yok')];
  if(asamalar.length) ozet.push('Aşamalar · '+asamalar.map(x=>x.replace('-','.')).join(', '));
  for(const s of m.skills) ozet.push('\n'+SKILLS[s].name+'\n'+yetenekAcikla(SKILLS[s]));
  kart(m.name,'Yetenekler ve dirençler','oku:',null,yuz,ozet.join('\n'));
  const ganimet=[m.name+' · '+d.kills+' kesim','Kesim başına ganimet',...d.rows.map(kitapGanimet)];
  if(!d.rows.length) ganimet.push('Kayıtlı ganimet yok.');
  if(d.elite?.length) ganimet.push('\nAzılı hâli',...d.elite.map(kitapGanimet));
  kart('Ganimet','Oranlar ve geçmiş','oku:',null,null,ganimet.join('\n'));
  if(m.boss && m.uniques?.length) kart('İz Takası · Önizleme',(p.marks[id]||0)+' / '+BOSS_PITY+' iz','kitapIz:'+id);
  if(asamalar.length) kart('Aşamalara git',ZONES.find(z=>z.id===m.zone)?.name,'asama:0:'+m.zone);
  return m.name+' · '+tur;
}
function kitapSayfasi(p,key,d,rows,row) {
  function kart(ad,etiket,hedef,ikon,yuz,metin) {
    row(ad,etiket,null,hedef);
    Object.assign(rows[rows.length-1],{ikon,yuz,metin});
  }
  const [yol,k,c]=key.split(':');
  if(yol==='yaratiklar') {
    const z=ZONES.find(x=>key==='yaratiklar:'+x.id);
    if(!z) return 'Bölge bulunamadı';
    const q=kitapAra(d.ara||'');
    kart('Yaratık ara',q?d.ara:'Bu bölgede','yaz:kitapAra');
    if(q) kart('Aramayı temizle','Tüm yaratıklar','kitapTemizle');
    const etkinlik=Object.keys(MOBS).filter(id=>MOBS[id].event && !MOBS[id].tut && MOBS[id].zone===z.id);
    const liste=[...zoneMobs(z.id),...etkinlik].filter(id=>kitapAra(MOBS[id].name).includes(q));
    if(q) liste.sort((a,b)=>Number(kitapAra(MOBS[b].name)===q)-Number(kitapAra(MOBS[a].name)===q));
    for(const id of liste) kart(MOBS[id].name,(p.codex?.[id]?.k||0)+' kesim','kitapCanli:'+id,null,'m:'+id);
    if(!liste.length) kart('Eşleşme yok','Aramayı değiştir','yaz:kitapAra');
    return z.name+' · '+liste.length+' yaratık';
  }
  if(yol==='kitapCanli') {
    if(key!=='kitapCanli:'+d.mob||!KITAP.codexMobs().includes(d.mob)||!Array.isArray(d.rows)) return 'Yaratık bulunamadı';
    return kitapCanliBilgi(p,d,kart);
  }
  if(yol==='kitapIz') {
    const m=MOBS[k];
    if(!m?.boss || !m.uniques?.length || key!=='kitapIz:'+k) return 'İz bulunamadı';
    for(const b of m.uniques) kart(esyaAdi(b),'Eşsiz · İncele',kitapEsya(b,2),kitapResim(b));
    return 'İz Takası · Önizleme · '+(p.marks[k]||0)+' / '+BOSS_PITY;
  }
  if(yol==='kitapEsya') {
    if(key!==kitapEsya(d.b,d.g)||!ESYA.allBases().includes(d.b)||gradeOf(d.b,d.g)!==d.g||!Array.isArray(d.rows))
      return 'Eşya bulunamadı';
    return kitapEsyaBilgi(p,d,kart);
  }
  const {dizin,adet}=kitapKatalog();
  if(key==='kitapTur') {
    for(const [tur,liste] of dizin) if(liste.length) {
      const zirh=ESYA.ARMOR_SLOTS.includes(tur);
      kart(kitapTur(tur),liste.length+' kayıt',zirh?'kitapSinif:'+tur:'kitapListe:'+tur+':all',
        kitapResim(liste[liste.length-1].b));
    }
    return 'Eşyalar · '+adet+' kayıt';
  }
  const liste=dizin.get(k);
  if(!liste) return 'Tür bulunamadı';
  if(yol==='kitapSinif' && ESYA.ARMOR_SLOTS.includes(k)) {
    for(const cls of ['all',...CLASS_KEYS]) {
      const grup=liste.filter(x=>cls==='all'||x.B.cls[0]===cls);
      kart(cls==='all'?'Tüm sınıflar':kitapSinif(p,cls),grup.length+' kayıt','kitapListe:'+k+':'+cls,
        grup.length?kitapResim(grup[0].b):null);
    }
    return kitapTur(k)+' · Sınıf';
  }
  if(yol!=='kitapListe'||(c!=='all'&&(!ESYA.ARMOR_SLOTS.includes(k)||!CLASS_KEYS.includes(c)))) return 'Tür bulunamadı';
  for(const {b,g,B} of liste) {
    if(c!=='all'&&B.cls[0]!==c) continue;
    const stats=mainStats({b,g,p:ESYA.minPlus(b)});
    const ilk=Object.keys(stats).find(t=>!isCoef(t)&&STAT_LABEL[t]&&stats[t]);
    const ayir=B.kind==='armor'?kitapSinif(p,B.cls[0]):B.hands===2?'Çift el':B.kind==='weapon'?'Tek el':'';
    const bilgi=[GRADES[g].name,ayir,'Sv. '+B.req,ilk?STAT_LABEL[ilk]+' '+fmtStat(ilk,stats[ilk]):''].filter(Boolean);
    kart(esyaAdi(b),bilgi.join(' · '),kitapEsya(b,g),kitapResim(b));
  }
  return kitapTur(k)+' · '+rows.length+' kayıt';
}
";
    }
}
