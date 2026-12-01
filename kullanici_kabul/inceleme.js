/* Korant kabul paketi — ana sayfa. Veri: veri/kabul_veri.js (belgeler), veri/medya_veri.js (görsel/ses/video), veri/denge_veri.js. */
(function () {
  'use strict';
  const K = window.KABUL, V = window.KABUL_VERI || {}, M = window.KABUL_MEDYA || {}, esc = K.esc;
  const $ = s => document.querySelector(s);
  const GRUP = {}; // büyük görsel kutusu listeleri
  const resim = (grup, src, baslik, o = {}) => { if (!src) return `<div class="kucuk">(görsel yok)</div>`; const l = (GRUP[grup] ||= []); l.push({ src: o.buyuk || src, baslik, aciklama: o.aciklama, kaynak: o.kaynak, id: o.id, bolum: o.bolum });
    return `<figure><button type="button" class="resim" data-g="${grup}" data-i="${l.length - 1}" aria-label="Büyüt: ${esc(baslik)}"><img loading="lazy" decoding="async" src="${esc(src)}" alt="${esc(baslik)}"></button>${o.alt === false ? '' : `<figcaption>${esc(baslik)}</figcaption>`}</figure>`; };
  document.addEventListener('click', e => { const b = e.target.closest('button.resim[data-g]'); if (b) K.ac(GRUP[b.dataset.g], +b.dataset.i); });
  const tablo = (t0, say) => { if (!t0) return '<p class="kucuk">(tablo bulunamadı)</p>'; const bos = t0.satirlar.length && t0.satirlar.every(r => !r[0]); const t = bos ? { basliklar: t0.basliklar.slice(1), satirlar: t0.satirlar.map(r => r.slice(1)), ust: t0.basliklar[0] } : t0; return (t.ust ? `<div class="bas">${esc(t.ust)}</div>` : '') + `<div class="tablo"><table><thead><tr>${t.basliklar.map((h, i) => `<th class="${say && i ? 'say' : ''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.satirlar.map(r => `<tr>${r.map((c, i) => `<td class="${say && i ? 'say' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
  const kayit = (hedef, id, baslik, bolum, sec) => { const k = K.widget(id, baslik, bolum, sec); const d = document.createElement('div'); d.className = 'madde'; d.innerHTML = `<div class="bas">Kararınız: ${esc(baslik)}</div>`; d.append(k); (typeof hedef === 'string' ? $(hedef) : hedef).append(d); };
  const liste = a => `<ul class="liste">${(a || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const ic = (id, html) => { const e = $(id); e.innerHTML = html; return e; };

  // ---- üst bilgi
  $('#ustbilgi').innerHTML = `Paket üretimi ${esc((V.uretim || '').slice(0, 16).replace('T', ' '))} UTC · kaynak <code>${esc((V.git?.head || '?').slice(0, 10))}</code> (${esc(V.git?.dal || '')}) · ekran çekimleri ${esc((M.uretim || '').slice(0, 10))}`;
  if (!K.kalici()) $('#depouyari').innerHTML = ' <b style="color:var(--bad)">Bu tarayıcı yerel depolamaya izin vermiyor: seçimleriniz yalnız bu sekme açıkken durur, kapatmadan dışa aktarın.</b>';
  $('#temadug').onclick = () => K.temaDegis();

  // ---- 11. Üç durum
  { const T = V.teknik || {}; const D = T.durum || {};
    const e = ic('#ic11', `<div class="ozet-kart">
      <div class="kart"><div class="kucuk">TEKNİK KABUL (Fable)</div><b class="buyuk">${esc(T.karar || '?')}</b><div class="kucuk">${esc(T.kaynak_dosya || '')}</div></div>
      <div class="kart"><div class="kucuk">KİŞİSEL KULLANICI KABULÜ (bu sayfa)</div><b class="buyuk" id="kisiselOzet">—</b><div class="kucuk">Onay/düzeltme/not sayıları; dışa aktarınca kesinleşir.</div></div>
      <div class="kart"><div class="kucuk">YAYIN ÖNCESİ HUKUKİ GEREKLİLİKLER</div><b class="buyuk">${(V.hukuki || []).length} madde</b><div class="kucuk">Yalnız liste; hukuki tavsiye değildir.</div></div></div>
      <h3>Teknik kabul</h3><p>${esc(T.karar_metni || '')}</p><p class="kaynak">${esc(T.kaynak || '')}</p>
      <div class="yan"><div><div class="bas">Tam kabulü engelleyenler</div>${liste(D.engelleyen)}</div><div><div class="bas">Raporun "Açık kalanlar" bölümü</div>${liste(T.acik_bolum)}</div></div>
      <details><summary class="dug">Açık kayıtlar ve yapılamayanlar</summary><div class="bas">Açık (FABLE_DENETIM_DURUMU.json)</div>${liste(D.acik)}<div class="bas">Yapılmayan / sınırlı</div>${liste(D.yapilmayan)}</details>
      <details><summary class="dug">Bütün bulgular (${(T.hatalar || []).length})</summary><div class="tablo"><table><thead><tr><th>Kimlik</th><th>Önem</th><th>Alan</th><th>Durum</th><th>Bulgu</th></tr></thead><tbody>${(T.hatalar || []).map(h => `<tr><td>${esc(h.id)}</td><td>${esc(h.onem)}</td><td>${esc(h.alan)}</td><td>${h.kapali ? '<span class="etiket ok">kapalı</span> ' : ''}${esc(h.durum.slice(0, 220))}</td><td>${esc(h.bulgu.slice(0, 260))}</td></tr>`).join('')}</tbody></table></div></details>
      <p class="kucuk">Bu bölüm <code>docs/fable/FABLE_NIHAI_RAPOR.md</code> ("Karar" satırı) ve <code>FABLE_DENETIM_DURUMU.json</code>'dan üretilir; nihai rapor güncellenince <code>node tools/kabul/uret.mjs</code> yeniden çalıştırılır.</p>
      <h3>Kişisel kullanıcı kabulü</h3><p class="kucuk">Bu sayfadaki bütün onaylarınız: Yashka, ${(V.kararlar || []).length} karar maddesi, önce/sonra, denge, XP, performans, lisans, dinleme ve telefon listesi, galerideki notlar.</p><div id="kisiselListe" class="kucuk"></div>
      <h3>Yayın öncesi hukuki gereklilikler</h3><div class="uyari">Aşağıdaki liste bir hatırlatma listesidir; <b>hukuki değerlendirme ya da tavsiye değildir.</b> Yayın öncesi bir hukukçuyla gözden geçirin.</div>${liste(V.hukuki)}`);
    kayit(e, 'HUKUK', 'Yayın öncesi hukuki gereklilikler listesi', 'Durum'); kayit('#ic11', 'TEKNIK', 'Teknik kabul kararını (Fable) gördüm', 'Durum'); }

  // ---- 1. Yashka
  { const Y = V.yashka || {}; const KY = (M.kanit && M.kanit.yashka) || {};
    const e = ic('#ic1', `<p>${esc(Y.ozet)}</p>` + (Y.baglamlar || []).map(b => `<div class="madde"><h4>${esc(b.ad)}${b.uyari ? ' <span class="etiket o2">uyumsuzluk</span>' : ''}</h4>
      <div class="izgara">${b.gorsel.map(g => resim('yashka', KY[g], g.replace(/^\d+[a-z]?_/, '').replace(/_/g, ' ').replace(/ ocak$/, ' — Kragmir').replace(/ sancak$/, ' — Elentha'), { aciklama: esc(b.not), kaynak: 'docs/fable/kanit/yashka/' + g + '.jpg' })).join('')}</div>
      <p class="${b.uyari ? 'uyari' : 'kucuk'}">${esc(b.not)}</p></div>`).join('') + `<p class="kaynak">Kaynak: ${esc(Y.kaynak)}</p>`);
    kayit(e, 'YASHKA', 'Şaman Yashka nihai görünümü', '1. Yashka', Y.secenekler); }

  // ---- 2. Kararlar
  { const L = (V.kararlar || []).slice().sort((a, b) => a.oncelik - b.oncelik);
    const e = ic('#ic2', `<p class="kucuk">${L.length} madde; öncelik 1 = yayından önce mutlaka. Her maddede bir seçenek işaretleyebilir ve Onay / Düzeltme / Not verebilirsiniz.</p>
      <div class="denetim" role="group" aria-label="Süz"><button type="button" data-f="0" aria-pressed="true">Hepsi</button><button type="button" data-f="1" aria-pressed="false">Öncelik 1</button><button type="button" data-f="2" aria-pressed="false">2</button><button type="button" data-f="3" aria-pressed="false">3</button><button type="button" data-f="k" aria-pressed="false">Kararsızlar</button></div><div id="kararliste"></div>
      <details><summary class="dug">Belgelerde "karar" geçen bütün satırlar (otomatik tarama, ${(V.taranan || []).length})</summary><p class="kucuk">Yukarıdaki listeye girmeyen yeni bir madde çıkarsa burada görünür.</p><ul class="liste">${(V.taranan || []).map(t => `<li><span class="kaynak">${esc(t.dosya)}:${t.satir}</span><br>${esc(t.metin)}</li>`).join('')}</ul></details>`);
    const kl = e.querySelector('#kararliste');
    for (const k of L) { const d = document.createElement('div'); d.className = 'madde'; d.dataset.o = k.oncelik; d.dataset.id = k.id;
      d.innerHTML = `<h4><span class="etiket o${k.oncelik}">Öncelik ${k.oncelik}</span><span class="etiket">${esc(k.alan)}</span> ${esc(k.baslik)}</h4><p>${esc(k.durum)}</p><p class="kaynak">${esc(k.id)} · ${esc(k.kaynak)}</p>`;
      d.append(K.widget(k.id, k.baslik, '2. Kararlar', k.secenekler)); kl.append(d); }
    e.querySelector('.denetim').addEventListener('click', ev => { const b = ev.target.closest('[data-f]'); if (!b) return; e.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      kl.querySelectorAll('.madde').forEach(m => { const f = b.dataset.f; m.classList.toggle('gizli', f === 'k' ? !!(K.al(m.dataset.id) || {}).d : f !== '0' && m.dataset.o !== f); }); }); }

  // ---- 3. Sade açıklamalar
  { const S = V.sade || {}; const k = S.koz || {}, s = S.sur || {};
    const e = ic('#ic3', `<div class="madde"><h4>${esc(k.baslik)}</h4><p><b>Ne değişti?</b> ${esc(k.ne_degisti)}</p><p><b>Oyuncu ne görür?</b> ${esc(k.oyuncu_gorur)}</p><p><b>Neden?</b> ${esc(k.neden)}</p><p><b>Sayılarla:</b> ${esc(k.sayilar)}</p><p class="kaynak">${esc(k.kaynak)}</p><div id="w-koz"></div></div>
      <div class="madde"><h4>${esc(s.baslik)}</h4><div class="tablo"><table><thead><tr><th>Ne değişti</th><th>Oyuncu ne görür</th><th>Neden</th></tr></thead><tbody>${(s.degisiklikler || []).map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div><p><b>Sonuç:</b> ${esc(s.sonuc)}</p><p class="kaynak">${esc(s.kaynak)}</p><div id="w-sur"></div></div>`);
    kayit('#w-koz', 'SADE-KOZ', 'Köz katkı sistemi (açıklama anlaşıldı / onay)', '3. Köz ve Sur'); kayit('#w-sur', 'SADE-SUR', 'Sur Bekçisi ve silah mekanik değişiklikleri', '3. Köz ve Sur'); }

  // ---- 4. Önce / sonra
  { const KN = M.kanit || {}; let h = `<p class="kucuk">"Önce" = düzeltmeden önceki kanıt çekimi, "sonra" = düzeltme turunun çekimi, "bugün" = bu paket için güncel oyundan alınan yeni çekim.</p>`;
    h += `<h3>HUD V2.1 (başkent ana ekranı)</h3>` + (KN.hud || []).map((x, i) => `<div class="madde"><h4>${esc(x.baslik)}</h4><div class="izgara">${resim('hud', x.once, 'Önce')}${resim('hud', x.sonra, 'Sonra (HUD V2.1)')}${x.simdi ? resim('hud', x.simdi, 'Bugün (güncel çekim)') : ''}</div></div>`).join('') + `<div id="w-hud"></div>`;
    h += `<h3>Menüler: derli toplu pencereler (19 pencere modala çevrildi)</h3><p class="kucuk">Levhalar dört boyutta (667 / 880 / 1180 / 1440) yan yana; kaynak docs/fable/MENU_DUZENI.md.</p><div class="izgara">${(KN.menu || []).map(x => resim('menu', x.gorsel, 'Levha ' + x.ad)).join('')}</div><div id="w-menu"></div>`;
    h += `<h3>P35 açık kusurlarının düzeltmesi (B-22)</h3>` + (KN.p35 || []).map(x => `<div class="madde"><h4>${esc(x.baslik)}</h4><p class="kucuk">${esc(x.ne)}</p><div class="yan"><div><div class="bas">Önce: referans (solda) ↔ oyun (sağda), P35 çekimi</div>${resim('p35', x.once, x.baslik + ' — önce', { alt: false })}</div><div><div class="bas">Sonra (düzeltme turu)</div><div class="izgara">${x.sonra.map(s => resim('p35', s.g, `${s.halk === 'ocak' ? 'Kragmir' : 'Elentha'} ${s.boyut}`)).join('')}</div></div></div>${x.simdi.length ? `<div class="bas">Bugün (güncel, 880×406)</div><div class="izgara">${x.simdi.map(s => resim('p35', s.g, (s.halk === 'ocak' ? 'Kragmir' : 'Elentha') + ' bugün')).join('')}</div>` : ''}</div>`).join('') + `<div id="w-p35"></div>`;
    h += `<h3>Öğretici orman: Yashka portresi (B-23)</h3><div class="izgara">${(KN.orman || []).map(x => resim('orman', x.g, x.ad.replace(/_/g, ' '))).join('')}</div>`;
    h += `<h3>Performans: önce / sonra</h3><div class="uyari">${esc(V.perf?.uyari || '')}</div>${tablo(V.perf?.ozet)}<div id="w-perfoz"></div>`;
    const e = ic('#ic4', h); kayit('#w-hud', 'ONCESONRA-HUD', 'HUD V2.1 önce/sonra', '4. Önce/sonra'); kayit('#w-menu', 'ONCESONRA-MENU', 'Derli toplu menüler', '4. Önce/sonra'); kayit('#w-p35', 'ONCESONRA-P35', 'P35 düzeltmeleri (B-22)', '4. Önce/sonra'); kayit('#w-perfoz', 'ONCESONRA-PERF', 'Performans önce/sonra', '4. Önce/sonra'); }

  // ---- 5. Denge (denge.js; bölüm açılınca çizilir)
  { const d = $('#b5 details'); let cizildi = false; const ciz = () => { if (cizildi || !d.open) return; cizildi = true; window.KDENGE ? KDENGE.ciz($('#ic5')) : ($('#ic5').textContent = 'Denge verisi yüklenemedi.'); kayit('#ic5', 'DENGE', 'Savaş dengesi ısı haritaları (R28/R29)', '5. Denge'); }; d.addEventListener('toggle', ciz); if (location.hash === '#b5') { d.open = true; ciz(); } }

  // ---- 6. XP
  { const X = V.xp || {}; const s = X.sonra; let svg = '';
    if (s) { const sat = s.satirlar.map(r => ({ k: r[1], n: r[2], med: +r[3].replace(',', '.'), ort: +r[4].replace(',', '.'), p10: +r[5].replace(',', '.'), p90: +r[6].replace(',', '.'), hedef: +r[8] }));
      const W = 340, H = 30 * sat.length + 40, x0 = 70, x = v => x0 + (v - 24) / (44 - 24) * (W - x0 - 10);
      svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:640px" role="img" aria-label="Kademe başına 65. seviye süresi: P10–P90 aralığı, medyan, ortalama ve hedef"><g font-size="10" fill="currentColor">${[24, 28, 32, 36, 40, 44].map(v => `<line x1="${x(v)}" x2="${x(v)}" y1="14" y2="${H - 20}" stroke="var(--grid)"/><text x="${x(v)}" y="${H - 6}" text-anchor="middle" fill="var(--muted)">${v} gün</text>`).join('')}
        ${sat.map((r, i) => { const y = 30 + i * 30; return `<text x="0" y="${y + 4}">${esc(r.k)}</text><line x1="${x(r.p10)}" x2="${x(r.p90)}" y1="${y}" y2="${y}" stroke="var(--elentha)" stroke-width="6" stroke-linecap="round" opacity=".55"><title>P10–P90: ${r.p10}–${r.p90}</title></line><circle cx="${x(r.med)}" cy="${y}" r="5" fill="var(--elentha)" stroke="var(--chart-bg)" stroke-width="2"><title>medyan ${r.med}</title></circle><path d="M${x(r.ort)} ${y - 6}l5 6-5 6-5-6z" fill="var(--text)"><title>ortalama ${r.ort}</title></path><line x1="${x(r.hedef)}" x2="${x(r.hedef)}" y1="${y - 11}" y2="${y + 11}" stroke="var(--pos)" stroke-width="2.5"><title>hedef ${r.hedef}</title></line>`; }).join('')}</g></svg>
        <div class="lejant"><span><i style="background:var(--elentha);height:6px;opacity:.55"></i>P10–P90</span><span>● medyan</span><span>◆ ortalama</span><span><i style="background:var(--pos);width:3px;height:12px"></i>hedef</span></div>`; }
    const e = ic('#ic6', `<div class="uyari">${esc(X.not)}</div><h3>Sonra: R21 eğrisi, doğrulama (5 bağımsız tohum × 8 uzmanlık)</h3>${svg}${tablo(s, true)}
      <details><summary class="dug">Önce (R20) ve uzmanlık ayrıntısı</summary><h3>Önce: R20</h3>${tablo(X.once, true)}<h3>Uzmanlık başına ortalama gün (sonra)</h3>${tablo(X.uzmanlik, true)}<h3>Uzmanlık başına (önce)</h3>${tablo(X.uzmanlik_once, true)}<h3>XP eğrisi değişikliği (yalnız Sv 21–64)</h3>${tablo(X.egri, true)}<h3>XP kaynak payları</h3>${tablo(X.kaynak_payi)}</details><p class="kaynak">${esc(X.kaynak)}</p>`);
    kayit(e, 'XP', 'XP ve gelişim süreleri', '6. XP'); }

  // ---- 7. Performans
  { const P = V.perf || {}; const e = ic('#ic7', `<div class="uyari kirmizi"><b>${esc(P.uyari)}</b></div><h3>Özet (yavaş 4G, 4× CPU, 667×375, soğuk önbellek, 3 tekrar medyanı)</h3>${tablo(P.ozet)}
    <h3>Soğuk açılış ayrıntısı (ms)</h3>${tablo(P.soguk, true)}<h3>Sıcak açılış (ms)</h3>${tablo(P.sicak, true)}<h3>Kare hızı</h3>${tablo(P.kare)}<h3>30 dakikalık oturumda bellek</h3>${tablo(P.bellek)}
    <h3>Sınırlar</h3>${liste(P.sinirlar)}<p class="kaynak">${esc(P.kaynak)}</p>`); kayit(e, 'PERF', 'Performans sonuçları', '7. Performans'); }

  // ---- 8. Lisans
  { const L = V.lisans || {}; const oz = L.ozet || {}; const renk = { BELGELI: 'var(--ok)', KISMI: 'var(--warn)', LISANS_BELIRSIZ: 'var(--bad)' }; const ad = { BELGELI: 'Belgeli', KISMI: 'Kısmi', LISANS_BELIRSIZ: 'Lisans belirsiz' };
    const cubuk = (o, bas) => { const t = Object.values(o || {}).reduce((a, b) => a + b, 0) || 1; return `<div class="bas">${bas} (toplam ${t})</div><div style="display:flex;height:26px;border-radius:6px;overflow:hidden;gap:2px;margin:4px 0 2px">${['BELGELI', 'KISMI', 'LISANS_BELIRSIZ'].filter(k => o[k]).map(k => `<div style="flex:${o[k]};background:${renk[k]}" title="${ad[k]}: ${o[k]}"></div>`).join('')}</div><div class="lejant">${['BELGELI', 'KISMI', 'LISANS_BELIRSIZ'].map(k => `<span><i style="background:${renk[k]};height:10px;width:10px"></i>${ad[k]}: <b>${(o || {})[k] || 0}</b></span>`).join('')}</div>`; };
    const e = ic('#ic8', `<div class="uyari kirmizi">${esc(L.not)}</div>${cubuk(oz.varlik_basina_kimlik, 'Varlık kimliği başına')}${cubuk(oz.dosya_basina, 'Dosya başına')}
      <div class="tablo"><table><thead><tr><th>Tür</th><th>Belgeli</th><th>Kısmi</th><th>Belirsiz</th></tr></thead><tbody>${Object.entries(oz.tura_gore || {}).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="say">${v.BELGELI || 0}</td><td class="say">${v.KISMI || 0}</td><td class="say">${v.LISANS_BELIRSIZ || 0}</td></tr>`).join('')}</tbody></table></div>
      <h3>Tanımlar</h3>${liste(Object.entries(oz.tanim || {}).map(([k, v]) => ad[k] + ': ' + v))}<h3>Varlık grupları</h3>${tablo(L.gruplar)}<p class="kaynak">${esc(L.kaynak)}</p>`);
    kayit(e, 'LISANS', 'Ses lisans durumlarını gördüm', '8. Lisans'); }

  // ---- 9. Dinleme
  { const D = V.dinleme || {}; const S = M.ses || {};
    const calar = id => { const s = S[id]; if (!s) return `<div class="kucuk">${esc(id)}: pakette yok — oyun içinde dinleyin.</div>`;
      return `<div class="calar"><span class="ad"><b>${esc(id)}</b>${s.metin ? ' — “' + esc(s.metin) + '”' : ''} · ${s.kesit ? `<span class="kesit">KESİT: ilk ${s.sure} sn (tamamı ${s.tam_sure} sn, oyunda)</span>` : `tam (${Math.round(s.sure * 10) / 10} sn)`} · ${esc(s.lisans || '')}${s.kodlama ? ' · ' + esc(s.kodlama) : ''}</span><audio controls preload="none" ${s.dongu ? 'loop' : ''} src="${esc(s.dosya)}"></audio></div>`; };
    const tumu = tur => Object.entries(S).filter(([, s]) => s.tur === tur).map(([id]) => id);
    let h = `<div class="uyari">Hiçbir parça henüz insan kulağıyla dinlenmedi; sayılar ölçümdür. Kulaklık <b>ve</b> telefon hoparlörüyle dinleyin. <b>Müzik parçaları pakette ${esc(String(M.ayar?.kesit_sn || 30))} sn'lik KESİT olarak var</b> (boyut sınırı); açılış müziği, ortam sesleri, SFX ve NPC replikleri TAM uzunlukta. Ortam seslerinden dinleme listesinde adı geçenler özgün dosyanın kopyasıdır; diğerleri boyut sınırı yüzünden paket kopyasında AAC 64k'ya yeniden kodlandı (her çaların yanında yazar). SFX ve NPC replikleri oyundaki tek ses dosyasından (sprite) kesilip paket kopyasında AAC olarak kodlandı. Ortam sesleri döngüde çalar (dikişi duymak için sonuna kadar dinleyin). Kesin ses kalitesi ve dikiş kararı için oyun içinde de dinleyin.</div><p class="kucuk">${esc((D.giris || []).join(' '))}</p>`;
    h += (D.bolumler || []).filter(b => b.maddeler.length || b.grup).map((b, bi) => `<h3>${esc(b.baslik)}</h3>${(b.not || []).map(n => `<p class="kucuk">${esc(n)}</p>`).join('')}${b.maddeler.map(m => `<div class="madde" data-dm="${m.id}"><p><b>${esc(m.id)}.</b> ${esc(m.metin)}</p>${m.sesler.map(calar).join('')}<div class="w"></div></div>`).join('')}${b.grup ? `<details><summary class="dug">Bu bölümdeki bütün sesler (${tumu(b.grup).length})</summary><div class="sesliste">${tumu(b.grup).map(calar).join('')}</div></details>` : ''}`).join('');
    h += `<h3>Müzik: bütün parçalar</h3><details><summary class="dug">${tumu('muzik').length + tumu('eski_muzik').length} parça (kesitler + açılış)</summary><div class="sesliste">${[...tumu('eski_muzik'), ...tumu('muzik')].map(calar).join('')}</div></details><p class="kaynak">${esc(D.kaynak)}</p><div id="w-dinle"></div>`;
    const e = ic('#ic9', h);
    for (const b of D.bolumler || []) for (const m of b.maddeler) e.querySelector(`[data-dm="${m.id}"] .w`).append(K.widget('DINLE-' + m.id, m.metin.slice(0, 90), '9. Dinleme'));
    kayit('#w-dinle', 'DINLE-GENEL', 'Dinleme kabulü — genel sonuç (Tam / Koşullu / Red notu yazın)', '9. Dinleme', ['Tam kabul', 'Koşullu kabul', 'Red']);
    // aynı anda tek ses
    e.addEventListener('play', ev => e.querySelectorAll('audio').forEach(a => { if (a !== ev.target) a.pause(); }), true); }

  // ---- 10. Telefon
  { const e = ic('#ic10', `<p class="kucuk">Gerçek cihaz testi yapılmadı. Bu kısa listeyi kendi telefonunuzda oyunun yayın kopyasıyla deneyin. Onay = sorun yok, Düzeltme = sorun var (ne gördüğünüzü yazın).</p><div id="tlf"></div>`);
    for (const t of V.telefon || []) { const d = document.createElement('div'); d.className = 'madde'; d.innerHTML = `<p><b>${esc(t.id)}.</b> ${esc(t.madde)}</p>`; d.append(K.widget('TELEFON-' + t.id, t.madde.slice(0, 90), '10. Telefon testi')); e.querySelector('#tlf').append(d); } }

  // ---- Galeri bağlantıları
  { const G = M.galeri || [], E = M.ekranlar || [];
    const say = E.filter(x => x.g880).length, eksik = E.filter(x => !x.g880 || (x.p35 && !x.g667)).length;
    const kart = (href, b, a, n, k) => `<a class="madde" style="display:block;text-decoration:none;color:inherit" href="${href}"><h4>${esc(b)} <span class="etiket">${n}</span></h4>${k ? `<img loading="lazy" src="${esc(k)}" alt="" style="width:100%;max-height:120px;object-fit:cover;border-radius:8px">` : ''}<p class="kucuk">${esc(a || '')}</p></a>`;
    ic('#icg', `<p class="kucuk">Her bölüm ayrı açılır ve sayfa sayfa yüklenir. İki halk: Elentha = <span class="etiket sancak">sancak</span>, Kragmir = <span class="etiket ocak">ocak</span>.</p><div class="izgara">
      ${kart('galeri.html#ekranlar', 'Bütün ekranlar (güncel çekim)', `${say} ekran × halk · P35 ekranları 880×406 ve 667×375, ek ekranlar 880×406${eksik ? ` · ${eksik} eksik` : ''}`, say, E.find(x => x.g667)?.g667)}
      ${kart('galeri.html#acilis', 'Açılış, sunucu seçimi, karakter oluşturma', '', E.filter(x => /^(Ortak_|Karakter_Olus|Karakter_Sec|Ogretici)/.test(x.ad)).length, E.find(x => x.ad === 'Karakter_Olusturma')?.g667)}
      ${kart('galeri.html#hud', 'Nihai HUD, menüler, savaş ekranları', '', '', E.find(x => x.ad === 'Savas_Oncesi_VS')?.g667)}
      ${kart('galeri.html#etkinlik', 'Etkinlikler, PvE, Meydan', '', '', E.find(x => x.ad === 'Ek_Sancak_Savasi')?.g667)}
      ${kart('galeri.html#animasyon', 'Animasyon ve savaş efektleri', `${(M.anim?.videolar || []).length} video · ${(M.anim?.efektler || []).length} efekt · ${(M.anim?.pozlar || []).length} poz şeridi`, '', M.anim?.videolar?.[0]?.poster)}
      ${G.map(b => kart('galeri.html#' + b.id, b.baslik, b.aciklama, b.ogeler.length, b.ogeler[0]?.kucuk)).join('')}</div>`); }

  // ---- Dışa aktarma ve sayaç
  const dosyaAdi = () => 'korant_kabul_kararlarim_' + new Date().toISOString().slice(0, 10) + '.txt';
  const durum = m => { $('#disadurum').textContent = m; };
  const kop = async () => durum(await K.kopyala(K.metin()) ? 'Kopyalandı. Bir mesaja yapıştırıp gönderebilirsiniz.' : 'Kopyalanamadı: "Metni göster" ile seçip elle kopyalayın.');
  $('#kopyala').onclick = kop; $('#kopyala2').onclick = kop;
  $('#indir').onclick = $('#indir2').onclick = () => { K.indir(K.metin(), dosyaAdi()); durum('İndirme başlatıldı: ' + dosyaAdi()); };
  $('#goster').onclick = () => { const t = $('#disametin'); t.value = K.metin(); t.classList.remove('gizli'); t.focus(); t.select(); };
  $('#temizle').onclick = () => { if (confirm('Bütün seçimler silinsin mi?')) { K.sil(); location.reload(); } };
  const sayac = () => { const v = Object.values(K.hepsi()); const s = { onay: 0, duzeltme: 0, not: 0 }; v.forEach(x => x.d && s[x.d]++);
    const t = `${s.onay} onay · ${s.duzeltme} düzeltme · ${s.not} not`; $('#sayac').textContent = 'Kararlarım: ' + t; const ko = $('#kisiselOzet'); if (ko) ko.textContent = t;
    const kl = $('#kisiselListe'); if (kl) { const bek = (V.kararlar || []).filter(k => !(K.al(k.id) || {}).d).length; kl.textContent = `Karar maddelerinden ${bek} tanesi henüz yanıtsız.` + (K.al('YASHKA')?.d ? '' : ' Yashka henüz yanıtsız.'); } };
  K.dinle(sayac); sayac();
  $('#altbilgi').innerHTML = `Üretim: <code>node tools/kabul/uret.mjs</code> · veri ${esc(V.uretim || '')} · medya ${esc(M.uretim || '')} · denge ${esc(window.KABUL_DENGE?.uretim || '')}. Bu paket bilgilendirme amaçlıdır; oyunun kendisi değildir.`;
  if (location.hash) { const h = document.querySelector(location.hash); if (h) { const d = h.querySelector('details'); if (d) d.open = true; setTimeout(() => h.scrollIntoView(), 50); } }
})();
