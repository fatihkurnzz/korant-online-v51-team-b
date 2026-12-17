namespace Korant.Savas
{
    public enum SavasBildirimTuru
    {
        /// <summary>Boss evresi (phase; Metin: evre yazısı).</summary>
        Evre,
        /// <summary>Öfke (turn.enrage; Deger: öfke düzeyi).</summary>
        Ofke,
        /// <summary>Sıra atlandı (turn.skip; Metin: durum adı, ör. stun).</summary>
        SiraAtlandi,
        /// <summary>Son karşılık (lastStand; Deger: aşırı hasar).</summary>
        SonKarsilik,
        /// <summary>Durum tutmadı (resist; Metin: durum).</summary>
        Direnc,
        /// <summary>Sakınma bozuldu (ward; Metin: engellenen durum).</summary>
        Sakinma,
        /// <summary>Anıt raundu (Deger: raunt, Deger2: toplam).</summary>
        AnitRaunt,
        /// <summary>Sancak puanı (Metin: duyuru, Deger: biz, Deger2: rakip).</summary>
        SancakPuani,
        /// <summary>Yoldaş hamlesi (Metin: yoldaş adı).</summary>
        Yoldas,
        /// <summary>Sıra itme (tm; Deger: değer).</summary>
        SiraItme,
        /// <summary>Ayrıştırıcının tanımadığı olay (yayın kipinde; Metin: ham tür).</summary>
        Bilinmeyen,
    }
}
