using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>"önek + ad" anahtarlarını bir kez birleştirir; aynı anahtar her seferinde aynı string örneğidir.</summary>
    public sealed class EfektAnahtarOnbellegi
    {
        readonly Dictionary<string, Dictionary<string, string>> _onekler = new Dictionary<string, Dictionary<string, string>>(StringComparer.Ordinal);

        public string Al(string onek, string ad)
        {
            if (ad == null) ad = "";
            if (!_onekler.TryGetValue(onek, out var d)) { d = new Dictionary<string, string>(StringComparer.Ordinal); _onekler[onek] = d; }
            if (!d.TryGetValue(ad, out var s)) { s = onek + ad; d[ad] = s; }
            return s;
        }
    }
}
