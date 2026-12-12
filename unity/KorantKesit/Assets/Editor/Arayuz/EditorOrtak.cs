// Arayüz editör araçlarının ortak yolları ve yardımcıları.
// Depo düzeni: unity/KorantKesit (Unity projesi), unity/tools/tasarim_jetonlari.json, unity/kabul/{.jeton_ham.json, vitrin_duzeni.json}.
using System;
using System.IO;
using System.Security.Cryptography;
using System.Text;
using UnityEditor;
using UnityEngine;

namespace Korant.Arayuz.Araclar
{
    public static class EditorOrtak
    {
        public const string TemaKlasoru = "Assets/_Korant/Ayarlar/Tema";
        public const string MalzemeKlasoru = TemaKlasoru + "/Malzemeler";
        public const string TmpMalzemeKlasoru = MalzemeKlasoru + "/TMP";
        public const string SembolKlasoru = TemaKlasoru + "/Sembol";
        public const string PrefabKlasoru = "Assets/_Korant/UI/Prefablar";
        public const string VitrinSahnesi = "Assets/_Korant/UI/Vitrin/Vitrin.unity";
        /// <summary>Editor/Varlik/YaziTipiUretici.SdfKlasoru ile aynı (o derleme Assembly-CSharp-Editor'da; buradan başvurulamaz).</summary>
        public const string SdfKlasoru = "Assets/_Korant/Fonts/SDF";
        public const string ShaderAdi = "Korant/UI-Standart";

        /// <summary>unity/ klasörü (Unity projesinin bir üstü).</summary>
        public static string UnityKlasoru => Path.GetFullPath(Path.Combine(Application.dataPath, "..", ".."));

        public static string JetonYolu => Path.Combine(UnityKlasoru, "tools", "tasarim_jetonlari.json");
        public static string HamJetonYolu => Path.Combine(UnityKlasoru, "kabul", ".jeton_ham.json");
        public static string VitrinDuzeniYolu => Path.Combine(UnityKlasoru, "kabul", "vitrin_duzeni.json");
        public static string KarakterKumesiYolu => Path.Combine(UnityKlasoru, "tools", "karakter_kumesi.txt");
        public static string KabulUnityKlasoru => Path.Combine(UnityKlasoru, "kabul", "unity");

        public static string Oku(string yol, bool zorunlu)
        {
            if (File.Exists(yol)) return File.ReadAllText(yol, Encoding.UTF8);
            if (zorunlu) throw new FileNotFoundException("Bulunamadı: " + yol);
            Debug.LogWarning("[Korant] isteğe bağlı dosya yok: " + yol);
            return null;
        }

        public static string Ozet(string metin)
        {
            using (var sha = SHA1.Create())
            {
                var h = sha.ComputeHash(Encoding.UTF8.GetBytes(metin ?? ""));
                var sb = new StringBuilder();
                for (int i = 0; i < 6; i++) sb.Append(h[i].ToString("x2"));
                return sb.ToString();
            }
        }

        /// <summary>"Assets/a/b/c" klasörlerini sırayla oluşturur.</summary>
        public static void Klasor(string yol)
        {
            if (AssetDatabase.IsValidFolder(yol)) return;
            var ust = Path.GetDirectoryName(yol)?.Replace('\\', '/');
            if (!string.IsNullOrEmpty(ust) && !AssetDatabase.IsValidFolder(ust)) Klasor(ust);
            AssetDatabase.CreateFolder(ust, Path.GetFileName(yol));
        }

        public static string SdfYolu(string yaziTipi) => SdfKlasoru + "/" + yaziTipi + " SDF.asset";

        /// <summary>Halk temasının varlık yolu.</summary>
        public static string TemaYolu(Korant.Arayuz.Bilesenler.Taraf t) => TemaKlasoru + "/" + t + ".asset";

        public static string Sayi(double v) => v.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture);

        /// <summary>Komut satırı bağımsız değişkeni: "-ad deger".</summary>
        public static string Arguman(string ad)
        {
            var a = Environment.GetCommandLineArgs();
            for (int i = 0; i < a.Length - 1; i++)
                if (string.Equals(a[i], ad, StringComparison.OrdinalIgnoreCase))
                    return a[i + 1];
            return null;
        }
    }
}
