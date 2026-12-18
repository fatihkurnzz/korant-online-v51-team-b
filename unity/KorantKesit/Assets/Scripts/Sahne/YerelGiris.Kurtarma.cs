using System;
using System.IO;
using System.Threading.Tasks;
using Korant.Motor;
using UnityEngine;
using UnityEngine.UI;

namespace Korant.Sahne
{
    // UC-02: iki yuva da okunamıyor ya da aynı sürümde çatışma var. Çıkmaz yerine üç yol:
    // ham dosyaları kullanıcının seçtiği konuma dışa aktar, doğrulanmış adaydan dön, onaylı yeni dünya.
    // Dosya işlemleri Motor/KayitKurtarma.cs'tedir ve MotorTest ile sınanır.
    public sealed partial class YerelGiris
    {
        GameObject kurtarKutu;
        Text kurtarBilgi;
        bool yeniDunyaOnay;
        string DunyaKok { get; set; }

        void KurtarmaGoster(KurtarmaGerekli e)
        {
            DunyaKok = Path.Combine(Application.persistentDataPath, "KorantV51");
            form.SetActive(false);
            yuvalar.SetActive(false);
            isim.text = "Kayıt açılamadı";
            durum.text = "";
            if (kurtarKutu) Destroy(kurtarKutu);
            kurtarKutu = Alan(tuslar.transform, "Kayıt kurtarma", 0, 0, 1, 1).gameObject;
            kurtarKutu.AddComponent<Image>().color = new Color(0, 0, 0, .8f);
            var pano = Alan(kurtarKutu.transform, "Kurtarma", .12f, .12f, .76f, .74f);
            pano.gameObject.AddComponent<Image>().color = new Color(.08f, .058f, .04f, .99f);
            var adaylar = KayitKurtarma.Incele(DunyaKok);
            var aday = adaylar.Find(x => x.Durum == AdayDurumu.Gecerli);
            bool ileri = adaylar.Exists(x => x.Durum == AdayDurumu.IleriSurum);
            kurtarBilgi = Yazi(pano, (e.Neden == KurtarmaNedeni.Catisma ? "İki kayıt kopyası aynı sürümde ve farklı." : "Kayıt kopyalarının hiçbiri doğrulanamadı.") +
                "\nDosyaların korundu. Önce dışa aktar; sonra bir yol seç." +
                (aday != null ? $"\nDoğrulanmış kopya: sürüm {aday.Sira}, {aday.Degisim.ToLocalTime():dd.MM.yyyy HH:mm}." : "\nDoğrulanmış kopya bulunamadı."),
                .05f, .42f, .9f, .5f, 24);
            Tus(pano, "Dışa aktar", .04f, .08f, .29f, .24f, () => Calistir(KurtarDisari));
            if (aday != null && !ileri) Tus(pano, "Kopyadan dön", .355f, .08f, .29f, .24f, () => Calistir(() => KurtarDon(aday.Yol)));
            if (!ileri) Tus(pano, "Yeni dünya", .67f, .08f, .29f, .24f, () => Calistir(KurtarYeni));
            yeniDunyaOnay = false;
        }

        async Task KurtarDisari()
        {
            yeniDunyaOnay = false;
            try
            {
#if UNITY_EDITOR
                var yol = UnityEditor.EditorUtility.SaveFilePanel("Korant kayıt dosyaları", "", "korant-kayit.zip", "zip");
                if (string.IsNullOrEmpty(yol)) { kurtarBilgi.text="Dışa aktarma iptal edildi."; return; }
                int n;
                using (var hedef = new FileStream(yol, FileMode.CreateNew, FileAccess.Write))
                    n = await Task.Run(() => KayitKurtarma.DisariAktar(DunyaKok, hedef));
#elif UNITY_ANDROID
                int n = await AndroidYedekle();
                if (kapandi) return;
                if (n < 0) { kurtarBilgi.text = "Dışa aktarma iptal edildi. Dosyalar değişmedi."; return; }
#else
                int n = -1;
                if (n < 0) { kurtarBilgi.text = "Bu platformda dışa aktarma desteklenmiyor."; return; }
#endif
                if (!kapandi) kurtarBilgi.text = $"{n} dosya dışa aktarıldı. Asıllar değişmedi.";
            }
            catch (Exception x) when (x is IOException || x is UnauthorizedAccessException || x is OperationCanceledException
#if UNITY_ANDROID && !UNITY_EDITOR
                || x is AndroidJavaException
#endif
            )
            {
                if (!kapandi) kurtarBilgi.text = "Dışa aktarılamadı. Asıllar korundu. Boş alanı ve izni kontrol et.";
            }
        }

#if UNITY_ANDROID && !UNITY_EDITOR
        async Task<int> AndroidYedekle()
        {
            using var unity = new AndroidJavaClass("com.unity3d.player.UnityPlayer");
            using var etkinlik = unity.GetStatic<AndroidJavaObject>("currentActivity");
            using var dizin = etkinlik.Call<AndroidJavaObject>("getCacheDir");
            string ad = "korant-" + Guid.NewGuid().ToString("N") + ".zip";
            string yol = Path.Combine(dizin.Call<string>("getAbsolutePath"), ad);
            string kok = DunyaKok;
            try
            {
                int sayi = await Task.Run(() => {
                    using var hedef = new FileStream(yol, FileMode.CreateNew, FileAccess.Write);
                    return KayitKurtarma.DisariAktar(kok, hedef);
                });
                if (kapandi) return -1;
                using var secici = new AndroidJavaClass("oyun.korant.kayit.KorantDosya");
                using var istek = secici.CallStatic<AndroidJavaObject>("yedekle", etkinlik, ad);
                while (!kapandi)
                {
                    int kod = istek.Call<int>("durum");
                    if (kod == 1) return sayi;
                    if (kod == -2) return -1;
                    if (kod < 0) throw new IOException();
                    await Task.Delay(100);
                }
                istek.Call("vazgec");
                return -1;
            }
            finally { File.Delete(yol); }
        }
#endif

        async Task KurtarDon(string yol)
        {
            yeniDunyaOnay = false;
            try { await Task.Run(() => KayitKurtarma.AdaydanDon(DunyaKok, yol)); }
            catch (Exception x) when (x is IOException || x is UnauthorizedAccessException || x is InvalidDataException || x is NotSupportedException)
            { kurtarBilgi.text = "Kopyadan dönülemedi. Dosyalar korundu."; return; }
            await DunyayiYenidenAc();
        }

        async Task KurtarYeni()
        {
            if (!yeniDunyaOnay)
            {
                yeniDunyaOnay = true;
                kurtarBilgi.text = "Yeni dünya açılacak. Mevcut dosyalar önce doğrulanıp saklanacak; karakterler bu dünyada görünmeyecek.\nOnaylamak için yeniden dokun.";
                return;
            }
            try { await Task.Run(() => KayitKurtarma.YeniDunya(DunyaKok, true)); }
            catch (Exception x) when (x is IOException || x is UnauthorizedAccessException || x is NotSupportedException)
            { kurtarBilgi.text = "Dosyalar saklanamadı; yeni dünya açılmadı. Boş alanı kontrol et."; yeniDunyaOnay = false; return; }
            await DunyayiYenidenAc();
        }

        async Task DunyayiYenidenAc()
        {
            var d = await YerelDunya.Ac(DunyaKok, js);
            if (kapandi) { await d.Kapat(); return; }
            dunya = d;
            if (kurtarKutu) Destroy(kurtarKutu);
            ekran = dunya.YeniEkran();
            gorunusler = JsonUtility.FromJson<GorunusKatalogu>(await dunya.GorunusJson(ekran));
            await Listele();
        }

    }
}
