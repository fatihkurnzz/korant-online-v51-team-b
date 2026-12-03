// Kullanıcı kabul paketini TEK KOMUTLA yeniden üretir: node tools/kabul/uret.mjs [seçenekler]
//   (varsayılan) önbellekte olmayan ekran/video çekimlerini yapar (devam ettirilebilir), sonra veri + medya + denetim.
//   --cekimsiz       tarayıcı çekimi yapma (önbellekteki çekimlerle üret)
//   --taze-cekim     önbellekteki ekran ve video çekimlerini silip GÜNCEL kaynaktan yeniden çek (nihai kaynak dondurulunca bunu kullanın)
//   --taze           paket görsel/ses dosyalarını da yeniden kodla
//   --videosuz       video çekimini atla
//   --r28 <json> --r29 <json>  denge girdileri (varsayılan docs/fable/denge/NIHAI_R2{8,9}_HAM_OZET.json)
// Ortam: PORT (varsayılan 8811), NODE_PATH (varsayılan /opt/npm-tools/node_modules). Tek tarayıcı örneği, sırayla.
import fs from 'node:fs'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const A = process.argv.slice(2), var_ = k => A.includes('--' + k), deg = k => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : null; };
const ONB = path.join(KOK, 'tools/kabul/.onbellek'), HAM = path.join(ONB, 'ham_ekran'), HAMV = path.join(ONB, 'ham_video'), YAYIN = path.join(ONB, 'yayin');
const PORT = process.env.PORT || '8811', NODE_PATH = process.env.NODE_PATH || '/opt/npm-tools/node_modules';
const adim = (ad, cmd, args, { zorunlu = false, izle = false } = {}) => {
  console.log(`\n▶ ${ad}`);
  const child = izle
    ? ['test/bekci.mjs', '--cpu', '0', '--tavan', '0', '--durgun', '120', '--ad', ad, '--', cmd, ...args]
    : args;
  const result = spawnSync(izle ? process.execPath : cmd, child, {
    cwd: KOK, stdio: 'inherit', env: { ...process.env, PORT, NODE_PATH },
  });
  if (result.status === 0) return true;
  console.log(`  ✗ ${ad}: çıkış ${result.status}${result.signal ? ' ' + result.signal : ''}`);
  if (zorunlu) process.exit(1);
  return false;
};
const bekle = ms => new Promise(r => setTimeout(r, ms));
async function sunucu() {
  const dene = async () => { try { const r = await fetch(`http://localhost:${PORT}/index.html`); return r.ok ? await r.text() : null; } catch { return null; } };
  const yerel = fs.readFileSync(path.join(KOK, 'oyun-son/index.html'), 'utf8'); let t = await dene();
  if (t != null && t !== yerel) throw new Error(`Kapı ${PORT} başka bir ağacı sunuyor (index.html farklı). PORT=... ile başka kapı seçin.`);
  // yayın kümesi (test/calistir.sh tarayıcı adımıyla aynı: tools/paket/yayin.mjs kopya) her çalıştırmada tazelenir
  fs.rmSync(YAYIN, { recursive: true, force: true }); adim('yayın kümesi', 'node', ['tools/paket/yayin.mjs', 'kopya', YAYIN, 'oyun-son'], { zorunlu: true });
  if (t != null) return null;
  const p = spawn('python3', ['-m', 'http.server', PORT, '-d', YAYIN], { stdio: 'ignore', detached: false });
  for (let i = 0; i < 30 && (await dene()) == null; i++) await bekle(500); return p;
}
(async () => {
  const t0 = Date.now();
  if (var_('taze-cekim')) { fs.rmSync(HAM, { recursive: true, force: true }); fs.rmSync(HAMV, { recursive: true, force: true }); }
  fs.mkdirSync(HAM, { recursive: true }); fs.mkdirSync(HAMV, { recursive: true });
  adim('gömülü görselleri çıkar', 'node', ['tools/kabul/varlik_cikar.mjs', 'oyun-son', path.join(ONB, 'varlik')], { zorunlu: true });
  let srv = null;
  if (!var_('cekimsiz')) {
    srv = await sunucu();
    for (const h of ['sancak', 'ocak']) for (let deneme = 1; deneme <= 2; deneme++) { if (adim(`ekran çekimi ${h} (deneme ${deneme})`, 'node', ['tools/kabul/cek_ekran.js', h, HAM], { izle: true })) break; }
    if (!var_('videosuz')) for (const h of ['sancak', 'ocak']) for (let deneme = 1; deneme <= 2; deneme++) { if (adim(`video çekimi ${h} (deneme ${deneme})`, 'node', ['tools/kabul/cek_video.js', h, HAMV], { izle: true })) break; }
    if (srv) srv.kill();
  }
  const dg = []; if (deg('r28')) dg.push('--r28', deg('r28')); if (deg('r29')) dg.push('--r29', deg('r29'));
  adim('belge verisi', 'node', ['tools/kabul/veri_uret.mjs'], { zorunlu: true });
  adim('denge verisi', 'node', ['tools/kabul/denge_veri.mjs', ...dg], { zorunlu: true });
  adim('medya', 'node', ['tools/kabul/medya_uret.mjs', ...(var_('taze') ? ['--taze'] : [])], { zorunlu: true });
  // yazı tipleri (oyunun kendi dosyaları, SIL OFL)
  const YZ = path.join(KOK, 'kullanici_kabul/yazi'); fs.mkdirSync(YZ, { recursive: true });
  for (const f of ['OFL.txt', 'cinzel-latin-700-normal.woff2', 'cinzel-latin-ext-700-normal.woff2', 'inter-latin-400-normal.woff2', 'inter-latin-ext-400-normal.woff2', 'inter-latin-600-normal.woff2', 'inter-latin-ext-600-normal.woff2'])
    fs.copyFileSync(path.join(KOK, 'oyun-son/fonts', f), path.join(YZ, f));
  const ok = adim('denetim', 'node', ['tools/kabul/denetle.mjs']);
  console.log(`\n${ok ? '✓' : '✗'} kullanici_kabul/ üretildi (${Math.round((Date.now() - t0) / 1000)} sn). Açın: kullanici_kabul/inceleme.html`);
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e.message); process.exit(1); });
