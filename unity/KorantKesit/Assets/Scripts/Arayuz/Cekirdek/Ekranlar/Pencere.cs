// Pencere: web openWin(cfg) ile açılan #win karşılığı. Model olarak PencereAyari bağlanır (EkranYoneticisi.PencereAc).
// Akış web'dekiyle aynı: açılınca kabuk (başlık, sekmeler, geri düğmesi) ve içerik veri olmadan bir kez çizilir, sonra Yukle
// çalışır ve sonuç gelince (pencere hâlâ aynı ayarla açıksa) yeniden çizilir. Sekme değişince veri sıfırlanır, SekmeDegisti
// çağrılır, kabuk yeniden çizilir, kaydırma başa döner, yeniden yüklenir (web ACT.tab).
// Görsel kısım (KabukCiz, Ciz, KaydirmaSifirla) bileşen katmanında alt sınıfta yazılır.
using System;
using System.Threading;
using System.Threading.Tasks;
using UnityEngine;

namespace Korant.Arayuz
{
    public class Pencere : Ekran
    {
        CancellationTokenSource _iptal;
        Action<Task> _hataGunlugu;

        public PencereAyari Ayar { get; private set; }
        public string Sekme => Ayar?.Sekme;
        public bool Yukleniyor { get; private set; }

        protected override void ModelBaglandi()
        {
            Ayar = Model as PencereAyari;
            if (Ayar == null) return;
            Ayar.VarsayilanSekmeyiSec();
            SekmeleriUret();
            KabukCiz(Ayar);
            Ciz(Ayar.Sekme);
            YenileBaslat();
        }

        /// <summary>web ACT.tab: sekmeyi değiştirir (kapalı ya da olmayan sekme yok sayılır).</summary>
        public void SekmeSec(string id)
        {
            var ayar = Ayar;
            if (ayar == null) return;
            var s = ayar.SekmeBul(id);
            if (s == null || s.Kapali) return;
            ayar.Sekme = id;
            ayar.Veri = null;
            ayar.SekmeDegisti?.Invoke(id);
            SekmeleriUret();
            KabukCiz(ayar);
            Ciz(id);
            KaydirmaSifirla();
            YenileBaslat();
        }

        /// <summary>web redraw: veriyi yeniden yüklemeden çizer (durum değişti).</summary>
        public void YenidenCiz()
        {
            if (Ayar == null) return;
            if (Ayar.SekmeUretici != null)
            {
                SekmeleriUret();
                KabukCiz(Ayar);
            }

            Ciz(Ayar.Sekme);
        }

        /// <summary>web reload: Yukle'yi çalıştırır, sonuç gelince (pencere aynıysa) Veri'ye yazar ve çizer.</summary>
        public async Task Yenile()
        {
            var ayar = Ayar;
            if (ayar?.Yukle == null) return;
            _iptal?.Cancel();
            _iptal?.Dispose();
            _iptal = new CancellationTokenSource();
            var belirtec = _iptal.Token;
            Yukleniyor = true;
            YuklemeDurumu(true);
            object veri;
            try
            {
                veri = await ayar.Yukle(ayar.Sekme, belirtec);
            }
            catch (OperationCanceledException)
            {
                return;
            }
            finally
            {
                if (!belirtec.IsCancellationRequested && this != null)
                {
                    Yukleniyor = false;
                    YuklemeDurumu(false);
                }
            }

            if (belirtec.IsCancellationRequested || this == null || !ReferenceEquals(Ayar, ayar)) return;
            ayar.Veri = veri;
            YenidenCiz();
        }

        protected internal override void Kapandi()
        {
            _iptal?.Cancel();
            _iptal?.Dispose();
            _iptal = null;
            Yukleniyor = false;
            base.Kapandi();
        }

        /// <summary>Başlık, sekme çubuğu, geri düğmesi (Ayar.GeriKomutu), derli/tam ekran çerçevesi.</summary>
        protected virtual void KabukCiz(PencereAyari ayar) { }

        /// <summary>web render(tab): içerik. Ayar.Veri null olabilir (yükleniyor).</summary>
        protected virtual void Ciz(string sekme) { }

        /// <summary>İçerik kaydırmasını başa alır (web page.scrollTop = 0).</summary>
        protected virtual void KaydirmaSifirla() { }

        /// <summary>Yükleme başladı/bitti (bekleme göstergesi için).</summary>
        protected virtual void YuklemeDurumu(bool yukleniyor) { }

        void SekmeleriUret()
        {
            if (Ayar?.SekmeUretici != null) Ayar.Sekmeler = Ayar.SekmeUretici();
        }

        void YenileBaslat()
        {
            if (Ayar?.Yukle == null) return;
            var gorev = Yenile();
            if (gorev.IsCompleted)
            {
                if (gorev.IsFaulted) Debug.LogException(gorev.Exception, this);
                return;
            }

            if (_hataGunlugu == null) _hataGunlugu = t => Debug.LogException(t.Exception);
            gorev.ContinueWith(_hataGunlugu, TaskContinuationOptions.OnlyOnFaulted);
        }
    }
}
