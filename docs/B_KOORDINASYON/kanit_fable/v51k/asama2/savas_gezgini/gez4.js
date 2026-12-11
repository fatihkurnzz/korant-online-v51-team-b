// savaş içi durum gezgini 2 (yetenekli savaş, boss, yenilgi): canli.js oturumunda bir savaşa girer; her durumda bütün görünür öğelerde 11 px yazı, 44 px dokunma, görünüm dışı düğme denetimi
const P = process.argv[2], W = +process.argv[3], H = +process.argv[4], KARE = process.argv[5];
const q = async (yol, govde) => (await fetch(`http://localhost:${P}/${yol}`, govde != null ? { method: 'POST', body: govde } : {})).text();
const bekle = ms => new Promise(r => setTimeout(r, ms));
const DENET = `(()=>{const W=innerWidth,H=innerHeight,o={k:[],d:[],t:[]};const ad=e=>(e.id?'#'+e.id:'')+'.'+String(e.className).trim().split(/\\s+/).slice(0,2).join('.');for(const e of document.querySelectorAll('#game *')){if(!e.offsetParent)continue;const b=e.getBoundingClientRect();if(b.width<2||b.height<2)continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity<.05)continue;const yazi=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);if(yazi){const m=new DOMMatrix(c.transform==='none'?'':c.transform);let s=1,p=e;while(p&&p!==document.body){const t=getComputedStyle(p).transform;if(t&&t!=='none'){const mm=new DOMMatrix(t);s*=Math.hypot(mm.a,mm.b)}const z=+getComputedStyle(p).zoom||1;s*=z;p=p.parentElement}const f=parseFloat(c.fontSize)*s;if(f<10.95)o.k.push(f.toFixed(1)+' '+ad(e)+' ['+e.textContent.trim().slice(0,18)+']')}if(e.tagName==='BUTTON'){if(b.width<43.5||b.height<43.5)o.d.push(ad(e)+' '+Math.round(b.width)+'x'+Math.round(b.height));if(b.right>W+1||b.bottom>H+1||b.left<-1||b.top<-1)o.t.push(ad(e)+' '+[b.left,b.top,b.right,b.bottom].map(Math.round).join(','))}}return JSON.stringify(o)})()`;
const cikti = {}; let n = 0;
const denet = async ad => { await bekle(700); n++; let d; try { d = JSON.parse(await q('js', DENET)); } catch (e) { d = { hata: String(e) }; } cikti[ad] = d; if (KARE) await q(`cek?f=${KARE}_${ad}.png`); process.stdout.write('.'); };
const tik = s => q('js', `(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return 'yok';e.click();return 'ok'})()`);
(async () => {
  await q(`boyut?w=${W}&h=${H}`); await q('C', 'C => { C.ACT.hub(); return 1 }'); await bekle(800);
  await q('js', 'localStorage.setItem("dd_oto","0")');
  // hazırlık: Öfke ağacına puan, otomatik düzen
  await q('ac?a=party'); await bekle(900); await tik('#win [data-a=tab][data-id=skill]'); await bekle(900); await tik('#win [data-a=skv]'); await bekle(900);
  for (let i = 0; i < 12; i++) { await tik('#win [data-a=tp][data-n="5"]'); await bekle(500); }
  await tik('#win [data-a=ytAuto]'); await bekle(900); await denet('yetenek_duzen');
  const savas = async (id, on) => {
    await q('C', 'C => { C.closeModal?.(); C.ACT.hub(); return 1 }'); await bekle(900);
    await q('C', `async C => { await C.ACT.stage({ id: "${id}" }); return 1 }`); await bekle(3000); await denet(on + '_vs');
    await q('C', 'C => { C.ACT.vsStart(); return 1 }'); await bekle(7000); await denet(on + '_bekleme');
    const ys = +(await q('js', `document.querySelectorAll('#game .skill:not(.pot)').length`));
    for (let i = 0; i < ys; i++) { const r = await q('js', `(()=>{const e=[...document.querySelectorAll('#game .skill:not(.pot)')][${i}];if(!e||e.disabled)return 'yok';e.click();return 'ok'})()`); if (r === 'ok') await denet(on + '_yetenek' + i); }
    await tik('#bauto'); await bekle(2500); await denet(on + '_oto1'); await bekle(5000); await denet(on + '_oto2');
    for (let i = 0; i < 90; i++) { await bekle(2000); const s = await q('js', `document.querySelector('#modal .p25bres, #modal .rz2') ? 'son' : 'x'`); if (s === 'son') break; }
    await denet(on + '_sonuc'); cikti[on + '_sonuc'].baslik = await q('js', `(document.querySelector('#modal .rz2, #modal .p25bres')?.textContent||'').trim().slice(0,40)`);
    await tik('#bauto');
  };
  await savas('1-5', 'boss'); await savas('4-20', 'zor');
  const ozet = {}; for (const k in cikti) { const v = cikti[k]; if (v.k?.length || v.d?.length || v.t?.length || v.hata || v.baslik) ozet[k] = v; }
  console.log('\nDURUM ' + n + '\n' + JSON.stringify(ozet, null, 1)); console.log('HATA ' + await q('hata'));
})();
