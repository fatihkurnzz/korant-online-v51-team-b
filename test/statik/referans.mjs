// Çalışma zamanı başvuru tarayıcısı (bağımlılıksız). oyun-son/ altında yayımlanan (_tasarim hariç) her dosyanın
// çalışma zamanında başvurulup başvurulmadığını bulur ve var olmayan dosyaya giden başvuruları listeler.
//
// Yöntem: index.html ve sw.js'ten başlar; ulaşılan her metin dosyasını (HTML/CSS/JS/JSON/glTF) tarar ve ulaşılan dosyaları
// yeniden tarar (sabit nokta). Bir metin dosyasından çıkarılan başvurular:
//   - JS: statik/dinamik import, export…from, bütün dize ve şablon dizeleri; `'a/' + x + '.webp'` gibi birleştirmeler
//     ve `${…}` içeren şablonlar joker kalıba çevrilir (x → herhangi bir dizi).
//   - CSS: url(…), @import.  - HTML: src/href değerleri, satır içi <script> gövdesi JS olarak.  - JSON: bütün dize değerleri.
// Her başvuru hem oyun köküne (belge tabanı) hem de başvuran dosyanın klasörüne göre çözülür; `#…`/`?…` atılır;
// uzantısız başvuru `ad.<uzantı>`, `.glb` başvurusu `.glb.js` dosyasını da kapsar (models.js/skinned.js yükleyicileri böyle).
// Sınıflama: dogrudan (tam yol), kalip (joker kalıp/uzantı eki ile), yok (hiçbir ulaşılan dosyada eşleşme yok).
// Eksik: '/' içeren, bilinen uzantılı, jokersiz bir başvurunun hiçbir çözümü yoksa; jokerli kalıp hiçbir dosyaya uymazsa.
import fs from 'node:fs'; import path from 'node:path';

export const UZANTI = /\.(js|mjs|css|html|json|webp|png|jpe?g|gif|svg|mp3|ogg|m4a|wav|woff2?|ttf|glb|gltf|txt|mp4|webm)$/i;
const METIN = /\.(js|mjs|css|html|json)$/i;
const DIS = /^(https?:|data:|blob:|\/\/|mailto:|javascript:|about:)/i;

// Paketli yayın (docs/fable/PERFORMANS.md, tools/paket/durum.json): paketlere girmiş kaynak modüller/stiller ve kaynak.html yalnız
// geliştirmede kullanılır, yayına girmez. durum.json yoksa (paketsiz depo) bütün dosyalar yayındır.
export function paketDurumu(KOK) {
  const f = path.join(KOK, '..', 'tools', 'paket', 'durum.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
}
export function yayinDosyalari(KOK, { paketli = true } = {}) {
  const yalniz = new Set(paketli ? paketDurumu(KOK)?.kaynak_yalniz || [] : []);
  const out = []; const gez = d => { for (const e of fs.readdirSync(path.join(KOK, d), { withFileTypes: true })) {
    const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) { if (r !== '_tasarim') gez(r); } else if (!yalniz.has(r)) out.push(r); } };
  gez(''); return out.sort();
}

// ---- JS belirteçleyici: yorumları atlar; dizeleri, şablonları (iç içe ${}), düzenli ifadeleri ve noktalamayı ayırır ----
const KW_REGEX_ONCE = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
export function jsBelirtec(s) {
  const T = []; let i = 0; const n = s.length;
  const regexOlabilir = () => { const p = T[T.length - 1]; if (!p) return true;
    if (p.t === 'p') return !/^[)\]}]$/.test(p.v); if (p.t === 'id') return KW_REGEX_ONCE.has(p.v); return false; };
  const sablon = () => { // i: '`' sonrası. Döndürür: {parcalar:[dize|null]} (null = ${…} joker)
    const parca = []; let cur = '';
    while (i < n) { const c = s[i];
      if (c === '\\') { cur += s[i + 1] ?? ''; i += 2; continue; }
      if (c === '`') { i++; parca.push(cur); return parca; }
      if (c === '$' && s[i + 1] === '{') { parca.push(cur); cur = ''; i += 2; const bas = i; let d = 1;
        // ${ … } içini atla (iç dizeler/şablonlar dahil)
        while (i < n && d > 0) { const ch = s[i];
          if (ch === '{') { d++; i++; } else if (ch === '}') { d--; i++; }
          else if (ch === '`') { i++; sablon(); }
          else if (ch === "'" || ch === '"') { i++; while (i < n && s[i] !== ch) { if (s[i] === '\\') i++; i++; } i++; }
          else if (ch === '/' && s[i + 1] === '/') { while (i < n && s[i] !== '\n') i++; }
          else if (ch === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; }
          else i++; }
        parca.push({ j: s.slice(bas, i - 1).trim() }); continue; }
      cur += c; i++; }
    parca.push(cur); return parca; };
  while (i < n) { const c = s[i];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i++; continue; }
    if (c === '/' && s[i + 1] === '/') { while (i < n && s[i] !== '\n') i++; continue; }
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (c === "'" || c === '"') { let j = i + 1, v = ''; while (j < n && s[j] !== c && s[j] !== '\n') { if (s[j] === '\\') { v += s[j + 1]; j += 2; } else v += s[j++]; } T.push({ t: 's', v, at: i }); i = j + 1; continue; }
    if (c === '`') { const at = i; i++; const p = sablon(); T.push({ t: 'tpl', parca: p, at }); continue; }
    if (c === '/' && regexOlabilir()) { let j = i + 1, sinif = false; while (j < n && s[j] !== '\n') { const ch = s[j]; if (ch === '\\') { j += 2; continue; } if (ch === '[') sinif = true; else if (ch === ']') sinif = false; else if (ch === '/' && !sinif) break; j++; }
      j++; while (j < n && /[a-z]/i.test(s[j])) j++; T.push({ t: 're', at: i }); i = j; continue; }
    if (/[A-Za-z_$\u00c0-\uffff]/.test(c)) { let j = i + 1; while (j < n && /[\w$\u00c0-\uffff]/.test(s[j])) j++; T.push({ t: 'id', v: s.slice(i, j), at: i }); i = j; continue; }
    if (/[0-9]/.test(c)) { let j = i + 1; while (j < n && /[\w.]/.test(s[j])) j++; T.push({ t: 'num', at: i }); i = j; continue; }
    T.push({ t: 'p', v: c, at: i }); i++; }
  return T;
}

// Belirteç dizisinden kalıplar: her kalıp = parçalar dizisi (dize ya da null=joker). '+' zincirleri birleştirilir.
export function jsKaliplar(src, derinlik = 0) {
  const T = jsBelirtec(src); const out = [];
  // dosya içi dize sabitleri: AD = 'dize' (const/let/var ya da atama); aynı ada birden çok değer → hepsi
  const sabit = new Map();
  for (let i = 0; i + 2 < T.length; i++) if (T[i].t === 'id' && T[i + 1].t === 'p' && T[i + 1].v === '=' && T[i + 2].t === 's' && !(T[i + 3]?.t === 'p' && T[i + 3].v === '+') && T[i - 1]?.v !== '.') {
    if (!sabit.has(T[i].v)) sabit.set(T[i].v, new Set()); sabit.get(T[i].v).add(T[i + 2].v); }
  const joker = ad => (ad && sabit.has(ad) ? { j: ad, v: [...sabit.get(ad)] } : { j: ad || '' });
  const lit = k => k.t === 's' ? [k.v] : k.t === 'tpl' ? k.parca.map(x => typeof x === 'string' ? x : joker(/^[A-Za-z_$][\w$]*$/.test(x.j) ? x.j : '')) : null;
  const ileri = j => { if (j >= T.length) return j; const k = T[j];
    if (k.t === 'p' && (k.v === '(' || k.v === '[')) return kapat(j) + 1;
    j++; while (j < T.length) { const m = T[j];
      if (m.t === 'p' && m.v === '.' && T[j + 1]?.t === 'id') { j += 2; continue; }
      if (m.t === 'p' && m.v === '?' && T[j + 1]?.v === '.') { j += 2; if (T[j]?.t === 'id') j++; continue; }
      if (m.t === 'p' && (m.v === '[' || m.v === '(')) { j = kapat(j) + 1; continue; }
      break; } return j; };
  const kapat = j => { const ac = T[j].v, kp = ac === '(' ? ')' : ac === '[' ? ']' : '}'; let d = 0;
    for (let x = j; x < T.length; x++) { if (T[x].t !== 'p') continue; if (T[x].v === ac) d++; else if (T[x].v === kp && --d === 0) return x; } return T.length - 1; };
  const tekAd = j => T[j]?.t === 'id' && !(T[j + 1]?.t === 'p' && /^[.([]$/.test(T[j + 1].v)) ? T[j].v : '';
  const kullanildi = new Set();
  for (let i = 0; i < T.length; i++) {
    if (T[i].t === 'tpl' && derinlik < 4) for (const x of T[i].parca) if (x && typeof x === 'object' && x.j) out.push(...jsKaliplar(x.j, derinlik + 1)); // ${…} içindeki dizeler
    if (kullanildi.has(i)) continue; const L = lit(T[i]); if (!L) continue;
    let parca = [...L]; kullanildi.add(i);
    if (T[i - 1]?.t === 'p' && T[i - 1].v === '+' && !(T[i - 2]?.t === 's' || T[i - 2]?.t === 'tpl')) parca.unshift(joker(T[i - 3]?.v === '.' ? '' : tekAd(i - 2) && T[i - 2].v)); // x + 'lit'
    let j = i + 1;
    while (T[j]?.t === 'p' && T[j].v === '+') { const k = T[j + 1]; if (!k) break; const l2 = lit(k);
      if (l2) { parca.push(...l2); kullanildi.add(j + 1); j += 2; }
      else { parca.push(joker(tekAd(j + 1))); j = ileri(j + 1); } }
    // sabitlerle açılım (en çok 16 bileşim), sonra HTML/CSS ayraçlarında böl
    let acilim = [[]];
    for (const x of parca) { if (typeof x === 'string') acilim.forEach(a => a.push(x));
      else if (x.v && acilim.length * x.v.length <= 16) acilim = acilim.flatMap(a => x.v.map(v => [...a, v]));
      else acilim.forEach(a => a.push(null)); }
    for (const a of acilim) for (const seg of bol(a)) out.push(seg);
  }
  return out;
}
// ['<img src="img/x/', null, '.png" alt="">'] → [['img/x/', null, '.png'], …]: tırnak/boşluk/<>()=,; ayraçtır
function bol(parca) { const seg = []; let cur = [];
  const ekle = x => { const son = cur[cur.length - 1]; if (x === null) { if (son !== null) cur.push(null); } else if (x !== '') { if (typeof son === 'string') cur[cur.length - 1] = son + x; else cur.push(x); } };
  for (const x of parca) { if (x === null) { ekle(null); continue; }
    const p = x.split(/[\s"'<>()=,;`]+/); ekle(p[0]); for (let k = 1; k < p.length; k++) { seg.push(cur); cur = []; ekle(p[k]); } }
  seg.push(cur); return seg.filter(s => s.some(x => typeof x === 'string' && x)); }

const regexKac = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Kalıp → aday yollar/regex. Joker yoksa düz yol.
function kalipCoz(parca) { const joker = parca.includes(null);
  const duz = parca.filter(x => x !== null).join('');
  return { joker, duz, re: joker ? new RegExp('^' + parca.map(x => x === null ? '.*' : regexKac(x)).join('') + '$') : null }; }

const yolBenzer = s => typeof s === 'string' && s.length < 300 && !/[\s<>"'\\{}|^]/.test(s) && !DIS.test(s);
const normalize = p => { const a = []; for (const x of p.split('/')) { if (x === '' || x === '.') continue; if (x === '..') { if (!a.length) return null; a.pop(); } else a.push(x); } return a.join('/'); };
const temizle = s => s.replace(/[#?].*$/, '');

export function tara(KOK, { girisler = ['index.html', 'sw.js'] } = {}) {
  const dosyalar = yayinDosyalari(KOK); const varmi = new Set(dosyalar);
  // Paket üyeleri (sanal dosyalar): dosya sınırı için birleştirilmiş içerik eski yoluyla aranır (docs/fable/DOSYA_SINIRI.md).
  //  - ilk 300 karakterinde "DOSYA-PAKETI" geçen JS modülü: satır başındaki "anahtar": değerleri (js/gp-*.js, models/glb-paket.js)
  //  - models/models.json "paket": glTF yolu (models/ altına göre) → paket dosyası
  const sanal = new Map(); // sanal yol → paket dosyası
  for (const f of dosyalar) { if (!/\.js$/.test(f)) continue; const fd = fs.openSync(path.join(KOK, f), 'r'); const b = Buffer.alloc(300); fs.readSync(fd, b, 0, 300, 0); fs.closeSync(fd);
    if (!b.toString('utf8').includes('DOSYA-PAKETI')) continue;
    for (const m of fs.readFileSync(path.join(KOK, f), 'utf8').matchAll(/^"([^"\n]+)":/gm)) sanal.set(m[1], f); }
  try { const man = JSON.parse(fs.readFileSync(path.join(KOK, 'models/models.json'), 'utf8')); for (const [k, v] of Object.entries(man.paket || {})) sanal.set('models/' + k, 'models/' + v); } catch { /* manifest yok */ }
  // Paket (js/pk-*.js) küçültülmüş tek dosyadır: başvuruları, içine giren KAYNAK modüllerden okunur (paket_girdileri). Paketlenmiş
  // kaynaklar yayında yoktur ama paketin içinde vardır: onlara giden başvuru (ör. modüller arası import) paket üyesi sayılır.
  const PD = paketDurumu(KOK), paketGirdi = new Map();
  for (const [pk, ler] of Object.entries(PD?.paket_girdileri || {})) for (const m of ler) { if (!/\.js$/.test(m) || varmi.has(m)) continue; sanal.set(m, pk); if (/\.js$/.test(pk)) (paketGirdi.get(pk) || paketGirdi.set(pk, []).get(pk)).push(m); }
  for (const k of sanal.keys()) varmi.add(k);
  const dizinler = new Set(); for (const f of dosyalar) { let d = path.posix.dirname(f); while (d && d !== '.') { dizinler.add(d); d = path.posix.dirname(d); } }
  const neden = new Map(); // dosya -> Set(neden)
  const eksik = []; const taranan = new Set(); const kuyruk = [], kuyrukKaynak = [];
  const isaretle = (f, n) => { if (!neden.has(f)) { neden.set(f, new Set()); if (METIN.test(f) && !sanal.has(f)) kuyruk.push(f); } neden.get(f).add(n); };
  for (const g of girisler) if (varmi.has(g)) isaretle(g, 'giris');
  // Bir başvuruyu işle. tabanlar: denenecek klasörler. kaynak: başvuran dosya.
  const isle = (parca, kaynak, tabanlar, tur) => {
    { const k = parca.findIndex(x => typeof x === 'string' && /[#?]/.test(x)); // 'audio/v51/npc-${h}#${b},${d}' → parça işareti/sorgu atılır
      if (k >= 0) parca = [...parca.slice(0, k), parca[k].replace(/[#?].*$/, '')]; }
    if (!parca.some(x => x !== null)) return;
    // ilk parçadaki #/? sonrasını at (yalnız jokersiz kısım için güvenli)
    const p0 = parca.map((x, k) => (typeof x === 'string' && k === parca.length - 1) ? temizle(x) : x);
    const { joker, duz, re } = kalipCoz(p0);
    if (!joker) { const s = duz; if (!yolBenzer(s) || !s) return;
      let bulundu = false;
      for (const t of tabanlar) { const r = normalize(t ? t + '/' + s : s); if (r == null) continue;
        if (varmi.has(r)) { isaretle(r, `${tur}:${kaynak}`); bulundu = true; }
        if (varmi.has(r + '.js') && /\.glb$/.test(r)) { isaretle(r + '.js', `glb.js:${kaynak}`); bulundu = true; }
        if (!UZANTI.test(r) && r.includes('/') ) { const on = r + '.'; for (const f of dosyalar) if (f.startsWith(on) && !f.slice(on.length).includes('/')) { isaretle(f, `uzantisiz:${kaynak}`); bulundu = true; } }
        if (s.endsWith('/') && dizinler.has(r)) bulundu = true; }
      if (!bulundu && s.includes('/') && UZANTI.test(s) && !/^\//.test(s) && (tur !== 'dize' || /^(\.\.?\/|img\/|audio\/|sahneler\/|models\/|interiors\/|js\/|css\/|fonts\/|video\/|vendor\/|shared\/|anims\/|characters\/)/.test(s)))
        eksik.push({ kaynak, ref: s });
      return; }
    // jokerli: anlamlı sabit kısım gerekir ('/' içermeli ya da ≥4 karakter uzantı dışı)
    const sabit = p0.filter(x => x !== null).join('');
    const anlamli = sabit.includes('/') || sabit.replace(UZANTI, '').replace(/[^A-Za-z0-9_-]/g, '').length >= 4;
    if (!anlamli) return;
    let say = 0;
    // baştaki sabit klasör kısmını tabana kat ('./', '../' çözülür): ['../models/', null, '.js'] → taban+'../models', kalıp [null,'.js']
    const bas = typeof p0[0] === 'string' ? p0[0] : ''; const kes = bas.lastIndexOf('/') + 1;
    const ondir = bas.slice(0, kes), kalan = [bas.slice(kes), ...p0.slice(1)].filter(x => x !== '');
    const re2 = new RegExp('^' + kalan.map(x => x === null ? '.*' : regexKac(x)).join('') + '$');
    const kalanSabit = kalan.filter(x => x !== null).join('');
    const kalanAnlamli = kalanSabit.includes('/') || kalanSabit.replace(UZANTI, '').replace(/[^A-Za-z0-9_-]/g, '').length >= 3;
    for (const t0 of tabanlar) { const t = normalize((t0 ? t0 + '/' : '') + ondir); if (t == null) continue; const on = t ? t + '/' : '';
      if (!kalanAnlamli && (!t || !ondir.replace(/\.\.?\//g, '').replace(/\//g, ''))) continue; // kök + yalnız uzantı ('../' + u, '../' + url + '.js'): genel yükleyici; hedefleri başka başvurulardan gelir
      for (const f of dosyalar) { if (!f.startsWith(on)) continue; const r = f.slice(on.length);
        if (re2.test(r) || (/\.glb\.js$/.test(r) && re2.test(r.slice(0, -3))) || (typeof kalan[kalan.length - 1] === 'string' && !UZANTI.test(kalan[kalan.length - 1]) && re2.test(r.replace(/\.[a-z0-9]+$/i, '')) && sabit.includes('/'))) { isaretle(f, `kalip:${kaynak}`); say++; } } }
    if (!say && kalanAnlamli && sabit.includes('/') && UZANTI.test(String(p0[p0.length - 1] ?? '')) && /^(\.\.?\/|img\/|audio\/|sahneler\/|models\/|interiors\/|js\/|fonts\/|video\/|vendor\/|anims\/|characters\/)/.test(String(p0[0] ?? '')))
      eksik.push({ kaynak, ref: p0.map(x => x === null ? '*' : x).join('') });
  };
  for (const ler of paketGirdi.values()) for (const m of ler) kuyrukKaynak.push(m);
  while (kuyruk.length || kuyrukKaynak.length) { let f;
    if (kuyruk.length) { f = kuyruk.shift(); if (taranan.has(f)) continue; taranan.add(f); if (paketGirdi.has(f)) continue; } // paketin kendisi değil, girdileri taranır
    else { f = kuyrukKaynak.shift(); if (!paketGirdi.size || taranan.has(f) || ![...paketGirdi].some(([pk, ler]) => neden.has(pk) && ler.includes(f))) continue; taranan.add(f); }
    const src = fs.readFileSync(path.join(KOK, f), 'utf8'); const dir = path.posix.dirname(f) === '.' ? '' : path.posix.dirname(f);
    const tab = dir ? [dir, ''] : [''];
    if (/\.css$/i.test(f)) { for (const m of src.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)|@import\s+['"]([^'"]+)['"]/g)) isle([m[2] || m[3]], f, [dir], 'css'); continue; }
    if (/\.html$/i.test(f)) { for (const m of src.matchAll(/\b(?:src|href|data-src|poster)\s*=\s*["']([^"']+)["']/g)) isle([m[1]], f, tab, 'html');
      for (const m of src.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) for (const k of jsKaliplar(m[1])) isle(k, f, tab, 'dize');
      for (const m of src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) for (const u of m[1].matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) isle([u[2]], f, tab, 'css');
      for (const m of src.matchAll(/\bstyle\s*=\s*"([^"]*)"/g)) for (const u of m[1].matchAll(/url\(\s*(['"]?|&quot;)([^'")&]+)\1\s*\)/g)) isle([u[2]], f, tab, 'css');
      continue; }
    if (/\.json$/i.test(f)) { let j; try { j = JSON.parse(src); } catch { continue; }
      const gez = v => { if (typeof v === 'string') isle([v], f, tab, 'json'); else if (v && typeof v === 'object') Object.values(v).forEach(gez); }; gez(j); continue; }
    // JS: import belirteçleri dosyaya göre; diğer dizeler hem köke hem dosya klasörüne göre
    for (const k of jsKaliplar(src)) { const ilk = k[0];
      const goreli = typeof ilk === 'string' && /^\.\.?\//.test(ilk);
      isle(k, f, goreli ? [dir, ''] : ['', ...(dir ? [dir] : [])], goreli ? 'import' : 'dize'); }
  }
  const sanalKullanim = {}; for (const [k, p] of sanal) sanalKullanim[k] = { paket: p, kullanildi: neden.has(k) };
  const sinif = {}; for (const f of dosyalar) { const n = neden.get(f); sinif[f] = !n ? 'yok' : [...n].some(x => !/^(kalip|uzantisiz|glb\.js):/.test(x)) ? 'dogrudan' : 'kalip'; }
  const tekil = []; const g = new Set(); for (const e of eksik) { const k = e.kaynak + '|' + e.ref; if (!g.has(k)) { g.add(k); tekil.push(e); } }
  return { dosyalar, sinif, neden, eksik: tekil, sanal: sanalKullanim };
}

// Doğrudan çalıştırma: özet yazdır
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const KOK = path.resolve(process.argv[2] || 'oyun-son'); const r = tara(KOK);
  const say = {}; for (const v of Object.values(r.sinif)) say[v] = (say[v] || 0) + 1;
  console.log(JSON.stringify({ toplam: r.dosyalar.length, ...say, eksik: r.eksik.length }));
  for (const [f, v] of Object.entries(r.sinif)) if (v === 'yok' || process.env.HEPSI) console.log(v.padEnd(9), f, process.env.HEPSI ? [...(r.neden.get(f) || [])].slice(0, 3).join(' ') : '');
  for (const e of r.eksik) console.log('EKSIK', e.kaynak, e.ref);
  // V7 F06: eksik başvuru varken RC0 dönmek sessiz geçişti; artık başarısız çıkar. Başvurusuz ('yok') dosyalar bilgi amaçlıdır
  // (lisans metinleri OFL/Roboto/ACE-Step yayında bilerek tutulur).
  if (r.eksik.length) process.exitCode = 1;
}
