const fs=require('fs');let t=fs.readFileSync('dirtest.js','utf8').split('await p.evaluate')[0].replace('8936/','8937/').replace('8936)','8937)');
t+=`await p.evaluate(()=>{const s=structuredClone(VERI.beceri.find(x=>x.id=='m_k1'));s.fx.push({k:'dmg',m:1.4});cls='mage';koy('m_k1',{s});duzen=true;ac('m_k1')});
await p.selectOption('[data-y="fx.1.sc"]','atk');console.log((await p.innerText('#ozet')).split('\\n')[0]);console.log(JSON.stringify(await p.evaluate(()=>al('m_k1').fx)));
await p.selectOption('[data-y="fx.1.sc"]','');console.log(JSON.stringify(await p.evaluate(()=>al('m_k1').fx)));process.exit()})()`;
fs.writeFileSync('asat2.js',t);require('./asat2.js');
