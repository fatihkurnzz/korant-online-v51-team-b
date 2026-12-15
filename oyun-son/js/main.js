import { astraBaslat } from './astra.js';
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
import { initI18n, lang } from './i18n.js';
import { ipucu } from './yukleme-metin.js'; // P33: GPT ipuçları (açılış yüklemesi)
import { initAudio, register, setLoops } from './audio.js';
import { INTRO_DONGU } from './ses-acilis.js'; // 2. tur: açılış müziği 1. aşamadan (ilk dokunuşta başlar)
import { kritikTamam, sonraki, sonrakiTamam, sonrakindenSonra, bosta } from './yukleme-sira.js';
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
// 2. tur: açılış müziği, oyunun geri kalanını beklemeden ilk dokunuşta başlasın (1. turdan önceki zamanlama). ui-ses.js yüklenince yükleme
// ekranı için aynı döngüyü ister (değişiklik yok); yükleme ekranı kalkınca ana ekran müziğine çapraz geçer.
register({ loops: { 'mus.intro': INTRO_DONGU } });
if (document.getElementById('loading')) setLoops(['mus.intro']);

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

/** Tek istek. Sahne yüklenince veya oyuncu hazır olduğunda ikinci aşama açılır. */
function ilkEkranBosaldi(L) {
  const img = L?.querySelector('.dawn-land');
  if (!img || img.complete || L.matches('.basla,.ready')) return Promise.resolve();
  return new Promise(resolve => {
    const done = () => {
      observer.disconnect();
      img.removeEventListener('load', done);
      img.removeEventListener('error', done);
      resolve();
    };
    const observer = new MutationObserver(() => { if (L.matches('.basla,.ready')) done(); });
    observer.observe(L,{attributes:true,attributeFilter:['class']});
    img.addEventListener('load',done);
    img.addEventListener('error',done);
  });
}

/** Paketli yayında ekran görsellerini taşıyan ertelenmiş stil dosyaları (yalnız :root CSS değişkenleri; ilk ekranda kullanılmaz).
 *  DD_PAKET.cssOn: karakter ekranının görselleri (küçük; karakter ekranından önce beklenir). DD_PAKET.css: geri kalanı (karakter
 *  ekranından sonra arkada; fetch + <style> — içerik yalnız data: değişkenleri, göreli adres yok). Kaynak kipinde boş döner. */
const stilEkle = href => new Promise(r => {
  if (document.querySelector(`link[href="${href}"]`)) return r();
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = () => r(); document.head.appendChild(l);
});
let cssOnSoz = null, cssSoz = null;
const karakterCss = () => (cssOnSoz ||= Promise.all((window.DD_PAKET?.cssOn || []).map(stilEkle)));
const ertelenenCss = () => (cssSoz ||= Promise.all((window.DD_PAKET?.css || []).map(href => fetch(href).then(r => (r.ok ? r.text() : Promise.reject(r.status))).then(t => {
  const st = document.createElement('style'); st.dataset.kaynak = href; st.textContent = t; document.head.appendChild(st);
}).catch(() => stilEkle(href)))));

/** 2. tur: ekrandaki görünür <img>'ler bitti ve yazı tipi yüklemesi yok (en çok azami ms) — sıradaki ekranın ön indirmesi bundan sonra. */
const ekranBitti = (azami = 4000) => new Promise(r => { const t0 = performance.now(); const bak = () => { const ok = [...document.querySelectorAll('img')].every(i => !i.offsetParent || i.complete) && document.fonts?.status !== 'loading'; if (ok || performance.now() - t0 > azami) r(); else setTimeout(bak, 150); }; bak(); });

/** 2. aşama yüklenemedi veya grafik motoru başlatılamadı: ekranda neden + "Tekrar yükle". */
function yuklenemedi(e) {
  const webgl = e?.code === 'DD_WEBGL_INIT', en = lang() === 'en';
  console.warn(webgl ? 'WebGL başlatılamadı' : 'Oyun dosyaları yüklenemedi', e);
  window.DDLoad.fail(webgl
    ? (en ? 'The graphics engine (WebGL) could not start. Check WebGL support and hardware acceleration in your browser, then try again.'
      : 'Grafik motoru (WebGL) başlatılamadı. Tarayıcının WebGL desteğini ve donanım hızlandırma ayarlarını denetleyip yeniden dene.')
    : (en ? 'Game files could not be loaded. Check your connection and try again.'
      : 'Oyun dosyaları yüklenemedi. Bağlantını denetleyip yeniden dene.'));
}

(async () => {
  const L = document.getElementById('loading');
  // P33 (GPT yükleme metinleri): açılış yüklemesi sürerken bir ipucu (yükleme ekranı kalkınca kendiliğinden gider). EN: sözlük bu satırdan sonra
  // iner; i18n.js dil uygulanınca gövdeyi yeniden çevirir, ipucu da İngilizceye döner (2 Ara 2026: P33 'EN'de boş' kuralı kalktı).
  try { const ip = ipucu(), F = L?.querySelector('.dawn-controls'); if (ip && F && !F.querySelector('.ld-ipucu')) F.insertAdjacentHTML('beforeend', `<div class="ld-ipucu">${ip}</div>`); } catch { }
  const LD = window.DDLoad || { set() {}, fail() {} };
  const say = (t, p) => LD.set(p ?? LD.pct ?? 0, t);
  say('Dil dosyaları yükleniyor', 8);
  await initI18n().catch(() => {}); // kayıtlı dil (dd_lang); İngilizce sözlük yalnızca seçiliyse indirilir
  say('Oyun dosyaları yükleniyor', 14);
  // Ana çizim yüklenemezse eski afişe dönmeden yerel başlığı koru.
  const art = L?.querySelector('.dawn-land');
  if (art) {
    const fallback = () => {
      art.hidden = true;
      const title = document.createElement('strong');
      title.className = 'dawn-title'; title.textContent = art.alt;
      art.after(title);
    };
    if (art.complete && !art.naturalWidth) fallback();
    else art.addEventListener('error',fallback,{once:true});
  }
  document.documentElement.classList.remove('ld-bekle');
  // İlk düğme ASTRA/kit indirmesini beklemez; yüzde varlıklar tamamlanınca ilerler.
  const astraP = astraBaslat().then(() => { say('Hazır', 100); });
  const bas = showStart(); // açılış resmi ve Oyuna gir (ui-acilis.js)
  // Modül kuruluşu ASTRA'dan sonra kalır (icons.js tek seferlik görsel kurulumu).
  // Ret aynı turda bu zincire ve aşağıdaki hata işleyicisine bağlanır; hata düğmeye basılınca gösterilir.
  const oyunP = Promise.all([astraP, ilkEkranBosaldi(L)]).then(oyunYukle);
  // 2. tur: 2. aşama indiyse ve oyuncu henüz "Oyuna gir"e basmadıysa, karakter ekranının görselleri (karakter stili, seçili karakterin
  // çizimi ve yuva portreleri, sahne zemini; son açılışın ipucuyla) boşta önden iner. Ekranın geri kalanı (Kül ve Demir kabuğu, portreler, diğer
  // ekran görselleri) karakter ekranından sonra.
  let basildi = false;
  oyunP.then(M => bosta(() => { if (!basildi) { karakterCss(); M.karakterEkraniOnYukle?.(null); } }), () => {});
  await bas; basildi = true;
  let M;
  const iz = ad => { try { performance.mark('dd:' + ad); } catch { } }; // 2. tur: ölçüm izleri (tools/perf/akis_olc.js okur)
  iz('tik');
  try { M = await oyunP; } catch (e) { yuklenemedi(e); return; }
  const { boot, LOCAL, locked, preloadModels, ACT, gfx, loadPortraitOverrides, kdGorsel, karakterYukle, kayitKartiYukle, karakterEkraniOnYukle, baskentOnYukle, savasOnYukleKarakter } = M;
  // 2. tur: başkent ilk kez göründükten ve kendi gerekleri (yukleme-sira sonraki) + görünen görselleri bittikten sonra boşta, ilk savaşın
  // gerekleri (kahraman parçası, yaratıklar, VFX, VS görselleri) önden iner — başkentin kendi indirmeleriyle yarışmaz.
  // Başkent "giyinik" sayılır: hub2d + etkin HUD'un parçaları uygulandı (html.k11 = onaylı HUD v11; html.h21 = V2.1 yedeği) ya da en geç 20 sn.
  // (Eskiden yalnız h21 bekleniyordu; v11 varsayılan olduğundan koşul hiç sağlanmıyor ve ilk savaş ön yüklemesi her açılışta 20 sn gecikiyordu.)
  { const R = document.documentElement, giyinik = () => R.dataset.hub2d && (R.classList.contains('k11') || R.classList.contains('h21'));
    const mo = new MutationObserver(() => { if (giyinik()) { mo.disconnect(); clearTimeout(tm); basla(); } });
    let tm = 0; const basla = () => sonraki.then(() => ekranBitti(6000)).then(() => setTimeout(() => bosta(() => savasOnYukleKarakter?.(), 0), 4000));
    mo.observe(R, { attributes: true, attributeFilter: ['data-hub2d', 'class'] });
    new MutationObserver((_, o) => { if (R.dataset.hub2d && !tm) { tm = setTimeout(() => { mo.disconnect(); basla(); }, 20000); o.disconnect(); } }).observe(R, { attributes: true, attributeFilter: ['data-hub2d'] }); }
  const hd = new URLSearchParams(location.search).get('hd');
  const low = !gfx.T.rigged; // engine3d açılışta kademeyi belirledi (kayıt, ?gfx ya da cihaz ipuçları)
  // window.DD_LOCAL: sunucusuz derleme. Deneme linki model taşımaz; uygulama derlemesi (DD_MODELS) taşır.
  // P26 O15 (açılış yükü): sunucu seçimi yalnız çekirdek JS + p23-sunucu görselleriyle açılır. Karakter ekranının gerekleri
  // (Kül ve Demir kabuğu kd-png, portreler, karakter çizimleri) karakter seçimi/oluşturmadan önce beklenir.
  const rig = (!window.DD_LOCAL || window.DD_MODELS) && (hd === '1' || (hd !== '0' && !low));
  // 2. tur (PERFORMANS.md): karakter ekranından önce YALNIZ onun gösterdikleri beklenir (karakter stili, portre adresleri, karakter
  // çizimleri adres dizini; görsellerin kendisi boot'tan sonra hesap durumuna göre). Kül ve Demir kabuğu (ikili paket), diğer ekran
  // görselleri ve ses kümesi karakter ekranı açıldıktan SONRA arkada iner (yukleme-sira.js). İskeletli modeller başkente varınca boşta.
  iz('oyun-hazir');
  const gerek = Promise.all([karakterCss(), loadPortraitOverrides(), karakterYukle()]);
  if (rig) modelleriErtele(preloadModels);
  let s;
  for (;;) {
    try { s = await boot(); break; }
    catch (e) {
      startNote(`${e.message} · Yeniden deneniyor…`); await new Promise(r => setTimeout(r, 3000));
    }
  }
  if (LOCAL) { const { kayitKarti } = await kayitKartiYukle(); L && (L.hidden = true); await kayitKarti(); if (L) L.hidden = false; } // F-001: okunamayan yerel kayıt → kurtarma kartı (karar verilmeden kayıt ezilmez)
  iz('boot');
  await Promise.all([gerek, karakterEkraniOnYukle?.(s)]); // karakter ekranının görselleri indi ve çözüldü (yarım çizilmiş ekran yok)
  iz('kritik');
  L?.remove();
  if (locked()) return; // yasaklı hesap: oyun açılmaz (ekranı ui-guvenlik.js gösterir)
  // Hesap var → karakter seçme ekranı; karakter yok → oluşturma (ui-karakter.js)
  if (!s.chars.length) ACT.charCreate(); else ACT.charSelect();
  iz('karakter-ekrani'); kritikTamam();
  // Karakter ekranı açıldı: sıradaki ekranın (başkent: halkın şehir paketi, HUD parçaları, sahne) gerekleri, ardından Kül ve Demir
  // kabuğu ve diğer ekran görselleri arkada (sıra: önce başkent — oyuncu "Oyuna gir"e basınca bunlar beklenir).
  // Önce karakter ekranının kendi görselleri ve yazı tipleri bitsin (en çok 4 sn), sonra boşta (bant genişliği bu ekranla yarışmasın).
  ekranBitti().then(() => bosta(() => { const c = s.chars.find(x => x.id === s.cur) || s.chars[0]; Promise.resolve(baskentOnYukle?.(c)).catch(() => {}).then(sonrakiTamam); }, 800));
  // Sonra gerekecekler (Kül ve Demir kabuğu, diğer ekran görselleri; ui-ses.js ses kümesi) başkentin gerekleri inince — oyuncu başkente
  // erken girse de önce başkentinkiler iner (aynı dosyalar; bant genişliği paylaşılmaz)
  sonrakindenSonra(() => Promise.all([kdGorsel(), ertelenenCss()]));
  // Bir pencere/modal/savaş açılırsa bunlar hemen gerekir (boşluk beklenmez; zaten indiyse hemen döner)
  { const ac = () => { kdGorsel(); ertelenenCss(); }, el = ['win', 'modal', 'battleUI'].map(id => document.getElementById(id)).filter(Boolean);
    const mo = new MutationObserver(() => { if (el.some(e => !e.hidden)) { mo.disconnect(); ac(); } }); for (const e of el) mo.observe(e, { attributes: true, attributeFilter: ['hidden'] }); }
  if (LOCAL) console.info('[korant] yerel deneme modu');
})();
