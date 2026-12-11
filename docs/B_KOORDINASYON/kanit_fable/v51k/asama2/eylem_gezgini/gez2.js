// sekme gezgini: canli.js oturumuna HTTP ile bağlanır; her ekranın her sekmesinde 11 px / taşma denetimi yapar
const P = process.argv[2], W = +process.argv[3], H = +process.argv[4];
const q = async (yol, govde) => (await fetch(`http://localhost:${P}/${yol}`, govde != null ? { method: 'POST', body: govde } : {})).text();
const bekle = ms => new Promise(r => setTimeout(r, ms));
const EK = [['drawer'], ['ahir'], ['rehber'], ['friends'], ['settings'], ['bag'], ['balik'], ['achs'], ['notifs'], ['anvil'], ['onlineOpen'], ['diyarMap'], ['worldInfo'], ['news'], ['han'], ['iksir'], ['wheel'], ['karaborsa'], ['party'], ['clan'], ['otag'], ['nobet'], ['mine'], ['meydan'], ['season'], ['market'], ['gate'], ['mail'], ['premium'], ['profile'], ['promoMenu'], ['rank'], ['chatOpen'], ['calendar'], ['monument'], ['tuccar'], ['destan'], ['yakutMenu'], ['quests'], ['kervan'], ['kesif']];
const DENET = `(()=>{const W=innerWidth,H=innerHeight,o={k:[],t:[]};const kok=[...document.querySelectorAll('#modal:not([hidden]), #win:not([hidden])')];for(const r of kok)for(const e of r.querySelectorAll('*')){if(!e.offsetParent)continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;const yazi=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const ad=()=>{let p=[];for(let x=e,i=0;x&&i<3&&x.id!=='page';x=x.parentElement,i++)p.unshift(x.tagName.toLowerCase()+(typeof x.className==='string'&&x.className?'.'+x.className.trim().split(/\\s+/).join('.'):''));return p.join(' > ')};if(yazi){const f=parseFloat(getComputedStyle(e).fontSize);if(f>0&&f<10.99){const g=e.closest('[hidden]');if(!g)o.k.push(f+' '+ad())}}if((e.tagName==='BUTTON'||e.dataset.a)&&(b.right>W+1||b.bottom>H+1||b.left<-1||b.top<-1)){let s=e,gizli=false;for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(/auto|scroll|hidden|clip/.test(c.overflowY+c.overflowX)){const pb=x.getBoundingClientRect();if(b.top>=pb.bottom-1||b.bottom<=pb.top+1||b.left>=pb.right-1||b.right<=pb.left+1){gizli=true;break}}}if(!gizli)o.t.push(ad()+' '+[b.left,b.top,b.right,b.bottom].map(Math.round))}}o.k=[...new Set(o.k)];o.t=[...new Set(o.t)];return JSON.stringify(o)})()`;
const SEKME = `JSON.stringify([...document.querySelectorAll('#win:not([hidden]) nav.tabs [data-a="tab"], #win:not([hidden]) .tabs > [data-a="tab"]')].map(e=>e.dataset.id))`;

const GUV = ['rhSel','cxZone','mob','cxType','cxItem','achCat','collectionCat','collectionMissing','collectionPage','bagF','bagPick','bagSrt','kxSlot','kxF','kxPick','skv','pathRow','marketSub','marketKind','pzSec','zone','tier','zSec','modInfo','repSub','rkPer','rkFac','pcard','clanPage','calInfo','tcSub','tcPick','destanSel','mqSel','kesifSure','ikGit','dmKart','upOpt','pickUp','upPrev','wheelFreeInfo','mailOpen','emoOpen','breakWin','collectionRewards','titleLock','notifGo'];
const ac = async (a, s) => { await q(`ac?a=${a}`); await bekle(800); if (s != null) { await q('js', `document.querySelector('#win nav.tabs [data-a="tab"][data-id="${s}"], #win .tabs > [data-a="tab"][data-id="${s}"]')?.click()`); await bekle(600); } };
(async () => {
  await q(`boyut?w=${W}&h=${H}`); const cikti = {}; let n = 0;
  for (const [a] of EK) {
    await ac(a, null);
    let sek = []; try { sek = JSON.parse(await q('js', SEKME)); } catch (e) {}
    if (!sek.length) sek = [null];
    for (const s of sek) {
      await ac(a, s);
      let ey = []; try { ey = JSON.parse(await q('js', `JSON.stringify([...new Set([...document.querySelectorAll('#page [data-a]')].filter(e=>e.offsetParent).map(e=>e.dataset.a))])`)); } catch (e) {}
      for (const k of ey.filter(x => GUV.includes(x))) {
        for (const i of [0, 1, 2]) {
          await ac(a, s);
          const var_ = await q('js', `(()=>{const l=[...document.querySelectorAll('#page [data-a="${k}"]')].filter(e=>e.offsetParent);const m=l.length;const e=l[${i}===2?m-1:${i}];if(!e||(${i}===2&&m<3))return 'yok';e.scrollIntoView({block:'nearest'});e.click();return 'ok'})()`);
          if (!/ok/.test(var_)) continue;
          await bekle(650); n++;
          let d; try { d = JSON.parse(await q('js', DENET)); } catch (e) { d = { hata: String(e) }; }
          if (d.k?.length || d.t?.length || d.hata) cikti[`${a}${s ? ':' + s : ''} > ${k}[${i}]`] = d;
          process.stdout.write('.');
        }
      }
    }
  }
  console.log('\nDURUM ' + n + '\n' + JSON.stringify(cikti, null, 1)); console.log('HATA ' + await q('hata'));
})();
