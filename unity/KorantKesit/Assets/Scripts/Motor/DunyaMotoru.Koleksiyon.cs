namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string KoleksiyonKaynagi = @"
import * as KOL from './collection.js';
const koleksiyonTurleri={
  all:'Tüm eşyalar',weapon:'Silahlar',armor:'Zırhlar',shield:'Kalkanlar',jewel:'Takılar',
  mob:'Yaratıklar',boss:'Bosslar',story:'Destan'
};
function koleksiyonOdulleri(p,row) {
  const sayi=KOL.collectionCounts(p);
  let alinan=0;
  for(const r of KOL.COLLECTION_REWARDS) {
    const eski=KOL.collectionRewardGot(p,r.id);
    const n=Math.min(sayi[r.track],r.need), hazir=!eski && n===r.need;
    if(eski) alinan++;
    const tur=r.track==='uniq'?'Eşsiz çeşidi':'Eşya çeşidi';
    const ad=tur+' · '+n+'/'+r.need+'\n'+odulSatirlari({loot:r.give}).join(' · ');
    row(ad,eski?'Alındı':hazir?'Ödülü al':'Kilitli',hazir?{type:'collection.claim',id:r.id}:null);
  }
  return 'Koleksiyon ödülleri · '+alinan+'/'+KOL.COLLECTION_REWARDS.length+' alındı';
}
function koleksiyon(p,key,rows,row) {
  const v=KOL.collectionView(p);
  const kart=(ad,etiket,hedef,b,mob,ilerleme)=>{
    row(ad,etiket,null,hedef);
    const x=rows[rows.length-1];
    if(b) x.ikon=kitapResim(b);
    if(mob) x.yuz='m:'+mob;
    if(ilerleme!=null) x.ilerleme=ilerleme;
  };
  if(key.startsWith('kitapRozet:')) {
    const x=v.items.find(it=>key==='kitapRozet:'+it.b);
    if(!x) return 'Eşya bulunamadı';
    for(const g of x.unique?[2]:[0,1])
      kart(GRADES[g].name,(x.badges.includes(g)?'Toplandı':'Eksik')+' · Kaynaklar',kitapEsya(x.b,g),x.b);
    return esyaAdi(x.b)+' · Rozetler';
  }
  const yaratiklar=KITAP.codexMobs();
  function liste(k) {
    if(k==='story') return DESTAN.map(c=>({ad:c.roman+' · '+c.name,varMi:chapterDone(p,c.id),
      hedef:chapterOpen(p,c.id)?'bolum:'+c.id:'',kilit:'Kilitli'}));
    if(k==='mob' || k==='boss') return yaratiklar.filter(id=>!!MOBS[id].boss===(k==='boss'))
      .map(id=>({ad:MOBS[id].name,mob:id,varMi:(p.codex?.[id]?.k||0)>0,hedef:'kitapCanli:'+id}));
    return (k==='all'?v.items:v.items.filter(x=>x.kind===k)).map(x=>({
      b:x.b,varMi:x.owned,hedef:x.unique?kitapEsya(x.b,2):'kitapRozet:'+x.b
    }));
  }
  if(key==='kitapKoleksiyon') {
    for(const [k,ad] of Object.entries(koleksiyonTurleri)) {
      const grup=liste(k), n=grup.filter(x=>x.varMi).length;
      const ornek=grup.find(x=>x.varMi)||grup[0];
      kart(ad,n+' / '+grup.length,'kitapGrup:'+k+':0',ornek?.b,ornek?.mob,grup.length?n/grup.length:0);
    }
    return 'Vahran Koleksiyonu · '+v.collected+' / '+v.total+' eşya çeşidi';
  }
  const [,k,mod]=key.split(':');
  if(!Object.hasOwn(koleksiyonTurleri,k) || !['0','1'].includes(mod) || key!=='kitapGrup:'+k+':'+mod)
    return 'Grup bulunamadı';
  const grup=liste(k), n=grup.filter(x=>x.varMi).length;
  for(const x of grup) {
    if(mod==='1' && x.varMi) continue;
    const durum=x.varMi?'Tamamlandı':!x.hedef?x.kilit:'Eksik';
    kart(x.b?esyaAdi(x.b):x.ad,durum,x.hedef,x.b,x.mob);
  }
  return koleksiyonTurleri[k]+' · '+n+' / '+grup.length+(mod==='1'?' · Eksikler':'');
}
";
    }
}
