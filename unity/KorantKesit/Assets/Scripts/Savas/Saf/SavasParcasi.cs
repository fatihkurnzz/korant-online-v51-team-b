// unity/tools/Modeller/donanim.mjs ile ortak oyun verilerinden üretilir.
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
                "warrior" => 1,
                "rogue" => 2,
                "mage" => 4,
                "priest" => 8,
                _ => 0
            };
            int y=yuva switch
            {
                "wr" => 1,
                "wl" => 2,
                "helm" => 4,
                "chest" => 8,
                "legs" => 16,
                "gloves" => 32,
                "boots" => 64,
                "ear1" => 128,
                "ear2" => 256,
                "neck" => 512,
                "ring1" => 1024,
                "ring2" => 2048,
                "belt" => 4096,
                _ => 0
            };
            return (siniflar&s)!=0 && (yuvalar&y)!=0;
        }

        public static SavasParcasi Bul(string taban)
        {
            switch(taban)
            {
                case "a:mage:0:boots":
                    return new SavasParcasi("boots",null,null,0,0,4,64);
                case "a:mage:0:chest":
                    return new SavasParcasi("chest",null,null,0,0,4,8);
                case "a:mage:0:gloves":
                    return new SavasParcasi("gloves",null,null,0,0,4,32);
                case "a:mage:0:helm":
                    return new SavasParcasi("helm",null,null,0,0,4,4);
                case "a:mage:0:legs":
                    return new SavasParcasi("legs",null,null,0,0,4,16);
                case "a:mage:1:boots":
                case "a:mage:1:boots:1":
                    return new SavasParcasi("boots",null,null,0,1,4,64);
                case "a:mage:1:chest":
                case "a:mage:1:chest:1":
                    return new SavasParcasi("chest",null,null,0,1,4,8);
                case "a:mage:1:gloves":
                case "a:mage:1:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,1,4,32);
                case "a:mage:1:helm":
                case "a:mage:1:helm:1":
                    return new SavasParcasi("helm",null,null,0,1,4,4);
                case "a:mage:1:legs":
                case "a:mage:1:legs:1":
                    return new SavasParcasi("legs",null,null,0,1,4,16);
                case "a:mage:2:boots":
                case "a:mage:2:boots:1":
                case "u:wool_hp_boots":
                case "u:wool_mp_boots":
                    return new SavasParcasi("boots",null,null,0,2,4,64);
                case "a:mage:2:chest":
                case "a:mage:2:chest:1":
                case "u:wool_hp_chest":
                case "u:wool_mp_chest":
                    return new SavasParcasi("chest",null,null,0,2,4,8);
                case "a:mage:2:gloves":
                case "a:mage:2:gloves:1":
                case "u:wool_hp_gloves":
                case "u:wool_mp_gloves":
                    return new SavasParcasi("gloves",null,null,0,2,4,32);
                case "a:mage:2:helm":
                case "a:mage:2:helm:1":
                case "u:wool_hp_helm":
                case "u:wool_mp_helm":
                    return new SavasParcasi("helm",null,null,0,2,4,4);
                case "a:mage:2:legs":
                case "a:mage:2:legs:1":
                case "u:wool_hp_legs":
                case "u:wool_mp_legs":
                    return new SavasParcasi("legs",null,null,0,2,4,16);
                case "a:mage:3:boots":
                case "a:mage:3:boots:1":
                case "u:linen_hp_boots":
                case "u:linen_mp_boots":
                    return new SavasParcasi("boots",null,null,0,3,4,64);
                case "a:mage:3:chest":
                case "a:mage:3:chest:1":
                case "u:linen_hp_chest":
                case "u:linen_mp_chest":
                    return new SavasParcasi("chest",null,null,0,3,4,8);
                case "a:mage:3:gloves":
                case "a:mage:3:gloves:1":
                case "u:linen_hp_gloves":
                case "u:linen_mp_gloves":
                    return new SavasParcasi("gloves",null,null,0,3,4,32);
                case "a:mage:3:helm":
                case "a:mage:3:helm:1":
                case "u:linen_hp_helm":
                case "u:linen_mp_helm":
                    return new SavasParcasi("helm",null,null,0,3,4,4);
                case "a:mage:3:legs":
                case "a:mage:3:legs:1":
                case "u:linen_hp_legs":
                case "u:linen_mp_legs":
                    return new SavasParcasi("legs",null,null,0,3,4,16);
                case "a:mage:4:boots":
                case "a:mage:4:boots:1":
                    return new SavasParcasi("boots",null,null,0,4,4,64);
                case "a:mage:4:chest":
                case "a:mage:4:chest:1":
                    return new SavasParcasi("chest",null,null,0,4,4,8);
                case "a:mage:4:gloves":
                case "a:mage:4:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,4,4,32);
                case "a:mage:4:helm":
                case "a:mage:4:helm:1":
                    return new SavasParcasi("helm",null,null,0,4,4,4);
                case "a:mage:4:legs":
                case "a:mage:4:legs:1":
                    return new SavasParcasi("legs",null,null,0,4,4,16);
                case "a:mage:5:boots":
                    return new SavasParcasi("boots",null,null,0,5,4,64);
                case "a:mage:5:chest":
                    return new SavasParcasi("chest",null,null,0,5,4,8);
                case "a:mage:5:gloves":
                    return new SavasParcasi("gloves",null,null,0,5,4,32);
                case "a:mage:5:helm":
                    return new SavasParcasi("helm",null,null,0,5,4,4);
                case "a:mage:5:legs":
                    return new SavasParcasi("legs",null,null,0,5,4,16);
                case "a:mage:6:boots":
                case "u:crystal_m_boots":
                    return new SavasParcasi("boots",null,null,0,6,4,64);
                case "a:mage:6:chest":
                case "u:crystal_m_chest":
                    return new SavasParcasi("chest",null,null,0,6,4,8);
                case "a:mage:6:gloves":
                case "u:crystal_m_gloves":
                    return new SavasParcasi("gloves",null,null,0,6,4,32);
                case "a:mage:6:helm":
                case "u:crystal_m_helm":
                    return new SavasParcasi("helm",null,null,0,6,4,4);
                case "a:mage:6:legs":
                case "u:crystal_m_legs":
                    return new SavasParcasi("legs",null,null,0,6,4,16);
                case "a:mage:7:boots":
                case "u:crimson_m_boots":
                    return new SavasParcasi("boots",null,null,0,7,4,64);
                case "a:mage:7:chest":
                case "u:crimson_m_chest":
                    return new SavasParcasi("chest",null,null,0,7,4,8);
                case "a:mage:7:gloves":
                case "u:crimson_m_gloves":
                    return new SavasParcasi("gloves",null,null,0,7,4,32);
                case "a:mage:7:helm":
                case "u:crimson_m_helm":
                    return new SavasParcasi("helm",null,null,0,7,4,4);
                case "a:mage:7:legs":
                case "u:crimson_m_legs":
                    return new SavasParcasi("legs",null,null,0,7,4,16);
                case "a:priest:0:boots":
                    return new SavasParcasi("boots",null,null,0,0,8,64);
                case "a:priest:0:chest":
                    return new SavasParcasi("chest",null,null,0,0,8,8);
                case "a:priest:0:gloves":
                    return new SavasParcasi("gloves",null,null,0,0,8,32);
                case "a:priest:0:helm":
                    return new SavasParcasi("helm",null,null,0,0,8,4);
                case "a:priest:0:legs":
                    return new SavasParcasi("legs",null,null,0,0,8,16);
                case "a:priest:1:boots":
                case "a:priest:1:boots:1":
                    return new SavasParcasi("boots",null,null,0,1,8,64);
                case "a:priest:1:chest":
                case "a:priest:1:chest:1":
                    return new SavasParcasi("chest",null,null,0,1,8,8);
                case "a:priest:1:gloves":
                case "a:priest:1:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,1,8,32);
                case "a:priest:1:helm":
                case "a:priest:1:helm:1":
                    return new SavasParcasi("helm",null,null,0,1,8,4);
                case "a:priest:1:legs":
                case "a:priest:1:legs:1":
                    return new SavasParcasi("legs",null,null,0,1,8,16);
                case "a:priest:2:boots":
                case "a:priest:2:boots:1":
                    return new SavasParcasi("boots",null,null,0,2,8,64);
                case "a:priest:2:chest":
                case "a:priest:2:chest:1":
                    return new SavasParcasi("chest",null,null,0,2,8,8);
                case "a:priest:2:gloves":
                case "a:priest:2:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,2,8,32);
                case "a:priest:2:helm":
                case "a:priest:2:helm:1":
                    return new SavasParcasi("helm",null,null,0,2,8,4);
                case "a:priest:2:legs":
                case "a:priest:2:legs:1":
                    return new SavasParcasi("legs",null,null,0,2,8,16);
                case "a:priest:3:boots":
                case "a:priest:3:boots:1":
                    return new SavasParcasi("boots",null,null,0,3,8,64);
                case "a:priest:3:chest":
                case "a:priest:3:chest:1":
                    return new SavasParcasi("chest",null,null,0,3,8,8);
                case "a:priest:3:gloves":
                case "a:priest:3:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,3,8,32);
                case "a:priest:3:helm":
                case "a:priest:3:helm:1":
                    return new SavasParcasi("helm",null,null,0,3,8,4);
                case "a:priest:3:legs":
                case "a:priest:3:legs:1":
                    return new SavasParcasi("legs",null,null,0,3,8,16);
                case "a:priest:4:boots":
                case "a:priest:4:boots:1":
                    return new SavasParcasi("boots",null,null,0,4,8,64);
                case "a:priest:4:chest":
                case "a:priest:4:chest:1":
                    return new SavasParcasi("chest",null,null,0,4,8,8);
                case "a:priest:4:gloves":
                case "a:priest:4:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,4,8,32);
                case "a:priest:4:helm":
                case "a:priest:4:helm:1":
                    return new SavasParcasi("helm",null,null,0,4,8,4);
                case "a:priest:4:legs":
                case "a:priest:4:legs:1":
                    return new SavasParcasi("legs",null,null,0,4,8,16);
                case "a:priest:5:boots":
                    return new SavasParcasi("boots",null,null,0,5,8,64);
                case "a:priest:5:chest":
                    return new SavasParcasi("chest",null,null,0,5,8,8);
                case "a:priest:5:gloves":
                    return new SavasParcasi("gloves",null,null,0,5,8,32);
                case "a:priest:5:helm":
                    return new SavasParcasi("helm",null,null,0,5,8,4);
                case "a:priest:5:legs":
                    return new SavasParcasi("legs",null,null,0,5,8,16);
                case "a:priest:6:boots":
                case "u:fplate_p_boots":
                    return new SavasParcasi("boots",null,null,0,6,8,64);
                case "a:priest:6:chest":
                case "u:fplate_p_chest":
                    return new SavasParcasi("chest",null,null,0,6,8,8);
                case "a:priest:6:gloves":
                case "u:fplate_p_gloves":
                    return new SavasParcasi("gloves",null,null,0,6,8,32);
                case "a:priest:6:helm":
                case "u:fplate_p_helm":
                    return new SavasParcasi("helm",null,null,0,6,8,4);
                case "a:priest:6:legs":
                case "u:fplate_p_legs":
                    return new SavasParcasi("legs",null,null,0,6,8,16);
                case "a:priest:7:boots":
                case "u:chitin_p_boots":
                    return new SavasParcasi("boots",null,null,0,7,8,64);
                case "a:priest:7:chest":
                case "u:chitin_p_chest":
                    return new SavasParcasi("chest",null,null,0,7,8,8);
                case "a:priest:7:gloves":
                case "u:chitin_p_gloves":
                    return new SavasParcasi("gloves",null,null,0,7,8,32);
                case "a:priest:7:helm":
                case "u:chitin_p_helm":
                    return new SavasParcasi("helm",null,null,0,7,8,4);
                case "a:priest:7:legs":
                case "u:chitin_p_legs":
                    return new SavasParcasi("legs",null,null,0,7,8,16);
                case "a:rogue:0:boots":
                    return new SavasParcasi("boots",null,null,0,0,2,64);
                case "a:rogue:0:chest":
                    return new SavasParcasi("chest",null,null,0,0,2,8);
                case "a:rogue:0:gloves":
                    return new SavasParcasi("gloves",null,null,0,0,2,32);
                case "a:rogue:0:helm":
                    return new SavasParcasi("helm",null,null,0,0,2,4);
                case "a:rogue:0:legs":
                    return new SavasParcasi("legs",null,null,0,0,2,16);
                case "a:rogue:1:boots":
                    return new SavasParcasi("boots",null,null,0,1,2,64);
                case "a:rogue:1:chest":
                    return new SavasParcasi("chest",null,null,0,1,2,8);
                case "a:rogue:1:gloves":
                    return new SavasParcasi("gloves",null,null,0,1,2,32);
                case "a:rogue:1:helm":
                    return new SavasParcasi("helm",null,null,0,1,2,4);
                case "a:rogue:1:legs":
                    return new SavasParcasi("legs",null,null,0,1,2,16);
                case "a:rogue:2:boots":
                    return new SavasParcasi("boots",null,null,0,2,2,64);
                case "a:rogue:2:chest":
                    return new SavasParcasi("chest",null,null,0,2,2,8);
                case "a:rogue:2:gloves":
                    return new SavasParcasi("gloves",null,null,0,2,2,32);
                case "a:rogue:2:helm":
                    return new SavasParcasi("helm",null,null,0,2,2,4);
                case "a:rogue:2:legs":
                    return new SavasParcasi("legs",null,null,0,2,2,16);
                case "a:rogue:3:boots":
                case "a:rogue:3:boots:1":
                    return new SavasParcasi("boots",null,null,0,3,2,64);
                case "a:rogue:3:chest":
                case "a:rogue:3:chest:1":
                    return new SavasParcasi("chest",null,null,0,3,2,8);
                case "a:rogue:3:gloves":
                case "a:rogue:3:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,3,2,32);
                case "a:rogue:3:helm":
                case "a:rogue:3:helm:1":
                    return new SavasParcasi("helm",null,null,0,3,2,4);
                case "a:rogue:3:legs":
                case "a:rogue:3:legs:1":
                    return new SavasParcasi("legs",null,null,0,3,2,16);
                case "a:rogue:4:boots":
                    return new SavasParcasi("boots",null,null,0,4,2,64);
                case "a:rogue:4:chest":
                    return new SavasParcasi("chest",null,null,0,4,2,8);
                case "a:rogue:4:gloves":
                    return new SavasParcasi("gloves",null,null,0,4,2,32);
                case "a:rogue:4:helm":
                    return new SavasParcasi("helm",null,null,0,4,2,4);
                case "a:rogue:4:legs":
                    return new SavasParcasi("legs",null,null,0,4,2,16);
                case "a:rogue:5:boots":
                    return new SavasParcasi("boots",null,null,0,5,2,64);
                case "a:rogue:5:chest":
                    return new SavasParcasi("chest",null,null,0,5,2,8);
                case "a:rogue:5:gloves":
                    return new SavasParcasi("gloves",null,null,0,5,2,32);
                case "a:rogue:5:helm":
                    return new SavasParcasi("helm",null,null,0,5,2,4);
                case "a:rogue:5:legs":
                    return new SavasParcasi("legs",null,null,0,5,2,16);
                case "a:rogue:6:boots":
                case "u:fplate_r_boots":
                    return new SavasParcasi("boots",null,null,0,6,2,64);
                case "a:rogue:6:chest":
                case "u:fplate_r_chest":
                    return new SavasParcasi("chest",null,null,0,6,2,8);
                case "a:rogue:6:gloves":
                case "u:fplate_r_gloves":
                    return new SavasParcasi("gloves",null,null,0,6,2,32);
                case "a:rogue:6:helm":
                case "u:fplate_r_helm":
                    return new SavasParcasi("helm",null,null,0,6,2,4);
                case "a:rogue:6:legs":
                case "u:fplate_r_legs":
                    return new SavasParcasi("legs",null,null,0,6,2,16);
                case "a:rogue:7:boots":
                case "u:chitin_r_boots":
                    return new SavasParcasi("boots",null,null,0,7,2,64);
                case "a:rogue:7:chest":
                case "u:chitin_r_chest":
                    return new SavasParcasi("chest",null,null,0,7,2,8);
                case "a:rogue:7:gloves":
                case "u:chitin_r_gloves":
                    return new SavasParcasi("gloves",null,null,0,7,2,32);
                case "a:rogue:7:helm":
                case "u:chitin_r_helm":
                    return new SavasParcasi("helm",null,null,0,7,2,4);
                case "a:rogue:7:legs":
                case "u:chitin_r_legs":
                    return new SavasParcasi("legs",null,null,0,7,2,16);
                case "a:warrior:0:boots":
                    return new SavasParcasi("boots",null,null,0,0,1,64);
                case "a:warrior:0:chest":
                    return new SavasParcasi("chest",null,null,0,0,1,8);
                case "a:warrior:0:gloves":
                    return new SavasParcasi("gloves",null,null,0,0,1,32);
                case "a:warrior:0:helm":
                    return new SavasParcasi("helm",null,null,0,0,1,4);
                case "a:warrior:0:legs":
                    return new SavasParcasi("legs",null,null,0,0,1,16);
                case "a:warrior:1:boots":
                    return new SavasParcasi("boots",null,null,0,1,1,64);
                case "a:warrior:1:chest":
                    return new SavasParcasi("chest",null,null,0,1,1,8);
                case "a:warrior:1:gloves":
                    return new SavasParcasi("gloves",null,null,0,1,1,32);
                case "a:warrior:1:helm":
                    return new SavasParcasi("helm",null,null,0,1,1,4);
                case "a:warrior:1:legs":
                    return new SavasParcasi("legs",null,null,0,1,1,16);
                case "a:warrior:2:boots":
                case "a:warrior:2:boots:1":
                    return new SavasParcasi("boots",null,null,0,2,1,64);
                case "a:warrior:2:chest":
                case "a:warrior:2:chest:1":
                    return new SavasParcasi("chest",null,null,0,2,1,8);
                case "a:warrior:2:gloves":
                case "a:warrior:2:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,2,1,32);
                case "a:warrior:2:helm":
                case "a:warrior:2:helm:1":
                    return new SavasParcasi("helm",null,null,0,2,1,4);
                case "a:warrior:2:legs":
                case "a:warrior:2:legs:1":
                    return new SavasParcasi("legs",null,null,0,2,1,16);
                case "a:warrior:3:boots":
                case "a:warrior:3:boots:1":
                    return new SavasParcasi("boots",null,null,0,3,1,64);
                case "a:warrior:3:chest":
                case "a:warrior:3:chest:1":
                    return new SavasParcasi("chest",null,null,0,3,1,8);
                case "a:warrior:3:gloves":
                case "a:warrior:3:gloves:1":
                    return new SavasParcasi("gloves",null,null,0,3,1,32);
                case "a:warrior:3:helm":
                case "a:warrior:3:helm:1":
                    return new SavasParcasi("helm",null,null,0,3,1,4);
                case "a:warrior:3:legs":
                case "a:warrior:3:legs:1":
                    return new SavasParcasi("legs",null,null,0,3,1,16);
                case "a:warrior:4:boots":
                    return new SavasParcasi("boots",null,null,0,4,1,64);
                case "a:warrior:4:chest":
                    return new SavasParcasi("chest",null,null,0,4,1,8);
                case "a:warrior:4:gloves":
                    return new SavasParcasi("gloves",null,null,0,4,1,32);
                case "a:warrior:4:helm":
                    return new SavasParcasi("helm",null,null,0,4,1,4);
                case "a:warrior:4:legs":
                    return new SavasParcasi("legs",null,null,0,4,1,16);
                case "a:warrior:5:boots":
                    return new SavasParcasi("boots",null,null,0,5,1,64);
                case "a:warrior:5:chest":
                    return new SavasParcasi("chest",null,null,0,5,1,8);
                case "a:warrior:5:gloves":
                    return new SavasParcasi("gloves",null,null,0,5,1,32);
                case "a:warrior:5:helm":
                    return new SavasParcasi("helm",null,null,0,5,1,4);
                case "a:warrior:5:legs":
                    return new SavasParcasi("legs",null,null,0,5,1,16);
                case "a:warrior:6:boots":
                case "u:fplate_w_boots":
                    return new SavasParcasi("boots",null,null,0,6,1,64);
                case "a:warrior:6:chest":
                case "u:fplate_w_chest":
                    return new SavasParcasi("chest",null,null,0,6,1,8);
                case "a:warrior:6:gloves":
                case "u:fplate_w_gloves":
                    return new SavasParcasi("gloves",null,null,0,6,1,32);
                case "a:warrior:6:helm":
                case "u:fplate_w_helm":
                    return new SavasParcasi("helm",null,null,0,6,1,4);
                case "a:warrior:6:legs":
                case "u:fplate_w_legs":
                    return new SavasParcasi("legs",null,null,0,6,1,16);
                case "a:warrior:7:boots":
                case "a:warrior:7:boots:1":
                case "u:chitin_w_boots":
                    return new SavasParcasi("boots",null,null,0,7,1,64);
                case "a:warrior:7:chest":
                case "a:warrior:7:chest:1":
                case "u:chitin_w_chest":
                    return new SavasParcasi("chest",null,null,0,7,1,8);
                case "a:warrior:7:gloves":
                case "a:warrior:7:gloves:1":
                case "u:chitin_w_gloves":
                    return new SavasParcasi("gloves",null,null,0,7,1,32);
                case "a:warrior:7:helm":
                case "a:warrior:7:helm:1":
                case "u:chitin_w_helm":
                    return new SavasParcasi("helm",null,null,0,7,1,4);
                case "a:warrior:7:legs":
                case "a:warrior:7:legs:1":
                case "u:chitin_w_legs":
                    return new SavasParcasi("legs",null,null,0,7,1,16);
                case "j:alaz_ear:0":
                    return new SavasParcasi("alaz_ear",null,null,0,0,4,384);
                case "j:alaz_ear:1":
                    return new SavasParcasi("alaz_ear",null,null,0,1,4,384);
                case "j:alaz_ear:2":
                    return new SavasParcasi("alaz_ear",null,null,0,2,4,384);
                case "j:alaz_ear:3":
                    return new SavasParcasi("alaz_ear",null,null,0,3,4,384);
                case "j:alaz_ear:4":
                    return new SavasParcasi("alaz_ear",null,null,0,4,4,384);
                case "j:alaz_ear:5":
                    return new SavasParcasi("alaz_ear",null,null,0,5,4,384);
                case "j:alaz_ear:6":
                    return new SavasParcasi("alaz_ear",null,null,0,6,4,384);
                case "j:alaz_ear:7":
                    return new SavasParcasi("alaz_ear",null,null,0,7,4,384);
                case "j:alaz_neck:0":
                    return new SavasParcasi("alaz_neck",null,null,0,0,4,512);
                case "j:alaz_neck:1":
                    return new SavasParcasi("alaz_neck",null,null,0,1,4,512);
                case "j:alaz_neck:2":
                    return new SavasParcasi("alaz_neck",null,null,0,2,4,512);
                case "j:alaz_neck:3":
                    return new SavasParcasi("alaz_neck",null,null,0,3,4,512);
                case "j:alaz_neck:4":
                    return new SavasParcasi("alaz_neck",null,null,0,4,4,512);
                case "j:alaz_neck:5":
                    return new SavasParcasi("alaz_neck",null,null,0,5,4,512);
                case "j:alaz_neck:6":
                    return new SavasParcasi("alaz_neck",null,null,0,6,4,512);
                case "j:alaz_neck:7":
                    return new SavasParcasi("alaz_neck",null,null,0,7,4,512);
                case "j:alaz_ring:0":
                    return new SavasParcasi("alaz_ring",null,null,0,0,4,3072);
                case "j:alaz_ring:1":
                    return new SavasParcasi("alaz_ring",null,null,0,1,4,3072);
                case "j:alaz_ring:2":
                    return new SavasParcasi("alaz_ring",null,null,0,2,4,3072);
                case "j:alaz_ring:3":
                    return new SavasParcasi("alaz_ring",null,null,0,3,4,3072);
                case "j:alaz_ring:4":
                    return new SavasParcasi("alaz_ring",null,null,0,4,4,3072);
                case "j:alaz_ring:5":
                    return new SavasParcasi("alaz_ring",null,null,0,5,4,3072);
                case "j:alaz_ring:6":
                    return new SavasParcasi("alaz_ring",null,null,0,6,4,3072);
                case "j:alaz_ring:7":
                    return new SavasParcasi("alaz_ring",null,null,0,7,4,3072);
                case "j:belt:0":
                    return new SavasParcasi("belt",null,null,0,0,15,4096);
                case "j:belt:1":
                    return new SavasParcasi("belt",null,null,0,1,15,4096);
                case "j:belt:2":
                    return new SavasParcasi("belt",null,null,0,2,15,4096);
                case "j:belt:2:1":
                case "j:belt:5":
                case "j:belt:5:1":
                case "u:beykemeri":
                case "u:glassbelt":
                case "u:hankusagi":
                case "u:ironbelt":
                case "u:judbelt":
                case "u:sos":
                    return new SavasParcasi("belt",null,null,0,5,15,4096);
                case "j:belt:3":
                case "j:belt:3:1":
                case "u:curufkusagi":
                    return new SavasParcasi("belt",null,null,0,3,15,4096);
                case "j:belt:4":
                    return new SavasParcasi("belt",null,null,0,4,15,4096);
                case "j:belt:6":
                case "j:belt:6:1":
                case "u:devkusagi":
                case "u:elfbelt":
                case "u:lbol":
                    return new SavasParcasi("belt",null,null,0,6,15,4096);
                case "j:belt:7":
                    return new SavasParcasi("belt",null,null,0,7,15,4096);
                case "j:ear:0":
                case "j:ear:1":
                case "j:ear:3:1":
                case "j:ear:5:1":
                case "u:agate":
                case "u:clericear":
                case "u:eme":
                case "u:goldear":
                case "u:mageear":
                case "u:rogear":
                case "u:warear":
                    return new SavasParcasi("ear",null,null,0,5,15,384);
                case "j:ear:1:1":
                case "j:ear:1:2":
                    return new SavasParcasi("ear",null,null,0,1,15,384);
                case "j:ear:2":
                case "j:ear:2:1":
                case "j:ear:2:2":
                    return new SavasParcasi("ear",null,null,0,2,15,384);
                case "j:ear:3":
                    return new SavasParcasi("ear",null,null,0,3,15,384);
                case "j:ear:4":
                case "j:ear:4:1":
                    return new SavasParcasi("ear",null,null,0,4,15,384);
                case "j:ear:5":
                case "j:ear:6":
                case "j:ear:6:1":
                case "j:ear:7":
                case "u:coc":
                case "u:kartalkupesi":
                case "u:lillime":
                case "u:lkp":
                case "u:mezarkupesi":
                case "u:sirtlankupesi":
                    return new SavasParcasi("ear",null,null,0,6,15,384);
                case "j:ear:7:1":
                    return new SavasParcasi("ear",null,null,0,7,15,384);
                case "j:firtina_ear:0":
                    return new SavasParcasi("firtina_ear",null,null,0,0,4,384);
                case "j:firtina_ear:1":
                    return new SavasParcasi("firtina_ear",null,null,0,1,4,384);
                case "j:firtina_ear:2":
                    return new SavasParcasi("firtina_ear",null,null,0,2,4,384);
                case "j:firtina_ear:3":
                    return new SavasParcasi("firtina_ear",null,null,0,3,4,384);
                case "j:firtina_ear:4":
                    return new SavasParcasi("firtina_ear",null,null,0,4,4,384);
                case "j:firtina_ear:5":
                    return new SavasParcasi("firtina_ear",null,null,0,5,4,384);
                case "j:firtina_ear:6":
                    return new SavasParcasi("firtina_ear",null,null,0,6,4,384);
                case "j:firtina_ear:7":
                    return new SavasParcasi("firtina_ear",null,null,0,7,4,384);
                case "j:firtina_neck:0":
                    return new SavasParcasi("firtina_neck",null,null,0,0,4,512);
                case "j:firtina_neck:1":
                    return new SavasParcasi("firtina_neck",null,null,0,1,4,512);
                case "j:firtina_neck:2":
                    return new SavasParcasi("firtina_neck",null,null,0,2,4,512);
                case "j:firtina_neck:3":
                    return new SavasParcasi("firtina_neck",null,null,0,3,4,512);
                case "j:firtina_neck:4":
                    return new SavasParcasi("firtina_neck",null,null,0,4,4,512);
                case "j:firtina_neck:5":
                    return new SavasParcasi("firtina_neck",null,null,0,5,4,512);
                case "j:firtina_neck:6":
                    return new SavasParcasi("firtina_neck",null,null,0,6,4,512);
                case "j:firtina_neck:7":
                    return new SavasParcasi("firtina_neck",null,null,0,7,4,512);
                case "j:firtina_ring:0":
                    return new SavasParcasi("firtina_ring",null,null,0,0,4,3072);
                case "j:firtina_ring:1":
                    return new SavasParcasi("firtina_ring",null,null,0,1,4,3072);
                case "j:firtina_ring:2":
                    return new SavasParcasi("firtina_ring",null,null,0,2,4,3072);
                case "j:firtina_ring:3":
                    return new SavasParcasi("firtina_ring",null,null,0,3,4,3072);
                case "j:firtina_ring:4":
                    return new SavasParcasi("firtina_ring",null,null,0,4,4,3072);
                case "j:firtina_ring:5":
                    return new SavasParcasi("firtina_ring",null,null,0,5,4,3072);
                case "j:firtina_ring:6":
                    return new SavasParcasi("firtina_ring",null,null,0,6,4,3072);
                case "j:firtina_ring:7":
                    return new SavasParcasi("firtina_ring",null,null,0,7,4,3072);
                case "j:kor_ear:0":
                    return new SavasParcasi("kor_ear",null,null,0,0,4,384);
                case "j:kor_ear:1":
                    return new SavasParcasi("kor_ear",null,null,0,1,4,384);
                case "j:kor_ear:2":
                    return new SavasParcasi("kor_ear",null,null,0,2,4,384);
                case "j:kor_ear:3":
                    return new SavasParcasi("kor_ear",null,null,0,3,4,384);
                case "j:kor_ear:4":
                    return new SavasParcasi("kor_ear",null,null,0,4,4,384);
                case "j:kor_ear:5":
                    return new SavasParcasi("kor_ear",null,null,0,5,4,384);
                case "j:kor_ear:6":
                    return new SavasParcasi("kor_ear",null,null,0,6,4,384);
                case "j:kor_ear:7":
                    return new SavasParcasi("kor_ear",null,null,0,7,4,384);
                case "j:kor_neck:0":
                    return new SavasParcasi("kor_neck",null,null,0,0,4,512);
                case "j:kor_neck:1":
                    return new SavasParcasi("kor_neck",null,null,0,1,4,512);
                case "j:kor_neck:2":
                    return new SavasParcasi("kor_neck",null,null,0,2,4,512);
                case "j:kor_neck:3":
                    return new SavasParcasi("kor_neck",null,null,0,3,4,512);
                case "j:kor_neck:4":
                    return new SavasParcasi("kor_neck",null,null,0,4,4,512);
                case "j:kor_neck:5":
                    return new SavasParcasi("kor_neck",null,null,0,5,4,512);
                case "j:kor_neck:6":
                    return new SavasParcasi("kor_neck",null,null,0,6,4,512);
                case "j:kor_neck:7":
                    return new SavasParcasi("kor_neck",null,null,0,7,4,512);
                case "j:kor_ring:0":
                    return new SavasParcasi("kor_ring",null,null,0,0,4,3072);
                case "j:kor_ring:1":
                    return new SavasParcasi("kor_ring",null,null,0,1,4,3072);
                case "j:kor_ring:2":
                    return new SavasParcasi("kor_ring",null,null,0,2,4,3072);
                case "j:kor_ring:3":
                    return new SavasParcasi("kor_ring",null,null,0,3,4,3072);
                case "j:kor_ring:4":
                    return new SavasParcasi("kor_ring",null,null,0,4,4,3072);
                case "j:kor_ring:5":
                    return new SavasParcasi("kor_ring",null,null,0,5,4,3072);
                case "j:kor_ring:6":
                    return new SavasParcasi("kor_ring",null,null,0,6,4,3072);
                case "j:kor_ring:7":
                    return new SavasParcasi("kor_ring",null,null,0,7,4,3072);
                case "j:neck:0":
                case "j:neck:0:1":
                    return new SavasParcasi("neck",null,null,0,0,15,512);
                case "j:neck:1":
                case "j:neck:1:1":
                    return new SavasParcasi("neck",null,null,0,1,15,512);
                case "j:neck:2":
                case "j:neck:2:1":
                case "j:neck:2:2":
                    return new SavasParcasi("neck",null,null,0,2,15,512);
                case "j:neck:3":
                case "j:neck:3:1":
                case "j:neck:3:2":
                    return new SavasParcasi("neck",null,null,0,3,15,512);
                case "j:neck:4":
                case "j:neck:4:1":
                    return new SavasParcasi("neck",null,null,0,4,15,512);
                case "j:neck:4:2":
                case "j:neck:5":
                case "j:neck:5:1":
                case "u:ironneck":
                case "u:kamboncugu":
                    return new SavasParcasi("neck",null,null,0,5,15,512);
                case "j:neck:5:2":
                case "j:neck:6":
                case "j:neck:6:1":
                case "j:neck:6:2":
                case "j:neck:7":
                case "u:aod":
                case "u:aoh":
                case "u:aomp":
                case "u:aos":
                case "u:buzkolyesi":
                case "u:iskolyesi":
                case "u:lobopend":
                case "u:lupuspend":
                case "u:lycaonpend":
                    return new SavasParcasi("neck",null,null,0,6,15,512);
                case "j:neck:7:1":
                    return new SavasParcasi("neck",null,null,0,7,15,512);
                case "j:ring:0":
                case "j:ring:0:1":
                    return new SavasParcasi("ring",null,null,0,0,15,3072);
                case "j:ring:1":
                case "j:ring:1:1":
                case "j:ring:1:2":
                case "u:bataklikmuhru":
                    return new SavasParcasi("ring",null,null,0,1,15,3072);
                case "j:ring:2":
                case "j:ring:2:1":
                    return new SavasParcasi("ring",null,null,0,2,15,3072);
                case "j:ring:3":
                case "j:ring:3:1":
                case "u:alazyuzugu":
                    return new SavasParcasi("ring",null,null,0,3,15,3072);
                case "j:ring:4":
                case "j:ring:4:1":
                    return new SavasParcasi("ring",null,null,0,4,15,3072);
                case "j:ring:5":
                case "j:ring:5:1":
                case "u:bozkirmuhru":
                case "u:kekuri":
                    return new SavasParcasi("ring",null,null,0,5,15,3072);
                case "j:ring:6":
                case "j:ring:6:1":
                case "j:ring:7":
                case "u:elfring":
                case "u:flamering":
                case "u:foverin":
                case "u:hakanmuhru":
                case "u:imirring":
                case "u:kiragiyuzugu":
                case "u:roc":
                case "u:rol":
                case "u:rom":
                    return new SavasParcasi("ring",null,null,0,6,15,3072);
                case "j:simsek_ear:0":
                    return new SavasParcasi("simsek_ear",null,null,0,0,4,384);
                case "j:simsek_ear:1":
                    return new SavasParcasi("simsek_ear",null,null,0,1,4,384);
                case "j:simsek_ear:2":
                    return new SavasParcasi("simsek_ear",null,null,0,2,4,384);
                case "j:simsek_ear:3":
                    return new SavasParcasi("simsek_ear",null,null,0,3,4,384);
                case "j:simsek_ear:4":
                    return new SavasParcasi("simsek_ear",null,null,0,4,4,384);
                case "j:simsek_ear:5":
                    return new SavasParcasi("simsek_ear",null,null,0,5,4,384);
                case "j:simsek_ear:6":
                    return new SavasParcasi("simsek_ear",null,null,0,6,4,384);
                case "j:simsek_ear:7":
                    return new SavasParcasi("simsek_ear",null,null,0,7,4,384);
                case "j:simsek_neck:0":
                    return new SavasParcasi("simsek_neck",null,null,0,0,4,512);
                case "j:simsek_neck:1":
                    return new SavasParcasi("simsek_neck",null,null,0,1,4,512);
                case "j:simsek_neck:2":
                    return new SavasParcasi("simsek_neck",null,null,0,2,4,512);
                case "j:simsek_neck:3":
                    return new SavasParcasi("simsek_neck",null,null,0,3,4,512);
                case "j:simsek_neck:4":
                    return new SavasParcasi("simsek_neck",null,null,0,4,4,512);
                case "j:simsek_neck:5":
                    return new SavasParcasi("simsek_neck",null,null,0,5,4,512);
                case "j:simsek_neck:6":
                    return new SavasParcasi("simsek_neck",null,null,0,6,4,512);
                case "j:simsek_neck:7":
                    return new SavasParcasi("simsek_neck",null,null,0,7,4,512);
                case "j:simsek_ring:0":
                    return new SavasParcasi("simsek_ring",null,null,0,0,4,3072);
                case "j:simsek_ring:1":
                    return new SavasParcasi("simsek_ring",null,null,0,1,4,3072);
                case "j:simsek_ring:2":
                    return new SavasParcasi("simsek_ring",null,null,0,2,4,3072);
                case "j:simsek_ring:3":
                    return new SavasParcasi("simsek_ring",null,null,0,3,4,3072);
                case "j:simsek_ring:4":
                    return new SavasParcasi("simsek_ring",null,null,0,4,4,3072);
                case "j:simsek_ring:5":
                    return new SavasParcasi("simsek_ring",null,null,0,5,4,3072);
                case "j:simsek_ring:6":
                    return new SavasParcasi("simsek_ring",null,null,0,6,4,3072);
                case "j:simsek_ring:7":
                    return new SavasParcasi("simsek_ring",null,null,0,7,4,3072);
                case "s:asa":
                case "u:ilkkivilcim":
                case "w:staff:1":
                    return new SavasParcasi("staff","staff",null,2,1,4,1);
                case "s:hancer":
                case "u:sazkiran":
                case "w:dagger:1":
                case "w:dagger:1:1":
                    return new SavasParcasi("dagger","dagger",null,1,1,2,3);
                case "s:kalkan":
                case "w:shield:1":
                    return new SavasParcasi("shield","shield",null,1,1,9,2);
                case "s:tirpan":
                case "u:demirhukum":
                case "w:mace:1":
                case "w:mace:1:1":
                case "w:mace:1:2":
                case "w:mace:1:3":
                    return new SavasParcasi("mace","mace",null,1,1,8,3);
                case "u:ayazsiperi":
                    return new SavasParcasi("shield","shield","dread_shield",1,6,15,2);
                case "u:aysarteberi":
                case "w:axe2:5":
                    return new SavasParcasi("axe2","axe",null,2,5,1,1);
                case "u:beylersiperi":
                case "w:shield:6":
                case "w:shield:6:1":
                case "w:shield:6:2":
                    return new SavasParcasi("shield","shield",null,1,6,9,2);
                case "u:bozkurtcekici":
                case "u:kamtokmagi":
                case "u:kurtcekici":
                case "w:mace:5":
                case "w:mace:5:1":
                    return new SavasParcasi("mace","mace",null,1,5,8,3);
                case "u:buzkahinasasi":
                case "u:garp":
                case "u:kanasa":
                case "w:staff:6":
                case "w:staff:6:1":
                case "w:staff:6:2":
                    return new SavasParcasi("staff","staff",null,2,6,4,1);
                case "u:buzkiran":
                case "u:cig":
                case "w:axe2:6":
                    return new SavasParcasi("axe2","axe",null,2,6,1,1);
                case "u:camuryaran":
                case "w:axe2:1":
                case "w:axe2:1:1":
                    return new SavasParcasi("axe2","axe",null,2,1,1,1);
                case "u:capulcudisi":
                    return new SavasParcasi("dagger","dagger","cleaver_dagger",1,5,2,3);
                case "u:devcekic":
                    return new SavasParcasi("mace2","club","giga_hammer",2,6,1,1);
                case "u:donukdis":
                    return new SavasParcasi("dagger","dagger",null,1,6,2,3);
                case "u:erenion":
                case "u:kamdegnegi":
                case "u:lobostaff":
                case "u:lupusstaff":
                case "u:lycaonstaff":
                case "w:staff:5":
                case "w:staff:5:1":
                    return new SavasParcasi("staff","staff",null,2,5,4,1);
                case "u:gecitbekcisi":
                case "u:kuldilimi":
                case "w:sword:3":
                case "w:sword:3:1":
                    return new SavasParcasi("sword","sword",null,1,3,1,3);
                case "u:hanguk":
                    return new SavasParcasi("sword","sword",null,1,5,9,3);
                case "u:hankilici":
                case "w:sword:5":
                case "w:sword:5:1":
                    return new SavasParcasi("sword","sword",null,1,5,1,3);
                case "u:helenid":
                case "w:xbow:6":
                    return new SavasParcasi("xbow","bow",null,2,6,2,1);
                case "u:karakanat":
                    return new SavasParcasi("dagger","dagger","dark_vane",1,5,2,3);
                case "u:kiragitopuzu":
                case "u:kutsalasa":
                case "u:yaylahukmu":
                case "w:mace:6":
                case "w:mace:6:1":
                    return new SavasParcasi("mace","mace",null,1,6,8,3);
                case "u:kitinsiper":
                    return new SavasParcasi("shield","shield","chitin_shield",1,5,9,2);
                case "u:kitinyayi":
                case "u:tolunyayi":
                case "w:bow:5":
                    return new SavasParcasi("bow","bow",null,2,5,2,1);
                case "u:korasa":
                case "w:staff:3":
                case "w:staff:3:1":
                case "w:staff:3:2":
                    return new SavasParcasi("staff","staff",null,2,3,4,1);
                case "u:kulyayi":
                case "w:bow:3":
                    return new SavasParcasi("bow","bow",null,2,3,2,1);
                case "u:lobocekici":
                    return new SavasParcasi("mace","mace","lobo_hammer",1,5,8,3);
                case "u:lugias":
                    return new SavasParcasi("spear","spear",null,1,6,9,3);
                case "u:seraptigi":
                    return new SavasParcasi("sword2","sword","mirage_sword",2,6,1,1);
                case "u:sirtyaran":
                case "w:dagger:5":
                    return new SavasParcasi("dagger","dagger",null,1,5,2,3);
                case "u:tungakalkani":
                case "w:shield:3":
                    return new SavasParcasi("shield","shield",null,1,3,9,2);
                case "w:axe1:0":
                    return new SavasParcasi("axe1","axe",null,1,0,1,3);
                case "w:axe1:1":
                case "w:axe1:1:1":
                    return new SavasParcasi("axe1","axe",null,1,1,1,3);
                case "w:axe1:2":
                case "w:axe1:2:1":
                    return new SavasParcasi("axe1","axe",null,1,2,1,3);
                case "w:axe1:3":
                case "w:axe1:3:1":
                    return new SavasParcasi("axe1","axe",null,1,3,1,3);
                case "w:axe1:4":
                    return new SavasParcasi("axe1","axe",null,1,4,1,3);
                case "w:axe1:5":
                    return new SavasParcasi("axe1","axe",null,1,5,1,3);
                case "w:axe1:6":
                case "w:axe1:6:1":
                    return new SavasParcasi("axe1","axe",null,1,6,1,3);
                case "w:axe1:7":
                    return new SavasParcasi("axe1","axe",null,1,7,1,3);
                case "w:axe2:0":
                    return new SavasParcasi("axe2","axe",null,2,0,1,1);
                case "w:axe2:2":
                    return new SavasParcasi("axe2","axe",null,2,2,1,1);
                case "w:axe2:3":
                    return new SavasParcasi("axe2","axe",null,2,3,1,1);
                case "w:axe2:4":
                    return new SavasParcasi("axe2","axe",null,2,4,1,1);
                case "w:axe2:7":
                    return new SavasParcasi("axe2","axe",null,2,7,1,1);
                case "w:bow:0":
                    return new SavasParcasi("bow","bow",null,2,0,2,1);
                case "w:bow:1":
                    return new SavasParcasi("bow","bow",null,2,1,2,1);
                case "w:bow:2":
                    return new SavasParcasi("bow","bow",null,2,2,2,1);
                case "w:bow:4":
                    return new SavasParcasi("bow","bow",null,2,4,2,1);
                case "w:bow:6":
                    return new SavasParcasi("bow","bow",null,2,6,2,1);
                case "w:bow:7":
                    return new SavasParcasi("bow","bow",null,2,7,2,1);
                case "w:dagger:0":
                case "w:dagger:0:1":
                case "w:dagger:0:2":
                    return new SavasParcasi("dagger","dagger",null,1,0,2,3);
                case "w:dagger:2":
                    return new SavasParcasi("dagger","dagger",null,1,2,2,3);
                case "w:dagger:3":
                case "w:dagger:3:1":
                    return new SavasParcasi("dagger","dagger",null,1,3,2,3);
                case "w:dagger:4":
                    return new SavasParcasi("dagger","dagger",null,1,4,2,3);
                case "w:dagger:6":
                    return new SavasParcasi("dagger","dagger","mirage_dagger",1,6,2,3);
                case "w:dagger:7":
                    return new SavasParcasi("dagger","dagger",null,1,7,2,3);
                case "w:jamadar:1":
                    return new SavasParcasi("jamadar","dagger",null,1,1,2,3);
                case "w:jamadar:2":
                    return new SavasParcasi("jamadar","dagger",null,1,2,2,3);
                case "w:jamadar:3":
                    return new SavasParcasi("jamadar","dagger",null,1,3,2,3);
                case "w:jamadar:4":
                    return new SavasParcasi("jamadar","dagger",null,1,4,2,3);
                case "w:jamadar:5":
                    return new SavasParcasi("jamadar","dagger",null,1,5,2,3);
                case "w:jamadar:6":
                    return new SavasParcasi("jamadar","dagger",null,1,6,2,3);
                case "w:jamadar:7":
                    return new SavasParcasi("jamadar","dagger",null,1,7,2,3);
                case "w:lance:0":
                case "w:lance:6":
                    return new SavasParcasi("lance","scythe","lance",2,6,1,1);
                case "w:lance:0:1":
                case "w:lance:0:2":
                    return new SavasParcasi("lance","scythe","lance",2,0,1,1);
                case "w:lance:1":
                    return new SavasParcasi("lance","scythe","lance",2,1,1,1);
                case "w:lance:2":
                    return new SavasParcasi("lance","scythe","lance",2,2,1,1);
                case "w:lance:3":
                    return new SavasParcasi("lance","scythe","lance",2,3,1,1);
                case "w:lance:4":
                    return new SavasParcasi("lance","scythe","lance",2,4,1,1);
                case "w:lance:5":
                    return new SavasParcasi("lance","scythe","lance",2,5,1,1);
                case "w:lance:7":
                    return new SavasParcasi("lance","scythe","lance",2,7,1,1);
                case "w:mace2:0":
                case "w:mace2:0:1":
                    return new SavasParcasi("mace2","club",null,2,0,1,1);
                case "w:mace2:1":
                    return new SavasParcasi("mace2","club",null,2,1,1,1);
                case "w:mace2:2":
                    return new SavasParcasi("mace2","club",null,2,2,1,1);
                case "w:mace2:3":
                case "w:mace2:3:1":
                    return new SavasParcasi("mace2","club",null,2,3,1,1);
                case "w:mace2:4":
                    return new SavasParcasi("mace2","club",null,2,4,1,1);
                case "w:mace2:5":
                    return new SavasParcasi("mace2","club",null,2,5,1,1);
                case "w:mace2:6":
                    return new SavasParcasi("mace2","club",null,2,6,1,1);
                case "w:mace2:7":
                    return new SavasParcasi("mace2","club","iron_impact",2,7,9,1);
                case "w:mace2:7:1":
                    return new SavasParcasi("mace2","club","hell_breaker",2,7,9,1);
                case "w:mace:0":
                case "w:mace:0:1":
                case "w:mace:0:2":
                case "w:mace:0:3":
                    return new SavasParcasi("mace","mace",null,1,0,8,3);
                case "w:mace:2":
                case "w:mace:2:1":
                case "w:mace:2:2":
                case "w:mace:2:3":
                    return new SavasParcasi("mace","mace",null,1,2,8,3);
                case "w:mace:3":
                case "w:mace:3:1":
                case "w:mace:3:2":
                case "w:mace:3:3":
                    return new SavasParcasi("mace","mace",null,1,3,8,3);
                case "w:mace:4":
                case "w:mace:4:1":
                case "w:mace:4:2":
                case "w:mace:4:3":
                    return new SavasParcasi("mace","mace",null,1,4,8,3);
                case "w:mace:7":
                case "w:mace:7:1":
                    return new SavasParcasi("mace","mace",null,1,7,8,3);
                case "w:shield:0":
                    return new SavasParcasi("shield","shield",null,1,0,9,2);
                case "w:shield:2":
                    return new SavasParcasi("shield","shield",null,1,2,9,2);
                case "w:shield:4":
                    return new SavasParcasi("shield","shield",null,1,4,9,2);
                case "w:shield:5":
                    return new SavasParcasi("shield","shield",null,1,5,9,2);
                case "w:shield:7":
                case "w:shield:7:1":
                case "w:shield:7:2":
                case "w:shield:7:3":
                    return new SavasParcasi("shield","shield",null,1,7,9,2);
                case "w:spear:0":
                case "w:spear:0:1":
                    return new SavasParcasi("spear","spear",null,2,0,1,1);
                case "w:spear:1":
                    return new SavasParcasi("spear","spear",null,2,1,1,1);
                case "w:spear:2":
                    return new SavasParcasi("spear","spear",null,2,2,1,1);
                case "w:spear:3":
                    return new SavasParcasi("spear","spear",null,2,3,1,1);
                case "w:spear:4":
                    return new SavasParcasi("spear","spear",null,2,4,1,1);
                case "w:spear:5":
                    return new SavasParcasi("spear","spear",null,2,5,1,1);
                case "w:spear:6":
                    return new SavasParcasi("spear","spear",null,2,6,1,1);
                case "w:spear:7":
                    return new SavasParcasi("spear","spear",null,2,7,1,1);
                case "w:staff:0":
                    return new SavasParcasi("staff","staff","wood_staff",2,0,4,1);
                case "w:staff:0:1":
                case "w:staff:0:2":
                case "w:staff:0:3":
                    return new SavasParcasi("staff","staff",null,2,0,4,1);
                case "w:staff:2":
                case "w:staff:2:1":
                    return new SavasParcasi("staff","staff",null,2,2,4,1);
                case "w:staff:4":
                    return new SavasParcasi("staff","staff",null,2,4,4,1);
                case "w:staff:7":
                    return new SavasParcasi("staff","staff","elixir_staff",2,7,4,1);
                case "w:staff:7:1":
                    return new SavasParcasi("staff","staff","oasis_staff",2,7,4,1);
                case "w:sword2:0":
                case "w:sword2:0:1":
                case "w:sword2:0:2":
                case "w:sword2:0:3":
                    return new SavasParcasi("sword2","sword",null,2,0,1,1);
                case "w:sword2:1":
                case "w:sword2:1:1":
                    return new SavasParcasi("sword2","sword",null,2,1,1,1);
                case "w:sword2:2":
                case "w:sword2:2:1":
                    return new SavasParcasi("sword2","sword",null,2,2,1,1);
                case "w:sword2:3":
                case "w:sword2:3:1":
                case "w:sword2:3:2":
                    return new SavasParcasi("sword2","sword",null,2,3,1,1);
                case "w:sword2:4":
                    return new SavasParcasi("sword2","sword",null,2,4,1,1);
                case "w:sword2:5":
                    return new SavasParcasi("sword2","sword",null,2,5,1,1);
                case "w:sword2:6":
                    return new SavasParcasi("sword2","sword",null,2,6,1,1);
                case "w:sword2:7":
                case "w:sword2:7:1":
                    return new SavasParcasi("sword2","sword",null,2,7,1,1);
                case "w:sword:0":
                case "w:sword:0:1":
                    return new SavasParcasi("sword","sword",null,1,0,1,3);
                case "w:sword:1":
                    return new SavasParcasi("sword","sword",null,1,1,1,3);
                case "w:sword:2":
                    return new SavasParcasi("sword","sword",null,1,2,1,3);
                case "w:sword:4":
                    return new SavasParcasi("sword","sword",null,1,4,1,3);
                case "w:sword:6":
                    return new SavasParcasi("sword","sword",null,1,6,1,3);
                case "w:sword:7":
                    return new SavasParcasi("sword","sword",null,1,7,1,3);
                case "w:xbow:4":
                case "w:xbow:4:1":
                    return new SavasParcasi("xbow","bow",null,2,4,2,1);
                case "w:xbow:5":
                    return new SavasParcasi("xbow","bow",null,2,5,2,1);
                case "w:xbow:7":
                    return new SavasParcasi("xbow","bow",null,2,7,2,1);
                default: return default;
            }
        }
    }
}
