const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
http.createServer((q,r)=>{const f='site'+(q.url=='/'?'/index.html':q.url.split('?')[0]);try{const b=fs.readFileSync(f);r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('css')?'text/css':f.endsWith('js')?'text/javascript':'image/jpeg');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8931);
const sahte=()=>{const st=window.__st={},ls=[];const snap=(p)=>({docs:Object.keys(st).filter(k=>k.startsWith(p+'/')).map(k=>({id:k.split('/')[1],exists:true,data:()=>st[k],metadata:{fromCache:false}})),metadata:{fromCache:false}});
 window.claude={use:async()=>({collection:p=>({onSnapshot(f){ls.push([p,f]);setTimeout(()=>f(snap(p)),50)}}),doc:p=>({set:async v=>{await new Promise(r=>setTimeout(r,60));if(JSON.stringify(v).includes('undefined'))throw 1;st[p]=v;ls.forEach(([q,f])=>p.startsWith(q+'/')&&f(snap(q)))},delete:async()=>{delete st[p];ls.forEach(([q,f])=>p.startsWith(q+'/')&&f(snap(q)))}})})}};
(async()=>{const b=await chromium.launch();const ok=(a,x)=>console.log(x?'TAMAM':'HATA ',a);
for(const[ad,w,h]of[['tel',390,844],['pc',1440,900]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:ad=='tel'});const p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>console.log('JS HATA',e.message));await p.addInitScript(sahte);await p.goto('http://localhost:8931/');await p.waitForTimeout(400);
 const tas=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 await p.screenshot({path:`c_${ad}1.png`,fullPage:true});ok(ad+' taşma',await tas()<=0);
 await p.click('[data-ac=hucum3]');await p.waitForTimeout(100);await p.fill('[data-y="fx.0.m"]','1,8');await p.click('[data-y=cd] + button');await p.screenshot({path:`c_${ad}2.png`});
 await p.selectOption('#eekle','st');await p.selectOption('[data-y="fx.1.s"]','hpDown');await p.waitForTimeout(900);
 const st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__st)));let s=(await st())['beceriler/hucum3'];ok('kayıt',s.s.fx[0].m==1.8&&s.s.cd==3&&s.s.fx[1].p==.2);console.log(await p.innerText('#ozet'));
 await p.click('#geri');await p.click('#geri');await p.click('#geri');await p.click('#geri');await p.waitForTimeout(800);ok('geri al özgün',!(await st())['beceriler/hucum3']);
 await p.click('[data-kay="-1"]');await p.waitForTimeout(800);s=await st();ok('yer değiştir',s['beceriler/hucum3'].s.req==5&&s['beceriler/hucum2'].s.req==10);
 await p.click('#p-sil');await p.fill('[data-not]','<b>deneme</b>');await p.click('#kapa');await p.click('[data-sinif=mage]');await p.fill('#snot','genel');
 await p.evaluate(()=>document.querySelector('.agac [data-yeni]').click());await p.selectOption('[data-y=type]','passive');await p.click('#mekle');await p.waitForTimeout(800);s=await st();ok('yeni pasif+not',Object.keys(s).some(k=>k.includes('yeni_')&&s[k].s.type=='passive')&&s['notlar/mage'].metin=='genel'&&s['beceriler/hucum3'].sil);
 // bütün yeteneklerin paneli hatasız açılıyor mu
 const n=await p.evaluate(()=>{let n=0;for(const s of VERI.beceri){ac(s.id);if(document.querySelector('#p-ad').textContent==al(s.id).ad&&!/undefined|NaN/.test(document.querySelector('#panel').innerHTML))n++;else console.log(s.id)}kapat();return n});ok('panel '+n+'/150',n==150);
 await p.click('#liste');await p.waitForTimeout(100);await p.screenshot({path:`c_${ad}3.png`});await p.click('#k-kapa');await p.fill('#ara','kanama');await p.waitForTimeout(100);console.log(await p.innerText('#sonuc p'));ok('taşma2',await tas()<=0);await c.close()}
await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)});
