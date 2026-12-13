using System.IO;
using NUnit.Framework;

namespace Korant.Savas.Arayuz.Testler
{
    static class Veri
    {
        static string _unity;

        /// <summary>unity/ klasörü (tools/savas_jetonlari.json'u içeren üst dizin).</summary>
        public static string Unity
        {
            get
            {
                if (_unity != null) return _unity;
                var d = new DirectoryInfo(TestContext.CurrentContext.TestDirectory);
                while (d != null && !File.Exists(Path.Combine(d.FullName, "tools", "savas_jetonlari.json"))) d = d.Parent;
                Assert.IsNotNull(d, "unity/tools/savas_jetonlari.json bulunamadı");
                return _unity = d.FullName;
            }
        }

        static string _jeton, _duzen;
        static HudDuzenVerisi _d;
        static HudJetonVerisi _j;

        public static string JetonMetni => _jeton ??= File.ReadAllText(Path.Combine(Unity, "tools", "savas_jetonlari.json"));
        public static string DuzenMetni => _duzen ??= File.ReadAllText(Path.Combine(Unity, "kabul", "savas", "savas_duzeni.json"));
        public static HudDuzenVerisi Duzen => _d ??= HudDuzenVerisi.Oku(JetonMetni, DuzenMetni);
        public static HudJetonVerisi Jeton => _j ??= HudJetonlari.Oku(JetonMetni);
        public static string MetaYolu => Path.Combine(Unity, "KorantKesit", "Assets", "StreamingAssets", "kesit", "kurulum_meta.json");
    }
}
