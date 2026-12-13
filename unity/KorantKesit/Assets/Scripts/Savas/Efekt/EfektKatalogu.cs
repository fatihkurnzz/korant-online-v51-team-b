using System;
using UnityEngine;

namespace Korant.Savas.Efekt
{
    [Serializable]
    public class SeritKaydi
    {
        public string ad;
        public Texture2D doku;
        [Tooltip("URP Particles/Unlit, toplamalı (additive), _BaseMap = doku. Paylaşılan malzeme.")]
        public Material malzeme;
        [Min(1)] public int kare = 8;
        [Tooltip("Bir oynatmanın süresi (çizelge saniyesi; web kareMs / 1000).")]
        public float sure = 0.6f;
        public int kareGenislik = 256;
        public int kareYukseklik = 256;
    }

    [Serializable]
    public class AnahtarKaydi
    {
        public string anahtar;
        [Tooltip("Boşsa ve 'bos' işaretliyse bilerek görselsiz (web'de de görsel yok).")]
        public EfektTanimi tanim;
        public bool bos;
        public bool renkVar;
        public Color renk = Color.white;
        [Tooltip("Web'deki kaynağı (denetim için).")]
        public string kaynak;
    }

    [Serializable]
    public class TurKaydi
    {
        public string tur;
        public EfektTanimi tanim;
    }

    /// <summary>Çözülmüş girdi: tanım sırası ve renk ezmesi.</summary>
    public struct EfektGirdisi
    {
        public int Tanim;   // tanimlar dizisinde sıra; -1: görselsiz
        public bool RenkVar;
        public Color Renk;
    }

    /// <summary>
    /// fx anahtarı → EfektTanimi. Çözüm sırası (EfektCozumTablosu): tam anahtar → aile varsayılanı → üst aile → genel varsayılan.
    /// Editör üretir (efekt_eslemesi.json); eksik anahtarlar oyunda bir kez uyarılır ve sayılır.
    /// </summary>
    [CreateAssetMenu(menuName = "Korant/Savaş/Efekt Katalogu", fileName = "EfektKatalogu")]
    public sealed class EfektKatalogu : ScriptableObject
    {
        public SeritKaydi[] seritler = Array.Empty<SeritKaydi>();
        public EfektTanimi[] tanimlar = Array.Empty<EfektTanimi>();
        public AnahtarKaydi[] anahtarlar = Array.Empty<AnahtarKaydi>();
        public TurKaydi[] turVarsayilanlari = Array.Empty<TurKaydi>();
        public EfektTanimi genelVarsayilan;

        [Header("Paylaşılan malzemeler")]
        [Tooltip("Yumuşak nokta, toplamalı (kıvılcım, halka, mermi).")]
        public Material parcacikMalzemesi;
        [Tooltip("Yumuşak nokta, alfa karışımlı (duman, toz).")]
        public Material dumanMalzemesi;

        [Header("Kalite kademeleri (Dusuk, Orta, Yuksek)")]
        public KademeAyari[] kademeler =
        {
            EfektKademeleri.Varsayilan(EfektKademesi.Dusuk),
            EfektKademeleri.Varsayilan(EfektKademesi.Orta),
            EfektKademeleri.Varsayilan(EfektKademesi.Yuksek),
        };

        [Tooltip("Üretimde kaynak JSON'un özeti (web kaynakları değişince değişir).")]
        public string kaynakOzeti;

        public KademeAyari Kademe(EfektKademesi k)
        {
            int i = (int)k;
            return kademeler != null && i < kademeler.Length ? kademeler[i] : EfektKademeleri.Varsayilan(k);
        }

        public int SeritBul(string ad)
        {
            if (string.IsNullOrEmpty(ad) || seritler == null) return -1;
            for (int i = 0; i < seritler.Length; i++)
                if (seritler[i] != null && string.Equals(seritler[i].ad, ad, StringComparison.Ordinal)) return i;
            return -1;
        }

        int TanimSirasi(EfektTanimi t)
        {
            if (t == null || tanimlar == null) return -1;
            for (int i = 0; i < tanimlar.Length; i++)
                if (tanimlar[i] == t) return i;
            return -1;
        }

        /// <summary>Çözüm tablosunu ve girdileri kurar (Awake'te bir kez; ayırır).</summary>
        public EfektCozumTablosu TabloKur(out EfektGirdisi[] girdiler)
        {
            int n = (anahtarlar?.Length ?? 0) + (turVarsayilanlari?.Length ?? 0) + 1;
            girdiler = new EfektGirdisi[n];
            var tablo = new EfektCozumTablosu(Math.Max(64, n * 2));
            int g = 0;
            if (anahtarlar != null)
                foreach (var a in anahtarlar)
                {
                    if (a == null || string.IsNullOrEmpty(a.anahtar)) continue;
                    int t = a.bos ? -1 : TanimSirasi(a.tanim);
                    if (t < 0 && !a.bos)
                    {
                        Debug.LogWarning($"EfektKatalogu: '{a.anahtar}' anahtarının tanımı yok ya da tanimlar listesinde değil; varsayılana düşecek.", this);
                        continue;
                    }
                    girdiler[g] = new EfektGirdisi { Tanim = t, RenkVar = a.renkVar, Renk = a.renk };
                    tablo.Ekle(a.anahtar, t < 0 ? EfektCozumTablosu.Bos : g);
                    g++;
                }
            if (turVarsayilanlari != null)
                foreach (var tv in turVarsayilanlari)
                {
                    int t = tv != null ? TanimSirasi(tv.tanim) : -1;
                    if (t < 0) continue;
                    girdiler[g] = new EfektGirdisi { Tanim = t };
                    tablo.TurVarsayilaniEkle(tv.tur, g);
                    g++;
                }
            int gv = TanimSirasi(genelVarsayilan);
            if (gv >= 0)
            {
                girdiler[g] = new EfektGirdisi { Tanim = gv };
                tablo.GenelVarsayilanAta(g);
            }
            return tablo;
        }
    }
}
