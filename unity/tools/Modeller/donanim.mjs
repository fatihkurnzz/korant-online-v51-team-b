// Savaş model bağları için kaynak kimlik, sınıf, yuva, gövde ve tutuş verisi.
// Eşyanın kuşanılabilirliğine oyun motoru karar verir.
import {allBases,starterBases,itemBase,equipSlots} from '../../../oyun-son/shared/items.js';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {strict as assert} from 'node:assert';

const kok=new URL('../../KorantKesit/Assets/',import.meta.url);
const adlar=[...allBases(),...starterBases()].sort();
const siniflar=['warrior','rogue','mage','priest'];
const yuvalar=['wr','wl','helm','chest','legs','gloves','boots','ear1','ear2','neck','ring1','ring2','belt'];
const kod=(d,l)=>l.reduce((n,k,i)=>n+(d.includes(k)?1<<i:0),0);
const gruplar=new Map(),say=new Map(),adresler=new Set();
let adet=0;
assert.equal(new Set(adlar).size,702);
for(const ad of adlar){
    assert.match(ad,/^[a-z0-9_:]+$/i);
    const x=itemBase(ad);
    const tur=x.type;
    const glb=x.glb??(tur==='lance'?'lance':null);
    if(glb){
        assert.match(glb,/^[a-z_]+$/);
        assert(existsSync(new URL('StreamingAssets/modeller/Silah/'+glb+'.glb',kok)),glb);
        adresler.add(glb);
    }
    for(const c of siniflar){
        const izin=!x.cls||x.cls.includes(c);
        assert.deepEqual(equipSlots({b:ad},c,x.req),izin?x.slots:[]);
        assert.deepEqual(equipSlots({b:ad},c,x.req-1),[]);
        if(izin&&x.kind!=='jewel')adet+=2*2*x.slots.length;
    }
    assert(x.slots.every(s=>yuvalar.includes(s)) && (!x.cls||x.cls.every(c=>siniflar.includes(c))));
    say.set(x.kind,(say.get(x.kind)||0)+1);
    const k=[tur,x.model??null,glb,x.hands,x.tier,kod(x.cls??siniflar,siniflar),kod(x.slots,yuvalar)].map(v=>JSON.stringify(v)).join(',');
    if(!gruplar.has(k))gruplar.set(k,[]);
    gruplar.get(k).push(ad);
}
assert.equal(adet,2428);
assert.equal(adresler.size,14);
assert.equal(say.get('shield'),18);
assert.equal(say.get('weapon'),195);
assert.equal(say.get('armor'),280);
assert.equal(say.get('jewel'),209);
function maske(d){
    return d.map((k,i)=>'                "' + k + '" => ' + (1<<i) + ',').join('\n');
}
const veri=`// unity/tools/Modeller/donanim.mjs ile ortak oyun verilerinden üretilir.
namespace Korant.Savas
{
    public readonly struct SavasParcasi
    {
        public readonly string Tur, Model, Dosya;
        public readonly int El, Kademe;
        readonly int siniflar, yuvalar;
        SavasParcasi(string tur,string model,string dosya,int el,int kademe,int sinif,int yuva)
        {
            Tur=tur; Model=model; Dosya=dosya; El=el; Kademe=kademe; siniflar=sinif; yuvalar=yuva;
        }

        public bool Eslesir(string sinif,string yuva)
        {
            int s=sinif switch
            {
${maske(siniflar)}
                _ => 0
            };
            int y=yuva switch
            {
${maske(yuvalar)}
                _ => 0
            };
            return (siniflar&s)!=0 && (yuvalar&y)!=0;
        }

        public static SavasParcasi Bul(string taban)
        {
            switch(taban)
            {
${[...gruplar].map(([k,ids])=>ids.map(id=>'                case "'+id+'":').join('\n')+'\n                    return new SavasParcasi('+k+');').join('\n')}
                default: return default;
            }
        }
    }
}
`;
const hedef=new URL('Scripts/Savas/Saf/SavasParcasi.cs',kok);
if(process.argv.includes('--denetle'))assert(readFileSync(hedef,'utf8')===veri,'Savaş parça kataloğu eski');
else writeFileSync(hedef,veri);
console.log(adlar.length,'taban',adet,'görünür yuva bağı',adresler.size,'hazır model');
