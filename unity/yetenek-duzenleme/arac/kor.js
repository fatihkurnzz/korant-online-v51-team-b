const {chromium}=require('playwright');const http=require('http'),fs=require('fs');
http.createServer((q,r)=>{const f='site'+(q.url=='/'?'/index.html':q.url);try{const b=fs.readFileSync(f);r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('css')?'text/css':f.endsWith('js')?'text/javascript':'image/jpeg');r.end(b)}catch{r.statusCode=404;r.end()}}).listen(8933);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('JS',e.message));await p.goto('http://localhost:8933/');await p.waitForTimeout(300);
await p.evaluate(()=>{const s=structuredClone(VERI.beceri.find(x=>x.id=='ofke1'));koy('ofke1',{s});duzen=true;ac('ofke1')});
await p.selectOption('[data-y="fx.0.s"]','blind');console.log((await p.innerText('#ozet')).split('\n')[0],await p.evaluate(()=>JSON.stringify(al('ofke1').fx)));
console.log(await p.$$eval('[data-y="fx.0.s"] option',o=>o.map(x=>x.textContent).join(' | ')));await p.fill('[data-y="fx.0.t"]','2');console.log((await p.innerText('#ozet')).split('\n')[0]);process.exit()})()
