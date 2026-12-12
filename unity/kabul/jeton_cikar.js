// Tasarım jetonları: vitrindeki her bileşenin hesaplanmış (computed) CSS değerleri + kazanan bildirimin kaynağı (dosya:satır).
// Kullanım (depo kökünden): node unity/kabul/jeton_cikar.js   → unity/tools/tasarim_jetonlari.json
// Kaynak eşleme Chrome DevTools Protocol ile: CSS.getMatchedStylesForNode → kazanan kural (önem + kademe sırası) → styleSheet
// sourceURL + satır. Satır içi <style> blokları kaynak.html'deki satıra çevrilir (vitrin.html her bloğun başına /*@kaynak.html:N*/ yazar).
// var(--x) zinciri çözülür; blob: adresleri vitrinin kaydettiği .bin dilimine, oradan unity/tools/varlik_listesi.json ile PNG'ye eşlenir.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const { sunucu, HALKLAR, SAHNELER } = require('./vitrin_cek.js');
const KOK = path.resolve(__dirname, '../..');
const LISTE = JSON.parse(fs.readFileSync(path.join(KOK, 'unity/tools/varlik_listesi.json'), 'utf8')).varliklar;
const GOMULU = new Map();
const KAYNAK_CIKTI = new Map([...LISTE.map(v => [v.kaynak, v]), ...LISTE.filter(v => v.tur === 'js-base64').map(v => ['oyun-son/' + v.anahtar, v])]);
const BOYUT = (process.env.BOYUT || '880x406').split('x').map(Number);

// Kaydedilen özellikler ve başlangıç değerleri (başlangıçtaki değerler yazılmaz; ::before/::after yalnız content varsa)
const OZ = {
  'color': null, 'background-color': 'rgba(0, 0, 0, 0)', 'background-image': 'none', 'background-size': 'auto', 'background-position': '0% 0%', 'background-repeat': 'repeat', 'background-clip': 'border-box', 'background-blend-mode': 'normal',
  'border-top-width': '0px', 'border-right-width': '0px', 'border-bottom-width': '0px', 'border-left-width': '0px',
  'border-top-style': 'none', 'border-right-style': 'none', 'border-bottom-style': 'none', 'border-left-style': 'none',
  'border-top-color': null, 'border-right-color': null, 'border-bottom-color': null, 'border-left-color': null,
  'border-top-left-radius': '0px', 'border-top-right-radius': '0px', 'border-bottom-right-radius': '0px', 'border-bottom-left-radius': '0px',
  'border-image-source': 'none', 'border-image-slice': '100%', 'border-image-width': '1', 'border-image-outset': '0', 'border-image-repeat': 'stretch',
  'box-shadow': 'none', 'text-shadow': 'none', 'filter': 'none', 'backdrop-filter': 'none', 'opacity': '1', 'mix-blend-mode': 'normal', 'clip-path': 'none', 'mask-image': 'none', '-webkit-mask-image': 'none',
  'font-family': null, 'font-size': null, 'font-weight': null, 'font-style': 'normal', 'letter-spacing': 'normal', 'line-height': 'normal', 'text-transform': 'none', 'font-variant-caps': 'normal', 'font-variant-numeric': 'normal', 'text-align': 'start', 'white-space': 'normal', '-webkit-text-stroke-width': '0px', '-webkit-text-fill-color': null,
  'padding-top': '0px', 'padding-right': '0px', 'padding-bottom': '0px', 'padding-left': '0px',
  'margin-top': '0px', 'margin-right': '0px', 'margin-bottom': '0px', 'margin-left': '0px',
  'width': null, 'height': null, 'min-width': '0px', 'min-height': '0px', 'max-width': 'none', 'max-height': 'none',
  'display': null, 'position': 'static', 'top': 'auto', 'right': 'auto', 'bottom': 'auto', 'left': 'auto', 'z-index': 'auto', 'transform': 'none',
  'flex-direction': 'row', 'align-items': 'normal', 'justify-content': 'normal', 'gap': 'normal', 'grid-template-columns': 'none',
  'content': 'normal', 'overflow-x': 'visible', 'overflow-y': 'visible', 'animation-name': 'none',
};
const MIRAS = new Set(['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'line-height', 'text-transform', 'font-variant-caps', 'font-variant-numeric', 'text-align', 'white-space', 'text-shadow', '-webkit-text-stroke-width', '-webkit-text-fill-color']);
const KISA = { 'border-image': /^border-image-/, 'border': /^border-(top|right|bottom|left)-(width|style|color)$/, 'border-width': /^border-\w+-width$/, 'border-style': /^border-\w+-style$/, 'border-color': /^border-\w+-color$/,
  'border-top': /^border-top-/, 'border-right': /^border-right-/, 'border-bottom': /^border-bottom-/, 'border-left': /^border-left-/, 'border-radius': /radius$/, 'padding': /^padding-/, 'margin': /^margin-/, 'background': /^background-/,
  'font': /^(font-|line-height)/, 'inset': /^(top|right|bottom|left)$/, 'mask': /mask-image$/, '-webkit-mask': /mask-image$/, 'overflow': /^overflow-/, 'gap': /gap/, 'flex-flow': /^flex-direction$/, 'grid-template': /grid-template/, 'animation': /^animation-/, 'text-decoration': /^text-decoration/, '-webkit-text-stroke': /^-webkit-text-stroke/, 'place-items': /^align-items$/ };

// Her data-v bileşeni için ek parçalar (bileşen öğesine göre göreli seçiciler; ':kok' bileşenin kendisi)
const PARCA = [
  [/^pencere$/, { cerceve: ':kok', pencere_arkasi: '#win', karartma: '#win > .scrim', baslik_satiri: ':kok > header', govde: ':kok > .wbody' }],
  [/^pencere\.baslik$/, { yazi: ':kok', ikon: ':kok > .kp-hi' }],
  [/^pencere\.kaynak$/, { kap: ':kok', hap: ':kok > .wg', hap_ikon: ':kok > .wg > .ri' }],
  [/^sekme\.serit$/, { serit: ':kok' }],
  [/^sekme$/, { dugme: ':kok', etiket: ':kok > span:not(.tico)', alt_yazi: ':kok small', ikon: ':kok > .tico' }],
  [/^liste$/, { satir: ':kok', madalyon: ':kok > .med', baslik: ':kok .grow > b', aciklama: ':kok .grow > .mut' }],
  [/^modal$/, { kutu: ':kok', karartma: '#modal' }],
  [/^modal\.icerik$/, { kap: ':kok', metin: ':kok > p', dugme_satiri: ':kok > .mbtns' }],
  [/^kart2?$/, { kart: ':kok', baslik: ':kok > b', aciklama: ':kok > .mut' }],
];
const parcalar = id => { for (const [re, p] of PARCA) if (re.test(id)) return p; return { kok: ':kok' }; };

const px = v => { const m = /^(-?[\d.]+)px$/.exec(v); return m ? +m[1] : null; };
const birim = (ad, v) => {
  if (v == null) return undefined;
  if (/^(font-size|letter-spacing|line-height|width|height|min-|max-|padding|margin|border-.*-(width|radius)|top|right|bottom|left|gap)/.test(ad)) { const n = px(v); if (n != null) return +(n * 2).toFixed(2); }
  if (/(shadow)$/.test(ad) && v !== 'none') return v.replace(/(-?[\d.]+)px/g, (_, n) => (+n * 2).toFixed(1) + 'u');
  return undefined;
};
const renkHex = v => { const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(v); if (!m) return undefined; const h = [m[1], m[2], m[3]].map(x => (+x).toString(16).padStart(2, '0')).join(''); const a = m[4] == null ? 1 : +m[4]; return '#' + h + (a < 1 ? Math.round(a * 255).toString(16).padStart(2, '0') : ''); };

(async () => {
  const s = await sunucu(), port = s.address().port, tarayici = await chromium.launch();
  const sonuc = {}; const degisken = {}; const sprite = {}; const uyari = [];
  for (const [halk, HAD] of HALKLAR) for (const sahne of SAHNELER) {
    const ctx = await tarayici.newContext({ viewport: { width: BOYUT[0], height: BOYUT[1] }, deviceScaleFactor: 1, hasTouch: true });
    const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
    const sayfaKaynak = {}; // styleSheetId → { url, ofs } (satır ofseti)
    cdp.on('CSS.styleSheetAdded', ({ header: h }) => { sayfaKaynak[h.styleSheetId] = { url: h.sourceURL, satir0: h.startLine, inline: h.isInline, dinamik: h.isConstructed || (!h.sourceURL || /vitrin\.html/.test(h.sourceURL)) }; });
    await p.goto(`http://127.0.0.1:${port}/vitrin.html?halk=${halk}&sahne=${sahne}`);
    await p.waitForFunction(() => document.documentElement.dataset.vitrin, null, { timeout: 60000 });
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const blob = await p.evaluate(() => window.VITRIN.blob);
    // satır içi blokların kaynak.html satırı: metnin başındaki /*@kaynak.html:N*/
    const ofs = {};
    const kaynakAdi = async id => {
      if (ofs[id] !== undefined) return ofs[id];
      const h = sayfaKaynak[id] || {}; let r = null;
      if (h.url && /\/css\//.test(h.url)) r = { dosya: 'oyun-son/css/' + h.url.split('/css/')[1], ek: 0 };
      else { try { const { text } = await cdp.send('CSS.getStyleSheetText', { styleSheetId: id }); const m = /^\/\*@kaynak\.html:(\d+)\*\//.exec(text); if (m) r = { dosya: 'oyun-son/kaynak.html', ek: +m[1] - 1 }; else if (/^:root\{--kdg-/.test(text)) r = { dosya: 'oyun-son/js/ui-kaplama.js (kdPaket, çalışma anı)', yok: 1 }; else if (/^html\[data-faction="ocak"\]\{--k-frame/.test(text)) r = { dosya: 'oyun-son/js/ui-kaplama.js (p24Kit, çalışma anı)', yok: 1 }; else r = { dosya: 'unity/kabul/vitrin.html (vitrin yerleşimi)', yok: 1 }; } catch { r = { dosya: '?', yok: 1 }; } }
      return (ofs[id] = r);
    };
    const yer = async (kural, ozellik) => {
      if (!kural) return null;
      if (kural.kok_satir_ici) return 'oyun-son/js/' + kural.kok_satir_ici;
      if (kural.origin === 'user-agent') return 'tarayıcı varsayılanı';
      const k = await kaynakAdi(kural.style.styleSheetId); if (!k) return '?';
      if (k.yok) return k.dosya;
      const sat = (ozellik?.range || kural.style.range)?.startLine; return sat == null ? k.dosya : `${k.dosya}:${sat + 1 + k.ek}`;
    };
    // Kazanan bildirim: kurallar kademe sırasında (artan); !important önce, sonra sıradaki son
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
    const kuralListesi = m => [...(m.matchedCSSRules || []).map(x => x.rule), ...(m.inlineStyle ? [{ style: m.inlineStyle, origin: 'inline', kok_satir_ici: null }] : [])];
    // var(--x) zinciri: düğümün ve atalarının kurallarında (kök html'nin satır içi stilinde yükleyicilerin yazdıkları)
    const varCoz = async (m, ad, derinlik = 0) => {
      const katman = [kuralListesi(m), ...(m.inherited || []).map(kuralListesi)];
      for (let j = 0; j < katman.length; j++) {
        const w = kazanan(katman[j], ad); if (!w) continue;
        let kaynak = await yer(w.kural, w.q);
        if (w.kural.origin === 'inline') kaynak = j === katman.length - 1 ? 'html satır içi stil (çalışma anı yükleyicisi: sahne.js / p35-v13|v15|v16.js)' : 'satır içi stil';
        const deger = w.q.value.replace(/ !important$/, '');
        const e = { deger: deger.length > 160 && /blob:|data:/.test(deger) ? deger.slice(0, 120) + '…' : deger, kaynak };
        const ic = [...deger.matchAll(/var\((--[\w-]+)/g)].map(x => x[1]);
        if (derinlik < 5) for (const v of ic) await varCoz(m, v, derinlik + 1);
        (degisken[HAD] ||= {})[ad] ||= e;
        return e;
      }
      (degisken[HAD] ||= {})[ad] ||= { deger: null, kaynak: 'tanımsız (var() yedeği kullanılır)' };
      return null;
    };
    // url(...) → sprite kaydı
    const urlKaydet = (deger, nerede) => {
      for (const [, u] of String(deger).matchAll(/url\("?([^")]+)"?\)/g)) {
        let k = null;
        if (u.startsWith('blob:')) { const b = blob[u]; if (b && b.startsWith('js:')) k = 'oyun-son/js/' + b.slice(3); else if (b) { const [dosya, dil] = b.split('@'); k = 'oyun-son' + dosya + '@' + dil; } else k = 'blob:?'; }
        else if (u.startsWith('data:')) { // CSS'e gömülü görsel: çözülüp unity/kabul/gomulu/<sha1>.<uzantı> olarak yazılır
          const m = /^data:([^;,]+)(;base64)?,(.*)$/s.exec(u); const tur = m ? m[1] : 'bin'; const ham = m ? (m[2] ? Buffer.from(m[3], 'base64') : Buffer.from(decodeURIComponent(m[3]))) : Buffer.from(u);
          const ad = require('crypto').createHash('sha1').update(ham).digest('hex').slice(0, 10) + '.' + ({ 'image/svg+xml': 'svg', 'image/png': 'png', 'image/webp': 'webp' }[tur] || 'bin');
          fs.mkdirSync(path.join(__dirname, 'gomulu'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'gomulu', ad), ham);
          k = 'data:' + tur; GOMULU.set(k + '#' + ad, ad); k = k + '#' + ad; }
        else { try { k = 'oyun-son' + new URL(u).pathname; } catch { k = u; } }
        const v = KAYNAK_CIKTI.get(k) || (GOMULU.has(k) ? { cikti: '../kabul/gomulu/' + GOMULU.get(k), genislik: null, yukseklik: null } : null);
        const kay = sprite[k] ||= { kaynak: k, cikti: v ? v.cikti : null, boyut: v ? [v.genislik, v.yukseklik] : null, kullanan: [] };
        if (!kay.kullanan.includes(nerede)) kay.kullanan.push(nerede);
        if (!v) uyari.push('çıktısı olmayan görsel: ' + k + ' (' + nerede + ')');
        return { kaynak: k, cikti: v ? v.cikti : null };
      }
      return null;
    };
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-v]' });
    for (const nid of nodeIds) {
      const { attributes } = await cdp.send('DOM.getAttributes', { nodeId: nid });
      const v = attributes[attributes.indexOf('data-v') + 1]; const [bilesen, durum = 'normal'] = v.split('@');
      if (/@basili$/.test(v)) await cdp.send('CSS.forcePseudoState', { nodeId: nid, forcedPseudoClasses: ['active'] });
      for (const [parca, sec] of Object.entries(parcalar(bilesen))) {
        let hedef = nid;
        if (sec !== ':kok') {
          if (sec.startsWith(':kok')) { const r = await cdp.send('DOM.querySelector', { nodeId: nid, selector: sec.slice(4).trim().replace(/^>/, ':scope >') }).catch(() => ({ nodeId: 0 })); hedef = r.nodeId; }
          else { const r = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: sec }); hedef = r.nodeId; }
        }
        if (!hedef) continue;
        const m = await cdp.send('CSS.getMatchedStylesForNode', { nodeId: hedef });
        const { computedStyle } = await cdp.send('CSS.getComputedStyleForNode', { nodeId: hedef });
        const cs = Object.fromEntries(computedStyle.map(x => [x.name, x.value]));
        const { model } = await cdp.send('DOM.getBoxModel', { nodeId: hedef }).catch(() => ({ model: null }));
        const secici = await cdp.send('DOM.resolveNode', { nodeId: hedef }).then(({ object }) => cdp.send('Runtime.callFunctionOn', { objectId: object.objectId, functionDeclaration: 'function(){const p=[];let e=this;while(e&&e.nodeType===1&&p.length<4){p.unshift(e.tagName.toLowerCase()+(e.id?"#"+e.id:"")+(typeof e.className==="string"&&e.className.trim()?"."+e.className.trim().split(/\\s+/).join("."):""));if(e.id)break;e=e.parentElement;}return p.join(" > ")}', returnByValue: true })).then(r => r.result.value);
        const kat = { secici };
        if (model) kat.kutu_px = { g: model.width, y: model.height };
        const oz = async (cs, kurallar, kalitim, ozelAd) => {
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
            if (w) { e.kaynak = await yer(w.kural, w.q); if (w.kural.origin === 'inline') e.kaynak = 'satır içi stil (öğe)'; const bild = w.q.value.replace(/ !important$/, ''); if (bild !== deger) e.bildirim = (w.q.kisa ? w.q.kisa + ' → ' : '') + (bild.length > 140 ? bild.slice(0, 140) + '…' : bild); if (w.onem) e.onemli = true; if (nereden) e.kalitim = true;
              for (const [, vv] of bild.matchAll(/var\((--[\w-]+)/g)) { (e.degiskenler ||= []).push(vv); await varCoz(m, vv); } }
            else if (/^(width|height|display)$/.test(ad)) continue; // yerleşimden doğan değer (kural yok)
            else e.kaynak = MIRAS.has(ad) ? 'kalıtım (kök/ata)' : 'hesaplanan (kural yok)';
            if (/image|border-image-source/.test(ad)) { const s2 = urlKaydet(deger, `${bilesen}@${durum}.${parca}${ozelAd || ''} ${ad} (${HAD})`); if (s2) { e.sprite = s2.cikti; e.css = deger.length > 140 ? deger.replace(/url\("?blob:[^)]+\)/g, 'url(blob)').replace(/url\("?data:[^)]+\)/g, 'url(data)').slice(0, 200) : deger; } }
            out[ad] = e;
          }
          // border-image → Unity Image (Sliced): kenar paylarının ekranda çizildiği kalınlık (CSS px) ve PPU çarpanı
          if (out['border-image-source'] && cs['border-image-slice']) {
            const sl = cs['border-image-slice'].replace(' fill', '').split(/\s+/).map(Number); const sl4 = [sl[0], sl[1] ?? sl[0], sl[2] ?? sl[0], sl[3] ?? sl[1] ?? sl[0]];
            const bw = cs['border-image-width'].split(/\s+/); const bw4 = [bw[0], bw[1] ?? bw[0], bw[2] ?? bw[0], bw[3] ?? bw[1] ?? bw[0]];
            const kal = ['top', 'right', 'bottom', 'left'].map((y, i) => { const b = bw4[i]; if (/px$/.test(b)) return parseFloat(b); if (/%$/.test(b)) return null; return parseFloat(b) * parseFloat(cs[`border-${y}-width`]); });
            out._unity_dilim = { dilim_ust_sag_alt_sol: sl4, cizim_kalinligi_px: kal, unity_border_LBRT: [sl4[3], sl4[2], sl4[1], sl4[0]],
              ppu_carpani: kal.map((k, i) => (k ? +(sl4[i] / (k * 2)).toFixed(3) : null)), dolgu: /fill/.test(cs['border-image-slice']), not: 'Image Type=Sliced; Sprite border = dilim (doku pikseli). Kalınlık eşit değilse ortalama çarpan kullanılır ya da kenar ayrı Image ile çizilir; yüzde genişlik (%) öğe yüksekliğine göre hesaplanır.' };
          }
          return out;
        };
        const kalitimListesi = (m.inherited || []).map(kuralListesi);
        kat.oge = await oz(cs, kuralListesi(m), kalitimListesi);
        // ::before / ::after: hesaplanan değer sayfadan, kaynak CDP pseudoElements eşleşmesinden
        const hedefObj = await cdp.send('DOM.resolveNode', { nodeId: hedef });
        for (const ps of ['before', 'after']) {
          const pcs = (await cdp.send('Runtime.callFunctionOn', { objectId: hedefObj.object.objectId, functionDeclaration: `function(){const c=getComputedStyle(this,'::${ps}');const o={};for(let i=0;i<c.length;i++)o[c[i]]=c.getPropertyValue(c[i]);return o;}`, returnByValue: true })).result.value;
          if (!pcs || pcs.content === 'none' || pcs.content === 'normal' || pcs.display === 'none') continue;
          const pe = (m.pseudoElements || []).find(x => x.pseudoType === ps);
          const kur = pe ? pe.matches.map(x => x.rule) : [];
          kat['::' + ps] = await oz(pcs, kur, [kuralListesi(m), ...kalitimListesi], '::' + ps);
        }
        const yerHedef = (((sonuc[bilesen] ||= {})[durum] ||= {})[parca] ||= {});
        yerHedef[HAD] = kat;
      }
    }
    console.log(HAD, sahne, nodeIds.length, 'öğe');
    await ctx.close();
  }
  // ortak / halka özgü ayrımı: iki halkta aynı değer+kaynak → ortak
  const birlestir = (a, b) => {
    const o = { ortak: {}, Elentha: {}, Kragmir: {} };
    for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
      if (JSON.stringify(a?.[k]) === JSON.stringify(b?.[k])) o.ortak[k] = a[k]; else { if (a?.[k] !== undefined) o.Elentha[k] = a[k]; if (b?.[k] !== undefined) o.Kragmir[k] = b[k]; }
    }
    for (const k of Object.keys(o)) if (!Object.keys(o[k]).length) delete o[k];
    return o;
  };
  const bilesenler = {};
  for (const [b, durumlar] of Object.entries(sonuc)) for (const [d, parcalar2] of Object.entries(durumlar)) for (const [pc, h] of Object.entries(parcalar2)) {
    const e = h.Elentha || {}, k = h.Kragmir || {};
    const r = { secici: e.secici || k.secici, kutu_px: { Elentha: e.kutu_px, Kragmir: k.kutu_px } };
    for (const kat of ['oge', '::before', '::after']) if (e[kat] || k[kat]) r[kat] = birlestir(e[kat], k[kat]);
    ((bilesenler[b] ||= {})[d] ||= {})[pc] = r;
  }
  const cikti = { bilesenler, degiskenler: degisken, spritelar: sprite, uyarilar: [...new Set(uyari)] };
  fs.writeFileSync(path.join(__dirname, '.jeton_ham.json'), JSON.stringify(cikti, null, 1));
  console.log('yazıldı unity/kabul/.jeton_ham.json', Object.keys(bilesenler).length, 'bileşen,', Object.keys(sprite).length, 'görsel,', cikti.uyarilar.length, 'uyarı');
  await tarayici.close(); s.close();
})();
