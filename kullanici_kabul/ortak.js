/* Korant kabul paketi — ortak yardımcılar: kararlar (Onay / Düzeltme iste / Not), tema, büyük görsel kutusu, dışa aktarma.
   Kararlar tarayıcıda tutulur: localStorage (try/catch), olmazsa yalnız bellekte (sayfa kapanınca kaybolur; dışa aktarın). */
(function () {
  'use strict';
  const ANAHTAR = 'korant_kabul_kararlar_v1';
  let bellek = {}, kalici = false;
  try { const t = '__k'; localStorage.setItem(t, '1'); localStorage.removeItem(t); kalici = true; bellek = JSON.parse(localStorage.getItem(ANAHTAR) || '{}') || {}; } catch (e) { kalici = false; }
  const kaydet = () => { if (!kalici) return; try { localStorage.setItem(ANAHTAR, JSON.stringify(bellek)); } catch (e) { kalici = false; } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DURUM = { onay: 'Onay', duzeltme: 'Düzeltme iste', not: 'Not' };
  const dinleyici = new Set();
  const K = {
    esc, DURUM, kalici: () => kalici,
    al: id => bellek[id] || null,
    yaz(id, deg) { const o = Object.assign({}, bellek[id] || {}, deg, { t: new Date().toISOString() }); if (!o.d && !o.s && !(o.n && o.n.trim())) delete bellek[id]; else bellek[id] = o; kaydet(); dinleyici.forEach(f => f()); },
    hepsi: () => bellek, dinle: f => dinleyici.add(f),
    sil() { bellek = {}; kaydet(); dinleyici.forEach(f => f()); },
    // Karar düğmeleri: id, başlık, bölüm adı, isteğe bağlı seçenekler
    widget(id, baslik, bolum, secenekler) {
      const k = document.createElement('div'); k.className = 'kararwid'; k.dataset.id = id;
      const s = bellek[id] || {};
      k.innerHTML = (secenekler && secenekler.length ? `<div class="secenek" role="group" aria-label="Seçenekler">${secenekler.map((x, i) => `<button type="button" data-s="${i}" aria-pressed="${s.s === i}">${esc(x)}</button>`).join('')}</div>` : '') +
        `<div class="karar" role="group" aria-label="Karar: ${esc(baslik)}">${Object.entries(DURUM).map(([d, a]) => `<button type="button" data-d="${d}" aria-pressed="${s.d === d}">${d === 'onay' ? '✓ ' : d === 'duzeltme' ? '✎ ' : '✱ '}${a}</button>`).join('')}</div>` +
        `<textarea aria-label="Açıklama: ${esc(baslik)}" placeholder="Açıklama / düzeltme isteği (isteğe bağlı)" class="${s.d || (s.n && s.n.trim()) ? '' : 'gizli'}">${esc(s.n || '')}</textarea>`;
      const ta = k.querySelector('textarea');
      k.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return; const cur = bellek[id] || {};
        if (b.dataset.d) { const yeniD = cur.d === b.dataset.d ? null : b.dataset.d; K.yaz(id, { d: yeniD, baslik, bolum, secenekler }); k.querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.d === yeniD))); if (yeniD) { ta.classList.remove('gizli'); if (yeniD !== 'onay') ta.focus(); } }
        if (b.dataset.s != null) { const i = +b.dataset.s, yeniS = cur.s === i ? null : i; K.yaz(id, { s: yeniS, baslik, bolum, secenekler }); k.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.s === yeniS))); }
      });
      ta.addEventListener('input', () => K.yaz(id, { n: ta.value, baslik, bolum, secenekler }));
      return k;
    },
    metin() {
      const L = [], ogeler = Object.entries(bellek);
      L.push('KORANT ONLINE — KİŞİSEL KULLANICI KABULÜ (kararlarım)', 'Tarih: ' + new Date().toLocaleString('tr-TR'), 'Paket: ' + ((window.KABUL_VERI && KABUL_VERI.git && KABUL_VERI.git.head) || '?').slice(0, 12) + ' · üretim ' + ((window.KABUL_VERI && KABUL_VERI.uretim) || '?'), '');
      const say = { onay: 0, duzeltme: 0, not: 0 }; ogeler.forEach(([, v]) => { if (v.d) say[v.d]++; });
      L.push(`Özet: ${say.onay} onay · ${say.duzeltme} düzeltme isteği · ${say.not} not · toplam ${ogeler.length} kayıt`, '');
      const grup = {}; ogeler.sort((a, b) => a[0].localeCompare(b[0], 'tr')).forEach(([id, v]) => (grup[v.bolum || 'Diğer'] ||= []).push([id, v]));
      for (const [b, l] of Object.entries(grup)) { L.push('== ' + b + ' =='); for (const [id, v] of l) { L.push(`[${v.d ? DURUM[v.d].toLocaleUpperCase('tr') : '—'}] ${id} · ${v.baslik || ''}`); if (v.s != null && v.secenekler) L.push('   Seçenek: ' + v.secenekler[v.s]); if (v.n && v.n.trim()) L.push('   Açıklama: ' + v.n.trim().replace(/\n/g, '\n             ')); } L.push(''); }
      if (!ogeler.length) L.push('(Henüz karar girilmedi.)');
      return L.join('\n');
    },
    async kopyala(metin) { try { await navigator.clipboard.writeText(metin); return true; } catch (e) { const t = document.createElement('textarea'); t.value = metin; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { } t.remove(); return ok; } },
    indir(metin, ad) { const b = new Blob([metin], { type: 'text/plain;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ad; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); },
    tema() { let t = null; try { t = localStorage.getItem('korant_kabul_tema'); } catch (e) { } if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'acik' : 'koyu'; document.documentElement.dataset.tema = t; return t; },
    temaDegis() { const t = document.documentElement.dataset.tema === 'acik' ? 'koyu' : 'acik'; document.documentElement.dataset.tema = t; try { localStorage.setItem('korant_kabul_tema', t); } catch (e) { } dinleyici.forEach(f => f()); return t; },
  };
  // ---- büyük görsel kutusu (galeri ve kanıtlar) ----
  let liste = [], sira = 0, kutu = null;
  function kutuKur() {
    kutu = document.createElement('div'); kutu.id = 'kutu'; kutu.setAttribute('role', 'dialog'); kutu.setAttribute('aria-modal', 'true');
    kutu.innerHTML = '<div class="ust"><button type="button" data-k="geri" aria-label="Önceki">◀</button><b></b><button type="button" data-k="ileri" aria-label="Sonraki">▶</button><button type="button" data-k="kapat" aria-label="Kapat">✕</button></div><div class="govde"></div><div class="alt"></div>';
    document.body.append(kutu);
    kutu.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) { if (e.target.classList.contains('govde')) K.kapat(); return; } if (b.dataset.k === 'kapat') K.kapat(); if (b.dataset.k === 'geri') goster(sira - 1); if (b.dataset.k === 'ileri') goster(sira + 1); });
    document.addEventListener('keydown', e => { if (!kutu.classList.contains('acik')) return; if (e.key === 'Escape') K.kapat(); if (e.key === 'ArrowLeft') goster(sira - 1); if (e.key === 'ArrowRight') goster(sira + 1); });
  }
  function goster(i) {
    if (!liste.length) return; sira = (i + liste.length) % liste.length; const o = liste[sira];
    kutu.querySelector('.ust b').textContent = `${o.baslik || ''}  (${sira + 1}/${liste.length})`;
    const g = kutu.querySelector('.govde'); g.innerHTML = o.video ? `<video src="${esc(o.video)}" poster="${esc(o.poster || '')}" controls playsinline loop muted autoplay preload="metadata"></video>` : `<img src="${esc(o.src)}" alt="${esc(o.baslik || '')}">`;
    const alt = kutu.querySelector('.alt'); alt.innerHTML = (o.aciklama ? `<p class="kucuk">${o.aciklama}</p>` : '') + (o.kaynak ? `<p class="kaynak">Kaynak: ${esc(o.kaynak)}</p>` : '');
    if (o.id) alt.append(K.widget(o.id, o.baslik, o.bolum || 'Galeri'));
  }
  K.ac = (l, i) => { if (!kutu) kutuKur(); liste = l; kutu.classList.add('acik'); document.body.style.overflow = 'hidden'; goster(i || 0); kutu.querySelector('[data-k=kapat]').focus(); };
  K.kapat = () => { if (!kutu) return; kutu.classList.remove('acik'); kutu.querySelector('.govde').innerHTML = ''; document.body.style.overflow = ''; };
  window.KABUL = K; K.tema();
})();
