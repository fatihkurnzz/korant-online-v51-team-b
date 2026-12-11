// JsValue → düz .NET değerleri: Dictionary<string,object> / List<object> / double / string / bool / null (özyinelemeli).
// Nesne anahtarları JS'teki sırayla ([[OwnPropertyKeys]]); undefined değerli alanlar JSON.stringify'daki gibi atlanır.
// Yansıma (reflection) kullanmaz: IL2CPP/AOT güvenli.
using System;
using System.Collections.Generic;
using Jint;
using Jint.Native;
using Jint.Native.Object;
using Jint.Runtime;

namespace Korant.Motor
{
    internal static class JsDonusturucu
    {
        public static object Donustur(JsValue v) => Donustur(v, 0);

        static object Donustur(JsValue v, int derinlik)
        {
            if (derinlik > 256) throw new InvalidOperationException("JS değeri çok derin (döngüsel başvuru?)");
            if (v == null || v.IsNull() || v.IsUndefined()) return null;
            if (v.IsBoolean()) return v.AsBoolean();
            if (v.IsNumber()) return v.AsNumber();
            if (v.IsString()) return v.AsString();
            if (v.IsArray())
            {
                var a = v.AsArray();
                var n = (int)a.Length;
                var l = new List<object>(n);
                for (var i = 0; i < n; i++) l.Add(Donustur(a.Get((uint)i), derinlik + 1));
                return l;
            }
            if (v.IsObject())
            {
                var o = v.AsObject();
                var d = new Dictionary<string, object>();
                foreach (var k in o.GetOwnPropertyKeys(Types.String))
                {
                    var desc = o.GetOwnProperty(k);
                    if (desc == null || !desc.Enumerable) continue;
                    var deger = o.Get(k);
                    if (deger.IsUndefined() || deger is Jint.Native.Function.Function) continue;
                    d[k.ToString()] = Donustur(deger, derinlik + 1);
                }
                return d;
            }
            return v.ToString();
        }

        public static double Sayi(ObjectInstance o, string ad) { var v = o.Get(ad); return v.IsNumber() ? v.AsNumber() : 0; }
        public static int Tam(ObjectInstance o, string ad) { var v = o.Get(ad); return v.IsNumber() ? (int)v.AsNumber() : 0; }
        public static string Metin(ObjectInstance o, string ad) { var v = o.Get(ad); return v.IsNull() || v.IsUndefined() ? null : v.ToString(); }
        public static bool Mantik(ObjectInstance o, string ad) => TypeConverter.ToBoolean(o.Get(ad));
    }
}
