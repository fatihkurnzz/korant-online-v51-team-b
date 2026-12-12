// Savaş HUD web referansı: gerçek yerel (DD_LOCAL) savaşı belirli anlarda dondurup ekran görüntüsü + yerleşim alır.
// Kullanım (depo kökünden):  node unity/kabul/savas/savas_cek.js
//   ortam: BOYUT=880x406,667x375  HALK=sancak,ocak  GFX=mid  STAGE=1-1  PORT=8793  DURUM_DIZIN=<geçici>  YENI=1 (karakteri yeniden oluştur)
// Çıktı:  unity/kabul/savas/web/<an>_<halk>_<G>x<Y>.png ve <an>_<halk>_<G>x<Y>_yalnizhud.png
//         unity/kabul/savas/savas_duzeni.json (öğe → dikdörtgen; CSS px ve Unity birimi)
// Anlar:  sira   — oyuncunun ilk sırası, aktif beceri (ilk açık aktif yuva) seçili, hedefler işaretli, bilgi satırı açık
//         hasar  — o beceriyle düşmana vurulduktan sonra ilk hasar sayısı eklenince 300 ms (gerçek zaman) sonra dondurulur
//         bitis  — savaş sonu kartı (.bend.win, "Zafer"), OTO 3x ile bitirilen savaşta kart eklenince 900 ms sonra
//         zafer  — sonuç paneli (#modal .p25bres.zafer, ödül kartları) açıldıktan 2 sn sonra
//         yenilgi — SENTETİK: aynı oturumda showResult() gerçek sonuç kaydının win=false kopyasıyla çağrılır (gerçek CSS/işaretleme, uydurma sonuç)
// "yalnizhud": #stage (3B tuval + boyalı arka plan) ve sahne VFX resimleri gizlenir, zemin #120d09 (ortak.js YALNIZ_HUD_CSS).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const O = require('./ortak.js');
const CIKTI = path.join(__dirname, 'web');

// Ölçülen öğeler: [kimlik, seçici, işaretlemeyi üreten kod]. Çok eşleşen seçicilerde kimliğe .0, .1 … eklenir.
const C = 'oyun-son/js/combat.js', H = 'oyun-son/kaynak.html', UB = 'oyun-son/js/ui-battle.js';
const OGELER = [
  ['vinyet', '#bvig', `${H}:2305`],
  ['ust.baslik', '#btop', `${H}:2306; ${C}:469-473 setTitle`],
  ['ust.baslik.yazi', '#btitle', `${C}:470`],
  ['dalga', '#bwave', `${C}:469-473 setTitle`],
  ['dalga.buyuk', '#bwave > .bw-big', `${C}:472`],
  ['dalga.kucuk', '#bwave > small', `${C}:472`],
  ['dalga.noktalar', '#bwave > span', `${C}:472`],
  ['dalga.nokta', '#bwave > span > i', `${C}:472 (.done / .on)`],
  ['dalga.sayac', '#bwave > b:last-child', `${C}:472`],
  ['sira_seridi', '#border', `${H}:2308; ${C}:481-498 renderOrder`],
  ['sira_seridi.oge', '#border > .bo', `${C}:497 (.A/.B, .now, .boss)`],
  ['sira_seridi.portre', '#border > .bo > img', `${C}:478-480 portraitOf/yuzOf/mob2b`],
  ['sira_seridi.seviye', '#border > .bo > i', `${C}:497`],
  ['kontrol.sol', '#bctl', `${H}:2309`],
  ['cikis', '#bexit', `${H}:2309; ${C}:991`],
  ['kontrol.sag', '#bctl2', `${H}:2310`],
  ['hiz', '#bspeed', `${H}:2310; ${C}:984-987,990`],
  ['oto_iksir', '#bapot', `${H}:2310; ${C}:984-987,989`],
  ['otomatik', '#bauto', `${H}:2310; ${C}:984-987,988`],
  ['oto_ipucu', '.oto-tip', `${C}:51-62 otoHint`],
  ['bilgi_satiri', '#bwho', `${H}:2311; ${C}:621-628 askPlayer.draw`],
  ['beceri_cubugu', '#skills', `${H}:2312; ${C}:569-592 drawBar`],
  ['beceri_cubugu.sira', '#skills > .yrow', `${C}:589`],
  ['beceri_cubugu.uc_sol', '#skills .yr-end.l', `${C}:589`],
  ['beceri_cubugu.uc_sag', '#skills .yr-end.r', `${C}:589`],
  ['beceri', '#skills .yrow > .skill', `${C}:573-583 (.basic/.act/.lock/.empty, .sel, [disabled])`],
  ['beceri.ikon', '#skills .yrow > .skill > span', `${C}:576 skillIcon (js/skill-icons.js:224)`],
  ['beceri.bekleme', '#skills .yrow > .skill > em', `${C}:576 (s.cd / em.dry "MP")`],
  ['beceri.mana', '#skills .yrow > .skill > i.mpc', `${C}:574,576 battle.costOf`],
  ['beceri.kilit_seviye', '#skills .yrow > .skill > i.lv', `${C}:582`],
  ['beceri.ad', '#skills .yrow > .skill > small', `${C}:576,582,583`],
  ['iksirler', '#skills .ypots', `${C}:589`],
  ['iksir', '#skills .ypots > .skill.pot', `${C}:584-588 pot()`],
  ['iksir.ikon', '#skills .ypots > .skill.pot > span', `${C}:586 potSvg (js/iksir.js:5)`],
  ['iksir.sayi', '#skills .ypots > .skill.pot > i.pn', `${C}:585-586 battle.potLeft`],
  ['iksir.bekleme', '#skills .ypots > .skill.pot > em', `${C}:585-586 u.cdHp/u.cdMp`],
  ['birincil', '#bprim', `${H}:2313; ${C}:982-983 prim`],
  ['oyuncu_karti', '#ystat', `${C}:512-517`],
  ['oyuncu_karti.portre', '#ystat .yport', `${C}:515`],
  ['oyuncu_karti.portre_resim', '#ystat .yport > img', `${C}:478 yuzOf`],
  ['oyuncu_karti.seviye_rozeti', '#ystat .ylv', `${C}:515`],
  ['oyuncu_karti.ad', '#ystat .ynm', `${C}:515`],
  ['oyuncu_karti.sv', '#ystat .ysv', `${C}:515`],
  ['oyuncu_karti.can', '#ystat .yb.hp', `${C}:515,518-524 syncStat`],
  ['oyuncu_karti.can_iz', '#ystat .yb.hp > s', `${C}:522 (iz)`],
  ['oyuncu_karti.can_dolu', '#ystat .yb.hp > i', `${C}:522`],
  ['oyuncu_karti.can_yazi', '#ystat .yb.hp > b', `${C}:522 sayiB`],
  ['oyuncu_karti.mana', '#ystat .yb.mp', `${C}:515,523`],
  ['oyuncu_karti.mana_dolu', '#ystat .yb.mp > i', `${C}:523`],
  ['oyuncu_karti.mana_yazi', '#ystat .yb.mp > b', `${C}:523`],
  ['parti_rayi', '#bparty', `${C}:527-528,547-554 syncSide`],
  ['parti_rayi.oge', '#bparty > .bp', `${C}:553 (.dead/.now/.me)`],
  ['hedef_karti', '#btgt', `${C}:555-567 syncSide`],
  ['hedef_karti.ad', '#btgt .bt-info > b', `${C}:566`],
  ['hedef_karti.cubuk', '#btgt .bt-bar', `${C}:566`],
  ['hedef_karti.cubuk_dolu', '#btgt .bt-bar > i', `${C}:566`],
  ['hedef_karti.cubuk_yazi', '#btgt .bt-bar > em', `${C}:566`],
  ['hedef_karti.alt', '#btgt .bt-info > small', `${C}:566`],
  ['hedef_karti.portre', '#btgt .bt-port', `${C}:566`],
  ['boss_cubugu', '#bboss:not([hidden])', `${C}:533-545 syncBoss`],
  ['buff_rozeti', '#p28brz:not([hidden])', `${C}:504-507 (hooks.p28Hud)`],
  ['anit_seridi', '#bdwbar', `${C}:413-418 syncBdw`],
  ['bas_ustu', '#overlay > .hud', `${C}:363-371 place; 438-449 güncelleme (.A/.B, .boss/.mon/.big, .active/.targetable/.ally/.low)`],
  ['bas_ustu.ad', '#overlay > .hud > .nm', `${C}:366`],
  ['bas_ustu.seviye', '#overlay > .hud > .lv', `${C}:366`],
  ['bas_ustu.can', '#overlay > .hud .hp', `${C}:366,440`],
  ['bas_ustu.mana', '#overlay > .hud .mp', `${C}:366,442`],
  ['bas_ustu.sira_dolumu', '#overlay > .hud .tm', `${C}:366,441`],
  ['bas_ustu.durumlar', '#overlay > .hud .sts', `${C}:422-427 syncStatus`],
  ['bas_ustu.durum', '#overlay > .hud .sts > i', `${C}:426 STATUS[s].icon`],
  ['sayi', '#overlay > .float', 'oyun-son/js/engine3d.js:296-318 floatText; combat.js:655-703 applyFx, 890-907 turn, 922-930 pot'],
  ['sayi.alt', '#overlay > .float > small', 'oyun-son/js/engine3d.js:300'],
  ['duyuru', '#overlay > .banner', `${C}:275-282 showBanner`],
  ['acilis_karti', '#overlay > .bopen', `${C}:286-301 openCard`],
  ['bitis_karti', '#overlay > .bend', `${C}:302-306 endCard`],
  ['bitis_karti.baslik', '#overlay > .bend > b', `${C}:304`],
  ['bitis_karti.alt', '#overlay > .bend > small', `${C}:304`],
  ['boss_karti', '#overlay > .bosscard', `${C}:309-323 bossCard`],
  ['sonuc.karartma', '#modal:not([hidden])', 'oyun-son/js/ui-core.js:242 showModal'],
  ['sonuc.kutu', '#modal > .box.p25bres', `${UB}:330-386 showResult → showModal(…, 'p25bres p25r zafer|yenilgi') :373-381`],
  ['sonuc.kapat', '#modal > .box.p25bres > .mx', 'oyun-son/js/ui-core.js:242; ui-battle.js:384-385 (data-a=hub)'],
  ['sonuc.ust', '.p25bres .p25r-ust', `${UB}:373`],
  ['sonuc.arma', '.p25bres .p25r-arma', `${UB}:373 (--p25d-zafer, ui-battle.js:316-322, p25-d-png.js)`],
  ['sonuc.baslik', '.p25bres .p25r-t', `${UB}:373`],
  ['sonuc.yildizlar', '.p25bres .p25r-yil', `${UB}:369`],
  ['sonuc.yildiz', '.p25bres .p25r-yil > i', `${UB}:370 P25_STAR (:313)`],
  ['sonuc.alt_yazi', '.p25bres .p25r-alt', `${UB}:369`],
  ['sonuc.icerik', '.p25bres .p25r-in', `${UB}:374`],
  ['sonuc.kartlar', '.p25bres .p25r-cards', `${UB}:375`],
  ['sonuc.kart', '.p25bres .p25r-card', `${UB}:375 (.ak/.xp/.es)`],
  ['sonuc.kart.etiket', '.p25bres .p25r-card > small', `${UB}:375`],
  ['sonuc.kart.deger', '.p25bres .p25r-card > b', `${UB}:375`],
  ['sonuc.kart.not', '.p25bres .p25r-card > em', `${UB}:375`],
  ['sonuc.kart.odul', '.p25bres .p25r-card .loot', `${UB}:328 tekOdul / lootBox (ui-core.js)`],
  ['sonuc.ek', '.p25bres .p25r-ek', `${UB}:377-380`],
  ['sonuc.ek.satir', '.p25bres .p25r-ek > p', `${UB}:340-361 extra`],
  ['sonuc.dugmeler', '.p25bres .mbtns', `${UB}:381`],
  ['sonuc.dugme', '.p25bres .mbtns > button', `${UB}:372 B() (.k-btn2, vurgulu: .k-btn1.on)`],
];
const OLC = ogeler => {
  const out = [];
  for (const [id, sec, kaynak] of ogeler) {
    const list = [...document.querySelectorAll(sec)];
    list.forEach((e, i) => {
      const b = e.getBoundingClientRect(); if (!b.width || !b.height) return;
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      let gorunur = true; for (let a = e; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0 || a.hidden) { gorunur = false; break; } }
      out.push({ id: list.length > 1 ? `${id}.${i}` : id, secici: sec, kaynak, etiket: e.tagName.toLowerCase(), sinif: typeof e.className === 'string' ? e.className.trim() : '',
        ...(e.disabled ? { devre_disi: true } : {}),
        metin: (e.children.length > 3 ? '' : e.textContent.replace(/\s+/g, ' ').trim()).slice(0, 60),
        css_px: { x: +b.left.toFixed(1), y: +b.top.toFixed(1), g: +b.width.toFixed(1), yuk: +b.height.toFixed(1) },
        unity: { x: +(b.left * 2).toFixed(1), y: +(b.top * 2).toFixed(1), g: +(b.width * 2).toFixed(1), yuk: +(b.height * 2).toFixed(1) },
        gorunur, opaklik: +cs.opacity });
    });
  }
  return out;
};

async function an(p, ad, halkAd, G, Y, duzen, notlar) {
  const dosya = `${ad}_${halkAd.toLowerCase()}_${G}x${Y}`;
  await p.screenshot({ path: path.join(CIKTI, dosya + '.png') });
  const ogeler = await p.evaluate(OLC, OGELER);
  await p.addStyleTag({ content: O.YALNIZ_HUD_CSS }).then(h => h.evaluate(e => e.setAttribute('data-yalnizhud', '1')));
  await p.screenshot({ path: path.join(CIKTI, dosya + '_yalnizhud.png') });
  await p.evaluate(() => document.querySelectorAll('style[data-yalnizhud]').forEach(e => e.remove()));
  const kok = await p.evaluate(() => ({ sinif: document.documentElement.className, halk: document.documentElement.dataset.faction }));
  ((duzen.anlar[ad] ||= {})[halkAd] ||= {})[`${G}x${Y}`] = { goruntu: 'web/' + dosya + '.png', yalniz_hud: 'web/' + dosya + '_yalnizhud.png', tuval_unity: [G * 2, Y * 2], kok_sinif: kok.sinif, ...notlar, ogeler };
  console.log(' ', dosya, ogeler.length, 'öğe', notlar.not || '');
}

(async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  const s = await O.sunucu(), tarayici = await chromium.launch();
  const halklar = O.HALKLAR.filter(([h]) => !process.env.HALK || process.env.HALK.split(',').includes(h));
  for (const [halk] of halklar) if (process.env.YENI || !fs.existsSync(O.durumYolu(halk))) { console.log('hazırlık', halk); await O.hazirla(tarayici, halk); }
  const yol = path.join(__dirname, 'savas_duzeni.json');
  const duzen = fs.existsSync(yol) && process.env.BOYUT ? JSON.parse(fs.readFileSync(yol, 'utf8')) : { anlar: {} };
  Object.assign(duzen, {
    _aciklama: 'Savaş HUD yerleşimi (gerçek yerel savaş, dondurulmuş anlar). css_px: tarayıcı CSS pikseli, sol üst köken. unity: 1 CSS px = 2 birim (referans tuval 1760×812; 667×375 için tuval 1334×750, Match=1 yükseklik), sol üst köken — RectTransform için y ters çevrilir. ' +
      'bas_ustu.* ve sayi.* öğeleri 3B birimin baş izdüşümüne bağlıdır (combat.js:431-459, engine3d.js:306-318): konumları sahneye/kameraya göre değişir, sabit yerleşim değildir. ' +
      'gorunur=false: öğe DOM\'da ama bir atası gizli/şeffaf. Üretici: unity/kabul/savas/savas_cek.js',
    uretim: new Date().toISOString(), gfx_kademe: O.GFX, asama: O.STAGE, ogeler_tanim: OGELER.map(([id, secici, kaynak]) => ({ id, secici, kaynak })),
  });
  for (const [halk, halkAd] of halklar) for (const [G, Y] of O.BOYUTLAR) {
    console.log(halkAd, `${G}x${Y}`);
    const { ctx, p, hata } = await O.baglam(tarayici, halk, G, Y, O.durumYolu(halk));
    try {
      await O.gir(p);
      // sonuç kaydını yakala (yenilgi sentetiği için)
      await p.evaluate(async () => { const C2 = await import('/js/ui-core.js'); const eski = C2.hooks.battleResult; C2.hooks.battleResult = (id, r) => { window.__sonuc = { id, r: JSON.parse(JSON.stringify(r)) }; return eski?.(id, r); }; });
      await O.savasaGir(p);
      // (a) sıra: ilk açık aktif beceri seçilir (yoksa temel saldırı seçili kalır)
      const secilen = await p.evaluate(() => { const b = document.querySelector('#skills .skill.act:not([disabled])'); if (b) b.click(); return b ? b.dataset.skill : document.querySelector('#skills .skill.sel')?.dataset.skill; });
      await O.bekle(900);
      await p.evaluate(() => window.__dondur());
      await an(p, 'sira', halkAd, G, Y, duzen, { secili_beceri: secilen });
      await p.evaluate(() => window.__coz());
      // (b) hasar: seçili beceriyle ilk geçerli düşmana dokun; ilk hasar sayısından 300 ms sonra dondur
      const bekleyen = p.evaluate(() => window.__floatDondur(300));
      await p.evaluate(() => document.querySelector('#overlay > .hud.B.targetable, #overlay > .hud.targetable')?.click());
      const ilk = await Promise.race([bekleyen, O.bekle(20000).then(() => null)]);
      if (ilk) await an(p, 'hasar', halkAd, G, Y, duzen, { ilk_sayi: ilk, not: 'ilk hasar sayısı eklendikten 300 ms sonra (floatText ömrü 1,1 sn gerçek zaman)' });
      else console.log('  hasar sayısı gelmedi');
      await p.evaluate(() => window.__coz());
      // OTO + 3x ile savaşı bitir
      await O.oyuncuSirasi(p).catch(() => { });
      await p.evaluate(() => { const a = document.getElementById('bauto'); if (!a.classList.contains('on')) a.click(); const s2 = document.getElementById('bspeed'); for (let i = 0; i < 3 && s2.textContent !== '3x'; i++) s2.click(); });
      // (c0) bitiş kartı
      const bitis = p.evaluate(() => new Promise(res => { const ov = document.getElementById('overlay'); const mo = new MutationObserver(ml => { for (const m of ml) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('bend')) { mo.disconnect(); import('/js/engine3d.js').then(E => { E.clock.scale = 1e-4; }); setTimeout(() => { window.__dondur(); res(n.className); }, 900); return; } }); mo.observe(ov, { childList: true }); }));
      const bk = await Promise.race([bitis, O.bekle(240000).then(() => null)]);
      if (bk) { await an(p, 'bitis', halkAd, G, Y, duzen, { kart: bk, not: 'endCard eklendikten 900 ms sonra (CSS animasyonu 2,6 sn gerçek zaman); oyun saati bu arada durduruldu (sonuç paneli açılmasın)' }); await p.evaluate(async () => { window.__coz(); (await import('/js/engine3d.js')).clock.scale = 3; }); }
      // (c) sonuç paneli
      await p.waitForSelector('#modal .p25bres', { timeout: 120000 });
      await O.bekle(2000);
      await p.evaluate(() => window.__dondur());
      await an(p, 'zafer', halkAd, G, Y, duzen, { sonuc: await p.evaluate(() => window.__sonuc && { kazandi: window.__sonuc.r.win, yildiz: window.__sonuc.r.stars, akce: window.__sonuc.r.akce, xp: window.__sonuc.r.xp, ganimet: window.__sonuc.r.loot }) });
      await p.evaluate(() => window.__coz());
      // (d) yenilgi (sentetik)
      const yn = await p.evaluate(async st => {
        const S0 = window.__sonuc; if (!S0) return null;
        const UBm = await import('/js/ui-battle.js');
        const r = { ...S0.r, win: false, stars: 0, akce: 0, xp: 0, loot: [], first: false, levels: 0, premium: null };
        UBm.showResult({ id: S0.id, title: S0.r.title || '', ref: st, opts: {} }, r, { stage: st }, false);
        return true;
      }, O.STAGE);
      if (yn) { await O.bekle(2000); await p.evaluate(() => window.__dondur()); await an(p, 'yenilgi', halkAd, G, Y, duzen, { sentetik: true, not: 'SENTETİK: showResult() gerçek sonuç kaydının win=false, ödülsüz kopyasıyla çağrıldı (işaretleme ve CSS gerçek)' }); }
    } catch (e) { console.log('  HATA', e.message.slice(0, 300)); hata.push('betik: ' + e.message.slice(0, 200)); }
    if (hata.length) { (duzen.hatalar ||= {})[`${halkAd}_${G}x${Y}`] = [...new Set(hata)].slice(0, 30); console.log('  sayfa hataları:', hata.length); }
    await ctx.close();
  }
  fs.writeFileSync(yol, JSON.stringify(duzen, null, 1));
  await tarayici.close(); s.close();
})();
