// İNGİLİZCE TAMAMLAMA (2 Ara 2026) tarayıcı turu: kapanis.js evre "dil3" bu modülü çağırır (açılış ve başkente giriş kapanis.js'te).
// EN kipinde: yükleme ekranı metinleri (açılış ipucu 20 + savaş perdesi 9 bağlam; hepsi gerçek öğede döndürülür), NPC iç mekân ve
// dükkân diyalogları (gerçek selamlama + rolün en uzun satırları), NPC seslendirme altyazısı (gerçek tetik + 36 satırın hepsi),
// Rehber, geç oyun ekranları, menüler, savaş sonu ve Köz katkı dökümü. Her ekranda taşma ölçümü (TASMA) ve çekim; i18n kaçırılanları.
// Sınır: Köz katkı dökümü bu ortamda gerçek Dünya Baskını açık olmadığından (yalnız hafta sonu) GERÇEK sonuç ekranına ÖRNEK katkı
// verisiyle çizilir (showResult; sayılar örnek, yerleşim gerçek). Bu, raporda ayrıca belirtilir.
const path = require('path'); const { pathToFileURL } = require('url');
const OYUN = process.env.OYUN || path.resolve(__dirname, '../../oyun-son');
// Hızlı yeniden ölçüm: D3_BOLUM=perde,npc,dukkan,altyazi,ekran,savas (boşsa hepsi), D3_EKRAN=ekran adı süzgeci (ör. 37_Meydan,43)
const BOLUM = (process.env.D3_BOLUM || '').split(',').filter(Boolean), bolum = b => !BOLUM.length || BOLUM.includes(b);
const EKRAN = (process.env.D3_EKRAN || '').split(',').filter(Boolean), ekranSec = ad => !EKRAN.length || EKRAN.some(x => ad.startsWith(x));

// Ayrıntılı taşma ölçümü: kök seçicinin altındaki her görünür metin öğesi
const TASMA = sel => {
  const vw = innerWidth, vh = innerHeight, o = { n: 0, tasan: [], kesik: [], ortulu: [], kucuk: 0 };
  const vis = e => { if (!e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const kaydir = e => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowY + ' ' + s.overflowX)) return p; } return null; };
  const ad = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const kok = [...document.querySelectorAll(sel)].filter(vis);
  for (const r of kok) for (const e of [r, ...r.querySelectorAll('*')]) {
    if (!vis(e)) continue; const txt = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim(); if (!txt) continue;
    o.n++; const b = e.getBoundingClientRect(), s = getComputedStyle(e), sp = kaydir(e);
    if (sp) { const q = sp.getBoundingClientRect(); if (b.bottom < q.top || b.top > q.bottom || b.right < q.left || b.left > q.right) continue; }
    const k = `${ad(e)} «${txt.slice(0, 70)}»`;
    // kaydırılan kap içindeki öğe kaydırılarak görülür (döndürülmüş ekranda mantıksal alt kenar görünümün solu olur): yalnız kapsız öğe sayılır
    if (!sp && b.width > 0 && (b.right > vw + 1 || b.left < -1 || b.bottom > vh + 1 || b.top < -1)) o.tasan.push(`${k} [${[b.left, b.top, b.right, b.bottom].map(Math.round)}]`);
    const gizX = s.overflowX !== 'visible' && !/(auto|scroll)/.test(s.overflowX), gizY = s.overflowY !== 'visible' && !/(auto|scroll)/.test(s.overflowY);
    if ((gizX || s.textOverflow === 'ellipsis') && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2) o.kesik.push(`${k} X ${e.scrollWidth}>${e.clientWidth}`);
    if ((gizY || +s.webkitLineClamp > 0) && e.clientHeight > 0 && e.scrollHeight > e.clientHeight + 2) o.kesik.push(`${k} Y ${e.scrollHeight}>${e.clientHeight}`);
    const p = e.parentElement; if (p) { const ps = getComputedStyle(p); if (ps.overflowX === 'hidden' || ps.overflow === 'hidden') { const pb = p.getBoundingClientRect(); if (b.right > pb.right + 2 || b.left < pb.left - 2) o.kesik.push(`${k} ebeveyn dışı ${Math.round(Math.max(b.right - pb.right, pb.left - b.left))}px`); } }
    if (vw < 1000 && parseFloat(s.fontSize) < 11) o.kucuk++;
  }
  const ust = kok.filter(r => r.matches('#win, #modal, #p28bina, .p25bres, .icm')); const butonKok = ust.length ? ust : kok; // pencere açıkken arkadaki HUD sayılmaz
  for (const r of butonKok) for (const e of r.querySelectorAll('button, [data-a]')) {
    if (!vis(e) || e.closest('.scrim')) continue; const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    const sp = kaydir(e); if (sp) { const q = sp.getBoundingClientRect(), cy = (b.top + b.bottom) / 2, cx = (b.left + b.right) / 2; if (cy < q.top || cy > q.bottom || cx < q.left || cx > q.right) continue; } // döndürülmüş ekranda kaydırma ekseni görünümün yatayıdır
    const x = Math.min(vw - 1, Math.max(0, (b.left + b.right) / 2)), y = Math.min(vh - 1, Math.max(0, (b.top + b.bottom) / 2)), t = document.elementFromPoint(x, y);
    if (t && t !== e && !e.contains(t) && !t.contains(e) && !t.closest('#aecap, .scrim') && !t.matches('.scrim')) o.ortulu.push(`${ad(e)} «${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 40)}» ← ${ad(t)}`);
  }
  for (const a of ['tasan', 'kesik', 'ortulu']) o[a] = [...new Set(o[a])].slice(0, 30);
  return o;
};
// Tek öğe ölçümü (döndürülen metinler): ekran içinde mi, kırpılıyor mu, belirtilen komşularla çakışıyor mu
const OGE = ([sel, komsu]) => {
  const e = document.querySelector(sel); if (!e) return { yok: true };
  const vw = innerWidth, vh = innerHeight, b = e.getBoundingClientRect(), s = getComputedStyle(e);
  const ic = b.left >= -1 && b.top >= -1 && b.right <= vw + 1 && b.bottom <= vh + 1;
  const kirp = e.scrollWidth > e.clientWidth + 2 || ((s.overflowY !== 'visible') && e.scrollHeight > e.clientHeight + 2);
  // çakışma: öğenin üstünde başka bir öğe var mı (5 örnek noktada elementFromPoint; komsu seçicisi yalnız bilgi için)
  const cak = []; if (b.width && b.height) for (const [fx, fy] of [[.5, .5], [.1, .2], [.9, .2], [.1, .8], [.9, .8]]) { const x = Math.min(vw - 1, Math.max(0, b.left + b.width * fx)), y = Math.min(vh - 1, Math.max(0, b.top + b.height * fy)); const t = document.elementFromPoint(x, y); if (t && t !== e && !e.contains(t) && !t.contains(e) && !t.closest('#aecap')) cak.push((typeof t.className === 'string' && t.className) || t.tagName); }
  return { ic, kirp, cak, kutu: [b.left, b.top, b.width, b.height].map(Math.round), yazi: e.textContent.trim().slice(0, 160) };
};
const TRH = /[çğıöşüÇĞİÖŞÜ]/;
const KORUNAN = /Akçe|Yakut|Başbuğ\p{L}*|Otağ\p{L}*|Elentha|Kragmir|Vahran|Demirdiş|Tepegöz|Türkçe|Dağ Salonları|Ak Kuleleri|Ak Kuleler|Yerkıran|Ovası|Kül Geçidi|Kızıl Bahar Meydanı|Sisli Çukur|Yalın|Onbaşı|Çavuş|Yüzbaşı|Binbaşı|Yashka|Ugrath|Volgar|Edran|Marven|Korant|Ares|Kağan|Hatun|Thrak|Ardanver/gu;
const ingMi = s => !!s && !TRH.test(String(s).replace(KORUNAN, ''));

async function veri() {
  const imp = f => import(pathToFileURL(path.join(OYUN, f)).href);
  globalThis.localStorage ||= { getItem: () => null, setItem() {} };
  const S = await imp('js/npc-soz.js'), Y = await imp('js/yukleme-metin.js'), H = await imp('js/ses-v51-harita.js');
  return { SOZ: S.SOZ, BOLGE: Y.BOLGE, ZINDAN: Y.ZINDAN, IPUCU: Y.IPUCU, NPC_METIN: H.NPC_METIN };
}

/** Açılış yükleme ekranı (.ld-go görünmeden önce çağrılır): gerçek ipucu + 20 ipucunun hepsi aynı öğede. */
async function yukleme(p, { cek, rap, W, H }) {
  rap.dil3 = rap.dil3 || {}; if (!bolum('yukleme')) return;
  const V = await veri();
  await p.waitForSelector('#loading .ld-ipucu', { timeout: 30000 }).catch(() => {});
  await p.waitForSelector('.ld-go', { timeout: 90000 }).catch(() => {});
  // ilk (gerçek) ipucu: dil uygulanınca gövde yeniden çevrilir
  rap.dil3.acilisIpucu = await p.evaluate(() => document.querySelector('#loading .ld-ipucu')?.textContent || null);
  const sonuc = [];
  for (const t of V.IPUCU) {
    const r = await p.evaluate(async ([t, OGE]) => {
      const { tr } = await import('/js/i18n.js'); const L = document.getElementById('loading'), F = L?.querySelector('.ld-foot'); if (!F) return { yok: true };
      L.classList.remove('ready'); let e = F.querySelector('.ld-ipucu'); if (!e) { e = document.createElement('div'); e.className = 'ld-ipucu'; F.appendChild(e); }
      e.textContent = tr(t); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return (new Function('return ' + OGE))()(['#loading .ld-ipucu', '#loading .ld-foot > *, #loading .ld-bar, #loading .ld-note, #loading .ld-logo, #loading img']);
    }, [t, OGE.toString()]);
    sonuc.push({ tr: t, ...r, en: ingMi(r.yazi) });
  }
  rap.dil3.acilisIpuclari = sonuc;
  const enUzun = sonuc.slice().sort((a, b) => (b.yazi || '').length - (a.yazi || '').length)[0];
  if (enUzun) { await p.evaluate(async t => { const { tr } = await import('/js/i18n.js'); document.querySelector('#loading .ld-ipucu').textContent = tr(t); }, enUzun.tr); await cek('01_acilis_ipucu_en_uzun'); }
  await p.evaluate(() => document.getElementById('loading')?.classList.add('ready'));
}

/** Başkente girildikten sonra: savaş perdesi, NPC diyalogları, altyazı, ekranlar. */
async function tur(p, { C, kapat, cek, rap, W, H, race, err, setCur, TRTOPLA }) {
  const V = await veri(); const D = rap.dil3 = rap.dil3 || {}; D.ekran = {};
  const halk = race === 'ocak' ? 'ocak' : 'sancak', h51 = race === 'ocak' ? 'kragmir' : 'elentha';
  const olc = async (ad, sel = '#win:not([hidden]), #modal:not([hidden]), #p28bina, .p25bres, #hud, #aecap.on') => {
    const o = await p.evaluate(([f, s]) => (new Function('return ' + f))()(s), [TASMA.toString(), sel]);
    const tr = (await p.evaluate(TRTOPLA)).filter(x => !ingMi(x.split('  ⟵ ')[0].replace(/^@[\w-]+: /, '')));
    D.ekran[ad] = { ...o, turkce: tr.slice(0, 20) }; await cek(ad); return o;
  };
  if (bolum('perde')) {
  // ---- 1) Savaş öncesi perde: 4 bölge + 5 zindan bağlamı, her biri en uzun ipucuyla (combat.js savasHazirla şablonu) ----
  setCur('perde');
  const ipEn = await p.evaluate(async L => { const { tr } = await import('/js/i18n.js'); return L.map(tr).sort((a, b) => b.length - a.length)[0]; }, V.IPUCU);
  const baglam = [...Object.entries(V.BOLGE).map(([k, v]) => ['bolge' + k, v]), ...Object.entries(V.ZINDAN).map(([k, v]) => ['zindan_' + k, v])];
  D.perde = [];
  for (const [ad, m] of baglam) {
    const r = await p.evaluate(async ([m, ip, OGE]) => {
      const { tr } = await import('/js/i18n.js'); let pr = document.getElementById('p26perde');
      if (!pr) { pr = document.createElement('div'); pr.id = 'p26perde'; pr.setAttribute('aria-hidden', 'true'); document.body.appendChild(pr); }
      pr.className = 'on'; pr.innerHTML = `<div class="p33-yuk"><b>${tr(m.ad)}</b><p>${tr(m.metin)}</p><small>${ip}</small></div>`;
      await new Promise(r => setTimeout(r, 450));
      const o = (new Function('return ' + OGE))()(['#p26perde .p33-yuk', '#hud button, #hud .bar']); const b = document.querySelector('#p26perde .p33-yuk b').textContent, q = document.querySelector('#p26perde .p33-yuk p').textContent;
      return { ...o, ad: b, metin: q };
    }, [m, ipEn, OGE.toString()]);
    D.perde.push({ baglam: ad, ...r, en: ingMi(r.metin) && ingMi(r.ad) });
    if (ad === 'bolge1' || ad === 'zindan_kule') await cek('02_savas_perdesi_' + ad);
  }
  await p.evaluate(() => { const pr = document.getElementById('p26perde'); if (pr) { pr.className = ''; pr.innerHTML = ''; } });
  }

  D.npc = [];
  // ---- 2) NPC iç mekân diyalogları (ic-mekan.js balonu) ----
  const IC = !bolum('npc') ? [] : [['han', 'han'], ['ahir', 'ahir'], ['otag', 'otag'], ['karaborsa', 'karaborsa'], ['clan', 'clanhq'], ['anvil', 'anvil']];
  for (const [act, rol] of IC) {
    setCur('npc_' + act);
    const R = V.SOZ[`${rol}:${halk}`] || V.SOZ[`${rol}:ortak`]; const satir = [...R.selamlama, ...R.basari, ...R.basarisizlik];
    await C(`async (C, a) => { await C.ACT[a](); }`, act); await p.waitForTimeout(2800);
    const gercek = await p.evaluate(() => document.querySelector('.icm-soz')?.textContent || null);
    // varsayılan görünüm (panel açık): balon panelin dışında, sahnenin sağ altında durur; üstünü örten öğe OGE.cak'ta görünür
    const en = await p.evaluate(async L => { const { tr } = await import('/js/i18n.js'); return L.map(tr); }, satir);
    const olcum = [];
    for (const t of en) olcum.push(await p.evaluate(([t, OGE]) => { const e = document.querySelector('.icm-soz'); if (!e) return { yok: true }; e.textContent = t; return (new Function('return ' + OGE))()(['.icm-soz', '.icm-btn, .icm-goz, #hud button']); }, [t, OGE.toString()]));
    const uzun = en.slice().sort((a, b) => b.length - a.length)[0];
    await p.evaluate(t => { const e = document.querySelector('.icm-soz'); if (e) { const n = e.cloneNode(); n.textContent = t; e.replaceWith(n); } }, uzun); await p.waitForTimeout(900); // canlandırma baştan (6,5 sn sonra söner)
    await olc(`10_npc_${act}`, '.icm, #win:not([hidden]), #p28bina');
    D.npc.push({ act, rol, gercek, gercekEN: ingMi(gercek), balonVar: olcum.some(o => !o.yok), sorun: olcum.filter(o => !o.yok && (!o.ic || o.kirp || o.cak.length)).map(o => o.yazi + ' ' + JSON.stringify([o.ic, o.kirp, o.cak])) });
    await kapat(); await p.waitForTimeout(800);
  }
  // ---- 3) Dükkânlar (ui-town.js tezgâh sözü) ----
  for (const [act, rol] of !bolum('dukkan') ? [] : [['tuccar', 'merchant'], ['npcSilah', 'c_silah'], ['npcZirh', 'c_zirh'], ['npcTaki', 'c_taki']]) {
    setCur('dukkan_' + act);
    const R = V.SOZ[`${rol}:${halk}`] || V.SOZ[`${rol}:ortak`]; const satir = [...R.selamlama, ...R.basari, ...R.basarisizlik];
    await C(`async (C, a) => { await C.ACT[a](); }`, act); await p.waitForTimeout(2500);
    const gercek = await p.evaluate(() => [...document.querySelectorAll('#win:not([hidden]) .pz-head p')].map(x => x.textContent).join(' | ') || null);
    const en = await p.evaluate(async L => { const { tr } = await import('/js/i18n.js'); return L.map(tr); }, satir);
    const uzun = en.slice().sort((a, b) => b.length - a.length)[0];
    const r = await p.evaluate(([t, OGE]) => { const e = document.querySelector('#win:not([hidden]) .pz-head p'); if (!e) return { yok: true }; e.textContent = t; return (new Function('return ' + OGE))()(['#win:not([hidden]) .pz-head p', '#win:not([hidden]) .pz-head button']); }, [uzun, OGE.toString()]);
    await olc(`11_dukkan_${act}`);
    D.npc.push({ act, rol, gercek, gercekEN: ingMi(gercek), enUzun: uzun, olcum: r });
    await kapat(); await p.waitForTimeout(600);
  }
  D.altyaziGercek = []; D.altyazi = [];
  if (bolum('altyazi')) {
  // ---- 4) NPC seslendirme altyazısı: gerçek tetik (DD_NPCSES.cal; Türkçe ses + İngilizce yazı) ve 36 satırın hepsi ----
  setCur('altyazi');
  await p.evaluate(() => { try { localStorage.removeItem('dd_npcses'); } catch { } });
  await p.keyboard.press('Shift').catch(() => {}); // ses bağlamı için kullanıcı hareketi (audio.js initAudio: keydown)
  await C(`async C => { await C.ACT.tuccar(); }`); await p.waitForTimeout(1200);
  const gercekAlt = [];
  for (const [kisi, cue] of [['tuccar', 'karsilama'], ['demirci', 'onay'], ['han_sahibi', 'veda']]) {
    const id = await p.evaluate(([k, c]) => { const D = window.DD_NPCSES; return D ? D.cal(k, c) : 'DD_NPCSES yok'; }, [kisi, cue]);
    let yazi = null; for (let i = 0; i < 20 && !yazi; i++) { await p.waitForTimeout(250); yazi = await p.evaluate(() => { const e = document.querySelector('#aecap.on'); return e ? e.textContent : null; }); }
    gercekAlt.push({ kisi, cue, id, yazi, en: ingMi(yazi), durum: await p.evaluate(() => window.DD_NPCSES?.npcDurum?.().acik) });
    if (gercekAlt.length === 1 && yazi) await cek('12_altyazi_gercek_dukkan');
    await p.waitForTimeout(2600);
  }
  D.altyaziGercek = gercekAlt;
  // 36 satırın hepsi #aecap öğesinde (altyazı süreci kendi öğesini kurmadıysa aynı kimlik/sınıfla kurulur)
  const alt = [];
  for (const [id, t] of Object.entries(V.NPC_METIN)) {
    alt.push({ id, ...(await p.evaluate(async ([t, OGE]) => {
      const { tr } = await import('/js/i18n.js'); let e = document.getElementById('aecap');
      if (!e) { e = document.createElement('div'); e.id = 'aecap'; (document.getElementById('game') || document.body).appendChild(e); }
      e.textContent = tr(t); e.classList.add('on'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      return (new Function('return ' + OGE))()(['#aecap', '#hud .bar']);
    }, [t, OGE.toString()])) });
  }
  D.altyazi = alt.map(a => ({ id: a.id, ic: a.ic, kirp: a.kirp, en: ingMi(a.yazi), yazi: a.yazi, kutu: a.kutu }));
  const altUzun = alt.slice().sort((a, b) => (b.yazi || '').length - (a.yazi || '').length)[0];
  await p.evaluate(async t => { const e = document.getElementById('aecap'); e.textContent = t; e.classList.add('on'); }, altUzun.yazi);
  await cek('13_altyazi_en_uzun_dukkan_ustu');
  await p.evaluate(() => document.getElementById('aecap')?.classList.remove('on'));
  await kapat();
  }

  // ---- 5) Ekranlar: Rehber (bölümler), geç oyun, menüler ----
  const EK = [['20_Rehber', 'rehber'], ['21_Rehber_Erisim', 'rehber', { id: 'erisim' }], ['22_Menu_Cekmece', 'drawer'], ['23_Ayarlar', 'settings', { tab: 'genel' }], ['24_Ayarlar_Erisim', 'settings', { tab: 'erisim' }],
    ['25_Sancak_Savasi', 'mode', { m: 'banner' }], ['26_Anit', 'anit'], ['27_Hisar', 'mode', { m: 'siege' }], ['28_Kristal_Nobeti', 'nobet'], ['29_Kul_Kulesi', 'mode', { m: 'kule' }],
    ['30_Gok_Yarigi', 'mode', { m: 'rift' }], ['31_Avci_Seferi', 'mode', { m: 'well' }], ['32_Dunya_Baskini', 'baskin'], ['33_Kapi_Zindanlar', 'gate', { tab: 'dungeons' }], ['34_Ors', 'anvil'],
    ['35_Klan', 'clan'], ['36_Sezon', 'season'], ['37_Meydan', 'meydan', { tab: 'fight' }], ['38_Destan', 'destan'], ['39_Gorevler', 'quests'], ['40_Canta', 'bag'], ['41_Karakter', 'party', { tab: 'eq' }]];
  for (const [ad, act, arg] of EK.filter(([ad]) => bolum('ekran') && ekranSec(ad))) {
    setCur(ad); const r = await C(`async (C, a) => { if (!C.ACT[a[0]]) return 'tanımsız'; await C.ACT[a[0]](a[1] || {}); }`, [act, arg]); await p.waitForTimeout(2200);
    await olc(ad); D.ekran[ad].r = r;
    const sek = await p.evaluate(() => [...document.querySelectorAll('#win:not([hidden]) nav.tabs button')].map(x => x.dataset.id).filter(Boolean));
    for (const t of sek.slice(1, 4)) { await C(`(C, t) => C.ACT.tab({ id: t })`, t); await p.waitForTimeout(1000); const o = await p.evaluate(([f, s]) => (new Function('return ' + f))()(s), [TASMA.toString(), '#win:not([hidden]), #modal:not([hidden])']); D.ekran[ad + '_' + t] = o; }
    await kapat(); const yer = await p.evaluate(() => document.documentElement.dataset.place || ''); if (yer && yer !== 'baskent' && yer !== 'capital') { await C(`C => C.ACT.hub()`); await p.waitForTimeout(2500); }
  }
  if (bolum('ekran') && ekranSec('42')) { setCur('hud'); await olc('42_Baskent_HUD', '#hud'); }
  if (bolum('savas')) {
  // ---- 6) Savaş: gerçek perde + sonuç; sonra aynı sonuç ekranına örnek Köz katkı dökümü ----
  setCur('savas'); await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
  await C(`async C => { await C.ACT.stage({ id: '1-1' }); }`); await p.waitForTimeout(2500); await olc('43_Savas_VS');
  await C(`C => C.ACT.vsStart()`);
  let perde = null; for (let i = 0; i < 12 && !perde; i++) { await p.waitForTimeout(120); perde = await p.evaluate(() => { const e = document.querySelector('#p26perde.on .p33-yuk'); return e ? e.innerText : null; }); }
  D.perdeGercek = { yazi: perde, en: ingMi(perde) }; if (perde) await cek('44_savas_perdesi_gercek');
  let son = false; for (let i = 0; i < 150 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
  await p.waitForTimeout(2000); D.savasSonuc = son; await olc('45_Savas_Sonuc');
  const kt = await p.evaluate(async () => {
    try {
      const B = await import('/js/ui-battle.js'); if (!B.showResult) return 'showResult yok';
      B.showResult({ id: 'ornek', ref: '1-1', opts: {}, title: 'Dünya Baskını' }, { mode: 'baskin', title: 'Dünya Baskını', win: false, loot: {}, xp: 0, gold: 0, katki: { D: 128450, H: 23110, A: 9800, M: 4200, C: 3, ok: true, pay: 12, base: 2, bonus: 10, kozp: 345 }, bossDamage: 0.12 }, { mode: 'baskin' }, true);
      return 'ok';
    } catch (e) { return 'hata ' + e.message; }
  });
  await p.waitForTimeout(1500); D.kozOrnek = kt; await olc('46_Savas_Sonuc_Koz_Katki_ORNEK');
  D.kozMetin = await p.evaluate(() => document.querySelector('.bk-katki')?.innerText || null);
  await p.evaluate(() => [...document.querySelectorAll('.p25bres button, .p25bres [data-a]')].find(b => /continue|devam|ok|tamam/i.test(b.textContent))?.click()); await p.waitForTimeout(2500); await kapat();
  }
  // i18n kaçırılanlar (sözlükte olmayan, ekrana gelmiş metin)
  D.kacirilan = await p.evaluate(() => (window.DD_I18N?.misses?.() || []).filter(x => /[çğıöşüÇĞİÖŞÜ]/.test(x)).slice(0, 80));
  // özet
  const say = a => a.length;
  D.ozet = {
    ekran: Object.keys(D.ekran).length,
    tasan: Object.values(D.ekran).reduce((s, e) => s + say(e.tasan || []), 0), kesik: Object.values(D.ekran).reduce((s, e) => s + say(e.kesik || []), 0),
    ortulu: Object.values(D.ekran).reduce((s, e) => s + say(e.ortulu || []), 0), turkce: Object.values(D.ekran).reduce((s, e) => s + say(e.turkce || []), 0),
    acilisIpucuSorun: (D.acilisIpuclari || []).filter(x => !x.ic || x.kirp || (x.cak || []).length || !x.en).length,
    perdeSorun: (D.perde || []).filter(x => !x.ic || x.kirp || x.cak.length || !x.en).length,
    npcSorun: D.npc.filter(x => (x.sorun && x.sorun.length) || (x.olcum && (!x.olcum.ic || x.olcum.kirp || x.olcum.cak?.length)) || (x.gercek && !x.gercekEN)).length,
    altyaziSorun: D.altyazi.filter(x => !x.ic || x.kirp || !x.en).length, altyaziGercekEN: D.altyaziGercek.filter(x => x.en).length,
    kacirilan: D.kacirilan.length,
  };
}
module.exports = { yukleme, tur, TASMA, OGE };
