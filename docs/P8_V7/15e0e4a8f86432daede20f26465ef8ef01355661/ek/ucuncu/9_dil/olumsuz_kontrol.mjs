// İş 9 olumsuz kontrol: metin_denetle.mjs'i bozulmuş KOPYA unity köküyle koşar (gerçek dosyalara bağ, yalnız bozulan dosya kopya).
import { mkdirSync, rmSync, symlinkSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const [GERCEK, CALISMA] = process.argv.slice(2), ARAC = join(GERCEK, 'unity/tools/metin_denetle.mjs');
function kok(ad, bozulan) {
  const k = join(CALISMA, ad); rmSync(k, { recursive: true, force: true });
  const bagla = rel => { mkdirSync(join(k, rel), { recursive: true });
    for (const e of readdirSync(join(GERCEK, 'unity', rel))) { const r = rel ? rel + '/' + e : e;
      if (r in bozulan) writeFileSync(join(k, r), bozulan[r](readFileSync(join(GERCEK, 'unity', r), 'utf8')));
      else if (Object.keys(bozulan).some(b => b.startsWith(r + '/'))) bagla(r);
      else symlinkSync(join(GERCEK, 'unity', r), join(k, r)); } };
  bagla(''); return k;
}
function kos(ad, k) {
  let c = 0, o = ''; try { o = execFileSync('node', [ARAC, '--kok', k], { encoding: 'utf8' }); } catch (e) { c = e.status; o = e.stdout; }
  const s = o.split('\n').filter(x => /^KRİTİK|Taşma adayı|Sonuç/.test(x));
  console.log(`== ${ad}: çıkış ${c}`); for (const x of s.slice(0, 5)) console.log('   ' + x.slice(0, 190));
}
const giris = 'KorantKesit/Assets/Scripts/Sahne/YerelGiris.Akis.cs';
kos('T1 kümeden ğ silindi', kok('T1', { 'tools/karakter_kumesi.txt': t => t.split('\n').map(s => s.startsWith('#') ? s : s.replaceAll('ğ', '')).join('\n') }));
kos('T2 düğme adında mojibake', kok('T2', { [giris]: t => t.replace('"Savaşa gir"', '"SavaÅŸa gir"') }));
kos('T3 yazı tipinde olmayan harf (Kiril Ж)', kok('T3', { [giris]: t => t.replace('"Atla"', '"Жатла"') }));
kos('T4 sığmayan uzun düğme adı', kok('T4', { [giris]: t => t.replace('"Evet, atla"', '"Evet, öğreticiyi şimdi atla ve doğrudan diyara geçerek savaşa gir"') }));
