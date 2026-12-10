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
      sunucuNotu: 'Artifact ortamında sunucu desteklenmiyor: oyun bu cihazda yerel kipte çalışır, kayıt bu tarayıcıda tutulur.',
      surum: 'Sürüm', commit: 'Kaynak commit', kaynak: 'Kaynak SHA-256 (yayın kümesi)', manifest: 'MANIFEST_SHA256.json özeti', dosya: 'dosya', hesaplaniyor: 'hesaplanıyor…', okunamadi: 'okunamadı',
      depo: 'Kayıt deposu', depoKalici: 'Tarayıcının yerel deposu (yalnız bu izleyici ve bu cihaz; sunucuya gitmez).', depoBellek: 'Yerel depo bu ortamda kullanılamıyor: kayıt yalnız bu oturumun belleğinde, sayfa kapanınca kaybolur.',
      durumlar: 'Özellik durumları', haric: 'Yapıta dahil edilemeyenler', farklar: 'Tam sunuculu oyundan teknik farklar', ozellik: 'Özellik', durum: 'Durum', not: 'Not',
      aktarPano: function (kb) { return 'Bu ortamda dosya indirme desteklenmiyor. Kayıt panoya kopyalandı (' + kb + ' KB); bir metin dosyasına yapıştırarak sakla.'; },
      aktarYok: 'Bu ortamda dosya indirme desteklenmiyor ve panoya yazma reddedildi; kayıt dışa aktarılamadı. Okunamayan kayıt bu tarayıcıda ayrı yedek olarak duruyor.' },
    en: { yapit: 'Artifact build', hakkinda: 'About this build', yerel: 'Local mode', sunucuYok: 'No server', kapat: 'Close',
      sunucuNotu: 'Servers are not supported in the Artifact environment: the game runs in local mode on this device and saves in this browser.',
      surum: 'Version', commit: 'Source commit', kaynak: 'Source SHA-256 (publication set)', manifest: 'MANIFEST_SHA256.json digest', dosya: 'files', hesaplaniyor: 'computing…', okunamadi: 'unavailable',
      depo: 'Save storage', depoKalici: 'This browser\'s local storage (this viewer and device only; never sent to a server).', depoBellek: 'Local storage is unavailable here: the save lives only in this session\'s memory and is lost when the page closes.',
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
      '<dt>' + esc(t('depo')) + '</dt><dd style="font-family:inherit;word-break:normal" class="' + (bellekte() ? 'yp-uyari' : '') + '">' + esc(bellekte() ? t('depoBellek') : t('depoKalici')) + '</dd></dl>' +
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
    ortam: 'yapit', kimlik: K, depo: DEPO, satir: satir, hakkinda: hakkinda, kapat: kapat, pencere: pencere, kayitAktar: kayitAktar,
    sunucuSatiri: function () { return '<span class="sv-st" translate="no" style="font-size:.86em;white-space:nowrap">' + esc(t('yerel')) + '</span><span class="sv-pop yok" translate="no" title="' + esc(t('sunucuYok')) + '" aria-label="' + esc(t('sunucuYok')) + '">–</span>'; },
    sunucuNotu: function () { return t('sunucuNotu'); },
    manifestOzet: manifestOzet
  });
})();
