const fs=require('fs');const {VERI,acikla,mana,manaSv}=new Function(fs.readFileSync('site/veri.js','utf8')+fs.readFileSync('site/kural.js','utf8')+';return{VERI,acikla,mana,manaSv}')();
const r=JSON.parse(fs.readFileSync('ref.json'));let k=0;for(const s of VERI.beceri){const [e,a,b]=r[s.id];const x=acikla(s);if(x!==e||mana(s)!==a||manaSv(s,65)!==b){k++;console.log(s.id,'\n ',e,a,b,'\n ',x,mana(s),manaSv(s,65))}}
console.log(VERI.beceri.length,'yetenek,',k,'fark');
