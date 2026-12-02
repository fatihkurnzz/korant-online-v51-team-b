// Açılış: hesabı sunucudan al; karakteri yoksa oluşturmaya, varsa karakter seçme ekranına (sonra başkente) gir.
// İskeletli modeller (models/, ~0,9 MB) başkente varıştan sonra boşta yüklenir (P28 yuk-2; modelleriErtele). Kapatmak için: Profil → Grafik: Düşük ya da ?hd=0.
// Grafik kademesi (gfx.js) Düşük ise (oyuncu seçtiyse ya da cihaz zayıfsa) modeller hiç indirilmez.
// Dosyası olmayan birim (ve modelsiz deneme derlemesi) koddan üretilen prosedürel modelle çizilir.
//
// İki aşamalı açılış (docs/fable/PERFORMANS.md): bu modül yalnız ilk dokunulabilir ekranın (yükleme + sunucu seçimi) gereklerini
// statik olarak içe aktarır. Oyunun geri kalanı (oyun-yukle.js: arayüz, savaş, dünya …) sunucu seçimi ekranı çizilirken ya da
// açılış görseli inince arkada iner; "Oyuna gir"e basılınca beklenir (düğme "Yükleniyor..." gösterir) ve ardından akış eskisiyle
// birebir aynıdır. Paketli yayında (index.html, tools/paket/paketle.mjs) ikinci aşama window.DD_PAKET.oyun dosyasıdır.
import { showStart, startNote } from './ui-acilis.js'; // açılış: sunucu seçimi ve giriş
import { initI18n } from './i18n.js';
import { ipucu } from './yukleme-metin.js'; // P33: GPT ipuçları (açılış yüklemesi)
import { initAudio } from './audio.js';
import { resolveGfx } from './gfx.js';
import './orient.js'; // yatay kilit / döndürme: ilk ekran da doğru ölçüde çizilsin

/** Oyunun geri kalanı (2. aşama). Kaynak kipinde oyun-yukle.js, paketli yayında DD_PAKET.oyun (içerik karmalı ad; sayfaya göre yol).
 *  Paketin statik içe aktardığı ayrı veri dosyaları (DD_PAKET.on: three.js, görsel veri modülleri) paketle AYNI anda istenir
 *  (modulepreload); yoksa ancak paket inip ayrıştırılınca istenirlerdi (bir tur daha bekleme). */
const oyunYukle = () => {
  const P = window.DD_PAKET;
  if (!P?.oyun) return import('./oyun-yukle.js');
  for (const u of P.on || []) { const l = document.createElement('link'); l.rel = 'modulepreload'; l.href = u; document.head.appendChild(l); }
  return import(new URL(P.oyun, document.baseURI).href);
};

// Ses: dokunuş dinleyicileri ilk ekrandan itibaren takılı olsun (iOS bağlamı yalnız dokunuş içinde açar). ui-ses.js de çağırır; tek sefer kurulur.
initAudio();

// Düşük grafik kademesi (html.gfx-low) ilk ekranda da geçerli olsun: açılış canlandırmaları ve kıvılcımlar bu sınıfa bakar.
// Kademe engine3d.js ile AYNI girdilerden hesaplanır (gfx.js resolveGfx: ?gfx, kayıtlı seçim, cihaz ipuçları + ekran kartı adı);
// engine3d/ui-kaplama 2. aşamada aynı sonucu yeniden yazar. Burada yalnız sınıf konur, gfx.js durumu değiştirilmez.
{
  let gpu = '';
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2', { powerPreference: 'high-performance' }) || c.getContext('webgl', { powerPreference: 'high-performance' });
    if (gl) { const e = gl.getExtension('WEBGL_debug_renderer_info'); gpu = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ''); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  } catch { }
  let q = null; try { q = new URLSearchParams(location.search).get('gfx'); } catch { }
  const LS = { get(k) { try { return localStorage.getItem(k); } catch { return null; } } };
  const { tier } = resolveGfx(LS, { gpu, memory: navigator.deviceMemory, cores: navigator.hardwareConcurrency, dpr: window.devicePixelRatio, mobile: !!window.matchMedia?.('(pointer: coarse)').matches, saveData: !!navigator.connection?.saveData }, q);
  document.documentElement.classList.toggle('gfx-low', tier === 'low' || tier === 'min');
}

/** İskeletli modelleri (models/, ≈0,9 MB) ilk 3B ihtiyaca erteler: 2B başkent açıldıktan 6 sn sonra boşta (ya da en geç 60 sn). */
function modelleriErtele(preloadModels) {
  let bitti = false, mo = null;
  const yukle = () => { if (bitti) return; bitti = true; mo?.disconnect(); preloadModels().then(n => { window.DD_RIGGED = n > 0; }, () => {}); };
  const sonra = () => setTimeout(() => (window.requestIdleCallback || (f => f()))(yukle), 6000);
  mo = new MutationObserver(() => { if (document.documentElement.dataset.hub2d) { mo.disconnect(); sonra(); } });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-hub2d'] });
  setTimeout(yukle, 60000);
}

/** 2. aşamanın başlama anı: sunucu seçimi ekranı çizildi (#loading.ready) ya da ilk ekran görselleri (sunucu seçimi görselleri, ardından
 *  yükleme ekranı görseli) indi — hangisi önce. Böylece ilk ekranın kendi indirmeleri oyun kodu ile bant genişliği paylaşmaz. */
function ilkEkranBosaldi(L) {
  return new Promise(r => {
    if (!L || L.classList.contains('ready')) return r();
    const root = document.documentElement; let im = null;
    const bak = () => {
      if (L.classList.contains('ready')) { mo.disconnect(); return r(); }
      if (!im && !root.classList.contains('ld-bekle')) { im = new Image(); im.onload = im.onerror = () => { mo.disconnect(); r(); }; im.src = 'img/korant-acilis.jpg'; } // CSS'in de istediği görsel (aynı adres)
    };
    const mo = new MutationObserver(bak);
    mo.observe(L, { attributes: true, attributeFilter: ['class'] }); mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    bak();
  });
}

/** Paketli yayında ekran görsellerini taşıyan ertelenmiş stil dosyaları (DD_PAKET.css: CSS değişkenleri; ilk ekranda kullanılmaz).
 *  Kaynak kipinde görseller kendi CSS dosyalarının içindedir: boş döner. */
let cssSoz = null;
function ertelenenCss() {
  return (cssSoz ||= Promise.all((window.DD_PAKET?.css || []).map(href => new Promise(r => {
    if (document.querySelector(`link[href="${href}"]`)) return r();
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = () => r(); document.head.appendChild(l);
  }))));
}

/** 2. aşama inemedi (bağlantı koptu ya da dosya yok): ekranda not + "Tekrar yükle" (önbelleği temizleyip yeniler). */
function yuklenemedi(e) {
  const n = document.querySelector('#loading .ld-note');
  startNote(`Oyun dosyaları yüklenemedi (${e?.message || e}). Bağlantını denetleyip yeniden dene.`);
  if (n && !n.querySelector('button')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ld-retry'; b.textContent = 'Tekrar yükle'; b.onclick = () => window.DDLoad?.retry?.(); n.appendChild(b); }
}

(async () => {
  const L = document.getElementById('loading');
  // P33 (GPT yükleme metinleri): açılış yüklemesi sürerken bir ipucu (yükleme ekranı kalkınca kendiliğinden gider). EN: sözlük bu satırdan sonra
  // iner; i18n.js dil uygulanınca gövdeyi yeniden çevirir, ipucu da İngilizceye döner (2 Ara 2026: P33 'EN'de boş' kuralı kalktı).
  try { const ip = ipucu(), F = L?.querySelector('.ld-foot'); if (ip && F && !F.querySelector('.ld-ipucu')) F.insertAdjacentHTML('beforeend', `<div class="ld-ipucu">${ip}</div>`); } catch { }
  const LD = window.DDLoad || { set() {}, fail() {} };
  const say = (t, p) => LD.set(p ?? LD.pct ?? 0, t);
  say('Dil dosyaları yükleniyor', 8);
  await initI18n().catch(() => {}); // kayıtlı dil (dd_lang); İngilizce sözlük yalnızca seçiliyse indirilir
  say('Oyun dosyaları yükleniyor', 14);
  say('Hazır', 100);
  const bas = showStart(); // sunucu seçimi + giriş / oyuna gir (ui-acilis.js)
  // 2. aşama arkada iner; ekran görselleri (ertelenmiş CSS) de ardından. Hata, düğmeye basılınca gösterilir.
  const oyunP = ilkEkranBosaldi(L).then(oyunYukle);
  oyunP.then(ertelenenCss, () => {});
  await bas;
  let M;
  try { M = await oyunP; } catch (e) { yuklenemedi(e); return; }
  const { boot, LOCAL, locked, hasToken, showLogin, preloadModels, ACT, gfx, loadPortraitOverrides, kdGorsel, karakterYukle, kayitKartiYukle } = M;
  const hd = new URLSearchParams(location.search).get('hd');
  const low = !gfx.T.rigged; // engine3d açılışta kademeyi belirledi (kayıt, ?gfx ya da cihaz ipuçları)
  // window.DD_LOCAL: sunucusuz derleme. Deneme linki model taşımaz; uygulama derlemesi (DD_MODELS) taşır.
  // P26 O15 (açılış yükü): sunucu seçimi yalnız çekirdek JS + p23-sunucu görselleriyle açılır. Karakter ekranının gerekleri
  // (Kül ve Demir kabuğu kd-png, portreler, karakter çizimleri) karakter seçimi/oluşturmadan önce beklenir.
  const rig = (!window.DD_LOCAL || window.DD_MODELS) && (hd === '1' || (hd !== '0' && !low));
  let gerek = null;
  // P28 yuk-2: karakter ekranı paketleri (kd-png, portre-png, karakter-png-veri ≈4,3 MB) sunucu ekranında zamanlayıcıyla önden
  // inmez; yalnız "Oyuna gir"den sonra istenir. İskeletli modeller (yalnız 2B çizimi olmayan yaratıklar) başkente varınca boşta iner.
  const arka = () => (gerek ||= Promise.all([kdGorsel(), loadPortraitOverrides(), karakterYukle(), ertelenenCss()]));
  if (rig) modelleriErtele(preloadModels);
  arka();
  let s;
  if (!hasToken()) { L && (L.hidden = true); await showLogin(); if (L) L.hidden = false; } // sunucuya bağlı derleme: önce hesap
  for (;;) {
    try { s = await boot(); break; }
    catch (e) {
      if (e.code === 'auth') { L && (L.hidden = true); await showLogin('Oturumun sona erdi. Tekrar giriş yap.'); if (L) L.hidden = false; continue; }
      startNote(`${e.message} · Yeniden deneniyor…`); await new Promise(r => setTimeout(r, 3000));
    }
  }
  if (LOCAL) { const { kayitKarti } = await kayitKartiYukle(); L && (L.hidden = true); await kayitKarti(); if (L) L.hidden = false; } // F-001: okunamayan yerel kayıt → kurtarma kartı (karar verilmeden kayıt ezilmez)
  await gerek; // karakter ekranı görselleri hazır (kul-demir.css var(--kdg-…) tanımsızken çizilmesin)
  // P26 O15: seçili karakterin halkına ait başkent paketi (p23-sehir2-*, ≈0,6 MB) karakter ekranı açıkken arkada iner (başkent ilk karesi görselsiz kalmasın)
  { const c = s.chars.find(x => x.id === s.cur) || s.chars[0]; if (c) { (c.race === 'sancak' ? import('./p23-sehir2-sancak.js') : import('./p23-sehir2-ocak.js')).catch(() => {}); import('./v51-hud21-png.js').catch(() => {}); } } // V51 HUD V2.1 parçaları da
  L?.remove();
  if (locked()) return; // yasaklı hesap: oyun açılmaz (ekranı ui-guvenlik.js gösterir)
  // Hesap var → karakter seçme ekranı; karakter yok → oluşturma (ui-karakter.js)
  if (!s.chars.length) ACT.charCreate(); else ACT.charSelect();
  if (LOCAL) console.info('[korant] yerel deneme modu');
})();
