// Savaş arayüzü için adlar. Ortak savaş modüllerine ve kayıtlı kimliklere dokunmaz.
import { readFileSync, writeFileSync } from 'node:fs';
const kaynak = readFileSync(new URL('../../oyun-son/js/adlar-tr.js', import.meta.url), 'utf8');
const hedef = new URL('../KorantKesit/Assets/Scripts/Motor/BeceriAdlari.cs', import.meta.url);
const veri = kaynak.match(/^const SKILL_TR = (\{.*\});\s*$/m);
if (!veri) throw new Error('SKILL_TR bulunamadı');
const adlar = Object.entries(JSON.parse(veri[1]));
if (!adlar.length || adlar.some(([id, ad]) => !id || typeof ad !== 'string' || !ad.trim()))
  throw new Error('Beceri adı eksik');
const satirlar = adlar.map(([id, ad]) => '            ' + JSON.stringify(id) + ' => ' + JSON.stringify(ad) + ',');
const cs = [
  '// unity/tools/beceri_adlari.mjs ile oyun-son/js/adlar-tr.js kaynağından üretilir.',
  'namespace Korant.Motor',
  '{',
  '    internal static class BeceriAdlari',
  '    {',
  '        internal static string Turkce(string id, string ad) => id switch',
  '        {', ...satirlar,
  '            _ => ad',
  '        };',
  '    }',
  '}', ''
].join('\n');
if (process.argv.includes('--denetle')) {
  if (readFileSync(hedef, 'utf8') !== cs) throw new Error('Türkçe adlar güncel değil. node unity/tools/beceri_adlari.mjs çalıştırın.');
} else writeFileSync(hedef, cs);
console.log(adlar.length + ' Türkçe beceri adı');
