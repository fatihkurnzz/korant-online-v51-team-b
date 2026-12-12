// Web openWin(cfg) yapılandırmasının karşılığı (oyun-son/js/ui-core.js ~:262):
//   cfg = { title, tabs:[{id,label,small,pre,icon,off}], tab, render(tab) → html, onTab, load: async (tab) → veri (cfg.data), back, derli, scr, tabsFn }
// render(tab) burada yoktur: çizim Pencere alt sınıfının Ciz(sekme) metodudur (görünüm/model ayrımı).
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace Korant.Arayuz
{
    public sealed class PencereAyari
    {
        /// <summary>
        /// web DERLI tablosu: bu başlıklar (tam ya da "başlık " önekiyle) tam ekran değil ortada çerçeveli (derli) açılır.
        /// Kaynak: ui-core.js DERLI ve docs/fable/MENU_DUZENI.md (19 pencere).
        /// </summary>
        public static readonly string[] DerliBasliklar =
        {
            "Posta", "Arkadaşlar", "Bildirimler", "Duyurular", "Takvim", "Sıralama", "Ayarlar", "Sohbet", "Premium", "Kader Çarkı", "Yakut Al",
            "Meydan Sezonu", "Taş Yemini", "Başarımlar", "Ansiklopedi", "Destan", "Kristal Nöbeti", "Sorun / Teknik Destek", "Tüccar",
        };

        public PencereAyari(string baslik)
        {
            Baslik = baslik;
        }

        /// <summary>web title</summary>
        public string Baslik { get; set; }

        /// <summary>web tabs; null ise sekmesiz pencere.</summary>
        public List<SekmeAyari> Sekmeler { get; set; }

        /// <summary>web tabsFn: her çizimde sekmeleri durumdan yeniden üretir (ör. dağıtılmamış puan noktası).</summary>
        public Func<List<SekmeAyari>> SekmeUretici { get; set; }

        /// <summary>web tab: etkin sekme kimliği.</summary>
        public string Sekme { get; set; }

        /// <summary>web load: etkin sekme için veriyi getirir; sonuç Veri'ye yazılır ve pencere yeniden çizilir.</summary>
        public Func<string, CancellationToken, Task<object>> Yukle { get; set; }

        /// <summary>web data: Yukle'nin son sonucu (sekme değişince sıfırlanır).</summary>
        public object Veri { get; set; }

        /// <summary>web onTab</summary>
        public Action<string> SekmeDegisti { get; set; }

        /// <summary>web back: başlıktaki "‹" düğmesinin çalıştırdığı komut adı (KomutTablosu). Boşsa geri düğmesi yok.</summary>
        public string GeriKomutu { get; set; }

        /// <summary>web cfg.derli: null ise DerliBasliklar tablosuna bakılır.</summary>
        public bool? Derli { get; set; }

        /// <summary>web scr (data-scr): ekran kimliği; tema ve büyük pencere ölçüsü için.</summary>
        public string EkranKimligi { get; set; }

        public bool DerliMi() => Derli ?? DerliBaslikMi(Baslik);

        public static bool DerliBaslikMi(string baslik)
        {
            if (string.IsNullOrEmpty(baslik)) return false;
            for (int i = 0; i < DerliBasliklar.Length; i++)
            {
                string k = DerliBasliklar[i];
                if (baslik == k) return true;
                if (baslik.Length > k.Length && baslik[k.Length] == ' ' && baslik.StartsWith(k, StringComparison.Ordinal)) return true;
            }

            return false;
        }

        /// <summary>Kimliği verilen sekme (yoksa null).</summary>
        public SekmeAyari SekmeBul(string id)
        {
            if (Sekmeler == null || id == null) return null;
            for (int i = 0; i < Sekmeler.Count; i++)
                if (Sekmeler[i].Id == id) return Sekmeler[i];
            return null;
        }

        /// <summary>Sekme seçili değilse ilk açık sekmeyi seçer.</summary>
        public void VarsayilanSekmeyiSec()
        {
            if (Sekmeler == null || Sekmeler.Count == 0) return;
            var s = SekmeBul(Sekme);
            if (s != null && !s.Kapali) return;
            for (int i = 0; i < Sekmeler.Count; i++)
            {
                if (Sekmeler[i].Kapali) continue;
                Sekme = Sekmeler[i].Id;
                return;
            }
        }
    }
}
