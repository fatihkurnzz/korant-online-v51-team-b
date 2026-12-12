namespace Korant.Arayuz
{
    /// <summary>Screen.safeArea dikdörtgenini (piksel) RectTransform çapalarına (0–1) çevirir. Kapalı kenar tam ekrana yaslanır.</summary>
    public static class GuvenliAlanHesabi
    {
        public static void Capalar(float x, float y, float genislik, float yukseklik, float ekranGenislik, float ekranYukseklik,
            bool sol, bool sag, bool ust, bool alt,
            out float minX, out float minY, out float maxX, out float maxY)
        {
            if (ekranGenislik <= 0 || ekranYukseklik <= 0)
            {
                minX = minY = 0;
                maxX = maxY = 1;
                return;
            }

            minX = sol ? Sinirla(x / ekranGenislik) : 0f;
            minY = alt ? Sinirla(y / ekranYukseklik) : 0f;
            maxX = sag ? Sinirla((x + genislik) / ekranGenislik) : 1f;
            maxY = ust ? Sinirla((y + yukseklik) / ekranYukseklik) : 1f;
            if (maxX < minX) maxX = minX;
            if (maxY < minY) maxY = minY;
        }

        static float Sinirla(float v) => v < 0 ? 0 : v > 1 ? 1 : v;
    }
}
