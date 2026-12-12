// B15: tarayıcı duman turunun hükmü yalnız TAZE kanıtla geçer (test/tarayici/duman_kos.sh + duman_hukum.js).
// Gerçek tarayıcı yerine sahte duman süreci konur (DUMAN_JS); calistir.sh'ın çağırdığı AYNI betik sınanır.
//   node test/birim/duman_taze_kanit.mjs [oyun-son]
import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, existsSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path';
const kok = resolve(process.argv[2] || 'oyun-son', '..'), KOS = join(kok, 'test/tarayici/duman_kos.sh'), dir = mkdtempSync(join(tmpdir(), 'duman-'));
const iyi = r => ({ race: r, W: 880, H: 406, adim: { giris: false, olustur: true, hub: r }, err: [], savas: { r: 'ok', sonuc: true } });
// Sahte süreç: ortamdan okur → SAHTE_YAZ (yazılacak içerik; yoksa hiç yazmaz), SAHTE_RC (çıkış kodu)
const sahte = join(dir, 'sahte.js');
writeFileSync(sahte, `const fs=require('fs');const [,,r,out]=process.argv;if(process.env.SAHTE_YAZ!==undefined)fs.writeFileSync(out,process.env.SAHTE_YAZ.replaceAll('@R@',r));process.exit(+process.env.SAHTE_RC||0);`);
let n = 0;
function kos(ad, { eski = true, yaz, rc = 0, bekle }) {
  for (const r of ['sancak', 'ocak']) {
    const out = join(dir, `d_${n}_${r}.json`), log = join(dir, `d_${n}_${r}.txt`);
    if (eski) writeFileSync(out, JSON.stringify(iyi(r))); // önceki koşunun yeşil çıktısı yerinde duruyor
    const env = { ...process.env, DUMAN_JS: sahte, SAHTE_RC: String(rc) }; delete env.SAHTE_YAZ; if (yaz !== undefined) env.SAHTE_YAZ = typeof yaz === 'string' ? yaz : JSON.stringify(yaz(r));
    const p = spawnSync('bash', [KOS, r, out, log, '880', '406'], { env, encoding: 'utf8' });
    assert.equal(p.status === 0 ? 'GECTI' : 'KALDI', bekle, `${ad} (${r}): rc=${p.status} ${existsSync(log) ? readFileSync(log, 'utf8').slice(0, 200) : ''}`);
    if (yaz === undefined) assert.equal(existsSync(out), false, `${ad}: eski çıktı silinmiş olmalı`);
    n++;
  }
}
const d = f => r => { const j = iyi(r); f(j, r); return j; };
kos('süreç RC7, yeni çıktı yok, eski yeşil JSON var', { rc: 7, bekle: 'KALDI' }); // eski döngünün yanlış GECTI verdiği durum
kos('süreç RC0, yeni çıktı yok', { bekle: 'KALDI' });
kos('bozuk JSON', { yaz: '{"race":"@R@",', bekle: 'KALDI' });
kos('boş dosya', { yaz: '', bekle: 'KALDI' });
kos('geçerli yeni JSON ama süreç RC7', { yaz: iyi, rc: 7, bekle: 'KALDI' });
kos('yanlış halk', { yaz: d((j, r) => { j.race = r === 'ocak' ? 'sancak' : 'ocak'; }), bekle: 'KALDI' });
kos('yanlış ölçü', { yaz: d(j => { j.W = 667; j.H = 375; }), bekle: 'KALDI' });
kos('sayfa hatası var', { yaz: d(j => { j.err = ['TypeError: x']; }), bekle: 'KALDI' });
kos('err dizi değil', { yaz: d(j => { j.err = 0; }), bekle: 'KALDI' });
kos('savaş sonucu false', { yaz: d(j => { j.savas.sonuc = false; }), bekle: 'KALDI' });
kos('savaş sonucu dizge "true"', { yaz: d(j => { j.savas.sonuc = 'true'; }), bekle: 'KALDI' });
kos('savaş alanı yok', { yaz: d(j => { delete j.savas; }), bekle: 'KALDI' });
kos('merkeze ulaşılmadı (hub null)', { yaz: d(j => { j.adim.hub = null; }), bekle: 'KALDI' });
kos('merkez başka halkın', { yaz: d((j, r) => { j.adim.hub = r === 'ocak' ? 'sancak' : 'ocak'; }), bekle: 'KALDI' });
kos('kök dizi', { yaz: '[]', bekle: 'KALDI' });
kos('taze, geçerli, RC0', { yaz: iyi, bekle: 'GECTI' });
kos('taze, geçerli, RC0, eski çıktı yokken', { eski: false, yaz: iyi, bekle: 'GECTI' });
// calistir.sh eski satıra dönmesin: hüküm yalnız duman_kos.sh üzerinden verilir
const cal = readFileSync(join(kok, 'test/calistir.sh'), 'utf8');
assert.ok(/duman_kos\.sh" "\$r" "\$LOG\/duman_\$r\.json"/.test(cal), 'calistir.sh duman_kos.sh çağırmıyor');
assert.ok(!/require\('\$LOG\/duman_\$r\.json'\)/.test(cal), 'calistir.sh eski (bayat JSON okuyan) hükmü içeriyor');
console.log(`duman_taze_kanit: ${n} denetim GECTI`);
