// F-004: iki oyun-son kökünün (ör. git'teki önceki sürüm ve çalışma ağacı) EN çevirisini derlem üzerinde karşılaştırır.
// Kullanım: node test/dil/derlem_karsilastir.mjs <eski-kök> <yeni-kök> <derlem.txt> [--ayrinti]
//   eski kök: mkdir -p /tmp/eski/js/i18n && git show HEAD~1:oyun-son/js/i18n.js > /tmp/eski/js/i18n.js && (i18n/en-ui.js, en-content.js aynı)
// "kotu": yeni çıktıda, kaynakta geçen (çevrilmemiş) sözcük sayısı arttı · "iyi": azaldı · "esit": değişti ama sayı aynı.
// turkceKalan: özel adlar çıkarıldıktan sonra Türkçe harf kalan çıktı sayısı (kaba gösterge; derlem ekranın kendisi değildir).
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';
const [A, B, F] = process.argv.slice(2), AYR = process.argv.includes('--ayrinti');
const load = async R => { const I = await import(pathToFileURL(resolve(R, 'js/i18n.js')).href); await I.loadDict('en'); I.forceLang('en'); return I; };
const IA = await load(A), IB = await load(B);
const AD = /Akçe|Yakut|Başbuğ\p{L}*|Otağ|Elentha|Kragmir|Vahran|Demirdiş|Tepegöz|Türkçe|Dağ Salonları|Ak Kuleleri|Ak Kuleler|Yerkıran|Ovası|Kül Geçidi|Kızıl Bahar Meydanı|Sisli Çukur|Yalın|Onbaşı|Çavuş|Yüzbaşı|Şaman Yashka|Ugrath|Volgar|Edran|Marven|Yashka|Korant/gu;
const tw = (src, o) => { const w = new Set(src.match(/\p{L}{3,}/gu) || []); let n = 0; for (const x of new Set(o.match(/\p{L}{3,}/gu) || [])) if (w.has(x)) n++; return n; };
const trk = o => /[çğıöşüÇĞİÖŞÜ]/.test(o.replace(AD, ''));
const r = { toplam: 0, iyi: 0, kotu: 0, esit: 0, turkceKalanEski: 0, turkceKalanYeni: 0 };
for (const l of readFileSync(F, 'utf8').split('\n')) {
  if (!l) continue; r.toplam++;
  const a = IA.tr(l), b = IB.tr(l); if (trk(a)) r.turkceKalanEski++; if (trk(b)) r.turkceKalanYeni++;
  if (a === b) continue;
  const la = tw(l, a), lb = tw(l, b), k = lb < la ? 'iyi' : lb > la ? 'kotu' : 'esit'; r[k]++;
  if (AYR || k === 'kotu') console.log(k.toUpperCase() + ' ' + l + '\n  ESKI ' + a + '\n  YENI ' + b);
}
console.log(JSON.stringify(r));
