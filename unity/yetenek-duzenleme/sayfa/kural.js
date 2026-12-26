// Oyunun kendi açıklama ve mana kuralının karşılığı.
const EL={fire:'ateş',ice:'buz',bolt:'yıldırım'};
const KIME={t:'',self:' (kendine)',allies:' (partiye)',foes:' (düşmanlara)'};
const HEDEF={enemy:'Tek düşman',enemies:'Tüm düşmanlar',ally:'Tek müttefik',allies:'Tüm parti',self:'Kendisi',dead:'Ölü müttefik',random:'Rastgele düşmanlar'};
const yz=v=>'%'+Math.round(v*100);
const isr=v=>v>0?'+':'−';
const MOD={hpPct:['Can %',v=>`Can ${isr(v)}${yz(Math.abs(v))}`],atkPct:['Saldırı %',v=>`Saldırı ${isr(v)}${yz(Math.abs(v))}`],magPct:['Büyü gücü %',v=>`Büyü gücü +${yz(v)}`],
defPct:['Savunma %',v=>`Savunma ${isr(v)}${yz(Math.abs(v))}`],spd:['Hız (düz sayı)',v=>`Hız +${v}`],crit:['Kritik şansı %',v=>`Kritik şansı +${yz(v)}`],critDmg:['Kritik hasarı %',v=>`Kritik hasarı +${yz(v)}`],
dr:['Alınan hasarı azaltma %',v=>`Alınan hasar −${yz(v)}`],dodge:['Kaçınma şansı % (Dodge)',v=>`Fiziksel vuruşlardan ${yz(v)} kaçınma şansı`],healPct:['Verilen şifa %',v=>`Verilen şifa +${yz(v)}`],steal:['Vuruşta can çalma %',v=>`Her vuruşta ${yz(v)} can çalma`],
burnPct:['Yanık hasarı %',v=>`Yanık hasarı +${yz(v)}`],debuffAcc:['Zayıflatma şansı %',v=>`Zayıflatma şansı +${yz(v)}`],ccAcc:['Dondurma/sersemletme şansı %',v=>`Dondurma/sersemletme şansı +${yz(v)}`],
pen:['Savunma delme %',v=>`Savunma delme +${yz(v)}`],cutIgnore:['Silah savunması ve direnç delme %',v=>`Hedefin silah savunması ve element direnci ${yz(v)} az işler`],
dotPct:['Zehir ve kanama hasarı %',v=>`Zehir ve kanama hasarı +${yz(v)}`],shieldPct:['Verilen kalkan %',v=>`Verilen kalkan +${yz(v)}`],wcRes:['Silahlara karşı savunma %',v=>`Bütün silah türlerine karşı savunma +${yz(v)}`],
elRes:['Element dirençleri %',v=>`Bütün element dirençleri +${yz(v)}`],elPct:['Element hasarı %',v=>`Element hasarı +${yz(v)}`],tmKill:['Öldürünce sıra çubuğu %',v=>`Düşman öldürünce sıra çubuğu +${yz(v)}`],ccRes:['Sersemleme ve donmaya direnç %',v=>`Sersemleme ve donmaya ${yz(v)} direnç`]};
const dAd=s=>(VERI.durum[s]||[s])[0];
function ekDeger(f){if(f.s=='see')return' (görünmez düşmanları görür)';const p=f.p;if(p==null)return'';return{apUp:()=>` (fiziksel saldırı +${yz(p)})`,strUp:()=>` +${p} Güç`,fireRes:()=>` +${p} (ateş hasarı −%${String(Math.min(100,Math.round(p*35)/100)).replace('.',',')})`,boltRes:()=>` +${p} (yıldırım hasarı ve kilitlenme şansı −%${String(Math.min(100,Math.round(p*35)/100)).replace('.',',')})`,mpDown:()=>` −${p} Büyü Gücü`,hpUp:()=>` (azami can +${p>=1?p:yz(p)})`,hpDown:()=>` (azami can −${yz(p)}; bitince kaybedilen can geri gelmez)`,
armorUp:()=>` +${p} savunma (yalnız fiziksel hasara; birikmez; Kırık Zırh gelince silinir)`,defUp:()=>` +${yz(p)} (yalnız fiziksel hasara)`,resUp:()=>` (ateş/yıldırım hasarı −${yz(p)}, yıldırım kilidi −%25)`,
weakP:()=>` (fiziksel saldırı −${yz(p)})`,regen:()=>` (her tur +${p} can)`}[f.s]?.()??''}
function etkiMetni(f,guc){switch(f.k){
case'dmg':{let t=`${f.hits?f.hits+' kez ':''}${f.sc?(f.sc=='atk'?'fiziksel saldırı':'büyü gücü'):guc} × ${f.m} ${f.el?EL[f.el]+' ':''}hasar${f.el?'ı':''}`;if(f.crit)t+=`, +${yz(f.crit)} kritik şansı`;if(f.pierce)t+=`, savunmanın ${yz(f.pierce)} kadarını yok sayar`;
if(f.steal)t+=`, hasarın ${yz(f.steal)}'i kadar can çalar`;if(f.exec)t+=`, canı ${yz(f.exec.below)} altındaki hedefe +${yz(f.exec.bonus)} hasar`;return t}
case'purge':return f.s.map(dAd).join(' / ')+' etkilerini siler (geri gelmez)';
case'mpBurn':return`hedefin ${f.n} manasını siler`;
case'st':return`${f.c<1?yz(f.c)+' şansla ':''}${f.pvpc!==undefined?`(PvP'de ${yz(f.pvpc)}) `:''}${f.t} ${f.s=='blind'?'yetenek boyunca':'tur'} ${dAd(f.s)}${ekDeger(f)}${KIME[f.to]??''}${/^spd(Up|Down)$/.test(f.s)?' (hız askıda: şu an sırayı etkilemez)':''}${f.s=='provoked'||(f.s=='taunt'&&f.to=='self')?' (yalnız grup savaşında işe yarar; tek başına savaşta düşman zaten sana saldırır)':''}`;
case'heal':return[f.m?`büyü gücü × ${f.m}`:'',f.pct?`azami canın ${yz(f.pct)}'i`:'',f.flat?`${f.flat} can`:''].filter(Boolean).join(' + ')+' kadar şifa'+(KIME[f.to]??'');
case'shield':return`${f.t} tur ${f.m?`büyü gücü × ${f.m}`:`azami canının ${yz(f.pctSelf||0)}'i`} kadar kalkan${KIME[f.to]??''}`;
case'cleanse':return'zararlı etkileri temizler'+(KIME[f.to]??'');
case'revive':return f.mp?`${yz(f.pct)} can ve ${yz(f.mp)} mana ile diriltir (bekleme süreleri kaldığı yerden sürer, bir sonraki tur oynar)`:yz(f.pct)+' canla diriltir';
case'guard':return`${f.t} tur Himaye: hedefin aldığı hasarın ${yz(f.share)} kadarını üstlenir${KIME[f.to]??''}`;
case'strip':return`hedefin ${f.n} güçlendirmesini söker${KIME[f.to]??''}`}return''}
const virgul=t=>t.replace(/(\d)\.(\d)/g,'$1,$2');
function acikla(s){
if(s.type=='passive')return virgul(Object.entries(s.mods||{}).map(([k,v])=>MOD[k]?.[1](v)??k).join(', ')+(s.grp?' (üst üste binmez: aynı türden yalnız en güçlüsü işler)':'')+'.');
const t=virgul((s.fx||[]).map(f=>etkiMetni(f,s.sc=='mag'?'büyü gücü':'saldırı')).join('; '));
return`${s.share?`Düşmanların ${yz(s.share)}’ı (rastgele)`:s.pick?`Rastgele ${s.pick} düşman`:HEDEF[s.target]}${s.pve?' (yalnız yaratıklar)':''}: ${t}.${s.mpPct?` Bedeli azami mananın ${yz(s.mpPct)}'i.`:''}${s.cd?` Bekleme ${s.cd} tur.`:''}`}
const cokluMu=s=>['enemies','allies','random'].includes(s.target);
const otoMana=s=>s.type!='active'?0:Math.round((6+3*(s.cd||0))*(cokluMu(s)?1.3:1));
const mana=s=>s.type!='active'?0:s.mp??otoMana(s);
const manaSv=(s,sv)=>{const b=mana(s);return b>0?Math.max(1,Math.round(b*(1+.045*(sv-1)))):0};
