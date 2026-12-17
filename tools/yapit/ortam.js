/* Korant Online — Yapıt (Claude Artifact) derlemesinin ortam betiği. KAYNAK: tools/yapit/ortam.js; yapit_cikti/yapit/ortam.js bu dosyadan
 * tools/yapit/uret.mjs ile üretilir (veri yer tutucusu doldurulur). Ana yayında (oyun-son/index.html) YÜKLENMEZ.
 * Oyunun modüllerinden ÖNCE, eşzamanlı klasik betik olarak çalışır:
 *  1) window.__KORANT_ORTAM = 'yapit' derleme sabiti.
 *  2) Güvenli depolama: localStorage/sessionStorage yoksa ya da erişim/yazma hata veriyorsa bellek içi Storage ile değiştirilir
 *     (oyun yine açılır; kayıt o oturumda bellekte kalır). Depo çalışıyorsa hiç dokunulmaz.
 *  3) window.__KORANT_YAPIT: oyunun bayraklı kancaları (ui-acilis, ui-ayarlar, ui-core, ui-kayit) bunu çağırır; ana yayında tanımsızdır.
 *     satir() derleme kimliği satırı · sunucuSatiri()/sunucuNotu() giriş ekranı · pencere() yerel kip notu · kayitAktar() · hakkinda() paneli.
 * Bağımlılık yok; ağ isteği yalnız yapıtın kendi MANIFEST_SHA256.json dosyasına (panel açılınca). */
(function () {
  'use strict';
  var V = /*__YAPIT_VERI__*/ null;
  window.__KORANT_ORTAM = 'yapit';

  // ---------- 2) Güvenli depolama ----------
  function bellekDepo() {
    var m = new Map();
    return {
      get length() { return m.size; },
      key: function (i) { var k = Array.from(m.keys())[i]; return k === undefined ? null : k; },
      getItem: function (k) { k = String(k); return m.has(k) ? m.get(k) : null; },
      setItem: function (k, v) { m.set(String(k), String(v)); },
      removeItem: function (k) { m.delete(String(k)); },
      clear: function () { m.clear(); }
    };
  }
  function dene(ad) {
    try {
      var s = window[ad]; if (!s) return 'yok';
      var k = '__korant_yapit_deneme__'; s.setItem(k, '1'); var ok = s.getItem(k) === '1'; s.removeItem(k);
      return ok ? 'kalici' : 'bozuk';
    } catch (e) { return 'hata'; }
  }
  var DEPO = {};
  ['localStorage', 'sessionStorage'].forEach(function (ad) {
    var d = dene(ad); DEPO[ad] = { durum: d, bellek: false };
    if (d === 'kalici') return;
    var mem = bellekDepo();
    try { Object.defineProperty(window, ad, { configurable: true, enumerable: true, get: function () { return mem; } }); DEPO[ad].bellek = window[ad] === mem; }
    catch (e) { DEPO[ad].bellek = false; }
  });

  // ---------- 2b) CSS görsel taşıyıcıları (uret.mjs 5c) ----------
  // Yayın sınırı (511 dosya) için küçük arayüz görselleri bayt bayt aynı biçimde birkaç taşıyıcıda art arda durur. CSS bunları
  // var(--ykp-N) ile anar; burada taşıyıcılar indirilir, her dilim aynı MIME ile Blob URL olur ve :root'a yazılır. Görsel yeniden
  // kodlanmaz; bir taşıyıcı inemezse yalnız onun görselleri çizilmez (oyun sürer) ve durum panelde görünür.
  var TAS = "__YAPIT_TASIYICI__", TAS_DURUM = { toplam: 0, inen: 0, hata: [] };
  try {
    if (TAS && TAS.dosyalar && TAS.dosyalar.length) {
      var tasGrup = {}; Object.keys(TAS.girdiler).forEach(function (v) { var g = TAS.girdiler[v]; (tasGrup[g[0]] = tasGrup[g[0]] || []).push([v, g]); });
      TAS_DURUM.toplam = TAS.dosyalar.length;
      TAS.dosyalar.forEach(function (dosya, i) {
        fetch(dosya).then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + dosya); return r.arrayBuffer(); }).then(function (ab) {
          var st = document.documentElement.style;
          (tasGrup[i] || []).forEach(function (x) { var g = x[1]; if (g[1] + g[2] > ab.byteLength) throw new Error('kısa taşıyıcı ' + dosya);
            st.setProperty('--' + x[0], 'url("' + URL.createObjectURL(new Blob([new Uint8Array(ab, g[1], g[2])], { type: g[3] })) + '")'); });
          TAS_DURUM.inen++;
        }).catch(function (e) { TAS_DURUM.hata.push(String(e && e.message || e)); try { console.warn('[korant yapıt] taşıyıcı inmedi:', e); } catch (e2) { } });
      });
    }
  } catch (e) { TAS_DURUM.hata.push(String(e && e.message || e)); }

  // ---------- 2c) Kalıcı kayıt aynası (platform db, kişiye özel) ----------
  // Tarayıcının yerel deposu bu ortamda kalıcılık güvencesi değildir (silinebilir, başka cihaza geçmez). Oyunun dünya kaydı
  // (dd_local_world_v2) ve yedeği, izleyicinin kendi özel db alanına (data/users/<kimlik>/…; sahibi dahil kimse okuyamaz) parçalar
  // hâlinde de yazılır. Açılışta yerel kayıt YOKSA ve bulutta varsa bulut kaydı yerel depoya konur ve sayfa bir kez yeniden yüklenir.
  // Yerel kayıt varsa her zaman o esastır (bulut onu izler); iki kayıt birleştirilmez, bulut yerel kaydı asla ezmez.
  var BULUT = { durum: 'bekliyor', son: 0, hata: null, geriYuklendi: false, oncekiSaklandi: false };
  // Parça 60 000 karakter: UTF-8'de en kötü 180 KB < 256 KiB belge sınırı. Yazım A/B yuvalı: parçalar etkin olmayan yuvaya yazılır,
  // en son tek belge olan ~meta yeni yuvayı gösterir; yarıda kalan yazım eski tam kaydı bozmaz. Açılışta yerel kayıt yoksa (bootBos)
  // bulutta duran farklı kayıt, üzerine ilk yazımdan önce ayrı '<anahtar>~onceki' yuvasına bir kez kopyalanır: hiçbir durumda tek bulut
  // kaydı sessizce yitmez (yavaş/başarısız okuma, bu arada yeni karakter açılması).
  var B_ANAHTAR = ['dd_local_world_v2', 'dd_local_world_v2_yedek'], B_PARCA = 60000;
  var bootBos = (function () { try { return !window.localStorage.getItem(B_ANAHTAR[0]); } catch (e) { return false; } })();
  try {
    var bulutDb = null, bulutUid = null, bulutKirli = {}, bulutT = null, bulutYaziyor = false, bulutSon = {}, bulutMeta = {}, oncekiTamam = {};
    var fnv = function (x) { var h = 2166136261; for (var i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + x.length; };
    var yerelLS = (function () { try { return DEPO.localStorage.durum === 'kalici' ? window.localStorage : null; } catch (e) { return null; } })();
    var yerelOku = function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } };
    var bAd = function (k) { return k.replace(/[^A-Za-z0-9_.~-]/g, '_'); };
    var bDoc = function (ad) { return bulutDb.doc('data/users/' + bulutUid + '/' + ad); };
    var metaGetir = function (id) { if (Object.prototype.hasOwnProperty.call(bulutMeta, id)) return Promise.resolve(bulutMeta[id]);
      return bDoc(id + '~meta').get().then(function (m) {
        // Önbellekten gelen "yok" yanıtı bulutta kayıt olmadığı anlamına gelmez: kabul edilmez, sonra yeniden denenir
        if (!m.exists && m.metadata && m.metadata.fromCache) throw new Error('onbellek-yaniti');
        return (bulutMeta[id] = m.exists ? m.data() : null); }); };
    // Bir meta kaydının işaret ettiği tam metni okur (her parçanın karması denetlenir; eksik/karışık → null)
    var metinOku = function (id, md) {
      if (!md || !(md.n >= 1)) return Promise.resolve(null); var on = md.s ? id + '~' + md.s + '~' : id + '~', ps = [];
      for (var i = 0; i < md.n; i++) ps.push(bDoc(on + i).get());
      return Promise.all(ps).then(function (L) { var s = L.map(function (x, i) { var d = x.exists && x.data(); return d && md.h && d.h === md.h[i] && fnv(d.d) === d.h ? d.d : null; });
        if (s.some(function (x) { return x == null; })) return null; s = s.join(''); return s.length === md.len ? s : null; });
    };
    var metinYaz = function (id, slot, v, metaAd) {
      var n = Math.max(1, Math.ceil(v.length / B_PARCA)), hs = [], z = Promise.resolve(), on = id + '~' + slot + '~';
      for (var i = 0; i < n; i++) (function (i) { var d = v.slice(i * B_PARCA, (i + 1) * B_PARCA), h = fnv(d); hs.push(h); if (bulutSon[on + i] === h) return;
        z = z.then(function () { return bDoc(on + i).set({ i: i, h: h, d: d }); }).then(function () { bulutSon[on + i] = h; }); })(i);
      var md = { n: n, len: v.length, at: Date.now(), h: hs, s: slot, v: 3 };
      return z.then(function () { return bDoc(metaAd).set(md); }).then(function () { return md; });
    };
    // bootBos: üzerine yazmadan önce buluttaki farklı kaydı bir kez '~onceki' yuvasına sakla (okuma başarısızsa yazım da yapılmaz)
    var oncekiSakla = function (id, k, v) {
      if (!bootBos || oncekiTamam[id]) return Promise.resolve();
      return metaGetir(id).then(function (md) {
        if (!md) { oncekiTamam[id] = 1; return; }
        return metinOku(id, md).then(function (eski) {
          if (eski == null || eski === v) { oncekiTamam[id] = 1; return; }
          return metinYaz(id, 'O', eski, id + '~onceki').then(function () { oncekiTamam[id] = 1; BULUT.oncekiSaklandi = true; });
        });
      });
    };
    var bulutYaz = function () {
      if (!bulutDb || !bulutUid || bulutYaziyor) return; var ks = Object.keys(bulutKirli); if (!ks.length) return;
      bulutYaziyor = true; bulutKirli = {};
      var zincir = Promise.resolve();
      ks.forEach(function (k) {
        var v = yerelOku(k); if (v == null) return; var id = bAd(k);
        zincir = zincir.then(function () { return oncekiSakla(id, k, v); }).then(function () { return metaGetir(id); }).then(function (md) {
          var slot = md && md.s === 'A' ? 'B' : 'A';
          return metinYaz(id, slot, v, id + '~meta').then(function (y) { bulutMeta[id] = y; });
        });
      });
      zincir.then(function () { BULUT.durum = 'acik'; BULUT.son = Date.now(); BULUT.hata = null; }, function (e) { BULUT.hata = String(e && (e.code || e.message) || e); ks.forEach(function (k) { bulutKirli[k] = 1; }); })
        .then(function () { bulutYaziyor = false; if (Object.keys(bulutKirli).length) bulutPlanla(); });
    };
    var bulutPlanla = function () { clearTimeout(bulutT); bulutT = setTimeout(bulutYaz, 15000); };
    var asilSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { var r = asilSet.apply(this, arguments); try { if (this === yerelLS && B_ANAHTAR.indexOf(String(k)) >= 0) { bulutKirli[String(k)] = 1; bulutPlanla(); } } catch (e) { } return r; };
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') setTimeout(bulutYaz, 50); });
    window.addEventListener('pagehide', function () { setTimeout(bulutYaz, 0); });
    var bulutOku = function (k) { var id = bAd(k); return metaGetir(id).then(function (md) { return metinOku(id, md); }); };
    var claudeBekle = function (ms) { return new Promise(function (ok) { var t0 = Date.now(); (function d() { if (window.claude && window.claude.use) return ok(window.claude); if (Date.now() - t0 > ms) return ok(null); setTimeout(d, 200); })(); }); };
    if (yerelLS) claudeBekle(20000).then(function (c) {
      if (!c) { BULUT.durum = 'yok'; return null; }
      return Promise.all([c.use('db'), c.use('user')]).then(function (r) {
        var db = r[0], us = r[1]; if (!db || !us || !us.id) { BULUT.durum = 'yok'; return null; }
        return us.id().then(function (uid) {
          if (!uid) { BULUT.durum = 'yok'; return null; }
          bulutDb = db; bulutUid = String(uid);
          var yerelVar = !bootBos || !!yerelOku(B_ANAHTAR[0]), geriDondu = false; try { geriDondu = sessionStorage.getItem('__korant_bulut_geri') === '1'; } catch (e) { }
          if (yerelVar) { BULUT.durum = 'acik'; B_ANAHTAR.forEach(function (k) { if (yerelOku(k) != null) bulutKirli[k] = 1; }); bulutPlanla(); return null; }
          var okuDene = function (kalan) { return bulutOku(B_ANAHTAR[0]).catch(function (e) { if (kalan > 0) return new Promise(function (ok) { setTimeout(ok, 3000); }).then(function () { return okuDene(kalan - 1); }); throw e; }); };
          return okuDene(3).then(function (w) {
            if (!w) { BULUT.durum = 'acik'; return null; }
            if (geriDondu) { BULUT.durum = 'hata'; BULUT.hata = 'geri yükleme sonrası yerel kayıt yine yok'; return null; }
            return bulutOku(B_ANAHTAR[1]).catch(function () { return null; }).then(function (y) {
              // Oyun bu arada yeni bir dünya yazmış olabilir (karakter yoksa yazmaz); yalnız hâlâ yoksa geri koy.
              if (yerelOku(B_ANAHTAR[0])) { BULUT.durum = 'acik'; return null; }
              asilSet.call(window.localStorage, B_ANAHTAR[0], w); if (y) asilSet.call(window.localStorage, B_ANAHTAR[1], y);
              BULUT.geriYuklendi = true; try { sessionStorage.setItem('__korant_bulut_geri', '1'); } catch (e) { }
              location.reload(); return null;
            });
          });
        });
      });
    }).catch(function (e) { BULUT.durum = 'hata'; BULUT.hata = String(e && (e.code || e.message) || e); });
    else BULUT.durum = 'yok';
  } catch (e) { BULUT.durum = 'hata'; BULUT.hata = String(e && e.message || e); }

  // Çerçevede (izleyicinin kum havuzu) kullanıcı etkileşimi olmadan yapılan odak çağrısı izin politikasınca reddedilir ve konsola hata
  // düşer (focus-without-user-activation). Oyun açılışta düğmeye odak verir; ilk dokunuştan önce bu çağrılar atlanır, sonra aynen çalışır.
  try {
    var cerceve = true; try { cerceve = window.top !== window; } catch (e) { }
    if (cerceve && navigator.userActivation) { var odak = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function () { if (!navigator.userActivation.hasBeenActive) return; return odak.apply(this, arguments); }; }
  } catch (e) { }

  // ---------- Dil ----------
  var dil = function () { var l = (document.documentElement.getAttribute('lang') || '').toLowerCase(); return l.indexOf('en') === 0 ? 'en' : 'tr'; };
  var M = {
    tr: { yapit: 'Yapıt derlemesi', hakkinda: 'Bu derleme hakkında', yerel: 'Yerel kip', sunucuYok: 'Sunucu yok', kapat: 'Kapat',
      sunucuNotu: 'Yapıt ortamında sunucu desteklenmiyor: oyun bu cihazda yerel kipte çalışır, kayıt bu tarayıcıda tutulur.',
      surum: 'Sürüm', commit: 'Kaynak commit', kaynak: 'Kaynak SHA-256 (yayın kümesi)', manifest: 'MANIFEST_SHA256.json özeti', dosya: 'dosya', hesaplaniyor: 'hesaplanıyor…', okunamadi: 'okunamadı',
      depo: 'Kayıt deposu', depoKalici: 'Tarayıcının yerel deposu (yalnız bu izleyici ve bu cihaz; sunucuya gitmez).', depoBellek: 'Yerel depo bu ortamda kullanılamıyor: kayıt yalnız bu oturumun belleğinde, sayfa kapanınca kaybolur.',
      bulut: 'Kalıcı kayıt', bulut_acik: 'Açık: kayıt Claude hesabındaki özel alanına da yazılır (yalnız sen okursun).', bulut_bekliyor: 'Bağlanıyor…', bulut_yok: 'Kullanılamıyor: kayıt yalnız bu tarayıcıda.', bulut_hata: 'Hata: kayıt yalnız bu tarayıcıda.', bulut_onceki: 'Buluttaki önceki kayıt üzerine yazılmadan ayrı yuvaya saklandı.', tasiyici: 'Arayüz görsel taşıyıcıları',
      durumlar: 'Özellik durumları', haric: 'Yapıta dahil edilemeyenler', farklar: 'Tam sunuculu oyundan teknik farklar', ozellik: 'Özellik', durum: 'Durum', not: 'Not',
      aktarPano: function (kb) { return 'Bu ortamda dosya indirme desteklenmiyor. Kayıt panoya kopyalandı (' + kb + ' KB); bir metin dosyasına yapıştırarak sakla.'; },
      aktarYok: 'Bu ortamda dosya indirme desteklenmiyor ve panoya yazma reddedildi; kayıt dışa aktarılamadı. Okunamayan kayıt bu tarayıcıda ayrı yedek olarak duruyor.' },
    en: { yapit: 'Artifact build', hakkinda: 'About this build', yerel: 'Local mode', sunucuYok: 'No server', kapat: 'Close',
      sunucuNotu: 'Servers are not supported in the Artifact environment: the game runs in local mode on this device and saves in this browser.',
      surum: 'Version', commit: 'Source commit', kaynak: 'Source SHA-256 (publication set)', manifest: 'MANIFEST_SHA256.json digest', dosya: 'files', hesaplaniyor: 'computing…', okunamadi: 'unavailable',
      depo: 'Save storage', depoKalici: 'This browser\'s local storage (this viewer and device only; never sent to a server).', depoBellek: 'Local storage is unavailable here: the save lives only in this session\'s memory and is lost when the page closes.',
      bulut: 'Persistent save', bulut_acik: 'On: the save is also written to your private area in your Claude account (only you can read it).', bulut_bekliyor: 'Connecting…', bulut_yok: 'Unavailable: the save lives only in this browser.', bulut_hata: 'Error: the save lives only in this browser.', bulut_onceki: 'The previous cloud save was kept in a separate slot before being replaced.', tasiyici: 'UI image carriers',
      durumlar: 'Feature status', haric: 'Not included in the artifact', farklar: 'Technical differences from the full server game', ozellik: 'Feature', durum: 'Status', not: 'Note',
      aktarPano: function (kb) { return 'File downloads are not supported here. The save was copied to the clipboard (' + kb + ' KB); paste it into a text file to keep it.'; },
      aktarYok: 'File downloads are not supported here and clipboard writing was refused; the save could not be exported. The unreadable save remains as a separate backup in this browser.' }
  };
  var t = function (k) { return M[dil()][k]; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var K = (V && V.kimlik) || {};
  var kimlikMetni = function () { return 'Korant Online ' + (K.surum || '?') + ' · ' + (K.commit || '?') + ' · SHA-256 ' + (K.kaynak_kisa || '?') + ' · ' + t('yapit'); };
  var bellekte = function () { return DEPO.localStorage.bellek || DEPO.localStorage.durum !== 'kalici'; };

  // ---------- Stil (bir kez) ----------
  var CSS = '.yapit-satir{margin:6px 0 0;font:11px/1.35 system-ui,-apple-system,sans-serif;color:#e9dcc0;opacity:.88;text-align:center;letter-spacing:0;text-shadow:0 1px 2px #000}' +
    '.yapit-satir button{font:inherit;color:#ffd98a;background:none;border:0;border-bottom:1px dotted #ffd98a;padding:2px 0;margin-left:6px;cursor:pointer;min-height:24px}' +
    // Giriş ekranında sol üst köşe: alt kenarda "Oyuna gir" düğmesinin üstüne biniyordu (667×375'te tıklamayı yutuyordu)
    '#loading .yapit-satir{position:absolute;left:calc(var(--sal,0px) + 8px);top:calc(var(--sat,0px) + 4px);max-width:34%;margin:0;z-index:3;text-align:left;font-size:10px;pointer-events:none}' +
    '#loading .yapit-satir span{display:block}#loading .yapit-satir button{margin-left:0;pointer-events:auto}' +
    '.aypage .yapit-satir{text-align:left;margin:14px 2px 2px;opacity:.8}' +
    '.yapit-not{margin:0 12px 4px;padding:5px 10px;border-radius:8px;background:#2a1d0bcc;border:1px solid #b9893d88;color:#f3e3c3;font:12px/1.35 system-ui,-apple-system,sans-serif}' +
    '.yapit-not b{color:#ffd98a}' +
    'html.k24[data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction] #win#win#win#win .frame:has(> .yapit-not) .vs2 .vmid{gap:1px !important}' +
    'html.k24[data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction] #win#win#win#win .frame:has(> .yapit-not) .vs2 .vmid > .vrules > div{font-size:10px !important;line-height:10.6px !important;padding:0 !important}' +
    'html.k24[data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction][data-faction] #win#win#win#win .frame:has(> .yapit-not) .vs2 .vmid > .vs2-mod{height:30px !important;min-height:30px !important}' +
    'html.k24[data-faction][data-faction][data-faction][data-faction][data-faction] #win .frame:has(> .yapit-not) #page:has(> .pz-tablo) > .sub.pz-sub{top:-74px !important}' +
    '#yapit-panel{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:#000a;font:13px/1.45 system-ui,-apple-system,sans-serif;color:#f1e6cf}' +
    '#yapit-panel .yp-kutu{position:relative;width:min(920px,94%);max-height:92%;overflow:auto;background:#1b140d;border:1px solid #8a6a37;border-radius:12px;padding:14px 16px 18px;box-shadow:0 10px 40px #000c}' +
    '#yapit-panel h2{margin:0 40px 8px 0;font-size:18px;color:#ffd98a}#yapit-panel h3{margin:14px 0 6px;font-size:14px;color:#ffd98a}' +
    '#yapit-panel .yp-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:22px;border:1px solid #8a6a37;background:#2a2016;color:#fff;font-size:18px;cursor:pointer}' +
    '#yapit-panel dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:3px 12px;margin:0}#yapit-panel dt{color:#cdb98f}#yapit-panel dd{margin:0;word-break:break-all;font-family:ui-monospace,monospace;font-size:12px}' +
    '#yapit-panel table{width:100%;border-collapse:collapse;font-size:12px}#yapit-panel td,#yapit-panel th{border-top:1px solid #3a2c1c;padding:4px 6px;text-align:left;vertical-align:top}#yapit-panel th{color:#cdb98f;font-weight:600}' +
    '#yapit-panel .yp-c{display:inline-block;white-space:nowrap;padding:1px 7px;border-radius:9px;font-size:11px;font-weight:700}' +
    '#yapit-panel .yp-tam{background:#1f4d2a;color:#bff0c8}#yapit-panel .yp-yerel{background:#4d3a12;color:#ffe2a0}#yapit-panel .yp-yok{background:#4d1b1b;color:#ffc4c4}' +
    '#yapit-panel ul{margin:0;padding-left:18px}#yapit-panel li{margin:2px 0}#yapit-panel .yp-uyari{color:#ffb4a0}';
  var stilKur = function () { if (document.getElementById('yapit-stil')) return; var s = document.createElement('style'); s.id = 'yapit-stil'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); };
  if (document.head) stilKur(); else document.addEventListener('DOMContentLoaded', stilKur);

  // ---------- Panel ----------
  var MAN = null; // { ozet, dosya, bayt } ya da { hata }
  function manifestOzet() {
    if (MAN) return Promise.resolve(MAN);
    return fetch('MANIFEST_SHA256.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (buf) {
      var j = JSON.parse(new TextDecoder().decode(buf));
      var bitti = function (oz) { MAN = { ozet: oz, dosya: j.toplam && j.toplam.dosya, bayt: j.toplam ? j.toplam.bayt_manifest_haric + buf.byteLength : 0 }; return MAN; };
      if (window.crypto && crypto.subtle) return crypto.subtle.digest('SHA-256', buf).then(function (h) { return bitti(Array.from(new Uint8Array(h), function (b) { return b.toString(16).padStart(2, '0'); }).join('')); });
      return bitti(null);
    }).catch(function (e) { MAN = { hata: String(e && e.message || e) }; return MAN; });
  }
  function panelHtml() {
    var L = dil(), S = (V && V.sinif) || {};
    var ad = function (o) { return L === 'en' ? (o.ad_en || o.ad) : o.ad; }, nt = function (o) { return L === 'en' ? (o.not_en || o.not) : o.not; };
    var rows = ((V && V.ozellikler) || []).map(function (o) {
      return '<tr><td>' + esc(ad(o)) + '</td><td><span class="yp-c yp-' + o.durum + '">' + esc((S[o.durum] || {})[L] || o.durum) + '</span></td><td>' + esc(nt(o)) + '</td></tr>';
    }).join('');
    var haric = ((V && V.haric) || []).map(function (h) { return '<li><b>' + esc(h.ne) + '</b> — ' + esc(L === 'en' ? (h.en || h.neden) : h.neden) + '</li>'; }).join('');
    var farklar = ((V && (L === 'en' ? V.farklar_en || V.farklar : V.farklar)) || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('');
    return '<div class="yp-kutu" role="dialog" aria-modal="true" aria-labelledby="yp-bas"><button type="button" class="yp-x" data-yapit="kapat" aria-label="' + esc(t('kapat')) + '">✕</button>' +
      '<h2 id="yp-bas">' + esc(t('hakkinda')) + '</h2>' +
      '<dl><dt>' + esc(t('surum')) + '</dt><dd>' + esc('Korant Online ' + (K.surum || '?') + ' · ' + t('yapit')) + '</dd>' +
      '<dt>' + esc(t('commit')) + '</dt><dd>' + esc(K.commit_tam || K.commit || '?') + '</dd>' +
      '<dt>' + esc(t('kaynak')) + '</dt><dd>' + esc(K.kaynak_sha256 || '?') + '</dd>' +
      '<dt>' + esc(t('manifest')) + '</dt><dd id="yp-man">' + esc(t('hesaplaniyor')) + '</dd>' +
      '<dt>' + esc(t('depo')) + '</dt><dd style="font-family:inherit;word-break:normal" class="' + (bellekte() ? 'yp-uyari' : '') + '">' + esc(bellekte() ? t('depoBellek') : t('depoKalici')) + '</dd>' +
      '<dt>' + esc(t('bulut')) + '</dt><dd style="font-family:inherit;word-break:normal" class="' + (BULUT.durum === 'acik' ? '' : 'yp-uyari') + '">' + esc(t('bulut_' + BULUT.durum) + (BULUT.son ? ' · ' + new Date(BULUT.son).toLocaleTimeString() : '') + (BULUT.hata ? ' (' + BULUT.hata + ')' : '') + (BULUT.oncekiSaklandi ? ' · ' + t('bulut_onceki') : '')) + '</dd>' +
      '<dt>' + esc(t('tasiyici')) + '</dt><dd style="font-family:inherit">' + esc(TAS_DURUM.inen + '/' + TAS_DURUM.toplam + (TAS_DURUM.hata.length ? ' · ' + TAS_DURUM.hata.join('; ') : '')) + '</dd></dl>' +
      '<h3>' + esc(t('durumlar')) + '</h3><table><thead><tr><th>' + esc(t('ozellik')) + '</th><th>' + esc(t('durum')) + '</th><th>' + esc(t('not')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<h3>' + esc(t('haric')) + '</h3><ul>' + haric + '</ul>' +
      '<h3>' + esc(t('farklar')) + '</h3><ul>' + farklar + '</ul></div>';
  }
  var oncekiOdak = null;
  function hakkinda() {
    stilKur(); kapat();
    var p = document.createElement('div'); p.id = 'yapit-panel'; p.setAttribute('translate', 'no'); p.innerHTML = panelHtml();
    (document.getElementById('game') || document.body).appendChild(p);
    oncekiOdak = document.activeElement; var x = p.querySelector('.yp-x'); if (x) x.focus();
    manifestOzet().then(function (m) { var d = document.getElementById('yp-man'); if (!d) return; d.textContent = m.hata ? t('okunamadi') + ' (' + m.hata + ')' : (m.ozet || t('okunamadi')) + (m.dosya ? ' · ' + m.dosya + ' ' + t('dosya') + ' · ' + (m.bayt / 1048576).toFixed(1) + ' MiB' : ''); });
    return p;
  }
  function kapat() { var p = document.getElementById('yapit-panel'); if (p) { p.remove(); if (oncekiOdak && oncekiOdak.focus) try { oncekiOdak.focus(); } catch (e) { } } }
  // Tıklama yetkisi: data-yapit="hakkinda" (kimlik satırı, oyunun kancalarıyla çizilir) ve panel içi kapatma. Yakalama evresinde: oyunun
  // kendi data-a yönlendiricisi bu düğmeleri tanımaz; olay oyuna gitmesin diye durdurulur.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-yapit]'); if (!b) { if (e.target && e.target.id === 'yapit-panel') { kapat(); e.stopPropagation(); } return; }
    e.preventDefault(); e.stopPropagation();
    if (b.getAttribute('data-yapit') === 'hakkinda') hakkinda(); else kapat();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('yapit-panel')) { kapat(); e.stopPropagation(); } }, true);

  // ---------- 3) Oyunun kancaları ----------
  function satir() { return '<p class="yapit-satir" translate="no"><span>' + esc(kimlikMetni()) + '</span><button type="button" data-yapit="hakkinda">' + esc(t('hakkinda')) + '</button></p>'; }
  function notBul(baslik) {
    var b = String(baslik || '');
    var N = (V && V.pencere_notlari) || [];
    for (var i = 0; i < N.length; i++) for (var j = 0; j < N[i].b.length; j++) { var o = N[i].b[j]; if (b === o || b.indexOf(o + ' ') === 0 || b.indexOf(o + '·') === 0) return N[i]; }
    return null;
  }
  function pencere(win, baslik) {
    try {
      var fr = win && win.querySelector('.frame'); if (!fr) return;
      var eski = fr.querySelector(':scope > .yapit-not'); if (eski) eski.remove();
      var n = notBul(baslik); if (!n) return;
      var d = document.createElement('div'); d.className = 'yapit-not'; d.setAttribute('translate', 'no'); d.setAttribute('role', 'note');
      d.textContent = n[dil()] || n.tr;
      var h = fr.querySelector(':scope > header'); if (h && h.nextSibling) fr.insertBefore(d, h.nextSibling); else fr.appendChild(d);
    } catch (e) { }
  }
  function kayitAktar(ham) {
    var kb = Math.round(String(ham || '').length / 1024);
    try { if (!navigator.clipboard || !navigator.clipboard.writeText) return Promise.resolve(t('aktarYok')); return navigator.clipboard.writeText(String(ham || '')).then(function () { return M[dil()].aktarPano(kb); }, function () { return t('aktarYok'); }); }
    catch (e) { return Promise.resolve(t('aktarYok')); }
  }
  window.__KORANT_YAPIT = Object.freeze({
    ortam: 'yapit', kimlik: K, depo: DEPO, tasiyici: TAS_DURUM, bulut: BULUT, satir: satir, hakkinda: hakkinda, kapat: kapat, pencere: pencere, kayitAktar: kayitAktar,
    sunucuSatiri: function () { return '<span class="sv-st" translate="no" style="font-size:.86em;white-space:nowrap">' + esc(t('yerel')) + '</span><span class="sv-pop yok" translate="no" title="' + esc(t('sunucuYok')) + '" aria-label="' + esc(t('sunucuYok')) + '">–</span>'; },
    sunucuNotu: function () { return t('sunucuNotu'); },
    manifestOzet: manifestOzet
  });
})();
