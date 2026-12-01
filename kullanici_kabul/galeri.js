/* Korant kabul paketi — ayrıntılı galeri. Bölümler yalnız açılınca çizilir, sayfa sayfa (tembel görseller). */
(function () {
  'use strict';
  const K = window.KABUL, M = window.KABUL_MEDYA || {}, esc = K.esc, $ = s => document.querySelector(s);
  const E = M.ekranlar || [], A = M.anim || {};
  const SAYFA = 12;
  const halkAd = h => h === 'ocak' ? 'Kragmir' : h === 'sancak' ? 'Elentha' : '';
  const DURUM = { uygun: 'P35: uygun', duzeltildi: 'P35: düzeltildi', duzeltildi_son: 'P35: son turda düzeltildi' };
  // Ekran öğesi → galeri öğesi (boyut seçimine göre)
  const ekranOge = (e, boy) => ({ id: 'EKRAN:' + e.id + ':' + boy, baslik: `${e.baslik} — ${halkAd(e.halk)} ${boy === '880' || !e.g667 ? '880×406' : '667×375'}${boy === '667' && !e.g667 ? ' (ek ekran: yalnız 880)' : ''}`, kucuk: e.g667 || e.g880, orta: boy === '880' ? (e.g880 || e.g667) : (e.g667 || e.g880), halk: e.halk,
    aciklama: [e.oyun ? 'Oyunda: ' + esc(e.oyun) : '', e.durum ? esc(DURUM[e.durum] || e.durum) : (e.ad.startsWith('Ek_') ? 'Ek ekran (P35 listesinde yok)' : ''), e.not ? 'P35 notu: ' + esc(e.not) : ''].filter(Boolean).join(' · '), kaynak: 'tools/kabul/cek_ekran.js → güncel oyun, ' + (boy === '880' ? '880×406' : '667×375'), eksik: !(e.g880 || e.g667) });
  const ekranFiltre = f => E.filter(f);
  const BOLUM = [
    { id: 'ekranlar', baslik: 'Bütün ekranlar (güncel çekim)', aciklama: `docs/fable/P35_KARSILASTIRMA.json'daki 108 referansın hepsi (53 ekran × 2 halk + 2 ortak açılış ekranı; ortak ekranlar burada iki halkta ayrı çekildi → 110 çekim, her biri 880×406 ve 667×375) + 8 etkinlik/mod ekranı × 2 halk (yalnız 880×406). 880×406 = sizin telefonunuzun mantıksal boyutu.`, ekran: () => E },
    { id: 'acilis', baslik: 'Açılış, sunucu seçimi, karakter oluşturma', aciklama: 'Yükleme → sunucu seçimi → karakter oluşturma → karakter seçme → öğretici orman.', ekran: () => ekranFiltre(e => /^(Ortak_Yukleme|Ortak_Sunucu_Secimi|Karakter_Olusturma|Karakter_Secme|Ogretici_Orman)$/.test(e.ad)) },
    { id: 'hud', baslik: 'Nihai HUD, menüler ve savaş ekranları', aciklama: 'Başkent HUD V2.1, Yemin Pazarı, Klan Obası, menü çekmecesi, derli toplu pencereler, VS / savaş içi / sonuç ve raporlar.', ekran: () => ekranFiltre(e => /^(Baskent_Ana_Ekran_HUD|Yemin_Pazari_HUD|Klan_Obasi_HUD|Menu_Cekmecesi|Posta|Arkadaslar|Bildirimler|Ayarlar_Grafik_Onizleme|Karakter_Ustalik|Yetenekler_Agac|Bagimsiz_Canta|Savas_Oncesi_VS|Savas_Ici_Minimum_HUD|Savas_Sonucu_Zafer|Ek_Raporlar)$/.test(e.ad)) },
    { id: 'etkinlik', baslik: 'Etkinlikler, PvE ve Meydan', aciklama: 'Kapı (bölgeler, zindanlar, etkinlikler), Dünya Baskını, Sancak/Anıt Savaşı, Hisar, Kül Kulesi, Gök Yarığı, Avcı Seferi, Kristal Nöbeti, Meydan.', ekran: () => ekranFiltre(e => /^(PVE_|Ek_(?!Raporlar)|Kristal_Nobeti|Meydan_)/.test(e.ad)) },
    { id: 'animasyon', baslik: 'Animasyon ve savaş efektleri', aciklama: 'Gerçek tarayıcıda gerçek savaştan kaydedilmiş kısa videolar (iki halk), savaş efekti şeritleri (canlı oynatılır) ve kahraman poz şeritleri.', ozel: 'anim' },
    ...(M.galeri || []).map(b => ({ id: b.id, baslik: b.baslik, aciklama: b.aciklama, ogeler: b.ogeler })),
  ];
  $('#galnav').innerHTML = BOLUM.map(b => `<a href="#${b.id}">${esc(b.baslik.split(/[,(]/)[0])}</a>`).join('');
  $('#bolumler').innerHTML = BOLUM.map(b => `<section class="bolum" id="${b.id}"><details><summary><h2>${esc(b.baslik)}</h2></summary><div class="ic"><p class="kucuk">${esc(b.aciklama || '')}</p><div class="govde"></div></div></details></section>`).join('');
  $('#temadug').onclick = () => K.temaDegis();

  function izgara(kok, ogeler, bolumAd, sec) {
    let s = 0; const n = Math.ceil(ogeler.length / SAYFA) || 1; const kap = document.createElement('div'); kok.append(kap);
    const ciz = () => { const parca = ogeler.slice(s * SAYFA, (s + 1) * SAYFA);
      kap.innerHTML = `<div class="izgara ${sec?.genis ? 'genis' : ''}">${parca.map((o, i) => `<figure><button type="button" class="resim" data-i="${s * SAYFA + i}" aria-label="Büyüt: ${esc(o.baslik)}">${o.eksik ? '<div class="kucuk" style="padding:20px">çekim yok</div>' : `<img loading="lazy" decoding="async" src="${esc(o.kucuk)}" alt="${esc(o.baslik)}">`}</button><figcaption>${o.halk ? `<span class="etiket ${o.halk}">${halkAd(o.halk)}</span> ` : ''}${esc(o.baslik)}${(K.al(o.id) || {}).d ? ' ✓' : ''}</figcaption></figure>`).join('')}</div>
        <div class="sayfa">${n > 1 ? `<button type="button" data-s="-1" ${s ? '' : 'disabled'}>‹ Önceki</button><span class="kucuk">Sayfa ${s + 1} / ${n} · ${ogeler.length} öğe</span><button type="button" data-s="1" ${s < n - 1 ? '' : 'disabled'}>Sonraki ›</button>` : `<span class="kucuk">${ogeler.length} öğe</span>`}</div>`; };
    kap.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { s = Math.max(0, Math.min(n - 1, s + +b.dataset.s)); ciz(); kap.scrollIntoView({ block: 'start' }); return; }
      if (b.dataset.i != null) K.ac(ogeler.map(o => ({ src: o.orta, baslik: o.baslik, aciklama: o.aciklama || (o.not ? esc(o.not) : ''), kaynak: o.kaynak, id: o.id, bolum: 'Galeri › ' + bolumAd, video: o.video, poster: o.poster })), +b.dataset.i); });
    ciz(); return { yenile: ciz };
  }

  function ekranBolumu(kok, b) {
    const f = { halk: 'hepsi', boy: '880' };
    kok.innerHTML = `<div class="denetim" role="group" aria-label="Halk"><button type="button" data-h="hepsi" aria-pressed="true">İki halk</button><button type="button" data-h="sancak" aria-pressed="false">Elentha</button><button type="button" data-h="ocak" aria-pressed="false">Kragmir</button></div>
      <div class="denetim" role="group" aria-label="Boyut"><button type="button" data-b="880" aria-pressed="true">880×406</button><button type="button" data-b="667" aria-pressed="false">667×375</button></div><div class="ekr"></div>`;
    const ciz = () => { const l = b.ekran().filter(e => f.halk === 'hepsi' || e.halk === f.halk).map(e => ekranOge(e, f.boy)); const k = kok.querySelector('.ekr'); k.innerHTML = ''; izgara(k, l, b.baslik); };
    kok.addEventListener('click', e => { const x = e.target.closest('[data-h],[data-b]'); if (!x) return; if (x.dataset.h) f.halk = x.dataset.h; if (x.dataset.b) f.boy = x.dataset.b; kok.querySelectorAll('[data-h]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.h === f.halk))); kok.querySelectorAll('[data-b]').forEach(y => y.setAttribute('aria-pressed', String(y.dataset.b === f.boy))); ciz(); });
    ciz();
    const ck = M.cekim || {}; const notu = Object.entries(ck).map(([h, c]) => `${halkAd(h)}: ${esc((c.tarih || '').slice(0, 16).replace('T', ' '))} UTC, tarayıcı hatası ${c.hata}`).join(' · ');
    if (notu) kok.insertAdjacentHTML('beforeend', `<p class="kaynak">Çekim: ${notu}. Kayıt hazırlığı yerel deneme komutlarıyla (Sv 53, deneme eşyası; kurallar değişmez).</p>`);
  }

  function animBolumu(kok) {
    const V = A.videolar || [], F = A.efektler || [], P = A.pozlar || [];
    kok.innerHTML = `<h3>Savaş videoları (${V.length})</h3>${V.length ? '' : '<p class="uyari">Video çekimi bu pakette yok (tools/kabul/cek_video.js çalıştırılmadı ya da başarısız oldu).</p>'}<div class="vid"></div>
      <h3>Savaş efekti şeritleri (${F.length}, canlı)</h3><p class="kucuk">Oyunun efekt şeritleri (12 kare) tarayıcıda kare kare oynatılır. Kaynak: js/vfx-png.js.</p><div class="izgara genis">${F.map(f => `<figure class="vfx"><div class="sprite" role="img" aria-label="${esc(f.baslik)}" style="background-image:url('${esc(f.gorsel)}');--kare:${f.kare};--sure:${(f.kare / 24).toFixed(2)}s"></div><figcaption>${esc(f.baslik)}</figcaption></figure>`).join('')}</div>
      <h3>Kahraman poz şeritleri (${P.length})</h3><p class="kucuk">Soldan: ${esc((P[0]?.pozlar || []).join(' · '))}. Kaynak: js/b2d-sancak.js, js/b2d-ocak.js.</p><div class="pz"></div><div id="w-anim"></div>`;
    izgara(kok.querySelector('.vid'), V.map(v => ({ id: v.id, baslik: v.baslik, kucuk: v.poster, orta: v.poster, video: v.dosya, poster: v.poster, halk: v.halk, kaynak: v.kaynak, aciklama: [v.vs ? 'VS: ' + esc(v.vs.slice(0, 120)) : '', v.sonuc ? 'Sonuç: ' + esc(v.sonuc) : '', v.sinif ? 'Sınıf: ' + esc(v.sinif) : ''].filter(Boolean).join(' · ') })), 'Animasyon');
    izgara(kok.querySelector('.pz'), P.map(p => ({ id: p.id, baslik: p.baslik, kucuk: p.gorsel, orta: p.gorsel, halk: p.halk, kaynak: 'poz şeridi' })), 'Poz şeritleri', { genis: false });
    kok.querySelector('#w-anim').append(K.widget('GALERI-ANIM', 'Animasyon ve efekt önizlemeleri (genel)', 'Galeri › Animasyon'));
  }

  const cizildi = new Set();
  function ac(id) { const sec = document.getElementById(id); if (!sec) return; const d = sec.querySelector('details'); d.open = true; }
  for (const b of BOLUM) { const sec = document.getElementById(b.id), d = sec.querySelector('details'), g = sec.querySelector('.govde');
    d.addEventListener('toggle', () => { if (!d.open || cizildi.has(b.id)) return; cizildi.add(b.id);
      if (b.ekran) ekranBolumu(g, b); else if (b.ozel === 'anim') animBolumu(g); else { izgara(g, b.ogeler, b.baslik, { genis: true }); g.append(K.widget('GALERI-' + b.id.toUpperCase(), b.baslik + ' (genel)', 'Galeri')); } }); }
  const hash = () => { const h = location.hash.slice(1); if (h) { ac(h); setTimeout(() => document.getElementById(h)?.scrollIntoView(), 30); } };
  window.addEventListener('hashchange', hash); hash(); if (!location.hash) ac('ekranlar');
  const sayac = () => { const v = Object.values(K.hepsi()); const s = { onay: 0, duzeltme: 0, not: 0 }; v.forEach(x => x.d && s[x.d]++); $('#sayac').textContent = `Kararlarım: ${s.onay} onay · ${s.duzeltme} düzeltme · ${s.not} not`; };
  K.dinle(sayac); sayac();
  $('#altbilgi').textContent = `Medya üretimi ${M.uretim || ''} · node tools/kabul/uret.mjs`;
})();
