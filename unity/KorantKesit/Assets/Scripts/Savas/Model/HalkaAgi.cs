using UnityEngine;

namespace Korant.Savas
{
    /// <summary>Seçim halkası için düz halka ağı (XZ düzleminde, dış yarıçap 1). Bir kez üretilir, bütün birimler paylaşır.</summary>
    public static class HalkaAgi
    {
        static Mesh _ag;

        public static Mesh Al()
        {
            if (_ag != null) return _ag;
            const int n = 80;
            const float ic = 0.929f;
            var v = new Vector3[n * 2];
            var uv = new Vector2[n * 2];
            var t = new int[n * 6];
            for (int i = 0; i < n; i++)
            {
                float a = i / (float)n * Mathf.PI * 2f, c = Mathf.Cos(a), s = Mathf.Sin(a);
                v[i * 2] = new Vector3(c * ic, 0f, s * ic);
                v[i * 2 + 1] = new Vector3(c, 0f, s);
                uv[i * 2] = new Vector2(i / (float)n, 0f);
                uv[i * 2 + 1] = new Vector2(i / (float)n, 1f);
                int j = (i + 1) % n, k = i * 6;
                t[k] = i * 2; t[k + 1] = j * 2; t[k + 2] = i * 2 + 1;
                t[k + 3] = j * 2; t[k + 4] = j * 2 + 1; t[k + 5] = i * 2 + 1;
            }
            _ag = new Mesh { name = "SecimHalkasi", vertices = v, uv = uv, triangles = t };
            _ag.RecalculateNormals();
            _ag.RecalculateBounds();
            return _ag;
        }
    }
}
