using System;

namespace Korant.Savas.Efekt
{
    /// <summary>
    /// fx anahtarının ailesi (türü). Katalogda anahtarın kendisi yoksa önce ailenin varsayılanı, sonra üst ailenin
    /// varsayılanı, en son genel varsayılan oynar. Ayırmasızdır: dönen dizgiler sabittir.
    /// Anahtar sözlüğü: unity/tools/SAVAS_CEKIRDEK.md §5 (EfektAnahtarlari).
    /// </summary>
    public static class EfektAilesi
    {
        // Önekli aileler (önek ':' ile biter; ailenin adı öneksizdir)
        public const string Hazirlik = "hazirlik";
        public const string Vurus = "vurus";
        public const string Yoldas = "yoldas";
        public const string SilahEtkisi = "dmg.efx";
        public const string Durum = "st";
        public const string Direnc = "resist";
        public const string Sakinma = "ward";
        public const string YoldasEtkisi = "pet";
        public const string Tik = "tick";
        public const string Atlama = "skip";
        public const string Iksir = "pot";
        public const string Anit = "anit";

        /// <summary>Görevde adı geçen (ve çekirdeğin ürettiği) bütün aileler; katalog her biri için varsayılan taşır.</summary>
        public static readonly string[] Tumu =
        {
            Hazirlik, Vurus, Yoldas, SilahEtkisi, EfektAnahtarlari.Hasar, EfektAnahtarlari.Sifa, EfektAnahtarlari.Himaye,
            EfektAnahtarlari.Dirilis, Durum, Direnc, Sakinma, EfektAnahtarlari.Sokme, EfektAnahtarlari.Arindirma,
            EfektAnahtarlari.Patlatma, EfektAnahtarlari.ManaYakma, EfektAnahtarlari.SiraItme, EfektAnahtarlari.Evre,
            YoldasEtkisi, Tik, Atlama, Iksir, Anit, EfektAnahtarlari.Olum, EfektAnahtarlari.Giris, EfektAnahtarlari.Sira,
            EfektAnahtarlari.Ofke, EfektAnahtarlari.SonKarsilik, EfektAnahtarlari.Zafer, EfektAnahtarlari.Sancak,
        };

        static readonly string[] Onekler =
        {
            EfektAnahtarlari.OnekHazirlik, EfektAnahtarlari.OnekVurus, EfektAnahtarlari.OnekYoldas, EfektAnahtarlari.OnekSilahEtkisi,
            EfektAnahtarlari.OnekDurum, EfektAnahtarlari.OnekDirenc, EfektAnahtarlari.OnekSakinma, EfektAnahtarlari.OnekYoldasEtkisi,
            EfektAnahtarlari.OnekTik, EfektAnahtarlari.OnekAtlama, EfektAnahtarlari.OnekIksir, "anit:",
        };
        static readonly string[] OnekAileleri = { Hazirlik, Vurus, Yoldas, SilahEtkisi, Durum, Direnc, Sakinma, YoldasEtkisi, Tik, Atlama, Iksir, Anit };

        // Öneksiz anahtarlar: aile = anahtarın kendisi (dmg.kritik / dmg.zayif → dmg)
        static readonly string[] Tekiller =
        {
            EfektAnahtarlari.Hasar, EfektAnahtarlari.Himaye, EfektAnahtarlari.Sifa, EfektAnahtarlari.Dirilis, EfektAnahtarlari.Sokme,
            EfektAnahtarlari.Arindirma, EfektAnahtarlari.Patlatma, EfektAnahtarlari.ManaYakma, EfektAnahtarlari.SiraItme, EfektAnahtarlari.Evre,
            EfektAnahtarlari.Olum, EfektAnahtarlari.Giris, EfektAnahtarlari.Sira, EfektAnahtarlari.Ofke, EfektAnahtarlari.SonKarsilik,
            EfektAnahtarlari.Zafer, EfektAnahtarlari.Sancak,
        };

        /// <summary>Anahtarın ailesi; tanınmayan anahtarda null (genel varsayılana düşer).</summary>
        public static string Tur(string anahtar)
        {
            if (string.IsNullOrEmpty(anahtar)) return null;
            for (int i = 0; i < Onekler.Length; i++)
                if (anahtar.StartsWith(Onekler[i], StringComparison.Ordinal)) return OnekAileleri[i];
            if (anahtar.StartsWith("dmg.", StringComparison.Ordinal)) return EfektAnahtarlari.Hasar;
            if (anahtar.StartsWith("giris.", StringComparison.Ordinal)) return EfektAnahtarlari.Giris;   // oynatıcının "giris.boss" çeşidi
            for (int i = 0; i < Tekiller.Length; i++)
                if (string.Equals(anahtar, Tekiller[i], StringComparison.Ordinal)) return Tekiller[i];
            return null;
        }

        /// <summary>Ailenin üst ailesi (yoksa null): silah etkisi → hasar, yoldaş hazırlığı → hazırlık, yoldaş etkisi → durum.</summary>
        public static string UstTur(string tur)
        {
            if (tur == null) return null;
            if (string.Equals(tur, SilahEtkisi, StringComparison.Ordinal)) return EfektAnahtarlari.Hasar;
            if (string.Equals(tur, Yoldas, StringComparison.Ordinal)) return Hazirlik;
            if (string.Equals(tur, YoldasEtkisi, StringComparison.Ordinal)) return Durum;
            return null;
        }

        /// <summary>Önekli anahtarın öneki çıkarılmış adı ("st:burn" → "burn"). Ayırır; yalnız editör/test içindir.</summary>
        public static string Ad(string anahtar)
        {
            if (string.IsNullOrEmpty(anahtar)) return anahtar;
            for (int i = 0; i < Onekler.Length; i++)
                if (anahtar.StartsWith(Onekler[i], StringComparison.Ordinal)) return anahtar.Substring(Onekler[i].Length);
            return anahtar;
        }
    }
}
