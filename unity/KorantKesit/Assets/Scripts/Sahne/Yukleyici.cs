// StreamingAssets okuma: UnityWebRequest (Android'de jar:file:// URL'leri, masaüstünde file://).
using System;
using System.Collections;
using UnityEngine;
using UnityEngine.Networking;

namespace Korant.Sahne
{
    public sealed class IndirmeSonucu
    {
        public byte[] Bayt;
        public string Metin;
        public string Hata;
        public bool Tamam => Hata == null;
    }

    public static class Yukleyici
    {
        /// <summary>StreamingAssets altındaki göreli yolu UnityWebRequest URL'sine çevirir.</summary>
        public static string Url(string goreliYol)
        {
            string kok = Application.streamingAssetsPath.Replace('\\', '/');
            string tam = kok.TrimEnd('/') + "/" + goreliYol.TrimStart('/');
            if (tam.Contains("://")) return tam; // Android (jar:file://), WebGL (http)
            try { return new Uri(tam).AbsoluteUri; } // file:///C:/... (boşluk/Türkçe karakter kaçışlı)
            catch { return "file://" + tam; }
        }

        public static IEnumerator Indir(string goreliYol, IndirmeSonucu sonuc, bool metin)
        {
            string url = Url(goreliYol);
            using (var istek = UnityWebRequest.Get(url))
            {
                yield return istek.SendWebRequest();
                if (istek.result != UnityWebRequest.Result.Success)
                {
                    sonuc.Hata = goreliYol + ": " + istek.error;
                    yield break;
                }
                if (metin)
                {
                    // Bayt olarak al ve UTF-8 çöz (BOM'u at): Türkçe karakterler için güvenli.
                    var b = istek.downloadHandler.data;
                    sonuc.Metin = b == null ? "" : System.Text.Encoding.UTF8.GetString(b);
                    if (sonuc.Metin.Length > 0 && sonuc.Metin[0] == '\uFEFF') sonuc.Metin = sonuc.Metin.Substring(1);
                }
                else sonuc.Bayt = istek.downloadHandler.data;
            }
        }
    }
}
