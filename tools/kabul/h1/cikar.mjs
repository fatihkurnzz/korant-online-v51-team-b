// H1 doğrulayıcısı için dondurulmuş ağaçtan SALT VERİ çıkarımı (hesap yapmaz):
//   node tools/kabul/h1/cikar.mjs <oyun-son>  →  {katki, birim, max_plus}
// Doğrulayıcı ödemeyi bu sabitlerle Python'da bağımsız yeniden hesaplar; eşya artısını Örs tavanıyla karşılaştırır.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const kok = resolve(process.argv[2]);
const al = ad => import(pathToFileURL(resolve(kok, 'shared', ad + '.js')));
const [K, I] = await Promise.all([al('katki'), al('items')]);
const tabanlar = [...new Set([...I.allBases(), ...Object.keys(I.SPECIAL)])].sort();
const max_plus = Object.fromEntries(tabanlar.map(b => [b, I.maxPlusOf({ b })]));
max_plus['*'] = I.MAX_PLUS; // listede olmayan taban için genel tavan (SPECIAL yalnız düşürür)
process.stdout.write(JSON.stringify({ katki: K.KATKI, birim: { milli: K.KOZ_MILLI_UNITS, tam: K.KOZ_WHOLE_UNITS }, max_plus }) + '\n');
