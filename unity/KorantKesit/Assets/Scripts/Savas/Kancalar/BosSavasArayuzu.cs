using System;
using System.Collections.Generic;

namespace Korant.Savas
{
    /// <summary>Arayüz kancası boşken: hiçbir şey göstermez; beceri seçiminde motorun oto seçimini ister (null).</summary>
    public sealed class BosSavasArayuzu : ISavasArayuzu
    {
        public static readonly BosSavasArayuzu Ornek = new BosSavasArayuzu();

        public void BirimEklendi(BirimGorunumu birim) { }
        public void BirimKaldirildi(BirimGorunumu birim) { }
        public void CanDegisti(BirimGorunumu birim, double can, double canMax, double mp, double mpMax) { }
        public void DurumlarDegisti(BirimGorunumu birim, IReadOnlyList<string> durumlar) { }
        public void HasarSayisi(BirimGorunumu birim, int miktar, HasarSayisiTuru tur) { }
        public void SiraDegisti(BirimGorunumu aktif) { }
        public void BeceriSecimiIste(BeceriSecimIstegi istek, Action<OyuncuSecimi> geriCagri) => geriCagri(null);
        public void DalgaDegisti(int dalga, int toplam) { }
        public void Bildir(in SavasBildirimi bildirim) { }
        public void Bitti(SavasSonucu sonuc) { }
    }
}
