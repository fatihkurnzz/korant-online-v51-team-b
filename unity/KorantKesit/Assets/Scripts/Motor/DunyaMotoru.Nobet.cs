using Jint;
using Jint.Native;

namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string NobetKaynagi = @"
import { NOBET } from './nobet.js';
import { replayRoom } from './coop.js';

// Kimliği kaydın kendi oda belgelerinden bul. Yeni bir odayı yalnız oyuncunun Katıl seçimi açar.
function odaKimligi(pid) {
  const odalar=store.docs.get('coop');
  if(odalar) for(const [id,kayit] of odalar) {
    if(kayit.k1==='settled') continue;
    const r=JSON.parse(kayit.json);
    if(r.humans?.[pid] && !r.done?.[pid] && !r.forfeited?.[pid])
      return id;
  }
  return null;
}
function nobetSorgu(pid) {
  const id=odaKimligi(pid);
  return JSON.stringify(id?{type:'coop.view',id,from:0}:{type:'nobet.view'});
}
function odaOku(id) {
  const kayit=store.docs.get('coop')?.get(id);
  return kayit && JSON.parse(kayit.json);
}
function odaSiniri(r) {
  if(r.status==='over') return 0;
  return Math.min(r.status==='lobby'?r.startAt:r.turnAt,r.start+NOBET.runMin*60000);
}
function odaSirasi(r) {
  if(r.status!=='run') return '';
  const kisiler=Object.keys(r.humans);
  return kisiler.length===1?kisiler[0]:String(replayRoom(r).b.pending?.ctl);
}
function ortakKayit(pid) {
  const id=odaKimligi(pid);
  if(!id) return null;
  const r=odaOku(id);
  if(r.status!=='run' || odaSirasi(r)!==String(pid)) return null;
  return {id:0,mode:'coop',runes:false,kurulum:JSON.stringify(r.setup),
    oda:id,eski:!r.kor,son:odaSiniri(r),bitir:JSON.stringify({type:'coop.done',id}),
    adimlar:r.acts.map(a=>[a.c[0],a.c[1]??0,r.kor?a.nz:0])};
}
function ortakOda(v,row) {
  const id=v.id, oda=odaOku(id), yenile=odaSiniri(oda);
  if(v.status==='over') {
    const sonuc=v.over.reason==='deadline'?'Nöbet süresi doldu':!v.setup?'Nöbet sona erdi':
      v.over.winner==='A'?'Zafer':v.over.winner==='D'?'Berabere':'Yenilgi';
    row(sonuc+' · '+v.n+' hamle','Sonucu al',{type:'coop.done',id});
  } else if(v.status==='lobby') {
    row('Parti toplanıyor · '+v.humans.length+' kişi','Lobiden çık',{type:'coop.leave',id},'',
        'Yalnız lobiden ayrılacaksın. Nöbet kaydın devam edecek.');
    row('Gelmeyen üyeleri yapay zekâ oynatır.');
  } else {
    const sira=odaSirasi(oda);
    if(sira===v.me) row('Sıra sende · '+(v.n+1)+'. hamle','Savaşa dön',null,'ortakSavas');
    else row('Hamle bekleniyor · '+(v.humans.find(x=>x.id===sira)?.name||'Parti üyesi'));
  }
  row('Parti durumu','Yenile',null,'nobet');
  for(const x of v.humans) row(x.name+(x.id===v.me?' · Sen':'')+' · '+(CLASSES[x.cls]?.name||'Kahraman'));
  return {baslik:v.title||'Kristal Nöbeti · Parti',yenile,sayac:v.status==='lobby'?'Başlamasına':'Hamle süresi'};
}

function kristalNobeti(p,now,v,row) {
  if(v.humans) return ortakOda(v,row);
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
      row('Ortak parti savaşı','Katıl',{type:'coop.join'},'',
        'Partinin savaşına katılsın mı? Gelmeyen üyeleri yapay zekâ oynatır.');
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
        internal bool OrtakVar(int oyuncu) => !Cagir("odaKimligi",JsNumber.Create(oyuncu)).IsNull();

        internal string NobetSorgu(int oyuncu) => Cagir("nobetSorgu",JsNumber.Create(oyuncu)).AsString();

        internal YerelSavas OrtakKayit(int oyuncu) => SavasCoz(Cagir("ortakKayit",JsNumber.Create(oyuncu)));

        internal string OrtakKomut(string oda,int no,string k,int hedef) =>
            Cagir("ortakKomut",new JsString(oda),JsNumber.Create(no),new JsString(k),JsNumber.Create(hedef)).AsString();

        internal long OrtakSure(string oda,int oyuncu) =>
            checked((long)Cagir("ortakSure",new JsString(oda),JsNumber.Create(oyuncu)).AsNumber());
    }
}
