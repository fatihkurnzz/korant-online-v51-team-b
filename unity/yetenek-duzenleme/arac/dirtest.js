const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
http.createServer((q,r)=>{const f='site'+(q.url=='/'?'/index.html':q.url);try{const b=fs.readFileSync(f);r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('css')?'text/css':f.endsWith('js')?'text/javascript':'image/jpeg');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8936);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('JS',e.message));await p.goto('http://localhost:8936/');await p.waitForTimeout(300);
await p.evaluate(()=>{const s={id:'yeni_resurrection',ad:'Resurrection',cls:'priest',tree:'lanet',type:'active',req:55,target:'dead',cd:8,sc:'mag',anim:'heal',ik:4,n:1001,fx:[{k:'revive',pct:.6,mp:.6}]};cls='priest';koy(s.id,{s});duzen=true;ac(s.id)});
console.log((await p.innerText('#ozet')));await p.screenshot({path:'dir1.png'});console.log(await p.$$eval('[data-y^="fx.0"]',a=>a.map(x=>x.dataset.y+'='+x.value).join(' ')));
await p.fill('[data-y="fx.0.mp"]','50');await p.keyboard.press('Tab');console.log((await p.innerText('#ozet')).split('\n')[0]);
await p.fill('[data-y="fx.0.mp"]','0');await p.keyboard.press('Tab');console.log((await p.innerText('#ozet')).split('\n')[0]);process.exit()})()
