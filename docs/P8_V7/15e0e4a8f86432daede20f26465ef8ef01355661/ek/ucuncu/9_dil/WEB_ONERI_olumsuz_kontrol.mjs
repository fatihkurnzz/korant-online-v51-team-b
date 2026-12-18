// Olumsuz kontrol: EN01 uygulanmış geçici KOPYADA tek bozulma → denetleyici çıkış 1 olmalı.
import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync, symlinkSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [,, kaynak, denetci, is] = process.argv;   // kaynak = .../kopya/en01/oyun-son
const B = [
  ['N1 {0} düşürüldü', s => s.replace(/('Ad: \{0\}'|'[^'\n]*\{0\}[^'\n]*'): '([^'\n]*)\{0\}/, (m, k, v) => m.replace('{0}', '').replace(/(: '[^']*)$/, '$1'))],
  ['N2 üçüncü çoğul |', s => s.replace(/(: '[^'\n|]*\|[^'\n|]*)'/, "$1|fazla'")],
  ['N3 değere fazladan etiket', s => s.replace(/(\n {2}'[^'\n<]+': ')([^'\n<]+')/, '$1<b>$2')],
  ['N4 boş değer', s => s.replace(/(\n {2}'[^'\n]+': )'[^'\n]+'/, "$1''")],
  ['N5 yinelenen anahtar (aynı satır)', s => s.replace(/(\n {2})('[^'\n]+': '[^'\n]+',)/, '$1$2 $2')],
];
let kotu = 0;
for (const [ad, f] of B) {
  const d = `${is}/neg/oyun-son/js/i18n`; rmSync(`${is}/neg`, { recursive: true, force: true }); mkdirSync(d, { recursive: true });
  for (const x of readdirSync(`${kaynak}/js/i18n`)) cpSync(`${kaynak}/js/i18n/${x}`, `${d}/${x}`);
  const y = `${d}/en-ui.js`, eski = readFileSync(y, 'utf8'), yeni = f(eski);
  if (yeni === eski) { console.log(ad, 'DESEN TUTMADI'); kotu++; continue; }
  writeFileSync(y, yeni);
  let rc = 0; try { execFileSync('node', [denetci, `${is}/neg/oyun-son`], { stdio: 'pipe' }); } catch (e) { rc = e.status; }
  console.log(ad, 'çıkış', rc, rc === 1 ? 'YAKALANDI' : 'KAÇTI'); if (rc !== 1) kotu++;
}
rmSync(`${is}/neg`, { recursive: true, force: true });
process.exit(kotu ? 1 : 0);
