// Jint ES modül yükleyicisi: modülleri diskten değil, bellekteki sözlükten verir (Android'de StreamingAssets APK içindedir).
// Anahtarlar shared klasörüne göre göreli yollardır ("battle.js", "alt/x.js"). Yalnız göreli ('./', '../') içe aktarma desteklenir.
// Ayrıştırılmış modüller (Prepared<Module>, Jint'e göre iş parçacığı güvenli ve yeniden kullanılabilir) süreç boyunca önbellekte
// tutulur: ikinci ve sonraki SavasMotoru.Olustur çağrıları kaynak metni yeniden ayrıştırmaz.
using System;
using System.Collections.Generic;
using Jint;
using Jint.Runtime.Modules;

namespace Korant.Motor
{
    internal sealed class SozlukModulYukleyici : IModuleLoader
    {
        readonly IReadOnlyDictionary<string, string> _kaynak;
        static readonly ModulePreparationOptions Hazirlama = ModulePreparationOptions.Default with
        {
            ParsingOptions = ModulePreparationOptions.Default.ParsingOptions with { CompileRegex = false }, // AOT (IL2CPP): derlenmiş regex yok
        };
        static readonly Dictionary<string, KeyValuePair<string, Prepared<Acornima.Ast.Module>>> Onbellek = new Dictionary<string, KeyValuePair<string, Prepared<Acornima.Ast.Module>>>(StringComparer.Ordinal);

        public SozlukModulYukleyici(IReadOnlyDictionary<string, string> kaynak) { _kaynak = kaynak; }

        public ResolvedSpecifier Resolve(string referencingModuleLocation, ModuleRequest moduleRequest)
        {
            var spec = moduleRequest.Specifier ?? "";
            if (!(spec.StartsWith("./", StringComparison.Ordinal) || spec.StartsWith("../", StringComparison.Ordinal) || spec.StartsWith("/", StringComparison.Ordinal)))
                return new ResolvedSpecifier(moduleRequest, spec, null, SpecifierType.Bare);
            var anahtar = Normallestir(Dizin(referencingModuleLocation), spec);
            return new ResolvedSpecifier(moduleRequest, anahtar, null, SpecifierType.RelativeOrAbsolute);
        }

        public Jint.Runtime.Modules.Module LoadModule(Engine engine, ResolvedSpecifier resolved)
        {
            if (resolved.Type != SpecifierType.RelativeOrAbsolute)
                throw new InvalidOperationException("Desteklenmeyen içe aktarma (yalnız göreli yollar): " + resolved.ModuleRequest.Specifier);
            if (!_kaynak.TryGetValue(resolved.Key, out var kod))
                throw new InvalidOperationException("Modül bulunamadı: " + resolved.Key + " (liste.json / js_esitle.mjs güncel mi?)");
            Prepared<Acornima.Ast.Module> hazir;
            lock (Onbellek)
            {
                if (Onbellek.TryGetValue(resolved.Key, out var kayit) && string.Equals(kayit.Key, kod, StringComparison.Ordinal)) hazir = kayit.Value;
                else
                {
                    hazir = Engine.PrepareModule(kod, resolved.Key, Hazirlama);
                    Onbellek[resolved.Key] = new KeyValuePair<string, Prepared<Acornima.Ast.Module>>(kod, hazir);
                }
            }
            return ModuleFactory.BuildSourceTextModule(engine, hazir);
        }

        static string Dizin(string konum)
        {
            if (string.IsNullOrEmpty(konum)) return "";
            konum = konum.Replace('\\', '/');
            var i = konum.LastIndexOf('/');
            return i < 0 ? "" : konum.Substring(0, i);
        }

        static string Normallestir(string taban, string spec)
        {
            var parcalar = new List<string>();
            if (!spec.StartsWith("/", StringComparison.Ordinal))
                foreach (var p in taban.Split('/')) if (p.Length > 0) parcalar.Add(p);
            foreach (var p in spec.Split('/'))
            {
                if (p.Length == 0 || p == ".") continue;
                if (p == "..") { if (parcalar.Count > 0) parcalar.RemoveAt(parcalar.Count - 1); continue; }
                parcalar.Add(p);
            }
            return string.Join("/", parcalar);
        }
    }
}
