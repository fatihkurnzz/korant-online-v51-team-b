// Yalnız bu Node sürecinin dil katmanını yükle. Unity'nin ortak oyun modüllerine yazma.
import {readFileSync,writeFileSync} from 'node:fs';
import {allBases,starterBases,itemBase} from '../../oyun-son/shared/items.js';

const ids=[...allBases(),...starterBases()];
const ham=new Map(ids.map(id=>[id,itemBase(id).name]));
await import('../../oyun-son/js/adlar-tr.js');
const ceviri={};
for(const id of ids) {
  const ad=itemBase(id).name;
  if(!ad?.trim() || !/^[a-z0-9_:]+$/i.test(id)) throw Error('Eksik eşya adı veya hatalı anahtar '+id);
  if(ad!==ham.get(id)) ceviri[id]=ad;
}
if(ham.size!==ids.length || ceviri['w:staff:0']!=='Meşe Asa' || ceviri['s:asa']!=='Kahraman Asası')
  throw Error('Eşya kimlikleri veya Türkçe ad kaynağı değişti.');
const hedef=new URL('../KorantKesit/Assets/Scripts/Motor/DunyaMotoru.EsyaAdlari.cs',import.meta.url);
const veri=JSON.stringify(ceviri,null,2).replaceAll('"','""');
const cs=`// unity/tools/esya_adlari.mjs ile oyun-son/js/adlar-tr.js kullanılarak üretilir.
namespace Korant.Motor
{
    public sealed partial class DunyaMotoru
    {
        const string EsyaAdlariKaynagi = @"
const turkceEsyaAdlari=${veri};
";
    }
}
`;
if(process.argv.includes('--denetle')) {
  if(readFileSync(hedef,'utf8')!==cs) throw Error('Eşya adları güncel değil. node unity/tools/esya_adlari.mjs çalıştırın.');
} else writeFileSync(hedef,cs);
console.log(ids.length+' eşya, '+Object.keys(ceviri).length+' Türkçe çeviri');
