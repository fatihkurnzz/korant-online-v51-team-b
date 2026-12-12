// Durum etkisi simgeleri (content.js STATUS[].icon): web'de yazı karakteri/emoji olarak çizilir (combat.js:426 syncStatus,
// .hud .sts > i). Unity TMP bu karakterlerin çoğunu (emoji, ⛓ ⤓ ❖ …) varsayılan yazı tipinde bulamaz; bu betik her simgeyi
// oyunun KENDİ CSS'iyle (#overlay .hud .sts > i ve .bad) Chromium'da 4× çizer ve PNG'ye keser → TMP Sprite Asset kaynağı.
// Kullanım (depo kökünden): node unity/kabul/savas/durum_ikon_cek.js  → <DURUM_DIZIN>/durum_ikon/*.png + durum_ikon.json
// Not: emoji görünüşü yazı tipine bağlıdır (burada Noto Color Emoji; Android ile aynı aile, iOS'ta Apple Color Emoji).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const O = require('./ortak.js');
const CIKTI = path.join(O.DURUM, 'durum_ikon');
(async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  const { STATUS } = await import(path.join(O.OYUN, 'shared/content.js'));
  const s = await O.sunucu(), tarayici = await chromium.launch();
  if (!fs.existsSync(O.durumYolu('sancak'))) await O.hazirla(tarayici, 'sancak');
  const ctx = await tarayici.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 4, serviceWorkers: 'block', storageState: O.durumYolu('sancak') });
  const p = await ctx.newPage();
  await O.gir(p);
  const liste = Object.entries(STATUS).map(([k, v]) => ({ k, icon: v.icon, ad: v.name, iyi: !!v.good }));
  await p.evaluate(liste => {
    const ov = document.getElementById('overlay');
    const h = document.createElement('div'); h.className = 'hud B'; h.id = 'durumvitrin'; h.style.cssText = 'transform:translate(440px,200px) translate(-50%,-100%);opacity:1';
    h.innerHTML = '<i class="lv">1</i><div class="bars"><div class="hp"><b class="tr" style="width:100%"></b><div style="width:100%"></div></div><div class="tm"><div style="width:10%"></div></div><div class="sts">' +
      liste.map(x => `<i class="${x.iyi ? '' : 'bad'}" data-k="${x.k}" title="${x.ad}">${x.icon}</i>`).join('') + '</div></div>';
    ov.appendChild(h);
  }, liste);
  // Köşelerin saydam kalması için simgeler dışındaki her şeyi gizle (yuvarlak köşelerden arka plan sızmasın)
  await p.addStyleTag({ content: '*,*::before,*::after{visibility:hidden!important} #durumvitrin .sts>i{visibility:visible!important} html,body{background:transparent!important}' });
  await O.bekle(500);
  const kayit = {};
  for (const x of liste) {
    const e = await p.$(`#durumvitrin .sts > i[data-k="${x.k}"]`);
    const kutu = await e.boundingBox();
    const stil = await e.evaluate(n => { const c = getComputedStyle(n); return { font: c.fontFamily, boyut: c.fontSize, renk: c.color, arka: c.backgroundColor, kenar: c.borderRadius, golge: c.textShadow }; });
    await e.screenshot({ path: path.join(CIKTI, x.k + '.png'), omitBackground: true });
    kayit[x.k] = { karakter: x.icon, kod: [...x.icon].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' '), ad: x.ad, iyi: x.iyi, kutu_css_px: [+kutu.width.toFixed(1), +kutu.height.toFixed(1)], cizim_olcegi: 4, stil };
  }
  fs.writeFileSync(path.join(CIKTI, 'durum_ikon.json'), JSON.stringify(kayit, null, 1));
  console.log(Object.keys(kayit).length, 'durum simgesi →', CIKTI);
  await tarayici.close(); s.close();
})();
