// OPUS3-S3: test/statik/paket_taze.mjs (calistir.sh 2c) — bayat paket, yanlış SHA, eksik/bozuk manifest, girdi kapsamı.
// Her senaryo izole kopyada uygulanır, gerçek paket_taze.mjs koşulur (RC + hata), sonra git ile geri alınır.
// node s3_paket.mjs <kopya_kök> <çıktı.json>
import { spawnSync, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [K, OUT] = process.argv.slice(2); const DUR = path.join(K, 'tools/paket/durum.json');
const { kaynakKarmasi } = await import(pathToFileURL(path.join(K, 'tools/paket/ortak.mjs')));
const geri = () => execFileSync('git', ['-C', K, 'checkout', '--', '.']);
const pt = () => { const p = spawnSync('node', [path.join(K, 'test/statik/paket_taze.mjs'), path.join(K, 'oyun-son')], { encoding: 'utf8' }); let j = null; try { j = JSON.parse(p.stdout); } catch { } return { rc: p.status, gecti: j?.gecti ?? null, hata: (j?.hata || []).map(s => s.slice(0, 160)) }; };
const D0 = JSON.parse(fs.readFileSync(DUR, 'utf8')); const out = { satir: [] };
const sat = (ad, beklenen, r) => { const h = r.rc === 0 ? 'GECTI' : 'KALDI'; out.satir.push({ ad, beklenen, hukum: h, rc: r.rc, sonuc: h === beklenen ? 'PASS' : 'FAIL', hata: r.hata.slice(0, 3) }); };
const ekle = (rel, s) => fs.appendFileSync(path.join(K, rel), s);
const jsGirdi = D0.girdiler.find(g => /^js\/.*\.js$/.test(g) && !/pk-/.test(g));
try {
  sat('P0 taban (bd6491ac)', 'GECTI', pt());
  ekle('oyun-son/' + jsGirdi, '\n// opus3 bayat\n'); sat(`M1 paketlenen kaynak değişti (${jsGirdi})`, 'KALDI', pt()); geri();
  const pk = Object.keys(D0.ciktilar).find(r => /^js\/pk-oyun/.test(r)); ekle('oyun-son/' + pk, '\n//x\n'); sat(`M2 paket çıktısı elle değişti (${pk})`, 'KALDI', pt()); geri();
  fs.rmSync(DUR); sat('M3 durum.json yok', 'KALDI', pt()); geri();
  { const D = structuredClone(D0); const k = Object.keys(D.ciktilar)[5]; D.ciktilar[k] = '0'.repeat(64); fs.writeFileSync(DUR, JSON.stringify(D)); sat(`M4 manifestte yanlış SHA (${k})`, 'KALDI', pt()); geri(); }
  fs.writeFileSync(DUR, '{"girdiler":'); sat('M5 bozuk durum.json', 'KALDI', pt()); geri();
  // M6 EKSİK MANİFEST, kendi içinde tutarlı: bir girdi listeden çıkarılır ve karma tutarlı yeniden hesaplanır, sonra o kaynak değiştirilir
  { const D = structuredClone(D0); D.girdiler = D.girdiler.filter(g => g !== jsGirdi); D.kaynak_karmasi = kaynakKarmasi(path.join(K, 'oyun-son'), D.girdiler); fs.writeFileSync(DUR, JSON.stringify(D, null, 1));
    sat('M6a eksik ama tutarlı manifest (kaynak değişmeden)', 'GECTI', pt());
    ekle('oyun-son/' + jsGirdi, '\n// opus3 bayat\n'); sat(`M6b eksik manifest + çıkarılan kaynak değişti (${jsGirdi}) → paket bayat`, 'KALDI', pt()); geri(); }
  // M7 artık pk dosyası
  fs.writeFileSync(path.join(K, 'oyun-son/js/pk-artik-0123456789.js'), '//'); sat('M7 artık pk-* dosyası', 'KALDI', pt()); fs.rmSync(path.join(K, 'oyun-son/js/pk-artik-0123456789.js'));
  // KAPSAM: kaynak.html giriş modüllerinin statik import kapanışı durum.json girdilerinde mi? (gerçek ağaç, değişiklik yok)
  const html = fs.readFileSync(path.join(K, 'oyun-son/kaynak.html'), 'utf8');
  const giris = [...html.matchAll(/(?:import\s+['"]|src=["'])\.?\/?(js\/[\w./-]+\.js)/g)].map(m => m[1]);
  const gor = new Set(), kuy = [...giris];
  while (kuy.length) { const r = kuy.pop(); if (gor.has(r)) continue; const p = path.join(K, 'oyun-son', r); if (!fs.existsSync(p)) continue; gor.add(r);
    const s = fs.readFileSync(p, 'utf8'); for (const m of s.matchAll(/(?:^|[;\s])(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|^\s*import\s+['"](\.{1,2}\/[^'"]+)['"]/gm)) { const y = m[1] || m[2]; kuy.push(path.posix.normalize(path.posix.join(path.posix.dirname(r), y.split('?')[0]))); } }
  const set = new Set(D0.girdiler); const eksik = [...gor].filter(r => !set.has(r) && !/^js\/pk-/.test(r));
  out.kapsam = { giris_modulleri: giris.length, statik_kapanis: gor.size, girdilerde_olmayan: eksik.length, ornek: eksik.slice(0, 20) };
} finally { geri(); }
out.ozet = out.satir.reduce((m, x) => (m[x.sonuc] = (m[x.sonuc] || 0) + 1, m), {});
fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(JSON.stringify(out.ozet), JSON.stringify(out.kapsam)); for (const x of out.satir) console.log(x.sonuc, x.ad, x.beklenen, x.hukum, x.rc, x.hata[0] || '');
