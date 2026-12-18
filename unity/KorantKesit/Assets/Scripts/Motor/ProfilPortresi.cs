using System;

namespace Korant.Motor
{
    public static class ProfilPortresi
    {
        public const int EnCok=8;
        public static bool Basarim(string sayfa)=>sayfa=="basarim" || sayfa=="basarimBonus" ||
            sayfa?.StartsWith("basarimlar:",StringComparison.Ordinal)==true;
        public static int Adet(string sayfa)=>sayfa=="monument" || sayfa=="gorevOzet" || Basarim(sayfa) || sayfa=="portre" || sayfa=="cerceve"?6:EnCok;
        public static bool IzTakasi(string sayfa)=>sayfa?.StartsWith("izTakas:",StringComparison.Ordinal)==true;
        public static bool Kartlar(string sayfa)=>sayfa=="monument" || sayfa=="gorevOzet" || Basarim(sayfa) || IzTakasi(sayfa) || Ansiklopedi.Kartlar(sayfa) || sayfa=="profil" || sayfa=="portre" || sayfa=="cerceve" || sayfa=="kariyer" || sayfa=="ekipman";
        public static (float x,float y,float w,float h) Kutu(int i,int adet)=>
            adet==EnCok?(.045f+(i%2)*.462f,.68f-(i/2)*.152f,.448f,.148f):
            (.045f+(i%2)*.462f,.62f-(i/2)*.195f,.448f,.18f);

        // Payeler yalnız anıtın kartlarını süsler. Oyuncuya yeni bir çerçeve tanımlamaz.
        public static (int simge,string kenar) Yemin(string hedef)=>hedef switch {
            "yeminBilgi" => (6,null),
            "anitSampiyon" => (10,"champ"),
            "anitLider" => (4,"clan"),
            "anitKrallar" => (3,"ruler"),
            "halkYarisi" => (2,null),
            _ => (0,"ty")
        };

        public static string Yaratik(string kimlik)
        {
            if(string.IsNullOrEmpty(kimlik) || kimlik.Length<3 || !kimlik.StartsWith("m:",StringComparison.Ordinal)) return null;
            for(int i=2;i<kimlik.Length;i++)
            {
                char c=kimlik[i];
                if(c!='_' && !(c>='a' && c<='z') && !(c>='0' && c<='9')) return null;
            }
            return kimlik.Substring(2);
        }

        // ui-core.js faceImg. Kendi seçimin diğer çerçevelerin önündedir.
        public static string Sec(string kaplama,string paye,string sezon,long sezonSon,int kademe,long uyelikSon,long simdi)
        {
            if(kaplama is "pd" or "pw" or "pm" or "cd" or "cw" or "cm" or "ty") return kaplama;
            if(paye is "champ" or "ruler" or "clan") return paye;
            if(sezonSon>simdi && sezon is "sz1" or "sz2" or "sz3" or "szb") return sezon;
            return uyelikSon<=simdi?null:kademe switch {1=>"pr1",2=>"pr2",3=>"pr3",_=>null};
        }

        // .avf renkleri. Aydınlık kenar, metal, gölge ve taş.
        public static (int isik,int metal,int golge,int tas) Renk(string kod)=>kod switch {
            "pr1"=>(0xf3bd88,0xb86f3a,0x6a3512,0xffe2bf),
            "pr2"=>(0xf7fafd,0xa9b5c3,0x586472,0xffffff),
            "pr3"=>(0xdcfbff,0x63cdea,0x1a7ba3,0xeaffff),
            "champ"=>(0xfff3b0,0xf4b72c,0xa05c06,0xff4a3a),
            "ruler"=>(0xefe0ff,0x8f5ad6,0x3c1470,0xffd76a),
            "clan"=>(0xd4f7cc,0x46b060,0x155c2a,0xffe07a),
            "sz1"=>(0xf4f7fb,0x9aa6b6,0x4a5664,0x7ad0ff),
            "sz2"=>(0xfff0b0,0xe0a828,0x8a5a08,0xffffff),
            "sz3"=>(0xffc8b8,0xd03a2c,0x6a1010,0xffe07a),
            "szb"=>(0xfff6c0,0xf0b020,0x7a1420,0xff3a2a),
            "pd"=>(0xe8f4ff,0x58a8e8,0x1a4a80,0xffffff),
            "pw"=>(0xfff0c0,0xe8a020,0x7a4408,0xfff6d0),
            "pm"=>(0xffd0e8,0xd04a9a,0x6a1048,0xffe8f4),
            "cd"=>(0xd8ffe4,0x40b868,0x14582c,0xf0fff4),
            "cw"=>(0xe8dcff,0x8a5ad6,0x38146e,0xf4eaff),
            "cm"=>(0xffe0c0,0xe0662a,0x6a2408,0xfff0e0),
            "ty"=>(0xf3ead8,0xc2471e,0x17264d,0xfff3d6),
            _=>default
        };
    }
}
