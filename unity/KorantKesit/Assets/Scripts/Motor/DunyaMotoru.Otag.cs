using System;
using Jint.Native;

namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        // Otağ ve bağlı listeler tek yerel işlem kuyruğunda, aynı saatle okunur.
        public DunyaSonucu OtagOku(int oyuncu,string yol,DunyaOrtami ortam)
        {
            if(!ToplulukSorgusu.Otag(yol)) throw new ArgumentException("Geçersiz otağ sayfası.");
            return Sonuc(Bekle("otagOku",ortam,JsNumber.Create(oyuncu),new JsString(yol),Ortam(ortam)));
        }

        const string OtagKaynagi = @"
import { KINGDOM, GRANT, DECREE, DAY as OTAG_GUN } from './realm.js';
import { banOf as otagYasagi } from './guard.js';

async function otagOku(pid,k,env) {
  const oku=(type,alan={})=>dispatch(store,pid,{type,...alan},ortam(env));
  try {
    if(k.startsWith('kart:')) {
      const {result,state}=await oku('player.card',{id:k.slice(5)});
      const x=result.card;
      if(!x.me && x.faction===state.faction && /^[0-9]+$/.test(x.id))
        result.ulufe=(await oku('mail.who')).result.ruler;
      return zarf({ok:true,result,state});
    }
    const {result:v,state}=await oku('realm.view');
    if(k==='hazine') v.defter=(await oku('realm.ledger')).result.list;
    if((k==='ulufe' || k.startsWith('ulufe:')) && v.isRuler) {
      const {list}=(await oku('realm.roster')).result;
      if(k==='ulufe') v.alicilar=list;
      else {
        const id=k.slice(6);
        v.alicilar=list.filter(x=>x.id===id);
        // Karttaki karakter son etkin oyuncular listesi dışında kalabilir.
        if(!v.alicilar.length && id!==String(pid)) {
          const {card}=(await oku('player.card',{id})).result;
          if(card.faction===v.faction && !card.me) {
            const R=(await store.get('realm',v.faction))?.doc;
            const g=R?.rec?.[id];
            v.alicilar.push({id,name:card.name,lvl:card.lvl,ok:card.lvl>=GRANT.minLvl,
              got:g?.n||0,waitUntil:g?g.at+GRANT.recipientGapMs:0});
          }
        }
      }
      // Son görülme satırı eski olabilir. Listeye yalnız uygunluk özeti eklenir.
      for(const x of v.alicilar) {
        if(x.id.startsWith('bot:')) continue;
        const t=(await store.byId(Number(x.id)))?.state;
        if(!t || t.faction!==v.faction || x.id===String(pid) || otagYasagi(t,env.now)) {
          x.kapali=true;
          continue;
        }
        x.lvl=t.lvl;
        x.name=t.name;
        x.ok=t.lvl>=GRANT.minLvl;
        const acilis=t.createdAt+GRANT.minAgeDays*OTAG_GUN;
        if(!env.dev && acilis>env.now) x.acilis=acilis;
      }
    }
    return zarf({ok:true,result:v,state});
  } catch(e) { return hata(e); }
}

function otagTarih(an) {
  const t=new Date(an+3*3600000).toISOString();
  return t.slice(8,10)+'.'+t.slice(5,7)+' '+t.slice(11,16);
}
function ulufeSiniri(v,x,now) {
  const tutar=Math.max(0,Math.min(v.treasury.grantMax,v.treasury.recipientCap-x.got));
  const son=v.ledger[0]?.at;
  const bekle=son?son+GRANT.gapMs:0;
  const engel=!v.isRuler || now>=v.endsAt?'Yetki yok':x.kapali?'Kapalı':!x.ok?'Sv. '+GRANT.minLvl:
    x.acilis>now?'Hesap yaşı':x.waitUntil>now?'Bekliyor':tutar<GRANT.min?'Pay doldu':bekle>now?'Bekle':'';
  return {tutar,engel,bekle:Math.max(bekle,x.waitUntil,x.acilis||0)};
}
function otagTeklifi(p,now,d) {
  const v=JSON.parse(d.liste);
  if(now>=v.endsAt) return {uyari:'Hafta değişti. Otağı yenile.'};
  if(d.alan==='yaz:aday' || d.alan==='yaz:ferman') {
    const metin=d.metin.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim();
    if(d.alan==='yaz:aday') {
      if(v.election.runBlock) return {uyari:v.election.runBlock};
      if(p.akce<KINGDOM.deposit) return {uyari:'Adaylık için '+KINGDOM.deposit+' Akçe gerekiyor.'};
      if(metin.length>KINGDOM.sloganMax) return {uyari:'Sözün en çok '+KINGDOM.sloganMax+' karakter olabilir.'};
      return {komut:JSON.stringify({type:'realm.run',slogan:metin}),son:v.endsAt,
        uyari:(metin?metin+'\n':'')+KINGDOM.deposit+' Akçe depozitoyla aday olunsun mu?\nKazanırsan veya oyların en az %'+KINGDOM.refundPct+' kadarını alırsan iade edilir.'};
    }
    if(!v.isRuler || !v.decree.left || now<v.decree.nextAt) return {uyari:'Şu anda ferman veremezsin.'};
    if(!metin || metin.length>DECREE.max) return {uyari:'Ferman 1–'+DECREE.max+' karakter olmalı.'};
    return {komut:JSON.stringify({type:'realm.announce',text:metin}),son:v.endsAt,
      uyari:metin+'\nHalk sohbetine sabitlensin mi?'};
  }
  if(!d.alan.startsWith('yaz:ulufe:')) return {uyari:'Geçersiz işlem.'};
  const id=d.alan.slice('yaz:ulufe:'.length);
  const x=v.alicilar?.find(a=>a.id===id);
  if(!v.isRuler || !x || now>=v.endsAt) return {uyari:'Alıcı veya yetki değişti. Otağı yenile.'};
  const {tutar,engel}=ulufeSiniri(v,x,now);
  if(engel) return {uyari:engel};
  const n=Number(d.metin);
  if(!/^[0-9]{1,13}$/.test(d.metin) || !Number.isSafeInteger(n) || n<GRANT.min || n>tutar || n>1e12)
    return {uyari:GRANT.min+'–'+Math.min(1e12,tutar)+' arasında tam sayı gir.'};
  const hedef=x.id.startsWith('bot:')?'Yapay oyuncu · '+x.name+' · Posta oluşmaz':x.name+' · Postasına gönderilecek';
  return {komut:JSON.stringify({type:'realm.grant',to:x.id,n}),son:v.endsAt,
    uyari:hedef+'\n'+n+' Akçe · Hazinede '+(v.treasury.gold-n)+' Akçe kalır.\nDeftere yazılır ve geri alınamaz. Ulufe verilsin mi?'};
}

function otagMenusu(p,k,now,v,row,link) {
  const t=v.treasury;
  let yenile=v.endsAt, sayac='Hafta bitimi';
  function beklet(an) {
    if(an>now && an<yenile) { yenile=an; sayac='Yenilenme'; }
  }
  if(k==='otag') {
    row(v.ruler?KINGDOM.title+' · '+v.ruler.name+(v.isRuler?' · Sen':''):'Bu hafta taht boş.');
    link(KINGDOM.treasury+' · '+t.gold+' Akçe','hazine');
    if(v.isRuler) link('Ulufe dağıt · '+t.left+' Akçe kaldı','ulufe');
    link('Haftalık seçim · '+v.election.total+' oy','otagSecim');
    link('Diyar Haritası','diyarHarita');
    link('Ödemeleri al · Posta','posta');
    if(v.isRuler) {
      const d=v.decree, engel=!d.left?'Hak bitti':now<d.nextAt?'Bekle':'';
      row('Ferman · Bugün '+d.left+'/'+DECREE.perDay+' hak',engel||'Yaz',null,engel?'':'yaz:ferman');
      beklet(nextDayAt(now));
      if(d.left) beklet(d.nextAt);
    }
    if(v.pin) row((v.pin.k==='grant'?'Ulufe':'Ferman')+' · '+v.pin.by+'\n'+v.pin.text,'Oku',null,'oku:');
    if(!v.isRuler) row('Ulufeyi yalnızca seçilmiş kral dağıtır.');
    return {baslik:KINGDOM.court+' · '+(v.faction==='ocak'?'Kragmir':'Elentha'),yenile,sayac};
  }
  if(k==='otagSecim') {
    const e=v.election;
    const neden=e.runBlock || (p.akce<KINGDOM.deposit?'Adaylık için '+KINGDOM.deposit+' Akçe gerekir.':'');
    row(neden||'Adaylık · '+KINGDOM.deposit+' Akçe depozito',neden?'':'Aday ol',null,neden?'':'yaz:aday');
    if(e.voteBlock) row(e.voteBlock);
    else row('Haftada bir oy kullanabilirsin.');
    for(const a of e.cands) {
      const benim=e.voted===a.id;
      row(a.name+' · Sv. '+a.lvl+' · '+a.votes+' oy'+(a.me?' · Sen':''),benim?'Seçtin':e.voteBlock?'':'Oy ver',
        e.voteBlock?null:{type:'realm.vote',id:a.id},'',e.voteBlock?'':a.name+' için oy verilsin mi? Bu hafta tekrar oy kullanamazsın.',v.endsAt);
      if(a.slogan) row(a.slogan,'Söz',null,'oku:');
    }
    if(!e.cands.length) row('Henüz aday yok.');
    return {baslik:'Seçim · '+e.total+' oy',yenile,sayac};
  }
  if(k==='hazine') {
    row('Hazine · '+t.gold+' Akçe · Hafta başı '+t.base);
    row('Gelir '+t.tin+' · Gider '+t.out+' Akçe');
    row('Bu hafta '+t.given+' / '+t.weeklyCap+' Akçe dağıtıldı.');
    row('Kalan '+t.left+' · Tek ulufe en çok '+t.grantMax+' Akçe');
    row('Kişi başına haftalık en çok '+t.recipientCap+' Akçe');
    if(v.isRuler) link('Ulufe dağıt','ulufe');
    row('Ulufe defteri · Son '+GRANT.ledger+' kayıt · TSİ');
    for(const a of v.defter) row(otagTarih(a.at)+' · '+a.n+' Akçe\nKral '+a.byName+' · Alıcı '+a.toName);
    if(!v.defter.length) row('Henüz ulufe dağıtılmadı.');
    return {baslik:KINGDOM.treasury,yenile,sayac};
  }
  if(!v.isRuler) {
    row('Ulufe dağıtmak için bu haftanın kralı olmalısın.','Hazine',null,'hazine');
  } else {
    row('Hazine '+t.gold+' · Haftalık kalan '+t.left+' Akçe');
    row('Aynı halk · Sv. '+GRANT.minLvl+' · En az '+GRANT.minAgeDays+' günlük hesap');
    row('En az '+GRANT.min+' Akçe · Kişi başına haftalık '+t.recipientCap+
      '\nİki ödeme arası '+GRANT.gapMs/1000+' sn · Aynı alıcıya '+GRANT.recipientGapMs/3600000+' saat');
    for(const x of v.alicilar) {
      const {tutar,engel,bekle}=ulufeSiniri(v,x,now);
      beklet(bekle);
      const ad=x.name+(x.id.startsWith('bot:')?' · Yapay':'')+' · Sv. '+x.lvl;
      const bilgi=x.acilis>now?'Açılış '+otagTarih(x.acilis)+' TSİ':engel==='Bekliyor'?'Bekleme sonu '+otagTarih(x.waitUntil)+' TSİ':'Aldı '+x.got+' · En çok '+tutar;
      row(ad+'\n'+bilgi,engel||'Ulufe ver',null,engel?'':'yaz:ulufe:'+x.id,
          engel?'':x.name+' · '+GRANT.min+'–'+tutar+' Akçe');
    }
    if(!v.alicilar.length) row('Uygun alıcı bulunamadı.');
  }
  return {baslik:'Ulufe',yenile,sayac};
}
";
    }
}
