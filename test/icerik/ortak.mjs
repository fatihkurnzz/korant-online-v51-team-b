// İçerik denetimi ortak yardımcıları (test/icerik/*.mjs). Kullanım: node --experimental-default-type=module test/icerik/<betik>.mjs [oyun-son]
// Her betik sayımları yazar ve KALDI satırı varsa sıfırdan farklı kodla çıkar. UYARI satırları başarısızlık sayılmaz (bilinçli açık işler).
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync, readdirSync } from 'node:fs';

const BURASI = dirname(fileURLToPath(import.meta.url));
export const OYUN = resolve(process.argv[2] || join(BURASI, '..', '..', 'oyun-son'));
export const al = f => import(pathToFileURL(join(OYUN, f)).href);
export const oku = f => readFileSync(join(OYUN, f), 'utf8');
// pk-<ad>-<karma>.js: kaynaklardan üretilmiş küçültülmüş paketler (docs/fable/PERFORMANS.md) — içerikleri zaten kaynak modüllerde denetlenir
export const listele = d => readdirSync(join(OYUN, d)).filter(f => f.endsWith('.js') && !/^pk-[a-z]+-[0-9a-f]{10}\.js$/.test(f)).map(f => `${d}/${f}`);

export function sayac(ad) {
  const S = { ad, denetlenen: 0, kaldi: [], uyari: [] };
  S.t = (kosul, mesaj, kanit) => { S.denetlenen++; if (!kosul) S.kaldi.push(kanit ? `${mesaj} — ${kanit}` : mesaj); return !!kosul; };
  S.u = mesaj => S.uyari.push(mesaj);
  S.bitir = (ek = {}) => {
    for (const m of S.kaldi) console.log('KALDI', m);
    for (const m of S.uyari) console.log('UYARI', m);
    console.log(JSON.stringify({ betik: ad, denetlenen: S.denetlenen, kaldi: S.kaldi.length, uyari: S.uyari.length, ...ek }));
    process.exitCode = S.kaldi.length ? 1 : 0;
  };
  return S;
}
// Tarayıcı modüllerini (js/) yükleyebilmek için asgari genel nesneler
export function tarayiciTaklidi() {
  globalThis.location ??= { search: '' };
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.document ??= { documentElement: { lang: 'tr', dataset: {}, classList: { contains: () => false } }, querySelectorAll: () => [] };
}
