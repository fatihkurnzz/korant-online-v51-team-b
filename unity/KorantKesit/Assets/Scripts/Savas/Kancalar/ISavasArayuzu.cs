using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>
    /// Savaş HUD kancası (arayüz ajanı doldurur): can çubukları (BirimGorunumu.CanCubuguCapasi'na bağlanır), hasar sayıları,
    /// sıra göstergesi, beceri seçimi. Bütün çağrılar ana iş parçacığında, oynatma sırasıyla gelir. Atlamada ara sayılar gelmez,
    /// son durum CanDegisti/DurumlarDegisti ile gelir.
    /// </summary>
    public interface ISavasArayuzu
    {
        /// <summary>Birim sahneye girdi (parti/anıt ilk dalgayla, düşmanlar kendi dalgasıyla).</summary>
        void BirimEklendi(BirimGorunumu birim);

        /// <summary>Birim sahneden kalktı (sancak kipinde tur sonu, savaş kapanışı).</summary>
        void BirimKaldirildi(BirimGorunumu birim);

        void CanDegisti(BirimGorunumu birim, double can, double canMax, double mp, double mpMax);

        void DurumlarDegisti(BirimGorunumu birim, IReadOnlyList<string> durumlar);

        void HasarSayisi(BirimGorunumu birim, int miktar, HasarSayisiTuru tur);

        /// <summary>Sırası gelen birim (turn olayı).</summary>
        void SiraDegisti(BirimGorunumu aktif);

        /// <summary>
        /// Oyuncunun hamlesi bekleniyor. Seçim yapılınca geriCagri bir kez çağrılır; null verilirse motor oto seçer.
        /// Seçenekler motorun kendi yasal listesidir (kural hesaplanmaz). Geçersiz seçimde bu çağrı yeniden gelir.
        /// </summary>
        void BeceriSecimiIste(BeceriSecimIstegi istek, Action<OyuncuSecimi> geriCagri);

        void DalgaDegisti(int dalga, int toplam);

        void Bildir(in SavasBildirimi bildirim);

        void Bitti(SavasSonucu sonuc);
    }
}
