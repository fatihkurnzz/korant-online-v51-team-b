namespace Korant.Savas.Arayuz
{
    public static class BeceriMetni
    {
        public static string Baslik(string oyuncu,string ad,int mana)
        {
            string baslik=string.IsNullOrWhiteSpace(oyuncu) ? ad : oyuncu+" — "+ad;
            return mana>0 ? baslik+" · "+mana+" mana" : baslik;
        }

        // Tekil hedefi BirincilHedef belirler. Grup etkisinin kapsamı describe içinde yer alır.
        public static string Yonerge(string tur,string eylem,int id,string hedef,bool kendi)
        {
            if(id<0) return "Geçerli hedef yok";
            string ad=string.IsNullOrWhiteSpace(hedef) ? "" : " · "+hedef;
            switch(tur)
            {
                case "enemy": return "Rakibe dokun veya "+eylem+ad;
                case "ally": return (kendi ? "Kendine" : "Müttefike")+" dokun veya "+eylem+ad;
                case "dead": return "Diriltmek için "+eylem+ad;
                case "self": return "Kendin için "+eylem;
                case "allies": return "Parti için "+eylem;
                case "enemies": return "Rakiplere karşı "+eylem;
                case "random": return "Rastgele hedef için "+eylem;
                default: return "Beceriye tekrar dokun";
            }
        }
    }
}
