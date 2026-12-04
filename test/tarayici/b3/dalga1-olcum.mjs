// Browser-side DOM measurement. All observations are read-only.
export function measure({ root, targets, text, notices, obstacles = [], exclusive = false }) {
  const box = ({ left, top, right, bottom, width, height }) => ({ left, top, right, bottom, width, height });
  const hits = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
    * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const visible = e => !!e.getClientRects().length && getComputedStyle(e).visibility === 'visible';
  const select = s => s.flatMap(sel => [...document.querySelectorAll(sel)]
    .filter(visible).map(e => ({ e, sel, rect: box(e.getBoundingClientRect()) })));
  const viewport = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
  const clip = ({ e, rect }) => {
    let limit = { ...viewport };
    for (let p = e.parentElement; p; p = p.parentElement) {
      const css = getComputedStyle(p);
      const b = p.getBoundingClientRect();
      const rotated = Math.abs(b.width - p.offsetHeight) < 1 && Math.abs(b.height - p.offsetWidth) < 1
        && Math.abs(b.width - p.offsetWidth) > 1;
      if (/hidden|clip|auto|scroll/.test(rotated ? css.overflowY : css.overflowX)) {
        limit.left = Math.max(limit.left, b.left);
        limit.right = Math.min(limit.right, b.right);
      }
      if (/hidden|clip|auto|scroll/.test(rotated ? css.overflowX : css.overflowY)) {
        limit.top = Math.max(limit.top, b.top);
        limit.bottom = Math.min(limit.bottom, b.bottom);
      }
    }
    return Math.max(0, limit.left - rect.left, rect.right - limit.right,
      limit.top - rect.top, rect.bottom - limit.bottom);
  };
  const label = ({ e, sel, rect }) => ({ selector: sel, text: (e.innerText || e.getAttribute('aria-label') || '').trim(), rect });
  const buttons = select(targets);
  const texts = select(text);
  const strips = select(notices);
  const panel = document.querySelector(root);
  const pairs = (a, b) => a.flatMap(left => b.filter(right => left.e !== right.e
    && !left.e.contains(right.e) && !right.e.contains(left.e))
    .map(right => ({ left: left.sel, right: right.sel, area: hits(left.rect, right.rect) })).filter(r => r.area > 0));
  const images = panel ? [...panel.querySelectorAll('img')].filter(visible).map(img => ({
    source: img.currentSrc?.startsWith('data:') ? 'inline' : img.currentSrc,
    complete: img.complete, width: img.naturalWidth,
  })) : [];
  return {
    root, found: !!panel, language: document.documentElement.lang, faction: document.documentElement.dataset.faction,
    viewport: [innerWidth, innerHeight], text: panel?.innerText || '', images,
    targets: buttons.map(b => {
      const { e, rect: r } = b;
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { ...label(b), css: [e.offsetWidth, e.offsetHeight], clip: clip(b),
        disabled: e.disabled === true, receivesTouch: e.contains(at) };
    }),
    fields: texts.map(r => ({ ...label(r), clip: clip(r) })),
    notices: strips.map(label),
    overlap: [...pairs(texts, [...buttons, ...select(obstacles)]), ...pairs(strips, [...buttons, ...texts]),
      ...(exclusive ? pairs(buttons, buttons) : [])],
    scroll: panel ? [panel.scrollTop, panel.scrollHeight, panel.clientHeight] : null,
  };
}

export function observeResult() {
  const rows = [];
  window.__b3Frames = rows;
  const box = el => {
    const r = el?.getBoundingClientRect();
    return r && [r.left, r.top, r.right, r.bottom];
  };
  function sample() {
    const banners = document.querySelectorAll('.p33-serit');
    const result = document.querySelector('#modal .p25bres');
    if (result) for (const banner of banners) {
      const rect = box(banner);
      const buttons = [...result.querySelectorAll('[data-a="next"], [data-a="repLog"]')].map(e => {
        const b = box(e);
        const area = Math.max(0, Math.min(rect[2], b[2]) - Math.max(rect[0], b[0]))
          * Math.max(0, Math.min(rect[3], b[3]) - Math.max(rect[1], b[1]));
        const hit = document.elementFromPoint((b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
        return { action: e.dataset.a, rect: b, area, receivesTouch: e.contains(hit) };
      });
      rows.push({ time: performance.now(), rect, buttons, text: banner.innerText, cls: banner.className });
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}
