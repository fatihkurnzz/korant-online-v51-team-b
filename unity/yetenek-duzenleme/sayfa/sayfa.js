const $=s=>document.querySelector(s),K=o=>JSON.parse(JSON.stringify(o));
const es=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const OZGUN=Object.fromEntries(VERI.beceri.map(s=>[s.id,s]));
const TUR={active:'Aktif',passive:'Pasif',basic:'Temel vuruş'};
const ANIM={melee:'Yakın vuruş',whirl:'Dönerek vuruş',stomp:'Yere vuruş',arrow:'Ok',arrowBig:'Ağır ok',bolt:'Büyü atışı',meteor:'Gökten yağma',buff:'Güçlenme ışığı',heal:'Şifa ışığı'};
const ETKI={dmg:'Hasar',st:'Durum etkisi',heal:'Şifa',shield:'Kalkan',cleanse:'Zararlı etkileri temizle',strip:'Güçlendirme sök',purge:'Belirli etkiyi sil',mpBurn:'Mana sil',guard:'Himaye',revive:'Dirilt'};
const KIMEAD={t:'Hedefe',self:'Kendine',allies:'Bütün partiye',foes:'Bütün düşmanlara'};
// [anahtar, etiket, biçim, adım]; biçim: s sayı, y yüzde
const ALAN={dmg:[['m','Hasar çarpanı','s',.1],['sc','Vuruş türü','sc'],['hits','Vuruş sayısı','s',1],['el','Element','el'],['pierce','Savunma delme %','y',5],['crit','Ek kritik şansı %','y',5],['steal','Can çalma %','y',5],['exec.below','Canı şu % altındaysa','y',5],['exec.bonus','… ek hasar %','y',5]],
st:[['s','Durum','st'],['to','Kime','to'],['t','Süre (tur)','s',1],['c','Tutma şansı %','y',5],['p','Değer','p'],['pvpc','PvP şansı %','y',5]],
heal:[['to','Kime','to'],['flat','Düz can','s',10],['pct','Azami canın %’si','y',1],['m','Büyü gücü çarpanı','s',.1]],
shield:[['to','Kime','to'],['t','Süre (tur)','s',1],['pctSelf','Azami canın %’si','y',5],['m','Büyü gücü çarpanı','s',.1]],
cleanse:[['to','Kime','to']],strip:[['n','Kaç güçlendirme','s',1]],purge:[['s','Silinecek etkiler','cok']],mpBurn:[['n','Mana miktarı','s',10]],
guard:[['to','Kime','to'],['t','Süre (tur)','s',1],['share','Üstlenilen hasar %','y',5]],revive:[['pct','Canı % kaçla dönsün','y',5],['mp','Manası % kaçla dönsün (0 = değişmez)','y',5]]};
const YENI={dmg:{k:'dmg',m:1},st:{k:'st',s:'bleed',t:2,c:1,to:'t'},heal:{k:'heal',m:0,to:'t',flat:100},shield:{k:'shield',t:2,to:'self',pctSelf:.2},cleanse:{k:'cleanse',to:'t'},strip:{k:'strip',n:1,to:'t'},purge:{k:'purge',s:['atkUp'],to:'t'},mpBurn:{k:'mpBurn',n:100,to:'t'},guard:{k:'guard',t:2,share:.3,to:'t'},revive:{k:'revive',pct:.6,mp:.6}};
const PV={apUp:['Saldırı artışı %','y',5,.2],strUp:['Güç (STR)','s',5,15],armorUp:['Savunma (düz sayı)','s',10,100],regen:['Her tur can','s',10,100],defUp:['Savunma % (boş = 40)','y',5],resUp:['Azaltma %','y',5,.2],fireRes:['Ateş direnci','s',5,20],boltRes:['Yıldırım direnci','s',5,20],mpDown:['Büyü Gücü (MP) kaybı','s',5,30],weakP:['Azaltma %','y',5,.2],hpDown:['Azami can kaybı %','y',5,.2],hpUp:['Azami can (düz sayı)','s',50,250]};
// Durum listesinde adın yanında yazan kısa anlam.
const NE={armorUp:'savunma ekler (sayı)',defUp:'savunma artar (%)',hpUp:'azami can artar',apUp:'saldırı artar (%), büyüye işlemez',strUp:'STR artar',atkUp:'saldırı ve büyü +%30',critUp:'kritik şansı +%25',regen:'her tur can yeniler',resUp:'ateş ve yıldırım direnci',ward:'bir zararlı etkiyi savuşturur',taunt:'düşmanı kendine çeker',spdUp:'hız (şu an etkisiz)',defDown:'savunma −%30',atkDown:'saldırı ve büyü −%30',invis:'düşman onu göremez, seçemez; saldırınca biter',see:'görünmez düşmanı görür',blind:'sıradaki yeteneği rastgele birine gider (süre = kaç yetenek)',fireRes:'ateş hasarı azalır (20 = %7)',boltRes:'yıldırım hasarı ve kilitlenme şansı azalır (20 = %7)',mpDown:'Büyü Gücü (Magic Power) düşer (sayı)',weakP:'fiziksel saldırı azalır (%)',hpDown:'azami can azalır (%)',bleed:'her tur kanama hasarı',burn:'her tur ateş hasarı',poison:'her tur zehir hasarı',stun:'sırasını kaybeder',freeze:'sırasını kaybeder',mark:'aldığı hasar +%20',rot:'aldığı şifa yarıya iner',provoked:'yalnız kışkırtana saldırır',spdDown:'hız (şu an etkisiz)'};
let D={},notlar={},cls='warrior',agac={},acik=null,duzen=false,db=null,yerel=false,gecmis=[],aramaT='';
try{const u=JSON.parse(sessionStorage.kg||'{}');if(VERI.sinif[u.cls])cls=u.cls;agac=u.agac||{}}catch{}
const al=id=>D[id]?.s||OZGUN[id];
const tum=()=>[...Object.keys(OZGUN),...Object.keys(D).filter(i=>!OZGUN[i]&&D[i].s)].map(al);
const sirala=l=>l.sort((a,b)=>(a.req??a.lvl??0)-(b.req??b.lvl??0)||a.n-b.n);
const agacta=t=>sirala(tum().filter(s=>s.tree===t));
const temiz=s=>{const o=K(s);delete o.n;if(o.type=='passive'){delete o.fx;delete o.target;delete o.anim}else delete o.mods;return JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]))};
const degisti=id=>{const d=D[id];return!!d&&(!OZGUN[id]||d.sil||!!d.not||temiz(d.s)!=temiz(OZGUN[id])||d.s.n!==OZGUN[id].n)};
const ikon=(s,ek='')=>`<span class="ik ${s.type=='passive'?'pasif':''} ${ek}" style="background-image:url(${s.cls}.jpg);background-position:${(s.ik%8)/7*100}% ${Math.floor(s.ik/8)/5*100}%"></span>`;
const kisa=s=>{if(s.type=='passive')return'Pasif';const h=(s.fx||[]).find(f=>f.k=='dmg'),p=[];if(h)p.push(virgul('×'+(h.m*(h.hits||1)).toFixed(2).replace(/\.?0+$/,'')));if(s.cd)p.push(s.cd+' tur');if(s.mpPct)p.push(yz(s.mpPct)+' mana');else if(mana(s))p.push(mana(s)+' mana');return p.join(' · ')||'Bedelsiz'};
/* ---- kayıt ---- */
const bekleyen=new Set,yazan=new Set;let zaman={},hata=false;
function durum(){const e=$('#durum');e.classList.toggle('kotu',hata);e.textContent=hata||(!duzen?'Kayıt alanına bağlanıyor…':yerel?'Kayıt alanı bu görünümde yok. Çıkmadan Değişiklikler’den kopyala.':bekleyen.size||yazan.size?'Kaydediliyor…':'Her değişiklik kendiliğinden kaydedilir.')}
function kaydet(yol,bekle=500){if(yerel){return}bekleyen.add(yol);durum();clearTimeout(zaman[yol]);zaman[yol]=setTimeout(()=>yaz(yol),bekle)}
async function yaz(yol){if(yazan.has(yol)){return}if(!bekleyen.has(yol))return;bekleyen.delete(yol);yazan.add(yol);const[k,id]=yol.split('/');const v=k=='notlar'?(notlar[id]?{metin:notlar[id]}:null):D[id];
 let oldu=false;try{const r=db.doc(yol);v?await r.set(K(v)):await r.delete();oldu=true;hata=false}catch(e){hata='Kaydedilemedi, yeniden deneniyor. Sayfayı kapatma.';bekleyen.add(yol)}
 yazan.delete(yol);if(bekleyen.has(yol)){clearTimeout(zaman[yol]);zaman[yol]=setTimeout(()=>yaz(yol),oldu?100:4000)}durum()}
const mesgul=y=>bekleyen.has(y)||yazan.has(y);
addEventListener('beforeunload',e=>{if(bekleyen.size||yazan.size)e.preventDefault()});
addEventListener('pagehide',()=>bekleyen.forEach(yaz));
async function baglan(){const t=setTimeout(()=>{if(!duzen){hata='Kayıt alanına ulaşılamıyor. Bağlantı gelince düzenleme açılır.';durum()}},10000);
 try{db=await window.claude?.use?.('db')}catch{db=null}
 if(!db){clearTimeout(t);yerel=true;duzen=true;hata=false;durum();ciz();panelCiz();return}
 const say=new Set;const hazir=(k,s)=>{if(s.metadata.fromCache)return;say.add(k);if(say.size==2&&!duzen){duzen=true;hata=false;clearTimeout(t);durum();ciz();panelCiz()}};
 const bitti=()=>{clearTimeout(t);duzen=false;hata='Kayıt bağlantısı kesildi. Sayfayı yeniden aç.';durum();panelCiz()};
 db.collection('beceriler').onSnapshot(s=>{let f=false;const g=new Set;s.docs.forEach(d=>{g.add(d.id);if(mesgul('beceriler/'+d.id))return;const v=d.data();if(!v?.s&&!OZGUN[d.id])return;if(JSON.stringify(D[d.id])!=JSON.stringify(v)){D[d.id]=K(v);f=true;if(d.id==acik)f='p'}});
  if(!s.metadata.fromCache)Object.keys(D).forEach(i=>{if(!g.has(i)&&!mesgul('beceriler/'+i)){delete D[i];f=f||true}});
  hazir('b',s);if(f){ciz();if(f=='p'&&!$('#panel').contains(document.activeElement))panelCiz()}},bitti);
 db.collection('notlar').onSnapshot(s=>{s.docs.forEach(d=>{if(!mesgul('notlar/'+d.id))notlar[d.id]=String(d.data().metin||'')});hazir('n',s);const e=$('#snot');if(e&&e!==document.activeElement)e.value=notlar[cls]||''},bitti)}
/* ---- değiştirme ---- */
function hatirla(ids,etiket){const s=gecmis.at(-1),a=ids.join()+etiket;if(etiket&&s&&s.a==a&&Date.now()-s.z<1500){s.z=Date.now();return}gecmis.push({a,z:Date.now(),e:ids.map(i=>[i,D[i]?K(D[i]):null])});if(gecmis.length>200)gecmis.shift();$('#geri').disabled=false}
function koy(id,v){D[id]=v;if(!degisti(id))delete D[id];kaydet('beceriler/'+id)}
function degis(id,fn,etiket=''){if(!duzen)return;hatirla([id],etiket);const v=D[id]?K(D[id]):{s:K(OZGUN[id])};fn(v);koy(id,v);ciz()}
function geriAl(){const g=gecmis.pop();if(!g)return;g.e.forEach(([i,v])=>{if(v)D[i]=v;else delete D[i];kaydet('beceriler/'+i,0)});$('#geri').disabled=!gecmis.length;if(acik&&!al(acik))kapat();ciz();panelCiz();bildir('Geri alındı')}
let bz;function bildir(t){const b=$('#bildir');b.textContent=t;b.hidden=false;clearTimeout(bz);bz=setTimeout(()=>b.hidden=true,2600)}
/* ---- ağaç çizimi ---- */
const satirHtml=(s,ek='')=>`<button class="satir ${degisti(s.id)?'degis':''} ${D[s.id]?.sil?'silik':''}" data-ac="${es(s.id)}">${ikon(s)}<span><b>${es(s.ad)}</b><small>${ek}${kisa(s)}</small></span></button>`;
function agacHtml(t){const l=agacta(t),A=VERI.agac[t],H=134,r=[];for(let i=0,b=1;i<l.length;b=3-b){r.push(l.slice(i,i+b));i+=b}
 const x=(n,i)=>n==1?50:i?75:25;let yol='';r.slice(1).forEach((q,i)=>r[i].forEach((_,a)=>q.forEach((_,b)=>{const y=i*H+30,z=(i+1)*H+30,x1=x(r[i].length,a),x2=x(q.length,b);yol+=`M${x1} ${y}C${x1} ${y+H/2} ${x2} ${y+H/2} ${x2} ${z}`})));
 const h=Math.max(1,r.length)*H;
 return`<section class="agac ${agac[cls]==t?'secili':''}"><div class="agac-bas"><h3>${es(A.ad)}</h3><p>${es(A.soz)}</p><p>${A.yol?es(A.yol)+' yolunu seçen açar':'Ortak ağaç, herkes açar'}</p></div>
 <div class="dallar" style="height:${h}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${yol}"/></svg>${r.map((q,i)=>q.map((s,j)=>`<button class="dugum ${degisti(s.id)?'degis':''} ${D[s.id]?.sil?'silik':''}" style="left:${x(q.length,j)}%;top:${i*H}px" data-ac="${es(s.id)}" aria-pressed="${acik==s.id}" aria-label="${es(s.ad)}, ${s.req} puan">${ikon(s)}<span class="rq">${es(s.req)}</span><b>${es(s.ad)}</b><small>${kisa(s)}</small></button>`).join('')).join('')}</div>
 <button class="dg" data-yeni="${t}" ${duzen?'':'disabled'}>Yeni yetenek ekle</button></section>`}
const sinifSay=c=>Object.keys(D).filter(i=>degisti(i)&&al(i).cls==c).length;
function ciz(){const S=VERI.sinif[cls];agac[cls]=S.agac.includes(agac[cls])?agac[cls]:S.agac[0];
 try{sessionStorage.kg=JSON.stringify({cls,agac})}catch{}
 $('#siniflar').innerHTML=Object.entries(VERI.sinif).map(([k,v])=>{const n=sinifSay(k);return`<button data-sinif="${k}" aria-current="${k==cls}">${es(v.ad)}${n?`<span class="rz">${n}</span>`:''}</button>`}).join('');
 $('#sayi').textContent=Object.keys(D).filter(degisti).length;
 const ara=aramaT.toLocaleLowerCase('tr').trim();$('#sonuc').hidden=!ara;$('#govde').hidden=!!ara;
 if(ara){const l=tum().filter(s=>(s.ad+' '+acikla(s)).toLocaleLowerCase('tr').includes(ara));$('#sonuc').innerHTML=l.length?`<p class="soluk" style="margin:14px 0">${l.length} yetenek</p><div class="ilk">${l.map(s=>satirHtml(s,es(VERI.sinif[s.cls].ad)+' · ')).join('')}</div>`:'<p class="soluk" style="margin:14px 0">Bu adda ya da etkide yetenek yok.</p>'}
 if(!$('#snot')||$('#govde').dataset.c!=cls){$('#govde').dataset.c=cls;$('#govde').innerHTML=`<div id="g1"></div><div class="not"><label for="snot">${es(S.ad)} için genel notun</label><textarea id="snot" placeholder="Örnek: Siper ağacında pasifler azalsın">${es(notlar[cls]||'')}</textarea></div>`}
 $('#snot').disabled=!duzen;
 $('#g1').innerHTML=`<div class="bas"><h2>${es(S.ad)}</h2><p>${es(S.rol)}</p></div><h3>Başlangıç yetenekleri</h3><p class="soluk">Ağaç puanı istemez, seviyeyle açılır.</p><div class="ilk">${sirala(tum().filter(s=>s.cls==cls&&!s.tree)).map(s=>satirHtml(s,s.lvl?`Sv ${s.lvl} · `:'')).join('')}</div>
 <div class="bas"><h3>Ağaçlar</h3><p>Simgedeki sayı, o ağaca kaç puan verilince açıldığıdır. Bir ağaca en çok ${VERI.genel.azami} puan verilir.</p></div>
 <div class="sekme">${S.agac.map(t=>`<button class="dg" data-agac="${t}" aria-current="${agac[cls]==t}">${es(VERI.agac[t].ad)}</button>`).join('')}</div><div class="agaclar">${S.agac.map(agacHtml).join('')}</div>`}
/* ---- panel ---- */
const yolOku=(o,y)=>y.split('.').reduce((a,k)=>a?.[k],o);
function yolYaz(o,y,v){const p=y.split('.'),s=p.pop();for(const k of p)o=o[k]??={};if(v===undefined)delete o[s];else o[s]=v}
const bic=(v,b)=>v==null?'':String(+(b=='y'?v*100:v).toFixed(4)).replace('.',',');
const say=(y,et,v,b,ad,yer='')=>`<div class="alan"><span>${et}</span><div class="sy"><button type="button" data-ad="-1" aria-label="${es(et)} azalt">−</button><input inputmode="decimal" data-y="${y}" data-b="${b}" data-adim="${ad}" value="${bic(v,b)}" placeholder="${es(yer)}" aria-label="${es(et)}"><button type="button" data-ad="1" aria-label="${es(et)} artır">+</button></div></div>`;
const sec=(y,et,v,o)=>`<label class="alan"><span>${et}</span><select data-y="${y}">${Object.entries(o).map(([k,a])=>`<option value="${es(k)}" ${k==(v??'')?'selected':''}>${es(a)}</option>`).join('')}</select></label>`;
const kutuc=(y,et,v)=>`<label class="sec"><input type="checkbox" data-y="${y}" ${v?'checked':''}>${et}</label>`;
function etkiHtml(f,i){const y=`fx.${i}.`;let h='',alt='';for(const[k,et,b,ad]of ALAN[f.k]||[]){const v=yolOku(f,k);
 if(b=='el')h+=sec(y+k,et,v,{'':'Yok',fire:'Ateş',ice:'Buz',bolt:'Yıldırım'});else if(b=='sc')h+=sec(y+k,et,v,{'':'Yeteneğin kendi türü',atk:'Fiziksel',mag:'Büyü'});else if(b=='to')h+=sec(y+k,et,v,KIMEAD);
 else if(b=='st'){h+=`<label class="alan" style="grid-column:1/-1"><span>${et}</span><select data-y="${y+k}">${[[true,'Güçlendirmeler'],[false,'Zayıflatmalar']].map(([iyi,b])=>`<optgroup label="${b}">${Object.keys(NE).filter(d=>VERI.durum[d]&&VERI.durum[d][2]==iyi).map(d=>`<option value="${d}" ${d==v?'selected':''}>${es(VERI.durum[d][0])}: ${NE[d]}</option>`).join('')}</optgroup>`).join('')}</select></label>`;alt=`<p class="soluk">${es(VERI.durum[v]?.[1])}</p>`}
 else if(b=='p'){const p=PV[f.s];if(!p)continue;if(f.s=='hpUp')h+=sec('#hpUp.'+i,'Artış türü',v<1?'y':'s',{s:'Düz can',y:'Yüzde'})+(v<1?say(y+'p','Azami can %',v,'y',5):say(y+'p',p[0],v,'s',50));else h+=say(y+'p',p[0],v,p[1],p[2])}
 else if(b=='cok')h+=`<div style="grid-column:1/-1">${Object.entries(VERI.durum).filter(([,a])=>a[2]).map(([d,a])=>`<label class="sec"><input type="checkbox" data-cok="${i}" value="${d}" ${v.includes(d)?'checked':''}>${es(a[0])}</label>`).join('')}</div>`;
 else h+=say(y+k,et,v,b,ad)}
 return`<div class="etki"><div class="etki-bas"><select data-tur="${i}" aria-label="Etki türü">${Object.entries(ETKI).map(([k,a])=>`<option value="${k}" ${k==f.k?'selected':''}>${a}</option>`).join('')}</select><button class="dg sil" data-esil="${i}">Kaldır</button></div><div class="iki">${h}</div>${alt}</div>`}
function ozet(){const s=al(acik),o=OZGUN[acik];const e=$('#ozet');if(!e||!s)return;const u=[];if(s.tree&&s.req>VERI.genel.azami)u.push(`Bir ağaca en çok ${VERI.genel.azami} puan verilebildiği için bu yetenek hiç açılmaz.`);if(s.type!='passive'&&!s.fx?.length)u.push('Hiç etkisi yok.');if(s.type=='passive'&&!Object.keys(s.mods||{}).length)u.push('Hiç bonusu yok.');
 const a=s.type=='passive'&&!Object.keys(s.mods||{}).length||s.type!='passive'&&!s.fx?.length?'':es(acikla(s)),b=s.mpPct?0:mana(s);
 e.innerHTML=`<p>${a}</p>${b?`<p class="soluk">Mana: 1. seviyede ${b}, 65. seviyede ${manaSv(s,65)}</p>`:''}${u.map(x=>`<p class="uyari">${x}</p>`).join('')}${o&&acikla(o)!=acikla(s)?`<del>${es(acikla(o))}</del>`:''}`;
 $('#p-ad').textContent=s.ad||'Adsız';$('#p-geri').hidden=!o||!degisti(acik);$('#p-durum').textContent=D[acik]?.sil?'Silinecek':!o?'Yeni yetenek':degisti(acik)?'Değiştirildi':'Oyundaki hâli'}
function panelCiz(){const P=$('#panel'),s=acik&&al(acik);document.body.classList.toggle('acik',!!s);if(!s){P.hidden=true;return}
 const kay=P.querySelector('.p-ic')?.scrollTop||0,ayni=P.dataset.id==acik,ikAcik=P.querySelector('#iks')?.open&&ayni;P.dataset.id=acik;P.hidden=false;const S=VERI.sinif[s.cls],pas=s.type=='passive';
 const tur=s.type=='basic'?'':sec('type','Tür',s.type,{active:'Aktif',passive:'Pasif'});
 P.innerHTML=`<div class="p-bas">${ikon(s)}<div><h2 id="p-ad"></h2><span class="soluk" id="p-durum"></span></div><button class="dg" id="kapa">Kapat</button></div><div class="p-ic"><div class="ozet" id="ozet"></div><fieldset style="border:0;padding:0;margin:0;min-width:0" ${duzen?'':'disabled'}>
 <label class="alan"><span>Ad</span><input data-y="ad" value="${es(s.ad)}"></label>
 <div class="iki">${s.tree?sec('tree','Ağaç',s.tree,Object.fromEntries(S.agac.map(t=>[t,VERI.agac[t].ad])))+say('req','Gereken ağaç puanı',s.req,'s',1):s.lvl?say('lvl','Açılma seviyesi',s.lvl,'s',1):''}${tur}${pas?'':say('cd','Bekleme (tur)',s.cd,'s',1)+(s.type=='basic'?'':say('mp','Mana (boş = kendi hesabı)',s.mp,'s',1,otoMana(s))+say('mpPct','Mana: azami mananın %’si (boş = kullanma)',s.mpPct,'y',5))+sec('target','Hedef',s.target,HEDEF)+sec('sc','Gücünü nereden alır',s.sc,{atk:'Saldırı',mag:'Büyü gücü'})+(s.target=='enemies'?say('share','Düşmanların % kaçı','share'in s?s.share:null,'y',10,100):'')+(s.target=='random'?say('pick','Kaç düşman',s.pick,'s',1):'')+sec('anim','Hareket',s.anim,ANIM)}</div>
 ${s.tree?'<div class="alt" style="margin:0 0 8px"><button class="dg" data-kay="-1">Öne al</button><button class="dg" data-kay="1">Geriye al</button></div>':''}
 ${pas?`<h3>Bonuslar</h3>${Object.entries(s.mods||{}).map(([k,v])=>`<div class="etki"><div class="etki-bas"><select data-mod="${k}" aria-label="Bonus türü">${Object.entries(MOD).map(([m,a])=>`<option value="${m}" ${m==k?'selected':(s.mods[m]!=null?'disabled':'')}>${a[0]}</option>`).join('')}</select><button class="dg sil" data-msil="${k}">Kaldır</button></div>${say('mods.'+k,MOD[k]?.[0]||k,v,k=='spd'?'s':'y',k=='spd'?1:1)}</div>`).join('')}<button class="dg" id="mekle">Bonus ekle</button>${kutuc('grp','Üst üste binmesin, yalnız en güçlüsü işlesin',s.grp)}`
 :`<h3>Etkiler</h3>${(s.fx||[]).map(etkiHtml).join('')}<select id="eekle" aria-label="Etki ekle"><option value="">Etki ekle…</option>${Object.entries(ETKI).map(([k,a])=>`<option value="${k}">${a}</option>`).join('')}</select>${kutuc('pve','Yalnız yaratıklara işlesin (PvP’de çalışmasın)',s.pve)}`}
 <details id="iks" ${ikAcik?'open':''}><summary>Simgeyi değiştir</summary><div class="ikler">${Array.from({length:S.ikon},(_,i)=>`<button data-ik="${i}" aria-pressed="${s.ik==i}" aria-label="Simge ${i+1}">${ikon({...s,ik:i})}</button>`).join('')}</div></details>
 <label class="alan" style="margin-top:10px"><span>Bu yetenek için notun</span><textarea data-not placeholder="Burada seçenek bulamadığın her şeyi yaz">${es(D[acik]?.not)}</textarea></label>
 <div class="alt"><button class="dg" id="p-geri">Oyundaki hâline döndür</button>${s.type=='basic'?'':`<button class="dg sil" id="p-sil">${D[acik]?.sil?'Silmekten vazgeç':'Yeteneği sil'}</button>`}</div></fieldset></div>`;
 if(ayni)P.querySelector('.p-ic').scrollTop=kay;ozet()}
function ac(id){acik=id;const s=al(id);if(aramaT||s.cls!=cls){cls=s.cls;aramaT='';$('#ara').value=''}if(s.tree)agac[cls]=s.tree;ciz();panelCiz();if(innerWidth<=860)$('.dugum[aria-pressed=true]')?.scrollIntoView({block:'start'})}
function kapat(){acik=null;panelCiz();ciz()}
const sayiOku=(e)=>{const t=e.value.trim().replace(',','.');if(!t)return undefined;const n=Number(t);if(!Number.isFinite(n))return null;return e.dataset.b=='y'?+(n/100).toFixed(6):n};
const ZORUNLU=/^(req|lvl|cd|pick)$|\.(m|t|c|n|share|pct)$|^mods\./;
function sayiYaz(e){const v=sayiOku(e),y=e.dataset.y;const tam=/^(req|lvl|cd|mp|pick)$|\.(t|n|hits)$/.test(y);
 const kotu=v===null||(v===undefined&&ZORUNLU.test(y)&&!/heal|shield/.test(al(acik).fx?.[y.split('.')[1]]?.k||''))||(v<0&&!y.startsWith('mods.'))||(tam&&v!==undefined&&!Number.isInteger(v));
 e.style.borderColor=kotu?'var(--kotu)':'';e.setAttribute('aria-invalid',!!kotu);if(kotu)return;
 degis(acik,d=>{yolYaz(d.s,y,v);const m=y.match(/^fx\.(\d+)\.exec/);if(m){const f=d.s.fx[m[1]];if(f.exec.below==null&&f.exec.bonus==null)delete f.exec;else{f.exec.below??=.3;f.exec.bonus??=.3}}const f=y.match(/^fx\.(\d+)\.m$/);if(f&&v===undefined)d.s.fx[f[1]].m=0},y);ozet()}
/* ---- olaylar ---- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ac)return ac(d.ac);if(d.sinif){cls=d.sinif;aramaT='';$('#ara').value='';if(acik&&al(acik).cls!=cls)acik=null;ciz();panelCiz();return}
 if(d.agac){agac[cls]=d.agac;return ciz()}
 if(b.id=='kapa')return kapat();if(b.id=='geri')return geriAl();if(b.id=='liste')return listeAc();if(b.id=='k-kapa')return $('#kutu').close();if(b.id=='k-kopya')return kopyala();
 if(d.git){$('#kutu').close();return ac(d.git)}
 if(!duzen)return;
 if(d.yeni){const l=agacta(d.yeni),id='yeni_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),mag=['mage','priest'].includes(cls);hatirla([id],'ek');koy(id,{s:{id,cls,tree:d.yeni,type:'active',req:Math.min(60,(l.at(-1)?.req??-5)+5),target:'enemy',cd:3,sc:mag?'mag':'atk',anim:mag?'bolt':'melee',fx:[{k:'dmg',m:1}],ad:'Yeni Yetenek',ik:l.at(-1)?.ik??0,n:Date.now()}});return ac(id)}
 if(d.ad){const i=b.parentNode.querySelector('input');let v=Number((i.value||i.placeholder||'0').replace(',','.'));if(!Number.isFinite(v))v=0;v=+(v+d.ad*i.dataset.adim).toFixed(4);if(v<0&&!i.dataset.y.startsWith('mods.'))v=0;i.value=String(v).replace('.',',');return sayiYaz(i)}
 if(d.kay)return kaydir(+d.kay);
 if(d.esil)degis(acik,x=>x.s.fx.splice(d.esil,1));else if(d.msil)degis(acik,x=>delete x.s.mods[d.msil]);
 else if(b.id=='mekle')degis(acik,x=>{x.s.mods??={};const k=Object.keys(MOD).find(k=>x.s.mods[k]==null);if(k)x.s.mods[k]=k=='spd'?5:.05});
 else if(d.ik)degis(acik,x=>x.s.ik=+d.ik);
 else if(b.id=='p-geri'){hatirla([acik],'öz');delete D[acik];kaydet('beceriler/'+acik,0);ciz();bildir('Oyundaki hâline döndü')}
 else if(b.id=='p-sil'){if(!OZGUN[acik]){hatirla([acik],'sil');delete D[acik];kaydet('beceriler/'+acik,0);kapat();return bildir('Yeni yetenek silindi. Geri al ile dönebilir.')}degis(acik,x=>{if(x.sil)delete x.sil;else x.sil=true});bildir(D[acik]?.sil?'Silinecek diye işaretlendi':'Silmekten vazgeçildi')}
 else return;panelCiz()});
function kaydir(y){const s=al(acik),l=agacta(s.tree),i=l.findIndex(q=>q.id==acik),o=l[i+y];if(!o)return bildir(y<0?'Zaten en başta':'Zaten en sonda');hatirla([acik,o.id],'kay'+Date.now());
 for(const[a,b]of[[s,o],[o,s]]){const v=D[a.id]?K(D[a.id]):{s:K(OZGUN[a.id])};v.s.req=b.req;v.s.n=b.n;koy(a.id,v)}ciz();panelCiz();bildir(`${o.ad} ile yer değiştirdi`)}
document.addEventListener('input',e=>{const t=e.target;if(t.id=='ara'){aramaT=t.value;return ciz()}if(!duzen)return;
 if(t.id=='snot'){notlar[cls]=t.value;return kaydet('notlar/'+cls)}
 if(!acik)return;if('not'in t.dataset){degis(acik,d=>{if(t.value)d.not=t.value;else delete d.not},'not');return ozet()}
 if(t.dataset.adim)return sayiYaz(t);if(t.dataset.y=='ad'){degis(acik,d=>d.s.ad=t.value,'ad');ozet()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!duzen||!acik||!$('#panel').contains(t)||d.adim||'not'in d||d.y=='ad')return;const v=t.value;
 if(t.id=='eekle'){if(!v)return;degis(acik,x=>(x.s.fx??=[]).push(K(YENI[v])))}
 else if(d.tur)degis(acik,x=>x.s.fx[d.tur]=K(YENI[v]));
 else if(d.mod)degis(acik,x=>{x.s.mods=Object.fromEntries(Object.entries(x.s.mods).map(([k,a])=>k==d.mod?[v,v=='spd'?5:k=='spd'?.05:a]:[k,a]))});
 else if(d.cok)degis(acik,x=>{const f=x.s.fx[d.cok];f.s=t.checked?[...f.s,v]:f.s.filter(q=>q!=v)});
 else if(d.y?.startsWith('#hpUp'))degis(acik,x=>x.s.fx[d.y.split('.')[1]].p=v=='y'?.2:250);
 else if(d.y)degis(acik,x=>{const s=x.s;if(t.type=='checkbox'){yolYaz(s,d.y,t.checked?(d.y=='grp'?(OZGUN[acik]?.grp||(s.tree||s.cls)+'Def'):true):undefined);return}
  yolYaz(s,d.y,v===''?undefined:v);
  if(d.y=='type'){if(v=='passive'){s.mods??={hpPct:.05};s.cd=0}else{s.fx??=[{k:'dmg',m:1}];if(!s.fx.length)s.fx=[{k:'dmg',m:1}];s.target??='enemy';s.anim??='melee';s.cd=s.cd||3}}
  if(d.y=='target'){if(v!='enemies')delete s.share;if(v!='random')delete s.pick;else s.pick??=2}
  const m=d.y.match(/^fx\.(\d+)\.s$/);if(m){const f=s.fx[m[1]];delete f.p;const p=PV[v];if(p?.[3]!=null)f.p=p[3];if(v=='blind')f.t=1;f.to=VERI.durum[v][2]?(f.to=='t'&&['enemy','enemies','random'].includes(s.target)?'self':f.to):(f.to=='self'||f.to=='allies'?'t':f.to)}});
 else return;panelCiz()});
/* ---- değişiklik listesi ---- */
function farklar(id){const d=D[id],o=OZGUN[id],s=d.s,l=[];if(d.sil)l.push('Silinecek');if(!o)l.push('Yeni: '+acikla(s));else if(!d.sil){const f=(a,x,y)=>{if(JSON.stringify(x)!=JSON.stringify(y))l.push(`${a}: ${x??'yok'} → ${y??'yok'}`)};
 f('Ad',o.ad,s.ad);f('Ağaç',VERI.agac[o.tree]?.ad,VERI.agac[s.tree]?.ad);f('Gereken puan',o.req,s.req);f('Açılma seviyesi',o.lvl,s.lvl);f('Tür',TUR[o.type],TUR[s.type]);f('Bekleme',o.cd,s.cd);f('Mana',o.mpPct?yz(o.mpPct):mana(o),s.mpPct?yz(s.mpPct):mana(s));f('Hareket',ANIM[o.anim],s.type=='passive'?undefined:ANIM[s.anim]);f('Simge',o.ik+1,s.ik+1);if(acikla(o)!=acikla(s)){l.push('Eski: '+acikla(o));l.push('Yeni: '+acikla(s))}if(!l.length&&!d.not)l.push('Sırası değişti')}
 if(d.not)l.push('Not: '+d.not);return l}
const degisenler=()=>Object.keys(D).filter(degisti).map(i=>[i,al(i)]);
function listeAc(){const h=Object.entries(VERI.sinif).map(([c,S])=>{const l=degisenler().filter(([,s])=>s.cls==c);if(!l.length&&!notlar[c])return'';return`<h3>${es(S.ad)}</h3>${notlar[c]?`<p class="soluk">Genel not: ${es(notlar[c])}</p>`:''}${l.map(([i,s])=>`<button class="satir" data-git="${es(i)}">${ikon(s)}<span><b>${es(s.ad)}</b><small>${farklar(i).map(es).join('<br>')}</small></span></button>`).join('')}`}).join('');
 $('#kutu').innerHTML=`<div class="k-bas"><h2>Değişiklikler</h2>${h?'<button class="dg" id="k-kopya">Kopyala</button>':''}<button class="dg" id="k-kapa">Kapat</button></div><div class="k-ic">${h||'<p style="padding:14px 0">Henüz bir şey değiştirmedin. Ağaçtaki bir yeteneğe dokunup başlayabilirsin.</p>'}</div>`;$('#kutu').showModal()}
async function kopyala(){const t=Object.entries(VERI.sinif).map(([c,S])=>{const l=degisenler().filter(([,s])=>s.cls==c);return l.length||notlar[c]?S.ad.toLocaleUpperCase('tr')+(notlar[c]?'\nGenel not: '+notlar[c]:'')+l.map(([i,s])=>`\n\n${s.ad} (${i})\n- ${farklar(i).join('\n- ')}`).join(''):''}).filter(Boolean).join('\n\n');
 const b=$('#k-kopya');try{await navigator.clipboard.writeText(t);b.textContent='Kopyalandı'}catch{const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.minHeight='200px';$('.k-ic').prepend(a);a.select();b.textContent='Seçili metni kopyala'}}
addEventListener('keydown',e=>{if(e.key=='Escape'&&acik&&!$('#kutu').open)kapat()});
ciz();durum();baglan();
