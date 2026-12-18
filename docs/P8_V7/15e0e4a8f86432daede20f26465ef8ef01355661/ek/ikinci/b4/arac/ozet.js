// olcum/*.json → medyan tablosu (ms→sn) + min/max
const fs=require('fs'); const f=fs.readdirSync('olcum').filter(x=>x.endsWith('.json')).sort();
const sn=x=>x==null?'—':(x/1000).toFixed(1); const mb=x=>(x/1e6).toFixed(2);
const sat=[];
for (const a of f) { const d=JSON.parse(fs.readFileSync('olcum/'+a)); for (const t of ['soguk','sicak']) { const m=d.medyan[t]; const k=d.kosular.map(x=>x[t]);
  const rng=key=>{const v=k.map(x=>x[key]).filter(x=>x!=null);return v.length?sn(Math.min(...v))+'–'+sn(Math.max(...v)):'—'};
  sat.push([a.replace('.json',''),t,sn(m.ilk_ekran_ms),sn(m.karakter_ms),sn(m.baskent_ms)+' ('+rng('baskent_ms')+')',mb(m.ilk_ekrana_dek.bayt),mb(m.baskente_dek.bayt),m.baskente_dek.istek,sn(m.menu_ms)+' ('+rng('menu_ms')+')',k.every(x=>x.menu_hazir)?'evet':'HAYIR',sn(m.ertelenen_bitis_ms),k.map(x=>x.hata.length).join('/'),k.every(x=>x.baskente_varildi)?'evet':'HAYIR',k.map(x=>x.loadavg_bas[0]).join('/')]); } }
console.log('| Küme | Açılış | İlk ekran sn | Karakter sn | Başkent sn (min–max) | İlk ekrana MB | Başkente MB | Başkente istek | Menü sn (min–max) | Menü tam | Ertelenen bitiş sn | Hata | Başkente varıldı | Yük |');
console.log('|'+'---|'.repeat(14)); for (const s of sat) console.log('| '+s.join(' | ')+' |');
