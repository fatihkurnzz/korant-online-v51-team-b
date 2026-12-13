// Savaş HUD editör araçlarının yolları. Depo düzeni: unity/KorantKesit (Unity projesi), unity/tools/savas_jetonlari.json,
// unity/kabul/savas/{savas_duzeni.json, ortak.js, web/, unity/}.
using System.IO;
using Korant.Arayuz.Araclar;
using UnityEngine;

namespace Korant.Savas.Arayuz.Araclar
{
    public static class SavasHudYollari
    {
        public const string Kok = "Assets/_Korant/Savas/Arayuz";
        public const string PrefabKlasoru = Kok + "/Prefablar";
        public const string AyarlarYolu = Kok + "/SavasHudAyarlari.asset";
        public const string HudAdi = "SavasHUD";
        public static string HudPrefabYolu => PrefabYolu(HudAdi);
        public static string PrefabYolu(string ad) => PrefabKlasoru + "/" + ad + ".prefab";

        public static string JetonYolu => Path.Combine(EditorOrtak.UnityKlasoru, "tools", "savas_jetonlari.json");
        public static string KabulKlasoru => Path.Combine(EditorOrtak.UnityKlasoru, "kabul", "savas");
        public static string DuzenYolu => Path.Combine(KabulKlasoru, "savas_duzeni.json");
        /// <summary>Web çekiminin ortak ayarları (YALNIZ_HUD_CSS zemin rengi buradan okunur).</summary>
        public static string WebOrtakYolu => Path.Combine(KabulKlasoru, "ortak.js");
        public static string KabulUnityKlasoru => Path.Combine(KabulKlasoru, "unity");
        public static string MetaYolu => Path.Combine(Application.streamingAssetsPath, "kesit", "kurulum_meta.json");
    }
}
