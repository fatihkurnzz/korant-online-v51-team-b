# 27 Aralık 2026: yeniden ölçüm ve iyileştirme denemeleri

Sonuç: `../../astra-devir/KORANT_ASTRA_DEVIR/10_YENI_OLCUM_VE_ONERI.md`. Oyunda hiçbir şey değişmedi; öneriler onaylanmadı.

- `battle.fark`: ölçüm kopyasındaki `Kurallar_battle.cs` ile oyundaki arasındaki fark (gizli çarpanları kapatan `CY` anahtarı ve oyuncuya ayrı hasar `PvKat`). Oyuna işlenmez.
- `Oneri.cs`: `ONERI` (yetenek değeri), `pv/` (yalnız oyuncuya), `hedef/` (bütün düşmanlara), `BIRIM` (karakter değeri). `Don.cs`: deneyler; `YAR` yaratık gücü, `YET`/`YETU` yetenek seçimini başka seviyeden alır.
- `CY=` bugünkü oyun, `CY=hepsi` bütün gizli çarpanlar kapalı, `CY=sinif` yalnız PvE sınıf gücü kapalı.
- `listeler/`: koşulan bütün işler ve arama günlükleri. `ham.tar.xz`: savaş sonuçları. Önerilen değerler `aday_c8` klasöründe ve `oneri_c8.json` dosyasında.
- `ara8.py`: yetenek sıralamasını koruyan arama; doğrulama aramada kullanılmayan tohumlarla (`TO=9000`, 4'e 4 için `59000`, PvE için `13000`) yapıldı.
- `r10.py`, `rapor10.py`, `bolum10.py`: tablolar, rapor metni ve paketin 10. bölümü. Yollar o oturumun geçici klasörüne bakar.
- `aday_c9` (`aday/c9.env`): aynı öneri, iki alan vuruşunun yaratığa karşı değeri 0,6 kat. PvE satırları bununla ölçüldü (`h/q_c9`).
