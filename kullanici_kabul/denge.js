/* Savaş dengesi: ısı haritası (54 seviye × 28 eşleşme, katman başına) ve uzmanlık ortalaması çizgi grafiği. Kütüphanesiz SVG.
   Renk: ıraksak mavi ↔ gri (%50) ↔ kırmızı; %25–75 bandı dışı hücreler ayrıca nokta + çerçeveyle işaretli (renge bağlı değil). */
(function () {
  'use strict';
  const D = window.KABUL_DENGE; if (!D) return;
  const K = window.KABUL, esc = K.esc;
  const KIS = { sur: 'SU', yaran: 'YA', agu: 'AĞ', nisanci: 'Nİ', otaci: 'OT', bozan: 'BB', alaz: 'AL', boran: 'BR' };
  const KAT = { acik: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'], koyu: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'] };
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, gam = c => Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
  const karis = (a, b, t) => { const A = hex(a).map(lin), B = hex(b).map(lin); return 'rgb(' + A.map((x, i) => Math.max(0, Math.min(255, gam(x + (B[i] - x) * t)))).join(',') + ')'; };
  const tr = x => x == null ? '—' : String(x).replace('.', ',');
  let S = { olc: 'r28', kat: 0, sec: null };
  function renk(v) { const mid = css('--mid'), neg = css('--neg'), pos = css('--pos'); const t = Math.max(-1, Math.min(1, (v - 50) / 35)); return t < 0 ? karis(mid, neg, Math.pow(-t, 1.3)) : karis(mid, pos, Math.pow(t, 1.3)); }

  function isiHarita(kap, bilgi) {
    const O = D[S.olc], k = O.katman[S.kat], M = O.deger[k], C = O.ciftler, L = O.seviye;
    const cw = 11, ch = 8, sol = 30, ust = 58, W = sol + C.length * cw + 4, H = ust + L.length * ch + 4;
    let g = '';
    C.forEach(([a, b], j) => { g += `<text transform="translate(${sol + j * cw + cw / 2 + 2},${ust - 3}) rotate(-70)" font-size="7.5" fill="var(--muted)">${KIS[a]}·${KIS[b]}</text>`; });
    L.forEach((lv, i) => { if (lv % 5 === 0 || i === 0) g += `<text x="${sol - 3}" y="${ust + i * ch + 6.5}" font-size="7.5" text-anchor="end" fill="var(--muted)">${lv}</text>`; });
    M.forEach((r, i) => r.forEach((v, j) => { if (v == null) return; const x = sol + j * cw, y = ust + i * ch, dis = v < D.bant[0] || v > D.bant[1];
      g += `<rect x="${x}" y="${y}" width="${cw - 1}" height="${ch - 1}" fill="${renk(v)}"${dis ? ' stroke="var(--text)" stroke-width="1.2"' : ''}/>`;
      if (dis) g += `<circle cx="${x + cw / 2 - .5}" cy="${y + ch / 2 - .5}" r="1.6" fill="var(--text)"/>`; }));
    g += `<rect id="isisec" x="-20" y="-20" width="${cw + 1}" height="${ch + 1}" fill="none" stroke="var(--gold)" stroke-width="2"/>`;
    kap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W * 1.15}" style="max-width:none;width:min(100%,${Math.round(W * 1.9)}px);height:auto;touch-action:manipulation" role="img" aria-label="${esc(O.ad)} ${esc(O.katman_ad[S.kat])} ısı haritası: satır seviye, sütun eşleşme">${g}<text x="2" y="10" font-size="8" fill="var(--muted)">Sv ↓ / eşleşme →</text></svg>`;
    const svg = kap.querySelector('svg');
    const sec = (i, j) => { const v = M[i]?.[j]; if (v == null) return; const [a, b] = C[j], bv = O.beraberlik[k][i][j]; S.sec = [i, j];
      const r = svg.querySelector('#isisec'); r.setAttribute('x', sol + j * cw - 1); r.setAttribute('y', ust + i * ch - 1);
      const dis = v < D.bant[0] || v > D.bant[1];
      bilgi.innerHTML = `<b>Sv ${L[i]}</b> · ${esc(D.uzmanlik_ad[a])} → ${esc(D.uzmanlik_ad[b])} · ${esc(O.katman_ad[S.kat])}: <b>%${tr(v)}</b> (${esc(D.uzmanlik_ad[b])} %${tr(Math.round((100 - v) * 10) / 10)}; beraberlik %${tr(bv)})${dis ? ' · <b style="color:var(--bad)">%25–75 BANDI DIŞINDA</b>' : ' · bant içinde'}`; };
    svg.addEventListener('click', e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); const j = Math.floor((q.x - sol) / cw), i = Math.floor((q.y - ust) / ch); if (i >= 0 && j >= 0 && i < L.length && j < C.length) sec(i, j); });
    if (S.sec) sec(...S.sec); else bilgi.innerHTML = 'Bir hücreye dokunun: değer, eşleşme ve beraberlik oranı burada görünür.';
  }

  function cizgi(kap, bilgi, mod) {
    const O = D[S.olc], L = O.seviye, U = D.uzmanlik; const ser = mod === 'ikisi' ? O.uzman : O.uzmanKat[O.katman[+mod]];
    const tum = U.flatMap(u => ser[u]).filter(x => x != null); const lo = Math.floor(Math.min(35, ...tum) / 5) * 5, hi = Math.ceil(Math.max(65, ...tum) / 5) * 5;
    const W = 360, H = 230, sl = 30, sr = 8, st = 10, sb = 24, X = i => sl + (L[i] - L[0]) / (L[L.length - 1] - L[0]) * (W - sl - sr), Y = v => st + (hi - v) / (hi - lo) * (H - st - sb);
    const pal = KAT[document.documentElement.dataset.tema === 'acik' ? 'acik' : 'koyu'];
    let g = `<rect x="${sl}" y="${Y(55)}" width="${W - sl - sr}" height="${Y(45) - Y(55)}" fill="var(--grid)" opacity=".6"/>`;
    for (let v = lo; v <= hi; v += 5) g += `<line x1="${sl}" x2="${W - sr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${sl - 4}" y="${Y(v) + 3}" font-size="8" text-anchor="end" fill="var(--muted)">${v}</text>`;
    g += `<line x1="${sl}" x2="${W - sr}" y1="${Y(50)}" y2="${Y(50)}" stroke="var(--muted)" stroke-dasharray="3 3"/>`;
    L.forEach((lv, i) => { if (lv % 5 === 0) g += `<text x="${X(i)}" y="${H - 8}" font-size="8" text-anchor="middle" fill="var(--muted)">${lv}</text>`; });
    U.forEach((u, s) => { const d = ser[u].map((v, i) => v == null ? '' : (i && ser[u][i - 1] != null ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(''); g += `<path data-u="${u}" d="${d}" fill="none" stroke="${pal[s]}" stroke-width="2" stroke-linejoin="round"/>`; });
    if (mod === 'ikisi' && O.isaret) for (const [lv, o] of Object.entries(O.isaret)) { const i = L.indexOf(+lv); if (i < 0) continue; for (const u of Object.keys(o)) { const s = U.indexOf(u); if (s < 0 || ser[u][i] == null) continue; g += `<circle cx="${X(i)}" cy="${Y(ser[u][i])}" r="4.5" fill="none" stroke="var(--text)" stroke-width="1.6"><title>${esc(D.uzmanlik_ad[u])} Sv ${lv}: özet dosyasında aralık dışı (!)</title></circle>`; } }
    g += `<line id="imlec" x1="-9" x2="-9" y1="${st}" y2="${H - sb}" stroke="var(--text)" stroke-width="1" opacity=".6"/>`;
    kap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:760px;height:auto;touch-action:pan-y" role="img" aria-label="Uzmanlık ortalama puanı, seviyeye göre">${g}</svg>
      <div class="lejant">${U.map((u, s) => `<span><i style="background:${pal[s]}"></i>${esc(D.uzmanlik_ad[u])}</span>`).join('')}<span>gri şerit = %45–55 (görsel kılavuz)</span>${mod === 'ikisi' && O.isaret ? '<span>○ = özet dosyasında “!” (uzmanlık aralığı dışı)</span>' : ''}</div>`;
    const svg = kap.querySelector('svg');
    const goster = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); let i = Math.round((q.x - sl) / (W - sl - sr) * (L.length - 1)); i = Math.max(0, Math.min(L.length - 1, i));
      svg.querySelector('#imlec').setAttribute('x1', X(i)); svg.querySelector('#imlec').setAttribute('x2', X(i));
      bilgi.innerHTML = `<b>Sv ${L[i]}</b>: ` + U.map((u, s) => [u, ser[u][i], s]).sort((a, b) => b[1] - a[1]).map(([u, v, s]) => `<span style="white-space:nowrap"><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${pal[s]}"></i> ${esc(D.uzmanlik_ad[u])} %${tr(v)}</span>`).join(' · '); };
    svg.addEventListener('pointermove', goster); svg.addEventListener('click', goster);
    bilgi.textContent = 'Grafiğe dokunun ya da üzerinde gezinin: o seviyedeki sekiz uzmanlığın puanı.';
  }

  window.KDENGE = { ciz(kok) {
    kok.innerHTML = `<p>Her hücre, satırdaki seviyede (Sv 12–65) sütundaki eşleşmenin <b>ilk uzmanlığının</b> ikinciye karşı puanıdır: (zafer + beraberlik/2) ÷ savaş. 200 tohum × 4 = 800 savaş/hücre. <b>%50 = denk</b> (gri); mavi = ilk uzmanlık kaybediyor, kırmızı = kazanıyor. <b>%25–75 bandı dışı</b> hücreler ayrıca çerçeve + noktayla işaretli.</p>
      <div class="denetim" role="group" aria-label="Ölçüm"><button type="button" data-o="r28">R28 (olağan kurulum)</button><button type="button" data-o="r29">R29 (en iyi yanıt kurulumları)</button></div>
      <div class="denetim" role="group" aria-label="Ekipman kademesi" id="katdug"></div>
      <div class="lejant" aria-hidden="true" style="align-items:center"><span>%0</span><span id="isilejant" style="flex:0 0 160px;height:12px;border-radius:3px"></span><span>%100</span><span>· 25 ve 75 dışı: ▣•</span></div>
      <div class="bilgi-kutu" id="isibilgi" aria-live="polite"></div><div class="isi-kap" id="isikap"></div>
      <p class="kucuk" id="isisayim"></p>
      <details><summary class="dug">Bant dışı hücrelerin listesi (tablo görünümü)</summary><div id="isitablo"></div></details>
      <h3>Uzmanlık ortalamaları (seviye boyunca)</h3><div class="denetim" role="group" aria-label="Çizgi kademesi" id="cizdug"></div>
      <div class="bilgi-kutu" id="cizbilgi" aria-live="polite"></div><div class="isi-kap" id="cizkap"></div>
      <p class="kaynak" id="isikaynak"></p>`;
    let cmod = 'ikisi';
    const yenile = () => {
      const O = D[S.olc]; kok.querySelector('#isilejant').style.background = `linear-gradient(90deg,${renk(20)},${renk(35)},${renk(50)},${renk(65)},${renk(80)})`; kok.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.o === S.olc)));
      kok.querySelector('#katdug').innerHTML = O.katman_ad.map((a, i) => `<button type="button" data-k="${i}" aria-pressed="${i === S.kat}">${esc(a)}</button>`).join('');
      kok.querySelector('#cizdug').innerHTML = [['ikisi', 'İki kademe birlikte'], ...O.katman_ad.map((a, i) => [String(i), a])].map(([v, a]) => `<button type="button" data-c="${v}" aria-pressed="${v === cmod}">${esc(a)}</button>`).join('');
      isiHarita(kok.querySelector('#isikap'), kok.querySelector('#isibilgi'));
      cizgi(kok.querySelector('#cizkap'), kok.querySelector('#cizbilgi'), cmod);
      const dis = []; O.katman.forEach((k, ki) => O.deger[k].forEach((r, i) => r.forEach((v, j) => { if (v != null && (v < D.bant[0] || v > D.bant[1])) dis.push([O.seviye[i], O.katman_ad[ki], O.ciftler[j], v]); })));
      kok.querySelector('#isisayim').textContent = `${O.ad}: ${O.sayim.hucre} eşleşme hücresinden ${O.sayim.disari_25_75} tanesi %25–75 bandı dışında (iki kademe).`;
      kok.querySelector('#isitablo').innerHTML = dis.length ? `<div class="tablo"><table><thead><tr><th>Sv</th><th>Kademe</th><th>Eşleşme</th><th class="say">Puan %</th></tr></thead><tbody>${dis.sort((a, b) => a[0] - b[0]).map(r => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td><td>${esc(D.uzmanlik_ad[r[2][0]])} → ${esc(D.uzmanlik_ad[r[2][1]])}</td><td class="say">${tr(r[3])}</td></tr>`).join('')}</tbody></table></div>` : '<p>Bant dışı hücre yok.</p>';
      kok.querySelector('#isikaynak').innerHTML = `Kaynak dosya: <code>${esc(O.dosya)}</code> (sha256 ${esc(O.sha256.slice(0, 16))}…) · kaynak commit: <code>${esc(O.kaynak_commit || D.r28.kaynak_commit || '?')}</code>${O.kaynak_commit ? '' : ' (R29 dosyası commit taşımıyor; aynı kabul kaynağı)'} · komut: <code>${esc(O.komut)}</code> · ${esc(O.aciklama)} · veri üretimi ${esc(D.uretim)} (<code>node tools/kabul/denge_veri.mjs</code>)`;
    };
    kok.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) { S.olc = b.dataset.o; S.sec = null; S.kat = Math.min(S.kat, D[S.olc].katman.length - 1); yenile(); } else if (b.dataset.k) { S.kat = +b.dataset.k; yenile(); } else if (b.dataset.c) { cmod = b.dataset.c; yenile(); } });
    K.dinle(() => { if (kok.isConnected) { const t = document.documentElement.dataset.tema; if (t !== kok.dataset.t) { kok.dataset.t = t; yenile(); } } }); kok.dataset.t = document.documentElement.dataset.tema;
    yenile();
  } };
})();
