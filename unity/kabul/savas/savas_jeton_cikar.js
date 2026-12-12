// Savaş HUD tasarım jetonları: gerçek yerel savaşta (ortak.js) dondurulmuş anlarda her HUD bileşeninin hesaplanmış CSS değerleri
// + kazanan bildirimin kaynağı (dosya:satır) + uygulanan @keyframes kuralları + kullanılan görsellerin baytları.
// Yöntem unity/kabul/jeton_cikar.js ile aynı (CDP CSS.getMatchedStylesForNode → kazanan kural → styleSheet sourceURL + satır).
// Fark: vitrin yerine canlı oyun; satır içi <style> blokları kaynak.html'deki metin konumundan satıra çevrilir.
// Doğal olarak oluşmayan durumlar (ör. düşük can, kritik/şifa/durum sayıları, boss çubuğu, yenilgi kartı) için aynı kapsayıcıya
// oyunun KENDİ işaretlemesiyle örnek öğe eklenir (combat.js'teki şablonların kopyası) ve "sentetik": true işaretlenir; CSS gerçektir.
// Kullanım (depo kökünden): node unity/kabul/savas/savas_jeton_cikar.js   → unity/kabul/savas/.jeton_ham.json + <tmp>/korant_savas_gorsel/*
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const O = require('./ortak.js');
const LISTE = JSON.parse(fs.readFileSync(path.join(O.KOK, 'unity/tools/varlik_listesi.json'), 'utf8')).varliklar;
const KAYNAK_CIKTI = new Map(LISTE.map(v => [v.kaynak, v]));
const KAYNAK_HTML = fs.readFileSync(path.join(O.OYUN, 'kaynak.html'), 'utf8');
const GORSEL_DIZIN = process.env.GORSEL_DIZIN || path.join(O.DURUM, 'gorsel');
const BOYUT = [880, 406];

const OZ = {
  'color': null, 'background-color': 'rgba(0, 0, 0, 0)', 'background-image': 'none', 'background-size': 'auto', 'background-position': '0% 0%', 'background-repeat': 'repeat', 'background-clip': 'border-box', 'background-blend-mode': 'normal',
  'border-top-width': '0px', 'border-right-width': '0px', 'border-bottom-width': '0px', 'border-left-width': '0px',
  'border-top-style': 'none', 'border-right-style': 'none', 'border-bottom-style': 'none', 'border-left-style': 'none',
  'border-top-color': null, 'border-right-color': null, 'border-bottom-color': null, 'border-left-color': null,
  'border-top-left-radius': '0px', 'border-top-right-radius': '0px', 'border-bottom-right-radius': '0px', 'border-bottom-left-radius': '0px',
  'border-image-source': 'none', 'border-image-slice': '100%', 'border-image-width': '1', 'border-image-outset': '0', 'border-image-repeat': 'stretch',
  'box-shadow': 'none', 'text-shadow': 'none', 'filter': 'none', 'backdrop-filter': 'none', 'opacity': '1', 'mix-blend-mode': 'normal', 'clip-path': 'none', 'mask-image': 'none', '-webkit-mask-image': 'none',
  'font-family': null, 'font-size': null, 'font-weight': null, 'font-style': 'normal', 'letter-spacing': 'normal', 'line-height': 'normal', 'text-transform': 'none', 'font-variant-caps': 'normal', 'font-variant-numeric': 'normal', 'text-align': 'start', 'white-space': 'normal', 'text-overflow': 'clip', '-webkit-text-stroke-width': '0px', '-webkit-text-fill-color': null,
  'padding-top': '0px', 'padding-right': '0px', 'padding-bottom': '0px', 'padding-left': '0px',
  'margin-top': '0px', 'margin-right': '0px', 'margin-bottom': '0px', 'margin-left': '0px',
  'width': null, 'height': null, 'min-width': '0px', 'min-height': '0px', 'max-width': 'none', 'max-height': 'none',
  'display': null, 'position': 'static', 'top': 'auto', 'right': 'auto', 'bottom': 'auto', 'left': 'auto', 'z-index': 'auto', 'transform': 'none', 'transform-origin': null,
  'flex-direction': 'row', 'align-items': 'normal', 'justify-content': 'normal', 'gap': 'normal', 'grid-template-columns': 'none',
  'content': 'normal', 'overflow-x': 'visible', 'overflow-y': 'visible', 'object-fit': 'fill', 'object-position': '50% 50%',
  'animation-name': 'none', 'animation-duration': '0s', 'animation-timing-function': 'ease', 'animation-delay': '0s', 'animation-iteration-count': '1', 'animation-direction': 'normal', 'animation-fill-mode': 'none',
  'transition-property': 'all', 'transition-duration': '0s', 'transition-timing-function': 'ease', 'transition-delay': '0s',
};
const MIRAS = new Set(['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'line-height', 'text-transform', 'font-variant-caps', 'font-variant-numeric', 'text-align', 'white-space', 'text-shadow', '-webkit-text-stroke-width', '-webkit-text-fill-color']);
const KISA = { 'border-image': /^border-image-/, 'border': /^border-(top|right|bottom|left)-(width|style|color)$/, 'border-width': /^border-\w+-width$/, 'border-style': /^border-\w+-style$/, 'border-color': /^border-\w+-color$/,
  'border-top': /^border-top-/, 'border-right': /^border-right-/, 'border-bottom': /^border-bottom-/, 'border-left': /^border-left-/, 'border-radius': /radius$/, 'padding': /^padding-/, 'margin': /^margin-/, 'background': /^background-/,
  'font': /^(font-|line-height)/, 'inset': /^(top|right|bottom|left)$/, 'mask': /mask-image$/, '-webkit-mask': /mask-image$/, 'overflow': /^overflow-/, 'gap': /gap/, 'flex-flow': /^flex-direction$/, 'grid-template': /grid-template/, 'animation': /^animation-/, 'transition': /^transition-/, 'text-decoration': /^text-decoration/, '-webkit-text-stroke': /^-webkit-text-stroke/, 'place-items': /^align-items$/ };
const px = v => { const m = /^(-?[\d.]+)px$/.exec(v); return m ? +m[1] : null; };
const birim = (ad, v) => {
  if (v == null) return undefined;
  if (/^(font-size|letter-spacing|line-height|width|height|min-|max-|padding|margin|border-.*-(width|radius)|top|right|bottom|left|gap)/.test(ad)) { const n = px(v); if (n != null) return +(n * 2).toFixed(2); }
  if (/(shadow)$/.test(ad) && v !== 'none') return v.replace(/(-?[\d.]+)px/g, (_, n) => (+n * 2).toFixed(1) + 'u');
  return undefined;
};
const renkHex = v => { const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(v); if (!m) return undefined; const h = [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join(''); const a = m[4] == null ? 1 : +m[4]; return '#' + h + (a < 1 ? Math.round(a * 255).toString(16).padStart(2, '0') : ''); };
const KOKDEG = [[/^--v13-/, 'oyun-son/js/p35-v13.js'], [/^--v15-/, 'oyun-son/js/p35-v15.js'], [/^--v16-/, 'oyun-son/js/p35-v16.js'], [/^--kdg-/, 'oyun-son/js/ui-kaplama.js kdPaket'], [/^--k-/, 'oyun-son/js/ui-kaplama.js p24Kit'], [/^--p25d-/, 'oyun-son/js/ui-battle.js:316-322 p25dArma'], [/^--uis/, 'oyun-son/js/a11y.js'], [/^--wz|^--vh|^--vw/, 'oyun-son/js/orient.js']];

// ---------- bileşen tanımları: [bileşen, durum, kök seçici, { parça: göreli seçici (':kok' = kök) }, sentetik?] ----------
const P = {
  oyuncu_karti: { kart: ':kok', portre: '.yport', portre_resim: '.yport > img', seviye_rozeti: '.ylv', cubuklar: '.ybars', ad: '.ynm', sv: '.ysv', can: '.yb.hp', can_iz: '.yb.hp > s', can_dolu: '.yb.hp > i', can_yazi: '.yb.hp > b', mana: '.yb.mp', mana_dolu: '.yb.mp > i', mana_yazi: '.yb.mp > b' },
  hedef_karti: { kart: ':kok', bilgi: '.bt-info', ad: '.bt-info > b', cubuk: '.bt-bar', cubuk_iz: '.bt-bar > s', cubuk_dolu: '.bt-bar > i', cubuk_yazi: '.bt-bar > em', alt: '.bt-info > small', portre: '.bt-port', portre_resim: '.bt-port > img' },
  dalga: { kap: ':kok', buyuk: '> .bw-big', kucuk: '> small', noktalar: '> span', nokta: '> span > i:not(.on):not(.done)', nokta_aktif: '> span > i.on', nokta_bitti: '> span > i.done', sayac: '> b:last-child' },
  ust_baslik: { kap: ':kok', yazi: '#btitle' },
  sira_seridi: { serit: ':kok', oge_simdi: '> .bo.now', oge_oyuncu: '> .bo.A:not(.now)', oge_dusman: '> .bo.B', oge_boss: '> .bo.boss', portre: '> .bo > img', seviye: '> .bo > i' },
  parti_rayi: { ray: ':kok', oge: '> .bp', oge_ben: '> .bp.me', oge_olu: '> .bp.dead', portre: '> .bp > img', seviye: '> .bp > em', can: '> .bp > i' },
  kontrol: { sol_kap: '#bctl', cikis: '#bexit', sag_kap: '#bctl2', hiz: '#bspeed', oto_iksir: '#bapot', otomatik: '#bauto' },
  bilgi_satiri: { satir: ':kok', baslik: '> b', aciklama: '> span', yonerge: '> i', sayac: '#btimer' },
  beceri_cubugu: { kap: ':kok', sira: '> .yrow', uc_sol: '.yr-end.l', uc_sag: '.yr-end.r', iksir_grubu: '.ypots' },
  beceri: { dugme: ':kok', ikon: '> span', ikon_resim: '> span > img', ikon_svg: '> span > svg', bekleme: '> em', mana: '> i.mpc', kilit_seviye: '> i.lv', ad: '> small' },
  iksir: { dugme: ':kok', ikon: '> span', ikon_resim: '> span > img', sayi: '> i.pn', bekleme: '> em', ad: '> small' },
  birincil: { dugme: ':kok' },
  bas_ustu: { kok: ':kok', ad: '> .nm', seviye: '> .lv', cubuklar: '> .bars', can: '.hp', can_iz: '.hp > .tr', can_dolu: '.hp > div', mana: '.mp', mana_dolu: '.mp > div', sira_dolumu: '.tm', sira_dolumu_dolu: '.tm > div', durumlar: '.sts', durum_iyi: '.sts > i:not(.bad)', durum_kotu: '.sts > i.bad' },
  sayi: { yazi: ':kok', alt: '> small' },
  duyuru: { bant: ':kok', ust: '> small', baslik: '> b' },
  acilis_karti: { kart: ':kok', cizgi_sol: '> i.l', ust: '> small', baslik: '> b', alt: '> em', cizgi_sag: '> i.r' },
  bitis_karti: { kart: ':kok', isinlar: '> .rays', baslik: '> b', alt: '> small' },
  boss_karti: { kart: ':kok', cizgi: '> i', unvan: '> small', ad: '> b', bilgi: '> em' },
  boss_cubugu: { kap: ':kok', ust: '.bb-top', ad: '.bb-top > b', evre: '.bb-ph', cubuk: '.bb-bar', cubuk_iz: '.bb-bar > s', cubuk_dolu: '.bb-bar > i', esik: '.bb-bar > u', yuzde: '.bb-bar > em' },
  vinyet: { kok: ':kok' },
  usta_vinyet: { kok: ':kok' },
  parlama: { kok: ':kok' },
  oto_ipucu: { kutu: ':kok', vurgu: '> b' },
  buff_rozeti: { kok: ':kok' },
  sonuc: { karartma: '#modal', kutu: ':kok', kapat: '> .mx', ust: '.p25r-ust', arma: '.p25r-arma', baslik: '.p25r-t', yildizlar: '.p25r-yil', yildiz_dolu: '.p25r-yil > i.on', yildiz_bos: '.p25r-yil > i:not(.on)', yildiz_svg: '.p25r-yil > i > svg', alt_yazi: '.p25r-alt', icerik: '.p25r-in', kartlar: '.p25r-cards', kart_akce: '.p25r-card.ak', kart_xp: '.p25r-card.xp', kart_esya: '.p25r-card.es', kart_etiket: '.p25r-card > small', kart_deger: '.p25r-card.ak > b', kart_not: '.p25r-card > em', kart_bos: '.p25r-none', odul_ikon: '.p25r-card.ak > b img, .p25r-card.ak > b .ri', xp_ikon: '.p25r-card.xp > b img, .p25r-card.xp > b .p25r-tp', odul_listesi: '.p25r-card.es .loot', odul_satiri: '.p25r-card.es .loot > div', odul_satiri_ikon: '.p25r-card.es .loot > div img, .p25r-card.es .loot > div .ri', ek: '.p25r-ek', ek_satir: '.p25r-ek > p', dugmeler: '.mbtns', dugme: '.mbtns > button:not(.on)', dugme_vurgulu: '.mbtns > button.on' },
};
const T = (b, d, kok, sentetik) => [b, d, kok, P[b.split('.')[0]], !!sentetik];
// an → bileşen listesi
const ANLAR = {
  sira: [
    T('oyuncu_karti', 'normal', '#ystat'), T('hedef_karti', 'normal', '#btgt'), T('dalga', 'normal', '#bwave'), T('ust_baslik', 'normal', '#btop'),
    T('sira_seridi', 'normal', '#border'), T('parti_rayi', 'normal', '#bparty'), T('kontrol', 'normal', '#battleUI'), T('bilgi_satiri', 'normal', '#bwho'), T('beceri_cubugu', 'normal', '#skills'),
    T('beceri', 'temel', '#skills .skill.basic'), T('beceri', 'secili', '#skills .skill.sel'), T('beceri', 'kilitli', '#skills .skill.lock'), T('beceri', 'bos', '#skills .skill.empty'),
    T('iksir', 'can', '#skills .skill.pot.hp'), T('iksir', 'mana', '#skills .skill.pot.mp'), T('birincil', 'normal', '#bprim'),
    T('bas_ustu', 'oyuncu_aktif', '#overlay > .hud.A'), T('bas_ustu', 'dusman_hedeflenebilir', '#overlay > .hud.B.targetable'), T('vinyet', 'normal', '#bvig'),
  ],
  hasar: [
    T('beceri', 'devre_disi', '#skills .skill.basic[disabled]'), T('iksir', 'devre_disi', '#skills .skill.pot[disabled]'), T('bas_ustu', 'dusman', '#overlay > .hud.B:not(.targetable)'),
    T('sayi', 'hasar_gercek', '#overlay > .float'), T('duyuru', 'gercek', '#overlay > .banner'), T('parlama', 'gercek', '.flash'),
  ],
  sira2: [T('beceri', 'bekleme', '#skills .skill.act:has(> em:not(.dry))')],
  zafer: [T('sonuc', 'zafer', '#modal > .box.p25bres')],
  yenilgi: [T('sonuc', 'yenilgi', '#modal > .box.p25bres')],
  bitis: [T('bitis_karti', 'zafer', '#overlay > .bend')],
};
// Sentetik örnekler (oyunun kendi şablonları; combat.js satırları): an 'sira' dondurulmuşken eklenir, ölçülür, silinir
const SENTETIK = [
  // [bileşen, durum, kapsayıcı, html, kaynak]
  ['sayi', 'hasar', '#overlay', '<div class="float dmg" data-sj>128</div>', 'combat.js:669 floatText(…, "dmg")'],
  ['sayi', 'kritik', '#overlay', '<div class="float crit" data-sj>KRİTİK 256</div>', 'combat.js:669 (f.crit → "crit")'],
  ['sayi', 'zayif', '#overlay', '<div class="float dmg weak" data-sj>ZAYIF! 180</div>', 'combat.js:669 (f.weak → " weak")'],
  ['sayi', 'zayif_kritik', '#overlay', '<div class="float crit weak" data-sj>ZAYIF! KRİTİK 310</div>', 'combat.js:669'],
  ['sayi', 'hasar_kalkanli', '#overlay', '<div class="float dmg" data-sj>64<small>◈ −20</small></div>', 'combat.js:669 (sub: kalkanın emdiği)'],
  ['sayi', 'emildi', '#overlay', '<div class="float shield" data-sj>◈ Emildi</div>', 'combat.js:668'],
  ['sayi', 'efsun', '#overlay', '<div class="float dmg efx efx-flame" data-sj>🔥 12</div>', 'combat.js:660-662 (silah efekti ek hasarı, efx-<el>)'],
  ['sayi', 'sifa', '#overlay', '<div class="float heal" data-sj>+95</div>', 'combat.js:676-678, 897 (regen), 925 (iksir)'],
  ['sayi', 'durum_iyi', '#overlay', '<div class="float st good" data-sj>⬆ Güçlenme</div>', 'combat.js:680'],
  ['sayi', 'durum_kotu', '#overlay', '<div class="float st bad" data-sj>☠ Zehir</div>', 'combat.js:680'],
  ['sayi', 'durum_kalkan', '#overlay', '<div class="float st shield" data-sj>🛡 Kalkan</div>', 'combat.js:680'],
  ['sayi', 'iska', '#overlay', '<div class="float miss" data-sj>Direndi</div>', 'combat.js:683'],
  ['sayi', 'sureli_zehir', '#overlay', '<div class="float dot poison" data-sj>☠ −14</div>', 'combat.js:897 (tur başı tik)'],
  ['sayi', 'sureli_yanik', '#overlay', '<div class="float dot burn" data-sj>🔥 −14</div>', 'combat.js:897'],
  ['sayi', 'sureli_kanama', '#overlay', '<div class="float dot bleed" data-sj>✂ −14</div>', 'combat.js:897'],
  ['sayi', 'patlatma', '#overlay', '<div class="float dot det poison" data-sj>☠🔥 −88</div>', 'combat.js:693'],
  ['sayi', 'himaye', '#overlay', '<div class="float dmg guard" data-sj>🛡 40</div>', 'combat.js:698'],
  ['sayi', 'ofke', '#overlay', '<div class="float crit" data-sj>ÖFKE ×2</div>', 'combat.js:902 (enrage)'],
  ['duyuru', 'oyuncu', '#overlay', '<div class="banner A" data-sj><small>Ardanver</small><b>Vuruş</b></div>', 'combat.js:275-282 showBanner(side A)'],
  ['duyuru', 'dusman', '#overlay', '<div class="banner B" data-sj><small>Yeni düşmanlar</small><b>Dalga 2/3</b></div>', 'combat.js:275-282 showBanner(side B)'],
  ['duyuru', 'boss_uyari', '#overlay', '<div class="banner B p33-uyari" data-sj><small>Boss güçlü bir yetenek hazırlıyor</small><b>⚠ Kül Fırtınası</b></div>', 'combat.js:761'],
  ['acilis_karti', 'normal', '#overlay', '<div class="bopen" data-sj style="animation-duration:2100ms"><i class="l" style="animation-duration:2100ms"></i><small>3 dalga</small><b>Vahran Ovası 1 · Küçük Bandikut</b><em>Savaş başlıyor</em><i class="r" style="animation-duration:2100ms"></i></div>', 'combat.js:286-301 openCard (süre 2100/hız ms)'],
  ['bitis_karti', 'yenilgi', '#overlay', '<div class="bend lose" data-sj><span class="rays"></span><b>Yenilgi</b><small>Geri çekil, güçlen, yeniden dene</small></div>', 'combat.js:302-306 endCard'],
  ['bitis_karti', 'beraberlik', '#overlay', '<div class="bend draw" data-sj><span class="rays"></span><b>Beraberlik</b><small>Tur sınırında kazanan yok</small></div>', 'combat.js:302-306 endCard'],
  ['boss_karti', 'normal', '#overlay', '<div class="bosscard" data-sj><i></i><small>Ovanın Hükümdarı</small><b>Kül Devi</b><em>Sv. 12 · Zayıflığı: Buz · 3 evre</em></div>', 'combat.js:309-323 bossCard'],
  ['usta_vinyet', 'oyuncu', '#overlay', '<div class="mvig A" data-sj></div>', 'combat.js:763 (usta yetenek)'],
  ['oto_ipucu', 'normal', '#battleUI', '<div class="oto-tip" data-sj><b>Otomatik</b> açık! Dokunursan savaşı senin yerine oynar; istediğin an kapatırsın.</div>', 'combat.js:51-62 otoHint'],
];
// Kök öğeye sınıf ekleyerek ölçülen durumlar (an 'sira' dondurulmuşken; ölçümden sonra geri alınır)
const SINIF_DURUM = [
  ['oyuncu_karti', 'dusuk_can', '#ystat', 'low', 'combat.js:522 (can < %30)'],
  ['hedef_karti', 'boss', '#btgt', 'boss', 'combat.js:565 (u.boss)'],
  ['bas_ustu', 'dusuk_can', '#overlay > .hud.B', 'low', 'combat.js:440 (can < %30)'],
  ['bas_ustu', 'boss', '#overlay > .hud.B', 'boss', 'combat.js:365 (u.boss || u.captain)'],
  ['bas_ustu', 'muttefik_hedef', '#overlay > .hud.A', 'ally', 'combat.js:448 (şifa hedefi)'],
  ['kontrol', 'otomatik_acik', '#bauto', 'on', 'combat.js:986'],
  ['kontrol', 'hiz_kapali', '#bspeed', 'off', 'combat.js:986 (PvP/ortak: ui.fast=false)'],
  ['sira_seridi', 'boss', '#border > .bo.B', 'boss', 'combat.js:497'],
];

(async () => {
  fs.mkdirSync(GORSEL_DIZIN, { recursive: true });
  const s = await O.sunucu(), tarayici = await chromium.launch();
  const sonuc = {}, degisken = {}, sprite = {}, kare = {}, uyari = [];
  for (const [halk] of O.HALKLAR) if (!fs.existsSync(O.durumYolu(halk))) await O.hazirla(tarayici, halk);
  for (const [halk, HAD] of O.HALKLAR) {
    const { ctx, p, hata } = await O.baglam(tarayici, halk, BOYUT[0], BOYUT[1], O.durumYolu(halk));
    const cdp = await ctx.newCDPSession(p);
    const sayfaKaynak = {};
    cdp.on('CSS.styleSheetAdded', ({ header: h }) => { sayfaKaynak[h.styleSheetId] = h; });
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    await O.gir(p);
    await p.evaluate(async () => { const C2 = await import('/js/ui-core.js'); const eski = C2.hooks.battleResult; C2.hooks.battleResult = (id, r) => { window.__sonuc = { id, r: JSON.parse(JSON.stringify(r)) }; return eski?.(id, r); }; });
    await O.savasaGir(p);
    // ---- kaynak eşleme ----
    const ofs = {};
    const kaynakAdi = async id => {
      if (ofs[id] !== undefined) return ofs[id];
      const h = sayfaKaynak[id] || {}; let r;
      if (h.sourceURL && /\/css\//.test(h.sourceURL)) r = { dosya: 'oyun-son/css/' + h.sourceURL.split('/css/')[1].split('?')[0], ek: 0 };
      else {
        let text = ''; try { text = (await cdp.send('CSS.getStyleSheetText', { styleSheetId: id })).text; } catch { }
        const i = text ? KAYNAK_HTML.indexOf(text.slice(0, Math.min(400, text.length))) : -1;
        if (i >= 0) r = { dosya: 'oyun-son/kaynak.html', ek: KAYNAK_HTML.slice(0, i).split('\n').length - 1 };
        else {
          let kim = ''; try { if (h.ownerNode) { const { node } = await cdp.send('DOM.describeNode', { backendNodeId: h.ownerNode }); const a = node.attributes || []; const j = a.indexOf('id'); kim = j >= 0 ? '#' + a[j + 1] : ''; } } catch { }
          r = { dosya: `JS ile eklenen <style${kim ? ' ' + kim : ''}> (${text.slice(0, 60).replace(/url\([^)]*\)/g, 'url(…)').replace(/\s+/g, ' ')}…)`, yok: 1 };
        }
      }
      return (ofs[id] = r);
    };
    const yer = async (kural, ozellik) => {
      if (!kural) return null;
      if (kural.origin === 'user-agent') return 'tarayıcı varsayılanı';
      if (kural.origin === 'inline') return 'satır içi stil (öğe)';
      const k = await kaynakAdi(kural.style.styleSheetId); if (!k) return '?';
      if (k.yok) return k.dosya;
      const sat = (ozellik?.range || kural.style.range)?.startLine; return sat == null ? k.dosya : `${k.dosya}:${sat + 1 + k.ek}`;
    };
    const kazanan = (kurallar, ad) => {
      let iyi = null;
      kurallar.forEach((kural, i) => {
        const liste = kural.style.cssProperties.filter(q => !q.disabled && q.parsedOk !== false);
        let q = liste.filter(q => q.name === ad && q.value !== undefined).pop();
        if (q && !q.range) { const k = liste.filter(x => KISA[x.name] && KISA[x.name].test(ad) && x.range).pop(); if (k) q = { ...q, range: k.range, kisa: k.name + ': ' + k.value }; }
        if (!q) { const k = liste.filter(x => KISA[x.name] && KISA[x.name].test(ad)).pop(); if (k) q = { name: ad, value: k.value, important: k.important, range: k.range, kisa: k.name }; }
        if (!q) return;
        const onem = q.important || / !important$/.test(q.value || '');
        if (!iyi || onem > iyi.onem || (onem === iyi.onem && i >= iyi.i)) iyi = { i, onem, kural, q };
      });
      return iyi;
    };
    const kuralListesi = m => [...(m.matchedCSSRules || []).map(x => x.rule), ...(m.inlineStyle ? [{ style: m.inlineStyle, origin: 'inline' }] : [])];
    const varCoz = async (m, ad, derinlik = 0) => {
      const katman = [kuralListesi(m), ...(m.inherited || []).map(kuralListesi)];
      for (let j = 0; j < katman.length; j++) {
        const w = kazanan(katman[j], ad); if (!w) continue;
        let kaynak = await yer(w.kural, w.q);
        if (w.kural.origin === 'inline') { const y = KOKDEG.find(([re]) => re.test(ad)); kaynak = j === katman.length - 1 ? 'html satır içi stil (çalışma anı: ' + (y ? y[1] : 'yükleyici JS') + ')' : 'satır içi stil'; }
        const deger = w.q.value.replace(/ !important$/, '');
        const e = { deger: deger.length > 160 && /blob:|data:/.test(deger) ? deger.slice(0, 120) + '…' : deger, kaynak };
        const urlv = urlKaydet(deger, 'değişken ' + ad + ' (' + HAD + ')'); if (urlv) e.gorsel = urlv.anahtar;
        if (derinlik < 5) for (const [, v] of deger.matchAll(/var\((--[\w-]+)/g)) await varCoz(m, v, derinlik + 1);
        (degisken[HAD] ||= {})[ad] ||= e;
        return e;
      }
      (degisken[HAD] ||= {})[ad] ||= { deger: null, kaynak: 'tanımsız (var() yedeği kullanılır)' };
      return null;
    };
    // görsel adresi → kayıt (baytlar sayfadan alınır; .bin dilimiyse varlik_listesi.json'daki PNG'ye eşlenir)
    let blobHarita = {};
    const bekleyenGorsel = new Map();
    const urlKaydet = (deger, nerede) => {
      let son = null;
      for (const [, u] of String(deger).matchAll(/url\("?([^")]+)"?\)/g)) son = gorselKaydet(u, nerede);
      return son;
    };
    const gorselKaydet = (u, nerede) => {
      let k;
      if (u.startsWith('blob:')) { const b = blobHarita[u]; k = b ? 'oyun-son' + b : 'blob:' + crypto.createHash('sha1').update(u).digest('hex').slice(0, 8); }
      else if (u.startsWith('data:')) k = 'data:' + crypto.createHash('sha1').update(u).digest('hex').slice(0, 12);
      else { try { k = 'oyun-son' + new URL(u).pathname; } catch { k = u; } }
      const v = KAYNAK_CIKTI.get(k);
      const kay = sprite[k] ||= { anahtar: k, cikti: v ? v.cikti : null, boyut: v ? [v.genislik, v.yukseklik] : null, varlik_anahtar: v ? v.anahtar : null, kullanan: [], halklar: [] };
      if (!kay.kullanan.includes(nerede)) kay.kullanan.push(nerede);
      if (!kay.halklar.includes(HAD)) kay.halklar.push(HAD);
      if (!kay.dosya && !bekleyenGorsel.has(k)) bekleyenGorsel.set(k, u);
      return kay;
    };
    const gorselleriIndir = async () => {
      for (const [k, u] of bekleyenGorsel) {
        const r = await p.evaluate(async u => {
          try {
            const res = await fetch(u); const tip = res.headers.get('content-type') || ''; const b = new Uint8Array(await res.arrayBuffer());
            let ham = b, tur = tip.split(';')[0];
            if (/svg/.test(tur) || /^data:image\/svg/.test(u)) { // SVG: 4× PNG'ye çevrilir (GECIS_REHBERI: satır içi SVG → 2× sprite; burada 4× kaynak)
              const im = new Image(); im.src = u; await im.decode(); const w = Math.max(16, (im.naturalWidth || 64) * 4), h = Math.max(16, (im.naturalHeight || 64) * 4);
              const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
              const d = c.toDataURL('image/png'); ham = Uint8Array.from(atob(d.split(',')[1]), x => x.charCodeAt(0)); tur = 'image/png';
            }
            let s = ''; for (let i = 0; i < ham.length; i += 0x8000) s += String.fromCharCode.apply(null, ham.subarray(i, i + 0x8000));
            return { tur, b64: btoa(s) };
          } catch (e) { return { hata: String(e).slice(0, 120) }; }
        }, u);
        if (r.hata) { uyari.push('görsel alınamadı ' + k + ': ' + r.hata); continue; }
        const ham = Buffer.from(r.b64, 'base64'), sha = crypto.createHash('sha1').update(ham).digest('hex').slice(0, 12);
        const uz = { 'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif' }[r.tur] || 'bin';
        const dosya = path.join(GORSEL_DIZIN, sha + '.' + uz); fs.writeFileSync(dosya, ham);
        Object.assign(sprite[k], { dosya, sha1: sha, mime: r.tur, bayt: ham.length });
      }
      bekleyenGorsel.clear();
    };
    // ---- bir öğenin jetonları ----
    const oz = async (m, cs, kurallar, kalitim, ozelAd, nerede) => {
      const out = {};
      for (const [ad, bas] of Object.entries(OZ)) {
        const deger = cs[ad]; if (deger === undefined) continue;
        if (bas !== null && deger === bas) continue;
        if (ozelAd && /^(width|height)$/.test(ad) && deger === 'auto') continue;
        let w = kazanan(kurallar, ad), nereden = null;
        if (!w && MIRAS.has(ad)) for (const k of kalitim) { w = kazanan(k, ad); if (w) { nereden = 'kalıtım'; break; } }
        const e = { css: deger };
        const u = birim(ad, deger); if (u !== undefined) e.unity = u;
        if (/color$/.test(ad)) { const h = renkHex(deger); if (h) e.hex = h; }
        if (w) { e.kaynak = await yer(w.kural, w.q); const bild = w.q.value.replace(/ !important$/, ''); if (bild !== deger) e.bildirim = (w.q.kisa ? w.q.kisa + ' → ' : '') + (bild.length > 160 ? bild.slice(0, 160) + '…' : bild); if (w.onem) e.onemli = true; if (nereden) e.kalitim = true;
          for (const [, vv] of bild.matchAll(/var\((--[\w-]+)/g)) { (e.degiskenler ||= []).push(vv); await varCoz(m, vv); } }
        else if (/^(width|height|display|transform-origin)$/.test(ad)) continue;
        else e.kaynak = MIRAS.has(ad) ? 'kalıtım (kök/ata)' : 'hesaplanan (kural yok)';
        if (/image|border-image-source/.test(ad)) { const s2 = urlKaydet(deger, nerede + ' ' + ad); if (s2) { e.gorsel = s2.anahtar; e.css = deger.length > 140 ? deger.replace(/url\("?blob:[^)]+\)/g, 'url(blob)').replace(/url\("?data:[^)]+\)/g, 'url(data)').slice(0, 220) : deger; } }
        out[ad] = e;
      }
      if (out['border-image-source'] && cs['border-image-slice']) {
        const sl = cs['border-image-slice'].replace(' fill', '').split(/\s+/).map(Number); const sl4 = [sl[0], sl[1] ?? sl[0], sl[2] ?? sl[0], sl[3] ?? sl[1] ?? sl[0]];
        const bw = cs['border-image-width'].split(/\s+/); const bw4 = [bw[0], bw[1] ?? bw[0], bw[2] ?? bw[0], bw[3] ?? bw[1] ?? bw[0]];
        const kal = ['top', 'right', 'bottom', 'left'].map((y, i) => { const b = bw4[i]; if (/px$/.test(b)) return parseFloat(b); if (/%$/.test(b)) return null; return parseFloat(b) * parseFloat(cs[`border-${y}-width`]); });
        out._unity_dilim = { dilim_ust_sag_alt_sol: sl4, cizim_kalinligi_px: kal, unity_border_LBRT: [sl4[3], sl4[2], sl4[1], sl4[0]], ppu_carpani: kal.map((k, i) => (k ? +(sl4[i] / (k * 2)).toFixed(3) : null)), dolgu: /fill/.test(cs['border-image-slice']) };
      }
      // @keyframes (CDP: bu düğüme uygulanan animasyon kuralları)
      const kf = (m.cssKeyframesRules || []).filter(r => (cs['animation-name'] || '').split(',').map(x => x.trim()).includes(r.animationName.text));
      for (const r of kf) if (!kare[r.animationName.text]) {
        const ilk = r.keyframes[0]; const kay = ilk ? await yer({ style: ilk.style, origin: ilk.origin }, null) : null;
        kare[r.animationName.text] = { kaynak: kay, kareler: r.keyframes.map(k => ({ an: k.keyText.text, stil: k.style.cssText.replace(/\s+/g, ' ').trim() })) };
      }
      return out;
    };
    const olcDugum = async (nid, nerede) => {
      const m = await cdp.send('CSS.getMatchedStylesForNode', { nodeId: nid });
      const { computedStyle } = await cdp.send('CSS.getComputedStyleForNode', { nodeId: nid });
      const cs = Object.fromEntries(computedStyle.map(x => [x.name, x.value]));
      const { model } = await cdp.send('DOM.getBoxModel', { nodeId: nid }).catch(() => ({ model: null }));
      const obj = await cdp.send('DOM.resolveNode', { nodeId: nid });
      const bilgi = (await cdp.send('Runtime.callFunctionOn', { objectId: obj.object.objectId, returnByValue: true, functionDeclaration: 'function(){const p=[];let e=this;while(e&&e.nodeType===1&&p.length<4){p.unshift(e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(typeof e.className==="string"&&e.className.trim()?"."+e.className.trim().split(/\\s+/).join("."):(e.className&&e.className.baseVal?"."+e.className.baseVal.trim().split(/\\s+/).join("."):"")));if(e.id)break;e=e.parentElement;}const b=this.getBoundingClientRect();return {secici:p.join(" > "),metin:(this.children.length>2?"":this.textContent.replace(/\\s+/g," ").trim()).slice(0,50),src:this.tagName==="IMG"?this.currentSrc||this.src:null,kutu:[+b.left.toFixed(1),+b.top.toFixed(1),+b.width.toFixed(1),+b.height.toFixed(1)]}}' })).result.value;
      const kat = { secici: bilgi.secici, kutu_px: model ? { g: model.width, y: model.height } : null, konum_px: bilgi.kutu };
      if (bilgi.metin) kat.metin = bilgi.metin;
      const kalitimListesi = (m.inherited || []).map(kuralListesi);
      kat.oge = await oz(m, cs, kuralListesi(m), kalitimListesi, null, nerede);
      if (bilgi.src) { const g = gorselKaydet(bilgi.src, nerede + ' <img src>'); kat.img_src = g.anahtar; }
      for (const ps of ['before', 'after']) {
        const pcs = (await cdp.send('Runtime.callFunctionOn', { objectId: obj.object.objectId, functionDeclaration: `function(){const c=getComputedStyle(this,'::${ps}');const o={};for(let i=0;i<c.length;i++)o[c[i]]=c.getPropertyValue(c[i]);return o;}`, returnByValue: true })).result.value;
        if (!pcs || pcs.content === 'none' || pcs.content === 'normal' || pcs.display === 'none') continue;
        const pe = (m.pseudoElements || []).find(x => x.pseudoType === ps);
        kat['::' + ps] = await oz({ ...m, cssKeyframesRules: m.cssKeyframesRules }, pcs, pe ? pe.matches.map(x => x.rule) : [], [kuralListesi(m), ...kalitimListesi], '::' + ps, nerede + '::' + ps);
      }
      return kat;
    };
    const olcBilesen = async (bilesen, durum, kokSec, parcalar, sentetik, ek = {}) => {
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const kok = (await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: kokSec }).catch(() => ({ nodeId: 0 }))).nodeId;
      if (!kok) { uyari.push(`bulunamadı: ${bilesen}@${durum} ${kokSec} (${HAD})`); return 0; }
      let n = 0;
      for (const [parca, sec] of Object.entries(parcalar)) {
        let hedef = kok;
        if (sec !== ':kok') {
          const r = sec.startsWith('#') ? await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: sec }).catch(() => ({ nodeId: 0 }))
            : await cdp.send('DOM.querySelector', { nodeId: kok, selector: sec.replace(/^>/, ':scope >') }).catch(() => ({ nodeId: 0 }));
          hedef = r.nodeId;
        }
        if (!hedef) continue;
        const kat = await olcDugum(hedef, `${bilesen}@${durum}.${parca} (${HAD})`);
        ((((sonuc[bilesen] ||= {})[durum] ||= {}).parcalar ||= {})[parca] ||= {})[HAD] = kat;
        Object.assign(sonuc[bilesen][durum], { sentetik: !!sentetik, ...ek });
        n++;
      }
      return n;
    };
    const anOlc = async ad => {
      blobHarita = await p.evaluate(() => window.__savas.blob);
      let n = 0; for (const [b, d, kok, parcalar, sen] of ANLAR[ad] || []) n += await olcBilesen(b, d, kok, parcalar, sen, { an: ad });
      await gorselleriIndir();
      console.log(HAD, ad, n, 'parça');
    };
    // ---- akış (savas_cek.js ile aynı anlar) ----
    await p.evaluate(() => { const b = document.querySelector('#skills .skill.act:not([disabled])'); if (b) b.click(); });
    await O.bekle(900); await p.evaluate(() => window.__dondur());
    await anOlc('sira');
    for (const [b, d, kap, html, kaynak] of SENTETIK) {
      await p.evaluate(([kap, html]) => { const k = document.querySelector(kap); const t = document.createElement('template'); t.innerHTML = html; const e = t.content.firstElementChild; e.style.left = e.style.left || '440px'; if (kap === '#overlay') e.style.transform = 'translate(440px, 200px) translate(-50%,-50%)'; k.appendChild(e); }, [kap, html]);
      await olcBilesen(b, d, `${kap} > [data-sj]`, P[b], true, { an: 'sira (sentetik ek)', isaretleme_kaynagi: 'oyun-son/js/' + kaynak, ornek_html: html });
      await p.evaluate(() => document.querySelectorAll('[data-sj]').forEach(e => e.remove()));
    }
    // Boss can çubuğu: syncBoss (combat.js:531-540) işaretlemesi #bboss içine yazılır
    await p.evaluate(() => { const e = document.getElementById('bboss'); e.dataset.sj0 = e.innerHTML; e.hidden = false; e.dataset.ph = '1'; e.innerHTML = '<div class="bb-top"><b>Kül Devi</b><span class="bb-ph">Evre II / III</span></div><div class="bb-bar"><s style="width:62%"></s><i style="width:55%"></i><u style="left:66.67%"></u><u style="left:33.33%"></u><em>%55</em></div>'; document.getElementById('battleUI').classList.add('bossf'); });
    await olcBilesen('boss_cubugu', 'evre2', '#bboss', P.boss_cubugu, true, { an: 'sira (sentetik ek)', isaretleme_kaynagi: 'oyun-son/js/combat.js:536-545 syncBoss (data-ph = min(2, evre))' });
    await p.evaluate(() => { const e = document.getElementById('bboss'); e.hidden = true; e.innerHTML = ''; document.getElementById('battleUI').classList.remove('bossf'); });
    // Durum simgeleri: syncStatus (combat.js:426) işaretlemesi
    await p.evaluate(() => { const s = document.querySelector('#overlay > .hud.A .sts'); s.innerHTML = '<i class="" title="Güçlenme">⬆</i><i class="bad" title="Zehir">☠</i>'; });
    await olcBilesen('bas_ustu', 'durumlu', '#overlay > .hud.A', P.bas_ustu, true, { an: 'sira (sentetik ek)', isaretleme_kaynagi: 'oyun-son/js/combat.js:422-427 syncStatus' });
    await p.evaluate(() => { document.querySelector('#overlay > .hud.A .sts').innerHTML = ''; });
    // MP yetmiyor (dry) — drawBar: <em class="dry">MP</em>
    await p.evaluate(() => { const b = document.querySelector('#skills .skill.act'); if (b) { b.dataset.sj0 = b.innerHTML; b.insertAdjacentHTML('beforeend', '<em class="dry" data-sjx>MP</em>'); b.disabled = true; } });
    await olcBilesen('beceri', 'mana_yetersiz', '#skills .skill.act', P.beceri, true, { an: 'sira (sentetik ek)', isaretleme_kaynagi: 'oyun-son/js/combat.js:576 (dry → <em class="dry">MP</em>)' });
    await p.evaluate(() => { const b = document.querySelector('#skills .skill.act'); if (b) { b.querySelector('[data-sjx]')?.remove(); b.disabled = false; } });
    for (const [b, d, sec, sinif, kaynak] of SINIF_DURUM) {
      await p.evaluate(([sec, sinif]) => { const e = document.querySelector(sec); if (e) { e.classList.add(sinif); e.dataset.sjs = sinif; } }, [sec, sinif]);
      const kokSec = b === 'kontrol' ? '#battleUI' : sec;
      await olcBilesen(b, d, kokSec, P[b], true, { an: 'sira (sınıf eklenerek)', isaretleme_kaynagi: 'oyun-son/js/' + kaynak, eklenen_sinif: sinif });
      await p.evaluate(([sec, sinif]) => { const e = document.querySelector(sec); if (e && e.dataset.sjs) { e.classList.remove(sinif); delete e.dataset.sjs; } }, [sec, sinif]);
    }
    await gorselleriIndir();
    await p.evaluate(() => window.__coz());
    // hasar anı
    const bekleyen = p.evaluate(() => window.__floatDondur(300));
    await p.evaluate(() => document.querySelector('#overlay > .hud.B.targetable, #overlay > .hud.targetable')?.click());
    if (await Promise.race([bekleyen, O.bekle(20000).then(() => null)])) await anOlc('hasar');
    await p.evaluate(() => window.__coz());
    // bekleme sayısı: bir sonraki oyuncu sırasında aktif beceri beklemede
    await O.oyuncuSirasi(p).catch(() => { });
    await p.evaluate(() => window.__dondur()); await anOlc('sira2'); await p.evaluate(() => window.__coz());
    // OTO 3x → bitiş kartı → sonuç
    await p.evaluate(() => { const a = document.getElementById('bauto'); if (!a.classList.contains('on')) a.click(); const s2 = document.getElementById('bspeed'); for (let i = 0; i < 3 && s2.textContent !== '3x'; i++) s2.click(); });
    const bitis = p.evaluate(() => new Promise(res => { const ov = document.getElementById('overlay'); const mo = new MutationObserver(ml => { for (const m of ml) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('bend')) { mo.disconnect(); import('/js/engine3d.js').then(E => { E.clock.scale = 1e-4; }); setTimeout(() => { window.__dondur(); res(1); }, 900); return; } }); mo.observe(ov, { childList: true }); }));
    if (await Promise.race([bitis, O.bekle(240000).then(() => null)])) { await anOlc('bitis'); await p.evaluate(async () => { window.__coz(); (await import('/js/engine3d.js')).clock.scale = 3; }); }
    await p.waitForSelector('#modal .p25bres', { timeout: 120000 }); await O.bekle(2000);
    await p.evaluate(() => window.__dondur()); await anOlc('zafer'); await p.evaluate(() => window.__coz());
    const yn = await p.evaluate(async st => { const S0 = window.__sonuc; if (!S0) return null; const UBm = await import('/js/ui-battle.js'); UBm.showResult({ id: S0.id, title: S0.r.title || '', ref: st, opts: {} }, { ...S0.r, win: false, stars: 0, akce: 0, xp: 0, loot: [], first: false, levels: 0, premium: null }, { stage: st }, false); return true; }, O.STAGE);
    if (yn) { await O.bekle(2000); await p.evaluate(() => window.__dondur()); await anOlc('yenilgi'); if (sonuc.sonuc?.yenilgi) sonuc.sonuc.yenilgi.sentetik = true; }
    if (hata.length) uyari.push(...[...new Set(hata)].slice(0, 20).map(x => HAD + ': ' + x));
    await ctx.close();
  }
  // ortak / halka özgü ayrımı
  const birlestir = (a, b) => {
    const o = { ortak: {}, Elentha: {}, Kragmir: {} };
    for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
      if (JSON.stringify(a?.[k]) === JSON.stringify(b?.[k])) o.ortak[k] = a[k]; else { if (a?.[k] !== undefined) o.Elentha[k] = a[k]; if (b?.[k] !== undefined) o.Kragmir[k] = b[k]; }
    }
    for (const k of Object.keys(o)) if (!Object.keys(o[k]).length) delete o[k];
    return o;
  };
  const bilesenler = {};
  for (const [b, durumlar] of Object.entries(sonuc)) for (const [d, x] of Object.entries(durumlar)) {
    const { parcalar = {}, ...meta } = x;
    const yeni = { ...meta, parcalar: {} };
    for (const [pc, h] of Object.entries(parcalar)) {
      const e = h.Elentha || {}, k = h.Kragmir || {};
      const r = { secici: e.secici || k.secici, kutu_px: { Elentha: e.kutu_px, Kragmir: k.kutu_px }, konum_px: { Elentha: e.konum_px, Kragmir: k.konum_px }, metin: { Elentha: e.metin, Kragmir: k.metin }, img_src: { Elentha: e.img_src, Kragmir: k.img_src } };
      if (!h.Elentha || !h.Kragmir) r.yalniz = h.Elentha ? 'Elentha' : 'Kragmir';
      for (const kat of ['oge', '::before', '::after']) if (e[kat] || k[kat]) r[kat] = birlestir(e[kat], k[kat]);
      yeni.parcalar[pc] = r;
    }
    ((bilesenler[b] ||= {})[d] = yeni);
  }
  const cikti = { bilesenler, degiskenler: degisken, gorseller: sprite, keyframes: kare, uyarilar: [...new Set(uyari)] };
  fs.writeFileSync(path.join(__dirname, '.jeton_ham.json'), JSON.stringify(cikti, null, 1));
  console.log('yazıldı unity/kabul/savas/.jeton_ham.json', Object.keys(bilesenler).length, 'bileşen,', Object.keys(sprite).length, 'görsel,', Object.keys(kare).length, 'keyframes,', cikti.uyarilar.length, 'uyarı');
  await tarayici.close(); s.close();
})();
