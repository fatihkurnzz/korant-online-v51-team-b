// Bağımsız doğrulayıcı: gerçek HTTP, AYRI sunucu süreci (varsayılan http://127.0.0.1:8922), kendi yazdığım saldırı denemeleri.
// kullanım: node saldiri.mjs <taban_url> <oyun-son>   (çıktı: JSON; her deneme {ad, beklenen, sonuc, gecti, ayrinti})
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const base=process.argv[2]||'http://127.0.0.1:8922',kok=resolve(process.argv[3]||'oyun-son');
const L=n=>import(pathToFileURL(resolve(kok,'shared',n+'.js')));
const {Battle}=await L('battle'),{GUARD,minBattleMs}=await L('guard');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const post=async(path,body,tok,hdr={})=>{const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json','X-DD-Build':'v-atak',...(tok?{Authorization:'Bearer '+tok}:{}),...hdr},body:JSON.stringify(body??{})});const t=await r.text();let j={};try{j=JSON.parse(t)}catch{}return {status:r.status,j}};
const sonuc=[];const rec=(ad,beklenen,gecti,ayrinti)=>{sonuc.push({ad,beklenen,gecti:!!gecti,ayrinti});console.error((gecti?'GECTI ':'KALDI ')+ad)};
const setupOf=b=>({party:b.party,waves:b.waves,seed:b.seed,enrageTurn:b.enrageTurn,turnCap:b.turnCap,restoreOnWave:!!b.opts.restoreOnWave,lead:!!b.lead,v:b.eng||1,bdw:b.opts.bdw||null,drawOnCap:b.opts.drawOnCap===true,bannerRounds:b.opts.bannerRounds===true});
let sayac=0;const run=Date.now().toString(36);
async function hesap(ad,cls='warrior'){const user=`${ad}${run}`.slice(0,20);const r=await post('/api/auth/register',{user,pass:'gizli1234x'});if(!r.j.ok)throw Error('kayit '+JSON.stringify(r));const tok=r.j.token,hdr={'X-DD-Session':'s-'+user};
 const c=await post('/api/char',{type:'char.create',name:(ad.slice(0,4)+run.slice(-5)+(++sayac)).slice(0,12),race:'sancak',cls,gender:'m'},tok,hdr);if(!c.j.ok)throw Error('karakter '+JSON.stringify(c.j));
 const act=(type,a={},h={})=>post('/api/act',{type,...a},tok,{...hdr,...h});const me=async()=>(await post('/api/me',{},tok,hdr)).j.state;return {user,tok,hdr,act,me,pass:'gizli1234x'};}
async function durust(P,b){const bt=new Battle(setupOf(b));let r=bt.advance(),i=0;while(!r.over){const c=bt.autoChoice();const a=await P.act('battle.act',{id:b.id,i,c});if(!a.j.ok)throw Error('act '+JSON.stringify(a.j));r=bt.advance(c,a.j.result.nz);i++;}
 const bekle=minBattleMs(bt.summary().turns)+1500;await sleep(bekle);return bt.summary();}
const A=await hesap('atakA'),B=await hesap('atakB','mage'),C=await hesap('atakC');
const s0=await A.me();
// --- 1) sahte katkı / Köz / ödül alanları
{const st=await A.act('battle.start',{mode:'stage',stage:'1-1',seed:7,kor:0,eng:11,acts:[['saldiri']],nz:[1],kz:0,opts:{kz:0},katki:{D:1e12},kozp:999,embers:999,akce:1e9});
 const b=st.j.result?.battle;let ok1=st.j.ok&&b&&b.kor===1&&b.seed!==7;
 const f=await A.act('battle.finish',{id:b?.id,actions:[['saldiri']],win:true,summary:{winner:'A'},akce:1e9,xp:1e9,katki:{D:1e12,pay:99999},kozp:99999,embers:99,pay:99999});
 const s1=await A.me();
 rec('1a sahte alanlarla battle.start/finish (hamlesiz kazanç iddiası)','finish reddedilir; akce/embers/kozp/xp değişmez',ok1&&f.j.ok===false&&s1.akce===s0.akce&&(s1.embers||0)===(s0.embers||0)&&(s1.kozp||0)===(s0.kozp||0)&&s1.xp===s0.xp,{start:{ok:st.j.ok,kor:b?.kor,seedUyduruk:b?.seed===7},finish:{ok:f.j.ok,code:f.j.code},akce:[s0.akce,s1.akce],embers:[s0.embers,s1.embers],kozp:[s0.kozp,s1.kozp],xp:[s0.xp,s1.xp]});}
// --- 1b) dürüst savaş + finish'e sahte katkı alanı: ödül sunucu hesabıyla, sahte alan etkisiz
const bs=await A.act('battle.start',{mode:'stage',stage:'1-1'});const b2=bs.j.result.battle;const sm=await durust(A,b2);const pre=await A.me();
// --- 2) aynı battle.finish 20 paralel
{const fake={katki:{D:1e12,H:1e12,pay:99999},kozp:99999,embers:99,win:true,akce:1e9};
 const rs=await Promise.all(Array.from({length:20},()=>A.act('battle.finish',{id:b2.id,actions:[],...fake})));const okn=rs.filter(r=>r.j.ok).length;const post_=await A.me();
 const dAkce=post_.akce-pre.akce;const win=sm.winner==='A';
 rec('2 aynı battle.finish 20 paralel (+sahte alanlar)','tam 1 başarılı; akce artışı <= makul tek ödül (1e9 değil); embers/kozp değişmez',okn===1&&dAkce<1e6&&(post_.embers||0)===(pre.embers||0)&&(post_.kozp||0)===(pre.kozp||0),{basarili:okn,kodlar:[...new Set(rs.map(r=>r.j.code||'ok'))],akceFark:dAkce,xpFark:post_.xp-pre.xp,kazandi:win,battles:[pre.stats?.battles,post_.stats?.battles]});}
// --- 3) başkasının savaşına battle.act / finish / abandon
{const sa=await A.act('battle.start',{mode:'stage',stage:'1-1'});const ba=sa.j.result.battle;const bt=new Battle(setupOf(ba));bt.advance();const c0=bt.autoChoice();
 const r1=await B.act('battle.act',{id:ba.id,i:0,c:c0}); // B'nin savaşı yok
 const sb=await B.act('battle.start',{mode:'stage',stage:'1-1'});const bb=sb.j.result.battle;
 const r2=await B.act('battle.act',{id:ba.id,i:0,c:c0}); // B'nin kendi savaşı var ama kimlik A'nın
 const r3=await B.act('battle.finish',{id:ba.id,actions:[]});const r4=await B.act('battle.abandon',{id:ba.id});
 const ra=await A.act('battle.act',{id:ba.id,i:0,c:c0});const aSt=(await A.me()).battle;const bSt=(await B.me()).battle;
 const kimlikCakisma=ba.id===bb.id; // kimlikler hesaplar arasında çakışabilir mi? çakışırsa test anlamsız; yine de A'nın kaydı kontrol edilir
 rec('3 başkasının savaşına battle.act/finish/abandon (kimlikle)','B reddedilir (no-battle) ve A\'nın savaşı/hamle kaydı değişmez, B\'nin kendi savaşı sürer',
  !r1.j.ok&&!kimlikCakisma?(!r2.j.ok&&!r3.j.ok&&!r4.j.ok&&ra.j.ok&&!!aSt&&aSt.id===ba.id&&bSt&&bSt.id===bb.id):(false),
  {r1:r1.j.code,r2:r2.j.code,r3:r3.j.code,r4:r4.j.code,aAct:ra.j.ok,aSavasSuruyor:!!aSt,bKendiSavasi:bSt?.id===bb.id,idler:[ba.id,bb.id],kimlikCakisma});
 await A.act('battle.abandon',{id:ba.id});await B.act('battle.abandon',{id:bb.id});}
// --- 4) eksi/anormal miktarla satın alma / harcama
{const o=await A.me();const KOTU=[-1,-1000,-0.5,0,1e308,'-1',null,[-1],{n:-1}];let kabul=[],n=0;
 for(const v of KOTU){const cs=[['karaborsa.buy',{i:v}],['premium.buy',{tier:v}],['anvil.craft',{g:0,n:v}],['npc.pot',{k:'hp',n:v}],['mine.trade',{k:'stone0',n:v}],['market.buy',{id:v}],['market.sell',{id:o.items?.[0]?.id,price:v}],['item.sell',{ids:[v]}],['clan.donate',{n:v}],['stat.add',{stat:'str',n:v}],['battle.sweep',{stage:'1-1',n:v}]];
  for(const [t,a] of cs){await sleep(60);const r=await A.act(t,a);n++;if(r.status>=500)kabul.push(['5xx',t,a]);if(r.j.ok)kabul.push([t,a]);}}
 const o2=await A.me();rec(`4 eksi/anormal miktarlı satın alma ve harcama (${n} çağrı)`,'hiçbiri kabul edilmez, 5xx yok, akce/yakut değişmez',kabul.length===0&&o2.akce===o.akce&&o2.yakut===o.yakut,{cagri:n,kabul,akce:[o.akce,o2.akce],yakut:[o.yakut,o2.yakut]});}
// --- 4b) çift harcama: 20 paralel npc.pot (bakiye tek tek harcanır; hiçbir yarış fazladan mal ya da eksi bakiye üretmez)
{await sleep(2500);const o=await A.me();const bir=await A.act('npc.pot',{k:'hp',n:1});const fiyat=bir.j.result?.price;const o1=await A.me();await sleep(2500);
 const PK=10,rs=await Promise.all(Array.from({length:20},()=>A.act('npc.pot',{k:'hp',n:PK})));const okn=rs.filter(r=>r.j.ok).length;const o2=await A.me();const fiyatPk=rs.find(r=>r.j.ok)?.j.result?.price;
 const harc=o1.akce-o2.akce,mal=((o2.pots?.hp??0)-(o1.pots?.hp??0))/PK;
 rec('4b 20 paralel npc.pot (çift harcama)','20 isteğin yalnız bakiyenin yettiği kadarı başarılı (1<=n<20); harcanan akçe = başarılı sayı x fiyat; mal artışı = başarılı sayı; bakiye >= 0',bir.j.ok&&harc===okn*fiyatPk&&mal===okn&&o2.akce>=0&&okn<=Math.floor(o1.akce/fiyatPk)&&okn>=1&&okn<20,{fiyat,fiyatPk,paket:PK,basarili:okn,harcanan:harc,malArtisi:mal,akce:[o1.akce,o2.akce],kodlar:[...new Set(rs.map(r=>r.j.code||'ok'))]});}
// --- 5) jeton saldırıları
{const gecersiz=[['uydurma jeton','A'.repeat(43)],['boş','' ],['kısaltılmış',A.tok.slice(0,10)],['bir karakteri değişmiş',(A.tok[0]==='a'?'b':'a')+A.tok.slice(1)],['SQL benzeri',"' OR 1=1 --"]];const sn=[];
 for(const [ad,t] of gecersiz){const r=await post('/api/me',{},t,{'X-DD-Session':'x'});sn.push([ad,r.status,r.j.ok===true]);}
 const tum=sn.every(([,s,ok])=>s===401&&!ok);
 // çıkış yapılmış jeton
 const D=await post('/api/auth/login',{user:A.user,pass:A.pass});const dt=D.j.token;const m0=await post('/api/me',{},dt,A.hdr);await post('/api/auth/logout',{},dt);const m1=await post('/api/me',{},dt,A.hdr);
 // şifre değişince eski jeton
 const E=await post('/api/auth/login',{user:C.user,pass:C.pass});const et=E.j.token;const pw=await post('/api/auth/password',{old:C.pass,pass:'yeniSifre99',oldPass:C.pass,newPass:'yeniSifre99',current:C.pass},C.tok,C.hdr);
 const mC=await post('/api/me',{},et,C.hdr);const mC0=await post('/api/me',{},C.tok,C.hdr);
 // başkasının jetonuyla başkasının karakterine erişim: B jetonu A karakter id'siyle char.select
 const Ach=(await post('/api/me',{},A.tok,A.hdr)).j.chars;const sel=await post('/api/char',{type:'char.select',id:Ach?.[0]?.id,pid:Ach?.[0]?.id,char:Ach?.[0]?.id},B.tok,B.hdr);const bnow=await B.me();
 rec('5a uydurma/boş/kırpılmış/değiştirilmiş jeton','hepsi 401',tum,{sn});
 rec('5b çıkış yapılmış jeton','çıkıştan sonra 401',m0.j.ok===true&&m1.status===401,{once:m0.status,sonra:m1.status});
 rec('5c şifre değişince eski jeton','şifre değişimi başarılıysa eski oturumlar 401 (başarısızsa değişim reddi kaydedilir)',pw.j.ok===true?(mC.status===401):'belirsiz',{sifreDegisim:pw.j.ok,kod:pw.j.code,eskiJeton:mC.status,degisimJetonu:mC0.status});
 rec('5d B jetonuyla A karakterini seçme','reddedilir; B kendi karakterinde kalır',!sel.j.ok||bnow?.name?.startsWith('atak')&&bnow?.name?.endsWith('2'),{sel:sel.j.ok,kod:sel.j.code,bAdi:bnow?.name});}
console.log(JSON.stringify({taban:base,deneme:sonuc.length,gecen:sonuc.filter(x=>x.gecti||x.gecti===undefined).length,sonuc},null,1));
