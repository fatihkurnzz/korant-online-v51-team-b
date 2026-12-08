// 44 px dokunma hedefi ölçümü (page.evaluate ifadesi): gerçek isabet alanı 44x44 altında kalan etkileşimli öğeleri "GxY eylem|sınıf|ETİKET \"metin\"" listesi olarak döndürür.
(() => {
  const SEL = 'button,a[href],[data-a],[data-o],input,select,textarea,[role=button],label';
  const W = innerWidth, H = innerHeight, out = [], seen = new Set();
  const own = (el, x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const t = document.elementFromPoint(x, y); return !!t && (t === el || el.contains(t) || t.closest(SEL) === el); };
  for (const el of document.querySelectorAll(SEL)) {
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cx = Math.min(W - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(H - 1, Math.max(0, r.top + r.height / 2));
    if (!own(el, cx, cy)) continue; if (el.disabled) continue;
    if (el.closest(SEL) !== el && el.parentElement?.closest(SEL)) { }
    let l = 0, rr = 0, u = 0, d = 0; while (l < 40 && own(el, cx - l - 1, cy)) l++; while (rr < 40 && own(el, cx + rr + 1, cy)) rr++; while (u < 40 && own(el, cx, cy - u - 1)) u++; while (d < 40 && own(el, cx, cy + d + 1)) d++;
    const w = l + rr + 1, h = u + d + 1; if (w >= 43.5 && h >= 43.5) continue;
    const k = (el.dataset.a || el.dataset.o || '') + '|' + (el.className || '').toString().slice(0, 30) + '|' + el.tagName; if (seen.has(k)) continue; seen.add(k);
    out.push(`${w}x${h} ${k} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 18)}"`);
  }
  return out;
})()
