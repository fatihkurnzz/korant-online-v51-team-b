// Birim görünümleri havuzu: savaş başlamadan (yüklemede) kurulumdaki bütün birimler için örnekler hazırlanır; savaşta yalnız
// Al/Birak (SetActive) yapılır, Instantiate/Destroy yok. Anahtar: GorunumCozumu.HavuzAnahtari (tanım + boya + ölçek).
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace Korant.Savas
{
    public sealed class BirimHavuzu
    {
        readonly Dictionary<string, Stack<BirimGorunumu>> _bos = new Dictionary<string, Stack<BirimGorunumu>>();
        readonly Dictionary<string, GorunumCozumu> _cozumler = new Dictionary<string, GorunumCozumu>();
        readonly Transform _kok;
        readonly SavasAyarlari _ayar;
        readonly GlbOnbellegi _glb;
        readonly BirimGorunumu[] _tek = new BirimGorunumu[1];

        public BirimHavuzu(Transform kok, SavasAyarlari ayar, GlbOnbellegi glb)
        {
            _kok = kok;
            _ayar = ayar;
            _glb = glb;
        }

        /// <summary>Savaşta havuz boş kalıp anında kurmak zorunda kalınan örnek sayısı (0 olmalı; değilse ön doldurma eksik).</summary>
        public int TasmaSayisi { get; private set; }

        public int ToplamOrnek { get; private set; }

        /// <summary>Her çözüm için en az `adet` örnek hazırlar (yüklemede).</summary>
        public IEnumerator OnceDoldur(GorunumCozumu c, int adet)
        {
            string a = c.HavuzAnahtari;
            _cozumler[a] = c;
            if (!_bos.TryGetValue(a, out var y)) _bos[a] = y = new Stack<BirimGorunumu>();
            while (y.Count < adet)
            {
                _tek[0] = null;
                yield return ModelKurucu.Kur(c, _kok, _ayar, _glb, _tek);
                if (_tek[0] == null) yield break;
                y.Push(_tek[0]);
                ToplamOrnek++;
            }
        }

        /// <summary>Havuzdan bir örnek (gizli). Boşsa uyarır ve ilkel yedeği eşzamanlı kurar (glb beklenemez).</summary>
        public BirimGorunumu Al(GorunumCozumu c)
        {
            string a = c.HavuzAnahtari;
            if (_bos.TryGetValue(a, out var y) && y.Count > 0)
            {
                var birim = y.Pop();
                birim.CozumuYenile(c);
                if (c.Donanim != null)
                {
                    var takim = birim.GetComponentInChildren<DonanimTakimi>(true);
                    if (takim)
                    {
                        takim.GorunusAta(c.Donanim.gorunus);
                        takim.Goster(c.Donanim.mevcut);
                    }
                }
                return birim;
            }
            TasmaSayisi++;
            Debug.LogWarning("[Savas] havuz boş: " + a + " (ön doldurma eksik); eşzamanlı ilkel örnek kuruluyor");
            var yedek = new GorunumCozumu(c.Anahtar, null, c.Renk, c.IkincilRenk, c.Olcek);
            _tek[0] = null;
            var e = ModelKurucu.Kur(yedek, _kok, _ayar, null, _tek);
            while (e.MoveNext()) { } // ilkel yol hiç beklemez
            ToplamOrnek++;
            return _tek[0];
        }

        public void Birak(BirimGorunumu b)
        {
            if (b == null) return;
            b.Sifirla();
            if (!_bos.TryGetValue(b.HavuzAnahtari, out var y)) _bos[b.HavuzAnahtari] = y = new Stack<BirimGorunumu>();
            y.Push(b);
        }
    }
}
