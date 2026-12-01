// Paketli yayın (docs/fable/PERFORMANS.md) — derleme betiği (paketle.mjs) ile bağımlılıksız testlerin (test/statik/paket_taze.mjs,
// dosya_siniri.mjs, referans.mjs) ORTAK parçaları. esbuild GEREKTİRMEZ: index.html üretimi ve kaynak karması burada saf JS'tir;
// böylece test, derleyici olmadan "paket kaynakla aynı mı" sorusunu yanıtlar.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';

export const ARAC_DIZIN = path.dirname(fileURLToPath(import.meta.url));
export const DURUM_YOLU = path.join(ARAC_DIZIN, 'durum.json');
export const sha = b => crypto.createHash('sha256').update(b).digest('hex');
export const kisa = b => sha(b).slice(0, 10);

/** Hesaplanan (dizgeden kurulan) dinamik import aileleri: bu dosyalar paketlenmez, adları sabit kalır (?v= eklenmez; çünkü
 *  çalışma zamanında hangi adın isteneceği koddan hesaplanır). Derleme, bulduğu her hesaplanan import()'un buradaki bir aileye
 *  uyduğunu denetler; uymayan yeni bir kalıp derlemeyi durdurur (listeyi güncelle). Yollar oyun-son köküne göredir. */
export const AILELER = [
  { ad: 'b2d yaratık paketleri', re: /^js\/b2d-[a-z0-9_-]+\.js$/, ifade: /`\.\/b2d-\$\{\w+\}(-y|-k-\$\{\w+\})?\.js`/ }, // 2. tur: halk paketlerinin parçaları (-y, -k-<kahraman>)
  { ad: 'görsel takımları', re: /^js\/gp-[a-z0-9_-]+\.js$/, ifade: /`\.\/gp-\$\{\w+\}\.js`/ },
  { ad: 'dil sözlükleri', re: /^js\/i18n\/[a-z]+-(ui|content)\.js$/, ifade: /`\.\/i18n\/\$\{\w+\}-(ui|content)\.js`/ },
  { ad: '3B model/paket dosyaları (models.json yolları)', re: /^models\//, ifade: /^'\.\.\/' \+ (u|GLB_PAKET)$/ },
];
export const aileMi = rel => AILELER.some(a => a.re.test(rel));

export const durumOku = () => (fs.existsSync(DURUM_YOLU) ? JSON.parse(fs.readFileSync(DURUM_YOLU, 'utf8')) : null);

/** Kaynak karması: paketin çıktısını belirleyen her dosyanın (yol + içerik) özeti. Liste durum.json'da (girdiler) durur;
 *  derleme betikleri de karmaya girer. Bir girdinin içeriği, kaynak.html ya da betik değişince karma değişir → paket bayat. */
export function kaynakKarmasi(KOK, girdiler) {
  const h = crypto.createHash('sha256');
  for (const f of [path.join(ARAC_DIZIN, 'paketle.mjs'), path.join(ARAC_DIZIN, 'ortak.mjs')]) h.update(path.basename(f)).update('\0').update(fs.readFileSync(f)).update('\0');
  for (const g of [...girdiler].sort()) { const p = path.join(KOK, g); h.update(g).update('\0').update(fs.existsSync(p) ? fs.readFileSync(p) : 'YOK').update('\0'); }
  return h.digest('hex');
}

// ---------------- kaynak.html → index.html ----------------
const CSS_LINK = /<link\s+rel="stylesheet"\s+href="([^"]+)"\s*>/g;
/** kaynak.html'deki stil bölgesi: ilk <link rel=stylesheet>'ten son <link rel=stylesheet>'e dek. İçindeki <style> blokları ve
 *  stil bağlantıları SIRAYLA paketlenir (basamaklama sırası aynı); bölgedeki başka etiketler (ör. görsel preload) korunur. */
export function stilBolgesi(html) {
  const L = [...html.matchAll(CSS_LINK)]; if (!L.length) throw new Error('kaynak.html: stil bağlantısı yok');
  const bas = L[0].index, son = L.at(-1).index + L.at(-1)[0].length, ic = html.slice(bas, son);
  const ogeler = [], diger = []; let i = 0;
  const re = /<style[^>]*>([\s\S]*?)<\/style>|<link\s+rel="stylesheet"\s+href="([^"]+)"\s*>|<link\b[^>]*>|<!--[\s\S]*?-->|\s+|<script\b/g;
  for (let m; (m = re.exec(ic));) {
    if (m.index !== i) throw new Error(`kaynak.html stil bölgesinde tanınmayan içerik: ${JSON.stringify(ic.slice(i, i + 80))}`);
    i = re.lastIndex;
    if (m[0].startsWith('<script')) throw new Error('kaynak.html stil bölgesinde <script> var (desteklenmez)');
    if (m[1] !== undefined) ogeler.push({ tur: 'satir', css: m[1] });
    else if (m[2] !== undefined) ogeler.push({ tur: 'dosya', href: m[2] });
    else if (m[0].startsWith('<link')) diger.push(m[0]);
  }
  if (i !== ic.length) throw new Error('kaynak.html stil bölgesi beklenmedik biçimde bitti');
  return { bas, son, ogeler, diger };
}
const MODUL = /<script type="module">\s*((?:import '[^']+';\s*)+)<\/script>/;
/** kaynak.html'deki giriş modül betiği: `<script type="module"> import './js/main.js'; import '…'; </script>` */
export function girisModulleri(html) {
  const m = MODUL.exec(html); if (!m) throw new Error('kaynak.html: giriş <script type="module"> bulunamadı');
  return { bas: m.index, son: m.index + m[0].length, yollar: [...m[1].matchAll(/import '([^']+)'/g)].map(x => x[1].replace(/^\.\//, '')) };
}
/** index.html (paketli yayın) = kaynak.html'in stil bölgesi tek pakete, giriş modülü 1. aşama paketine çevrilmiş hâli.
 *  p: { stil, giris, onYukle: [modulepreload yolları], paket: window.DD_PAKET, importmap } */
export function indexUret(kaynak, p) {
  const S = stilBolgesi(kaynak), G = girisModulleri(kaynak);
  if (!(S.son < G.bas)) throw new Error('kaynak.html: stil bölgesi giriş modülünden önce olmalı');
  const js = s => JSON.stringify(s).replace(/</g, '\\u003c');
  const ust = `<!-- OTOMATİK ÜRETİLDİ (tools/paket/paketle.mjs) — elle düzenleme; kaynak: kaynak.html. docs/fable/PERFORMANS.md -->\n`
    + S.diger.map(x => x + '\n').join('')
    + `<script>window.DD_PAKET = ${js(p.paket)};</script>\n<script type="importmap">${js(p.importmap)}</script>\n`
    + `<link rel="stylesheet" href="${p.stil}">\n` + p.onYukle.map(u => `<link rel="modulepreload" href="${u}">\n`).join('');
  const alt = `<script type="module" src="${p.giris}"></script>`;
  return kaynak.slice(0, S.bas) + ust.trimEnd() + kaynak.slice(S.son, G.bas) + alt + kaynak.slice(G.son);
}

/** Yayın kümesi: oyun-son altındaki dosyalar − _tasarim − yalnız geliştirmede kullanılan kaynaklar (durum.json kaynak_yalniz:
 *  paketlere girmiş modüller/stiller ve kaynak.html). Paket yoksa (durum.json yok) bütün dosyalar. */
export function kaynakYalniz() { const d = durumOku(); return new Set(d?.kaynak_yalniz || []); }
