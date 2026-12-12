// Korant.Motor köprülerinin (SavasMotoru, DunyaMotoru) ortak Jint kurulumu: tek yerde, iki motor aynı ayarlarla çalışır.
//  - strict kip, eval / new Function kapalı, .NET tiplerine erişim yok (AllowClr çağrılmaz)
//  - modüller bellekteki sözlükten (SozlukModulYukleyici; ayrıştırma süreç boyunca önbellekte)
//  - saat dilimi UTC, kültür değişmez (InvariantCulture), deyim/özyineleme sınırı yok
//  - V8 ile son bitte ayrışan Math.exp/log yerine V8Matematik (fdlibm aktarımı)
// Saf C# (UnityEngine yok), netstandard2.1 / C# 9.
using System;
using System.Collections.Generic;
using System.Globalization;
using Jint;
using Jint.Native;
using Jint.Runtime;
using Jint.Runtime.Descriptors;
using Jint.Runtime.Interop;

namespace Korant.Motor
{
    internal static class MotorKurulumu
    {
        /// <summary>moduller: shared klasörüne göre göreli yol → kaynak. ekModuller: köprünün kendi önyükleme modülleri.
        /// saat: null ise Jint'in varsayılan saati (UTC); DunyaMotoru Date.now'ı çağrı başına sabitlemek için kendi saatini verir.</summary>
        public static Engine Olustur(IReadOnlyDictionary<string, string> moduller, IReadOnlyDictionary<string, string> ekModuller, ITimeSystem saat = null)
        {
            if (moduller == null) throw new ArgumentNullException(nameof(moduller));
            var kaynak = new Dictionary<string, string>(StringComparer.Ordinal);
            foreach (var kv in moduller) kaynak[kv.Key.Replace('\\', '/').TrimStart('.', '/')] = kv.Value;
            if (ekModuller != null) foreach (var kv in ekModuller) kaynak[kv.Key] = kv.Value;

            var motor = new Engine(o =>
            {
                o.Strict();
                o.EnableModules(new SozlukModulYukleyici(kaynak));
                o.DisableStringCompilation();          // eval / new Function yok
                o.TimeZone = TimeZoneInfo.Utc;          // belirlenimcilik (kurallar yalnız Date.UTC / getUTC* kullanır)
                if (saat != null) o.TimeSystem = saat;  // TimeZone'dan SONRA: saat de UTC dilimini taşımalı (bkz. SabitSaat)
                o.Culture = CultureInfo.InvariantCulture;
                // Sınır YOK: uzun savaşlar (ve akıllı otonun kopya denemeleri) çok sayıda deyim çalıştırır; deyim/süre/özyineleme
                // sınırı geçerli bir savaşı yarıda kesebilir. Varsayılanlar zaten sınırsızdır; açıkça yazıyoruz.
                o.Constraints.MaxRecursionDepth = -1;
                o.Constraints.MaxExecutionStackCount = -1;
            });
            V8Uyumu(motor);
            return motor;
        }

        // Jint ile V8'in ayrıştığı yerleşikler: Math.exp/log son bitte (bkz. V8Matematik). Diğerleri (Math.imul, round, sayı→metin,
        // kararlı sort) sınandı ve V8 ile aynı. Yerel ayara bağlı metin işlevleri için bkz. DunyaMotoru (YerelAyarEsdegeri).
        static void V8Uyumu(Engine motor)
        {
            var math = motor.GetValue("Math").AsObject();
            math.DefineOwnProperty("exp", new PropertyDescriptor(new ClrFunction(motor, "exp", (t, a) => JsNumber.Create(V8Matematik.Exp(Arg(a))), 1, PropertyFlag.Configurable), true, false, true));
            math.DefineOwnProperty("log", new PropertyDescriptor(new ClrFunction(motor, "log", (t, a) => JsNumber.Create(V8Matematik.Log(Arg(a))), 1, PropertyFlag.Configurable), true, false, true));
        }
        static double Arg(JsValue[] a) => a.Length > 0 ? TypeConverter.ToNumber(a[0]) : double.NaN;
    }
}
