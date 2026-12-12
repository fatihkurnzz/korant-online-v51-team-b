// Toplu çekim: her sahne × halk × ekran boyutu için vitrin sahnesini kurar, kamerayı doğrudan hedef piksel boyutundaki
// RenderTexture'a çizer, PNG'yi unity/kabul/unity/<sahne>_<halk>_<G>x<Y>.png olarak yazar.
//
//   Unity -batchmode -projectPath unity/KorantKesit -executeMethod Korant.Arayuz.Araclar.VitrinCek.Cek -quit -logFile -
//   (isteğe bağlı: -sahne pencere -taraf Elentha -boyut 880x406 → yalnız o birleşim)
//   -nographics KULLANILMAZ: çizim için GPU aygıtı gerekir.
//
// Neden doğrudan 880×406 / 667×375 çekiliyor (büyük çekip küçültmek yerine):
//  - Web referansları (unity/kabul/web/*.png) DPR 1 ile tam bu piksel boyutlarında çekildi; karşılaştırıcı piksel
//    piksel fark ve SSIM ölçer. Unity'yi aynı ızgarada çizmek yeniden örnekleme filtresinin (bilinear/Lanczos)
//    kendi bulanıklığını ve yarım piksel kaymasını farka katmasını önler.
//  - Tuval ölçeği 0,5 (1 CSS px = 2 birim) sabit olduğundan yerleşim, ekran çözünürlüğünden bağımsız aynı birim
//    dikdörtgenlerine düşer; ince çizgiler ve yazı tarayıcıdaki gibi hedef ızgarada rasterleşir.
//  - Kenar yumuşatma: MSAA 4× (çokgen/kesik köşe kenarları); TMP SDF zaten çözünürlükten bağımsız.
// Not: Unity Editor'da çalıştırılarak doğrulanmadı.
using System;
using System.IO;
using Korant.Arayuz.Bilesenler;
using UnityEditor;
using UnityEngine;
using Object = UnityEngine.Object;

namespace Korant.Arayuz.Araclar
{
    public static class VitrinCek
    {
        const int Msaa = 4;

        public static void Cek()
        {
            int hata = 0, yazilan = 0;
            try
            {
                var sahneSecimi = EditorOrtak.Arguman("-sahne");
                var boyutSecimi = EditorOrtak.Arguman("-boyut");
                var tarafSecimi = EditorOrtak.Arguman("-taraf");
                Directory.CreateDirectory(EditorOrtak.KabulUnityKlasoru);
                foreach (var sahne in VitrinKurulum.Sahneler)
                foreach (Taraf taraf in Enum.GetValues(typeof(Taraf)))
                foreach (var boyut in VitrinKurulum.Boyutlar)
                {
                    if (sahneSecimi != null && sahneSecimi != sahne) continue;
                    if (boyutSecimi != null && boyutSecimi != boyut) continue;
                    if (tarafSecimi != null && !string.Equals(tarafSecimi, taraf.ToString(), StringComparison.OrdinalIgnoreCase)) continue;
                    var k = VitrinKurulum.Kur(sahne, taraf, boyut);
                    if (k == null)
                    {
                        hata++;
                        continue;
                    }

                    var yol = Path.Combine(EditorOrtak.KabulUnityKlasoru, $"{sahne}_{taraf.ToString().ToLowerInvariant()}_{boyut}.png");
                    File.WriteAllBytes(yol, Ciz(k));
                    yazilan++;
                    Debug.Log("[VitrinCek] " + yol);
                }
            }
            catch (Exception e)
            {
                Debug.LogException(e);
                hata++;
            }

            Debug.Log($"[VitrinCek] yazılan {yazilan}, hata {hata}");
            if (Application.isBatchMode) EditorApplication.Exit(hata == 0 && yazilan > 0 ? 0 : 1);
        }

        /// <summary>Kamerayı k.PikselG × k.PikselYuk hedefe çizer, PNG baytları döner.</summary>
        public static byte[] Ciz(VitrinKurulumu k)
        {
            var hedef = new RenderTexture(k.PikselG, k.PikselYuk, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB)
            {
                antiAliasing = Msaa,
            };
            hedef.Create();
            var onceki = RenderTexture.active;
            Texture2D doku = null;
            try
            {
                k.Kamera.targetTexture = hedef;
                k.Kamera.aspect = (float)k.PikselG / k.PikselYuk;
                // tuval boyutu kameranın hedefinden gelir: hedef atandıktan sonra düzeni yeniden hesaplat
                VitrinKurulum.Yenile((RectTransform)k.Tuval.transform);
                k.Kamera.Render();

                RenderTexture.active = hedef;
                doku = new Texture2D(k.PikselG, k.PikselYuk, TextureFormat.RGB24, false);
                doku.ReadPixels(new Rect(0, 0, k.PikselG, k.PikselYuk), 0, 0);
                doku.Apply();
                return doku.EncodeToPNG();
            }
            finally
            {
                RenderTexture.active = onceki;
                k.Kamera.targetTexture = null;
                hedef.Release();
                Object.DestroyImmediate(hedef);
                if (doku != null) Object.DestroyImmediate(doku);
            }
        }
    }
}
