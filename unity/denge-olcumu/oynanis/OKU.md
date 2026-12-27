# 1'den 65'e oynanış koşusu (27 Aralık 2026)

Rapor: `1den65e_yeni_ors.md` (aynı metin `.html`). Oyunda hiçbir şey değişmedi, öneri içermez.

- `arac/Politika.cs`, `arac/Oyn.cs`: oyunun kendi kurallarıyla oynayan yapay oyuncu. 69 yetenek kaydı uygulanmış sayılır.
- `arac/is2.sh`, `arac/isler2.txt`: asıl koşu (8 uzmanlık × 3 tohum) ve Oto kolu (8). `arac/is3.sh`: parasını bol harcayan kol (`CEB=.2`).
- `arac/tablo.py`, `rapor.py`, `rapor.taslak.md`: tablolar ve rapor metni. `yeni_*.py`, `ayrinti.py`: ayrıntı dökümleri. Yollar o oturumun geçici klasörüne bakar.
- `ham.tar.xz`: günlük özet, sefer savaşları ve olaylar. `yeni/kosu`, `yeni/oto`, `yeni/comert` yeni Örs kuralıyla; `kosu`, `oto` eski Örs kuralıyla; `carpansiz` gizli çarpanlar kapalı, `kayitsiz` 69 kayıt uygulanmamış (ikisi de eski Örs).
- Eski ve yeni koşu arasında yalnız Örs kuralı değil, yapay oyuncunun Örs'teki davranışı da değişti.
- `ors_zar_olcumu.txt`: Örs şansının ayrı ölçümü (80.000 deneme, oyunun kendi komutuyla): közlü +6 %69,5, közlü +7 %39,5, közsüz +6 %60,1, közsüz +7 %30,4.
