using System;
using System.Collections.Generic;

namespace Korant.Savas.Efekt
{
    public enum CozumKaynagi : byte
    {
        /// <summary>Anahtar katalogda var.</summary>
        Tam = 0,
        /// <summary>Anahtar yok; ailesinin (ya da üst ailesinin) varsayılanı oynar.</summary>
        TurVarsayilani = 1,
        /// <summary>Anahtar da ailesi de yok; genel varsayılan oynar.</summary>
        GenelVarsayilan = 2,
        /// <summary>Hiçbir şey bulunamadı (genel varsayılan da atanmamış).</summary>
        Yok = 3,
    }

    public readonly struct EfektCozumu
    {
        /// <summary>Girdi sırası; -1: bilerek boş (web'de görsel yok) ya da bulunamadı.</summary>
        public readonly int Indeks;
        public readonly CozumKaynagi Kaynak;

        public EfektCozumu(int indeks, CozumKaynagi kaynak)
        {
            Indeks = indeks;
            Kaynak = kaynak;
        }

        public bool Oynar => Indeks >= 0;
    }

    /// <summary>
    /// fx anahtarı → katalog girdisi. Sıra: tam anahtar → aile varsayılanı → üst aile varsayılanı → genel varsayılan.
    /// Sessiz düşme yok: her eksik anahtar bir kez <see cref="EksikUyarisi"/> ile bildirilir ve sayılır.
    /// İlk çözümden sonra sonuç önbellekte tutulur; aynı anahtar tekrar geldiğinde ayırma yapılmaz.
    /// </summary>
    public sealed class EfektCozumTablosu
    {
        public const int Bos = -1;

        readonly Dictionary<string, int> _tam;
        readonly Dictionary<string, int> _tur = new Dictionary<string, int>(StringComparer.Ordinal);
        readonly Dictionary<string, EfektCozumu> _onbellek;
        readonly List<string> _eksikler = new List<string>();
        readonly HashSet<string> _uyarilan = new HashSet<string>(StringComparer.Ordinal);
        int _genel = Bos;
        bool _genelVar;

        /// <summary>Bir anahtar katalogda yokken ilk kez istendiğinde çağrılır: (anahtar, kaynak, kullanılan aile ya da null).</summary>
        public Action<string, CozumKaynagi, string> EksikUyarisi;

        public EfektCozumTablosu(int kapasite = 1024)
        {
            _tam = new Dictionary<string, int>(kapasite, StringComparer.Ordinal);
            _onbellek = new Dictionary<string, EfektCozumu>(64, StringComparer.Ordinal);
        }

        public int TamSayisi => _tam.Count;
        public int TurSayisi => _tur.Count;
        public bool GenelVar => _genelVar;

        /// <summary>Farklı eksik anahtar sayısı (her biri bir kez uyarılır).</summary>
        public int EksikAnahtarSayisi => _eksikler.Count;
        /// <summary>Varsayılana düşen toplam çağrı sayısı.</summary>
        public int VarsayilanaDusmeSayisi { get; private set; }
        public IReadOnlyList<string> EksikAnahtarlar => _eksikler;

        /// <summary>Anahtarı girdiye bağlar. <paramref name="indeks"/> = <see cref="Bos"/>: bilerek görselsiz.</summary>
        public void Ekle(string anahtar, int indeks)
        {
            if (string.IsNullOrEmpty(anahtar)) throw new ArgumentException("boş anahtar");
            _tam[anahtar] = indeks;
            _onbellek.Clear();
        }

        public void TurVarsayilaniEkle(string tur, int indeks)
        {
            if (string.IsNullOrEmpty(tur)) throw new ArgumentException("boş tür");
            _tur[tur] = indeks;
            _onbellek.Clear();
        }

        public void GenelVarsayilanAta(int indeks)
        {
            _genel = indeks;
            _genelVar = true;
            _onbellek.Clear();
        }

        public bool TamVar(string anahtar) => anahtar != null && _tam.ContainsKey(anahtar);
        public bool TurVar(string tur) => tur != null && _tur.ContainsKey(tur);

        public EfektCozumu Coz(string anahtar)
        {
            if (anahtar != null && _tam.TryGetValue(anahtar, out int i)) return new EfektCozumu(i, CozumKaynagi.Tam);
            string k = anahtar ?? string.Empty;
            if (_onbellek.TryGetValue(k, out var c))
            {
                VarsayilanaDusmeSayisi++;
                return c;
            }
            c = Ara(anahtar, out string kullanilanTur);
            _onbellek[k] = c;
            VarsayilanaDusmeSayisi++;
            if (_uyarilan.Add(k))   // tablo değişip önbellek temizlense de aynı anahtar ikinci kez uyarılmaz
            {
                _eksikler.Add(k);
                EksikUyarisi?.Invoke(k, c.Kaynak, kullanilanTur);
            }
            return c;
        }

        /// <summary>Önbelleğe ve sayaçlara dokunmadan çözer (kapsam raporu için).</summary>
        public EfektCozumu Dene(string anahtar)
        {
            if (anahtar != null && _tam.TryGetValue(anahtar, out int i)) return new EfektCozumu(i, CozumKaynagi.Tam);
            return Ara(anahtar, out _);
        }

        EfektCozumu Ara(string anahtar, out string kullanilanTur)
        {
            string tur = EfektAilesi.Tur(anahtar);
            while (tur != null)
            {
                if (_tur.TryGetValue(tur, out int t))
                {
                    kullanilanTur = tur;
                    return new EfektCozumu(t, CozumKaynagi.TurVarsayilani);
                }
                tur = EfektAilesi.UstTur(tur);
            }
            kullanilanTur = null;
            return _genelVar ? new EfektCozumu(_genel, CozumKaynagi.GenelVarsayilan) : new EfektCozumu(Bos, CozumKaynagi.Yok);
        }

        /// <summary>Sayaçları ve uyarı önbelleğini sıfırlar (yeni savaş).</summary>
        public void SayaclariSifirla()
        {
            _onbellek.Clear();
            _eksikler.Clear();
            _uyarilan.Clear();
            VarsayilanaDusmeSayisi = 0;
        }
    }
}
