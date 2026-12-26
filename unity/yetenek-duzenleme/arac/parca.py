# parca.py: kural motorunun dökümünden (dok/yeni.json) Savas/Saf/SavasParcasi.cs üretir. Her silah ve kalkanın model dosyası bulunmak zorundadır.
import json,os
K='/tmp/claude-0/s/555753596084/scratchpad/'
y=json.load(open(K+'esya/dok/yeni.json'))
eski=dict(w_sword_2='egri_pala',u_kuldilimi='kul_dilimi',u_seraptigi='mirage_sword',w_spear_2='uzun_mizrak',w_lance_4='karanlik_tirpan',w_lance_0='lance',u_devcekic='dev_ors',w_mace2_7='iron_impact',w_mace2_7_1='ocak_yaran',w_dagger_5='egri_hancer',w_dagger_6='mirage_dagger',w_dagger_7='kiymik',u_capulcudisi='capulcu',u_karakanat='dark_vane',w_bow_6='boynuz_yay',u_kitinyayi='kabuk_yayi',w_staff_0='wood_staff',w_staff_7='elixir_staff',w_staff_7_1='oasis_staff',u_korasa='kor_asasi',u_kanasa='kanatli_asa',w_mace_2='dikenli_topuz',u_lobocekici='lobo_hammer',w_shield_6_1='sancak',u_kitinsiper='kabuk_siper',u_beylersiperi='beyler',u_ayazsiperi='ayaz_siperi')
sinif=['warrior','rogue','mage','priest']; yuva=['wr','wl','helm','chest','legs','gloves','boots','ear1','ear2','neck','ring1','ring2','belt']
j=lambda v:'null' if v is None else '"%s"'%v if isinstance(v,str) else str(v)
g={}; kul=set(); say={}
for b in sorted(y):
    x=y[b]['B']; d=None
    if x['kind'] in('weapon','shield'):
        a=b.replace(':','_')
        d=eski.get(a) or (a[2:] if a[0] in 'wu' else 'kahraman_'+a[2:])
        yer=[p for p in(K+'esya/glb/Silah/',K+'Korant105/Assets/StreamingAssets/modeller/Silah/') if os.path.exists(p+d+'.glb')]
        assert yer,(b,d); assert d not in kul,(b,d); kul.add(d)
    say[x['kind']]=say.get(x['kind'],0)+1
    k=', '.join([j(x['type']),j(x.get('model')),j(d),str(x['hands']),str(x['tier']),str(sum(1<<i for i,s in enumerate(sinif) if s in (x.get('cls') or sinif))),str(sum(1<<i for i,s in enumerate(yuva) if s in x['slots']))]).replace(', ',',')
    g.setdefault(k,[]).append(b)
print(say,len(kul))
m=lambda l:'\n'.join('                "%s" => %d,'%(s,1<<i) for i,s in enumerate(l))
o='''// Kural motorundaki eşya kataloğundan üretilir; elle değiştirilmez.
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
%s
                _ => 0
            };
            int y=yuva switch
            {
%s
                _ => 0
            };
            return (siniflar&s)!=0 && (yuvalar&y)!=0;
        }

        public static SavasParcasi Bul(string taban)
        {
            switch(taban)
            {
%s
                default: return BenzerTaki.Parca(taban);
            }
        }
    }
}
'''%(m(sinif),m(yuva),'\n'.join('\n'.join('                case "%s":'%i for i in l)+'\n                    return new SavasParcasi(%s);'%k for k,l in g.items()))
h=K+'esya/unity/Assets/Scripts/Savas/Saf/'; os.makedirs(h,exist_ok=True); open(h+'SavasParcasi.cs','w',encoding='utf-8').write(o)
