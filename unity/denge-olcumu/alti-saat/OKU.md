# Büyük denge testi (28 Aralık 2026 gecesi)

1.010.000 savaş. Hiçbir oyun ayarı değişmedi, hiçbir testte evcil hayvan yok. Sonuçlar ve öneriler: `rapor.md` (aynısı `rapor.html`).

- `ham_*.tar.xz`: ham savaş sonuçları ve 64 karakterin günlükleri. `ilerleme.txt`: koşulan işler ve süreleri.
- `arac/`: ölçüm kaynağı. `Don_bst.cs`, büyücü ve Şifacının puan dağılımını değiştirebilen kopyadır; o ayar verilmezse `Don.cs` ile aynı sonucu verir.
- `arac/kosucu/`: kuyruk ve yapay oyuncu, `arac/cozum/`: çözümleme, `arac/rapor/`: tablolar, metin ve sayı denetimi (`denetle6.py`). Yollar o oturumun geçici klasörüne bakar.
- 64 karakterin ayrı raporu: `../oynanis/1den65e_ve_savaslar.md`.
