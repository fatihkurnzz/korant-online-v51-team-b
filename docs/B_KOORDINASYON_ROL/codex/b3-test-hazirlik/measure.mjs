import geometry from './upstream/geometry.cjs';

const suspectTR = String.raw`[ğüşıöçĞÜŞİÖÇ]|\b(Saldırı|Savunma|Hız|Akçe|Eşya|Çanta|Örs|Kuşan|Parçala|Sat|Güçlendir|Başarı|Seviye|Yükselt|Bağlı|Pazara|Kritik)\b`;

function details(selector) {
  const root=document.querySelector(selector);
  const visible=el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true});
  const rot=document.documentElement.classList.contains('rot');
  const nodes=[root,...root.querySelectorAll('*')].filter(visible);
  const rect=e=>e.getBoundingClientRect().toJSON();
  const scroll=nodes.filter(e=>{
    const style=getComputedStyle(e);
    return (/auto|scroll/.test(style.overflowY)&&e.scrollHeight>e.clientHeight+1) ||
           (/auto|scroll/.test(style.overflowX)&&e.scrollWidth>e.clientWidth+1);
  }).map((e,index)=>({index,id:e.id,cls:String(e.className),rect:rect(e),
    top:e.scrollTop,left:e.scrollLeft,scrollWidth:e.scrollWidth,width:e.clientWidth,
    scrollHeight:e.scrollHeight,height:e.clientHeight,
    axis:e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY)?'y':'x'}));
  const elements=nodes.filter(e=>e.matches('button,[role="button"],input,select,textarea,a[href],[data-a],[data-o]') &&
    !e.disabled&&e.getAttribute('aria-disabled')!=='true');
  const targets=elements.map((e,index)=>{

    const r=rect(e);
    const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
    const top=document.elementFromPoint(x,y);
    const text=[];
    const range=document.createRange();
    for (const child of e.childNodes) if (child.nodeType===Node.TEXT_NODE&&child.textContent.trim()) {
      range.selectNodeContents(child);
      text.push(...[...range.getClientRects()].map(r=>r.toJSON()));
    }
    return {index,text,id:e.id,a:e.dataset.a??e.dataset.o,label:(e.innerText||e.getAttribute('aria-label')||'').trim(),rect:r,
      hit:e.contains(top),coveredBy:top&&!e.contains(top)?(top.id||String(top.className)||top.tagName):null};
  });
  const overlap=[];
  const required=targets.filter(x=>x.hit && x.rect.width>0 && x.rect.height>0);
  for (let i=0;i<required.length;i++) for(let j=i+1;j<required.length;j++){
    const a=required[i],b=required[j];
    if (elements[a.index].contains(elements[b.index])||elements[b.index].contains(elements[a.index])) continue;
    const area=(left,right)=>{
      const w=Math.min(innerWidth,left.right,right.right)-Math.max(0,left.left,right.left);
      const h=Math.min(innerHeight,left.bottom,right.bottom)-Math.max(0,left.top,right.top);
      return w>1&&h>1?w*h:0;
    };
    const action=area(a.rect,b.rect);
    const label=Math.max(0,...a.text.flatMap(l=>b.text.map(r=>area(l,r))));
    if (action||label) overlap.push({a:a.a,b:b.a,labels:[a.label,b.label],action,label});
  }
  const images=nodes.filter(e=>e instanceof HTMLImageElement)
    .map(e=>({src:(e.currentSrc||e.src).startsWith('data:')?'inline':(e.currentSrc||e.src),complete:e.complete,w:e.naturalWidth}));
  return {targets,overlap,scroll,images,rot,headline:root.querySelector('header h2, h2,h3')?.innerText ?? '',
    text:root.innerText, tab:root.querySelector('[data-a="tab"].on')?.dataset.id ?? null};
}

async function scrollTest(page, cdp, selector, {rot,scroll}) {
  const pane=scroll.find(s=>{
    const r=s.rect;
    return r.width>35&&r.height>35&&r.left>=0&&r.top>=0;
  });
  if (!pane) return {applicable:scroll.length>0,moved:false,pane:null};
  const [vw,vh]=await page.evaluate(()=>[innerWidth,innerHeight]);
  const b=pane.rect;
  const x=Math.round((Math.max(0,b.left)+Math.min(vw,b.right))/2);
  const y=Math.round((Math.max(0,b.top)+Math.min(vh,b.bottom))/2);
  const vertical=(pane.axis==='y')!==rot;
  const size=vertical?Math.min(vh,b.bottom)-Math.max(0,b.top):Math.min(vw,b.right)-Math.max(0,b.left);
  const distance=Math.min(80,Math.floor(size/3));
  const sign=(rot&&pane.axis==='y')?1:-1;
  async function swipe(direction) {
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for (let i=1;i<=5;i++) {
      const delta=direction*distance*i/5;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:vertical?x:x+delta,y:vertical?y+delta:y}]});
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForTimeout(350);
  }
  const offset=s=>s?.[pane.axis==='x'?'left':'top'];
  await swipe(sign);
  const after=(await page.evaluate(details,selector)).scroll[pane.index];
  await swipe(-sign);
  const back=(await page.evaluate(details,selector)).scroll[pane.index];
  return {applicable:true,pane,after,back,moved:offset(after)>offset(pane),
    returned:offset(back)<offset(after)};
}

export async function measure(page, cdp, selector, language, skipSwipe=false) {
  const report=await page.evaluate(geometry,{sel:selector,lang:language,leakPattern:suspectTR,negative:true});
  if (!report.found) throw new Error('Görünür ölçüm kökü bulunamadı: '+selector);
  const extra=await page.evaluate(details,selector);
  const scroll=skipSwipe ? {applicable:extra.scroll.length>0,measured:false} : await scrollTest(page,cdp,selector,extra);
  const neg=report.negativeControl;
  const controls=!report.rot || (neg?.inside.browserHit&&neg.inside.padHit &&
    neg.border.borderHit&&!neg.border.browserHit&&!neg.border.padHit);
  const clipped=report.clippedTargets.filter(x=>!x.scroll);
  const below=report.actions.filter(x=>x.hit&&!x.scroll&&Math.min(x.w,x.h)<43.99);
  const small=[...report.smallTargets,...below];
  return {report,extra,scroll,checks:{portraitNegative:Boolean(controls), hitArea44:small.length===0,
    mandatoryTargetsClipped:clipped.length===0, relevantTextUncut:report.textClipped.length===0,
    actionOverlap:extra.overlap.length===0, imagesLoaded:extra.images.every(i=>i.complete&&i.w>0),
    scrollResponded:!scroll.applicable||scroll.measured===false||Boolean(scroll.moved&&scroll.returned),
    languageNeedsReview:report.leak.length>0}, effectiveBelow44:below};
}
