// V13 (6) + V14 (16) efekt şeridi → 2 ikili paket: savaş (tuval; savaşa girerken iner) ve arayüz (DOM; boşta iner).
//   node tools/p35/fx_paketle.mjs
// Girdi : oyun-son/_tasarim/p35-v13/fx/*_strip_<N>f.webp (teslim paketleriyle bayt aynı; yayın dışı)
// Çıktı : oyun-son/img/p35/fx-{savas,ui}.bin + oyun-son/js/p35-fx-dizin.js (ÜRETİLMİŞ). Kayıt: [anahtar, ofset, uzunluk, kare, ms, kareG, kareY]
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../oyun-son'), GIR = path.join(KOK, '_tasarim/p35-v13/fx');
// anahtar: [dosya kökü, paket, süre ms (V14 kataloğu / V13 CSS'i), kare genişliği, kare yüksekliği]
const T = {
  ates: ['fx_ates_patlama_v14', 'savas', 600, 256, 256], buz: ['fx_buz_kristal_v14', 'savas', 640, 256, 256], yildirim: ['fx_yildirim_carpmasi_v14', 'savas', 360, 256, 256],
  zehir: ['fx_zehir_bulutu_v14', 'savas', 760, 256, 256], sifa: ['fx_sifa_isigi_v14', 'savas', 680, 256, 256], kalkan: ['fx_kalkan_bariyer_v14', 'savas', 720, 256, 256],
  blok: ['fx_bloklama_kivilcim_v14', 'savas', 390, 256, 256], kritik: ['fx_kritik_vurus_v14', 'savas', 390, 256, 256], yenilgi: ['fx_yenilgi_golge_v14', 'savas', 800, 256, 256],
  bossyer: ['fx_boss_yer_sarsintisi_v14', 'savas', 640, 256, 256], bossdalga: ['fx_boss_karanlik_dalga_v14', 'savas', 680, 256, 256], bossofke: ['fx_boss_ofke_aurasi_v14', 'savas', 720, 256, 256],
  darbe: ['fx_savas_darbe_ve_kesik_v13', 'savas', 360, 256, 256],
  seviye: ['fx_seviye_atlama_v14', 'ui', 680, 256, 256], portal: ['fx_ortam_portal_v14', 'ui', 760, 256, 256], sancak: ['fx_ortam_sancak_dalga_v14', 'ui', 880, 192, 256], mesale: ['fx_ortam_mesale_alevi_v14', 'ui', 680, 192, 256],
  ors: ['fx_ors_kivilcim_ve_parlama_v13', 'ui', 640, 256, 256], zafer: ['fx_zafer_altin_isik_halesi_v13', 'ui', 960, 256, 256], nadir: ['fx_nadirlik_parilti_v13', 'ui', 1400, 192, 192],
  tarama: ['fx_buton_isik_tarama_v13', 'ui', 680, 384, 96], cark: ['fx_kader_carki_ve_sandik_parlama_v13', 'ui', 720, 256, 256],
};
const dosyalar = fs.readdirSync(GIR).filter(f => f.endsWith('.webp')), P = { savas: [], ui: [] };
for (const [k, [kok, p, ms, kg, ky]] of Object.entries(T)) {
  const f = dosyalar.find(d => d.startsWith(kok + '_strip_')); if (!f) throw new Error('yok: ' + kok);
  P[p].push({ k, b: fs.readFileSync(path.join(GIR, f)), n: +/_strip_(\d+)f/.exec(f)[1], ms, kg, ky });
}
if (dosyalar.length !== Object.keys(T).length) throw new Error(`şerit sayısı ${dosyalar.length} ≠ tablo ${Object.keys(T).length}`);
const D = {};
for (const [p, l] of Object.entries(P)) {
  const buf = Buffer.concat(l.map(x => x.b)), v = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(KOK, `img/p35/fx-${p}.bin`), buf);
  let o = 0; D[p] = { u: `img/p35/fx-${p}.bin?v=${v}`, v: l.map(x => { const r = [x.k, o, x.b.length, x.n, x.ms, x.kg, x.ky]; o += x.b.length; return r; }) };
  console.log(p, l.length, 'şerit', buf.length, 'bayt');
}
fs.writeFileSync(path.join(KOK, 'js/p35-fx-dizin.js'), '// OTOMATİK ÜRETİLİR (tools/p35/fx_paketle.mjs) — elle düzenleme. [anahtar, ofset, uzunluk, kare, ms, kareG, kareY]\nexport const FXP = ' + JSON.stringify(D) + ';\n');
