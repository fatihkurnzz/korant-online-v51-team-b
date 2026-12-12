// StreamingAssets okuma: UnityWebRequest (Android jar:file://, WebGL http, masaüstü file://). Yalnız yüklemede kullanılır.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Networking;

namespace Korant.Savas
{
    public static class AkisYukleyici
    {
        public static string Url(string goreliYol)
        {
            string kok = Application.streamingAssetsPath.Replace('\\', '/');
            string tam = kok.TrimEnd('/') + "/" + goreliYol.TrimStart('/');
            if (tam.Contains("://")) return tam;
            try { return new Uri(tam).AbsoluteUri; }
            catch (UriFormatException) { return "file://" + tam; }
        }

        public static IEnumerator Indir(string goreliYol, IndirmeSonucu sonuc, bool metin)
        {
            using (var istek = UnityWebRequest.Get(Url(goreliYol)))
            {
                yield return istek.SendWebRequest();
                if (istek.result != UnityWebRequest.Result.Success)
                {
                    sonuc.Hata = goreliYol + ": " + istek.error;
                    yield break;
                }
                var b = istek.downloadHandler.data;
                if (!metin) { sonuc.Bayt = b; yield break; }
                string s = b == null ? "" : System.Text.Encoding.UTF8.GetString(b);
                if (s.Length > 0 && s[0] == '﻿') s = s.Substring(1);
                sonuc.Metin = s;
            }
        }

        /// <summary>liste.json (["battle.js", …]) + her modül (js/shared/ altında): SavasMotoru.Olustur'un beklediği sözlük.</summary>
        public static IEnumerator Moduller(string listeYolu, Dictionary<string, string> cikti, IndirmeSonucu durum)
        {
            var l = new IndirmeSonucu();
            yield return Indir(listeYolu, l, true);
            if (!l.Tamam) { durum.Hata = l.Hata; yield break; }
            string[] liste;
            try { liste = Korant.Motor.SavasMotoru.ListeyiCoz(l.Metin); }
            catch (Exception e) { durum.Hata = listeYolu + ": " + e.Message; yield break; }
            string klasor = listeYolu.Contains("/") ? listeYolu.Substring(0, listeYolu.LastIndexOf('/') + 1) : "";
            for (int i = 0; i < liste.Length; i++)
            {
                var m = new IndirmeSonucu();
                yield return Indir(klasor + "shared/" + liste[i], m, true);
                if (!m.Tamam) { durum.Hata = m.Hata; yield break; }
                cikti[liste[i]] = m.Metin;
            }
        }
    }
}
