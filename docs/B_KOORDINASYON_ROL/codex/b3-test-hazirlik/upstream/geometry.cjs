function geometry({ sel, lang, leakPattern, negative = false }) {
  const viewport = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const rot = document.documentElement.classList.contains('rot');
  function paddingBox(el, rect, css) {
    const border = ['Top', 'Right', 'Bottom', 'Left'].map(s => parseFloat(css['border' + s + 'Width']) || 0);
    const [t, r, b, l] = border;
    const sx = (rot ? rect.height : rect.width) / (el.offsetWidth || 1);
    const sy = (rot ? rect.width : rect.height) / (el.offsetHeight || 1);
    return rot
      ? { left: rect.left+b*sy, right: rect.right-t*sy, top: rect.top+l*sx, bottom: rect.bottom-r*sx }
      : { left: rect.left+l*sx, right: rect.right-r*sx, top: rect.top+t*sy, bottom: rect.bottom-b*sy };
  }
  function clip(el, includeSelf = false) {
    const bounds = { ...viewport };
    const clips = [];
    for (let a = includeSelf ? el : el.parentElement; a && a !== document.body; a = a.parentElement) {
      const css = getComputedStyle(a);
      if (css.display === 'contents' || css.display === 'inline') continue;
      const ox = css.overflowX, oy = css.overflowY;
      if (ox === 'visible' && oy === 'visible') continue;
      const border = a.getBoundingClientRect();
      const pad = paddingBox(a, border, css);
      if ((rot ? oy : ox) !== 'visible') {
        bounds.left = Math.max(bounds.left, pad.left);
        bounds.right = Math.min(bounds.right, pad.right);
      }
      if ((rot ? ox : oy) !== 'visible') {
        bounds.top = Math.max(bounds.top, pad.top);
        bounds.bottom = Math.min(bounds.bottom, pad.bottom);
      }
      clips.push({ element: a.id || a.className, ox, oy, border: border.toJSON(), pad });
    }
    return { bounds, clips };
  }
  function rectIntersection(r, b) {
    return { left:Math.max(r.left,b.left), top:Math.max(r.top,b.top),
      right:Math.min(r.right,b.right), bottom:Math.min(r.bottom,b.bottom) };
  }
  function dimensions(r) { return [Math.max(0,r.right-r.left),Math.max(0,r.bottom-r.top)]; }
  const root = document.querySelector(sel);
  if (!root?.checkVisibility()) return { found: false };
  const hit = (el,r) => el.contains(document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2));
  const visible = el => el.checkVisibility({opacityProperty:true,visibilityProperty:true});
  const actions = [...root.querySelectorAll('button,[role="button"],a[href],input,select,[data-a]')]
    .filter(el => visible(el) && !el.disabled && el.getAttribute('aria-disabled') !== 'true')
    .map(el => {
      const rect = el.getBoundingClientRect();
      const {bounds, clips} = clip(el);
      const shown = rectIntersection(rect,bounds);
      const [w,h] = dimensions(shown);
      return { action: el.dataset.a, to: el.dataset.to, text:el.innerText.trim().slice(0,100),
        rect:rect.toJSON(), w, h, hit:w>0&&h>0&&hit(el,shown), clips:clips.map(c=>c.element),
        scroll:clips.some(c=>/auto|scroll/.test(c.ox+' '+c.oy)) };
    });
  const textClipped = [];
  const offscreenScrollText = [];
  const english = [];
  const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for (let node; (node=walker.nextNode());) {
    const value = node.textContent.trim();
    const el=node.parentElement;
    if (!value || !visible(el)) continue;
    const range=document.createRange();
    range.selectNodeContents(node);
    const {bounds, clips}=clip(el,true);
    for (const rect of range.getClientRects()) {
      if (!rect.width || !rect.height) continue;
      const [w,h] = dimensions(rectIntersection(rect,bounds));
      if (w < rect.width-1 || h < rect.height-1) {
        const scroll = clips.some(c=>/auto|scroll/.test(c.ox+' '+c.oy));
        (scroll ? offscreenScrollText : textClipped).push({value, rect:rect.toJSON(), bounds, clips:clips.map(c=>c.element)});
      }
      if (w && h && lang==='en' && new RegExp(leakPattern,'i').test(value)) english.push(value);
    }
  }
  let negativeControl;
  if (negative && rot) {
    const game = document.getElementById('game');
    const test = document.createElement('div'), inside = document.createElement('div'), outside = document.createElement('div');
    test.style.cssText='position:absolute;z-index:2147483647;top:90px;left:90px;width:100px;height:60px;box-sizing:content-box;background:#fff;border:12px solid red;padding:9px;overflow-x:clip;overflow-y:visible;';
    for (const [child, left] of [[inside, 3], [outside,-6]]) {
      child.style.cssText='position:absolute;top:15px;left:'+left+'px;width:4px;height:10px;background:blue;';
      test.append(child);
    }
    game.append(test);
    const get = el => {
      const rect = el.getBoundingClientRect();
      const {bounds, clips} = clip(el);
      const padHit = dimensions(rectIntersection(rect,bounds)).every(x=>x>0);
      const borderHit = dimensions(rectIntersection(rect,clips[0].border)).every(x=>x>0);
      return {rect:rect.toJSON(), bounds, clips, padHit, borderHit, browserHit:hit(el,rect)};
    };
    negativeControl = { bodyTransform:getComputedStyle(document.body).transform, inside:get(inside), border:get(outside) };
    test.remove();
  }
  return { found:true, rot, viewport, actions, textClipped, offscreenScrollText,
    clippedOutOfViewport:actions.filter(a=>a.rect.left < -1 || a.rect.top < -1 || a.rect.right > innerWidth+1 || a.rect.bottom > innerHeight+1),
    smallTargets:actions.filter(a=>a.hit&&(a.rect.width<43.99||a.rect.height<43.99)),
    clippedTargets:actions.filter(a=>a.w>0&&a.h>0&&(a.w<a.rect.width-1||a.h<a.rect.height-1)),
    leak:[...new Set(english)], occluder:document.querySelector('#modal:not([hidden])')?.innerText.trim().slice(0,300), negativeControl };
}
module.exports = geometry;
