// Dosya sınırı kalıcı testi (docs/fable/DOSYA_SINIRI.md). Barındırma hedefi bir yayında en çok 511 dosya kabul eder.
//   1) oyun-son/ altında yayımlanan dosya sayısı (_tasarim hariç) ≤ SINIR (varsayılan 511)
//   2) çalışma zamanı başvuru tarayıcısı (referans.mjs): var olmayan dosyaya giden başvuru yok (bilinçli istisnalar aşağıda, gerekçeli)
//   3) paketlerin bütünlüğü: her paket üyesi çözülebilir ve doğru biçimde (WebP/PNG/glTF/GLB imzası); arşiv varsa baytlar özgünle aynı
// Kullanım: node test/statik/dosya_siniri.mjs [oyun-son]   (çıkış 0 = geçti). SINIR=… ile sınır değiştirilebilir.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { tara } from './referans.mjs';
const KOK = path.resolve(process.argv[2] || 'oyun-son'), SINIR = +(process.env.SINIR || 511);
// Bilinçli eksikler: dosyası henüz teslim edilmemiş isteğe bağlı içerik; oyun yokluğunu ele alır.
const ISTISNA = [
  { re: /^video\/bolum-\*\.mp4$/, neden: 'Mini Dizi videoları henüz yok; ui-minidizi.js video yüklenemezse "Bu bölüm yakında" yer tutucusunu gösterir (shared/minidizi.js SERIES)' },
];
const hata = [], bilgi = {};
const r = tara(KOK);
bilgi.yayin_dosya = r.dosyalar.length; bilgi.sinir = SINIR;
if (r.dosyalar.length > SINIR) hata.push(`yayımlanan dosya sayısı ${r.dosyalar.length} > ${SINIR}`);
const say = {}; for (const v of Object.values(r.sinif)) say[v] = (say[v] || 0) + 1; bilgi.sinif = say;
bilgi.basvurusuz = Object.entries(r.sinif).filter(([, v]) => v === 'yok').map(([f]) => f); // bilgi: lisans metni gibi çalışma zamanında okunmayanlar
const istisna = [];
for (const e of r.eksik) { const i = ISTISNA.find(x => x.re.test(e.ref)); if (i) istisna.push({ ...e, neden: i.neden }); else hata.push(`EKSİK: ${e.kaynak} → ${e.ref}`); }
bilgi.istisna = istisna;
// ---- 3) paket bütünlüğü ----
const b64 = s => Buffer.from(s, 'base64');
const imza = (buf, tur) => tur === 'webp' ? buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP'
  : tur === 'png' ? buf.subarray(1, 4).toString('latin1') === 'PNG' : tur === 'glb' ? buf.subarray(0, 4).toString('latin1') === 'glTF' : buf.length > 0;
const dataUri = s => { const m = /^data:([^;,]+);base64,(.*)$/s.exec(s); return m && { mime: m[1], buf: b64(m[2]) }; };
const AR = path.join(KOK, '_tasarim/arsiv'), arsivVar = fs.existsSync(AR);
let uye = 0, aynı = 0;
for (const f of r.dosyalar.filter(x => /\.js$/.test(x))) {
  const bas = fs.readFileSync(path.join(KOK, f), 'utf8').slice(0, 300); if (!bas.includes('DOSYA-PAKETI')) continue;
  const m = (await import(pathToFileURL(path.join(KOK, f)))).default;
  for (const [k, v] of Object.entries(m)) { uye++;
    if (/\.glb$/.test(k)) { const buf = b64(v); if (!imza(buf, 'glb')) hata.push(`${f}: ${k} GLB değil`);
      const a = path.join(AR, k + '.js'); if (arsivVar && fs.existsSync(a)) { if (fs.readFileSync(a, 'utf8').includes(`"${v}"`)) aynı++; else hata.push(`${f}: ${k} arşivdeki özgünden farklı`); }
      continue; }
    const d = dataUri(v); const tur = k.split('.').pop();
    if (!d || !imza(d.buf, tur === 'jpg' ? 'x' : tur)) { hata.push(`${f}: ${k} çözülemedi/biçim yanlış`); continue; }
    const a = path.join(AR, k); if (arsivVar && fs.existsSync(a)) { if (Buffer.compare(fs.readFileSync(a), d.buf) === 0) aynı++; else hata.push(`${f}: ${k} arşivdeki özgünden farklı`); }
  } }
// models.json "paket": her üye paket dosyasında; glTF dokuları data: WebP; arşiv varsa doku baytları aynı
const man = JSON.parse(fs.readFileSync(path.join(KOK, 'models/models.json'), 'utf8')); const pk = {};
for (const [k, p] of Object.entries(man.paket || {})) { uye++;
  const P = (pk[p] ||= JSON.parse(fs.readFileSync(path.join(KOK, 'models', p), 'utf8'))); const g = P[k];
  if (!g || !g.asset) { hata.push(`models/${p}: ${k} yok`); continue; }
  for (const im of g.images || []) { const d = dataUri(im.uri || ''); if (!d || !imza(d.buf, 'webp')) hata.push(`models/${p}: ${k} dokusu gömülü WebP değil`); }
  if (arsivVar && fs.existsSync(path.join(AR, 'models', k))) { // özgün glTF: dokular dosya adıyla; gömülü sürüm baytları aynı olmalı
    const o = JSON.parse(fs.readFileSync(path.join(AR, 'models', k), 'utf8'));
    (o.images || []).forEach((im, i) => { const d = dataUri(g.images[i].uri); const src = path.join(AR, 'models', path.posix.dirname(k), im.uri);
      if (Buffer.compare(fs.readFileSync(src), d.buf) === 0) aynı++; else hata.push(`models/${p}: ${k} dokusu ${im.uri} özgünden farklı`); });
    const kopya = JSON.parse(JSON.stringify(g)); (kopya.images || []).forEach((im, i) => { im.uri = o.images[i].uri; });
    if (JSON.stringify(kopya) !== JSON.stringify(o)) hata.push(`models/${p}: ${k} glTF gövdesi özgünden farklı`); else aynı++; }
}
for (const c of Object.values(man.characters || {})) if (c.file && !man.paket?.[c.file] && !fs.existsSync(path.join(KOK, 'models', c.file))) hata.push(`models.json: ${c.file} ne pakette ne dosya`);
for (const a of Object.values(man.anims || {})) if (!a.startsWith('clip:') && !man.paket?.[a] && !fs.existsSync(path.join(KOK, 'models', a))) hata.push(`models.json: ${a} ne pakette ne dosya`);
bilgi.paket_uyesi = uye; bilgi.arsivle_bayt_esit = aynı;
// ---- 4) hesaplanan yol aileleri: tarayıcı kalıpla "en az bir dosya" görür; burada veri tablolarından TEK TEK üye denetlenir ----
const src = f => fs.readFileSync(path.join(KOK, f), 'utf8');
const varmi = y => fs.existsSync(path.join(KOK, y)) || Object.hasOwn(r.sanal, y);
const aile = {}; const uyeler = (ad, liste, en_az) => { aile[ad] = liste.length; if (liste.length < en_az) hata.push(`aile ${ad}: tablodan ${liste.length} üye çıktı (< ${en_az}; düzenli ifade eskidi mi?)`);
  for (const y of liste) if (!varmi(y)) hata.push(`aile ${ad}: ${y} yok`); };
const tek = a => [...new Set(a)];
{ const s = src('js/yaratik2d.js'); const pk = tek([...s.matchAll(/\.\.\.Y\('([a-z0-9]+)'/g)].map(m => m[1])).flatMap(p => p === 'halk' ? ['ocak', 'sancak'] : [p]);
  // 2. tur: halk paketleri yayında bölünür (paketle.mjs): b2d-<halk>-y.js + 8 kahraman parçası b2d-<halk>-k-<sınıf>-<cinsiyet>.js
  const KHR = ['savasci', 'suikastci', 'buyucu', 'sifaci'].flatMap(c => ['kadin', 'erkek'].map(g => `${c}-${g}`));
  uyeler('b2d paketleri (yaratik2d.js YARATIK; p26 → p26-savas-png.js; halk → -y + -k-*)', pk.flatMap(p => p === 'p26' ? ['js/p26-savas-png.js'] : p === 'sancak' || p === 'ocak' ? [`js/b2d-${p}-y.js`, ...KHR.map(k => `js/b2d-${p}-k-${k}.js`)] : [`js/b2d-${p}.js`]), 10); }
{ const s = src('js/sfx.js'); const muz = tek([...s.matchAll(/\b([ms]\d\d_[a-z_]+)\b/g)].map(m => m[1])), amb = tek([...s.matchAll(/'(amb_[a-z_]+)'/g)].map(m => m[1]));
  uyeler('V51 müzik (sfx.js; .ogg+.m4a)', muz.flatMap(i => [`audio/v51/muzik/${i}.ogg`, `audio/v51/muzik/${i}.m4a`]), 36);
  uyeler('V51 ortam (sfx.js V51_AMB_ESLEME; .ogg+.m4a)', amb.flatMap(i => [`audio/v51/amb/${i}.ogg`, `audio/v51/amb/${i}.m4a`]), 44);
  const eski = tek([...(s + src('js/ses-acilis.js')).matchAll(/'audio\/([a-z-]+)' \+ MUZ/g)].map(m => m[1])); // 2. tur: açılış müziği ses-acilis.js'te
  uyeler('eski müzik (sfx.js MUZ; .ogg+.mp3)', eski.flatMap(i => [`audio/${i}.ogg`, `audio/${i}.mp3`]), 4);
  uyeler('V51 ses kümeleri (sfx, npc; .ogg+.m4a)', ['sfx', 'npc-elentha', 'npc-kragmir'].flatMap(i => [`audio/v51/${i}.ogg`, `audio/v51/${i}.m4a`]), 6); }
{ const s = src('js/ic-mekan.js'); const kl = Object.values(JSON.parse(s.match(/const KLASOR = (\{[^}]+\})/)[1].replace(/(\w+):/g, '"$1":').replace(/'/g, '"')));
  const kk = [...s.match(/const k = \{([^}]+)\}/)[1].matchAll(/'([a-z-]+)'/g)].map(m => m[1]); const ds = [...s.matchAll(/dosya: '([^']+)'/g)].map(m => m[1]);
  uyeler('iç mekânlar (ic-mekan.js mekanYol)', [...kl.flatMap(h => kk.map(k => `interiors/${h}/${k}/bg.webp`)), ...ds.map(d => `interiors/${d}/bg.webp`)], 13); }
{ const s = src('js/hub2d.js'); const od = [...s.match(/const ODAK = \{([^}]+)\}/)[1].matchAll(/'?([a-z-]+)'?:\s*\[/g)].map(m => m[1]);
  uyeler('şehir sahneleri (hub2d.js ODAK; sahne+atlas)', od.flatMap(k => [`img/kd/sehir/${k}/sahne.webp`, `img/kd/sehir/${k}/atlas.webp`]), 10); }
{ const s = src('shared/items.js'); const g = tek([...s.match(/export const ITEM_GLB = \{([\s\S]*?)\};/)[1].matchAll(/:\s*'([a-z_]+)'/g)].map(m => m[1]));
  uyeler('3B eşya simgeleri (items.js ITEM_GLB → img/items3d)', g.map(x => `img/items3d/${x}.png`), 13);
  const m = src('js/models.js'); const gi = [...m.match(/const GLB_ITEM = \{([\s\S]*?)\n\};/)[1].matchAll(/^\s*([a-z_]+):|,\s*([a-z_]+):\s*\{/gm)].map(x => x[1] || x[2]);
  uyeler('3B eşya modelleri (models.js GLB_ITEM → glb-paket)', [...tek(gi).map(x => `models/items/${x}.glb`), 'models/weapons/lance.glb'], 14);
  // İlk Alım Paketi kaldırıldı (10.12.2026): vitrin kartı görselleri (img/silah/*, js/gp-silah.js) yayında olmamalı ve hiçbir kaynak onlara başvurmamalı
  if (fs.existsSync(path.join(KOK, 'js/gp-silah.js')) || Object.keys(r.sanal).some(y => y.startsWith('img/silah/'))) hata.push('kaldırılan İlk Alım Paketi görselleri hâlâ yayında (js/gp-silah.js / img/silah/*)');
  for (const f of ['js/ui-odeme.js', 'js/ui-hub.js', 'js/gorsel-paket.js']) if (/img\/silah\/|starterOpen|starterBtn/.test(src(f))) hata.push(`${f}: kaldırılan İlk Alım Paketi başvurusu`); }
{ const s = src('js/ui-odeme.js'); const y = [...s.match(/const YAKUT_IMG = \{([^}]+)\}/)[1].matchAll(/'([a-z0-9_]+)'/g)].map(m => m[1]);
  uyeler('yakut paketi görselleri (ui-odeme.js YAKUT_IMG)', y.map(x => `img/p27/${x}.webp`), 6); }
{ const s = src('shared/ahir.js') + src('shared/han.js'); uyeler('ahır/han görselleri (shared veri)', tek([...s.matchAll(/'(img\/p28\/[a-z_]+\.webp)'/g)].map(m => m[1])), 10); }
bilgi.aile = aile;
console.log(JSON.stringify({ gecti: !hata.length, ...bilgi, hata }, null, 1));
process.exit(hata.length ? 1 : 0);
