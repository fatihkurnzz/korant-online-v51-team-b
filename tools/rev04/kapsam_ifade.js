// REV04 alan kapsaması ölçüm ifadesi (tarayıcıda çalışır; tools/p35/b3_cek.js OLCE ortam değişkeniyle her ekranda çağrılır).
// Yöntem: görünüm alanına 48×24 noktalık ızgara atılır; her noktada üstten alta ilk GÖRSEL taşıyan öğe (img/canvas ya da
// url(...) arka planı/kenar görseli) bulunur ve sınıflanır: r4 (adresi REV04 paketinden), eski (başka görsel), tuval (canvas:
// içeriği DOM'dan sınıflanamaz), yok (görsel yok, düz renk). Kapsama = r4 / (r4 + eski). Tuval ayrıca raporlanır.
(() => {
  const R = window.DD_R4, sinif = { r4: 0, eski: 0, tuval: 0, yok: 0 }, kat = {}, eskiOrnek = {};
  const adres = s => { const m = /url\(["']?([^"')]+)["']?\)/.exec(s || ''); return m ? m[1] : ''; };
  const gorsel = e => {
    if (e.tagName === 'CANVAS') return ['tuval', ''];
    if (e.tagName === 'IMG') { const u = e.currentSrc || e.src; return u ? ['img', u] : null; }
    const s = getComputedStyle(e); if (+s.opacity === 0 || s.visibility === 'hidden') return null;
    const u = adres(s.backgroundImage) || adres(s.borderImageSource) || adres(s.maskImage || s.webkitMaskImage);
    return u ? ['bg', u] : null;
  };
  const NX = 48, NY = 24;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    const x = (i + .5) * innerWidth / NX, y = (j + .5) * innerHeight / NY; let bulundu = false;
    for (const e of document.elementsFromPoint(x, y)) {
      const g = gorsel(e); if (!g) continue; bulundu = true;
      if (g[0] === 'tuval') { sinif.tuval++; break; }
      const k = R?.anahtar?.(g[1]) || '';
      if (k) { sinif.r4++; const c = k.split(':', 1)[0]; kat[c] = (kat[c] || 0) + 1; }
      else { sinif.eski++; const ad = (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : e.tagName); eskiOrnek[ad] = (eskiOrnek[ad] || 0) + 1; }
      break;
    }
    if (!bulundu) sinif.yok++;
  }
  const t = sinif.r4 + sinif.eski;
  return { ...sinif, kapsama: t ? +(sinif.r4 / t).toFixed(4) : null, kategori: kat, eskiIlk: Object.entries(eskiOrnek).sort((a, b) => b[1] - a[1]).slice(0, 6), r4: R ? { geri: R.durum().geri, hazir: R.durum().hazir } : null };
})()
